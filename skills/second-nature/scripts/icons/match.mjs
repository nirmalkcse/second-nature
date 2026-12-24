/**
 * second-nature · icons/match.mjs
 *
 * The line an icon needs beside a line of text. An icon looks like part of the text when its line is as thick as the
 * upright of the letters, so both are turned into pixels:
 *
 *   upright in px = share of the text size × text px           Segoe UI at 16 px: 0.080 × 16 = 1.28
 *   stroke-width  = upright in px × 24 ÷ icon px               on a 24 grid, icon at 20 px: 1.54
 *
 *   stemOf(font)                               width of the upright of l, in parts of the text size
 *   measureFont(buffer, { weight, size })      the same from a font file, at a weight
 *   lookUp(stems, face, weight)                from the table in assets/icons.json; between two weights it is worked out
 *   installed(face, weight)                    the nearest font file on this machine
 *   plan({ stem, cap, size, icon })            size, line, gap and where to put it
 *   fits(sets, plan)                           which published sets come close as drawn
 *
 * Exports: all of these, SIZES. Importing runs nothing.
 */
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { flatten } from '../../assets/logo.js';
import { openFont } from '../logo/font.mjs';
import { unwrap } from './woff2.mjs';

export const SIZES = Object.freeze([12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 80, 96]);
const plain = (s) => String(s).toLowerCase().replace(/["']/g, '').replace(/[\s_-]+/g, ' ').trim();

/* ── The upright ── */

/** Ink across a letter at half the x-height, in parts of the text size: [first band, second band, …]. */
export function stemOf(font) {
  for (const letter of ['l', 'I', 'i', 'H']) {
    let subs; try { ({ subs } = font.glyph(letter)); } catch { continue; } if (!subs?.length) continue;
    const y = -(font.xHeight || font.capHeight * 0.7) * 0.5, cuts = []; for (const p of flatten(subs, 0.5)) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[1] < y !== b[1] < y) cuts.push([a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]); });
    cuts.sort((a, b) => a[0] - b[0]); let turns = 0, from = 0; for (const [x, d] of cuts) { if (!turns) from = x; turns += d; if (!turns && x > from) return { stem: (x - from) / font.unitsPerEm, letter }; }
  }
  throw new Error('This font has no l, I or H to measure.');
}

/** Reads a font file and measures it. A variable font is set to the weight, and to the text size where it has one. */
export function measureFont(buffer, { weight, size = 16 } = {}) {
  const buf = unwrap(buffer), first = openFont(buf), axis = (tag) => first.axes?.find((a) => a.tag === tag), w = axis('wght'), o = axis('opsz'), inside = (a, v) => Math.max(a.min, Math.min(a.max, v)), axes = { ...(w && weight ? { wght: inside(w, weight) } : {}), ...(o ? { opsz: inside(o, size) } : {}) }, font = Object.keys(axes).length ? openFont(buf, { axes }) : first, own = w ? axes.wght ?? w.start : heavy(font.name);
  return { name: first.family || first.name, cap: font.capHeight / font.unitsPerEm, ...stemOf(font), weight: own, off: !w && weight && own !== weight ? own : null, how: 'measured' };
}
const heavy = (name = '') => { const n = name.toLowerCase(); return /thin|hairline/.test(n) ? 100 : /(extra|ultra) ?light/.test(n) ? 200 : /light/.test(n) ? 300 : /medium/.test(n) ? 500 : /(semi|demi) ?bold/.test(n) ? 600 : /(extra|ultra) ?bold/.test(n) ? 800 : /black|heavy/.test(n) ? 900 : /bold/.test(n) ? 700 : 400; };

