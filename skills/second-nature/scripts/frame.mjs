#!/usr/bin/env node
/**
 * second-nature · frame.mjs
 *
 * Where things go, before anything is drawn. It gives a format its margins, a grid whose rows, gutters and lines agree,
 * and three arrangements that share nothing, in black, grey and white. And it lays the same thinking over a finished
 * piece: its margins, the lines it uses, its weight, the order it is seen in, and what is nearly aligned.
 *
 *   node frame.mjs plan --size 1080x1350 --stops 3 --mood calm --out frame.svg      three thumbnails and the grid
 *   node frame.mjs plan --size a2 --mood grand --pick 2 --out poster.html           one of them, full size, to be filled
 *   node frame.mjs plan --size 6x2m --mood urgent --json
 *   node frame.mjs over poster.png --out over.png                                   what the finished piece does
 *   node frame.mjs over page.html --size 1080x1350 --out over.svg
 *
 * plan   --size 1080x1350 (px), 420x594mm, 6x2m, 24x36in or a name from assets/formats.json (a2, instagram-portrait)
 *        --turn (the other way up) · --stops 1 to 5 · --mood calm|urgent|grand|playful|exact · --pick 1|2|3
 *        --other (three more) · --out file.svg or .html · --force · --json
 * over   --size for a page · --only "#sheet" (one part of it) · --out file.png (drawn by a browser) or .svg (needs none for a PNG) · --force · --json
 *
 * Every box carries data-stop, so `eye look --only "#a"` can test the filled piece against the order you chose.
 * Margins, column counts and moods here are conventions of the trade, not findings: use them as a start and move away on
 * purpose. No golden section, no rule of thirds. Weight and order come from eye/squint.mjs, a model of contrast and size:
 * it does not know a face or a word. over reads live text in a page and shapes in a picture; in a photograph with no
 * plain ground it sees lettering only.
 *
 * Exits: 0 ok, 1 something nearly aligned or out of order (over), 2 not usable as asked, 3 no browser (html, svg, jpeg).
 * Exports: MOODS, WAYS, sizeOf, gridFor, ways, choose, thumbs, page, raster, leads, plan, things, nearly, fitGrid, balance, over, overlay, report, run.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { camera } from './eye/camera.mjs';
import { lettering } from './eye/lettering.mjs';
import { encodePNG, fit, planes } from './eye/raster.mjs';
import { pullOf, squint } from './eye/squint.mjs';
import { load, resolve } from './format.mjs';
import { area } from './sign.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d || 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const BLACK = '#141414', WHITE = '#ffffff', GREY = '#8e8e8e', FIELD = '#b8b8b8';

// ------------------------------------------------------------------ the format

/** margin: share of the short side. fields: how many the short side is cut into. first: which ways suit it, best first. All convention. */
export const MOODS = Object.freeze({
  calm: { margin: 0.085, fields: 4, first: ['point', 'foot', 'column', 'centre', 'window', 'split', 'steps', 'crop'] },
  urgent: { margin: 0.045, fields: 4, first: ['diagonal', 'wall', 'hang', 'split', 'point', 'crop', 'steps', 'column'] },
  grand: { margin: 0.06, fields: 4, first: ['crop', 'foot', 'window', 'column', 'centre', 'split', 'wall', 'diagonal'] },
  playful: { margin: 0.05, fields: 5, first: ['steps', 'crop', 'point', 'hang', 'diagonal', 'foot', 'column', 'centre'] },
  exact: { margin: 0.065, fields: 6, first: ['split', 'steps', 'centre', 'column', 'wall', 'point', 'foot', 'window'] },
});

/** "1080x1350", "6x2m" or "a2" → { w, h, unit, name, safe, bleed } */
export function sizeOf(text, { turn = false } = {}) {
  const t = String(text ?? '').trim(), px = /^(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(px)?$/i.exec(t); let s;
  if (px) s = { w: Number(px[1]), h: Number(px[2]), unit: 'px', name: `${px[1]} × ${px[2]} px`, safe: 0, bleed: 0 };
  else if (/^[\d.]+\s*\w*\s*[x×*]/.test(t)) { const a = area(t); s = { w: a.w, h: a.h, unit: 'mm', name: t.replace(/[x*]/i, ' × '), safe: 0, bleed: 0 }; }
  else if (t) { const { entry: e } = resolve(load().entries, t); if (e.height == null) throw usage(`${e.name} has no fixed height. Give one: --size ${e.width}x900.`); const k = { mm: 1, in: 25.4, pt: 25.4 / 72, px: 1 }[e.unit], side = (v) => (typeof v === 'number' ? v * k : v && typeof v === 'object' ? Math.max(0, ...Object.values(v).filter((x) => typeof x === 'number')) * k : 0); s = { w: e.width * k, h: e.height * k, unit: e.unit === 'px' ? 'px' : 'mm', name: e.name, safe: side(e.safe), bleed: side(e.bleed) }; }
  else throw usage('Say the size: --size 1080x1350, --size 6x2m or --size a2.');
  if (!(s.w > 0 && s.h > 0)) throw usage('Width and height must be more than zero.'); if (Math.max(s.w / s.h, s.h / s.w) > 12) throw usage('That is a ribbon, more than twelve times as long as it is wide. Plan one part of it at a time.');
  return turn ? { ...s, w: s.h, h: s.w, name: `${s.name}, turned` } : s;
}

/** Margins, columns, rows and lines that agree: a gutter is one line, a row is whole lines, and what is left over goes to the foot. */
export function gridFor(size, mood = 'calm') { // a line a little larger or smaller often lets the rows end where the margin begins
  let best = null; for (const nudge of [0, -1, 1, -2, 2, -3, 3]) { const g = gridOn(size, mood, nudge); best ||= { g, over: Math.max(0, g.margin.bottom / g.margin.top - 1.25), first: g.line }; if (Math.abs(g.line / best.first - 1) > 0.2) continue; const over = Math.max(0, g.margin.bottom / g.margin.top - 1.25) + Math.abs(nudge) * 0.12; if (over < best.over - 1e-9) best = { ...best, g, over }; } return best.g;
}
function gridOn(size, mood, nudge) {
  const M = MOODS[mood]; if (!M) throw usage(`--mood is ${Object.keys(MOODS).join(', ')}.`);
  const { w, h, unit } = size, short = Math.min(w, h), grain = unit === 'px' ? (short >= 480 ? 4 : 1) : short >= 1500 ? 5 : short >= 250 ? 1 : 0.5, snap = (v) => Math.max(grain, Math.round(v / grain) * grain), line = Math.max(grain, snap(unit === 'px' ? Math.max(short / 45, Math.min(16, short / 12)) : Math.max(short / 56, Math.min(4.5, short / 12))) + nudge * grain);
  const side = Math.max(size.safe * 1.05, snap(short * M.margin)), top = side, inner = [w - side * 2, h - side * 2.2], cell = Math.min(...inner) / M.fields, good = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 32, 36, 48], near = (v) => good.reduce((a, b) => (Math.abs(Math.log(b / v)) < Math.abs(Math.log(a / v)) ? b : a)), step = unit === 'px' ? 1 : grain / 2;
  let cols = near(inner[0] / cell); while (cols > 1 && (inner[0] - (cols - 1) * line) / cols < line * 2) cols = good[good.indexOf(cols) - 1]; const col = Math.floor((inner[0] - (cols - 1) * line) / cols / step) * step, left = (w - cols * col - (cols - 1) * line) / 2;
  const lines = Math.max(1, Math.floor(inner[1] / line)), ideal = inner[1] / cell; let rows = 1, tall = lines, cost = Infinity; for (let n = 1; n <= ideal * 1.6 + 1; n++) { const t = Math.floor((lines - n + 1) / n); if (t < 2 && n > 1) break; const c = 1.1 * Math.abs(Math.log(n / ideal)) + ((lines - n * t - n + 1) * line) / side * 0.6; if (c < cost) { cost = c; rows = n; tall = t; } } const all = rows * tall + rows - 1; // the count of rows that leaves the least over at the foot
  return { w, h, unit, name: size.name, bleed: size.bleed, mood, line, gutter: line, cols, col: round(col, 2), rows, row: tall * line, rowLines: tall, lines: all, margin: { top: round(top, 1), right: round(left, 1), bottom: round(h - top - all * line, 1), left: round(left, 1) }, type: round(line / 1.4, 1) };
}

