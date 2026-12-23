// Run: node tests/rig.test.mjs  rig.js: bones, solvers, skin, steps, states and life, without a browser
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as Rig from '../skills/second-nature/assets/rig.js';
import { springAt, springFromBounce } from '../skills/second-nature/assets/physics.js';

const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
const dist = (p, i, j) => Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2]);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const TAU = Math.PI * 2;

/* ── Small maths ─────────────────────────────────────────────────────────── */

test('a spring step agrees with physics.js at every bounce, and does not depend on the frame rate', () => {
  for (const bounce of [-0.4, 0, 0.3]) {
    const s = [0, 40], once = [0, 40];
    for (let i = 0; i < 30; i++) Rig.springStep(s, 0, 100, 1 / 90, 0.5, bounce);
    Rig.springStep(once, 0, 100, 1 / 3, 0.5, bounce);
    const exact = springAt(1 / 3, { from: 0, to: 100, velocity: 40, spring: springFromBounce(0.5, bounce) });
    near(s[0], exact.value, 1e-6); near(once[0], exact.value, 1e-6); near(s[1], exact.velocity, 1e-4);
  }
});

test('damping halves the distance every half-life, in one frame or in fifty', () => {
  near(Rig.damp(0, 100, 0.2, 0.2), 50);
  let x = 0;
  for (let i = 0; i < 50; i++) x = Rig.damp(x, 100, 0.2, 0.2 / 50);
  near(x, 50, 1e-9);
});

test('angles and quaternions take the short way, including the awkward half turn', () => {
  near(Rig.lerpAngle(3, -3, 0.5), Math.PI, 1e-9);
  const q = Rig.quatBetween([], 1, 0, 0, -1, 0, 0), v = Rig.quatRotate([], q, 1, 0, 0);
  near(v[0], -1); near(v[1], 0); near(v[2], 0);
  const a = Rig.quatAxis([], 0.2), b = Rig.quatAxis([], 1).map((n) => -n), m = Rig.quatSlerp([], a, b, 0.5);
  near(2 * Math.atan2(m[2], m[3]), 0.6, 1e-9);
});

/* ── Bones ───────────────────────────────────────────────────────────────── */

const arm = () => Rig.createSkeleton([{ name: 'upper', at: [10, 5, 0] }, { name: 'lower', parent: 'upper', at: [4, 0, 0] }, { name: 'hand', parent: 'lower', at: [3, 0, 0] }]);

test('forward kinematics: a turn at the shoulder carries the hand', () => {
  const s = arm().turn('upper', Math.PI / 2).turn('lower', -Math.PI / 2).update();
  const h = s.index('hand') * 3;
  near(s.worldPos[h], 13); near(s.worldPos[h + 1], 9);
});

test('a child listed before its parent, or a name that is not there, is an error with the name in it', () => {
  assert.throws(() => Rig.createSkeleton([{ name: 'a' }, { name: 'c', parent: 'b' }]), /"b"/);
  assert.throws(() => arm().turn('elbow', 1), /elbow/);
});

test('aiming bones at solved points puts the hand on the target', () => {
  const s = arm(), out = [], target = [12, 10.5, 1];
  Rig.twoBone(out, [10, 5, 0], target, 4, 3, [0, 20, 0], { soft: 0 });
  s.aim('upper', out[0], out[1], out[2]).aim('lower', out[3], out[4], out[5]);
  const h = s.index('hand') * 3;
  target.forEach((v, c) => near(s.worldPos[h + c], v, 1e-6));
});

/* ── Solvers ─────────────────────────────────────────────────────────────── */

test('two bones keep their lengths, reach the target and bend toward the pole', () => {
  for (const pole of [[0, 9, 0], [0, -9, 0], [3, 1, 9]]) {
    const o = [];
    const short = Rig.twoBone(o, [0, 0, 0], [6, 1, 2], 5, 4, pole, { soft: 0 });
    near(short, 0, 1e-9); near(Math.hypot(o[0], o[1], o[2]), 5, 1e-9); near(Math.hypot(o[3] - o[0], o[4] - o[1], o[5] - o[2]), 4, 1e-9);
    near(o[3], 6, 1e-9); near(o[4], 1, 1e-9);
    assert.ok(o[0] * pole[0] + o[1] * pole[1] + o[2] * pole[2] > 0);
  }
});

