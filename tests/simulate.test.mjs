// Run: node tests/simulate.test.mjs   simulate.js against the closed-form answer, a hash of its own output, and stand-ins for the page
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Sim from '../skills/second-nature/assets/simulate.js';

const { wave, metres, createWind, floor, ball, rod, tub, FABRICS, createWorld, createBodies, createFlock, createParticles, createWater,
  play, grabbable, bake, packBake, unpackBake, bakedKeyframes, bakedPaths, clothMesh, drawCloth, drawRope } = Sim;
const source = readFileSync(new URL('../skills/second-nature/assets/simulate.js', import.meta.url), 'utf8');
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
const run = (sim, seconds) => { for (let i = 0, n = Math.round(seconds / sim.dt); i < n; i++) sim.step(); return sim; };
const hash = (list) => { let h = 2166136261; for (const b of new Uint8Array(Float64Array.from(list).buffer)) h = Math.imul(h ^ b, 16777619); return (h >>> 0).toString(16); };
const finite = (list) => list.every(Number.isFinite);
const y = (world, i) => world.position[i * 3 + 1];
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

/* ── The file ────────────────────────────────────────────────────────────── */

test('every export is named in the header, and the solvers use nothing a browser may round its own way', () => {
  const header = source.slice(0, source.indexOf('*/'));
  assert.deepEqual(Object.keys(Sim).filter((n) => !new RegExp(`\\b${n}\\b`).test(header)), []);
  const body = source.slice(source.indexOf('*/'), source.indexOf('/* ── Running'));
  assert.deepEqual(body.match(/Math\.(sin|cos|tan|atan2?|exp|log|hypot|random)\b/g), null);
  assert.doesNotMatch(body, /Date\.now|performance\.now/);
});

test('its size is known: under 28 KB gzipped with comments, under 21 KB without', () => {
  assert.ok(gzipSync(source).length < 28 * 1024, `${gzipSync(source).length}`);
  assert.ok(gzipSync(source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s+/gm, '')).length < 21 * 1024);
});

test('wave() is a sine to seven places, over any number of turns', () => {
  for (let t = -3; t < 3; t += 0.0137) near(wave(t), Math.sin(t * 2 * Math.PI), 1e-7);
});

test('metres() turns a scene into pixels', () => {
  const m = metres(2, 800);
  near(m.scale, 400); near(m.gravity, 3924); near(m.toMetres(m.toPx(1.3)), 1.3);
});

/* ── Against the closed form ─────────────────────────────────────────────── */

test('a rope hangs in a catenary and keeps its length', () => {
  const w = createWorld({ substeps: 16 }), span = 7, length = 7.14;
  const r = w.rope({ from: [0, 2, 0], to: [span, 2, 0], count: 71, weight: 0.06, stiffness: 1e6, slack: length / span - 1 });
  run(w, 40);
  let lo = 0.1, hi = 100; // the catenary whose arc is `length`: 2a sinh(span / 2a)
  for (let i = 0; i < 80; i++) { const a = (lo + hi) / 2; if (2 * a * Math.sinh(span / (2 * a)) > length) lo = a; else hi = a; }
  near(2 - y(w, r.first + 35), lo * (Math.cosh(span / (2 * lo)) - 1), 0.002);
  let sum = 0; for (let k = 1; k < 71; k++) sum += Math.hypot(...[0, 1, 2].map((c) => w.position[k * 3 + c] - w.position[(k - 1) * 3 + c]));
  near(sum, length, 1e-3);
});

test('a rope of a known stiffness stretches by F · L / EA', () => {
  const w = createWorld({ damping: 1, sleepSpeed: 0 }), r = w.rope({ from: [0, 2, 0], to: [0, 1, 0], count: 11, weight: 1, stiffness: 100, pinned: 'one' });
  run(w, 20); // by its own weight: ρ g L² / 2 EA
  near(1 - y(w, r.first + 10), (1 * 9.81) / (2 * 100), 2e-4);
});

