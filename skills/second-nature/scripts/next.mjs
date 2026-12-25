#!/usr/bin/env node
/**
 * second-nature · next.mjs
 *
 * The one thing to do now. Run it after every change: it uses the page (try.mjs), measures it (gate.mjs), steps back from it (eye.mjs),
 * puts everything it found in the order in which it matters, and says whether the last change made things better or worse.
 *
 *   node next.mjs index.html                      a page: at a desk and on a phone
 *   node next.mjs app.html --kind app             a phone app          --kind tool   a working screen
 *   node next.mjs poster.html --kind poster       anything that is only looked at (poster, banner, social, slide, card, pack, mark …)
 *   node next.mjs index.html --all                everything it found, not only the next thing
 *   node next.mjs index.html --back               the best version so far takes the place of this one, which is kept as well
 *   --quick   a shorter trial of the page          --flow save.json   as in try.mjs          --json   data
 *
 * The order, and why: what does not work, what cannot be read, what is seen first, what gives way, the finish. Repairing the finish of a
 * page whose buttons are dead is time lost. Sameness is said last and never stops anything: familiar pages are liked too.
 *
 * After each change it also says what the change took away from a visitor: things that could be pressed or read on arrival and are now behind
 * a press, or gone (offer.mjs). A version that lost such things is not counted as better for a note that went away with them.
 *
 * Every version is kept in .second-nature/next/ with what was found in it. Later is not better: when a change loses more than it gains, this
 * says so, and --back undoes it. After three changes without a gain it says stop, because then the idea is at fault and not the finish.
 *
 * It says SHOW when nothing it can see stops the work. That is not praise. Look at the two pictures it writes, then let somebody judge it
 * who did not make it: sn judge.
 *
 * Exits: 0 nothing stops it, 1 something does, 2 usage, 3 no browser. Exports: GROUPS, gather, rank, tally, better, card, report.
 * Importing runs nothing.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { measure } from './browser.mjs';
import { marks, score } from './distinct.mjs';
import { filesOf } from './eye/cache.mjs';
import { KINDS } from './eye/checks.mjs';
import { encodePNG } from './eye/raster.mjs';
import { see } from './eye.mjs';
import { LIMIT, floor } from './gate.mjs';
import { lost, offer, told } from './offer.mjs';
import { attempt } from './try.mjs';
import { read as readWords, weigh as weighWords } from './words.mjs';
import { account, load as jobEntries, measured } from './job.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' }), plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`, HOME = join('.second-nature', 'next');
/** In the order of repair. `stops` keeps the work from being shown. */
export const GROUPS = Object.freeze([
  { id: 'works', name: 'Works', stops: true }, { id: 'read', name: 'Can be read', stops: true }, { id: 'order', name: 'Order', stops: true },
  { id: 'holds', name: 'Holds up', stops: false }, { id: 'finish', name: 'Finish', stops: false }, { id: 'own', name: 'Its own', stops: false },
].map(Object.freeze));
const LIVE = { page: 'page', tool: 'tool', app: 'page' };
const FLOOR = { contrast: ['read', 'Darken the words, or change what they sit on.'], phone: ['read', 'Find the child that does not shrink.'], names: ['read', 'Give each control a name: words, a label or aria-label.'], targets: ['read', 'Make them 44 px on a touch screen; 24 is the least anywhere.'], pictures: ['read', 'Mend the address; say in alt what the picture says.'], document: ['read', 'One h1, a title, and the language on <html>.'], smallest: ['read', 'Nothing under 12 px, and little of that.'], steady: ['holds', 'Give pictures and late parts their size beforehand.'], light: ['holds', 'Smaller pictures, less script before the first view.'] };
const EYE = { contrast: ['read', 'Darken the words, or change what they sit on.'], 'text-on-picture': ['read', 'Calm the ground there, or give the words their own.'], 'faint-lettering': ['read', 'More difference in lightness.'], collide: ['read', 'Move one of them.'], 'stop-order': ['order', 'Take size, colour or contrast from the louder one, or give stop 1 more of them and more room.'], 'first-read': ['order', 'Decide which comes first and quiet the other.'], 'grey-first': ['order', 'Give stop 1 a difference in lightness, not only in hue.'], 'small-first': ['order', 'Make stop 1 larger, or everything else smaller.'] };

