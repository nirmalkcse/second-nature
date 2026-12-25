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
 *   node job.mjs log                                        every entry, in order     [--dir <project>] [--json]
 *
 * Steps: brief, context, directions, base, build, review, test, handover. A step closes when its gate is met, and its reason is kept.
 * A file given as proof is kept by its name and a mark of its contents, so that a later change to it shows.
 * The record is .second-nature/job.json in the project. It is a list that only grows.
 *
 * Exits: 0 done, 1 a step before this one is still open, 2 usage. Exports: STEPS, load, state, record, told. Importing runs nothing.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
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
const file = (dir) => join(resolve(dir), '.second-nature', 'job.json');

/** Every entry so far: [{ at, do, step, why, by, proof }]. */
export function load(dir = '.') { const f = file(dir); if (!existsSync(f)) return []; try { const l = JSON.parse(readFileSync(f, 'utf8')); return Array.isArray(l.entries) ? l.entries : []; } catch { throw usage(`${relative(process.cwd(), f)} cannot be read as a record. Move it aside to start a new one.`); } }

/** Where each step stands, from the entries: open, closed, or again (closed once, and a step before it was opened since). */
export function state(entries) {
  const st = Object.fromEntries(ids.map((id) => [id, { is: 'open', why: '', by: '', at: '', notes: 0, proof: [], times: 0 }]));
  for (const e of entries) { const s = st[e.step]; if (!s) continue; if (e.do === 'note') s.notes++;
    if (e.do === 'close') Object.assign(s, { is: 'closed', why: e.why, by: e.by || '', at: e.at, proof: e.proof || [], times: s.times + 1 });
    if (e.do === 'back') { Object.assign(s, { is: 'open', why: e.why, by: e.by || '', at: e.at }); for (const later of ids.slice(ids.indexOf(e.step) + 1)) if (st[later].is === 'closed') st[later].is = 'again'; } }
  return st;
}

/** Adds one entry and returns it with what a reader should be told. Throws when a step before it is open and no reason to pass it was given. */
export function record(dir, what, name, { why = '', by = '', proof = [], skip = '', now = new Date() } = {}) {
  const step = find(name), entries = load(dir), st = state(entries), root = resolve(dir); if (!why.trim()) throw usage(what === 'note' ? 'A note needs its words: sn job note <step> "<what was decided, and why>".' : `--why is needed: ${what === 'close' ? 'how the gate was met' : 'what changed'}.`);
  const before = ids.slice(0, ids.indexOf(step.id)).filter((id) => st[id].is !== 'closed'); if (what === 'close' && before.length && !skip.trim()) throw Object.assign(new Error(`${before.map((id) => find(id).name).join(', ')} ${before.length > 1 ? 'are' : 'is'} still open. Close ${before.length > 1 ? 'them' : 'it'} first, or say why this one closes without: --skip "<reason>".`), { code: 'EOPEN' });
  if (what === 'back' && st[step.id].is === 'open' && !st[step.id].times) throw usage(`${step.name} has not been closed yet: there is nothing to open again.`);
  const marks = proof.map((p) => { const f = resolve(root, p); if (!existsSync(f)) throw usage(`${p} is not there to be given as proof.`); return { file: relative(root, f).split('\\').join('/'), mark: createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 12) }; });
  const entry = { at: now.toISOString(), do: what, step: step.id, why: why.trim(), ...(by.trim() ? { by: by.trim() } : {}), ...(marks.length ? { proof: marks } : {}), ...(skip.trim() ? { skip: skip.trim(), open: before } : {}) };
  mkdirSync(join(root, '.second-nature'), { recursive: true }); writeFileSync(file(dir), `${JSON.stringify({ about: 'The record of this job, step by step (sn job). It only grows: an entry is never changed or taken out.', entries: [...entries, entry] }, null, 1)}\n`);
  const again = what === 'back' ? ids.slice(ids.indexOf(step.id) + 1).filter((id) => st[id].is === 'closed').map((id) => find(id).name) : [];
  return { entry, again };
}

