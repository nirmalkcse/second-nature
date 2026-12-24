/**
 * second-nature · rig.js
 *
 * Characters and mechanisms: bones, the solvers that place them, and what makes them look alive.
 * All of it works on flat arrays (x, y, z a point; x, y, z, w a quaternion), so one rig drives an
 * SVG, a canvas or three.js bones. 2D is 3D with z = 0 and turns about z.
 *
 *   createSkeleton(bones)                  a bone tree: local in, world out (forward kinematics)
 *   twoBone(out, a, target, l1, l2, pole)  an arm or a leg, solved exactly, with soft reach
 *   fabrik(points, lengths, target, …)     a neck, tail or tentacle, with joint limits
 *   blendChain(out, a, b, w)               between keyed and solved poses, bone lengths kept
 *   createLook({ parts })                  gaze shared by eyes, head and chest, with limits and lag
 *   createHold({ reach })                  a head that stays still in space while the body moves
 *   createControls(defs)                   one handle driving many channels through keys
 *   createShapes(base, shapes, …)          blend shapes with correctives, limits and layers
 *   pathValues(d) · pathString(d, values)  an SVG path as numbers a shape can blend
 *   blendPose · addPose · diffPose         whole poses as quaternions, mixed or layered
 *   createRetarget(from, to, …)            one skeleton's motion on another's proportions
 *   createStrand({ points })               a spring bone chain: tail, plume, hem, antenna
 *   createGait({ legs })                   steps for any number of legs; a planted foot never slides
 *   skin(out, rest, …) · autoWeights(…)    linear or dual-quaternion skinning, 2D outline or mesh
 *   createMachine({ states })              states that cross over by inertialisation, velocity kept
 *   createLife(options)                    breath, blinks and glances on believable clocks
 *   bindSVG · enterBone · bindThree        put it on screen: SVG, canvas, three.js
 *   runRig(el, { step, draw })             a fixed-step loop that rests, pauses and frees itself
 *
 * And the maths under it: damp, springStep, inertia, inertiaAt, driven, reach, lerpAngle, seeded,
 * quatAxis, quatMul, quatBetween, quatSlerp, quatRotate.
 * Solvers and steps write in place, allocate nothing once made and read no layout.
 */

const TAU = Math.PI * 2;
const { sin, cos, sqrt, abs, min, max, exp, hypot, atan2, acos, PI } = Math;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const frac = (v) => v - Math.floor(v);
const smoother = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (6 * t - 15) + 10));

/* Small maths */

/** Move `x` toward `to`, halving the distance every `halflife` seconds. */
export const damp = (x, to, halflife, dt) => to + (x - to) * (halflife > 0 ? exp((-Math.LN2 * dt) / halflife) : 0);

/** The short way round, in radians. */
export const lerpAngle = (a, b, t) => a + (frac((b - a) / TAU + 0.5) - 0.5) * TAU * t;

/**
 * One exact step of a spring, in place: `s[i]` is the value, `s[i + 1]` its velocity. `duration` and
 * `bounce` are those of physics.js. A long frame cannot blow it up.
 */
export function springStep(s, i, to, dt, duration = 0.5, bounce = 0) {
  const w = TAU / duration, z = bounce < 0 ? 1 / (1 + max(bounce, -0.99)) : min(1 - bounce, 1 - 1e-9), x = s[i] - to, v = s[i + 1];
  if (z < 1) {
    const d = w * sqrt(1 - z * z), e = exp(-z * w * dt), c = cos(d * dt), n = sin(d * dt), b = (v + z * w * x) / d;
    s[i] = to + e * (x * c + b * n);
    s[i + 1] = e * (v * c - (z * w * b + d * x) * n);
  } else {
    const q = w * sqrt(z * z - 1), r1 = -z * w + q, r2 = -z * w - q, b = (v - r1 * x) / (r2 - r1), a = x - b, p = a * exp(r1 * dt), k = b * exp(r2 * dt);
    s[i] = to + p + k;
    s[i + 1] = r1 * p + r2 * k;
  }
  return s;
}

/** A small seeded random source, 0 to 1. */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A turn of `angle` about a unit axis (default z, a turn on the page). */
export function quatAxis(out, angle, x = 0, y = 0, z = 1, o = 0) {
  const s = sin(angle / 2);
  out[o] = x * s; out[o + 1] = y * s; out[o + 2] = z * s; out[o + 3] = cos(angle / 2);
  return out;
}

/** Parent a × child b. The offsets reach into long arrays. */
export function quatMul(out, a, b, o = 0, i = 0, j = 0) {
  const ax = a[i], ay = a[i + 1], az = a[i + 2], aw = a[i + 3], bx = b[j], by = b[j + 1], bz = b[j + 2], bw = b[j + 3];
  out[o] = ax * bw + aw * bx + ay * bz - az * by;
  out[o + 1] = ay * bw + aw * by + az * bx - ax * bz;
  out[o + 2] = az * bw + aw * bz + ax * by - ay * bx;
  out[o + 3] = aw * bw - ax * bx - ay * by - az * bz;
  return out;
}

/** Turn a vector by a quaternion. */
export function quatRotate(out, q, x, y, z, o = 0, i = 0) {
  const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3];
  const tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  out[o] = x + w * tx + b * tz - c * ty;
  out[o + 1] = y + w * ty + c * tx - a * tz;
  out[o + 2] = z + w * tz + a * ty - b * tx;
  return out;
}

function unit(out, x, y, z, w, o) {
  const l = hypot(x, y, z, w) || 1;
  out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l; out[o + 3] = w / l;
  return out;
}

/** The smallest turn from direction a to direction b, of any length. */
export function quatBetween(out, ax, ay, az, bx, by, bz, o = 0) {
  const n = sqrt((ax * ax + ay * ay + az * az) * (bx * bx + by * by + bz * bz)) || 1;
  let w = n + ax * bx + ay * by + az * bz, x, y, z;
  if (w < 1e-6 * n) { // opposite: any axis across a will do, and z keeps 2D flat
    w = 0; x = az ? -ay : 0; y = az ? ax : 0; z = az ? 0 : 1;
    if (az && !x && !y) x = 1;
  } else { x = ay * bz - az * by; y = az * bx - ax * bz; z = ax * by - ay * bx; }
  return unit(out, x, y, z, w, o);
}

