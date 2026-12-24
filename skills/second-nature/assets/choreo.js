/**
 * second-nature · choreo.js
 *
 * The animator's toolbox: timing, spacing and overlap you can scrub, reverse and interrupt.
 * Everything here is closed-form in time, so the same moment always looks the same, at any frame
 * rate. The one simulation, follow(), runs on a fixed step and can be baked. Built on physics.js.
 *
 * Easing from meaning (each returns p → progress, for p from 0 to 1)
 *   sCurve(leave, arrive)          how slowly it leaves, how softly it arrives: two separate numbers
 *   overshoot(percent, count)      passes the mark by exactly this much, this many times, then rests
 *   anticipate(percent, { then })  goes back first, by this much
 *   settle(quick)                  arrives early and creeps the last of the way: a moving hold
 *   bounce(keep, count)            dropped under gravity; .contacts lists when it hits
 *   springEase(spring)             a spring from physics.js as { ease, duration }
 *   cssEase(ease)                  any of them as CSS linear()
 *   MATERIALS                      starting overshoot, squash and lag for paper, wood, rubber and others
 *
 * Poses and time
 *   keys(poses)                    poses with their own ease out and ease in, arcs, passing poses, held cels
 *   timeline(options)              tracks of poses, callbacks and timelines, with labels and cues
 *
 * Body
 *   follow(chain, options)         each part lags the one before it, drags and settles
 *   squash(k) · stretch(vx, vy)    deformation that keeps the area, on the axis of travel
 *   smear(points, dx, dy)          one outline that covers the whole jump of a fast frame
 *   stagger(items, options)        delays by index, distance, path, reading order or seed
 *
 * Handmade time
 *   onTwos(t) · exposure(holds)    time in held drawings: a steady step, or an exposure sheet
 *   wobble(seed, tick) · boil(points, drawing)   the hand's error: placement, and line
 *   shutterTimes(t) · shutter(canvas, draw)      real motion blur by sampling the open shutter
 *
 * Units: seconds, pixels, degrees. A pose may use x, y, r (degrees), s, sx, sy, kx, o (opacity), and any
 * attribute or --property. No layout is read. Frames write transform and opacity unless you name more.
 */

import { springAt, springFromBounce, settleTime, SPRINGS, prefersReducedMotion } from './physics.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const TAU = Math.PI * 2;
const smooth = (p) => p * p * (3 - 2 * p);

/* ── Easing from meaning ────────────────────────────────────────────────── */

/** The parameter of a cubic whose x runs 0, a, b, 1 at the place where x = p. a and b stay within 0 to 1. */
function solve(p, a, b) {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  let lo = 0;
  let hi = 1;
  let s = p;
  for (let i = 0; i < 24; i++) {
    const q = 1 - s;
    const x = 3 * q * q * s * a + 3 * q * s * s * b + s * s * s - p;
    if (Math.abs(x) < 1e-7) break;
    if (x > 0) hi = s; else lo = s;
    const d = 3 * q * q * a + 6 * q * s * (b - a) + 3 * s * s * (1 - b);
    const next = d > 1e-6 ? s - x / d : -1;
    s = next > lo && next < hi ? next : (lo + hi) / 2; // Newton, kept honest by bisection
  }
  return s;
}

/**
 * An S curve with its two ends set apart. 0 is a hard start or stop, 1 is a long, soft one. These are
 * the "influence" handles of a motion-graphics graph editor, as fractions.
 *   sCurve(0.2, 0.9)   leaves smartly, arrives like something heavy on a good hinge
 */
export function sCurve(leave = 0.3, arrive = 0.7) {
  const a = clamp(leave, 0, 1);
  const b = 1 - clamp(arrive, 0, 1);
  return (p) => {
    const s = solve(p, a, b);
    return s * s * (3 - 2 * s);
  };
}

/**
 * A spring stated as what you see: the first swing goes `percent` past the mark and there are `count`
 * swings (past, back, past …). Each swing is `percent` of the one before, as in any spring, so a second
 * swing after a 5% first one is a quarter of a percent and nobody will see it. Ends at rest, exactly on 1.
 */
export function overshoot(percent = 10, count = 1) {
  const m = clamp(percent / 100, 0.0005, 0.95);
  const n = Math.max(1, Math.round(count));
  const l = Math.log(m);
  const zeta = -l / Math.hypot(Math.PI, l);
  const k = zeta / Math.sqrt(1 - zeta * zeta);
  // In units where the damped frequency is 1: it crosses the mark at c, c + π …, and peaks at π, 2π …
  const end = Math.PI - Math.acos(zeta) + n * Math.PI;
  const peak = n * Math.PI;
  return (p) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    const t = p * end;
    const miss = Math.exp(-k * t) * (Math.cos(t) + k * Math.sin(t));
    return 1 - (t > peak ? miss * (1 - smooth((t - peak) / (end - peak))) : miss);
  };
}

/**
 * Goes the other way by `percent` first, for `lead` of the time, then does the move with `then`.
 * The wind-up slows to a stop before it turns: that short hang is what makes it read as intent.
 */
