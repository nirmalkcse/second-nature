// Run: node tests/lens.test.mjs  lens.js: colour, fitting, film, paper, tables, its shaders as text, and its size. Drawing needs a browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Lens from '../skills/second-nature/assets/lens.js';

const { toLight, toDisplay, fitRect, smearLength, weave, curlAt, grainAt, parseCube, shader } = Lens;
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const source = readFileSync(new URL('../skills/second-nature/assets/lens.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n');

test('sRGB goes to light and back, and the middle is where the standard puts it', () => {
  for (let v = 0; v <= 1; v += 0.01) near(toDisplay(toLight(v)), v, 1e-4);
  near(toLight(0.5), 0.2140, 1e-4);
  near(toDisplay(0.18), 0.4614, 1e-3);
});

test('half black and half white mixed as light is lighter than mid grey', () => {
  near(toDisplay((toLight(0) + toLight(1)) / 2) * 255, 187.5, 1);
});

/** Where a corner of the box falls in the picture, 0 to 1. */
const at = ([sx, sy, ox, oy], x, y) => [x * sx + ox, y * sy + oy];

test('cover fills the box and crops the picture; contain shows all of it', () => {
  const cover = fitRect(1500, 1000, 400, 400);
  assert.deepEqual(at(cover, 0.5, 0.5), [0.5, 0.5]);
  near(at(cover, 0, 0)[0], 1 / 6); near(at(cover, 1, 1)[0], 5 / 6); near(at(cover, 0, 0)[1], 0); near(at(cover, 1, 1)[1], 1);
  const contain = fitRect(1500, 1000, 400, 400, { fit: 'contain' });
  assert.ok(at(contain, 0, 0)[1] < 0 && at(contain, 1, 1)[1] > 1, 'bands above and below');
  near(at(contain, 0, 0)[0], 0); near(at(contain, 1, 1)[0], 1);
});

test('the focal point moves the crop and never uncovers an edge', () => {
  for (const f of [0, 0.3, 1]) {
    const r = fitRect(1500, 1000, 300, 600, { focus: [f, 0.5] });
    const [l] = at(r, 0, 0), [q] = at(r, 1, 1);
    assert.ok(l >= -1e-9 && q <= 1 + 1e-9);
    near(l / (1 - (q - l)), f, 1e-9);
  }
});

test('fill, none and scale-down do as CSS does, and nonsense sizes are harmless', () => {
  assert.deepEqual(fitRect(10, 20, 300, 5, { fit: 'fill' }), [1, 1, 0, 0]);
  near(fitRect(200, 100, 100, 100, { fit: 'none' })[0], 0.5);
  assert.deepEqual(fitRect(50, 50, 100, 100, { fit: 'scale-down' }), fitRect(50, 50, 100, 100, { fit: 'none' }));
  assert.deepEqual(fitRect(200, 100, 100, 100, { fit: 'scale-down' }), fitRect(200, 100, 100, 100, { fit: 'contain' }));
  assert.deepEqual(fitRect(0, 0, 100, 100), [1, 1, 0, 0]);
});

test('a 180 degree shutter at 24 a second is open for 1/48 s', () => {
  near(smearLength(4800), 100);
  near(smearLength(4800, { angle: 90 }), 50);
  near(smearLength(4800, { fps: 60, angle: 360 }), 80);
});

test('gate weave stays small, jumps between frames, drifts inside one, and is the same again for the same seed', () => {
  let most = 0, jumps = 0;
  for (let i = 1; i < 2400; i++) {
    const a = [...weave(i / 24 - 1e-4)], b = [...weave(i / 24 + 1e-4)];
    most = Math.max(most, ...b.map(Math.abs));
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.02) jumps++;
    assert.ok(Math.hypot(...weave((i + 0.2) / 24).map((v, k) => v - weave((i + 0.3) / 24)[k])) < 0.02);
  }
  assert.ok(most > 0.5 && most <= 1, `${most}`);
  assert.ok(jumps > 2100);
  assert.deepEqual([...weave(3.3, { seed: 4 })], [...weave(3.3, { seed: 4 })]);
  const out = [0, 0]; assert.equal(weave(1, { out }), out, 'writes into the array it is given');
});

test('rolled paper is neither stretched nor torn: one step across the roller is one step on the sheet', () => {
  const line = 0.4, r = 0.1;
  near(curlAt(0.05, line, r).front, 0.05);
  assert.deepEqual(curlAt(0.51, line, r), {}, 'past the roller lies the next page');
  // under the roller, the angle turned times the radius is the paper used
  const wide = curlAt(line + r * Math.sin(1), line, r, 0.55);
  near(wide.front, line + r);
  // and it comes back over the top: a point above the line has gone half way round
  near(curlAt(line, line, r, 1).back, line + Math.PI * r);
  near(curlAt(line - 0.05, line, r, 1).back, line + Math.PI * r + 0.05);
  assert.equal(curlAt(line - 0.4, line, r, 1).back, undefined, 'the sheet has an end');
});

test('grain is absent in clear film and in black, and strongest below the middle', () => {
  assert.equal(grainAt(0), 0); assert.equal(grainAt(1), 0);
  let best = 0; for (let t = 0; t <= 1; t += 0.01) if (grainAt(t) > grainAt(best)) best = t;
  assert.ok(best > 0.25 && best < 0.45, `${best}`);
  assert.ok(grainAt(best) > 0.9 && grainAt(best) <= 1.05);
});

