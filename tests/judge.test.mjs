// Run: node tests/judge.test.mjs  The judgement scale: its fit, its width, its honesty about a bad judge, and what it may decide
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FAULTS, LEVELS, TASTE, fit, level, pairsFor, prepare, references, settle, text } from '../skills/second-nature/scripts/judge.mjs';
import { encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';

const script = fileURLToPath(new URL('../skills/second-nature/scripts/judge.mjs', import.meta.url));
const run = (...args) => { const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout, err: r.stderr }; };
let passed = 0; const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const REFS = [{ name: '10-broken', at: 10 }, { name: '30-weak', at: 30 }, { name: '50-sound', at: 50 }, { name: '70-strong', at: 70 }, { name: '90-kept', at: 90 }];
const UNIT = 20 / Math.log(4), key = (designs, refs = REFS, more = {}) => ({ kind: 'poster', designs: Object.fromEntries(designs.map((d, i) => [i + 1, d])), refs, pairs: pairsFor(designs, refs, more), stops: {} });
/** A judge who answers from true places, with a taste of their own and a lean towards the first seat. */
const judgeOf = (k, truth, { random = rng(7), taste = {}, lean = 0, noise = 1 } = {}) => ({ judge: 'simulated', pairs: Object.fromEntries(k.pairs.map((p) => { const v = (n) => (truth[n] ?? k.refs.find((r) => r.name === n).at) / UNIT + (taste[n] || 0), d = v(p.a) - v(p.b) + lean; return [p.id, random() < 1 / (1 + Math.exp(-d / noise)) ? 'A' : 'B']; })), faults: {} });
const clean = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, Object.fromEntries(FAULTS.map((f) => [f.id, { yes: false }]))]));

console.log('The scale');
await test('five levels, twenty places apart, and a place falls in one of them', () => {
  assert.deepEqual(LEVELS.map((l) => l.at), [10, 30, 50, 70, 90]); assert.equal(level(39.9).name, 'Weak'); assert.equal(level(40).name, 'Competent'); assert.equal(level(100).name, 'Outstanding'); assert.equal(level(0).name, 'Broken');
});
await test('beating 30 and losing to 70, every time, lands in the middle', () => {
  const r = fit([...Array(4)].flatMap(() => [{ a: 'x', b: 'low', won: 1 }, { a: 'x', b: 'high', won: 0 }]), { fixed: { low: 30, high: 70 } }).x; assert.ok(Math.abs(r.place - 50) <= 1, String(r.place)); assert.equal(r.level, 'Competent');
});
await test('winning every comparison stays finite and still has a width', () => {
  const r = fit(REFS.flatMap((q) => Array(4).fill({ a: 'x', b: q.name, won: 1 })), { fixed: Object.fromEntries(REFS.map((q) => [q.name, q.at])) }).x; assert.ok(r.place > 85 && r.place <= 100); assert.ok(r.high - r.low >= 10);
});
await test('asking the same judge more often does not make the width vanish', () => {
  const one = Object.fromEntries(REFS.map((q) => [q.name, q.at])), ask = (k) => { const r = fit(REFS.flatMap((q) => Array(k).fill({ a: 'x', b: q.name, won: q.at < 50 ? 1 : q.at > 50 ? 0 : 0.5 })), { fixed: one }).x; return r.high - r.low; };
  assert.ok(ask(4) > ask(40)); const least = 2 * 1.2816 * TASTE * UNIT; assert.ok(ask(400) >= least - 2, `${ask(400)} against ${least}`); assert.ok(fit(REFS.map((q) => ({ a: 'x', b: q.name, won: 0.5 })), { fixed: one, judges: 4 }).x.high < fit(REFS.map((q) => ({ a: 'x', b: q.name, won: 0.5 })), { fixed: one }).x.high, 'four different judges do narrow it');
});
await test('the width holds the truth about four times in five when judges have tastes of their own', () => {
  const random = rng(11), normal = () => Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random()); let hit = 0, n = 0;
  for (let i = 0; i < 400; i++) { const place = 15 + random() * 70, k = key(['x'], REFS, { rounds: 2 }), a = judgeOf(k, { x: place }, { random, taste: { x: normal() * TASTE } }); const res = settle([a], k).designs[0].place; if (!res) continue; n++; if (place >= res.low - 0.5 && place <= res.high + 0.5) hit++; }
  assert.ok(n > 300); const share = hit / n; assert.ok(share > 0.72 && share < 0.95, `held ${(share * 100).toFixed(0)} of 100`);
});

