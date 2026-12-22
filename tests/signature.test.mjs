// Run: node tests/signature.test.mjs  transitions.js and craft.js: their arithmetic, their size, and the contract with their CSS
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Transitions from '../skills/second-nature/assets/transitions.js';
import * as Craft from '../skills/second-nature/assets/craft.js';
import { SPRINGS, springAt } from '../skills/second-nature/assets/physics.js';

const { flapSequence, decodeFrame, foldGeometry, stackLayout, wipeFrames, FLAPS } = Transitions;
const { detent, landingSpring, inTriangle, depthTransform, dotRadius, falloff } = Craft;
const asset = (name) => readFileSync(new URL(`../skills/second-nature/assets/${name}`, import.meta.url), 'utf8');
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

/* ── transitions.js ──────────────────────────────────────────────────────── */

test('a flap only turns forward, passes through real characters and ends on the right one', () => {
  assert.deepEqual(flapSequence('A', 'D', FLAPS), ['B', 'C', 'D']);
  assert.deepEqual(flapSequence('A', 'A', FLAPS), []);
  const wrapped = flapSequence('/', 'A', FLAPS);
  assert.deepEqual(wrapped, [' ', 'A'], 'past the last card comes the first');
});

test('a long way round is sampled, so no flap keeps the board waiting', () => {
  const s = flapSequence('A', '9', FLAPS, 5);
  assert.equal(s.length, 5);
  assert.equal(s.at(-1), '9');
  const places = s.map((c) => FLAPS.indexOf(c));
  assert.deepEqual(places, [...places].sort((a, b) => a - b));
  assert.equal(new Set(s).size, 5);
});

test('a character that is not on the flaps is shown in one turn', () => {
  assert.deepEqual(flapSequence('A', 'é', FLAPS), ['é']);
});

test('decoding settles from the leading edge and ends as the text itself', () => {
  const to = 'Waxing gibbous';
  const text = (head) => decodeFrame('Full Moon', to, head).map((c) => c.char).join('');
  assert.equal(text(to.length + 4), to);
  for (let head = 0; head <= to.length + 4; head++) {
    const frame = decodeFrame('Full Moon', to, head);
    assert.equal(frame.length, to.length, 'one cell per final character, so nothing shifts');
    const states = frame.map((c) => c.state);
    assert.ok(!frame.some((c, i) => c.state === 'set' && c.char !== to[i]), 'a set character is final');
    assert.ok(states.filter((s) => s === 'flux').length <= 4);
    assert.equal(frame[6].char, ' ', 'spaces are never scrambled');
  }
});

test('a character in flux keeps its class: digits stay digits, narrow stays narrow', () => {
  for (let head = 1; head < 12; head++) {
    for (const [i, cell] of decodeFrame('', '1234 illi', head).entries()) {
      if (cell.state !== 'flux') continue;
      assert.match(cell.char, i < 4 ? /[0-9]/ : /[ijlrtf]/);
    }
  }
});

test('the height of folded paper is what its angle leaves in view', () => {
  const heights = [40, 40, 40, 30];
  const shut = foldGeometry(0, heights);
  const flat = foldGeometry(1, heights);
  near(shut.angle, 90); near(shut.height, 0); near(shut.shade, 1);
  near(flat.angle, 0); near(flat.height, 150); near(flat.shade, 0);
  const half = foldGeometry(0.5, heights);
  near(half.angle, 60);
  near(half.height, heights.reduce((sum, h) => sum + h * Math.cos((half.angle * Math.PI) / 180), 0));
});

test('nested hinges alternate, so every panel stands at the same angle to the page', () => {
  const { angle, turns } = foldGeometry(0.4, [10, 10, 10, 10, 10]);
  let world = 0;
  turns.forEach((turn, i) => {
    world += turn;
    near(world, i % 2 ? angle : -angle);
  });
});

test('a shut deck steps up behind the front notice; an open one is a list', () => {
  const shut = stackLayout([56, 56, 56, 56], { limit: 3 });
  assert.deepEqual(shut.map((s) => s.y), [0, 10, 20, 20]);
  assert.deepEqual(shut.map((s) => s.opacity), [1, 1, 1, 0]);
  assert.ok(shut[0].scale > shut[1].scale && shut[1].scale > shut[2].scale);
  const open = stackLayout([56, 80, 56], { open: true, gap: 10 });
  assert.deepEqual(open.map((s) => s.y), [0, 66, 156]);
  assert.ok(open.every((s) => s.scale === 1 && s.clip === 0 && s.opacity === 1));
});

test('a tall notice behind a short one does not hang out below it', () => {
  const [, tall] = stackLayout([56, 120], {});
  assert.ok(tall.clip > 0);
  near(120 - tall.clip, 56 / tall.scale);
});

const points = (polygon) => polygon.slice(8, -1).split(',').map((p) => p.trim().split(' ').map(parseFloat));

test('wipe keyframes have equal numbers of points, or a browser would not interpolate them', () => {
  for (const edge of ['ink', 'blinds']) {
    const frames = wipeFrames(edge, { x: 1200, y: 40, width: 1440, height: 900 });
    assert.equal(new Set(frames.map((f) => points(f).length)).size, 1, edge);
    assert.ok(frames.every((f) => !f.includes('NaN')), edge);
  }
});