// ------------------------------------------------------------------ arrangements

/** Eleven ways to begin. place and way describe the first stop, and its scale is measured once it is drawn; feels and why are said to the person. The letter is how sure anyone can be of the why. */
export const WAYS = Object.freeze({
  foot: { place: 'foot', way: 'level', feels: 'settled, sure of its ground', why: 'the weight lies along the foot and the space above is left alone', grade: 'C' },
  column: { place: 'side', way: 'upright', feels: 'formal, standing to attention', why: 'one upright holds the height, and the words keep their distance from it', grade: 'C' },
  point: { place: 'high', way: 'still', feels: 'quiet, a little precious', why: 'the space round it does the shouting. It needs nerve: do not fill the rest', grade: 'B' },
  diagonal: { place: 'across', way: 'slant', feels: 'fast, not yet decided', why: 'a slope looks as if it is still moving; level and upright things look finished', grade: 'C' },
  centre: { place: 'centre', way: 'still', feels: 'ceremonial, face to face', why: 'people like a single thing near the middle, and symmetry leaves nothing to look for', grade: 'B' },
  hang: { place: 'top', way: 'down', feels: 'pressing, like weather', why: 'the mass hangs from the top edge and everything under it waits', grade: 'C' },
  wall: { place: 'everywhere', way: 'level', feels: 'loud, no way round it', why: 'the words are the picture and fill the frame. It only works with few words', grade: 'convention' },
  steps: { place: 'corner', way: 'slant', feels: 'orderly, one thing after another', why: 'each stop is smaller and further along, so the order cannot be mistaken', grade: 'convention' },
  window: { place: 'high', way: 'still', feels: 'deep, close, a lit room at night', why: 'one light opening in the dark is the only place to look', grade: 'B' },
  crop: { place: 'corner', way: 'turning', feels: 'too big for the frame', why: 'cut by two edges, the shape is finished by the mind and seems to go on outside', grade: 'C' },
  split: { place: 'side', way: 'upright', feels: 'plain-spoken, two voices', why: 'a hard edge between two unequal parts makes each answer the other', grade: 'convention' },
});

