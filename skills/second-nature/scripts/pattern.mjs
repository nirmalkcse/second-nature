#!/usr/bin/env node
/**
 * second-nature · pattern.mjs
 *
 * Repeats built the way real ones are made: woven from a draft, printed from two carved blocks, stitched, marbled,
 * laid in stone, engraved, knotted, or set out from your own mark. And a judge for any tile, ours or not.
 *
 *   node pattern.mjs kinds                                                       what can be made, and the groups for a mark
 *   node pattern.mjs make herringbone --colours "#e8f1ec,#082542,#943320" --size 480 --seed 7 --out tile.svg
 *   node pattern.mjs make block --motif fish --repeat halfdrop --size 320mm --out wrap.svg
 *   node pattern.mjs make mark --mark logo.svg --group halfdrop --out lining.svg
 *   node pattern.mjs make linen --colours "#b9e4d5" --quiet --out ground.svg     a ground for words
 *   node pattern.mjs check tile.png [more.svg] --for wall --wide 265mm           the join, lines and gaps, the size
 *   node pattern.mjs check tile.svg --under 16px [--ink "#082542"]               can words stand on it?
 *   node pattern.mjs sheet tile.svg --out sheet.png                              alone, sixteen, far off, grey, under words
 *
 * make     --colours, the ground first · --size 480, 320mm, 64cm or 12in, one tile wide · --seed 7 · --scale 0.25 to 4
 *          --quiet (tones drawn together) · --motif · --repeat straight|brick|halfdrop (block) · --force · --json
 *          mark: --group, --air 0.7 (space round it), --keep (its own colours), --mirror (allow it turned round)
 * check    --for wall|cloth|page|pack with --wide 265mm (one tile; an SVG in mm says it itself) · --away 2.5m · --roll 530mm
 *          --under 16px, with --wide 240px if the tile is not shown at its own size · --stripes (the bands are meant)
 *
 * The same words and seed give the same bytes. check finds what can be measured: an edge that does not meet, a beat
 * missed at the join, one line, spot or hole in every tile, stripes that shimmer, words that sink. A wrong cut can hide
 * in linen, tartan or marbling: of 32 tiles cut wrongly on purpose it found 25. And it does not know a dull pattern from
 * a good one: look at the sheet, then print one repeat at full size.
 *
 * Exits: 0 ok, 1 a fault was found, 2 not usable as asked, 3 no browser (SVG and JPEG need one, PNG does not).
 * Exports: KINDS, GROUPS, DRAFTS, USES, BOARD, make, hush, readColours, readMark, cells, lifted, judge, facts, sheetPage, report, run.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { difference, mix, parse, toHex } from '../assets/color.js';
import { mulberry32 } from '../assets/shapes.js';
import { blurPlane, encodePNG, fit, labOf, linear, planes, resize } from './eye/raster.mjs';
import { camera } from './eye/camera.mjs';
import { ratio } from './eye/checks.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d;
const TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Every tile is drawn on a board of this many units, and all points are whole numbers: small files, and no hairline at the edge. */
export const BOARD = 1920;

// ------------------------------------------------------------------ drawing

/** A path in whole numbers, each point written from the one before it, which is about half the size of absolute points. */
class Path {
  constructor() { this.d = ''; this.x = this.y = this.x0 = this.y0 = 0; this.last = ''; }
  put(cmd, pts) {
    let s = '', bx = this.x, by = this.y;
    for (const [px, py] of pts) for (const v of [Math.round(px) - bx, Math.round(py) - by]) s += v < 0 ? v : ` ${v}`;
    this.d += (cmd === this.last || (cmd === 'l' && this.last === 'm') ? '' : cmd) + (cmd === this.last || (cmd === 'l' && this.last === 'm') ? s : s.trimStart());
    this.last = cmd; [this.x, this.y] = pts.at(-1).map(Math.round); if (cmd === 'm') { this.x0 = this.x; this.y0 = this.y; } return this;
  }
  M(x, y) { this.last = ''; return this.put('m', [[x, y]]); }
  L(x, y) { return this.put('l', [[x, y]]); }
  Q(a, b, x, y) { return this.put('q', [[a, b], [x, y]]); }
  C(a, b, c, d, x, y) { return this.put('c', [[a, b], [c, d], [x, y]]); }
  Z() { this.d += 'z'; this.last = ''; this.x = this.x0; this.y = this.y0; return this; }
  line(pts) { pts.forEach(([x, y], i) => (i ? this.L(x, y) : this.M(x, y))); return this; }
  shape(pts) { return this.line(pts).Z(); }
  /** A gouge cut: pointed at both ends, fattest at `at` of its length, bent by `bend`. */
  cut([x1, y1], [x2, y2], wide, bend = 0, at = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, k = wide * 0.67, c = (s, side) => [x1 + dx * s + nx * (bend + side), y1 + dy * s + ny * (bend + side)];
    this.M(x1, y1).C(...c(at * 0.55, k), ...c(at + (1 - at) * 0.45, k), x2, y2).C(...c(at + (1 - at) * 0.45, -k), ...c(at * 0.55, -k), x1, y1); this.d += 'z'; this.last = ''; return this;
  }
  dot(x, y, r) { r = Math.max(1, Math.round(r)); this.M(x - r, y); this.d += `a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`; this.last = ''; return this; }
}

const shade = (hex, dl, k = 1) => { const c = parse(hex); return toHex({ l: clamp(c.l + dl, 0, 1), c: c.c * k, h: c.h }); };
const light = (hex) => parse(hex).l;
const fill = (path, colour, more = '') => (path.d ? `<path fill="${colour}"${more} d="${path.d}"/>` : '');
const stroke = (path, colour, wide, more = '') => (path.d ? `<path fill="none" stroke="${colour}" stroke-width="${Math.round(wide * 10) / 10}"${more} d="${path.d}"/>` : '');
/** Calls draw(dx, dy) for a thing at (x, y) of reach r, once for each side of the tile it hangs over, so that it comes back in on the other side. */
const around = (x, y, r, draw) => { for (const dx of [0, -BOARD, BOARD]) for (const dy of [0, -BOARD, BOARD]) if (x + dx + r > 0 && x + dx - r < BOARD && y + dy + r > 0 && y + dy - r < BOARD) draw(x + dx, y + dy); };

// ------------------------------------------------------------------ weaving

/**
 * A draft, as a weaver writes it: which shaft each warp thread hangs on, which shafts each treadle lifts, and the
 * order of the treadles. A warp thread shows where its shaft is lifted; everywhere else the weft covers it.
 */
export const DRAFTS = Object.freeze({
  plain: { threading: [0, 1], tieup: [[0], [1]], treadling: [0, 1] },
  twill: { threading: [0, 1, 2, 3], tieup: [[0, 1], [1, 2], [2, 3], [3, 0]], treadling: [0, 1, 2, 3] },
  // Three runs of the twill up, then three down. The turn skips two shafts, so the floats meet head to head and leave the clean line of a real herringbone.
  herringbone: { threading: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3, 2], tieup: [[0, 1], [1, 2], [2, 3], [3, 0]], treadling: [0, 1, 2, 3] },
});
/** Does the warp lie on top where warp thread e crosses weft thread p? */
export const lifted = (draft, e, p) => draft.tieup[draft.treadling[p % draft.treadling.length]].includes(draft.threading[e % draft.threading.length]);

/** Floats of one thread as a dash pattern: { from, dash } in threads, where from is the first float after a gap. */
function floats(on) {
  const n = on.length, first = on.findIndex((v, i) => v && !on[mod(i - 1, n)]); if (first < 0) return null;
  const dash = []; let was = true, run = 0; for (let i = 0; i < n; i++) { const v = on[(first + i) % n]; if (v === was) run++; else { dash.push(run); run = 1; was = v; } } dash.push(run);
  return { from: first, dash };
}

/** Cloth. warp and weft are colours, one for each thread, repeated over the tile. Every thread is one dashed line, so the file stays small. */
function weave({ draft, threads, warp, weft, rnd, soft = 1, slub = 0.05, tint = 0.018, full = 0.94 }) {
  tint *= soft;
  const c = BOARD / threads, groups = new Map(), all = new Map(), dark = [...warp, ...weft].reduce((a, b) => (light(a) < light(b) ? a : b)), pale = [...warp, ...weft].reduce((a, b) => (light(a) > light(b) ? a : b));
  const period = { warp: draft.treadling.length, weft: draft.threading.length };
  for (const way of ['warp', 'weft']) for (let i = 0; i < threads; i++) {
    const n = way === 'warp' ? period.warp : period.weft, f = floats(Array.from({ length: n }, (_, j) => (way === 'warp' ? lifted(draft, i, j) : !lifted(draft, j, i)))); if (!f) continue;
    const list = way === 'warp' ? warp : weft, step = Math.floor(rnd() * 3) - 1, colour = tint ? shade(list[i % list.length], step * tint) : list[i % list.length], w = c * (full + slub * (Math.floor(rnd() * 3) - 1)), trim = w * 0.92;
    const dash = f.dash.map((d, k) => Math.round((d * c + (k % 2 ? trim : -trim)) * 10) / 10).join(' '), start = (f.from - n) * c + trim / 2, across = (i + 0.5) * c, id = `${colour}|${Math.round(w * 10) / 10}|${dash}|${start}|${way}`;
    const line = way === 'warp' ? `M${Math.round(across)} ${Math.round(start)}V${BOARD + 9}` : `M${Math.round(start)} ${Math.round(across)}H${BOARD + 9}`;
    groups.set(id, (groups.get(id) || '') + line); const lit = `${dash}|${way}`; all.set(lit, (all.get(lit) || '') + line);
  }
  const yarn = [...groups].map(([k, d]) => { const [colour, w, dash] = k.split('|'); return `<path stroke="${colour}" stroke-width="${w}" stroke-dasharray="${dash}" d="${d}"/>`; }).join('');
  const gleam = [...all].map(([k, d]) => { const [dash, way] = k.split('|'); return `<path transform="translate(${way === 'warp' ? `${Math.round(-c * 0.2)}` : `0 ${Math.round(-c * 0.2)}`})" stroke-dasharray="${dash}" d="${d}"/>`; }).join('');
  return `<path fill="${shade(mix(dark, pale, 0.1), -0.07 * soft)}" d="M0 0h${BOARD}v${BOARD}H0z"/><g fill="none" stroke-linecap="round">${yarn}<g stroke="#fff" stroke-opacity="${round(0.13 * soft, 3)}" stroke-width="${Math.round(c * 0.2)}">${gleam}</g></g>`;
}
/** The nearest number of threads to `want` that holds whole repeats. */
const whole = (want, repeat) => Math.max(1, Math.round(want / repeat)) * repeat;

/**
 * Carved blocks, drawn as a cutter works: solid shapes, and lines gouged out of them that show the ground.
 * Each is given pens for the first block (one), the second block (two) and the gouge (out), and a function that places a point; the block is 100 wide.
 */