/** Between two quaternions the short way, at constant speed. */
export function quatSlerp(out, a, b, t, o = 0, i = 0, j = 0) {
  let d = a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2] + a[i + 3] * b[j + 3];
  const sign = d < 0 ? -1 : 1;
  d = min(1, abs(d));
  let p = 1 - t, q = t;
  if (d < 0.9995) { const th = acos(d), s = sin(th); p = sin(p * th) / s; q = sin(q * th) / s; }
  q *= sign;
  const x = p * a[i] + q * b[j], y = p * a[i + 1] + q * b[j + 1], z = p * a[i + 2] + q * b[j + 2], w = p * a[i + 3] + q * b[j + 3];
  return unit(out, x, y, z, w, o);
}

/* Bones */

/**
 * A tree of bones, parents first. `at` is where a bone starts in its parent's frame; `turn` is a rest
 * angle about z, or `quat` a full rotation.
 * Write `pos` and `rot`, call update(), read `worldPos` and `worldRot`.
 */
export function createSkeleton(bones) {
  const n = bones.length, names = bones.map((b) => b.name), find = new Map(names.map((k, i) => [k, i]));
  const index = (k) => { const i = typeof k === 'number' ? k : find.get(k); if (i === undefined) throw new Error(`rig: no bone called "${k}"`); return i; };
  const parent = Int16Array.from(bones, (b, i) => {
    if (b.parent == null) return -1;
    const p = index(b.parent);
    if (p >= i) throw new Error(`rig: "${b.name}" is listed before its parent`);
    return p;
  });
  const pos = new Float64Array(n * 3), rot = new Float64Array(n * 4), worldPos = new Float64Array(n * 3), worldRot = new Float64Array(n * 4);
  bones.forEach((b, i) => { pos.set(b.at || [0, 0, 0], i * 3); if (b.quat) rot.set(b.quat, i * 4); else quatAxis(rot, b.turn || 0, 0, 0, 1, i * 4); });
  const v = [0, 0, 0], u = [0, 0, 0], q = [0, 0, 0, 1], r = [0, 0, 0, 1];
  const rest = { pos: pos.slice(), rot: rot.slice() };
  const self = {
    names, parent, pos, rot, worldPos, worldRot, index, length: n, rest,
    /** Local to world, from bone `from` down the list. */
    update(from = 0) {
      for (let i = index(from); i < n; i++) {
        const p = parent[i], a = i * 3, b = i * 4;
        if (p < 0) { for (let k = 0; k < 3; k++) worldPos[a + k] = pos[a + k]; for (let k = 0; k < 4; k++) worldRot[b + k] = rot[b + k]; continue; }
        quatRotate(worldPos, worldRot, pos[a], pos[a + 1], pos[a + 2], a, p * 4);
        for (let k = 0; k < 3; k++) worldPos[a + k] += worldPos[p * 3 + k];
        quatMul(worldRot, worldRot, rot, b, p * 4, b);
      }
      return self;
    },
    /** Turn a bone about z, relative to its parent. */
    turn(k, angle) { quatAxis(rot, angle, 0, 0, 1, index(k) * 4); return self; },
    /**
     * Point a bone at a place in the world: how a solver's points become rotations. `tip` is where its
     * far end lies in its own frame (default: along x).
     */
    aim(k, x, y, z = 0, tip = null) {
      const i = index(k), p = parent[i], a = i * 3, b = i * 4;
      undo(r, p < 0 ? NONE : worldRot, max(p, 0) * 4);
      quatRotate(v, r, x - worldPos[a], y - worldPos[a + 1], z - worldPos[a + 2]);
      const tx = tip ? tip[0] : 1, ty = tip ? tip[1] : 0, tz = tip ? tip[2] || 0 : 0; // from the rest pose, so twist never builds up
      quatRotate(u, rest.rot, tx, ty, tz, 0, b);
      quatBetween(q, u[0], u[1], u[2], v[0], v[1], v[2]);
      quatMul(rot, q, rest.rot, b, 0, b);
      return self.update(i);
    },
    /** A point fixed to a bone, in the world. */
    point(out, k, x, y, z = 0) { const i = index(k); quatRotate(out, worldRot, x, y, z, 0, i * 4); for (let c = 0; c < 3; c++) out[c] += worldPos[i * 3 + c]; return out; },
    reset() { pos.set(rest.pos); rot.set(rest.rot); return self.update(); },
  };
  self.update();
  self.bind = { pos: worldPos.slice(), rot: worldRot.slice() };
  return self;
}

/* Solvers */

/**
 * Soft reach. Near full length a knee turns infinitely fast, so a limb snaps straight. This eases the
 * last `soft` of the way: equal to `d` well inside, never quite `total`.
 */
export function reach(d, total, soft) {
  const from = total - soft;
  return soft <= 0 ? min(d, total) : d <= from ? d : total - soft * exp((from - d) / soft);
}

/**
 * Two bones, exactly. Writes the middle joint and the end into `out` as [mx, my, mz, ex, ey, ez].
 * `pole` is a point the knee or elbow leans toward. `soft` is a share of the whole length.
 * Returns how far short the end is, so the caller can lift a heel or move a hip.
 */
export function twoBone(out, a, target, l1, l2, pole, { soft = 0.04 } = {}) {
  let x = target[0] - a[0], y = target[1] - a[1], z = (target[2] || 0) - (a[2] || 0);
  const full = hypot(x, y, z) || 1e-9, total = l1 + l2, d = clamp(reach(full, total, soft * total), abs(l1 - l2) + 1e-6, total);
  x /= full; y /= full; z /= full;
  let px = pole[0] - a[0], py = pole[1] - a[1], pz = (pole[2] || 0) - (a[2] || 0);
  const along = px * x + py * y + pz * z;
  px -= along * x; py -= along * y; pz -= along * z;
  let pl = hypot(px, py, pz);
  if (pl < 1e-6) { px = -y; py = x; pz = 0; pl = hypot(px, py) || 1; if (abs(x) + abs(y) < 1e-6) px = pl = 1; } // pole on the line: any side will do
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - m * m)) / pl, az = a[2] || 0;
  out[0] = a[0] + x * m + px * h; out[1] = a[1] + y * m + py * h; out[2] = az + z * m + pz * h;
  out[3] = a[0] + x * d; out[4] = a[1] + y * d; out[5] = az + z * d;
  return full - d;
}

/**
 * Forward and backward reaching (after Aristidou and Lasenby 2011), in place on a flat xyz list.
 * It keeps the character of the shape it starts from: start each frame from a good pose, not from the
 * last answer. `limits[i]` bounds the bend at joint i: a number is a cone, a pair [lo, hi] is signed,
 * about z. Joint 0 bends against `base`, a direction.
 * Returns the distance left to the target.
 */
