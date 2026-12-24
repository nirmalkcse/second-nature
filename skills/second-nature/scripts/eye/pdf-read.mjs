/**
 * second-nature · eye/pdf-read.mjs
 *
 * Reads what a PDF says about itself, with nothing to install: pages and their boxes, fonts and whether they
 * are embedded, pictures and the resolution they are really printed at, colours, line widths, where the words
 * stand, tags, language, title, links, forms and output intents. pdf.mjs turns these facts into findings.
 *
 *   readPDF(buffer) → facts     throws code EPDF, with a plain message, for anything that cannot be read
 *   openPDF(buffer) → file      the objects themselves: file.get(ref), file.data(stream), file.trailer, file.how
 *   Name, Ref, Op, Lexer        the values a PDF is made of, and the reader of them; textOf(bytes) decodes a text string
 *
 * It follows the file's own object table (classic, stream or both), and looks for the objects one by one when
 * that table is damaged; facts.how says which. It runs nothing inside the file. It is a reader of structure, not
 * a renderer: text drawn as outlines looks to it like any other drawing, and patterns are not looked into.
 * Lengths are in points unless a name says mm. Page positions are x and y from the bottom left, before rotation.
 */
import zlib from 'node:zlib';

const fail = (message) => Object.assign(new Error(message), { code: 'EPDF' });
const WHITE = new Set([0, 9, 10, 12, 13, 32]), STOP = new Set([...WHITE, ...Buffer.from('()<>[]{}/%')]);
export class Name { constructor(v) { this.name = v; } }
export class Ref { constructor(n, gen = 0) { this.num = n; this.gen = gen; } }
export class Op { constructor(v) { this.op = v; } }
const nameOf = (v) => (v instanceof Name ? v.name : undefined);
const isDict = (v) => !!v && v.constructor === Object;

