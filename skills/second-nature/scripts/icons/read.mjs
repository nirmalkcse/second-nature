/**
 * second-nature · icons/read.mjs
 *
 * An icon as its parts, for checking and painting a whole set in under a second. logo/draw.mjs reads the shapes; this
 * keeps what it throws away and a family check needs: which lines are live, how thick, with which ends and corners,
 * and the colours as they were written.
 *
 *   readIcon(source)            { view, hasView, parts, layers, colours, broken, unread }
 *   strokePolygons(subs, …)     a line of some width as overlapping polygons, all turning the same way
 *   picture(icon, size, …)      RGBA pixels of one icon in its own frame
 *
 * parts    [{ kind: 'line' | 'fill', subs, colour, width, cap, join, opacity }] in units of the viewBox, transforms applied
 * layers   the same, ready for paint() in logo/draw.mjs
 * broken   what stops it from being an icon file: text, a picture, no viewBox. unread: what was not measured
 *
 * Exports: readIcon, strokePolygons, picture, frameOf, plain. Importing runs nothing.
 */
import { flatten } from '../../assets/logo.js';
import { paint, readSVG } from '../logo/draw.mjs';

const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1], m[2] ?? m[3]]));
const rules = (s = '') => Object.fromEntries(s.split(';').map((r) => { const i = r.indexOf(':'); return i < 0 ? null : [r.slice(0, i).trim(), r.slice(i + 1).trim()]; }).filter(Boolean));
const number = (v, d) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : d);
const SHAPES = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
const ASIDE = new Set(['defs', 'clippath', 'mask', 'symbol', 'pattern', 'filter', 'lineargradient', 'radialgradient', 'title', 'desc', 'style', 'metadata', 'marker']);

/** Path data with its arcs written out in full. Optimisers write "a.75.75 0 01.53 1.28"; the shared path reader takes ".75.75" for one number. */
export const plain = (d) => String(d).replace(/([aA])([^a-df-zA-DF-Z]*)/g, (all, letter, body) => { const n = '([-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?)[\\s,]*', out = [...body.matchAll(new RegExp(`${n}${n}${n}([01])[\\s,]*([01])[\\s,]*${n}${n}`, 'gi'))].map((m) => m.slice(1, 8).join(' ')); return out.length ? `${letter}${out.join(' ')}` : all; });