test('a block slides or stays as the friction angle says', () => {
  const tilt = 0.35, go = (friction) => {
    const b = createBodies(), n = [-Math.sin(tilt), Math.cos(tilt)];
    b.add({ x: 0, y: 0, w: 12, h: 0.2, angle: tilt, fixed: true, friction });
    const box = b.add({ x: n[0] * 0.2, y: n[1] * 0.2, w: 0.2, h: 0.2, angle: tilt, friction }), from = [box.x, box.y];
    run(b, 1); return Math.hypot(box.x - from[0], box.y - from[1]);
  };
  near(go(0.3), 0.5 * 9.81 * (Math.sin(tilt) - 0.3 * Math.cos(tilt)), 0.02);
  assert.ok(go(0.45) < 0.002, 'tan 0.35 is 0.365, so 0.45 holds');
});

test('a ball that keeps 0.7 of its speed rises to about half its height', () => {
  const b = createBodies(); b.add({ y: -0.5, w: 4, h: 1, fixed: true });
  const s = b.add({ y: 1.05, r: 0.05, bounce: 0.7 });
  let low = false, top = 0; for (let i = 0; i < 120; i++) { b.step(); if (s.vy > 0) low = true; if (low) top = Math.max(top, s.y - 0.05); if (low && s.vy < 0) break; }
  near(top, 0.49, 0.06);
});

/* ── Cloth ───────────────────────────────────────────────────────────────── */

const sheet = (options = {}, world = {}) => { const w = createWorld(world), c = w.cloth({ cols: 13, rows: 11, width: 1.2, height: 1, from: [0, 2, 0], ...options }); return [w, c]; };

test('a pegged sheet hangs, comes to rest, sleeps, and wakes when touched', () => {
  const [w, c] = sheet(); w.pin(c.at(0, 0)); w.pin(c.at(1, 0));
  run(w, 30);
  assert.ok(w.asleep, 'asleep'); assert.ok(finite(w.position.subarray(0, w.count * 3)));
  const before = hash(w.state()); run(w, 1); assert.equal(hash(w.state()), before, 'asleep means still');
  const g = w.grab(c.at(0.5, 1), { radius: 0.2 }); assert.equal(w.asleep, false);
  g.move(0.6, 1.4, 0.5); run(w, 1); near(w.position[c.at(0.5, 1) * 3 + 2], 0.5, 0.05); assert.ok(w.held);
  g.release(); assert.equal(w.held, false);
});

test('a sheet leans in a steady wind as a hinged plate would, wet or dry', () => {
  for (const [speed, water] of [[1.5, 0], [2.5, 0.3], [4, 1]]) {
    const [w, c] = sheet({ cols: 11, rows: 9, lift: 0 }); for (let k = 0; k < 11; k++) w.pin(k); c.soak(water);
    w.wind = createWind({ speed, gust: 1e-3, heading: [0, 0, 1] }); run(w, 30);
    // weight · sin θ = ½ ρ v² Cd · cos² θ
    const push = 0.5 * 1.225 * speed * speed * 1.1, weight = (0.125 + water) * 9.81, k = weight / push, sine = (Math.sqrt(k * k + 4) - k) / 2;
    near(w.position[c.at(0.5, 1) * 3 + 2], sine, 0.03);
  }
});

test('a cloth over a ball stays outside it, and off the floor', () => {
  const hit = ball(0.6, 0.5, 0.5, 0.35), n = [0, 0, 0];
  const w = createWorld({ colliders: [floor(0), hit] }), c = w.cloth({ cols: 17, rows: 17, at: (u, v) => [u * 1.2, 1, v], height: 1, width: 1.2 });
  run(w, 4);
  for (let i = c.first; i < c.first + c.count; i++) { const [a, b, d] = w.position.subarray(i * 3, i * 3 + 3); assert.ok(b > -1e-3 && hit(a, b, d, n) > -4e-3, `${b} ${hit(a, b, d, n)}`); }
});

