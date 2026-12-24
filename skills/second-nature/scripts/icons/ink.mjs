/**
 * second-nature · icons/ink.mjs
 *
 * What the eye gets from one painted icon: how thick its lines are, how much of it is solid, the narrowest channel,
 * where its weight lies, and what is left of it at the smallest size it is used at. Numbers are in parts of the icon's own side, so icons drawn
 * on different grids can be compared.
 *
 *   inkOf(icon)      { share, box, centre, over, line, thick(limit), holes, hollow, kept, gap, round, silhouette, small }
 *   nearestOff(mask, w, h)    distance from every cell to the nearest cell that is not set
 *
 * Exports: inkOf, nearestOff, regions, SIDE. Importing runs nothing.
 */
import { boxOf } from '../logo/draw.mjs';
import { frameOf, picture } from './read.mjs';

export const SIDE = 144;

/** Distance from every set cell to the nearest unset one: columns first, then rows as lower envelopes of parabolas. */
export function nearestOff(on, w, h) {
  const far = 1e6, down = new Float64Array(w * h), out = new Float32Array(w * h);
  for (let x = 0; x < w; x++) { let d = far; for (let y = 0; y < h; y++) { const i = y * w + x; d = on[i] ? d + 1 : 0; down[i] = d; } d = far; for (let y = h - 1; y >= 0; y--) { const i = y * w + x; d = on[i] ? d + 1 : 0; if (d < down[i]) down[i] = d; } }
  const seat = new Int32Array(w), from = new Float64Array(w + 1);
  for (let y = 0; y < h; y++) {
    const at = y * w, high = (x) => { const d = Math.min(down[at + x], far); return d * d; }; let k = 0; seat[0] = 0; from[0] = -Infinity; from[1] = Infinity;
    for (let x = 1; x < w; x++) { let s; for (;;) { const p = seat[k]; s = (high(x) + x * x - high(p) - p * p) / (2 * (x - p)); if (s > from[k] || !k) break; k--; } if (s <= from[k]) { seat[0] = x; k = 0; from[1] = Infinity; continue; } k++; seat[k] = x; from[k] = s; from[k + 1] = Infinity; }
    k = 0; for (let x = 0; x < w; x++) { while (from[k + 1] < x) k++; const p = seat[k]; out[at + x] = Math.sqrt((x - p) ** 2 + high(p)); }
  }
  return out;
}

/** Joined areas of a mask as lists of cells. `corners` joins them at corners too. */
export function regions(on, w, h, corners = false) {
  const seen = new Uint8Array(w * h), out = [], ways = corners ? [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1] : [-1, 1, -w, w];
  for (let s = 0; s < on.length; s++) { if (!on[s] || seen[s]) continue; const cells = [s]; seen[s] = 1; for (let i = 0; i < cells.length; i++) { const c = cells[i], x = c % w; for (const step of ways) { const n = c + step, u = n % w; if (n < 0 || n >= on.length || Math.abs(u - x) > 1 || !on[n] || seen[n]) continue; seen[n] = 1; cells.push(n); } } out.push(cells); }
  return out;
}

/** Cells on the middle of a band, as far from both edges as they can be along at least one direction: [[cell, width of the band]]. */
function middle(d, w, h) {
  const out = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, v = d[i]; if (!v) continue; for (const s of [1, w, w + 1, w - 1]) { const a = d[i - s], b = d[i + s]; if (a <= v && b <= v && v - Math.min(a, b) >= 0.5) { out.push([i, a === v || b === v ? 2 * v : 2 * v - (s === 1 || s === w ? 1 : 0.7)]); break; } } } return out; // two middle cells: an even width, one: an odd one
}

/** The narrowest channel of paper between two edges that run side by side. Two lines that meet at an angle are not one, and a slit too thin to see is not one either. */
function channel(on, N, limit, least, long) {
  const off = Uint8Array.from(on, (v) => 1 - v), d = nearestOff(off, N, N), marks = new Uint8Array(N * N), wide = new Map(); for (const [i, q] of middle(d, N, N)) if (q <= limit && q >= least) { marks[i] = 1; wide.set(i, q); }
  let best = null; for (const r of regions(marks, N, N, true)) { if (r.length < long) continue; const v = r.map((i) => [wide.get(i), i]).sort((a, b) => a[0] - b[0]); for (let i = 0, j = 0; i < v.length; i++) { while (j < v.length && v[j][0] <= v[i][0] * 1.15 + 0.4) j++; if (j - i < long) continue; let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let q = i; q < j; q++) { const c = v[q][1], x = c % N, y = (c - x) / N; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (Math.max(x1 - x0, y1 - y0) + 1 < long) continue; if (!best || v[i][0] < best.w) best = { w: (v[i][0] + v[j - 1][0]) / 2, at: v[(i + j) >> 1][1] }; break; } }
  return best && { width: best.w / N, at: [(best.at % N) / N, Math.floor(best.at / N) / N], long: long / N };
}

