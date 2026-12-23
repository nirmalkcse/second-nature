/**
 * second-nature · simulate.js
 *
 * Things that move because of what they are made of: cloth, rope, soft shapes, blocks that stack,
 * flocks, sparks, water. Small, stable, seeded and repeatable.
 *
 *   createWorld(options)        ropes, cloth and soft shapes from particles and constraints (XPBD, small steps)
 *   FABRICS                     weight and stiffness of real cloth: voile, percale, linen, terry, denim, silk
 *   createWind(options)         gusts with the spectrum of real wind, carried across the scene
 *   ball · floor · tub · rod    things to bump into, as distance functions
 *   createBodies(options)       2D discs, boxes and convex shapes: friction, bounce, stacks, sleep
 *   createFlock(options)        birds, fish or people that steer by their neighbours
 *   createParticles(options)    many short-lived points: dust, sparks, rain, confetti
 *   createWater(options)        a water surface as a grid of heights: drops, wakes, reflections off edges
 *   play(sim, draw, options)    the loop: fixed steps, blended frames, stops at rest and out of sight
 *   grabbable(el, sim, options) take hold of any point with pointer or keyboard
 *   bake(sim, options)          record a run: loops, compact, plays with no solver
 *   packBake · unpackBake       a recording as a string, and back
 *   bakedKeyframes(b, i)        one body of a recording as Web Animations keyframes
 *   bakedPaths(b, order)        a recorded outline as SVG path strings, one per frame
 *   clothMesh(world, cloth)     positions, normals and UVs for WebGL, refined to a smooth surface
 *   drawCloth(ctx, world, cloth, look) · drawRope(ctx, world, rope, look)   on a 2D canvas
 *   metres(m, px)               what a pixel is worth, and gravity in pixels
 *   wave(turns)                 a sine that gives the same bits on every machine
 *
 * Units are metres, kilograms, seconds and newtons, Y up. For a screen, use gravity [0, 9.81, 0]
 * and a scale from metres(). Inside the solvers only + − × ÷ and square root are used, which every
 * browser must round the same way, so the same seed and inputs give the same result everywhere.
 *
 * Sources of the maths: Macklin 2016 (XPBD), Macklin 2019 (small steps), Müller 2005 (shape
 * matching), Teschner 2003 (spatial hash), Bergou 2006 (quadratic bending), Kaimal 1972 (gusts),
 * Catto 2024 (soft contacts), Reynolds 1987 (flocks), Müller 2008 (water columns).
 * No smoke or ink here: a grid of fluid belongs in a shader or in a recording.
 */

import { mulberry32 } from './shapes.js';

const TAU = Math.PI * 2;
const { sqrt, abs, min, max, floor: down, ceil, fround, round } = Math;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** Sine of a number of whole turns, from + − × only: the same bits on every machine. Error under 1e-7. */
export function wave(turns) {
  let x = turns - down(turns + 0.5);
  if (x > 0.25) x = 0.5 - x; else if (x < -0.25) x = -0.5 - x;
  const a = x * TAU, s = a * a;
  return a * (1 - s * (1 / 6 - s * (1 / 120 - s * (1 / 5040 - s * (1 / 362880 - s / 39916800)))));
}

/** If `px` pixels stand for `m` metres: the scale, and gravity in px/s² (what a CSS or canvas toy needs). */
export function metres(m, px) {
  const scale = px / m;
  return { scale, gravity: 9.81 * scale, toPx: (v) => v * scale, toMetres: (v) => v / scale };
}

/* ── Wind ────────────────────────────────────────────────────────────────── */

/**
 * Wind as a frozen pattern of gusts blown past at the mean speed (Taylor's hypothesis), so a gust
 * reaches the grass, then the sheet, then the socks. The pattern has the Kaimal spectrum: slow
 * swells carry most of the energy, quick flutters little.
 *   speed    mean, m/s, at the height of the scene (a forecast is for 10 m up: use 0.5 to 0.7 of it)
 *   gust     standard deviation over mean: 0.1 open sea, 0.2 to 0.3 a garden, 0.4 a street
 *   scale    metres of air in a typical gust, about 5 times the height above ground
 */
export function createWind({ speed = 4, heading = [0, 0, -1], gust = 0.25, scale = 11, seed = 1, samples = 2048, spacing = 0.25 } = {}) {
  const random = mulberry32(seed);
  const length = samples * spacing;
  /** Unit-variance, periodic, one row each for along, across and up. */
  const table = [1, 0.4, 0.2].map((size) => {
    const row = new Float32Array(samples);
    let energy = 0;
    for (let k = 1; k < 260; k = max(k + 1, round(k * 1.09))) {
      const n = (k * scale * size) / length;
      const step = max(1, round(k * 0.09));
      const power = (4 * scale * size) / Math.pow(1 + 6 * n, 5 / 3) * (step / length);
      const a = fround(sqrt(2 * power)), phase = random();
      energy += (a * a) / 2;
      for (let i = 0; i < samples; i++) row[i] += a * wave((k * i) / samples + phase);
    }
    const unit = fround(1 / sqrt(energy));
    for (let i = 0; i < samples; i++) row[i] *= unit;
    return row;
  });
  const read = (row, metre) => {
    const x = metre / spacing, i = down(x), f = x - i;
    const a = row[((i % samples) + samples) % samples], b = row[(((i + 1) % samples) + samples) % samples];
    return a + (b - a) * f;
  };
  const wind = {
    speed, gust, heading, table: table[0], length, spacing,
    /** Metres of air that have gone by. */
    travelled: 0,
    advance(dt) { wind.travelled += wind.speed * dt; },
    /** Velocity of the air at a place, written into `out`. */
    at(out, x = 0, y = 0, z = 0) {
      const hx = wind.heading[0], hy = wind.heading[1], hz = wind.heading[2];
      const along = x * hx + y * hy + z * hz, cross = x * hz - z * hx;
      // the front of a gust is ragged, not a wall
      const air = wind.travelled - along + 0.55 * wave(cross * 0.21 + y * 0.13) + 0.2 * wave(cross * 0.63 + 0.3);
      const s = wind.speed, g = wind.gust;
      // half a metre to a metre across: the eddies that make cloth ripple and not just swing
      const u = max(0, s * (1 + g * read(table[0], air) + g * 0.7 * read(table[1], air * 2.3 + cross * 3.7 + y * 2.1)));
      const v = s * g * 0.8 * read(table[1], air + cross * 0.5), w = s * g * 0.45 * read(table[2], air - cross * 0.7 + y);
      out[0] = hx * u + hz * v; out[1] = hy * u + w; out[2] = hz * u - hx * v;
      return out;
    },
  };
  return wind;
}

/* ── Things to bump into ─────────────────────────────────────────────────── */
/* Each returns the distance to its surface (negative inside) and writes the way out into `n`. `box` is
   the space it fills, low corner then high, so that cloth nowhere near it costs nothing. Yours may leave it out. */
const boxed = (box, hit) => Object.assign(hit, { box });
const FAR = 1e9;

/** The ground, at height y. */
export const floor = (y = 0) => boxed([-FAR, -FAR, -FAR, FAR, y, FAR], (px, py, pz, n) => { n[0] = 0; n[1] = 1; n[2] = 0; return py - y; });
/** A ball. */
export const ball = (x, y, z, r) => boxed([x - r, y - r, z - r, x + r, y + r, z + r], (px, py, pz, n) => {
  const a = px - x, b = py - y, c = pz - z, d = sqrt(a * a + b * b + c * c) || 1e-9;
  n[0] = a / d; n[1] = b / d; n[2] = c / d;
  return d - r;
});
/** A rod with round ends from a to b. */
export const rod = (a, b, r) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1;
  return boxed([0, 1, 2, 0, 1, 2].map((c, i) => (i < 3 ? min(a[c], b[c]) - r : max(a[c], b[c]) + r)), (px, py, pz, n) => {
    const t = clamp(((px - a[0]) * d[0] + (py - a[1]) * d[1] + (pz - a[2]) * d[2]) / l, 0, 1);
    const x = px - a[0] - d[0] * t, y = py - a[1] - d[1] * t, z = pz - a[2] - d[2] * t, s = sqrt(x * x + y * y + z * z) || 1e-9;
    n[0] = x / s; n[1] = y / s; n[2] = z / s;
    return s - r;
  });
};
/** An open basket: a wall of radius r at the foot and `top` at the rim, standing at y, h high. Holds things in, and keeps them out. */
export const tub = (x, y, z, r, h, top = r, base = 0.02) => boxed([x - top - 0.1, y - 0.1, z - top - 0.1, x + top + 0.1, y + h + 0.1, z + top + 0.1], (px, py, pz, n) => {
  const a = px - x, c = pz - z, d = sqrt(a * a + c * c) || 1e-9, t = clamp((py - y) / h, 0, 1), wall = r + (top - r) * t, gap = wall - d;
  if (py > y + h + 0.02 || py < y - 0.05) return 1;
  if (gap > 0) { // inside: the nearer of base and wall
    if (py - y - base < gap) { n[0] = 0; n[1] = 1; n[2] = 0; return py - y - base; }
    n[0] = -a / d; n[1] = 0; n[2] = -c / d; return gap;
  }
  n[0] = a / d; n[1] = 0; n[2] = c / d; return -gap;
});

/* ── Particles joined by constraints ─────────────────────────────────────── */

/**
 * Dry weight (kg/m²), and stiffness per metre of width: `stretch` and `shear` in N/m, `bend` in N·m.
 * Weights are textile norms. Stretch is about a tenth of the real thing, which cannot be told apart
 * by eye. Bend is 5 to 20 times the real thing, standing in for the creases a coarse grid cannot fold.
 */
export const FABRICS = Object.freeze({
  voile: { density: 0.06, stretch: 700, shear: 12, bend: 4e-5 },
  silk: { density: 0.08, stretch: 900, shear: 15, bend: 3e-5 },
  percale: { density: 0.125, stretch: 1200, shear: 30, bend: 1.2e-4 },
  linen: { density: 0.18, stretch: 1600, shear: 45, bend: 3e-4 },
  terry: { density: 0.45, stretch: 900, shear: 70, bend: 1.2e-3 },
  denim: { density: 0.4, stretch: 3000, shear: 160, bend: 3e-3 },
});

/**
 * A world of particles. `step()` moves it on by `dt`; `blend(a)` writes positions between the last
 * two steps into `view`, three numbers a particle.
 *   substeps   more is stiffer and more exact; 8 suits cloth, 16 a rope with a heavy weight on it
 *   thickness  set it to keep cloth out of cloth: 0.75 to 0.95 of the grid spacing. Less, and points slip between points
 *   colliders  functions such as floor() and ball(). A body with `collide` false ignores them; one with
 *              its own `colliders` list uses that instead
 */