test('with a thickness, cloth lands on cloth and not through it', () => {
  const w = createWorld({ thickness: 0.055, colliders: [floor(0)] }), flat = (h) => w.cloth({ cols: 13, rows: 13, width: 0.8, height: 0.8, at: (u, v) => [u * 0.8 + h * 0.03, h, v * 0.8] });
  const a = flat(0.1), b = flat(0.4); run(w, 4);
  const mean = (c) => { let s = 0; for (let i = 0; i < c.count; i++) s += y(w, c.first + i); return s / c.count; };
  assert.ok(mean(b) - mean(a) > 0.025, `${mean(b) - mean(a)}`);
});

test('cloth tears only past its strength, and torn edges stay torn', () => {
  const pull = (tear) => { const [w, c] = sheet({ tear }); for (let k = 0; k < 13; k++) w.pin(k); const g = w.grab(c.at(0.5, 1), { radius: 0.12, compliance: 0 }); for (let i = 0; i < 90; i++) { g.move(0.6, 1 - i * 0.02, 0); w.step(); } return w; };
  assert.equal(pull(0).torn, 0); const w = pull(0.15); assert.ok(w.torn > 5); assert.ok(finite(w.position.subarray(0, w.count * 3)));
  let gone = 0; for (const g of [w.bodies[0].across, w.bodies[0].along, w.bodies[0].shear]) for (let e = g.from; e < g.to; e++) if (!w.whole(e)) gone++; assert.equal(gone, w.torn);
});

test('a peg reports its load and lets go above its strength', () => {
  const hang = (strength) => { let gone = 0; const w = createWorld(), r = w.rope({ from: [0, 1, 0], to: [0, 0, 0], count: 11, weight: 1, pinned: 'none' }), hook = w.rope({ from: [0, 1, 0], to: [1, 1, 0], count: 2, collide: false }); const l = w.link(r.first, hook.first, { strength, onBreak: () => gone++ }); run(w, 3); return [l.force, gone]; };
  const [force, gone] = hang(Infinity); near(force, 9.81, 0.05); assert.equal(gone, 0);
  assert.equal(hang(5)[1], 1);
});

test('a shape cut from cloth leaves the rest weightless and unpickable', () => {
  const [w, c] = sheet({ shape: (u, v) => v < 0.5 || u < 0.3 });
  assert.equal(w.inverseMass[c.at(1, 1)], 0); assert.ok(w.inverseMass[c.at(0, 1)] > 0);
  assert.ok(w.pick(1.2, 1, { within: 0.2 }) === -1);
});

test('every fabric hangs without trouble at 60 steps a second', () => {
  for (const fabric of Object.keys(FABRICS)) { const [w, c] = sheet({ fabric }); w.pin(c.at(0, 0)); w.pin(c.at(1, 0)); run(w, 3); assert.ok(finite(w.position.subarray(0, w.count * 3)), fabric); assert.ok(y(w, c.at(0.5, 1)) > 0.75, `${fabric} has not run away`); }
});

test('a basket keeps things in from inside and out from outside', () => {
  const t = tub(0, 0, 0, 0.3, 0.4), n = [0, 0, 0];
  near(t(0.29, 0.2, 0, n), 0.01); assert.equal(n[0], -1);
  assert.ok(t(0.31, 0.2, 0, n) > -0.02); assert.equal(n[0], 1); assert.equal(t(0, 0.8, 0, n), 1);
  near(rod([0, 0, 0], [1, 0, 0], 0.1)(0.5, 0.3, 0, n), 0.2); near(n[1], 1);
});

/* ── Soft, rigid, many ───────────────────────────────────────────────────── */

