// Run: node tests/trace.test.mjs  trace.js: the arithmetic of light and lenses, solids measured on the CPU, scenes as GLSL, its size
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Trace from '../skills/second-nature/assets/trace.js';

const { sobol, f0, fresnel, ggx, smithG1, walkWeight, METALS, matte, glaze, metal, glass, skin, glow } = Trace;
const { circleOfConfusion, exposureValue, shutterFor, filmic, encode, param, timed, distanceTo, boundOf, bakeProfile, compile } = Trace;
const { sphere, box, cylinder, cone, capsule, torus, ellipsoid, plane, revolve, extrude } = Trace;
const source = readFileSync(new URL('../skills/second-nature/assets/trace.js', import.meta.url), 'utf8');
const near = (a, b, by = 1e-6, what = '') => assert.ok(Math.abs(a - b) <= by, `${what} ${a} is not within ${by} of ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
let s = 11; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
const spot = (r) => [0, 1, 2].map(() => (rnd() * 2 - 1) * r);
const PI = Math.PI;

/* ── Sampling ───────────────────────────────────────────────────────────── */

test('Sobol points fill every box of a (0,2) net exactly once, scrambled or not', () => {
  for (const seed of [0, 1, 0x9e3779b9]) for (const [a, b] of [[1, 256], [4, 64], [16, 16], [64, 4], [256, 1]]) {
    const seen = new Set();
    for (let i = 0; i < 256; i++) { const [x, y] = sobol(i, seed); assert.ok(x >= 0 && x < 1 && y >= 0 && y < 1); seen.add(Math.floor(x * a) * 1000 + Math.floor(y * b)); }
    assert.equal(seen.size, 256, `${a} by ${b}, seed ${seed}`);
  }
});

/* ── Surfaces ───────────────────────────────────────────────────────────── */

test('Fresnel: 4 per cent for glass, 2 for water, everything at a graze, all of it past the critical angle', () => {
  near(f0(1.5), 0.04); near(f0(1.333), 0.0204, 1e-4); near(fresnel(1, 1.5), f0(1.5)); near(fresnel(1e-6, 1.5), 1, 1e-4);
  assert.equal(fresnel(Math.cos(0.8), 1 / 1.5), 1, 'glass to air at 46 degrees');
  assert.ok(fresnel(Math.cos(0.7), 1 / 1.5) < 1, 'and at 40 degrees some gets out');
  const c = 0.6, out = Math.sqrt(1 - (1 - c * c) / 2.25); near(fresnel(c, 1.5), fresnel(out, 1 / 1.5), 1e-12, 'the same both ways');
});

test('GGX: the facets add up to the surface they stand on, and masking keeps the visible area right', () => {
  for (const a of [0.05, 0.3, 1]) {
    let area = 0, visible = 0; const n = 4000, v = [Math.sin(0.9), Math.cos(0.9)];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, th = Math.atan(a * Math.sqrt(u / (1 - u))), c = Math.cos(th), st = Math.sin(th), pdf = ggx(c, a) * c; // drawn in proportion to D cos
      area += (ggx(c, a) * c) / pdf / n;
      const m = 64; let k = 0; for (let j = 0; j < m; j++) k += Math.max(0, st * Math.cos((2 * PI * (j + 0.5)) / m) * v[0] + c * v[1]) / m;
      visible += k / c / n;
    }
    near(area, 1, 1e-9); near(visible * smithG1(v[1], a), v[1], a < 1 ? 0.01 : 0.03, `alpha ${a}`);
  }
  let sum = 0; for (let i = 0; i < 20000; i++) { const t = ((i + 0.5) / 20000) * (PI / 2); sum += ggx(Math.cos(t), 0.3) * Math.cos(t) * Math.sin(t) * 2 * PI * (PI / 2 / 20000); } near(sum, 1, 1e-3, 'numerically too');
});

test('scattering: a small step loses nothing, a long one nearly everything, and colour deepens with distance', () => {
  near(walkWeight(1e-7, 0.8, 0.002), 1); assert.ok(walkWeight(0.05, 0.5, 0.002) < 1e-5);
  assert.ok(walkWeight(0.002, 0.9, 0.002) > walkWeight(0.002, 0.3, 0.002));
  const k = -Math.log(0.7) / 0.002, r = 0.003; near(walkWeight(r, 0.7, 0.002), (k * r) / Math.sinh(k * r), 1e-12);
});

test('metals reflect what was measured: silver most, gold and copper warm, none more than all', () => {
  for (const [name, c] of Object.entries(METALS)) for (const v of c) assert.ok(v > 0.3 && v <= 1, name);
  assert.ok(Math.min(...METALS.silver) > 0.95); assert.ok(METALS.gold[0] > 2 * METALS.gold[2]); assert.ok(METALS.copper[0] > METALS.copper[1]);
});

/* ── The camera ─────────────────────────────────────────────────────────── */

test('depth of field: sharp at the focus, and a 50 mm lens at f/2 blurs what a lens table says', () => {
  assert.equal(circleOfConfusion({ focal: 50, fstop: 2, focus: 2, distance: 2 }), 0);
  near(circleOfConfusion({ focal: 50, fstop: 2, focus: 2, distance: 1e9 }), (50 * 50) / 2 / 1950, 1e-6);
  const wide = circleOfConfusion({ focal: 50, fstop: 2, focus: 2, distance: 3 }), shut = circleOfConfusion({ focal: 50, fstop: 8, focus: 2, distance: 3 }); near(wide / shut, 4);
});

test('exposure: sunny sixteen, and one stop is a factor of two', () => {
  near(exposureValue(4096), 15, 0.01); near(shutterFor(15, 16), 1 / 128); near(shutterFor(10, 4) / shutterFor(11, 4), 2);
});

test('the film curve keeps middle grey, reaches white, never turns back', () => {
  near(filmic(0.18), 0.18); near(filmic(9), 1); assert.equal(filmic(0), 0); assert.equal(filmic(-1), 0); assert.equal(filmic(1e6), 1);
  let last = -1; for (let x = 0; x < 9; x += 0.01) { const y = filmic(x); assert.ok(y > last); last = y; }
  near(encode(0.18), 0.4614, 1e-3); assert.equal(encode(0), 0); near(encode(1), 1);
});

/* ── Solids ─────────────────────────────────────────────────────────────── */

const outline = [[0, 0], [0.04, 0], [0.06, 0.05], [0.03, 0.1], [0, 0.1]];
const SOLIDS = {
  sphere: sphere(0.1), box: box(0.1, 0.2, 0.3, 0.01), cylinder: cylinder(0.05, 0.1, 0.004), cone: cone(0.05, 0.02, 0.1), capsule: capsule(0.03, 0.12), torus: torus(0.1, 0.02), ellipsoid: ellipsoid(0.1, 0.06, 0.08),
  revolve: revolve(outline), smooth: revolve(outline, { smooth: true }), extrude: extrude([[0, 0], [0.1, 0], [0.05, 0.1]], 0.04),
  moved: box(0.1, 0.1, 0.1).turn('y', 30).at(0.1, 0.05, 0), scaled: sphere(0.1).scale(0.5), joined: sphere(0.05).union(sphere(0.05).at(0.06, 0, 0), 0.03), cut: box(0.1, 0.1, 0.1).cut(sphere(0.06), 0.01), shared: box(0.1, 0.1, 0.1).meet(sphere(0.06)),
  rounded: box(0.1, 0.1, 0.1).round(0.01), shell: sphere(0.1).shell(0.004), pushed: sphere(0.1).displace('sin(p.x*60.)', (p) => Math.sin(p[0] * 60), 0.002), twisted: box(0.04, 0.2, 0.04).twist(200), bent: cylinder(0.01, 0.15).bend(200),
  repeated: sphere(0.02).repeat([0.1, 0, 0.1], [2, 0, 1]), morphed: sphere(0.05).morph(box(0.08, 0.08, 0.08), 0.5),
};

test('no solid claims to be further away than it is: a step of the march never lands inside', () => {
  for (const [name, shape] of Object.entries(SOLIDS)) for (let i = 0, [x, y, z, r] = boundOf(shape); i < 20000; i++) {
    const p = spot(0.3); if (Math.hypot(p[0] - x, p[1] - y, p[2] - z) > r * 1.08) continue; // out there the shader only steps up to this sphere
    const d = distanceTo(shape, p); if (d <= 0) continue;
    const way = spot(1), l = Math.hypot(...way), at = distanceTo(shape, p.map((v, k) => v + (way[k] / l) * d));
    assert.ok(at > -0.0006, `${name}: ${at} inside after a step of ${d} from ${p}`);
  }
});

test('every solid lies inside the sphere it is given', () => {
  for (const [name, shape] of Object.entries(SOLIDS)) {
    const [x, y, z, r] = boundOf(shape); assert.ok(Number.isFinite(r), name); let inside = 0;
    for (let i = 0; i < 60000; i++) { const j = spot(r * 1.3), p = [x + j[0], y + j[1], z + j[2]], out = Math.hypot(p[0] - x, p[1] - y, p[2] - z) - r; if (distanceTo(shape, p) < 0) { inside++; assert.ok(out < 1e-3, `${name} reaches ${out} outside`); } }
    assert.ok(inside > 0, `${name} is solid somewhere`);
  }
  assert.equal(boundOf(plane(0, 1, 0))[3], Infinity); assert.equal(boundOf(sphere(param('r')))[3], Infinity);
});

test('a turned outline measures as the solid it stands for, and stands on zero', () => {
  const lathe = revolve([[0, 0], [0.05, 0], [0.05, 0.1], [0, 0.1]]), real = cylinder(0.05, 0.1);
  for (let i = 0; i < 3000; i++) { const p = [spot(0.09)[0], rnd() * 0.13 - 0.015, spot(0.09)[0]], a = distanceTo(lathe, p), b = distanceTo(real, p); if (Math.abs(b) < 0.004) near(a, b, 0.0009, `at ${p}`); }
  const f = bakeProfile(outline, { axis: true, size: 32 }); assert.equal(f.data.length, 1024); assert.equal(f.rect[0], 0, 'the axis is not an edge');
  assert.ok(distanceTo(lathe, [0, 0.05, 0]) < -0.03, 'solid on the axis');
});

test('a live size follows its parameter and the clock, on the CPU as in the shader', () => {
  near(distanceTo(sphere(param('r')), [1, 0, 0], { params: { r: 0.25 } }), 0.75);
  const t = sphere(0.1).at(timed('time*.5', (x) => x * 0.5), 0, 0); near(distanceTo(t, [1, 0, 0], { time: 2 }), -0.1);
});

/* ── Scenes ─────────────────────────────────────────────────────────────── */

const table = { name: 'table', shape: box(1, 0.1, 1).at(0, -0.05, 0), material: glaze([0.7, 0.7, 0.7], 0.1, { bump: '.001*noise(p*90.)', paint: 'm.base*=.9;' }) };
const still = {
  objects: [table, { name: 'tumbler', shape: cylinder(0.03, 0.1, 0.002).cut(cylinder(0.027, 0.1).at(0, 0.01, 0)), material: glass({ tint: [0.9, 1, 0.95] }) }, { name: 'water', shape: cylinder(0.0275, 0.06).at(0, 0.0095, 0), material: glass({ ior: 1.333, carve: ['tumbler'] }) },
    { name: 'wax', shape: revolve(outline).at(0.1, 0, 0), material: skin([0.8, 0.5, 0.3]) }, { name: 'ring', shape: torus(param('size'), 0.004).at(-0.1, 0.004, 0), material: metal('gold', 0.2), bound: [-0.1, 0, 0, 0.05] }, { name: 'bulb', shape: sphere(0.01).at(0, 0.2, 0), material: glow([4, 3, 2]) }],
  softboxes: [{ rect: [[-0.5, 1, -0.5], [1, 0, 0], [0, 0, 1]], light: [5, 5, 5] }], caustics: [{ on: 'table', from: [-0.2, 0, -0.2], u: [0.4, 0, 0], v: [0, 0, 0.4] }], params: { size: 0.03 },
};

test('a scene becomes one shader: balanced, no NaN, one call of map, relief, surface, env and trace', () => {
  const c = compile(still), g = c.glsl;
  assert.ok(g.startsWith('#version 300 es')); assert.doesNotMatch(g, /NaN|undefined|Infinity|\[object/);
  for (const [a, b] of ['{}', '()', '[]']) assert.equal(g.split(a).length, g.split(b).length, `${a}${b}`);
  assert.equal(c.index.water, 2); assert.equal(c.forms.length, 1); assert.match(g, /uniform float size;/);
  for (const f of ['map', 'relief', 'surface', 'env', 'trace', 'path']) { const calls = g.replace(/\/\/.*/g, '').match(new RegExp(`(?<![\\w.])${f}\\(`, 'g')).length; assert.equal(calls, 2, `${f}: its definition and one call, so that Windows compiles it in seconds`); }
  assert.ok(Number.isFinite(c.glassBall[3]), 'sunlight knows where the glass is'); assert.ok(Array.isArray(c.bounds));
});

test('a mistake in a scene is said in words', () => {
  const only = (o) => () => compile({ objects: [table, o] });
  assert.throws(only({ name: 'water', shape: sphere(0.1), material: glass({ carve: ['cup'] }) }), /must come earlier/);
  assert.throws(() => compile({ objects: [table], params: { 'a b': 1 } }), /parameter name/);
  assert.throws(() => compile({ objects: [table], caustics: [{ on: 'floor', from: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1] }] }), /not an object/);
  assert.throws(() => compile({ objects: Array(31).fill(table) }), /at most 30/);
  assert.throws(only({ name: 'x', shape: sphere(NaN), material: matte([1, 1, 1]) }), /not a number/);
});

test('solids are values: a method leaves the one it was called on alone', () => {
  const a = sphere(0.1), b = a.at(1, 0, 0); assert.notEqual(a, b); near(distanceTo(a, [0, 0, 0]), -0.1); near(distanceTo(b, [0, 0, 0]), 0.9);
});

/* ── The file ───────────────────────────────────────────────────────────── */

test('loads without a page, imports only physics.js, names every export in its header and in the types', () => {
  assert.equal(typeof document, 'undefined');
  assert.deepEqual([...source.matchAll(/^import .* from '(.*)'/gm)].map((m) => m[1]), ['./physics.js']);
  const head = source.slice(0, source.indexOf('*/')), types = readFileSync(new URL('../types/trace.d.ts', import.meta.url), 'utf8');
  for (const name of Object.keys(Trace)) { assert.match(head, new RegExp(`\\b${name}\\b`), `${name} in the header`); assert.match(types, new RegExp(`export (const|function) ${name}\\b`), `${name} in the types`); }
  for (const [, name] of types.matchAll(/^export (?:const|function) (\w+)/gm)) assert.ok(name in Trace, `${name} exists`);
});

test('stays under 24 KB gzipped, comments included', () => {
  const size = gzipSync(source.replaceAll('\r\n', '\n'), { level: 9 }).length;
  assert.ok(size < 24 * 1024, `${size} bytes`);
});

console.log(`\n${passed} passed`);