const day = (iso) => iso.slice(0, 16).replace('T', ' ');
/** The lines to print: where the job stands. */
export function told(entries) {
  const st = state(entries), open = STEPS.find((s) => st[s.id].is !== 'closed'), lines = [entries.length ? `This job: ${STEPS.filter((s) => st[s.id].is === 'closed').length} of ${STEPS.length} steps closed, ${entries.length} entries in its record.` : 'No record yet. It begins with the first note or the first step closed.', ''];
  STEPS.forEach((s, i) => { const x = st[s.id], mark = x.is === 'closed' ? 'closed' : x.is === 'again' ? 'LOOK AGAIN' : s === open ? 'OPEN' : 'open'; lines.push(`  ${i + 1}. ${s.name.padEnd(15)} ${mark.padEnd(10)} ${x.is === 'open' && !x.times ? '' : `${day(x.at)}  ${x.why}${x.by ? ` (${x.by})` : ''}`}${x.notes ? `  [${x.notes} ${x.notes === 1 ? 'note' : 'notes'}]` : ''}`); });
  if (open) lines.push('', `Now: ${open.name}. It decides ${open.decides}.`, `  Its gate: ${open.gate}`, `  What serves it: ${open.with}`, `  When the gate is met: sn job close ${open.id} --why "<how>"`); else lines.push('', 'Every step is closed. What was not checked belongs in the hand-over.');
  return lines;
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), take = (k) => { const i = argv.indexOf(k); if (i < 0) return ''; const v = argv[i + 1]; if (v === undefined || v.startsWith('--')) throw usage(`${k} needs a value.`); argv.splice(i, 2); return v; }, many = (k) => { const out = []; for (let i = argv.indexOf(k); i >= 0; i = argv.indexOf(k)) { argv.splice(i, 1); while (argv[i] !== undefined && !argv[i].startsWith('--')) out.push(argv.splice(i, 1)[0]); } return out; };
  try {
    if (argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exit(0); }
    const dir = take('--dir') || '.', why = take('--why'), by = take('--by'), skip = take('--skip'), proof = many('--proof'), asJson = argv.includes('--json'), rest = argv.filter((a) => a !== '--json'), odd = rest.find((a) => a.startsWith('--')); if (odd) throw usage(`${odd} is not an option of this command.`);
    const [verb, name, ...words] = rest;
    if (!verb) { const e = load(dir); console.log(asJson ? JSON.stringify({ steps: STEPS, state: state(e), entries: e.length }, null, 2) : told(e).join('\n')); }
    else if (verb === 'log') { const e = load(dir); console.log(asJson ? JSON.stringify(e, null, 2) : e.length ? e.map((x) => `${day(x.at)}  ${find(x.step).name.padEnd(15)} ${({ note: 'note  ', close: 'CLOSED', back: 'OPENED AGAIN' })[x.do]}  ${x.why}${x.by ? ` (${x.by})` : ''}${x.skip ? `  [closed with ${x.open.join(', ')} still open: ${x.skip}]` : ''}${x.proof ? `  [${x.proof.map((p) => `${p.file} ${p.mark}`).join(', ')}]` : ''}`).join('\n') : 'No record yet.'); }
    else if (verb === 'note' || verb === 'close' || verb === 'back') { const r = record(dir, verb, name, { why: verb === 'note' ? words.join(' ') || why : why, by, proof, skip }); console.log(asJson ? JSON.stringify(r, null, 2) : [`${find(name).name}: ${({ note: 'noted', close: 'closed', back: 'opened again' })[verb]}.`, ...(r.again.length ? [`To be looked at again, since they were closed on what has now changed: ${r.again.join(', ')}. Their entries stay in the record.`] : []), '', ...told(load(dir)).slice(-5)].join('\n')); }
    else throw usage(`"${verb}" is not something this command does. It does: note, close, back, log; or nothing, to see where the job stands.`);
  } catch (e) { if (e.code === 'EUSAGE') { console.error(e.message); process.exitCode = 2; } else if (e.code === 'EOPEN') { console.error(e.message); process.exitCode = 1; } else throw e; }
}