test('a soft shape lands, keeps most of its area, does not creep and sleeps', () => {
  const w = createWorld({ colliders: [floor(0)] }), s = w.soft({ points: Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * 2 * Math.PI) * 0.3, 1 + Math.sin((i / 24) * 2 * Math.PI) * 0.3]) });
  run(w, 15);
  let area = 0, x = 0; for (let k = 0; k < 24; k++) { const a = (s.first + k) * 3, b = (s.first + ((k + 1) % 24)) * 3, p = w.position; area += (p[a] * p[b + 1] - p[a + 1] * p[b]) / 2; x += p[a] / 24; }
  near(area / (Math.PI * 0.09), 1, 0.08); near(x, 0, 0.02); assert.ok(w.asleep);
});

test('a stack of ten and a pyramid stand still and go to sleep', () => {
  const b = createBodies(); b.add({ y: -0.5, w: 20, h: 1, fixed: true });
  for (let i = 0; i < 10; i++) b.add({ x: -3, y: 0.05 + i * 0.1, w: 0.1, h: 0.1 });
  for (let r = 0; r < 8; r++) for (let k = 0; k < 8 - r; k++) b.add({ x: k * 0.11 + r * 0.055, y: 0.05 + r * 0.1, w: 0.1, h: 0.1 });
  let k = 0; while (!b.asleep && k < 900) { b.step(); k++; }
  assert.ok(b.asleep, 'asleep'); near(b.list.find((o) => o.id === 10).y, 0.95, 0.016);
  const top = b.list.find((o) => o.id === 10); b.grab(top).move(-2, 2); assert.equal(b.asleep, false); run(b, 1); assert.ok(top.y > 1.3);
});

test('a flock keeps its distance, its speed and its box', () => {
  const f = createFlock({ count: 200, box: [10, 6] }); run(f, 20);
  for (let i = 0; i < 200; i++) { const [a, b] = f.position.subarray(i * 3, i * 3 + 2), s = Math.hypot(f.velocity[i * 3], f.velocity[i * 3 + 1]); assert.ok(a > -0.5 && a < 10.5 && b > -0.5 && b < 6.5); assert.ok(s > 0.8 && s < 3.6, `${s}`); }
  let turn = [0, 0]; for (let i = 0; i < 200; i++) { turn[0] += f.velocity[i * 3] / 400; turn[1] += f.velocity[i * 3 + 1] / 400; } assert.ok(finite(turn));
});

test('particles die on time, leave no gaps and never pass the limit', () => {
  const p = createParticles({ capacity: 50, drag: 0 });
  for (let i = 0; i < 80; i++) p.emit(i, 0, 0, 0, 0, 0, i < 25 ? 0.5 : 2, i); assert.equal(p.count, 50);
  run(p, 1); assert.equal(p.count, 25); assert.deepEqual([...p.look.subarray(0, 25)].sort((a, b) => a - b), Array.from({ length: 25 }, (_, i) => 25 + i));
  near(p.blend(1)[1], -9.81 / 2, 0.1); run(p, 1.1); assert.ok(p.asleep);
});

test('a drop spreads at the speed asked for, keeps the level, and the water goes still', () => {
  const w = createWater({ cols: 128, rows: 96, spacing: 0.02, speed: 0.4 }); w.drop(1.28, 0.96, 0.08, 0.01);
  const level = () => w.height.reduce((a, b) => a + b, 0) / w.height.length; run(w, 2); near(level(), 0, 1e-6);
  let far = 0; for (let c = 64; c < 128; c++) if (Math.abs(w.height[48 * 128 + c]) > 1.5e-4) far = c; near((far - 64) * 0.02, 0.8, 0.14);
  run(w, 60); assert.ok(w.asleep);
});