const cube = (n, fn, head = '') => { let s = `# made by the test\nTITLE "x"\n${head}LUT_3D_SIZE ${n}\r\n`; for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) s += `${fn(r / (n - 1), g / (n - 1), b / (n - 1)).join(' ')}\n`; return s; };

test('a .cube file is read with red fastest, with its domain, comments and either line ending', () => {
  const c = parseCube(cube(3, (r, g, b) => [r, g * 0.5, b * -1e-1], 'DOMAIN_MIN 0 0 0\nDOMAIN_MAX 2 2 2\n'));
  assert.equal(c.size, 3); assert.deepEqual(c.max, [2, 2, 2]);
  assert.deepEqual([...c.data.slice(3, 6)].map((v) => +v.toFixed(3) || 0), [0.5, 0, 0]);
  near(c.data[3 * 3 + 1], 0.25); near(c.data[9 * 3 + 2], -0.05);
});

test('a broken table says so instead of colouring a picture', () => {
  assert.throws(() => parseCube('LUT_3D_SIZE 3\n0 0 0\n'), /1 colours for size 3/);
  assert.throws(() => parseCube('LUT_1D_SIZE 2\n0 0 0\n1 1 1\n'));
  assert.throws(() => parseCube(cube(2, () => ['0.1', '0.2', ''])));
  assert.throws(() => parseCube('hello'));
});

const CHANGES = ['WHIP', 'LIQUID', 'FROST', 'DEVELOP', 'BURN', 'CURL', 'FOCUS', 'BLINDS', 'IRIS', 'SHUTTER', 'DISSOLVE', 'SCAN'];
const EFFECTS = ['LOUPE', 'DEPTH', 'RELIEF', 'PRINT', 'DUOTONE', 'LUT', 'HAZE', 'WATER', 'PROJECTOR', 'GRAIN', 'SMEAR'];

test('every effect is its own export, frozen, with a shader whose brackets balance', () => {
  for (const name of [...CHANGES, ...EFFECTS]) {
    const e = Lens[name];
    assert.ok(Object.isFrozen(e), name);
    assert.equal(e.name, name.toLowerCase());
    for (const [a, b] of ['()', '{}', '[]']) assert.equal(e.source.split(a).length, e.source.split(b).length, `${name} ${a}${b}`);
    assert.match(e.source, /^#version 300 es\n/);
    for (const k of Object.keys(e.values)) {
      assert.match(e.source, new RegExp(`uniform (float|vec[234]) ${k};`), `${name}.${k}`);
      assert.ok(e.source.split(new RegExp(`\\b${k}\\b`)).length > 2, `${name}.${k} is never used`);
    }
  }
  assert.equal((source.match(/\/\* @__PURE__ \*\/ shader\(/g) || []).length, CHANGES.length + EFFECTS.length, 'marked, so a bundler can drop it');
});

test('every change has a spring that does not bounce past the picture by more than a whip may', () => {
  for (const name of CHANGES) { const s = Lens[name].spring; assert.ok(s && s.dampingRatio >= (name === 'WHIP' ? 0.85 : 1) - 1e-6, name); }
  for (const name of EFFECTS) assert.equal(Lens[name].spring, null);
});

test('at rest an effect asks for the plain picture', () => {
  assert.ok(Lens.LOUPE.still({ radius: 0 }) && !Lens.LOUPE.still({ radius: 80 }));
  assert.ok(Lens.SMEAR.still({ by: [0.3, 0.3] }) && !Lens.SMEAR.still({ by: [4, 0] }));
  assert.ok(Lens.DEPTH.still({ look: [0, 0] }) && Lens.HAZE.still({ amount: 0 }) && Lens.WATER.still({ amount: 0 }) && Lens.GRAIN.still({ amount: 0 }));
});

test('a depth tilt stays under two degrees for a picture seen from arm\'s length', () => {
  const { amount } = Lens.DEPTH.values; // the far plane moves this share of the width, and a picture fills about 30 degrees
  assert.ok(Math.atan(amount * 2 * Math.tan((15 * Math.PI) / 180)) * (180 / Math.PI) < 2);
});

test('your own shader gets its uniforms declared by their shape', () => {
  const s = shader({ name: 'mine', glsl: 'vec4 effect(vec2 p){return A(p)*k+vec4(q,0,0)+c;}', values: { k: 1, q: [0, 0], c: [0, 0, 0, 0] } });
  for (const line of ['uniform float k;', 'uniform vec2 q;', 'uniform vec4 c;']) assert.ok(s.source.includes(line));
});

test('importing it touches nothing, and it depends on physics.js only', () => {
  assert.equal(typeof document, 'undefined');
  assert.deepEqual([...source.matchAll(/^import .* from '(.+)';/gm)].map((m) => m[1]), ['./physics.js']);
  assert.ok(!/fetch\(|https?:|eval\(/.test(source));
});

test('about 16 KB gzipped exactly as shipped, comments included', () => {
  const size = gzipSync(source, { level: 9 }).length;
  assert.ok(size < 16900, `${size} bytes`);
});

console.log(`\n${passed} passed`);
