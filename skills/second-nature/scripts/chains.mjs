#!/usr/bin/env node
/**
 * second-nature · chains.mjs
 *
 * Splits a large application into chains of work that hold together: what each one makes, what it needs, which files are
 * its own, and the check that ends it. Then says whether splitting pays at all. Often it does not, and it says so.
 *
 *   node chains.mjs new "Field notes" --tasks "log a visit, plan a route" [--out chains.json]    a plan to change
 *   node chains.mjs check [chains.json]        cycles, two owners of one file, needs nobody meets, ends nobody can check; one worker or several
 *   node chains.mjs next                       what is done, what is out of date and why, what can start now
 *   node chains.mjs brief look                 everything one worker needs for one chain, on about a page
 *   node chains.mjs pass look [--yes] [--saw "walked it by keyboard"]     runs its checks and writes down what it was built on.
 *                                              Without --yes it only lists the commands. --saw answers a check done by hand
 *   node chains.mjs mine look [file …]         files changed outside what the chain owns (without names: what git says has changed)
 *   node chains.mjs data contracts/data.json   what the screens still have to decide about data: age, failure, offline, two people at once
 *   --plan chains.json   which plan (default)        --json   data        --force   write over a file
 *
 * A chain:  "look": { "hides": "how it looks", "makes": ["contracts/tokens.json"], "needs": ["contracts/frame.json"], "owns": ["contracts/tokens.json"],
 *             "size": 2, "ends": [{ "run": "sn gate look.html", "proves": "…" }, { "act": "Walk it by keyboard", "proves": "…" }], "fails": "what to do then" }
 *   hides   the one decision nobody outside has to know. A chain that only names a step ("do the CSS") hides nothing
 *   needs   a file somebody makes, or one that is there already; "contracts/data.json#things.visit" needs that part only
 *   owns    files and folders ("src/look/") that only this chain writes        size   in any unit, the same for all
 *   reads   true for a chain that writes nothing but its verdict, such as a review
 *
 * What was passed is kept in chains.done.json beside the plan: put it in the repository. A chain is out of date when the content of
 * something it needs has changed since. Spaces and the order of keys in JSON are not a change, and when a chain is done again with
 * the same result, nothing after it has to be.
 *
 * Exits: 0 ok, 1 something must be fixed (check, data), a check failed (pass), or a foreign file (mine), 2 usage.
 * Exports: RULES, starter, check, shape, status, brief, decisions, foreign, overlap, hash. Importing runs nothing.
 */
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const and = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`, round = (n) => Math.round(n * 10) / 10;
/** Writers at once before the check asks why, and the gain below which one worker is the better plan. Both are our judgement. */
export const WRITERS = 3, GAIN = 1.5;
const GOAL = 'Who it is for, and the one thing they can do afterwards that they could not before.';

export const RULES = {
  shape: { level: 'must', why: 'The plan does not say what it means.' },
  cycle: { level: 'must', why: 'Each waits for the other. Join them, or write down the contract that comes first.' },
  unmade: { level: 'must', why: 'It would be invented on the spot, twice and differently.' },
  'two-owners': { level: 'must', why: 'Two writers of one file overwrite each other. Even of pull requests by agents that were only open together in one repository, 20 pairs in 100 conflicted, and 42 when the agents were different products (Xu et al. 2026).' },
  outside: { level: 'must', why: 'It makes something it does not own.' },
  'no-end': { level: 'must', why: 'Without a check that can be run, "done" is an opinion.' },
  'no-whole': { level: 'must', why: 'Parts that pass alone fail together. Somebody has to own the whole.' },
  command: { level: 'must', why: 'The check cannot be run.' },
  goal: { level: 'should', why: 'Every brief begins with it. Without it each worker settles arguments alone.' },
  hides: { level: 'should', why: 'Cut along decisions that may change, not along steps (Parnas 1972).' },
  fails: { level: 'should', why: 'When the check fails late in the day, the next move should already be known.' },
  crowd: { level: 'should', why: 'Agents working together did worse with each one added: 69, 47 and 30 of 100 with two, three and four, on 46 tasks (CooperBench 2026).' },
  'by-hand': { level: 'should', why: 'A check done by hand is skipped first. Add one that runs.' },
  same: { level: 'should', why: 'The whole is checked with nothing new. Use other data and other paths than the parts were built with.' },
};

/* ── Files ─────────────────────────────────────────────────────────────── */

const tidy = (p) => String(p).replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/(^|\/)(?:\.\/)+/g, '$1').replace(/^\.$/, ''), wide = (p) => { const t = tidy(p); return t === '' ? '**' : t.endsWith('/') ? `${t}**` : t; };
const plainPath = (p) => !/[*?]/.test(p) && !tidy(p).endsWith('/') && tidy(p) !== '';
const safe = (p) => typeof p === 'string' && p.trim() && !/^([a-z]:|\/|~)/i.test(p) && !tidy(p).split('/').includes('..');
const wild = (seg) => new RegExp(`^${seg.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
/** Could two patterns name the same file? "src/a/" is everything in it; * stays within a folder, ** does not. */
export function overlap(a, b) {
  const seg = (x, y) => { if (!/[*?]/.test(x)) return wild(y).test(x); if (!/[*?]/.test(y)) return wild(x).test(y); const h = (s) => s.split(/[*?]/)[0], t = (s) => s.split(/[*?]/).at(-1); return (h(x).startsWith(h(y)) || h(y).startsWith(h(x))) && (t(x).endsWith(t(y)) || t(y).endsWith(t(x))); };
  const go = (x, y) => { if (!x.length && !y.length) return true; if (x[0] === '**') return go(x.slice(1), y) || (y.length > 0 && go(x, y.slice(1))); if (y[0] === '**') return go(y, x); return x.length > 0 && y.length > 0 && seg(x[0], y[0]) && go(x.slice(1), y.slice(1)); };
  const both = (p) => (plainPath(p) ? [wide(p), `${wide(p)}/**`] : [wide(p)]); // "src/look" may be a file or a folder
  return both(a).some((x) => both(b).some((y) => go(x.split('/'), y.split('/'))));
}
/** Is all of `made` inside what is owned? A folder is only covered by itself or by what holds it. */
const covers = (owns, made) => list(owns).some((p) => { const own = wide(p), m = wide(made); if (own === m || own === '**') return true; const top = own.endsWith('/**') ? own.slice(0, -2) : plainPath(p) ? `${own}/` : null; if (top && !/[*?]/.test(top)) return m.startsWith(top) || m === top.slice(0, -1); return !/[*?]/.test(m) && overlap(p, m); });
const SKIP = new Set(['node_modules', '.git']);
const kindOf = (path) => { try { const s = lstatSync(path); return s.isSymbolicLink() ? 'link' : s.isDirectory() ? 'folder' : s.isFile() ? 'file' : null; } catch { return null; } };
/** The files a path or pattern stands for. A link inside a folder is not followed: it may lead out, or round in a circle. */
function files(pattern, dir) {
  let p = wide(pattern); if (plainPath(pattern)) { let k = kindOf(join(dir, p)); if (k === 'link') { try { k = statSync(join(dir, p)).isFile() ? 'file' : null; } catch { k = null; } } if (k !== 'folder') return k === 'file' ? [p] : []; p += '/**'; }
  const fixed = p.split('/'), cut = fixed.findIndex((s) => /[*?]/.test(s)), out = [];
  const walk = (at) => { if (at && kindOf(join(dir, at)) !== 'folder') return; for (const n of readdirSync(join(dir, at)).sort()) { if (SKIP.has(n)) continue; const f = at ? `${at}/${n}` : n, k = kindOf(join(dir, f)); if (k === 'folder') walk(f); else if (k === 'file' && overlap(p, f)) out.push(f); } };
  walk(fixed.slice(0, cut).join('/')); return out;
}
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
/** What a need amounts to: a short sum of its content, or null when it is not there. */
export function hash(need, dir = '.') {
  const [path, part] = String(need).split('#'), found = files(path, dir); if (!found.length) return null; const h = createHash('sha256');
  for (const f of found) { let text = readFileSync(join(dir, f)); if (/\.json$/i.test(f)) { try { let v = JSON.parse(text); if (part) { v = part.split(/[./]/).filter(Boolean).reduce((o, k) => o?.[k], v); if (v === undefined) return null; } text = JSON.stringify(sorted(v)); } catch { text = String(text); } } else if (!text.includes(0)) text = String(text).replace(/\r\n/g, '\n'); h.update(found.length > 1 || f !== tidy(path) ? `${f}\n` : '').update(text); }
  return h.digest('hex').slice(0, 12);
}

/* ── The plan ──────────────────────────────────────────────────────────── */

const chainsOf = (plan) => (plan && typeof plan.chains === 'object' && plan.chains && !Array.isArray(plan.chains) ? Object.entries(plan.chains) : []);
const pathOf = (need) => String(need).split('#')[0];
/** Who makes what each chain needs → Map(chain → Set(chains)). */
function before(plan) { const all = chainsOf(plan), out = new Map(all.map(([id]) => [id, new Set()])); for (const [id, c] of all) for (const need of list(c.needs)) for (const [other, o] of all) if (other !== id && list(o.makes).some((m) => overlap(m, pathOf(need)))) out.get(id).add(other); return out; }
function rings(links) { // groups of chains that wait for each other
  const index = new Map(), low = new Map(), stack = [], out = []; let n = 0;
  const visit = (v) => { index.set(v, n); low.set(v, n++); stack.push(v); for (const w of links.get(v) || []) if (!index.has(w)) { visit(w); low.set(v, Math.min(low.get(v), low.get(w))); } else if (stack.includes(w)) low.set(v, Math.min(low.get(v), index.get(w))); if (low.get(v) === index.get(v)) { const ring = []; let w; do { w = stack.pop(); ring.push(w); } while (w !== v); if (ring.length > 1) out.push(ring.reverse()); } };
  for (const v of links.keys()) if (!index.has(v)) visit(v); return out;
}

/** The plan as time: waves, all of the work, the longest chain of it, and what N writers would gain. */
export function shape(plan, { writers = plan.writers } = {}) {
  if (!(Number.isInteger(writers) && writers > 0)) writers = WRITERS;
  const links = before(plan), all = new Map(chainsOf(plan)), size = (id) => (all.get(id).size > 0 ? all.get(id).size : 1), wave = new Map(), long = new Map(), via = new Map();
  if (rings(links).length) return null;
  const depth = (id) => { if (!wave.has(id)) { let w = 0, l = 0, v = null; for (const b of links.get(id)) { depth(b); w = Math.max(w, wave.get(b) + 1); if (long.get(b) > l) { l = long.get(b); v = b; } } wave.set(id, w); long.set(id, l + size(id)); via.set(id, v); } return wave.get(id); };
  for (const id of all.keys()) depth(id); const waves = []; for (const [id, w] of wave) (waves[w] ??= []).push(id);
  const total = [...all.keys()].reduce((n, id) => n + size(id), 0), last = [...all.keys()].sort((a, b) => long.get(b) - long.get(a))[0], path = []; for (let v = last; v; v = via.get(v)) path.unshift(v);
  const after = new Map(); const tail = (id) => { if (!after.has(id)) after.set(id, size(id) + Math.max(0, ...[...all.keys()].filter((o) => links.get(o).has(id)).map(tail))); return after.get(id); };
  const time = (n) => { const left = new Set(all.keys()), done = new Set(), busy = []; let now = 0; while (left.size || busy.length) { for (const id of [...left].filter((x) => [...links.get(x)].every((b) => done.has(b))).sort((a, b) => tail(b) - tail(a))) if (busy.length < n) { busy.push({ id, at: now + size(id) }); left.delete(id); } busy.sort((a, b) => a.at - b.at); const f = busy.shift(); now = f.at; done.add(f.id); } return now; };
  const days = time(writers), gain = total / days, writing = waves.map((w) => w.filter((id) => !all.get(id).reads).length), most = Math.max(...writing);
  return { waves, total, longest: long.get(last), path, writers, time: days, gain: round(gain), best: round(total / long.get(last)), most, one: gain <= GAIN || most < 2 };
}

/** A command as it is, with nothing a terminal would swallow. */
const plainly = (t) => String(t).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

/** What is wrong with a plan. known: names of `sn` commands that exist. */
export function check(plan, { dir = '.', known = null } = {}) {
  const found = [], add = (rule, at, say) => found.push({ rule, level: RULES[rule].level, at, say, why: RULES[rule].why }), all = chainsOf(plan);
  if (!all.length || all.some(([, c]) => !c || typeof c !== 'object' || Array.isArray(c))) { for (const [id, c] of all) if (!c || typeof c !== 'object' || Array.isArray(c)) add('shape', id, 'It is not an object.'); if (all.length) return { findings: found, shape: null }; add('shape', 'plan', 'It needs "chains": an object with one entry for each chain.'); return { findings: found, shape: null }; }
  if (plan.writers !== undefined && !(Number.isInteger(plan.writers) && plan.writers > 0)) add('shape', 'plan', '"writers" must be a whole number above 0.');
  const WORDS = new Set(['hides', 'makes', 'needs', 'owns', 'size', 'ends', 'fails', 'reads', 'notes']);
  for (const [id, c] of all) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) add('shape', id, 'The name must be lower-case words joined by hyphens.');
    for (const k of Object.keys(c)) if (!WORDS.has(k)) add('shape', id, `"${k}" is not a word a chain knows.`); for (const k of ['makes', 'needs', 'owns']) for (const p of list(c[k])) if (!safe(pathOf(p))) add('shape', id, `"${p}" in "${k}" must be a path inside the project.`);
    if (c.size !== undefined && !(typeof c.size === 'number' && c.size > 0)) add('shape', id, '"size" must be a number above 0.'); if (!list(c.makes).length) add('shape', id, 'It makes nothing. Name the file that shows it is done.');
    for (const m of list(c.makes)) if (!covers(c.owns, m)) add('outside', id, `It makes ${m}, which is not under "owns".`);
    const ends = list(c.ends), runs = ends.filter((e) => typeof e?.run === 'string' && e.run.trim()); if (!ends.length) add('no-end', id, 'Nothing says how it is checked ("ends").'); else if (!runs.length && !c.reads) add('by-hand', id, 'Every check of it is done by hand.');
    for (const n of list(c.needs)) { if (list(c.makes).some((m) => overlap(m, pathOf(n))) && !all.some(([o, x]) => o !== id && list(x.makes).some((m) => overlap(m, pathOf(n))))) add('cycle', id, `It needs ${n}, which it makes itself.`); else if (String(n).includes('#') && files(pathOf(n), dir).length && hash(n, dir) === null) add('unmade', id, `${pathOf(n)} is there and has no part "${String(n).split('#')[1]}".`); }
    for (const e of ends) { if (typeof e?.run !== 'string' && typeof e?.act !== 'string') { add('shape', id, 'A check needs "run" (a command) or "act" (something done by hand), in words.'); continue; } if (/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(e.run || '')) add('shape', id, `The command ${plainly(e.run)} holds characters that hide what it does.`); if (!e?.proves) add('shape', id, `Say what "${e?.run || e?.act}" proves.`); const name = /^sn\s+([a-z-]+)/.exec(e?.run || '')?.[1]; if (name && known && !known.has(name)) add('command', id, `sn ${name} is not a command.`); }
    if (!c.hides) add('hides', id, 'Say which decision it keeps to itself.'); if (!c.fails) add('fails', id, 'Say what to do when its check fails.');
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const [[a, x], [b, y]] = [all[i], all[j]]; const both = list(x.owns).flatMap((p) => list(y.owns).filter((q) => overlap(p, q)).map((q) => (tidy(p) === tidy(q) ? tidy(p) : `${tidy(p)} and ${tidy(q)}`))); if (both.length) add('two-owners', `${a}, ${b}`, `Both own ${both[0]}.`); }
  if (!plan.goal || plan.goal === GOAL) add('goal', 'plan', 'Say who it is for and what they can do afterwards ("goal").');
  const links = before(plan), made = all.flatMap(([, c]) => list(c.makes));
  for (const [id, c] of all) for (const need of list(c.needs)) if (safe(pathOf(need)) && !made.some((m) => overlap(m, pathOf(need))) && !files(pathOf(need), dir).length) add('unmade', id, `It needs ${need}. No chain makes it, and it is not there.`);
  for (const ring of rings(links)) add('cycle', ring.join(', '), `${and(ring)} wait for each other.`);
  const writers = all.filter(([, c]) => !c.reads), ends = writers.filter(([id]) => !writers.some(([o]) => links.get(o).has(id)));
  if (writers.length > 1 && !rings(links).length) { if (ends.length > 1) add('no-whole', and(ends.map(([id]) => id)), 'They all end on their own. Add one chain that needs them all and checks them together.'); }
  if (writers.length > 1 && ends.length === 1) { const seen = new Set(writers.filter(([id]) => id !== ends[0][0]).flatMap(([, c]) => list(c.ends).map((e) => e?.run || e?.act))); if (list(ends[0][1].ends).length && list(ends[0][1].ends).every((e) => seen.has(e?.run || e?.act))) add('same', ends[0][0], 'Its checks are the same as those of the parts.'); }
  const s = found.some((f) => ['cycle', 'shape'].includes(f.rule)) ? null : shape(plan);
  if (s && s.writers > WRITERS) add('crowd', 'plan', `${s.writers} writers at once. ${WRITERS} is where we stop unless there is a reason.`);
  found.sort((a, b) => (a.level === b.level ? 0 : a.level === 'must' ? -1 : 1)); return { findings: found, shape: s };
}