export function fabrik(points, lengths, target, { limits = null, base = null, iterations = 12, tolerance = 0.05 } = {}) {
  const n = lengths.length, e = n * 3, bx = points[0], by = points[1], bz = points[2], tz = target[2] || 0;
  const left = () => hypot(points[e] - target[0], points[e + 1] - target[1], points[e + 2] - tz);
  for (let turn = 0; turn < iterations && left() >= tolerance; turn++) {
    points[e] = target[0]; points[e + 1] = target[1]; points[e + 2] = tz;
    for (let i = n - 1; i > 0; i--) place(points, i + 1, i, lengths[i]);
    points[0] = bx; points[1] = by; points[2] = bz;
    for (let i = 0; i < n; i++) {
      place(points, i, i + 1, lengths[i]);
      if (limits && limits[i] != null) hold(points, i, lengths[i], limits[i], base);
    }
  }
  return left();
}

/** Put point j at `len` from point i, along the line they are already on. */
function place(p, i, j, len) {
  const a = i * 3, b = j * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], k = len / (hypot(x, y, z) || 1e-9);
  p[b] = p[a] + x * k; p[b + 1] = p[a + 1] + y * k; p[b + 2] = p[a + 2] + z * k;
}

function hold(p, i, len, limit, base) {
  const a = i * 3, x = p[a + 3] - p[a], y = p[a + 4] - p[a + 1], z = p[a + 5] - p[a + 2];
  let dx, dy, dz;
  if (i) { dx = p[a] - p[a - 3]; dy = p[a + 1] - p[a - 2]; dz = p[a + 2] - p[a - 1]; } else if (base) { dx = base[0]; dy = base[1]; dz = base[2] || 0; } else return;
  const dl = hypot(dx, dy, dz) || 1;
  dx /= dl; dy /= dl; dz /= dl;
  if (typeof limit !== 'number') {
    const bend = atan2(dx * y - dy * x, dx * x + dy * y), to = clamp(bend, limit[0], limit[1]);
    if (to === bend) return;
    const c = cos(to) * len, s = sin(to) * len;
    p[a + 3] = p[a] + dx * c - dy * s; p[a + 4] = p[a + 1] + dy * c + dx * s; p[a + 5] = p[a + 2];
    return;
  }
  const along = (x * dx + y * dy + z * dz) / len;
  if (along >= cos(limit)) return;
  let ox = x - along * len * dx, oy = y - along * len * dy, oz = z - along * len * dz, ol = hypot(ox, oy, oz);
  if (ol < 1e-9) { ox = -dy; oy = dx; oz = 0; ol = hypot(ox, oy) || 1; }
  const c = cos(limit) * len, s = (sin(limit) * len) / ol;
  p[a + 3] = p[a] + dx * c + ox * s; p[a + 4] = p[a + 1] + dy * c + oy * s; p[a + 5] = p[a + 2] + dz * c + oz * s;
}

/** r = the inverse of the unit quaternion at q[i]. */
function undo(r, q, i = 0) { r[0] = -q[i]; r[1] = -q[i + 1]; r[2] = -q[i + 2]; r[3] = q[i + 3]; return r; }

const NONE = [0, 0, 0, 1], qa = [0, 0, 0, 1], qi = [0, 0, 0, 1], va = [0, 0, 0];

/** From chain `a` (keyed) to chain `b` (solved) by turning each bone, so none shrinks on the way. */
export function blendChain(out, a, b, w) {
  let px = a[0] + (b[0] - a[0]) * w, py = a[1] + (b[1] - a[1]) * w, pz = a[2] + (b[2] - a[2]) * w;
  for (let i = 0; i + 3 < a.length; i += 3) {
    const x = a[i + 3] - a[i], y = a[i + 4] - a[i + 1], z = a[i + 5] - a[i + 2], u = b[i + 3] - b[i], v = b[i + 4] - b[i + 1], t = b[i + 5] - b[i + 2];
    quatBetween(qa, x, y, z, u, v, t);
    quatRotate(va, quatSlerp(qa, NONE, qa, w), x, y, z);
    const la = hypot(x, y, z) || 1, k = (la + ((hypot(u, v, t) || la) - la) * w) / la;
    out[i] = px; out[i + 1] = py; out[i + 2] = pz;
    px += va[0] * k; py += va[1] * k; pz += va[2] * k;
  }
  const e = a.length - 3;
  out[e] = px; out[e + 1] = py; out[e + 2] = pz;
  return out;
}

/* Looking */

/**
 * Share a look between parts, quickest first: [{ limit, duration, ease }]. Eyes take what they can,
 * the head the rest, the chest what is left; as the slow parts arrive the quick ones give the angle
 * back. step(dt, angle) returns the parts' angles. Use one for yaw and one for pitch.
 */
export function createLook({ parts = [{ limit: 0.5, duration: 0.09 }, { limit: 1.1, duration: 0.45 }, { limit: 0.5, duration: 0.9 }] } = {}) {
  const n = parts.length, s = new Float64Array(n * 2), out = new Float64Array(n);
  const total = parts.reduce((a, p) => a + p.limit, 0);
  return {
    out,
    step(dt, angle) {
      let left = clamp(angle, -total, total), slow = 0;
      for (let i = n - 1; i >= 0; i--) {
        const p = parts[i];
        let quicker = 0;
        for (let k = 0; k < i; k++) quicker += parts[k].limit * (parts[k].ease ?? 0.35);
        const want = i ? clamp(Math.sign(left) * max(0, abs(left) - quicker), -p.limit, p.limit) : clamp(angle - slow, -p.limit, p.limit);
        springStep(s, i * 2, want, dt, p.duration, 0);
        out[i] = s[i * 2];
        left -= want; slow += s[i * 2];
      }
      return out;
    },
  };
}

/**
 * A point that stays put in space while its carrier moves, then goes to its next place in one quick
 * move: the head of a heron, a hen or a pigeon. step(dt, x, y, z) takes where the point would be if it
 * were bolted on. Lets go at `reach`.
 */