const at = (stem, weight) => { const w = Object.keys(stem).map(Number).sort((a, b) => a - b); if (stem[weight]) return { stem: stem[weight], exact: true }; const hi = w.find((v) => v > weight), lo = w.filter((v) => v < weight).at(-1); if (!hi || !lo) return { near: hi || lo }; return { stem: stem[lo] + ((stem[hi] - stem[lo]) * (weight - lo)) / (hi - lo), between: [lo, hi] }; };
/** A typeface and a weight in the table. how: measured, declared, worked out, or estimate (the middle of its kind). */
export function lookUp(stems, face, weight = 400) {
  const key = plain(face), known = stems.like[key] || face, f = stems.faces.find((x) => plain(x.name) === plain(known));
  if (!f) return null; const got = at(f.stem, weight), base = { name: f.name, kind: f.kind, cap: f.cap, weight, asked: plain(known) === key ? null : face };
  if (got.stem) return { ...base, stem: got.stem, how: got.between ? 'worked out' : f.how, between: got.between };
  return { ...base, stem: f.stem[got.near] * (middle(stems, weight) / middle(stems, got.near)), how: 'estimate', near: got.near }; // as much heavier as the others get
}
const every = (stems, weight) => stems.faces.filter((x) => x.kind === 'sans').map((x) => at(x.stem, weight).stem).filter(Boolean).sort((a, b) => a - b), part = (v, p) => v[Math.round(p * (v.length - 1))];
function middle(stems, weight) { const w = Math.max(300, Math.min(700, weight)), m = part(every(stems, w), 0.5); return w === weight ? m : m * (1 + (weight - w) * 0.0015); }
/** For a typeface nobody has measured: the middle of the table, and how far the table spreads. */
export function guess(stems, weight = 400) { const v = every(stems, Math.max(300, Math.min(700, weight))), k = middle(stems, weight) / part(v, 0.5); return { stem: part(v, 0.5) * k, low: part(v, 0.1) * k, high: part(v, 0.9) * k, cap: 0.71, how: 'estimate', weight }; }

/* ── Fonts on this machine ── */

const FOLDERS = { win32: () => [join(process.env.WINDIR || 'C:/Windows', 'Fonts'), join(process.env.LOCALAPPDATA || join(homedir(), 'AppData/Local'), 'Microsoft/Windows/Fonts')], darwin: () => ['/System/Library/Fonts', '/Library/Fonts', join(homedir(), 'Library/Fonts')], linux: () => ['/usr/share/fonts', '/usr/local/share/fonts', join(homedir(), '.fonts'), join(homedir(), '.local/share/fonts')] };
const APPLE = /^(sf pro( text| display)?|san francisco|apple system|system ui|\.sf ns)$/; // the system face of a Mac has a private name
/** Names and weight of each font in a file, from a few small reads. */
function labels(file) {
  const fd = openSync(file, 'r'), get = (o, n) => { const b = Buffer.alloc(n); readSync(fd, b, 0, n, o); return b; };
  try {
    const head = get(0, 12), many = head.toString('latin1', 0, 4) === 'ttcf', starts = many ? Array.from({ length: Math.min(40, head.readUInt32BE(8)) }, (_, i) => get(12 + i * 4, 4).readUInt32BE(0)) : [0];
    return starts.map((start) => {
      const n = get(start + 4, 2).readUInt16BE(0); if (!n || n > 80) return null; const dir = get(start + 12, n * 16), find = (t) => { for (let i = 0; i < n; i++) if (dir.toString('latin1', i * 16, i * 16 + 4) === t) return [dir.readUInt32BE(i * 16 + 8), dir.readUInt32BE(i * 16 + 12)]; }, name = find('name'), os2 = find('OS/2'); if (!name || !os2) return null;
      const t = get(name[0], Math.min(name[1], 60000)), text = t.readUInt16BE(4), names = {}; for (let i = 0; i < t.readUInt16BE(2); i++) { const r = 6 + i * 12; if (r + 12 > t.length) break; const pf = t.readUInt16BE(r), id = t.readUInt16BE(r + 6); if (![1, 4, 16].includes(id)) continue; const o = text + t.readUInt16BE(r + 10), b = t.subarray(o, o + t.readUInt16BE(r + 8)); const s = pf === 1 ? b.toString('latin1') : Buffer.from(b.subarray(0, b.length & ~1)).swap16().toString('utf16le'); (names[id] ||= new Set()).add(plain(s)); }
      const o = get(os2[0], 64); return { file, start, families: [...(names[16] || []), ...(names[1] || []), ...(names[4] || [])], weight: o.readUInt16BE(4), slanted: !!(o.readUInt16BE(62) & 1), moves: !!find('fvar') };
    }).filter(Boolean);
  } catch { return []; } finally { closeSync(fd); }
}
/** The font file on this machine that comes nearest: { read(), file, weight } or null. */
export function installed(face, weight = 400, { folders = (FOLDERS[process.platform] || FOLDERS.linux)() } = {}) {
  const want = plain(face), first = plain(want.split(' ')[0]), files = []; const walk = (d, deep) => { let list; try { list = readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of list) { const p = join(d, e.name); if (e.isDirectory()) { if (deep < 4) walk(p, deep + 1); } else if (/\.(ttf|otf|ttc|otc)$/i.test(e.name)) files.push(p); } }; folders.filter(existsSync).forEach((d) => walk(d, 0));
  if (process.platform === 'darwin' && APPLE.test(want)) { const f = files.find((p) => /SFNS\.ttf$/i.test(p)); if (f) return { file: f, weight, read: () => readFileSync(f) }; }
  const likely = files.filter((p) => plain(p.split(/[\\/]/).at(-1)).replace(/ /g, '').startsWith(first.slice(0, 3))), look = (list) => list.flatMap(labels).filter((x) => !x.slanted && x.families.includes(want)); let hits = look(likely); if (!hits.length) hits = look(files.filter((p) => !likely.includes(p))); if (!hits.length) return null;
  hits.sort((a, b) => b.moves - a.moves || Math.abs(a.weight - weight) - Math.abs(b.weight - weight)); const h = hits[0];
  return { file: h.file, weight: h.moves ? weight : h.weight, read: () => { const b = readFileSync(h.file); if (h.start) b.writeUInt32BE(h.start, 12); return b; } }; // openFont takes the first font of a collection, so make ours the first
}