export function createWorld({ gravity = [0, -9.81, 0], dt = 1 / 60, substeps = 8, damping = 0.15, friction = 0.4, thickness = 0, colliders = [], sleepSpeed = 0.012 } = {}) {
  let count = 0, edges = 0, room = 0, edgeRoom = 0;
  let p, q, v, last, view, im, own, ea, eb, rest;
  const groups = [], bends = [], softs = [], links = [], holds = [], bodies = [];
  const air = [0, 0, 0], n = [0, 0, 0], h = dt / substeps;
  let quiet = 0;

  const grow = (T, old, size) => { const a = new T(size); if (old) a.set(old); return a; };
  const need = (more) => {
    if (count + more <= room) return;
    room = max(256, (count + more) * 2);
    p = grow(Float64Array, p, room * 3); q = grow(Float64Array, q, room * 3); v = grow(Float64Array, v, room * 3);
    last = grow(Float64Array, last, room * 3); view = grow(Float32Array, view, room * 3);
    im = grow(Float64Array, im, room); own = grow(Int32Array, own, room);
  };
  const add = (x, y, z, mass, body) => {
    need(1);
    const i = count++;
    p[i * 3] = last[i * 3] = view[i * 3] = x; p[i * 3 + 1] = last[i * 3 + 1] = view[i * 3 + 1] = y; p[i * 3 + 2] = last[i * 3 + 2] = view[i * 3 + 2] = z;
    im[i] = mass > 0 ? 1 / mass : 0; own[i] = body;
    return i;
  };
  const join = (a, b, length) => {
    if (edges === edgeRoom) { edgeRoom = max(1024, edgeRoom * 2); ea = grow(Int32Array, ea, edgeRoom); eb = grow(Int32Array, eb, edgeRoom); rest = grow(Float64Array, rest, edgeRoom); }
    const d = length ?? sqrt((p[a * 3] - p[b * 3]) ** 2 + (p[a * 3 + 1] - p[b * 3 + 1]) ** 2 + (p[a * 3 + 2] - p[b * 3 + 2]) ** 2);
    ea[edges] = a; eb[edges] = b; rest[edges] = d;
    return edges++;
  };
  /** Edges made by `fill`, sharing one compliance (m/N) and one answer to being squashed. */
  const group = (fill, compliance, squash = 1, tear = 0) => { const from = edges; fill(); const g = { from, to: edges, compliance, squash, tear }; groups.push(g); return g; };

  /* Solvers: one pass each per substep. The hot ones are handed their arrays, which engines run faster than reaching for them. */

  const solveEdges = (g, p, im, rest, ea, eb, back) => {
    const loose = g.compliance / (h * h), squashed = loose * g.squash, tear = g.tear ? 1 + g.tear : Infinity;
    // every other pass runs backwards: always starting at the same corner makes round things creep
    for (let e = back ? g.to - 1 : g.from, way = back ? -1 : 1; e >= g.from && e < g.to; e += way) {
      const r = rest[e];
      if (r < 0) continue; // torn
      const a = ea[e], b = eb[e], wa = im[a], wb = im[b], w = wa + wb;
      if (w === 0) continue;
      const i = a * 3, j = b * 3;
      const x = p[i] - p[j], y = p[i + 1] - p[j + 1], z = p[i + 2] - p[j + 2];
      const d = sqrt(x * x + y * y + z * z);
      if (d < 1e-9) continue;
      if (d > r * tear) { rest[e] = -1; world.torn++; continue; }
      const s = (r - d) / (d * (w + (d < r ? squashed : loose)));
      const sa = s * wa, sb = s * wb;
      p[i] += x * sa; p[i + 1] += y * sa; p[i + 2] += z * sa;
      p[j] -= x * sb; p[j + 1] -= y * sb; p[j + 2] -= z * sb;
    }
  };

  /**
   * A rope is solved whole: its links form a tridiagonal system, exact in one pass down and one back.
   * Link by link, a light rope with a heavy load would stretch like elastic.
   */
  const solveChain = (g) => {
    const loose = g.compliance / (h * h), { x: X, up, sum } = g, m = g.to - g.from;
    for (let e = 0; e < m; e++) {
      const a = ea[g.from + e], b = eb[g.from + e], i = a * 3, j = b * 3, o = e * 3;
      const x = p[i] - p[j], y = p[i + 1] - p[j + 1], z = p[i + 2] - p[j + 2], d = sqrt(x * x + y * y + z * z) || 1e-9;
      X[o] = x / d; X[o + 1] = y / d; X[o + 2] = z / d;
      const back = e ? -im[a] * (X[o] * X[o - 3] + X[o + 1] * X[o - 2] + X[o + 2] * X[o - 1]) : 0;
      if (e) up[e - 1] = back / g.d[e - 1];
      g.d[e] = im[a] + im[b] + loose - (e ? back * up[e - 1] : 0) || 1;
      sum[e] = (rest[g.from + e] - d - (e ? back * sum[e - 1] : 0)) / g.d[e];
    }
    for (let e = m - 2; e >= 0; e--) sum[e] -= up[e] * sum[e + 1];
    for (let e = 0; e < m; e++) {
      const a = ea[g.from + e], b = eb[g.from + e], wa = im[a] * sum[e], wb = im[b] * sum[e];
      for (let c = 0; c < 3; c++) { const x = X[e * 3 + c]; p[a * 3 + c] += x * wa; p[b * 3 + c] -= x * wb; }
    }
  };

  /** Three in a row want their middle one on the line: E = ½ (B / d²) |a − 2b + c|², which is linear, so it cannot blow up. */
  const solveBends = (g, p, im) => {
    const loose = g.compliance / (h * h), t = g.triples;
    for (let e = 0; e < t.length; e += 3) {
      const a = t[e], b = t[e + 1], c = t[e + 2], i = a * 3, j = b * 3, k = c * 3;
      const wa = im[a], wb = im[b], wc = im[c], s = -1 / (wa + 4 * wb + wc + loose);
      const x = (p[i] - 2 * p[j] + p[k]) * s, y = (p[i + 1] - 2 * p[j + 1] + p[k + 1]) * s, z = (p[i + 2] - 2 * p[j + 2] + p[k + 2]) * s;
      p[i] += x * wa; p[i + 1] += y * wa; p[i + 2] += z * wa;
      p[j] -= 2 * x * wb; p[j + 1] -= 2 * y * wb; p[j + 2] -= 2 * z * wb;
      p[k] += x * wc; p[k + 1] += y * wc; p[k + 2] += z * wc;
    }
  };

  /** Keeps its area (2D, in x and y), and springs back toward its own shape wherever it has turned to. */
  const solveSoft = (s) => {
    const { first, count: m, shape, body } = s;
    let area = 0, cx = 0, cy = 0, sum = 0;
    for (let k = 0; k < m; k++) {
      const i = (first + k) * 3, j = (first + ((k + 1) % m)) * 3, u = (first + ((k + m - 1) % m)) * 3;
      area += (p[i] * p[j + 1] - p[j] * p[i + 1]) / 2;
      const gx = (p[j + 1] - p[u + 1]) / 2, gy = (p[u] - p[j]) / 2;
      sum += im[first + k] * (gx * gx + gy * gy);
      cx += p[i]; cy += p[i + 1];
    }
    const lambda = (body.pressure * s.area - area) / (sum + body.squash / (h * h) || 1);
    // gradients are read from a copy, so the result does not depend on which corner comes first
    for (let k = 0; k < m; k++) {
      const j = (first + ((k + 1) % m)) * 3, u = (first + ((k + m - 1) % m)) * 3;
      s.push[k * 2] = (p[j + 1] - p[u + 1]) / 2; s.push[k * 2 + 1] = (p[u] - p[j]) / 2;
    }
    cx /= m; cy /= m;
    let c = 0, d = 0;
    for (let k = 0; k < m; k++) {
      const i = (first + k) * 3, x = p[i] - cx, y = p[i + 1] - cy;
      c += shape[k * 2] * x + shape[k * 2 + 1] * y; d += shape[k * 2] * y - shape[k * 2 + 1] * x;
    }
    const l = sqrt(c * c + d * d) || 1; c /= l; d /= l;
    const keep = body.firmness;
    for (let k = 0; k < m; k++) {
      const i = (first + k) * 3, w = im[first + k];
      if (!w) continue;
      p[i] += lambda * w * s.push[k * 2] + keep * (cx + c * shape[k * 2] - d * shape[k * 2 + 1] - p[i]);
      p[i + 1] += lambda * w * s.push[k * 2 + 1] + keep * (cy + d * shape[k * 2] + c * shape[k * 2 + 1] - p[i + 1]);
    }
  };

  /** A joint between a particle and a place part-way between two others. Its pull, in newtons, is kept. */
  const solveLink = (l) => {
    const i = l.a * 3, j = l.b * 3, k = l.c * 3, t = l.t, s = 1 - t;
    const x = p[i] - p[j] * s - p[k] * t, y = p[i + 1] - p[j + 1] * s - p[k + 1] * t, z = p[i + 2] - p[j + 2] * s - p[k + 2] * t;
    const d = sqrt(x * x + y * y + z * z), wa = im[l.a], wb = im[l.b] * s, wc = im[l.c] * t, w = wa + wb * s + wc * t;
    if (d <= l.length || d < 1e-9 || !w) return;
    const m = (l.length - d) / (w + l.compliance / (h * h)), u = m / d;
    l.sum -= m / (h * h);
    p[i] += x * u * wa; p[i + 1] += y * u * wa; p[i + 2] += z * u * wa;
    p[j] -= x * u * wb; p[j + 1] -= y * u * wb; p[j + 2] -= z * u * wb;
    p[k] -= x * u * wc; p[k + 1] -= y * u * wc; p[k + 2] -= z * u * wc;
  };

  const solveHold = (g, part) => {
    for (let k = 0; k < g.index.length; k++) {
      const a = g.index[k], i = a * 3, w = im[a], s = w / (w + g.compliance / g.weight[k] / (h * h) || 1);
      for (let c = 0; c < 3; c++) p[i + c] += (g.from[c] + (g.to[c] - g.from[c]) * part + g.offset[k * 3 + c] - p[i + c]) * s;
    }
  };

  /* Cloth against cloth. A table of cells is rebuilt once a step; pairs near each other are kept for the substeps. */
  const CELLS = 4096;
  let cellStart, cellItems, pairs = new Int32Array(0), pairCount = 0;
  const cell = (x, y, z) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (CELLS - 1);
  const findPairs = () => {
    const reach = thickness * 1.6, inv = 1 / reach;
    if (!cellStart) cellStart = new Int32Array(CELLS + 1);
    if (!cellItems || cellItems.length < count) cellItems = new Int32Array(room);
    if (pairs.length < count * 16) pairs = new Int32Array(room * 16);
    cellStart.fill(0);
    const mine = (i) => bodies[own[i]].touch;
    for (let i = 0; i < count; i++) if (mine(i)) cellStart[cell(down(p[i * 3] * inv), down(p[i * 3 + 1] * inv), down(p[i * 3 + 2] * inv))]++;
    for (let i = 0, sum = 0; i <= CELLS; i++) { sum += cellStart[i]; cellStart[i] = sum; }
    for (let i = count - 1; i >= 0; i--) if (mine(i)) cellItems[--cellStart[cell(down(p[i * 3] * inv), down(p[i * 3 + 1] * inv), down(p[i * 3 + 2] * inv))]] = i;
    pairCount = 0;
    for (let i = 0; i < count; i++) {
      if (!mine(i)) continue;
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], cx = down(x * inv), cy = down(y * inv), cz = down(z * inv);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
        const k = cell(cx + a, cy + b, cz + c);
        for (let e = cellStart[k]; e < cellStart[k + 1]; e++) {
          const j = cellItems[e];
          if (j <= i) continue;
          const dx = p[j * 3] - x, dy = p[j * 3 + 1] - y, dz = p[j * 3 + 2] - z;
          // two buckets can hold the same cell, so a pair may be seen twice: harmless, it is only solved twice
          if (dx * dx + dy * dy + dz * dz < reach * reach && pairCount + 2 <= pairs.length) { pairs[pairCount++] = i; pairs[pairCount++] = j; }
        }
      }
    }
  };
  const solvePairs = () => {
    for (let e = 0; e < pairCount; e += 2) {
      const a = pairs[e], b = pairs[e + 1], i = a * 3, j = b * 3, w = im[a] + im[b];
      const x = p[i] - p[j], y = p[i + 1] - p[j + 1], z = p[i + 2] - p[j + 2], d2 = x * x + y * y + z * z;
      if (d2 >= thickness * thickness || !w || d2 < 1e-12) continue;
      const d = sqrt(d2), s = (thickness - d) / (d * w);
      // rub: part of the sliding between the two is taken out
      const f = (friction * 0.5) / w;
      const rx = (p[i] - q[i] - p[j] + q[j]) * f, ry = (p[i + 1] - q[i + 1] - p[j + 1] + q[j + 1]) * f, rz = (p[i + 2] - q[i + 2] - p[j + 2] + q[j + 2]) * f;
      p[i] += (x * s - rx) * im[a]; p[i + 1] += (y * s - ry) * im[a]; p[i + 2] += (z * s - rz) * im[a];
      p[j] -= (x * s - rx) * im[b]; p[j + 1] -= (y * s - ry) * im[b]; p[j + 2] -= (z * s - rz) * im[b];
    }
  };

  const fall = (p, q, v, im, gx, gy, gz, fade, most) => {
    for (let a = 0, i = 0; a < count; a++, i += 3) {
      q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2];
      if (!im[a]) continue;
      let x = (v[i] + gx) * fade, y = (v[i + 1] + gy) * fade, z = (v[i + 2] + gz) * fade;
      const f = x * x + y * y + z * z;
      if (f > most * most) { const k = most / sqrt(f); x *= k; y *= k; z *= k; }
      p[i] += x * h; p[i + 1] += y * h; p[i + 2] += z * h;
    }
  };
  const keep = (to, from) => { for (let i = 0, end = count * 3; i < end; i++) to[i] = from[i]; };
  const swift = (p, q, v) => { const inv = 1 / h; for (let i = 0, end = count * 3; i < end; i++) v[i] = (p[i] - q[i]) * inv; };

  /** Once a step: which colliders could each body touch before the next? */
  const reachable = (b) => {
    const list = b.colliders || world.colliders, near = b.near || (b.near = []);
    near.length = 0;
    if (!b.collide || !list.length) return;
    let x0 = FAR, y0 = FAR, z0 = FAR, x1 = -FAR, y1 = -FAR, z1 = -FAR, fast = 0;
    for (let a = b.first, end = a + b.count; a < end; a++) if (im[a]) {
      const i = a * 3, x = p[i], y = p[i + 1], z = p[i + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
      fast = max(fast, abs(v[i]), abs(v[i + 1]), abs(v[i + 2]));
    }
    const m = b.radius + 0.02 + (fast + 10 * dt) * dt * 1.5;
    for (let k = 0; k < list.length; k++) { const c = list[k].box; if (!c || (x0 - m < c[3] && x1 + m > c[0] && y0 - m < c[4] && y1 + m > c[1] && z0 - m < c[5] && z1 + m > c[2])) near.push(list[k]); }
  };

  const collide = (b) => {
    for (const hit of b.near) {
      for (let a = b.first, end = b.first + b.count; a < end; a++) {
        if (!im[a]) continue;
        const i = a * 3, d = hit(p[i], p[i + 1], p[i + 2], n) - b.radius;
        if (d >= 0) continue;
        p[i] -= n[0] * d; p[i + 1] -= n[1] * d; p[i + 2] -= n[2] * d;
        // Coulomb: what slides is held back by up to μ times how hard it presses
        const x = p[i] - q[i], y = p[i + 1] - q[i + 1], z = p[i + 2] - q[i + 2], out = x * n[0] + y * n[1] + z * n[2];
        const tx = x - n[0] * out, ty = y - n[1] * out, tz = z - n[2] * out, t = sqrt(tx * tx + ty * ty + tz * tz);
        const s = t > 1e-12 ? min(1, (-d * friction) / t) : 0;
        p[i] -= tx * s; p[i + 1] -= ty * s; p[i + 2] -= tz * s;
      }
    }
  };

  /** Air on cloth, one patch per cell. The answer is divided by 1 + k·dt, so a gale on voile cannot overshoot the wind. */
  const blow = (c, wind) => {
    const { cols, rows, first, solid, drag, lift } = c, cells = cols - 1;
    for (let r = 0; r < rows - 1; r++) for (let k = 0; k < cells; k++) {
      if (!solid[r * cells + k]) continue;
      const a = first + r * cols + k, i = a * 3, j = i + 3, l = i + cols * 3, m = l + 3;
      const ax = p[m] - p[i], ay = p[m + 1] - p[i + 1], az = p[m + 2] - p[i + 2], bx = p[l] - p[j], by = p[l + 1] - p[j + 1], bz = p[l + 2] - p[j + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const twice = sqrt(nx * nx + ny * ny + nz * nz);
      if (twice < 1e-12) continue;
      nx /= twice; ny /= twice; nz /= twice;
      wind.at(air, (p[i] + p[m]) / 2, (p[i + 1] + p[m + 1]) / 2, (p[i + 2] + p[m + 2]) / 2);
      const x = air[0] - (v[i] + v[j] + v[l] + v[m]) / 4, y = air[1] - (v[i + 1] + v[j + 1] + v[l + 1] + v[m + 1]) / 4, z = air[2] - (v[i + 2] + v[j + 2] + v[l + 2] + v[m + 2]) / 4;
      const s = sqrt(x * x + y * y + z * z);
      if (s < 1e-6) continue;
      const face = (x * nx + y * ny + z * nz) / s, square = abs(face), side = face < 0 ? -1 : 1;
      const k0 = (0.5 * 1.225 * (twice / 2) * s) / 4; // ½ρA|v|, a quarter to each corner
      const kd = k0 * (drag * square + 0.02), kl = k0 * lift * min(1, square * 4) * s * side;
      for (let o = 0; o < 4; o++) {
        const k = a + (o & 1) + (o > 1 ? cols : 0), g = k * 3, w = im[k], f = (w * dt) / (1 + w * dt * (kd + k0 * lift));
        v[g] += (kd * x + kl * nx) * f; v[g + 1] += (kd * y + kl * ny) * f; v[g + 2] += (kd * z + kl * nz) * f;
      }
    }
  };

  /** Threads rub as cloth bends: takes out the quick ripples and leaves swing and fall alone. */
  const rub = (g) => {
    const t = g.triples, f = g.rub;
    if (!f) return;
    for (let e = 0; e < t.length; e += 3) {
      const a = t[e], b = t[e + 1], c = t[e + 2], i = a * 3, j = b * 3, k = c * 3, w = im[a] + 4 * im[b] + im[c];
      if (!w) continue;
      const s = -f / w;
      for (let o = 0; o < 3; o++) {
        const x = (v[i + o] - 2 * v[j + o] + v[k + o]) * s;
        v[i + o] += x * im[a]; v[j + o] -= 2 * x * im[b]; v[k + o] += x * im[c];
      }
    }
  };

  /** A soft thing loses turning and wobble inside itself, but not its fall or its flight. */
  const settleSoft = ({ first, count: m, body }) => {
    for (let c = 0; c < 2; c++) {
      let mean = 0;
      for (let k = 0; k < m; k++) mean += v[(first + k) * 3 + c] / m;
      for (let k = 0; k < m; k++) { const i = (first + k) * 3 + c; v[i] += (mean - v[i]) * body.rub; }
    }
  };

  const world = {
    dt, torn: 0, asleep: false, wind: null, colliders, bodies, links,
    get count() { return count; },
    get view() { return view; }, get position() { return p; }, get velocity() { return v; }, get inverseMass() { return im; },
    /** False at an edge that has torn. */
    whole: (e) => rest[e] >= 0,

    /** A rope or chain of `count` points from a to b. `slack` 0.03 makes it 3% longer than the gap. Weight in kg per metre, `stiffness` (EA) in newtons. */
    rope({ from, to, count: m = 32, weight = 0.06, stiffness = 4000, bend = 0, rub: r = 0.05, slack = 0, radius = 0.005, pinned = 'both', collide: hits = true, touch = false }) {
      const id = bodies.length, body = { kind: 'rope', first: count, count: m, radius, collide: hits, touch };
      const span = sqrt((to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2 + (to[2] - from[2]) ** 2) * (1 + slack), d = span / (m - 1);
      for (let k = 0; k < m; k++) {
        const t = k / (m - 1), held = (k === 0 && pinned !== 'none') || (k === m - 1 && pinned === 'both');
        add(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t, held ? 0 : weight * d * (k && k < m - 1 ? 1 : 0.5), id);
      }
      body.length = span;
      body.stretch = group(() => { for (let k = 1; k < m; k++) join(body.first + k - 1, body.first + k, d); }, d / stiffness);
      Object.assign(body.stretch, { chain: true, x: new Float64Array(m * 3), up: new Float64Array(m), d: new Float64Array(m), sum: new Float64Array(m) });
      const triples = new Int32Array(max(0, m - 2) * 3);
      for (let k = 0; k < m - 2; k++) triples.set([body.first + k, body.first + k + 1, body.first + k + 2], k * 3);
      bends.push({ triples, compliance: bend ? (d * d * d) / bend : 1e9, rub: r });
      bodies.push(body); world.wake();
      return body;
    },

    /**
     * A cloth of cols × rows points. `at(u, v)` places each corner; the default hangs it down from
     * `from`. `shape(u, v)` returning false leaves that part out, for a shirt or a pennant.
     * `fabric` is a name in FABRICS or an object with the same fields.
     */
    cloth({ cols = 24, rows = 24, width = 1, height = 1, from = [0, 0, 0], at = null, shape = null, fabric = 'percale', tear = 0, squash = 4, rub: r = 0.12, drag = 1.1, lift = 0.3, radius = 0.006, collide: hits = true, touch = true, free = false }) {
      const f = { ...FABRICS.percale, ...(typeof fabric === 'string' ? FABRICS[fabric] : fabric) };
      const id = bodies.length, first = count, dx = width / (cols - 1), dy = height / (rows - 1), cells = cols - 1;
      const solid = new Uint8Array(cells * (rows - 1)), share = new Float64Array(cols * rows);
      for (let j = 0; j < rows - 1; j++) for (let k = 0; k < cells; k++) {
        if (shape && !shape((k + 0.5) / cells, (j + 0.5) / (rows - 1))) continue;
        solid[j * cells + k] = 1;
        for (const o of [0, 1, cols, cols + 1]) share[j * cols + k + o] += 0.25;
      }
      const g0 = gravity[1] > 0 ? 1 : -1;
      for (let j = 0; j < rows; j++) for (let k = 0; k < cols; k++) {
        const u = k / cells, w = j / (rows - 1), [x, y, z] = at ? at(u, w) : [from[0] + u * width, from[1] + g0 * w * height, from[2]];
        // a point outside the shape weighs nothing and is never moved
        add(x, y, z, share[j * cols + k] * f.density * dx * dy, id);
      }
      const here = (k, j) => k >= 0 && j >= 0 && k < cols && j < rows && share[j * cols + k] > 0;
      const cellAt = (k, j) => k >= 0 && j >= 0 && k < cells && j < rows - 1 && solid[j * cells + k];
      const P = (k, j) => first + j * cols + k;
      const body = { kind: 'cloth', first, count: cols * rows, cols, rows, width, height, solid, radius, drag, lift, fabric: f, collide: hits, touch, water: 0 };
      const across = group(() => { for (let j = 0; j < rows; j++) for (let k = 0; k < cells; k++) if (cellAt(k, j) || cellAt(k, j - 1)) join(P(k, j), P(k + 1, j), dx); }, dx / dy / f.stretch, squash, tear);
      const along = group(() => { for (let j = 0; j < rows - 1; j++) for (let k = 0; k < cols; k++) if (cellAt(k, j) || cellAt(k - 1, j)) join(P(k, j), P(k, j + 1), dy); }, dy / dx / f.stretch, squash, tear);
      const diagonal = sqrt(dx * dx + dy * dy);
      const shear = group(() => { for (let j = 0; j < rows - 1; j++) for (let k = 0; k < cells; k++) if (cellAt(k, j)) { join(P(k, j), P(k + 1, j + 1), diagonal); join(P(k + 1, j), P(k, j + 1), diagonal); } }, 1 / f.shear, 1, tear);
      // points just outside a cut shape are carried along in the drawing, so that a smooth surface has something to lean on
      const ghosts = [], known = share.map((x) => +(x > 0));
      if (shape) for (let ring = 2; ring < 4; ring++) for (let j = 0; j < rows; j++) for (let k = 0; k < cols; k++) if (!known[j * cols + k]) {
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          const ok = (m) => { const x = k + a * m, y = j + b * m; return x >= 0 && y >= 0 && x < cols && y < rows && known[y * cols + x] > 0 && known[y * cols + x] < ring; };
          if (ok(1) && ok(2)) { ghosts.push(P(k, j) * 3, P(k + a, j + b) * 3, P(k + 2 * a, j + 2 * b) * 3); known[j * cols + k] = ring; break; }
        }
      }
      const triples = [];
      for (let j = 0; j < rows; j++) for (let k = 0; k < cols; k++) if (here(k, j)) {
        if (here(k + 1, j) && here(k + 2, j)) triples.push(P(k, j), P(k + 1, j), P(k + 2, j));
        if (here(k, j + 1) && here(k, j + 2)) triples.push(P(k, j), P(k, j + 1), P(k, j + 2));
      }
      const bend = { triples: Int32Array.from(triples), compliance: (dx * dy) / f.bend, rub: r };
      bends.push(bend);
      Object.assign(body, {
        across, along, shear, bend, ghosts,
        /** The particle nearest to (u, v), each 0 to 1. */
        at: (u, w) => P(round(u * cells), round(w * (rows - 1))),
        /** Soak it: kg of water per m². Heavier at once, and limper. */
        soak(water) {
          if (abs(water - body.water) < 1e-4) return;
          body.water = water;
          for (let k = 0; k < share.length; k++) if (share[k] && im[first + k] > 0) im[first + k] = 1 / (share[k] * (f.density + water) * dx * dy);
        },
      });
      bodies.push(body);
      if (!free) world.wake();
      return body;
    },

    /** A soft shape in the plane from its outline, anticlockwise. `firmness` 0 (a bag of water) to 1 (rigid); `pressure` 1.2 blows it up. */
    soft({ points, density = 300, firmness = 0.02, pressure = 1, squash = 0, stretch = 1e-6, rub: r = 0.04, radius = 0.01, collide: hits = true, touch = true }) {
      const id = bodies.length, first = count, m = points.length;
      let area = 0, cx = 0, cy = 0;
      points.forEach(([x, y], k) => { const [a, b] = points[(k + 1) % m]; area += (x * b - a * y) / 2; cx += x / m; cy += y / m; });
      for (const [x, y] of points) add(x, y, 0, (abs(area) * density) / m, id);
      const body = { kind: 'soft', first, count: m, radius, firmness: fround(1 - Math.pow(1 - firmness, 1 / substeps)), pressure, squash, rub: r, collide: hits, touch };
      group(() => { for (let k = 0; k < m; k++) join(first + k, first + ((k + 1) % m)); }, stretch);
      softs.push({ first, count: m, area, shape: Float64Array.from(points.flatMap(([x, y]) => [x - cx, y - cy])), push: new Float64Array(m * 2), body });
      bodies.push(body); world.wake();
      return body;
    },

    /** Joins edge to edge, as a seam: pairs of particles held together. */
    sew(list) { const g = group(() => { for (const [a, b] of list) join(a, b, 0); }, 0); world.wake(); return g; },

    /** Nails a particle where it is, or at `to`. unpin() gives it its weight back. */
    pin(i, to = null) { pinned.has(i) || pinned.set(i, im[i]); im[i] = 0; if (to) for (let c = 0; c < 3; c++) p[i * 3 + c] = to[c]; world.wake(); },
    unpin(i) { if (pinned.has(i)) { im[i] = pinned.get(i); pinned.delete(i); world.wake(); } },

    /** A peg or a hook: holds particle `a` within `length` of the point `t` of the way from b to c. Lets go above `strength` newtons. */
    link(a, b, { c = b, t = 0, length = 0, compliance = 0, strength = Infinity, onBreak = null } = {}) {
      const l = { a, b, c, t, length, compliance, strength, onBreak, force: 0, sum: 0, cut() { const k = links.indexOf(l); if (k >= 0) links.splice(k, 1); world.wake(); } };
      links.push(l); world.wake();
      return l;
    },

    /** The nearest particle. Give `project(x, y, z, out)` to measure on screen instead: then `within` is in its units. */
    pick(x, y, { z = 0, within = Infinity, project = null, only = null } = {}) {
      let best = -1, least = within * within;
      const s = [0, 0, 0];
      for (let i = 0; i < count; i++) {
        if (!im[i] || (only && !only(bodies[own[i]], i))) continue;
        s[0] = view[i * 3]; s[1] = view[i * 3 + 1]; s[2] = view[i * 3 + 2];
        if (project) { project(s[0], s[1], s[2], s); } 
        const d = (s[0] - x) ** 2 + (s[1] - y) ** 2 + (project ? 0 : (s[2] - z) ** 2);
        if (d < least) { least = d; best = i; }
      }
      return best;
    },
    bodyOf: (i) => bodies[own[i]],

    /** Take hold of a particle, and of its own body within `radius` of it, as a hand holds a pinch of cloth. */
    grab(i, { radius = 0, compliance = 2e-4 } = {}) {
      const index = [], offset = [], weight = [], b = bodies[own[i]], o = i * 3;
      for (let k = b.first; k < b.first + b.count; k++) {
        const x = p[k * 3] - p[o], y = p[k * 3 + 1] - p[o + 1], z = p[k * 3 + 2] - p[o + 2], d = sqrt(x * x + y * y + z * z);
        if (im[k] && (k === i || d < radius)) { index.push(k); offset.push(x, y, z); weight.push(k === i ? 1 : (1 - d / radius) ** 2 + 0.01); }
      }
      const at = [p[o], p[o + 1], p[o + 2]];
      const g = { index, offset, weight, compliance, body: b, from: [...at], to: [...at], move(x, y, z = g.to[2]) { g.to[0] = x; g.to[1] = y; g.to[2] = z; world.wake(); }, release() { const k = holds.indexOf(g); if (k >= 0) holds.splice(k, 1); world.wake(); } };
      holds.push(g); world.wake();
      return g;
    },
    get held() { return holds.length > 0; },

    wake() { quiet = 0; world.asleep = false; },

    /** One fixed step. Costs nothing when asleep. */
    step() {
      if (world.asleep) return;
      keep(last, p);
      const wind = world.wind, blowing = wind && wind.speed > 0.01;
      if (blowing) { wind.advance(dt); for (const b of bodies) if (b.kind === 'cloth' && b.drag) blow(b, wind); }
      for (const g of bends) rub(g);
      for (const g of softs) settleSoft(g);
      if (thickness) findPairs();
      for (const b of bodies) reachable(b);
      const fade = 1 / (1 + damping * h), gx = gravity[0] * h, gy = gravity[1] * h, gz = gravity[2] * h, most = thickness ? (0.4 * thickness) / h : 60;
      for (const l of links) l.sum = 0;
      for (let s = 0; s < substeps; s++) {
        fall(p, q, v, im, gx, gy, gz, fade, most);
        for (const g of holds) solveHold(g, (s + 1) / substeps);
        for (const g of groups) if (g.chain) solveChain(g); else solveEdges(g, p, im, rest, ea, eb, s & 1);
        for (const g of bends) if (g.compliance < 1e8) solveBends(g, p, im);
        for (const g of softs) solveSoft(g);
        for (const l of links) solveLink(l);
        if (thickness) solvePairs();
        for (const b of bodies) if (b.near.length) collide(b);
        swift(p, q, v);
      }
      for (const g of holds) for (let c = 0; c < 3; c++) g.from[c] = g.to[c];
      for (const l of [...links]) { l.force += (l.sum / substeps - l.force) * 0.3; if (l.force > l.strength) { l.cut(); l.onBreak?.(l); } }
      let fast = 0;
      for (let i = 0, end = count * 3; i < end; i++) { const m = abs(p[i] - last[i]); if (m > fast) fast = m; }
      quiet = fast < sleepSpeed * dt && !blowing && !holds.length ? quiet + 1 : 0;
      if (quiet > 30) { world.asleep = true; v.fill(0); keep(last, p); }
    },

    /** Positions `a` of the way from the last step to this one. */
    blend(a = 1) {
      for (let i = 0, end = count * 3; i < end; i++) view[i] = last[i] + (p[i] - last[i]) * a;
      for (const b of bodies) if (b.ghosts) for (let e = 0, g = b.ghosts; e < g.length; e += 3) for (let c = 0; c < 3; c++) view[g[e] + c] = 2 * view[g[e + 1] + c] - view[g[e + 2] + c];
      return view;
    },
    /** What bake() records: positions, 3 numbers a particle. */
    state: () => p.subarray(0, count * 3), stride: 3,
  };
  const pinned = new Map();
  return world;
}

/* ── Rigid shapes in the plane ───────────────────────────────────────────── */

/**
 * Discs, boxes and convex shapes, in metres. Contacts are short, heavily damped springs solved in
 * small substeps with a second pass that removes the push they added, so stacks stand still.
 */
export function createBodies({ gravity = [0, -9.81], dt = 1 / 60, substeps = 8, bounceAbove = 0.6, hertz = 60, sleepAfter = 0.5 } = {}) {
  const list = [], holds = [], h = dt / substeps;
  let contacts = [], pool = new Map(), seq = 0;
  // soft contact: how fast an overlap is worked off, and how much of the impulse is kept
  const soft = (hz, z, k = TAU * min(hz, 0.25 / h)) => { const a = 2 * z + h * k, b = h * k * a, c = 1 / (1 + b); return { rate: k / a, mass: b * c, keep: c }; };
  const touch = soft(hertz, 10), still = soft(hertz * 2, 10);

  const place = (b) => {
    b.s = wave(b.angle / TAU); b.c = wave(b.angle / TAU + 0.25);
    let x0 = b.x - b.r, x1 = b.x + b.r, y0 = b.y - b.r, y1 = b.y + b.r;
    if (b.points) {
      x0 = y0 = Infinity; x1 = y1 = -Infinity;
      for (let i = 0; i < b.points.length; i++) {
        const [px, py] = b.points[i], x = b.x + b.c * px - b.s * py, y = b.y + b.s * px + b.c * py;
        b.world[i][0] = x; b.world[i][1] = y;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    b.x0 = x0; b.x1 = x1; b.y0 = y0; b.y1 = y1;
  };

  /** Deepest face of a against b: [separation, face]. */
  const face = (a, b) => {
    let best = -Infinity, at = 0;
    const A = a.world, B = b.world;
    for (let i = 0; i < A.length; i++) {
      const [x, y] = A[i], [x2, y2] = A[(i + 1) % A.length], l = sqrt((x2 - x) ** 2 + (y2 - y) ** 2), nx = (y2 - y) / l, ny = (x - x2) / l;
      let d = Infinity;
      for (const [u, w] of B) d = min(d, (u - x) * nx + (w - y) * ny);
      if (d > best) { best = d; at = i; }
    }
    return [best, at];
  };

  /** Contact points between two bodies: normal from a to b, and up to two of { x, y, gap, id }. */
  const meet = (a, b, gap) => {
    if (!a.points && !b.points) {
      const x = b.x - a.x, y = b.y - a.y, d = sqrt(x * x + y * y) || 1e-9, s = d - a.r - b.r;
      return s > gap ? null : { nx: x / d, ny: y / d, at: [{ x: a.x + (x / d) * (a.r + s / 2), y: a.y + (y / d) * (a.r + s / 2), gap: s, id: 0 }] };
    }
    if (!a.points) { const m = meet(b, a, gap); if (m) { m.nx = -m.nx; m.ny = -m.ny; } return m; }
    if (!b.points) {
      const A = a.world, [, i] = face(a, { world: [[b.x, b.y]] }), [x, y] = A[i], [x2, y2] = A[(i + 1) % A.length];
      const ex = x2 - x, ey = y2 - y, l = sqrt(ex * ex + ey * ey), side = ((b.x - x) * ey - (b.y - y) * ex) / l;
      const t = clamp(((b.x - x) * ex + (b.y - y) * ey) / (l * l), 0, 1), cx = x + ex * t, cy = y + ey * t, dx = b.x - cx, dy = b.y - cy, d = sqrt(dx * dx + dy * dy);
      const inside = side <= 0 || d < 1e-9, s = (inside ? side : d) - b.r;
      return s > gap ? null : { nx: inside ? ey / l : dx / d, ny: inside ? -ex / l : dy / d, at: [{ x: cx, y: cy, gap: s, id: 0 }] };
    }
    const [sa, ia] = face(a, b);
    if (sa > gap) return null;
    const [sb, ib] = face(b, a);
    if (sb > gap) return null;
    // the face that is least deep is the reference; prefer a's so that the choice does not flicker
    const flip = sb > sa + 0.0005, A = flip ? b.world : a.world, B = flip ? a.world : b.world, i = flip ? ib : ia;
    const [x, y] = A[i], [x2, y2] = A[(i + 1) % A.length], l = sqrt((x2 - x) ** 2 + (y2 - y) ** 2), tx = (x2 - x) / l, ty = (y2 - y) / l, nx = ty, ny = -tx;
    let k = 0, most = Infinity;
    for (let j = 0; j < B.length; j++) {
      const [u, w] = B[j], [u2, w2] = B[(j + 1) % B.length], m = sqrt((u2 - u) ** 2 + (w2 - w) ** 2), d = ((w2 - w) * nx - (u2 - u) * ny) / m;
      if (d < most) { most = d; k = j; }
    }
    const j = (k + 1) % B.length, p = B[k], q = B[j], tp = (p[0] - x) * tx + (p[1] - y) * ty, tq = (q[0] - x) * tx + (q[1] - y) * ty, out = [];
    for (const [t, id] of [[clamp(tp, 0, l), k], [clamp(tq, 0, l), j]]) {
      const f = tq === tp ? 0 : (t - tp) / (tq - tp);
      if (f < -0.001 || f > 1.001) continue;
      const cx = p[0] + (q[0] - p[0]) * f, cy = p[1] + (q[1] - p[1]) * f, s = (cx - x) * nx + (cy - y) * ny;
      if (s <= gap) out.push({ x: cx - (nx * s) / 2, y: cy - (ny * s) / 2, gap: s, id: (flip ? 1e4 : 0) + i * 100 + id });
    }
    return out.length ? { nx: flip ? -nx : nx, ny: flip ? -ny : ny, at: out } : null;
  };

  const push = (c, p, jn, jt) => {
    const { a, b, nx, ny } = c, x = nx * jn - ny * jt, y = ny * jn + nx * jt;
    a.vx -= x * a.im; a.vy -= y * a.im; a.spin -= (p.ax * y - p.ay * x) * a.ii;
    b.vx += x * b.im; b.vy += y * b.im; b.spin += (p.bx * y - p.by * x) * b.ii;
  };
  const speed = (c, p, x, y) => (c.b.vx - c.b.spin * p.by - c.a.vx + c.a.spin * p.ay) * x + (c.b.vy + c.b.spin * p.bx - c.a.vy - c.a.spin * p.ax) * y;

  const solve = (bias) => {
    for (const c of contacts) {
      const { a, b, nx, ny } = c, s = a.im && b.im ? touch : still;
      for (const p of c.at) {
        const ax = a.dx + a.c * p.la - a.s * p.lb, ay = a.dy + a.s * p.la + a.c * p.lb, bx = b.dx + b.c * p.lc - b.s * p.ld, by = b.dy + b.s * p.lc + b.c * p.ld;
        const gap = p.gap + (bx - ax - p.bx + p.ax) * nx + (by - ay - p.by + p.ay) * ny;
        let push0 = 0, mass = 1, keep = 0;
        if (gap > 0) push0 = gap / h; else if (bias) { push0 = max(s.rate * (gap + 5e-4 < 0 ? gap + 5e-4 : 0), -3); mass = s.mass; keep = s.keep; }
        const j = max(p.jn - p.mn * mass * (speed(c, p, nx, ny) + push0) - keep * p.jn, 0), d = j - p.jn;
        p.jn = j; if (j > p.most) p.most = j;
        push(c, p, d, 0);
      }
      for (const p of c.at) {
        const limit = c.friction * p.jn, j = clamp(p.jt - p.mt * speed(c, p, -ny, nx), -limit, limit), d = j - p.jt;
        p.jt = j; push(c, p, 0, d);
      }
    }
  };

  const root = (b) => { while (b.up !== b) b = b.up = b.up.up; return b; };
  const wake = (b) => { if (b.im) { b.idle = 0; b.asleep = false; } };

  const sim = {
    dt, list, asleep: false, stride: 3,
    /** Add a disc ({ r }), a box ({ w, h }) or a convex outline ({ points }, anticlockwise). `fixed` never moves. */
    add({ x = 0, y = 0, angle = 0, vx = 0, vy = 0, spin = 0, r = 0, w = 0, h: tall = 0, points = null, density = 500, friction = 0.5, bounce = 0, fixed = false, ...rest }) {
      let P = points || (w ? [[-w / 2, -tall / 2], [w / 2, -tall / 2], [w / 2, tall / 2], [-w / 2, tall / 2]] : null), area = Math.PI * r * r, inertia = (area * r * r) / 2;
      if (P) {
        area = inertia = 0; let cx = 0, cy = 0;
        P.forEach(([a, b], i) => { const [c, d] = P[(i + 1) % P.length], k = (a * d - c * b) / 2; area += k; cx += (k * (a + c)) / 3; cy += (k * (b + d)) / 3; });
        cx /= area; cy /= area; P = P.map(([a, b]) => [a - cx, b - cy]);
        P.forEach(([a, b], i) => { const [c, d] = P[(i + 1) % P.length]; inertia += ((a * d - c * b) / 12) * (a * a + b * b + a * c + b * d + c * c + d * d); });
      }
      const body = { ...rest, id: seq++, x, y, angle, vx, vy, spin, r, w, h: tall, points: P, world: P && P.map(() => [0, 0]), friction, bounce, im: fixed ? 0 : 1 / (area * density), ii: fixed ? 0 : 1 / (inertia * density), dx: 0, dy: 0, idle: 0, asleep: false, view: { x, y, angle }, lx: x, ly: y, la: angle };
      body.up = body; place(body); list.push(body); sim.wake();
      return body;
    },
    remove(b) { const i = list.indexOf(b); if (i >= 0) list.splice(i, 1); contacts = contacts.filter((c) => c.a !== b && c.b !== b); sim.wake(); },
    wake() { sim.asleep = false; for (const b of list) wake(b); },
    /** The body under a point, topmost last added; or the nearest within reach. */
    pick(x, y, { within = 0 } = {}) {
      let best = null, least = within;
      for (const b of list) {
        if (!b.im) continue;
        let d = sqrt((x - b.x) ** 2 + (y - b.y) ** 2) - b.r;
        if (b.points) d = face(b, { world: [[x, y]] })[0];
        if (d <= least) { least = max(d, 0); best = b; }
      }
      return best;
    },
    /** Pull a body by the point (x, y) with a damped spring, as with a finger. */
    grab(b, x = b.x, y = b.y, { hertz: hz = 6, strength = 60 } = {}) {
      const u = x - b.x, w = y - b.y, g = { b, la: b.c * u + b.s * w, lb: -b.s * u + b.c * w, x, y, hz, strength: strength / b.im, move(nx, ny) { g.x = nx; g.y = ny; wake(b); sim.asleep = false; }, release() { const i = holds.indexOf(g); if (i >= 0) holds.splice(i, 1); } };
      holds.push(g); wake(b); sim.asleep = false;
      return g;
    },
    get held() { return holds.length > 0; },

    step() {
      if (sim.asleep) return;
      for (const b of list) { b.lx = b.x; b.ly = b.y; b.la = b.angle; b.up = b; }
      // pairs whose boxes meet, found by sweeping along x; order never depends on speed or memory
      list.sort((a, b) => a.x0 - b.x0 || a.id - b.id);
      const old = pool, margin = 0.01; pool = new Map(); contacts = [];
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].x0 <= list[i].x1 + margin; j++) {
        let a = list[i], b = list[j];
        if ((!a.im && !b.im) || a.y0 > b.y1 + margin || b.y0 > a.y1 + margin) continue;
        if (a.id > b.id) [a, b] = [b, a];
        const idle = (a.asleep || !a.im) && (b.asleep || !b.im), key = a.id * 65536 + b.id, was = old.get(key);
        const reach = idle ? margin : margin + sqrt((b.vx - a.vx) ** 2 + (b.vy - a.vy) ** 2) * dt, m = idle && was ? was : meet(a, b, reach);
        if (!m) continue;
        if (m !== was) {
          m.a = a; m.b = b; m.friction = sqrt(a.friction * b.friction); m.bounce = max(a.bounce, b.bounce);
          for (const p of m.at) {
            p.ax = p.x - a.x; p.ay = p.y - a.y; p.bx = p.x - b.x; p.by = p.y - b.y;
            const ra = p.ax * m.ny - p.ay * m.nx, rb = p.bx * m.ny - p.by * m.nx, ta = p.ax * m.nx + p.ay * m.ny, tb = p.bx * m.nx + p.by * m.ny, w = a.im + b.im;
            p.mn = 1 / (w + ra * ra * a.ii + rb * rb * b.ii); p.mt = 1 / (w + ta * ta * a.ii + tb * tb * b.ii);
            const like = was && was.at.find((o) => o.id === p.id);
            p.jn = like ? like.jn : 0; p.jt = like ? like.jt : 0; p.most = 0; p.hit = speed(m, p, m.nx, m.ny);
          }
        }
        pool.set(key, m);
        if (a.im && b.im) root(a).up = root(b);
        if (!idle) {
          contacts.push(m);
          if (m.at.some((p) => p.gap < 0.004)) { if (a.asleep) wake(a); if (b.asleep) wake(b); }
        }
      }
      // anchors as they lie in each body, so that turning within the step is seen
      for (const c of contacts) for (const p of c.at) { const { a, b } = c; p.la = a.c * p.ax + a.s * p.ay; p.lb = -a.s * p.ax + a.c * p.ay; p.lc = b.c * p.bx + b.s * p.by; p.ld = -b.s * p.bx + b.c * p.by; }
      for (const b of list) b.dx = b.dy = 0;

      for (let s = 0; s < substeps; s++) {
        for (const b of list) if (b.im && !b.asleep) { b.vx += gravity[0] * h; b.vy += gravity[1] * h; b.spin *= 1 / (1 + 0.05 * h); }
        for (const g of holds) {
          const { b } = g, rx = b.c * g.la - b.s * g.lb, ry = b.s * g.la + b.c * g.lb, k = soft(g.hz, 1), m = 1 / (b.im + b.ii * (rx * rx + ry * ry) * 0.5);
          let jx = -m * k.mass * (b.vx - b.spin * ry + k.rate * (b.x + rx - g.x)), jy = -m * k.mass * (b.vy + b.spin * rx + k.rate * (b.y + ry - g.y));
          const j = sqrt(jx * jx + jy * jy), most = g.strength * 9.81 * h; if (j > most) { jx *= most / j; jy *= most / j; }
          b.vx += jx * b.im; b.vy += jy * b.im; b.spin = (b.spin + (rx * jy - ry * jx) * b.ii) / (1 + 3 * h);
        }
        for (const c of contacts) for (const p of c.at) push(c, p, p.jn, p.jt);
        solve(true);
        for (const b of list) if (b.im && !b.asleep) {
          b.x += b.vx * h; b.y += b.vy * h; b.dx += b.vx * h; b.dy += b.vy * h; b.angle += b.spin * h;
          b.s = wave(b.angle / TAU); b.c = wave(b.angle / TAU + 0.25);
        }
        solve(false);
      }
      for (const c of contacts) if (c.bounce) for (const p of c.at) {
        if (p.hit > -bounceAbove || !p.most) continue;
        const j = max(p.jn - p.mn * (speed(c, p, c.nx, c.ny) + c.bounce * p.hit), 0), d = j - p.jn;
        p.jn = j; push(c, p, d, 0);
      }

      // bodies that lean on each other go to sleep together, or not at all
      for (const b of list) {
        if (!b.im) continue;
        if (!b.asleep) place(b);
        b.calm = Infinity;
        const held = holds.some((g) => g.b === b);
        b.idle = !held && b.vx * b.vx + b.vy * b.vy < 0.0016 && abs(b.spin) < 0.06 ? b.idle + dt : 0;
      }
      let awake = false;
      for (const b of list) if (b.im) { const top = root(b); top.calm = min(top.calm, b.idle); }
      for (const b of list) if (b.im) {
        const rest = root(b).calm > sleepAfter;
        if (rest && !b.asleep) { b.asleep = true; b.vx = b.vy = b.spin = 0; } else if (!rest) { b.asleep = false; awake = true; }
      }
      sim.asleep = !awake && !holds.length;
    },
    blend(a = 1) { for (const b of list) { b.view.x = b.lx + (b.x - b.lx) * a; b.view.y = b.ly + (b.y - b.ly) * a; b.view.angle = b.la + (b.angle - b.la) * a; } },
    /** What bake() records: x, y and angle of every body, in the order they were added. */
    state() { return Float64Array.from([...list].sort((a, b) => a.id - b.id).flatMap((b) => [b.x, b.y, b.angle])); },
  };
  return sim;
}

/* ── Many at once ────────────────────────────────────────────────────────── */

/**
 * Animals or people that keep together (`cohesion`), face the same way (`alignment`) and do not touch
 * (`separation`). Each looks only at those within `sight`, seven at most, as starlings seem to.
 * Two or three dimensions: `box` is [w, h] or [w, h, d], and they turn back before its edges.
 */
export function createFlock({ count = 200, box = [10, 6], sight = 1, gap = 0.4, speed = 2, agility = 6, separation = 1.6, alignment = 1, cohesion = 0.8, seed = 1, dt = 1 / 60 } = {}) {
  const random = mulberry32(seed), [W, H, D = 0] = box, size = [W, H, D], flat = !D;
  const p = new Float64Array(count * 3), v = new Float64Array(count * 3), a = new Float64Array(count * 3), last = new Float64Array(count * 3), view = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) for (let c = 0; c < (flat ? 2 : 3); c++) { p[i * 3 + c] = random() * size[c]; v[i * 3 + c] = (random() - 0.5) * speed; }
  last.set(p); view.set(p);
  const nx = max(1, ceil(W / sight)), ny = max(1, ceil(H / sight)), nz = flat ? 1 : max(1, ceil(D / sight));
  const start = new Int32Array(nx * ny * nz + 1), items = new Int32Array(count), where = new Int32Array(count);
  const slot = (x, n) => clamp(down(x / sight), 0, n - 1);
  const flock = {
    count, dt, view, position: p, velocity: v, asleep: false, stride: 3,
    /** Something to keep away from: set { x, y, z, reach }, or null. */
    threat: null,
    step() {
      last.set(p); start.fill(0); a.fill(0);
      for (let i = 0; i < count; i++) start[(where[i] = slot(p[i * 3], nx) + nx * (slot(p[i * 3 + 1], ny) + ny * slot(p[i * 3 + 2], nz)))]++;
      for (let i = 0, sum = 0; i < start.length; i++) { sum += start[i]; start[i] = sum; }
      for (let i = count - 1; i >= 0; i--) items[--start[where[i]]] = i;
      for (let i = 0; i < count; i++) {
        const o = i * 3, x = p[o], y = p[o + 1], z = p[o + 2], cx = slot(x, nx), cy = slot(y, ny), cz = slot(z, nz);
        let seen = 0, mx = 0, my = 0, mz = 0, vx = 0, vy = 0, vz = 0, ax = 0, ay = 0, az = 0;
        for (let k = max(0, cz - 1); k <= min(nz - 1, cz + 1); k++) for (let j = max(0, cy - 1); j <= min(ny - 1, cy + 1); j++) for (let l = max(0, cx - 1); l <= min(nx - 1, cx + 1); l++) {
          const c = l + nx * (j + ny * k);
          for (let e = start[c]; e < start[c + 1] && seen < 7; e++) {
            const m = items[e] * 3, dx = p[m] - x, dy = p[m + 1] - y, dz = p[m + 2] - z, d2 = dx * dx + dy * dy + dz * dz;
            if (m === o || d2 > sight * sight) continue;
            seen++; mx += dx; my += dy; mz += dz; vx += v[m]; vy += v[m + 1]; vz += v[m + 2];
            const d = sqrt(d2) + 1e-6;
            if (d < gap) { const s = (gap - d) / (gap * d); ax -= dx * s; ay -= dy * s; az -= dz * s; }
          }
        }
        ax *= separation * speed; ay *= separation * speed; az *= separation * speed;
        if (seen) {
          ax += (vx / seen - v[o]) * alignment + (mx / seen) * cohesion; ay += (vy / seen - v[o + 1]) * alignment + (my / seen) * cohesion; az += (vz / seen - v[o + 2]) * alignment + (mz / seen) * cohesion;
        }
        const t = flock.threat;
        if (t) { const dx = x - t.x, dy = y - t.y, dz = z - (t.z || 0), d = sqrt(dx * dx + dy * dy + dz * dz) + 1e-6; if (d < t.reach) { const s = (agility * 2 * (1 - d / t.reach)) / d; ax += dx * s; ay += dy * s; az += dz * s; } }
        a[o] = ax; a[o + 1] = ay; a[o + 2] = az;
      }
      for (let i = 0; i < count; i++) {
        const o = i * 3;
        for (let c = 0; c < (flat ? 2 : 3); c++) { const m = min(sight * 1.5, size[c] / 4), x = p[o + c]; if (x < m) a[o + c] += agility * (1 - x / m); else if (x > size[c] - m) a[o + c] -= agility * (1 - (size[c] - x) / m); }
        const f = sqrt(a[o] ** 2 + a[o + 1] ** 2 + a[o + 2] ** 2), k = f > agility ? agility / f : 1;
        for (let c = 0; c < 3; c++) v[o + c] += a[o + c] * k * dt;
        const s = sqrt(v[o] ** 2 + v[o + 1] ** 2 + v[o + 2] ** 2) || 1e-6, to = s + (clamp(s, speed * 0.6, speed * 1.4) - s) * 0.2;
        for (let c = 0; c < 3; c++) { v[o + c] *= to / s; p[o + c] += v[o + c] * dt; }
      }
    },
    blend(t = 1) { for (let i = 0; i < view.length; i++) view[i] = last[i] + (p[i] - last[i]) * t; return view; },
    state: () => p, wake() {},
  };
  return flock;
}