test('soft reach: the knee never snaps as the target leaves range', () => {
  const bend = (d, soft) => { const o = []; Rig.twoBone(o, [0, 0, 0], [d, 0, 0], 5, 5, [0, 9, 0], { soft }); return Math.acos(Math.min(1, o[0] / 5)); };
  const worst = (soft) => { let w = 0; for (let d = 8; d < 12; d += 0.01) w = Math.max(w, Math.abs(bend(d + 0.01, soft) - bend(d, soft))); return w; };
  assert.ok(worst(0) > 0.04, 'a hard limb pops');
  assert.ok(worst(0.08) < 0.0125, `a soft one moves evenly: ${worst(0.08)}`);
  near(Rig.reach(5, 10, 1), 5);
  assert.ok(Rig.reach(50, 10, 1) < 10 + 1e-9);
});

test('a chain reaches its target, keeps its lengths, and points at what it cannot reach', () => {
  const lengths = [3, 3, 3, 3], start = () => Float64Array.from([0, 0, 0, 2, 2.2, 0, 4, 0, 0, 6, 2.2, 0, 8, 0, 0]);
  const p = start();
  assert.ok(Rig.fabrik(p, lengths, [5, 6, 2], { tolerance: 1e-4, iterations: 60 }) < 1e-3);
  lengths.forEach((l, i) => near(dist(p, i, i + 1), l, 1e-9));
  const far = start();
  Rig.fabrik(far, lengths, [100, 0, 0], { iterations: 40 });
  near(far[12], 12, 0.05); near(p[0], 0);
});

test('joint limits hold, signed and flat or as a cone', () => {
  const lengths = Array(6).fill(2), p = Float64Array.from({ length: 21 }, (_, i) => (i % 3 === 0 ? (i / 3) * 2 : i % 3 === 1 ? Math.sin(i) * 0.1 : 0));
  Rig.fabrik(p, lengths, [1, 5, 0], { limits: lengths.map(() => [-0.1, 0.9]), base: [1, 0, 0], iterations: 40 });
  for (let i = 1; i < 6; i++) {
    const a = Math.atan2(p[i * 3 + 1] - p[i * 3 - 2], p[i * 3] - p[i * 3 - 3]), b = Math.atan2(p[i * 3 + 4] - p[i * 3 + 1], p[i * 3 + 3] - p[i * 3]), turn = Rig.lerpAngle(0, b - a, 1);
    assert.ok(turn > -0.1001 && turn < 0.9001, `joint ${i} bends ${turn}`);
  }
  const c = Float64Array.from([0, 0, 0, 2, 0, 0, 4, 0, 0, 6, 0, 0]);
  Rig.fabrik(c, [2, 2, 2], [0, 0, 5], { limits: [0.4, 0.4, 0.4], base: [1, 0, 0], iterations: 40 });
  for (let i = 1; i < 3; i++) { let d = 0; for (let k = 0; k < 3; k++) d += (c[i * 3 + k] - c[i * 3 - 3 + k]) * (c[i * 3 + 3 + k] - c[i * 3 + k]); assert.ok(Math.acos(d / 4) < 0.4001); }
});

test('blending keyed and solved chains keeps every bone its length', () => {
  const a = [0, 0, 0, 3, 0, 0, 6, 0, 0], b = [0, 0, 0, 0, 3, 0, 0, 3, 3];
  for (const w of [0, 0.3, 0.5, 1]) { const o = Rig.blendChain([], a, b, w); near(dist(o, 0, 1), 3, 1e-9); near(dist(o, 1, 2), 3, 1e-9); }
  Rig.blendChain([], a, b, 1).forEach((v, i) => near(v, b[i], 1e-9));
});

/* ── Looking and holding ─────────────────────────────────────────────────── */

test('a look: the eyes go first, the head follows, and the eyes come back to centre', () => {
  const look = Rig.createLook();
  for (let i = 0; i < 12; i++) look.step(1 / 60, 0.8);
  assert.ok(look.out[0] > look.out[1], 'eyes lead');
  for (let i = 0; i < 240; i++) look.step(1 / 60, 0.8);
  near(look.out[0] + look.out[1] + look.out[2], 0.8, 1e-3);
  assert.ok(look.out[1] > look.out[0]);
  for (let i = 0; i < 400; i++) look.step(1 / 60, 9);
  near(look.out[0] + look.out[1] + look.out[2], 2.1, 1e-3);
});

