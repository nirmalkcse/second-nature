// Run: node tests/scroll.test.mjs   — virtual-list window maths, anchoring, snapping, pull, frame statistics
import assert from 'node:assert/strict';
import {
  fixedWindow, prefixSums, indexAt, variableWindow, SizeCache, anchorShift, revealOffset, nearestIndex, collapseProgress,
  settleTarget, pullDistance, REFRESH_RATES, nominalRate, frameStats, readScrollRecord,
} from '../skills/second-nature/assets/scroll.js';

const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

test('fixed window: the rows in view, plus overscan, clamped at both ends', () => {
  assert.deepEqual(fixedWindow({ scrollTop: 1000, viewport: 400, itemSize: 40, count: 10000, overscan: 5 }), { start: 20, end: 40, first: 25, last: 34, offset: 800, total: 400000 });
  const top = fixedWindow({ scrollTop: 0, viewport: 400, itemSize: 40, count: 10000, overscan: 5 });
  assert.deepEqual([top.start, top.first, top.last, top.end], [0, 0, 9, 15]);
  const bottom = fixedWindow({ scrollTop: 399600, viewport: 400, itemSize: 40, count: 10000, overscan: 5 });
  assert.deepEqual([bottom.first, bottom.last, bottom.end], [9990, 9999, 10000]);
  const past = fixedWindow({ scrollTop: 1e9, viewport: 400, itemSize: 40, count: 10000 });
  assert.equal(past.last, 9999, 'a scrollTop past the end (an overscroll bounce) still draws the last rows');
  const partial = fixedWindow({ scrollTop: 10, viewport: 100, itemSize: 40, count: 100, overscan: 0 });
  assert.deepEqual([partial.first, partial.last], [0, 2], 'a row cut by the bottom edge counts as visible');
  assert.deepEqual(fixedWindow({ scrollTop: 0, viewport: 400, itemSize: 40, count: 3 }).end, 3, 'short list');
  assert.equal(fixedWindow({ scrollTop: 0, viewport: 400, itemSize: 40, count: 0 }).end, 0, 'empty list');
});

test('fixed window: draws a bounded number of rows anywhere in 10,000', () => {
  for (let top = 0; top < 400000; top += 777) {
    const w = fixedWindow({ scrollTop: top, viewport: 640, itemSize: 40, count: 10000, overscan: 6 });
    assert.ok(w.end - w.start <= Math.ceil(640 / 40) + 1 + 12, `${top}: ${w.end - w.start} rows`);
    assert.ok(w.first * 40 <= top && (w.last + 1) * 40 >= Math.min(top + 640, 400000), `${top}: covers the viewport`);
  }
});

test('offsets and binary search', () => {
  const o = prefixSums([10, 20, 30]);
  assert.deepEqual([...o], [0, 10, 30, 60]);
  assert.deepEqual([0, 9.9, 10, 29.9, 30, 59, 60, 999].map((y) => indexAt(o, y)), [0, 0, 1, 1, 2, 2, 2, 2]);
  assert.equal(indexAt(prefixSums([]), 5), 0);
});

test('variable window equals the fixed window when every row is the same height', () => {
  const offsets = prefixSums(new Array(5000).fill(36));
  for (const scrollTop of [0, 17, 3600, 99999, 179640, 1e7]) {
    const a = fixedWindow({ scrollTop, viewport: 500, itemSize: 36, count: 5000, overscan: 4 });
    const b = variableWindow({ scrollTop, viewport: 500, offsets, overscan: 4 });
    assert.deepEqual(b, a, `scrollTop ${scrollTop}`);
  }
});

test('variable window with mixed heights covers the viewport exactly', () => {
  const sizes = Array.from({ length: 2000 }, (_, i) => 30 + ((i * 37) % 90));
  const offsets = prefixSums(sizes);
  for (let top = 0; top < offsets[2000] - 700; top += 911) {
    const w = variableWindow({ scrollTop: top, viewport: 700, offsets, overscan: 0 });
    assert.ok(offsets[w.first] <= top && offsets[w.first + 1] > top, `first row holds the top edge at ${top}`);
    assert.ok(offsets[w.last] < top + 700 && offsets[w.last + 1] >= top + 700, `last row holds the bottom edge at ${top}`);
  }
});

test('size cache: estimates, measurements, deltas, resize', () => {
  const c = new SizeCache(4, 50);
  assert.equal(c.total, 200);
  assert.equal(c.set(1, 80), 30);
  assert.equal(c.set(1, 80.2), 0, 'sub-pixel noise is not a change');
  assert.deepEqual([...c.offsets], [0, 50, 130, 180, 230]);
  c.resize(6);
  assert.equal(c.total, 330);
  assert.equal(c.get(1), 80, 'known heights survive a resize');
  c.resize(2);
  assert.equal(c.total, 130);
});

