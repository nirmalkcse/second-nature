#!/usr/bin/env node
/**
 * second-nature · run.mjs
 *
 * Checks many designs in one go, the cheapest check first. A design that fails one is stopped there, so
 * the slow checks are spent only on what is left. Nothing unchanged is measured twice (eye/cache.mjs).
 *
 *   node run.mjs <files, folders or globs> [--stages audit,floor,sameness,look,film] [--first-good 3] [--budget 60s]
 *   node run.mjs designs/*.html --out report.html       also writes a page to look through
 *   node run.mjs --resume                               carries on with a run that was cut short
 *
 *   --stages       which checks; always run in this order. Default: all but film
 *     audit        reads the source, no browser (audit.mjs). What breaks trust stops a design
 *     floor        opens it at desk and phone size and measures it (gate.mjs, door 1)
 *     sameness     how typical it is (distinct.mjs), from the same measuring: costs nothing more
 *     look         what is seen first, and what is faint, crowded or flat (eye.mjs). A few seconds each
 *     film         how it moves (film.mjs). 15 to 30 s each, so it runs only when named
 *   --reach finer|ours|memorable, --kind page|tool|poster    as in gate.mjs
 *   --first-good N starts nothing new once N designs are through (N is 3 if left out)
 *   --budget 60s   stops everything at that time (ms, s, m, h)
 *   --jobs N       how many at once. Default: by cores and free memory, at most 3 browsers. Floor, look and film
 *                  always run alone, whatever N is: with three browsers at once the same pages gave other
 *                  figures for blocked time and layout shift, and in two tries of six one that passes
 *                  alone was stopped
 *   --fresh        measures again even what has not changed
 *   --out file.html [--force]    --json
 *
 * Eight pages of the demo took 46 to 73 s with 1 job, 48 to 52 s with 3, and a quarter of a second when nothing had
 * changed (four tries of each, on a desktop with 12 threads and other work going on).
 *
 * A folder means the pages in it, or the index.html of each folder in it when it has none of its own.
 * "Through" means that no check here found anything. It is not a judgement: that takes gate.mjs --blind.
 * Exit 0 when a design is through or needs eyes, 1 when none is, 2 for a wrong command, 3 without a browser.
 *
 * To add a check, add a row to STAGES. Exports: STAGES, run(targets, options), find(args), pool(machine),
 * order(results), unfinished(options), report(run), page(run), duration(text). Importing runs nothing.
 */
import { execFile, fork, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { availableParallelism, cpus, freemem, tmpdir, totalmem } from 'node:os';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findBrowser, measure } from './browser.mjs';
import { marks, score } from './distinct.mjs';
import { film } from './film.mjs';
import { LIMIT, floor } from './gate.mjs';
import { FOLDER, filesOf, keyFor, prepare, recall, remember, stats } from './eye/cache.mjs';

const HERE = import.meta.url, WINDOWS = process.platform === 'win32';
const fail = (message, code) => Object.assign(new Error(message), { code });
const isAddress = (t) => /^https?:\/\//i.test(t);
const stat = (path) => { try { return statSync(path); } catch { return null; } };
const slashes = (p) => p.split(sep).join('/');
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/* ── What each check does ───────────────────────────────────────────────── */

const isPage = (t) => isAddress(t) || /\.x?html?$/i.test(t);

