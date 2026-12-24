/**
 * second-nature · eye/raster.mjs
 *
 * Pictures as numbers, with nothing to install: read and write PNG, resize, blur, convert to Lab,
 * and lay pictures out on one sheet. eye.mjs measures with it.
 *
 *   decodePNG(buffer)            → { width, height, data }   RGBA, 8 bits, any PNG the format allows
 *   encodePNG(image)             → Buffer
 *   resize(image, w, h)          → image      area average when shrinking, bilinear when growing; linear light
 *   crop(image, x, y, w, h)      → image
 *   blurPlane(plane, w, h, r)    → Float32Array   three box passes, close to a Gaussian of sigma r
 *   planes(image)                → { width, height, L, a, b, alpha }   CIE Lab, D65, over white where transparent
 *   sheet([[{ image, title }]])  → image      rows of pictures with a caption above each
 *   deltaE(lab1, lab2)           → CIEDE2000
 */
import zlib from 'node:zlib';

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
/** Adam7: first column, first row, column step, row step. */
const PASSES = [[0, 0, 8, 8], [4, 0, 8, 8], [0, 4, 4, 8], [2, 0, 4, 4], [0, 2, 2, 4], [1, 0, 2, 2], [0, 1, 1, 2]];

const fail = (message) => Object.assign(new Error(message), { code: 'EPICTURE' });

/** Undo the row filters of one pass, in place, and return the bytes without the filter column. */
function unfilter(raw, at, line, rows, bpp) {
  const out = Buffer.alloc(line * rows);
  for (let y = 0; y < rows; y++) {
    const kind = raw[at + y * (line + 1)], from = at + y * (line + 1) + 1, to = y * line, up = to - line;
    if (kind > 4) throw fail('The PNG has a row filter that does not exist.');
    for (let i = 0; i < line; i++) {
      const a = i >= bpp ? out[to + i - bpp] : 0, b = y ? out[up + i] : 0, c = y && i >= bpp ? out[up + i - bpp] : 0;
      let add = 0;
      if (kind === 1) add = a; else if (kind === 2) add = b; else if (kind === 3) add = (a + b) >> 1;
      else if (kind === 4) { const p = a + b - c, x = Math.abs(p - a), v = Math.abs(p - b), w = Math.abs(p - c); add = x <= v && x <= w ? a : v <= w ? b : c; }
      out[to + i] = (raw[from + i] + add) & 255;
    }
  }
  return out;
}

/** Read a PNG of any colour type, depth or interlacing into 8-bit RGBA. */
export function decodePNG(buffer) {
  const b = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  if (b.length < 45 || !b.subarray(0, 8).equals(SIGNATURE)) throw fail('Not a PNG.');
  let head = null, palette = null, clear = null; const parts = [];
  for (let p = 8; p + 8 <= b.length;) {
    const n = b.readUInt32BE(p), type = b.toString('latin1', p + 4, p + 8), body = b.subarray(p + 8, p + 8 + n);
    if (type === 'IHDR') head = { width: body.readUInt32BE(0), height: body.readUInt32BE(4), depth: body[8], type: body[9], interlace: body[12] };
    else if (type === 'PLTE') palette = body; else if (type === 'tRNS') clear = body; else if (type === 'IDAT') parts.push(body); else if (type === 'IEND') break;
    p += n + 12;
  }
  if (!head || !parts.length) throw fail('The PNG is cut short.');
  const { width, height, depth, type } = head, ch = CHANNELS[type];
  if (!ch) throw fail(`The PNG has colour type ${type}, which does not exist.`);
  if (width * height > 80e6) throw fail(`The picture is ${width} by ${height}. Export it under 80 million pixels: measuring needs no more than about 2,000 on the long side.`);
  if (type === 3 && !palette) throw fail('The PNG names a palette but has none.');
  let raw; try { raw = zlib.inflateSync(Buffer.concat(parts)); } catch { throw fail('The PNG is cut short or damaged. Export it again.'); }
  const bits = ch * depth, bpp = Math.max(1, bits >> 3), data = new Uint8ClampedArray(width * height * 4);
  const max = (1 << Math.min(depth, 8)) - 1;
  let at = 0;
  for (const [x0, y0, dx, dy] of head.interlace ? PASSES : [[0, 0, 1, 1]]) {
    const w = Math.ceil((width - x0) / dx), h = Math.ceil((height - y0) / dy);
    if (w <= 0 || h <= 0) continue;
    const line = Math.ceil((w * bits) / 8), px = unfilter(raw, at, line, h, bpp); at += (line + 1) * h;
    const sample = (y, i) => { // the i-th sample of a row, at its own depth (16 bits keeps the high byte)
      if (depth === 8) return px[y * line + i];
      if (depth === 16) return px[y * line + i * 2];
      const bit = i * depth; return (px[y * line + (bit >> 3)] >> (8 - depth - (bit & 7))) & max;
    };
    const key = clear && type !== 3 ? Array.from({ length: ch }, (_, i) => (depth === 16 ? clear[i * 2] : clear[i * 2 + 1])) : null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = ((y0 + y * dy) * width + x0 + x * dx) * 4, s = x * ch, v = sample(y, s);
      if (type === 3) { data[o] = palette[v * 3]; data[o + 1] = palette[v * 3 + 1]; data[o + 2] = palette[v * 3 + 2]; data[o + 3] = clear && v < clear.length ? clear[v] : 255; continue; }
      const up = depth < 8 ? 255 / max : 1;
      if (ch < 3) { data[o] = data[o + 1] = data[o + 2] = v * up; data[o + 3] = ch === 2 ? sample(y, s + 1) : key && v === key[0] ? 0 : 255; } else {
        const g = sample(y, s + 1), r = sample(y, s + 2);
        data[o] = v; data[o + 1] = g; data[o + 2] = r; data[o + 3] = ch === 4 ? sample(y, s + 3) : key && v === key[0] && g === key[1] && r === key[2] ? 0 : 255;
      }
    }
  }
  return { width, height, data };
}