/** Every way, set on this grid: { id, ground, boxes: [{ stop, tone, shape, x, y, w, h, points?, bleed }] } */
export function ways(g, stops = 3) {
  if (!(Number.isInteger(stops) && stops >= 1 && stops <= 5)) throw usage('--stops is 1 to 5. Three is plenty: first, second, the rest.');
  const { w: W, h: H, margin: m, line, cols, rows } = g, r = W / H, wide = r > 1.75, tall = r < 0.6, X = (i) => m.left + i * (g.col + line), Y = (i) => m.top + i * (g.row + line), foot = m.top + g.lines * line;
  /** x0 to x1 in parts of the width, on columns; y a part of the height, on a row; h in parts of the height, in whole lines. at: 'foot' hangs the box up from the bottom of the row. */
  const put = (stop, x0, x1, y, h, { bleed = '', at = 'top', least = 1 } = {}) => {
    let a = Math.round(x0 * cols), b = Math.round(x1 * cols); if (b - a < least) { if (x1 >= 0.99) a = Math.max(0, b - least); else b = Math.min(cols, a + least); if (b <= a) a = b - 1; } let x = X(a), x2 = X(b) - line, n = h >= 0.25 ? Math.max(1, Math.round(h * rows)) * (g.rowLines + 1) - 1 : Math.max(1, Math.round(h * g.lines)), y1, y2;
    if (at === 'foot') { y2 = foot - Math.round((1 - y) * rows) * (g.row + line); y1 = y2 - n * line; } else { y1 = Y(Math.min(rows - 1, Math.round(y * rows))); y2 = y1 + n * line; } if (bleed.includes('b')) y2 = H; if (bleed.includes('t')) y1 = 0; if (bleed.includes('l')) x = 0; if (bleed.includes('r')) x2 = W; return { stop, shape: 'box', x, y: y1, w: x2 - x, h: Math.min(y2, H) - y1, bleed };
  };
  const S = Math.min(W, H), small = wide ? 0.09 : 0.055, square = (stop, x, y, side) => ({ stop, shape: 'box', x, y, w: side, h: side, bleed: '' }), round1 = (stop, cx, cy, rad, bleed = '') => ({ stop, shape: 'circle', cx, cy, r: rad, x: cx - rad, y: cy - rad, w: rad * 2, h: rad * 2, bleed });
  const part = Math.max(1, cols < 6 ? Math.ceil(cols * 0.42) : Math.floor(cols * 0.44)), low = (at) => { const y = m.top + Math.round((H * at - m.top) / line) * line; return { stop: 1, shape: 'box', x: 0, y, w: W, h: H - y, bleed: 'lrb' }; }; // under half the frame: past that, the eye takes the black for the ground
  const spot = Math.max(1, Math.round((S * (wide ? 0.26 : 0.19)) / (g.col + line))) * (g.col + line) - line, half = Math.floor(cols / 2), mid = Math.min(H * 0.46, W * 0.6) / 2;
  const pane = put(1, wide ? 0.5 : 0.38, wide ? 0.84 : 1, wide ? 0.15 : 0.14, wide ? 0.6 : 0.42), under = (b) => Math.min(rows - 1, Math.ceil((b.y + b.h - m.top) / (g.row + line) - 0.01)) / rows;
  const list = {
    foot: ['white', low(0.59), put(2, 0, wide ? 0.34 : 0.5, 0, wide ? 0.2 : 0.12), put(3, 0.75, 1, 0, small)],
    column: ['grey', put(1, wide ? 0.7 : tall ? 0.5 : 0.62, wide ? 0.95 : 1, tall ? 0.25 : 0.12, 1, { bleed: wide ? 'b' : 'b' }), put(2, 0, wide ? 0.4 : 0.5, tall ? 0.25 : 0.12, wide ? 0.22 : 0.13), put(3, 0, wide ? 0.25 : 0.34, 1, small, { at: 'foot' })],
    point: ['white', square(1, X(wide ? Math.round(cols * 0.6) : Math.max(half, Math.round(cols * 0.5))), Y(wide ? 1 : Math.min(rows - 1, Math.round(rows * 0.25))), Math.min(spot, H * 0.5)), put(2, 0, wide ? 0.25 : 0.5, 1, wide ? 0.07 : 0.03, { at: 'foot' }), put(3, 0.75, 1, 1, wide ? 0.045 : 0.02, { at: 'foot' })],
    diagonal: ['white', { stop: 1, shape: 'polygon', points: [[0, H * 0.86], [0, H * 0.52], [W, H * 0.12], [W, H * 0.46]], x: 0, y: H * 0.12, w: W, h: H * 0.74, bleed: 'lr' }, put(2, 0, wide ? 0.3 : 0.5, 0, wide ? 0.2 : 0.12), put(3, wide ? 0.8 : 0.62, 1, 1, small, { at: 'foot' })],
    centre: ['white', round1(1, W / 2, wide || tall ? H * 0.46 : H * 0.42, mid * (wide ? 1.45 : 1)), ...(wide ? [put(2, 0, 0.25, 0.4, 0.16), put(3, 0.75, 1, 0.4, 0.1)] : [{ ...put(2, 0, 1, 0.99, 0.07, { at: 'foot' }), x: W / 2 - W * 0.22, w: W * 0.44, y: foot - line * Math.round(g.lines * 0.16) }, { ...put(3, 0, 1, 1, 0.035, { at: 'foot' }), x: W / 2 - W * 0.11, w: W * 0.22 }])],
    hang: ['grey', put(1, 0.12, wide ? 0.62 : 0.88, 0, wide ? 0.42 : 0.3, { bleed: 't' }), put(2, 0.12, wide ? 0.38 : 0.62, wide ? 0.66 : 0.5, wide ? 0.16 : 0.1), put(3, 0.62, wide ? 0.8 : 0.88, 1, small, { at: 'foot' })],
    wall: ['white', { stop: 1, shape: 'bars', bleed: '', ...bars() }, put(2, 0, wide ? 0.3 : 0.5, 1, wide ? 0.1 : 0.06, { at: 'foot' }), put(3, 0.75, 1, 1, wide ? 0.06 : 0.03, { at: 'foot' })],
    steps: ['grey', put(1, 0, wide ? 0.34 : 0.62, 0, wide ? 0.48 : 0.3), put(2, wide ? 0.38 : 0.25, wide ? 0.66 : 0.75, wide ? 0.5 : 0.42, wide ? 0.24 : 0.14), put(3, wide ? 0.75 : 0.62, 1, wide ? 0.8 : 0.7, small)],
    window: ['black', pane, put(2, wide ? 0 : 0.38, wide ? 0.34 : 0.88, wide ? 0.15 : under(pane), wide ? 0.16 : 0.08), put(3, 0, wide ? 0.2 : 0.34, 1, small * 0.8, { at: 'foot' })],
    crop: ['white', round1(1, wide ? W * 0.8 : W * 0.86, H * (wide ? 0.3 : tall ? 0.24 : 0.28), wide ? Math.min(H * 0.72, W * 0.35) : Math.min(H * 0.43, W * 0.6), 'tr'), put(2, 0, wide ? 0.34 : 0.5, wide ? 0.4 : 0.99, wide ? 0.2 : 0.1, wide ? {} : { at: 'foot' }), put(3, wide ? 0 : 0.75, wide ? 0.2 : 1, 1, small, { at: 'foot' })],
    split: ['white', { stop: 1, shape: 'box', x: 0, y: 0, w: cols < 6 ? W * 0.42 : X(part) - line / 2, h: H, bleed: 'tlb' }, put(2, (part + (cols >= 8 ? 1 : 0)) / cols, wide ? 0.84 : 1, 0.34, wide ? 0.2 : 0.14), { ...put(3, 0, wide ? 0.2 : 0.25, 1, small, { at: 'foot' }), on: 1 }],
  };
  function bars() { const room = g.lines * ((wide ? 0.78 : 0.86) - (stops > 3 ? 0.14 : 0)), n = Math.max(1, Math.min(wide ? 2 : tall ? 5 : 4, Math.floor(room / 3))), block = Math.max(1, Math.floor((room - (n - 1)) / n)), wides = [1, 0.8, 1, 0.65, 0.9], parts = Array.from({ length: n }, (_, i) => { const b = put(1, 0, wides[i], 0, 0.1); return { x: b.x, w: b.w, y: m.top + i * (block + 1) * line, h: block * line }; }); return { parts, x: m.left, y: m.top, w: W - m.left * 2, h: parts.at(-1).y + parts.at(-1).h - m.top }; }
  /** Stops four and five: small, on the grid, as near the third as there is room. */
  function also(boxes) {
    const near = boxes.at(-1), cells = []; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) cells.push({ x: X(c), y: Y(r), far: Math.hypot(X(c) - near.x, Y(r) - near.y) }); cells.sort((a, b) => a.far - b.far); const all = [...boxes], h = Math.min(g.row, Math.max(1, Math.round(g.lines * 0.03)) * line);
    for (let stop = boxes.length + 1; stop <= stops; stop++) { const clear = (gap) => cells.find((q) => all.every((b) => { const inside = within(b); for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) if (inside(q.x - gap + ((g.col + gap * 2) * i) / 8, q.y - gap + ((h + gap * 2) * j) / 8)) return false; return true; })), free = clear(line * 0.9) || clear(line * 0.1); if (free) all.push({ stop, shape: 'box', x: free.x, y: free.y, w: g.col, h, bleed: '' }); } return all;
  }
  const tones = { white: [BLACK, GREY, GREY], grey: [BLACK, WHITE, WHITE], black: [WHITE, GREY, GREY] }, grounds = { white: WHITE, grey: FIELD, black: BLACK };
  return Object.fromEntries(Object.entries(list).map(([id, [ground, one, ...others]]) => [id, sized({ id, ...WAYS[id], ground: grounds[ground], tone: ground, boxes: also([one, ...others].slice(0, stops)).map((b) => ({ ...b, fill: b.on ? WHITE : tones[ground][Math.min(2, b.stop - 1)] })) }, g)]).filter(([, a]) => a.boxes.length === stops && a.boxes.every((p, i) => p.on || p.shape !== 'box' || a.boxes.slice(i + 1).every((q) => q.on || q.shape !== 'box' || p.x + p.w <= q.x + 0.6 || q.x + q.w <= p.x + 0.6 || p.y + p.h <= q.y + 0.6 || q.y + q.h <= p.y + 0.6)))); // a way with no room for them all is left out
}
/** How much of the frame the first stop takes, and the word for it. */
function sized(a, g) { const im = raster({ ...a, ground: WHITE, boxes: [{ ...a.boxes[0], fill: BLACK }] }, g, 120); let n = 0; for (let i = 0; i < im.data.length; i += 4) if (im.data[i] < 128) n++; const share = n / (im.data.length / 4); return { ...a, share: round(share, 3), scale: share < 0.08 ? 'small' : share < 0.22 ? 'medium' : share < 0.4 ? 'large' : 'huge' }; }

/** Three that differ in place and direction, each at least a third larger than the last, as near to the head of the mood's list as can be. other: the next three. */
export function choose(all, mood, other = 0) {
  const order = [...MOODS[mood].first, ...Object.keys(all).filter((k) => !MOODS[mood].first.includes(k))].filter((k) => all[k]), sets = [];
  for (let a = 0; a < order.length; a++) for (let b = a + 1; b < order.length; b++) for (let c = b + 1; c < order.length; c++) { const three = [a, b, c].map((i) => all[order[i]]); const by = three.map((t) => t.share).sort((p, q) => p - q); if (['place', 'way'].every((k) => new Set(three.map((t) => t[k])).size === 3) && by[1] / by[0] > 1.35 && by[2] / by[1] > 1.35) sets.push({ three, cost: a + b + c + (new Set(three.map((t) => t.tone)).size === 3 ? 0 : 3) }); }
  if (!sets.length) throw usage('This format has no room for three plans with that many stops. Ask for fewer: --stops 3.'); sets.sort((p, q) => p.cost - q.cost); const first = sets[0].three; if (!other) return first; const rest = sets.filter((s) => s.three.every((t) => !first.includes(t))); return (rest[(other - 1) % Math.max(1, rest.length)] || sets[other % sets.length]).three;
}