/** audit.mjs on the page and on the stylesheets and scripts it loads → one row for each rule, with the first place. */
async function readSource(target, options, { signal } = {}) {
  const home = dirname(resolve(target)), files = filesOf(target).list.filter((f) => !f.name || (/\.(css|[cm]?js)$/i.test(f.name) && !/(^|\/)node_modules\//.test(f.name))).slice(0, 120);
  const text = await new Promise((yes, no) => execFile(process.execPath, [fileURLToPath(new URL('./audit.mjs', HERE)), ...files.map((f) => f.path), '--json'], { cwd: home, signal, timeout: 30_000, maxBuffer: 64 << 20, windowsHide: true }, (e, out, err) => (e ? no(new Error(e.killed ? 'reading the source took over 30 s' : err.trim().split('\n').pop() || e.message)) : yes(out))));
  const rules = new Map();
  for (const f of JSON.parse(text).findings) { const r = rules.get(f.rule); if (r) r.n++; else rules.set(f.rule, { rule: f.rule, severity: f.severity, title: f.title, fix: f.fix, n: 1, file: f.file === basename(target) ? '' : f.file, line: f.line }); }
  return { found: [...rules.values()] };
}

/** A fault of the floor that a busy computer can cause: layout shift, and blocked time (but not weight, which shares its line). 300 ms is the limit in gate.mjs. */
const timed = (c, views) => !c.ok && (c.id === 'steady' || (c.id === 'light' && views[0].facts.busy > 300));
/** Percent of all cores in use while measuring, above which a timed fault is in doubt and is not kept (an estimate). */
const BUSY = 60;
/** Milliseconds all cores have spent, and spent idle, since the computer started. */
const clock = () => cpus().reduce((n, { times: t }) => ({ idle: n.idle + t.idle, all: n.all + t.user + t.nice + t.sys + t.irq + t.idle }), { idle: 0, all: 0 });
/** What work() returns, with `load`: how busy the computer was meanwhile, in percent. */
async function watched(work) { const a = clock(), value = await work(), b = clock(); return { ...value, load: Math.round((1 - (b.idle - a.idle) / Math.max(1, b.all - a.all)) * 100) }; }
/** The facts of a page at both sizes. If layout shift or blocked time is over its limit and nothing else stops the page, it is measured again and the lower figures stand: anything else running on the machine can raise them, and a kept result would hold on to that. */
const drawn = (target) => watched(async () => {
  const slim = (m) => m.views.map(({ name, facts }) => ({ name, facts })), views = slim(await measure(target)), wrong = floor(views[0].facts, views.at(-1).facts).filter((c) => !c.ok);
  if (wrong.some((c) => timed(c, views)) && wrong.every((c) => timed(c, views) || !c.stop)) for (const [i, v] of slim(await measure(target)).entries()) for (const k of ['shift', 'busy']) views[i].facts[k] = Math.min(views[i].facts[k], v.facts[k]);
  return { views };
});

const filmed = (target) => watched(async () => { const { checks, found, typical } = await film(target); return { checks, found, typical }; });
/** Points of usual movement at which it is a template's motion: the same limit as in gate.mjs. */
const TYPICAL_MOTION = 5;

const said = (list) => list.map(({ id, said }) => ({ id, said }));
const split = (checks) => ({ stops: said(checks.filter((c) => !c.ok && c.stop)), looks: said(checks.filter((c) => !c.ok && !c.stop)) });
const facts = { data: 'facts', about: 5, limit: 150, browser: true, alone: true, apart: HERE, tool: new URL('./browser.mjs', HERE), fits: isPage, take: drawn, sure: ({ views, load }) => load <= BUSY || !floor(views[0].facts, views.at(-1).facts).some((c) => timed(c, views)) };

/**
 * The checks, cheapest first. One row each:
 *   id, fits(target)      its name, and which designs it can read
 *   take(target, options) the dear part: returns facts as plain JSON. Kept by content
 *   read(facts, options)  the cheap part, done every time: { stops, looks, note, weigh }. stops and looks are
 *                         [{ id, said }]; any stop ends the design here. weigh orders equals, lower first
 *   tool                  the script(s) take() depends on: a change there measures everything again
 *   needs                 names of the options take() depends on
 *   data                  rows with the same name share one take()
 *   sure(facts)           false when they should not be kept, because something else may have caused them
 *   about, limit          seconds it usually takes, and seconds after which it is given up
 *   browser, alone        counts as a browser; nothing else may run beside it. Leave alone out only after
 *                         comparing its facts with one and with three at once
 *   apart                 import.meta.url of the module whose STAGES holds the row: take() then runs in a
 *                         process of its own, so a crash or an endless loop costs one design and no more
 *   asked                 runs only when named in --stages
 */
export const STAGES = [
  {
    id: 'audit', about: 0.3, limit: 40, tool: new URL('./audit.mjs', HERE), fits: (t) => isPage(t) && !isAddress(t), take: readSource,
    read: ({ found }) => {
      const say = (f) => ({ id: f.rule, said: `${f.title}${f.line ? `: ${f.file ? `${f.file} ` : ''}line ${f.line}` : ''}${f.n > 1 ? ` and ${f.n - 1} more` : ''}` }), of = (...s) => found.filter((f) => s.includes(f.severity));
      return { stops: of('trust').map(say), looks: of('cheap', 'generic').map(say) };
    },
  },
  { ...facts, id: 'floor', read: ({ views, load }, { kind }) => split(floor(views[0].facts, views.at(-1).facts, kind).map((c) => (timed(c, views) && load > BUSY ? { ...c, said: `${c.said} (the computer was ${load}% busy, so this is measured again next time)` } : c))) },
  {
    ...facts, id: 'sameness',
    read: ({ views }, { kind, reach }) => {
      const found = marks(views[0].facts, views.at(-1).facts).sort((a, b) => b.weight - a.weight), n = score(found), limit = LIMIT[kind][reach];
      return { stops: n > limit ? [{ id: 'sameness', said: `sameness ${n}, limit ${limit}: ${found.slice(0, 3).map((m) => m.what.toLowerCase()).join('; ')}` }] : [], looks: [], note: `sameness ${n} of ${limit}`, weigh: n };
    },
  },
  {
    id: 'look', about: 4, limit: 60, browser: true, alone: true, apart: HERE, tool: new URL('./eye.mjs', HERE), needs: ['kind'], fits: (t) => isPage(t) || /\.(svg|png|jpe?g|webp|avif|gif)$/i.test(t),
    take: async (target, { kind }) => { const { see } = await import('./eye.mjs'); const [{ checks, facts }] = await see([target], { kind }); return { checks, facts }; },
    read: ({ checks, facts }) => ({ ...split(checks), note: `seen first: ${facts.first}` }),
  },
  {
    id: 'film', asked: true, about: 20, limit: 110, browser: true, alone: true, apart: HERE, tool: new URL('./film.mjs', HERE), fits: isPage, take: filmed,
    sure: ({ checks, load }) => load <= BUSY || !checks.some((c) => !c.ok && ['scroll', 'pointer', 'script', 'shift'].includes(c.id)),
    read: ({ checks, found, typical }) => {
      const s = split(checks), usual = typical >= TYPICAL_MOTION;
      if (usual) s.stops.push({ id: 'usual', said: `movement ${typical} points usual (limit ${TYPICAL_MOTION - 1})` });
      return { ...s, looks: [...s.looks, ...found.map((m) => ({ id: m.id, said: m.what }))], note: `movement ${typical} usual` };
    },
  },
];

/* ── Work in a process of its own ───────────────────────────────────────── */

/** End a process and all it started: a browser outlives the script that opened it. */
function end(pid) {
  if (WINDOWS) spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  else try { process.kill(-pid, 'SIGKILL'); } catch { try { process.kill(pid, 'SIGKILL'); } catch { /* gone already */ } }
}

function apart(row, target, options, { signal, scratch }) {
  return new Promise((yes, no) => {
    // Its temporary files go in one folder, removed at the end, because a script that is ended cannot tidy up. Not on macOS: there the path becomes too long for a browser's socket.
    const temp = process.platform === 'darwin' ? {} : { TMPDIR: scratch(), TEMP: scratch(), TMP: scratch() };
    const child = fork(fileURLToPath(HERE), ['--worker'], { stdio: ['ignore', 'ignore', 'pipe', 'ipc'], detached: !WINDOWS, windowsHide: true, execArgv: [], env: { ...process.env, ...temp } });
    let answer = null, reason = null, err = ''; const cut = (why) => { if (reason || answer) return; reason = why; end(child.pid); };
    const late = setTimeout(() => cut(fail(`gave no answer in ${row.limit} s, so it was given up`, 'ELATE')), row.limit * 1000), halt = () => cut(fail('stopped', 'ESTOPPED'));
    signal.addEventListener('abort', halt, { once: true }); if (signal.aborted) halt();
    child.stderr.setEncoding('utf8').on('data', (d) => { err = (err + d).slice(-4000); });
    child.on('message', (m) => { answer = m; }); child.on('error', (e) => { reason ||= e; });
    child.on('close', (code) => {
      clearTimeout(late); signal.removeEventListener('abort', halt);
      if (answer && !answer.error) yes(answer.value);
      else no(reason || fail(answer?.error || `crashed${code ? ` (exit ${code})` : ''}${err ? `: ${err.split('\n').find((l) => /^\w*Error\b/.test(l)) || err.trim().split('\n').pop()}` : ''}`, 'ECRASHED'));
    });
    child.send({ from: row.apart, id: row.id, target, options }, (e) => { if (e) reason ||= e; });
  });
}

/** The other side of apart(). */
function worker() {
  // If the run itself was ended by force, finish here first: take() closes its own browser, and ending it halfway would leave that running.
  process.once('disconnect', () => setTimeout(leave, 120_000).unref());
  const leave = () => { const own = process.env.TEMP || process.env.TMPDIR || ''; if (/^sn-run-/.test(basename(own))) rmSync(own, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); process.exit(0); };
  process.once('message', async ({ from, id, target, options }) => {
    let m; try { m = { value: await (await import(from)).STAGES.find((r) => r.id === id).take(target, options, {}) }; } catch (e) { m = { error: e?.message || String(e) }; }
    if (process.connected) process.send(m, () => process.exit(0)); else leave();
  });
}

function beside(row, target, options, { signal }) {
  return new Promise((yes, no) => {
    const stop = new AbortController(), late = setTimeout(() => { no(fail(`gave no answer in ${row.limit} s, so it was given up`, 'ELATE')); stop.abort(); }, (row.limit ?? 60) * 1000);
    const halt = () => { no(fail('stopped', 'ESTOPPED')); stop.abort(); }; signal.addEventListener('abort', halt, { once: true }); if (signal.aborted) halt();
    Promise.resolve().then(() => row.take(target, options, { signal: stop.signal })).then(yes, no).finally(() => { clearTimeout(late); signal.removeEventListener('abort', halt); });
  });
}

/* ── The machine ────────────────────────────────────────────────────────── */

const clamp = (n, least, most) => Math.max(least, Math.min(most, Math.floor(n)));
/** How many at once: { light, browsers }. A browser measuring one of the demo pages took 0.6 GB; 0.7 is allowed for each, and 1 GB left free. */
export function pool({ cores = availableParallelism(), free = freemem(), total = totalmem(), jobs = null, platform = process.platform } = {}) {
  if (jobs) return { light: jobs, browsers: jobs };
  const gb = (platform === 'darwin' ? Math.max(free, total / 4) : free) / 2 ** 30; // macOS counts what it could give back at once as used (a quarter is an estimate)
  return { light: clamp(cores - 1, 1, 8), browsers: clamp(Math.min(cores / 3, (gb - 1) / 0.7), 1, 3) };
}

/** 'dark', 'light' or null. A browser without a window still follows it, so it decides what is measured. */
function theme() {
  const ask = (cmd, args) => { try { return spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, timeout: 3000 }).stdout || ''; } catch { return ''; } };
  if (WINDOWS) return /0x0\b/.test(ask('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize', '/v', 'AppsUseLightTheme'])) ? 'dark' : 'light';
  return process.platform === 'darwin' ? (/dark/i.test(ask('defaults', ['read', '-g', 'AppleInterfaceStyle'])) ? 'dark' : 'light') : null;
}
let eyes; // the browser, its build and the theme: a result holds only for these
const drawnBy = () => (eyes ??= (() => { const b = findBrowser(), s = b && stat(b.path); return { name: b?.name ?? null, build: s ? `${s.size} ${Math.round(s.mtimeMs)}` : null, theme: b ? theme() : null }; })());