/** Reads PDF values one after another from a buffer. In a content stream, words that are not values come back as operators. */
export class Lexer {
  constructor(b, at = 0, content = false) { this.b = b; this.i = at; this.content = content; }
  space() { const { b } = this; for (;;) { while (WHITE.has(b[this.i])) this.i++; if (b[this.i] !== 37) return; while (this.i < b.length && b[this.i] !== 10 && b[this.i] !== 13) this.i++; } }
  word() { const s = this.i; while (this.i < this.b.length && !STOP.has(this.b[this.i])) this.i++; return this.b.toString('latin1', s, this.i); }
  next(depth = 0) {
    this.space(); const { b } = this, c = b[this.i];
    if (c === undefined) return undefined;
    if (depth > 200) throw fail('The PDF is damaged: its lists are nested without end.');
    if (c === 47) { this.i++; return new Name(this.word().replace(/#([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))); }
    if (c === 40) return this.text();
    if (c === 60 && b[this.i + 1] === 60) {
      this.i += 2; const d = {};
      for (;;) { this.space(); if (b[this.i] === undefined) return d; if (b[this.i] === 62) { this.i += 2; return d; } const k = this.next(depth + 1); if (!(k instanceof Name)) { if (k === undefined) return d; continue; } d[k.name] = this.next(depth + 1); }
    }
    if (c === 60) { const e = b.indexOf(62, this.i), h = b.toString('latin1', this.i + 1, e < 0 ? b.length : e).replace(/[^0-9a-f]/gi, ''); this.i = e < 0 ? b.length : e + 1; return Buffer.from(h.length % 2 ? `${h}0` : h, 'hex'); }
    if (c === 91) { this.i++; const a = []; for (;;) { this.space(); if (b[this.i] === undefined) return a; if (b[this.i] === 93) { this.i++; return a; } a.push(this.next(depth + 1)); } }
    if (c === 93 || c === 62 || c === 41 || c === 123 || c === 125) { this.i++; return new Op(String.fromCharCode(c)); }
    const w = this.word();
    if (/^[+-]?(\d+\.?\d*|\.\d+)/.test(w)) {
      if (!this.content && /^\d+$/.test(w)) { const m = /^\s+(\d+)\s+R(?![A-Za-z0-9])/.exec(b.toString('latin1', this.i, this.i + 24)); if (m) { this.i += m[0].length; return new Ref(Number(w), Number(m[1])); } }
      return parseFloat(w);
    }
    return w === 'true' ? true : w === 'false' ? false : w === 'null' ? null : new Op(w);
  }
  text() {
    const { b } = this, out = []; let deep = 1; this.i++;
    for (; this.i < b.length; this.i++) {
      const c = b[this.i];
      if (c === 92) {
        const n = b[++this.i], map = { 110: 10, 114: 13, 116: 9, 98: 8, 102: 12 };
        if (n >= 48 && n <= 55) { let v = 0, k = 0; while (k < 3 && b[this.i] >= 48 && b[this.i] <= 55) { v = v * 8 + b[this.i++] - 48; k++; } this.i--; out.push(v & 255); } else if (n === 13) { if (b[this.i + 1] === 10) this.i++; } else if (n !== 10 && n !== undefined) out.push(map[n] ?? n);
        continue;
      }
      if (c === 40) deep++; else if (c === 41 && --deep === 0) { this.i++; break; }
      out.push(c);
    }
    return Buffer.from(out);
  }
}

/** What the bytes 128 to 158 mean in a text string without a mark. */
const DOC = [...'•†‡…\u2014–ƒ⁄‹›−‰„“”‘’‚™ﬁﬂŁŒŠŸŽıłœšž'];
const utf16 = (v) => Buffer.from(v.subarray(0, v.length & ~1)).swap16().toString('utf16le');
/** A text string: UTF-16 with its mark (either byte order), UTF-8 with its mark, else PDFDocEncoding. Undefined for anything else. */
export const textOf = (v) => {
  if (!Buffer.isBuffer(v)) return undefined;
  if (v[0] === 0xfe && v[1] === 0xff) return utf16(v.subarray(2)).replace(/\u001b[^\u001b]*\u001b/g, '');
  if (v[0] === 0xff && v[1] === 0xfe) return v.toString('utf16le', 2);
  if (v[0] === 0xef && v[1] === 0xbb && v[2] === 0xbf) return v.toString('utf8', 3);
  return [...v].map((c) => DOC[c - 128] ?? (c === 160 ? '€' : String.fromCharCode(c))).join('');
};

/** Undo the PNG or TIFF row predictors that object tables and pictures are packed with. */
function unpredict(data, parms) {
  const kind = parms?.Predictor || 1; if (kind < 2) return data;
  const colours = parms.Colors || 1, bits = parms.BitsPerComponent || 8, bpp = Math.max(1, (colours * bits) >> 3), line = Math.ceil((colours * bits * (parms.Columns || 1)) / 8);
  if (kind === 2) { if (bits !== 8) return data; const out = Buffer.from(data); for (let i = 0; i < out.length; i++) if (i % line >= bpp) out[i] = (out[i] + out[i - bpp]) & 255; return out; }
  const rows = Math.ceil(data.length / (line + 1)), out = Buffer.alloc(rows * line);
  for (let y = 0; y < rows; y++) {
    const f = data[y * (line + 1)];
    for (let i = 0; i < line; i++) {
      const a = i >= bpp ? out[y * line + i - bpp] : 0, u = y ? out[(y - 1) * line + i] : 0, c = y && i >= bpp ? out[(y - 1) * line + i - bpp] : 0; let add = 0;
      if (f === 1) add = a; else if (f === 2) add = u; else if (f === 3) add = (a + u) >> 1; else if (f === 4) { const p = a + u - c, x = Math.abs(p - a), v = Math.abs(p - u), w = Math.abs(p - c); add = x <= v && x <= w ? a : v <= w ? u : c; }
      out[y * line + i] = ((data[y * (line + 1) + 1 + i] || 0) + add) & 255;
    }
  }
  return out;
}

function ascii85(b) {
  const out = []; let n = 0, v = 0;
  for (const c of b) {
    if (c === 126) break; if (c === 122 && !n) { out.push(0, 0, 0, 0); continue; } if (c < 33 || c > 117) continue;
    v = v * 85 + c - 33; if (++n === 5) { out.push((v / 2 ** 24) & 255, (v >> 16) & 255, (v >> 8) & 255, v & 255); n = v = 0; }
  }
  if (n > 1) { for (let i = n; i < 5; i++) v = v * 85 + 84; out.push(...[(v / 2 ** 24) & 255, (v >> 16) & 255, (v >> 8) & 255].slice(0, n - 1)); }
  return Buffer.from(out);
}
function runLength(b) { const out = []; for (let i = 0; i < b.length && b[i] !== 128;) { const n = b[i++]; if (n < 128) { for (let k = 0; k <= n && i < b.length; k++) out.push(b[i++]); } else { for (let k = 0; k < 257 - n; k++) out.push(b[i]); i++; } } return Buffer.from(out); }
function lzw(b, early = 1) {
  const out = []; let words = [], size = 9, hold = 0, bits = 0, last = null; const reset = () => { words = Array.from({ length: 256 }, (_, i) => [i]); words.push(null, null); size = 9; last = null; }; reset();
  for (const byte of b) {
    hold = ((hold << 8) | byte) & 0xffffff; bits += 8; if (bits < size) continue;
    const code = (hold >> (bits - size)) & ((1 << size) - 1); bits -= size;
    if (code === 257) break; if (code === 256) { reset(); continue; }
    const now = words[code] || (last && [...last, last[0]]); if (!now) break;
    for (const c of now) out.push(c); if (last) words.push([...last, now[0]]); last = now;
    if (words.length + early >= 2048) size = 12; else if (words.length + early >= 1024) size = 11; else if (words.length + early >= 512) size = 10;
  }
  return Buffer.from(out);
}

class File {
  constructor(b) {
    this.b = b; this.at = new Map(); this.memo = new Map(); this.packs = new Map(); this.trailer = {};
    this.how = { table: null, repaired: null, linearised: false, hybrid: false, packed: false, updates: 0, startxref: null, base: 0 };
    this.src = b.toString('latin1'); this.how.base = this.src.indexOf('%PDF-');
    this.how.linearised = /\/Linearized\b/.test(this.src.slice(this.how.base, this.how.base + 2048));
    try { this.chain(); } catch (e) { this.how.repaired = e.code === 'EPDF' ? e.message : 'its object table does not hold together'; }
    if (!this.how.repaired && !isDict(this.get(this.trailer.Root))) this.how.repaired = 'its table does not lead to a catalogue';
    if (this.how.repaired && !this.trailer.Encrypt) this.search();
    if (this.trailer.Encrypt) throw fail('The PDF is encrypted, so its inside cannot be read. Save a copy without a password or permissions and use that.');
    this.how.packed = [...this.at.values()].some((e) => e.pack);
  }
  /** Follow the file's own table from the end of the file back to its first version. The newest copy of an object wins. */
  chain() {
    const { src, b, at, how } = this, base = how.base, tail = src.lastIndexOf('startxref'), start = tail < 0 ? null : /^startxref\s+(\d+)/.exec(src.slice(tail, tail + 40));
    if (!start) throw fail('it is cut short: there is no pointer to its object table');
    how.startxref = Number(start[1]); const seen = new Set(), todo = [how.startxref];
    const stream = (where) => {
      const head = /^\s*(\d+)\s+(\d+)\s+obj\b/.exec(src.slice(where, where + 40)); if (!head) throw fail('its object table is not where the file says it is');
      const o = this.value(where + head[0].length), data = this.data(o), W = o?.dict?.W; if (!data || !Array.isArray(W)) throw fail('its object table cannot be unpacked');
      const index = Array.isArray(o.dict.Index) ? o.dict.Index : [0, o.dict.Size || 0], n = (i, w, or) => { if (!w) return or; let v = 0; for (let k = 0; k < w; k++) v = v * 256 + (data[i + k] ?? 0); return v; }; let p = 0;
      for (let s = 0; s + 1 < index.length; s += 2) for (let k = 0; k < index[s + 1] && p < data.length; k++, p += W[0] + W[1] + W[2]) {
        const num = index[s] + k, kind = n(p, W[0], 1), x = n(p + W[0], W[1], 0), y = n(p + W[0] + W[1], W[2], 0);
        if (!at.has(num)) at.set(num, kind === 1 ? { at: x + base, gen: y } : kind === 2 ? { pack: x, index: y, gen: 0 } : { free: true });
      }
      return o.dict;
    };
    while (todo.length) {
      const said = todo.shift(); if (seen.has(said)) continue; seen.add(said); how.updates++;
      let where = said + base; while (WHITE.has(b[where])) where++; let dict;
      if (src.startsWith('xref', where)) {
        const lex = new Lexer(b, where + 4), freed = []; how.table ??= 'classic';
        for (;;) {
          lex.space(); if (src.startsWith('trailer', lex.i)) { lex.i += 7; break; }
          const from = lex.next(), count = lex.next(); if (typeof from !== 'number' || typeof count !== 'number') throw fail('its object table is damaged');
          for (let k = 0; k < count; k++) { const off = lex.next(), gen = lex.next(), use = lex.next()?.op; if (typeof off !== 'number' || (use !== 'n' && use !== 'f')) throw fail('its object table is damaged'); if (use === 'f') freed.push(from + k); else if (!at.has(from + k)) at.set(from + k, { at: off + base, gen }); }
        }
        dict = lex.next(); if (!isDict(dict)) throw fail('its object table has no end');
        if (typeof dict.XRefStm === 'number') { how.hybrid = true; stream(dict.XRefStm + base); } // objects an old reader is told are free
        for (const num of freed) if (!at.has(num)) at.set(num, { free: true });
      } else { dict = stream(where); how.table ??= 'stream'; }
      for (const k of ['Root', 'Info', 'Encrypt', 'ID', 'Size']) if (dict[k] !== undefined && this.trailer[k] === undefined) this.trailer[k] = dict[k];
      if (typeof dict.Prev === 'number') todo.push(dict.Prev);
    }
    if (how.linearised) how.updates = Math.max(1, how.updates - 1);
    for (const [num, e] of at) if (e.at !== undefined) { const m = /^\s*(\d+)\s+\d+\s+obj\b/.exec(src.slice(e.at, e.at + 40)); if (!m || Number(m[1]) !== num) throw fail('its object table points to the wrong places'); e.at += m[0].length; }
  }
  /** Look for the objects themselves, for a file whose table is damaged. The last copy of a number wins, as in an edited file. */
  search() {
    const { b, src, at } = this; at.clear(); this.memo.clear(); this.packs.clear(); this.trailer = {}; const packs = [];
    for (const m of src.matchAll(/(?:^|[\s>])(\d{1,10})\s+(\d{1,5})\s+obj\b/g)) at.set(Number(m[1]), { at: m.index + m[0].length, gen: Number(m[2]), from: m.index });
    for (const m of src.matchAll(/trailer\s*<</g)) { const d = new Lexer(b, m.index + 7).next(); if (isDict(d)) Object.assign(this.trailer, d); }
    for (const [num, e] of [...at]) {
      if (!/\/(XRef|ObjStm)\b/.test(src.slice(e.at, e.at + 400))) continue;
      const o = this.get(new Ref(num)), kind = nameOf(o?.dict?.Type);
      if (kind === 'XRef') { for (const k of ['Root', 'Info', 'Encrypt', 'ID']) if (o.dict[k] !== undefined) this.trailer[k] = o.dict[k]; } else if (kind === 'ObjStm') packs.push([num, e.from]);
    }
    if (this.trailer.Encrypt) return;
    for (const [num, from] of packs) for (const [i, [inner]] of this.pack(num).entries()) if (!(at.get(inner)?.from > from)) { at.set(inner, { pack: num, index: i, gen: 0, from }); this.memo.delete(inner); }
  }
  /** The objects packed in a stream: [number, value] in order. */
  pack(num) {
    if (!this.packs.has(num)) {
      const list = []; this.packs.set(num, list); const o = this.get(new Ref(num)), data = this.data(o);
      if (data) { const lex = new Lexer(data), n = this.get(o.dict.N) || 0, first = this.get(o.dict.First) || 0, where = []; for (let i = 0; i < n; i++) { const a = lex.next(), off = lex.next(); if (typeof a !== 'number' || typeof off !== 'number') break; where.push([a, off]); } for (const [a, off] of where) list.push([a, new Lexer(data, first + off).next()]); }
    }
    return this.packs.get(num);
  }
  /** One value at a place in the file. A stream comes back as { dict, start, end }. */
  value(at, hops = 0) {
    const lex = new Lexer(this.b, at), value = lex.next(); if (!isDict(value)) return value;
    lex.space(); if (this.src.slice(lex.i, lex.i + 6) !== 'stream') return value;
    let s = lex.i + 6; if (this.b[s] === 13) s++; if (this.b[s] === 10) s++;
    const said = value.Length instanceof Ref ? this.get(value.Length, hops + 1) : value.Length; let e = s + (typeof said === 'number' ? said : -1);
    if (typeof said !== 'number' || !/^\s*endstream/.test(this.src.slice(e, e + 14))) { e = this.src.indexOf('endstream', s); if (e < 0) e = this.b.length; }
    return { dict: value, start: s, end: e };
  }
  /** Follow references until there is a value. */
  get(v, hops = 0) {
    if (!(v instanceof Ref) || hops > 20) return v instanceof Ref ? undefined : v;
    if (this.memo.has(v.num)) return this.get(this.memo.get(v.num), hops + 1);
    const e = this.at.get(v.num); if (!e || e.free) return undefined;
    let value; if (e.pack !== undefined) { const list = this.pack(e.pack), hit = list[e.index]?.[0] === v.num ? list[e.index] : list.find((x) => x[0] === v.num); value = hit?.[1]; } else value = this.value(e.at, hops);
    this.memo.set(v.num, value); return this.get(value, hops + 1);
  }
  /** The bytes of a stream with the lossless filters undone; null when it is a picture codec or damaged. */
  data(s) {
    if (!s?.dict) return null;
    let out = this.b.subarray(s.start, s.end); const list = [this.get(s.dict.Filter)].flat().filter(Boolean).map((f) => nameOf(this.get(f))), parms = [this.get(s.dict.DecodeParms)].flat().map((p) => this.get(p));
    for (const [i, f] of list.entries()) {
      if (f === 'FlateDecode' || f === 'Fl') { try { out = zlib.inflateSync(out, { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: 1 << 29 }); } catch { return null; } } else if (f === 'LZWDecode' || f === 'LZW') out = lzw(out, parms[i]?.EarlyChange ?? 1);
      else if (f === 'ASCIIHexDecode' || f === 'AHx') { const h = out.toString('latin1').split('>')[0].replace(/[^0-9a-f]/gi, ''); out = Buffer.from(h.length % 2 ? `${h}0` : h, 'hex'); } else if (f === 'ASCII85Decode' || f === 'A85') out = ascii85(out); else if (f === 'RunLengthDecode' || f === 'RL') out = runLength(out);
      else return null;
      out = unpredict(out, parms[i]);
    }
    return out;
  }
}

/** Open a PDF as objects. Throws code EPDF when it is not one, is encrypted, or holds nothing readable. */
export function openPDF(buffer) {
  const b = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  if (!b.subarray(0, 1024).includes('%PDF-')) throw fail(b.length ? 'Not a PDF: it does not begin like one.' : 'The file is empty.');
  const f = new File(b); let root = f.get(f.trailer.Root);
  if (!isDict(root) || !root.Pages) { const num = [...f.at.keys()].find((n) => { const o = f.get(new Ref(n)); return nameOf(o?.Type) === 'Catalog' && o.Pages; }); if (num !== undefined) { root = f.get(new Ref(num)); f.trailer.Root = new Ref(num, f.at.get(num).gen); } }
  if (!isDict(root) || !root.Pages) throw fail('The PDF has no catalogue of pages: it is cut short or damaged. Export it again.');
  f.root = root; return f;
}

const mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];
const MM = 25.4 / 72, mm = (v) => Math.round(v * MM * 100) / 100, r1 = (v) => Math.round(v * 10) / 10;
const EVERYWHERE = [-1e9, -1e9, 1e9, 1e9], meet = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
const around = (m, [x0, y0, x1, y1]) => { const xs = [], ys = []; for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { xs.push(m[0] * x + m[2] * y + m[4]); ys.push(m[1] * x + m[3] * y + m[5]); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const family = (space) => (/CMYK/.test(space) ? 'cmyk' : /RGB|Lab/.test(space) ? 'rgb' : /gr[ae]y/i.test(space) ? 'grey' : /^(Spot|DeviceN|Separation)/.test(space) ? 'spot' : 'other');
const isWhite = ({ space, v }) => { const k = family(space); return !!v?.length && (k === 'cmyk' || k === 'spot' ? v.every((n) => n <= 0.005) : (k === 'rgb' || k === 'grey') && v.every((n) => n >= 0.995)); };

/** A ToUnicode table: code → text. */
function unicodes(bytes) {
  const map = new Map(), lex = new Lexer(bytes, 0, true), code = (v) => (Buffer.isBuffer(v) && v.length ? v.readUIntBE(0, Math.min(4, v.length)) : -1); let args = [];
  for (let v; (v = lex.next()) !== undefined;) {
    if (!(v instanceof Op)) { args.push(v); continue; }
    if (v.op === 'endbfchar') for (let i = 0; i + 1 < args.length; i += 2) if (Buffer.isBuffer(args[i + 1])) map.set(code(args[i]), utf16(args[i + 1]));
    if (v.op === 'endbfrange') for (let i = 0; i + 2 < args.length; i += 3) {
      const lo = code(args[i]), hi = Math.min(code(args[i + 1]), lo + 65535), to = args[i + 2];
      for (let c = lo; c <= hi; c++) if (Array.isArray(to)) { if (Buffer.isBuffer(to[c - lo])) map.set(c, utf16(to[c - lo])); } else if (Buffer.isBuffer(to) && to.length > 1) { const d = Buffer.from(to); d.writeUInt16BE((d.readUInt16BE(d.length - 2) + c - lo) & 0xffff, d.length - 2); map.set(c, utf16(d)); }
    }
    args = [];
  }
  return map;
}
const GLYPHS = { space: ' ', fi: 'fi', fl: 'fl', hyphen: '-', period: '.', comma: ',', colon: ':', quoteright: '’', quoteleft: '‘', endash: '–', emdash: '\u2014', zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' };

/** Read a PDF into facts. Anything that goes wrong inside a damaged file comes back as one plain EPDF error. */
export function readPDF(buffer) {
  try { return read(openPDF(buffer)); } catch (e) { if (e.code === 'EPDF') throw e; throw fail('The PDF could not be read to its end: it is damaged. Open it in a PDF viewer, save a new copy and use that.'); }
}

function read(f) {
  const { b, root } = f, g = (v) => f.get(v), num = (v, or = 0) => { v = g(v); return typeof v === 'number' && Number.isFinite(v) ? v : or; };
  const info = isDict(g(f.trailer.Info)) ? g(f.trailer.Info) : {}, meta = g(root.Metadata), xmp = meta?.dict ? (f.data(meta) || Buffer.alloc(0)).toString('utf8') : '';
  const pages = [], fonts = new Map(), fontMemo = new Map(), pictures = [], spaces = new Map(), smallest = [], runs = [], pageNum = new Map();
  const spaceName = (v, deep = 0) => {
    v = g(v); if (v instanceof Name) return ({ G: 'DeviceGray', RGB: 'DeviceRGB', CMYK: 'DeviceCMYK' })[v.name] || v.name;
    if (!Array.isArray(v) || deep > 4) return 'unknown';
    const kind = nameOf(g(v[0]));
    if (kind === 'ICCBased') return `ICC ${({ 1: 'grey', 3: 'RGB', 4: 'CMYK' })[g(g(v[1])?.dict?.N)] || ''}`.trim();
    if (kind === 'Separation') return `Spot ${nameOf(g(v[1]))}`; if (kind === 'Indexed') return spaceName(v[1], deep + 1);
    return kind || 'unknown';
  };

  /** A font as it is used: its fact, how wide each code is, and what each code says. */
  const fontOf = (v) => {
    const key = v instanceof Ref ? v.num : v; if (fontMemo.has(key)) return fontMemo.get(key);
    const d = g(v); if (!isDict(d)) return null;
    const kind = nameOf(g(d.Subtype)), wide = kind === 'Type0', inner = wide ? g(g(d.DescendantFonts)?.[0]) : d, base = nameOf(g(d.BaseFont)) || nameOf(g(inner?.BaseFont)) || (kind === 'Type3' ? 'Type 3 (drawn)' : 'unnamed'), desc = g(inner?.FontDescriptor);
    const embedded = kind === 'Type3' || !!(desc && (desc.FontFile || desc.FontFile2 || desc.FontFile3)), said = `${base}|${embedded}`, table = g(d.ToUnicode), map = table?.dict ? unicodes(f.data(table) || Buffer.alloc(0)) : null, enc = g(d.Encoding), encName = nameOf(enc) || nameOf(g(enc?.BaseEncoding)) || '';
    if (!fonts.has(said)) fonts.set(said, { name: base.replace(/^[A-Z]{6}\+/, ''), subset: /^[A-Z]{6}\+/.test(base), embedded, kind, unicode: !!map?.size || (wide ? !!encName && !/^Identity/.test(encName) : !!enc || (!embedded && !(num(desc?.Flags) & 4))), chars: 0, page: null, bytes: num(g(desc?.FontFile || desc?.FontFile2 || desc?.FontFile3)?.dict?.Length) });
    const widths = new Map(), first = num(d.FirstChar), usual = wide ? num(inner?.DW, 1000) : num(desc?.MissingWidth, 500);
    if (wide) { const w = g(inner?.W) || []; for (let i = 0; i < w.length;) { const from = num(w[i]), next = g(w[i + 1]); if (Array.isArray(next)) { next.forEach((x, k) => widths.set(from + k, num(x))); i += 2; } else { for (let c = from; c <= Math.min(num(next), from + 65535); c++) widths.set(c, num(w[i + 2])); i += 3; } } } else (g(d.Widths) || []).forEach?.((x, k) => widths.set(first + k, num(x)));
    const swap = new Map(); if (!wide && isDict(enc) && Array.isArray(g(enc.Differences))) { let c = 0; for (const x of g(enc.Differences)) { const y = g(x); if (typeof y === 'number') c = y; else { const n = nameOf(y) || ''; swap.set(c++, GLYPHS[n] ?? (n.length === 1 ? n : /^uni[0-9A-F]{4}/.test(n) ? String.fromCharCode(parseInt(n.slice(3, 7), 16)) : '\ufffd')); } } }
    const plain = new TextDecoder(encName === 'MacRomanEncoding' ? 'macintosh' : 'windows-1252'), scale = kind === 'Type3' ? Math.abs(num(g(d.FontMatrix)?.[0], 0.001)) : 0.001;
    const font = { fact: fonts.get(said), wide, width: (c) => (widths.get(c) ?? usual) * scale, says: (c) => map?.get(c) ?? (wide ? '\ufffd' : swap.get(c) ?? plain.decode(Uint8Array.of(c))) };
    fontMemo.set(key, font); return font;
  };

  /** Walk one drawing: a page, or a form placed on it. */
  const draw = (bytes, res, start, page, deep, outer) => {
    const lex = new Lexer(bytes, 0, true), stack = [], marks = outer.marks ? [...outer.marks] : []; let args = [], ops = 0, path = null, cutNext = false, tm = [1, 0, 0, 1, 0, 0], line = tm;
    let s = { fill: { space: 'DeviceGray', v: [0] }, pen: { space: 'DeviceGray', v: [0] }, lw: 1, fa: 1, sa: 1, font: null, size: 0, tc: 0, tw: 0, tz: 1, tl: 0, rise: 0, tr: 0, ...outer.state, ctm: start, clip: outer.clip };
    const from = (k) => g(res?.[k]) || {}, fontsHere = from('Font'), things = from('XObject'), csHere = from('ColorSpace'), gsHere = from('ExtGState'), props = from('Properties');
    const nums = (n) => args.slice(-n).map((x) => (typeof x === 'number' ? x : 0)), mark = () => { for (let i = marks.length; i--;) { if (marks[i].art) return { art: true }; if (marks[i].id !== undefined) return { id: marks[i].id }; } return marks.some((m) => m.form) ? { id: null } : {}; };
    const used = (space) => { spaces.set(space, (spaces.get(space) || 0) + 1); page.colours[space] = (page.colours[space] || 0) + 1; };
    /** Something has been put on the page: note its colour and whether it reaches the cut. */
    const paint = (box, ink, thing) => {
      const q = meet(box, s.clip); if (q[2] < q[0] || q[3] < q[1]) return;
      if (ink) { if (isWhite(ink)) return; used(ink.space); if (family(ink.space) === 'cmyk') { const sum = ink.v.reduce((a, x) => a + x, 0) * 100; if (sum > page.ink) page.ink = Math.round(sum); } }
      page.paints++; if (page.tagged && thing !== 'text' && !('art' in mark()) && !('id' in mark())) page.loose.art++;
      const c = page.cut, inside = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0) > 1; if (thing === 'text') return;
      for (const [side, touches, over, along] of [['left', q[0] <= c[0] + 1 && q[2] > c[0] + 1, c[0] - q[0], inside(q[1], q[3], c[1], c[3])], ['right', q[2] >= c[2] - 1 && q[0] < c[2] - 1, q[2] - c[2], inside(q[1], q[3], c[1], c[3])], ['bottom', q[1] <= c[1] + 1 && q[3] > c[1] + 1, c[1] - q[1], inside(q[0], q[2], c[0], c[2])], ['top', q[3] >= c[3] - 1 && q[1] < c[3] - 1, q[3] - c[3], inside(q[0], q[2], c[0], c[2])]]) if (touches && along) page.reach[side] = Math.min(page.reach[side] ?? Infinity, mm(Math.max(0, over)));
    };
    const thin = (w, long) => { if (long < 4) return; if (page.thinnest === null || w < page.thinnest) page.thinnest = Math.round(w * 1000) / 1000; if (w < 0.245) page.thin++; };
    const drawn = (fill, stroke) => {
      if (path) {
        const [x0, y0, x1, y1] = path, w = x1 - x0, h = y1 - y0;
        if (fill && s.fa > 0.02) { paint(path, s.fill); if (!isWhite(s.fill) && Math.min(w, h) < 0.5 && Math.max(w, h) > 8) thin(Math.min(w, h), Math.max(w, h)); }
        if (stroke && s.sa > 0.02) { const t = s.lw * Math.sqrt(Math.abs(s.ctm[0] * s.ctm[3] - s.ctm[1] * s.ctm[2])); paint([x0 - t / 2, y0 - t / 2, x1 + t / 2, y1 + t / 2], s.pen); if (!isWhite(s.pen)) thin(t, Math.max(w, h)); }
        if (cutNext) s.clip = meet(s.clip, path);
      }
      path = null; cutNext = false;
    };
    const point = (...p) => { for (let i = 0; i < p.length; i += 2) { const x = s.ctm[0] * p[i] + s.ctm[2] * p[i + 1] + s.ctm[4], y = s.ctm[1] * p[i] + s.ctm[3] * p[i + 1] + s.ctm[5]; path = path ? [Math.min(path[0], x), Math.min(path[1], y), Math.max(path[2], x), Math.max(path[3], y)] : [x, y, x, y]; } };
    const show = (list) => {
      const { font, size } = s; if (!font) return;
      const m = mul([size * s.tz, 0, 0, size, 0, s.rise], mul(tm, s.ctm)), pt = Math.hypot(m[2], m[3]); let text = '', n = 0, x = 0;
      for (const v of list) {
        if (typeof v === 'number') { x -= (v / 1000) * size * s.tz; if (v < -180 && text && !/\s$/.test(text)) text += ' '; continue; }
        if (!Buffer.isBuffer(v)) continue;
        for (let i = 0; i + (font.wide ? 1 : 0) < v.length; i += font.wide ? 2 : 1) { const c = font.wide ? v.readUInt16BE(i) : v[i]; text += font.says(c); n++; x += (font.width(c) * size + s.tc + (!font.wide && c === 32 ? s.tw : 0)) * s.tz; }
      }
      const end = mul([1, 0, 0, 1, x, 0], tm), far = mul(end, s.ctm), here = mark(); tm = end; if (!n) return;
      if (s.tr === 3 || s.tr === 7) { page.hidden += n; if (runs.length < 3e5) runs.push({ page: page.number, x: m[4], y: m[5], x2: far[4], y2: far[5], pt, text, id: here.id, unseen: true }); return; }
      const box = [Math.min(m[4], far[4]), Math.min(m[5], far[5]), Math.max(m[4], far[4]), Math.max(m[5], far[5]) + pt * 0.7], q = meet(box, s.clip); if (q[2] < q[0] || q[3] < q[1]) return; // cut away, so never seen
      const ink = s.tr === 1 ? s.pen : s.fill, blank = !text.trim(); page.chars += n; font.fact.chars += n; font.fact.page ??= page.number;
      if (pt > 0.1 && !blank) smallest.push([pt, n, page.number]);
      if (page.tagged && !here.art && !('id' in here) && !blank) { page.loose.chars += n; }
      if (!blank && (s.tr === 1 ? s.sa : s.fa) > 0.02) { paint(box, ink, 'text'); if (family(ink.space) === 'cmyk' && pt < 12 && !page.mixed && ink.v[3] > 0.5 && ink.v.slice(0, 3).some((k) => k > 0.05)) page.mixed = { pt: r1(pt), text: text.trim().slice(0, 40) }; }
      if (runs.length < 3e5) runs.push({ page: page.number, x: m[4], y: m[5], x2: far[4], y2: far[5], pt, text, id: here.id, loose: page.tagged && !here.art && !('id' in here) });
    };
    for (let v; ops < 3e6 && (v = lex.next()) !== undefined;) {
      if (!(v instanceof Op)) { args.push(v); if (args.length > 64) args.shift(); continue; }
      ops++; const last = args.at(-1), OP = v.op;
      switch (OP) {
        case 'q': if (stack.length < 500) stack.push({ ...s }); break;
        case 'Q': if (stack.length) s = stack.pop(); break;
        case 'cm': s.ctm = mul(nums(6), s.ctm); break;
        case 'w': s.lw = Math.abs(nums(1)[0]) || 0; break;
        case 'gs': { const d = g(gsHere[nameOf(last)]); if (!isDict(d)) break; if (d.LW !== undefined) s.lw = num(d.LW, 1); if (d.ca !== undefined) s.fa = num(d.ca, 1); if (d.CA !== undefined) s.sa = num(d.CA, 1); if (Array.isArray(g(d.Font))) { s.font = fontOf(g(d.Font)[0]); s.size = num(g(d.Font)[1]); } break; }
        case 'm': case 'l': point(...nums(2)); break;
        case 'c': point(...nums(6)); break; case 'v': case 'y': point(...nums(4)); break;
        case 're': { const [x, y, w, h] = nums(4); point(x, y, x + w, y, x, y + h, x + w, y + h); break; }
        case 'W': case 'W*': cutNext = true; break; case 'n': drawn(false, false); break;
        case 'f': case 'F': case 'f*': drawn(true, false); break; case 'S': case 's': drawn(false, true); break;
        case 'B': case 'B*': case 'b': case 'b*': drawn(true, true); break;
        case 'sh': if (s.fa > 0.02) { const space = spaceName((g(from('Shading')[nameOf(last)])?.dict || g(from('Shading')[nameOf(last)]))?.ColorSpace); used(space); paint(s.clip, null); } break;
        case 'BT': tm = line = [1, 0, 0, 1, 0, 0]; break;
        case 'Tm': tm = line = nums(6); break; case 'Td': tm = line = mul([1, 0, 0, 1, ...nums(2)], line); break;
        case 'TD': { const [x, y] = nums(2); s.tl = -y; tm = line = mul([1, 0, 0, 1, x, y], line); break; }
        case 'T*': tm = line = mul([1, 0, 0, 1, 0, -s.tl], line); break;
        case 'TL': s.tl = nums(1)[0]; break; case 'Tc': s.tc = nums(1)[0]; break; case 'Tw': s.tw = nums(1)[0]; break; case 'Tz': s.tz = nums(1)[0] / 100; break; case 'Ts': s.rise = nums(1)[0]; break; case 'Tr': s.tr = nums(1)[0]; break;
        case 'Tf': s.size = nums(1)[0]; s.font = fontOf(fontsHere[nameOf(args.at(-2))]); break;
        case 'Tj': show([last]); break; case 'TJ': show(Array.isArray(last) ? last : []); break;
        case '"': [s.tw, s.tc] = args.slice(-3, -1).map((x) => (typeof x === 'number' ? x : 0)); // falls through
        case "'": tm = line = mul([1, 0, 0, 1, 0, -s.tl], line); show([last]); break;
        case 'g': s.fill = { space: 'DeviceGray', v: nums(1) }; break; case 'G': s.pen = { space: 'DeviceGray', v: nums(1) }; break;
        case 'rg': s.fill = { space: 'DeviceRGB', v: nums(3) }; break; case 'RG': s.pen = { space: 'DeviceRGB', v: nums(3) }; break;
        case 'k': s.fill = { space: 'DeviceCMYK', v: nums(4) }; break; case 'K': s.pen = { space: 'DeviceCMYK', v: nums(4) }; break;
        case 'cs': case 'CS': { const space = spaceName(csHere[nameOf(last)] ?? last), v = family(space) === 'cmyk' ? [0, 0, 0, 1] : family(space) === 'spot' ? [1] : [0]; s[OP === 'CS' ? 'pen' : 'fill'] = { space, v }; break; }
        case 'sc': case 'scn': s.fill = { space: s.fill.space, v: args.filter((x) => typeof x === 'number') }; break;
        case 'SC': case 'SCN': s.pen = { space: s.pen.space, v: args.filter((x) => typeof x === 'number') }; break;
        case 'BMC': page.marked++; marks.push({ art: nameOf(last) === 'Artifact' }); break;
        case 'BDC': { page.marked++; const d = isDict(last) ? last : g(props[nameOf(last)]), id = deep ? undefined : g(d?.MCID); marks.push({ art: nameOf(args.at(-2)) === 'Artifact', id: typeof id === 'number' ? id : undefined, form: deep > 0 && d?.MCID !== undefined }); break; }
        case 'EMC': marks.pop(); break;
        case 'ID': { // a small picture inside the stream: step over its bytes
          let e = lex.i; do e = bytes.indexOf('EI', e + 1); while (e > 0 && !(WHITE.has(bytes[e - 1]) && (e + 2 >= bytes.length || STOP.has(bytes[e + 2])))); page.inline++; lex.i = e < 0 ? bytes.length : e + 2; paint(around(s.ctm, [0, 0, 1, 1]), null); break;
        }
        case 'Do': {
          const x = g(things[nameOf(last)]); if (!x?.dict) break; const kind = nameOf(g(x.dict.Subtype));
          if (kind === 'Image') {
            const w = num(x.dict.Width), h = num(x.dict.Height), pw = Math.hypot(s.ctm[0], s.ctm[1]) / 72, ph = Math.hypot(s.ctm[2], s.ctm[3]) / 72, stencil = g(x.dict.ImageMask) === true, box = around(s.ctm, [0, 0, 1, 1]);
            if (pw > 0 && ph > 0 && s.fa > 0.02) { paint(box, stencil ? s.fill : null); if (!stencil) { const cs = spaceName(x.dict.ColorSpace); used(cs); if (pictures.length < 5000) pictures.push({ page: page.number, w, h, mm: [mm(pw * 72), mm(ph * 72)], ppi: Math.round(Math.min(w / pw, h / ph)), space: cs, codec: [g(x.dict.Filter)].flat().map((n) => nameOf(g(n))).filter(Boolean).at(-1) || 'raw', bits: num(x.dict.BitsPerComponent, 8), bytes: x.end - x.start, share: Math.max(0, (Math.min(box[2], page.cut[2]) - Math.max(box[0], page.cut[0])) * (Math.min(box[3], page.cut[3]) - Math.max(box[1], page.cut[1]))) / ((page.cut[2] - page.cut[0]) * (page.cut[3] - page.cut[1]) || 1) }); } }
          } else if (kind === 'Form' && deep < 8) { const inner = f.data(x), m = g(x.dict.Matrix), at = Array.isArray(m) ? mul(m.map((n) => num(n)), s.ctm) : s.ctm, box = g(x.dict.BBox); if (inner) draw(inner, g(x.dict.Resources) || res, at, page, deep + 1, { marks, state: s, clip: Array.isArray(box) && box.length === 4 ? meet(s.clip, around(at, box.map((n) => num(n)))) : s.clip }); }
          break;
        }
        default:
      }
      args = [];
    }
  };

  const tree = g(root.StructTreeRoot), tagged = g(g(root.MarkInfo)?.Marked) === true && !!tree, linkList = [], fieldList = [];
  const visit = (node, inherited, seen) => {
    const d = g(node); if (!isDict(d) || seen.has(d) || pages.length > 5000) return; seen.add(d);
    const have = { ...inherited }; for (const k of ['MediaBox', 'CropBox', 'Rotate', 'Resources']) if (d[k] !== undefined) have[k] = d[k];
    if (d.Kids && nameOf(g(d.Type)) !== 'Page') { for (const k of g(d.Kids) || []) visit(k, have, seen); return; }
    const unit = num(d.UserUnit, 1) || 1, box = (v) => { const a = g(v)?.map?.(g); return Array.isArray(a) && a.length === 4 && a.every((n) => typeof n === 'number') ? [Math.min(a[0], a[2]) * unit, Math.min(a[1], a[3]) * unit, Math.max(a[0], a[2]) * unit, Math.max(a[1], a[3]) * unit] : null; };
    const media = box(have.MediaBox) || [0, 0, 612, 792], trim = box(d.TrimBox), bleed = box(d.BleedBox), crop = box(have.CropBox), turn = (((num(have.Rotate) || 0) % 360) + 360) % 360;
    const size = (r) => { const s = [mm(r[2] - r[0]), mm(r[3] - r[1])]; return turn % 180 ? s.reverse() : s; };
    const cut = trim || crop || media, out = bleed || crop || media;
    const page = { number: pages.length + 1, media: size(media), trim: size(cut), trimmed: !!trim, bleed: mm(Math.min(cut[0] - out[0], cut[1] - out[1], out[2] - cut[2], out[3] - cut[3])), bled: !!bleed, chars: 0, hidden: 0, marked: 0, inline: 0, tabs: nameOf(g(d.Tabs)), rotate: turn, cut, boxes: { media, crop, trim, bleed }, paints: 0, reach: {}, colours: {}, ink: 0, mixed: null, thinnest: null, thin: 0, loose: { chars: 0, text: [], art: 0 }, broken: false, num: node instanceof Ref ? node.num : null, tagged };
    pages.push(page); if (node instanceof Ref) pageNum.set(node.num, page.number);
    const streams = [g(d.Contents)].flat().map(g).filter((c) => c?.dict), parts = streams.map((c) => f.data(c)); page.broken = parts.includes(null) || (d.Contents !== undefined && !streams.length && !Array.isArray(g(d.Contents)));
    if (parts.some(Boolean)) draw(Buffer.concat(parts.filter(Boolean).flatMap((p) => [p, Buffer.from('\n')])), g(have.Resources), [unit, 0, 0, unit, 0, 0], page, 0, { clip: meet(EVERYWHERE, media) });
    const notes = g(d.Annots); for (const a of Array.isArray(notes) ? notes : []) {
      const n = g(a), kind = nameOf(g(n?.Subtype)), at = { page: page.number, num: a instanceof Ref ? a.num : null, rect: box(n?.Rect) };
      if (kind === 'Link') { const act = g(n.A), uri = textOf(g(act?.URI)); linkList.push({ ...at, uri: uri ?? null, dest: n.Dest ?? act?.D ?? null, says: (textOf(g(n.Contents)) || '').trim(), text: '' }); }
      if (kind === 'Widget') fieldList.push({ ...at, kind: nameOf(g(n.FT)) || nameOf(g(g(n.Parent)?.FT)) || '', name: textOf(g(n.T)) || textOf(g(g(n.Parent)?.T)) || '', says: textOf(g(n.TU)) || textOf(g(g(n.Parent)?.TU)) || '' });
    }
  };
  visit(root.Pages, {}, new Set());
  if (!pages.length) throw fail('The PDF has no pages that can be read. Export it again.');

  // The structure tree: which tags there are, what they hold, and in which order
  const words = new Map(); // "page|id" → { text, y, first }
  for (const r of runs) if (typeof r.id === 'number') {
    const k = `${r.page}|${r.id}`, was = words.get(k); if (!was) { words.set(k, { text: r.text, y: r.y, first: r, last: r }); continue; }
    was.text += `${Math.abs(was.y - r.y) > r.pt * 0.4 && !/\s$/.test(was.text) ? ' ' : ''}${r.text}`; was.y = r.y; was.last = r;
  }
  const roles = g(tree?.RoleMap) || {}, tags = new Map(), raws = new Map(), order = [], reading = [], heads = [], figures = [], tables = [], linkText = new Map(); let nodes = 0;
  let tail = null; const leaf = (page, id, up) => { // a new line or a clear gap is a space, though the file has none there
    reading.push(`${page}|${id}`); up.first(page, id); const w = words.get(`${page}|${id}`); if (!w) return '';
    const a = tail, z = w.first, space = a && a.up === up.home && !/\s$/.test(a.text) && !/^\s/.test(w.text) && (a.r.page !== z.page || Math.abs(a.r.y2 - z.y) > 0.4 * Math.min(a.r.pt, z.pt) || Math.abs(z.x - a.r.x2) > 0.2 * z.pt); tail = { r: w.last, text: w.text, up: up.home }; return (space ? ' ' : '') + w.text;
  };
  const climb = (v, deep, up) => { // returns the words inside
    if (v instanceof Ref && up.seen.has(v.num)) return ''; if (v instanceof Ref) up.seen.add(v.num);
    const n = g(v); if (n === undefined || n === null || deep > 400 || nodes > 3e5) return '';
    if (typeof n === 'number') return leaf(up.page, n, up);
    if (Array.isArray(n)) return n.map((k) => climb(k, deep + 1, up)).join('');
    if (!isDict(n)) return '';
    const kind = nameOf(g(n.Type)), page = n.Pg instanceof Ref ? pageNum.get(n.Pg.num) ?? up.page : up.page;
    if (kind === 'MCR') { if (n.Stm) return ''; return leaf(page, g(n.MCID), up); }
    if (kind === 'OBJR') { if (n.Obj instanceof Ref) up.objects.push(n.Obj.num); return ''; }
    const raw = nameOf(g(n.S)); if (!raw) return n.K === undefined ? '' : climb(n.K, deep + 1, up);
    nodes++; let t = raw; for (let i = 0; i < 5 && roles[t]; i++) t = nameOf(g(roles[t])) || t;
    tags.set(t, (tags.get(t) || 0) + 1); raws.set(raw, t);
    let where = null; const before = figures.length, own = { ...up, page, objects: [], first: (p, id) => { where ??= { page: p, id }; up.first(p, id); } }; if (/^(P|H\d?|TD|TH|LI|Caption|Link)$/.test(t)) own.home = n; own.table = t === 'Table' ? { page, rows: 0, heads: 0, cells: 0, text: '' } : up.table;
    if (own.table && t === 'TR') own.table.rows++; if (own.table && t === 'TH') own.table.heads++; if (own.table && t === 'TD') own.table.cells++;
    if (/^H[1-6]$/.test(t)) order.push(Number(t[1]));
    const text = n.K === undefined ? '' : climb(n.K, deep + 1, own), alt = (textOf(g(n.Alt)) || textOf(g(n.ActualText)) || '').trim(), at = where ? words.get(`${where.page}|${where.id}`)?.first : null;
    if (/^H[1-6]?$/.test(t)) heads.push({ level: Number(t[1]) || 1, text: text.replace(/\s+/g, ' ').trim(), page: where?.page ?? page, x: at?.x ?? null, y: at ? at.y + at.pt : null });
    if (t === 'Figure' || t === 'Formula') figures.push({ page: where?.page ?? page ?? null, alt, silent: !alt, holds: figures.length > before && figures.slice(before).some((x) => x.alt) });
    if (t === 'Table') { own.table.page = where?.page ?? page ?? null; own.table.text = text.replace(/\s+/g, ' ').trim().slice(0, 40); tables.push(own.table); }
    if (t === 'Link') for (const o of own.objects) linkText.set(o, text.replace(/\s+/g, ' ').trim() || alt); up.objects.push(...own.objects);
    return /^(P|H\d?|TD|TH|LI|Div|Caption)$/.test(t) && text ? `${text} ` : text;
  };
  if (tree) climb(tree.K, 0, { page: null, seen: new Set(), first: () => {}, objects: [], table: null });
  // What a link says on the page: by its tag, else by the words that stand inside its box
  for (const l of linkList) { l.text = linkText.get(l.num) ?? ''; if (!l.text && l.rect) { const [x0, y0, x1, y1] = l.rect; l.text = runs.filter((r) => r.page === l.page && (r.y + r.y2) / 2 >= y0 - 1 && r.y <= y1 && r.x < x1 - 1 && r.x2 > x0 + 1).map((r) => { const w = r.x2 - r.x || 1, a = Math.max(0, (x0 - r.x) / w), z = Math.min(1, (x1 - r.x) / w); return z - a > 0.85 ? r.text : r.text.slice(Math.round(a * r.text.length), Math.round(z * r.text.length)); }).join(' ').replace(/\s+/g, ' ').trim(); } }

  const named = new Map(), gather = (v, deep = 0) => { const d = g(v); if (!isDict(d) || deep > 30) return; const list = g(d.Names); if (Array.isArray(list)) for (let i = 0; i + 1 < list.length; i += 2) named.set(textOf(g(list[i])), list[i + 1]); for (const k of g(d.Kids) || []) gather(k, deep + 1); };
  gather(g(root.Names)?.Dests); for (const [k, v] of Object.entries(g(root.Dests) || {})) named.set(k, v);
  for (const l of linkList) { let d = g(l.dest); l.name = nameOf(d) ?? textOf(d) ?? null; if (d instanceof Name || Buffer.isBuffer(d)) d = g(named.get(nameOf(d) ?? textOf(d))); if (isDict(d)) d = g(d.D); const p = Array.isArray(d) ? d[0] : null; l.to = p instanceof Ref ? pageNum.get(p.num) ?? null : typeof p === 'number' ? p + 1 : null; l.inside = l.dest !== null; delete l.dest; }

  /** A point of a page as it is seen: x to the right and y down, in points from the top left of the turned page. */
  const seenAt = (page, x, y) => { const [x0, y0, x1, y1] = page.boxes.media; return ({ 0: [x - x0, y1 - y], 90: [y - y0, x - x0], 180: [x1 - x, y - y0], 270: [y1 - y, x1 - x] })[page.rotate] || [x - x0, y1 - y]; };
  // Where the tags send a reader back up the page, in the column they are already in
  const jumps = []; let was = null;
  for (const k of reading) {
    const r = words.get(k)?.first; if (!r || !words.get(k).text.trim()) continue; const page = pages[r.page - 1], [x, y] = seenAt(page, r.x, r.y), text = words.get(k).text.replace(/\s+/g, ' ').trim();
    if (was && was.page === r.page && was.y - y > 2.5 * Math.max(r.pt, was.pt) && x < was.x + 6 && !/[\u0590-\u08ff]/.test(text + was.text)) jumps.push({ page: r.page, from: was.text.slice(0, 40), to: text.slice(0, 40) });
    was = { page: r.page, x, y, pt: r.pt, text };
  }

  // The largest words on each page, and words that stand too near the cut
  for (const p of pages) { p.big = null; p.near = null; delete p.tagged; }
  const lines = []; // letters set one by one are read as the line they make
  for (const r of runs) {
    if (r.unseen) continue; const w = lines.at(-1), gap = w ? r.x - w.x2 : 0;
    if (w && w.page === r.page && w.loose === r.loose && w.y2 === r.y2 && Math.abs(w.y - r.y) < 0.5 && Math.abs(w.pt - r.pt) < 0.1 && gap > -r.pt && gap < r.pt * 1.5) { w.text += `${gap > r.pt * 0.2 && !/\s$/.test(w.text) && !/^\s/.test(r.text) ? ' ' : ''}${r.text}`; w.x2 = r.x2; } else lines.push({ ...r });
  }
  for (const r of lines) {
    if (r.loose && r.text.trim() && pages[r.page - 1].loose.text.length < 40) pages[r.page - 1].loose.text.push(r.text.trim());
    if (r.text.trim().length < 2) continue; const p = pages[r.page - 1], c = p.cut; if (!p.big || r.pt > p.big.pt + 0.05) p.big = { pt: r1(r.pt), text: r.text.trim().slice(0, 60) };
    const lo = [Math.min(r.x, r.x2), Math.min(r.y, r.y2)], hi = [Math.max(r.x, r.x2), Math.max(r.y, r.y2) + r.pt * 0.7]; if (hi[0] < c[0] || lo[0] > c[2] || hi[1] < c[1] || lo[1] > c[3]) continue; // printed outside the cut, such as a slug line
    const gap = mm(Math.min(lo[0] - c[0], lo[1] - c[1], c[2] - hi[0], c[3] - hi[1])); if (!p.near || gap < p.near.mm) p.near = { mm: gap, text: r.text.trim().slice(0, 40) };
  }

  const entity = (s) => s.replace(/&(#x?[0-9a-f]+|lt|gt|quot|apos|amp);/gi, (_, k) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[k.toLowerCase()] ?? String.fromCodePoint(Math.min(0x10ffff, k[1].toLowerCase() === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1))) || 32));
  const pick = (re) => { const m = re.exec(xmp); return m ? entity((m[1] || m[2] || '').trim()) : ''; }, view = g(root.ViewerPreferences), hold = smallest.sort((a, z) => a[0] - z[0]), chars = hold.reduce((n, s) => n + s[1], 0), said = (textOf(g(info.Title)) || '').trim(), names = g(root.Names), form = g(root.AcroForm);
  const at = (share) => { let sum = 0; for (const s of hold) { sum += s[1]; if (sum >= chars * share) return r1(s[0]); } return null; };
  const silent = figures.filter((x) => x.silent).length, intents = g(root.OutputIntents);
  return {
    bytes: b.length, version: nameOf(g(root.Version)) || /%PDF-(\d\.\d)/.exec(f.src.slice(f.how.base, f.how.base + 12))?.[1], producer: textOf(g(info.Producer)) || '', creator: textOf(g(info.Creator)) || '',
    title: pick(/<dc:title>[\s\S]*?<rdf:li[^>]*>([^<]*)</) || said, infoTitle: said, xmp: !!xmp, showsTitle: g(view?.DisplayDocTitle) === true, lang: textOf(g(root.Lang)) || '',
    pages, chars: pages.reduce((n, p) => n + p.chars, 0), text: { smallest: hold.length ? r1(hold[0][0]) : null, smallPage: hold[0]?.[2] ?? null, usual: at(0.5) }, fonts: [...fonts.values()].filter((x) => x.chars), pictures, colours: Object.fromEntries([...spaces].sort((x, y) => y[1] - x[1])),
    tagged, tree: !!tree, tags: Object.fromEntries([...tags].sort((x, y) => y[1] - x[1])), rawTags: Object.fromEntries(raws), headings: order, heads, figures: { total: figures.length, silent, list: figures }, tables, jumps,
    links: { total: linkList.length, unnamed: linkList.filter((l) => !l.says).length, list: linkList }, fields: { total: fieldList.length, unnamed: fieldList.filter((x) => !x.says).length, list: fieldList }, outline: !!g(root.Outlines)?.First,
    intents: (Array.isArray(intents) ? intents : []).map((o) => { const d = g(o); return { kind: nameOf(g(d?.S)) || '', profile: textOf(g(d?.OutputConditionIdentifier)) || textOf(g(d?.Info)) || '', channels: num(g(d?.DestOutputProfile)?.dict?.N, null) }; }),
    claims: { ua: pick(/pdfuaid:part(?:>|=")(\d)/), a: [pick(/pdfaid:part(?:>|=")(\d)/), pick(/pdfaid:conformance(?:>|=")(\w)/)].join(''), x: pick(/pdfxid?:GTS_PDFXVersion(?:>|=")([^<"]+)/) || textOf(g(info.GTS_PDFXVersion)) || '' },
    scripts: /\/JavaScript\b/.test(f.src) || !!g(names?.JavaScript) || nameOf(g(g(root.OpenAction)?.S)) === 'JavaScript', signed: !!(num(form?.SigFlags) & 1) || fieldList.some((x) => x.kind === 'Sig'), attached: !!g(names?.EmbeddedFiles), how: f.how,
  };
}