let table = null;
function crc32(buf) {
  if (zlib.crc32) return zlib.crc32(buf);
  table ||= Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  let c = 0xffffffff; for (const v of buf) c = table[(c ^ v) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Write RGBA as a PNG. Drops the alpha channel when nothing is transparent. */
export function encodePNG({ width, height, data }) {
  let opaque = true; for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) { opaque = false; break; }
  const bpp = opaque ? 3 : 4, line = width * bpp, raw = Buffer.alloc((line + 1) * height);
  for (let y = 0; y < height; y++) {
    const o = y * (line + 1); raw[o] = 2; // "up" suits flat design work, and costs one subtraction
    for (let x = 0; x < width; x++) for (let c = 0; c < bpp; c++) {
      const i = (y * width + x) * 4 + c; raw[o + 1 + x * bpp + c] = (data[i] - (y ? data[i - width * 4] : 0)) & 255;
    }
  }
  const chunk = (type, body) => { const t = Buffer.concat([Buffer.from(type, 'latin1'), body]), out = Buffer.alloc(t.length + 8); out.writeUInt32BE(body.length); t.copy(out, 4); out.writeUInt32BE(crc32(t), t.length + 4); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(width); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = opaque ? 2 : 6;
  return Buffer.concat([SIGNATURE, chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 7 })), chunk('IEND', Buffer.alloc(0))]);
}

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const encoded = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export const linear = (byte) => LINEAR[byte];

export function crop({ width, height, data }, x, y, w, h) {
  x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y)); w = Math.min(width - x, Math.round(w)); h = Math.min(height - y, Math.round(h));
  if (w < 1 || h < 1) throw fail('The crop lies outside the picture.');
  const out = new Uint8ClampedArray(w * h * 4);
  for (let r = 0; r < h; r++) out.set(data.subarray(((y + r) * width + x) * 4, ((y + r) * width + x + w) * 4), r * w * 4);
  return { width: w, height: h, data: out };
}

/** For one axis: which source samples make each target sample, and how much of each. */
function weights(from, to) {
  const scale = from / to, list = [];
  for (let i = 0; i < to; i++) {
    const at = [];
    if (scale > 1) { const a = i * scale, z = Math.min(from, a + scale); for (let s = Math.floor(a); s < z; s++) at.push([s, (Math.min(z, s + 1) - Math.max(a, s)) / (z - a)]); } else {
      const c = Math.max(0, Math.min(from - 1, (i + 0.5) * scale - 0.5)), s = Math.floor(c), f = c - s; at.push([s, 1 - f]); if (f > 0) at.push([Math.min(from - 1, s + 1), f]);
    }
    list.push(at);
  }
  return list;
}

