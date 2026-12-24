/**
 * second-nature · logo/measure.mjs
 *
 * What can be measured about a mark without asking anybody.
 *
 *   measure(svg)               every number below, with findings [{ level, id, say, fix }]
 *   signature(layers)          the mark's outline reduced to 40 × 40, for comparing
 *   compare(a, b)              0 to 1: how alike two signatures are, also turned or mirrored
 *   nearest(sig, others)       the closest of many
 *
 * Levels: fail (it will not work), warn (look at it), ok. The limits marked estimate are ours; the eye decides.
 */
import { flatten, audit, balance, fitCircle, outline } from '../../assets/logo.js';
import { readSVG, paint, boxOf, toD, inkOf, lightness } from './draw.mjs';
import { USUAL } from './usual.mjs';

const N = 384;

/** Squared distance from every cell to the nearest set cell (Felzenszwalb and Huttenlocher, 2012). */
function distances(on, w, h) {
  const g = new Float64Array(w * h), n = Math.max(w, h), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1); for (let i = 0; i < g.length; i++) g[i] = on[i] ? 0 : 1e12;
  for (let round = 0; round < 2; round++) {
    const lines = round ? h : w, len = round ? w : h, step = round ? 1 : w;
    for (let l = 0; l < lines; l++) {
      const from = round ? l * w : l; for (let i = 0, at = from; i < len; i++, at += step) f[i] = g[at];
      let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
      for (let q = 1; q < len; q++) { const c = f[q] + q * q; let s; do { const o = v[k]; s = (c - f[o] - o * o) / (2 * (q - o)); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = Infinity; }
      k = 0; for (let q = 0, at = from; q < len; q++, at += step) { while (z[k + 1] < q) k++; const o = v[k]; g[at] = (q - o) * (q - o) + f[o]; }
    }
  }
  return g;
}
/** Connected areas of a mask: [{ size, cells }], touching at sides, or at corners too. */
function areas(on, w, h, corners = false) {
  const seen = new Uint8Array(w * h), out = [], ways = corners ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let s = 0; s < on.length; s++) { if (!on[s] || seen[s]) continue; const q = [s]; seen[s] = 1; for (let i = 0; i < q.length; i++) { const x = q[i] % w, y = (q[i] / w) | 0; for (const [a, b] of ways) { const u = x + a, v = y + b, k = v * w + u; if (u >= 0 && v >= 0 && u < w && v < h && on[k] && !seen[k]) { seen[k] = 1; q.push(k); } } } out.push({ size: q.length, cells: q }); }
  return out;
}
/** What an opening with radius r takes away. `inside` is the distance of every cell to the nearest empty one. */
const shaved = (on, inside, w, h, r) => { const n = on.length, core = new Uint8Array(n), out = new Uint8Array(n), a = r * r, b = (r + 0.75) ** 2; for (let i = 0; i < n; i++) core[i] = inside[i] > a ? 1 : 0; const e = distances(core, w, h); for (let i = 0; i < n; i++) out[i] = on[i] && e[i] > b ? 1 : 0; return out; };