export function createHold({ reach: far = 40, lead = 0.6, thrust = 0.26 } = {}) {
  const at = [NaN, 0, 0], to = [0, 0, 0], was = [0, 0, 0], now = [0, 0, 0];
  let u = 1, time = thrust;
  return {
    at, thrust, reach: far,
    get holding() { return u >= 1; },
    step(dt, x, y, z = 0) {
      now[0] = x; now[1] = y; now[2] = z;
      if (Number.isNaN(at[0])) this.set(x, y, z);
      if (u >= 1 && hypot(x - at[0], y - at[1], z - at[2]) > this.reach) { u = 0; time = this.thrust; for (let c = 0; c < 3; c++) to[c] = now[c] + (now[c] - at[c]) * lead; }
      if (u < 1) {
        const next = min(1, u + dt / time), before = smoother(u), k = (smoother(next) - before) / max(1e-9, 1 - before);
        // it heeds the body less and less on the way, so that it arrives at rest
        for (let c = 0; c < 3; c++) { to[c] += (now[c] - was[c]) * (1 - u) * (1 - u); at[c] += (to[c] - at[c]) * k; }
        u = next;
      }
      for (let c = 0; c < 3; c++) was[c] = now[c];
      return at;
    },
    set(x, y, z = 0) { at[0] = was[0] = x; at[1] = was[1] = y; at[2] = was[2] = z; u = 1; },
  };
}

/* Controls */

/**
 * A set-driven key: pairs [in, out] in order, joined by a curve that never runs past a key and is
 * flat outside them.
 */