console.log('Being fair, and noticing when the judge is not');
await test('every pair is asked in both orders, and one pair checks the judge', () => {
  const p = pairsFor(['x', 'y'], REFS); assert.equal(p.length, 2 * 5 * 2 + 2 + 2); for (const q of p) assert.ok(p.some((o) => o.a === q.b && o.b === q.a)); assert.equal(p.filter((q) => q.a === '10-broken' && q.b === '90-kept').length, 1);
});
await test('a judge who always takes the first seat learns nothing: every choice is a tie', () => {
  const k = key(['x', 'y']), a = { pairs: Object.fromEntries(k.pairs.map((p) => [p.id, p.a === '90-kept' && p.b === '10-broken' ? 'A' : p.a === '10-broken' && p.b === '90-kept' ? 'B' : 'A'])), faults: clean(2) }, r = settle([a, a], k);
  assert.equal(r.turned, 1); assert.equal(r.top.length, 2); assert.match(text(r), /close to guessing/); assert.ok(r.designs.every((d) => d.status !== 'accept' && d.status !== 'reject'));
});
await test('a judge who puts broken above outstanding is not used, and one who skips the check is not either', () => {
  const k = key(['x']), all = (v) => ({ pairs: Object.fromEntries(k.pairs.map((p) => [p.id, v(p)])) }), backwards = all((p) => (p.a === '90-kept' && p.b === '10-broken' ? 'B' : 'A')), skipped = all((p) => (/10|90/.test(p.a) && /10|90/.test(p.b) ? '' : 'A'));
  assert.match(settle([backwards], k).void[0], /weak reference above/); assert.match(settle([skipped], k).void[0], /left out the pair/); assert.equal(settle([backwards], k).designs[0].place, null); assert.equal(settle([backwards], k).designs[0].status, 'person');
});

console.log('What it may decide');
const answers = (k, truth, faults, seed = 3) => [{ ...judgeOf(k, truth, { random: rng(seed), noise: 0.3 }), faults }, { ...judgeOf(k, truth, { random: rng(seed + 1), noise: 0.3 }), faults }];
await test('clearly weak work is refused, strong work accepted, and what lies between goes to a person', () => {
  const k = key(['bad.png', 'mid.png', 'good.png'], REFS, { rounds: 2 }), r = settle(answers(k, { 'bad.png': 8, 'mid.png': 42, 'good.png': 80 }, clean(3)), k), of = (n) => r.designs.find((d) => d.name === n);
  assert.equal(of('bad.png').status, 'reject', JSON.stringify(of('bad.png').place)); assert.equal(of('good.png').status, 'accept', JSON.stringify(of('good.png').place)); assert.equal(of('mid.png').status, 'person', JSON.stringify(of('mid.png').place)); assert.deepEqual(r.top, ['good.png']);
});
await test('a fault two looks agree on sends even the best work back; seen once, it is only mentioned', () => {
  const k = key(['good.png']), bad = clean(1), once = clean(1); bad[1].read = { yes: true, where: 'the date, bottom left' };
  const two = settle(answers(k, { 'good.png': 80 }, bad), k).designs[0]; assert.equal(two.status, 'fix'); assert.match(text({ void: [], top: [], turned: 0, designs: [two] }), /the date, bottom left/);
  const [a, b] = answers(k, { 'good.png': 85 }, once); a.faults = bad; const r = settle([a, b], k).designs[0]; assert.equal(r.hard.length, 0); assert.equal(r.once[0].id, 'read'); assert.notEqual(r.status, 'fix');
});
await test('a measured stop stands whatever the judges say', () => {
  const k = { ...key(['good.png']), stops: { 'good.png': [{ id: 'contrast', said: 'The date is too faint.' }] } }, r = settle(answers(k, { 'good.png': 90 }, clean(1)), k); assert.equal(r.designs[0].status, 'fix'); assert.match(text(r), /too faint/);
});
await test('without references it can order designs but never accepts one', () => {
  const k = key(['a', 'b'], []), a = { pairs: Object.fromEntries(k.pairs.map((p) => [p.id, p.a === 'a' ? 'A' : 'B'])), faults: clean(2) }, r = settle([a, a], k); assert.ok(r.designs.every((d) => d.status !== 'accept')); assert.equal(r.designs[0].name, 'a');
});
await test('an answer that is not A, B or tie is named', () => { const k = key(['x']); assert.throws(() => settle([{ pairs: { [k.pairs[0].id]: 'left', [k.pairs[1].id]: 'A' } }], { ...k, pairs: k.pairs.filter((p) => p.a === 'x' || p.b === 'x') }), /answer A, B or tie/); });