const BLOCKS = {
  fish: { wide: 1.5, turn: true, draw({ one, two, out, at, k, rnd }) {
    one.M(...at(-47, 2)).C(...at(-34, -17), ...at(4, -19), ...at(31, -3)).L(...at(47, -15)).Q(...at(41, 1), ...at(48, 16)).L(...at(31, 5)).C(...at(8, 20), ...at(-32, 18), ...at(-47, 2)).Z();
    one.M(...at(-12, -16)).Q(...at(0, -28), ...at(12, -22)).L(...at(9, -12)).Z(); one.M(...at(-6, 15)).Q(...at(4, 25), ...at(12, 22)).L(...at(8, 12)).Z();
    two.M(...at(-43, -1)).C(...at(-30, -16), ...at(4, -18), ...at(30, -3)).C(...at(6, -7), ...at(-22, -7), ...at(-43, -1)).Z(); // the dark back is the second block
    out.cut(at(-27, -10), at(-26, 13), 2.6 * k, 5 * k); out.dot(...at(-36, -1.5), 2.5 * k);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { const x = -18 + i * 5.4 + (r % 2) * 2.7, y = -2.5 + r * 3.9; out.cut(at(x, y - 2.1), at(x + 0.6 + rnd() * 0.5, y + 1.8), 1.05 * k, -1.5 * k); }
    for (const y of [-7, -2.5, 2, 6.5]) out.cut(at(36, y * 0.35 + 0.8), at(44.5, y * 1.35 + 0.6), 0.9 * k); for (let i = 0; i < 4; i++) out.cut(at(-5 + i * 4.2, -17.5), at(-1 + i * 4, -24 + Math.abs(i - 1.5)), 0.8 * k);
  } },
  sprig: { wide: 0.68, mirror: true, draw({ one, two, out, at, k }) { // a trail that never ends: each printing takes up the stem where the last one left it
    const stem = (t) => [Math.sin(t * TAU) * 13, 71 - t * 142], lean = (t) => { const [a, b] = stem(t - 0.01), [c, d] = stem(t + 0.01); return Math.atan2(d - b, c - a); };
    const leaf = (t, side, long, open) => {
      const [x, y] = stem(t), a = lean(t) + side * open, tip = [x + Math.cos(a) * long, y + Math.sin(a) * long], root = [x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5], on = (s, off = 0) => [root[0] + (tip[0] - root[0]) * s - Math.sin(a) * off, root[1] + (tip[1] - root[1]) * s + Math.cos(a) * off], arch = (s) => -side * 0.075 * long * 4 * s * (1 - s) * 0.75;
      one.cut(at(...root), at(...tip), long * 0.2 * k, side * -long * 0.075 * k, 0.4); out.cut(at(...on(0.07, arch(0.07))), at(...on(0.9, arch(0.9))), 1 * k, side * -long * 0.045 * k, 0.3);
      for (const e of [-1, 1]) for (let v = 0; v < 5; v++) { const s = 0.17 + v * 0.13, w = long * 0.155 * Math.sin(Math.PI * Math.min(1, s * 0.95 + 0.16)) ** 0.8; out.cut(at(...on(s, arch(s) + e * 1.3)), at(...on(s + 0.13, arch(s + 0.13) + e * w)), 0.7 * k); }
    };
    for (let i = 0; i < 16; i++) one.cut(at(...stem(i / 16 - 0.012)), at(...stem((i + 1) / 16 + 0.012)), 1.9 * k);
    for (const [t, side, long, open] of [[0, 1, 41, 0.8], [0.075, -1, 39, 0.86], [0.15, 1, 31, 0.66], [0.225, 1, 24, 0.6], [0.325, 1, 34, 0.78], [0.38, -1, 37, 0.8], [0.445, 1, 24, 0.7], [0.5, -1, 41, 0.8], [0.575, 1, 39, 0.86], [0.65, -1, 31, 0.66], [0.725, -1, 24, 0.6], [0.825, -1, 34, 0.78], [0.88, 1, 37, 0.8], [0.945, -1, 24, 0.7]]) leaf(t, side, long, open);
    for (const [t, side] of [[0.2, -1], [0.7, 1]]) { // berries in each hollow of the trail
      const [x, y] = stem(t), c = [x + side * 24, y - 15]; one.cut(at(x, y), at(c[0] - side * 3, c[1] + 3), 1.2 * k, side * 3 * k);
      for (const [u, v, r] of [[0, 0, 4.6], [8.4, -4.4, 4.1], [-0.6, -9.6, 4.2], [7.8, 5, 3.6], [7.4, -13.4, 3.4]]) two.dot(...at(c[0] + side * u, c[1] + v), r * k);
    }
    for (const [x, y] of [[38, 62], [-40, 60], [44, 26], [-46, -6], [41, -34], [-38, -62], [33, -66], [-25, 22], [27, -8], [-47, 33], [48, -56], [23, 46]]) two.dot(...at(x, y), 1.15 * k); // pins set in the block, to fill the ground
  } },
  shell: { wide: 1.02, draw({ one, two, out, at, k }) {
    const n = 9, spread = 2.42, edge = (i) => 72 - Math.abs(i - n / 2) ** 1.75 * 1.5, on = (i, r) => { const a = -Math.PI / 2 + (i / n - 0.5) * spread; return [Math.cos(a) * r, 33 + Math.sin(a) * r]; };
    one.M(...at(...on(0, 13))).L(...at(...on(0, edge(0) - 4))); for (let i = 0; i < n; i++) one.Q(...at(...on(i + 0.5, edge(i + 0.5) + 7)), ...at(...on(i + 1, edge(i + 1) - 4))); one.L(...at(...on(n, 13))).L(...at(17, 40)).Q(...at(0, 47), ...at(-17, 40)).Z();
    for (const [r, w] of [[0.86, 0.075], [0.64, 0.085], [0.44, 0.06]]) { for (let i = 0; i < n; i++) { const R = (j) => (edge(j) - 4) * r, half = 72 * w * 0.5; two.M(...at(...on(i + 0.07, R(i) - half))).Q(...at(...on(i + 0.5, R(i + 0.5) + 5 - half)), ...at(...on(i + 0.93, R(i + 1) - half))).L(...at(...on(i + 0.93, R(i + 1) + half))).Q(...at(...on(i + 0.5, R(i + 0.5) + 5 + half)), ...at(...on(i + 0.07, R(i) + half))).Z(); } }
    for (let i = 1; i < n; i++) out.cut(at(...on(i, 14)), at(...on(i, edge(i) - 2)), 1.35 * k, 0, 0.8); for (let i = 0; i < n; i++) out.cut(at(...on(i + 0.5, edge(i + 0.5) * 0.72)), at(...on(i + 0.5, edge(i + 0.5) - 3)), 0.6 * k);
    out.cut(at(-15, 35), at(15, 35), 1.2 * k, 2.4 * k); out.cut(at(-11, 40), at(11, 40), 0.9 * k, 2 * k);
  } },
};
/** Where the cells of a repeat stand: straight, brick (each row moves by half) or half-drop (each column drops by half). */
export function cells(across, down, how = 'halfdrop') {
  if (how === 'halfdrop' && across % 2) across++; if (how === 'brick' && down % 2) down++; const out = [];
  for (let c = 0; c < across; c++) for (let r = 0; r < down; r++) out.push({ c, r, x: (c + 0.5 + (how === 'brick' && r % 2 ? 0.5 : 0)) / across, y: (r + 0.5 + (how === 'halfdrop' && c % 2 ? 0.5 : 0)) / down });
  return { across, down, at: out };
}
function block({ colours: [g, a, b = a], scale, rnd, soft, motif = 'sprig', repeat = 'halfdrop' }) {
  const M = BLOCKS[motif]; if (!M) throw usage(`--motif for block is ${Object.keys(BLOCKS).join(', ')}.`);
  const rows = { fish: 6, sprig: 2, shell: 4 }[motif] / scale, down = Math.max(1, Math.round(rows)), high = BOARD / down, across = Math.max(1, Math.round(BOARD / (high * M.wide))), grid = cells(across, down, repeat), wide = BOARD / grid.across, k = motif === 'sprig' ? high / 142 : wide / (motif === 'shell' ? 112 : 101);
  const slip = [(1.3 + rnd() * 0.5) * k, -(0.9 + rnd() * 0.5) * k], id = `b${Math.floor(rnd() * 1e6).toString(36)}`; // the second block was set down a little off, by the same hand each time
  const parts = (hand) => { const one = new Path(), two = new Path(), out = new Path(); M.draw({ one, two, out, at: (u, v) => [u * hand * k, v * k], k, rnd: mulberry32(5) }); return [one, two, out].map((q, i) => `<path id="${id}${hand < 0 ? 'm' : ''}${i}" d="${q.d}"/>`).join(''); };
  const mirrored = M.mirror || M.turn; let out = `<defs>${parts(1)}${mirrored ? parts(-1) : ''}</defs>${ground(g)}`;
  for (const { c, r, x, y } of grid.at) {
    const hand = mirrored && (repeat === 'brick' ? r : c) % 2 ? 'm' : '', turn = Math.round((rnd() - 0.5) * (M.mirror ? 7 : 26)) / 10, j = (n) => (rnd() - 0.5) * n * k, jx = j(1.4), jy = j(1.2), ox = slip[0] + j(0.7), oy = slip[1] + j(0.7), load = Math.round((rnd() - 0.5) * 5 * soft) / 100, dry = new Path();
    for (let i = 0; i < 22; i++) { const u = (rnd() - 0.5) * 96 * k, v = (rnd() - 0.5) * (M.mirror ? 136 : 76) * k, w = rnd() * TAU, s = (0.4 + rnd() * 0.8) * k; dry.cut([u, v], [u + Math.cos(w) * 2.6 * s, v + Math.sin(w) * 2.6 * s], 0.5 * s); } // places the ink did not reach
    around(x * BOARD, y * BOARD, Math.max(wide, high) * 0.8, (px, py) => {
      const use = (n, colour, dx = 0, dy = 0) => `<use href="#${id}${hand}${n}" fill="${colour}" transform="translate(${Math.round(px + jx + dx)} ${Math.round(py + jy + dy)})rotate(${turn})"/>`, first = use(0, shade(a, load)), second = use(1, shade(b, load * 0.6), ox, oy), gouge = use(2, g);
      out += (M.turn ? first + second + gouge : first + gouge + second) + `<path fill="${g}" transform="translate(${Math.round(px)} ${Math.round(py)})" d="${dry.d}"/>`;
    });
  }
  return out;
}

/** Ikat: the warp is dyed before it is woven, and the threads slip against each other on the loom, so every edge along them is feathered and every edge across them is crisp. */
function ikat({ colours: [g, a, b = a], scale, rnd, soft }) {
  const threads = whole(160 / scale, 4), c = BOARD / threads, across = Math.max(1, Math.round(1.5 / scale)) * 2, wide = BOARD / across, down = Math.max(1, Math.round(2 / scale)), high = BOARD / down, paths = new Map([[a, new Path()], [b, new Path()]]); let walk = 0;
  const slips = Array.from({ length: threads }, (_, i) => { if (i % 4 === 0) walk = walk * 0.5 + (rnd() - 0.5) * high * 0.05; return walk + (rnd() - 0.5) * high * 0.045; }); // bundles were tied together, so they slip together
  // The figure, as bands of the middle distance: a stepped lozenge with an eye, and hooks between lozenges.
  const bands = (u) => { const s = Math.floor(u * 7) / 7, h = (1 - s) * 0.5, list = []; for (const [colour, out, inn] of [[a, 0, 0.075], [b, 0.125, 0.235], [a, 0.285, 0.33]]) if (h - out > 0.01) list.push([colour, h - out, Math.max(0, h - inn)]); if (h > 0.385) list.push([b, 0.05, 0]); if (u > 0.5) list.push([a, 0.5, 0.5 - (u - 0.5) * 0.24]); return list; };
  for (let i = 0; i < threads; i++) {
    const place = (i + 0.5) * c / wide, col = Math.floor(place), u = Math.abs((place - col) * 2 - 1), drop = col % 2 ? high / 2 : 0, x = (i + 0.5) * c;
    for (let r = 0; r < down; r++) for (const [colour, far, near] of bands(u)) for (const s of near ? [-1, 1] : [0]) {
      const y = drop + (r + 0.5) * high + slips[i], ends = s ? [y + s * far * high, y + s * near * high] : [y - far * high, y + far * high], lo = Math.min(...ends) + (rnd() - 0.5) * high * 0.03, hi = Math.max(...ends) + (rnd() - 0.5) * high * 0.03; if (hi - lo < 7) continue;
      for (const dy of [0, -BOARD, BOARD]) if (hi + dy > 0 && lo + dy < BOARD) paths.get(colour).M(x, lo + dy).L(x, hi + dy); // the same thread, on both sides of the join
    }
  }
  const rep = new Path(), n = 120; for (let i = 0; i < n; i++) rep.M(0, (i + 0.5) * BOARD / n).L(BOARD, (i + 0.5) * BOARD / n);
  return ground(g) + [...paths].map(([k, p]) => stroke(p, k, c * 1.04)).join('') + `<path stroke="${light(g) > 0.5 ? '#000' : '#fff'}" stroke-opacity="${round(0.07 * soft, 3)}" stroke-width="5" fill="none" d="${rep.d}"/>`;
}

