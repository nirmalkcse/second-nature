// Run: node tests/choreo.test.mjs  choreo.js: eases that say what they do, poses, time you can hold, and a chain that ignores the frame rate
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Choreo from '../skills/second-nature/assets/choreo.js';
import { springFromBounce, springAt } from '../skills/second-nature/assets/physics.js';

const { sCurve, overshoot, anticipate, settle, bounce, springEase, cssEase, MATERIALS, keys, onTwos, exposure, wobble, boil, timeline, follow, squash, stretch, smear, stagger, shutterTimes } = Choreo;
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
const sweep = (ease, n = 4000) => Array.from({ length: n + 1 }, (_, i) => ease(i / n));
const EASES = { sCurve: sCurve(0.2, 0.9), overshoot: overshoot(12, 2), anticipate: anticipate(10), settle: settle(), bounce: bounce(), spring: springEase().ease };
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

/* ── easing ──────────────────────────────────────────────────────────────── */

test('every ease starts at 0, ends at 1 and never jumps', () => {
  for (const [name, ease] of Object.entries(EASES)) {
    const y = sweep(ease);
    near(y[0], 0, 1e-9); near(y.at(-1), 1, 1e-3);
    assert.ok(y.every(Number.isFinite), name);
    assert.ok(Math.max(...y.slice(1).map((v, i) => Math.abs(v - y[i]))) < 0.01, name);
  }
});

test('overshoot goes past the mark by exactly the percentage asked, for any count', () => {
  for (const percent of [2, 8, 15, 30]) for (const count of [1, 2, 3]) near(Math.max(...sweep(overshoot(percent, count))), 1 + percent / 100, 1e-5);
});

test('overshoot swings the number of times asked, each swing the same share of the last, and ends at rest', () => {
  const y = sweep(overshoot(30, 3)).map((v) => v - 1);
  const crossings = y.slice(1, -1).filter((v, i) => Math.sign(v) !== Math.sign(y[i]) && v !== 0).length;
  assert.equal(crossings, 3);
  near(Math.min(...y.slice(1500)), -0.09, 1e-3);
  const end = sweep(overshoot(20, 1));
  assert.ok(Math.abs(end.at(-1) - end.at(-2)) < 1e-5, 'no speed left at the end');
});

test('anticipate goes back by the percentage asked before it goes forward', () => {
  const y = sweep(anticipate(12, { lead: 0.3 }));
  near(Math.min(...y), -0.12, 1e-6);
  assert.equal(y.indexOf(Math.min(...y)), 1200, 'the furthest back is at the end of the lead');
});

test('the two ends of an S curve are set apart', () => {
  const y = sCurve(0.1, 0.9);
  const mirrored = sCurve(0.9, 0.1);
  assert.ok(y(0.25) > 0.3 && mirrored(0.25) < 0.1);
  for (const p of [0.1, 0.4, 0.8]) near(y(p), 1 - mirrored(1 - p), 1e-5);
  for (const [a, b] of [[0, 0], [1, 1], [0, 1], [1, 0]]) assert.ok(sweep(sCurve(a, b), 200).every((v, i, all) => !i || v >= all[i - 1] - 1e-9), 'never runs backwards');
});

test('settle is nearly there early and still creeping late', () => {
  const y = settle(12);
  assert.ok(y(0.4) > 0.94 && y(0.6) < y(0.8) && y(0.8) < 1);
  assert.ok(sweep(y).every((v, i, all) => !i || v >= all[i - 1] - 1e-9));
});

test('a dropped thing speeds up until it hits, and rises to the square of what it kept', () => {
  const ease = bounce(0.5, 2);
  assert.equal(ease.contacts.length, 3);
  ease.contacts.forEach((c) => near(ease(c), 1, 1e-9));
  const top = (ease.contacts[0] + ease.contacts[1]) / 2;
  near(1 - ease(top), 0.25, 1e-9);
  assert.ok(ease(0.2) - ease(0.1) > ease(0.1) - ease(0));
});

