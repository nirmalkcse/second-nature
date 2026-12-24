/**
 * second-nature · game/store.mjs
 *
 * The pictures a game store asks for, held against a folder of files.
 *
 *   header(buffer)               → { format, width, height, alpha } of a PNG, JPEG, WebP, GIF or ICO, read from its first bytes
 *   fits(picture, file)          → true when the size is one the store takes
 *   sortFiles(store, files)      → { rows: [{ picture, files, near }], stray }
 *   judgeFiles(store, sorted)    → findings about what is missing, wrongly sized, too heavy, or of the wrong kind
 *   shrunk(image, [w, h])        → { name, at, extra }: the largest lettering, and how high it is at that small size
 *   judgePicture(picture, image) → findings about what is on it
 *
 * file is { name, width, height, alpha, format, bytes }. store is a row of "stores" in assets/game-screens.json.
 * It sees shapes of lettering, not words: it cannot tell a subtitle from a slogan, nor a real screenshot from concept art.
 * Exports: header, fits, sortFiles, judgeFiles, shrunk, judgePicture, LEAST. Importing runs nothing.
 */
import { lettering } from '../eye/lettering.mjs';
import { fit, resize } from '../eye/raster.mjs';

/** Capitals need 7 rows of pixels to keep their shapes: the grid of a dot letter is 5 × 7 (convention). */
export const LEAST = 7;

export function header(b) {
  if (b.length > 26 && b.readUInt32BE(0) === 0x89504e47) { let clear = false; for (let i = 8; i + 8 <= b.length;) { const n = b.readUInt32BE(i), type = b.toString('latin1', i + 4, i + 8); if (type === 'tRNS') clear = true; if (type === 'IDAT' || type === 'IEND') break; i += n + 12; } return { format: 'png', width: b.readUInt32BE(16), height: b.readUInt32BE(20), alpha: b[25] === 4 || b[25] === 6 || clear }; }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) { for (let i = 2; i + 9 < b.length;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m === 0xff) { i++; continue; } if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { format: 'jpg', height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7), alpha: false }; if (m === 0x01 || (m >= 0xd0 && m <= 0xd9)) { i += 2; continue; } i += 2 + b.readUInt16BE(i + 2); } return null; }
  if (b.length > 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') { const kind = b.toString('latin1', 12, 16); if (kind === 'VP8X') return { format: 'webp', width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3), alpha: Boolean(b[20] & 16) }; if (kind === 'VP8 ') return { format: 'webp', width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff, alpha: false }; const n = b.readUInt32LE(21); return { format: 'webp', width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1, alpha: Boolean((n >> 28) & 1) }; }
  if (b.length > 10 && b.toString('latin1', 0, 3) === 'GIF') return { format: 'gif', width: b.readUInt16LE(6), height: b.readUInt16LE(8), alpha: false };
  if (b.length > 8 && b.readUInt32LE(0) === 0x00010000) return { format: 'ico', width: b[6] || 256, height: b[7] || 256, alpha: true };
  return null;
}

const exact = (p, f) => p.sizes.some(([w, h]) => (f.width === w && f.height === h) || (p.turn && f.width === h && f.height === w));
export function fits(p, f) {
  if (exact(p, f)) return true; const l = p.loose; if (!l) return false; const long = Math.max(f.width, f.height), short = Math.min(f.width, f.height);
  if (l.edge) return (f.width === l.edge[0] && f.height <= l.edge[1]) || (f.height === l.edge[1] && f.width <= l.edge[0]);
  if (l.side && (short < l.side[0] || long > l.side[1])) return false;
  if (l.longest && long / short > l.longest) return false;
  if (l.least && (f.width < l.least[0] || f.height < l.least[1])) return false;
  return !(l.shape && Math.abs(f.width / f.height / l.shape - 1) > 0.01);
}