test('a held head is perfectly still in space, then moves in one quick go', () => {
  const hold = Rig.createHold({ reach: 30, thrust: 0.2 });
  let still = 0, moves = 0, x = 0, was = null, n = 0;
  for (let i = 0; i < 1200; i++) {
    x += 0.5;
    const p = hold.step(1 / 120, x, 100)[0];
    if (was !== null) { if (p === was) still++; else moves++; }
    was = p; n++;
    assert.ok(Math.abs(p - x) < 45);
  }
  assert.ok(still / n > 0.6, `${still} of ${n} still`);
  assert.ok(moves > 100);
});

/* ── Controls and shapes ─────────────────────────────────────────────────── */

test('a driven key passes through its keys and never beyond them', () => {
  const f = Rig.driven([[0, 0], [0.4, 10], [0.6, 10], [1, 2]]);
  near(f(0), 0); near(f(0.4), 10); near(f(1), 2); near(f(-3), 0); near(f(9), 2);
  for (let i = 0; i <= 100; i++) assert.ok(f(i / 100) <= 10 + 1e-9 && f(i / 100) >= -1e-9);
});

test('controls stay in range and add up on the channels they share', () => {
  const c = Rig.createControls({ crouch: { drives: { hip: [[0, 0], [1, -40]], lean: [[0, 0], [1, 0.3]] } }, breath: { min: -1, max: 1, drives: { hip: [[-1, -2], [1, 2]] } } }, { hip: 200 });
  c.set('crouch', 4).set('breath', 1).solve();
  near(c.out.hip, 162); near(c.out.lean, 0.3);
  assert.throws(() => c.set('jump', 1), /jump/);
});

test('shapes: a corrective is the finished look, an in-between peaks half way, a group is held back', () => {
  const s = Rig.createShapes([0, 0, 0], { smile: [1, 0, 0], jaw: [0, 1, 0], frown: [-1, 0, 0] }, {
    correctives: [{ shape: [2, 2, 5], when: { smile: 1, jaw: 1 } }, { shape: [0, 0.5, 9], when: { jaw: 0.5 } }],
    limits: [{ of: ['smile', 'frown'], max: 1 }],
  });
  const at = (w) => [...s.apply([], w)].map((v) => +v.toFixed(6));
  assert.deepEqual(at({ smile: 1, jaw: 1 }), [2, 2, 5]);
  assert.deepEqual(at({ jaw: 1 }), [0, 1, 0]);
  assert.deepEqual(at({ jaw: 0.5 }), [0, 0.5, 9]);
  assert.deepEqual(at({ smile: 1, frown: 1 }), [0, 0, 0]);
  assert.throws(() => Rig.createShapes([0], { a: [1, 2] }), /"a" has 2/);
});

test('a path goes to numbers and back', () => {
  const d = 'M10-5C.5 1e1,3,4 5,6Z', v = Rig.pathValues(d);
  assert.deepEqual([...v], [10, -5, 0.5, 10, 3, 4, 5, 6]);
  assert.deepEqual([...Rig.pathValues(Rig.pathString(d, v))], [...v]);
  assert.match(Rig.pathString(d, v), /^M 10 -5C/);
});

/* ── Poses ───────────────────────────────────────────────────────────────── */

test('an additive pose laid over its own reference gives the pose back', () => {
  const ref = [...Rig.quatAxis([], 0.4), ...Rig.quatAxis([], -1, 1, 0, 0)], pose = [...Rig.quatAxis([], 1.1), ...Rig.quatAxis([], 0.2, 0, 1, 0)];
  const back = Rig.addPose([], ref, Rig.diffPose([], pose, ref), 1);
  back.forEach((v, i) => near(Math.abs(v), Math.abs(pose[i]), 1e-9));
  Rig.blendPose([], ref, pose, 1, [0, 1]).slice(0, 4).forEach((v, i) => near(v, ref[i], 1e-9));
});