// ------------------------------------------------------------------ drawing them

const n2 = (v) => round(v, 2);
const shapeSVG = (b, attrs = '') => (b.shape === 'circle' ? `<circle ${attrs} cx="${n2(b.cx)}" cy="${n2(b.cy)}" r="${n2(b.r)}" fill="${b.fill}"/>` : b.shape === 'polygon' ? `<path ${attrs} d="M${b.points.map((p) => p.map(n2).join(' ')).join('L')}Z" fill="${b.fill}"/>` : b.shape === 'bars' ? `<g ${attrs} fill="${b.fill}">${b.parts.map((p) => `<rect x="${n2(p.x)}" y="${n2(p.y)}" width="${n2(p.w)}" height="${n2(p.h)}"/>`).join('')}</g>` : `<rect ${attrs} x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}" fill="${b.fill}"/>`);
const gridSVG = (g, stroke, width) => { const out = []; for (let c = 0; c < g.cols; c++) for (let r = 0; r < g.rows; r++) out.push(`M${n2(g.margin.left + c * (g.col + g.gutter))} ${n2(g.margin.top + r * (g.row + g.gutter))}h${n2(g.col)}v${n2(g.row)}h${n2(-g.col)}z`); return `<path d="${out.join('')}" fill="none" stroke="${stroke}" stroke-width="${n2(width)}"/>`; };
/** One arrangement's shapes, cut at the frame. */
const drawn = (a, g, { grid = true, id = a.id } = {}) => `<clipPath id="cut-${id}"><rect width="${g.w}" height="${g.h}"/></clipPath><g clip-path="url(#cut-${id})"><rect width="${g.w}" height="${g.h}" fill="${a.ground}"/>${a.boxes.map((b) => shapeSVG(b, `data-stop="${b.stop}"`)).join('')}${grid ? gridSVG(g, a.tone === 'black' ? '#4d93bb' : '#5aa0c6', Math.max(g.w, g.h) / 1000) : ''}</g>`;

/** Three arrangements in one SVG, with what each feels like under it. */
export function thumbs(three, g) {
  const wide = g.w / g.h > 1.75, cell = wide ? 620 : 300, k = cell / g.w, high = g.h * k, gap = 48, pad = 56, text = 118, W = wide ? pad * 2 + cell + 380 : pad * 2 + cell * 3 + gap * 2, H = wide ? pad * 2 + 3 * Math.max(high, text) + gap * 2 : pad * 2 + high + text, lines = (t, n) => { const out = ['']; for (const word of t.split(' ')) { if (`${out.at(-1)} ${word}`.length > n) out.push(word); else out[out.length - 1] = `${out.at(-1)} ${word}`.trim(); } return out; };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}" height="${n2(H)}" font-family="system-ui, 'Segoe UI', Helvetica, Arial, sans-serif"><title>Three ways to begin, ${esc(g.name)}</title><rect width="100%" height="100%" fill="#f1f1ef"/>
${three.map((a, i) => { const x = wide ? pad : pad + i * (cell + gap), y = wide ? pad + i * (Math.max(high, text) + gap) : pad, tx = wide ? pad + cell + 36 : x, ty = wide ? y + 16 : y + high + 32, id = 'abc'[i]; return `<g id="${id}" data-way="${a.id}"><g transform="translate(${n2(x)} ${n2(y)}) scale(${round(k, 5)})">${drawn(a, g, { id })}</g><rect x="${n2(x)}" y="${n2(y)}" width="${n2(cell)}" height="${n2(high)}" fill="none" stroke="#c9c9c6"/><text x="${n2(tx)}" y="${n2(ty)}" font-size="17" font-weight="700" fill="${BLACK}">${i + 1}  ${esc(cap(a.feels))}</text>${lines(`${cap(a.why)}.`, 42).map((t, j) => `<text x="${n2(tx)}" y="${n2(ty + 25 + j * 20)}" font-size="14" fill="#4b4b4b">${esc(t)}</text>`).join('')}</g>`; }).join('\n')}
</svg>\n`;
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);

/** One arrangement at full size, ready to be filled: an SVG, or a page whose grid is real CSS. */
export function page(a, g, kind = 'html', { id = 'a' } = {}) {
  const u = g.unit; if (kind === 'svg') return `<svg xmlns="http://www.w3.org/2000/svg" width="${n2(g.w)}${u}" height="${n2(g.h)}${u}" viewBox="0 0 ${n2(g.w)} ${n2(g.h)}"><title>${esc(cap(a.feels))}</title><g id="${id}">${drawn(a, g, { grid: false, id })}</g></svg>\n`;
  const at = (b) => b.shape === 'polygon' ? `left:0;top:0;width:100%;height:100%;clip-path:polygon(${b.points.map(([x, y]) => `${n2((x / g.w) * 100)}% ${n2((y / g.h) * 100)}%`).join(',')})` : `left:${n2(b.x)}${u};top:${n2(b.y)}${u};width:${n2(b.w)}${u};height:${n2(b.h)}${u}${b.shape === 'circle' ? ';border-radius:50%' : ''}`, light = (b) => b.fill !== BLACK;
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><title>${esc(g.name)}: ${esc(a.feels)}</title>
<style>
/* ${cap(a.why)}. Fill the boxes in their order, then take their colour away. The lines go when body loses its class. */
@page { size: ${n2(g.w)}${u === 'px' ? 'px' : 'mm'} ${n2(g.h)}${u === 'px' ? 'px' : 'mm'}; margin: 0 }
:root { --line: ${n2(g.line)}${u}; --col: ${n2(g.col)}${u}; --row: ${n2(g.row)}${u}; }
body { margin: 0; font: ${n2(g.type)}${u}/var(--line) system-ui, "Segoe UI", Helvetica, Arial, sans-serif }
#${id} { position: relative; width: ${n2(g.w)}${u}; height: ${n2(g.h)}${u}; overflow: hidden; background: ${a.ground} }
[data-stop] { position: absolute; box-sizing: border-box }
.grid { position: absolute; left: ${n2(g.margin.left)}${u}; top: ${n2(g.margin.top)}${u}; display: none; grid-template: repeat(${g.rows}, var(--row)) / repeat(${g.cols}, var(--col)); gap: var(--line); pointer-events: none }
.show .grid { display: grid } .grid i { outline: 1px solid #2f86b8 }
</style>
<body class="show"><main id="${id}">
${a.boxes.map((b) => `<div data-stop="${b.stop}" style="${b.shape === 'bars' ? at(b) : `${at(b)};background:${b.fill};color:${light(b) ? BLACK : WHITE}`}">${b.shape === 'bars' ? b.parts.map((p) => `<div style="position:absolute;left:${n2(p.x - b.x)}${u};top:${n2(p.y - b.y)}${u};width:${n2(p.w)}${u};height:${n2(p.h)}${u};background:${b.fill}"></div>`).join('') : ''}</div>`).join('\n')}
<div class="grid" aria-hidden="true">${'<i></i>'.repeat(g.cols * g.rows)}</div>
</main></body></html>\n`;
}

