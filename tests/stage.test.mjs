// Run: node tests/stage.test.mjs  form.js and stage.js: modelling, light, lens, film, movement, and their size. The renderer needs a browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Form from '../skills/second-nature/assets/form.js';
import * as Stage from '../skills/second-nature/assets/stage.js';

const { section, fillet, loft, lathe, sphere, disc, extrude, roundedBox, curve, tube, thread, merge, transform, displace, hitMesh, coarse, compose, multiply, invert } = Form;
const { linear, filmic, radiance, skySamples, lens, blurCircle, orbit, crane, explodeAt, glide, spread } = Stage;
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const TAU = Math.PI * 2;

/** Signed volume: positive only when the faces look outward. */
const volume = ({ position: p, index }) => {
  let v = 0;
  for (let f = 0; f < index.length; f += 3) {
    const [a, b, c] = [index[f] * 3, index[f + 1] * 3, index[f + 2] * 3];
    v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  return v / 6;
};
const each = (mesh, fn) => { for (let i = 0; i < mesh.position.length / 3; i++) fn(mesh.position.subarray(i * 3, i * 3 + 3), mesh.normal.subarray(i * 3, i * 3 + 3), i); };
/** Edges used by one face only, once corners in the same place are counted as one. */
const openEdges = (mesh) => {
  const key = (i) => [0, 1, 2].map((k) => Math.round(mesh.position[i * 3 + k] * 2000)).join(), edges = new Map();
  for (let f = 0; f < mesh.index.length; f++) {
    const a = key(mesh.index[f]), b = key(mesh.index[f % 3 === 2 ? f - 2 : f + 1]);
    if (a !== b) { const e = a < b ? `${a}|${b}` : `${b}|${a}`; edges.set(e, (edges.get(e) || 0) + 1); }
  }
  return [...edges.values()].filter((n) => n % 2).length;
};

/* ── modelling ───────────────────────────────────────────────────────────── */

const L = [[0, 0], [4, 0, 0.4], [4, 1, 0.4], [1, 1, 0.4], [1, 3, 0.4], [0, 3, 0.4]];
const solids = {
  sphere: [sphere(1, 64), (4 / 3) * Math.PI],
  'rounded box': [roundedBox(2, 3, 4, 0.2), 24],
  'faceted lathe': [lathe([[0, 0], [2, 0, 0.2], [2, 3, 0.2], [0, 3]], { sides: 8, corner: 0.1 }), 3 * 8 * Math.sin(TAU / 16) * Math.cos(TAU / 16) * 4],
  'L-shaped extrusion': [extrude(L, { depth: 1, bevel: 0.1 }), 6],
  tube: [tube(curve([[0, 0, 0], [2, 1, 0], [4, 0, 1]], 40), 0.3), null],
};

test('every solid is closed, faces outward and has the volume it should', () => {
  for (const [name, [mesh, expected]] of Object.entries(solids)) {
    const v = volume(mesh);
    assert.ok(v > 0, `${name} is inside out`);
    if (expected) assert.ok(Math.abs(v / expected - 1) < 0.06, `${name}: ${v} against ${expected}`);
    assert.equal(openEdges(mesh), 0, `${name} has a hole`);
  }
});

test('normals and tangents have length one and stand square to each other', () => {
  for (const [mesh] of Object.values(solids)) for (let i = 0; i < mesh.normal.length; i += 3) {
    const n = mesh.normal.subarray(i, i + 3), t = mesh.tangent.subarray(i, i + 3);
    near(Math.hypot(...n), 1, 1e-4);
    near(Math.hypot(...t), 1, 1e-4);
    near(n[0] * t[0] + n[1] * t[1] + n[2] * t[2], 0, 1e-4);
  }
});

test('a sphere has the normals and the curvature of a sphere', () => {
  const ball = sphere(2, 64);
  each(ball, (p, n, i) => { for (let k = 0; k < 3; k++) near(n[k], p[k] / 2, 0.03); near(ball.curvature[i], 0.5, 0.02); });
});

test('the flat faces of a bevelled box stay flat: the bevel takes the turn', () => {
  const box = roundedBox(4, 4, 4, 0.3);
  let flat = 0;
  each(box, (p, n) => { if (Math.abs(p[2] - 2) < 1e-6) { flat++; assert.ok(n[2] > 0.99, `a face corner leans: ${[...n]}`); } });
  assert.ok(flat > 4);
});

test('edges are found by curvature, outside corners above zero and inside corners below', () => {
  const mesh = lathe([[0, 0], [3, 0, 0.2], [3, 2, 0.2], [2, 2, 0.2], [2, 4, 0.2], [0, 4]], { segments: 48 });
  each(mesh, (p, n, i) => {
    const r = Math.hypot(p[0], p[2]);
    if (r > 2.96 && p[1] > 1.85) assert.ok(mesh.curvature[i] > 0.5, `the rim is ${mesh.curvature[i]}`);
    if (Math.abs(r - 2.06) < 0.03 && Math.abs(p[1] - 2.06) < 0.03) assert.ok(mesh.curvature[i] < -0.5, `the groove is ${mesh.curvature[i]}`);
  });
});

test('texture coordinates run from 0 to 1', () => {
  for (const [mesh] of Object.values(solids)) assert.ok(mesh.uv.every((v) => v >= -1e-6 && v <= 1 + 1e-6));
});

test('a fillet is an arc of the radius asked for, touching both sides', () => {
  const line = fillet([[0, 0], [4, 0, 1], [4, 4]], 12);
  assert.deepEqual(line[0], [0, 0]);
  assert.deepEqual(line.at(-1), [4, 4]);
  for (const [x, y] of line.slice(1, -1)) near(Math.hypot(x - 3, y - 1), 1, 1e-9);
  near(line[1][1], 0, 1e-9);
});

test('a fillet too large for its corner shrinks to fit and never crosses itself', () => {
  const xs = fillet([[0, 0], [1, 0, 9], [1, 1, 9], [2, 1]], 8).map((p) => p[0]);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b));
});

