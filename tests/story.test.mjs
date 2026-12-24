// Run: node tests/story.test.mjs  story.js: holds that hold, a follower that ignores the frame rate, cuts that line up, one line for scroll and film
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Story from '../skills/second-nature/assets/story.js';

const { pace, plan, readingTime, chase, between, align, matchOutline, SEGUES, segue, cameraTrack, parallax, composer, flip, story, frames, wantsStills } = Story;
const FILE = new URL('../skills/second-nature/assets/story.js', import.meta.url);
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
const RAD = Math.PI / 180;
/** What a move does to a point. */
const moved = (m, [x, y]) => { const [c, s] = [Math.cos(m.turn * RAD) * m.scale, Math.sin(m.turn * RAD) * m.scale]; return [m.x + x * c - y * s, m.y + x * s + y * c]; };
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };

/* ── planning ────────────────────────────────────────────────────────────── */

await test('a hold holds: progress does not change across it, and the moves on both sides meet it at rest', () => {
  const p = pace([{ to: 0.5, screens: 1 }, { screens: 0.5 }, { to: 1, screens: 1 }]);
  for (let d = 1; d <= 1.5; d += 0.05) near(p.at(d), 0.5, 1e-12);
  near((p.at(1) - p.at(0.999)) / 0.001, 0, 0.01);
  near((p.at(1.501) - p.at(1.5)) / 0.001, 0, 0.01);
  near(p.at(-3), 0); near(p.at(99), 1);
});

await test('progress never runs backwards and never jumps', () => {
  const p = pace();
  let last = 0;
  for (let d = 0; d <= p.screens; d += 0.001) { const v = p.at(d); assert.ok(v >= last - 1e-12 && v - last < 0.01); last = v; }
  assert.throws(() => pace([{ to: 0.6 }, { to: 0.2 }]), /backwards/);
  assert.throws(() => pace([{ to: 1, screens: 0 }]), /above 0/);
});

const LINE = plan([{ id: 'a', segue: { kind: 'match', screens: 0.5, seconds: 1 } }, { id: 'b', beats: [{ to: 1, screens: 2, seconds: 3 }] }, { id: 'c' }]);

await test('scroll and film are one line: distance to seconds and back again is the same place', () => {
  for (let d = 0; d <= LINE.screens; d += 0.037) near(LINE.screensAt(LINE.secondsAt(d)), d, 1e-9);
  near(LINE.secondsAt(LINE.screens), LINE.seconds);
  let last = -1;
  for (let t = 0; t <= LINE.seconds; t += 0.05) { const d = LINE.screensAt(t); assert.ok(d > last); last = d; }
});

await test('scenes and segues touch: no gap and no overlap from one end to the other', () => {
  const parts = LINE.scenes.flatMap((s, i) => [s, LINE.cuts[i]].filter(Boolean));
  near(parts[0].from, 0);
  parts.slice(1).forEach((q, i) => near(q.from, parts[i].to, 1e-12));
  near(parts.at(-1).to, LINE.screens);
});

await test('the scene changes in the middle of a segue, and only there', () => {
  const c = LINE.cuts[0];
  assert.equal(LINE.at(c.mid - 1e-6).index, 0);
  assert.equal(LINE.at(c.mid + 1e-6).index, 1);
  near(LINE.at(c.mid).q, 0.5);
  assert.equal(LINE.at(c.from - 0.01).cut, null);
});

await test('as stills each scene stands at its hold and there is no segue', () => {
  for (let d = 0; d <= LINE.screens; d += 0.05) {
    const s = LINE.at(d, {}, true);
    assert.equal(s.cut, null);
    near(s.p, LINE.scenes[s.index].rest.p);
  }
});

await test('a scene without a hold still has a place to land', () => {
  near(LINE.scenes[1].rest.at, LINE.scenes[1].from + 1);
  assert.throws(() => plan([]), /no scenes/);
});

await test('reading time grows with the words', () => {
  assert.equal(readingTime('').seconds, 0);
  assert.equal(readingTime('one two  three').words, 3);
  near(readingTime(20).seconds, 6.5);
  assert.ok(readingTime(20).screens > readingTime(10).screens);
});

/* ── following ───────────────────────────────────────────────────────────── */

const ride = (fps, goal, seconds = 1) => { const s = { x: 0, v: 0, goal: 0 }; for (let i = 1; i <= seconds * fps; i++) chase(s, goal(i / fps), 1 / fps, 0.07); return s; };

