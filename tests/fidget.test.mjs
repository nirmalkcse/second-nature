// Run: node tests/fidget.test.mjs   — the maths under the fidget controls
import assert from 'node:assert/strict';
import * as Fidget from '../skills/second-nature/assets/fidget.js';
import { rubberband } from '../skills/second-nature/assets/physics.js';

const {
  angularVelocity, coastVelocity, coastAngle, restAngle, attract, unband, runPitch,
  arrayMove, indexFromOffset, shiftFor, landingOffset,
} = Fidget;

const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

test('the module loads without a DOM and exports every control', () => {
  assert.equal(typeof document, 'undefined', 'this test must run where there is no document');
  for (const name of ['spinnable', 'detentSlider', 'elastic', 'popGrid', 'swipeAction', 'reorderable']) {
    assert.equal(typeof Fidget[name], 'function', name);
  }
});

test('angular velocity: clockwise is positive, in degrees per second', () => {
  // Twelve o'clock to three o'clock (screen y points down) is a quarter turn clockwise, in 100 ms.
  close(angularVelocity([[0, -10, 0], [10, 0, 100]]), 900, 1e-9, 'clockwise');
  close(angularVelocity([[0, -10, 0], [-10, 0, 100]]), -900, 1e-9, 'anticlockwise');
  // Several samples add up: a half turn clockwise in 250 ms.
  close(angularVelocity([[0, -10, 0], [10, 0, 100], [0, 10, 250]]), 720, 1e-9, 'half turn');
  // Around a centre that is not the origin.
  close(angularVelocity([[100, 90, 0], [110, 100, 50]], 100, 100), 1800, 1e-9, 'offset centre');
});

test('angular velocity: the ±180° seam does not jump, and thin data gives zero', () => {
  // Across six o'clock, left to right, is anticlockwise: a small negative turn, not +349°.
  const v = angularVelocity([[-1, 10, 0], [1, 10, 50]]);
  close(v, (-2 * Math.atan(0.1) * 180 / Math.PI / 50) * 1000, 1e-6, 'seam');
  assert.ok(v < 0 && v > -300);
  assert.equal(angularVelocity([]), 0);
  assert.equal(angularVelocity([[0, -10, 0]]), 0);
  assert.equal(angularVelocity([[0, -10, 5], [10, 0, 5]]), 0, 'no time passed');
});

test('coasting: the distance run is velocity ÷ friction', () => {
  close(restAngle(1100, 1.1), 1000, 1e-9, 'velocity ÷ friction');
  assert.equal(restAngle(900, 1.5), 600);
  assert.equal(restAngle(-720, 2), -360);
  assert.equal(restAngle(0, 1.1), 0);
  assert.equal(restAngle(90, 0), Infinity);
  assert.equal(restAngle(-90, 0), -Infinity);
  // The coast approaches that distance and never passes it.
  close(coastAngle(1100, 1.1, 60), 1000, 1e-9, 'after a minute');
  assert.ok(coastAngle(1100, 1.1, 3) < 1000);
  assert.equal(coastAngle(1100, 1.1, 0), 0);
});

test('coasting: speed decays exponentially and the angle is its integral', () => {
  close(coastVelocity(800, 2, 0), 800, 1e-12, 'at release');
  close(coastVelocity(800, 2, Math.LN2 / 2), 400, 1e-9, 'half-life is ln 2 ÷ friction');
  close(coastAngle(800, 2, Math.LN2 / 2), 200, 1e-9, 'half the distance by the half-life');
  // What is left to run from any moment is the speed at that moment ÷ friction.
  const t = 0.7;
  close(coastAngle(800, 2, t) + restAngle(coastVelocity(800, 2, t), 2), restAngle(800, 2), 1e-9, 'distance is conserved');
  // Numerical derivative of the angle is the velocity.
  const h = 1e-6;
  close((coastAngle(800, 2, t + h) - coastAngle(800, 2, t - h)) / (2 * h), coastVelocity(800, 2, t), 1e-4, 'd(angle)/dt');
  // No friction: it turns at a constant rate.
  assert.equal(coastAngle(90, 0, 2), 180);
});

test('attract: untouched outside the capture radius, drawn toward the step inside', () => {
  assert.equal(attract(0.5, 1, 0.2, 0.6), 0.5);
  assert.equal(attract(3.7, 1, 0.2, 0.6), 3.7);
  assert.equal(attract(1.2, 1, 0.2, 0.5), 1.2, 'continuous at the radius');
  assert.equal(attract(2, 1, 0.2, 0.5), 2, 'a step stays a step');
  close(attract(1.1, 1, 0.2, 0.5), 1.075, 1e-12, 'above the step');
  close(attract(0.9, 1, 0.2, 0.5), 0.925, 1e-12, 'below the step');
  // Stronger pull, closer to the step; no pull, no change.
  assert.ok(Math.abs(attract(1.1, 1, 0.2, 0.9) - 1) < Math.abs(attract(1.1, 1, 0.2, 0.3) - 1));
  assert.equal(attract(1.1, 1, 0.2, 0), 1.1);
  // Steps measured from an origin, and degenerate arguments.
  close(attract(13.4, 5, 1, 0.5, 3), 13 + 0.4 * (1 - 0.5 * 0.6), 1e-12, 'origin');
  assert.equal(attract(1.1, 0, 0.2), 1.1);
  assert.equal(attract(1.1, 1, 0), 1.1);
});