test('cssEase stays within its tolerance with few points, and is valid linear()', () => {
  for (const ease of Object.values(EASES)) {
    const css = cssEase(ease, { tolerance: 0.004 });
    assert.match(css, /^linear\(0, (-?[\d.]+ [\d.]+%, )+1\)$/);
    const stops = css.slice(7, -1).split(', ').map((s, i, all) => { const [v, at] = s.split(' '); return [at ? parseFloat(at) / 100 : i ? 1 : 0, +v, all.length]; });
    assert.ok(stops.length < 60);
    for (let p = 0; p <= 1; p += 0.01) {
      const i = Math.max(1, stops.findIndex(([at]) => at >= p));
      const [a, b] = [stops[i - 1], stops[i]];
      near(a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0] || 1), ease(p), 0.02);
    }
  }
});

test('materials are usable as they stand', () => {
  for (const [name, m] of Object.entries(MATERIALS)) {
    assert.ok(m.over.length === 2 && m.squash >= 0 && m.squash < 0.5 && m.lag >= 0, name);
    if (m.over[0]) near(Math.max(...sweep(overshoot(...m.over))), 1 + m.over[0] / 100, 1e-4);
  }
});

/* ── poses ───────────────────────────────────────────────────────────────── */

test('poses are hit on time, and a channel left out keeps its value', () => {
  const k = keys([{ at: 0, x: 0, y: 5 }, { at: 1, x: 100 }, { at: 2, x: 50, y: 9 }]);
  assert.deepEqual(k.at(1, {}), { x: 100, y: 5 });
  assert.deepEqual(k.at(9, {}), { x: 50, y: 9 });
  assert.deepEqual(k.at(-1, {}), { x: 0, y: 5 });
  near(k.velocity(1).x, 0, 1.5);
});

test('leaving slowly and arriving softly are separate', () => {
  const from = (out, into) => keys([{ at: 0, x: 0, out }, { at: 1, x: 100, in: into }]).at(0.3, {}).x;
  assert.ok(from(0.05, 0.9) > 60 && from(0.9, 0.05) < 15);
});

test('a passing pose is passed at speed and without a kink', () => {
  const k = keys([{ at: 0, x: 0, y: 0 }, { at: 1, x: 100, y: -80, through: true }, { at: 2, x: 200, y: 0 }]);
  const before = k.velocity(0.995, {});
  const after = k.velocity(1.005, {});
  near(k.at(1, {}).y, -80, 1e-9);
  assert.ok(before.x > 80);
  near(before.x, after.x, 3); near(before.y, after.y, 6);
});

test('an arc bows up for a move across, whichever way it goes, and still lands', () => {
  for (const x of [300, -300]) {
    const k = keys([{ at: 0, x: 0, y: 0, out: 0.5 }, { at: 1, x, y: 0, arc: 0.2, in: 0.5 }]);
    near(k.at(0.5, {}).y, -60, 1e-6);
    near(k.at(1, {}).y, 0, 1e-9);
  }
  assert.ok(keys([{ at: 0, x: 0, y: 0 }, { at: 1, x: 0, y: 200, arc: 0.2 }]).at(0.4, {}).x > 0, 'right for a move down');
});

test('a held cel is replaced, never blended', () => {
  const k = keys([{ at: 0, cel: 'whole', x: 0 }, { at: 1, cel: 'cut', x: 10 }]);
  assert.equal(k.at(0.99, {}).cel, 'whole');
  assert.equal(k.at(1, {}).cel, 'cut');
});

test('it knows when a piece was last touched', () => {
  const k = keys([{ at: 0, x: 0 }, { at: 1, x: 10 }, { at: 2, x: 10 }, { at: 3, x: 20 }]);
  assert.equal(k.restSince(0.5), 0.5);
  assert.equal(k.restSince(1.7), 1);
  assert.equal(k.restSince(2.2), 2.2);
  assert.equal(k.restSince(8), 3);
});

/* ── handmade time ───────────────────────────────────────────────────────── */

test('on twos there are twelve drawings a second, whatever the display does', () => {
  for (const hz of [60, 90, 120, 144]) {
    const seen = new Set();
    for (let f = 0; f < hz; f++) seen.add(onTwos(f / hz).toFixed(5));
    assert.equal(seen.size, 12, `${hz} Hz`);
  }
  assert.equal(onTwos(0.321, { on: 0 }), 0.321);
  near(onTwos(1 / 12), 1 / 12, 1e-9);
});