/**
 * Up to `capacity` points that are born, fly and die. `drag` is 1/s: a spark 1, dust 4, confetti 6.
 * Living points are 0 to count − 1, with no gaps, so one draw call or one loop is enough.
 */
export function createParticles({ capacity = 2000, gravity = [0, -9.81, 0], drag = 0.5, wind = null, seed = 1, dt = 1 / 60 } = {}) {
  const random = mulberry32(seed), p = new Float64Array(capacity * 3), v = new Float64Array(capacity * 3), last = new Float64Array(capacity * 3), view = new Float32Array(capacity * 3);
  const age = new Float32Array(capacity), life = new Float32Array(capacity), look = new Float32Array(capacity), air = [0, 0, 0];
  const sim = {
    dt, count: 0, view, velocity: v, age, life, look, random, asleep: true, stride: 3,
    /** One point, or nothing when full. `look` is a number of yours, such as a colour or a size. */
    emit(x, y, z = 0, vx = 0, vy = 0, vz = 0, seconds = 1, own = 0) {
      if (sim.count === capacity) return -1;
      const i = sim.count++, o = i * 3;
      p[o] = last[o] = x; p[o + 1] = last[o + 1] = y; p[o + 2] = last[o + 2] = z; v[o] = vx; v[o + 1] = vy; v[o + 2] = vz;
      age[i] = 0; life[i] = seconds; look[i] = own; sim.asleep = false;
      return i;
    },
    step() {
      const k = 1 / (1 + drag * dt);
      if (wind) wind.advance(dt);
      for (let i = 0; i < sim.count; i++) {
        if ((age[i] += dt) >= life[i]) { // the last one takes its place
          const j = --sim.count;
          for (let c = 0; c < 3; c++) { p[i * 3 + c] = p[j * 3 + c]; v[i * 3 + c] = v[j * 3 + c]; last[i * 3 + c] = last[j * 3 + c]; }
          age[i] = age[j]; life[i] = life[j]; look[i] = look[j]; i--; continue;
        }
        const o = i * 3;
        if (wind) wind.at(air, p[o], p[o + 1], p[o + 2]);
        for (let c = 0; c < 3; c++) { last[o + c] = p[o + c]; v[o + c] = air[c] + (v[o + c] - air[c] + gravity[c] * dt) * k; p[o + c] += v[o + c] * dt; }
      }
      sim.asleep = !sim.count;
    },
    blend(a = 1) { for (let i = 0, end = sim.count * 3; i < end; i++) view[i] = last[i] + (p[i] - last[i]) * a; return view; },
    state: () => p, wake() {},
  };
  return sim;
}

