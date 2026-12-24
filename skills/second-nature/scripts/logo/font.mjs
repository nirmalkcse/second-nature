/**
 * second-nature · logo/font.mjs
 *
 * Letters from a font file as outlines: TrueType and OpenType (glyf and CFF), WOFF, and variable fonts.
 *
 *   openFont(buffer)                     { name, licence, axes, unitsPerEm, capHeight, xHeight, glyphs(text, options) }
 *   setWord(font, text, options)         one word, spaced by the font's own kerning, by eye, or between the two
 *
 * It reads single letters and pair kerning. It does not shape scripts that join or reorder (Arabic, Devanagari):
 * set those in a design tool and export the outlines.
 */
import { inflateSync } from 'node:zlib';
import { flatten } from '../../assets/logo.js';
import { toD } from './draw.mjs';

const tag = (b, o) => b.toString('latin1', o, o + 4);

function tables(buf) {
  let b = buf; const sig = b.toString('latin1', 0, 4), out = {};
  if (sig === 'wOF2') throw new Error('This is a WOFF2 file. Use the .ttf or .otf from the same download.');
  if (sig === 'wOFF') { for (let i = 0, n = b.readUInt16BE(12); i < n; i++) { const o = 44 + i * 20, at = b.readUInt32BE(o + 4), packed = b.readUInt32BE(o + 8), size = b.readUInt32BE(o + 12), d = b.subarray(at, at + packed); out[tag(b, o)] = packed < size ? inflateSync(d) : d; } return out; }
  let at = 0; if (sig === 'ttcf') at = b.readUInt32BE(12);
  const v = b.readUInt32BE(at); if (![0x00010000, 0x4f54544f, 0x74727565].includes(v)) throw new Error('Not a font file this can read (TTF, OTF, TTC or WOFF).');
  for (let i = 0, n = b.readUInt16BE(at + 4); i < n; i++) { const o = at + 12 + i * 16; out[tag(b, o)] = b.subarray(b.readUInt32BE(o + 8), b.readUInt32BE(o + 8) + b.readUInt32BE(o + 12)); }
  return out;
}

function cmapOf(t) {
  let best = null; for (let i = 0, n = t.readUInt16BE(2); i < n; i++) { const p = t.readUInt16BE(4 + i * 8), e = t.readUInt16BE(6 + i * 8), o = t.readUInt32BE(8 + i * 8), f = t.readUInt16BE(o), rank = f === 12 ? 3 : f === 4 && (p === 3 || p === 0) ? 2 : 0; if (rank && (!best || rank > best.rank)) best = { o, f, rank, e }; }
  if (!best) throw new Error('The font has no Unicode map.'); const { o } = best;
  if (best.f === 12) return (c) => { for (let i = 0, n = t.readUInt32BE(o + 12); i < n; i++) { const g = o + 16 + i * 12, a = t.readUInt32BE(g); if (c >= a && c <= t.readUInt32BE(g + 4)) return t.readUInt32BE(g + 8) + c - a; } return 0; };
  const n = t.readUInt16BE(o + 6) / 2;
  return (c) => { for (let i = 0; i < n; i++) { if (t.readUInt16BE(o + 14 + i * 2) < c) continue; const start = t.readUInt16BE(o + 16 + (n + i) * 2); if (start > c) return 0; const delta = t.readInt16BE(o + 16 + (2 * n + i) * 2), ro = o + 16 + (3 * n + i) * 2, r = t.readUInt16BE(ro); if (!r) return (c + delta) & 0xffff; const g = t.readUInt16BE(ro + r + (c - start) * 2); return g ? (g + delta) & 0xffff : 0; } return 0; };
}

/* ── TrueType ── */