test('a section keeps its number of points whatever its shape, so rings can be joined', () => {
  const a = section(3, { sides: 8 }), b = section(2, { sides: 8, beak: 1, corner: 0.4, round: 1 });
  assert.equal(a.length, b.length);
  assert.ok(Math.max(...section(3, { sides: 8, beak: 2, corner: 0.05 }).map((p) => p[0])) > 3 * Math.cos(Math.PI / 8) + 1.5, 'the lip stands out');
  for (const [x, z] of section(2, { sides: 6, round: 1 })) near(Math.hypot(x, z), 2, 1e-9);
});

test('a thread is right-handed: seen from above it climbs anticlockwise', () => {
  const mesh = thread({ radius: 2, pitch: 0.5, turns: 3, depth: 0.2, segments: 48 });
  assert.ok(volume(mesh) > 0);
  // the crest is the fourth of seven points on each ring; from above, with x right, y is minus z
  const crest = (i) => mesh.position.subarray((i * 8 + 3) * 3, (i * 8 + 3) * 3 + 3), a = crest(70), b = crest(74);
  assert.ok(b[1] > a[1], 'it climbs');
  assert.ok(a[0] * -b[2] - -a[2] * b[0] > 0, 'and turns anticlockwise');
  near(crest(48 + 40)[1] - crest(40)[1], 0.5, 1e-5);
});

test('merging adds volumes, moving keeps them, and scaling multiplies them', () => {
  const box = roundedBox(1, 1, 1, 0.1), v = volume(box);
  near(volume(merge([box, transform(box, { position: [3, 0, 0], rotation: [0.4, 1, 0.2] })])), 2 * v, 1e-4);
  near(volume(transform(box, { scale: 2 })), 8 * v, 1e-4);
});

test('displacing along the normal grows a ball evenly', () => {
  const big = displace(sphere(1, 48), (p, n) => [0, 1, 2].map((i) => p[i] + n[i] * 0.5));
  each(big, (p) => near(Math.hypot(...p), 1.5, 1e-3));
});

test('a ray finds the near side of a mesh, and misses what it should miss', () => {
  const ball = sphere(1, 96);
  near(hitMesh(ball, [0.1, 0.05, 5], [0, 0, -1]), 5 - Math.sqrt(1 - 0.0125), 5e-3);
  assert.equal(hitMesh(ball, [1.2, 0, 5], [0, 0, -1]), Infinity);
  assert.equal(hitMesh(ball, [0, 0, 5], [0, 0, 1]), Infinity, 'nothing behind the eye');
});

test('a disc faces up and keeps its hole', () => {
  const ring = disc(3, 1);
  each(ring, (p, n) => { near(n[1], 1, 1e-6); assert.ok(Math.hypot(p[0], p[2]) > 0.99); });
});