export function driven(keys) {
  const n = keys.length, x = keys.map((k) => k[0]), y = keys.map((k) => k[1]), m = new Float64Array(n);
  for (let i = 1; i < n - 1; i++) {
    const a = (y[i] - y[i - 1]) / (x[i] - x[i - 1]), b = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
    m[i] = a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }
  return (v) => {
    if (n === 1 || v <= x[0]) return y[0];
    if (v >= x[n - 1]) return y[n - 1];
    let i = 0;
    while (v > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (v - x[i]) / h, u = 1 - t;
    return u * u * (1 + 2 * t) * y[i] + t * t * (3 - 2 * t) * y[i + 1] + h * t * u * (u * m[i] - t * m[i + 1]);
  };
}

/**
 * A control rig. Each control drives any number of channels (an angle, a weight, a height) through keys:
 * { crouch: { min: 0, max: 1, drives: { hip: [[0, 0], [1, -40]] } } }. They add up on top of `rest`.
 */
export function createControls(defs, rest = {}) {
  const value = {}, out = { ...rest }, wires = [];
  for (const [name, d] of Object.entries(defs)) {
    value[name] = d.value ?? clamp(0, d.min ?? 0, d.max ?? 1);
    for (const [channel, keys] of Object.entries(d.drives)) { wires.push([name, channel, driven(keys)]); out[channel] ??= 0; }
  }
  return {
    value, out,
    set(name, v) { const d = defs[name]; if (!d) throw new Error(`rig: no control called "${name}"`); value[name] = clamp(v, d.min ?? 0, d.max ?? 1); return this; },
    solve() {
      for (const c in out) out[c] = rest[c] ?? 0;
      for (const w of wires) out[w[1]] += w[2](value[w[0]]);
      return out;
    },
  };
}

/* Shapes */

/** The numbers of an SVG path, in order. Paths blend when their commands match. */
export const pathValues = (d) => Float64Array.from(d.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [], Number);

/** The path again, with new numbers in the places of the old ones. */
export function pathString(d, values, digits = 2) {
  let i = 0;
  return d.replace(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi, () => ` ${+values[i++].toFixed(digits)}`);
}

/**
 * Blend shapes over any flat list of numbers: mesh positions, outline points, pathValues().
 * `shapes` are whole targets by name. `correctives` fire from other weights: { shape, when: { smile: 1,
 * jaw: 1 } } comes in as both do; when: { jaw: 0.5 } peaks half way. `limits`: { of: ['smile', 'frown'],
 * max: 1 } scales a group back so opposites cannot pile up. To layer, pass out as `from`.
 */
export function createShapes(base, shapes, { correctives = [], limits = [] } = {}) {
  const b = Float64Array.from(base), sparse = (t, name) => {
    if (t.length !== b.length) throw new Error(`rig: shape "${name}" has ${t.length} numbers, the base has ${b.length}`);
    const at = [], by = [];
    for (let i = 0; i < b.length; i++) if (abs(t[i] - b[i]) > 1e-6) { at.push(i); by.push(t[i] - b[i]); }
    return { at: Uint32Array.from(at), by: Float64Array.from(by) };
  };
  const names = Object.keys(shapes), list = names.map((k) => sparse(shapes[k], k));
  // A corrective is drawn as the finished look: take off what the plain sum gives.
  const fix = correctives.map((c) => {
    const full = Float64Array.from(c.shape);
    for (const [k, w] of Object.entries(c.when)) { const s = list[names.indexOf(k)]; if (!s) throw new Error(`rig: a corrective needs shape "${k}"`); s.at.forEach((p, i) => { full[p] -= s.by[i] * w; }); }
    return { ...sparse(full, 'corrective'), when: Object.entries(c.when) };
  });
  const w = {};
  const add = (out, s, k) => { for (let i = 0; i < s.at.length; i++) out[s.at[i]] += s.by[i] * k; };
  return {
    names, weights: w, base: b,
    apply(out, weights, from = b) {
      if (out !== from) for (let i = 0; i < b.length; i++) out[i] = from[i];
      for (const k of names) w[k] = weights[k] || 0;
      for (const l of limits) { let sum = 0; for (const k of l.of) sum += max(0, w[k]); if (sum > l.max) for (const k of l.of) if (w[k] > 0) w[k] *= l.max / sum; }
      for (let i = 0; i < names.length; i++) if (w[names[i]]) add(out, list[i], w[names[i]]);
      for (const c of fix) {
        let k = 1;
        for (const [name, at] of c.when) { const v = w[name] || 0; k *= at >= 1 ? clamp(v, 0, 1) : clamp(v <= at ? v / at : (1 - v) / (1 - at), 0, 1); }
        if (k) add(out, c, k);
      }
      return out;
    },
  };
}

/* Whole poses */

/** Mix two poses (flat lists of quaternions). `mask[i]` scales the mix for bone i. */
export function blendPose(out, a, b, w, mask = null) {
  for (let i = 0; i < a.length; i += 4) quatSlerp(out, a, b, mask ? w * mask[i / 4] : w, i, i, i);
  return out;
}

/** What `pose` adds to `reference`, to lay over something else: a wave, a wince. */
export function diffPose(out, pose, reference) {
  for (let i = 0; i < pose.length; i += 4) quatMul(out, undo(qi, reference, i), pose, i, 0, i);
  return out;
}

/** Lay an additive pose over another one, by `w`. */
export function addPose(out, pose, extra, w = 1, mask = null) {
  for (let i = 0; i < pose.length; i += 4) {
    quatMul(out, pose, quatSlerp(qa, NONE, extra, mask ? w * mask[i / 4] : w, 0, 0, i), i, i, 0);
  }
  return out;
}

/**
 * Play one skeleton's motion on another with other proportions. Bones match by name, or by `map`:
 * { theirs: ours }. Each copies how far the other has turned from its rest pose, so rest poses need not
 * match; the root's travel is scaled by hip height. `legs`: [{ from: 'footL', upper, lower, foot, pole }]
 * puts our feet where theirs were, scaled, so they stay down while theirs do.
 */
export function createRetarget(from, to, { map = {}, root = 0, scale = null, legs = [] } = {}) {
  const pairs = [];
  from.names.forEach((name, i) => { const j = to.names.indexOf(map[name] ?? name); if (j >= 0) pairs.push([i, j]); });
  pairs.sort((a, b) => a[1] - b[1]);
  const ra = from.index(root), rb = to.index(map[from.names[ra]] ?? from.names[ra]), up = (s, r) => abs(s.bind.pos[r * 3 + 1]) || 1;
  const k = scale ?? up(to, rb) / up(from, ra);
  const feet = legs.map((l) => {
    const at = (n) => to.index(n) * 3, len = (a, b) => hypot(...[0, 1, 2].map((c) => to.bind.pos[at(a) + c] - to.bind.pos[at(b) + c]));
    const tip = (a) => to.rest.pos.slice(at(a), at(a) + 3);
    return { ...l, a: from.index(l.from), l1: len(l.upper, l.lower), l2: len(l.lower, l.foot), tip1: tip(l.lower), tip2: tip(l.foot), hip: [0, 0, 0], goal: [0, 0, 0], pole: l.pole || [0, 0, 1], bend: [0, 0, 0], out: new Float64Array(6) };
  });
  const q = [0, 0, 0, 1], r = [0, 0, 0, 1];
  return {
    scale: k,
    apply() {
      const A = from, B = to;
      for (let c = 0; c < 3; c++) B.pos[rb * 3 + c] = B.rest.pos[rb * 3 + c] + (A.worldPos[ra * 3 + c] - A.bind.pos[ra * 3 + c]) * k;
      B.update();
      for (const [i, j] of pairs) {
        quatMul(q, A.worldRot, undo(r, A.bind.rot, i * 4), 0, i * 4, 0);
        quatMul(q, q, B.bind.rot, 0, 0, j * 4);
        const p = B.parent[j];
        quatMul(B.rot, undo(r, p < 0 ? NONE : B.worldRot, max(p, 0) * 4), q, j * 4, 0, 0);
        B.update(j);
      }
      for (const f of feet) {
        const h = B.index(f.upper) * 3;
        for (let c = 0; c < 3; c++) { f.hip[c] = B.worldPos[h + c]; f.goal[c] = A.worldPos[f.a * 3 + c] * k; f.bend[c] = f.hip[c] + f.pole[c] * 100 * (f.l1 + f.l2); }
        twoBone(f.out, f.hip, f.goal, f.l1, f.l2, f.bend);
        B.aim(f.upper, f.out[0], f.out[1], f.out[2], f.tip1);
        B.aim(f.lower, f.out[3], f.out[4], f.out[5], f.tip2);
      }
      return B;
    },
  };
}

/* Spring bones */

/**
 * A chain that trails behind what carries it. step(dt, rest) takes where its points would be if stiff
 * (flat xyz, the first pinned) and moves `points` after them. `stiffness` 0 to 1 is how much of the pose
 * it keeps, `drag` how soon it settles, both per 1/60 s; `taper` softens the tip; `swing` is the most a
 * link may turn from the pose, in radians. `colliders`: [x, y, z, radius]. Lengths are kept.
 */
export function createStrand({ points, stiffness = 0.12, drag = 0.12, gravity = [0, 0, 0], taper = 0.5, swing = 1.2, colliders = null, hz = 120 }) {
  const wide = 2 * sin(swing / 2);
  const n = points.length / 3, p = Float64Array.from(points), old = p.slice(), last = p.slice(), len = new Float64Array(n);
  let was = 1 / hz;
  return {
    points: p,
    step(dt, rest, wind = null) {
      if (!(dt > 0)) return p;
      dt = min(dt, 0.1);
      const steps = Math.ceil(dt * hz - 1e-6), h = dt / steps, keep = (1 - drag) ** (60 * h);
      for (let i = 1; i < n; i++) len[i] = hypot(rest[i * 3] - rest[i * 3 - 3], rest[i * 3 + 1] - rest[i * 3 - 2], rest[i * 3 + 2] - rest[i * 3 - 1]);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, carry = (keep * h) / was;
        for (let c = 0; c < 3; c++) p[c] = last[c] + (rest[c] - last[c]) * t;
        for (let i = 1; i < n; i++) {
          const a = i * 3, pull = 0.5 * (1 - (1 - stiffness * (1 - (taper * i) / n)) ** (60 * h));
          let far = 0;
          for (let c = 0; c < 3; c++) {
            // the pose, standing on the previous point as it is now, so bends travel outward
            const goal = p[a - 3 + c] + (last[a + c] - last[a - 3 + c]) * (1 - t) + (rest[a + c] - rest[a - 3 + c]) * t, v = (p[a + c] - old[a + c]) * carry;
            old[a + c] = p[a + c];
            p[a + c] += v + (goal - p[a + c]) * pull + (gravity[c] + (wind ? wind[c] : 0)) * h * h;
            va[c] = goal; far += (p[a + c] - goal) ** 2;
          }
          if (far > (wide * len[i]) ** 2) { const k = (wide * len[i]) / sqrt(far); for (let c = 0; c < 3; c++) p[a + c] = va[c] + (p[a + c] - va[c]) * k; }
          if (colliders) for (const k of colliders) { const d = hypot(p[a] - k[0], p[a + 1] - k[1], p[a + 2] - k[2]); if (d < k[3] && d > 0) for (let c = 0; c < 3; c++) p[a + c] = k[c] + ((p[a + c] - k[c]) / d) * k[3]; }
          place(p, i - 1, i, len[i]);
        }
        was = h;
      }
      last.set(rest);
      return p;
    },
    reset(rest) { p.set(rest); old.set(rest); last.set(rest); },
  };
}

/* Walking */

/** A foot in the air at `u` 0 to 1: [share of the ground covered, share of the lift]. Up, over, then down, so it never scuffs. */
export function swingPath(out, u, clear = 0.18) {
  out[0] = smoother((u - clear) / (1 - 2 * clear));
  const v = clamp(u, 0, 1) ** 0.85;
  out[1] = 16 * v * v * (1 - v) * (1 - v);
  return out;
}