function simple(g) {
  const nc = g.readInt16BE(0); let o = 10; const ends = []; for (let i = 0; i < nc; i++, o += 2) ends.push(g.readUInt16BE(o)); o += 2 + g.readUInt16BE(o); const n = nc ? ends[nc - 1] + 1 : 0, flags = [];
  while (flags.length < n) { const f = g[o++]; flags.push(f); if (f & 8) for (let r = g[o++]; r > 0; r--) flags.push(f); }
  const axis = (short, same) => { let v = 0; return flags.map((f) => { if (f & short) v += f & same ? g[o++] : -g[o++]; else if (!(f & same)) { v += g.readInt16BE(o); o += 2; } return v; }); }, x = axis(2, 16), y = axis(4, 32);
  return { ends, pts: x.map((v, i) => [v, y[i], flags[i] & 1]) };
}
function parts(g) {
  const out = []; let o = 10, f; do { f = g.readUInt16BE(o); const id = g.readUInt16BE(o + 2); o += 4; let x, y; if (f & 1) { x = g.readInt16BE(o); y = g.readInt16BE(o + 2); o += 4; } else { x = g.readInt8(o); y = g.readInt8(o + 1); o += 2; } let m = [1, 0, 0, 1]; const q = () => { const v = g.readInt16BE(o) / 16384; o += 2; return v; }; if (f & 8) { const s = q(); m = [s, 0, 0, s]; } else if (f & 64) m = [q(), 0, 0, q()]; else if (f & 128) m = [q(), q(), q(), q()]; out.push({ id, x: f & 2 ? x : 0, y: f & 2 ? y : 0, m }); } while (f & 32); return out;
}
function quadratic({ ends, pts }) {
  const subs = []; let from = 0;
  for (const e of ends) {
    const p = pts.slice(from, e + 1); from = e + 1; if (p.length < 2) continue; const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]; let i = p.findIndex((q) => q[2]); const start = i < 0 ? mid(p[0], p.at(-1)) : p[i], order = i < 0 ? p : [...p.slice(i + 1), ...p.slice(0, i)]; order.push(start);
    const segments = []; let a = start, off = null; const curve = (c, z) => segments.push(['C', a[0] + (2 / 3) * (c[0] - a[0]), a[1] + (2 / 3) * (c[1] - a[1]), z[0] + (2 / 3) * (c[0] - z[0]), z[1] + (2 / 3) * (c[1] - z[1]), z[0], z[1]]);
    for (const q of order) { if (q[2]) { if (off) curve(off, q); else if (q[0] !== a[0] || q[1] !== a[1]) segments.push(['L', q[0], q[1]]); a = q; off = null; } else { if (off) { const m = mid(off, q); curve(off, m); a = m; } off = q; } }
    subs.push({ start: [start[0], start[1]], segments, closed: true });
  }
  return subs;
}

/* ── Variable fonts ── */