const words = (s) => s.toLowerCase().replace(/\.[a-z0-9]+$/, '').split(/[^a-z]+/).filter((w) => w.length > 2 && !['art', 'the', 'and', 'app', 'png', 'jpg'].includes(w)).map((w) => w.replace(/s$/, ''));
/** How well a file name speaks for a picture: 0 to 1. */
const called = (p, f) => { const want = new Set([...words(p.id), ...words(p.name)]), got = new Set(words(f.name)); let n = 0; for (const w of want) if (got.has(w) || [...got].some((g) => g.length > 3 && (g.includes(w) || w.includes(g)))) n++; return want.size ? n / want.size : 0; };

export function sortFiles(store, files) {
  const rows = store.pictures.map((picture) => ({ picture, files: [], near: [] })), used = new Set();
  // The right size first; when two pictures share a size, the name decides, and with no name to go by both take it.
  for (const f of files) { const right = rows.filter((r) => exact(r.picture, f)), loose = rows.filter((r) => fits(r.picture, f)), pool = right.length ? right : loose.filter((r) => called(r.picture, f) > 0 || r.picture.id === 'screenshot'); if (!pool.length) continue; const best = Math.max(...pool.map((r) => called(r.picture, f))); if (!right.length && best === 0 && rows.some((r) => called(r.picture, f) > 0)) continue; for (const r of pool) if (best === 0 || called(r.picture, f) === best) r.files.push(f); used.add(f); }
  // Two pictures of one size may be one file: a header serves the store page and the library.
  for (const r of rows) if (!r.files.length) { const twin = rows.find((q) => q !== r && q.files.length && q.picture.sizes.some(([w, h]) => r.picture.sizes.some(([a, b]) => a === w && b === h)) && q.picture.only === r.picture.only); if (twin && !(r.picture.count || twin.picture.count)) { r.files.push(twin.files[0]); r.shared = true; } }
  // What is left: named for a picture, or of its shape.
  for (const f of files) { if (used.has(f)) continue; const by = rows.filter((r) => !r.files.length || r.picture.count).map((r) => ({ r, name: called(r.picture, f), shape: Math.min(...r.picture.sizes.map(([w, h]) => Math.abs(f.width / f.height / (w / h) - 1))) })).map((c) => ({ ...c, score: c.name + (c.shape < 0.03 ? 0.4 : 0) })).filter((c) => c.name >= 0.3 || c.shape < 0.03).sort((a, b) => b.score - a.score)[0]; if (by) { by.r.near.push(f); used.add(f); } }
  return { rows, stray: files.filter((f) => !used.has(f)) };
}

const size = (s) => s.join(' × '), sizes = (p) => p.sizes.slice(0, 3).map(size).join(' or ');
export function judgeFiles(store, { rows }) {
  const out = []; for (const { picture: p, files, near } of rows) {
    const say = (level, id, says, fix, file = null) => out.push({ level, id, picture: p.id, file, says, fix });
    for (const f of near) say(p.need === 'yes' ? 'fix' : 'note', 'wrong-size', `${f.name} is ${f.width} × ${f.height}; ${p.name.toLowerCase()} is ${sizes(p)}.`, f.width * 2 === p.sizes[0][0] || f.width < p.sizes[0][0] ? 'Draw or export it at that size; do not enlarge the small one.' : 'Export it at that size.', f.name);
    if (!files.length && !near.length && p.need === 'yes') say('fix', 'missing', `Missing: ${p.name}, ${sizes(p)}.`, p.note || 'Add it.');
    if (files.length && p.count) { const [least, most] = p.count; if (files.length < least) say('fix', 'too-few', `${files.length} of at least ${least} ${p.name.toLowerCase()}.`, `Add ${least - files.length}.`); if (most && files.length > most) say('fix', 'too-many', `${files.length} ${p.name.toLowerCase()}; ${most} at most.`, 'Keep the strongest.'); }
    for (const f of files) {
      if (p.formats && !p.formats.includes(f.format)) say('fix', 'format', `${f.name} is ${f.format.toUpperCase()}; ${p.name.toLowerCase()} is taken as ${p.formats.join(' or ').toUpperCase()}.`, 'Export it again in that format.', f.name);
      if (p.alpha === 'yes' && !f.alpha) say('fix', 'needs-alpha', `${f.name} has no transparency: it will sit on the page as a box.`, 'Export the name alone, on nothing.', f.name);
      if (p.alpha === 'no' && f.alpha && (!p.formats || p.formats.includes(f.format))) say('fix', 'no-alpha', `${f.name} carries transparency, which this place does not take.`, 'Flatten it on its ground.', f.name);
      if (p.maxKB && f.bytes > p.maxKB * 1024) say('fix', 'heavy', `${f.name} is ${Math.round(f.bytes / 1024)} KB; ${p.maxKB} KB is the most.`, 'Fewer colours, or a flatter ground.', f.name);
    }
  }
  return out;
}