/** Is this point in that shape? */
const within = (b) => { if (b.shape === 'circle') return (x, y) => Math.hypot(x - b.cx, y - b.cy) < b.r; if (b.shape === 'polygon') return (x, y) => { let on = false; for (let i = 0, j = b.points.length - 1; i < b.points.length; j = i++) { const [p, q] = b.points[i], [s, t] = b.points[j]; if (q > y !== t > y && x < ((s - p) * (y - q)) / (t - q) + p) on = !on; } return on; }; if (b.shape === 'bars') { const all = b.parts.map((p) => within({ ...p, shape: 'box' })); return (x, y) => all.some((f) => f(x, y)); } return (x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; };
/** The arrangement as pixels, for the squint. */
export function raster(a, g, side = 320) {
  const k = side / Math.max(g.w, g.h), w = Math.max(8, Math.round(g.w * k)), h = Math.max(8, Math.round(g.h * k)), data = new Uint8ClampedArray(w * h * 4), rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), fill = (c, inside) => { const v = rgb(c); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside((x + 0.5) / k, (y + 0.5) / k)) { const o = (y * w + x) * 4; data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255; } };
  fill(a.ground, () => true); for (const b of a.boxes) fill(b.fill, within(b)); return { width: w, height: h, data };
}
/** Does the first stop lead? Its pull against the strongest thing outside it: above 1 it wins. And how much of the frame it takes. */
export function leads(a, g) {
  const im = raster(a, g), s = squint(im), b = a.boxes[0], cut = (v, top) => clamp(v / top, 0, 1), x = cut(b.x, g.w), y = cut(b.y, g.h), box = { x, y, w: cut(b.x + b.w, g.w) - x, h: cut(b.y + b.h, g.h) - y }, one = raster({ ...a, ground: WHITE, boxes: [{ ...b, fill: BLACK }] }, g); let n = 0, sx = 0, sy = 0; for (let i = 0; i < one.data.length; i += 4) if (one.data[i] < 128) { const p = i / 4; n++; sx += p % one.width; sy += (p / one.width) | 0; }
  return { ratio: round(Math.min(99, pullOf(s, box).ratio), 2), share: round(n / (one.width * one.height), 3), at: [round(sx / n / one.width, 2), round(sy / n / one.height, 2)] };
}

export function plan({ size, stops = 3, mood = 'calm', turn = false, other = 0 }) {
  const s = typeof size === 'string' || size === undefined ? sizeOf(size, { turn }) : size, g = gridFor(s, mood), three = choose(ways(g, stops), mood, other).map((a) => ({ ...a, ...leads(a, g) })); return { grid: g, stops, mood, three };
}
function describe({ grid: g, three, mood }) {
  const u = g.unit === 'px' ? ' px' : ' mm', m = g.margin; return [`${g.name}, ${mood}`, `  margins   top ${m.top}, sides ${m.left}, foot ${m.bottom}${u}`, `  grid      ${g.cols} column${g.cols === 1 ? '' : 's'} of ${g.col}${u} and ${g.rows} row${g.rows === 1 ? '' : 's'} of ${n2(g.row)}${u}, ${g.gutter}${u} between them`, `  lines     every ${g.line}${u}: a row is ${g.rowLines}, a gutter one. Small text about ${g.type}${u}`, '', ...three.flatMap((a, i) => [`  ${i + 1}  ${cap(a.feels)}: ${a.why} (${a.grade.length === 1 ? `grade ${a.grade}` : a.grade}).`, `     first stop ${a.place === 'everywhere' ? 'everywhere' : a.place === 'across' ? 'across the frame' : `at the ${a.place === 'high' ? 'upper part' : a.place}`}, ${Math.round(a.share * 100)}% of it, ${a.way}${a.boxes.some((b) => b.bleed) ? `. Runs off the edge${g.bleed ? `: draw it ${n2(g.bleed)}${u} further` : ''}` : ''}.`]), '', '  Margins, columns and moods are conventions, a place to start and not a law. Cut each thumbnail down to black and white in your own hand before choosing.'].join('\n');
}

// ------------------------------------------------------------------ over a finished piece

/** What stands on the ground of a picture: shapes that differ from it, close ones joined. In pixels of the picture given. */
export function things(image) {
  const im = fit(image, 1000), k = image.width / im.width, { width: w, height: h } = im, { L, a, b } = planes(im), n = w * h, short = Math.min(w, h), bins = new Map(); for (let i = 0; i < n; i++) { const x = i % w, y = (i / w) | 0; if (x > 2 && y > 2 && x < w - 3 && y < h - 3) continue; const key = `${Math.round(L[i] / 5)},${Math.round(a[i] / 8)},${Math.round(b[i] / 8)}`, v = bins.get(key) || [0, i]; v[0]++; bins.set(key, v); }
  const [count, at] = [...bins.values()].sort((p, q) => q[0] - p[0])[0], ground = [L[at], a[at], b[at]], plain = count / [...bins.values()].reduce((s, v) => s + v[0], 0), on = new Uint8Array(n); for (let i = 0; i < n; i++) on[i] = Math.hypot(L[i] - ground[0], a[i] - ground[1], b[i] - ground[2]) > 9 ? 1 : 0;
  const rx = Math.max(2, Math.round(short * 0.012)), ry = Math.max(1, Math.round(short * 0.005)), wide = new Uint8Array(n), fat = new Uint8Array(n); for (let y = 0; y < h; y++) { let last = -1e9; for (let x = 0; x < w; x++) { if (on[y * w + x]) { if (x - last <= rx * 2) wide.fill(1, y * w + last + 1, y * w + x); wide[y * w + x] = 1; last = x; } } } for (let x = 0; x < w; x++) { let last = -1e9; for (let y = 0; y < h; y++) if (wide[y * w + x]) { if (y - last <= ry * 2) for (let v = last + 1; v < y; v++) fat[v * w + x] = 1; fat[y * w + x] = 1; last = y; } }
  const seen = new Uint8Array(n), list = [], stack = []; for (let s = 0; s < n; s++) { if (!fat[s] || seen[s]) continue; let x0 = w, y0 = h, x1 = 0, y1 = 0, ink = 0; stack.push(s); seen[s] = 1; while (stack.length) { const i = stack.pop(), x = i % w, y = (i / w) | 0; if (on[i]) { ink++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x && fat[i - 1] && !seen[i - 1]) { seen[i - 1] = 1; stack.push(i - 1); } if (x < w - 1 && fat[i + 1] && !seen[i + 1]) { seen[i + 1] = 1; stack.push(i + 1); } if (y && fat[i - w] && !seen[i - w]) { seen[i - w] = 1; stack.push(i - w); } if (y < h - 1 && fat[i + w] && !seen[i + w]) { seen[i + w] = 1; stack.push(i + w); } } if (ink > n * 0.00012 && Math.max(x1 - x0, y1 - y0) > short * 0.012) list.push({ x: x0 * k, y: y0 * k, w: (x1 - x0 + 1) * k, h: (y1 - y0 + 1) * k, kind: 'shape' }); }
  return { list, plain: round(plain, 2), grain: k };
}