export function anticipate(percent = 10, { lead = 0.28, then = sCurve(0.25, 0.8) } = {}) {
  const back = percent / 100;
  const slow = sCurve(0.35, 0.65);
  return (p) => (p < lead ? -back * slow(p / lead) : (1 + back) * then((p - lead) / (1 - lead)) - back);
}

/** Most of the way early, then a long creep. `quick` from 4 (even) to 16 (nearly there at a quarter of the time). */
export function settle(quick = 9) {
  const k = Math.max(1, quick);
  const left = (1 + k) * Math.exp(-k);
  const speed = -k * k * Math.exp(-k);
  const b = speed - 2 * left; // a small cubic takes away what a real spring would still have to go
  const a = left - b;
  return (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - (1 + k * p) * Math.exp(-k * p) + p * p * (a + b * p));
}

/**
 * Dropped, not eased: it speeds up until it hits. `keep` is the share of speed kept at each contact
 * (height goes with its square). `.contacts` holds the moments it hits, for squash, sound and dust.
 */
export function bounce(keep = 0.45, count = 3) {
  const e = clamp(keep, 0, 0.95);
  const contacts = [1];
  for (let i = 1; i <= count; i++) contacts.push(contacts[i - 1] + 2 * e ** i);
  const total = contacts[contacts.length - 1];
  const ease = (p) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    const t = p * total;
    if (t <= 1) return t * t;
    let i = 1;
    while (t > contacts[i]) i++;
    const s = t - contacts[i - 1];
    return 1 - s * (2 * e ** i - s);
  };
  ease.contacts = contacts.map((c) => c / total);
  return ease;
}

/** A spring as an ease and the seconds it needs. For motion nobody can grab; otherwise use animate(). */
export function springEase(spring = SPRINGS.snappy) {
  const duration = settleTime({ spring });
  return { duration, ease: (p) => (p <= 0 ? 0 : p >= 1 ? 1 : springAt(p * duration, { spring }).value) };
}

/** Any ease as CSS linear(), with only the points that shape it. `tolerance` is the largest error allowed. */
export function cssEase(ease, { tolerance = 0.002, samples = 240 } = {}) {
  const y = Array.from({ length: samples + 1 }, (_, i) => ease(i / samples));
  const keep = new Set([0, samples]);
  const split = (a, b) => {
    let worst = tolerance;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const off = Math.abs(y[i] - y[a] - ((y[b] - y[a]) * (i - a)) / (b - a));
      if (off > worst) { worst = off; at = i; }
    }
    if (at > 0) { keep.add(at); split(a, at); split(at, b); }
  };
  split(0, samples);
  const stops = [...keep].sort((a, b) => a - b);
  return `linear(${stops.map((i) => +y[i].toFixed(4) + (i && i < samples ? ` ${+((i / samples) * 100).toFixed(2)}%` : '')).join(', ')})`;
}

/**
 * Where to start for a material: overshoot [percent, count], largest squash, and the lag of a loose
 * part in seconds. Estimates to tune by eye, not measurements.
 */
export const MATERIALS = Object.freeze({
  stone: Object.freeze({ over: [0, 0], squash: 0, lag: 0 }),
  glass: Object.freeze({ over: [1, 1], squash: 0, lag: 0 }),
  wood: Object.freeze({ over: [3, 1], squash: 0, lag: 0.02 }),
  metal: Object.freeze({ over: [4, 2], squash: 0, lag: 0.02 }),
  card: Object.freeze({ over: [5, 1], squash: 0.02, lag: 0.04 }),
  paper: Object.freeze({ over: [8, 1], squash: 0.03, lag: 0.08 }),
  clay: Object.freeze({ over: [2, 1], squash: 0.18, lag: 0.04 }),
  leather: Object.freeze({ over: [7, 1], squash: 0.05, lag: 0.07 }),
  cloth: Object.freeze({ over: [14, 2], squash: 0, lag: 0.12 }),
  rubber: Object.freeze({ over: [25, 3], squash: 0.3, lag: 0.06 }),
  jelly: Object.freeze({ over: [30, 4], squash: 0.25, lag: 0.09 }),
});

/* ── Poses ──────────────────────────────────────────────────────────────── */

const RESERVED = new Set(['at', 'out', 'in', 'ease', 'arc', 'through', 'hold']);

/**
 * Poses in time. Each is { at, …channels } and says how it is left and how it is reached:
 *   out      0 to 1, how slowly it leaves this pose (0.3)
 *   in       0 to 1, how softly it arrives in this pose (0.7)
 *   ease     a function for the whole move into this pose, instead of the two above
 *   arc      bows the path into this pose by this share of its length: up for a move across, right for
 *            a move up or down; a negative number bows it the other way
 *   through  a passing pose: goes through without stopping, at the speed its neighbours imply
 *   hold     stays exactly here until the next pose, then jumps
 * A channel a pose leaves out keeps its last value. Channels that are not numbers (a drawing's name) are
 * replaced on the pose, never blended.
 *
 *   const k = keys([{ at: 0, x: 0 }, { at: 0.5, x: 300, arc: 0.2, in: 0.9 }]);
 *   k.at(0.25, out)         writes into `out` and returns it: no allocation
 *   k.velocity(0.25, out)   units per second
 *   k.restSince(t)          when it last came to rest, or t itself while it moves
 */