/** Leg offsets. Biped: left, right. Quadruped: left hind, left fore, right hind, right fore. */
export const GAITS = { biped: [0, 0.5], walk: [0, 0.25, 0.5, 0.75], trot: [0, 0.5, 0.5, 0], pace: [0, 0, 0.5, 0.5], bound: [0, 0.5, 0, 0.5] };

/**
 * Steps for any number of legs. Each: { home: [forward, side], offset }, from the body, on the ground.
 * step(dt, { x, z, heading, speed, turning }) moves `feet` ({ x, y, z, u, down }). A foot that is down
 * cannot slide: its place is fixed until it lifts. In the air it heads for where its home will be in
 * mid stance. Standing still, feet left behind step home one by one. `stride` is the ground covered in a
 * full cycle, `duty` the share of it a foot is down (over 0.5 is a walk), `swing` the least time a foot
 * takes, `reach` how far from home a planted foot may be.
 */
export function createGait({ legs, duty = 0.7, stride = 100, lift = 20, swing = 0.3, clear = 0.18, reach: far = stride, settle = 0.12, onLift = null, onPlant = null }) {
  const feet = legs.map((l) => ({ x: l.home[0], y: 0, z: l.home[1], u: 1, down: true, tx: NaN, tz: 0, time: swing, high: lift }));
  const path = [0, 0], after = [0, 0];
  let phase = 0, placed = false, moving = false;
  const least = max(1, Math.floor(legs.length * min(duty, 0.75) + 0.01));
  const home = (l, x, z, a) => { const c = cos(a), s = sin(a); after[0] = x + c * l.home[0] - s * l.home[1]; after[1] = z + s * l.home[0] + c * l.home[1]; };
  const raise = (f, i, time, high) => { f.down = false; f.u = 0; f.tx = NaN; f.time = time; f.high = high; if (onLift) onLift(i, f); };
  return {
    feet,
    get phase() { return phase; },
    get airborne() { return feet.some((f) => !f.down); },
    /** Put every foot at home at once. */
    set(x, z, heading) { legs.forEach((l, i) => { home(l, x, z, heading); Object.assign(feet[i], { x: after[0], z: after[1], y: 0, u: 1, down: true }); }); placed = true; },
    step(dt, body) {
      const { x, z, heading, speed = 0, turning = 0, drift = heading } = body;
      if (!placed) this.set(x, z, heading);
      const cadence = max(abs(speed) / stride, abs(turning) * 0.35), going = cadence > 0.02;
      let down = 0;
      for (const f of feet) if (f.down) down++;
      if (going && !moving) phase = frac(duty - legs[0].offset); // a foot lifts at once
      moving = going;
      if (going) phase = frac(phase + cadence * dt);
      const cycle = going ? 1 / cadence : 1, air = max(swing, (1 - duty) * cycle), vx = cos(drift) * speed, vz = sin(drift) * speed;
      let worst = -1, off = settle * stride;
      for (let i = 0; i < feet.length; i++) {
        const f = feet[i], l = legs[i];
        if (f.down) {
          home(l, x, z, heading);
          const gone = hypot(f.x - after[0], f.z - after[1]);
          const due = going && frac(phase + l.offset) >= duty && gone > off;
          if (down > least - 1 + (feet.length > least ? 1 : 0) && (due || gone > far)) { raise(f, i, air, lift * clamp(gone / (stride * 0.5), 0.45, 1)); down--; } else if (!going && gone > off) { off = gone; worst = i; }
          continue;
        }
        const u = min(1, f.u + dt / (going ? min(f.time, air) : f.time)), rem = (1 - u) * f.time, ahead = going ? rem + (duty * cycle) / 2 : 0;
        home(l, x + vx * ahead, z + vz * ahead, heading + clamp(turning * ahead, -0.8, 0.8));
        const was = swingPath(path, f.u, clear)[0], now = swingPath(path, u, clear)[0], k = (now - was) / max(1e-9, 1 - was);
        if (Number.isNaN(f.tx)) { f.tx = after[0]; f.tz = after[1]; }
        f.tx = damp(f.tx, after[0], 0.08, dt); f.tz = damp(f.tz, after[1], 0.08, dt);
        f.x += (f.tx - f.x) * k; f.z += (f.tz - f.z) * k; f.y = path[1] * f.high; f.u = u;
        if (u >= 1) { f.down = true; f.y = 0; if (onPlant) onPlant(i, f); }
      }
      if (worst >= 0 && down === feet.length) raise(feet[worst], worst, swing * 1.6, lift * 0.6);
      return feet;
    },
    /** Where the weight is, as [x, z]: over the planted feet, away from the one in the air. */
    support(out) {
      let sx = 0, sz = 0, sum = 0;
      for (const f of feet) { const w = f.down ? 1 : 0.501 + 0.5 * cos(TAU * f.u); sx += f.x * w; sz += f.z * w; sum += w; }
      out[0] = sx / sum; out[1] = sz / sum;
      return out;
    },
  };
}

/* Skin */

/**
 * Bend an outline (`stride` 2) or a mesh (3) with its bones. `joints` and `weights` hold `influences`
 * entries per vertex. mode 'linear' is cheap and pinches at a twist or a deep bend; 'dual' (after Kavan
 * and others 2008) keeps volume at a twist and bulges a little at a bend.
 */