/** Stitches along a line: whole stitches only, a short gap at each end so that corners stay open, front to gap as 3 to 2. */
function sew(path, points, pitch, rnd, open = 0) {
  const legs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])), long = legs.reduce((a, b) => a + b, 0), n = Math.max(1, Math.round(long / pitch)), step = long / n;
  const at = (s) => { let i = 0; while (i < legs.length - 1 && s > legs[i]) s -= legs[i++]; const t = clamp(s / legs[i], 0, 1); return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t]; };
  const [from, to] = (Array.isArray(open) ? open : [open, open]).map((o) => Math.max(o, step * 0.2)), span = (long - from - to + step * 0.4) / n, first = from - span * 0.2; // more room where many lines meet
  for (let i = 0; i < n; i++) { const j = () => (rnd() - 0.5) * step * 0.09, a = at(first + (i + 0.2) * span + j()), b = at(first + (i + 0.8) * span + j()); path.push([a[0] + j(), a[1] + j(), b[0] + j(), b[1] + j()]); }
}
/** Draws stitches, and draws again on the far side those that hang over an edge. */
const thread = (stitches, wide) => { const p = new Path(); for (const [a, b, c, d] of stitches) for (const dx of [0, -BOARD, BOARD]) for (const dy of [0, -BOARD, BOARD]) { const lo = Math.min(a, c) + dx, hi = Math.max(a, c) + dx, up = Math.min(b, d) + dy, down = Math.max(b, d) + dy; if (hi > -wide && lo < BOARD + wide && down > -wide && up < BOARD + wide) p.M(a + dx, b + dy).L(c + dx, d + dy); } return p; };
const cotton = (path, colour, wide, id, soft) => { const use = (c, w, more = '') => `<use href="#${id}" stroke="${c}" stroke-width="${Math.round(w * 10) / 10}"${more}/>`; return `<defs><path id="${id}" d="${path.d}"/></defs><g fill="none" stroke-linecap="round">${use('#000', wide, ` stroke-opacity="${round(0.28 * soft, 2)}" transform="translate(${Math.round(wide * 0.16)} ${Math.round(wide * 0.34)})"`)}${use(colour, wide)}${use('#fff', wide * 0.26, ` stroke-opacity="${round((light(colour) > 0.6 ? 0.5 : 0.2) * soft, 2)}" transform="translate(${-Math.round(wide * 0.12)} ${-Math.round(wide * 0.16)})"`)}</g>`; };
const canvas = (g, rnd, soft) => weave({ draft: DRAFTS.plain, threads: 96, warp: [g], weft: [shade(g, 0.012 * soft)], rnd, soft, slub: 0.05, tint: 0.008, full: 0.96 });
const ring = (cx, cy, r, from, to, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * (i / n); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const SEWN = {
  /** Hemp leaf: a net of triangles, and in each a line from the middle to its corners. */
  hemp({ lines, scale }) { const [across, rows] = [[5, 3], [7, 4], [12, 7]].sort((p, q) => Math.abs(p[0] - 5 / scale) - Math.abs(q[0] - 5 / scale))[0], w = BOARD / across, h = BOARD / rows / 2; for (let r = 0; r < rows * 2; r++) for (let c = 0; c < across; c++) { const x = (c + (r % 2) / 2) * w, y = r * h, A = [x, y], B = [x + w, y], D = [x + w / 2, y + h], E = [x - w / 2, y + h]; lines.push([A, B], [A, D], [A, E]); for (const [p, q, s] of [[A, B, D], [A, D, E]]) { const m = [(p[0] + q[0] + s[0]) / 3, (p[1] + q[1] + s[1]) / 3]; lines.push([p, m], [q, m], [s, m]); } } },
  /** Blue-ocean waves: rings in brick, each hidden by the row in front. */
  waves({ lines, scale }) {
    const across = Math.max(2, Math.round(4 / scale)), R = BOARD / across / 2, rows = Math.round(BOARD / (R / 2) / 2) * 2, dy = BOARD / rows, front = (x, y, r0, c0) => { for (let r = 1; r <= 3; r++) for (let c = -2; c <= 2; c++) { const cx = c0 + ((r % 2 ? 1 : 0) + c * 2) * R, cy = r0 + r * dy; if (Math.hypot(x - cx, y - cy) < R * 0.985) return true; } return false; };
    for (let r = 0; r < rows; r++) for (let c = 0; c < across; c++) { const cx = (c * 2 + (r % 2)) * R, cy = r * dy; for (const q of [1, 0.74, 0.48, 0.22]) { let run = []; for (const p of ring(cx, cy, R * q, Math.PI, TAU, 96)) { if (!front(p[0], p[1], cy, cx)) run.push(p); else { if (run.length > 3) lines.push(run); run = []; } } if (run.length > 3) lines.push(run); } }
  },
  /** Seven treasures: circles that share each quarter with a neighbour, with a small cross in every middle. */
  rings({ lines, scale }) { const n = Math.max(2, Math.round(5 / scale)), d = BOARD / n, r = d / Math.SQRT2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * d, y = j * d; for (let q = 0; q < 4; q++) lines.push(ring(x, y, r, Math.PI / 4 + q * Math.PI / 2, Math.PI * 0.75 + q * Math.PI / 2)); const s = d * 0.13; lines.push([[x - s, y], [x + s, y]], [[x, y - s], [x, y + s]]); } },
};
function sashiko({ colours: [g, a], scale, rnd, soft, motif = 'hemp' }) {
  const draw = SEWN[motif]; if (!draw) throw usage(`--motif for sashiko is ${Object.keys(SEWN).join(', ')}.`);
  const lines = [], st = []; draw({ lines, scale }); for (const l of lines) sew(st, l, 46, rnd, motif !== 'hemp' ? 11 : [24, Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) < 0.7 * Math.max(...lines.slice(0, 3).map((q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]))) ? 11 : 24]); return canvas(g, rnd, soft) + cotton(thread(st, 12), a, 12.5, `s${Math.floor(rnd() * 1e6).toString(36)}`, soft);
}
/** One-stitch sashiko: every line of the net is a plain running stitch, begun either up or down. The order of those beginnings is the whole design. */
function hitomezashi({ colours: [g, a, b = a], scale, rnd, soft }) {
  const n = whole(40 / scale, 4), c = BOARD / n, half = (m) => { const run = [rnd() < 0.5]; while (run.length < m) run.push(rnd() < 0.62 ? !run.at(-1) : run.at(-1)); return run; }, order = () => { const h = half(n / 4), q = [...h, ...h.slice().reverse()]; return [...q, ...q]; }; // mirrored, so that flowers and steps form instead of noise
  const rows = order(), cols = order(), across = [], down = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = () => (rnd() - 0.5) * c * 0.07; if ((i + rows[j]) % 2) across.push([(i + 0.14) * c + t(), (j + 0.5) * c + t(), (i + 0.86) * c + t(), (j + 0.5) * c + t()]); if ((i + cols[j]) % 2) down.push([j * c + t(), (i + 0.64) * c + t(), j * c + t(), (i + 1.36) * c + t()]); }
  const id = `h${Math.floor(rnd() * 1e6).toString(36)}`; return canvas(g, rnd, soft) + cotton(thread(across, 14), a, 13, `${id}a`, soft) + cotton(thread(down, 14), b, 13, `${id}b`, soft);
}

/**
 * Combed marbling, as on endpapers: bands of colour floated on size, drawn to and fro, then raked with a comb. A comb
 * drags most at each tooth and hardly at all between teeth; that falling-off is the whole arithmetic.
 */
function marble({ colours, scale, rnd }) {
  const inks = colours.length > 2 ? colours : [...colours, shade(colours[0], light(colours[0]) > 0.5 ? -0.12 : 0.14)], teeth = Math.max(4, Math.round(23 / scale)), gap = BOARD / teeth, bands = Math.max(8, Math.round(29 / scale)), waves = Array.from({ length: 3 }, (_, i) => [i + 1, rnd() * TAU, (rnd() - 0.5) * 60 / (i + 1)]);
  const tooth = Array.from({ length: teeth }, () => 1 + (rnd() - 0.5) * 0.16), off = Array.from({ length: teeth }, () => (rnd() - 0.5) * gap * 0.1), pull = gap * 2, sharp = 4;
  const rake = (x) => { let sum = 0; for (let t = -2; t <= teeth + 1; t++) { const d = Math.abs(x - (t + 0.5) * gap - off[mod(t, teeth)]) / gap; if (d < 1.6) sum += tooth[mod(t, teeth)] * Math.exp(-sharp * d); } return sum * pull; };
  const raw = Array.from({ length: bands }, (_, i) => 0.35 + rnd() ** 2 * 2.1), sum = raw.reduce((a, b) => a + b, 0), tops = []; let y = 0; for (const r of raw) { tops.push(y); y += (r / sum) * BOARD; }
  const wander = Array.from({ length: bands }, () => [1 + Math.floor(rnd() * 3), rnd() * TAU, 5 + rnd() * 13, 4 + Math.floor(rnd() * 5), rnd() * TAU, 2 + rnd() * 5]);
  const order = [], xs = []; for (let i = 0; i < bands; i++) { let k; do k = rnd() < 0.3 ? 0 : Math.floor(rnd() * inks.length); while (k === order[i - 1] || (i === bands - 1 && k === order[0])); order.push(k); }
  for (let t = 0; t < teeth; t++) for (const f of [-0.5, -0.32, -0.18, -0.08, 0, 0.08, 0.18, 0.32]) xs.push((t + 0.5 + f) * gap + off[t] * (1 - Math.abs(f) * 2)); xs.push(BOARD);
  const edge = (b, turn) => xs.map((x) => { const [m, p, h, m2, p2, h2] = wander[b], u = (x / BOARD) * TAU; return [x + 16 * Math.sin((tops[b] / BOARD) * TAU * 2 + waves[1][1]), tops[b] + turn * BOARD + rake(x) + h * Math.sin(u * m + p) + h2 * Math.sin(u * m2 + p2) + waves.reduce((s, [k, q, a]) => s + a * Math.sin(u * k + q), 0)]; });
  // Each band covers everything below its upper edge, so an edge is written once and two bands can never part.
  const merged = new Map(); let out = ''; for (let turn = -1; turn <= 1; turn++) for (let b = 0; b < bands; b++) { const pts = edge(b, turn), hi = Math.min(...pts.map((p) => p[1])), nextLow = Math.max(...edge((b + 1) % bands, b + 1 < bands ? turn : turn + 1).map((p) => p[1])); if (hi > BOARD || nextLow < 0) continue; const p = new Path().line([[-40, pts[0][1]], ...pts, [BOARD + 40, pts.at(-1)[1]], [BOARD + 40, BOARD + 9], [-40, BOARD + 9]]).Z(); out += fill(p, inks[order[b]]); }
  return ground(inks[0]) + out;
}