test('an exposure sheet holds each drawing for the frames written on it', () => {
  const x = exposure([2, 1, 6]);
  assert.deepEqual([0, 1, 2, 3, 8, 30].map((f) => x.at(f / 24)), [0, 0, 1, 2, 2, 2]);
  near(x.duration, 9 / 24);
  near(x.start(2), 3 / 24);
});

test('the hand slips the same way each time, and evenly', () => {
  assert.deepEqual(wobble(3, 7, {}), wobble(3, 7, {}));
  assert.notDeepEqual(wobble(3, 7, {}), wobble(3, 8, {}));
  let sum = 0;
  for (let i = 0; i < 4000; i++) { const { x } = wobble(5, i); assert.ok(x >= -1 && x <= 1); sum += x; }
  assert.ok(Math.abs(sum / 4000) < 0.04);
});

test('boil cycles its tracings, never repeats one at once, and stays near the line', () => {
  const circle = Array.from({ length: 48 }, (_, i) => [100 * Math.cos(i / 48 * 6.2832), 100 * Math.sin(i / 48 * 6.2832)]);
  const [a, b, d] = [0, 1, 3].map((n) => boil(circle, n));
  assert.deepEqual(a, d); assert.notDeepEqual(a, b);
  assert.ok(a.every(([x, y], i) => Math.hypot(x - circle[i][0], y - circle[i][1]) < 5));
  const step = a.map(([x, y], i) => [x - circle[i][0], y - circle[i][1]]);
  assert.ok(step.every(([x, y], i) => Math.hypot(x - step.at(i - 1)[0], y - step.at(i - 1)[1]) < 1.6), 'neighbours move together');
});

/* ── timeline ────────────────────────────────────────────────────────────── */

const run = (film, seconds, hz = 60) => { for (let i = 0; i < Math.round(seconds * hz); i++) film.advance(1 / hz); };

test('the same moment looks the same however you get there', () => {
  const a = {};
  const film = timeline({ inertia: 0 }).add(a, [{ at: 0, x: 0 }, { at: 1, x: 100, ease: overshoot(10) }, { at: 2, x: 20 }]);
  film.seek(0.7); const once = a.x;
  film.seek(1.9); film.seek(0.1); film.seek(0.7);
  assert.equal(a.x, once);
  film.seek(0).play(); run(film, 0.7);
  near(a.x, once, 1e-3);
  film.reverse(); run(film, 0.3);
  near(film.time, 0.4, 1e-6);
});

test('60, 90 and 120 Hz end in the same place, and so does a dropped frame', () => {
  const at = [60, 90, 120].map((hz) => { const f = timeline({ duration: 9 }); f.play(); run(f, 1.5, hz); return f.time; });
  near(at[0], at[1], 2e-3); near(at[0], at[2], 2e-3);
  const f = timeline({ duration: 9 }); f.play(); run(f, 1); f.advance(0.1); run(f, 0.4);
  near(f.time, at[0], 2e-3);
});

test('pause coasts to a stop, and play after pause does not jump', () => {
  const film = timeline({ duration: 60, inertia: 0.3 });
  film.play(); run(film, 1);
  const t = film.time;
  film.pause();
  film.advance(1 / 60);
  assert.ok(film.rate > 0.5 && film.rate < 1, 'still turning');
  run(film, 1);
  assert.equal(film.rate, 0);
  assert.ok(film.time - t > 0.03 && film.time - t < 0.3);
});

test('labels, nested timelines and callbacks share one clock', () => {
  const inner = {}; let p = -1;
  const scene = timeline().add(inner, [{ at: 0, y: 0 }, { at: 1, y: 10 }]);
  const film = timeline().add(scene, { at: 2, speed: 2 }).add((v) => { p = v; }, { at: 1, duration: 1 }).label('late', 2.5);
  near(film.duration, 2.5);
  film.seek(1.5); near(p, 0.5); assert.equal(inner.y, 0);
  film.seek('late'); assert.equal(p, 1); assert.equal(inner.y, 10);
  assert.throws(() => film.seek('nowhere'), /nowhere/);
});

test('cues fire once on the way forward, on every loop, and never while scrubbing', () => {
  let n = 0; let first = 0;
  const film = timeline({ loop: true, duration: 1, inertia: 0 }).cue(0.5, () => n++).cue(0, () => first++);
  film.seek(0.9); film.seek(0);
  assert.equal(n, 0);
  film.play(); run(film, 3.2);
  assert.equal(n, 3); assert.equal(first, 3);
});