/* ── The answer ── */

/** Size, line, gap and place. `icon` fixes the size of the icon; otherwise it is the usual size nearest to 1.25 × the text. */
export function plan({ stem, cap = 0.71, size, icon }) {
  const want = size * 1.25, px = icon || SIZES.reduce((a, b) => (Math.abs(Math.log(b / want)) < Math.abs(Math.log(a / want)) - 1e-9 ? b : a)), line = stem * size, gap = Math.max(4, Math.round((size * 0.4) / 2) * 2);
  return { text: size, icon: px, upright: line, stroke: { 24: (line * 24) / px, 20: (line * 20) / px, 16: (line * 16) / px, own: line }, gap, lift: (cap * size - px) / 2, cap };
}
const r = (v, d = 2) => String(+v.toFixed(d));
/** CSS in parts of the text size, so it follows the text. */
export const css = (p, { live = true } = {}) => ['.icon {', `  width: ${r(p.icon / p.text, 3)}em; height: ${r(p.icon / p.text, 3)}em;   /* ${p.icon}px beside ${p.text}px text */`, ...(live ? [`  stroke-width: ${r(p.stroke[24])};   /* for a viewBox of 24: ${r(p.upright)}px on screen, like the letters */`] : []), `  vertical-align: ${r(p.lift / p.text, 3)}em;   /* its middle on the middle of the capitals */`, `  margin-inline-end: ${r(p.gap / p.text, 3)}em;   /* ${p.gap}px */`, '}'].join('\n');

/** Published sets, nearest first: how thick they are at this size against the letters. */
export function fits(sets, p) {
  return sets.flatMap((s) => { if (!s.drawn.length) return []; if (s.live) return [{ id: s.id, name: s.name, live: true, off: 0 }]; const at = s.drawn.filter((d) => d[1] === p.icon), rows = (at.length ? at : s.drawn.filter((d) => d[1] === s.drawn[0][1])).map(([style, grid, w]) => { const px = (w * p.icon) / grid; return { id: s.id, name: s.name, style, px, off: px / p.upright - 1 }; }); return [rows.sort((a, b) => Math.abs(Math.log1p(a.off)) - Math.abs(Math.log1p(b.off)))[0]]; }).sort((a, b) => (b.live ? 1 : 0) - (a.live ? 1 : 0) || Math.abs(a.off) - Math.abs(b.off));
}