/** Terrazzo: marble chips in three gradings, big ones laid first, and no chip nearer to another than the matrix allows. */
function terrazzo({ colours: [g, ...chips], scale, rnd, soft }) {
  const placed = [], paths = new Map(), veins = new Path(), put = (colour) => { if (!paths.has(colour)) paths.set(colour, new Path()); return paths.get(colour); };
  const far = (x, y, r, gap) => placed.every((q) => { let dx = Math.abs(x - q.x), dy = Math.abs(y - q.y); dx = Math.min(dx, BOARD - dx); dy = Math.min(dy, BOARD - dy); return dx * dx + dy * dy > (r + q.r + gap) ** 2; });
  const grades = [[112, 150, 0.12, 9], [60, 96, 0.32, 6], [26, 48, 0.32, 5], [11, 19, 0.06, 6]], dust = chips.map((c) => toHex(mix(g, c, 0.42)));
  for (const [lo, hi, share, gap] of grades) {
    let area = 0, tries = 0; while (area < share * BOARD * BOARD && tries++ < 7000) {
      const r = (lo + (hi - lo) * rnd() ** 1.4) * scale, x = rnd() * BOARD, y = rnd() * BOARD; if (!far(x, y, r * 0.86, gap * scale)) continue; placed.push({ x, y, r: r * 0.86 }); area += r * r * 2.3;
      const sides = lo > 20 ? 4 + Math.floor(rnd() * 3) : 3 + Math.floor(rnd() * 2), turn = rnd() * TAU, long = 0.55 + rnd() * 0.45, lie = rnd() * TAU, pts = [];
      for (let i = 0; i < sides; i++) { const a = turn + ((i + (rnd() - 0.5) * 0.62) / sides) * TAU, q = r * (0.9 + rnd() * 0.24), u = Math.cos(a) * q, v = Math.sin(a) * q * long; pts.push([u * Math.cos(lie) - v * Math.sin(lie), u * Math.sin(lie) + v * Math.cos(lie)]); }
      const lonely = (c) => Math.min(BOARD, ...placed.slice(0, -1).filter((q) => q.c === c && q.r > r * 0.5).map((q) => { const dx = Math.abs(x - q.x), dy = Math.abs(y - q.y); return Math.hypot(Math.min(dx, BOARD - dx), Math.min(dy, BOARD - dy)); })), which = lo < 20 ? Math.floor(rnd() * chips.length) : chips.map((_, c) => [lonely(c) * (0.7 + rnd() * 0.6), c]).sort((p, q) => q[0] - p[0])[0][1]; placed.at(-1).c = which; // two big chips of one colour never lie together
      const colour = shade((lo < 20 ? dust : chips)[which], (Math.floor(rnd() * 3) - 1) * 0.035 * soft), vein = lo > 50 && rnd() < 0.7 ? [pts[0].map((v) => v * 0.97), pts[Math.floor(sides / 2)].map((v) => v * 0.97), (rnd() - 0.5) * r * 0.06] : null;
      around(x, y, r * 1.1, (X, Y) => { put(colour).shape(pts.map(([u, v]) => [X + u, Y + v])); if (vein) veins.cut([X + vein[0][0], Y + vein[0][1]], [X + vein[1][0], Y + vein[1][1]], Math.max(1.6, r * 0.022), vein[2]); });
    }
  }
  return ground(g) + [...paths].map(([k, p]) => fill(p, k)).join('') + fill(veins, '#fff', ` fill-opacity="${round(0.45 * soft, 2)}"`);
}

/** Engraving: one set of lines, bent by a height field and swelling where the slope turns from the light, as a burin does. */
function engrave({ colours: [g, a], scale, rnd }) {
  const lines = Math.max(12, Math.round(54 / scale)), gap = BOARD / lines, sway = Array.from({ length: 9 }, () => { const u = Math.floor(rnd() * 5) - 2, v = Math.floor(rnd() * 3) + (u ? 0 : 1); return [u, v, rnd() * TAU, 1 / Math.max(1, Math.hypot(u, v)) ** 1.35]; });
  const h = (x, y) => { const X = (x / BOARD) * TAU, Y = (y / BOARD) * TAU, wx = X + 0.5 * Math.sin(Y + sway[0][2]) + 0.22 * Math.sin(2 * X + Y + sway[3][2]), wy = Y + 0.55 * Math.sin(X + sway[1][2]) + 0.2 * Math.sin(X - 2 * Y + sway[4][2]); let s = 0; for (const [u, v, p, k] of sway) s += k * Math.sin(u * wx + v * wy + p); return s; };
  const n = 64, step = BOARD / n, high = BOARD * 0.04, out = new Path(), all = []; let top = 0, peak = 0;
  for (let i = 0; i < lines; i++) for (let j = 0; j <= n; j++) { const x = j * step, y = i * gap, s = h(x, y + 14) - h(x, y - 14) + 0.7 * (h(x + 14, y) - h(x - 14, y)); all.push(s); top = Math.max(top, Math.abs(s)); peak = Math.max(peak, Math.abs(h(x, y))); }
  const swell = (s, room) => room * clamp(0.44 + 0.4 * (s / top), 0.14, 0.8);
  const beyond = Math.ceil((high * peak) / gap) + 2; for (let i = -beyond; i < lines + beyond; i++) {
    const y = i * gap, k = mod(i, lines) * (n + 1), up = [], down = []; let lo = 1e9, hi = -1e9;
    for (let j = 0; j <= n; j++) { const x = j * step, m = y + high * h(x, y), room = gap + high * (h(x, y + gap / 2) - h(x, y - gap / 2)), t = swell(all[k + j], room) / 2; up.push([x, m - t]); down.push([x, m + t]); lo = Math.min(lo, m - t); hi = Math.max(hi, m + t); }
    if (hi < 0 || lo > BOARD) continue; const e = (p, x) => [x, p[1]]; out.shape([e(up[0], -8), ...up, e(up.at(-1), BOARD + 8), e(down.at(-1), BOARD + 8), ...down.reverse(), e(down.at(-1), -8)]);
  }
  return ground(g) + fill(out, a);
}

/**
 * A knot of bands. The tiles are Truchet's, crossing or turning, and each edge carries exactly one band, so any choice of tiles joins.
 * The rule that makes it a knot: along every band, over and under take turns. On a square net that comes out right by itself
 * when the band that leans one way lies on top in even columns, and the other in odd ones.
 */
function knot({ colours: [g, a, b = a], scale, rnd, soft }) {
  const n = clamp(Math.round(12 / scale / 4) * 4, 4, 32), u = BOARD / n, id = (x, y) => mod(y, n) * n + mod(x, n), m = n / 2;
  const plan = () => { const kind = new Map(), odds = 0.2 + rnd() * 0.2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if ((x + y) % 2 || kind.has(id(x, y))) continue; const roll = rnd(), k = roll < odds ? 1 + Math.floor(rnd() * 2) : 0; for (const [p, q, t] of [[x, y, 0], [-x, y, 0], [x, -y, 0], [-x, -y, 0], [y, x, 1], [-y, x, 1], [y, -x, 1], [-y, -x, 1]]) kind.set(id(p, q), k && t ? 3 - k : k); } return kind; }; // eight ways round the middle
  const walk = (kind) => { // follow each band from tile to tile until it comes home
    const seen = new Map(), loops = []; for (const start of kind.keys()) for (const way of [[1, 1], [1, -1]]) {
      let x = start % n, y = Math.floor(start / n), [dx, dy] = way; const key = () => `${id(x, y)}|${dx},${dy}`; if (seen.has(key()) || seen.has(`${id(x, y)}|${-dx},${-dy}`)) continue; const loop = []; let guard = 0;
      while (!seen.has(key()) && guard++ < 4000) { seen.set(key(), loops.length); const k = kind.get(id(x, y)), from = [-dx, -dy]; if (k === 1) dx = -dx; else if (k === 2) dy = -dy; loop.push({ x: mod(x, n), y: mod(y, n), k, from, to: [dx, dy] }); seen.set(`${id(x, y)}|${-dx},${-dy}`, loops.length); x += dx; y += dy; } loops.push(loop);
    } return loops; };
  let best = null; for (let i = 0; i < 160; i++) { const kind = plan(), loops = walk(kind), turns = [...kind.values()].filter(Boolean).length / kind.size, small = loops.filter((l) => l.length <= 6).length, score = small * 3 + Math.abs(turns - 0.32) * 12 + Math.abs(loops.length - 5) * 0.35 + (a !== b && loops.length < 2 ? 9 : 0); if (!best || score < best.score) best = { score, loops, kind }; }
  const wide = u * 0.4, under = [new Path(), new Path()], over = [new Path(), new Path()], gap = new Path(), rank = best.loops.map((l, i) => [l.length, i]).sort((p, q) => q[0] - p[0]), tone = best.loops.map((_, i) => rank.findIndex((r) => r[1] === i) % 2), wrap = (x, y, r, f) => { for (const dx of [0, n]) for (const dy of [0, n]) if (x + dx <= n && y + dy <= n) f((x + dx) * u, (y + dy) * u); };
  best.loops.forEach((loop, i) => { for (const { x, y, k, from, to } of loop) wrap(x, y, 1, (X, Y) => {
    const h = u / 2 + 1, p = [X + from[0] * h, Y + from[1] * h], q = [X + to[0] * h, Y + to[1] * h], c = tone[i];
    if (k) { const pull = 0.42; under[c].M(...p).C(X + from[0] * h * pull, Y + from[1] * h * pull, X + to[0] * h * pull, Y + to[1] * h * pull, ...q); return; }
    const top = (from[0] * from[1] > 0) === (x % 2 === 0), s = 0.62; (top ? over : under)[c].M(...p).L(...q); if (top) gap.M(X + from[0] * h * s, Y + from[1] * h * s).L(X + to[0] * h * s, Y + to[1] * h * s);
  }); });
  const tones = [a, b], seam = (c) => shade(c, (light(c) > 0.55 ? -0.2 : 0.17) * soft), band = (set) => set.map((p, i) => stroke(p, tones[i], wide) + stroke(p, seam(tones[i]), wide * 0.09, ` stroke-dasharray="${Math.round(u * 0.1)} ${Math.round(u * 0.08)}"`)).join('');
  return ground(g) + band(under) + stroke(gap, g, wide * 1.42) + band(over);
}

/**
 * A mark set out by a rule of symmetry. Each group is a list of places in one cell: [x, y, quarter turns, mirrored].
 * Names are the crystallographers' for whoever knows them, and plain words for everybody else. `mirrored` groups turn
 * letters round, so they are refused for a mark unless it is asked for.
 */