export function keys(poses) {
  const list = [...poses].sort((a, b) => a.at - b.at);
  if (!list.length) throw new Error('keys: at least one pose');
  const names = [...new Set(list.flatMap((p) => Object.keys(p)))].filter((k) => !RESERVED.has(k));
  const numbers = names.filter((k) => list.every((p) => p[k] === undefined || typeof p[k] === 'number'));
  const held = names.filter((k) => !numbers.includes(k));
  const n = list.length;
  const m = numbers.length;
  const when = Float64Array.from(list, (p) => p.at);
  const fill = (k) => {
    let last = list.find((p) => p[k] !== undefined)[k];
    return list.map((p) => (last = p[k] ?? last));
  };
  const v = new Float64Array(n * m);
  numbers.forEach((k, j) => fill(k).forEach((value, i) => { v[i * m + j] = value; }));
  const cels = held.map(fill);
  const slope = new Float64Array(n * m); // zero at a pose that stops
  for (let i = 1; i < n - 1; i++) {
    if (!list[i].through) continue;
    for (let j = 0; j < m; j++) slope[i * m + j] = (v[(i + 1) * m + j] - v[(i - 1) * m + j]) / (when[i + 1] - when[i - 1] || 1);
  }
  const still = list.map((p, i) => i === n - 1 || Boolean(p.hold)
    || (numbers.every((_, j) => v[i * m + j] === v[(i + 1) * m + j] && !slope[i * m + j] && !slope[(i + 1) * m + j])));
  const X = numbers.indexOf('x');
  const Y = numbers.indexOf('y');
  let hint = 0;

  const segment = (t) => {
    if (t < when[hint]) hint = 0;
    while (hint < n - 1 && t >= when[hint + 1]) hint++;
    return hint;
  };

  const at = (t, out = {}) => {
    const i = segment(t);
    for (let c = 0; c < held.length; c++) out[held[c]] = cels[c][i];
    const a = i * m;
    if (t <= when[0] || i === n - 1 || list[i].hold) {
      for (let j = 0; j < m; j++) out[numbers[j]] = v[a + j];
      return out;
    }
    const next = list[i + 1];
    const b = a + m;
    const span = when[i + 1] - when[i];
    const p = (t - when[i]) / span;
    let done;
    if (next.ease) {
      done = next.ease(p);
      for (let j = 0; j < m; j++) out[numbers[j]] = v[a + j] + (v[b + j] - v[a + j]) * done;
    } else {
      const leave = clamp(list[i].out ?? (list[i].through ? 1 / 3 : 0.3), 0, 1);
      const arrive = clamp(next.in ?? (next.through ? 1 / 3 : 0.7), 0, 1);
      const s = solve(p, leave, 1 - arrive);
      const q = 1 - s;
      done = s * s * (3 - 2 * s);
      const w1 = 3 * q * q * s * leave * span;
      const w2 = 3 * q * s * s * arrive * span;
      for (let j = 0; j < m; j++) out[numbers[j]] = v[a + j] + (v[b + j] - v[a + j]) * done + w1 * slope[a + j] - w2 * slope[b + j];
    }
    if (next.arc && X >= 0 && Y >= 0) {
      const dx = v[b + X] - v[a + X];
      const dy = v[b + Y] - v[a + Y];
      const side = dx > 0 || (dx === 0 && dy > 0) ? 1 : -1;
      const bow = 4 * done * (1 - done) * next.arc * side;
      out.x += dy * bow;
      out.y -= dx * bow;
    }
    return out;
  };

  const before = {};
  return {
    names,
    start: when[0],
    duration: when[n - 1],
    at,
    velocity(t, out = {}) {
      const h = 1 / 480;
      at(t - h, before);
      at(t + h, out);
      for (let j = 0; j < m; j++) out[numbers[j]] = (out[numbers[j]] - before[numbers[j]]) / (2 * h);
      return out;
    },
    restSince(t) {
      let i = segment(t);
      if (t < when[0]) return when[0];
      if (!still[i]) return t;
      while (i > 0 && still[i - 1] && !list[i - 1].hold) i--;
      return when[i];
    },
  };
}

/* ── Handmade time ──────────────────────────────────────────────────────── */

/** Time as held drawings: each stays up for `on` frames of `fps`. on: 0 leaves time alone. */
export function onTwos(t, { on = 2, fps = 24, phase = 0 } = {}) {
  if (!on) return t;
  const step = on / fps;
  return (Math.floor(t / step + phase + 1e-6) - phase) * step;
}

/**
 * An exposure sheet: how many frames each drawing is held, such as [2, 2, 1, 1, 6, 2].
 * at(t) → the number of the drawing on screen. start(i) → when drawing i goes up.
 */
export function exposure(holds, fps = 24) {
  const starts = [0];
  for (const h of holds) starts.push(starts[starts.length - 1] + h / fps);
  return {
    duration: starts[holds.length],
    start: (i) => starts[clamp(i, 0, holds.length)],
    at(t) {
      let i = 0;
      while (i < holds.length - 1 && t + 1e-6 >= starts[i + 1]) i++;
      return i;
    },
  };
}