/** Where the work stands. done: what chains.done.json holds. */
export function status(plan, done = {}, { dir = '.' } = {}) {
  done = done && typeof done === 'object' ? done : {};
  const links = before(plan), out = new Map(), all = new Map(chainsOf(plan));
  if (rings(links).length) throw usage('The plan goes round in a circle. Run sn chains check first.');
  const tell = (id) => {
    if (out.has(id)) return out.get(id); const c = all.get(id), was = done[id], needs = list(c.needs).map((n) => ({ need: n, now: hash(n, dir), then: was?.needs?.[n] })), open = [...links.get(id)].filter((b) => tell(b).state !== 'done'); let r;
    const missing = needs.filter((n) => n.now === null).map((n) => n.need), changed = was ? needs.filter((n) => n.now === null || n.now !== n.then).map((n) => n.need) : [], touched = was ? list(c.makes).filter((m) => hash(m, dir) !== was.makes?.[m]) : [];
    if (was && !changed.length && !touched.length) r = { state: 'done', at: was.at }; else if (was && changed.length) r = { state: 'stale', why: `${and(changed.map((n) => (missing.includes(n) ? `${n} is gone` : `${n} changed`)))} since`, blocked: open }; else if (was) r = { state: 'stale', why: `${and(touched)} changed after its check`, blocked: open }; else r = open.length ? { state: 'waiting', blocked: open } : missing.length ? { state: 'waiting', blocked: [], why: `${and(missing)} is not there` } : { state: 'ready' };
    if (r.state === 'stale' && !open.length && !missing.length) r.can = true; if (r.state === 'ready') r.can = true; out.set(id, { id, ...r }); return out.get(id);
  };
  for (const id of all.keys()) tell(id); return [...out.values()].sort((a, b) => [...all.keys()].indexOf(a.id) - [...all.keys()].indexOf(b.id));
}