/** The width of the thinnest band in a mask, and where it is. A taper to a point is not a band. */
function thinnest(on, w, h, limit, stout = 1.3) {
  let last = null; const off = new Uint8Array(on.length); for (let i = 0; i < off.length; i++) off[i] = on[i] ? 0 : 1; const inside = distances(off, w, h), lost = (width) => ({ mask: shaved(on, inside, w, h, width / 2) });
  for (let width = 2.5; width <= limit; width *= 1.13) {
    const now = lost(width); let hit = null;
    for (const a of areas(now.mask, w, h, true)) { if (a.size < stout * width * width || a.size < 24) continue; const before = last ? a.cells.reduce((n, c) => n + last.mask[c], 0) : 0; if (before > a.size * 0.42) continue; if (!hit || a.size > hit.size) hit = a; }
    if (hit) { const c = hit.cells[hit.cells.length >> 1]; return { width: width / 1.06, at: [(c % w) / w, ((c / w) | 0) / h], share: hit.size }; }
    last = now;
  }
  return null;
}
/** The narrowest join that holds two larger parts together: they come apart when that much is taken off the edge. */
function neck(on, w, h, limit) {
  const off = on.map((v) => 1 - v), inside = distances(Uint8Array.from(off), w, h), big = (width) => { const core = new Uint8Array(on.length); for (let i = 0; i < core.length; i++) core[i] = inside[i] > (width / 2) ** 2 ? 1 : 0; return areas(core, w, h, true).filter((a) => a.cells.some((c) => inside[c] > (width * 1.25) ** 2)); };
  for (let width = 2; width <= limit; width *= 1.2) {
    const now = big(width), was = new Map(); for (const a of areas(on, w, h, true)) for (const c of a.cells) was.set(c, a); const seen = new Map();
    for (const a of now) { const home = was.get(a.cells[0]), other = seen.get(home); if (!other) { seen.set(home, a); continue; }
      const far = (p) => { const m = new Uint8Array(on.length); for (const c of p.cells) m[c] = 1; return distances(m, w, h); }, x = far(a), y = far(other); let at = 0, best = Infinity; for (const c of home.cells) { const d = Math.max(x[c], y[c]); if (d < best) { best = d; at = c; } } return { width, at: [(at % w) / w, ((at / w) | 0) / h] }; }
  }
  return null;
}
/** Parts of ink and enclosed holes in a picture. */
function count(ink, w, h, limit = 0.5, least = 0) { const on = ink.map((v) => (v >= limit ? 1 : 0)), off = ink.map((v) => (v < limit ? 1 : 0)), edge = (a) => a.cells.some((c) => c % w === 0 || c % w === w - 1 || c < w || c >= w * (h - 1)); return { parts: areas(on, w, h, true).filter((a) => a.size > least).length, holes: areas(off, w, h).filter((a) => a.size > least && !edge(a)).length }; }

/* ── Likeness ── */