export function skin(out, rest, joints, weights, skeleton, { mode = 'linear', stride = 3, influences = 4 } = {}) {
  const { worldPos: P, worldRot: R, bind } = skeleton, S = (skeleton.skinning ??= new Float64Array(skeleton.length * 8));
  for (let j = 0; j < skeleton.length; j++) { // from the bind pose: a turn, then a move or the dual half
    const o = j * 8, a = j * 4, b = j * 3;
    quatMul(S, R, undo(qi, bind.rot, a), o, a, 0);
    quatRotate(va, S, bind.pos[b], bind.pos[b + 1], bind.pos[b + 2], 0, o);
    const x = P[b] - va[0], y = P[b + 1] - va[1], z = P[b + 2] - va[2], q0 = S[o], q1 = S[o + 1], q2 = S[o + 2], q3 = S[o + 3];
    if (mode === 'dual') { S[o + 4] = 0.5 * (x * q3 + y * q2 - z * q1); S[o + 5] = 0.5 * (y * q3 + z * q0 - x * q2); S[o + 6] = 0.5 * (z * q3 + x * q1 - y * q0); S[o + 7] = -0.5 * (x * q0 + y * q1 + z * q2); } else { S[o + 4] = x; S[o + 5] = y; S[o + 6] = z; }
  }
  for (let v = 0, k = 0; v < rest.length; v += stride, k += influences) {
    const x = rest[v], y = rest[v + 1], z = stride > 2 ? rest[v + 2] : 0;
    let ox = 0, oy = 0, oz = 0;
    if (mode === 'dual') {
      const f = joints[k] * 8;
      let a = 0, b = 0, c = 0, d = 0, e = 0, g = 0, h = 0, i = 0;
      for (let n = 0; n < influences; n++) {
        let w = weights[k + n];
        if (!w) continue;
        const o = joints[k + n] * 8;
        if (S[f] * S[o] + S[f + 1] * S[o + 1] + S[f + 2] * S[o + 2] + S[f + 3] * S[o + 3] < 0) w = -w; // the same turn, written the other way
        a += w * S[o]; b += w * S[o + 1]; c += w * S[o + 2]; d += w * S[o + 3]; e += w * S[o + 4]; g += w * S[o + 5]; h += w * S[o + 6]; i += w * S[o + 7];
      }
      const l = 2 / (a * a + b * b + c * c + d * d || 1);
      quatRotate(va, unit(qa, a, b, c, d, 0), x, y, z);
      ox = va[0] + l * (d * e - i * a + b * h - c * g);
      oy = va[1] + l * (d * g - i * b + c * e - a * h);
      oz = va[2] + l * (d * h - i * c + a * g - b * e);
    } else {
      for (let n = 0; n < influences; n++) {
        const w = weights[k + n];
        if (!w) continue;
        const o = joints[k + n] * 8;
        quatRotate(va, S, x, y, z, 0, o);
        ox += w * (va[0] + S[o + 4]); oy += w * (va[1] + S[o + 5]); oz += w * (va[2] + S[o + 6]);
      }
    }
    out[v] = ox; out[v + 1] = oy;
    if (stride > 2) out[v + 2] = oz;
  }
  return out;
}

/**
 * First weights to paint from: each vertex follows its nearest bones, by distance to the power
 * `falloff`. `segments`: [{ bone, from: [x, y, z], to: [x, y, z] }] in the rest pose.
 */
