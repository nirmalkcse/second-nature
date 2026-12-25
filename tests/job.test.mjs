// Run: node tests/job.test.mjs  A job keeps its record step by step: reasons, who agreed, proof; a step opened again marks the later ones, and nothing is taken out
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RESTS, STEPS, account, decide, keep, load, measured, record, rests, state, told, verify, why } from '../skills/second-nature/scripts/job.mjs';
import { markOfPage } from '../skills/second-nature/scripts/next.mjs';
import { reasons, start, text } from '../skills/second-nature/scripts/start.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const fresh = () => mkdtempSync(join(tmpdir(), 'sn-job-')), bin = fileURLToPath(new URL('../skills/second-nature/scripts/job.mjs', import.meta.url)), run = (dir, ...a) => { const r = spawnSync(process.execPath, [bin, ...a, '--dir', dir], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };

console.log('The record');
test('eight steps, each with what it decides, a gate and what serves it; an empty job stands at the brief', () => {
  assert.deepEqual(STEPS.map((s) => s.id), ['brief', 'context', 'directions', 'base', 'build', 'review', 'test', 'handover']); for (const s of STEPS) assert.ok(s.decides && s.gate && s.with, s.id);
  const d = fresh(); assert.deepEqual(load(d), []); assert.match(told([]).join('\n'), /No record yet[\s\S]*Now: Brief[\s\S]*Its gate: It fits on one page/); rmSync(d, { recursive: true, force: true });
});
test('a step closes with its reason, who agreed and proof kept by a mark of its contents; a note does not close it', () => {
  const d = fresh(); writeFileSync(join(d, 'brief.md'), 'for newcomers'); record(d, 'note', 'brief', { why: 'On a phone first, since they come from a poster' });
  assert.equal(state(load(d)).brief.is, 'open'); const r = record(d, 'close', 'Brief', { why: 'One page, agreed', by: 'the owner', proof: ['brief.md'] });
  assert.match(r.entry.proof[0].mark, /^[0-9a-f]{12}$/); const st = state(load(d)); assert.equal(st.brief.is, 'closed'); assert.equal(st.brief.by, 'the owner'); assert.equal(st.brief.notes, 1);
  writeFileSync(join(d, 'brief.md'), 'for everybody'); const again = record(d, 'close', 1, { why: 'Agreed again' }); assert.equal(again.entry.proof, undefined);
  assert.throws(() => record(d, 'close', 'context', { why: '' }), /--why is needed/); assert.throws(() => record(d, 'close', 'context', { why: 'x', proof: ['none.md'] }), /not there/); assert.throws(() => record(d, 'close', 'colour', { why: 'x' }), /not a step/);
  rmSync(d, { recursive: true, force: true });
});
test('a step cannot close over an open one without a reason, and the reason is kept', () => {
  const d = fresh(); assert.throws(() => record(d, 'close', 'directions', { why: 'three roughs' }), (e) => e.code === 'EOPEN' && /Brief, Context are still open/.test(e.message));
  const r = record(d, 'close', 'directions', { why: 'three roughs', skip: 'the brief was given in the request' }); assert.deepEqual(r.entry.open, ['brief', 'context']); assert.equal(state(load(d)).directions.is, 'closed'); rmSync(d, { recursive: true, force: true });
});
test('a step opened again marks every later closed step, keeps every entry, and a step never closed cannot be opened again', () => {
  const d = fresh(); for (const s of ['brief', 'context', 'directions', 'base']) record(d, 'close', s, { why: `${s} done` }); const n = load(d).length;
  const r = record(d, 'back', 'context', { why: 'The club wants bookings after all', by: 'the owner' }); assert.deepEqual(r.again, ['Directions', 'Base and rules']);
  const st = state(load(d)); assert.deepEqual(['brief', 'context', 'directions', 'base', 'build'].map((s) => st[s].is), ['closed', 'open', 'again', 'again', 'open']); assert.equal(load(d).length, n + 1);
  assert.match(told(load(d)).join('\n'), /2\. Context +OPEN[\s\S]*3\. Directions +LOOK AGAIN[\s\S]*Now: Context/); assert.throws(() => record(d, 'back', 'test', { why: 'x' }), /has not been closed yet/);
  record(d, 'close', 'context', { why: 'Found out again' }); record(d, 'close', 'directions', { why: 'Still the right one' }); assert.equal(state(load(d)).directions.is, 'closed'); assert.equal(state(load(d)).base.is, 'again');
  assert.match(JSON.parse(readFileSync(join(d, '.second-nature', 'job.json'), 'utf8')).about, /only grows/); rmSync(d, { recursive: true, force: true });
});