/** Resize in linear light, so thin light lines on dark do not darken as they shrink (they do in most editors). */
export function resize({ width, height, data }, w, h) {
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
  if (w === width && h === height) return { width, height, data: new Uint8ClampedArray(data) };
  const xs = weights(width, w), ys = weights(height, h), mid = new Float32Array(w * height * 4), out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (const [s, k] of xs[x]) { const i = (y * width + s) * 4, q = (data[i + 3] / 255) * k; r += LINEAR[data[i]] * q; g += LINEAR[data[i + 1]] * q; b += LINEAR[data[i + 2]] * q; a += q; }
    const o = (y * w + x) * 4; mid[o] = r; mid[o + 1] = g; mid[o + 2] = b; mid[o + 3] = a;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (const [s, k] of ys[y]) { const i = (s * w + x) * 4; r += mid[i] * k; g += mid[i + 1] * k; b += mid[i + 2] * k; a += mid[i + 3] * k; }
    const o = (y * w + x) * 4; if (a > 0) { out[o] = encoded(r / a); out[o + 1] = encoded(g / a); out[o + 2] = encoded(b / a); } out[o + 3] = a * 255;
  }
  return { width: w, height: h, data: out };
}

/** Shrink so that the long side is at most `side`; never enlarges. */
export const fit = (image, side) => { const k = Math.min(1, side / Math.max(image.width, image.height)); return k === 1 ? image : resize(image, image.width * k, image.height * k); };

/** Three box passes along each axis: close to a Gaussian of standard deviation `sigma`. */
export function blurPlane(plane, w, h, sigma) {
  if (!(sigma > 0.3)) return Float32Array.from(plane);
  const ideal = Math.sqrt((12 * sigma * sigma) / 3 + 1); let low = Math.floor(ideal); if (low % 2 === 0) low--;
  const m = Math.round((12 * sigma * sigma - 3 * low * low - 12 * low - 9) / (-4 * low - 4));
  let a = Float32Array.from(plane), b = new Float32Array(plane.length);
  const pass = (src, dst, n, count, step, jump, r) => {
    for (let k = 0; k < count; k++) {
      const o = k * jump, last = o + (n - 1) * step; let sum = src[o] * (r + 1); for (let i = 0; i < r; i++) sum += src[Math.min(last, o + i * step)];
      for (let i = 0; i < n; i++) { sum += src[Math.min(last, o + (i + r) * step)] - (i ? src[Math.max(o, o + (i - r - 1) * step)] : src[o]); dst[o + i * step] = sum / (2 * r + 1); }
    }
  };
  for (let i = 0; i < 3; i++) {
    const r = ((i < m ? low : low + 2) - 1) / 2; if (r < 1) continue;
    pass(a, b, w, h, 1, w, r); pass(b, a, h, w, w, 1, r);
  }
  return a;
}

/** CIE Lab planes (D65), composited over white. */
export function planes({ width, height, data }) {
  const n = width * height, L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n), alpha = new Float32Array(n);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  for (let i = 0; i < n; i++) {
    const o = i * 4, k = data[o + 3] / 255, r = LINEAR[data[o]] * k + 1 - k, g = LINEAR[data[o + 1]] * k + 1 - k, b = LINEAR[data[o + 2]] * k + 1 - k;
    const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047), y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b), z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
    L[i] = 116 * y - 16; A[i] = 500 * (x - y); B[i] = 200 * (y - z); alpha[i] = k;
  }
  return { width, height, L, a: A, b: B, alpha };
}

/** One sRGB colour ([r, g, b] in bytes) as Lab. */
export function labOf([r, g, b]) { const p = planes({ width: 1, height: 1, data: Uint8ClampedArray.of(r, g, b, 255) }); return [p.L[0], p.a[0], p.b[0]]; }

/** CIEDE2000 colour difference. About 1 is just visible side by side; 2 to 3 is visible at a glance. */
export function deltaE([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180, c = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, g = 0.5 * (1 - Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7)));
  const A1 = a1 * (1 + g), A2 = a2 * (1 + g), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2);
  const hue = (y, x) => (x === 0 && y === 0 ? 0 : (Math.atan2(y, x) / rad + 360) % 360), h1 = hue(b1, A1), h2 = hue(b2, A2);
  let dh = 0; if (C1 * C2) { dh = h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360; }
  const dL = L2 - L1, dC = C2 - C1, dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * rad), Lm = (L1 + L2) / 2, Cm = (C1 + C2) / 2;
  let hm = h1 + h2; if (C1 * C2) hm = Math.abs(h1 - h2) <= 180 ? hm / 2 : hm < 360 ? (hm + 360) / 2 : (hm - 360) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const Sl = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2), Sc = 1 + 0.045 * Cm, Sh = 1 + 0.015 * Cm * T;
  const Rt = -Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad) * 2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7));
  return Math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh));
}

