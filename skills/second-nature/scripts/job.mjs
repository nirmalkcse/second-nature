#!/usr/bin/env node
/**
 * second-nature · job.mjs
 *
 * The record of one job, step by step: what each step decided, why, who said so and what shows it. Any step can be opened again;
 * what came after it is then marked to be looked at again, and nothing is deleted. The steps are the common spine of
 * references/workflows.md, section 1, in the order a job runs.
 *
 *   node job.mjs                                            where the job stands, and what the open step needs
 *   node job.mjs note <step> "<what was decided, and why>"  a decision, written down when it is made
 *   node job.mjs close <step> --why "<how its gate was met>" [--by "<who agreed>"] [--proof <file> …] [--skip "<why an earlier step stays open>"]
 *   node job.mjs back <step> --why "<what changed>" [--by "<who asked>"]      open it again
 *   node job.mjs decide <step> "<what was decided>" --why "<the reason>" [--not "<what was dropped>"]… [--said "<their words>"]
 *                       [--from <card or guide>]… [--proof <file>]… [--check "sn <command> …"] [--by "<who decided>"]
 *                       (--not, --from and --proof may each be given again)
 *   node job.mjs why [--out <file.md>]                      every decision with its reason, what was dropped, and what the reason rests on
 *   node job.mjs verify [--no-run]                          goes through them: which reasons still hold, and whether the page is as it was measured
 *   node job.mjs log                                        every entry, in order     [--dir <project>] [--json]
 *
 * A reason rests on something, and the record says on what: a measurement that can be run again (--check), a file to open (--proof),
 * a card or guide of the library (--from), the person's own words (--said), the usual taken as given, or the maker's word alone.
 * sn start writes its own decisions here when a job begins, and sn next every version it measures (neither with SN_RECORD=0 in the environment).
 *
 * Steps: brief, context, directions, base, build, review, test, handover. A step closes when its gate is met, and its reason is kept.
 * A file given as proof is kept by its name and a mark of its contents, so that a later change to it shows.
 * The record is .second-nature/job.json in the project. It is a list that only grows.
 *
 * Exits: 0 done, 1 a step before this one is still open or a reason no longer holds, 2 usage.
 * Exports: STEPS, RESTS, load, state, record, decide, keep, measured, rests, account, why, verify, told. Importing runs nothing.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
/** The steps: what each decides, the gate that closes it, and what in the library serves it. */
export const STEPS = Object.freeze([
  { id: 'brief', name: 'Brief', decides: 'who it is for, what it must do, what it may not do, and how anybody will know it worked', gate: 'It fits on one page and the person who asked agrees with it.', with: 'sn start "<the request>" · what only they know stays a marked gap' },
  { id: 'context', name: 'Context', decides: 'what is true about the people, the place it is used and what already exists', gate: 'What was found is written down with where it came from.', with: 'sn map <need> · sn pack <card> · references/methods.md' },
  { id: 'directions', name: 'Directions', decides: 'which of several different answers to take further', gate: 'Three or more that differ in kind were made as roughs, and the choice has a reason.', with: 'sn concept deal · sn widen · sn judge' },
  { id: 'base', name: 'Base and rules', decides: 'the colours, type, spacing and words that everything after keeps to', gate: 'They are written in DESIGN.md and one screen or sheet is built with them.', with: 'sn lock · sn tokens · sn type · sn palette' },
  { id: 'build', name: 'Build', decides: 'how the chosen direction works in every case it must handle', gate: 'It holds with the worst content, at the smallest size and in every state.', with: 'sn next after every change · sn snippet · sn states' },
  { id: 'review', name: 'Review', decides: 'whether it meets the brief, in the eyes of somebody who did not make it', gate: 'It was held against the goals of the brief by a fresh reader, and what they found is answered.', with: 'sn judge · /critique · the reviewer agents · sn words' },
  { id: 'test', name: 'Test', decides: 'whether it works for the people and the machines it is for', gate: 'It was used, not only looked at: every control, every width, the keyboard, and people where people use it.', with: 'sn try · sn gate · sn audit · docs/BY-HAND.md for what only a person can check' },
  { id: 'handover', name: 'Hand over', decides: 'the files the next person needs, and what is still open', gate: 'The files pass their own check, and what was not checked is listed.', with: 'sn proof · sn brand · sn pdf · references/workflows.md, section 13' },
]);
const ids = STEPS.map((s) => s.id), find = (name) => { const s = STEPS.find((x) => x.id === String(name || '').toLowerCase() || x.name.toLowerCase() === String(name || '').toLowerCase() || String(STEPS.indexOf(x) + 1) === String(name)); if (!s) throw usage(`"${name}" is not a step. The steps: ${ids.join(', ')}.`); return s; };
const file = (dir) => join(resolve(dir), '.second-nature', 'job.json'), SK = join(dirname(fileURLToPath(import.meta.url)), '..');
const markOf = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 12), slash = (p) => p.split(sep).join('/');
const ABOUT = 'The record of this job, step by step (sn job). It only grows: an entry is never changed or taken out.';
const write = (dir, entries) => { mkdirSync(join(resolve(dir), '.second-nature'), { recursive: true }); writeFileSync(file(dir), `${JSON.stringify({ about: ABOUT, entries }, null, 1)}\n`); };
/** Files of the project given as proof: [{ file, mark }]. */
const marks = (root, list) => list.map((p) => { const f = resolve(root, p); if (!existsSync(f) || !statSync(f).isFile()) throw usage(`${p} is not there to be given as proof.`); return { file: slash(relative(root, f)), mark: markOf(f) }; });
/** Cards and guides of the library a reason leans on: [{ file, mark }], by their place in the skill's folder. */
const sources = (list) => list.map((p) => { const f = [p, `references/${p}`, `references/${p}.md`, `assets/packs/${p}.json`].map((x) => join(SK, x)).find((x) => existsSync(x) && statSync(x).isFile() && resolve(x).startsWith(resolve(SK) + sep)); if (!f) throw usage(`${p} is not a card or a guide of the library. Name it by its place: references/color.md, assets/packs/poster.json, or a card by its name.`); return { file: slash(relative(SK, f)), mark: markOf(f) }; });
/** The measurements a reason may name: commands that only read, so that anybody can run them again. */
const CHECKS = { audit: 'audit', words: 'words', measure: 'measure', gate: 'gate', try: 'try', states: 'states', typecheck: 'typecheck', distinct: 'distinct', palette: 'palette', type: 'type', look: 'eye', eye: 'eye', real: 'real', rights: 'rights', offer: 'offer' };
/** Runs one of them in the project and keeps how it came out: { run, exit, first }. */
function measure(root, line) {
  const words = (String(line).match(/"[^"]*"|\S+/g) || []).map((w) => w.replace(/^"|"$/g, '')), [sn, name, ...args] = words, script = CHECKS[name];
  if (sn !== 'sn' || !script) throw usage(`--check takes a measurement that only reads, written as it is run: "sn words index.html". It may be: ${Object.keys(CHECKS).join(', ')}.`);
  const odd = args.find((a) => /^--(out|to|save|write|apply|yes|sheet|shots|mend|back)$/.test(a)); if (odd) throw usage(`${odd} writes: a measurement given as a reason only reads.`);
  const got = spawnSync(process.execPath, [join(SK, 'scripts', `${script}.mjs`), ...args], { cwd: root, encoding: 'utf8', timeout: 240000, windowsHide: true });
  return { run: ['sn', name, ...args.map((a) => (/\s/.test(a) ? `"${a}"` : a))].join(' '), exit: got.status ?? -1, first: ((got.stdout || got.stderr || '').split('\n').find((l) => l.trim()) || '').trim().slice(0, 160) };
}
/** What a reason can rest on, the strongest first. */
export const RESTS = Object.freeze({ check: 'a measurement that can be run again', proof: 'a file to open', from: 'the library', said: 'the words of the person who asked', given: 'the usual, taken as given', word: 'the word of whoever decided, and nothing else' });
/** What the reason of one decision rests on: ['check', 'proof', …], or ['word']. */
export const rests = (e) => { const on = ['check', 'proof', 'from', 'said', 'given'].filter((k) => (Array.isArray(e[k]) ? e[k].length : e[k])); return on.length ? on : ['word']; };

/** Every entry so far: [{ at, do, step, why, by, proof }]. */
export function load(dir = '.') { const f = file(dir); if (!existsSync(f)) return []; try { const l = JSON.parse(readFileSync(f, 'utf8')); return Array.isArray(l.entries) ? l.entries : []; } catch { throw usage(`${relative(process.cwd(), f)} cannot be read as a record. Move it aside to start a new one.`); } }

/** Where each step stands, from the entries: open, closed, or again (closed once, and a step before it was opened since). */
export function state(entries) {
  const st = Object.fromEntries(ids.map((id) => [id, { is: 'open', why: '', by: '', at: '', notes: 0, decisions: 0, proof: [], times: 0 }]));
  for (const e of entries) { const s = st[e.step]; if (!s) continue; if (e.do === 'note') s.notes++; if (e.do === 'decide') s.decisions++;
    if (e.do === 'close') Object.assign(s, { is: 'closed', why: e.why, by: e.by || '', at: e.at, proof: e.proof || [], times: s.times + 1 });
    if (e.do === 'back') { Object.assign(s, { is: 'open', why: e.why, by: e.by || '', at: e.at }); for (const later of ids.slice(ids.indexOf(e.step) + 1)) if (st[later].is === 'closed') st[later].is = 'again'; } }
  return st;
}

/** Adds one entry and returns it with what a reader should be told. Throws when a step before it is open and no reason to pass it was given. */
export function record(dir, what, name, { why = '', by = '', proof = [], skip = '', now = new Date() } = {}) {
  const step = find(name), entries = load(dir), st = state(entries), root = resolve(dir); if (!why.trim()) throw usage(what === 'note' ? 'A note needs its words: sn job note <step> "<what was decided, and why>".' : `--why is needed: ${what === 'close' ? 'how the gate was met' : 'what changed'}.`);
  const before = ids.slice(0, ids.indexOf(step.id)).filter((id) => st[id].is !== 'closed'); if (what === 'close' && before.length && !skip.trim()) throw Object.assign(new Error(`${before.map((id) => find(id).name).join(', ')} ${before.length > 1 ? 'are' : 'is'} still open. Close ${before.length > 1 ? 'them' : 'it'} first, or say why this one closes without: --skip "<reason>".`), { code: 'EOPEN' });
  if (what === 'back' && st[step.id].is === 'open' && !st[step.id].times) throw usage(`${step.name} has not been closed yet: there is nothing to open again.`);
  const shown = marks(root, proof);
  const entry = { at: now.toISOString(), do: what, step: step.id, why: why.trim(), ...(by.trim() ? { by: by.trim() } : {}), ...(shown.length ? { proof: shown } : {}), ...(skip.trim() ? { skip: skip.trim(), open: before } : {}) };
  write(dir, [...entries, entry]);
  const again = what === 'back' ? ids.slice(ids.indexOf(step.id) + 1).filter((id) => st[id].is === 'closed').map((id) => find(id).name) : [];
  return { entry, again };
}

/** One decision: what, why, what was dropped for it, who decided and what the reason rests on. Returns { entry, rests }. */
export function decide(dir, name, what, { why = '', not = [], said = '', from = [], proof = [], check = '', by = '', given = false, key = '', now = new Date() } = {}) {
  const step = find(name), root = resolve(dir); if (!String(what || '').trim()) throw usage('A decision needs its words: sn job decide <step> "<what was decided>" --why "<the reason>".'); if (!why.trim()) throw usage('--why is needed: the reason. What has no reason is a note: sn job note.');
  const ran = check ? measure(root, check) : null, lib = sources(from), shown = marks(root, proof), drop = not.map((x) => String(x).trim()).filter(Boolean);
  const entry = { at: now.toISOString(), do: 'decide', step: step.id, what: String(what).trim(), why: why.trim(), by: by.trim() || 'the maker', ...(key ? { key } : {}), ...(drop.length ? { not: drop } : {}), ...(said.trim() ? { said: said.trim() } : {}), ...(lib.length ? { from: lib } : {}), ...(shown.length ? { proof: shown } : {}), ...(ran ? { check: ran } : {}), ...(given ? { given: true } : {}) };
  write(dir, [...load(dir), entry]); return { entry, rests: rests(entry) };
}

/** The engine's own decisions, each under a key. One that stands in the record unchanged is not written twice; one that changed is written again, and the old one stays. Returns how many were added. */
export function keep(dir, list, { by = 'sn start', now = new Date() } = {}) {
  const entries = load(dir), last = new Map(); for (const e of entries) if (e.do === 'decide' && e.key) last.set(e.key, e);
  const same = (a, b) => a.what === b.what && a.why === b.why && JSON.stringify(a.not || []) === JSON.stringify(b.not || []), add = [];
  for (const d of list) { const e = { at: now.toISOString(), do: 'decide', step: find(d.step || 'brief').id, what: d.what, why: d.why, by, key: d.key, ...(d.not?.length ? { not: d.not } : {}), ...(d.said ? { said: d.said } : {}), ...(d.from?.length ? { from: sources(d.from) } : {}), ...(d.given ? { given: true } : {}) }; if (!last.has(d.key) || !same(last.get(d.key), e)) add.push(e); }
  if (add.length) write(dir, [...entries, ...add]); return add.length;
}

/** A version that sn next measured: which page, its mark, and what was found. Written once for each version. */
export function measured(dir, { page, n, mark, kind = '', tally = {}, verdict = '', now = new Date() }) {
  const entries = load(dir); if (entries.some((e) => e.do === 'measure' && e.page === page && e.mark === mark)) return false;
  write(dir, [...entries, { at: now.toISOString(), do: 'measure', step: 'build', page, n, mark, kind, verdict, tally }]); return true;
}

/** The record as an account: the decisions that stand (a later one under the same key replaces the earlier, which is named), and the last measurement of each page. */
export function account(entries) {
  const stand = [], at = new Map(), pages = new Map();
  for (const e of entries) { if (e.do === 'measure') pages.set(e.page, e); if (e.do !== 'decide') continue; const d = { ...e, rests: rests(e) }; if (e.key && at.has(e.key)) { const i = at.get(e.key); d.was = stand[i].what === e.what ? stand[i].why : stand[i].what; stand[i] = d; } else { if (e.key) at.set(e.key, stand.length); stand.push(d); } }
  const count = Object.fromEntries(Object.keys(RESTS).map((k) => [k, stand.filter((d) => d.rests[0] === k).length]));
  return { decisions: stand, pages: [...pages.values()], count, checkable: stand.filter((d) => !['given', 'word'].includes(d.rests[0])).length };
}

const day = (iso) => iso.slice(0, 16).replace('T', ' ');
const small = (t) => { const k = ['works', 'read', 'order', 'holds'].reduce((n, g) => n + (t?.[g] || 0), 0), f = (t?.finish || 0) + (t?.own || 0) + (t?.lost || 0); return `${k ? `${k} that ${k === 1 ? 'stops' : 'stop'} it` : 'nothing that stops it'}, ${f} small ${f === 1 ? 'thing' : 'things'} left`; };
const ground = (d) => d.rests.map((k) => (k === 'check' ? `${RESTS.check}: ${d.check.run} (came out ${d.check.exit === 0 ? 'clean' : `with exit ${d.check.exit}`}${d.check.first ? `: "${d.check.first}"` : ''})` : k === 'proof' ? `${RESTS.proof}: ${d.proof.map((p) => `${p.file} [${p.mark}]`).join(', ')}` : k === 'from' ? `${RESTS.from}: ${d.from.map((p) => `${p.file} [${p.mark}]`).join(', ')}` : k === 'said' ? `${RESTS.said}: "${d.said}"` : RESTS[k]));
/** The account to read: every decision that stands, with its reason, what was dropped and what the reason rests on. { text, md, … }. */
export function why(entries) {
  const a = account(entries), n = a.decisions.length, lines = [], md = ['# Why this design is as it is', ''];
  const head = n ? `${n} ${n === 1 ? 'decision' : 'decisions'}. ${a.checkable} ${a.checkable === 1 ? 'rests' : 'rest'} on something a reader can check, ${a.count.given} on the usual taken as given, ${a.count.word} on a word alone.` : 'No decision is in the record yet. sn start writes its own when a job begins; add yours: sn job decide <step> "<what>" --why "<the reason>".';
  lines.push(head); md.push(head, '', 'A reason written down is not thereby a good one. This says what each decision rests on, so that it can be checked: `sn job verify`.', '');
  for (const s of STEPS) { const mine = a.decisions.filter((d) => d.step === s.id), seen = s.id === 'build' ? a.pages : []; if (!mine.length && !seen.length) continue; lines.push('', s.name); md.push(`## ${s.name}`, '');
    for (const d of mine) { lines.push(`  ${d.what}   [${d.by}]`, `    Why: ${d.why}`, ...(d.not ? [`    Dropped: ${d.not.join(' · ')}`] : []), ...(d.was ? [`    Before: ${d.was}`] : []), ...ground(d).map((x, i) => `    ${i ? '          ' : 'Rests on: '}${x}`)); md.push(`### ${d.what}`, '', `- **Why:** ${d.why}`, ...(d.not ? [`- **Dropped:** ${d.not.join(' · ')}`] : []), ...(d.was ? [`- **Before:** ${d.was}`] : []), `- **Decided by:** ${d.by}, ${day(d.at)}`, `- **Rests on:** ${ground(d).join('; ')}`, ''); }
    for (const m of seen) { lines.push(`  Measured: ${m.page}, version ${m.n}${m.verdict ? `, ${m.verdict}` : ''}: ${small(m.tally)}   [sn next, ${day(m.at)}, mark ${m.mark}]`); md.push(`- **Measured:** \`${m.page}\`, version ${m.n}${m.verdict ? `, ${m.verdict}` : ''}: ${small(m.tally)} (sn next, ${day(m.at)}, mark \`${m.mark}\`)`, ''); } }
  if (n) lines.push('', 'To check them: sn job verify');
  return { text: lines.join('\n'), md: `${md.join('\n').trimEnd()}\n`, ...a };
}

/** Goes through the decisions that stand: is each file as it was, each guide as it was, does each measurement come out as it did, and is each page as it was last measured. */
export async function verify(dir = '.', { run = true } = {}) {
  const root = resolve(dir), a = account(load(dir)), rows = [], pages = [];
  for (const d of a.decisions) { const notes = [];
    for (const p of d.proof || []) { const f = join(root, p.file); if (!existsSync(f)) notes.push(`${p.file} is gone.`); else if (markOf(f) !== p.mark) notes.push(`${p.file} has changed since it was given as proof.`); }
    for (const p of d.from || []) { const f = join(SK, p.file); if (!existsSync(f)) notes.push(`${p.file} is no longer in the library.`); else if (markOf(f) !== p.mark) notes.push(`${p.file} has changed in the library since: read it again.`); }
    if (d.check && run) { let now = null; try { now = measure(root, d.check.run); } catch (e) { notes.push(`"${d.check.run}" cannot be run again: ${e.message}`); } if (now && now.exit !== d.check.exit) notes.push(`"${d.check.run}" came out ${d.check.exit === 0 ? 'clean' : `with exit ${d.check.exit}`} then and ${now.exit === 0 ? 'clean' : `with exit ${now.exit}`} now${now.first ? `: "${now.first}"` : ''}.`); }
    rows.push({ what: d.what, step: d.step, by: d.by, rests: d.rests, holds: ['given', 'word'].includes(d.rests[0]) ? null : !notes.length, notes }); }
  if (a.pages.length) { const { markOfPage } = await import('./next.mjs'); for (const m of a.pages) { const f = join(root, m.page), now = existsSync(f) ? markOfPage(f) : null; pages.push({ page: m.page, n: m.n, same: now === m.mark, note: now === null ? `${m.page} is gone.` : now === m.mark ? '' : `${m.page} has changed since it was last measured (version ${m.n}). Measure it again: sn next ${m.page}${m.kind ? ` --kind ${m.kind}` : ''}` }); } }
  const no = rows.filter((x) => x.holds === false), yes = rows.filter((x) => x.holds === true), nothing = rows.filter((x) => x.holds === null), moved = pages.filter((p) => !p.same), alone = nothing.filter((x) => x.rests[0] === 'word');
  const text = [`${rows.length} ${rows.length === 1 ? 'decision' : 'decisions'}${pages.length ? ` and ${pages.length} ${pages.length === 1 ? 'page' : 'pages'}` : ''} gone through.`, `  ${String(yes.length).padStart(3)}  still ${yes.length === 1 ? 'holds' : 'hold'}: what ${yes.length === 1 ? 'it rests' : 'they rest'} on is as it was${run ? '' : ' (measurements were not run again)'}`, `  ${String(no.length).padStart(3)}  no longer ${no.length === 1 ? 'holds' : 'hold'}`, `  ${String(nothing.length).padStart(3)}  have nothing to check: ${nothing.length - alone.length} the usual taken as given, ${alone.length} a word alone`,
    ...(pages.length ? [`  ${String(pages.length - moved.length).padStart(3)}  of ${pages.length} ${pages.length === 1 ? 'page is' : 'pages are'} as last measured`] : []), ...(no.length ? ['', 'No longer holds', ...no.flatMap((x) => [`  ${x.what}`, ...x.notes.map((t) => `    ${t}`)])] : []), ...(moved.length ? ['', 'Changed since it was measured', ...moved.map((p) => `  ${p.note}`)] : []), ...(alone.length ? ['', 'On a word alone', ...alone.map((x) => `  ${x.what}   [${x.by}]`)] : [])].join('\n');
  return { rows, pages, ok: !no.length && !moved.length, text };
}

/** The lines to print: where the job stands. */
export function told(entries) {
  const st = state(entries), open = STEPS.find((s) => st[s.id].is !== 'closed'), lines = [entries.length ? `This job: ${STEPS.filter((s) => st[s.id].is === 'closed').length} of ${STEPS.length} steps closed, ${entries.length} entries in its record.` : 'No record yet. It begins with the first note or the first step closed.', ''];
  STEPS.forEach((s, i) => { const x = st[s.id], mark = x.is === 'closed' ? 'closed' : x.is === 'again' ? 'LOOK AGAIN' : s === open ? 'OPEN' : 'open'; lines.push(`  ${i + 1}. ${s.name.padEnd(15)} ${mark.padEnd(10)} ${x.is === 'open' && !x.times ? '' : `${day(x.at)}  ${x.why}${x.by ? ` (${x.by})` : ''}`}${x.notes ? `  [${x.notes} ${x.notes === 1 ? 'note' : 'notes'}]` : ''}${x.decisions ? `  [${x.decisions} ${x.decisions === 1 ? 'decision' : 'decisions'}]` : ''}`); });
  if (open) lines.push('', `Now: ${open.name}. It decides ${open.decides}.`, `  Its gate: ${open.gate}`, `  What serves it: ${open.with}`, `  When the gate is met: sn job close ${open.id} --why "<how>"`); else lines.push('', 'Every step is closed. What was not checked belongs in the hand-over.');
  if (entries.some((e) => e.do === 'decide')) lines.push('', 'The reasons behind it, to read and to check: sn job why · sn job verify');
  return lines;
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), take = (k) => { const i = argv.indexOf(k); if (i < 0) return ''; const v = argv[i + 1]; if (v === undefined || v.startsWith('--')) throw usage(`${k} needs a value.`); argv.splice(i, 2); return v; }, many = (k) => { const out = []; for (let i = argv.indexOf(k); i >= 0; i = argv.indexOf(k)) { argv.splice(i, 1); while (argv[i] !== undefined && !argv[i].startsWith('--')) out.push(argv.splice(i, 1)[0]); } return out; };
  try {
    if (argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exit(0); }
    const dir = take('--dir') || '.', reason = take('--why'), by = take('--by'), skip = take('--skip'), said = take('--said'), check = take('--check'), out = take('--out'), proof = many('--proof'), not = many('--not'), from = many('--from'), noRun = argv.includes('--no-run'), asJson = argv.includes('--json'), rest = argv.filter((a) => a !== '--json' && a !== '--no-run'), odd = rest.find((a) => a.startsWith('--')); if (odd) throw usage(`${odd} is not an option of this command.`);
    const [verb, name, ...words] = rest;
    if (!verb) { const e = load(dir); console.log(asJson ? JSON.stringify({ steps: STEPS, state: state(e), entries: e.length }, null, 2) : told(e).join('\n')); }
    else if (verb === 'log') { const e = load(dir); console.log(asJson ? JSON.stringify(e, null, 2) : e.length ? e.map((x) => `${day(x.at)}  ${find(x.step).name.padEnd(15)} ${({ note: 'note  ', close: 'CLOSED', back: 'OPENED AGAIN', decide: 'DECIDED', measure: 'measured' })[x.do]}  ${x.do === 'decide' ? `${x.what}: ${x.why}` : x.do === 'measure' ? `${x.page}, version ${x.n}${x.verdict ? `, ${x.verdict}` : ''} [${x.mark}]` : x.why}${x.by ? ` (${x.by})` : ''}${x.skip ? `  [closed with ${x.open.join(', ')} still open: ${x.skip}]` : ''}${x.proof ? `  [${x.proof.map((p) => `${p.file} ${p.mark}`).join(', ')}]` : ''}`).join('\n') : 'No record yet.'); }
    else if (verb === 'decide') { const r = decide(dir, name, words.join(' '), { why: reason, not, said, from, proof, check, by }); console.log(asJson ? JSON.stringify(r, null, 2) : [`${find(name).name}: decided. ${r.entry.what}`, `  Rests on: ${r.rests.map((k) => RESTS[k]).join('; ')}.`, ...(r.rests[0] === 'word' ? ['  Nobody can check that. If something shows it, say so: --proof <file>, --check "sn <command> …", --from <card or guide>, --said "<their words>".'] : [])].join('\n')); }
    else if (verb === 'why') { const w = why(load(dir)); if (out) writeFileSync(resolve(dir, out), w.md); console.log(asJson ? JSON.stringify({ decisions: w.decisions, pages: w.pages, count: w.count, checkable: w.checkable }, null, 2) : `${w.text}${out ? `\n\nWritten to ${out}.` : ''}`); }
    else if (verb === 'verify') verify(dir, { run: !noRun }).then((v) => { console.log(asJson ? JSON.stringify({ ok: v.ok, rows: v.rows, pages: v.pages }, null, 2) : v.text); if (!v.ok) process.exitCode = 1; }, (e) => { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; });
    else if (verb === 'note' || verb === 'close' || verb === 'back') { const r = record(dir, verb, name, { why: verb === 'note' ? words.join(' ') || reason : reason, by, proof, skip }); console.log(asJson ? JSON.stringify(r, null, 2) : [`${find(name).name}: ${({ note: 'noted', close: 'closed', back: 'opened again' })[verb]}.`, ...(r.again.length ? [`To be looked at again, since they were closed on what has now changed: ${r.again.join(', ')}. Their entries stay in the record.`] : []), '', ...told(load(dir)).slice(-5)].join('\n')); }
    else throw usage(`"${verb}" is not something this command does. It does: note, decide, close, back, why, verify, log; or nothing, to see where the job stands.`);
  } catch (e) { if (e.code === 'EUSAGE') { console.error(e.message); process.exitCode = 2; } else if (e.code === 'EOPEN') { console.error(e.message); process.exitCode = 1; } else throw e; }
}