function variations(T, settings) {
  if (!T.fvar) return null; const f = T.fvar, n = f.readUInt16BE(8), size = f.readUInt16BE(10), at = f.readUInt16BE(4), F = (b, o) => b.readInt32BE(o) / 65536, S = (b, o) => b.readInt16BE(o) / 16384;
  const axes = Array.from({ length: n }, (_, i) => { const o = at + i * size; return { tag: tag(f, o), min: F(f, o + 4), start: F(f, o + 8), max: F(f, o + 12) }; });
  let co = axes.map((a) => { const v = Math.max(a.min, Math.min(a.max, settings[a.tag] ?? a.start)); return v < a.start ? (v - a.start) / (a.start - a.min || 1) : v > a.start ? (v - a.start) / (a.max - a.start || 1) : 0; });
  if (T.avar) { let o = 8; co = co.map((v) => { const c = T.avar.readUInt16BE(o); o += 2; const m = Array.from({ length: c }, (_, i) => [S(T.avar, o + i * 4), S(T.avar, o + i * 4 + 2)]); o += c * 4; for (let i = 1; i < c; i++) if (v <= m[i][0]) { const [a, b] = m[i - 1], [d, e] = m[i]; return d === a ? e : b + ((v - a) / (d - a)) * (e - b); } return v; }); }
  const g = T.gvar, moved = co.some((v) => v); if (!g || !moved) return { axes, shift: null };
  const shared = Array.from({ length: g.readUInt16BE(6) }, (_, i) => co.map((_, k) => S(g, g.readUInt32BE(8) + (i * n + k) * 2))), long = g.readUInt16BE(14) & 1, base = g.readUInt32BE(16), off = (i) => (long ? g.readUInt32BE(20 + i * 4) : g.readUInt16BE(20 + i * 2) * 2);
  /** Adds the deltas for glyph `id` to its points, which end with four that carry its width. */
  const shift = (id, pts, ends) => {
    const a = off(id), z = off(id + 1); if (z <= a) return pts; const d = g.subarray(base + a, base + z), tc = d.readUInt16BE(0), count = tc & 0xfff; let h = 4, o = d.readUInt16BE(2); const N = pts.length, add = pts.map(() => [0, 0]);
    const numbers = () => { let c = d[o++]; if (!c) return null; if (c & 128) c = ((c & 127) << 8) | d[o++]; const out = []; let v = 0; while (out.length < c) { const r = d[o++], run = (r & 127) + 1; for (let i = 0; i < run; i++) { if (r & 128) { v += d.readUInt16BE(o); o += 2; } else v += d[o++]; out.push(v); } } return out; };
    const deltas = (c) => { const out = []; while (out.length < c) { const r = d[o++], run = (r & 63) + 1; for (let i = 0; i < run; i++) { if (r & 128) out.push(0); else if (r & 64) { out.push(d.readInt16BE(o)); o += 2; } else out.push(d.readInt8(o++)); } } return out; };
    const common = tc & 0x8000 ? numbers() : null;
    for (let i = 0; i < count; i++) {
      const len = d.readUInt16BE(h), ti = d.readUInt16BE(h + 2); h += 4; const read = () => { const v = Array.from({ length: n }, (_, k) => S(d, h + k * 2)); h += n * 2; return v; }, peak = ti & 0x8000 ? read() : shared[ti & 0xfff], lo = ti & 0x4000 ? read() : null, hi = ti & 0x4000 ? read() : null, end = o + len;
      let s = 1; co.forEach((v, k) => { const p = peak[k]; if (!p) return; if (!v || (lo ? v < lo[k] || v > hi[k] : v * p < 0 || Math.abs(v) > Math.abs(p) && Math.sign(v) !== Math.sign(p))) { s = 0; return; } if (lo) s *= v === p ? 1 : v < p ? (v - lo[k]) / (p - lo[k]) : (hi[k] - v) / (hi[k] - p); else s *= Math.min(1, v / p) ; });
      if (!s) { o = end; continue; }
      const which = ti & 0x2000 ? numbers() : common, c = which ? which.length : N, dx = deltas(c), dy = deltas(c); o = end;
      if (!which) { for (let k = 0; k < N; k++) { add[k][0] += dx[k] * s; add[k][1] += dy[k] * s; } continue; }
      const has = new Map(which.map((p, k) => [p, [dx[k], dy[k]]])); for (const [p, v] of has) if (add[p]) { add[p][0] += v[0] * s; add[p][1] += v[1] * s; }
      let from = 0; for (const e of ends) { const set = []; for (let k = from; k <= e; k++) if (has.has(k)) set.push(k); if (set.length) for (let k = from; k <= e; k++) { if (has.has(k)) continue; let b = set.findLast((q) => q < k) ?? set.at(-1), a2 = set.find((q) => q > k) ?? set[0]; for (const j of [0, 1]) { const p = pts[k][j], u = pts[b][j], v = pts[a2][j], du = has.get(b)[j], dv = has.get(a2)[j]; add[k][j] += s * (u === v ? (du === dv ? du : 0) : p <= Math.min(u, v) ? (u < v ? du : dv) : p >= Math.max(u, v) ? (u > v ? du : dv) : du + ((p - u) / (v - u)) * (dv - du)); } } from = e + 1; }
    }
    return pts.map((p, k) => [p[0] + add[k][0], p[1] + add[k][1], p[2]]);
  };
  return { axes, shift };
}

/* ── CFF ── */