const G = 40;
const blur = (v, n, times = 2) => { let a = v; for (let t = 0; t < times; t++) { const b = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, k = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = x + i, q = y + j, g = (2 - Math.abs(i)) * (2 - Math.abs(j)); k += g; if (u >= 0 && q >= 0 && u < n && q < n) s += g * a[q * n + u]; } b[y * n + x] = s / k; } a = b; } return a; };
/** The mark as the eye keeps it: centred on its ink, scaled to one spread, a little blurred. */
const picture = (layers) => paint(layers, { width: 160, ink: true, fill: 0.94, fine: 4 });
export const signature = (layers) => sign(picture(layers));
function sign(ink) {
  const w = 160; let m = 0, x = 0, y = 0; ink.forEach((v, i) => { m += v; x += v * (i % w); y += v * ((i / w) | 0); }); x /= m; y /= m;
  let r = 0; ink.forEach((v, i) => { r += v * (((i % w) - x) ** 2 + (((i / w) | 0) - y) ** 2); }); const k = (Math.sqrt(r / m) * 3.7) / G, out = new Float32Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let s = 0; for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const u = Math.round(x + (i + a - G / 2) * k), q = Math.round(y + (j + b - G / 2) * k); if (u >= 0 && q >= 0 && u < w && q < w) s += ink[q * w + u]; } out[j * G + i] = s / 4; }
  const soft = blur(out, G), edge = new Float32Array(G * G); for (let j = 1; j < G - 1; j++) for (let i = 1; i < G - 1; i++) { const q = j * G + i; edge[q] = Math.hypot(soft[q + 1] - soft[q - 1], soft[q + G] - soft[q - G]); }
  return { ink: soft, edge: blur(edge, G, 1) };
}
/** Mass and edge together: mass alone would call a hexagon a disc. */
const alike = (a, b) => 0.4 * match(a.ink, b.ink) + 0.6 * match(a.edge, b.edge);
const match = (a, b) => { let p = 0, q = 0; for (let i = 0; i < a.length; i++) { p += a[i]; q += b[i]; } p /= a.length; q /= a.length; let s = 0, u = 0, v = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - p) * (b[i] - q); u += (a[i] - p) ** 2; v += (b[i] - q) ** 2; } return s / Math.sqrt(u * v || 1); };
const both = (turn) => (a) => ({ ink: turn(a.ink), edge: turn(a.edge) });
const spun = both((a) => { const b = new Float32Array(a.length); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) b[x * G + (G - 1 - y)] = a[y * G + x]; return b; });
const flipped = both((a) => a.map((_, i) => a[((i / G) | 0) * G + (G - 1 - (i % G))]));
/** { score, how }: the best of upright, mirrored and turned by quarters. Turned likeness counts a little less. */
export function compare(a, b) { let best = { score: alike(a, b), how: 'as it stands' }, q = a; const f = alike(flipped(a), b); if (f - 0.02 > best.score) best = { score: f - 0.02, how: 'mirrored' }; for (let i = 1; i < 4; i++) { q = spun(q); const s = alike(q, b) - 0.05; if (s > best.score) best = { score: s, how: `turned ${i * 90}°` }; } return { score: Math.max(0, +best.score.toFixed(3)), how: best.how }; }
export const nearest = (sig, others) => others.map((o) => ({ ...o, ...compare(sig, o.signature) })).sort((a, b) => b.score - a.score);
let usual; const known = () => (usual ??= USUAL.map((u) => ({ id: u.id, name: u.name, used: u.used, signature: signature([{ subs: readSVG(`<svg viewBox="0 0 1000 1000"><path d="${outline(u.shape(), { detail: 128 }).d}"/></svg>`).layers[0].subs, fill: '#000000', rule: 'nonzero', opacity: 1 }]) })));
/** Above SAME two marks read as one; above NEAR they need to be looked at side by side (estimates, set on the usual shapes). */
export const SAME = 0.9, NEAR = 0.8;

/* ── The measurements ── */