/** The picture at one width, its rim carried outwards, so that letters near the edge do not grow into a frame. */
function mounted(image, width) {
  const k = Math.min(1, width / image.width, 1400 / image.height), im = k < 1 ? resize(image, Math.max(8, image.width * k), Math.max(8, image.height * k)) : image, side = Math.max(640, Math.ceil(Math.max(im.width, im.height) * 1.04)), out = { width: side, height: side, data: new Uint8ClampedArray(side * side * 4) }, x0 = (side - im.width) >> 1, y0 = (side - im.height) >> 1;
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const p = (Math.min(im.height - 1, Math.max(0, y - y0)) * im.width + Math.min(im.width - 1, Math.max(0, x - x0))) * 4, o = (y * side + x) * 4, f = im.data[p + 3] / 255; for (let c = 0; c < 3; c++) out.data[o + c] = im.data[p + c] * f + 255 * (1 - f); out.data[o + 3] = 255; }
  return { image: out, k: im.width / image.width, x0, y0 };
}
/** Large letters: patches of one colour, alike in height, side by side on one line. Finds drawn and stacked names that are too big to pass for a line of type. */
function letters(image) {
  const k = Math.min(1, 360 / image.width, 420 / image.height), im = k < 1 ? resize(image, image.width * k, image.height * k) : image, { width: w, height: h, data: d } = im, seen = new Uint8Array(w * h), bits = [], step = (a, b) => Math.max(Math.abs(d[a] - d[b]), Math.abs(d[a + 1] - d[b + 1]), Math.abs(d[a + 2] - d[b + 2]), Math.abs(d[a + 3] - d[b + 3]));
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || d[s * 4 + 3] < 128) continue; const todo = [s], sum = [0, 0, 0]; seen[s] = 1; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    while (todo.length) { const i = todo.pop(), x = i % w, y = (i - x) / w; n++; for (let c = 0; c < 3; c++) sum[c] += d[i * 4 + c]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !seen[j] && step(i * 4, j * 4) < 14) { seen[j] = 1; todo.push(j); } }
    const W = x1 - x0 + 1, H = y1 - y0 + 1, full = n / (W * H); if (H >= Math.max(5, h * 0.05) && H < h * 0.92 && W > H * 0.12 && W < H * 1.9 && full > 0.2 && full < 0.97) bits.push({ x: x0, y: y0, w: W, h: H, rgb: sum.map((v) => v / n) });
  }
  const rows = []; for (const b of bits.sort((a, c) => a.x - c.x)) { const r = rows.find((q) => { const e = q.at(-1); return b.x - (e.x + e.w) < b.h * 0.6 && b.x > e.x + e.w * 0.5 && Math.min(b.h, e.h) > Math.max(b.h, e.h) * 0.8 && Math.abs(b.y + b.h - e.y - e.h) < b.h * 0.15 && Math.hypot(...b.rgb.map((v, i) => v - e.rgb[i])) < 60; }); if (r) r.push(b); else rows.push([b]); }
  const u = image.width / w; return rows.filter((r) => r.length >= 3).map((r) => { const x = r[0].x, y = Math.min(...r.map((b) => b.y)), W = r.at(-1).x + r.at(-1).w - x, H = Math.max(...r.map((b) => b.y + b.h)) - y; return { x: Math.round(x * u), y: Math.round(y * u), w: Math.round(W * u), h: Math.round(H * u), ratio: 4.5, letters: r.length }; });
}
/** Lines of lettering in the picture's own pixels. A name that fills the picture only looks like a line of type once it is small, so it is sought at two sizes, and then letter by letter. */
export function linesOf(picture) {
  const image = fit(picture, 1400), up = picture.width / image.width; let found = []; const share = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  for (const width of [1400, 380]) {
    if (width === 380 && image.width < 500) continue; const m = mounted(image, width);
    for (const l of lettering(m.image).lines) {
      const o = { x: Math.round((l.x - m.x0) / m.k), y: Math.round((l.y - m.y0) / m.k), w: Math.round(l.w / m.k), h: Math.round(l.h / m.k), ratio: l.ratio }; if (o.ratio < 1.6 || o.w > image.width * 1.01 || o.x + o.w < 0 || o.y + o.h < 0 || o.x > image.width || o.y > image.height) continue;
      if (found.some((q) => share(q, o) > q.w * q.h * 0.4 && q.h > o.h * 0.6)) continue; // already seen, more finely
      found = found.filter((q) => share(q, o) < q.w * q.h * 0.6); found.push(o); // scraps inside a large letter give way to the word
    }
  }
  for (const o of letters(image)) if (!found.some((q) => share(q, o) > o.w * o.h * 0.5)) { found = found.filter((q) => share(q, o) < q.w * q.h * 0.6); found.push(o); }
  return found.sort((a, b) => b.h - a.h).map((l) => (up === 1 ? l : { ...l, x: Math.round(l.x * up), y: Math.round(l.y * up), w: Math.round(l.w * up), h: Math.round(l.h * up) }));
}