function cffOf(b) {
  const index = (o) => { const n = b.readUInt16BE(o); if (!n) return { items: [], end: o + 2 }; const s = b[o + 2], at = (i) => b.readUIntBE(o + 3 + i * s, s), base = o + 2 + (n + 1) * s; return { items: Array.from({ length: n }, (_, i) => b.subarray(base + at(i), base + at(i + 1))), end: base + at(n) }; };
  const dict = (d) => { const out = {}; let st = [], i = 0; while (i < d.length) { const v = d[i++]; if (v <= 21) { out[v === 12 ? 1200 + d[i++] : v] = st; st = []; } else if (v === 28) { st.push(d.readInt16BE(i)); i += 2; } else if (v === 29) { st.push(d.readInt32BE(i)); i += 4; } else if (v === 30) { let s = ''; for (;;) { const c = d[i++]; for (const q of [c >> 4, c & 15]) { if (q === 15) break; s += '0123456789.EE -'[q]; if (q === 12) s += '-'; } if ((c & 15) === 15 || c >> 4 === 15) break; } st.push(parseFloat(s)); } else if (v <= 246) st.push(v - 139); else if (v <= 250) st.push((v - 247) * 256 + d[i++] + 108); else st.push(-(v - 251) * 256 - d[i++] - 108); } return out; };
  const top = index(index(b[2]).end), strings = index(top.end), global = index(strings.end).items, t = dict(top.items[0]), chars = index(t[17][0]).items;
  const locals = (p) => { if (!p) return []; const d = dict(b.subarray(p[1], p[1] + p[0])); return d[19] ? index(p[1] + d[19][0]).items : []; }; let pick = () => own; const own = locals(t[18]);
  if (t[1236]) { const fds = index(t[1236][0]).items.map((d) => locals(dict(d)[18])), o = t[1237][0]; pick = b[o] === 0 ? (g) => fds[b[o + 1 + g]] : (g) => { for (let i = b.readUInt16BE(o + 1) - 1; i >= 0; i--) if (b.readUInt16BE(o + 3 + i * 3) <= g) return fds[b[o + 5 + i * 3]]; return []; }; }
  return (id) => {
    const subs = [], local = pick(id), st = []; let x = 0, y = 0, cur = null, hints = 0, done = false; const bias = (s) => (s.length < 1240 ? 107 : s.length < 33900 ? 1131 : 32768);
    const go = (dx, dy) => { x += dx; y += dy; cur = { start: [x, y], segments: [], closed: true }; subs.push(cur); st.length = 0; }, line = (dx, dy) => { x += dx; y += dy; cur?.segments.push(['L', x, y]); }, curve = (a, c, d, e, f, g) => { const p = [x + a, y + c, x + a + d, y + c + e]; x = p[2] + f; y = p[3] + g; cur?.segments.push(['C', ...p, x, y]); };
    const run = (d, deep = 0) => {
      let i = 0; while (i < d.length && !done) {
        const v = d[i++];
        if (v === 28) { st.push(d.readInt16BE(i)); i += 2; } else if (v === 255) { st.push(d.readInt32BE(i) / 65536); i += 4; } else if (v >= 32) st.push(v <= 246 ? v - 139 : v <= 250 ? (v - 247) * 256 + d[i++] + 108 : -(v - 251) * 256 - d[i++] - 108);
        else if ([1, 3, 18, 23].includes(v)) { hints += st.length >> 1; st.length = 0; } else if (v === 19 || v === 20) { hints += st.length >> 1; st.length = 0; i += (hints + 7) >> 3; }
        else if (v === 21) go(st.at(-2), st.at(-1)); else if (v === 22) go(st.at(-1), 0); else if (v === 4) go(0, st.at(-1));
        else if (v === 5) { for (let k = 0; k + 1 < st.length; k += 2) line(st[k], st[k + 1]); st.length = 0; } else if (v === 6 || v === 7) { st.forEach((q, k) => ((v === 6) === !(k % 2) ? line(q, 0) : line(0, q))); st.length = 0; }
        else if (v === 8) { for (let k = 0; k + 5 < st.length; k += 6) curve(...st.slice(k, k + 6)); st.length = 0; } else if (v === 24) { let k = 0; for (; k + 7 < st.length; k += 6) curve(...st.slice(k, k + 6)); line(st[k], st[k + 1]); st.length = 0; } else if (v === 25) { let k = 0; for (; k + 7 < st.length; k += 2) line(st[k], st[k + 1]); curve(...st.slice(k, k + 6)); st.length = 0; }
        else if (v === 26 || v === 27) { let k = 0, e = 0; if (st.length % 4) { e = st[0]; k = 1; } for (; k + 3 < st.length; k += 4) { if (v === 26) curve(e, st[k], st[k + 1], st[k + 2], 0, st[k + 3]); else curve(st[k], e, st[k + 1], st[k + 2], st[k + 3], 0); e = 0; } st.length = 0; }
        else if (v === 30 || v === 31) { let k = 0, flat = v === 31; for (; k + 3 < st.length; k += 4, flat = !flat) { const e = st.length - k === 5 ? st[k + 4] : 0; if (flat) curve(st[k], 0, st[k + 1], st[k + 2], e, st[k + 3]); else curve(0, st[k], st[k + 1], st[k + 2], st[k + 3], e); } st.length = 0; }
        else if (v === 10 || v === 29) { const s = v === 10 ? local : global, n = st.pop() + bias(s); if (s[n] && deep < 11) run(s[n], deep + 1); } else if (v === 11) return; else if (v === 14) done = true;
        else if (v === 12) { const w = d[i++], s = [...st]; st.length = 0; if (w === 35) { curve(...s.slice(0, 6)); curve(...s.slice(6, 12)); } else if (w === 34) { curve(s[0], 0, s[1], s[2], s[3], 0); curve(s[4], 0, s[5], -s[2], s[6], 0); } else if (w === 36) { curve(s[0], s[1], s[2], s[3], s[4], 0); curve(s[5], 0, s[6], s[7], s[8], -(s[1] + s[3] + s[7])); } else if (w === 37) { const dx = s[0] + s[2] + s[4] + s[6] + s[8], dy = s[1] + s[3] + s[5] + s[7] + s[9], across = Math.abs(dx) > Math.abs(dy); curve(...s.slice(0, 6)); curve(...s.slice(6, 10), across ? s[10] : -dx, across ? -dy : s[10]); } } else st.length = 0;
      }
    };
    run(chars[id]); return subs.filter((s) => s.segments.length);
  };
}