export const GROUPS = Object.freeze({
  straight: { sign: 'p1', says: 'side by side: a grid you can see', repeat: 'straight', turn: () => 0 },
  brick: { sign: 'p1, net moved along', says: 'every other row moved by half', repeat: 'brick', turn: () => 0 },
  halfdrop: { sign: 'p1, net moved down', says: 'every other column dropped by half', repeat: 'halfdrop', turn: () => 0 },
  turned: { sign: 'p2', says: 'upright and upside down, for things seen from both ends', repeat: 'halfdrop', even: true, turn: (c) => (c % 2) * 2 },
  quarter: { sign: 'p4', says: 'four quarter turns, for tables, floors and scarves', repeat: 'straight', even: true, square: true, turn: (c, r) => (r % 2 ? 3 - (c % 2) : c % 2) },
  steps: { sign: 'pg', says: 'a mirrored step, as footprints go', repeat: 'brick', even: true, mirrored: true, turn: () => 0, flip: (c, r) => r % 2 === 1 },
  mirror: { sign: 'pmm', says: 'mirrored both ways, like folded and cut paper', repeat: 'straight', even: true, mirrored: true, turn: (c, r) => (r % 2) * 2, flip: (c, r) => (c + r) % 2 === 1 },
  tossed: { sign: 'p1, one large cell', says: 'three sizes thrown down with even room between them, so no net shows' },
});
function repeatMark({ colours: [g, ...inks], scale, rnd, mark, group = 'halfdrop', keep = false, air = 0.7, across = 5 }) {
  if (!mark) throw usage('The kind "mark" needs the drawing to repeat: --mark logo.svg'); const rule = GROUPS[group]; if (!rule) throw usage(`--group is ${Object.keys(GROUPS).join(', ')}.`);
  const id = `m${Math.floor(rnd() * 1e6).toString(36)}`, { inner, box } = readMark(mark, { id, keep: keep || !inks.length }), size = Math.sqrt(box[2] * box[3]), reach = Math.hypot(box[2], box[3]) / 2;
  const put = (x, y, k, deg, flip, i) => { let out = ''; around(x, y, k * reach, (X, Y) => { out += `<use href="#${id}"${inks.length && !keep ? ` color="${inks[i % inks.length]}"` : ''} transform="translate(${Math.round(X)} ${Math.round(Y)})${deg ? `rotate(${Math.round(deg * 10) / 10})` : ''}scale(${flip ? `${-round(k, 4)} ${round(k, 4)}` : round(k, 4)})translate(${round(-box[0] - box[2] / 2, 2)} ${round(-box[1] - box[3] / 2, 2)})"/>`; }); return out; };
  let out = `<defs><g id="${id}">${inner}</g></defs>${ground(g)}`;
  if (rule.repeat) { // the same air on every side of the mark, whatever its shape
    const gap = air * size, side = Math.max(box[2], box[3]) + gap, cell = rule.square ? [side, side] : [box[2] + gap, box[3] + gap], even = (n) => (rule.even ? Math.max(2, Math.round(n / 2) * 2) : Math.max(1, Math.round(n))), want = (across / scale) * Math.sqrt(cell[1] / cell[0]), cols = even(rule.repeat === 'halfdrop' ? Math.max(2, Math.round(want / 2) * 2) : want), rows = even(rule.repeat === 'brick' ? Math.max(2, Math.round((cols * cell[0]) / cell[1] / 2) * 2) : (cols * cell[0]) / cell[1]), k = Math.min(BOARD / cols / cell[0], BOARD / rows / cell[1]);
    for (const { c, r, x, y } of cells(cols, rows, rule.repeat).at) out += put(x * BOARD, y * BOARD, k, rule.turn(c, r) * 90, rule.flip?.(c, r), inks.length > 2 ? c + r * 2 : c + (rule.repeat === 'halfdrop' ? 0 : r)); return out;
  }
  const placed = [], sizes = [[0.2, 5], [0.125, 13], [0.075, 60]]; let i = 0; // the large ones first, then the rest wherever there is room
  for (const [share, most] of sizes) { const k = (share * BOARD * scale) / size, r = k * reach; for (let n = 0, t = 0; t < 3000 && n < most / scale ** 2; t++) { const x = rnd() * BOARD, y = rnd() * BOARD; if (!placed.every((q) => { let dx = Math.abs(x - q.x), dy = Math.abs(y - q.y); dx = Math.min(dx, BOARD - dx); dy = Math.min(dy, BOARD - dy); return Math.hypot(dx, dy) > (r + q.r) * (0.8 + air * 0.3); })) continue; placed.push({ x, y, r }); n++; out += put(x, y, k, (rnd() - 0.5) * 56, false, i++); } }
  return out;
}
/** The drawing inside an SVG and its box. Scripts, styles, links and outside files are left behind; ids are renamed so two tiles can share a page. */
export function readMark(source, { id = 'm', keep = false } = {}) {
  const text = String(source).replace(/<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/gi, ''), root = /<svg\b([^>]*)>([\s\S]*)<\/svg>/i.exec(text); if (!root) throw usage('That file holds no SVG drawing.');
  const attr = (n) => new RegExp(`\\b${n}\\s*=\\s*["']([^"']*)["']`, 'i').exec(root[1])?.[1], view = attr('viewBox')?.trim().split(/[\s,]+/).map(Number), box = view?.length === 4 && view.every(Number.isFinite) ? view : [0, 0, parseFloat(attr('width')), parseFloat(attr('height'))]; if (!(box[2] > 0 && box[3] > 0)) throw usage('The mark needs a viewBox, or a width and a height.');
  let inner = root[2].replace(/<(script|style|foreignObject|title|desc|metadata|animate\w*|set)\b[\s\S]*?(<\/\1>|\/>)/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/\s(?:xlink:)?href\s*=\s*(["'])(?!#)[^"']*\1/gi, '').replace(/\sclass\s*=\s*("[^"]*"|'[^']*')/gi, '');
  inner = inner.replace(/\bid\s*=\s*(["'])([^"']+)\1/g, `id="${id}-$2"`).replace(/url\(#([^)]+)\)/g, `url(#${id}-$1)`).replace(/href\s*=\s*(["'])#([^"']+)\1/g, `href="#${id}-$2"`);
  const paint = ['fill', 'stroke'].map((n) => attr(n) && `${n}="${attr(n)}"`).filter(Boolean).join(' ');
  if (!keep) inner = `<g fill="currentColor"${/\bstroke=/.test(paint) ? ' stroke="currentColor"' : ''}${attr('fill') === 'none' ? ' style="fill:none"' : ''}>${inner.replace(/\b(fill|stroke)\s*=\s*(["'])(?!none\b|url\()[^"']*\2/gi, '$1="currentColor"').replace(/\b(fill|stroke)\s*:\s*(?!none\b|url\()[^;"']+/gi, '$1:currentColor')}</g>`; else if (paint) inner = `<g ${paint}>${inner}</g>`;
  if (!/<(path|rect|circle|ellipse|polygon|polyline|line|use|text|image)\b/i.test(inner)) throw usage('The mark has no shapes in it.'); return { inner: inner.trim(), box };
}

// ------------------------------------------------------------------ the kinds

const ground = (colour) => `<path fill="${colour}" d="M0 0h${BOARD}v${BOARD}H0z"/>`;
const MAKERS = {
  linen: ({ colours: [g, a], scale, rnd, soft }) => weave({ draft: DRAFTS.plain, threads: whole(84 / scale, 2), warp: [g], weft: [a ? toHex(mix(g, a, 0.5)) : shade(g, -0.03)], rnd, soft, slub: 0.16, tint: 0.022, full: 0.88 }),
  houndstooth: ({ colours: [g, a, b = a], scale, rnd, soft }) => weave({ draft: DRAFTS.twill, threads: whole(64 / scale, 8), warp: [a, a, a, a, g, g, g, g], weft: [b, b, b, b, g, g, g, g], rnd, soft }),
  herringbone: ({ colours: [g, a, b], scale, rnd, soft }) => {
    const threads = whole(96 / scale, 24), warp = Array(threads).fill(g); if (b) for (let i = 0; i < threads; i += 24) warp[(i + 11) % threads] = warp[(i + 12) % threads] = b; // the coloured line of a tweed lies in the turn
    return weave({ draft: DRAFTS.herringbone, threads, warp, weft: [a], rnd, soft });
  },
  check: ({ colours: [g, a, b = a, d = b], scale, rnd, soft }) => {
    const half = [[g, 15], [a, 2], [g, 4], [a, 12], [b, 2], [a, 4], [d, 1]].flatMap(([c, n]) => Array(n).fill(c)), sett = [...half, ...half.slice().reverse()]; // it turns at both ends, so the stripes mirror
    return weave({ draft: DRAFTS.twill, threads: sett.length * Math.max(1, Math.round(1 / scale)), warp: sett, weft: sett, rnd, soft });
  },
  ikat, block, sashiko, hitomezashi, marble, terrazzo, engrave, knot, mark: repeatMark,
};
/** What each kind is. inks: how many colours it can use, the ground first. bands: it is striped on purpose. dark: it wants a dark ground. */
export const KINDS = Object.freeze({
  linen: { says: 'plain cloth with uneven yarn: the one to put words on', inks: [1, 2] },
  houndstooth: { says: 'four dark threads, four light, in a 2/2 twill', inks: [2, 3] },
  herringbone: { says: 'a twill that turns back with a clean break; a third colour runs a line down the turns', inks: [2, 3] },
  check: { says: 'a mirrored stripe crossed with itself in twill', inks: [2, 4], bands: true, dark: true },
  ikat: { says: 'dyed warp whose threads slipped: feathered lozenges in half-drop', inks: [2, 3] },
  block: { says: 'two carved blocks, the second a little off its mark', inks: [2, 3], motifs: Object.keys(BLOCKS) },
  sashiko: { says: 'running stitch on dark cloth, three front to two behind', inks: [2, 2], motifs: Object.keys(SEWN), dark: true },
  hitomezashi: { says: 'one-stitch sashiko: steps and flowers from an order of ups and downs', inks: [2, 3], dark: true },
  marble: { says: 'combed marbling, as on endpapers', inks: [2, 6], bands: true },
  terrazzo: { says: 'marble chips in graded sizes, evenly strewn', inks: [2, 6] },
  engrave: { says: 'one set of lines swelling over a height field', inks: [2, 2] },
  knot: { says: 'bands that cross or turn, over and under by turns', inks: [2, 3] },
  mark: { says: 'your own mark, set out by a rule of symmetry', inks: [1, 6] },
});
const HOUSE = ['#e6ebe7', '#20324a', '#b5483a', '#8fb3a6'];
/** "#a,#b, oklch(…)" → hex colours. */
export const readColours = (text) => String(text).split(/[,;]\s*(?![^(]*\))|\s+(?=#)/).map((c) => c.trim()).filter(Boolean).map((c) => { try { return toHex(parse(c)); } catch { throw usage(`"${c}" is not a colour. Write --colours "#082542,#b9e4d5", the ground first.`); } });
/** Colours for a ground that words can stand on: every ink is drawn towards the first until a step of lightness is all that is left. */
export const hush = ([g, ...inks], room = 0.032) => [g, ...inks.map((c) => { const d = difference(g, c) / 100; return d <= room ? c : toHex(mix(g, c, room / d)); })];

const SIZE = /^(\d+(?:\.\d+)?)(px|mm|cm|in)?$/;
/** Draws one tile. Returns the SVG as text: the same words in, the same bytes out. */
export function make(kind, { colours, seed = 7, size = '480', scale = 1, quiet = false, motif, repeat, mark, group, keep, air } = {}) {
  const K = KINDS[kind]; if (!K) throw usage(`There is no kind "${kind}". There are ${Object.keys(KINDS).join(', ')}.`);
  if (!SIZE.test(String(size))) throw usage('--size is the width of one tile: 480 (pixels), 320mm, 64cm or 12in.'); if (!(scale >= 0.25 && scale <= 4)) throw usage('--scale is from 0.25 (smaller, more of it) to 4.'); if (!Number.isInteger(seed)) throw usage('--seed is a whole number.');
  if (motif && !K.motifs?.includes(motif)) throw usage(K.motifs ? `--motif for ${kind} is ${K.motifs.join(', ')}.` : `${kind} has no --motif.`); if (repeat && !['straight', 'brick', 'halfdrop'].includes(repeat)) throw usage('--repeat is straight, brick or halfdrop.'); if (repeat && kind !== 'block') throw usage(`--repeat is for block. ${kind === 'mark' ? 'A mark takes --group.' : 'The structure of this kind decides its own repeat.'}`);
  let inks = colours?.length ? colours : K.dark ? [HOUSE[1], HOUSE[0], HOUSE[2], HOUSE[3]].slice(0, K.inks[1]) : HOUSE.slice(0, kind === 'linen' ? 1 : K.inks[1]); if (inks.length < K.inks[0]) throw usage(`${kind} needs ${K.inks[0]} colours, the ground first.`); inks = inks.slice(0, K.inks[1]); if (quiet) inks = hush(inks);
  const given = Object.fromEntries(Object.entries({ motif, repeat, mark, group, keep, air }).filter(([, v]) => v !== undefined)), body = MAKERS[kind]({ colours: inks, scale, soft: quiet ? 0.25 : 1, rnd: mulberry32(seed), ...given });
  const [, n, unit = ''] = SIZE.exec(String(size)), recipe = [kind, `--colours ${inks.join(',')}`, `--seed ${seed}`, scale !== 1 && `--scale ${scale}`, motif && `--motif ${motif}`, repeat && `--repeat ${repeat}`, group && `--group ${group}`].filter(Boolean).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}${unit}" height="${n}${unit}" viewBox="0 0 ${BOARD} ${BOARD}" data-pattern="${kind}"><desc>pattern make ${recipe}</desc>${body}</svg>\n`;
}

// ------------------------------------------------------------------ looking at a tile

const TWIDDLE = {};
/** Fourier transform in place; n is a power of two. */
function fft(re, im, from, step, n, back = false) {
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { const a = from + i * step, b = from + j * step; [re[a], re[b]] = [re[b], re[a]]; [im[a], im[b]] = [im[b], im[a]]; } }
  const turns = (TWIDDLE[n] ||= Array.from({ length: n / 2 }, (_, k) => [Math.cos((TAU * k) / n), Math.sin((TAU * k) / n)]));
  for (let len = 2; len <= n; len <<= 1) { const half = len / 2, skip = n / len; for (let k = 0; k < half; k++) { const c = turns[k * skip][0], s = back ? turns[k * skip][1] : -turns[k * skip][1]; for (let i = k; i < n; i += len) { const a = from + i * step, b = a + half * step, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
}
const fft2 = (re, im, n, back) => { for (let y = 0; y < n; y++) fft(re, im, y * n, 1, n, back); for (let x = 0; x < n; x++) fft(re, im, x, n, n, back); };
/** Blur as on a wall covered with the tile: what leaves on one side comes back on the other. */
function blurAround(plane, w, h, sigma) {
  const m = Math.min(Math.ceil(sigma * 3), Math.max(w, h)), W = w + 2 * m, H = h + 2 * m, pad = new Float32Array(W * H), out = new Float32Array(w * h);
  const xs = Int32Array.from({ length: W }, (_, x) => mod(x - m, w)); for (let y = 0; y < H; y++) { const from = mod(y - m, h) * w, to = y * W; for (let x = 0; x < W; x++) pad[to + x] = plane[from + xs[x]]; } const soft = blurPlane(pad, W, H, sigma);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = soft[(y + m) * W + x + m]; return out;
}
const quantile = (list, q) => { const every = Math.max(1, Math.floor(list.length / 30_000)), s = Float32Array.from({ length: Math.ceil(list.length / every) }, (_, i) => list[i * every]).sort(); return s[clamp(Math.floor(q * s.length), 0, s.length - 1)]; };

/**
 * The join, along one pair of sides. Two questions, both answered by the tile itself: is the step from the last column to
 * the first bigger than any step inside, and does a rhythm that holds everywhere inside miss a beat there?
 */
function joinOf(P, w, h, across) {
  const di = across ? 1 : w, dj = across ? w : 1, at = (i, j) => i * di + j * dj, n = across ? w : h, m = across ? h : w, { L, a: A, b: B } = P, gap = (p, q) => (L[p] - L[q]) ** 2 + (A[p] - A[q]) ** 2 + (B[p] - B[q]) ** 2, LIMIT = 49;
  const step = (i) => { // a line that crosses at a slant finds its other half a pixel or two along
    const one = i * di, two = ((i + 1) % n) * di; let torn = 0, run = 0, long = 0;
    for (let j = 0; j < m; j++) { const q = two + j * dj; let met = gap(one + j * dj, q) <= LIMIT; for (let s = 1; !met && s <= 2; s++) met = gap(one + ((j + s) % m) * dj, q) <= LIMIT || gap(one + ((j - s + m) % m) * dj, q) <= LIMIT; if (met) run = 0; else { torn++; if (++run > long) long = run; } } return [torn / m, long / m];
  };
  const seam = step(n - 1), inside = []; for (let i = 1; i < n - 2; i++) inside.push(step(i)); const worst = [Math.max(...inside.map((v) => v[0])), Math.max(...inside.map((v) => v[1]))];
  const torn = (seam[0] > worst[0] * 1.2 + 0.012) || (seam[1] > worst[1] * 1.4 + 0.012);
  // Rhythm, at a common size
  const N = 360, lines = 48, row = Array.from({ length: lines }, (_, j) => Float32Array.from({ length: N }, (_, i) => { const u = ((i + 0.5) / N) * n - 0.5, a = Math.max(0, Math.floor(u)), f = clamp(u - a, 0, 1), y = Math.floor(((j + 0.5) / lines) * m); return P.L[at(a, y)] * (1 - f) + P.L[at(Math.min(n - 1, a + 1), y)] * f; }));
  const cost = (p) => { let s = 0; for (const r of row) for (let i = 0; i + p < N; i++) s += Math.abs(r[i] - r[i + p]); return s / lines / (N - p); }, costs = Array.from({ length: N / 2 }, (_, p) => (p < 5 ? 0 : cost(p))), usual = quantile(costs.slice(5), 0.6); let beat = 0; for (let p = 6; p < N / 2 - 1; p++) if (costs[p] < usual * 0.42 && costs[p] <= costs[p - 1] && costs[p] <= costs[p + 1]) { beat = p; break; }
  let missed = false; if (beat && usual > 1.5) { const local = (from) => { let s = 0; for (const r of row) for (let i = 0; i < beat; i++) s += Math.abs(r[(from + i) % N] - r[(from + i + beat) % N]); return s / lines / beat; }; let most = 0; for (let f = 0; f + 2 * beat <= N; f += 2) most = Math.max(most, local(f)); missed = Math.max(local(N - beat), local(N - Math.round(beat / 2))) > most * 1.35 + usual * 0.12; }
  return { torn, missed, seam: round(seam[0], 3), inside: round(worst[0], 3), beat: beat ? round(beat / N, 3) : null };
}

/** What shows only when the tile is laid beside itself, seen from far off. */
function farOff(image) {
  const k = 200 / Math.max(image.width, image.height), small = resize(image, Math.max(24, image.width * k), Math.max(24, image.height * k)), { width: w, height: h, L, a, b } = planes(small), n = w * h, short = Math.min(w, h), mean = (p) => p.reduce((s, v) => s + v, 0) / n;
  // Bands: how far a whole row or column stands from the rest, and how many such places there are in one tile.
  const soft = [L, a, b].map((p) => blurAround(p, w, h, short * 0.022)), m = soft.map(mean), bands = [];
  for (const down of [true, false]) {
    const count = down ? h : w, other = down ? w : h, line = soft.map((p) => Float32Array.from({ length: count }, (_, i) => { let s = 0; for (let j = 0; j < other; j++) s += p[down ? i * w + j : j * w + i]; return s / other; })), off = Float32Array.from({ length: count }, (_, i) => Math.hypot(line[0][i] - m[0], 0.7 * (line[1][i] - m[1]), 0.7 * (line[2][i] - m[2]))), top = Math.max(...off); let peaks = 0, first = off.indexOf(top);
    for (let i = 0; i < count; i++) if (off[i] >= top * 0.55 && off[i] >= off[mod(i - 1, count)] && off[i] > off[(i + 1) % count] && (i === first || Math.min(mod(i - first, count), mod(first - i, count)) > count * 0.04)) peaks++;
    let even = 0; for (let j = 0; j < other; j++) { const q = down ? first * w + j : j * w + first; even += Math.hypot(soft[0][q] - line[0][first], 0.7 * (soft[1][q] - line[1][first]), 0.7 * (soft[2][q] - line[2][first])); } bands.push({ way: down ? 'across' : 'down', strength: round(top, 1), at: round(first / count, 2), peaks, spread: round(even / other, 1) });
  }
  // Spots: the places that differ most from the average, each counted once.
  const far = [L, a, b].map((p) => blurAround(p, w, h, short * 0.05)), M = far.map(mean), off = Float32Array.from({ length: n }, (_, i) => Math.hypot(far[0][i] - M[0], 0.8 * (far[1][i] - M[1]), 0.8 * (far[2][i] - M[2]))), order = Array.from(off.keys()).sort((p, q) => off[q] - off[p]), spots = [];
  const apart = (p, q) => { const dx = Math.abs((p % w) - (q % w)), dy = Math.abs(((p / w) | 0) - ((q / w) | 0)); return Math.hypot(Math.min(dx, w - dx), Math.min(dy, h - dy)); };
  const hill = (i) => { for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (off[mod(((i / w) | 0) + y, h) * w + mod((i % w) + x, w)] > off[i] + 1e-6) return false; return true; }; // the shoulder of a big spot is not another spot
  for (const i of order) { if (spots.length >= 8 || off[i] < off[order[0]] * 0.3) break; if (hill(i) && spots.every((s) => apart(s, i) > short * 0.17)) spots.push(i); }
  // Holes: how far one can go from any edge.
  const quiet = new Float32Array(n); for (let i = 0; i < n; i++) { const r = ((i / w) | 0) * w + ((i % w) + 1) % w, d = (i + w) % n; quiet[i] = Math.hypot(L[r] - L[i], a[r] - a[i], b[r] - b[i]) + Math.hypot(L[d] - L[i], a[d] - a[i], b[d] - b[i]); }
  const busy = quantile(quiet, 0.9) * 0.3, reach = new Float32Array(n).map((_, i) => (quiet[i] > Math.max(1.5, busy) ? 0 : 1e6)); for (let turn = 0; turn < 3; turn++) for (const way of [1, -1]) for (let q = 0; q < n; q++) { const i = way > 0 ? q : n - 1 - q, x = i % w, y = (i / w) | 0; for (const [dx, dy, c] of [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]]) { const j = mod(y + dy * way, h) * w + mod(x + dx * way, w); if (reach[j] + c < reach[i]) reach[i] = reach[j] + c; } }
  let active = 0, elsewhere = 0; for (let i = 0; i < n; i++) if (!reach[i]) { active++; if (apart(order[0], i) > short * 0.45) elsewhere++; } // is there anything in the tile besides its strongest spot?
  const bins = new Float32Array(26); for (const v of L) bins[clamp(Math.floor(v / 4), 0, 25)]++; const base = bins.indexOf(Math.max(...bins)) * 4 + 2, bare = (i) => Math.abs(L[i] - base) < 7; // a big mark is empty inside as well, but it is not bare ground
  const holes = [], deep = Array.from(reach.keys()).sort((p, q) => reach[q] - reach[p]); for (const i of deep) { if (holes.length >= 6 || reach[i] < 2 || reach[i] >= 1e6) break; if (bare(i) && holes.every((s) => apart(s, i) > Math.max(reach[s] * 1.2, short * 0.1))) holes.push(i); }
  const where = (i) => [round(((i % w) + 0.5) / w, 2), round((((i / w) | 0) + 0.5) / h, 2)];
  return { bands, others: active ? round(elsewhere / active, 2) : 0, spots: spots.map((i) => ({ pull: round(off[i], 1), at: where(i), bare: bare(i) })), holes: holes.map((i) => ({ radius: round(reach[i] / short, 3), at: where(i) })) };
}

/** The rhythm of the tile: its strongest single wave, how much of all contrast lies in it, and whether the tile looks the same upside down. */
function waves(image) {
  const n = 256, small = resize(image, n, n), Y = Float64Array.from({ length: n * n }, (_, i) => 0.2126 * linear(small.data[i * 4]) + 0.7152 * linear(small.data[i * 4 + 1]) + 0.0722 * linear(small.data[i * 4 + 2])), mean = Y.reduce((a, b) => a + b, 0) / Y.length, re = Y.map((v) => v - mean), im = new Float64Array(n * n); let all = 0; for (const v of re) all += v * v; fft2(re, im, n);
  const power = re.map((v, i) => v * v + im[i] * im[i]), near = (u, v) => { let s = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) s += power[mod(v + y, n) * n + mod(u + x, n)]; return s; }; let best = [0, 0, 0]; for (let v = 0; v <= n / 2; v++) for (let u = -n / 2 + 1; u <= n / 2; u++) { if (!v && u <= 0) continue; const p = power[mod(v, n) * n + mod(u, n)]; if (p > best[0]) best = [p, u, v]; }
  const share = all ? (2 * near(best[1], best[2])) / (all * n * n) : 0, contrast = Math.sqrt(2 * all / n / n) / Math.max(0.02, mean); // of a sine wave with this much energy
  // The tile laid over itself at every shift, upright and turned round. It has an up and a down when it repeats well one way and badly the other.
  const over = (turned) => { const r = new Float64Array(n * n), i2 = new Float64Array(n * n); for (let i = 0; i < r.length; i++) { r[i] = turned ? re[i] * re[i] - im[i] * im[i] : power[i]; if (turned) i2[i] = 2 * re[i] * im[i]; } fft2(r, i2, n, true); let most = 0; const near0 = (v) => Math.min(v, n - v); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (turned || Math.hypot(near0(x), near0(y)) > n * 0.08) most = Math.max(most, r[y * n + x]); return most / (n * n) / (all || 1); };
  return { cycles: round(Math.hypot(best[1], best[2]), 2), share: round(Math.min(1, share), 2), contrast: round(contrast, 2), mean, turned: round(over(true), 2), again: round(over(false), 2) };
}

/** The things a tile may cover: how wide, how far away people are, and what the maker's machine asks of its size (mm). */
export const USES = Object.freeze({
  wall: { name: 'a wall', wide: 3000, away: 2500, roll: 530, unit: 'roll of wallpaper' },
  cloth: { name: 'cloth', wide: 1400, away: 1200, screen: 640 },
  page: { name: 'a page', wide: 210, away: 400 },
  pack: { name: 'a pack', wide: 150, away: 600 },
});
const MM = { mm: 1, cm: 10, m: 1000, in: 25.4 };
const millimetres = (text, name) => { const m = /^(\d+(?:\.\d+)?)\s*(mm|cm|m|in)$/.exec(String(text).trim()); if (!m) throw usage(`--${name} needs a number and a unit, such as 320mm or 64cm.`); return Number(m[1]) * MM[m[2]]; };

/**
 * Judges one tile. image: raster.mjs. Options: use (wall, cloth, page, pack), wide (one tile, mm), away (mm), roll (mm),
 * under (type size in px) with shown (width of one tile in CSS px) and ink, bands (stripes are meant).
 * → { findings: [{ id, level: 'fault' | 'note', said, fix }], holds, facts }
 */
export function judge(image, { use = null, wide = null, away = null, roll = null, under = null, shown = null, ink = null, bands = false } = {}) {
  const findings = [], holds = [], facts = {}, say = (id, level, said, fix = '') => findings.push({ id, level, said, fix }), full = fit(image, 800), P = planes(full), { width: w, height: h } = full;
  // 1. The join
  let clear = 0; const seen4 = image.data; for (let i = 3, n = seen4.length; i < n; i += 4) if (seen4[i] < 250) clear++; const edge = []; for (let x = 0; x < image.width; x++) edge.push(image.data[x * 4 + 3], image.data[((image.height - 1) * image.width + x) * 4 + 3]); for (let y = 0; y < image.height; y++) edge.push(image.data[y * image.width * 4 + 3], image.data[(y * image.width + image.width - 1) * 4 + 3]);
  const thin = edge.filter((v) => v > 3 && v < 250).length / edge.length; if (thin > 0.3) say('edge', 'fault', 'The outermost pixels are half see-through, so a hairline will show between tiles.', 'Export at a whole number of pixels, with the ground reaching past the edge.'); else if (clear > image.width * image.height * 0.01) say('see-through', 'note', 'Parts of the tile are see-through; it was judged on white.');
  const j = { across: joinOf(P, w, h, true), down: joinOf(P, w, h, false) }; facts.join = j; const names = [[j.across, 'left and right edges'], [j.down, 'top and bottom edges']], torn = names.filter(([q]) => q.torn), missed = names.filter(([q]) => !q.torn && q.missed);
  if (torn.length) say('join', 'fault', `The ${torn.map((q) => q[1]).join(' and the ')} do not meet: ${Math.round(Math.max(...torn.map(([q]) => q.seam)) * 100)}% of that line breaks, and nowhere inside breaks more than ${Math.round(Math.max(...torn.map(([q]) => q.inside)) * 100)}%.`, 'Whatever crosses one edge must come in again at the same place on the opposite one. Slanted stripes need a tile that holds a whole number of them both ways.');
  if (missed.length) say('rhythm', 'fault', `The edges touch, but the rhythm misses a beat at the ${missed.map((q) => q[1]).join(' and the ')}.`, `The pattern repeats every ${Math.round(missed[0][0].beat * 100)}% of the tile, and the tile does not hold a whole number of repeats. Change its width, not the pattern.`);
  if (!torn.length && !missed.length) holds.push('joins on all four sides');
  // 2. Only seen when repeated
  const seen = farOff(image), wave = waves(image); facts.bands = seen.bands; facts.spots = seen.spots; facts.holes = seen.holes; facts.wave = { ...wave, mean: round(wave.mean, 3) };
  const lone = !bands && seen.bands.filter((q) => q.peaks <= 1 && q.strength > 3.2 && q.strength > q.spread * 1.7); if (lone?.length) say('band', 'fault', `Laid side by side, a line shows ${lone.map((q) => (q.way === 'across' ? `across, at ${Math.round(q.at * 100)}% of the height` : `down, at ${Math.round(q.at * 100)}% of the width`)).join(' and ')} of every tile.`, 'Move something into it, or shift every other column by half. If you meant stripes, say --stripes.'); else holds.push(bands ? 'stripes are meant' : 'no line or gutter');
  const [gap, next] = seen.holes, hole = !bands && gap && next && gap.radius > 0.07 && gap.radius > next.radius * 1.55 && seen.others >= 0.2, [one, two] = seen.spots, rival = Math.max(two?.pull || 0, 0.1);
  if (hole) say('hole', 'fault', `There is a bare place ${place(gap.at)}, ${round(gap.radius / next.radius, 1)} times as wide as any other. Repeated, it becomes a row of holes.`, 'Fill it, and look again at nine tiles.'); else holds.push('evenly filled');
  if (one && seen.others < 0.2 && one.pull > 4 && one.pull > rival * 1.6) say('one-motif', 'note', 'The tile holds one thing, so the net itself is what people see. Shift every other column by half, or give the tile more of them.'); else if (!bands && one && !(hole && one.bare) && one.pull > 6 && one.pull > rival * 1.6 && !lone?.length) say('loud', 'fault', `One spot, ${place(one.at)}, stands out ${two ? `${round(one.pull / rival, 1)} times as much as the next` : 'far more than anything else'}, so it is counted from across the room.`, 'Quieten it, or give it three or four equals spread unevenly.'); else holds.push('no spot stands alone');
  if (wave.again > 0.5 && wave.turned < wave.again * 0.75) say('one-way', 'note', 'It has an up and a down. Wrapped round a box, half of it stands on its head, and cloth has to be cut one way.');
  // 3. On the real thing
  if (use) {
    const U = USES[use]; if (!U) throw usage(`--for is ${Object.keys(USES).join(', ')}.`); if (!(wide > 0)) throw usage('Say how wide one tile is on the real thing: --wide 320mm.'); const D = away || U.away, high = (wide * image.height) / image.width, degrees = (mm) => (2 * Math.atan(mm / 2 / D) * 180) / Math.PI, least = D * 0.000291, times = U.wide / wide;
    facts.size = { wide: round(wide, 1), high: round(high, 1), away: D, times: round(times, 1), finest: round(least, 2) };
    if (use === 'wall') { const R = roll || U.roll, n = R / wide; if (Math.abs(n - Math.round(n)) * wide > 1 && wide < R) say('roll', 'fault', `A tile of ${round(wide)} mm goes ${round(n, 2)} times into a roll ${R} mm wide, so two lengths of paper will not match.`, `Make it ${[1, 2, 3].map((q) => round(R / Math.max(1, Math.round(n) + q - 2), 1)).filter((v, i, l) => l.indexOf(v) === i).join(' or ')} mm wide, or give your printer's roll with --roll.`); else holds.push(`fits a ${R} mm roll`); }
    if (use === 'cloth') { const n = U.screen / high; if (Math.abs(n - Math.round(n)) > 0.02 || n < 0.98) say('screen', 'note', `The usual rotary screen is 640 mm round; a tile ${round(high)} mm high does not go into it whole times (${[1, 2, 3, 4, 5].map((q) => round(640 / q)).join(', ')} mm do). A digital printer does not mind.`); }
    if (times < 1.5) say('large', 'note', `${U.name[0].toUpperCase()}${U.name.slice(1)} about ${U.wide} mm wide shows only ${round(times, 1)} tiles, so people see a picture and not a pattern. Decide which part they see.`);
    const cpd = wave.cycles / degrees(wide); facts.size.cpd = round(cpd, 1); if (wave.share > 0.3 && wave.contrast * wave.share > 0.16 && cpd > 1.5 && cpd < 7) say('tiring', 'fault', `Its strongest stripe comes ${round(cpd, 1)} times in each degree of view from ${round(D / 1000, 1)} m, at strong contrast. Stripes near 3 to a degree are the ones that shimmer and hurt.`, 'Bring the two tones together, or make it at least twice as large or three times as small.'); else holds.push('easy on the eye at that distance');
    const small = finest(P, w, h) * (wide / w); facts.size.detail = round(small, 2); if (small < least) say('fine', 'note', `Its finest parts are about ${round(small, 2)} mm. From ${round(D / 1000, 1)} m nothing under ${round(least, 2)} mm is seen: those parts close up into a flat tone.`);
  }
  // 4. Under words
  if (under) {
    const big = under * (w / (shown || image.width)), k = Math.min(1, 14 / big), few = k < 1 ? resize(full, w * k, h * k) : full, em = under * (few.width / (shown || image.width)), L = k < 1 ? planes(few).L : P.L, W = few.width, H = few.height, about = blurAround(L, W, H, em * 0.09), broad = blurAround(L, W, H, em * 0.6); let total = 0; for (const v of L) total += v; const mean = total / L.length, dark = ink ? labOf(rgb(ink))[0] : mean > 50 ? 8 : 97; let sum = 0; for (let i = 0; i < L.length; i++) sum += (about[i] - broad[i]) ** 2;
    const lumOf = (v) => (v > 8 ? ((v + 16) / 116) ** 3 : v / 903.3), worst = quantile(Float32Array.from(about, (v) => ratio(lumOf(v), lumOf(dark))), 0.1), need = under >= 24 ? 3 : 4.5, noise = Math.sqrt(sum / L.length), busy = noise / Math.max(1, Math.abs(dark - mean)); facts.under = { px: under, contrast: round(worst, 1), noise: round(noise, 1), busy: round(busy, 3) };
    if (worst < need) say('faint', 'fault', `At its worst places ${ink ? 'the ink' : 'even the better of black and white'} stands at ${round(worst, 1)}:1 on it, and type of ${under} px needs ${need}:1.`, 'Close the two tones up (--quiet), or lay the words on a plain panel.'); else if (busy > 0.075) say('busy', 'fault', `Its marks are about as large as the letters, and as strong as ${Math.round(busy * 100)}% of the contrast of the words. Up to about 7% can be looked past.`, 'Make the tile much larger or much smaller than the type, close its tones up (--quiet), or lay the words on a plain panel.'); else holds.push(`words of ${under} px can stand on it`);
  }
  return { findings, holds, facts };
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(toHex(parse(hex)).slice(i, i + 2), 16));
const place = ([x, y]) => `${Math.round(x * 100)}% along and ${Math.round(y * 100)}% down`;
/** Width in pixels of the finest twentieth of all strokes and gaps. */
function finest(P, w, h) {
  const lo = quantile(P.L, 0.04), hi = quantile(P.L, 0.96), mid = (lo + hi) / 2, runs = []; if (hi - lo < 4) return w; const scan = (n, m, at) => { for (let j = 0; j < m; j += 3) { let was = P.L[at(0, j)] > mid, from = 0; for (let i = 1; i < n; i++) { const v = P.L[at(i, j)] > mid; if (v !== was) { if (from) runs.push(i - from); from = i; was = v; } } } }; scan(w, h, (i, j) => j * w + i); scan(h, w, (i, j) => i * w + j);
  return runs.length ? Math.max(1, quantile(runs, 0.08)) : w;
}

// ------------------------------------------------------------------ the sheet

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** One page that shows a tile as it will be met: alone, sixteen together, from far off, without colour, and under words. src: a data address. */
export function sheetPage(src, { name = 'tile', wide = 480, high = wide, ink = '#101418' } = {}) {
  const r = high / wide, big = 560, four = 140, far = 34, plain = Math.min(wide, 480), at = (size) => `background:url(&quot;${src}&quot;) 0 0/${size}px ${Math.round(size * r)}px`, box = (cls, size, says, more = '', inside = '') => `<figure class="${cls}"><div style="${at(size)};${more}">${inside}</div><figcaption>${says}</figcaption></figure>`;
  const words = `<p style="font-size:34px;font-weight:700;line-height:1.1;margin:0 0 12px">A line of words set on it</p><p style="font-size:16px;line-height:1.5;margin:0;max-width:34em">If you have to look twice to read this sentence, the pattern is too strong for words, or its marks are as large as the letters. Move it, calm it, or lay the words on a plain panel.</p>`;
  return `<!doctype html><meta charset="utf-8"><title>${esc(name)}</title><style>*{box-sizing:border-box}body{margin:0;background:#fff;color:#16191d;font:15px/1.4 system-ui,"Segoe UI",Helvetica,Arial,sans-serif;width:1240px;padding:40px}main{display:grid;grid-template-columns:560px 560px;gap:32px 40px}figure{margin:0}figure>div{width:560px}figcaption{padding-top:8px;color:#4a525b}.sq>div{height:560px}.low>div{height:264px}.w>div{height:264px;padding:36px 40px;color:${ink}}.grey{filter:grayscale(1)}.both{display:grid;gap:32px}</style><main>${box('sq', big, `${esc(name)}: one tile`)}${box('sq', four, 'Sixteen together: look for lines, gaps and one loud spot')}<div class="both">${box('low', far, 'From across the room')}</div>${box('low grey', four, 'Without colour')}${box('w', plain, `Under words, at ${plain} px a tile`, 'grid-column:1', words)}${box('w', plain, 'The same words in white', '', words.replaceAll('<p style="', '<p style="color:#fff;'))}</main>`;
}

// ------------------------------------------------------------------ command line

const OPTIONS = { colours: 1, colors: 1, size: 1, seed: 1, scale: 1, motif: 1, repeat: 1, mark: 1, group: 1, air: 1, out: 1, for: 1, wide: 1, away: 1, roll: 1, under: 1, ink: 1, keep: 0, quiet: 0, stripes: 0, mirror: 0, json: 0, force: 0, help: 0 };
const HELP = () => readFileSync(new URL(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim();
const save = (file, body, force) => { if (existsSync(file) && !force) throw usage(`${file} exists. Add --force to write over it.`); writeFileSync(file, body); };
/** What an SVG says of itself: its real width in mm if it has one, its width in px, and whether our maker striped it on purpose. */
export function facts(file) {
  if (extname(file).toLowerCase() !== '.svg') return {}; const text = readFileSync(file, 'utf8').slice(0, 4000), root = /<svg\b[^>]*>/i.exec(text)?.[0] || '', w = /\bwidth\s*=\s*["'](\d+(?:\.\d+)?)(px|mm|cm|in|)["']/i.exec(root), kind = /data-pattern="(\w+)"/.exec(root)?.[1];
  return { wide: w && MM[w[2]] ? Number(w[1]) * MM[w[2]] : null, shown: w && !MM[w[2]] ? Number(w[1]) : null, bands: !!KINDS[kind]?.bands, kind };
}
export function report({ file, findings, holds, facts: f }) {
  const faults = findings.filter((q) => q.level === 'fault'), out = [`${faults.length ? 'FAULT' : 'JOINS'}   ${basename(file)}${f.size ? `   ${f.size.wide} × ${f.size.high} mm, seen from ${round(f.size.away / 1000, 1)} m` : ''}`];
  for (const q of findings) out.push(`     ${q.level === 'fault' ? 'fix ' : 'look'}  ${q.id}: ${q.said}${q.fix ? ` ${q.fix}` : ''}`); out.push(`     holds ${holds.join(' · ') || 'nothing'}`); return out.join('\n');
}

export async function run(argv) {
  const o = {}, rest = []; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { rest.push(a); continue; } const [k, inline] = a.slice(2).split(/=(.*)/s); if (!(k in OPTIONS)) throw usage(`There is no option --${k}. Run it without arguments for the list.`); if (!OPTIONS[k]) { o[k] = true; continue; } const v = inline ?? argv[++i]; if (v === undefined || (inline === undefined && v.startsWith('--'))) throw usage(`--${k} needs a value.`); o[k] = v; }
  const [verb, what, ...more] = rest; if (!verb || o.help) return { text: HELP(), code: o.help ? 0 : 2 }; const number = (k) => { if (o[k] === undefined) return undefined; const v = Number(o[k]); if (!Number.isFinite(v)) throw usage(`--${k} needs a number.`); return v; };
  if (verb === 'kinds') return { text: o.json ? JSON.stringify(KINDS, null, 2) : `${Object.entries(KINDS).map(([k, v]) => `${k.padEnd(12)} ${v.says}${v.motifs ? ` (--motif ${v.motifs.join(', ')})` : ''}`).join('\n')}\n\nGroups for mark\n${Object.entries(GROUPS).map(([k, v]) => `${k.padEnd(12)} ${v.says} [${v.sign}]`).join('\n')}`, code: 0 };
  if (verb === 'make') {
    if (!what) throw usage(`Make what? ${Object.keys(KINDS).join(', ')}. \`pattern kinds\` describes them.`); if (more.length) throw usage(`make draws one kind at a time. What is "${more[0]}"?`);
    if (o.group && GROUPS[o.group]?.mirrored && !o.mirror) throw usage(`The group "${o.group}" shows the mark in a mirror, which turns letters round. If it holds no letters and its owner allows it, add --mirror.`); let mark; if (o.mark) { if (extname(o.mark).toLowerCase() !== '.svg') throw usage('--mark takes an SVG file. `sn trace` turns a picture into one.'); if (!existsSync(o.mark)) throw usage(`No such file: ${o.mark}`); mark = readFileSync(o.mark, 'utf8'); }
    if (o.for) throw usage('--for belongs to check. To draw a tile at a real size, use --size 320mm.');
    const svg = make(what, { colours: o.colours || o.colors ? readColours(o.colours || o.colors) : undefined, size: o.size, seed: number('seed'), scale: number('scale'), quiet: o.quiet, motif: o.motif, repeat: o.repeat, group: o.group, air: number('air'), keep: o.keep, mark }); if (!o.out) return { text: o.json ? JSON.stringify({ kind: what, bytes: svg.length, svg }) : svg.trimEnd(), code: 0 };
    if (extname(o.out).toLowerCase() !== '.svg') throw usage('--out is an .svg file. `sn pattern sheet` makes a PNG to look at.'); save(o.out, svg, o.force); return { text: o.json ? JSON.stringify({ kind: what, wrote: o.out, bytes: svg.length }) : `Wrote ${o.out} (${round(svg.length / 1024, 1)} KB). Next: pattern sheet ${o.out} --out sheet.png, and look at it.`, code: 0 };
  }
  if (!['check', 'sheet'].includes(verb)) throw usage(`pattern knows kinds, make, check and sheet. "${verb}" is not one of them.`); if (!what) throw usage(`Which tile? For example: pattern ${verb} tile.svg`);
  const under = o.under === undefined ? null : Number(/^(\d+(?:\.\d+)?)(px)?$/.exec(o.under)?.[1]); if (under !== null && !(under >= 4)) throw usage('--under is the size of the words, such as 16px.'); if (o.ink) readColours(o.ink); if (o.for && !USES[o.for]) throw usage(`--for is ${Object.keys(USES).join(', ')}.`);
  const cam = await camera(); try {
    if (verb === 'sheet') {
      if (more.length) throw usage('sheet takes one tile at a time.'); const out = o.out || `${basename(what, extname(what))}-sheet.png`; if (extname(out).toLowerCase() !== '.png') throw usage('--out is a .png file.'); if (existsSync(out) && !o.force) throw usage(`${out} exists. Add --force to write over it.`); if (!existsSync(what)) throw usage(`No such file: ${what}`);
      const kind = { '.svg': 'svg+xml', '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp' }[extname(what).toLowerCase()]; if (!kind) throw usage('A tile is an svg, png, jpg or webp.'); const shot = await cam.take(what), ratioOf = shot.height / shot.width, f = facts(what), wide = f.shown || (kind === 'svg+xml' ? 480 : shot.width), dir = mkdtempSync(join(tmpdir(), 'sn-pattern-')), page = join(dir, 'sheet.html');
      try { writeFileSync(page, sheetPage(`data:image/${kind};base64,${readFileSync(what).toString('base64')}`, { name: basename(what), wide, high: wide * ratioOf, ink: o.ink ? readColours(o.ink)[0] : undefined })); const s = await cam.take(page, { width: 1240, height: 900, full: true, wait: 150 }); writeFileSync(out, encodePNG(s.image)); } finally { rmSync(dir, { recursive: true, force: true }); }
      return { text: o.json ? JSON.stringify({ wrote: out }) : `Wrote ${out}. Open it: first the sixteen, from an arm's length further off than usual.`, code: 0 };
    }
    const results = []; for (const file of [what, ...more]) { const shot = await cam.take(file), f = facts(file), unit = o.wide && /^\d+(\.\d+)?px$/.test(o.wide), wide = o.wide && !unit ? millimetres(o.wide, 'wide') : f.wide, shown = unit ? parseFloat(o.wide) : f.shown || (f.wide ? null : shot.width); // a width in px is for words on a screen, in mm for the thing itself
      results.push({ file, ...judge(shot.image, { use: o.for, wide, away: o.away ? millimetres(o.away, 'away') : null, roll: o.roll ? millimetres(o.roll, 'roll') : null, under, shown: shown || (f.wide ? (f.wide / 25.4) * 96 : null), ink: o.ink, bands: o.stripes || f.bands }) }); }
    const bad = results.some((r) => r.findings.some((q) => q.level === 'fault')); return { text: o.json ? JSON.stringify(results.length === 1 ? results[0] : results, null, 2) : results.map(report).join('\n\n'), code: bad ? 1 : 0 };
  } finally { await cam.close(); }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = await run(process.argv.slice(2)); console.log(r.text); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = ['EUSAGE', 'ENOTARGET', 'EPICTURE'].includes(e.code) ? 2 : 3; }
}