test('a hand can take a piece mid-flight, at its present speed, and give it back', () => {
  const a = {};
  const film = timeline({ inertia: 0 }).add(a, [{ at: 0, x: 0, out: 0 }, { at: 1, x: 600, in: 0 }, { at: 9, x: 600 }]);
  film.play(); run(film, 0.5, 240);
  const x = a.x; film.advance(1 / 240); const v = (a.x - x) * 240;
  film.redirect(a, { x: 0 });
  const y = a.x; film.advance(1 / 9600);
  near((a.x - y) * 9600, v, v * 0.03);
  assert.ok(a.x > y, 'it carries on before it turns');
  run(film, 1.5); near(a.x, 0, 0.01);
  film.rejoin(a); film.advance(1 / 240); assert.ok(a.x < 40, 'no jump back');
  run(film, 2); near(a.x, 600, 0.01);
});

test('a piece slips when it is moved and lies still when it is not; smooth time has no slip', () => {
  const a = {};
  const film = timeline({ on: 2 }).add(a, [{ at: 0, x: 0 }, { at: 1, x: 100 }, { at: 3, x: 100 }], { wobble: { seed: 2, px: 1 } });
  film.seek(1.5); const lying = a.x;
  film.seek(2.4); assert.equal(a.x, lying); assert.notEqual(lying, 100); assert.ok(a.r !== 0);
  film.on = 0; film.seek(2.4); assert.equal(a.x, 100); assert.equal(a.r, 0);
});

test('an element gets a transform, a drawing gets an attribute, and nothing is written twice', () => {
  const log = [];
  const el = { style: { set transform(v) { log.push(v); }, setProperty(k, v) { log.push([k, v]); } }, setAttribute() {} };
  const film = timeline().add(el, [{ at: 0, x: 0, r: 0, '--lift': 0 }, { at: 1, x: 10, r: 5, '--lift': 1 }]);
  film.seek(1); film.seek(1);
  assert.deepEqual(log, ['translate3d(10px,0px,0) rotate(5deg) scale(1,1)', ['--lift', 1]]);
  const node = { namespaceURI: 'http://www.w3.org/2000/svg', style: {}, setAttribute(k, v) { log.push([k, v]); } };
  timeline().add(node, [{ at: 0, x: 3, sy: 2, cx: 7 }]).seek(0);
  assert.deepEqual(log.slice(2), [['transform', 'translate(3 0) rotate(0) scale(1 2)'], ['cx', 7]]);
});

/* ── body ────────────────────────────────────────────────────────────────── */

test('a chain drags in order, swings past, settles, and does not care about the frame rate', () => {
  const head = (t) => Math.min(90, t * 300);
  const go = (hz) => { const c = follow(4, { lag: 0.06, bounce: 0.5 }).set(0); const seen = []; for (let f = 1; f <= hz * 2; f++) { c.update(head(f / hz), 1 / hz); if (f % (hz / 10) === 0) seen.push([...c.values]); } return { seen, c }; };
  const a = go(60); const b = go(120); const c = go(90);
  const early = a.seen[1];
  assert.ok(early[0] > early[1] && early[1] > early[2] && early[2] > early[3], 'each behind the last');
  assert.ok(Math.max(...a.seen.map((s) => s[3])) > 92, 'the end swings past');
  near(a.seen.at(-1)[3], 90, 0.5);
  a.seen.forEach((s, i) => s.forEach((v, j) => { near(v, b.seen[i][j], 0.35); near(v, c.seen[i][j], 0.6); }));
});

test('a chain runs behind a steady move by the lag asked for', () => {
  const c = follow(1, { lag: 0.1, bounce: 0.3 }).set(0);
  for (let f = 1; f <= 240; f++) c.update((f / 60) * 100, 1 / 60);
  near(400 - c.values[0], 10, 1.2);
});

