/**
 * second-nature · eye/squint.mjs
 *
 * What is seen first when a design is looked at with half-closed eyes. Every mass that differs from what is
 * around it, at several sizes, in lightness and in colour, blurred until only the big shapes are left.
 *
 *   squint(image, { grey })      → { width, height, map, regions }
 *   regions                      strongest first: { x, y, w, h, cx, cy, pull, share }   0 to 1 of the picture
 *   pullOf(seen, box)            → { box, rival, ratio, where }   a declared element against the strongest thing outside it
 *   heat(image, map)             → image     the picture in grey with the map laid over it, for a person to look at
 *
 * It is a model of contrast and size, not of eyes: it does not know a face, a word or a habit, and people look at all
 * three early. Use it to find rivals of equal strength and first reads that nobody intended, and believe a person over it.
 */
import { blurPlane, planes, resize } from './raster.mjs';

/** The long side everything is measured at: enough for shapes, and the same for every design. */
const SIDE = 320, POOL = 3;

export function squint(image, { grey = false } = {}) {
  const k = SIDE / Math.max(image.width, image.height), small = resize(image, Math.max(8, image.width * k), Math.max(8, image.height * k)), { width: w, height: h, L, a, b } = planes(small), n = w * h, short = Math.min(w, h), map = new Float32Array(n);
  for (const [centre, around] of [[0.006, 0.05], [0.015, 0.11], [0.035, 0.24]]) { // details, words and marks, large shapes
    const c = centre * short, r = around * short, one = [L, a, b].map((p) => blurPlane(p, w, h, c)), two = [L, a, b].map((p) => blurPlane(p, w, h, r));
    for (let i = 0; i < n; i++) { const l = one[0][i] - two[0][i]; map[i] += grey ? Math.abs(l) : Math.hypot(l, 0.8 * (one[1][i] - two[1][i]), 0.8 * (one[2][i] - two[2][i])); }
  }
  // A large flat shape differs from its surround only along its edge. The ground is the commonest colour, and distance from it counts as well.
  const ground = groundOf(L, a, b), far = new Float32Array(n);
  for (let i = 0; i < n; i++) far[i] = grey ? Math.abs(L[i] - ground[0]) : Math.hypot(L[i] - ground[0], 0.8 * (a[i] - ground[1]), 0.8 * (b[i] - ground[2]));
  for (let i = 0; i < n; i++) map[i] = map[i] / 3 + 0.35 * far[i];
  // Pooled by its cube, so that thin strokes close up into a word instead of fading into their ground, as a headline does for a person.
  for (let i = 0; i < n; i++) map[i] = map[i] ** POOL; const soft = blurPlane(map, w, h, 0.028 * short).map((v) => Math.max(0, v) ** (1 / POOL)); let top = 0; for (const v of soft) if (v > top) top = v;
  if (top > 0) for (let i = 0; i < n; i++) soft[i] /= top;
  return { width: w, height: h, map: soft, strength: top, regions: top < 1.5 ? [] : split(soft, w, h) };
}

/** The commonest colour, found in coarse steps and then averaged. */
function groundOf(L, a, b) {
  const bins = new Map(), key = (i) => `${Math.round(L[i] / 8)},${Math.round(a[i] / 12)},${Math.round(b[i] / 12)}`;
  for (let i = 0; i < L.length; i++) { const q = key(i), v = bins.get(q) || [0, 0, 0, 0]; v[0]++; v[1] += L[i]; v[2] += a[i]; v[3] += b[i]; bins.set(q, v); }
  const [n, x, y, z] = [...bins.values()].reduce((p, q) => (q[0] > p[0] ? q : p)); return [x / n, y / n, z / n];
}