/**
 * A pond, a glass, a puddle: heights on a grid, waves that cross it at `speed` m/s and come back
 * off the edges. Real ripples a few centimetres long run at about 0.25 to 0.4 m/s.
 */
export function createWater({ cols = 96, rows = 64, spacing = 0.02, speed = 0.35, damping = 0.35, dt = 1 / 60 } = {}) {
  const total = cols * rows, u = new Float32Array(total), v = new Float32Array(total), last = new Float32Array(total), view = new Float32Array(total);
  // a wave may not cross more than about 0.6 of a cell in one go, or the surface tears itself apart
  const goes = max(1, ceil((speed * dt) / (spacing * 0.6))), h = dt / goes, k = ((speed * speed) / (spacing * spacing)) * h, fade = 1 / (1 + damping * h);
  const water = {
    cols, rows, dt, view, height: u, asleep: true, stride: 1,
    /** Lift or press a round patch. Water is only moved, so the level stays: `depth` metres at the middle. */
    drop(x, y, radius = spacing * 3, depth = 0.004) {
      const r = radius / spacing, cx = x / spacing, cy = y / spacing;
      let sum = 0;
      for (let j = max(0, down(cy - r)); j <= min(rows - 1, ceil(cy + r)); j++) for (let i = max(0, down(cx - r)); i <= min(cols - 1, ceil(cx + r)); i++) {
        const d = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r);
        if (d < 1) { const a = depth * (1 - d) * (1 - d); u[j * cols + i] -= a; sum += a; }
      }
      sum /= total; for (let i = 0; i < total; i++) u[i] += sum;
      water.asleep = false;
    },
    /** Something drawn through the surface: a bow wave in front, a hollow behind. */
    drag(x, y, dx, dy, radius = spacing * 3) {
      const d = sqrt(dx * dx + dy * dy);
      if (d < 1e-6) return;
      const a = min(d * 0.15, 0.006);
      water.drop(x + (dx / d) * radius * 0.7, y + (dy / d) * radius * 0.7, radius, -a); water.drop(x - (dx / d) * radius * 0.7, y - (dy / d) * radius * 0.7, radius, a);
    },
    step() {
      if (water.asleep) return;
      last.set(u);
      let most = 0;
      for (let g = 0; g < goes; g++) {
        for (let j = 0, i = 0; j < rows; j++) for (let c = 0; c < cols; c++, i++) {
          const here = u[i], l = c ? u[i - 1] : here, r = c < cols - 1 ? u[i + 1] : here, a = j ? u[i - cols] : here, b = j < rows - 1 ? u[i + cols] : here;
          v[i] = (v[i] + (l + r + a + b - 4 * here) * k) * fade;
        }
        for (let i = 0; i < total; i++) { u[i] += v[i] * h; const m = abs(v[i]) + abs(u[i]); if (m > most) most = m; }
      }
      if (most < 2e-5) { water.asleep = true; u.fill(0); v.fill(0); last.fill(0); }
    },
    blend(a = 1) { for (let i = 0; i < total; i++) view[i] = last[i] + (u[i] - last[i]) * a; return view; },
    /** Slope at a cell, for light: write the normal as (−out[0], 1, −out[1]). */
    slope(out, c, r) { const i = r * cols + c; out[0] = (view[c < cols - 1 ? i + 1 : i] - view[c ? i - 1 : i]) / (2 * spacing); out[1] = (view[r < rows - 1 ? i + cols : i] - view[r ? i - cols : i]) / (2 * spacing); return out; },
    state: () => u, wake() { water.asleep = false; },
  };
  return water;
}