test('nested parts add up to the same picture, and a baked loop meets its own start', () => {
  const swing = (t) => 30 * Math.sin((t / 2) * Math.PI * 2);
  const flat = follow(3).bake(swing, 2, { loop: true });
  const nest = follow(3, { nested: true }).bake(swing, 2, { loop: true });
  near(nest(0.7, 0) + nest(0.7, 1) + nest(0.7, 2) + swing(0.7), flat(0.7, 2), 0.8);
  for (let i = 0; i < 3; i++) near(flat(0, i), flat(1.99999, i), 0.05);
  assert.equal(flat(0.4, 1), flat(2.4, 1));
});

test('squash and stretch keep the area, and stretch does not turn the picture', () => {
  for (const k of [-0.4, 0, 0.2, 0.5]) { const { sx, sy } = squash(k); near(sx * sy, 1); near(sy, 1 - k); }
  for (const [vx, vy] of [[0, 0], [2000, 0], [-900, 1500], [9e5, 9e5]]) {
    const m = stretch(vx, vy);
    near(m.a * m.d - m.b * m.c, 1); assert.equal(m.b, m.c);
    assert.ok(m.along >= 1 && m.along <= 1.4);
    if (vx || vy) { const l = Math.hypot(vx, vy); near((m.a * vx + m.c * vy) / l, (m.along * vx) / l, 1e-9); }
  }
});

test('a smear covers where it was and where it is', () => {
  const box = [[90, -10], [110, -10], [110, 10], [90, 10]];
  const s = smear(box, 100, 0, { taper: 0.5 });
  const xs = s.map((p) => p[0]);
  assert.equal(Math.max(...xs), 110); assert.equal(Math.min(...xs), -5);
  near(Math.max(...s.filter((p) => p[0] < 0).map((p) => p[1])), 5);
});

test('stagger by index, distance, path, reading order and seed', () => {
  const close = (a, b) => a.forEach((v, i) => near(v, b[i], 1e-9));
  close(stagger(4, { each: 0.1 }), [0, 0.1, 0.2, 0.3]);
  close(stagger(5, { from: 'center', total: 0.2 }), [0.2, 0.1, 0, 0.1, 0.2]);
  close(stagger(5, { from: 'edges', total: 0.2 }), [0, 0.1, 0.2, 0.1, 0]);
  const grid = [[0, 0], [100, 3], [0, 50], [100, 48]];
  close(stagger(grid, { by: 'reading', each: 1 }), [0, 1, 2, 3]);
  close(stagger(grid, { by: 'reading', each: 1, rtl: true }), [1, 0, 3, 2]);
  const ripple = stagger(grid, { by: 'distance', from: [100, 0], total: 1 });
  assert.equal(ripple.indexOf(0), 1); assert.equal(ripple.indexOf(1), 2);
  close(stagger([[50, 9], [0, 0], [50, 50]], { by: 'path', path: [[0, 0], [50, 0], [50, 50]], total: 1 }), [0.59, 0, 1]);
  assert.deepEqual(stagger(9, { by: 'seed', seed: 4 }), stagger(9, { by: 'seed', seed: 4 }));
  assert.deepEqual(stagger(0), []);
});

test('the shutter is open for its share of the frame, centred on the moment', () => {
  const t = shutterTimes(2, { fps: 24, angle: 180, samples: 8 });
  assert.equal(t.length, 8);
  near(t.reduce((a, b) => a + b) / 8, 2, 1e-12);
  assert.ok(t.at(-1) - t[0] < 1 / 48 && t.at(-1) - t[0] > 0.8 / 48);
  assert.deepEqual(shutterTimes(2, { angle: 0, samples: 8 }), [2]);
});

/* ── the file ────────────────────────────────────────────────────────────── */

test('the file stays under 16 KB gzipped with its comments, and lists what it exports', () => {
  const source = readFileSync(new URL('../skills/second-nature/assets/choreo.js', import.meta.url), 'utf8');
  const size = gzipSync(source, { level: 9 }).length;
  assert.ok(size < 16 * 1024, `${size} bytes`);
  const header = source.slice(0, source.indexOf('*/'));
  for (const name of Object.keys(Choreo)) assert.ok(header.includes(name), `${name} is not in the header`);
  const types = readFileSync(new URL('../types/choreo.d.ts', import.meta.url), 'utf8');
  for (const name of Object.keys(Choreo)) assert.match(types, new RegExp(`export (function|const) ${name}\\b`), `${name} has no type`);
});

console.log(`\n${passed} passed`);