/* ── Kerning ── */

function kerning(T) {
  const lookups = [];
  if (T.GPOS) { const g = T.GPOS, u = (o) => g.readUInt16BE(o), fo = u(6), lo = u(8), use = new Set(); for (let i = 0; i < u(fo); i++) if (tag(g, fo + 2 + i * 6) === 'kern') { const f = fo + u(fo + 6 + i * 6); for (let k = 0; k < u(f + 2); k++) use.add(u(f + 4 + k * 2)); }
    const covers = (o, id) => { if (u(o) === 1) { for (let i = 0; i < u(o + 2); i++) if (u(o + 4 + i * 2) === id) return i; } else for (let i = 0; i < u(o + 2); i++) { const r = o + 4 + i * 6; if (id >= u(r) && id <= u(r + 2)) return u(r + 4) + id - u(r); } return -1; };
    const classOf = (o, id) => { if (u(o) === 1) { const k = id - u(o + 2); return k >= 0 && k < u(o + 4) ? u(o + 6 + k * 2) : 0; } for (let i = 0; i < u(o + 2); i++) { const r = o + 4 + i * 6; if (id >= u(r) && id <= u(r + 2)) return u(r + 4); } return 0; }, bits = (v) => { let n = 0; for (; v; v &= v - 1) n++; return n; };
    for (const n of use) { const l = lo + u(lo + 2 + n * 2), kind = u(l), subs = Array.from({ length: u(l + 4) }, (_, i) => { let s = l + u(l + 6 + i * 2), k = kind; if (k === 9) { k = u(s + 2); s += g.readUInt32BE(s + 4); } return k === 2 ? s : 0; }).filter(Boolean);
      if (subs.length) lookups.push((a, b) => { for (const s of subs) { const c = covers(s + u(s + 2), a); if (c < 0) continue; const f1 = u(s + 4), f2 = u(s + 6), w1 = bits(f1) * 2, w = w1 + bits(f2) * 2, x = f1 & 4 ? bits(f1 & 3) * 2 : -1; if (u(s) === 1) { const p = s + u(s + 10 + c * 2); for (let i = 0; i < u(p); i++) { const r = p + 2 + i * (2 + w); if (u(r) === b) return x < 0 ? 0 : g.readInt16BE(r + 2 + x); } } else { const r = s + 16 + (classOf(s + u(s + 8), a) * u(s + 14) + classOf(s + u(s + 10), b)) * w; return x < 0 ? 0 : g.readInt16BE(r + x); } } return 0; }); } }
  if (!lookups.length && T.kern && T.kern.readUInt16BE(0) === 0) { const k = T.kern, m = new Map(), n = k.readUInt16BE(10); for (let i = 0; i < n; i++) m.set(k.readUInt32BE(18 + i * 6), k.readInt16BE(22 + i * 6)); lookups.push((a, b) => m.get(a * 65536 + b) || 0); }
  return (a, b) => lookups.reduce((n, f) => n + f(a, b), 0);
}