test('retargeting: turns are copied, travel is scaled, and the foot lands where the source foot is', () => {
  const leg = (k, lean) => Rig.createSkeleton([{ name: 'hips', at: [0, 10 * k, 0] }, { name: 'thigh', parent: 'hips', at: [0, 0, 0], turn: -Math.PI / 2 + lean }, { name: 'shin', parent: 'thigh', at: [5 * k, 0, 0], turn: -2 * lean }, { name: 'foot', parent: 'shin', at: [5 * k, 0, 0] }]);
  const a = leg(1, 0.3), b = leg(2, 0.5);
  const go = Rig.createRetarget(a, b, { root: 'hips', legs: [{ from: 'foot', upper: 'thigh', lower: 'shin', foot: 'foot', pole: [1, 0, 0] }] });
  near(go.scale, 2);
  a.pos[0] = 1; a.pos[1] = 9; a.turn('thigh', -1.2); a.turn('shin', -0.8); a.update();
  go.apply();
  const f = a.index('foot') * 3;
  near(b.worldPos[0], 2);
  near(b.worldPos[f], a.worldPos[f] * 2, 0.35); near(b.worldPos[f + 1], a.worldPos[f + 1] * 2, 0.35);
});

/* ── Spring bones ────────────────────────────────────────────────────────── */

test('a strand trails, keeps its lengths, comes to rest on its pose, and runs alike at 60 and 144 Hz', () => {
  const rest = (x) => [x, 0, 0, x, -10, 0, x, -20, 0, x, -30, 0];
  const run = (hz) => {
    const s = Rig.createStrand({ points: rest(0) });
    let lag = 0;
    for (let i = 1; i <= hz; i++) { s.step(1 / hz, rest(Math.min(1, i / hz / 0.25) * 60)); lag = Math.max(lag, Math.min(1, i / hz / 0.25) * 60 - s.points[9]); }
    for (let i = 0; i < 3; i++) near(dist(s.points, i, i + 1), 10, 1e-6);
    for (let i = 0; i < hz * 4; i++) s.step(1 / hz, rest(60));
    near(s.points[9], 60, 0.05);
    return lag;
  };
  const a = run(60), b = run(144);
  assert.ok(a > 4, `the tip lags: ${a}`);
  near(a, b, a * 0.12);
});

test('a strand does not pass through a sphere', () => {
  const rest = [0, 0, 0, 0, -10, 0, 0, -20, 0], s = Rig.createStrand({ points: rest, colliders: [[1, -20, 0, 6]] });
  for (let i = 0; i < 200; i++) s.step(1 / 60, rest);
  assert.ok(Math.hypot(s.points[6] - 1, s.points[7] + 20) > 5.5);
});

/* ── Walking ─────────────────────────────────────────────────────────────── */

const walk = (gait, seconds, body, change = () => {}) => {
  const b = { x: 0, z: 0, heading: 0, speed: 0, turning: 0, ...body }, h = 1 / 120;
  gait.set(b.x, b.z, b.heading);
  let slid = 0, floating = 0, most = 0, steps = 0; const speeds = [];
  for (let i = 0; i < seconds * 120; i++) {
    const was = gait.feet.map((f) => ({ ...f }));
    change(b, i * h);
    b.heading += b.turning * h; b.x += Math.cos(b.heading) * b.speed * h; b.z += Math.sin(b.heading) * b.speed * h;
    gait.step(h, b);
    gait.feet.forEach((f, k) => {
      if (was[k].down && f.down) slid = Math.max(slid, Math.hypot(f.x - was[k].x, f.z - was[k].z));
      if (!was[k].down && f.down) steps++;
      const v = (f.x - was[k].x) / h;
      if (speeds[k] !== undefined) most = Math.max(most, Math.abs(v - speeds[k]));
      speeds[k] = v;
    });
    if (gait.feet.every((f) => !f.down)) floating++;
  }
  return { slid, floating, most, steps, b };
};
const biped = () => Rig.createGait({ legs: [{ home: [0, -10], offset: 0 }, { home: [0, 10], offset: 0.5 }], stride: 120, duty: 0.7 });