/* ── Unfinished runs ────────────────────────────────────────────────────── */

const runsAt = (dir) => join(resolve(dir), FOLDER, 'runs');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

/** Runs that were cut short, newest first: { file, head, done, busy }. A line that was cut off is skipped. */
export function unfinished({ dir = '.' } = {}) {
  let files; try { files = readdirSync(runsAt(dir)).filter((f) => f.endsWith('.jsonl')).map((f) => join(runsAt(dir), f)); } catch { return []; }
  return files.map((file) => ({ file, time: stat(file)?.mtimeMs ?? 0 })).sort((a, b) => b.time - a.time).flatMap(({ file, time }) => {
    let head = null; const done = new Map();
    for (const l of readFileSync(file, 'utf8').split('\n')) try { const e = JSON.parse(l); if (e.targets) head = e; else done.set(`${e.target}|${e.stage}`, e); } catch { /* cut short */ }
    return head ? [{ file, head, done, busy: head.pid !== process.pid && alive(head.pid) && Date.now() - time < 600_000 }] : [];
  });
}

function journal(dir, head, before) {
  const file = before?.file ?? join(runsAt(dir), `${Date.now().toString(36)}-${process.pid}-${Math.random().toString(36).slice(2, 6)}.jsonl`), done = before?.done ?? new Map(); let works = true;
  const put = (row) => { if (works) try { appendFileSync(file, `${before || row.targets ? '\n' : ''}${JSON.stringify(row)}\n`); } catch { works = false; } };
  try { mkdirSync(runsAt(dir), { recursive: true }); for (const old of unfinished({ dir }).slice(10)) if (!old.busy) rmSync(old.file, { force: true }); } catch { works = false; }
  put({ ...head, pid: process.pid });
  return { done, add: (target, stage, key, data) => put({ target, stage, key, ...(data === undefined ? {} : { data }) }), drop: () => { try { rmSync(file, { force: true }); } catch { /* left for the next run to clear */ } }, kept: () => works };
}