/* ── Running, holding ────────────────────────────────────────────────────── */

/**
 * The loop. Steps `sim` at its own fixed rate whatever the display does, and calls draw(seconds)
 * once a frame with positions blended between steps. Stops when everything sleeps, when `el` is off
 * screen and when the tab is hidden: call wake() after changing anything.
 *   onQuality(q)   frames are late: draw at q (0.5 to 1) of full resolution. It climbs back by itself
 *   still          seconds to run unseen first, so that the first picture is already settled
 * With prefers-reduced-motion it settles, draws once, and moves only while something is held: call
 * settle(1) when it is let go, to show where it lands.
 */
export function play(sim, draw, { el = null, still = 0, onQuality = null, autoplay = true } = {}) {
  const list = [].concat(sim), dt = list[0].dt;
  let frame = 0, before = 0, owed = 0, seen = true, paused = !autoplay, ended = false, clock = 0;
  let late = 0, good = 0, quality = 1, ceiling = 1, beat = 17;
  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const busy = () => list.some((s) => !s.asleep);
  const held = () => list.some((s) => s.held);
  const steps = (k) => { for (; k > 0; k--) for (const s of list) s.step(); };
  const picture = (a) => { for (const s of list) s.blend(a); draw(clock); };
  const measure = (ms) => {
    if (!onQuality || ms > 100) return;
    beat = min(beat + 0.02, max(ms, 6.9)); // the shortest frame seen lately is what the display can do
    if (ms > beat * 1.6) { late++; good = 0; } else { good++; if (good % 4 === 0 && late) late--; }
    if (late > 8 && quality > 0.5) { ceiling = quality; quality = max(0.5, quality - 0.15); late = good = 0; onQuality(quality); }
    else if (good > (quality + 0.1 < ceiling ? 240 : 1800) && quality < 1) { quality = min(1, quality + 0.1); good = 0; onQuality(quality); }
  };
  const tick = (now) => {
    frame = 0;
    if (ended) return;
    const ms = before ? now - before : dt * 1000;
    before = now; measure(ms);
    owed += min(ms / 1000, 0.1); // after a long gap time is dropped, never raced through
    let k = 0;
    while (owed >= dt && k < 5) { steps(1); owed -= dt; clock += dt; k++; }
    if (owed > dt) owed = 0;
    picture(owed / dt);
    if (busy() && (!paused || held())) ask(); else { before = 0; picture(1); }
  };
  const ask = () => { if (!frame && !ended && seen && !document.hidden) frame = requestAnimationFrame(tick); };
  const halt = () => { cancelAnimationFrame(frame); frame = 0; before = 0; };
  const go = () => { if (!paused || held()) ask(); };
  const settle = (seconds) => { steps(round(seconds / dt)); clock += seconds; owed = 0; picture(1); };
  const onHide = () => (document.hidden ? halt() : go());
  const onMedia = () => { paused = media.matches || !autoplay; if (paused) halt(); else go(); };
  const watcher = el && typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); else halt(); }) : null;
  watcher?.observe(el);
  document.addEventListener('visibilitychange', onHide);
  media?.addEventListener('change', onMedia);
  if (media?.matches) paused = true;
  if (still) settle(still); else picture(1);
  go();
  return {
    get paused() { return paused; }, get running() { return frame !== 0; }, get quality() { return quality; },
    pause() { paused = true; }, resume() { paused = false; go(); },
    /** Something changed: carry on if allowed to move. When paused, redraw once. */
    wake() { for (const s of list) s.wake?.(); if (!paused || held()) ask(); else if (!frame) picture(1); },
    settle,
    destroy() { ended = true; halt(); watcher?.disconnect(); document.removeEventListener('visibilitychange', onHide); media?.removeEventListener('change', onMedia); },
  };
}