test('wind has the mean and the gustiness asked for, and its gusts travel', () => {
  const w = createWind({ speed: 5, gust: 0.25, seed: 9 }), out = [0, 0, 0], list = []; for (let i = 0; i < 6000; i++) { w.advance(0.1); w.at(out); list.push(-out[2]); }
  const mean = list.reduce((a, b) => a + b) / list.length, dev = Math.sqrt(list.reduce((a, b) => a + (b - mean) ** 2, 0) / list.length);
  near(mean, 5, 0.35); near(dev / 5, 0.3, 0.08);
  const step = list.slice(1).reduce((a, b, i) => a + Math.abs(b - list[i]), 0) / list.length; assert.ok(step < dev, 'a gust is not noise');
});

/* ── The same every time ─────────────────────────────────────────────────── */

test('the same seed gives the same bits, whole runs over', () => {
  const go = () => { const w = createWorld({ colliders: [floor(0)], thickness: 0.02 }), c = w.cloth({ cols: 13, rows: 11, width: 1.2, height: 1, from: [0, 1.3, 0] }); w.pin(c.at(0, 0)); w.pin(c.at(1, 0)); w.wind = createWind({ speed: 4, seed: 7 }); run(w, 4);
    const b = createBodies(); b.add({ y: -0.5, w: 9, h: 1, fixed: true }); for (let i = 0; i < 30; i++) b.add(i % 2 ? { x: (i % 5) * 0.2, y: 0.3 + i * 0.1, r: 0.06 } : { x: (i % 5) * 0.2, y: 0.3 + i * 0.1, w: 0.12, h: 0.1 }); run(b, 3);
    return hash(w.state()) + hash(b.state()) + hash(run(createFlock({ count: 80 }), 5).state()); };
  assert.equal(go(), go());
});

/* ── Recording ───────────────────────────────────────────────────────────── */

const toss = () => { const b = createBodies(); b.add({ y: -0.5, w: 6, h: 1, fixed: true }); b.add({ y: 1, w: 0.2, h: 0.2, spin: 5, vx: 1 }); return b; };

test('a recording gives back what happened, and survives being packed', () => {
  const b = bake(toss(), { seconds: 2, fps: 30 }), live = toss(), out = new Float32Array(b.count);
  for (let f = 0; f < b.frames; f++) { const now = live.state(); b.at(f / b.fps, out); now.forEach((v, i) => near(out[i], v, b.unit)); live.step(); live.step(); }
  const text = packBake(b), again = unpackBake(text);
  assert.deepEqual(again.data, b.data); assert.equal(again.seconds, b.seconds); assert.equal(again.stride, 3);
  assert.ok(text.length < b.data.length * 4, 'smaller than the numbers written out');
});

test('a looped recording closes without a jump', () => {
  const [w, c] = sheet({ cols: 9, rows: 7 }); for (const u of [0, 0.5, 1]) w.pin(c.at(u, 0)); w.wind = createWind({ speed: 3, seed: 2 }); run(w, 3);
  const b = bake(w, { seconds: 4, loop: 1 }), biggest = (f, g) => { let m = 0; for (let i = 0; i < b.count; i++) m = Math.max(m, Math.abs(b.data[f * b.count + i] - b.data[g * b.count + i]) * b.unit); return m; };
  let usual = 0; for (let f = 1; f < b.frames; f++) usual = Math.max(usual, biggest(f, f - 1)); assert.ok(biggest(0, b.frames - 1) <= usual * 1.05);
  near(b.at(4.5)[1], b.at(0.5)[1], 1e-5);
});

test('keyframes keep the ends, thin out the middle and stay within a pixel', () => {
  const b = bake(toss(), { seconds: 2, fps: 60 }), k = bakedKeyframes(b, 1, { scale: 200 });
  assert.equal(k[0].offset, 0); assert.equal(k.at(-1).offset, 1); assert.ok(k.length > 6 && k.length < b.frames * 0.8, `${k.length} of ${b.frames}`);
  const px = (t) => k.map((f) => [f.offset, +f.transform.match(/,(-?[\d.]+)px/)[1]]).reduce((r, [o, v], i, a) => (i && t >= a[i - 1][0] && t <= o ? a[i - 1][1] + (v - a[i - 1][1]) * ((t - a[i - 1][0]) / (o - a[i - 1][0])) : r), 0);
  for (let f = 0; f < b.frames; f++) near(px(f / (b.frames - 1)), -b.at(f / b.fps)[4] * 200, 0.6);
});