/** One chain on a page: everything a worker needs who has seen nothing else. */
export function brief(plan, id, { dir = '.', file = 'chains.json' } = {}) {
  const all = new Map(chainsOf(plan)), c = all.get(id); if (!c) throw usage(`There is no chain "${id}". There are: ${[...all.keys()].join(', ')}.`);
  const links = before(plan), users = [...all].filter(([o]) => links.get(o).has(id)), others = [...all].filter(([o, x]) => o !== id && !x.reads).flatMap(([, x]) => list(x.owns)), say = (e) => (e.run ? `\`${e.run}\`` : `By hand: ${e.act}`);
  const needs = list(c.needs).map((n) => { const by = [...all].find(([o, x]) => o !== id && list(x.makes).some((m) => overlap(m, pathOf(n))))?.[0], sum = hash(n, dir); return `- \`${n}\`${by ? `, made by ${by}` : ', there already'}${sum ? ` (now ${sum})` : '. **It is not there yet: do not start.**'}`; });
  return `# ${id}: ${c.hides || 'one part of the work'}\n\n${[plan.name, plan.goal].filter(Boolean).join('. ')}${plan.word ? `\n\nHow it should feel: ${plan.word}.` : ''}\n\n## Make\n\n${list(c.makes).map((m) => `- \`${m}\`${users.filter(([, u]) => list(u.needs).some((n) => overlap(m, pathOf(n)))).map(([u]) => u).reduce((t, u, i) => `${t}${i ? ', ' : ', used by '}${u}`, '')}`).join('\n')}\n${c.notes ? `\n${list(c.notes).join('\n')}\n` : ''}\n## Read first\n\n${needs.length ? `${needs.join('\n')}\n\nThese are settled. If one is wrong or says too little, stop and say so: do not work around it, others build on the same words.` : 'Nothing. This is where it starts.'}\n\n## Write only here\n\n${list(c.owns).map((o) => `- \`${o}\``).join('\n')}\n${others.length ? `\nSomebody else writes ${and([...new Set(others)].map((o) => `\`${tidy(o)}\``))}.\n` : ''}\n## It is done when\n\n${list(c.ends).map((e, i) => `${i + 1}. ${say(e)}\n   ${e.proves}`).join('\n')}\n\nThen \`sn chains pass ${id}${file === 'chains.json' ? '' : ` --plan ${file}`} --yes\`.\n\n## If it is not\n\n${c.fails || 'Say what failed and stop.'} After three tries, stop and hand back what you know.\n\n## Hand back\n\nWhat you made, what you decided that the files do not show, what you did not check, and anything in a contract that got in the way. Before you build, write a plan of a few lines.\n`;
}

