/**
 * second-nature · icons/woff2.mjs
 *
 * A web project often holds its typeface as WOFF2 and nothing else. This unwraps one to a plain font in memory, so that
 * openFont() in logo/font.mjs can measure it. Hinting is dropped: nothing here draws on screen, and the result is not a
 * file to keep or pass on. Written from the W3C WOFF 2.0 recommendation, https://www.w3.org/TR/WOFF2/
 *
 *   unwrap(buffer)     a TrueType or OpenType buffer; any other font comes back as it was
 *
 * Exports: unwrap. Importing runs nothing.
 */
import { brotliDecompressSync } from 'node:zlib';

const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.match(/.{4}(?= |$)/g);
const short = (v) => { const b = Buffer.alloc(2); b.writeInt16BE(v); return b; };
const word = (v) => { const b = Buffer.alloc(2); b.writeUInt16BE(v); return b; };

/** Reads one stream from front to back. */
class Stream {
  constructor(b) { this.b = b; this.o = 0; }
  u8() { return this.b[this.o++]; }
  i16() { this.o += 2; return this.b.readInt16BE(this.o - 2); }
  take(n) { this.o += n; return this.b.subarray(this.o - n, this.o); }
  /** The packed numbers of the format: one to three bytes, and seven bits at a time. */
  u255() { const c = this.u8(); return c === 253 ? this.u8() * 256 + this.u8() : c === 255 ? this.u8() + 253 : c === 254 ? this.u8() + 506 : c; }
  base128() { let v = 0; for (let i = 0; i < 5; i++) { const c = this.u8(); v = v * 128 + (c & 127); if (!(c & 128)) return v; } throw new Error('This WOFF2 file is damaged.'); }
}

/** One step from point to point: a flag that says how many bytes follow and which bits belong to x and to y. */
function step(flag, s) {
  const f = flag & 127, way = (bit, v) => (bit & 1 ? v : -v);
  if (f < 10) return [0, way(f, ((f & 14) << 7) + s.u8())]; if (f < 20) return [way(f, (((f - 10) & 14) << 7) + s.u8()), 0];
  if (f < 84) { const q = f - 20, b = s.u8(); return [way(f, 1 + (q & 48) + (b >> 4)), way(f >> 1, 1 + ((q & 12) << 2) + (b & 15))]; }
  if (f < 120) { const q = f - 84, x = s.u8(), y = s.u8(); return [way(f, 1 + (Math.floor(q / 12) << 8) + x), way(f >> 1, 1 + (((q % 12) >> 2) << 8) + y)]; }
  if (f < 124) { const a = s.u8(), b = s.u8(), c = s.u8(); return [way(f, (a << 4) + (b >> 4)), way(f >> 1, ((b & 15) << 8) + c)]; }
  const x = s.u8() * 256 + s.u8(), y = s.u8() * 256 + s.u8(); return [way(f, x), way(f >> 1, y)];
}