/** Everything that can be known about this version. */
export async function gather(target, { kind = 'page', quick = false, flow = null, pictures = null } = {}) {
  if (!KINDS[kind]) throw usage(`--kind is one of ${Object.keys(KINDS).join(', ')}.`); const live = LIVE[kind], drawn = /\.(png|jpe?g|webp|avif|gif|svg|pdf)$/i.test(target), out = { target, kind, floor: [], same: null, looks: [], tried: null };
  if (!drawn) { const m = await measure(target), desk = m.views[0].facts, phone = m.views.at(-1).facts, main = kind === 'app' ? phone : desk; out.floor = floor(main, phone, live || 'poster'); out.found = marks(main, phone); out.same = score(out.found); out.title = desk.title || ''; } // alone, because other browsers at work change what it measures
  const states = pictures && live ? join(pictures, 'states.png') : null, views = kind === 'page' ? [['at a desk', null], ['on a phone', [390, 844]]] : [[kind === 'app' ? 'on a phone' : '', null]];
  // the words, read while the page is used and looked at: only what says nothing and what is said twice speaks here (benchmark/trial/words says why the rest does not)
  const wordy = drawn ? null : readWords(target, { phone: kind === 'app' }).then(weighWords).catch(() => null);
  const [tried, looks] = await Promise.all([live ? attempt(target, { phone: kind === 'app', quick, sheet: states, flow }) : null, (async () => { const l = []; for (const [where, size] of views) { const [r] = await see([target], { kind: where === 'on a phone' && kind === 'page' ? 'app' : kind, ...(size ? { size } : {}), sheets: !!pictures }); if (r.sheet && pictures) { const file = join(pictures, `seen${l.length ? `-${l.length + 1}` : ''}.png`); writeFileSync(file, encodePNG(r.sheet)); r.sheet = file; } l.push({ where, ...r }); } return l; })()]);
  Object.assign(out, { tried, looks, states, words: await wordy }); return out;
}