/**
 * Take hold of what is under the pointer; or focus `el`, move a mark with the arrow keys (Shift for
 * larger steps), press Space or Enter to hold and let go, Escape to let go.
 *   pick(x, y)         what is there: a particle index or a body, or null. x and y are px in `el`
 *   toSim(x, y, held)  px to scene units, as [x, y] or [x, y, z]
 *   onMark(mark)       { x, y, held, on }: draw a ring there. `on` is false when the pointer is in use
 */
export function grabbable(el, sim, { pick, toSim = (x, y) => [x, y], grab = {}, stride = 14, onGrab = null, onMove = null, onDrop = null, onMark = null } = {}) {
  let held = null, id = null, off = [0, 0];
  const mark = { x: 0, y: 0, held: false, on: false, set: false };
  const show = () => { mark.held = !!held; onMark?.(mark); };
  const place = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const take = (x, y) => {
    const found = pick(x, y);
    if (found == null || found === -1) return false;
    const at = toSim(x, y, null);
    held = typeof found === 'number' ? sim.grab(found, grab) : sim.grab(found, at[0], at[1], grab);
    held.what = found;
    const real = typeof found === 'number' ? toSim(x, y, held) : at, to = held.to || at;
    off = [to[0] - real[0], to[1] - real[1]];
    onGrab?.(held); show();
    return true;
  };
  const move = (x, y) => { if (!held) return; const [a, b, c] = toSim(x, y, held); held.move(a + off[0], b + off[1], c); onMove?.(held, x, y); };
  const drop = () => { if (!held) return; const was = held; held = null; id = null; was.release(); onDrop?.(was); show(); };
  const onDown = (e) => { if (held || e.button) return; const [x, y] = place(e); mark.on = false; if (take(x, y)) { id = e.pointerId; el.setPointerCapture?.(id); e.preventDefault(); el.focus?.({ preventScroll: true }); mark.on = false; show(); } };
  const onMovePointer = (e) => { if (e.pointerId === id) move(...place(e)); };
  const onUp = (e) => { if (e.pointerId === id) drop(); };
  // a finger that lands on nothing still scrolls the page
  const onTouch = (e) => { if (held || pick(...place(e.changedTouches[0])) > -1) e.preventDefault(); };
  const onKey = (e) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (way) {
      const k = stride * (e.shiftKey ? 4 : 1);
      if (!mark.set) { mark.x = el.clientWidth / 2; mark.y = el.clientHeight / 2; mark.set = true; }
      mark.x = clamp(mark.x + way[0] * k, 0, el.clientWidth); mark.y = clamp(mark.y + way[1] * k, 0, el.clientHeight); mark.on = true;
      move(mark.x, mark.y); show();
    } else if (e.key === ' ' || e.key === 'Enter') { if (held) drop(); else { if (!mark.set) { mark.x = el.clientWidth / 2; mark.y = el.clientHeight / 2; mark.set = true; } mark.on = true; take(mark.x, mark.y); show(); } }
    else if (e.key === 'Escape' && held) drop();
    else return;
    e.preventDefault();
  };
  const onBlur = () => { if (id === null) drop(); mark.on = false; show(); };
  const all = [['pointerdown', onDown], ['pointermove', onMovePointer], ['pointerup', onUp], ['pointercancel', onUp], ['lostpointercapture', onUp], ['keydown', onKey], ['blur', onBlur], ['touchstart', onTouch]];
  for (const [name, fn] of all) el.addEventListener(name, fn, { passive: false });
  return { get held() { return held; }, mark, drop, destroy() { drop(); for (const [name, fn] of all) el.removeEventListener(name, fn); } };
}

