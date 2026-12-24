/**
 * second-nature · brand/marks.mjs
 *
 * Which of a brand's marks is this, the right one or a retired one, and was it changed on the way?
 *
 *   readMark(path)                 { hash, layers, fills, ratio } or { missing } or { bitmap } or { unread }
 *   fromSVG(text) fromImage(img)   a drawing or a picture as ink, whatever it is drawn on
 *   identify(found, masters)       every master in order of likeness: [{ id, old, score, how, stretch }]
 *   thin(layers, share)            how much of the ink, and of the white in it, is thinner than a share of the height
 *
 * A mark is compared with every master, retired ones included, and the best wins. One threshold cannot do it: small
 * and compressed copies of the right mark score lower than large wrong ones. Likeness is measured inside the box of
 * the ink, so a stretched copy is still recognised and its stretch is reported by itself.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { boxOf, inkOf, paint, readSVG } from '../logo/draw.mjs';
import { compare, signature } from '../logo/measure.mjs';
import { deltaE, labOf, planes } from '../eye/raster.mjs';

const GRID = 88, ink = (l) => l.filter((_, i) => inkOf(l)[i] === 1), ratioOf = (b) => (b[2] - b[0]) / (b[3] - b[1] || 1);
const wrap = (layers, more = {}) => { const box = boxOf(layers); return { layers, box, ratio: ratioOf(box), fills: [...new Set(layers.map((l) => l.fill))], ...more }; };

/** An SVG as ink. A shape that fills the whole canvas behind the others is ground, not mark, and is kept apart. */
export function fromSVG(text, options) {
  const svg = readSVG(text, options), [x, y, w, h] = svg.view, first = svg.layers[0], b = boxOf([first]), covers = svg.layers.length > 1 && b[0] <= x + w * 0.01 && b[1] <= y + h * 0.01 && b[2] >= x + w * 0.99 && b[3] >= y + h * 0.99 && first.subs.length === 1;
  return wrap(svg.layers, { view: svg.view, notes: svg.notes, bare: covers ? wrap(svg.layers.slice(1).map((l) => ({ ...l }))) : null, ground: covers ? first.fill : null });
}
export function readMark(path) {
  if (!existsSync(path)) return { missing: true };
  const bytes = readFileSync(path), hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16); if (!/\.svg$/i.test(path)) return { hash, bitmap: true };
  try { const source = bytes.toString('utf8'); return { hash, source, ...fromSVG(source) }; } catch (e) { return { hash, unread: e.message }; }
}

/** A picture of a mark as ink: whatever is not the ground, and the ground is what lies along the edge. Null when there is no flat ground. */
export function fromImage(image) {
  const { width: w, height: h, data } = image; if (w < 8 || h < 8) return null; let clear = 0; for (let i = 3; i < data.length; i += 4) if (data[i] < 40) clear++;
  const on = new Uint8Array(w * h), tone = new Map(); let ground = null;
  if (clear > w * h * 0.04) for (let i = 0; i < on.length; i++) on[i] = data[i * 4 + 3] >= 128 ? 1 : 0;
  else {
    const p = planes(image), rim = []; for (let x = 0; x < w; x++) rim.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) rim.push(y * w, y * w + w - 1);
    const mid = (a) => { const s = rim.map((i) => a[i]).sort((u, v) => u - v); return s[s.length >> 1]; }, g = [mid(p.L), mid(p.a), mid(p.b)]; if (rim.filter((i) => deltaE([p.L[i], p.a[i], p.b[i]], g) < 6).length < rim.length * 0.7) return null;
    let far = 0; const d = new Float32Array(on.length); for (let i = 0; i < on.length; i++) { d[i] = Math.hypot(p.L[i] - g[0], p.a[i] - g[1], p.b[i] - g[2]); if (d[i] > far) far = d[i]; } if (far < 12) return null;
    const sure = [...d].filter((v) => v > far * 0.25).sort((a, b) => a - b), half = (sure[sure.length >> 1] || far) / 2; for (let i = 0; i < on.length; i++) on[i] = d[i] >= half ? 1 : 0; ground = `#${[0, 1, 2].map((k) => { const s = rim.map((i) => data[i * 4 + k]).sort((u, v) => u - v); return s[s.length >> 1].toString(16).padStart(2, '0'); }).join('')}`;
  }
  // Each run of ink along a row becomes a box, so a picture and a drawing are compared by the same code
  const subs = []; let count = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!on[y * w + x]) continue; const from = x; while (x < w && on[y * w + x]) { const o = (y * w + x) * 4, k = `${data[o] >> 4},${data[o + 1] >> 4},${data[o + 2] >> 4}`, t = tone.get(k) || { n: 0, r: 0, g: 0, b: 0 }; t.n++; t.r += data[o]; t.g += data[o + 1]; t.b += data[o + 2]; tone.set(k, t); count++; x++; } subs.push({ start: [from, y], closed: true, segments: [['L', x, y], ['L', x, y + 1], ['L', from, y + 1]] }); }
  if (count < 20 || count > w * h * 0.98) return null; const fills = [...tone.values()].filter((t) => t.n > count * 0.08).sort((a, b) => b.n - a.n).map((t) => `#${[t.r, t.g, t.b].map((v) => Math.round(v / t.n).toString(16).padStart(2, '0')).join('')}`);
  return { ...wrap([{ subs, fill: '#000000', rule: 'nonzero', opacity: 1 }]), fills, ground, picture: true, cover: count / (w * h) };
}