/* ── What the screens must decide about data ───────────────────────────── */

const DECIDE = [
  ['old', 'How old may it be and still be shown as it is? In seconds or words: "60 s", "a day", "never old".', 'Without an age, an hour-old figure looks as fresh as a live one (RFC 9111, 5.1).'],
  ['whenOld', 'What is shown while it is fetched again, and when that fails?', 'Old data, marked as old, may stand in when the server fails (RFC 5861, 4).'],
  ['none', 'What is shown when there is none?', 'Never used, cleared and not found are three different things.'],
  ['offline', 'Offline: can it be read, can it be changed, and what does each item say?', 'People trusted sync less when they could not see its state (Marshall and Tang 2012).'],
];
const WRITES = [
  ['twice', 'What keeps it from happening twice when it is sent twice?', 'After a time-out the answer is unknown. PUT and DELETE are defined as repeatable; a POST is not, unless somebody made it so (RFC 9110, 9.2.2).'],
  ['both', 'Two people change it at once: who wins, and what does the other one see?', 'Without a check of the version, such as If-Match, the later save can wipe out the earlier one in silence (RFC 9110, 13.1.1).'],
  ['refused', 'The server says no: what is kept, what is said, where?', 'What a person typed is theirs.'],
];
/** A data contract → the decisions nobody has written down yet. */
export function decisions(contract) {
  const things = contract && typeof contract.things === 'object' && contract.things ? Object.entries(contract.things).map(([id, t]) => [id, t && typeof t === 'object' ? t : {}]) : []; if (!things.length) throw usage('A data contract needs "things": { "visit": { "fields": { … }, "old": "60 s", … } }.');
  const open = []; for (const [id, t] of things) {
    const blank = (v) => v === undefined || v === null || !String(v).trim() || v === '…'; if (!t.fields || !Object.keys(t.fields).length) open.push({ thing: id, key: 'fields', ask: 'Which fields does it have, of what kind, in what unit?', why: 'Two agents agreed who edits which lines and still differed about a default value (CooperBench 2026).' });
    for (const [f, v] of Object.entries(t.fields || {})) if (/number|integer|decimal|amount|duration/i.test(String(v)) && !/\bin\b|count|%|per cent|\bof\b/i.test(String(v))) open.push({ thing: id, key: `fields.${f}`, ask: `"${v}" in what unit?`, why: 'A number without a unit is read two ways.' });
    for (const [k, ask, why] of [...DECIDE, ...(t.writes === false ? [] : WRITES)]) if (blank(t[k])) open.push({ thing: id, key: k, ask, why });
  } return { things: things.length, open };
}
export const foreign = (plan, id, changed, dir = '.') => { const c = plan.chains?.[id]; if (!c) throw usage(`There is no chain "${id}".`); return changed.map((f) => tidy(isAbsolute(f) ? relative(resolve(dir), f) : f)).filter((f) => !covers(c.owns, f) && !/(^|\/)chains\.done\.json$/.test(f)).map((f) => ({ file: f, owner: chainsOf(plan).find(([o, x]) => o !== id && covers(x.owns, f))?.[0] || null })); };