console.log('The folder, and the command');
const dir = mkdtempSync(join(tmpdir(), 'sn-judge-'));
try {
  const flat = (file, r, g, b) => { const w = 90, h = 127, data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) data.set(i % w > 20 && i % w < 60 && i / w > 20 && i / w < 60 ? [r, g, b, 255] : [250, 250, 245, 255], i * 4); writeFileSync(join(dir, file), encodePNG({ width: w, height: h, data })); return join(dir, file); };
  const refs = join(dir, 'refs'), x = flat('x.png', 200, 30, 30); await import('node:fs').then((fs) => fs.mkdirSync(refs)); for (const [f, c] of [['30-plain.png', 120], ['70-bold.png', 20], ['notes.png', 0]]) flat(join('refs', f), c, c, c);
  await test('references are read by the place in their name, and others are ignored', () => assert.deepEqual(references(refs).map((r) => [r.name, r.at]), [['30-plain', 30], ['70-bold', 70]]));
  await test('the judge gets numbers, never names, and the key stays outside the folder', async () => {
    const r = await prepare([x], { kind: 'poster', brief: 'A notice for a tide table.', refs, out: join(dir, 'judging') }); assert.deepEqual(readdirSync(r.dir).sort(), ['designs', 'pairs', 'read-me.md']); assert.deepEqual(readdirSync(join(r.dir, 'designs')), ['1-close.png', '1.png']); assert.equal(readdirSync(join(r.dir, 'pairs')).length, r.pairs);
    const page = readFileSync(join(r.dir, 'read-me.md'), 'utf8'); assert.match(page, /tide table/); assert.doesNotMatch(page, /x\.png|30-plain|70-bold/); assert.ok(existsSync(r.key)); assert.ok(!r.key.startsWith(join(r.dir, 'designs')));
  });
  await test('help, a missing key, an unknown word and nothing to compare with all say what to do', () => {
    assert.equal(run().code, 2); assert.match(run().out, /Design Judgement Scale/); assert.equal(run('scale').code, 0); assert.match(run('scale').out, /Outstanding/); assert.match(run('settle').err, /key/i); assert.match(run('crown').err, /no "judge crown"/); assert.match(run('prepare', x, '--kind', 'still', '--out', join(dir, 'other')).err, /--refs/); assert.match(run('prepare', x, '--kind', 'hat').err, /--kind is one of/); assert.match(run('prepare', x, '--kind', 'poster', '--refs', refs, '--out', join(dir, 'judging')).err, /already there/);
  });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${passed} passed`);