/** A repeatable number from -1 to 1 for whole-number inputs. */
function hash(seed, a, b = 0) {
  let h = Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul((a | 0) + 0x7f4a7c15, 0x85ebca6b) ^ Math.imul((b | 0) + 0x165667b1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 2147483648 - 1;
}

/** Where a hand put it down, against where it meant to: { x, y, r }, each from -1 to 1. Same seed and tick, same slip. */
export function wobble(seed, tick, out = { x: 0, y: 0, r: 0 }) {
  out.x = hash(seed, tick, 1);
  out.y = hash(seed, tick, 2);
  out.r = hash(seed, tick, 3);
  return out;
}

/**
 * Line boil: the same outline traced again, for drawing number `drawing`. Points move together in long
 * waves, as a hand does, not one by one. `drawings` tracings are cycled and none follows itself.
 */
export function boil(points, drawing, { seed = 1, amount = 1.5, waves = 5, drawings = 3 } = {}) {
  const d = ((drawing % drawings) + drawings) % drawings;
  const n = points.length;
  return points.map(([x, y], i) => {
    const u = (i / n) * TAU;
    let dx = 0;
    let dy = 0;
    for (let w = 1; w <= waves; w++) {
      dx += Math.sin(u * w + hash(seed, d, w) * Math.PI) / w;
      dy += Math.sin(u * w + hash(seed, d, w + 64) * Math.PI) / w;
    }
    return [x + dx * amount * 0.6, y + dy * amount * 0.6];
  });
}

/* ── Timeline ───────────────────────────────────────────────────────────── */

const SVG = 'http://www.w3.org/2000/svg';
const num = (v) => Math.round(v * 1000) / 1000;
const MOVES = ['x', 'y', 'r', 's', 'sx', 'sy', 'kx'];

/** What to do with a pose for this kind of target. Nothing is written when nothing changed. */
function writer(target, names) {
  if (typeof target === 'function') return target;
  if (!target.style && !target.setAttribute) {
    return (v) => { for (const k of names) target[k] = v[k]; };
  }
  const svg = target.namespaceURI === SVG;
  const moves = names.some((k) => MOVES.includes(k));
  const rest = names.filter((k) => !MOVES.includes(k));
  const last = {};
  return (v) => {
    if (moves) {
      const { x = 0, y = 0, r = 0, s = 1, sx = 1, sy = 1, kx = 0 } = v;
      const t = svg
        ? `translate(${num(x)} ${num(y)}) rotate(${num(r)})${kx ? ` skewX(${num(kx)})` : ''} scale(${num(s * sx)} ${num(s * sy)})`
        : `translate3d(${num(x)}px,${num(y)}px,0) rotate(${num(r)}deg)${kx ? ` skewX(${num(kx)}deg)` : ''} scale(${num(s * sx)},${num(s * sy)})`;
      if (t !== last.move) {
        last.move = t;
        if (svg) target.setAttribute('transform', t); else target.style.transform = t;
      }
    }
    for (const k of rest) {
      const value = typeof v[k] === 'number' ? num(v[k]) : v[k];
      if (value === last[k]) continue;
      last[k] = value;
      if (k === 'o') target.style.opacity = value;
      else if (k.startsWith('--')) target.style.setProperty(k, value);
      else target.setAttribute(k, value);
    }
  };
}

/**
 * A film you can hold in your hand.
 *
 *   const film = timeline({ loop: true, on: 2 });
 *   film.add(el, [{ at: 0, x: 0 }, { at: 0.5, x: 300, arc: 0.2 }], { at: 1, wobble: { seed: 3, px: 0.6 } });
 *   film.add((p) => draw(p), { at: 2, duration: 1, ease: overshoot(8) });   // a plain callback
 *   film.add(otherTimeline, { at: 4 });                                     // a scene inside a scene
 *   film.label('land', 1.5).cue(1.5, thud);
 *   film.play(); film.pause(); film.reverse(); film.seek('land'); film.rate = 0.25;
 *   film.redirect(el, { x: 40 });   // a hand takes it: springs there from its present speed
 *   film.rejoin(el);                // and lets it go back to the film
 *
 * Changing speed or direction is itself a spring (`inertia` seconds), so pause coasts to a stop.
 * `on` is how many 24ths of a second each drawing is held; a track may set its own (0 is smooth), and
 * `film.on` can change while it plays. A track's `wobble` moves a piece only when a hand has moved it.
 * Under prefers-reduced-motion play() shows `still` (or the end) and stops; play({ force: true }) is for
 * a person who pressed play. The loop stops at rest, in a hidden tab, and while `view` is off screen.
 */
export function timeline({ loop = false, duration: fixed, on = 0, fps = 24, speed = 1, inertia = 0.25, still, view, respectReducedMotion = true, onUpdate, onEnd } = {}) {
  const tracks = [];
  const labels = new Map();
  const cues = [];
  const slip = { x: 0, y: 0, r: 0 };
  const clock = springFromBounce(Math.max(inertia, 0.02), 0);
  let length = 0;
  let time = 0;
  let wall = 0;
  let rate = 0;
  let goal = 0;
  let change = null; // the spring between two speeds: { from, velocity, at }
  let frame = 0;
  let then = 0;
  let seen = true;
  let dead = false;

  const total = () => fixed ?? length;
  const place = (t) => (typeof t === 'number' ? t : labels.get(t) ?? fail(t));
  const fail = (t) => { throw new Error(`timeline: no such label, track or channel: ${t}`); };
  const find = (target) => tracks.find((k) => k.target === target && k.poses) ?? fail('track');

  function render(t, step = api.on) {
    for (const k of tracks) {
      const own = k.on ?? step;
      const local = onTwos(t, { on: own, fps }) - k.at;
      if (k.child) { k.child.render(clamp(local * k.speed, 0, k.child.duration), own); continue; }
      if (!k.poses) {
        const p = clamp(k.duration ? local / k.duration : local >= 0 ? 1 : 0, 0, 1);
        if (p !== k.last) k.target(k.ease ? k.ease((k.last = p)) : (k.last = p), local);
        continue;
      }
      const v = k.poses.at(local, k.value);
      for (const name of k.loose) v[name] = 0;
      if (k.live) carry(k, v);
      if (k.wobble && own) {
        const tick = Math.round((k.poses.restSince(local) + k.at) * fps / own);
        const { seed = 1, px = 0.6, deg = 0.25 } = k.wobble;
        wobble(seed, tick, slip);
        v.x += slip.x * px;
        v.y += slip.y * px;
        v.r += slip.r * deg;
      }
      k.write(v, local);
    }
    onUpdate?.(t);
  }

  /** Add what is left of a hand's push: a spring from where it was to where the pose, or the hand, wants it. */
  function carry(k, v) {
    let busy = false;
    for (const name in k.live) {
      const l = k.live[name];
      const s = springAt(wall - l.at, { from: l.off, to: 0, velocity: l.speed, spring: l.spring });
      const resting = Math.abs(s.value) < 0.001 && Math.abs(s.velocity) < 0.01;
      l.resting = resting;
      if (resting && l.goal === null) { delete k.live[name]; continue; }
      if (!resting) busy = true;
      v[name] = (l.goal ?? v[name]) + (resting ? 0 : s.value);
    }
    k.busy = busy;
    if (!Object.keys(k.live).length) k.live = null;
  }

  function steer(k, name, to, spring) {
    if (!k.poses.names.includes(name)) fail(name);
    const local = onTwos(time, { on: k.on ?? api.on, fps }) - k.at;
    const base = k.poses.at(local, {})[name];
    const pace = k.poses.velocity(local, {})[name] * rate;
    const l = k.live?.[name];
    let value = base;
    let velocity = pace;
    if (l) {
      const s = springAt(wall - l.at, { from: l.off, to: 0, velocity: l.speed, spring: l.spring });
      value = (l.goal ?? base) + s.value;
      velocity = s.velocity + (l.goal === null ? pace : 0);
    }
    (k.live ??= {})[name] = { goal: to, off: value - (to ?? base), speed: velocity - (to === null ? pace : 0), at: wall, spring };
    k.busy = true;
  }

  /** Move the clock on by dt seconds of real time. The frame loop calls this; so can a test or an exporter. */
  function advance(dt) {
    wall += dt;
    const was = rate;
    if (change) {
      const s = springAt(wall - change.at, { from: change.from, to: goal, velocity: change.velocity, spring: clock });
      rate = s.value;
      change.now = s.velocity;
      if (Math.abs(rate - goal) < 0.004 && Math.abs(s.velocity) < 0.05) { rate = goal; change = null; }
    }
    const from = time;
    let to = from + ((was + rate) / 2) * dt;
    const end = total();
    if (loop && end > 0) {
      fire(from, to);
      if (to >= end) fire(0, (to -= end * Math.floor(to / end)), true);
      if (to < 0) to += end * Math.ceil(-to / end);
    } else {
      to = clamp(to, 0, end);
      fire(from, to);
      if ((to === end && rate > 0) || (to === 0 && rate < 0)) {
        rate = goal = 0;
        change = null;
        time = to;
        render(time);
        onEnd?.();
        return;
      }
    }
    time = to;
    render(time);
  }

  /** Cues fire once, going forward, when the film passes them. Scrubbing is silent. */
  function fire(a, b, first = false) {
    if (b <= a && !first) return;
    for (const c of cues) if ((c.at > a || (first && c.at === 0)) && c.at <= b) c.fn();
  }

  const moving = () => rate !== 0 || goal !== 0 || tracks.some((k) => k.live && k.busy);
  const hidden = () => typeof document !== 'undefined' && document.hidden;
  function tick(now) {
    frame = 0;
    if (dead || hidden() || !seen) return;
    advance(Math.min((now - then) / 1000, 0.1));
    then = now;
    if (moving()) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame || dead || hidden() || !seen || !moving() || typeof requestAnimationFrame !== 'function') return;
    then = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function go(to) {
    if (to !== goal || change) {
      if (inertia > 0) change = { from: rate, velocity: change?.now ?? 0, at: wall, now: 0 };
      else rate = to;
      goal = to;
    }
    wake();
    return api;
  }

  const watch = view && typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((entries) => { seen = entries[entries.length - 1].isIntersecting; wake(); })
    : null;
  watch?.observe(view);
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', wake);

  const api = {
    on,
    add(target, poses, options) {
      const plain = !Array.isArray(poses) && typeof poses?.at !== 'function';
      const o = (plain ? poses : options) ?? {};
      const at = place(o.at ?? 0);
      const track = { target, at, on: o.on, value: {}, live: null, busy: false };
      if (typeof target.render === 'function') {
        track.child = target;
        track.speed = o.speed ?? 1;
        length = Math.max(length, at + target.duration / track.speed);
      } else if (plain) {
        track.duration = o.duration ?? 0;
        track.ease = o.ease;
        length = Math.max(length, at + track.duration);
      } else {
        track.poses = Array.isArray(poses) ? keys(poses) : poses;
        track.wobble = o.wobble;
        track.loose = o.wobble ? ['x', 'y', 'r'].filter((k) => !track.poses.names.includes(k)) : [];
        track.write = writer(target, [...track.poses.names, ...track.loose]);
        length = Math.max(length, at + track.poses.duration);
      }
      tracks.push(track);
      return api;
    },
    label(name, at = length) { labels.set(name, at); return api; },
    cue(at, fn) { cues.push({ at: place(at), fn }); return api; },
    render,
    advance,
    seek(t) {
      time = clamp(place(t), 0, total());
      render(time);
      return api;
    },
    play({ from, force = false } = {}) {
      if (from !== undefined) api.seek(from);
      if (respectReducedMotion && !force && prefersReducedMotion()) return api.seek(still ?? total());
      if (!loop && time >= total() && speed > 0) time = 0;
      return go(speed);
    },
    reverse() { return go(-(goal || speed)); },
    pause() { return go(0); },
    toggle() { return goal ? api.pause() : api.play({ force: true }); },
    redirect(target, to, { spring = SPRINGS.release } = {}) {
      const k = find(target);
      for (const name in to) steer(k, name, to[name], spring);
      wake();
      return api;
    },
    rejoin(target, { spring = SPRINGS.smooth } = {}) {
      const k = find(target);
      for (const name in k.live ?? {}) steer(k, name, null, spring);
      wake();
      return api;
    },
    get time() { return time; },
    get duration() { return total(); },
    get playing() { return goal !== 0; },
    get rate() { return rate; },
    set rate(v) { speed = v || speed; go(v); },
    get labels() { return Object.fromEntries(labels); },
    destroy() {
      dead = true;
      if (frame) cancelAnimationFrame(frame);
      watch?.disconnect();
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', wake);
      tracks.length = cues.length = 0;
    },
  };
  return api;
}

/* ── Body ───────────────────────────────────────────────────────────────── */

const STEP = 1 / 120;

/**
 * Follow-through: a chain where each part chases the one before it on a spring, so the end drags
 * behind when the root moves and swings past when it stops.
 *
 *   const tail = follow(5, { lag: 0.08, bounce: 0.45 });
 *   tail.update(rootAngle, dt);        // each frame; then read tail.values[i]
 *   follow([ear, tip], { nested: true })   // or give it elements: it writes their rotation
 *
 * `lag` is roughly how far each part runs behind, in seconds. `taper` slows each part a little more
 * than the last, as a thinning tail does. With `nested`, values are relative to the part before, for
 * elements inside one another. Steps of 1/120 s with the root's path interpolated, so 60, 90 and 120 Hz
 * agree and a dropped frame does no harm.
 *
 *   const tail = follow(5).bake((t) => angle(t), 14, { loop: true });
 *   tail(t, i)                          // the whole performance as a function of time: it can be scrubbed
 */
export function follow(chain, { lag = 0.08, bounce: life = 0.4, taper = 1.1, nested = false, write } = {}) {
  const parts = Array.isArray(chain) ? chain : null;
  const n = parts ? parts.length : chain;
  // A spring of perceptual duration d trails a steady move by about 2ζ/ω = (1 − bounce)·d/π seconds.
  const move = Array.from({ length: n }, (_, i) => {
    const spring = springFromBounce((lag * taper ** i * Math.PI) / (1 - clamp(life, 0, 0.9)), clamp(life, 0, 0.9));
    const a = springAt(STEP, { from: 1, to: 0, velocity: 0, spring });
    const b = springAt(STEP, { from: 0, to: 0, velocity: 1, spring });
    return [a.value, b.value, a.velocity, b.velocity];
  });
  const x = new Float64Array(n);
  const v = new Float64Array(n);
  const old = new Float64Array(n);
  const values = new Float64Array(n);
  let head = 0;
  let owed = 0;
  let started = false;
  let moving = false;

  const put = write ?? (parts ? (part, value) => {
    if (part.namespaceURI === SVG) part.setAttribute('transform', `rotate(${num(value)})`);
    else part.style.rotate = `${num(value)}deg`;
  } : null);

  function show(mix) {
    let before = head;
    for (let i = 0; i < n; i++) {
      const at = old[i] + (x[i] - old[i]) * mix;
      values[i] = nested ? at - before : at;
      before = at;
      if (put && parts) put(parts[i], values[i], i);
    }
  }
  const api = {
    values,
    get moving() { return moving; },
    set(value) {
      head = value;
      owed = 0;
      started = true;
      moving = false;
      x.fill(value); old.fill(value); v.fill(0);
      show(1);
      return api;
    },
    update(value, dt) {
      if (!started) return api.set(value);
      const span = Math.min(dt, 0.25);
      const from = head;
      let clock = -owed;
      owed += span;
      moving = Math.abs(value - from) > 1e-4;
      while (owed >= STEP) {
        owed -= STEP;
        clock += STEP;
        let target = span > 0 ? from + (value - from) * clamp(clock / span, 0, 1) : value;
        for (let i = 0; i < n; i++) {
          const m = move[i];
          const off = x[i] - target;
          old[i] = x[i];
          x[i] = target + m[0] * off + m[1] * v[i];
          v[i] = m[2] * off + m[3] * v[i];
          target = x[i];
        }
      }
      head = value;
      for (let i = 0; i < n && !moving; i++) moving = Math.abs(x[i] - value) > 0.002 || Math.abs(v[i]) > 0.02;
      show(owed / STEP);
      return api;
    },
    bake(path, duration, { fps = 60, loop = false } = {}) {
      const frames = Math.round(duration * fps);
      const film = new Float32Array((frames + 1) * n);
      api.set(path(0));
      for (let f = loop ? -frames : 0; f <= frames; f++) { // a loop is run twice, so its end meets its start
        if (f > (loop ? -frames : 0)) api.update(path(((f + frames) % frames || (f === frames && !loop ? frames : 0)) / fps), 1 / fps);
        if (f >= 0) film.set(values, f * n);
      }
      return (t, i) => {
        const p = loop ? (((t / duration) % 1) + 1) % 1 : clamp(t / duration, 0, 1);
        const f = Math.min(frames - 1, Math.floor(p * frames));
        const k = f * n + i;
        return film[k] + (film[k + n] - film[k]) * (p * frames - f);
      };
    },
  };
  return api;
}

/** Shorter by k (0.2 is a fifth) and wider to match, so the area stays the same. A negative k is a stretch. */
export function squash(k, out = {}) {
  out.sy = 1 - clamp(k, -2, 0.9);
  out.sx = 1 / out.sy;
  return out;
}

/**
 * Stretch along the direction of travel, by speed, without turning the picture. `per` is the stretch for
 * each 1000 units a second. Returns { along, across, angle } and a, b, c, d for matrix() or setTransform().
 */
export function stretch(vx, vy, { per = 0.12, max = 0.4 } = {}, out = {}) {
  const speed = Math.hypot(vx, vy);
  const along = 1 + max * (1 - Math.exp((-speed * per) / 1000 / max)); // eases into its limit
  const across = 1 / along;
  const c = speed ? vx / speed : 1;
  const s = speed ? vy / speed : 0;
  out.along = along;
  out.across = across;
  out.angle = (Math.atan2(s, c) * 180) / Math.PI;
  out.a = along * c * c + across * s * s;
  out.b = out.c = (along - across) * c * s;
  out.d = along * s * s + across * c * c;
  return out;
}

/** The outer edge of a set of points, anticlockwise on a y-up page. */
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const half = (list) => {
    const h = [];
    for (const q of list) {
      while (h.length > 1) {
        const [ax, ay] = h[h.length - 2];
        const [bx, by] = h[h.length - 1];
        if ((bx - ax) * (q[1] - ay) - (by - ay) * (q[0] - ax) > 0) break;
        h.pop();
      }
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half(p.reverse())];
}

/**
 * A smear frame: one shape from where it is back to where it was a frame ago (dx, dy is the move just
 * made), the tail pinched by `taper`. For one frame, on a move longer than half the object's own size.
 * The outline becomes its outer edge, so use it for simple shapes.
 */
export function smear(points, dx, dy, { taper = 0.45, reach = 1 } = {}) {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of points) { cx += x / points.length; cy += y / points.length; }
  return hull([...points, ...points.map(([x, y]) => [cx + (x - cx) * (1 - taper) - dx * reach, cy + (y - cy) * (1 - taper) - dy * reach])]);
}