test('ink starts as a point on the control and ends covering every corner; the seed decides its shape', () => {
  const at = { x: 1200, y: 40, width: 1440, height: 900 };
  const frames = wipeFrames('ink', at);
  assert.ok(points(frames[0]).every(([x, y]) => x === 1200 && y === 40));
  const reach = Math.max(...[[0, 0], [1440, 0], [0, 900], [1440, 900]].map(([x, y]) => Math.hypot(x - at.x, y - at.y)));
  assert.ok(Math.min(...points(frames.at(-1)).map(([x, y]) => Math.hypot(x - at.x, y - at.y))) >= reach);
  assert.deepEqual(frames, wipeFrames('ink', at));
  assert.notDeepEqual(frames, wipeFrames('ink', { ...at, seed: 8 }));
});

test('blinds open first beside the control and meet with no gap', () => {
  const frames = wipeFrames('blinds', { x: 0, y: 450, width: 1000, height: 900, slats: 9 });
  const opening = (frame, i) => { const p = points(frame).slice(i * 4, i * 4 + 4); return p[2][1] - p[0][1]; };
  assert.ok(opening(frames[3], 4) > opening(frames[3], 0));
  assert.ok(points(frames[0]).every(([, y], i, all) => y === all[i - (i % 4)][1]), 'shut slats have no height');
  for (let i = 0; i < 9; i++) assert.ok(opening(frames.at(-1), i) >= 100);
});

/* ── craft.js ────────────────────────────────────────────────────────────── */

test('detents count from the minimum, stay inside the range and carry no floating-point dust', () => {
  assert.equal(detent(3.4, { min: 0, max: 29 }), 3);
  assert.equal(detent(0.30000000000000004, { step: 0.1 }), 0.3);
  assert.equal(detent(7, { min: 1, max: 10, step: 4 }), 9);
  assert.equal(detent(99, { min: 1, max: 10, step: 4 }), 9, 'the last detent inside the range, not the end of it');
  assert.equal(detent(-5, { min: -2, max: 2, step: 0.5 }), -2);
  assert.equal(detent(1e6, {}), 1e6);
});

test('a landing spring keeps the speed of the hand, never overshoots, and stops on the detent', () => {
  for (const [distance, velocity] of [[300, 1800], [-120, -900], [40, 400]]) {
    const spring = landingSpring(distance, velocity);
    const at = (t) => springAt(t, { from: 0, to: distance, velocity, spring });
    near(at(0).velocity, velocity, Math.abs(velocity) * 0.01);
    for (let t = 0; t < 3; t += 0.02) assert.ok(at(t).value * Math.sign(distance) <= Math.abs(distance) + 1e-6, 'overshot');
    near(at(4).value, distance, 0.5);
  }
});

test('a landing that is too slow, or in the wrong direction, uses the ordinary spring', () => {
  assert.equal(landingSpring(100, 5), SPRINGS.swift);
  assert.equal(landingSpring(100, -500), SPRINGS.swift);
  assert.equal(landingSpring(0, 500, SPRINGS.release), SPRINGS.release);
});

test('the safe triangle holds the points on the way to the submenu, in either winding', () => {
  const [apex, top, bottom] = [[0, 50], [100, 0], [100, 200]];
  assert.ok(inTriangle([50, 60], apex, top, bottom));
  assert.ok(inTriangle([50, 60], bottom, top, apex));
  assert.ok(inTriangle(apex, apex, top, bottom), 'its own corner');
  assert.ok(!inTriangle([10, 90], apex, top, bottom), 'straight down is a change of mind');
  assert.ok(!inTriangle([101, 60], apex, top, bottom));
});

test('carousel cards recede evenly on both sides and the front one is untouched', () => {
  const front = depthTransform(0);
  assert.deepEqual([front.x, front.scale, front.dim, front.opacity], [0, 1, 0, 1]);
  for (const d of [0.3, 1, 2]) {
    near(depthTransform(d).x, -depthTransform(-d).x);
    assert.equal(depthTransform(d).scale, depthTransform(-d).scale);
  }
  const [one, two, three] = [1, 2, 3].map(depthTransform);
  assert.ok(two.x - one.x < one.x && three.x - two.x < two.x - one.x, 'steps shrink with distance');
  assert.ok(one.z > two.z && one.dim < two.dim);
  assert.equal(depthTransform(5).opacity, 0);
});

test('dots cover the area they are asked to cover, until they join', () => {
  for (const coverage of [0.1, 0.4, 0.7]) near((Math.PI * dotRadius(coverage, 8) ** 2) / 64, coverage);
  assert.equal(dotRadius(0, 8), 0);
  assert.ok(dotRadius(1, 8) >= (8 * Math.SQRT2) / 2 * 0.97, 'full tone all but closes the gaps between dots');
});