/** A plan to start from: contracts first, one chain for each task, one for the whole, one that only looks. */
export function starter(name, tasks) {
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), ids = tasks.map(slug); if (!ids.length || ids.some((i) => !i) || new Set(ids).size !== ids.length) throw usage('Name the tasks people do, each once: --tasks "log a visit, plan a route"');
  const taken = ids.find((i) => ['frame', 'look', 'data', 'flows', 'parts', 'whole', 'judge'].includes(i)); if (taken) throw usage(`"${taken}" is the name of a chain already. Say the task in more words.`);
  return {
    name, goal: GOAL, word: 'one word', writers: Math.min(2, WRITERS),
    chains: {
      frame: { hides: 'what is in it and what is not', makes: ['contracts/frame.json'], needs: [], owns: ['contracts/frame.json'], size: 1, notes: ['The tasks, the things people handle, the names used for both, and the address of each screen. The skeleton and no more.'], ends: [{ run: 'node -e "JSON.parse(require(\'fs\').readFileSync(\'contracts/frame.json\'))"', proves: 'It can be read' }, { act: 'Read the names aloud to somebody who does the work', proves: 'They are the words people use' }], fails: 'Leave out a task. Two that work beat five that half do.' },
      flows: { hides: 'how each task can go wrong', makes: ids.map((i) => `contracts/flows/${i}.json`), needs: ['contracts/frame.json'], owns: ['contracts/flows/'], size: 2, notes: ['Start from `sn states list`. Each state says in words what is seen.'], ends: [{ run: 'sn states check contracts/flows/*.json', proves: 'Nothing gets stuck, and every failure has an answer' }], fails: 'Fix the flow, never the check. If a state cannot be described in one sentence, it is two states.' },
      data: { hides: 'where the data comes from', makes: ['contracts/data.json'], needs: ['contracts/frame.json'], owns: ['contracts/data.json'], size: 1, ends: [{ run: 'sn chains data contracts/data.json', proves: 'Age, failure, offline and two people at once are decided for each thing' }], fails: 'Ask whoever owns the server. Until then write the assumption into the file.' },
      look: { hides: 'how it looks and feels', makes: ['contracts/tokens.json', 'DESIGN.md', 'look/index.html'], needs: ['contracts/frame.json'], owns: ['contracts/tokens.json', 'DESIGN.md', 'look/'], size: 3, notes: ['Three rough directions side by side for one real screen, then one finished. One pair of hands: a look agreed by several is nobody\'s.'], ends: [{ run: 'sn gate look/index.html --kind tool', proves: 'The floor holds' }, { run: 'sn look look/index.html --kind tool', proves: 'The first thing seen is the one that was meant' }], fails: 'After three rounds the idea is weak, not the finish. Go back to the three directions.' },
      parts: { hides: 'how the shared controls work', makes: ['src/parts/'], needs: ['contracts/tokens.json'], owns: ['src/parts/'], size: 2, notes: ['Only what two tasks need. Everything else belongs to its task.'], ends: [{ run: 'sn audit src/parts', proves: 'Focus, names and states are there' }], fails: 'Give the part back to the task that asked for it.' },
      ...Object.fromEntries(ids.map((i, k) => [i, { hides: `how "${tasks[k].trim()}" is done on the screen`, makes: [`src/tasks/${i}/`], needs: [`contracts/flows/${i}.json`, 'contracts/data.json', 'contracts/tokens.json', 'src/parts/'], owns: [`src/tasks/${i}/`], size: 3, ends: [{ run: `sn audit src/tasks/${i}`, proves: 'No missing focus, name or state' }, { act: `Walk every line of: sn states paths contracts/flows/${i}.json`, proves: 'Each state can be reached and shows what it promised' }], fails: 'If the flow is wrong, stop and say so: it is a contract. If the screen is wrong, repair the screen.' }])),
      whole: { hides: 'how the tasks are joined', makes: ['src/app/'], needs: ids.map((i) => `src/tasks/${i}/`), owns: ['src/app/'], size: 2, ends: [{ run: 'sn audit src', proves: 'The parts agree' }, { act: 'Do two tasks in a row with new data: long names, none at all, a slow network, the network off, back and forward, only the keyboard', proves: 'It works together and not only apart' }], fails: 'Find the contract that said too little, mend it there, and run sn chains next to see who has to follow.' },
      judge: { reads: true, hides: 'what a fresh pair of eyes thinks', makes: ['review.md'], needs: ['src/app/'], owns: ['review.md'], size: 1, ends: [{ act: 'Somebody who built none of it does each task and writes down where they stopped', proves: 'It makes sense to a person who was not told how' }], fails: 'Three faults at most go back, each to the chain that owns the file.' },
    },
  };
}