/** Hills of the map: each point climbs to its peak, and peaks with only a shallow dip between them are one thing. */
function split(map, w, h) {
  const n = w * h, home = new Int32Array(n).fill(-1), order = Array.from(map.keys()).filter((i) => map[i] > 0.18).sort((p, q) => map[q] - map[p]), parent = [], peak = [];
  const root = (i) => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
  for (const i of order) {
    const x = i % w, y = (i / w) | 0, near = new Set();
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y = y + v; if ((u || v) && X >= 0 && Y >= 0 && X < w && Y < h && home[Y * w + X] >= 0) near.add(root(home[Y * w + X])); }
    if (!near.size) { home[i] = parent.length; peak.push(map[i]); parent.push(parent.length); continue; }
    const list = [...near].sort((p, q) => peak[q] - peak[p]); home[i] = list[0];
    for (const o of list.slice(1)) if (map[i] > 0.72 * peak[o]) parent[o] = list[0];
  }
  const found = new Map(); let all = 0;
  for (const i of order) {
    const r = root(home[i]), v = map[i], x = i % w, y = (i / w) | 0, g = found.get(r) || { x0: w, y0: h, x1: 0, y1: 0, sum: 0, sx: 0, sy: 0, n: 0, peak: 0, cells: [] };
    all += v; g.sum += v; g.sx += v * x; g.sy += v * y; g.n++; g.peak = Math.max(g.peak, v); g.cells.push(i);
    if (v > 0.4 * peak[r]) { g.x0 = Math.min(g.x0, x); g.y0 = Math.min(g.y0, y); g.x1 = Math.max(g.x1, x); g.y1 = Math.max(g.y1, y); }
    found.set(r, g);
  }
  const list = [...found.values()].filter((g) => g.n > n * 0.0008).map((g) => ({ x: g.x0 / w, y: g.y0 / h, w: (g.x1 - g.x0 + 1) / w, h: (g.y1 - g.y0 + 1) / h, cx: g.sx / g.sum / w, cy: g.sy / g.sum / h, peak: g.peak, share: g.sum / all, pull: g.peak * Math.sqrt(g.sum / n), cells: g.cells, size: [w, h] })).sort((p, q) => q.pull - p.pull);
  const best = list[0]?.pull || 1; for (const g of list) g.pull = Math.round((g.pull / best) * 1000) / 1000;
  return list;
}

/** The pull of a box (0 to 1 of the picture) against the strongest mass that lies mostly outside it. Above 1 the box wins. */
export function pullOf({ map, width: w, height: h, regions }, box, room = 0.012) {
  const inside = (i) => { const x = ((i % w) + 0.5) / w, y = (((i / w) | 0) + 0.5) / h; return x >= box.x - room && x <= box.x + box.w + room && y >= box.y - room && y <= box.y + box.h + room; };
  const strength = (cells) => { let sum = 0, peak = 0; for (const i of cells) { const v = map[i]; if (v <= 0.18) continue; sum += v; if (v > peak) peak = v; } return peak * Math.sqrt(sum / (w * h)); };
  const own = []; for (let i = 0; i < map.length; i++) if (inside(i)) own.push(i);
  let rival = 0, where = null;
  for (const r of regions) { const out = r.cells.filter((i) => !inside(i)); if (out.length < r.cells.length * 0.5) continue; const v = strength(out); if (v > rival) { rival = v; where = r; } }
  const mine = strength(own); return { box: mine, rival, ratio: rival ? mine / rival : mine ? 99 : 0, where };
}

/** The picture in pale grey, with the map over it from nothing through yellow to red. */
export function heat(image, { map, width, height }) {
  const data = new Uint8ClampedArray(image.data.length);
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
    const o = (y * image.width + x) * 4, u = Math.min(width - 1.001, ((x + 0.5) / image.width) * width - 0.5), v = Math.min(height - 1.001, ((y + 0.5) / image.height) * height - 0.5), x0 = Math.max(0, Math.floor(u)), y0 = Math.max(0, Math.floor(v)), fx = Math.max(0, u - x0), fy = Math.max(0, v - y0), at = (p, q) => map[Math.min(height - 1, q) * width + Math.min(width - 1, p)];
    const m = (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
    const g = 110 + 0.5 * (0.3 * image.data[o] + 0.59 * image.data[o + 1] + 0.11 * image.data[o + 2]), t = Math.max(0, Math.min(1, (m - 0.25) / 0.75)), k = Math.min(0.85, t * 1.3);
    data[o] = g * (1 - k) + 235 * k; data[o + 1] = g * (1 - k) + (205 - 175 * t) * k; data[o + 2] = g * (1 - k) + 40 * k; data[o + 3] = 255;
  }
  return { width: image.width, height: image.height, data };
}