test('outlines come out as paths with the same number of points in each frame', () => {
  const [w, c] = sheet({ cols: 5, rows: 4 }); w.pin(c.at(0, 0)); w.pin(c.at(1, 0));
  const paths = bakedPaths(bake(w, { seconds: 1, fps: 20 }), [0, 1, 2, 3, 4, 9, 14, 19], { closed: true });
  assert.equal(paths.length, 20); for (const d of paths) assert.match(d, /^M-?[\d.]+ -?[\d.]+(L-?[\d.]+ -?[\d.]+){7}Z$/);
});

/* ── Drawing ─────────────────────────────────────────────────────────────── */

test('a flat cloth makes a flat mesh: right corners, unit normals, whole triangles', () => {
  const [w, c] = sheet(), m = clothMesh(w, c, { refine: 3 }), last = m.position.length / 3 - 1;
  assert.equal(m.cols, 37); assert.equal(m.index.length, 36 * 30 * 6); assert.ok(Math.max(...m.index) <= last);
  [0, 2, 0].forEach((v, k) => near(m.position[k], v, 1e-6)); [1.2, 1, 0].forEach((v, k) => near(m.position[last * 3 + k], v, 1e-6));
  for (let i = 0; i < m.normal.length; i += 3) near(Math.abs(m.normal[i + 2]), 1, 1e-6);
  assert.deepEqual([m.uv[0], m.uv[1], m.uv[last * 2], m.uv[last * 2 + 1]], [0, 0, 1, 1]);
});

test('the 2D drawing fills every patch once and leaves out what paint() leaves out', () => {
  const calls = { fill: 0, stroke: 0, curve: 0 }, none = () => {}, ctx = { beginPath: none, moveTo: none, lineTo: none, closePath: none, fill: () => calls.fill++, stroke: () => calls.stroke++, quadraticCurveTo: () => calls.curve++ };
  const [w, c] = sheet(); drawCloth(ctx, w, c, { refine: 2 }); assert.equal(calls.fill, 24 * 20); assert.match(ctx.fillStyle, /^rgb\(\d+,\d+,\d+\)$/);
  calls.fill = 0; drawCloth(ctx, w, c, { refine: 2, paint: (u) => (u < 0.5 ? [200, 40, 30] : null) }); assert.equal(calls.fill, 12 * 20);
  const r = w.rope({ from: [0, 0, 0], to: [1, 0, 0], count: 9 }); drawRope(ctx, w, r); assert.equal(calls.curve, 7);
});

/* ── The loop and the hand, on a stand-in for the page ───────────────────── */