/** Holes in the drawing: paper that cannot be reached from outside. */
const holesOf = (on, w, h, least) => { const off = Uint8Array.from(on, (v) => 1 - v); return regions(off, w, h).filter((r) => r.length >= least && !r.some((c) => c % w === 0 || c % w === w - 1 || c < w || c >= w * (h - 1))); };

export function inkOf(icon, { at = 16 } = {}) {
  const N = SIDE, frame = frameOf(icon), side = frame[2] - frame[0], v = picture(icon, N, { ink: true, fine: 4 }), on = Uint8Array.from(v, (q) => (q >= 0.5 ? 1 : 0)), n = N * N; let m = 0, x = 0, y = 0;
  for (let q = 0, i = 0; q < N; q++) for (let p = 0; p < N; p++, i++) { const a = v[i]; m += a; x += a * (p + 0.5); y += a * (q + 0.5); }
  const b = boxOf(icon.layers), box = [b[0] - frame[0], b[1] - frame[1], b[2] - frame[0], b[3] - frame[1]].map((q) => q / side), [vx, vy, vw, vh] = icon.view, over = Math.max(0, vx - b[0], vy - b[1], b[2] - vx - vw, b[3] - vy - vh) / side;
  const d = nearestOff(on, N, N); for (let q = 0, i = 0; q < N; q++) for (let p = 0; p < N; p++, i++) if (d[i]) d[i] = Math.min(d[i], p + 1, N - p, q + 1, N - q); // beyond the frame there is paper
  const ridge = middle(d, N, N).map((q) => q[1]).filter((q) => q > 1.5).sort((p, q) => p - q), half = ridge[ridge.length >> 1] || 0, alike = ridge.filter((q) => Math.abs(q / half - 1) < 0.2), line = alike.length ? alike.reduce((a, q) => a + q, 0) / alike.length / N : 0; // the middle of them, then the mean near it: cells are coarse
  const holes = holesOf(on, N, N, 12), filled = Uint8Array.from(on); for (const r of holes) for (const c of r) filled[c] = 1;
  let full = 0; for (const c of filled) full += c; const outer = n - full, wide = (box[2] - box[0]) * (box[3] - box[1]);
  let far = 0; const cx = ((box[0] + box[2]) / 2) * N, cy = ((box[1] + box[3]) / 2) * N; for (let q = 0, i = 0; q < N; q++) for (let p = 0; p < N; p++, i++) if (on[i]) { const e = (p + 0.5 - cx) ** 2 + (q + 0.5 - cy) ** 2; if (e > far) far = e; } far = Math.sqrt(far);
  // At the smallest size it is used: which holes are still lighter than their edges?
  const s = picture(icon, at, { ink: true }), cell = (q) => Math.min(at - 1, Math.floor(((q + 0.5) / N) * at)), kept = holes.filter((r) => { let light = 1; for (const c of r) light = Math.min(light, s[cell(Math.floor(c / N)) * at + cell(c % N)]); return light < 0.62; }).length;
  return { share: m / n, box, centre: m ? [x / m / N, y / m / N] : [0.5, 0.5], over, line, holes: holes.length, hollow: holes.reduce((a, r) => a + r.length, 0) / (n - outer || 1), kept, round: far / N < (Math.max(box[2] - box[0], box[3] - box[1]) / 2) * 1.04, silhouette: wide ? (n - outer) / n / wide : 0,
    /** The share of the ink that lies in masses thicker than `limit`. */
    thick: (limit) => { let core = new Uint8Array(n), any = false; for (let i = 0; i < n; i++) if (2 * d[i] - 0.5 > limit * N) { core[i] = 1; any = true; } if (!any) return 0; const e = nearestOff(Uint8Array.from(core, (q) => 1 - q), N, N), reach = (limit * N) / 2; let t = 0, all = 0; for (let i = 0; i < n; i++) if (on[i]) { all++; if (e[i] <= reach) t++; } return t / all; },
    gap: channel(on, N, (0.9 / at) * N, (0.28 / at) * N, (1.6 / 24) * N), small: s };
}