test('a planted foot does not move at all: starting, turning, changing speed, stopping', () => {
  const g = biped();
  const r = walk(g, 12, {}, (b, t) => { b.speed = t < 1 ? 0 : t < 5 ? 80 : t < 8 ? 30 + 20 * Math.sin(t * 3) : 0; b.turning = t > 4 && t < 6 ? 0.8 : 0; });
  assert.equal(r.slid, 0);
  assert.equal(r.floating, 0);
  assert.ok(r.steps >= 6, `${r.steps} steps`);
  assert.ok(!g.airborne, 'it ends standing');
  for (const f of g.feet) assert.ok(Math.hypot(f.x - r.b.x, f.z - r.b.z) < 32, 'and with its feet under it');
});

test('a foot in the air never jumps when the body changes its mind', () => {
  const g = biped();
  const r = walk(g, 8, { speed: 60 }, (b, t) => { if (t > 3) b.speed = -60; });
  assert.ok(r.most < 110, `speed changes by ${r.most} in a step of 1/120 s`);
});

test('four legs walk with three feet down, and trot in pairs', () => {
  const homes = [[-40, -10], [40, -10], [-40, 10], [40, 10]];
  const make = (name, duty) => Rig.createGait({ legs: homes.map((home, i) => ({ home, offset: Rig.GAITS[name][i] })), stride: 100, duty });
  const w = make('walk', 0.78);
  let fewest = 4;
  const r = walk(w, 8, { speed: 50 }, () => { fewest = Math.min(fewest, w.feet.filter((f) => f.down).length); });
  assert.equal(fewest, 3); assert.equal(r.slid, 0); assert.ok(r.steps > 12);
  const t = make('trot', 0.55);
  let pairs = 0;
  walk(t, 6, { speed: 120 }, () => { const u = t.feet.map((f) => !f.down); if ((u[0] && u[3]) || (u[1] && u[2])) pairs++; });
  assert.ok(pairs > 100, `${pairs}`);
});

test('a foot goes up before it goes over', () => {
  near(Rig.swingPath([], 0)[1], 0); near(Rig.swingPath([], 1)[0], 1); near(Rig.swingPath([], 1)[1], 0);
  const [over, up] = Rig.swingPath([], 0.2);
  assert.ok(over < 0.01 && up > 0.4);
});

/* ── Skin ────────────────────────────────────────────────────────────────── */

test('skin at rest is the rest shape; one bone moves it rigidly, both ways', () => {
  const s = arm(), rest = [10, 6, 0, 15, 4, 0, 18, 5, 1], j = [0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0], w = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  for (const mode of ['linear', 'dual']) {
    s.reset(); Rig.skin([], rest, j, w, s, { mode }).forEach((v, i) => near(v, rest[i], 1e-9));
    s.turn('upper', Math.PI / 2).update();
    const o = Rig.skin([], rest, j, w, s, { mode });
    near(o[0], 9, 1e-9); near(o[1], 5, 1e-9);
  }
});

test('at a hard twist linear skin collapses and dual quaternions keep the volume', () => {
  const s = Rig.createSkeleton([{ name: 'a' }, { name: 'b', parent: 'a', at: [5, 0, 0] }]), j = [0, 1, 0, 0], w = [0.5, 0.5, 0, 0], rest = [5, 1, 0];
  Rig.quatAxis(s.rot, Math.PI * 0.9, 1, 0, 0, 4); s.update();
  const width = (mode) => { const o = Rig.skin([], rest, j, w, s, { mode }); return Math.hypot(o[1], o[2]); };
  assert.ok(width('linear') < 0.2, `${width('linear')}`);
  near(width('dual'), 1, 1e-6);
});

test('a flat outline can be skinned, and automatic weights add up to one', () => {
  const s = arm(), rest = [11, 6, 13.9, 6, 14.1, 4, 16, 4];
  const a = Rig.autoWeights(rest, [{ bone: 0, from: [10, 5], to: [14, 5] }, { bone: 1, from: [14, 5], to: [17, 5] }], { stride: 2 });
  for (let i = 0; i < 4; i++) near(a.weights.slice(i * 4, i * 4 + 4).reduce((x, y) => x + y), 1, 1e-6);
  assert.ok(a.weights[0] > 0.9 && a.joints[0] === 0 && a.joints[12] === 1);
  s.turn('lower', 0.5).update();
  assert.equal(Rig.skin([], rest, a.joints, a.weights, s, { stride: 2 }).length, 8);
});

/* ── States ──────────────────────────────────────────────────────────────── */