test('anchoring: only changes above the anchor move the scroll position', () => {
  assert.equal(anchorShift([[2, 20], [7, -4], [30, 10]], 10), 16);
  assert.equal(anchorShift([[10, 50]], 10), 0, 'the anchor row itself growing pushes content below it, not above');
  assert.equal(anchorShift([], 3), 0);
  // The anchor row's top stays put on screen after the shift.
  const c = new SizeCache(100, 40);
  const scrollTop = 2000; // row 50 at the top
  const before = c.offsets[50] - scrollTop;
  const changes = [[3, c.set(3, 90)], [20, c.set(20, 12)], [70, c.set(70, 200)]];
  const after = c.offsets[50] - (scrollTop + anchorShift(changes, 50));
  assert.equal(after, before);
});

test('reveal: scroll only as far as needed', () => {
  assert.equal(revealOffset(400, 40, 0, 300), 140, 'below: bottom edge to bottom');
  assert.equal(revealOffset(100, 40, 300, 300), 100, 'above: top edge to top');
  assert.equal(revealOffset(350, 40, 300, 300), null, 'already in view');
  assert.equal(revealOffset(1000, 40, 0, 300, 'center'), 870);
  assert.equal(revealOffset(1000, 40, 0, 300, 'start'), 1000);
});

test('snapping, collapse and settling', () => {
  assert.equal(nearestIndex([-320, 0, 320, 640], 30), 1);
  assert.equal(nearestIndex([0, 320, 640], 500), 2);
  assert.deepEqual([-10, 0, 26, 52, 400].map((y) => collapseProgress(y, 52)), [0, 0, 0.5, 1, 1]);
  assert.equal(settleTarget(20, 52), 0);
  assert.equal(settleTarget(30, 52), 52);
  assert.equal(settleTarget(0, 52), null);
  assert.equal(settleTarget(52, 52), null);
  assert.equal(settleTarget(300, 52), null);
});

test('pull: 1:1 to the threshold, then resisting, never past threshold + range', () => {
  assert.equal(pullDistance(-20, 64), 0);
  assert.equal(pullDistance(40, 64), 40);
  assert.equal(pullDistance(64, 64), 64);
  let previous = 0;
  for (let dy = 0; dy <= 2000; dy += 5) {
    const p = pullDistance(dy, 64);
    assert.ok(p >= previous, 'monotonic');
    assert.ok(p < 64 + 128, 'bounded');
    previous = p;
  }
  close(pullDistance(64.001, 64), 64, 0.01, 'continuous at the threshold');
  assert.ok(pullDistance(200, 64) < 200 * 0.6, 'a long pull shows much less than the finger travelled');
});

test('refresh rate from a frame interval', () => {
  assert.deepEqual([16.67, 16.9, 8.33, 11.11, 6.94, 41.67, 33.4, 4.17].map(nominalRate), [60, 60, 120, 90, 144, 24, 30, 240]);
  assert.equal(nominalRate(12.5), 80, 'a rate more than 4% from any common one is reported as measured');
  assert.equal(nominalRate(0), 0);
  assert.ok(REFRESH_RATES.includes(120) && Object.isFrozen(REFRESH_RATES));
});

test('frame statistics: late and dropped frames against the display budget', () => {
  const smooth = frameStats(new Array(120).fill(8.33));
  assert.equal(smooth.hz, 120);
  assert.equal(smooth.late, 0);
  assert.equal(smooth.dropped, 0);
  close(smooth.fps, 120, 0.2, 'fps');
  const hitch = frameStats([8.3, 8.4, 8.3, 25, 8.3]);
  assert.equal(hitch.hz, 120, 'the median ignores the hitch');
  assert.equal(hitch.late, 1);
  assert.equal(hitch.dropped, 2, '25 ms is three refreshes at 120 Hz, two of them missed');
  assert.equal(hitch.worstMs, 25);
  const sixty = frameStats([...new Array(58).fill(16.7), 50, 16.7]);
  assert.equal(sixty.hz, 60);
  assert.equal(sixty.dropped, 2);
  assert.deepEqual(frameStats([]).frames, 0);
});

test('saved scroll records are checked before use', () => {
  assert.deepEqual(readScrollRecord('{"top":1200,"left":0}'), { top: 1200, left: 0 });
  assert.deepEqual(readScrollRecord('{"top":1200,"left":0,"index":30,"offset":12}'), { top: 1200, left: 0, index: 30, offset: 12 });
  for (const bad of [null, '', 'nope', '{"top":"1"}', '{"top":1}', '[]']) assert.equal(readScrollRecord(bad), null, String(bad));
});

console.log(`\n${passed} passed`);