/* ── Recording ───────────────────────────────────────────────────────────── */

/**
 * Run a simulation now and keep what it did. Returns { frames, count, fps, data, low, unit, at(t, out) }.
 * Numbers are kept as 16-bit steps across their range: a 4 m scene is exact to 0.06 mm.
 *   loop   seconds of overlap: the end is blended into the start, so it runs for ever (wind, water)
 *   before(frame)  called before each frame, to pull, push or let go on cue
 */
export function bake(sim, { seconds = 3, fps = 30, loop = 0, before = null } = {}) {
  const per = max(1, round(1 / fps / sim.dt)), rate = 1 / (per * sim.dt), frames = max(2, round(seconds * rate)), over = min(round(loop * rate), frames);
  const count = sim.state().length, raw = new Float64Array(frames * count);
  for (let f = 0; f < frames + over; f++) {
    before?.(f);
    const now = sim.state();
    if (f < frames) raw.set(now, f * count);
    else { const k = f - frames, t = k / over, s = t * t * (3 - 2 * t); for (let i = 0; i < count; i++) raw[k * count + i] = now[i] + (raw[k * count + i] - now[i]) * s; }
    for (let k = 0; k < per; k++) sim.step();
  }
  let low = Infinity, high = -Infinity;
  for (const x of raw) { if (x < low) low = x; if (x > high) high = x; }
  const unit = (high - low) / 65535 || 1, data = Int16Array.from(raw, (x) => round((x - low) / unit) - 32768);
  return recording({ frames, count, stride: sim.stride || 1, fps: rate, loop: over > 0, low, unit, data });
}

function recording(b) {
  /** Values at t seconds, written into `out`. */
  b.at = (t, out = new Float32Array(b.count)) => {
    const f = b.loop ? (((t * b.fps) % b.frames) + b.frames) % b.frames : clamp(t * b.fps, 0, b.frames - 1), i = down(f), j = b.loop ? (i + 1) % b.frames : min(i + 1, b.frames - 1), k = f - i;
    for (let c = 0; c < b.count; c++) { const x = b.data[i * b.count + c]; out[c] = (x + (b.data[j * b.count + c] - x) * k + 32768) * b.unit + b.low; }
    return out;
  };
  b.seconds = b.loop ? b.frames / b.fps : (b.frames - 1) / b.fps;
  return b;
}

/**
 * A recording as one line of text for a JSON file or a script tag. What is written is how far each
 * value strays from carrying on at the same speed, one byte when small: gzip then halves it again.
 */
