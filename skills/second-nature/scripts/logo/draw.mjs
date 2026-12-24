/**
 * second-nature · logo/draw.mjs
 *
 * Reads an SVG into flat layers and paints them, with no browser: what logo.mjs measures and exports.
 *
 *   readSVG(source)              { view, layers: [{ subs, fill, rule, opacity }], notes }: shapes, groups, transforms, classes, strokes
 *   paint(layers, options)       RGBA pixels, or one channel of ink with { ink: true }
 *   toD(subs) recolour writeSVG  layers back to a clean SVG
 *   png ico                      files from pixels
 */
import { deflateSync } from 'node:zlib';
import { parsePath, flatten, stroke, outline } from '../../assets/logo.js';
import { parse, toHex } from '../../assets/color.js';

/* ── Reading ── */

const NAMED = { black: '#000000', white: '#ffffff', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00', orange: '#ffa500', gray: '#808080', grey: '#808080', silver: '#c0c0c0', navy: '#000080', purple: '#800080', teal: '#008080', maroon: '#800000', gold: '#ffd700', pink: '#ffc0cb', brown: '#a52a2a' };
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1], m[2] ?? m[3]]));
const styles = (s = '') => Object.fromEntries(s.split(';').map((r) => r.split(':').map((v) => v.trim())).filter((r) => r.length === 2));
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const put = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
function matrix(text = '') {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, name, body] of text.matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const v = body.split(/[\s,]+/).filter(Boolean).map(Number), r = ((v[0] || 0) * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    if (name === 'matrix') m = mul(m, v); else if (name === 'translate') m = mul(m, [1, 0, 0, 1, v[0], v[1] || 0]); else if (name === 'scale') m = mul(m, [v[0], 0, 0, v[1] ?? v[0], 0, 0]);
    else if (name === 'rotate') m = mul(mul(mul(m, [1, 0, 0, 1, v[1] || 0, v[2] || 0]), [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -(v[1] || 0), -(v[2] || 0)]);
    else if (name === 'skewX') m = mul(m, [1, 0, Math.tan(r), 1, 0, 0]); else if (name === 'skewY') m = mul(m, [1, Math.tan(r), 0, 1, 0, 0]);
  }
  return m;
}
const moved = (subs, m) => subs.map((s) => ({ start: put(m, ...s.start), closed: s.closed, segments: s.segments.map(([t, ...v]) => [t, ...Array.from({ length: v.length / 2 }, (_, i) => put(m, v[2 * i], v[2 * i + 1])).flat()]) }));
const num = (v, d = 0) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : d);

/** The `d` of a basic shape. */
function dOf(tag, a) {
  if (tag === 'path') return a.d || '';
  if (tag === 'rect') { const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height), rx = Math.min(num(a.rx, num(a.ry)), w / 2), ry = Math.min(num(a.ry, num(a.rx)), h / 2); return rx && ry ? `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`; }
  if (tag === 'circle' || tag === 'ellipse') { const cx = num(a.cx), cy = num(a.cy), rx = num(a.r ?? a.rx), ry = num(a.r ?? a.ry); return rx && ry ? `M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}Z` : ''; }
  if (tag === 'line') return `M${num(a.x1)} ${num(a.y1)}L${num(a.x2)} ${num(a.y2)}`;
  if (tag === 'polygon' || tag === 'polyline') return a.points ? `M${a.points.trim()}${tag === 'polygon' ? 'Z' : ''}` : '';
  return '';
}

