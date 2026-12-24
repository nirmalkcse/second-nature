/**
 * second-nature · eye/lettering.mjs
 *
 * Finds lines of lettering in a flat picture (a render, a scan, an export), where there are no words to ask for,
 * and measures how clearly each stands on its ground. It does not read: it finds what is shaped like a line of type.
 *
 *   lettering(image)   → { lines: [{ x, y, w, h, ratio }], faint }
 *
 * lines   boxes in pixels of the picture, with the contrast of their darkest and lightest parts (WCAG ratio)
 * faint   share of all fine detail that has less than 3:1 around it; high in a washed-out picture, and also in a pale line drawing
 *
 * Limits: type over a photograph is undercounted, very large type is not a line and is left out, and a row of small
 * icons can pass for a line. So one faint box is a question; most of the lettering being faint is a fault.
 *
 * Exports: lettering. Importing runs nothing.
 */
import { blurPlane, fit, linear, planes } from './raster.mjs';

const SIDE = 1400;

export function lettering(image) {
  const im = fit(image, SIDE), { width: w, height: h } = im, { L, a, b } = planes(im), n = w * h, back = image.width / w;
  const mark = new Uint8Array(n);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x, r = i + 1, d = i + w;
    if (Math.abs(L[r] - L[i]) + Math.abs(a[r] - a[i]) * 0.5 + Math.abs(b[r] - b[i]) * 0.5 > 5 || Math.abs(L[d] - L[i]) + Math.abs(a[d] - a[i]) * 0.5 + Math.abs(b[d] - b[i]) * 0.5 > 5) mark[i] = 1;
  }
  // Letters run together sideways: fill gaps of up to 0.9 per cent of the picture's side.
  const gap = Math.max(4, Math.round(Math.max(w, h) * 0.009)), run = Uint8Array.from(mark);
  for (let y = 0; y < h; y++) { let last = -1e9; for (let x = 0; x < w; x++) if (mark[y * w + x]) { if (x - last <= gap && x - last > 1) run.fill(1, y * w + last + 1, y * w + x); last = x; } }
  // Joined runs, by union of rows.
  const up = [], find = (k) => { while (up[k] !== k) k = up[k] = up[up[k]]; return k; }; let before = []; const runs = [];
  for (let y = 0; y < h; y++) {
    const now = []; let p = 0;
    for (let x = 0; x < w; x++) if (run[y * w + x]) { const s = x; while (x < w && run[y * w + x]) x++; const k = up.push(up.length) - 1; now.push({ s, e: x - 1, k, y }); while (p < before.length && before[p].e < s) p++; for (let q = p; q < before.length && before[q].s <= x - 1; q++) up[find(k)] = find(before[q].k); }
    runs.push(...now); before = now;
  }
  const boxes = new Map(); for (const r of runs) { const k = find(r.k), o = boxes.get(k) || { x0: w, x1: 0, y0: h, y1: 0, area: 0 }; o.x0 = Math.min(o.x0, r.s); o.x1 = Math.max(o.x1, r.e); o.y0 = Math.min(o.y0, r.y); o.y1 = Math.max(o.y1, r.y); o.area += r.e - r.s + 1; boxes.set(k, o); }
  const side = Math.max(w, h), lines = [];
  for (const o of boxes.values()) {
    const W = o.x1 - o.x0 + 1, H = o.y1 - o.y0 + 1; if (H < 6 || H > side * 0.12 || W < H * 1.8 || o.area < W * H * 0.4) continue;
    let marks = 0, turns = 0; const light = []; // letters: many strokes across, and not solid
    for (let y = o.y0; y <= o.y1; y++) { let on = 0; for (let x = o.x0; x <= o.x1; x++) { const i = y * w + x; if (mark[i]) { marks++; if (!on) turns++; on = 1; } else on = 0; light.push(L[i]); } }
    const dense = marks / (W * H), beat = turns / H / (W / H); if (dense < 0.12 || dense > 0.9 || beat < 0.45) continue; // strokes per letter-width
    // Contrast from the full-size picture: shrinking softens thin strokes.
    const X0 = Math.floor(o.x0 * back), X1 = Math.min(image.width - 1, Math.ceil((o.x1 + 1) * back)), Y0 = Math.floor(o.y0 * back), Y1 = Math.min(image.height - 1, Math.ceil((o.y1 + 1) * back)), step = Math.max(1, Math.floor(((X1 - X0) * (Y1 - Y0)) / 6000)), lum = [];
    let c = 0; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (c++ % step) continue; const q = (y * image.width + x) * 4, k = image.data[q + 3] / 255; lum.push((0.2126 * linear(image.data[q]) + 0.7152 * linear(image.data[q + 1]) + 0.0722 * linear(image.data[q + 2])) * k + 1 - k); }
    lum.sort((p, q) => p - q); const lo = lum[Math.floor(lum.length * 0.03)], hi = lum[Math.floor(lum.length * 0.97)];
    lines.push({ x: X0, y: Y0, w: X1 - X0, h: Y1 - Y0, ratio: Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100 });
  }
  // All fine detail: what differs from its own surroundings, and how much light there is between the two.
  const soft = blurPlane(L, w, h, 5); let fine = 0, weak = 0; const Y = (v) => { const f = (v + 16) / 116; return f > 0.2069 ? f ** 3 : (f - 16 / 116) / 7.787; };
  for (let y = 4; y < h - 4; y += 2) for (let x = 4; x < w - 4; x += 2) {
    const i = y * w + x; if (Math.abs(L[i] - soft[i]) < 4) continue; fine++;
    let lo = 200, hi = -1; for (let v = -4; v <= 4; v += 2) for (let u = -4; u <= 4; u += 2) { const q = L[i + v * w + u]; if (q < lo) lo = q; if (q > hi) hi = q; }
    if ((Y(hi) + 0.05) / (Y(lo) + 0.05) < 3) weak++;
  }
  return { lines: lines.sort((p, q) => p.y - q.y || p.x - q.x), faint: fine > 40 ? Math.round((weak / fine) * 100) / 100 : 0 };
}