const EDGES = { left: (t) => t.x, right: (t) => t.x + t.w, 'centre line': (t) => t.x + t.w / 2, top: (t) => t.y, foot: (t) => t.y + t.h, 'middle line': (t) => t.y + t.h / 2 }, ACROSS = ['left', 'right', 'centre line'];
/** Pairs that miss each other by a hair. Two that share any line in that direction are aligned, whatever their other edges do, and words that hang on one line may end where they like. */
export function nearly(list, short, { exact = 1.5 } = {}) {
  const out = [], same = Math.max(exact, short * 0.0016), anchored = list.map((t, i) => (t.kind === 'shape' || t.kind === 'picture' ? null : ACROSS.find((e) => list.some((o, j) => j !== i && Math.abs(EDGES[e](o) - EDGES[e](t)) <= same)))), hair = Math.max(same * 2.2, short * 0.014); for (const names of [ACROSS, ['top', 'foot', 'middle line']]) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const p = list[i], q = list[j], off = names.map((e) => ({ edge: e, by: EDGES[e](q) - EDGES[e](p) })); if (off.some((o) => Math.abs(o.by) <= same)) continue; const near = off.filter((o) => Math.abs(o.by) <= hair && !/line/.test(o.edge) && (names !== ACROSS || [i, j].every((n) => (!anchored[n] || anchored[n] === o.edge) && (o.edge !== 'right' || list[n].kind !== 'text' || anchored[n] || list[n].w > short * 0.4)))).sort((x, y) => Math.abs(x.by) - Math.abs(y.by))[0]; if (!near) continue;
    if (names !== ACROSS) { const gap = Math.max(p.x, q.x) - Math.min(p.x + p.w, q.x + q.w); if (gap < 0 || p.kind === 'text' || q.kind === 'text' || Math.min(p.h, q.h) < short * 0.03) continue; } // tops matter side by side, and lines of type hang by their baselines
    out.push({ a: i, b: j, edge: near.edge, by: near.by, room: Math.abs(near.by) / short });
  }
  const worst = new Map(); for (const o of out.sort((x, y) => Math.abs(x.by) - Math.abs(y.by))) { const key = `${o.b}${o.edge}`, twin = `${o.a}${o.edge}`; if (!worst.has(key) && !worst.has(twin)) worst.set(key, o); } return [...worst.values()].sort((x, y) => Math.min(list[y.a].w * list[y.a].h, list[y.b].w * list[y.b].h) - Math.min(list[x.a].w * list[x.a].h, list[x.b].w * list[x.b].h));
}

/** Lines that two or more things share. */
const shared = (list, edge, same) => { const at = list.map((t, i) => [EDGES[edge](t), i]).sort((a, b) => a[0] - b[0]), out = []; for (const [v, i] of at) { const g = out.at(-1); if (g && v - g.v[g.v.length - 1] <= same) { g.v.push(v); g.of.push(i); } else out.push({ v: [v], of: [i] }); } return out.map((g) => ({ at: g.v.reduce((a, b) => a + b, 0) / g.v.length, of: g.of })); };
/** The plainest set of equal columns whose edges the things stand on, or null when none fits better than chance would. */
export function fitGrid(list, width) {
  const left = shared(list, 'left', width * 0.004).map((g) => g.at).filter((v) => v > width * 0.005), right = shared(list, 'right', width * 0.004).map((g) => g.at).filter((v) => v < width * 0.995); if (new Set(left.map((v) => Math.round(v / width * 100))).size < 3) return null; const a = Math.min(...left), b = Math.max(...right), slack = width * 0.006; let best = null;
  for (const cols of [2, 3, 4, 5, 6, 8, 10, 12]) for (let gut = 0.005; gut <= 0.05; gut += 0.0025) { const col = ((b - a) - (cols - 1) * gut * width) / cols; if (col < width * 0.03) continue; const hit = left.filter((v) => { const i = Math.round((v - a) / (col + gut * width)); return i >= 0 && i < cols && Math.abs(a + i * (col + gut * width) - v) <= slack; }).length, by = right.filter((v) => { const i = Math.round((v - a - col) / (col + gut * width)); return i >= 0 && i < cols && Math.abs(a + col + i * (col + gut * width) - v) <= slack; }).length, chance = (cols * 2 * slack) / (b - a), score = hit / left.length + 0.4 * (by / Math.max(1, right.length)) - chance * 2 - cols * 0.008; if (!best || score > best.score) best = { cols, gutter: gut * width, col, from: a, hits: hit, of: left.length, score }; } return best && best.hits >= 3 && best.hits / best.of >= 0.75 ? best : null;
}
/** Where the weight of the picture hangs, 0 to 1 across and down. */
export function balance({ map, width: w }) { let s = 0, x = 0, y = 0; for (let i = 0; i < map.length; i++) { const v = map[i] < 0.18 ? 0 : map[i]; s += v; x += v * ((i % w) + 0.5); y += v * (((i / w) | 0) + 0.5); } return s ? [round(x / s / w, 3), round(y / s / (map.length / w), 3)] : [0.5, 0.5]; }