/* ── The run ────────────────────────────────────────────────────────────── */

const RANK = { through: 0, 'needs eyes': 1, stopped: 2, 'not checked': 3, 'not reached': 4 };
/** Best first: through, needs eyes, stopped, not checked, not reached. Among the stopped, those that came furthest. */
export const order = (results) => [...results].sort((a, b) => RANK[a.status] - RANK[b.status] || (a.status === 'stopped' ? b.stages.length - a.stages.length || a.stops.length - b.stops.length : a.looks.length - b.looks.length) || a.weigh - b.weigh || (a.name < b.name ? -1 : 1));

/** Short names that still tell the designs apart: the path below the folder they share. */
function names(targets) {
  const local = targets.filter((t) => !isAddress(t)).map((t) => slashes(resolve(t)).split('/')); let n = 0;
  if (local.length) while (local.every((p) => n < p.length - 1 && p[n] === local[0][n])) n++;
  return targets.map((t) => (isAddress(t) ? t : slashes(resolve(t)).split('/').slice(n).join('/')));
}

/**
 * Check designs. Options: stages (ids), reach, kind, jobs, budget (ms), firstGood, fresh, dir (the project), rows (a table
 * in place of STAGES), before (one of unfinished()), signal (ends it early), say(result, n, of, widest name) for each one as it finishes.
 * → { results in order, counts, stages, over, ms, made, kept, drawnBy, unfinished, note }.
 * over is null, or why it ended early: 'budget', 'first-good', 'interrupted'.
 */