/** Where a transform list sends a unit square: how much it enlarges a line, and nothing else. */
const enlarges = (transform) => { if (!transform) return 1; const [s] = readSVG(`<svg viewBox="0 0 1 1"><path transform="${transform}" d="M0 0H1V1H0Z"/></svg>`).layers[0].subs, a = s.start, [, bx, by] = s.segments[0], [, cx, cy] = s.segments[1]; return Math.sqrt(Math.abs((bx - a[0]) * (cy - by) - (by - a[1]) * (cx - bx))) || 1; };
/** The geometry of one element, by the reader the logo tools use, with its paint taken off so that a line stays a line. */
function geometry(tag, a, transform) {
  if (tag === 'line') { tag = 'path'; a = { d: `M${number(a.x1, 0)} ${number(a.y1, 0)}L${number(a.x2, 0)} ${number(a.y2, 0)}` }; }
  const keep = ['d', 'points', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r'].filter((k) => a[k] !== undefined).map((k) => `${k}="${k === 'd' ? plain(a[k]) : a[k]}"`).join(' ');
  let subs; try { subs = readSVG(`<svg viewBox="0 0 1 1"><${tag} ${keep}${transform ? ` transform="${transform}"` : ''}/></svg>`).layers[0].subs; } catch { return []; }
  const shut = tag !== 'path' && tag !== 'polyline', ends = tag === 'path' ? String(a.d).split(/(?=[Mm])/).filter((p) => p.trim()).map((p) => /z\s*$/i.test(p)) : [];
  return subs.map((s, i) => { const [x, y] = s.segments.at(-1).slice(-2); return { ...s, closed: shut || !!ends[Math.min(i, ends.length - 1)] || Math.hypot(x - s.start[0], y - s.start[1]) < 1e-6 }; });
}

/** Any colour as it was written, in one spelling. Colour that is not stated is black, which SVG paints by default. */
function spelled(v) { const s = String(v).trim().toLowerCase(); if (s === 'currentcolor') return 'currentColor'; if (s === 'black') return '#000000'; if (s === 'white') return '#ffffff'; if (/^#[0-9a-f]{3}$/.test(s)) return `#${[...s.slice(1)].map((c) => c + c).join('')}`; return s.startsWith('url(') ? 'a gradient' : s; }
const gone = (v) => v === undefined || v === null || /^(none|transparent)$/i.test(v);
const dyed = (v) => { try { return /^currentcolor$/i.test(v) || /^var\(|^url\(/i.test(v) ? '#000000' : readSVG(`<svg viewBox="0 0 1 1"><path fill="${v}" d="M0 0H1V1Z"/></svg>`).layers[0].fill; } catch { return '#000000'; } };

/** A line `width` wide as polygons that lie over each other. Filled by the nonzero rule they are one shape. */
export function strokePolygons(subs, width, { cap = 'butt', join = 'miter', tolerance = 0.03 } = {}) {
  const r = width / 2, out = [], disc = (x, y) => { const n = Math.max(10, Math.min(40, Math.ceil(Math.PI / Math.acos(1 - Math.min(0.5, tolerance / Math.max(r, 1e-6)))))); out.push(Array.from({ length: n }, (_, i) => { const a = (-2 * Math.PI * i) / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; })); };
  for (const s of subs) {
    let p = flatten([s], tolerance)[0] || []; p = p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 1e-6);
    if (s.closed && p.length > 1 && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 1e-6) p.pop();
    if (p.length < 2) { if (p.length && cap !== 'butt') cap === 'round' ? disc(...p[0]) : out.push([[p[0][0] - r, p[0][1] + r], [p[0][0] + r, p[0][1] + r], [p[0][0] + r, p[0][1] - r], [p[0][0] - r, p[0][1] - r]]); continue; }
    const n = s.closed ? p.length : p.length - 1, unit = (i) => { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    for (let i = 0; i < n; i++) {
      let a = p[i], b = p[(i + 1) % p.length]; const [ux, uy] = unit(i), nx = -uy * r, ny = ux * r;
      if (cap === 'square' && !s.closed) { if (!i) a = [a[0] - ux * r, a[1] - uy * r]; if (i === n - 1) b = [b[0] + ux * r, b[1] + uy * r]; }
      out.push([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
      if (i === n - 1 && !s.closed) continue;
      const [vx, vy] = unit((i + 1) % p.length), cross = ux * vy - uy * vx, dot = ux * vx + uy * vy, [x, y] = p[(i + 1) % p.length]; if (Math.abs(cross) < 1e-4 && dot > 0) continue;
      if (join === 'round' || dot > 0.9) { disc(x, y); continue; }
      const side = cross > 0 ? -1 : 1, c = [x - uy * r * side, y + ux * r * side], d = [x - vy * r * side, y + vx * r * side], half = Math.sqrt(Math.max(1e-9, (1 + dot) / 2)); // the outer edge of the corner: a bevel, or a point if it is not too long
      const tri = [[x, y], c]; if (join === 'miter' && 1 / half <= 4) { const m = [c[0] + d[0] - 2 * x, c[1] + d[1] - 2 * y], l = Math.hypot(...m) || 1; tri.push([x + (m[0] / l) * (r / half), y + (m[1] / l) * (r / half)]); } tri.push(d); out.push(side > 0 ? tri.reverse() : tri);
    }
    if (cap === 'round' && !s.closed) { disc(...p[0]); disc(...p.at(-1)); }
  }
  // paint() counts turns, so every polygon has to turn the same way.
  return out.map((q) => (q.reduce((a, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]; return a + x * v - u * y; }, 0) < 0 ? q.reverse() : q));
}

/** Reads one SVG icon. It never throws on a bad file: what is wrong is in `broken`. */
export function readIcon(source) {
  const text = String(source).replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi, ''), root = text.match(/<svg\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/i), broken = [], unread = new Set(), parts = [];
  if (!root) return { view: [0, 0, 24, 24], hasView: false, parts, layers: [], colours: [], broken: ['no <svg> element'], unread: [] };
  const top = attrs(root[1]), box = (top.viewBox || '').trim().split(/[\s,]+/).map(Number), hasView = box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0, view = hasView ? box : [0, 0, number(top.width, 24), number(top.height, 24)];
  if (!hasView) broken.push(top.viewBox ? 'a viewBox that is not four numbers' : 'no viewBox');
  const css = {}; for (const [, body] of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) for (const [, names, rule] of body.replace(/<!\[CDATA\[|\]\]>/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const n of names.split(',')) { const k = n.trim(); if (/^\.[\w-]+$/.test(k)) css[k.slice(1)] = { ...css[k.slice(1)], ...rules(rule) }; }
  const inherit = (p, a) => { const s = { ...a, ...Object.assign({}, ...String(a.class || '').split(/\s+/).map((k) => css[k] || {})), ...rules(a.style) }, given = (k, was) => (s[k] === undefined || s[k] === 'inherit' ? was : s[k]); return { fill: given('fill', p.fill), stroke: given('stroke', p.stroke), width: number(s['stroke-width'], p.width), cap: given('stroke-linecap', p.cap), join: given('stroke-linejoin', p.join), rule: given('fill-rule', p.rule), opacity: p.opacity * number(s.opacity, 1), fo: number(s['fill-opacity'], p.fo), so: number(s['stroke-opacity'], p.so), at: a.transform ? `${p.at} ${a.transform}`.trim() : p.at, off: p.off || s.display === 'none' || s.visibility === 'hidden', still: p.still || s['vector-effect'] === 'non-scaling-stroke' }; };
  const stack = [inherit({ fill: 'black', stroke: 'none', width: 1, cap: 'butt', join: 'miter', rule: 'nonzero', opacity: 1, fo: 1, so: 1, at: '' }, { ...top, transform: undefined })]; let aside = 0;
  for (const [, close, name, body, self] of text.slice(root.index + root[0].length).matchAll(/<(\/?)([\w:]+)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g)) {
    const tag = name.toLowerCase(); if (ASIDE.has(tag)) { if (!self) aside += close ? -1 : 1; if (!close && /^(clippath|mask|filter)$/.test(tag)) unread.add(`<${name}>`); continue; }
    if (aside > 0) continue; if (tag === 'g' || tag === 'svg' || tag === 'a') { if (close) { if (stack.length > 1) stack.pop(); } else if (!self) stack.push(inherit(stack.at(-1), attrs(body))); continue; }
    if (close) continue; if (tag === 'text') { broken.push('live text'); continue; } if (tag === 'image' || tag === 'foreignobject') { broken.push('a picture inside it'); continue; } if (tag === 'use') { unread.add('<use>'); continue; }
    if (!SHAPES.has(tag)) continue; const a = attrs(body), s = inherit(stack.at(-1), a); if (s.off || !s.opacity) continue; const subs = gone(s.fill) && gone(s.stroke) ? [] : geometry(tag, a, s.at); if (!subs.length) continue;
    if (!gone(s.fill) && tag !== 'line' && s.fo) parts.push({ kind: 'fill', subs, colour: spelled(s.fill), rule: s.rule, opacity: s.opacity * s.fo });
    if (!gone(s.stroke) && s.width > 0 && s.so) parts.push({ kind: 'line', subs, colour: spelled(s.stroke), width: s.width * (s.still ? 1 : enlarges(s.at)), cap: s.cap, join: s.join, opacity: s.opacity * s.so });
  }
  const layers = parts.map((p) => ({ subs: p.subs, points: p.kind === 'line' ? strokePolygons(p.subs, p.width, { ...p, tolerance: view[2] / 800 }) : flatten(p.subs, view[2] / 800), fill: dyed(p.colour), rule: p.kind === 'line' ? 'nonzero' : p.rule, opacity: p.opacity })).filter((l) => l.points.length);
  if (!layers.length && !broken.length) broken.push('nothing in it that prints');
  return { view, hasView, parts, layers, colours: [...new Set(parts.map((p) => p.colour))], broken: [...new Set(broken)], unread: [...unread] };
}

/** The icon's own frame as a square, so that a wide one is not stretched. */
export const frameOf = ({ view: [x, y, w, h] }) => { const s = Math.max(w, h); return [x + w / 2 - s / 2, y + h / 2 - s / 2, x + w / 2 + s / 2, y + h / 2 + s / 2]; };
/** One icon at one size: RGBA, or ink from 0 to 1 with { ink: true }. */
export const picture = (icon, size, options = {}) => paint(icon.layers, { width: size, frame: frameOf(icon), ...options });