/** The ink drawn into a grid of its own shape, softened a little so that one pixel of error does not decide. */
function field(mark, gw, gh) {
  const [x0, y0, x1, y1] = boxOf(ink(mark.layers)), kx = (gw - 2) / (x1 - x0), ky = (gh - 2) / (y1 - y0), layers = mark.layers.map((l) => ({ ...l, points: undefined, subs: l.subs.map((s) => ({ ...s, start: [(s.start[0] - x0) * kx + 1, (s.start[1] - y0) * ky + 1], segments: s.segments.map(([t, ...v]) => [t, ...v.map((q, i) => (i % 2 ? (q - y0) * ky : (q - x0) * kx) + 1)]) })) }));
  let v = paint(layers, { width: gw, height: gh, frame: [0, 0, gw, gh], ink: true, fine: 4 });
  for (const step of [1, gw]) { const o = new Float32Array(v.length); for (let i = 0; i < v.length; i++) o[i] = ((v[i - step] ?? 0) + 2 * v[i] + (v[i + step] ?? 0)) / 4; v = o; }
  return v;
}
const match = (a, b) => { let p = 0, q = 0; for (let i = 0; i < a.length; i++) { p += a[i]; q += b[i]; } p /= a.length; q /= a.length; let s = 0, u = 0, v = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - p) * (b[i] - q); u += (a[i] - p) ** 2; v += (b[i] - q) ** 2; } return s / Math.sqrt(u * v || 1); };
const flip = (v, w) => v.map((_, i) => v[i - (i % w) + (w - 1 - (i % w))]);

/** The part of a wide mark before its first clear break, or null: a symbol with something after it. */
function firstPart(mark) {
  if (mark.ratio < 1.6) return null; const h = 60, w = Math.round(h * mark.ratio), v = field(mark, w, h); let from = -1; for (let x = 1; x < w; x++) { let any = false; for (let y = 0; y < h && !any; y++) any = v[y * w + x] > 0.12; if (!any) { if (from < 0) from = x; } else { if (from > h * 0.4 && x - from >= 3 && from < w * 0.7) { const cut = mark.box[0] + ((from + (x - from) / 2) / w) * (mark.box[2] - mark.box[0]), layers = mark.layers.map((l) => ({ ...l, points: undefined, subs: l.subs.filter((s) => s.start[0] < cut) })).filter((l) => l.subs.length); return layers.length ? wrap(layers) : null; } from = -1; } }
  return null;
}