export async function run(targets, { stages = null, reach = 'ours', kind = 'page', jobs = null, budget = null, firstGood = null, fresh = false, dir = '.', rows = STAGES, before = null, signal = null, say = () => {} } = {}) {
  if (!LIMIT[kind]) throw fail(`--kind is ${Object.keys(LIMIT).join(', ')}.`, 'EUSAGE');
  if (!LIMIT[kind][reach]) throw fail(`--reach is ${Object.keys(LIMIT.page).join(', ')}.`, 'EUSAGE');
  const unknown = (stages ?? []).filter((s) => !rows.some((r) => r.id === s)); if (unknown.length) throw fail(`There is no stage called ${unknown.join(', ')}. There are ${rows.map((r) => r.id).join(', ')}.`, 'EUSAGE');
  const plan = rows.filter((r) => (stages ? stages.includes(r.id) : !r.asked)), options = { reach, kind };
  if (plan.some((r) => r.browser && r.apart) && !findBrowser()) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser. --stages audit needs none.', 'ENOBROWSER');
  const t0 = performance.now(), room = pool({ jobs }), halt = new AbortController(), spent = new Map(), running = new Map(), madeNow = new Set(); let over = null, made = 0, kept = 0, temp = null, told = 0;
  let note = null; try { note = prepare({ dir }); } catch { /* cannot be written: remember() says so later */ }
  const local = (t) => (isAddress(t) ? t : slashes(relative(resolve(dir), resolve(t))) || t), short = names(targets), wide = Math.min(44, Math.max(0, ...short.map((n) => n.length)));
  const log = journal(dir, { at: new Date().toISOString().slice(0, 19), targets: targets.map(local), stages: plan.map((r) => r.id), reach, kind, fresh }, before);
  const scratch = () => (temp ??= mkdtempSync(join(tmpdir(), 'sn-run-')));
  const items = targets.map((target, i) => ({ i, target, name: short[i], at: 0, key: undefined, held: {}, status: null, reason: '', stops: [], looks: [], notes: [], stages: [], weigh: 0 }));

  const stop = (why) => { over ??= why; halt.abort(); };
  const interrupted = () => stop('interrupted'); signal?.addEventListener('abort', interrupted, { once: true }); if (signal?.aborted) interrupted();
  const wall = budget && setTimeout(() => stop('budget'), budget);

  const finish = (x, status, reason) => { x.status = status; x.reason = reason; x.held = {}; say(x, ++told, items.length, wide); };
  const chosen = (row) => Object.fromEntries((row.needs ?? []).map((n) => [n, options[n]]));
  const key = (x, row) => keyFor(x.target, { tool: [...[row.tool ?? []].flat(), String(row.take)], options: { ...chosen(row), ...(row.browser && row.apart ? { drawnBy: drawnBy() } : {}) } });

  /** Read one stage's facts, and move the design on or stop it. */
  const settle = (x, row, value, ms, old) => {
    const v = row.read(value, options); x.held[row.data ?? row.id] = value; x.stages.push({ id: row.id, ms: Math.round(ms), kept: old }); x.looks.push(...(v.looks ?? []).map((l) => ({ ...l, stage: row.id }))); if (v.note) x.notes.push(v.note); x.weigh += v.weigh ?? 0;
    if (v.stops?.length) { x.stops = v.stops.map((s) => ({ ...s, stage: row.id })); finish(x, 'stopped', `at ${row.id}`); } else x.at++;
  };
  /** Go on as far as what is already known allows. Leaves the key of the next stage in x.key. */
  const advance = (x) => {
    try {
      while (!x.status) {
        const row = plan[x.at];
        if (!row) { if (!x.stages.length) finish(x, 'not checked', `none of these stages reads ${isAddress(x.target) ? 'an address' : `${extname(x.target) || 'such'} files`}`); else finish(x, x.looks.length ? 'needs eyes' : 'through', ''); return; }
        if (!row.fits?.(x.target) && row.fits) { x.at++; continue; }
        const name = row.data ?? row.id; if (name in x.held) { settle(x, row, x.held[name], 0, false); continue; }
        x.key = key(x, row); const past = log.done.get(`${local(x.target)}|${name}`), mine = past && past.key === x.key;
        const old = mine && 'data' in past ? { value: past.data } : !fresh || mine || madeNow.has(x.key) ? recall(x.key, { dir }) : null; if (!old) return;
        kept++; settle(x, row, old.value, 0, true);
      }
    } catch (e) { finish(x, 'not checked', e.message); }
  };
  const work = async (x, row) => {
    const began = performance.now(), k = x.key; let same = true, mine = false;
    try {
      const value = await remember(k, () => { mine = true; return (row.apart ? apart : beside)(row, x.target, chosen(row), { signal: halt.signal, scratch }); }, { dir, fresh: fresh && !madeNow.has(k), still: (v) => { try { same = key(x, row) === k; } catch { same = false; } return same && (row.sure?.(v) ?? true); } });
      const ms = performance.now() - began; if (mine) { made++; madeNow.add(k); const s = spent.get(row.id) ?? [0, 0]; spent.set(row.id, [s[0] + ms, s[1] + 1]); } else kept++;
      log.add(local(x.target), row.data ?? row.id, k, k ? undefined : value);
      if (!same) x.looks.push({ id: 'changed', said: 'the file, or the check itself, was changed during the measuring: run it again', stage: row.id });
      settle(x, row, value, mine ? ms : 0, !mine);
    } catch (e) { if (e.code !== 'ESTOPPED' && !x.status) finish(x, 'not checked', `${row.id}: ${e.message}`); }
  };

  const expect = (row) => { const [ms, n] = spent.get(row.id) ?? [0, 0]; return n ? ms / n : (row.about ?? 1) * 1000; };
  const next = () => {
    if ([...running.values()].some((r) => r.row.alone)) return null;
    const ready = items.filter((x) => !x.status && !running.has(x)).sort((a, b) => (firstGood ? b.at - a.at : a.at - b.at) || a.i - b.i); // for the first good ones, take each design to its end; otherwise the cheapest check first
    for (const x of ready) {
      const row = plan[x.at]; if (budget && performance.now() - t0 + expect(row) > budget) continue; // it would not finish in time
      if (row.alone) return running.size ? null : x;
      if ([...running.values()].filter((r) => !!r.row.browser === !!row.browser).length < (row.browser ? room.browsers : room.light)) return x;
    }
    return null;
  };
  const start = (x) => { const row = plan[x.at]; running.set(x, { row, done: work(x, row).then(() => advance(x)).finally(() => running.delete(x)) }); };
  const enough = () => { if (firstGood && !over && items.filter((x) => x.status === 'through').length >= firstGood) over = 'first-good'; return over; };

  try {
    for (const x of items) { if (enough()) break; advance(x); await new Promise(setImmediate); }
    for (;;) {
      for (let x; !enough() && (x = next());) start(x);
      if (!running.size) break;
      await Promise.race([...running.values()].map((r) => r.done));
    }
  } finally { clearTimeout(wall); signal?.removeEventListener('abort', interrupted); if (temp) await rm(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }).catch(() => {}); } // a browser still closing may hold a file: a few MB in the temporary folder are not worth a run
  const left = items.filter((x) => !x.status); if (left.length) over ??= 'budget';
  const why = { budget: 'the time was up', 'first-good': `${plural(firstGood, 'design')} came through first`, interrupted: 'the run was stopped' }[over];
  for (const x of left) { x.status = 'not reached'; x.reason = `${x.stages.length ? `passed ${x.stages.map((s) => s.id).join(', ')}; ` : ''}${why}`; }

  const open = items.filter((x) => RANK[x.status] > 2).length; if (!open) log.drop();
  const results = order(items).map(({ target, name, status, reason, stops, looks, notes, stages: done, weigh }) => ({ target, name, status, reason, stops, looks, notes, stages: done, weigh }));
  const counts = Object.fromEntries(Object.keys(RANK).map((s) => [s, results.filter((r) => r.status === s).length]));
  return { results, counts, stages: plan.map((r) => r.id), reach, kind, over, ms: Math.round(performance.now() - t0), made, kept, unkept: stats({ dir }).unkept, drawnBy: plan.some((r) => r.browser && r.apart) ? drawnBy() : null, unfinished: open > 0 && log.kept(), note };
}

/* ── Which designs ──────────────────────────────────────────────────────── */

const list = (dir) => { try { return readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)); } catch { return []; } };
const passed = (name) => name === 'node_modules' || name.startsWith('.');

function pagesIn(dir, fits) {
  const own = (test) => list(dir).filter((e) => e.isFile() && fits(e.name) && test(e.name)).map((e) => join(dir, e.name)), pages = own(isPage); if (pages.length) return pages; // pictures beside a page belong to it
  const below = list(dir).filter((e) => e.isDirectory() && !passed(e.name)).map((e) => join(dir, e.name, 'index.html')).filter((f) => stat(f)?.isFile()); return below.length ? below : own(() => true);
}