export function shrunk(image, [w, h], lines = linesOf(image)) {
  const k = Math.min(w / image.width, h / image.height), name = lines[0] || null;
  return { name, at: name ? Math.round(name.h * k * 10) / 10 : null, extra: name ? lines.filter((l) => l.h < name.h * 0.4 && l.w > l.h * 4) : [] };
}

export function judgePicture(p, image, file) {
  const out = [], lines = linesOf(image), say = (level, id, says, fix) => out.push({ level, id, picture: p.id, file, says, fix }), least = p.seen?.length ? p.seen.reduce((a, b) => (b[0] < a[0] ? b : a)) : null;
  if (p.only === 'none') { const real = lines.filter((l) => l.h > image.height * 0.02 && l.w > l.h * 2.5 && l.ratio >= 2 && (l.letters || 9) > 3); if (real.length) say('fix', 'words', `${file} seems to carry lettering (${real[0].w} × ${real[0].h} px at ${real[0].x}, ${real[0].y}); this place takes none.`, 'Take the words off: the name goes in its own picture.'); return out; }
  if (p.only !== 'name') return out;
  if (!lines.length) { say('note', 'no-name', `No name found on ${file}. Very wide-set, drawn or stacked names are missed.`, `Look at it${least ? ` at ${size(least)}` : ''} yourself.`); return out; }
  if (least && p.id !== 'icon') { const s = shrunk(image, least, lines), want = Math.ceil((LEAST * image.width) / least[0]); if (s.at < LEAST) say('fix', 'unreadable', `On ${file} the largest lettering is ${s.name.h} px high: ${s.at} px at ${size(least)}, where it is seen most.`, `At least ${want} px here, so that ${LEAST} px are left (convention). Better still, fill the picture with the name.`); else if (s.extra.length) say('note', 'extra-words', `${file} has ${s.extra.length} smaller ${s.extra.length === 1 ? 'line' : 'lines'} besides the name: ${(s.extra[0].h * (least[0] / image.width)).toFixed(1)} px high at ${size(least)}.`, 'Only the official subtitle may stay. If it is that, let it go at this size.'); }
  if (p.top && lines[0].y + lines[0].h > image.height * p.top) say('fix', 'too-low', `The name on ${file} reaches ${Math.round(((lines[0].y + lines[0].h) / image.height) * 100)}% down; it belongs in the top two thirds.`, 'Move it up: the store lays its own words over the foot.');
  return out;
}