await test('a steady scroll gives the same place at 30, 60, 120 and 240 frames a second', () => {
  const x = [30, 60, 120, 240].map((f) => ride(f, (t) => t * 2).x);
  x.forEach((v) => near(v, x[0], 1e-12));
});

await test('uneven frames do not matter either', () => {
  const s = { x: 0, v: 0, goal: 0 };
  let t = 0;
  for (const dt of [0.016, 0.04, 0.008, 0.1, 0.001, 0.035, 0.3, 0.5]) { t += dt; chase(s, t * 2, dt, 0.07); }
  near(s.x, ride(60, (q) => q * 2).x, 1e-9);
});

await test('half the gap is closed in `half` seconds, and it never goes past the mark', () => {
  const s = { x: 0, v: 0, goal: 1 };
  chase(s, 1, 0.07, 0.07);
  near(s.x, 0.5, 1e-9);
  for (let i = 0; i < 200; i++) { chase(s, 1, 1 / 60, 0.07); assert.ok(s.x <= 1 + 1e-9); }
  near(s.x, 1, 1e-6); near(s.v, 0, 1e-5);
});

/* ── cuts ────────────────────────────────────────────────────────────────── */

const A = { x: 220, y: -90, r: 60, turn: 10 };
const B = { x: -310, y: 140, r: 210, turn: -25 };

await test('align lays one shape exactly on another: middle, edge and turn', () => {
  const m = align(A, B);
  const at = moved(m, [A.x, A.y]);
  near(at[0], B.x, 1e-9); near(at[1], B.y, 1e-9);
  const edge = (s) => [s.x + Math.cos(s.turn * RAD) * s.r, s.y + Math.sin(s.turn * RAD) * s.r];
  const e = moved(m, edge(A));
  near(e[0], edge(B)[0], 1e-9); near(e[1], edge(B)[1], 1e-9);
});

await test('a match cut falls with both shapes on one spot, moving', () => {
  const o = { w: 1440, h: 900, from: A, to: B };
  const seen = (p) => { const s = segue('match', p, o); assert.notEqual(s.a.show, s.b.show); const [m, q] = s.a.show ? [s.a, A] : [s.b, B]; return [...moved(m, [q.x, q.y]), q.r * m.scale, q.turn + m.turn]; };
  const [before, after] = [seen(0.5 - 1e-7), seen(0.5 + 1e-7)];
  before.forEach((v, i) => near(v, after[i], 1e-3));
  const speed = (p) => Math.hypot(...[0, 1].map((i) => seen(p + 1e-4)[i] - seen(p)[i])) / 1e-4;
  assert.ok(speed(0.52) > 1.3 * speed(0.15), 'fastest near the cut');
  assert.ok(speed(0.0) < 0.02 * speed(0.52), 'starts from rest');
});

await test('every segue begins with only the old scene in full and ends with only the new one', () => {
  const o = { w: 1200, h: 800, from: A, to: B };
  for (const kind of Object.keys(SEGUES)) {
    const own = kind === 'pass' || kind === 'whip' ? { w: 1200, h: 800 } : o;
    const s = segue(kind, 0, own);
    assert.ok(s.a.show && s.a.light === 1, `${kind} starts on a`);
    near(s.a.scale, 1, 1e-9); near(s.a.x, 0, 1e-9); near(s.a.y, 0, 1e-9);
    const e = segue(kind, 1, own);
    assert.ok(e.b.show && e.b.light === 1, `${kind} ends on b`);
    near(e.b.scale, 1, 1e-9); near(e.b.x, 0, 1e-9); near(e.b.y, 0, 1e-9);
  }
  assert.throws(() => segue('fade', 0.5, o), /no such kind/);
});

await test('segues are finite all the way and write into the object they are given', () => {
  const out = { a: {}, b: {} };
  for (const kind of Object.keys(SEGUES)) for (let p = 0; p <= 1.0001; p += 0.01) {
    const s = segue(kind, p, { w: 390, h: 844, ...(kind === 'pass' || kind === 'whip' ? {} : { from: A, to: B }) }, out);
    assert.equal(s, out);
    for (const q of [s.a, s.b]) { assert.ok([q.x, q.y, q.scale, q.turn, q.light].every(Number.isFinite), kind); assert.ok(!/NaN|undefined|Infinity/.test(q.clip), `${kind} ${q.clip}`); }
  }
});

