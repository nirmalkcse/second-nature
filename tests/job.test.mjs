// Run: node tests/job.test.mjs  A job keeps its record step by step: reasons, who agreed, proof; a step opened again marks the later ones, and nothing is taken out
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STEPS, load, record, state, told } from '../skills/second-nature/scripts/job.mjs';
import { start, text } from '../skills/second-nature/scripts/start.mjs';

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
console.log(`\n${passed} passed`);