/** Opens a font. `axes` sets a variable font, such as { wght: 620, wdth: 88 }. */
export function openFont(buffer, { axes = {} } = {}) {
  const T = tables(buffer), units = T.head.readUInt16BE(18), long = T.head.readInt16BE(50), map = cmapOf(T.cmap), wide = T.hhea.readUInt16BE(34), v = variations(T, axes), kern = kerning(T), cff = T['CFF '] && cffOf(T['CFF ']); if (!cff && !T.glyf) throw new Error(T.CFF2 ? 'Variable CFF2 fonts are not read. Use the static or TrueType version.' : 'The font has no outlines.');
  const unknown = Object.keys(axes).filter((a) => !v?.axes.some((x) => x.tag === a)); if (unknown.length) throw new Error(`This font has no ${unknown.join(', ')} axis.${v ? ` It has ${v.axes.map((a) => `${a.tag} ${a.min} to ${a.max}`).join(', ')}.` : ' It is not a variable font.'}`);
  const advance = (id) => T.hmtx.readUInt16BE(Math.min(id, wide - 1) * 4), loca = (i) => (long ? T.loca.readUInt32BE(i * 4) : T.loca.readUInt16BE(i * 2) * 2);
  const outlineOf = (id, deep = 0) => {
    if (cff) return { subs: cff(id), advance: advance(id) }; const a = loca(id), z = loca(id + 1), w = advance(id), phantom = [[0, 0, 1], [w, 0, 1], [0, 0, 1], [0, 0, 1]], width = (p) => p.at(-3)[0] - p.at(-4)[0];
    if (z <= a) return { subs: [], advance: v?.shift ? width(v.shift(id, phantom, [])) : w }; const g = T.glyf.subarray(a, z);
    if (g.readInt16BE(0) >= 0) { const s = simple(g); let p = [...s.pts, ...phantom]; if (v?.shift) p = v.shift(id, p, s.ends); return { subs: quadratic({ ends: s.ends, pts: p }), advance: width(p) }; }
    const c = parts(g); let p = [...c.map((q) => [q.x, q.y, 1]), ...phantom]; if (v?.shift) p = v.shift(id, p, []);
    return { subs: deep > 5 ? [] : c.flatMap((q, i) => outlineOf(q.id, deep + 1).subs.map((s) => { const at = (x, y) => [q.m[0] * x + q.m[2] * y + p[i][0], q.m[1] * x + q.m[3] * y + p[i][1]]; return { start: at(...s.start), closed: true, segments: s.segments.map(([t, ...n]) => [t, ...Array.from({ length: n.length / 2 }, (_, k) => at(n[k * 2], n[k * 2 + 1])).flat()]) }; })), advance: width(p) };
  };
  const names = {}; { const n = T.name, s = n.readUInt16BE(4); for (let i = 0; i < n.readUInt16BE(2); i++) { const r = 6 + i * 12, p = n.readUInt16BE(r), id = n.readUInt16BE(r + 6), l = n.readUInt16BE(r + 8), o = s + n.readUInt16BE(r + 10), b = n.subarray(o, o + l), text = p === 1 ? b.toString('latin1') : Buffer.from(b).swap16().toString('utf16le'); if (!names[id] || (p === 3 && n.readUInt16BE(r + 4) === 0x409)) names[id] = text; } }
  const flip = (subs) => subs.map((s) => ({ start: [s.start[0], -s.start[1]], closed: true, segments: s.segments.map(([t, ...n]) => [t, ...n.map((q, i) => (i % 2 ? -q : q))]) }));
  const glyph = (ch) => { const id = map(ch.codePointAt(0)); if (!id) throw new Error(`${names[4] || 'The font'} has no "${ch}".`); const o = outlineOf(id); return { char: ch, id, advance: o.advance, subs: flip(o.subs) }; };
  const tall = (ch, fallback) => { try { return -Math.min(...flatten(glyph(ch).subs, 1).flat().map((p) => p[1])); } catch { return fallback; } };
  return { name: names[4] || names[1] || 'unnamed', family: names[16] || names[1], licence: names[13] || '', licenceUrl: names[14] || '', copyright: names[0] || '', embedding: T['OS/2']?.readUInt16BE(8) ?? null, axes: v ? v.axes : [], unitsPerEm: units, capHeight: tall('H', units * 0.7), xHeight: tall('x', units * 0.5), glyph, kern };
}