/** The outlines are stored as seven streams. Put them back as one record a glyph, and an index. */
function outlines(b) {
  const n = b.readUInt16BE(4), sizes = [0, 1, 2, 3, 4, 5].map((i) => b.readUInt32BE(8 + i * 4)); let at = 36; const [contours, points, flags, glyph, composite, boxes] = sizes.map((v) => { const s = new Stream(b.subarray(at, at + v)); at += v; return s; });
  const has = boxes.take(4 * ((n + 31) >> 5)), out = [], index = [0]; let size = 0; const add = (bits) => { const g = Buffer.concat(bits), full = g.length % 4 ? Buffer.concat([g, Buffer.alloc(4 - (g.length % 4))]) : g; out.push(full); size += full.length; };
  for (let i = 0; i < n; i++) {
    const count = contours.i16(), box = has[i >> 3] & (128 >> (i & 7)) ? boxes.take(8) : null;
    if (count < 0) { const parts = []; let more = true, hints = false; while (more) { const head = composite.take(4), f = head.readUInt16BE(0); parts.push(head, composite.take((f & 1 ? 4 : 2) + (f & 8 ? 2 : f & 64 ? 4 : f & 128 ? 8 : 0))); more = !!(f & 32); hints ||= !!(f & 256); } if (hints) { glyph.u255(); for (let k = 0; k < parts.length; k += 2) { const f = Buffer.from(parts[k]); f.writeUInt16BE(f.readUInt16BE(0) & ~256, 0); parts[k] = f; } } add([short(-1), box || Buffer.alloc(8), ...parts]); }
    else if (count > 0) {
      const ends = []; let total = 0; for (let k = 0; k < count; k++) { total += points.u255(); ends.push(total - 1); } const xs = [], ys = [], on = Buffer.alloc(total); let x = 0, y = 0, u = 0, v = 0, box0 = [Infinity, Infinity, -Infinity, -Infinity];
      for (let k = 0; k < total; k++) { const f = flags.u8(), [dx, dy] = step(f, glyph); on[k] = f & 128 ? 0 : 1; xs.push(short(dx)); ys.push(short(dy)); u += dx; v += dy; box0 = [Math.min(box0[0], u), Math.min(box0[1], v), Math.max(box0[2], u), Math.max(box0[3], v)]; } x = glyph.u255(); y = x; // the length of the hints, which stay in their own stream
      add([short(count), box || Buffer.concat(box0.map(short)), ...ends.map(word), word(0), on, ...xs, ...ys]);
    }
    index.push(size);
  }
  const loca = Buffer.alloc(index.length * 4); index.forEach((v, i) => loca.writeUInt32BE(v, i * 4)); return { glyf: Buffer.concat(out), loca };
}

export function unwrap(buf) {
  if (buf.toString('latin1', 0, 4) !== 'wOF2') return buf; if (buf.toString('latin1', 4, 8) === 'ttcf') throw new Error('This WOFF2 file holds several fonts. Give one of them as .ttf or .otf.');
  const n = buf.readUInt16BE(12), packed = buf.readUInt32BE(20), s = new Stream(buf); s.o = 48; const list = [];
  for (let i = 0; i < n; i++) { const f = s.u8(), tag = (f & 63) === 63 ? s.take(4).toString('latin1') : TAGS[f & 63], how = f >> 6, size = s.base128(), changed = tag === 'glyf' || tag === 'loca' ? how !== 3 : how !== 0; list.push({ tag, changed, size: changed ? s.base128() : size }); }
  const data = brotliDecompressSync(buf.subarray(s.o, s.o + packed)), T = {}; let at = 0; for (const t of list) { T[t.tag] = data.subarray(at, at + t.size); at += t.size; t.data = T[t.tag]; }
  if (list.some((t) => t.tag === 'glyf' && t.changed)) { Object.assign(T, outlines(T.glyf)); const head = Buffer.from(T.head); head.writeInt16BE(1, 50); T.head = head; }
  const m = list.find((t) => t.tag === 'hmtx'); if (m?.changed) { // side bearings left out: only the widths are used here
    const wide = T.hhea.readUInt16BE(34), glyphs = T.maxp.readUInt16BE(4), f = m.data[0], full = Buffer.alloc(wide * 4 + (glyphs - wide) * 2); let o = 1; for (let i = 0; i < wide; i++, o += 2) m.data.copy(full, i * 4, o, o + 2); if (!(f & 1)) for (let i = 0; i < wide; i++, o += 2) m.data.copy(full, i * 4 + 2, o, o + 2); if (!(f & 2)) m.data.copy(full, wide * 4, o); T.hmtx = full;
  }
  const tags = Object.keys(T).sort(), head = Buffer.alloc(12 + tags.length * 16); buf.copy(head, 0, 4, 8); head.writeUInt16BE(tags.length, 4); let o = head.length; const body = []; tags.forEach((t, i) => { const d = T[t], p = 12 + i * 16; head.write(t, p, 'latin1'); head.writeUInt32BE(o, p + 8); head.writeUInt32BE(d.length, p + 12); body.push(d, Buffer.alloc((4 - (d.length % 4)) % 4)); o += d.length + ((4 - (d.length % 4)) % 4); }); return Buffer.concat([head, ...body]);
}