console.log('In use');
test('the command: where it stands, a refusal with exit 1, the log, JSON, help and wrong words', () => {
  const d = fresh(); assert.match(run(d).out, /No record yet/); assert.equal(run(d, 'close', 'base', '--why', 'tokens written').code, 1); assert.equal(run(d, 'note', 'brief', 'For', 'newcomers').code, 0); assert.equal(run(d, 'close', 'brief', '--why', 'Agreed', '--by', 'the owner').code, 0);
  assert.match(run(d, 'log').out, /Brief +note +For newcomers\n.*Brief +CLOSED +Agreed \(the owner\)/); assert.equal(JSON.parse(run(d, '--json').out).state.brief.is, 'closed'); assert.equal(JSON.parse(run(d, 'log', '--json').out).length, 2);
  assert.equal(run(d, '--help').code, 0); assert.equal(run(d, 'undo', 'brief').code, 2); assert.equal(run(d, 'close', 'brief').code, 2); assert.equal(run(d, 'close', 'brief', '--why', 'x', '--loud').code, 2); rmSync(d, { recursive: true, force: true });
});
test('sn start says where a job with a record stands, and says nothing when there is none', () => {
  const d = fresh(); assert.ok(!/keeps a record/.test(text(start('a website for a bakery', { dir: d })))); record(d, 'close', 'brief', { why: 'Agreed' });
  assert.match(text(start('a website for a bakery', { dir: d })), /This job keeps a record and stands at "Context": sn job/); rmSync(d, { recursive: true, force: true });
});