await test('growth is by equal ratios', () => {
  const r = [0, 0.25, 0.5, 0.75, 1].map((p) => between(A, B, p).r);
  r.slice(2).forEach((v, i) => near(v / r[i + 1], r[1] / r[0], 1e-9));
});

await test('an outline ends as the other outline', () => {
  const ring = (n, f) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return [Math.cos(a) * f(a), Math.sin(a) * f(a)]; });
  const [a, b] = [ring(40, () => 1), ring(48, (t) => 1 + 0.2 * Math.cos(4 * t))];
  assert.equal(matchOutline(a, b, 0.5, { points: 36 }).length, 36);
  matchOutline(a, b, 0).forEach(([x, y]) => near(Math.hypot(x, y), 1, 0.01));
  const far = matchOutline(a, b, 1).map(([x, y]) => Math.hypot(x, y));
  assert.ok(Math.max(...far) > 1.15 && Math.min(...far) < 0.85);
});

/* ── camera ──────────────────────────────────────────────────────────────── */

await test('two equal poses are a hold, and zoom goes by equal ratios', () => {
  const c = cameraTrack([{ at: 0, zoom: 1 }, { at: 0.4, zoom: 4, x: 100, ease: (p) => p }, { at: 0.6, zoom: 4, x: 100 }, { at: 1 }]);
  for (const p of [0.4, 0.5, 0.6]) { near(c.at(p).zoom, 4); near(c.at(p).x, 100); }
  near(c.at(0.2).zoom, 2);
  assert.throws(() => cameraTrack([{ at: 0.5 }, { at: 0.2 }]), /rising/);
});

await test('a layer four times as far away moves a quarter as much', () => {
  const eye = { x: 80, y: 0, zoom: 1, turn: 0 };
  near(parallax(eye, 4).x, parallax(eye, 1).x / 4);
  near(parallax({ ...eye, zoom: 2 }, 1).scale, 2);
  assert.ok(parallax({ ...eye, zoom: 2 }, 50).scale < 1.02);
});

await test('many hands, one write', () => {
  let writes = 0;
  const c = composer(() => writes++);
  c.set('scroll', { x: 10, zoom: 2 }); c.set('pointer', { x: -3, zoom: 1.5 });
  const sum = c.write();
  assert.equal(writes, 1); near(sum.x, 7); near(sum.zoom, 3);
  c.remove('pointer'); near(c.write().x, 10);
});

await test('a flip-book shows every page in turn and stays on the ones that are held', () => {
  const seen = Array.from({ length: 100 }, (_, i) => flip(i / 100, 5, { 2: 6 }));
  assert.deepEqual([...new Set(seen)], [0, 1, 2, 3, 4]);
  near(seen.filter((v) => v === 2).length, 60, 1);
  assert.equal(flip(1, 5), 4);
});

/* ── the rest ────────────────────────────────────────────────────────────── */

await test('frames() visits every frame once, evenly', async () => {
  const at = [];
  for await (const f of frames({ duration: 2, seek: (t) => at.push(t) }, { fps: 25 })) assert.equal(f.index, at.length - 1);
  assert.equal(at.length, 50);
  near(at[49], 49 / 25);
});

await test('importing touches no page, and the scroll is never taken: no wheel or touch listener can cancel', () => {
  assert.equal(typeof story, 'function');
  assert.equal(wantsStills(), false);
  const source = readFileSync(FILE, 'utf8');
  assert.equal((source.match(/preventDefault/g) ?? []).length, 1, 'only for arrow keys inside the scene list');
  assert.match(source, /passive: true/);
});

await test('every export is in the header and in types/story.d.ts', () => {
  const source = readFileSync(FILE, 'utf8');
  const types = readFileSync(new URL('../types/story.d.ts', import.meta.url), 'utf8');
  for (const name of Object.keys(Story)) assert.match(types, new RegExp(`export (?:function|const) ${name}\\b`), name);
  for (const name of Object.keys(Story).filter((n) => n !== 'wantsStills')) assert.ok(source.slice(0, source.indexOf('*/')).includes(name), name);
});

await test('it is under 16 KB gzipped, comments and all', () => {
  assert.ok(gzipSync(readFileSync(FILE)).length < 16384);
});

console.log(`\n${passed} passed`);