const DONE = 'chains.done.json';
const open = (file) => { if (!existsSync(file)) throw usage(`No such file: ${file}`); try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw usage(`${file} is not valid JSON: ${e.message}`); } };
const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); }, take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; };
  const BIN = fileURLToPath(new URL('../../../bin/sn.mjs', import.meta.url)), REG = new URL('../../../src/cli/registry.mjs', import.meta.url);
  try {
    const json = flag('json'), help = flag('help'), force = flag('force'), yes = flag('yes'), tasks = take('tasks'), out = take('out'), saw = take('saw'), named = take('plan'), odd = argv.find((a) => a.startsWith('--')); if (odd) throw usage(`${odd} is not an option of this command.`);
    const [verb, ...rest] = argv, VERBS = ['new', 'check', 'next', 'brief', 'pass', 'mine', 'data']; let data, text, bad = false;
    const planFile = named || (verb === 'check' && rest[0]) || 'chains.json', dir = dirname(resolve(planFile)), doneFile = join(dir, DONE), load = () => { if (named === undefined && verb === 'next' && rest[0]) throw usage(`next takes no name. For another plan: sn chains next --plan ${rest[0]}`); if (!existsSync(planFile)) throw usage(`There is no ${planFile} here. Begin with: sn chains new "<name>" --tasks "…, …" --out chains.json`); const plan = open(planFile); if (!plan || typeof plan !== 'object') throw usage(`${planFile} is not a plan.`); if (verb !== 'check') { const wrong = check(plan, { dir }).findings.find((f) => f.rule === 'shape'); if (wrong) throw usage(`${wrong.at}: ${wrong.say} See: sn chains check`); } return plan; };
    const done = () => (existsSync(doneFile) ? open(doneFile) || {} : {}), one = () => { if (!rest[0]) throw usage(`Name the chain: sn chains ${verb} look`); return rest[0]; };
    if (!verb || help) { text = readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim(); if (!help) process.exitCode = 2; } else if (!VERBS.includes(verb)) throw usage(`"${verb}" is not one of: ${VERBS.join(', ')}.`); else if (verb === 'new') {
      if (!rest[0]) throw usage('Name the application: sn chains new "Field notes" --tasks "log a visit, plan a route"'); data = starter(rest.join(' '), (tasks || '').split(',').map((t) => t.trim()).filter(Boolean)); text = JSON.stringify(data, null, 2);
      if (out) { if (existsSync(out) && !force) throw usage(`${out} is already there. Add --force to write over it.`); if (!existsSync(dirname(out))) throw usage(`There is no folder ${dirname(out)}.`); writeFileSync(out, `${text}\n`); const s = shape(data); data = { wrote: out }; text = `Wrote ${out}: ${plural(Object.keys(JSON.parse(readFileSync(out, 'utf8')).chains).length, 'chain')}. Write the goal and the word, set the sizes, take out what you do not need. Then: sn chains check${s.one ? '\nAs it stands, one worker is the better plan.' : ''}`; }
    } else if (verb === 'check') {
      const known = existsSync(REG) ? new Set((await import(REG.href)).COMMANDS.flatMap((c) => [c.name, ...(c.aliases || [])])) : null, r = data = check(load(), { dir, known }), must = r.findings.filter((f) => f.level === 'must'), should = r.findings.filter((f) => f.level !== 'must'), show = (l) => l.map((f) => `  ${f.at}: ${f.say}\n    ${f.why}`).join('\n'), s = r.shape; bad = must.length > 0;
      text = [must.length && `Must be fixed\n${show(must)}`, should.length && `Should be, or have a reason\n${show(should)}`, s && `The work\n${s.waves.map((w, i) => `  ${i + 1}. ${w.join(', ')}`).join('\n')}\n  In all ${round(s.total)}; the longest line is ${round(s.longest)}: ${s.path.join(' → ')}.\n  With ${plural(s.writers, 'writer')}: ${round(s.time)}, which is ${s.gain} times as fast. More hands never get past ${s.best}.`, s && (s.one ? `Use one worker, in this order. ${s.most < 2 ? 'Nothing here can be written side by side.' : `A gain of ${s.gain} does not pay for the talking:`} in one study parallel agents cost 2.6 to 3.8 times as much for 1 to 5 points on random tasks (Lyu et al. 2026). Contracts and checks are worth having all the same.` : `Splitting may pay in time. It costs more in all, and the figures leave out the talking. Freeze the contracts first, then at most ${plural(Math.min(s.writers, s.most), 'writer')} at once.`), !r.findings.length && 'The plan holds together. Next: sn chains next'].filter(Boolean).join('\n\n');
    } else if (verb === 'next') {
      const plan = load(), r = data = status(plan, done(), { dir }), word = { done: 'done', stale: 'out of date', ready: 'can start', waiting: 'waits' }, w = Math.max(...r.map((c) => c.id.length)); const go = r.filter((c) => c.can && !plan.chains[c.id].reads), most = plan.writers || WRITERS;
      text = `${r.map((c) => `  ${c.id.padEnd(w)}  ${word[c.state].padEnd(11)}  ${[c.why, c.blocked?.length && `${c.state === 'stale' ? 'first' : 'for'} ${and(c.blocked)}`].filter(Boolean).join('; ')}`.trimEnd()).join('\n')}\n\n${r.every((c) => c.state === 'done') ? 'Everything is done and up to date.' : go.length ? `Now: ${and(go.slice(0, most).map((c) => `sn chains brief ${c.id}`))}${go.length > most ? `. ${plural(go.length - most, 'more')} could start; ${most} at once is enough` : ''}.` : `Now: ${and(r.filter((c) => c.can).map((c) => `sn chains brief ${c.id}`)) || 'nothing can start. Look at what is missing above'}.`}`;
    } else if (verb === 'brief') { text = brief(load(), one(), { dir, file: planFile }).trimEnd(); data = { brief: text }; } else if (verb === 'data') { const r = data = decisions(open(one())); bad = r.open.length > 0; text = r.open.length ? `${plural(r.open.length, 'decision')} open\n${r.open.map((o) => `  ${o.thing}.${o.key}: ${o.ask}\n    ${o.why}`).join('\n')}` : `Everything is decided for ${plural(r.things, 'thing')}.`; } else if (verb === 'mine') {
      const plan = load(), id = one(); let changed = rest.slice(1); if (!changed.length) { try { changed = execFileSync('git', ['status', '--porcelain', '--no-renames', '--untracked-files=all', '-z', '.'], { cwd: dir, encoding: 'utf8' }).split('\0').filter((l) => /^.. /.test(l)).map((l) => l.slice(3)); const top = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: dir, encoding: 'utf8' }).trim(); changed = changed.map((f) => relative(realpathSync(dir), join(realpathSync(top), f)).split(sep).join('/')); } catch { throw usage('This is not a git repository. Name the files.'); } }
      const r = data = foreign(plan, id, changed, dir); bad = r.length > 0; text = r.length ? `Not ${id}'s to write\n${r.map((f) => `  ${f.file}${f.owner ? `, which belongs to ${f.owner}` : ', which nobody owns: say who does'}`).join('\n')}` : `${plural(changed.length, 'file')} changed, all of them ${id}'s own.`;
    } else {
      const plan = load(), id = one(), c = plan.chains?.[id]; if (!c) throw usage(`There is no chain "${id}". There are: ${Object.keys(plan.chains || {}).join(', ')}.`); const where = status(plan, done(), { dir }).find((x) => x.id === id), runs = list(c.ends).filter((e) => e.run), acts = list(c.ends).filter((e) => e.act);
      if (where.blocked?.length || where.state === 'waiting') throw usage(`${id} cannot be passed yet: ${where.blocked?.length ? `${and(where.blocked)} must be done first` : where.why}.`); const gone = list(c.makes).filter((m) => hash(m, dir) === null); if (gone.length) throw usage(`${id} was to make ${and(gone)}. It is not there.`);
      if (!runs.length && !acts.length) throw usage(`${id} names no check ("ends"), so it can never be done.`); const lost = list(c.needs).filter((n) => hash(n, dir) === null); if (lost.length) throw usage(`${id} was built on ${and(lost)}, which is not there.`);
      if (!yes) { data = { would: runs.map((e) => e.run), hand: acts.map((e) => e.act) }; text = `Would run in ${dir}:\n${runs.map((e) => `  ${plainly(e.run)}`).join('\n') || '  nothing'}${acts.length ? `\nTo be done by hand, then told with --saw:\n${acts.map((e) => `  ${e.act}`).join('\n')}` : ''}\n\nRead them, then add --yes.`; } else {
        if (acts.length && !saw) throw usage(`Part of this is done by hand: ${and(acts.map((e) => e.act))}. Do it, then say what you saw: --saw "…"`); const ran = [];
        for (const e of runs) { const line = existsSync(BIN) ? e.run.replace(/^sn(?=\s)/, `"${process.execPath}" "${BIN}"`) : e.run, r = spawnSync(line, { cwd: dir, shell: true, encoding: 'utf8', timeout: 600_000, maxBuffer: 64 << 20 }); ran.push({ run: e.run, ok: r.status === 0, said: `${r.stdout || ''}${r.stderr || ''}`.trim() }); if (r.status !== 0) break; }
        const failed = ran.find((r) => !r.ok); if (failed) { bad = true; data = { passed: false, ran }; text = `${id} is not done: ${failed.run}\n${failed.said.split('\n').slice(0, 30).map((l) => `  ${l}`).join('\n')}\n\n${c.fails || ''}`.trimEnd(); } else {
          const all = done(), was = all[id], makes = Object.fromEntries(list(c.makes).map((m) => [m, hash(m, dir)])), same = was && JSON.stringify(was.makes) === JSON.stringify(makes); all[id] = { at: new Date().toISOString().slice(0, 16).replace('T', ' '), needs: Object.fromEntries(list(c.needs).map((n) => [n, hash(n, dir)])), makes, ran: runs.map((e) => e.run), ...(saw ? { saw } : {}) }; writeFileSync(doneFile, `${JSON.stringify(all, null, 2)}\n`);
          const now = status(plan, all, { dir }); data = { passed: true, ran: ran.map(({ run }) => run), next: now.filter((x) => x.can).map((x) => x.id) }; text = `${id} is done.${same ? ' The result is the same as before, so nothing after it has to be done again.' : ''}${now.some((x) => x.state === 'stale') ? ` Out of date now: ${and(now.filter((x) => x.state === 'stale').map((x) => x.id))}.` : ''} ${data.next.length ? `Can start: ${and(data.next)}.` : now.every((x) => x.state === 'done') ? 'So is everything else.' : ''}`.trimEnd();
        }
      }
    }
    console.log(json && data ? JSON.stringify(data, null, 2) : text); if (bad) process.exitCode = 1;
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