/**
 * Delays in seconds, one for each item. Items are points [x, y], or a count when only order matters.
 *   by 'index'      one after another; from 'start', 'end', 'center', 'edges' or an index
 *   by 'distance'   a ripple from `from: [x, y]`: a pointer, or whatever caused it
 *   by 'path'       in the order a line passes them: `path` is a list of points
 *   by 'reading'    along rows, then down; `rtl` for right to left
 *   by 'seed'       scattered, the same way every time
 * `total` is the longest delay; or give `each`, the seconds between neighbours in order. `ease` bends the
 * spread, so the first few can go off quickly and the rest in a crowd.
 */
export function stagger(items, { by = 'index', from = 'start', total, each, path, rtl = false, row = 24, seed = 1, ease } = {}) {
  const n = typeof items === 'number' ? items : items.length;
  if (!n) return [];
  let rank;
  if (by === 'index') {
    const origin = { start: 0, end: n - 1, center: (n - 1) / 2, edges: (n - 1) / 2 }[from] ?? from;
    rank = Array.from({ length: n }, (_, i) => Math.abs(i - origin));
    if (from === 'edges') rank = rank.map((d) => origin - d);
  } else if (by === 'seed') {
    rank = Array.from({ length: n }, (_, i) => hash(seed, i));
  } else if (by === 'distance') {
    rank = items.map(([x, y]) => Math.hypot(x - from[0], y - from[1]));
  } else if (by === 'path') {
    rank = items.map((p) => alongPath(p, path));
  } else {
    // Rows are found, not assumed: an item joins a row while its top is within `row` of the row's first
    const order = items.map((p, i) => [p[0], p[1], i]).sort((a, b) => a[1] - b[1]);
    let line = 0;
    let top = order[0][1];
    for (const o of order) { if (o[1] - top > row) { line++; top = o[1]; } o.push(line); }
    order.sort((a, b) => a[3] - b[3] || (rtl ? b[0] - a[0] : a[0] - b[0]));
    rank = [];
    order.forEach((o, i) => { rank[o[2]] = i; });
  }
  const low = Math.min(...rank);
  const span = Math.max(...rank) - low || 1;
  const longest = total ?? (each ?? 0.04) * (by === 'index' || by === 'reading' ? span : n - 1);
  return rank.map((r) => (ease ? ease((r - low) / span) : (r - low) / span) * longest);
}