test('inertialisation starts at the offset and speed it was given and ends at rest, without crossing over', () => {
  for (const [x, v] of [[10, 0], [10, -40], [-6, 30], [4, 25], [0, 12]]) {
    const c = Rig.inertia([], x, v, 0.4), h = 1e-5;
    near(Rig.inertiaAt(c, 0), x, 1e-9); near((Rig.inertiaAt(c, h) - x) / h, v, 0.05);
    near(Rig.inertiaAt(c, c[0] - 1e-9), 0, 1e-6); near((Rig.inertiaAt(c, c[0] - h) - Rig.inertiaAt(c, c[0] - 2 * h)) / h, 0, 1e-2);
    if (x && x * v <= 0) for (let t = 0; t < 0.4; t += 0.005) assert.ok(Rig.inertiaAt(c, t) * Math.sign(x) > -1e-6);
  }
});

test('a change in the middle of a change keeps place and speed', () => {
  const m = Rig.createMachine({ channels: 1, initial: 'a', blend: 0.4, states: { a: { pose: (o, t) => { o[0] = Math.sin(t * 4) * 10; } }, b: { pose: (o) => { o[0] = 50; } }, c: { pose: (o) => { o[0] = -20; }, next: (t) => (t > 1 ? 'a' : null) } } });
  let was = m.out[0], speed = null, jerk = 0;
  for (let i = 0; i < 480; i++) {
    if (i === 60) m.go('b');
    if (i === 75) m.go('c');
    if (i === 82) m.go('b');
    if (i === 90) m.go('c');
    m.step(1 / 240);
    const s = (m.out[0] - was) * 240;
    if (speed !== null) jerk = Math.max(jerk, Math.abs(s - speed));
    speed = s; was = m.out[0];
  }
  assert.ok(jerk < 45, `speed never jumps: ${jerk}`);
  assert.equal(m.state, 'a', 'and next() moves it on');
});

/* ── Life ────────────────────────────────────────────────────────────────── */

test('ten minutes of life: about seventeen blinks a minute, unevenly spaced, small glances mostly, and the same for the same seed', () => {
  const run = (seed) => {
    const l = Rig.createLife({ seed });
    let blinks = 0, was = 0, big = 0, n = 0; const gaps = []; let last = 0;
    for (let i = 0; i < 60 * 600; i++) { const o = l.step(1 / 60); if (o.blink > 0.5 && was <= 0.5) { blinks++; gaps.push(i / 60 - last); last = i / 60; } was = o.blink; n++; if (Math.hypot(...o.gaze) > 10) big++; assert.ok(Math.abs(o.breath) <= 1.16); }
    return { rate: blinks / 10, big: big / n, gaps, end: l.out.gaze[0] };
  };
  const a = run(3);
  assert.ok(a.rate > 13 && a.rate < 23, `${a.rate}`);
  assert.ok(a.big < 0.2, `${a.big}`);
  assert.ok(Math.max(...a.gaps) / Math.min(...a.gaps) > 5);
  assert.equal(run(3).end, a.end);
});

/* ── The file ────────────────────────────────────────────────────────────── */

test('SVG binding writes a transform and puts the old one back', () => {
  const at = { transform: 'scale(2)' }, el = { getAttribute: (k) => at[k] ?? null, setAttribute: (k, v) => { at[k] = v; }, removeAttribute: (k) => { delete at[k]; } };
  const s = arm().turn('upper', Math.PI / 2).update(), b = Rig.bindSVG(s, { upper: el });
  b.update(); assert.equal(at.transform, 'translate(10.00 5.00) rotate(90.00)');
  b.destroy(); assert.equal(at.transform, 'scale(2)');
});

test('the header lists every maker, nothing runs on import, and the file is under 16 KB gzipped', () => {
  const source = readFileSync(new URL('../skills/second-nature/assets/rig.js', import.meta.url), 'utf8');
  const header = source.slice(0, source.indexOf('*/'));
  for (const name of Object.keys(Rig)) assert.ok(header.includes(name.replace(/^GAITS$|^swingPath$/, 'createGait')), `${name} is not in the header`);
  assert.ok(!/^import /m.test(source), 'no dependencies');
  const size = gzipSync(source).length;
  assert.ok(size <= 16 * 1024, `${size} bytes`);
});

console.log(`\n${passed} passed`);