/** shot: what eye/camera.mjs returns. → { findings, holds, facts } */
export function over(shot) {
  const { image, texts = [], pictures = [], stops = {}, live } = shot, k = live ? shot.scale || 1 : image.width / shot.width || 1, W = image.width, H = image.height, short = Math.min(W, H), found = things(image), findings = [], holds = [], say = (id, level, said, fix) => findings.push({ id, level, said, fix }), px = (t) => ({ x: t.x * k, y: t.y * k, w: t.w * k, h: t.h * k });
  const lines = texts.filter((t) => t.text?.trim()).map((t) => ({ ...px(t), kind: 'text', block: t.block, text: t.text.trim() })), blocks = []; for (const t of lines) { const q = blocks.find((p) => t.block !== undefined && p.block === t.block); if (q) { const x2 = Math.max(q.x + q.w, t.x + t.w), y2 = Math.max(q.y + q.h, t.y + t.h); q.x = Math.min(q.x, t.x); q.y = Math.min(q.y, t.y); q.w = x2 - q.x; q.h = y2 - q.y; } else blocks.push({ ...t }); }
  let list = live && blocks.length ? [...blocks, ...pictures.filter((p) => p.w * p.h * k * k < W * H * 0.9 && p.w * k > short * 0.02).map((p) => ({ ...px(p), kind: 'picture', text: p.alt }))] : found.list; const photo = !live && found.plain < 0.45, marks = !live && (photo || !list.length) ? lettering(image).lines.map((l) => ({ x: l.x * W, y: l.y * H, w: l.w * W, h: l.h * H, kind: 'line' })) : []; if (photo) list = marks; if (live) for (const [n, b] of Object.entries(stops)) { const q = px(b); if (!list.some((t) => Math.min(t.x + t.w, q.x + q.w) - Math.max(t.x, q.x) > 0.5 * Math.min(t.w, q.w) && Math.min(t.y + t.h, q.y + q.h) - Math.max(t.y, q.y) > 0.5 * Math.min(t.h, q.h))) list.push({ ...q, kind: 'shape', text: b.says || `stop ${n}` }); } list = list.filter((t) => t.w * t.h < W * H * 0.9 && t.x + t.w > 0 && t.y + t.h > 0 && t.x < W && t.y < H).sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 60);
  const name = (i) => { const t = list[i]; if (t.text) return `"${t.text.slice(0, 26)}${t.text.length > 26 ? '…' : ''}"`; const n = i + 1; return `${t.kind === 'line' ? 'line of words' : t.kind} ${n} (${Math.round(((t.x + t.w / 2) / W) * 100)}% across, ${Math.round(((t.y + t.h / 2) / H) * 100)}% down)`; }, out = (v) => `${round(v / k, v / k < 10 ? 1 : 0)} px`;
  // Margins
  const free = list.filter((t) => t.x > W * 0.004 && t.y > H * 0.004 && t.x + t.w < W * 0.996 && t.y + t.h < H * 0.996), margin = free.length ? { left: Math.min(...free.map((t) => t.x)), top: Math.min(...free.map((t) => t.y)), right: W - Math.max(...free.map((t) => t.x + t.w)), bottom: H - Math.max(...free.map((t) => t.y + t.h)) } : null;
  const tight = list.map((t, i) => ({ i, d: Math.min(t.x, t.y, W - t.x - t.w, H - t.y - t.h) })).filter((q) => q.d > short * 0.0025 && q.d < short * 0.013); if (tight.length) say('edge', 'fault', `${tight.slice(0, 3).map((q) => `${name(q.i)} stops ${out(q.d)} short of the edge`).join('; ')}.`, 'Let it cross by a clear amount, or bring it in to the margin.'); else if (list.length) holds.push('nothing almost touches the edge');
  // Nearly aligned
  const exact = live ? 1.1 * k : Math.max(1.6, found.grain * 1.6), near = nearly(list, short, { exact }); if (near.length) say('nearly', 'fault', `Nearly aligned: ${near.slice(0, 4).map((q) => `${name(q.b)} and ${name(q.a)} miss by ${out(Math.abs(q.by))} at the ${q.edge}`).join('; ')}${near.length > 4 ? `; and ${near.length - 4} more` : ''}.`, 'Put them on one line, or part them by enough to look meant.'); else if (list.length > 1) holds.push('nothing misses a line by a hair');
  if (margin && margin.left !== margin.right) { const d = Math.abs(margin.left - margin.right), full = free.some((t) => t.w > W - margin.left - margin.right - short * 0.01); if (full && d > exact * 1.5 && d < short * 0.014) say('sides', 'fault', `The side margins are ${out(margin.left)} and ${out(margin.right)}: meant to be equal, and not.`, 'Make them the same, or clearly different.'); }
  // Lines it stands on
  const cols = shared(list, 'left', exact * 1.5).map((g) => ({ at: g.at / W, n: g.of.length })), grid = fitGrid(list, W), many = cols.length; if (many > 6 && many > list.length * 0.6 && list.length > 7) say('edges', 'note', `${many} different left edges for ${list.length} things. Fewer is calmer: three or four carry most pieces (convention).`, ''); else if (list.length > 2) holds.push(`${many} left edge${many === 1 ? '' : 's'}`); if (grid) holds.push(`reads as ${grid.cols} columns`);
  // Order and weight
  const seen = squint(image), homes = [...Object.values(stops).map(px), ...list], homeOf = (r) => homes.findIndex((b) => r.cx * W >= b.x && r.cx * W <= b.x + b.w && r.cy * H >= b.y && r.cy * H <= b.y + b.h), met = new Set(), order = seen.regions.filter((r) => { const at = homeOf(r); if (at < 0) return true; if (met.has(at)) return false; met.add(at); return true; }).slice(0, 5).map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h, cx: r.cx, cy: r.cy, pull: r.pull })), centre = balance(seen), words = (v, a, b) => (v < 0.4 ? a : v > 0.6 ? b : ''), lean = [words(centre[1], 'high', 'low'), words(centre[0], 'left', 'right')].filter(Boolean).join(' and '), declared = Object.entries(stops).sort(([a], [b]) => a - b).map(([s, b]) => ({ stop: Number(s), pull: pullOf(seen, { x: (b.x * k) / W, y: (b.y * k) / H, w: (b.w * k) / W, h: (b.h * k) / H }) }));
  if (declared.length) { const one = declared[0], late = declared.slice(1).filter((d, i) => d.pull.box > declared[i].pull.box * 1.1); if (one.pull.ratio < 0.92) say('order', 'fault', `The first stop is not seen first: ${one.pull.where ? `something ${Math.round(one.pull.where.cx * 100)}% across and ${Math.round(one.pull.where.cy * 100)}% down` : 'something else'} pulls ${round(1 / Math.max(0.01, one.pull.ratio), 1)} times as hard (contrast and size, by model).`, 'Give the first stop more space and more contrast before more size.'); else if (late.length) say('order', 'fault', `Stop ${late[0].stop} pulls harder than stop ${late[0].stop - 1}.`, 'Quieten it, or change their numbers.'); else holds.push(`the order holds: ${declared.map((d) => d.stop).join(', ')}`); }
  holds.push(lean ? `weight hangs ${lean}` : 'weight hangs near the middle'); if (photo) say('photo', 'note', 'The ground is not plain, so only lettering was measured.', '');
  return { findings, holds, facts: { size: [W, H], margin: margin && Object.fromEntries(Object.entries(margin).map(([s, v]) => [s, round(v / k, 1)])), left: cols.map((c) => ({ at: round(c.at, 3), things: c.n })), grid: grid && { columns: grid.cols, gutter: round(grid.gutter / k, 1), stands: `${grid.hits} of ${grid.of}` }, balance: centre, order, nearly: near.map((q) => ({ a: name(q.a), b: name(q.b), edge: q.edge, by: round(q.by / k, 1) })) }, draw: { list, margin, grid, near, order, centre, stops: Object.fromEntries(Object.entries(stops).map(([s, b]) => [s, px(b)])) } };
}

/** The finished piece, paler, with all of it drawn on top. */
export function overlay(image, { draw: d }) {
  const W = image.width, H = image.height, s = Math.min(W, H), t = s / 420, blue = '#0b6fb0', red = '#d3201f', green = '#0d7a4f', bits = []; const lineAt = (x1, y1, x2, y2, c, width = 1, dash = '') => `<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}" stroke="${c}" stroke-width="${n2(t * width)}" ${dash ? `stroke-dasharray="${n2(t * dash)}"` : ''}/>`;
  if (d.grid) for (let i = 0; i < d.grid.cols; i++) bits.push(`<rect x="${n2(d.grid.from + i * (d.grid.col + d.grid.gutter))}" y="0" width="${n2(d.grid.col)}" height="${H}" fill="${blue}" opacity=".09"/>`); if (d.margin) bits.push(`<rect x="${n2(d.margin.left)}" y="${n2(d.margin.top)}" width="${n2(W - d.margin.left - d.margin.right)}" height="${n2(H - d.margin.top - d.margin.bottom)}" fill="none" stroke="${blue}" stroke-width="${n2(t)}" stroke-dasharray="${n2(t * 5)}"/>`);
  for (const b of d.list) bits.push(`<rect x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}" fill="none" stroke="${blue}" stroke-width="${n2(t * 0.6)}" opacity=".75"/>`);
  for (const q of d.near.slice(0, 6)) { const p = d.list[q.a], r = d.list[q.b], up = ACROSS.includes(q.edge), v = [EDGES[q.edge](p), EDGES[q.edge](r)], lo = up ? Math.min(p.y, r.y) : Math.min(p.x, r.x), hi = up ? Math.max(p.y + p.h, r.y + r.h) : Math.max(p.x + p.w, r.x + r.w); for (const e of v) bits.push(up ? lineAt(e, lo, e, hi, red, 0.9) : lineAt(lo, e, hi, e, red, 0.9)); }
  const path = d.order.map((o) => `${n2(o.cx * W)} ${n2(o.cy * H)}`); if (path.length > 1) bits.push(`<path d="M${path.join('L')}" fill="none" stroke="${green}" stroke-width="${n2(t * 1.2)}" stroke-dasharray="${n2(t * 1.5)} ${n2(t * 3)}" stroke-linecap="round"/>`); d.order.forEach((o, i) => bits.push(`<circle cx="${n2(o.cx * W)}" cy="${n2(o.cy * H)}" r="${n2(t * (13 - i * 1.5))}" fill="${green}" stroke="#fff" stroke-width="${n2(t)}"/><text x="${n2(o.cx * W)}" y="${n2(o.cy * H + t * 4.6)}" text-anchor="middle" font-size="${n2(t * 13)}" font-weight="700" fill="#fff">${i + 1}</text>`));
  const [bx, by] = [d.centre[0] * W, d.centre[1] * H], a = t * 11; bits.push(`<path d="M${n2(bx - a)} ${n2(by)}H${n2(bx + a)}M${n2(bx)} ${n2(by - a)}V${n2(by + a)}" stroke="#fff" stroke-width="${n2(t * 4)}"/><path d="M${n2(bx - a)} ${n2(by)}H${n2(bx + a)}M${n2(bx)} ${n2(by - a)}V${n2(by + a)}" stroke="${red}" stroke-width="${n2(t * 1.8)}"/>`);
  const key = [['1', green, 'the order it is seen in'], ['+', red, 'where its weight hangs'], ['', blue, 'margins, things, columns it reads as'], ['', red, 'lines that miss each other']], fs = s / 42, foot = fs * 3.4;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${n2(H + foot)}" width="${W}" height="${n2(H + foot)}" font-family="system-ui, 'Segoe UI', Helvetica, Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/><image width="${W}" height="${H}" opacity=".45" xlink:href="data:image/png;base64,${encodePNG(image).toString('base64')}"/>${bits.join('')}<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#999" stroke-width="${n2(t * 0.5)}"/>${key.map(([mark, c, says], i) => { const x = (i % 2) * W * 0.5 + fs, y = H + fs * (1.4 + Math.floor(i / 2) * 1.35); return `${mark ? `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(fs * 1.05)}" font-weight="800" fill="${c}">${mark}</text>` : `<path d="M${n2(x)} ${n2(y - fs * 0.35)}h${n2(fs)}" stroke="${c}" stroke-width="${n2(t * 1.4)}"/>`}<text x="${n2(x + fs * 1.5)}" y="${n2(y)}" font-size="${n2(fs)}" fill="#222">${says}</text>`; }).join('')}</svg>\n`;
}