const page = ({ reduce = false } = {}) => {
  let next = [], id = 0; const on = {};
  Object.assign(globalThis, {
    document: { hidden: false, addEventListener: (n, f) => { on[n] = f; }, removeEventListener: (n) => { delete on[n]; } },
    matchMedia: () => ({ matches: reduce, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: (f) => { next.push([++id, f]); return id; }, cancelAnimationFrame: (i) => { next = next.filter(([k]) => k !== i); },
  });
  return { on, waiting: () => next.length, frame(t) { const all = next; next = []; for (const [, f] of all) f(t); } };
};
const counter = () => ({ dt: 1 / 60, asleep: false, held: false, n: 0, step() { this.n++; }, blend(a) { this.a = a; }, wake() { this.asleep = false; } });

test('the loop takes the same number of steps at 60, 90 and 120 Hz, and drops time after a long gap', () => {
  for (const hz of [60, 90, 120]) { const p = page(), s = counter(), l = play(s, () => {}); for (let i = 0; i <= hz * 2; i++) p.frame(1000 + (i * 1000) / hz); assert.ok(Math.abs(s.n - 121) <= 1, `${s.n} at ${hz}`); assert.ok(s.a >= 0 && s.a < 1.001);
    const before = s.n; p.frame(60000); assert.ok(s.n - before <= 6); l.destroy(); assert.equal(p.waiting(), 0); }
});

test('it stops at rest, when hidden and when paused, and starts again when woken', () => {
  const p = page(), s = counter(), l = play(s, () => {}); assert.ok(l.running); s.asleep = true; p.frame(16); assert.equal(l.running, false); l.wake(); assert.ok(l.running);
  document.hidden = true; p.on.visibilitychange(); assert.equal(l.running, false); document.hidden = false; p.on.visibilitychange(); assert.ok(l.running);
  l.pause(); p.frame(40); p.frame(56); assert.equal(l.running, false); l.resume(); assert.ok(l.running); l.destroy(); assert.deepEqual(Object.keys(p.on), []);
});

test('with reduced motion it settles, draws once and waits', () => {
  const p = page({ reduce: true }), s = counter(); let drawn = 0; const l = play(s, () => drawn++, { still: 2 });
  assert.equal(s.n, 120); assert.equal(drawn, 1); assert.equal(l.running, false); assert.equal(p.waiting(), 0); s.held = true; l.wake(); assert.ok(l.running, 'what is in the hand still follows it'); l.destroy();
});

test('late frames lower the drawing quality, and good ones bring it back', () => {
  const p = page(), s = counter(), seen = []; const l = play(s, () => {}, { onQuality: (q) => seen.push(q) }); let t = 0;
  for (let i = 0; i < 60; i++) p.frame((t += 16.7)); for (let i = 0; i < 12; i++) p.frame((t += 34)); assert.ok(seen.at(-1) < 1); for (let i = 0; i < 4000; i++) p.frame((t += 16.7)); assert.equal(seen.at(-1), 1); l.destroy();
});

test('a hand takes hold with the pointer or with the keys, and both let go', () => {
  page(); const on = {}, el = { clientWidth: 400, clientHeight: 300, getBoundingClientRect: () => ({ left: 0, top: 0 }), addEventListener: (n, f) => { on[n] = f; }, removeEventListener: (n) => { delete on[n]; }, setPointerCapture() {}, focus() {} };
  const [w, c] = sheet(), done = [], toSim = (px, py) => [px / 200, 2 - py / 200], e = (more) => ({ button: 0, pointerId: 1, preventDefault() { this.stopped = true; }, ...more });
  w.blend(1); const h = grabbable(el, w, { pick: (px, py) => w.pick(...toSim(px, py), { within: 0.1 }), toSim, onDrop: () => done.push(1) });
  on.pointerdown(e({ clientX: 120, clientY: 100 })); assert.ok(w.held); on.pointermove(e({ clientX: 160, clientY: 100 })); near(h.held.to[0], 0.8, 0.06); on.pointerup(e()); assert.equal(w.held, false);
  on.pointerdown(e({ clientX: 390, clientY: 290 })); assert.equal(w.held, false, 'empty air');
  h.mark.set = true; h.mark.x = 120; h.mark.y = 100; on.keydown(e({ key: ' ' })); assert.ok(w.held); const was = h.held.to[0]; on.keydown(e({ key: 'ArrowRight' })); assert.ok(h.held.to[0] > was);
  on.keydown(e({ key: 'Escape' })); assert.equal(w.held, false); const tab = e({ key: 'Tab' }); on.keydown(tab); assert.equal(tab.stopped, undefined, 'Tab still leaves');
  assert.equal(done.length, 2); h.destroy(); assert.deepEqual(Object.keys(on), []);
});

console.log(`\n${passed} passed`);