/* ── A word ── */

/** How far each letter's edge stands back from its box, at 48 heights, capped so that an open C does not count as empty. */
function edges(g, top, foot) {
  const n = 48, left = new Array(n).fill(Infinity), right = new Array(n).fill(-Infinity), step = (foot - top) / n;
  for (const p of flatten(g.subs, 2)) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); for (let k = Math.max(0, Math.floor((y0 - top) / step)); k <= Math.min(n - 1, Math.floor((y1 - top) / step)); k++) { const y = Math.max(y0, Math.min(y1, top + (k + 0.5) * step)), x = b[1] === a[1] ? Math.min(a[0], b[0]) : a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), z = b[1] === a[1] ? Math.max(a[0], b[0]) : x; left[k] = Math.min(left[k], x); right[k] = Math.max(right[k], z); } }
  return { left, right };
}
/**
 * Sets one word. `track` is thousandths of an em. `even` from 0 (the font's own spacing) to 1 (equal white between
 * every pair, as measured). `nudge` moves single gaps: { 2: -12 } closes the gap after the third letter by 12 thousandths.
 * Returns { d, letters: [{ char, x, d, box }], gaps, height, width }, with the baseline at y 0 and the capitals `size` high.
 */
export function setWord(font, text, { size = 1000, track = 0, even = 0, nudge = {}, kern = true } = {}) {
  const em = font.unitsPerEm, k = size / font.capHeight, g = [...text].map(font.glyph), low = g.every((q) => q.char === q.char.toLowerCase() && q.char !== q.char.toUpperCase()), top = -(low ? font.xHeight : font.capHeight), deep = em * 0.12, e = g.map((q) => (q.subs.length ? edges(q, top, 0) : null)), own = [], white = [];
  for (let i = 0; i < g.length - 1; i++) { const a = e[i], b = e[i + 1], pair = kern ? font.kern(g[i].id, g[i + 1].id) : 0; own.push(pair); if (!a || !b) { white.push(null); continue; }
    const base = g[i].advance + pair, near = Math.min(...a.right.map((r, n) => (r > -1e9 && b.left[n] < 1e9 ? base + b.left[n] - r : 1e9))); let s = 0; for (let n = 0; n < 48; n++) { const r = Math.max(a.right[n], Math.max(...a.right) - deep * 1.5), l = Math.min(b.left[n], Math.min(...b.left) + deep * 1.5); s += Math.min(base + l - r, Math.max(near, 0) + deep * 2.2); } white.push(s / 48); }
  const real = white.filter((v) => v !== null), mean = real.reduce((a, v) => a + v, 0) / (real.length || 1); let x = 0;
  const letters = g.map((q, i) => { const at = x, l = { char: q.char, x: at * k, subs: q.subs, d: toD(q.subs, { k, x: at * k }) }; const fix = i < white.length && white[i] !== null ? (mean - white[i]) * even : 0; x += q.advance + (own[i] || 0) + fix + (i < g.length - 1 ? ((track + (nudge[i] || 0)) / 1000) * em : 0); return l; });
  const pts = letters.flatMap((l) => flatten(l.d, 1).flat()), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return { text, font: font.name, d: letters.map((l) => l.d).join(''), letters: letters.map(({ char, x: at, d }) => ({ char, x: +at.toFixed(2), d })), gaps: white.map((v, i) => (v === null ? null : { pair: g[i].char + g[i + 1].char, white: Math.round(((v + (mean - v) * even) / em) * 1000 + track + (nudge[i] || 0)), kern: Math.round((own[i] / em) * 1000) })), box: box.map((v) => +v.toFixed(2)), width: box[2] - box[0], height: box[3] - box[1], size, xHeight: +(font.xHeight * k).toFixed(1) };
}