test('a rough skin for shadows keeps the volume, uses the same vertices and far fewer triangles', () => {
  const m = lathe([[0, 0], [3, 0, 0.3], [3.2, 5, 0.2], [2.9, 5, 0.1], [2.7, 0.4, 0.3], [0, 0.4]], { segments: 96 }), index = coarse(m, 0.4), rough = { ...m, index };
  assert.ok(index.length < m.index.length * 0.5, `${index.length / m.index.length}`);
  assert.ok(Math.max(...index) < m.position.length / 3);
  assert.ok(Math.abs(volume(rough) / volume(m) - 1) < 0.12, 'a thin wall keeps both of its faces');
});

/* ── matrices ────────────────────────────────────────────────────────────── */

test('a matrix times its inverse is no change at all', () => {
  const m = compose(new Float32Array(16), [3, -2, 7], [0.4, 1.1, -0.7], [2, 0.5, 1.5]), out = multiply([], m, invert(new Float32Array(16), m));
  out.forEach((v, i) => near(v, i % 5 ? 0 : 1, 1e-5));
});

/* ── lens ────────────────────────────────────────────────────────────────── */

test('field of view follows focal length and sensor, upright for a tall picture', () => {
  near(lens({ focal: 50 }, 1.5).degrees, (2 * Math.atan(12 / 50) * 360) / TAU, 1e-9);
  near(lens({ focal: 85 }, 0.5).height, 36, 1e-9);
  near(lens({ focal: 85 }, 0.5).x / lens({ focal: 85 }, 0.5).y, 0.5, 1e-9);
  assert.ok(lens({ focal: 100 }, 1.5).y < lens({ focal: 50 }, 1.5).y);
});

test('the circle of confusion is that of the thin lens formula, and zero in focus', () => {
  // f 85 mm at f/4 focused at 100 cm, a point at 150 cm: c = A f (d − s) / (d (s − f)), here with the image at f
  const camera = { focal: 85, stop: 4, focus: 100, at: [0, 0, 100], to: [0, 0, 0] }, onSensor = ((85 / 4) * 85 * 50) / (150 * 1000);
  near(blurCircle(camera, 150, 1000), (onSensor * 1000) / 24, 0.02);
  assert.equal(blurCircle(camera, 100, 1000), 0);
  near(blurCircle({ ...camera, stop: 8 }, 150, 1000) * 2, blurCircle(camera, 150, 1000), 1e-9);
});

test('a crane keeps to its arc: half way round it is still at arm’s length, where a straight line would cut through', () => {
  const a = { to: [0, 0, 0], turn: 0, rise: 0, away: 50, focal: 50, stop: 4 }, b = { ...a, turn: 180, away: 200, focal: 100 };
  const start = crane(a, b, 0), half = crane(a, b, 0.5), end = crane(a, b, 1);
  near(start.at[2], 50, 1e-9);
  near(end.at[2], -200, 1e-9);
  near(Math.hypot(...half.at), 100, 1e-9);
  near(half.focal, Math.sqrt(5000), 1e-9);
  near(orbit({ rise: 90, away: 10 }).at[1], 10, 1e-9);
});

test('focus is pulled on its own clock', () => {
  const a = { away: 50, focal: 50, stop: 4, focus: 40 }, b = { away: 50, focal: 50, stop: 4, focus: 90 };
  near(crane(a, b, 1, 0).focus, 40, 1e-9);
  near(crane(a, b, 0, 1).focus, 90, 1e-9);
});

/* ── light and film ──────────────────────────────────────────────────────── */

const studio = { sky: '#888', horizon: '#444', ground: '#111', lights: [{ at: [60, 40, 0], size: [40, 40], power: 6, soft: 0.1 }] };

test('colours are read as sRGB', () => {
  near(linear('#808080')[0], 0.2158605, 1e-6);
  assert.deepEqual(linear('#fff'), [1, 1, 1]);
  assert.deepEqual(linear([0.5, 0.2, 0.1]), [0.5, 0.2, 0.1]);
});

test('a softbox is where it was hung, and nowhere else', () => {
  assert.ok(radiance(studio, [0.83, 0.55, 0])[0] > 6);
  assert.ok(radiance(studio, [-0.83, 0.55, 0])[0] < 0.4);
  near(radiance(studio, [0, -1, 0])[0], linear('#111')[0], 1e-9);
});

test('sky lamps hang above the table, lean to the bright side, and share out all of the light', () => {
  const set = skySamples(studio, 256);
  for (const [x, y, z, w] of set) { assert.ok(y > 0.09); near(Math.hypot(x, y, z), 1, 1e-9); assert.ok(w > 0); }
  assert.ok(set.filter((d) => d[0] > 0).length > 160, 'more than half on the side of the softbox');
  const kept = skySamples({ ...studio, casts: (d) => d[2] > 0 }, 64);
  assert.ok(kept.every((d) => d[2] > 0));
});

