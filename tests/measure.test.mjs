// Run: node tests/measure.test.mjs  Outcome sums against published or worked values, and answers that admit what is not known
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { need, plan, prefer, share, sus, tAt, times, versus } from '../skills/second-nature/scripts/measure.mjs';
import { list } from '../skills/second-nature/scripts/pack.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
const run = (...a) => { const r = spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/measure.mjs', import.meta.url)), ...a], { encoding: 'utf8' }); return { code: r.status, out: (r.stdout + r.stderr).trim() }; };

console.log('Sums');
test('t values match the printed table', () => { near(tAt(0.975, 8), 2.306, 0.001); near(tAt(0.975, 19), 2.093, 0.001); near(tAt(0.975, 1), 12.706, 0.02); });
test('shares: 18 of 20, 4 of 5, none of 8', () => { const a = share(18, 20); near(a.low, 0.687, 0.002); near(a.high, 0.984, 0.002); const b = share(4, 5); near(b.low, 0.36, 0.01); near(b.high, 0.98, 0.01); const c = share(0, 8); assert.equal(c.low, 0); near(c.high, 0.37, 0.01); });
test('two versions: 11 and 18 of 20 differ by 35 points, and the width leaves out nothing', () => { const r = versus([11, 20], [18, 20]); near(r.diff, 0.35, 1e-9); assert.equal(r.sure, 'second'); assert.equal(versus([18, 20], [11, 20]).sure, 'first'); assert.equal(versus([9, 10], [6, 10]).sure, null); });
test('a Newcombe interval matches his worked example (56 of 70 against 48 of 80)', () => { const r = versus([48, 80], [56, 70]); near(r.low, 0.0524, 0.0005); near(r.high, 0.3339, 0.0005); });
test('preference: 21 of 30 is a rare split for coins, 18 of 30 is not', () => { near(prefer(21, 30).chance, 0.0428, 0.0005); assert.ok(prefer(18, 30).chance > 0.3); assert.equal(prefer(15, 30).chance, 1); });
test('times: nine worked values give 69.8 seconds, 46.5 to 104.8', () => { const r = times([34, 41, 52, 58, 66, 71, 90, 120, 185]); near(r.middle, 69.8, 0.1); near(r.low, 46.5, 0.2); near(r.high, 104.8, 0.3); });
test('two sets of times are compared as a ratio, and equal ones are not called different', () => { assert.equal(times([34, 41, 52, 58], [20, 22, 30, 25]).sure, 'second'); assert.equal(times([34, 41, 52, 58], [35, 40, 55, 57]).sure, null); assert.equal(times([20, 20], [20, 20]).ratio, 1); });
test('SUS scores a person as Brooke does, and widths narrow with people', () => { assert.equal(sus([[4, 2, 4, 2, 5, 1, 4, 2, 4, 2], [4, 2, 4, 2, 5, 1, 4, 2, 4, 2]]).score, 80); const few = sus([[4, 2, 4, 2, 5, 1, 4, 2, 4, 2], [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], [5, 1, 5, 1, 5, 1, 5, 1, 5, 1]]); assert.ok(few.high - few.low > 40); });
test('people needed: 93 for ten points, 381 for five, about 100 for 50 against 70, 85 for a 65 split', () => { assert.equal(need({ margin: 10 }).people, 93); assert.equal(need({ margin: 5 }).people, 381); near(need({ from: 50, to: 70 }).people, 95, 8); near(need({ from: 10, to: 11 }).people, 14749, 5); assert.equal(need({ split: 65 }).people, 85); near(need({ split: 75 }).people, 29, 1); });

console.log('Answers');
test('a pass line inside the width is called open, not met', () => { assert.match(run('rate', '8/10', '--pass', '70').out, /cannot be told yet/); assert.equal(run('rate', '8/10', '--pass', '70').code, 1); assert.equal(run('rate', '18/20', '--pass', '65').code, 0); assert.match(run('rate', '4/20', '--pass', '65').out, /missed/); });
test('few people find faults, and the answer says so', () => assert.match(run('rate', '4/5').out, /too few to report/));
test('no difference shown is not the same as no difference', () => assert.match(run('versus', '9/10', '6/10').out, /not proof that there is none/));
test('every card gives a plan with a line to fill in before looking', () => { for (const p of list()) { const t = plan(p.id); assert.match(t, /Pass line, agreed before looking/); assert.doesNotMatch(t, /undefined/); } });
const dir = mkdtempSync(join(tmpdir(), 'sn-measure-'));
try { test('a questionnaire file is read past its heading, and a short line is named', () => { const f = join(dir, 'a.csv'); writeFileSync(f, 'q1,q2,q3\n4,2,4,2,5,1,4,2,4,2\n5,1,5,1,5,1,5,1,5,1\n4,2,4,2,4,2,4,2,4,2\n'); assert.match(run('sus', f).out, /SUS 8[0-9], likely/); writeFileSync(f, '4,2,4\n4,2,4,2,5,1,4,2,4,2\n'); assert.match(run('sus', f).out, /Line 1 needs ten answers/); }); } finally { rmSync(dir, { recursive: true, force: true }); }
test('wrong input is answered with an example', () => { assert.match(run('rate', '5').out, /16\/20/); assert.match(run('rate', '9/5').out, /not a count/); assert.match(run('guess').out, /no "measure guess"/); assert.match(run('need').out, /--margin 10/); assert.equal(run().code, 2); });
console.log(`\n${passed} passed`);