export function autoWeights(rest, segments, { stride = 3, influences = 4, falloff = 4 } = {}) {
  const n = rest.length / stride, joints = new Uint16Array(n * influences), weights = new Float32Array(n * influences);
  for (let i = 0; i < n; i++) {
    const best = new Map();
    for (const { bone, from, to } of segments) {
      const d = [0, 1, 2].map((c) => (to[c] || 0) - (from[c] || 0)), p = d.map((_, c) => (c < stride ? rest[i * stride + c] : 0) - (from[c] || 0));
      const t = clamp((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (hypot(...d) ** 2 || 1), 0, 1);
      best.set(bone, min(best.get(bone) ?? Infinity, hypot(...p.map((v, c) => v - d[c] * t))));
    }
    const top = [...best].sort((a, b) => a[1] - b[1]).slice(0, influences), w = top.map(([, d]) => (d + 1e-4) ** -falloff), sum = w.reduce((a, b) => a + b, 0);
    top.forEach(([bone], k) => { joints[i * influences + k] = bone; weights[i * influences + k] = w[k] / sum; });
  }
  return { joints, weights };
}

/* States */

/**
 * The curve that carries an old pose out while the new one plays (after Bollo, GDC 2018): a quintic from
 * offset `x` at speed `v` to rest at nothing after `time`, or sooner if the old motion would arrive by
 * itself. Writes [time, c0 … c5].
 */
export function inertia(out, x, v, time, o = 0) {
  const s = x < 0 ? -1 : 1;
  x *= s; v *= s;
  const T = v < 0 && x > 0 ? min(time, (-5 * x) / v) : time, vT = v * T, a = max(0, -8 * vT - 20 * x), T2 = T * T, T3 = T2 * T;
  out[o] = T; out[o + 1] = s * x; out[o + 2] = s * v; out[o + 3] = (s * a) / 2 / T2;
  out[o + 4] = (-s * (3 * a + 12 * vT + 20 * x)) / 2 / T3;
  out[o + 5] = (s * (3 * a + 16 * vT + 30 * x)) / 2 / (T3 * T);
  out[o + 6] = (-s * (a + 6 * vT + 12 * x)) / 2 / (T3 * T2);
  return out;
}

/** The offset left at time `t`. */
export const inertiaAt = (c, t, o = 0) => (t >= c[o] ? 0 : c[o + 1] + t * (c[o + 2] + t * (c[o + 3] + t * (c[o + 4] + t * (c[o + 5] + t * c[o + 6])))));

/**
 * States over a list of numbers (angles, heights, weights). Each writes its pose for its own time:
 * { stand: { pose(out, t, context), next(t, context) → name | null, blend, enter, leave } }. Only the
 * new state runs after a change; what is left of the old one decays from the speed it had, so a change
 * in the middle of a change is as smooth as any other.
 */
export function createMachine({ states, channels, initial, blend = 0.35, context = {} }) {
  const n = channels, out = new Float64Array(n), pose = new Float64Array(n), before = new Float64Array(n), was = new Float64Array(n), speed = new Float64Array(n), left = new Float64Array(n * 7);
  let name = initial, t = 0, since = 1e9;
  states[name].pose(out, 0, context); was.set(out);
  const self = {
    out, speed,
    get state() { return name; },
    get time() { return t; },
    go(to, time = states[to].blend ?? blend) {
      if (!states[to]) throw new Error(`rig: no state called "${to}"`);
      const h = 1 / 240;
      states[to].pose(pose, 0, context); states[to].pose(before, h, context);
      for (let i = 0; i < n; i++) inertia(left, out[i] - pose[i], speed[i] - (before[i] - pose[i]) / h, max(time, 1e-3), i * 7);
      states[name].leave?.(context);
      name = to; t = 0; since = 0;
      states[to].enter?.(context);
      return self;
    },
    step(dt) {
      const to = states[name].next?.(t, context);
      if (to && to !== name) self.go(to);
      t += dt; since += dt;
      states[name].pose(pose, t, context);
      for (let i = 0; i < n; i++) {
        out[i] = pose[i] + inertiaAt(left, since, i * 7);
        if (dt > 0) speed[i] = (out[i] - was[i]) / dt;
        was[i] = out[i];
      }
      return out;
    },
  };
  return self;
}

/* Life */

/**
 * Breath, blinks and glances. Defaults are a person at rest: 17 blinks a minute, spaced log-normally
 * (Bentivoglio and others 1997), glances that last longer the larger they are. `out.alert` 0 to 1 slows
 * both. step(dt) → { breath: -1…1, blink: 0…1, gaze: [x, y] in degrees off the target }
 */
export function createLife({ seed = 1, breaths = 14, blinks = 17, close = 0.07, shut = 0.03, open = 0.16, glance = 4, most = 15, every = 1.6 } = {}) {
  const rnd = seeded(seed), normal = () => sqrt(-2 * Math.log(1 - rnd())) * cos(TAU * rnd());
  const out = { breath: 0, blink: 0, gaze: [0, 0], alert: 0 }, from = [0, 0], to = [0, 0], sigma = 0.6;
  const gap = () => (60 / blinks) * exp(normal() * sigma - (sigma * sigma) / 2) * (1 + 4 * out.alert), rest = () => max(0.12, -Math.log(1 - rnd()) * every) * (1 + 1.5 * out.alert);
  let breath = rnd(), depth = 1, wait = gap() * rnd(), t = 1e9, look = rest() * rnd(), g = 1, time = 0.05;
  return {
    out,
    /** Blink now, as with a big turn of the head. */
    blink() { t = 0; },
    step(dt) {
      breath += (dt * breaths) / 60;
      if (breath >= 1) { breath = frac(breath); depth = 0.85 + 0.3 * rnd(); }
      out.breath = -cos(TAU * (breath < 0.4 ? breath / 0.8 : 0.5 + (breath - 0.4) / 1.2)) * depth; // in quicker than out
      if ((wait -= dt) <= 0) { wait = gap(); t = 0; if (rnd() < 0.08) wait = 0.35; } // sometimes two together
      t += dt;
      out.blink = t < close ? smoother(t / close) : t < close + shut ? 1 : 1 - smoother((t - close - shut) / open);
      if ((look -= dt) <= 0) {
        look = rest();
        const a = rnd() * TAU, size = min(most, -Math.log(1 - rnd()) * glance);
        from[0] = out.gaze[0]; from[1] = out.gaze[1];
        to[0] = clamp(to[0] * 0.4 + cos(a) * size, -most, most); to[1] = clamp(to[1] * 0.4 + sin(a) * size * 0.6, -most, most);
        time = 0.025 + 0.0024 * hypot(to[0] - from[0], to[1] - from[1]); g = 0;
      }
      if (g < 1) { g = min(1, g + dt / time); const k = smoother(g); out.gaze[0] = from[0] + (to[0] - from[0]) * k; out.gaze[1] = from[1] + (to[1] - from[1]) * k; }
      return out;
    },
  };
}

/* On screen */

/** Move SVG groups with their bones: { boneName: element }. Draw each with its joint at 0,0, along x, y down. */
export function bindSVG(skeleton, elements) {
  const list = Object.entries(elements).map(([k, el]) => [skeleton.index(k), el, el.getAttribute('transform')]);
  return {
    update() { const { worldPos: p, worldRot: r } = skeleton; for (const [i, el] of list) el.setAttribute('transform', `translate(${p[i * 3].toFixed(2)} ${p[i * 3 + 1].toFixed(2)}) rotate(${((2 * atan2(r[i * 4 + 2], r[i * 4 + 3]) * 180) / PI).toFixed(2)})`); },
    destroy() { for (const [, el, was] of list) if (was === null) el.removeAttribute('transform'); else el.setAttribute('transform', was); },
  };
}

/** Copy local transforms onto three.js bones, matched by name or else by order. */
export function bindThree(skeleton, bones) {
  const list = skeleton.names.map((k, i) => (Array.isArray(bones) ? bones.find((b) => b.name === k) || bones[i] : bones[k]));
  return { update() { list.forEach((b, i) => { if (b) { b.position.fromArray(skeleton.pos, i * 3); b.quaternion.fromArray(skeleton.rot, i * 4); } }); }, destroy() { list.length = 0; } };
}

/** Move a canvas into a bone's frame, to draw what hangs on it: ctx.save(), enterBone(), draw, ctx.restore(). */
export function enterBone(ctx, skeleton, k) {
  const i = skeleton.index(k), { worldPos: p, worldRot: r } = skeleton;
  ctx.translate(p[i * 3], p[i * 3 + 1]); ctx.rotate(2 * atan2(r[i * 4 + 2], r[i * 4 + 3]));
}

/**
 * The loop. step(dt) runs at a fixed `hz` and draw(alpha, dt) once a frame, alpha of the way between two
 * steps; hz: 0 steps once a frame by the real time, which suits the parts above. Stops off screen, in a
 * hidden tab, and when step returns false, until wake(). Under reduced motion only `still()` is called,
 * then and on wake(), to jump to the result and draw it. `onSlow(ms)` hears the smoothed frame time.
 */
export function runRig(el, { step, draw, still = null, hz = 120, onSlow = null }) {
  const h = hz ? 1 / hz : 1 / 60, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let id = 0, last = 0, owed = 0, seen = true, paused = false, asleep = false, dead = false, mean = 16;
  const frame = (now) => {
    id = 0;
    const gap = last ? (now - last) / 1000 : h;
    last = now;
    mean += (min(gap * 1000, 100) - mean) * 0.05;
    owed += min(gap, 0.1);
    const one = hz ? h : owed / Math.ceil(owed / h - 1e-3);
    while (owed >= one - 1e-9 && owed > 0) { owed -= one; if (step(one) === false) { asleep = true; owed = 0; } }
    if (!hz) owed = 0;
    draw(owed / h, gap);
    if (onSlow) onSlow(mean);
    start();
  };
  const start = () => { if (!id && !dead && !paused && !asleep && seen && !document.hidden && !calm.matches) id = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(id); id = 0; last = 0; };
  const check = () => { if (calm.matches || document.hidden || !seen) { stop(); if (calm.matches && !dead) still?.(); } else start(); };
  const watch = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => { seen = e.isIntersecting; check(); }) : null;
  watch?.observe(el);
  document.addEventListener('visibilitychange', check);
  calm.addEventListener('change', check);
  check();
  return {
    get paused() { return paused; },
    get calm() { return calm.matches; },
    pause() { paused = true; stop(); },
    play() { paused = false; asleep = false; start(); },
    wake() { asleep = false; if (calm.matches) still?.(); else start(); },
    destroy() { dead = true; stop(); watch?.disconnect(); document.removeEventListener('visibilitychange', check); calm.removeEventListener('change', check); },
  };
}