test('the pointer field is 1 at its centre, 0 at its edge and flat at both', () => {
  assert.equal(falloff(0, 100), 1);
  assert.equal(falloff(100, 100), 0);
  assert.equal(falloff(400, 100), 0);
  near(falloff(50, 100), 0.5);
  assert.ok(1 - falloff(1, 100) < 0.001 && falloff(99, 100) < 0.001);
});

/* ── Both: names, size, independence and CSS ─────────────────────────────── */

const PIECES = {
  transitions: ['themeWipe', 'decodeText', 'swapText', 'collapseRemove', 'sharedExpand', 'drawLine', 'foldPanel', 'splitFlap', 'toastStack'],
  craft: ['glideHighlight', 'ruler', 'depthCarousel', 'plush', 'halftone', 'weightField', 'avatarFan', 'safeTriangle', 'liftDrag'],
};
// Classes a page writes itself, as the comments in the CSS say.
const MARKUP = { transitions: [], craft: ['sn-c-plush-body', 'sn-c-submenu'] };

for (const [name, prefix] of [['transitions', 'sn-t-'], ['craft', 'sn-c-']]) {
  const js = asset(`${name}.js`);
  const css = asset(`${name}.css`);
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const script = js.replace(/\/\*[\s\S]*?\*\//g, '');

  test(`${name}.js: every piece is exported under its name`, () => {
    const module = name === 'craft' ? Craft : Transitions;
    for (const piece of PIECES[name]) assert.equal(typeof module[piece], 'function', piece);
  });

  test(`${name}.js: under 14 KB gzipped exactly as shipped, comments included`, () => {
    const size = gzipSync(js.replaceAll('\r\n', '\n'), { level: 9 }).length;
    assert.ok(size < 14000, `${size} bytes`);
  });

  test(`${name}.js: depends on physics.js and feedback.js only`, () => {
    const from = [...js.matchAll(/^import .* from '(.+)';/gm)].map((m) => m[1]);
    assert.deepEqual(from, ['./physics.js', './feedback.js']);
    assert.ok(!/fetch\(|https?:/.test(script));
  });

  test(`${name}.js: nothing animates a blur or filter, and scroll handlers stay passive`, () => {
    assert.ok(!/blur\(/.test(script + code));
    const direct = [...script.matchAll(/\.addEventListener\(([^,]+)/g)].map((m) => m[1]).filter((n) => n !== 'name');
    assert.ok(direct.every((n) => n === "'click'"), 'everything else goes through the passive helper');
  });

  test(`${name}.css: braces balance, it lives in its layer, and its tokens exist`, () => {
    assert.equal((code.match(/\{/g) || []).length, (code.match(/\}/g) || []).length);
    assert.match(code, new RegExp(`@layer sn\\.${name} \\{`));
    const tokens = new Set([...asset('tokens.css').matchAll(/(--sn-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
    const missing = [...code.matchAll(/var\((--sn-(?![ct]-)[a-z0-9-]+)/g)].map((m) => m[1]).filter((t) => !tokens.has(t));
    assert.deepEqual([...new Set(missing)], []);
  });

  test(`${name}.css: tokens carry fallbacks, so it works without tokens.css`, () => {
    const bare = [...code.matchAll(/var\((--sn-(?![ct]-)[a-z0-9-]+)\)/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(bare)], []);
  });

  test(`${name}.css: transitions name cheap properties, nothing eases in, focus stays visible`, () => {
    const allowed = new Set(['opacity', 'scale', 'translate', 'rotate', 'transform', 'color', 'background-color', 'clip-path', 'stroke-dashoffset', 'visibility', 'none']);
    for (const [, value] of code.matchAll(/[\s;{]transition:\s*([^;}]+)/g)) {
      let depth = 0;
      const flat = [...value].filter((c) => { if (c === '(') depth++; const keep = depth === 0; if (c === ')') depth--; return keep; }).join('');
      for (const part of flat.split(',')) assert.ok(allowed.has(part.trim().split(/\s+/)[0]), part.trim());
    }
    assert.ok(!/ease-in(?!-out)|transition:\s*all|outline:\s*(none|0)\b/.test(code));
  });

  test(`${name}.css: hover is for hovering pointers; reduced motion and forced colours are handled`, () => {
    if (code.includes(':hover')) assert.match(code, /\(hover: hover\) and \(pointer: fine\)/);
    assert.match(code, /forced-colors: active/);
    assert.ok(/prefers-reduced-motion/.test(code) || /--sn-motion/.test(code));
  });

  test(`${name}: the script and the stylesheet agree on every class`, () => {
    const pattern = new RegExp(`(?<![-\\w])${prefix}[a-z]+(?:-[a-z]+)*(?!-?[\\w$])`, 'g');
    const written = new Set((script.match(pattern) || []));
    const styled = new Set([...code.matchAll(new RegExp(`\\.(${prefix}[a-z-]+)`, 'g'))].map((m) => m[1]));
    assert.ok(written.size > 8);
    assert.deepEqual([...written].filter((c) => !styled.has(c) && !code.includes(c)), [], 'written, never styled');
    assert.deepEqual([...styled].filter((c) => !script.includes(c) && !MARKUP[name].includes(c)), [], 'styled, never written');
  });
}

console.log(`\n${passed} passed`);