export function measure(source, { rivals = [], small = 16 } = {}) {
  const svg = readSVG(source), { layers } = svg, box = boxOf(layers), W = box[2] - box[0], H = box[3] - box[1], side = Math.max(W, H), found = [], add = (level, id, say, fix = '') => found.push({ level, id, say, fix });
  const w = N, h = N, fill = 0.9, ink = paint(layers, { width: w, ink: true, fill, fine: 4 }), on = ink.map((v) => (v >= 0.5 ? 1 : 0)), off = on.map((v) => 1 - v), unit = side / (N * fill), where = (p) => [box[0] + W / 2 + (p[0] * N - N / 2) * unit, box[1] + H / 2 + (p[1] * N - N / 2) * unit].map((v) => +v.toFixed(1));
  const whole = count(ink, w, h, 0.5, 6), line = thinnest(on, w, h, N * 0.5), gap = thinnest(off, w, h, N * 0.35, 0.6), join = neck(on, w, h, N * 0.06), px = (t, n) => (t ? +((t.width / (N * fill)) * n).toFixed(2) : null);
  const wide = Math.max(W / H, H / W);

  const d = layers.map((l) => toD(l.subs, { decimals: 4 })).join(''), drawn = audit(d), kinds = {}; for (const f of drawn.faults) (kinds[f.kind] ??= []).push(f);
  // Small. A wide wordmark is not a favicon, so it is judged at the height of a page header instead.
  const wordy = (wide > 2.2 && whole.parts > 2) || (wide > 1 && whole.parts > 7 && drawn.anchors > 100), stacked = wordy && wide <= 2.2, at = wordy ? Math.round((stacked ? 64 : 24) * (W > H ? wide : 1)) : small, strokePx = px(line, at), gapPx = px(gap, at), sizeName = wordy ? `${stacked ? 64 : 24} px high` : `${at} px`;
  const tiny = count(paint(layers, { width: wordy ? at : small, height: wordy ? Math.ceil(at / wide) + 2 : small, ink: true, fill: 0.98 }), wordy ? at : small, wordy ? Math.ceil(at / wide) + 2 : small, 0.55);
  const smallest = (t, min) => (t ? Math.ceil((min * N * fill) / t.width / (wordy ? wide : 1)) : null), needs = Math.max(smallest(line, 1) || 0, smallest(gap, 1) || 0);
  if (strokePx !== null && strokePx < 0.75) add('fail', 'thin-line', `The thinnest line is ${strokePx} px at ${sizeName}, near ${where(line.at).join(', ')}: it turns grey and goes.`, 'Thicken it, or draw a simpler version for small sizes.'); else if (strokePx !== null && strokePx < 1.2) add('warn', 'thin-line', `The thinnest line is ${strokePx} px at ${sizeName}, near ${where(line.at).join(', ')}: soft.`, 'Aim for 1.5 px or more.');
  if (gapPx !== null && gapPx < 0.75) add('fail', 'small-gap', `The narrowest gap is ${gapPx} px at ${sizeName}, near ${where(gap.at).join(', ')}: it fills in.`, 'Open it, or close it on purpose.'); else if (gapPx !== null && gapPx < 1.2) add('warn', 'small-gap', `The narrowest gap is ${gapPx} px at ${sizeName}, near ${where(gap.at).join(', ')}: it half fills.`, 'Aim for 1.5 px or more.');
  const kept = (n) => { const c = count(paint(layers, { width: n, height: n, ink: true, fill: 0.98 }), n, n, 0.55); return c.parts >= whole.parts && c.holes >= whole.holes; }, loses = tiny.parts < whole.parts || tiny.holes < whole.holes, holds = wordy || !loses ? needs : [20, 24, 28, 32, 40, 48, 64, 96].find((n) => n > needs && kept(n)) || 128;
  if (!found.length && loses) add('warn', 'lost', `At ${sizeName} it has ${tiny.parts} part${tiny.parts === 1 ? '' : 's'} and ${tiny.holes} hole${tiny.holes === 1 ? '' : 's'}; drawn large it has ${whole.parts} and ${whole.holes}.`, 'What disappears should not be what makes it this mark.');
  if (!found.length) add('ok', 'small', `Holds together at ${sizeName}: thinnest line ${strokePx ?? 'over 8'} px, ${gapPx ? `narrowest gap ${gapPx} px` : `no gap under ${Math.round((0.35 / fill) * at)} px`}.`);

  if (join && (!line || join.width < line.width * 0.8) && !wordy) add('note', 'join', `Two parts hang together by a join ${+(join.width * unit).toFixed(1)} units wide, near ${where(join.at).join(', ')}.`, 'Fine on a screen. Widen it, or part them by a clear gap, before it is cut, sewn or stamped.');
  // As a stencil the ink is the opening, so a hole in it is a piece that falls out.
  add(whole.holes ? 'note' : 'ok', 'stencil', whole.holes ? `Not a stencil yet: ${whole.holes} piece${whole.holes === 1 ? '' : 's'} would fall out. ${wordy ? 'letters --stencil bridges them.' : 'Join each to the outside with a bridge if it will be cut or sprayed.'}` : 'Can be cut as a stencil: nothing falls out.');

  // One colour.
  const colours = [...new Set(layers.map((l) => l.fill))], prints = inkOf(layers);
  if (colours.length > 1) { const flat = readFlat(layers), merged = flat.regions - whole.parts; if (merged > 0) add('warn', 'one-colour', `In one colour, ${flat.regions} areas of colour become ${whole.parts}: shapes that only colour kept apart run together.`, 'Leave a gap where they meet (gap() in assets/logo.js) and draw a one-colour version.'); else add('ok', 'one-colour', `${colours.length} colours, and the shape stays the same in one.`); if (prints.includes(0)) add('fail', 'false-holes', 'Light shapes lie on dark ones instead of being cut out: on any other background they show as patches.', 'Cut them (cut() in assets/logo.js).'); if (colours.length > 3) add('warn', 'colours', `${colours.length} colours.`, 'Two are easier to remember and to print.'); }
  else add('ok', 'one-colour', 'One colour already.');
  if (layers.some((l) => l.opacity < 1)) add('warn', 'see-through', 'It relies on transparency, which changes with the background and does not cut, stamp or stitch.');

  // Is it anybody's?
  const sig = signature(layers), close = nearest(sig, known()), top = close[0];
  if (top.score >= SAME) add('fail', 'usual', `It is ${top.name} (${Math.round(top.score * 100)}% alike, ${top.how}), used for ${top.used}.`, 'Keep the idea and change what it is drawn from, or start from another one: logo.mjs deal.'); else if (top.score >= NEAR) add('warn', 'usual', `Close to ${top.name} (${Math.round(top.score * 100)}% alike, ${top.how}), used for ${top.used}.`, 'Fine if the difference is the idea. Say in one sentence what makes it yours.'); else add('ok', 'usual', top.score >= 0.7 ? `Nearest usual shape: ${top.name}, ${Math.round(top.score * 100)}% alike.` : 'Close to none of the usual shapes.');
  const flood = picture(layers), inner = new Float32Array(flood.length), holes = areas(flood.map((v) => (v < 0.5 ? 1 : 0)), 160, 160).filter((a) => a.size > 30 && !a.cells.some((c) => c % 160 === 0 || c < 160)); for (const a of holes) for (const c of a.cells) { inner[c] = 1 - flood[c]; flood[c] = 1; }
  if (holes.length && !wordy) { const holder = nearest(sign(flood), known().filter((u) => /^(tile|square|disc|hexagon|shield|diamond)$/.test(u.id)))[0], subject = nearest(sign(inner), known())[0]; if (holder.score >= SAME && holder.id !== top.id) add('warn', 'badge', `It is a shape inside ${holder.name}${subject.score >= NEAR ? `, and the shape is close to ${subject.name}` : ''}. Every app icon has a holder already.`, 'Judge the inside alone; keep the holder only if it is part of the idea.'); }
  const neighbours = nearest(sig, rivals.map((r) => ({ name: r.name, signature: r.signature || signature(readSVG(r.source).layers) })));
  if (neighbours[0]?.score >= SAME) add('fail', 'neighbour', `Reads as ${neighbours[0].name} (${Math.round(neighbours[0].score * 100)}% alike, ${neighbours[0].how}).`, 'Change the silhouette, not the detail.'); else if (neighbours[0]?.score >= NEAR) add('warn', 'neighbour', `Close to ${neighbours[0].name} (${Math.round(neighbours[0].score * 100)}% alike, ${neighbours[0].how}).`, 'Put them side by side at 32 px, in black.');

  // Drawing.
  const fixes = { spare: 'Delete them.', twin: 'Merge them.', slip: 'Make it exact, or tilt it enough to look meant.', kink: 'Line the handles up, or make it a corner.', sliver: 'Usually left over from a boolean: delete it.', loop: 'Shorten the handle or add an anchor at the extreme.' };
  for (const [k, f] of Object.entries(kinds)) if (!wordy || k === 'loop' || k === 'twin') add('warn', `anchor-${k}`, `${f.length} × ${f[0].say}, first at ${f[0].at.join(', ')}.`, fixes[k]);
  if (!drawn.faults.length) add('ok', 'anchors', `${drawn.anchors} anchors, none to spare.`); else if (wordy) add('ok', 'anchors', `${drawn.anchors} anchors, most of them the typeface's own.`); else if (drawn.anchors > 120) add('warn', 'anchors', `${drawn.anchors} anchors is many for a mark.`, 'Redraw it over the top with fewer.');

  // Balance.
  const eye = balance(d, 0, 0), lean = [(eye.ink[0] - (box[0] + box[2]) / 2) / W, (eye.ink[1] - (box[1] + box[3]) / 2) / H], view = svg.view, room = Math.max(view[2], view[3]) || side, offCentre = [(eye.centre[0] - view[0] - view[2] / 2) / room, (eye.centre[1] - view[1] - view[3] / 2) / room];
  if (!wordy && Math.hypot(...offCentre) > 0.02) add(Math.hypot(...offCentre) > 0.05 ? 'warn' : 'note', 'centre', `The eye finds its middle ${[[offCentre[0], 'left of', 'right of'], [offCentre[1], 'above', 'below']].filter(([v]) => Math.abs(v) >= 0.005).map(([v, a, b]) => `${Math.abs(v * 100).toFixed(1)}% ${v < 0 ? a : b}`).join(' and ')} the middle of its canvas.`, `Move it by ${[-offCentre[0] * room, -offCentre[1] * room].map((v) => +v.toFixed(1)).join(', ')} units.`);
  const same = alike(sig, flipped(sig)); if (!wordy && same > 0.965 && same < 0.9985 && alike(sig, spun(spun(sig))) < 0.99) add('warn', 'near-symmetry', `Almost symmetrical (${(same * 100).toFixed(1)}%): that reads as a mistake.`, 'Draw one half and mirror() it, or make the difference plain.');
  const cover = ink.reduce((n, v) => n + v, 0) / ((W / unit) * (H / unit)); const circleFit = fitCircle(d);

  for (const n of svg.notes) add('warn', 'reading', `Measured without one thing: ${n}.`);
  return { box: box.map((v) => +v.toFixed(2)), ratio: +(W / H).toFixed(3), kind: wordy ? 'wordmark' : 'symbol', parts: whole.parts, holes: whole.holes, colours, line: line && { units: +(line.width * unit).toFixed(1), px: strokePx, at: where(line.at) }, gap: gap && { units: +(gap.width * unit).toFixed(1), px: gapPx, at: where(gap.at) }, smallest: holds || null, weight: +stemOf(layers).toFixed(1), thread: line || gap ? Math.ceil((1.5 * W) / (Math.min(line?.width ?? 1e9, gap?.width ?? 1e9) * unit)) : null, anchors: drawn.anchors, faults: drawn.faults, ink: +cover.toFixed(3), lean: lean.map((v) => +v.toFixed(3)), circle: Object.fromEntries(Object.entries(circleFit).map(([k, v]) => [k, +v.toFixed(1)])), usual: close.slice(0, 3).map(({ id, name, score, how }) => ({ id, name, score, how })), neighbours: neighbours.slice(0, 5).map(({ name, score, how }) => ({ name, score, how })), found, passes: !found.some((f) => f.level === 'fail') };
}
/** Areas of one flat colour, counted as they are seen. */
function readFlat(layers) { const n = 200, px = paint(layers, { width: n, fill: 0.92, background: '#fefefe' }), key = new Map(); for (let i = 0; i < n * n; i++) { const c = [0, 1, 2].map((k) => Math.round(px[i * 4 + k] / 24)).join(); (key.get(c) || key.set(c, new Uint8Array(n * n)).get(c))[i] = 1; } let regions = 0; for (const [c, m] of key) if (c !== '11,11,11') regions += areas(m, n, n).filter((a) => a.size > 40 && a.cells.some((q) => [-1, 0, 1].every((r) => [-1, 0, 1].every((s) => m[q + r * n + s])))).length; return { regions }; }
/** How thick its strokes are on the whole: twice the area over the length of the edge. */
function stemOf(layers) { let area = 0, edge = 0; for (const l of layers) for (const p of flatten(toD(l.subs, { decimals: 4 }), 0.5)) { let a = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; a += x * v - u * y; edge += Math.hypot(u - x, v - y); }); area += a / 2; } return edge ? (2 * Math.abs(area)) / edge : 0; }
export { lightness };