/** What was found, worst first: [{ group, id, say, fix, where }]. */
let table = null;
/** What the library holds for one fault (assets/faults.json): { open, gives, take, run } as commands to run, or null when it holds nothing for it. */
export function helpFor(id, page = 'index.html') {
  if (!table) { try { table = JSON.parse(readFileSync(fileURLToPath(new URL('../assets/faults.json', import.meta.url)), 'utf8')).faults || {}; } catch { table = {}; } }
  const f = table[id]; if (!f || (!f.open && !f.take && !f.run)) return null;
  return { ...(f.open ? { open: `sn map --open ${f.open[0]} "${f.open[1]}"`, gives: f.gives || '', whole: f.right !== 'partly' } : {}), ...(f.take ? { take: /^assets\//.test(f.take) ? f.take : `sn snippet ${f.take}` } : {}), ...(f.run ? { run: f.run.replace(/\bindex\.html\b/g, page) } : {}) };
}
/** The lines that hand it over, under the fault. */
const handed = (x, pad = '  ', page = 'index.html') => { const h = helpFor(x.id, page); return h ? [...(h.open ? [`${pad}${h.whole ? 'How, from the library' : 'Near it, in the library'}: ${h.open}${h.gives ? `   (${h.gives})` : ''}`] : []), ...(h.take ? [`${pad}To copy: ${h.take}`] : []), ...(h.run ? [`${pad}To see it: ${h.run}`] : [])] : []; };

export function rank(e) {
  const out = [], add = (group, id, say, fix = '', where = '') => { if (!out.some((x) => x.say === say)) out.push({ group, id, say, fix, where }); }, limit = LIMIT[LIVE[e.kind] || 'poster']?.ours ?? 45;
  const WORKS = new Set(['error', 'dead', 'nowhere', 'unreachable', 'trap', 'silence', 'untrue', 'lost', 'twice']), READ = new Set(['wide', 'state-contrast', 'state-name', 'dark-contrast']); const tried = e.tried?.findings || [];
  for (const f of tried) add(WORKS.has(f.rule) ? 'works' : READ.has(f.rule) ? 'read' : 'holds', f.rule, f.say, f.fix, f.where);
  for (const c of e.floor.filter((x) => !x.ok)) { if (c.id === 'phone' && tried.some((f) => f.rule === 'wide')) continue; const [group, fix] = FLOOR[c.id] || ['finish', '']; add(c.stop ? group : 'finish', c.id, `${c.said[0].toUpperCase()}${c.said.slice(1)}.`, fix); }
  for (const l of e.looks) {
    const at = l.where ? ` (${l.where})` : ''; if (!l.facts?.stops?.length && !l.checks.some((c) => c.id === 'stop-order')) { if (l === e.looks[0]) add('order', 'declare', `Nobody has said what should be seen first. Now it is ${l.facts?.first || 'nothing'}${l.facts?.second ? `, then ${l.facts.second}` : ''}.`, 'If that is right, mark it: data-stop="1", "2", "3". If not, change it.'); }
    for (const c of l.checks.filter((x) => !x.ok)) { const [group, fix] = EYE[c.id] || ['finish', '']; if (c.id === 'contrast' && out.some((x) => x.id === 'contrast')) continue; add(group === 'read' && !c.stop ? 'finish' : group === 'order' && !c.stop && c.id !== 'first-read' ? 'finish' : group, c.id, `${c.said}${at}`, fix); }
  }
  for (const f of (e.words?.findings || []).filter((x) => x.kind === 'nothing' || x.kind === 'twice').slice(0, 2)) add('finish', `words-${f.kind}`, `${f.kind === 'twice' ? 'Said twice' : 'Says nothing'}: "${f.text}". ${f.say}`, f.kind === 'twice' ? 'Say it once, where it is needed first.' : 'Cut it, or put the fact in its place.');
  if (e.same !== null && e.same > limit) add('own', 'sameness', `${e.same} of 100 for usual choices: ${(e.found || []).slice().sort((a, b) => b.weight - a.weight).slice(0, 3).map((m) => m.what.toLowerCase()).join('; ')}.`, 'Only a fault if it was to have a face of its own. Then change the largest of these, not all.');
  const order = GROUPS.map((g) => g.id); return out.map((x, i) => ({ ...x, i })).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || a.i - b.i).map(({ i, ...x }) => x);
}
export const tally = (list) => Object.fromEntries(GROUPS.map((g) => [g.id, list.filter((x) => x.group === g.id).length]));
/** -1 when `a` is the better version, 1 when `b` is, 0 when they weigh the same. The first group that differs decides; finish and sameness are one. */
export function better(a, b) { for (const k of ['works', 'read', 'order', 'holds']) if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1; const x = a.finish + a.own + (a.lost || 0), y = b.finish + b.own + (b.lost || 0); return x === y ? 0 : x < y ? -1 : 1; } // what was taken from a visitor weighs like small faults: a note that went away with the thing it was about is no gain

/** The card: one line for each thing, with its figure, and what nobody has looked at. */
export function card(e, list) {
  const n = tally(list), t = e.tried, first = e.looks[0]?.facts?.first, rows = [];
  rows.push(['Works', t ? `${t.presses} presses on ${plural(t.controls, 'control')}, ${plural(t.states.length, 'state')}${t.cut ? ', not all of it' : ''}` : 'nothing to press', n.works]);
  rows.push(['Can be read', t ? `light${t.dark ? ' and dark' : ''}, ${t.widths[0]} to ${t.widths[1]} px, every state` : 'as it stands', n.read]);
  rows.push(['Order', first ? `first ${first}` : 'nothing stands out', n.order]); if (t) rows.push(['Holds up', 'large text, longer words, the keyboard, widths between', n.holds]);
  rows.push(['Finish', 'spacing, sizes, edges, corners', n.finish]); if (e.same !== null) rows.push(['Its own', `${e.same} of 100 for usual choices`, n.own]); rows.push(['Judged', 'by nobody yet: sn judge prepare', null]); return rows;
}

/* ── Versions ──────────────────────────────────────────────────────────── */

const isAddress = (t) => /^https?:\/\//i.test(t), slug = (t) => t.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(-60) || 'page';
function store(dir, target) {
  const home = join(resolve(dir), HOME), mine = join(home, slug(isAddress(target) ? target : relative(resolve(dir), resolve(target)))), log = join(mine, 'log.json'); let past = []; try { past = JSON.parse(readFileSync(log, 'utf8')); } catch { /* the first time */ } if (!Array.isArray(past)) past = [];
  return { home, mine, past, open() { mkdirSync(mine, { recursive: true }); if (!existsSync(join(home, '.gitignore'))) writeFileSync(join(home, '.gitignore'), '*\n'); }, write(list) { writeFileSync(log, `${JSON.stringify(list, null, 1)}\n`); } };
}
/** The files a version is made of: inside the page's own folder tree, not the ones it shares with the machine. */
const parts = (target) => { if (isAddress(target)) return null; const root = dirname(resolve(target)); try { return filesOf(resolve(target)).list.filter((f) => !f.folder && resolve(f.path).startsWith(root + sep)).map((f) => ({ path: resolve(f.path), rel: relative(root, resolve(f.path)).split(sep).join('/'), hash: f.hash })); } catch { return [{ path: resolve(target), rel: basename(target), hash: createHash('sha256').update(readFileSync(target)).digest('hex') }]; } };
/** The mark of a page as it stands now: the same that each version is kept under. */
export const markOfPage = (target) => { const f = parts(target); return f ? sumOf(f) : null; };
const sumOf = (list) => createHash('sha256').update(list.map((f) => `${f.rel}:${createHash('sha256').update(readFileSync(f.path)).digest('hex')}`).sort().join('\n')).digest('hex').slice(0, 12);

/** What happened since the last version, and against the best one. */
export function since(past, now) {
  const seen = past.filter((v) => v.tally), last = seen.at(-1) || null; if (!last) return null; const best = seen.reduce((a, b) => (better(b.tally, a.tally) < 0 ? b : a)), key = (x) => `${x.id}|${x.say.replace(/\d+/g, '#').slice(0, 60)}`, was = new Set(last.found.map(key)), is = new Set(now.found.map(key));
  const way = better(now.tally, last.tally); let idle = 0; for (const v of [...seen, now].reverse()) { if (better(v.tally, seen.concat(now).slice(0, seen.concat(now).indexOf(v)).reduce((a, b) => (!a || better(b.tally, a.tally) < 0 ? b : a), null)?.tally || { works: 1e9 }) < 0) break; idle++; }
  return { last: last.n, best: best.n, way, worse: better(now.tally, best.tally) > 0, mended: last.found.filter((x) => !is.has(key(x))), fresh: now.found.filter((x) => !was.has(key(x))), idle };
}

export function report(r, { all = false } = {}) {
  const { e, list, verdict, change, version } = r, page = isAddress(e.target) ? e.target : relative('.', e.target).split(sep).join('/'), next = list.find((x) => GROUPS.find((g) => g.id === x.group).stops) || list[0], rest = list.filter((x) => x !== next), wide = 12, out = [];
  out.push(`${verdict}   ${isAddress(e.target) ? e.target : basename(e.target)}   ${KINDS[e.kind].name}, version ${version}`, ...card(e, list).map(([a, b, n]) => `  ${a.padEnd(wide)}${n === null ? 'open  ' : n ? `${String(n).padStart(3)}   ` : ' yes  '}${b}`));
  if (change) { const m = change.mended.length, f = change.fresh.length; out.push('', change.way < 0 ? `Better than version ${change.last}: ${m} mended${f ? `, ${f} new` : ''}.` : change.way > 0 ? `Worse than version ${change.last}. New: ${change.fresh.slice(0, 2).map((x) => x.say).join(' ') || 'the balance of small things.'}` : `No gain over version ${change.last}${m || f ? ` (${m} mended, ${f} new)` : ''}.`); if (change.worse && change.best !== change.last) out.push(`Version ${change.best} was the best so far.`); if (change.worse) out.push(`To go back to version ${change.best}: sn next ${e.target} --back`); if (change.idle >= 3) out.push(`${plural(change.idle, 'change')} without a gain. Stop repairing: show the best version with its faults named, or go back to the idea.`); }
  if (r.taken) out.push('', ...told(r.taken, { since: r.taken.since }));
  if (next && (all || GROUPS.find((g) => g.id === next.group).stops || verdict !== 'SHOW')) out.push('', 'Now', `  ${next.say}`, ...(next.fix ? [`  ${next.fix}`] : []), ...handed(next, '  ', page)); else if (next) out.push('', 'Nothing stops it. If there is time', `  ${next.say}`, ...(next.fix ? [`  ${next.fix}`] : []), ...handed(next, '  ', page));
  if (rest.length) { if (all) for (const g of GROUPS) { const l = rest.filter((x) => x.group === g.id); if (l.length) out.push('', g.name, ...l.flatMap((x) => [`  ${x.say}`, ...(x.fix ? [`    ${x.fix}`] : []), ...handed(x, '    ', page)])); } else out.push('', 'Then', ...rest.slice(0, 3).map((x) => `  ${x.say.length > 150 ? `${x.say.slice(0, 147)}…` : x.say}`), ...(rest.length > 3 ? [`  and ${rest.length - 3} more: --all`] : [])); }
  const shots = [...e.looks.map((l) => l.sheet).filter((x) => typeof x === 'string'), e.states].filter(Boolean); if (shots.length) out.push('', `Look yourself before you believe this: ${shots.map((x) => relative('.', x).split(sep).join('/')).join(', ')}`);
  if (verdict === 'SHOW') out.push('', 'Nothing it can see stops this. Let somebody judge it who did not make it (sn judge prepare), then tell them:', '  the idea in one sentence; what you took as given, each with its other choice;', ...(r.asks.length ? [`  what only they can fill in: ${r.asks.join(', ')};`] : []), '  what nobody has tried: a real phone, Safari, a screen reader, the people it is for.');
  if (r.kept) out.push('', r.kept.own ? `The record holds ${plural(r.kept.own, 'decision')} of yours${r.kept.word ? `, ${r.kept.word} on your word alone` : ''}. People read and check them with: sn job why · sn job verify` : 'No decision of yours is in the record yet. People will ask why it looks as it does. Write each down with its reason and what you dropped:', ...(r.kept.own ? [] : ['  sn job decide directions "<the idea you chose>" --why "<the reason>" --not "<an idea you dropped>" --not "<another>" --proof <the sheet of roughs>']));
  return out.join('\n');
}

export async function next(target, { kind = 'page', quick = false, flow = null, dir = '.' } = {}) {
  const box = store(dir, target); box.open(); const e = await gather(target, { kind, quick, flow, pictures: box.mine }), list = rank(e), t = tally(list), files = parts(target), gives = LIVE[kind] && !isAddress(target) ? await offer(target, { phone: kind === 'app' }).catch(() => null) : null, hash = files ? sumOf(files) : null, now = { n: 0, at: new Date().toISOString().slice(0, 16).replace('T', ' '), kind, hash, tally: t, found: list };
  const same = hash && box.past.find((v) => v.hash === hash), before = box.past.filter((v) => v !== same); now.n = same ? same.n : (box.past.at(-1)?.n || 0) + 1;
  // what a visitor had in an earlier version and has no longer: against each version that is kept, the worst of them
  let taken = null; if (gives) { for (const v of before) if (v.offer) { const l = lost(v.offer, gives); if (l.count && (!taken || l.count > taken.count)) taken = { ...l, since: v.n }; } now.offer = { press: gives.press.slice(0, 400), behind: gives.behind.slice(0, 800), words: gives.words.slice(0, 800), facts: gives.facts.slice(0, 400) }; if (taken) { t.lost = taken.count; now.lost = { hidden: taken.hidden, gone: taken.gone, facts: taken.facts, since: taken.since }; } }
  const change = same && box.past.at(-1) === same ? null : since(before, now);
  if (files && !same) { const total = files.reduce((n, f) => n + readFileSync(f.path).length, 0); if (total < 6e6) { const at = join(box.mine, `v${now.n}`); for (const f of files) { mkdirSync(dirname(join(at, f.rel)), { recursive: true }); copyFileSync(f.path, join(at, f.rel)); } now.kept = files.map((f) => f.rel); } }
  let log = [...before, { ...now, kept: now.kept || same?.kept }].sort((a, b) => a.n - b.n); const best = log.reduce((a, b) => (better(b.tally, a.tally) < 0 ? b : a)); while (log.length > 12) { const gone = log.find((v) => v !== best); log = log.filter((v) => v !== gone); rmSync(join(box.mine, `v${gone.n}`), { recursive: true, force: true }); } box.write(log);
  const html = !isAddress(target) && /\.x?html?$/i.test(target) ? readFileSync(target, 'utf8') : '', asks = [...new Set([...html.replace(/<script[\s\S]*?<\/script>/gi, '').matchAll(/data-fill=["']([^"']+)/g)].map((m) => m[1].replace(/[-_]/g, ' ')))];
  const verdict = t.works ? 'DOES NOT WORK' : t.read ? 'CANNOT BE READ' : t.order ? 'WRONG ORDER' : 'SHOW';
  // the record of the job gets each version that was measured, and says how many decisions it holds; a record that cannot be written never stops the work
  let kept = null; try { if (files && process.env.SN_RECORD !== '0') measured(dir, { page: relative(resolve(dir), resolve(target)).split(sep).join('/'), n: now.n, mark: hash, kind, tally: t, verdict }); const a = account(jobEntries(dir)), own = a.decisions.filter((d) => d.by !== 'sn start'); kept = { all: a.decisions.length, own: own.length, word: own.filter((d) => d.rests[0] === 'word').length }; } catch { /* the work goes on without it */ }
  return { e, list, version: now.n, change, taken, asks, verdict, kept };
}
/** Puts the best version in the place of the present one. The present one is kept, if next has seen it. */
export function back(target, { dir = '.' } = {}) {
  if (isAddress(target)) throw usage('An address has no versions here. Name the file.'); const box = store(dir, target), kept = box.past.filter((v) => v.kept?.length && existsSync(join(box.mine, `v${v.n}`))); if (!kept.length) throw usage('No version is kept yet. Run sn next first.');
  const best = kept.reduce((a, b) => (better(b.tally, a.tally) < 0 ? b : a)), files = parts(target), hash = sumOf(files); if (best.hash === hash) return { n: best.n, already: true }; if (!box.past.some((v) => v.hash === hash)) { const n = (box.past.at(-1)?.n || 0) + 1, at = join(box.mine, `v${n}-unseen`); for (const f of files) { mkdirSync(dirname(join(at, f.rel)), { recursive: true }); copyFileSync(f.path, join(at, f.rel)); } }
  const root = dirname(resolve(target)); for (const rel of best.kept) { mkdirSync(dirname(join(root, rel)), { recursive: true }); copyFileSync(join(box.mine, `v${best.n}`, rel), join(root, rel)); } return { n: best.n, already: false, files: best.kept };
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); }, take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; };
  try {
    const json = flag('json'), help = flag('help'), all = flag('all'), quick = flag('quick'), undo = flag('back'), kind = take('kind') || 'page', flowFile = take('flow'), odd = argv.find((a) => a.startsWith('--')); if (odd) throw usage(`${odd} is not an option of this command.`);
    if (!argv.length || help) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); if (!help) process.exitCode = 2; } else {
      if (argv.length > 1) throw usage('One piece at a time. For many: sn run.'); if (!isAddress(argv[0]) && !existsSync(argv[0])) throw usage(`No such file: ${argv[0]}`); let flow = null; if (flowFile) { try { flow = JSON.parse(readFileSync(flowFile, 'utf8')); } catch (x) { throw usage(`${flowFile} cannot be read: ${x.message}`); } }
      if (undo) { const b = back(argv[0]); console.log(json ? JSON.stringify(b) : b.already ? `This is version ${b.n}, the best so far. Nothing was changed.` : `Version ${b.n} is back in place: ${b.files.join(', ')}. The other one is kept in ${HOME.split(sep).join('/')}.`); } else {
        const r = await next(argv[0], { kind, quick, flow }); console.log(json ? JSON.stringify({ target: argv[0], kind, version: r.version, verdict: r.verdict, tally: { ...tally(r.list), ...(r.taken ? { lost: r.taken.count } : {}) }, found: r.list.map((x) => ({ ...x, help: helpFor(x.id, argv[0]) })), change: r.change, taken: r.taken, asks: r.asks, pictures: [...r.e.looks.map((l) => l.sheet), r.e.states].filter((x) => typeof x === 'string') }, null, 2) : report(r, { all })); if (r.verdict !== 'SHOW') process.exitCode = 1;
      }
    }
  } catch (x) { console.error(x.message); process.exitCode = x.code === 'ENOBROWSER' ? 3 : 2; if (!x.code) throw x; }
}