function glob(pattern, cwd, fits) {
  const parts = pattern.replace(/\\/g, '/').split('/'), still = []; while (parts.length > 1 && !/[*?{]/.test(parts[0])) still.push(parts.shift());
  const text = parts.join('/').replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*\*\/|\*\*|\*|\?|\{([^{}]*)\}/g, (m, set) => (m === '**/' ? '(?:[^/]+/)*' : m === '**' ? '.*' : m === '*' ? '[^/]*' : m === '?' ? '[^/]' : `(?:${set.split(',').map((s) => s.replace(/\*/g, '[^/]*')).join('|')})`));
  const test = new RegExp(`^${text}$`, process.platform === 'linux' ? '' : 'i'), deep = parts.includes('**') ? 12 : parts.length, out = [];
  const walk = (dir, name, depth) => { for (const e of list(dir)) { const n = name ? `${name}/${e.name}` : e.name; if (e.isDirectory()) { if (depth < deep && !passed(e.name)) walk(join(dir, e.name), n, depth + 1); } else if (test.test(n) && fits(n)) out.push(join(dir, e.name)); } };
  walk(resolve(cwd, still.join('/') || (pattern.startsWith('/') ? '/' : '.')), '', 1);
  return out;
}

/** Files, folders, globs and addresses → { targets, missing }. `fits` says what a folder or glob may yield; a file named outright is always taken. A shell that leaves "*" alone (cmd, PowerShell) is no trouble. */
export function find(args, { cwd = process.cwd(), fits = isPage } = {}) {
  const got = new Map(), missing = [];
  for (const a of args) {
    if (isAddress(a)) { got.set(a, a); continue; }
    const path = resolve(cwd, a), s = stat(path), here = s?.isFile() ? [path] : s?.isDirectory() ? pagesIn(path, fits) : /[*?{]/.test(a) ? glob(a, cwd, fits) : [];
    if (!here.length) missing.push(a); for (const f of here) got.set(process.platform === 'linux' ? f : f.toLowerCase(), f);
  }
  return { targets: [...got.values()], missing };
}

/* ── Telling ────────────────────────────────────────────────────────────── */

const seconds = (ms) => (ms < 950 ? `${Math.round(ms)} ms` : ms < 90_000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s`);
/** '60s', '2m', '1.5h', '500ms' or plain seconds → milliseconds. */
export function duration(text) {
  const m = /^(\d+(?:\.\d+)?)\s*(ms|s|m|min|h)?$/.exec(String(text).trim()), n = m && Number(m[1]) * { ms: 1, s: 1000, m: 60_000, min: 60_000, h: 3_600_000 }[m[2] || 's'];
  if (!n) throw fail(`--budget is a time such as 60s or 5m, not "${text}".`, 'EUSAGE'); return n;
}

const cut = (s, n) => (s.length > n ? `${s.slice(0, Math.max(1, n - 1)).trimEnd()}…` : s);
const detail = (r) => (r.status === 'stopped' ? `${r.reason}: ${r.stops[0].said}${r.stops.length > 1 ? ` (and ${r.stops.length - 1} more)` : ''}` : r.reason || (r.looks.length ? `${r.looks[0].said}${r.looks.length > 1 ? ` (and ${r.looks.length - 1} more)` : ''}` : r.notes.join(', ') || `passed ${r.stages.map((s) => s.id).join(', ')}`));
const time = (r) => (r.stages.length && r.stages.every((s) => s.kept || !s.ms) ? 'kept' : seconds(r.stages.reduce((n, s) => n + s.ms, 0)));

/** One line, printed when a design is finished. `wide` is the room for names. */
export function line(r, n, of, wide = 0, width = 120) {
  const head = `${String(n).padStart(String(of).length)} of ${of}  ${r.status.padEnd(11)}  ${r.name.padEnd(wide)}  `, tail = `  ${time(r)}`;
  return head + cut(detail(r), Math.max(24, Math.min(width, 160) - head.length - tail.length)) + tail;
}

const sum = (r) => Object.entries(r.counts).filter(([, n]) => n).map(([s, n]) => (s === 'needs eyes' ? `${n} ${n === 1 ? 'needs' : 'need'} eyes` : `${n} ${s}`)).join(', ');
const ending = (r) => ({ budget: 'Stopped when the time was up.', 'first-good': 'Stopped as soon as there were enough.', interrupted: 'Stopped by hand.' }[r.over] || null);
const quote = (f) => (/[\s&()'"]/.test(f) ? `"${f}"` : f);

/** The whole run as text: one block for each outcome, best first, then what to do next. */
export function report(r, { cwd = process.cwd() } = {}) {
  const wide = Math.min(44, Math.max(0, ...r.results.map((x) => x.name.length))), out = []; let was = null;
  for (const x of r.results) {
    if (was && was !== x.status) out.push(''); const head = (was === x.status ? '' : x.status.toUpperCase()).padEnd(13), pad = ' '.repeat(15 + wide); was = x.status;
    const lines = x.status === 'stopped' ? x.stops.map((s, i) => `${i ? '' : `${x.reason}  `}${s.said}`) : x.status === 'needs eyes' ? x.looks.map((l) => l.said) : [detail(x)];
    out.push(`${head}${x.name.length > wide ? `${x.name}\n${pad}` : `${x.name.padEnd(wide)}  `}${lines.slice(0, 4).join(`\n${pad}`)}${lines.length > 4 ? `\n${pad}and ${lines.length - 4} more: --json or --out has them all` : ''}`);
  }
  out.push('', `${sum(r)}. ${[ending(r), `${seconds(r.ms)}: ${plural(r.made, 'result')} made, ${r.kept} kept from before.`].filter(Boolean).join(' ')}`);
  if (r.drawnBy?.theme) out.push(`Drawn in ${r.drawnBy.name} in the ${r.drawnBy.theme} theme, as this computer is set.`);
  if (r.unkept) out.push(`Results could not be kept (${r.unkept}), so the next run measures again.`); if (r.note) out.push(r.note);
  if (r.unfinished) out.push(`To go on with the rest: node run.mjs --resume`);
  const good = r.results.filter((x) => x.status === 'through' || x.status === 'needs eyes');
  if (good.length) out.push(`Nothing here is a judgement of the design. Next, from someone who did not make them:`, `  node gate.mjs ${good.slice(0, 6).map((x) => quote(isAddress(x.target) ? x.target : slashes(relative(cwd, x.target)) || x.name)).join(' ')} --blind judging`);
  return out.join('\n');
}

const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const HEADING = { through: 'Through', 'needs eyes': 'Needs eyes', stopped: 'Stopped', 'not checked': 'Could not be checked', 'not reached': 'Not reached' };

/** The run as one page: the designs that are left, at desk and phone size, and why the others are not. `from` is the folder it will be written to. */
export function page(r, { from = '.', at = new Date() } = {}) {
  const href = (t) => html(isAddress(t) ? t : slashes(relative(resolve(from), resolve(t))).split('/').map((p) => (p === '..' ? p : encodeURIComponent(p))).join('/'));
  const points = (l) => (l.length ? `<ul>${l.map((x) => `<li>${html(x.said)}</li>`).join('')}</ul>` : ''), of = (s) => r.results.filter((x) => x.status === s);
  const spent = (x) => x.stages.map((s) => `${s.id} ${s.kept ? 'kept' : s.ms ? seconds(s.ms) : 'with it'}`).join(', ');
  const view = (x, k, w, h) => `<div class="v ${k}"><iframe data-src="${href(x.target)}" width="${w}" height="${h}" title="${html(x.name)}, ${k} size" tabindex="-1" scrolling="no" sandbox="allow-scripts allow-same-origin"></iframe></div>`;
  const shown = (x) => `<article><div class="pair" aria-hidden="true">${view(x, 'desk', 1440, 900)}${view(x, 'phone', 390, 844)}</div><div class="say"><h3><a href="${href(x.target)}">${html(x.name)}</a></h3>${x.notes.length ? `<p>${html(x.notes.join(', '))}</p>` : ''}${points(x.looks)}<p class="q">${spent(x)}</p></div></article>`;
  const told = (x) => `<article class="row"><h3><a href="${href(x.target)}">${html(x.name)}</a></h3><div class="say">${x.stops.length ? `<p>${html(x.reason)}</p>${points(x.stops)}` : `<p>${html(x.reason)}</p>`}</div></article>`;
  const n = r.results.length, good = of('through').length, eyes = of('needs eyes').length;
  const title = good ? `${good} of ${n} came through` : eyes ? `${eyes} of ${n} ${eyes === 1 ? 'needs' : 'need'} eyes` : `None of ${n} came through`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>
:root{color-scheme:light dark;--g:light-dark(#f4f4f2,#141414);--i:light-dark(#1a1a19,#ecece9);--q:light-dark(#5d5d59,#a3a39e);--l:light-dark(#d7d7d3,#343432)}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--g);color:var(--i);font:17px/1.5 system-ui,sans-serif;padding:clamp(20px,5vw,72px)}main{max-width:1160px;margin:auto}
h1{font-size:clamp(32px,5vw,56px);line-height:1.05;letter-spacing:-.025em;margin:0 0 16px;text-wrap:balance}h1+p{margin:0 0 clamp(36px,5vw,64px);color:var(--q);max-width:44em}
h2{font-size:22px;line-height:1.25;font-weight:600;margin:clamp(44px,6vw,80px) 0 12px}h2 span{color:var(--q);font-weight:400;font-variant-numeric:tabular-nums}
article{border-top:1px solid var(--l);padding:24px 0;display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:20px clamp(20px,3vw,40px)}.row{grid-template-columns:minmax(0,1fr) minmax(0,2.4fr);padding:10px 0 14px}
.pair{display:flex;gap:12px;align-items:flex-start}.v{position:relative;overflow:hidden;border-radius:4px;background:#fff;min-width:0;outline:1px solid var(--l)}.desk{flex:1.6;aspect-ratio:1440/900}.phone{flex:.4621;aspect-ratio:390/844}
iframe{border:0;position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}
h3{font-size:17px;font-weight:600;margin:0;overflow-wrap:anywhere}h3 a{display:inline-block;padding:8px 0;min-height:44px;color:inherit;text-underline-offset:.2em;text-decoration-thickness:1px;text-decoration-color:var(--q)}@media(hover:hover){a:hover{text-decoration-color:currentColor}}a:focus-visible{outline:2px solid;outline-offset:3px}
.say p{margin:0 0 6px}.row .say{padding-top:8px}ul{margin:6px 0 12px;padding:0;list-style:none}li{padding:3px 0 3px 18px;text-indent:-18px;overflow-wrap:anywhere}li::before{content:"";display:inline-block;width:6px;height:1px;background:currentColor;margin-right:12px;vertical-align:.3em}
.q,.note{color:var(--q)}.say .q{margin-top:12px;font-size:15px}.note{max-width:38em;margin-top:clamp(44px,6vw,80px)}
@media(max-width:760px){article,.row{grid-template-columns:minmax(0,1fr)}.row{gap:0}}
</style></head><body><main>
<h1>${title}</h1>
<p>${html([`${r.stages.join(', ')}.`, ending(r), `${seconds(r.ms)}, ${plural(r.made, 'result')} made and ${r.kept} kept from before.`, r.drawnBy?.theme && `Drawn in ${r.drawnBy.name} in the ${r.drawnBy.theme} theme.`, `${at.getDate()} ${at.toLocaleString('en-GB', { month: 'long' })} ${at.getFullYear()}.`].filter(Boolean).join(' '))}</p>
${Object.keys(RANK).filter((s) => of(s).length).map((s) => `<section><h2>${HEADING[s]} <span>${of(s).length}</span></h2>\n${of(s).map(s === 'through' || s === 'needs eyes' ? shown : told).join('\n')}</section>`).join('\n')}
<p class="note">Through means that no check found anything. Needs eyes means that nothing stopped it, but a person should look at what is listed. Neither says that a design is good: that takes someone who did not make it.</p>
</main>
<script>
// A preview runs only while it is near the screen, so forty designs that move do not all move at once.
const fit=()=>{for(const f of document.querySelectorAll('iframe'))f.style.transform='scale('+f.parentNode.clientWidth/f.width+')'};fit();addEventListener('resize',fit);
const near=new IntersectionObserver((l)=>{for(const e of l){const f=e.target.firstElementChild;if(e.isIntersecting)f.src=f.dataset.src;else if(f.src)f.removeAttribute('src')}},{rootMargin:'400px'});
document.querySelectorAll('.v').forEach((v)=>near.observe(v));
</script></body></html>
`;
}

/* ── Command line ───────────────────────────────────────────────────────── */

const help = () => { const l = readFileSync(new URL(HERE), 'utf8').split('\n').map((x) => x.replace(/^ \* ?/, '')); return l.slice(l.findIndex((x) => /^ {2}node run\.mjs/.test(x)), l.findIndex((x) => x.startsWith('To add a check'))).join('\n').trimEnd(); };

async function main(argv) {
  if (!argv.length || argv.includes('--help') || argv.includes('-h')) { console.log(help()); process.exitCode = argv.length ? 0 : 2; return; }
  const usage = (m) => fail(m, 'EUSAGE');
  const has = (n) => { const i = argv.indexOf(`--${n}`); if (i < 0) return false; argv.splice(i, 1); return true; };
  const take = (n) => { const i = argv.indexOf(`--${n}`); if (i < 0) return null; const [, v] = argv.splice(i, 2); if (v === undefined || v.startsWith('--')) throw usage(`--${n} needs a value.`); return v; };
  const whole = (n, v) => { if (v !== null && !(Number.isInteger(Number(v)) && Number(v) > 0)) throw usage(`--${n} is a whole number from 1, not "${v}".`); return v === null ? null : Number(v); };
  const json = has('json'), force = has('force'), fresh = has('fresh'), resume = has('resume');
  const good = argv.indexOf('--first-good'), firstGood = good < 0 ? null : /^\d+$/.test(argv[good + 1] ?? '') ? whole('first-good', argv.splice(good, 2)[1]) : (argv.splice(good, 1), 3);
  let stages = take('stages')?.split(/[\s,]+/).filter(Boolean) ?? null; const jobs = whole('jobs', take('jobs')), time = take('budget'), budget = time === null ? null : duration(time), out = take('out');
  let reach = take('reach'), kind = take('kind'), before = null;
  const odd = argv.find((a) => a.startsWith('-')); if (odd) throw usage(`There is no option ${odd}. Run it without anything to see them all.`);
  if (out && existsSync(out) && !force) throw usage(`${out} exists. Add --force to write over it, or name another file.`);
  if (out && !stat(dirname(resolve(out)))?.isDirectory()) throw usage(`There is no folder ${dirname(resolve(out))} to write ${basename(out)} in.`);

  const tell = json ? (t) => console.error(t) : (t) => console.log(t);
  let { targets, missing } = find(argv, { fits: (t) => STAGES.some((s) => (stages ? stages.includes(s.id) : !s.asked) && s.fits(t)) }); if (missing.length && !(stages ?? []).some((s) => !STAGES.some((r) => r.id === s))) throw usage(`No page found at ${missing.join(', ')}. Give .html files, a folder with some in it, a glob or an address.`);
  if (out) targets = targets.filter((t) => isAddress(t) || resolve(t) !== resolve(out)); // last time's report is not a design
  if (resume) {
    const id = (l) => l.map((t) => (isAddress(t) ? t : resolve(t))).sort().join('\n'), all = unfinished();
    before = (targets.length ? all.find((u) => id(u.head.targets) === id(targets)) : all[0]) ?? null;
    if (before?.busy) throw usage(`That run is still going (process ${before.head.pid}). Wait for it to end.`);
    if (!before && !targets.length) throw usage('No unfinished run here. Start one: node run.mjs designs/*.html');
    if (!before) tell('No unfinished run of these designs, so this starts from the beginning.');
    else { targets = before.head.targets.map((t) => (isAddress(t) ? t : resolve(t))); stages ??= before.head.stages; reach ??= before.head.reach; kind ??= before.head.kind; }
  }
  if (!targets.length) throw usage('Name the designs: node run.mjs designs/*.html');

  const stop = new AbortController(); let asked = 0;
  const halt = () => { if (asked++) process.exit(1); tell('\nStopping. Press Ctrl+C again to leave at once.'); stop.abort(); };
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, halt);
  const width = process.stdout.columns || 140;
  const r = await run(targets, { stages, jobs, budget, firstGood, before, reach: reach ?? 'ours', kind: kind ?? 'page', fresh: fresh || !!before?.head.fresh, signal: stop.signal, say: (x, n, of, wide) => tell(line(x, n, of, wide, width)) });
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.off(s, halt);
  if (out) writeFileSync(out, page(r, { from: dirname(resolve(out)) }));
  if (json) console.log(JSON.stringify(out ? { ...r, out } : r, null, 2)); else console.log(`\n${report(r)}${out ? `\nwrote ${out}` : ''}`);
  process.exitCode = r.over !== 'interrupted' && r.counts.through + r.counts['needs eyes'] ? 0 : 1;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === HERE) {
  if (process.argv[2] === '--worker' && process.send) worker();
  else main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; });
}