console.log('Reasons');
const atest = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); }, startBin = fileURLToPath(new URL('../skills/second-nature/scripts/start.mjs', import.meta.url));
const PAGE = (more = '') => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Fete</title><h1>Village fete</h1><p>Saturday 6 June, on the green, from noon.${more}</p></html>`;

test('a decision keeps its reason, what was dropped and what the reason rests on; one with nothing behind it is said to rest on a word alone', () => {
  const d = fresh(); writeFileSync(join(d, 'roughs.txt'), 'three roughs');
  assert.throws(() => decide(d, 'base', 'Black on white'), /--why is needed/); assert.throws(() => decide(d, 'base', '', { why: 'x' }), /needs its words/); assert.throws(() => decide(d, 'nonsense', 'x', { why: 'y' }), /not a step/);
  const bare = decide(d, 'base', 'Black on white', { why: 'It is cheapest to print' }); assert.deepEqual(bare.rests, ['word']); assert.equal(bare.entry.by, 'the maker');
  const shown = decide(d, 'directions', 'Type alone', { why: 'It read from furthest away', not: ['a drawing', ' ', 'a photograph'], proof: ['roughs.txt'], from: ['poster', 'color'], said: 'make it bold' });
  assert.deepEqual(shown.rests, ['proof', 'from', 'said']); assert.deepEqual(shown.entry.not, ['a drawing', 'a photograph']); assert.deepEqual(shown.entry.from.map((x) => x.file), ['assets/packs/poster.json', 'references/color.md']); assert.match(shown.entry.proof[0].mark, /^[0-9a-f]{12}$/);
  assert.throws(() => decide(d, 'base', 'x', { why: 'y', from: ['no-such-guide'] }), /not a card or a guide/); assert.throws(() => decide(d, 'base', 'x', { why: 'y', from: ['references'] }), /not a card or a guide/, 'a folder is not a guide'); assert.throws(() => decide(d, 'base', 'x', { why: 'y', proof: ['gone.png'] }), /not there/);
  assert.throws(() => decide(d, 'base', 'x', { why: 'y', check: 'sn next index.html' }), /only reads/); assert.throws(() => decide(d, 'base', 'x', { why: 'y', check: 'rm -rf .' }), /only reads/); assert.throws(() => decide(d, 'base', 'x', { why: 'y', check: 'sn audit index.html --out a.json' }), /writes/);
  assert.equal(load(d).length, 2, 'what was refused left nothing behind'); assert.equal(state(load(d)).base.decisions, 1); assert.match(told(load(d)).join('\n'), /\[1 decision\][\s\S]*sn job why/);
  assert.deepEqual(Object.keys(RESTS), ['check', 'proof', 'from', 'said', 'given', 'word']); assert.deepEqual(rests({ given: true, from: [] }), ['given']); rmSync(d, { recursive: true, force: true });
});

test('the engine writes its own decisions once; one that changes is written again and the earlier one is named', () => {
  const d = fresh(), s1 = start('a poster for the village fete', { dir: d }), list = reasons(s1); assert.ok(list.length >= 4); for (const x of list) { assert.ok(x.key && x.what && x.why, x.key); assert.ok(x.given || x.said || x.from?.length, `${x.key} rests on something`); }
  assert.deepEqual(list.slice(0, 2).map((x) => x.key), ['kind', 'lane']); assert.match(list[0].why, /The request names it: "poster"/); assert.equal(list[0].said, 'a poster for the village fete'); assert.ok(list.some((x) => x.key === 'size' && x.given && /guess/.test(x.why)), 'a size nobody gave is a guess, and says so');
  const named = reasons(start('a poster for the village fete, A3', { dir: d })).find((x) => x.key === 'size'); assert.ok(named.said && !named.given && /297 × 420/.test(named.what), 'a size that was given rests on their words');
  assert.equal(keep(d, list), list.length); assert.equal(keep(d, list), 0, 'nothing is written twice'); assert.ok(load(d).every((e) => e.by === 'sn start' && e.do === 'decide'));
  assert.equal(keep(d, reasons(start('a poster for the village fete, A3', { dir: d }))) >= 1, true); const a = account(load(d)), size = a.decisions.find((x) => x.key === 'size'); assert.match(size.what, /297 × 420/); assert.match(size.was, /1189/); assert.equal(a.decisions.filter((x) => x.key === 'size').length, 1, 'the one that stands is shown once');
  assert.ok(load(d).filter((e) => e.key === 'size').length === 2, 'and the earlier one is still in the record'); assert.deepEqual(reasons(start('make the button a bit bigger', { dir: d })).length >= 0, true); rmSync(d, { recursive: true, force: true });
});

test('sn start begins the record on the command line, says so once, and keeps none when it is told not to', () => {
  const d = fresh(), go = (env, ...a) => spawnSync(process.execPath, [startBin, ...a, '--dir', d], { encoding: 'utf8', env: { ...process.env, ...env } }).stdout;
  assert.ok(!/record of this job/.test(go({ SN_RECORD: '0' }, 'a poster for the village fete'))); assert.equal(load(d).length, 0, 'told not to: nothing is written');
  const first = go({ SN_RECORD: '' }, 'a poster for the village fete'); assert.match(first, /is now in the record of this job, each with its reason[\s\S]*sn job decide directions/); const n = load(d).length; assert.ok(n >= 4);
  const again = go({ SN_RECORD: '' }, 'a poster for the village fete'); assert.match(again, /This job keeps a record and stands at "Brief"/); assert.equal(load(d).length, n, 'the same request adds nothing');
  const w = run(d, 'why'); assert.equal(w.code, 0); assert.match(w.out, /It is read as: Poster\.[\s\S]*Why: The request names it[\s\S]*Rests on: the library: assets\/packs\/poster\.json \[[0-9a-f]{12}\][\s\S]*the usual, taken as given/); rmSync(d, { recursive: true, force: true });
});

test('the account counts what can be checked, and is written as a page to read', () => {
  const d = fresh(); writeFileSync(join(d, 'roughs.txt'), 'three roughs'); decide(d, 'directions', 'Type alone', { why: 'It read from furthest away', not: ['a drawing'], proof: ['roughs.txt'] }); decide(d, 'base', 'Black on white', { why: 'Cheapest to print' }); keep(d, [{ key: 'given:distance', what: 'Seen from across a room.', why: 'Nobody said.', given: true }]);
  const w = why(load(d)); assert.equal(w.decisions.length, 3); assert.equal(w.checkable, 1); assert.deepEqual([w.count.proof, w.count.given, w.count.word], [1, 1, 1]); assert.match(w.text, /^3 decisions\. 1 rests on something a reader can check, 1 on the usual taken as given, 1 on a word alone\./); assert.match(w.text, /Directions\n  Type alone   \[the maker\]\n    Why: It read from furthest away\n    Dropped: a drawing\n    Rests on: a file to open: roughs\.txt/);
  const r = run(d, 'why', '--out', 'why.md'); assert.equal(r.code, 0); const md = readFileSync(join(d, 'why.md'), 'utf8'); assert.match(md, /^# Why this design is as it is/); assert.match(md, /not thereby a good one/); assert.match(md, /### Type alone\n\n- \*\*Why:\*\* It read from furthest away\n- \*\*Dropped:\*\* a drawing/); assert.match(why([]).text, /No decision is in the record yet/);
  assert.match(run(d, 'log').out, /DECIDED  Type alone: It read from furthest away/); rmSync(d, { recursive: true, force: true });
});

await atest('going through them: nothing false on a folder as it was left; a changed file, a measurement that comes out otherwise and a page changed since it was measured are each named', async () => {
  const d = fresh(); writeFileSync(join(d, 'index.html'), PAGE()); writeFileSync(join(d, 'roughs.txt'), 'three roughs');
  decide(d, 'directions', 'Type alone', { why: 'It read from furthest away', proof: ['roughs.txt'], from: ['poster'] }); const c = decide(d, 'base', 'No empty words', { why: 'The word check comes out clean', check: 'sn words index.html' }); assert.equal(c.entry.check.exit, 0); assert.equal(c.entry.check.run, 'sn words index.html'); assert.match(c.entry.check.first, /words on the page/);
  decide(d, 'base', 'Black on white', { why: 'Cheapest to print' }); assert.equal(measured(d, { page: 'index.html', n: 1, mark: markOfPage(join(d, 'index.html')), kind: 'poster', verdict: 'SHOW', tally: { finish: 2 } }), true); assert.equal(measured(d, { page: 'index.html', n: 1, mark: markOfPage(join(d, 'index.html')) }), false, 'a version is written once');
  const left = await verify(d); assert.equal(left.ok, true); assert.deepEqual(left.rows.map((x) => x.holds), [true, true, null]); assert.deepEqual(left.pages.map((p) => p.same), [true]); assert.match(left.text, /2  still hold[\s\S]*0  no longer hold[\s\S]*1  have nothing to check: 0 the usual taken as given, 1 a word alone[\s\S]*On a word alone\n  Black on white/);
  assert.match(why(load(d)).text, /Build\n  Measured: index\.html, version 1, SHOW: nothing that stops it, 2 small things left/);
  writeFileSync(join(d, 'roughs.txt'), 'other roughs'); writeFileSync(join(d, 'index.html'), PAGE(' We are pleased to welcome you in order to have fun.'));
  const after = await verify(d); assert.equal(after.ok, false); assert.deepEqual(after.rows.map((x) => x.holds), [false, false, null]); assert.match(after.rows[0].notes.join(' '), /roughs\.txt has changed since it was given as proof/); assert.match(after.rows[1].notes.join(' '), /"sn words index\.html" came out clean then and with exit 1 now/); assert.match(after.pages[0].note, /index\.html has changed since it was last measured \(version 1\)\. Measure it again: sn next index\.html --kind poster/);
  const quiet = await verify(d, { run: false }); assert.deepEqual(quiet.rows.map((x) => x.holds), [false, true, null], 'without running, a measurement is taken at its word'); const r = run(d, 'verify'); assert.equal(r.code, 1); assert.match(r.out, /No longer holds[\s\S]*Changed since it was measured/);
  rmSync(join(d, 'roughs.txt')); assert.match((await verify(d, { run: false })).rows[0].notes.join(' '), /roughs\.txt is gone/); rmSync(d, { recursive: true, force: true });
});
console.log(`\n${passed} passed`);