/* A 5 × 7 face for captions on sheets, so that no font has to be found. One number per column, lowest bit at the top. */
const FACE = {
  a: [32, 84, 84, 84, 120], b: [127, 72, 68, 68, 56], c: [56, 68, 68, 68, 32], d: [56, 68, 68, 72, 127], e: [56, 84, 84, 84, 24], f: [8, 126, 9, 1, 2], g: [12, 82, 82, 82, 62], h: [127, 8, 4, 4, 120], i: [0, 68, 125, 64, 0], j: [32, 64, 68, 61, 0], k: [127, 16, 40, 68, 0], l: [0, 65, 127, 64, 0], m: [124, 4, 24, 4, 120], n: [124, 8, 4, 4, 120], o: [56, 68, 68, 68, 56], p: [124, 20, 20, 20, 8], q: [8, 20, 20, 24, 124], r: [124, 8, 4, 4, 8], s: [72, 84, 84, 84, 32], t: [4, 63, 68, 64, 32], u: [60, 64, 64, 32, 124], v: [28, 32, 64, 32, 28], w: [60, 64, 48, 64, 60], x: [68, 40, 16, 40, 68], y: [12, 80, 80, 80, 60], z: [68, 100, 84, 76, 68],
  0: [62, 81, 73, 69, 62], 1: [0, 66, 127, 64, 0], 2: [66, 97, 81, 73, 70], 3: [33, 65, 69, 75, 49], 4: [24, 20, 18, 127, 16], 5: [39, 69, 69, 69, 57], 6: [60, 74, 73, 73, 48], 7: [1, 113, 9, 5, 3], 8: [54, 73, 73, 73, 54], 9: [6, 73, 73, 41, 30],
  '.': [0, 96, 96, 0, 0], ',': [0, 80, 48, 0, 0], '%': [35, 19, 8, 100, 98], ':': [0, 54, 54, 0, 0], '-': [8, 8, 8, 8, 8], '/': [32, 16, 8, 4, 2], '(': [0, 28, 34, 65, 0], ')': [0, 65, 34, 28, 0], '+': [8, 8, 62, 8, 8], "'": [0, 5, 3, 0, 0], '=': [20, 20, 20, 20, 20],
};
function write(image, text, x, y, size, ink) {
  for (const letter of String(text).toLowerCase()) {
    const cols = FACE[letter];
    if (cols) cols.forEach((bits, c) => { for (let r = 0; r < 7; r++) if ((bits >> r) & 1) for (let v = 0; v < size; v++) for (let u = 0; u < size; u++) { const px = x + c * size + u, py = y + r * size + v; if (px >= 0 && py >= 0 && px < image.width && py < image.height) image.data.set(ink, (py * image.width + px) * 4); } });
    x += 6 * size;
  }
}

/** Rows of { image, title } on one neutral sheet, for looking at a design several ways at once. */
export function sheet(rows, { gap = 28, paper = [236, 236, 236, 255], ink = [40, 40, 40, 255], type = 2 } = {}) {
  const cap = type * 7 + 10, sized = rows.map((row) => ({ row, h: Math.max(...row.map((c) => c.image.height)), w: row.reduce((n, c) => n + c.image.width, 0) + gap * (row.length - 1) }));
  const width = Math.max(...sized.map((r) => r.w)) + gap * 2, height = sized.reduce((n, r) => n + r.h + cap + gap, gap), out = { width, height, data: new Uint8ClampedArray(width * height * 4) };
  for (let i = 0; i < out.data.length; i += 4) out.data.set(paper, i);
  let y = gap;
  for (const { row, h } of sized) {
    let x = gap;
    for (const { image, title } of row) {
      write(out, title || '', x, y, type, ink);
      for (let r = 0; r < image.height; r++) for (let c = 0; c < image.width; c++) { // over the paper, so transparent marks show as they are
        const s = (r * image.width + c) * 4, o = ((y + cap + r) * width + x + c) * 4, k = image.data[s + 3] / 255;
        for (let q = 0; q < 3; q++) out.data[o + q] = image.data[s + q] * k + out.data[o + q] * (1 - k);
      }
      x += image.width + gap;
    }
    y += h + cap + gap;
  }
  return out;
}