/** An SVG as flat layers in viewBox units. `current` stands in for currentColor. */
export function readSVG(source, { current = '#000000' } = {}) {
  const text = String(source).replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi, ''), notes = new Set(), layers = [];
  const root = text.match(/<svg\b([^>]*)>/i); if (!root) throw new Error('No <svg> element found.');
  const ra = attrs(root[1]), view = ra.viewBox ? ra.viewBox.trim().split(/[\s,]+/).map(Number) : [0, 0, num(ra.width, 100), num(ra.height, 100)];
  const css = {}; for (const [, body] of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) for (const [, sel, rule] of body.replace(/<!\[CDATA\[|\]\]>/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const s of sel.split(',')) { const k = s.trim(); if (/^\.[\w-]+$/.test(k)) css[k.slice(1)] = { ...css[k.slice(1)], ...styles(rule) }; }
  const stops = {}; for (const [, a, body] of text.matchAll(/<(?:linear|radial)Gradient\b([^>]*)>([\s\S]*?)<\/(?:linear|radial)Gradient>/gi)) stops[attrs(a).id] = [...body.matchAll(/<stop\b([^>]*)>/gi)].map((m) => { const s = attrs(m[1]); return s['stop-color'] || styles(s.style)['stop-color'] || '#000'; });
  const colour = (v, inherit) => {
    if (v === undefined || v === 'inherit') return inherit; v = v.trim(); if (v === 'none' || v === 'transparent') return null; if (/^currentcolor$/i.test(v)) return current;
    const url = v.match(/url\(["']?#([^"')]+)/); if (url) { notes.add('a gradient is measured as its average colour'); const c = (stops[url[1]] || ['#000']).map((s) => rgb(NAMED[s.toLowerCase()] || s)); return hex([0, 1, 2].map((i) => c.reduce((n, q) => n + q[i], 0) / c.length)); }
    try { return hex(rgb(NAMED[v.toLowerCase()] || v)); } catch { notes.add(`colour "${v}" was not understood and is read as black`); return '#000000'; }
  };
  const base = { fill: '#000000', line: null, width: 1, cap: 'butt', corner: 'miter', rule: 'nonzero', opacity: 1, m: [1, 0, 0, 1, 0, 0] };
  const apply = (p, a) => { const c = Object.assign({}, ...String(a.class || '').split(/\s+/).map((k) => css[k] || {})), s = { ...a, ...c, ...styles(a.style) }; return { fill: colour(s.fill, p.fill), line: colour(s.stroke, p.line), width: num(s['stroke-width'], p.width), cap: s['stroke-linecap'] || p.cap, corner: s['stroke-linejoin'] || p.corner, rule: s['fill-rule'] || p.rule, opacity: p.opacity * num(s.opacity, 1), fo: num(s['fill-opacity'], 1), so: num(s['stroke-opacity'], 1), m: a.transform ? mul(p.m, matrix(a.transform)) : p.m, off: s.display === 'none' || s.visibility === 'hidden' }; };
  const stack = [apply(base, { ...ra, transform: undefined })]; let hidden = 0;
  for (const [, close, tag, body, self] of text.slice(root.index + root[0].length).matchAll(/<(\/?)([\w:]+)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g)) {
    const t = tag.toLowerCase();
    if (/^(defs|clippath|mask|symbol|pattern|filter|lineargradient|radialgradient|title|desc|style|metadata|marker)$/.test(t)) { if (!self) hidden += close ? -1 : 1; if (!close && /^(clippath|mask|filter)$/.test(t)) notes.add(`<${tag}> is ignored: cut the shape itself instead`); continue; }
    if (hidden > 0) continue;
    if (t === 'g' || t === 'svg' || t === 'a') { if (close) stack.pop(); else if (!self) stack.push(apply(stack.at(-1), attrs(body))); continue; }
    if (close) continue; if (t === 'use' || t === 'image' || t === 'text' || t === 'foreignobject') { notes.add(`<${tag}> is ignored: ${t === 'text' ? 'convert it to paths' : 'put the shape itself in the file'}`); continue; }
    const a = attrs(body), d = dOf(t, a), s = apply(stack.at(-1), a); if (!d || s.off) continue;
    const local = parsePath(d); if (!local.length) continue;
    if (s.fill && t !== 'line') layers.push({ subs: moved(local.map((q) => ({ ...q, closed: true })), s.m), fill: s.fill, rule: s.rule, opacity: s.opacity * s.fo });
    if (s.line && s.width > 0) layers.push({ subs: moved(parsePath(outline(stroke(d, s.width, { cap: s.cap, join: s.corner === 'round' ? 'round' : 'miter' })).d), s.m), fill: s.line, rule: 'nonzero', opacity: s.opacity * s.so });
  }
  if (!layers.length) throw new Error(`Nothing to measure: no filled shape or stroke was found.${notes.size ? ` (${[...notes].join('; ')})` : ''}`);
  return { view, layers, notes: [...notes], title: text.match(/<title[^>]*>([^<]*)</)?.[1] || '', cap: num(ra['data-cap'], null), baseline: num(ra['data-baseline'], null), low: num(ra['data-x-height'], null) };
}

export const hex = (c) => `#${c.slice(0, 3).map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
export function rgb(v) {
  let m = String(v).match(/^#([0-9a-f]{3,8})$/i);
  if (m) { let h = m[1]; if (h.length < 6) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  m = String(v).match(/^rgba?\(([^)]*)\)/i); if (m) return m[1].split(/[\s,/]+/).filter(Boolean).slice(0, 3).map((n) => (n.endsWith('%') ? parseFloat(n) * 2.55 : Number(n)));
  return rgb(toHex(parse(v)));
}
export const lightness = (c) => { const [r, g, b] = rgb(c).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)), y = 0.2126 * r + 0.7152 * g + 0.0722 * b; return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };

/* ── Painting ── */

const points = (layer) => (layer.points ??= flatten(layer.subs, layer.tolerance ?? 0.05));
export function boxOf(layers) { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const l of layers) for (const p of points(l)) for (const [x, y] of p) { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } return b; }

/** How much of each pixel a layer covers: exact across, sampled `fine` times down. */
function cover(layer, w, h, k, ox, oy, fine) {
  const out = new Float32Array(w * h), edges = [];
  for (const p of points(layer)) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], y0 = a[1] * k + oy, y1 = b[1] * k + oy; if (y0 !== y1) edges.push([a[0] * k + ox, y0, b[0] * k + ox, y1]); }
  edges.sort((a, b) => Math.min(a[1], a[3]) - Math.min(b[1], b[3])); let live = [], n = 0;
  for (let s = 0; s < h * fine; s++) {
    const y = (s + 0.5) / fine; while (n < edges.length && Math.min(edges[n][1], edges[n][3]) <= y) live.push(edges[n++]);
    live = live.filter((e) => Math.max(e[1], e[3]) > y); if (!live.length) continue;
    const cuts = live.map(([a, b, c, d]) => [a + ((y - b) / (d - b)) * (c - a), d > b ? 1 : -1]).sort((p, q) => p[0] - q[0]), row = Math.floor(y) * w; let wind = 0;
    for (let i = 0; i < cuts.length - 1; i++) {
      wind += cuts[i][1]; if (layer.rule === 'evenodd' ? !((i + 1) % 2) : !wind) continue;
      const a = Math.max(0, cuts[i][0]), b = Math.min(w, cuts[i + 1][0]); if (b <= a) continue; const i0 = Math.floor(a), i1 = Math.min(w - 1, Math.floor(b));
      if (i0 === i1) out[row + i0] += (b - a) / fine; else { out[row + i0] += (i0 + 1 - a) / fine; for (let x = i0 + 1; x < i1; x++) out[row + x] += 1 / fine; out[row + i1] += (b - i1) / fine; }
    }
  }
  return out;
}

/**
 * Paint layers into w × h pixels. `frame` is the part of the drawing to fit, [x0, y0, x1, y1]; `fill` how much of
 * the picture it takes. With { ink: true } the result is one Float32 per pixel: 1 for ink, 0 for paper, whatever the
 * colours, with light shapes on dark ones read as holes. With { flat: '#hex' } everything becomes that colour.
 */
export function paint(layers, { width = 512, height = width, frame = boxOf(layers), fill = 1, background = null, ink = false, flat = null, fine = Math.max(4, Math.min(32, Math.ceil(400 / width))) } = {}) {
  const fw = frame[2] - frame[0] || 1, fh = frame[3] - frame[1] || 1, k = Math.min((width * fill) / fw, (height * fill) / fh), ox = width / 2 - (k * (frame[0] + frame[2])) / 2, oy = height / 2 - (k * (frame[1] + frame[3])) / 2;
  if (ink || flat) {
    const v = new Float32Array(width * height), dark = inkOf(layers);
    layers.forEach((l, i) => { const c = cover(l, width, height, k, ox, oy, fine), t = dark[i]; for (let p = 0; p < c.length; p++) if (c[p]) { const a = Math.min(1, c[p]) * (l.opacity > 0.15 ? 1 : 0); v[p] += (t - v[p]) * a; } });
    if (ink) return v; const f = rgb(flat), b = background && rgb(background), out = new Uint8ClampedArray(width * height * 4); for (let p = 0; p < v.length; p++) { for (let q = 0; q < 3; q++) out[p * 4 + q] = b ? b[q] + (f[q] - b[q]) * v[p] : f[q]; out[p * 4 + 3] = b ? 255 : v[p] * 255; } return out;
  }
  const px = new Float32Array(width * height * 4); if (background) { const b = rgb(background); for (let p = 0; p < width * height; p++) { px.set(b, p * 4); px[p * 4 + 3] = 1; } }
  for (const l of layers) { const c = cover(l, width, height, k, ox, oy, fine), f = rgb(l.fill); for (let p = 0; p < c.length; p++) { const a = Math.min(1, c[p]) * l.opacity; if (!a) continue; const q = p * 4, was = px[q + 3], now = a + was * (1 - a); for (let i = 0; i < 3; i++) px[q + i] = (f[i] * a + px[q + i] * was * (1 - a)) / now; px[q + 3] = now; } }
  const out = new Uint8ClampedArray(px.length); for (let i = 0; i < px.length; i++) out[i] = i % 4 === 3 ? px[i] * 255 : px[i]; return out;
}
/** For each layer, 1 if it prints and 0 if it reads as paper: a much lighter shape lying on a darker one. */
export function inkOf(layers) { const l = layers.map((q) => lightness(q.fill)), low = Math.min(...l), high = Math.max(...l); return l.map((v, i) => (i && high - low > 35 && v - low > (high - low) * 0.6 && layers.slice(0, i).some((q, j) => l[j] < v - 35 && holds(boxOf([q]), boxOf([layers[i]]))) ? 0 : 1)); }
const holds = (a, b) => b[0] >= a[0] - 1e-6 && b[1] >= a[1] - 1e-6 && b[2] <= a[2] + 1e-6 && b[3] <= a[3] + 1e-6;

/* ── Writing ── */

const tidy = (v, n) => String(+v.toFixed(n)).replace(/^(-?)0\./, '$1.');
export function toD(subs, { decimals = 2, k = 1, x = 0, y = 0 } = {}) { const at = (v) => v.map((q, i) => tidy(q * k + (i % 2 ? y : x), decimals)); return subs.map((s) => `M${at(s.start).join(' ')}${s.segments.map(([t, ...v]) => t + at(v).join(' ')).join('')}${s.closed ? 'Z' : ''}`).join(''); }
export const esc = (s) => String(s).replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** Layers as a clean SVG. `flat` paints everything one colour and cuts what reads as paper, using a mask-free path. */
export function writeSVG(layers, { frame = boxOf(layers), pad = 0, title = '', flat = null, decimals = 2, style = '', before = '', square = false } = {}) {
  let [a, b, c, d] = frame, w = c - a, h = d - b; if (square) { const s = Math.max(w, h); a -= (s - w) / 2; b -= (s - h) / 2; w = h = s; }
  a -= pad; b -= pad; w += 2 * pad; h += 2 * pad; const ink = flat && inkOf(layers), move = { x: -a, y: -b, decimals };
  if (flat && ink.includes(0)) throw new Error('Light shapes lie on dark ones, so one colour needs real holes. Draw them with cut() or join the paths with fill-rule evenodd.');
  const one = layers.every((l) => l.fill === layers[0].fill && l.opacity === 1), paths = layers.map((l) => `<path${flat || one ? '' : ` fill="${l.fill}"`}${l.opacity < 1 && !flat ? ` fill-opacity="${tidy(l.opacity, 2)}"` : ''}${l.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''} d="${toD(l.subs, move)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tidy(w, 2)} ${tidy(h, 2)}"${flat || one ? ` fill="${flat || layers[0].fill}"` : ''}${title ? ' role="img"' : ' aria-hidden="true"'}>${title ? `<title>${esc(title)}</title>` : ''}${style ? `<style>${style}</style>` : ''}${before}${paths}</svg>\n`;
}

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type, 'latin1'), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length, 0); body.copy(out, 4); let c = 0xffffffff; for (const b of body) c = CRC[(c ^ b) & 255] ^ (c >>> 8); out.writeUInt32BE((c ^ 0xffffffff) >>> 0, body.length + 4); return out; };
export function png(pixels, w, h = w) { const raw = Buffer.alloc((w * 4 + 1) * h), src = Buffer.from(pixels.buffer, pixels.byteOffset, pixels.byteLength); for (let y = 0; y < h; y++) src.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); }
/** An .ico holding PNGs: [{ size, data }]. */
export function ico(images) { const head = Buffer.alloc(6 + 16 * images.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4); let at = head.length; images.forEach(({ size, data }, i) => { const e = 6 + 16 * i; head[e] = head[e + 1] = size >= 256 ? 0 : size; head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(data.length, e + 8); head.writeUInt32LE(at, e + 12); at += data.length; }); return Buffer.concat([head, ...images.map((q) => q.data)]); }
