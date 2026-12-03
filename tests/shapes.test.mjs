// Run: node tests/shapes.test.mjs   — geometry generators in assets/shapes.js
import assert from 'node:assert/strict';
import {
  GOLDEN_ANGLE, mulberry32, superformula, pointsToPath, smoothPath, polygon, roundedPolygon, star, blob,
  phyllotaxis, hexGrid, triGrid, latticeHoles, polarGrid, truchet, wave, spiral, jitteredGrid,
  resample, alignStart, morph, symmetry, fit, cssPolygon,
} from '../skills/second-nature/assets/shapes.js';

const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const numbersIn = (v) => (typeof v === 'string' ? (v.match(/-?\d*\.?\d+/g) || []).map(Number) : JSON.stringify(v).match(/-?\d*\.?\d+(e-?\d+)?/gi).map(Number));
const noNaN = (v) => {
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  assert.ok(!/NaN|Infinity|null/.test(s), `bad value in ${s.slice(0, 80)}`);
};

test('closed paths start with M and end with Z', () => {
  const paths = [
    pointsToPath(polygon(5, 10)),
    smoothPath(polygon(6, 10), true),
    roundedPolygon(6, 10, 2),
    blob(7),
  ];
  for (const d of paths) { assert.ok(d.startsWith('M'), d); assert.ok(d.endsWith('Z'), d); }
  assert.ok(!pointsToPath(polygon(5, 10), false).endsWith('Z'));
  assert.ok(!smoothPath(polygon(6, 10), false).endsWith('Z'));
});

test('point counts', () => {
  assert.equal(polygon(7, 1).length, 7);
  assert.equal(star(5, 10, 4).length, 10);
  assert.equal(superformula({ count: 90 }).length, 90);
  assert.equal(phyllotaxis(200, 3).length, 200);
  assert.equal(hexGrid(5, 4, 10).length, 20);
  assert.equal(triGrid(6, 3, 10).length, 18);
  assert.equal(latticeHoles(4, 3, 10).length, 12);
  assert.equal(jitteredGrid(5, 5, 10, 1).length, 25);
  const g = polarGrid(3, 8, 100);
  assert.equal(g.rings.length, 3); assert.equal(g.spokes.length, 8); assert.equal(g.nodes.length, 24);
  assert.equal(roundedPolygon(6, 10, 2).match(/A/g).length, 6);
  assert.equal(truchet(4, 3, 5).match(/A/g).length, 2 * 4 * 3);
  assert.equal(smoothPath(polygon(6, 10), true).match(/C/g).length, 6);
  assert.equal(smoothPath(polygon(6, 10), false).match(/C/g).length, 5);
});