export function packBake(b) {
  const out = [];
  for (let c = 0; c < b.count; c++) for (let f = 0, a = 0, z = 0; f < b.frames; f++) {
    const x = b.data[f * b.count + c], guess = f > 1 ? 2 * a - z : a, d = x - guess;
    if (d > -112 && d < 112) out.push(d + 112); else { const w = (d + 131072) >>> 0; out.push(225 + (w >> 16), (w >> 8) & 255, w & 255); }
    z = a; a = x;
  }
  let s = '';
  for (let i = 0; i < out.length; i += 8192) s += String.fromCharCode(...out.slice(i, i + 8192));
  return [b.frames, b.count, b.stride, b.fps, +b.loop, b.low, b.unit, btoa(s)].join(' ');
}

export function unpackBake(text) {
  const [frames, count, stride, fps, loop, low, unit, body] = text.split(' '), s = atob(body), b = { frames: +frames, count: +count, stride: +stride, fps: +fps, loop: loop === '1', low: +low, unit: +unit };
  b.data = new Int16Array(b.frames * b.count);
  let i = 0;
  for (let c = 0; c < b.count; c++) for (let f = 0, a = 0, z = 0; f < b.frames; f++) {
    const k = s.charCodeAt(i++), d = k < 225 ? k - 112 : (((k - 225) << 16) | (s.charCodeAt(i++) << 8) | s.charCodeAt(i++)) - 131072, x = d + (f > 1 ? 2 * a - z : a);
    b.data[f * b.count + c] = x; z = a; a = x;
  }
  return recording(b);
}

/**
 * Body `i` of a createBodies() recording as keyframes for element.animate(). Frames a straight
 * line would pass within `tolerance` px of are left out. Set transform-origin to the centre.
 *   el.animate(bakedKeyframes(b, 0, { scale: 200 }), { duration: b.seconds * 1000, fill: 'both' })
 */
export function bakedKeyframes(b, i, { scale = 100, flip = true, tolerance = 0.25, x = 0, y = 0 } = {}) {
  const value = (f, c) => (b.data[f * b.count + i * 3 + c] + 32768) * b.unit + b.low, up = flip ? -1 : 1;
  const at = Array.from({ length: b.frames }, (_, f) => [x + value(f, 0) * scale, y + up * value(f, 1) * scale, up * value(f, 2)]);
  const keep = new Set([0, b.frames - 1]);
  const split = (from, to) => {
    let worst = 0, k = -1;
    for (let f = from + 1; f < to; f++) { const t = (f - from) / (to - from); let d = 0; for (let c = 0; c < 3; c++) d = max(d, abs(at[from][c] + (at[to][c] - at[from][c]) * t - at[f][c]) * (c === 2 ? 40 : 1)); if (d > worst) { worst = d; k = f; } }
    if (worst > tolerance) { keep.add(k); split(from, k); split(k, to); }
  };
  split(0, b.frames - 1);
  return [...keep].sort((a, c) => a - c).map((f) => ({ offset: f / (b.frames - 1), transform: `translate(${at[f][0].toFixed(1)}px,${at[f][1].toFixed(1)}px) rotate(${at[f][2].toFixed(4)}rad)`, easing: 'linear' }));
}

/** An outline through the particles in `order`, one path string a frame, for `d` in SVG or a flip-book. */
export function bakedPaths(b, order, { scale = 100, flip = true, closed = false, x = 0, y = 0, digits = 1 } = {}) {
  const v = (f, i, c) => (b.data[f * b.count + i * b.stride + c] + 32768) * b.unit + b.low, up = flip ? -1 : 1;
  return Array.from({ length: b.frames }, (_, f) => 'M' + order.map((i) => `${(x + v(f, i, 0) * scale).toFixed(digits)} ${(y + up * v(f, i, 1) * scale).toFixed(digits)}`).join('L') + (closed ? 'Z' : ''));
}

/* ── Drawing ─────────────────────────────────────────────────────────────── */

/**
 * Positions, normals and UVs of a cloth, smoothed: `refine` 3 draws nine quads for each one that is
 * simulated, on a cubic B-spline through them. Call update() after blend(), then upload `position`
 * and `normal`. UV (0, 0) is the corner at at(0, 0). Nothing is allocated after the first call.
 */
export function clothMesh(world, cloth, { refine = 2 } = {}) {
  const { cols, rows, first, solid } = cloth, C = (cols - 1) * refine + 1, R = (rows - 1) * refine + 1, total = C * R;
  const position = new Float32Array(total * 3), normal = new Float32Array(total * 3), uv = new Float32Array(total * 2);
  const wide = new Float32Array(C * rows * 3), slope = new Float32Array(C * rows * 3), index = [];
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    uv[(j * C + i) * 2] = i / (C - 1); uv[(j * C + i) * 2 + 1] = j / (R - 1);
    if (i < C - 1 && j < R - 1 && solid[down(j / refine) * (cols - 1) + down(i / refine)]) { const a = j * C + i; index.push(a, a + C, a + 1, a + 1, a + C, a + C + 1); }
  }
  // the four weights, and the four of the slope, at each step between two particles
  const W = [], S = [];
  for (let k = 0; k < refine; k++) { const t = k / refine, s = 1 - t; W.push([(s * s * s) / 6, (3 * t * t * t - 6 * t * t + 4) / 6, (3 * s * s * s - 6 * s * s + 4) / 6, (t * t * t) / 6]); S.push([-(s * s) / 2, (3 * t * t - 4 * t) / 2, (-3 * s * s + 4 * s) / 2, (t * t) / 2]); }
  /** One line of n control points, `step` apart, to (n − 1)·refine + 1 points and slopes. Past each end the line carries on straight. */
  const line = (from, a, step, n, to, b, stride, slopes, weights = W) => {
    for (let i = 0; i < (n - 1) * refine + 1; i++) {
      const seg = min(down(i / refine), n - 1), k = i - seg * refine, w = weights[k], o = a + seg * step, end = seg >= n - 1;
      for (let c = 0; c < 3; c++) {
        const p1 = from[o + c], p0 = seg ? from[o - step + c] : 2 * p1 - from[o + step + c], p2 = end ? 2 * p1 - from[o - step + c] : from[o + step + c], p3 = seg < n - 2 ? from[o + 2 * step + c] : 2 * p2 - p1;
        to[b + i * stride + c] = p0 * w[0] + p1 * w[1] + p2 * w[2] + p3 * w[3];
        if (slopes) { const s = S[k]; slopes[b + i * stride + c] = p0 * s[0] + p1 * s[1] + p2 * s[2] + p3 * s[3]; }
      }
    }
  };
  const du = new Float32Array(total * 3), dv = new Float32Array(total * 3);
  const mesh = {
    position, normal, uv, index: total > 65535 ? Uint32Array.from(index) : Uint16Array.from(index), cols: C, rows: R,
    update() {
      const p = world.view;
      for (let j = 0; j < rows; j++) line(p, (first + j * cols) * 3, 3, cols, wide, j * C * 3, 3, slope);
      for (let i = 0; i < C; i++) { line(wide, i * 3, C * 3, rows, position, i * 3, C * 3, dv); line(slope, i * 3, C * 3, rows, du, i * 3, C * 3, null); }
      for (let i = 0; i < total * 3; i += 3) {
        const x = dv[i + 1] * du[i + 2] - dv[i + 2] * du[i + 1], y = dv[i + 2] * du[i] - dv[i] * du[i + 2], z = dv[i] * du[i + 1] - dv[i + 1] * du[i], l = sqrt(x * x + y * y + z * z) || 1;
        normal[i] = x / l; normal[i + 1] = y / l; normal[i + 2] = z / l;
      }
      return mesh;
    },
  };
  return mesh.update();
}

/**
 * A cloth on a 2D canvas, far patches first, each lit by how it faces the light.
 *   paint(u, v)      [r, g, b] of the cloth there, read once: stripes, checks, a hem. null leaves it out
 *   project(x, y, z, out)   scene to canvas px. Default: `scale` px a metre from (x, y), up is up
 */
export function drawCloth(ctx, world, cloth, look = {}) {
  let c = cloth.canvas;
  if (!c || c.paint !== look.paint) {
    const { refine = 2, paint = () => [236, 234, 226] } = look, mesh = clothMesh(world, cloth, { refine }), names = new Map(), shades = [];
    const tone = Uint16Array.from({ length: mesh.index.length / 6 }, (_, k) => {
      const i = mesh.index[k * 6], j = mesh.index[k * 6 + 5], rgb = paint((mesh.uv[i * 2] + mesh.uv[j * 2]) / 2, (mesh.uv[i * 2 + 1] + mesh.uv[j * 2 + 1]) / 2), key = rgb ? rgb.join() : '';
      if (!rgb) return 65535;
      if (!names.has(key)) { names.set(key, names.size); for (let l = 0; l < 32; l++) { const s = 0.42 + (l / 31) * 0.66; shades.push(`rgb(${rgb.map((x) => round(min(255, x * s + (1 - s) * 14))).join()})`); } }
      return names.get(key);
    });
    c = cloth.canvas = { paint: look.paint, mesh, tone, shades, order: Uint32Array.from(tone.keys()).filter((k) => tone[k] < 65535), depth: new Float32Array(tone.length), at: new Float32Array((mesh.position.length / 3) * 2) };
  }
  const { mesh, tone, shades, order, depth, at } = c, { index, position: p, normal } = mesh.update(), { x = 0, y = 0, scale = 100, light = [0.4, 0.5, 0.77], project = null } = look, out = [0, 0, 0];
  for (let i = 0, k = 0; i < p.length; i += 3, k += 2) if (project) { project(p[i], p[i + 1], p[i + 2], out); at[k] = out[0]; at[k + 1] = out[1]; } else { at[k] = x + p[i] * scale; at[k + 1] = y - p[i + 1] * scale; }
  for (let k = 0; k < tone.length; k++) depth[k] = p[index[k * 6] * 3 + 2] + p[index[k * 6 + 5] * 3 + 2];
  for (let i = 1; i < order.length; i++) { const k = order[i], d = depth[k]; let j = i - 1; while (j >= 0 && depth[order[j]] > d) { order[j + 1] = order[j]; j--; } order[j + 1] = k; } // nearly in order already
  ctx.lineWidth = 0.8; ctx.lineJoin = 'round';
  let was = '';
  for (const k of order) {
    const a = index[k * 6], b = index[k * 6 + 1], d = index[k * 6 + 2], e = index[k * 6 + 5];
    const lit = abs((normal[a * 3] + normal[e * 3]) * light[0] + (normal[a * 3 + 1] + normal[e * 3 + 1]) * light[1] + (normal[a * 3 + 2] + normal[e * 3 + 2]) * light[2]) / 2;
    const s = shades[tone[k] * 32 + (clamp(lit, 0, 1) * 31 | 0)];
    if (s !== was) ctx.fillStyle = ctx.strokeStyle = was = s;
    ctx.beginPath(); ctx.moveTo(at[a * 2], at[a * 2 + 1]); ctx.lineTo(at[b * 2], at[b * 2 + 1]); ctx.lineTo(at[e * 2], at[e * 2 + 1]); ctx.lineTo(at[d * 2], at[d * 2 + 1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

/** A rope as one smooth line. Set the stroke yourself. */
export function drawRope(ctx, world, rope, { x = 0, y = 0, scale = 100, project = null } = {}) {
  const p = world.view, a = [0, 0, 0], b = [0, 0, 0];
  const put = (i, out) => { const o = (rope.first + i) * 3; if (project) project(p[o], p[o + 1], p[o + 2], out); else { out[0] = x + p[o] * scale; out[1] = y - p[o + 1] * scale; } };
  ctx.beginPath(); put(0, a); ctx.moveTo(a[0], a[1]);
  for (let i = 1; i < rope.count - 1; i++) { put(i, a); put(i + 1, b); ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  ctx.lineTo(b[0], b[1]); ctx.stroke();
}