test('the film holds middle grey, keeps greys grey and never falls as light rises', () => {
  for (const v of filmic([0.18, 0.18, 0.18])) near(v, 0.18, 1e-6);
  let last = -1;
  for (let e = -12; e < 9; e += 0.1) {
    const [r, g, b] = filmic([0.18 * 2 ** e, 0.18 * 2 ** e, 0.18 * 2 ** e]);
    near(r, g, 1e-9);
    near(g, b, 1e-9);
    assert.ok(r >= last - 1e-9 && r <= 1);
    last = r;
  }
  assert.ok(last > 0.97);
});

test('a colour far too bright pales and keeps its hue', () => {
  const hue = ([r, g, b]) => (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 360) / TAU;
  const spread_ = (c) => Math.max(...c) - Math.min(...c);
  const orange = [1, 0.35, 0.05], dim = filmic(orange.map((v) => v * 0.3)), hot = filmic(orange.map((v) => v * 24));
  assert.ok(Math.abs(hue(hot) - hue(orange)) < 14, `the hue turned ${hue(hot) - hue(orange)} degrees`);
  assert.ok(spread_(hot) / Math.max(...hot) < spread_(dim) / Math.max(...dim));
});

test('exposure is in stops', () => {
  const a = filmic([0.09, 0.09, 0.09], { exposure: 1 })[0];
  near(a, 0.18, 1e-6);
});

/* ── movement ────────────────────────────────────────────────────────────── */

test('parts leave in order, overlap, and all arrive', () => {
  for (let i = 0; i < 6; i++) { assert.equal(explodeAt(0, i, 6), 0); near(explodeAt(1, i, 6), 1, 1e-9); }
  assert.ok(explodeAt(0.4, 0, 6) > explodeAt(0.4, 1, 6) && explodeAt(0.4, 1, 6) > 0, 'the second has left before the first is home');
  assert.ok(explodeAt(0.3, 0, 6) < 1);
  near(explodeAt(0.4, 5, 6, 1), explodeAt(0.4, 0, 6, 1), 1e-9);
});

test('a glide is the same at 30, 60 and 120 frames a second, with no overshoot, and it ends', () => {
  const after = (hz) => { const s = { x: 0, v: 0 }; for (let i = 0; i < hz * 0.3; i++) { glide(s, 1, 1 / hz); assert.ok(s.x <= 1); } return s.x; };
  near(after(30), after(60), 1e-9);
  near(after(60), after(120), 1e-9);
  const s = { x: 0, v: 0 };
  let frames = 0;
  while (glide(s, 1, 1 / 60)) frames++;
  assert.ok(frames < 120, `${frames} frames`);
  assert.deepEqual(s, { x: 1, v: 0 });
});

test('a glide that is sent elsewhere keeps its speed', () => {
  const s = { x: 0, v: 0 };
  for (let i = 0; i < 6; i++) glide(s, 1, 1 / 60);
  const v = s.v, x = s.x;
  glide(s, 0, 1e-4);
  near(s.v, v, Math.abs(v) * 0.02);
  near(s.x, x, 1e-2);
});

test('the sequence covers 0 to 1 more evenly than chance', () => {
  for (let d = 0; d < 8; d++) {
    const bins = new Array(16).fill(0);
    for (let i = 0; i < 128; i++) { const v = spread(i, d); assert.ok(v >= 0 && v < 1); bins[Math.floor(v * 16)]++; }
    assert.ok(Math.min(...bins) >= 4 && Math.max(...bins) <= 12, `${d}: ${bins}`);
  }
});

/* ── the files ───────────────────────────────────────────────────────────── */

for (const [name, module] of Object.entries({ form: Form, stage: Stage })) {
  const source = readFileSync(new URL(`../skills/second-nature/assets/${name}.js`, import.meta.url), 'utf8'), size = gzipSync(source).length;
  test(`${name}.js: the header names every export, and there is no default`, () => {
    const header = source.slice(0, source.indexOf('*/'));
    for (const key of Object.keys(module)) assert.match(header, new RegExp(`\\b${key}\\b`), `${key} is not in the header`);
    assert.equal(module.default, undefined);
  });
  test(`${name}.js: no network, no library, no build step`, () => {
    assert.doesNotMatch(source, /\bfrom\s+['"](?!\.\/form\.js)/);
    assert.doesNotMatch(source, /\bfetch\(|https?:\/\//);
  });
  test(`${name}.js: stays under 24 KB gzipped`, () => assert.ok(size < 24 * 1024, `${size} bytes`));
}

console.log(`${passed} passed`);