test('a regular polygon is rotationally symmetric', () => {
  const n = 7;
  const p = polygon(n, 5);
  for (let k = 0; k < n; k++) {
    close(dist(p[k], [0, 0]), 5, 1e-9, 'on the circle');
    close(dist(p[k], p[(k + 1) % n]), 2 * 5 * Math.sin(Math.PI / n), 1e-9, 'equal edges');
  }
  // rotating by 360/n maps the vertex set onto itself
  const t = (2 * Math.PI) / n;
  for (const [x, y] of p) {
    const r = [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
    assert.ok(p.some((q) => dist(q, r) < 1e-9), 'rotated vertex lands on a vertex');
  }
});

test('symmetry returns n copies, or 2n with a mirror, each on the same circles', () => {
  const motif = [[3, 1], [5, 2], [4, 4]];
  assert.equal(symmetry(motif, 5).length, 5);
  const d = symmetry(motif, 5, true);
  assert.equal(d.length, 10);
  for (const copy of d) copy.forEach((q, i) => close(Math.hypot(...q), Math.hypot(...motif[i]), 1e-9, 'radius kept'));
  assert.deepEqual(symmetry(motif, 1)[0].map((q) => q.map((v) => +v.toFixed(9))), motif);
});

test('superformula with m=4, n=2 and a=b=1 is a unit circle', () => {
  for (const [x, y] of superformula({ m: 4, n1: 2, n2: 2, n3: 2, a: 1, b: 1 })) close(Math.hypot(x, y), 1, 1e-9, 'radius');
  const big = superformula({ radius: 40 });
  close(Math.hypot(...big[17]), 40, 1e-9, 'radius scales');
  // a square-ish shape: n1 large pushes the corners out relative to a circle
  const sq = superformula({ m: 4, n1: 4, n2: 4, n3: 4 });
  assert.ok(Math.max(...sq.map((p) => Math.hypot(...p))) > 1.05);
});

test('phyllotaxis points are one golden angle apart', () => {
  close(GOLDEN_ANGLE * (180 / Math.PI), 137.508, 0.001, 'golden angle in degrees');
  const p = phyllotaxis(120, 4);
  const angle = (q) => Math.atan2(q[1], q[0]);
  for (let i = 1; i < p.length; i++) {
    let d = angle(p[i]) - angle(p[i - 1]);
    d = ((d % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    close(d, GOLDEN_ANGLE, 1e-9, `step ${i}`);
  }
  // equal area per point: r² grows linearly with the index
  close(Math.hypot(...p[99]) ** 2 - Math.hypot(...p[49]) ** 2, 4 * 4 * 50, 1e-6, 'r² linear');
});

test('seeded shapes are deterministic, and differ between seeds', () => {
  assert.equal(blob(42), blob(42));
  assert.notEqual(blob(42), blob(43));
  assert.equal(truchet(5, 5, 9), truchet(5, 5, 9));
  assert.notEqual(truchet(5, 5, 9), truchet(5, 5, 10));
  assert.deepEqual(jitteredGrid(4, 4, 10, 3), jitteredGrid(4, 4, 10, 3));
  assert.notDeepEqual(jitteredGrid(4, 4, 10, 3), jitteredGrid(4, 4, 10, 4));
  const a = mulberry32(1); const b = mulberry32(1);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
  for (let i = 0; i < 1000; i++) { const v = a(); assert.ok(v >= 0 && v < 1); }
  assert.equal(blob(5, 8, 0, 3).length > 0, true);
});

test('hex-grid nearest-neighbour distance is sqrt(3) x size', () => {
  const size = 10;
  const g = hexGrid(6, 6, size);
  const inner = g[2 * 6 + 2]; // away from the edges
  const ds = g.filter((q) => q !== inner).map((q) => dist(q, inner)).sort((a, b) => a - b);
  for (let i = 0; i < 6; i++) close(ds[i], Math.sqrt(3) * size, 1e-9, `neighbour ${i}`);
  assert.ok(ds[6] > ds[5] + 1);
  const holes = latticeHoles(6, 6, 12, 0.5);
  const h = holes[14]; // row 2, col 2: interior
  const near = holes.filter((q) => q !== h).map((q) => dist([q.cx, q.cy], [h.cx, h.cy])).sort((a, b) => a - b);
  close(near[0], 12, 0.05, 'lattice pitch'); close(near[5], 12, 0.05, 'six neighbours');
  assert.equal(holes[0].r, 3);
  // triangular grid: neighbouring centroids in a row are half a side apart
  const t = triGrid(4, 2, 10);
  close(t[1][0] - t[0][0], 5, 1e-9, 'tri spacing');
});

test('spirals follow their equations', () => {
  const s = spiral(3, 5);
  close(Math.hypot(...s[s.length - 1]), 15, 1e-6, 'archimedean: 3 turns x 5');
  const l = spiral(2, 1, 'logarithmic', 0.2);
  close(Math.hypot(...l[l.length - 1]) / Math.hypot(...l[l.length / 2 | 0]), Math.exp(0.2 * 2 * Math.PI), 1e-6, 'log: one turn multiplies by e^(2π·growth)');
});

test('morph returns the inputs at t=0 and t=1', () => {
  const a = polygon(8, 10); const b = star(4, 12, 5);
  assert.deepEqual(morph(a, b, 0), a);
  assert.deepEqual(morph(a, b, 1), b);
  const m = morph(a, b, 0.5);
  close(m[1][0], (a[1][0] + b[1][0]) / 2, 1e-9, 'midpoint');
  // different lengths: resampled to the larger, ends still match the inputs' shape
  const c = morph(polygon(5, 10), polygon(12, 10), 1);
  assert.equal(c.length, 12);
  assert.deepEqual(alignStart(a, a), a);
  const rotated = [...a.slice(3), ...a.slice(0, 3)];
  assert.deepEqual(alignStart(a, rotated), a);
});

test('resample returns exactly n points and keeps the start', () => {
  const line = [[0, 0], [10, 0], [10, 10]];
  for (const n of [2, 5, 33]) {
    const r = resample(line, n);
    assert.equal(r.length, n); assert.deepEqual(r[0], [0, 0]); close(r[n - 1][0], 10, 1e-9, 'end x'); close(r[n - 1][1], 10, 1e-9, 'end y');
  }
  const loop = polygon(4, 10);
  const rc = resample(loop, 40, true);
  assert.equal(rc.length, 40); assert.deepEqual(rc[0], loop[0]);
  const gaps = rc.map((q, i) => dist(q, rc[(i + 1) % 40]));
  assert.ok(Math.max(...gaps) - Math.min(...gaps) < 0.3, 'even spacing along the loop');
});

test('rounded polygon: finite, plain at radius 0, radius capped', () => {
  const d = roundedPolygon(4, Math.SQRT2, 0.5);
  const nums = d.match(/-?\d+\.?\d*/g).map(Number);
  assert.ok(nums.every(Number.isFinite));
  assert.equal(roundedPolygon(4, 5, 0).includes('A'), false); // radius 0 is a plain polygon
  assert.ok(roundedPolygon(4, 5, 1000).match(/A([\d.]+)/)[1] <= 5, 'radius is capped');
});

test('fit and cssPolygon', () => {
  const f = fit(polygon(3, 10), 100, 100, 10);
  const xs = f.map((p) => p[0]); const ys = f.map((p) => p[1]);
  assert.ok(Math.min(...xs) >= 10 - 1e-9 && Math.max(...xs) <= 90 + 1e-9);
  assert.ok(Math.min(...ys) >= 10 - 1e-9 && Math.max(...ys) <= 90 + 1e-9);
  assert.equal(cssPolygon([[50, 0], [100, 100], [0, 100]], 100, 100), 'polygon(50% 0%, 100% 100%, 0% 100%)');
});

test('no NaN or Infinity in any output', () => {
  const outputs = [
    superformula({ m: 6, n1: 1, n2: 7, n3: 8 }), superformula({ m: 5, n1: 0.3, n2: 0.3, n3: 0.3 }), polygon(3, 1), star(7, 3, 1),
    roundedPolygon(3, 10, 4), roundedPolygon(12, 10, 1, 15), blob(1), blob(2, 3, 1), phyllotaxis(500, 2), hexGrid(3, 3, 4), triGrid(3, 3, 4),
    latticeHoles(3, 3, 8), polarGrid(4, 6, 50), truchet(3, 3, 0), wave(200, 40, 10, 3, 1), wave(200, 40, 10, 0.2), spiral(4, 3), spiral(2, 1, 'logarithmic'),
    jitteredGrid(3, 3, 9, 4, 1), resample([[0, 0], [0, 0]], 4), morph(polygon(5, 1), star(5, 2, 1), 0.3), symmetry(star(5, 3, 1), 4, true),
    fit(star(5, 3, 1), 80, 40), cssPolygon(star(5, 30, 10), 60, 60),
  ];
  for (const o of outputs) noNaN(o);
  assert.ok(numbersIn(wave(100, 20, 5, 2)).length > 10);
});

console.log(`\n${passed} passed`);