test('attract: never jumps and never moves backwards', () => {
  let previous = -Infinity;
  for (let i = 0; i <= 3000; i++) {
    const v = i / 1000;
    const out = attract(v, 1, 0.3, 0.6);
    assert.ok(out > previous, `monotonic at ${v}`);
    // Leaving a step it catches up with the hand, at most (1 + strength) times as fast.
    assert.ok(out - previous <= 0.001 * 1.6 + 1e-9 || previous === -Infinity, `no jump at ${v}`);
    assert.ok(Math.abs(out - Math.round(v)) <= Math.abs(v - Math.round(v)) + 1e-12, `never further from the step at ${v}`);
    previous = out;
  }
  // A radius wider than half a step is capped there, so two steps never fight over a value.
  assert.equal(attract(1.5, 1, 5, 0.6), 1.5);
});

test('unband is the inverse of the rubber band', () => {
  for (const x of [1, 40, 156, 600]) close(unband(rubberband(x, 160), 160), x, 1e-9, `finger at ${x}`);
  close(unband(rubberband(-90, 320), 320), -90, 1e-9, 'signed');
  close(unband(rubberband(75, 120, 0.8), 120, 0.8), 75, 1e-9, 'other coefficients');
  assert.equal(unband(0, 160), 0);
  assert.ok(Number.isFinite(unband(160, 160)), 'at the ceiling it stays finite');
});

test('run pitch: starts at unison, a semitone a pop, capped at an octave', () => {
  assert.equal(runPitch(0), 1);
  close(runPitch(1), 2 ** (1 / 12), 1e-12, 'one semitone');
  close(runPitch(12), 2, 1e-12, 'an octave');
  assert.equal(runPitch(40), runPitch(12), 'capped');
  assert.equal(runPitch(-3), 1);
  close(runPitch(4, 0.5), 2 ** (2 / 12), 1e-12, 'half-semitone steps');
  assert.equal(runPitch(9, 1, 5), runPitch(5), 'a lower cap');
  for (let i = 1; i <= 12; i++) assert.ok(runPitch(i) > runPitch(i - 1));
});

test('array move: returns a new array and leaves the original alone', () => {
  const list = ['a', 'b', 'c', 'd'];
  assert.deepEqual(arrayMove(list, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(arrayMove(list, 3, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(arrayMove(list, 1, 1), list);
  assert.deepEqual(arrayMove(list, 0, 3), ['b', 'c', 'd', 'a']);
  assert.deepEqual(list, ['a', 'b', 'c', 'd']);
  assert.notEqual(arrayMove(list, 1, 1), list);
  assert.deepEqual(arrayMove(list, -4, 99), ['b', 'c', 'd', 'a'], 'indices are clamped');
  assert.deepEqual(arrayMove([], 0, 1), []);
});

test('reorder index: a neighbour gives way when the leading edge passes its midpoint', () => {
  const sizes = [40, 40, 40, 40];
  assert.equal(indexFromOffset(1, 0, sizes), 1);
  assert.equal(indexFromOffset(1, 19, sizes), 1);
  assert.equal(indexFromOffset(1, 20, sizes), 1, 'exactly on the midpoint is not past it');
  assert.equal(indexFromOffset(1, 21, sizes), 2);
  assert.equal(indexFromOffset(1, 61, sizes), 3);
  assert.equal(indexFromOffset(1, -19, sizes), 1);
  assert.equal(indexFromOffset(1, -21, sizes), 0);
  // With a gap the edge has further to go.
  assert.equal(indexFromOffset(0, 27, sizes, 8), 0);
  assert.equal(indexFromOffset(0, 29, sizes, 8), 1);
  // Uneven heights: the midpoint of the tall neighbour is what counts.
  assert.equal(indexFromOffset(0, 49, [40, 100, 40]), 0);
  assert.equal(indexFromOffset(0, 51, [40, 100, 40]), 1);
});

test('reorder index: stays inside the list at both ends', () => {
  const sizes = [40, 40, 40, 40];
  assert.equal(indexFromOffset(0, -500, sizes), 0);
  assert.equal(indexFromOffset(3, 500, sizes), 3);
  assert.equal(indexFromOffset(1, 5000, sizes), 3);
  assert.equal(indexFromOffset(2, -5000, sizes), 0);
  assert.equal(indexFromOffset(0, 0, [40]), 0);
  assert.equal(indexFromOffset(0, 300, [40]), 0);
});

test('neighbours step aside by one span, and only those between the two slots', () => {
  const span = 48;
  // Item 1 held over slot 3: items 2 and 3 move up; the rest stay.
  assert.deepEqual([0, 2, 3, 4].map((i) => shiftFor(i, 1, 3, span)), [0, -span, -span, 0]);
  // Item 3 held over slot 0: items 0, 1 and 2 move down.
  assert.deepEqual([0, 1, 2, 4].map((i) => shiftFor(i, 3, 0, span)), [span, span, span, 0]);
  assert.deepEqual([0, 1, 3].map((i) => shiftFor(i, 2, 2, span)), [0, 0, 0]);
});

test('landing offset puts the item exactly in the gap its neighbours left', () => {
  assert.equal(landingOffset(1, 3, [40, 40, 40, 40], 8), 96);
  assert.equal(landingOffset(3, 0, [40, 40, 40, 40], 8), -144);
  assert.equal(landingOffset(2, 2, [40, 40, 40, 40], 8), 0);
  assert.equal(landingOffset(0, 2, [40, 100, 60]), 160, 'uneven heights');
  // Dragging to the landing offset selects that slot, for every pair of slots.
  const sizes = [30, 80, 44, 44, 120];
  for (let from = 0; from < sizes.length; from++) {
    for (let to = 0; to < sizes.length; to++) {
      assert.equal(indexFromOffset(from, landingOffset(from, to, sizes, 6), sizes, 6), to, `${from} → ${to}`);
    }
  }
});

console.log(`\n${passed} passed`);