function alongPath([x, y], path) {
  let best = Infinity;
  let at = 0;
  let run = 0;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1];
    const dx = path[i][0] - ax;
    const dy = path[i][1] - ay;
    const long = Math.hypot(dx, dy);
    const p = long ? clamp(((x - ax) * dx + (y - ay) * dy) / (long * long), 0, 1) : 0;
    const off = Math.hypot(x - ax - dx * p, y - ay - dy * p);
    if (off < best) { best = off; at = run + long * p; }
    run += long;
  }
  return at;
}

/* ── Shutter ────────────────────────────────────────────────────────────── */

/**
 * The moments one frame sees while the shutter is open: `samples` of them, spread evenly and centred on t.
 * 180 degrees is half the frame, the film habit; 360 is all of it; 0 is a still photograph.
 */
export function shutterTimes(t, { fps = 60, angle = 180, samples = 8 } = {}, out = []) {
  const open = angle / 360 / fps;
  const n = angle > 0 ? Math.max(1, Math.round(samples)) : 1;
  out.length = n;
  for (let i = 0; i < n; i++) out[i] = t + ((i + 0.5) / n - 0.5) * open;
  return out;
}

/**
 * Motion blur as a camera makes it: several moments drawn and averaged, so a curve blurs as a curve and a
 * turning thing blurs more at its tip. Draw only the moving part with it, over a still background.
 *
 *   const lens = shutter(canvas, (ctx, t) => drawKnife(ctx, t), { angle: 180, width: 900, height: 600 });
 *   lens.render(t, travel);   // travel: pixels moved in the last frame. It picks the samples, 1 to `max`
 *   ctx.drawImage(lens.canvas, 0, 0);
 *
 * With `canvas` null it makes its own. It costs one draw for each sample: give it small areas.
 */