export function report({ file, findings, holds, facts: f }) {
  const out = [`${findings.some((q) => q.level === 'fault') ? 'FAULT' : 'STANDS'}   ${basename(file)}`]; for (const q of findings) out.push(`     ${q.level === 'fault' ? 'fix ' : 'look'}  ${q.id}: ${q.said}${q.fix ? ` ${q.fix}` : ''}`); if (f.margin) out.push(`     margins  left ${f.margin.left}, top ${f.margin.top}, right ${f.margin.right}, foot ${f.margin.bottom} px`); out.push(`     holds ${holds.join(' · ') || 'nothing'}`); return out.join('\n');
}

// ------------------------------------------------------------------ command line

const OPTIONS = { size: 1, only: 1, stops: 1, mood: 1, pick: 1, out: 1, turn: 0, other: 0, json: 0, force: 0, help: 0 };
const HELP = () => readFileSync(new URL(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').replace(/\\`/g, '`').trim();
const save = (file, body, force) => { if (existsSync(file) && !force) throw usage(`${file} exists. Add --force to write over it.`); writeFileSync(file, body); };

export async function run(argv) {
  const o = {}, rest = []; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { rest.push(a); continue; } const [k, inline] = a.slice(2).split(/=(.*)/s); if (!(k in OPTIONS)) throw usage(`There is no option --${k}. Run it without arguments for the list.`); if (!OPTIONS[k]) { o[k] = (o[k] || 0) + 1; continue; } const v = inline ?? argv[++i]; if (v === undefined || (inline === undefined && v.startsWith('--'))) throw usage(`--${k} needs a value.`); o[k] = v; }
  const [verb, what, ...more] = rest; if (!verb || o.help) return { text: HELP(), code: o.help ? 0 : 2 }; const ext = o.out ? extname(o.out).toLowerCase() : '';
  if (verb === 'plan') {
    if (what) throw usage(`plan takes options only. For "${what}", did you mean --size ${what}?`); const p = plan({ size: o.size, turn: !!o.turn, stops: Number(o.stops ?? 3), mood: o.mood || 'calm', other: o.other || 0 }), pick = o.pick === undefined ? null : Number(o.pick); if (pick !== null && ![1, 2, 3].includes(pick)) throw usage('--pick is 1, 2 or 3: the arrangement to draw at full size.'); if (pick && !o.out) throw usage('--pick needs --out, such as --out poster.html.');
    if (o.out) { if (!['.svg', '.html'].includes(ext)) throw usage('--out is an .svg or an .html file.'); const svg = pick ? null : thumbs(p.three, p.grid); save(o.out, pick ? page(p.three[pick - 1], p.grid, ext.slice(1)) : ext === '.svg' ? svg : `<!doctype html><html lang="en"><meta charset="utf-8"><title>Three ways to begin</title><body style="margin:0;background:#f1f1ef">${svg}</body></html>\n`, o.force); }
    return { text: o.json ? JSON.stringify({ ...p, wrote: o.out }, null, 2) : `${describe(p)}${o.out ? `\n  Wrote ${o.out}. ${pick ? 'Fill the boxes in their order.' : 'Look at it from across the room, choose one, then --pick it.'}` : '\n  Add --out frame.svg to see them.'}`, code: 0 };
  }
  if (verb !== 'over') throw usage(`frame knows plan and over. "${verb}" is not one of them.`); if (!what) throw usage('Over which piece? For example: frame over poster.png --out over.png'); if (more.length) throw usage('over takes one piece at a time.'); if (o.out && !['.svg', '.png'].includes(ext)) throw usage('--out is a .png or an .svg file.'); if (o.out && existsSync(o.out) && !o.force) throw usage(`${o.out} exists. Add --force to write over it.`);
  const cam = await camera(); try {
    const s = o.size ? sizeOf(o.size, { turn: !!o.turn }) : null, css = s && (s.unit === 'px' ? 1 : 96 / 25.4), k = s ? Math.min(1, 2400 / (Math.max(s.w, s.h) * css)) : 1, shot = await cam.take(what, s ? { width: Math.round(s.w * css), height: Math.round(s.h * css), scale: k, ...(o.only ? { only: o.only } : {}) } : { width: 1280, height: 900, full: true, ...(o.only ? { only: o.only } : {}) }), r = over(shot);
    if (o.out) { const svg = overlay(shot.image, r); if (ext === '.svg') save(o.out, svg, o.force); else { const file = `${o.out}.tmp.svg`; writeFileSync(file, svg); try { save(o.out, encodePNG((await cam.take(file)).image), o.force); } finally { const { rmSync } = await import('node:fs'); rmSync(file, { force: true }); } } }
    const { draw, ...said } = r; return { text: o.json ? JSON.stringify({ file: what, ...said, wrote: o.out }, null, 2) : `${report({ file: what, ...said })}${o.out ? `\n     Wrote ${o.out}.` : ''}`, code: r.findings.some((f) => f.level === 'fault') ? 1 : 0 };
  } finally { await cam.close(); }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = await run(process.argv.slice(2)); console.log(r.text); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = e.code === 'EUSAGE' || e.code === 'ENOTARGET' || e.code === 'EPICTURE' || !e.code ? 2 : 3; }
}