const cache = new WeakMap(), kept = (o, key, make) => { let m = cache.get(o); if (!m) cache.set(o, (m = new Map())); if (!m.has(key)) m.set(key, make()); return m.get(key); };
function score(found, master) {
  const gw = master.ratio >= 1 ? GRID : Math.max(20, Math.round(GRID * master.ratio)), gh = master.ratio >= 1 ? Math.max(20, Math.round(GRID / master.ratio)) : GRID, a = kept(found, `${gw}x${gh}`, () => field(found, gw, gh)), b = kept(master, `${gw}x${gh}`, () => field(master, gw, gh)), stretch = found.ratio / master.ratio - 1, far = Math.max(0, Math.abs(Math.log(found.ratio / master.ratio)) - 0.2) * 0.8;
  const straight = match(a, b), back = match(flip(a, gw), b), m = back > straight + 0.02 ? { score: back - far, how: 'mirrored' } : { score: straight - far, how: 'as it stands' };
  if (m.score < 0.8) { const s = compare(kept(found, 'sign', () => signature(found.layers)), kept(master, 'sign', () => signature(master.layers))); if (/^turned/.test(s.how) && s.score > Math.max(0.86, m.score)) return { score: s.score, how: s.how, stretch: 0 }; }
  return { ...m, stretch };
}
const LAB = new Map(), lab = (h) => { if (!LAB.has(h)) LAB.set(h, labOf([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))); return LAB.get(h); };
/** How far the colours are from a master's: 0 when each has its fellow on the other side. */
const paints = (found, master) => { const one = (a, b) => Math.max(0, ...a.map((f) => Math.min(...b.map((m) => deltaE(lab(f), lab(m)))))); return found.fills.length && master.fills.length ? Math.max(one(master.fills, found.fills), one(found.fills, master.fills)) : 0; };

/** Masters are { id, old, layers, ratio, fills }. Same shape in several colours: the one whose colours are nearest comes first. */
export function identify(found, masters) {
  const tries = [[found, ''], ...(found.bare ? [[found.bare, 'on a ground']] : [])], part = firstPart(found); if (part) tries.push([part, 'with something beside it']);
  return masters.filter((m) => m.layers).map((m) => tries.map(([f, note]) => ({ id: m.id, old: !!m.old, note, ...score(f, m), paint: Math.round(paints(f, m) * 10) / 10 })).sort((a, b) => b.score - (b.note ? 0.02 : 0) - (a.score - (a.note ? 0.02 : 0)))[0]).map((r) => ({ ...r, score: Math.round(r.score * 1000) / 1000, stretch: Math.round(r.stretch * 1000) / 1000 })).sort((a, b) => (Math.abs(a.score - b.score) < 0.012 && a.old === b.old ? a.paint - b.paint : b.score - a.score));
}

/** Distance of every cell to the nearest one where `on` is 0, in cells (a two-pass 5-7-11 chamfer). */
function inside(on, w, h) {
  const d = new Float32Array(w * h).fill(1e6), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]), near = [[-1, 0, 5], [0, -1, 5], [-1, -1, 7], [1, -1, 7], [-1, -2, 11], [1, -2, 11], [-2, -1, 11], [2, -1, 11]];
  for (const s of [1, -1]) for (let k = 0; k < w * h; k++) { const i = s > 0 ? k : w * h - 1 - k, x = i % w, y = (i / w) | 0; if (!on[i]) { d[i] = 0; continue; } for (const [a, b, c] of near) { const v = at(x + a * s, y + b * s) + c; if (v < d[i]) d[i] = v; } }
  return d.map((v) => v / 5);
}
/** Shares of the ink and of the white between it that would be lost if nothing thinner than `share` of the height survived. */
export function thin(layers, share) {
  const b = boxOf(layers), h = 120, pad = 6, w = Math.min(900, Math.round(h * ratioOf(b))), W = w + 2 * pad, H = h + 2 * pad, v = paint(layers, { width: W, height: H, ink: true, fill: Math.min(w / W, h / H), fine: 4 }), on = Uint8Array.from(v, (x) => (x >= 0.5 ? 1 : 0)), off = on.map((x) => 1 - x), r = (share * h) / 2;
  const lost = (m) => { let n = 0, all = 0; const d = inside(m, W, H), core = Uint8Array.from(d, (x) => (x > r - 0.5 ? 0 : 1)), e = inside(core, W, H); for (let i = 0; i < m.length; i++) if (m[i]) { all++; if (e[i] > r + 1.2) n++; } return n / (on.reduce((a, x) => a + x, 0) || all || 1); };
  return { line: Math.round(lost(on) * 1000) / 1000, gap: Math.round(lost(off) * 1000) / 1000 };
}
/** The least height at which hardly anything (2% of the ink) is thinner than `mm`. */
export function leastHeight(layers, mm) { for (let h = 4; h < 400; h = Math.ceil(h * 1.12)) { const t = thin(layers, mm / h); if (t.line < 0.02 && t.gap < 0.02) return h; } return null; }