export function shutter(canvas, draw, { fps = 60, angle = 180, max = 16, width, height } = {}) {
  const own = canvas ?? document.createElement('canvas');
  const one = document.createElement('canvas');
  one.width = own.width = width ?? own.width;
  one.height = own.height = height ?? own.height;
  const sum = own.getContext('2d');
  const ctx = one.getContext('2d');
  const times = [];
  const setting = { fps, angle, samples: 1 };
  return {
    canvas: own,
    render(t, travel = 32) {
      // One sample for every two pixels of blur is enough for the steps between them to disappear
      setting.samples = clamp(Math.ceil((Math.abs(travel) * angle) / 720), 1, max);
      shutterTimes(t, setting, times);
      sum.setTransform(1, 0, 0, 1, 0, 0);
      sum.clearRect(0, 0, own.width, own.height);
      for (let i = 0; i < times.length; i++) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, one.width, one.height);
        draw(ctx, times[i]);
        // A running mean, right for see-through pixels too: scale down what is there, then add its share
        const share = 1 / (i + 1);
        if (i) {
          sum.globalCompositeOperation = 'destination-in';
          sum.globalAlpha = 1 - share;
          sum.fillRect(0, 0, own.width, own.height);
          sum.globalCompositeOperation = 'lighter';
        }
        sum.globalAlpha = share;
        sum.drawImage(one, 0, 0);
        sum.globalCompositeOperation = 'source-over';
        sum.globalAlpha = 1;
      }
      return own;
    },
    destroy() {
      one.width = one.height = 0;
      if (!canvas) own.width = own.height = 0;
    },
  };
}
