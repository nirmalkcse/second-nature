#!/usr/bin/env node
/**
 * second-nature · light.mjs
 *
 * One lamp for a whole design. It makes a family of shadows that all come from that lamp, with the edge that catches
 * it, for a light and a dark theme; it makes gradients in even steps and says where they will band; and it finds what
 * gives a borrowed or mixed set away.
 *
 *   node light.mjs make --angle 90 --height far --ground "#b9e4d5" --levels 4 [--out lamp.css] [--show lamp.html]
 *   node light.mjs make --ground "#f4f6f8" --as json
 *   node light.mjs gradient "#082542" "#16324f" --steps 9 --long 1600px       even steps, and will it band?
 *   node light.mjs gradient "#b9e4d5" "#5f9fb5" --long 3m --out sky.png --size 2400x800     a dithered picture
 *   node light.mjs check styles.css page.html shot.png
 *
 * make     --angle: where the lamp stands, in degrees, 90 above, 120 above and to the left, 60 above and to the right
 *          --height near|mid|far: a far lamp gives crisp shadows in step, a near one soft shadows that run away
 *          --ground, the page · --dark, its dark twin (else worked out) · --levels 1 to 6 · --prefix lamp · --as css|json
 * gradient --steps 9 · --via "#…" · --long 1600px or 3m, the way it runs · --out file.png with --size 1600x900 · --down
 * check    a .css file is read; an .html page is read and, where a browser is here, asked what it really draws;
 *          a .png is searched for bands. --json · --force to write over a file
 *
 * What a dark theme does instead: a shadow cannot be seen on a page that is dark already, so each level gets a lighter
 * surface and a thin light edge, and a shadow stays only to part a menu from what it covers.
 *
 * Limits: check knows the ground under a shadow only where a browser is here; from a stylesheet it takes the page's own
 * colour. In a picture it looks for bands and not for lamps. Exits: 0 ok, 1 findings, 2 not usable as asked, 3 no browser.
 * Exports: HEIGHTS, lamp, toCSS, showPage, evenGradient, banding, grain, dithered, colourOf, parseShadow, rulesOf, shadowsIn, inUse, judge, bandsIn, checkFile, report, run.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { difference, fit, gradient, luminance, maxChroma, mix, parse, toCSS as css, toHex } from '../assets/color.js';
import { mulberry32 } from '../assets/shapes.js';
import { findBrowser, serve } from './browser.mjs';
import { decodePNG, encodePNG, linear } from './eye/raster.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d || 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Lightness as the eye steps it, 0 to 100 (CIE L*). */
const step = (colour) => { const y = luminance(typeof colour === 'string' ? colour : toHex(colour)); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
const hex = (text, what) => { try { return toHex(parse(text)); } catch { throw usage(`${what} needs a colour such as "#b9e4d5" or "oklch(88% 0.05 170)". This one is "${text}".`); } };

// ------------------------------------------------------------------ the lamp

/** soft: blur for each pixel the shadow moves. room: how high the lamp hangs, in the pixels that things stand above the page. */
export const HEIGHTS = Object.freeze({
  near: { soft: 2.8, room: 260, says: 'near: soft, and the higher things throw their shadow further than their share' },
  mid: { soft: 2.3, room: 900, says: 'at arm’s length: the middle way, right for most screens' },
  far: { soft: 1.8, room: Infinity, says: 'far off, like the sun: crisp, and every shadow in step' },
});
/** How far each level stands above the page, in pixels: page, card, menu, dialog, and two more for whoever insists. */
const STAND = [2.4, 9, 27, 62, 110, 170];
const NAMES = ['card', 'raised or hovered', 'menu', 'dialog', 'over a dialog', 'dragged'];

/** The whole family, worked out from one lamp and one ground. */
export function lamp({ angle = 90, height = 'mid', ground = '#f4f6f8', dark = null, levels = 4 } = {}) {
  if (!(angle > 0 && angle < 180)) throw usage('--angle is between 0 and 180: 90 is straight above, 120 above and to the left. A lamp from below makes everything look pressed in.');
  const H = HEIGHTS[height]; if (!H) throw usage(`--height is ${Object.keys(HEIGHTS).join(', ')}.`); if (!(Number.isInteger(levels) && levels >= 1 && levels <= 6)) throw usage('--levels is 1 to 6. People tell three or four apart.');
  let day = parse(hex(ground, '--ground')), night = dark ? parse(hex(dark, '--dark')) : null; if (day.l < 0.4) { night ||= day; day = { l: 0.965, c: Math.min(0.012, day.c), h: day.h }; } night ||= { l: 0.19, c: Math.min(0.045, day.c * 0.5 + 0.006), h: day.c < 0.008 ? 257 : day.h };
  const rad = (angle * Math.PI) / 180, way = [-Math.cos(rad), Math.sin(rad)], tint = (g) => { const h = g.c < 0.008 ? 257 : g.h, l = clamp(g.l * 0.27, 0.14, 0.25); return { l, c: Math.min(maxChroma(l, h) * 0.8, 0.018 + g.c * 0.7), h }; }; // the hue of the ground, or a breath of blue on a grey one
  const move = (d) => [round(way[0] * d, 1), round(way[1] * d, 1)], theme = (g, isDark) => {
    const ink = isDark ? { l: Math.min(0.1, g.l * 0.5), c: Math.min(0.02, g.c), h: g.h } : tint(g), room = Math.max(4, step(g) - step(ink)), alpha = (want) => round(clamp(want / room, 0.02, isDark ? 0.6 : 0.5), 3), paint = (a) => `${css(ink).slice(0, -1)} / ${a})`;
    return { ground: css(g), ink: css(ink), levels: STAND.slice(0, levels).map((z, i) => {
      const cast = (z * 0.5) / (1 - Math.min(0.75, z / H.room)), contact = Math.max(1, z * 0.055), at = [{ d: contact, blur: contact * 1.6, a: alpha(isDark ? 9 : 9.5 - i * 1.1) }, { d: Math.max(1, cast), blur: Math.max(2.5, cast * H.soft), a: alpha(isDark ? 6 + i * 2 : 8.5 - i * 0.7) }];
      const lift = isDark ? { l: g.l + 0.035 + 0.032 * i, c: Math.min(maxChroma(g.l + 0.035 + 0.032 * i, g.h), g.c + 0.002 * i), h: g.h } : { l: g.l + (1 - g.l) * (g.c > 0.02 ? 0.62 : 0.9), c: g.c * 0.45, h: g.h };
      const layers = at.map((s) => { const [x, y] = move(s.d); return { x, y, blur: round(s.blur, 1), spread: 0, alpha: s.a, colour: paint(s.a) }; });
      return { level: i + 1, name: NAMES[i], surface: css(fit(lift)), layers, shadow: layers.map((l) => `${l.x}px ${l.y}px ${l.blur}px ${l.colour}`).join(', ') };
    }), edge: (() => { const [x, y] = move(1), lit = isDark ? 0.13 : 0.65; return `inset ${x}px ${y}px 0 oklch(100% 0 0 / ${lit}), ${isDark ? 'inset 0 0 0 1px oklch(100% 0 0 / 0.08)' : `0 0 0 1px ${paint(round(clamp(4.5 / room, 0.04, 0.16), 3))}`}`; })() };
  };
  const out = { angle, height, says: H.says, falls: fallsTo(way), light: theme(day, false), dark: theme(night, true), notes: [] };
  if (levels > 4) out.notes.push(`${levels} levels: people read three or four, and the rest only as "somewhere above".`); if (step(day) < 45) out.notes.push('On a ground this deep a shadow has little room to be darker. Let the surfaces do the work, as in the dark theme.');
  out.notes.push('In the dark theme a level is a lighter surface with a light edge. The shadow there only parts a menu from what it covers.'); return out;
}
const fallsTo = ([x, y]) => { const across = x > 0.17 ? 'to the right' : x < -0.17 ? 'to the left' : ''; return [y > 0.17 ? 'down' : y < -0.17 ? 'up' : '', across].filter(Boolean).join(' and ') || 'nowhere'; };

export function toCSS(L, { prefix = 'lamp' } = {}) {
  const block = (t, pad) => [`--${prefix}-ground: ${t.ground};`, ...t.levels.map((l) => `--${prefix}-surface-${l.level}: ${l.surface};`), ...t.levels.map((l) => `--${prefix}-shadow-${l.level}: ${l.shadow};`), `--${prefix}-edge: ${t.edge};`].map((s) => pad + s).join('\n');
  return `/* One lamp at ${L.angle} degrees, ${L.says}. Every shadow falls ${L.falls}.
   Each is two: a tight one where the thing meets the page, and one it throws. Higher is further, wider and fainter.
   Dark theme: a lighter surface and a light edge instead, because a shadow cannot be seen on a dark page. */
:root {
  color-scheme: light dark;
${block(L.light, '  ')}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${block(L.dark, '    ')}
  }
}
:root[data-theme="dark"] {
${block(L.dark, '  ')}
}
${L.light.levels.map((l) => `.${prefix}-${l.level} { background: var(--${prefix}-surface-${l.level}); box-shadow: var(--${prefix}-edge), var(--${prefix}-shadow-${l.level}); } /* ${l.name} */`).join('\n')}
/* High-contrast modes take shadows away: leave an edge that stays. */
@media (forced-colors: active) { ${L.light.levels.map((l) => `.${prefix}-${l.level}`).join(', ')} { border: 1px solid CanvasText; } }
`;
}

/** A page to look at: every level on its ground, in both themes. */
export function showPage(L, { prefix = 'lamp' } = {}) {
  const pane = (theme, says) => `<section data-t="${theme}"><h2>${says}</h2><div>${L.light.levels.map((l) => `<p class="${prefix}-${l.level}"><b>${l.level}</b>${l.name}</p>`).join('')}</div></section>`, t = (name, x) => `[data-t="${name}"]{--${prefix}-ground:${x.ground};${x.levels.map((l) => `--${prefix}-surface-${l.level}:${l.surface};--${prefix}-shadow-${l.level}:${l.shadow};`).join('')}--${prefix}-edge:${x.edge};background:var(--${prefix}-ground)}`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>One lamp, ${L.angle} degrees</title><style>
${toCSS(L, { prefix })}
body{margin:0;font:15px/1.4 system-ui,"Segoe UI",Helvetica,Arial,sans-serif;display:grid;grid-template-columns:1fr 1fr;min-height:100vh}
section{padding:56px 56px 96px}[data-t=light]{color:${css({ l: 0.24, c: 0.02, h: 257 })}}[data-t=dark]{color:${css({ l: 0.93, c: 0.01, h: 257 })}}h2{font-size:17px;margin:0 0 48px;max-width:26em}
section>div{display:grid;gap:52px}section p{margin:0;padding:26px 28px;border-radius:10px}b{display:inline-block;width:1.6em}
${t('light', L.light)}${t('dark', L.dark)}</style><body>${pane('light', `The lamp stands at ${L.angle} degrees, so shadows fall ${L.falls}`)}${pane('dark', 'In the dark, the surface gets lighter')}</body></html>\n`;
}

// ------------------------------------------------------------------ gradients

/** "1600px" or "3m" → { px } or { mm }. */
const lengthOf = (text) => { const m = /^(\d+(?:\.\d+)?)\s*(px|mm|cm|m|in|ft)$/.exec(String(text).trim()); if (!m) throw usage('--long is the length the gradient runs over, with a unit: 1600px, 40cm or 3m.'); return m[2] === 'px' ? { px: Number(m[1]) } : { mm: Number(m[1]) * { mm: 1, cm: 10, m: 1000, in: 25.4, ft: 304.8 }[m[2]] }; };

/** Steps that look equally far apart. assets/color.js (as in `palettes gradient`) finds the way round the grey; this walks it at an even pace. */
export function evenGradient(from, to, { steps = 9, via } = {}) {
  if (!(Number.isInteger(steps) && steps >= 2 && steps <= 64)) throw usage('--steps is a whole number from 2 to 64.');
  const road = gradient(from, to, { steps: 63, ...(via ? { via } : {}) }), s = road.stops, far = [0]; for (let i = 1; i < s.length; i++) far.push(far[i - 1] + difference(s[i - 1], s[i])); const all = far.at(-1);
  const at = (t) => { const want = t * all; let i = 1; while (i < far.length - 1 && far[i] < want) i++; const gap = far[i] - far[i - 1]; return mix(s[i - 1], s[i], gap ? clamp((want - far[i - 1]) / gap, 0, 1) : 0); };
  const stops = Array.from({ length: steps }, (_, i) => (i === 0 ? hex(from, 'from') : i === steps - 1 ? hex(to, 'to') : toHex(at(i / (steps - 1))))), gaps = stops.slice(1).map((c, i) => difference(stops[i], c)), hues = [parse(from), parse(to)], turn = hues.every((c) => c.c > 0.03) ? Math.abs(((hues[0].h - hues[1].h + 540) % 360) - 180) : 0;
  return { stops, at, even: round(Math.min(...gaps) / Math.max(...gaps, 1e-9), 2), least: round(Math.min(...stops.map((c) => parse(c).c)), 3), muddy: road.muddy, turn: round(turn), css: `linear-gradient(90deg, ${stops.join(', ')})` };
}

/** What 8 bits make of it: how many different colours there are, how wide each lies, and how strong the step between them is. */
export function banding(at, long) {
  const seen = []; let last = ''; for (let i = 0; i <= 6000; i++) { const c = toHex(at(i / 6000)); if (c !== last) { seen.push(c); last = c; } }
  const y = seen.map((c) => luminance(c)), jumps = y.slice(1).map((v, i) => Math.abs(v - y[i]) / (Math.max(v, y[i]) + 0.005)).sort((a, b) => a - b), strong = jumps.length ? jumps[Math.floor(jumps.length * 0.75)] : 0, wide = (long.px ?? long.mm) / seen.length;
  const limit = long.px ? 8 : 4, shows = seen.length > 1 && wide >= limit && strong >= 0.009; return { colours: seen.length, wide: round(wide, 1), unit: long.px ? 'px' : 'mm', step: round(strong * 100, 1), shows };
}

/** Grain to lay over a CSS gradient: one small tile of noise that joins itself. strength is in steps of one in 256; light and dark specks are weighed so that the colour under them keeps its place. */
export const grain = (over = '#808080', strength = 5) => { const v = clamp(fine(over).reduce((a, b) => a + b, 0) / 3, 12, 243), speck = (id, seed, tone, share) => `<filter id='${id}' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${tone} 0 0 0 0 ${tone} 0 0 0 0 ${tone} 2.4 0 0 0 -.7'/></filter><rect width='192' height='192' filter='url(#${id})' opacity='${round(share, 3)}'/>`; return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='192' height='192'>${speck('a', 11, 1, strength / (255 - v))}${speck('b', 23, 0, strength / v)}</svg>`.replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`; };

/** The gradient as a picture, with noise of one step in 256 added before rounding, which is what removes bands and nothing else. */
export function dithered(at, width, height, { down = false, seed = 7, noise = 1 } = {}) {
  const rnd = mulberry32(seed), n = down ? height : width, data = new Uint8ClampedArray(width * height * 4), line = new Float32Array(n * 3), K = 256, pal = Array.from({ length: K + 1 }, (_, i) => fine(at(i / K)));
  for (let i = 0; i < n; i++) { const u = (i / Math.max(1, n - 1)) * K, a = Math.min(K - 1, Math.floor(u)), f = u - a; for (let c = 0; c < 3; c++) line[i * 3 + c] = pal[a][c] + (pal[a + 1][c] - pal[a][c]) * f; }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const o = (y * width + x) * 4, i = (down ? y : x) * 3; for (let c = 0; c < 3; c++) data[o + c] = Math.round(line[i + c] + (rnd() - rnd()) * noise); data[o + 3] = 255; } return { width, height, data };
}
/** A colour in bytes that are not yet rounded. */
function fine(colour) { const c = parse(colour), r = (c.h * Math.PI) / 180, a = c.c * Math.cos(r), b = c.c * Math.sin(r), l = (c.l + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (c.l - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (c.l - 0.0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => 255 * (v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055)); }

// ------------------------------------------------------------------ reading shadows

/** Split at commas or spaces that are not inside brackets. */
const split = (text, at) => { const out = ['']; let deep = 0; for (const ch of text) { if (ch === '(') deep++; if (ch === ')') deep--; if (!deep && (at === ',' ? ch === ',' : /\s/.test(ch))) out.push(''); else out[out.length - 1] += ch; } return out.map((s) => s.trim()).filter(Boolean); };
const NAMED = { black: '#000000', white: '#ffffff', gray: '#808080', grey: '#808080', navy: '#000080', red: '#ff0000', silver: '#c0c0c0', dimgray: '#696969', darkslategray: '#2f4f4f' };
const part = (v, of = 1) => (v === undefined ? 1 : /%$/.test(v) ? parseFloat(v) / 100 : parseFloat(v) / of);
/** Any CSS colour we can work out → { l, c, h, a }, or null. */
export function colourOf(text) {
  const t = text.trim().toLowerCase(); if (t === 'transparent') return { l: 0, c: 0, h: 0, a: 0 }; if (NAMED[t]) return { ...parse(NAMED[t]), a: 1 };
  let m = /^#([0-9a-f]{3,8})$/.exec(t); if (m) { let h = m[1]; if (h.length < 5) h = [...h].map((x) => x + x).join(''); return h.length === 6 || h.length === 8 ? { ...parse(`#${h.slice(0, 6)}`), a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 } : null; }
  m = /^(rgba?|hsla?|oklch)\((.*)\)$/s.exec(t); if (m) { const v = m[2].split(/[\s,/]+/).filter(Boolean); if (v.length < 3 || v.some((x) => !/^[-+]?[\d.]+(%|deg)?$/.test(x))) return null; const a = part(v[3]);
    if (m[1] === 'oklch') return { l: part(v[0]), c: parseFloat(v[1]), h: parseFloat(v[2]), a }; if (m[1][0] === 'r') return { ...parse(`#${v.slice(0, 3).map((x) => Math.round(clamp(part(x, 255) * 255, 0, 255)).toString(16).padStart(2, '0')).join('')}`), a };
    const h = parseFloat(v[0]) / 30, s = part(v[1], 100), l = part(v[2], 100), f = (n) => { const k = (n + h) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return { ...parse(`#${[f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`), a }; }
  m = /^color-mix\(in [\w-]+(?: \w+ hue)?,(.*)\)$/s.exec(t); if (m) { const two = split(m[1], ',').map((p) => { const q = /\s([\d.]+)%$/.exec(p); return [colourOf(q ? p.slice(0, q.index) : p), q ? Number(q[1]) / 100 : null]; }); if (two.length === 2 && two.every(([c]) => c)) { const k = two[0][1] ?? 1 - (two[1][1] ?? 0.5), [[A], [B]] = two; return !B.a ? { ...A, a: A.a * k } : !A.a ? { ...B, a: B.a * (1 - k) } : { ...mix(A, B, 1 - k), a: A.a * k + B.a * (1 - k) }; } }
  m = /^light-dark\((.*)\)$/s.exec(t); if (m) return colourOf(split(m[1], ',')[0]); return null;
}
/** A box-shadow, text-shadow or drop-shadow() → its layers in px. What cannot be read is left out. */
export function parseShadow(value) {
  return split(String(value).replace(/!important/, ''), ',').map((one) => { const words = split(one, ' '), inset = words.includes('inset'), sizes = [], rest = []; for (const w of words) { const m = /^(-?[\d.]+)(px|rem|em)?$/.exec(w); if (m && (m[2] || Number(m[1]) === 0)) sizes.push(Number(m[1]) * (m[2] && m[2] !== 'px' ? 16 : 1)); else if (w !== 'inset') rest.push(w); } const colour = rest.length === 1 ? colourOf(rest[0]) : rest.length ? null : { l: 0, c: 0, h: 0, a: 1 }; return sizes.length >= 2 ? { inset, x: sizes[0], y: sizes[1], blur: sizes[2] || 0, spread: sizes[3] || 0, colour } : null; }).filter(Boolean);
}

/** Every rule of a stylesheet: { selector, dark, body: [[name, value]] }. Enough of CSS for this job, nested at-rules included. */
export function rulesOf(text) {
  const out = [], src = text.replace(/\/\*[\s\S]*?\*\//g, ''); const walk = (from, to, dark, outer) => { let i = from; while (i < to) { const open = src.indexOf('{', i); if (open < 0 || open >= to) break; let deep = 1, end = open + 1; while (end < to && deep) { if (src[end] === '{') deep++; if (src[end] === '}') deep--; end++; } const head = src.slice(i, open).split(';').pop().trim(), night = dark || /prefers-color-scheme:\s*dark|\.dark\b|data-(theme|mode)[^\]]*dark/.test(head), inner = src.slice(open + 1, end - 1);
    if (/^@(media|supports|layer|container|scope|starting-style)/.test(head)) walk(open + 1, end - 1, night, outer); else if (!/^@(keyframes|-webkit-keyframes|font-face|property|page)/.test(head)) { const own = inner.replace(/[^;{}]*\{[^{}]*\}/g, ''), body = split2(own); out.push({ selector: head.replace(/\s+/g, ' ').slice(0, 80), dark: night, body }); if (inner.includes('{')) walk(open + 1, end - 1, night, head); } i = end; } };
  const split2 = (body) => { const list = []; let deep = 0, now = ''; for (const ch of body) { if (ch === '(') deep++; if (ch === ')') deep--; if (ch === ';' && !deep) { list.push(now); now = ''; } else now += ch; } list.push(now); return list.map((d) => { const k = d.indexOf(':'); return k > 0 ? [d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim()] : null; }).filter(Boolean); };
  walk(0, src.length, false, ''); return out;
}
/** The shadows a stylesheet writes, with var() worked out, and the page's own ground if it says it. */
export function shadowsIn(text) {
  const rules = rulesOf(text), vars = { false: new Map(), true: new Map() }; for (const r of rules) for (const [k, v] of r.body) if (k.startsWith('--') && !vars[r.dark].has(k)) vars[r.dark].set(k, v);
  const full = (v, dark, deep = 0) => { if (deep > 8) return v; const i = v.search(/\bvar\(/); if (i < 0) return v; let d = 0, e = i + 3; do { if (v[e] === '(') d++; if (v[e] === ')') d--; e++; } while (d && e < v.length); const [name, ...other] = split(v.slice(i + 4, e - 1), ','), found = (dark && vars.true.get(name)) || vars.false.get(name) || vars.true.get(name) || other.join(','); return full(`${v.slice(0, i)}${found || 'unknown'}${v.slice(e)}`, dark, deep + 1); };
  const list = [], add = (selector, dark, prop, value) => { const layers = parseShadow(value); if (layers.length) list.push({ selector, dark, prop, layers }); };
  for (const r of rules) for (const [k, v] of r.body) { if (k === 'box-shadow' || k === '-webkit-box-shadow' || k === 'text-shadow') { if (!/^(none|inherit|initial|unset)/.test(v)) add(r.selector, r.dark, k, full(v, r.dark)); } else if (k === 'filter' || k === '-webkit-filter') { const f = full(v, r.dark); for (const m of f.matchAll(/drop-shadow\(((?:[^()]|\([^()]*\))*)\)/g)) add(r.selector, r.dark, 'drop-shadow', m[1]); } else if (/^--.*(shadow|elevation|lift)/.test(k) && !/(ink|colou?r|hue)$/.test(k)) add(k, r.dark, 'token', full(v, r.dark)); }
  const groundOf = (dark) => { for (const want of [/^body$/, /^(html|:root)$/, /\bbody\b/, /^main$|\bpage\b/]) for (const r of rules.filter((q) => q.dark === dark && q.selector.split(',').some((s) => want.test(s.trim())))) for (const [k, v] of r.body) if (k === 'background' || k === 'background-color') { const c = split(full(v, dark), ' ').map(colourOf).find((x) => x && x.a > 0.9); if (c) return c; } return null; };
  return { shadows: list, ground: groundOf(false), night: groundOf(true) };
}

/** The styles a page carries itself or links to beside it. */
function stylesOf(file) {
  const text = readFileSync(file, 'utf8'), parts = [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]); for (const m of text.matchAll(/<link\b[^>]*>/gi)) { const href = /\bhref\s*=\s*["']([^"'?#]+\.css)/i.exec(m[0])?.[1]; if (href && !/^(https?:)?\/\//.test(href)) { const f = resolve(dirname(file), href); if (existsSync(f)) parts.push(readFileSync(f, 'utf8')); } }
  for (const [i, m] of [...text.matchAll(/<(\w+)\b[^>]*\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].entries()) parts.push(`${m[1]}:nth-inline(${i + 1}) { ${(m[2] ?? m[3]).replace(/&quot;/g, '"')} }`); return parts.join('\n');
}

/** Runs in the page: each shadow that is drawn, and the colour of what it falls on. Sent as source, so it uses nothing from here. */
function ask(w) {
  const d = w.document, out = [], solid = (c) => { const m = /^rgba?\(([^)]+)\)$/.exec(c); if (!m) return c && c !== 'transparent' ? c : null; const v = m[1].split(/[\s,/]+/).map(Number); return v.length < 4 || v[3] > 0.9 ? c : null; };
  for (const el of d.querySelectorAll('body, body *')) { const s = w.getComputedStyle(el), q = el.getBoundingClientRect(); if (q.width < 4 || q.height < 4 || s.visibility === 'hidden') continue; const drop = /drop-shadow\((.*)\)/.exec(s.filter)?.[1]; const list = [['box-shadow', s.boxShadow], ['text-shadow', s.textShadow], ['drop-shadow', drop]].filter(([, v]) => v && v !== 'none'); if (!list.length) continue;
    let up = el.parentElement, ground = null; while (up && !ground) { const c = w.getComputedStyle(up); if (c.backgroundImage !== 'none') { ground = 'picture'; break; } ground = solid(c.backgroundColor); up = up.parentElement; } const name = el.tagName.toLowerCase() + (el.id ? `#${el.id}` : typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : ''); for (const [prop, value] of list) out.push({ selector: name, prop, value, ground: ground || 'rgb(255, 255, 255)' }); if (out.length > 600) break; }
  return out;
}
/** What a page really draws. Rejects with ENOBROWSER when there is nothing to draw it with. */
export async function inUse(target, { timeoutMs = 30_000 } = {}) {
  const browser = findBrowser(); if (!browser) throw Object.assign(new Error('No Chrome, Edge, Chromium or Brave found.'), { code: 'ENOBROWSER' });
  let done; const answer = new Promise((r) => { done = r; }), profile = mkdtempSync(join(tmpdir(), 'sn-light-')), site = await serve(target, async (req, res, at) => {
    if (req.url === '/__sn/light') { res.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html><iframe id="f" style="color-scheme:light" width="1280" height="900" src="${at.replace(/"/g, '%22')}"></iframe><script>const ask=${ask};f.onload=()=>setTimeout(()=>{let r;try{r=ask(f.contentWindow)}catch(e){r=[]}fetch('/__sn/lit',{method:'POST',body:JSON.stringify(r)})},500)</script>`); return true; }
    if (req.url === '/__sn/lit') { let body = ''; for await (const c of req) body += c; res.end('ok'); done(JSON.parse(body)); return true; } return false; });
  let child, timer; try {
    child = spawn(browser.path, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--disable-background-networking', '--blink-settings=preferredColorScheme=1', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `${site.base}/__sn/light`], { stdio: 'ignore', windowsHide: true });
    return await Promise.race([answer, new Promise((_, no) => { child.once('error', () => no(Object.assign(new Error('The browser did not start.'), { code: 'EMEASURE' }))); timer = setTimeout(() => no(Object.assign(new Error('The page did not answer in time.'), { code: 'EMEASURE' })), timeoutMs); })]);
  } finally { clearTimeout(timer); child?.kill(); site.close(); for (let i = 0; i < 6; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await new Promise((r) => setTimeout(r, 200)); } } }
}

// ------------------------------------------------------------------ judging

const isLight = (c) => c && c.l > 0.75, hard = 0.5;
const named = (list) => { const n = [...new Set(list.map((s) => s.selector))]; return `${n.slice(0, 3).join(', ')}${n.length > 3 ? ` and ${n.length - 3} more` : ''}`; };
const compass = (x, y) => fallsTo([x / Math.hypot(x, y), y / Math.hypot(x, y)]);
/** The layer that shows where the lamp is: the dark one outside the thing that moved furthest. Rings, glows, pressed letters and shading inside have none. */
const thrown = (s) => s.layers.filter((l) => !l.inset && !isLight(l.colour) && Math.hypot(l.x, l.y) >= 0.75 && (l.colour?.a ?? 1) > 0.02).sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y))[0];

/** shadows: [{ selector, dark, prop, layers, ground }] → { findings, holds, facts }. */
export function judge({ shadows, ground = null, night = null }) {
  const findings = [], holds = [], say = (id, level, said, fix) => findings.push({ id, level, said, fix }), key = (s) => s.layers.map((l) => [l.inset, l.x, l.y, l.blur, l.spread, l.colour && [round(l.colour.l, 2), round(l.colour.a, 2)]].join()).join('|'), kinds = new Map(); for (const s of shadows) { const k = `${s.dark}|${s.prop === 'text-shadow'}|${key(s)}`; if (!kinds.has(k)) kinds.set(k, { ...s, all: [] }); kinds.get(k).all.push(s); }
  const list = [...kinds.values()], facts = { shadows: shadows.length, kinds: list.length }; if (!list.length) return { findings, holds: ['no shadows'], facts };
  // Lamps
  const lit = list.map((s) => ({ s, l: thrown(s) })).filter((q) => q.l), groups = []; for (const q of lit) { const a = Math.atan2(q.l.y, q.l.x), g = groups.find((p) => Math.abs(((a - p.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.3); if (g) g.list.push(q); else groups.push({ a, list: [q] }); } groups.sort((p, q) => q.list.length - p.list.length); facts.lamps = groups.length;
  if (groups.length > 1) say('lamps', 'fault', `Shadows come from ${groups.length} lamps: ${groups.slice(0, 3).map((g) => `${g.list.length} fall${g.list.length === 1 ? 's' : ''} ${compass(g.list[0].l.x, g.list[0].l.y)} (${named(g.list.map((q) => q.s))})`).join(', ')}.`, 'Choose one, usually from above, and give every offset the same x to y.'); else if (groups.length) holds.push(`one lamp, falling ${compass(groups[0].list[0].l.x, groups[0].list[0].l.y)}`);
  // Black on a colour
  const black = []; for (const s of shadows) { const g = s.ground && s.ground !== 'picture' ? s.ground : s.dark ? night : ground; if (!g || g.c < 0.022 || g.l < 0.35 || s.prop === 'text-shadow') continue; if (s.layers.some((l) => !l.inset && l.blur > 0 && l.colour && l.colour.a > 0.03 && l.colour.l < 0.3 && l.colour.c < 0.008)) black.push({ ...s, g }); }
  if (black.length) { const g = black[0].g, l = clamp(g.l * 0.27, 0.14, 0.25), better = css({ l, c: Math.min(maxChroma(l, g.h) * 0.8, 0.018 + g.c * 0.7), h: g.h }); say('black', 'fault', `${black.length === 1 ? 'A black shadow lies' : `${black.length} black shadows lie`} on a coloured ground, ${toHex(g)} (${named(black)}), and turn${black.length === 1 ? 's' : ''} it grey.`, `Use the ground's own hue, deep: ${better} at the same strength.`); } else if (ground || shadows.some((s) => s.ground)) holds.push('no black smudge on a colour');
  // Levels
  const outer = list.filter((s) => s.prop !== 'text-shadow' && !s.dark).map((s) => { const l = s.layers.filter((q) => !q.inset && q.blur + Math.hypot(q.x, q.y) > 0); return { s, reach: l.length ? Math.max(...l.map((q) => Math.hypot(q.x, q.y) + q.blur)) : 0 }; }).filter((q) => q.reach >= 1.5).sort((a, b) => a.reach - b.reach), rungs = []; for (const q of outer) if (!rungs.length || q.reach > rungs.at(-1).reach * 1.04 + 0.2) rungs.push(q); facts.levels = rungs.length;
  const twins = rungs.slice(1).map((q, i) => [rungs[i], q]).filter(([a, b]) => b.reach / a.reach < 1.3); if (rungs.length > 4) say('levels', rungs.length > 5 ? 'fault' : 'note', `${rungs.length} different heights, reaching ${rungs.map((q) => round(q.reach)).join(', ')} px. People tell three or four apart.`, `Keep four at most: card, raised, menu, dialog. \`light make --levels 4\` draws the set.`); else if (twins.length) say('twins', 'fault', `${twins.map(([a, b]) => `${a.s.selector} and ${b.s.selector} (reach ${round(a.reach)} and ${round(b.reach)} px)`).slice(0, 3).join('; ')}: two heights nobody can tell apart.`, 'Make them one, or let each level reach at least half as far again as the one below.'); else if (rungs.length) holds.push(`${rungs.length} ${rungs.length === 1 ? 'level' : 'levels, each clearly further than the last'}`);
  // Blur against distance
  const thrownBy = outer.map((q) => ({ s: q.s, l: thrown({ layers: q.s.layers.filter((l) => !l.inset) }) })).filter((q) => q.l && Math.hypot(q.l.x, q.l.y) >= 1.5).map((q) => ({ ...q, d: Math.hypot(q.l.x, q.l.y), b: q.l.blur })), ratios = thrownBy.map((q) => q.b / q.d).sort((a, b) => a - b), usual = ratios[ratios.length >> 1];
  if (thrownBy.length > 1) { const odd = usual > hard ? thrownBy.filter((q) => q.b / q.d < usual / 2.6 || q.b / q.d > usual * 2.8) : [], back = thrownBy.flatMap((a) => thrownBy.filter((b) => b.d > a.d * 1.3 && b.b < a.b * 0.85 && usual > hard).map((b) => [a, b])); if (odd.length || back.length) { const [a, b] = back[0] || [thrownBy.find((q) => !odd.includes(q)) || thrownBy[0], odd[0]]; say('blur', 'fault', `${b.s.selector} moves ${round(b.d)} px with a blur of ${round(b.b)}, while ${a.s.selector} moves ${round(a.d)} px with ${round(a.b)}: the same lamp cannot do both.`, `Here the blur is usually ${round(usual, 1)} times the distance. Keep that ratio for all, or set every blur to 0 for a hard cut-out look.`); } else holds.push(usual <= hard ? 'hard shadows throughout' : `blur keeps step with distance, about ${round(usual, 1)} to 1`); }
  const glow = list.filter((s) => s.prop !== 'text-shadow' && !thrown(s) && s.layers.some((l) => !l.inset && l.blur >= 6)); if (glow.length && groups.length) say('glow', 'note', `${named(glow)} ${glow.length === 1 ? 'glows' : 'glow'} evenly on all sides, as if lit from inside. Fine for focus, odd for a card.`, '');
  const rim = (s, up) => s.layers.some((l) => l.inset && isLight(l.colour) && l.blur <= 1 && l.colour.a >= 0.08 && (up ? l.y < -0.5 : l.y > 0.5)), rims = shadows.filter((s) => thrown(s)?.y > 0.5 && rim(s, true) && !rim(s, false)); if (rims.length) say('rim', 'fault', `${named(rims)} ${rims.length === 1 ? 'has' : 'have'} the bright edge at the foot, away from the lamp.`, 'Light catches the edge that faces it: inset 0 1px, not inset 0 -1px.');
  return { findings, holds, facts };
}

/** Bands in a picture: long runs of one exact colour that climb or fall by a hair, one after another. */
export function bandsIn(image) {
  const { width: w, height: h, data } = image, look = (n, m, at) => { const every = Math.max(1, Math.floor(m / 220)), wide = [], jump = []; let covered = 0, seen = 0, px = 0, py = 0;
    for (let j = 0; j < m; j += every) { let chain = [], from = 0, way = 0; const lum = (o) => 0.2126 * linear(data[o]) + 0.7152 * linear(data[o + 1]) + 0.0722 * linear(data[o + 2]), end = () => { if (chain.length >= 5) { let len = 0; for (const c of chain) { wide.push(c.len); jump.push(c.jump); len += c.len; } covered += len; const mid = chain[chain.length >> 1].at; px += (n === w ? mid : j) * len; py += (n === w ? j : mid) * len; } chain = []; way = 0; };
      for (let i = 1; i <= n; i++) { const a = at(i - 1, j) * 4, b = i < n ? at(i, j) * 4 : -1; if (b >= 0 && data[a] === data[b] && data[a + 1] === data[b + 1] && data[a + 2] === data[b + 2]) continue; const len = i - from; from = i; if (len < 6) { end(); continue; } const by = b < 0 ? 99 : Math.max(Math.abs(data[a] - data[b]), Math.abs(data[a + 1] - data[b + 1]), Math.abs(data[a + 2] - data[b + 2])), y0 = lum(a), y1 = b < 0 ? 0 : lum(b), dir = Math.sign(y1 - y0); chain.push({ len, at: i - (len >> 1), jump: b < 0 ? 0 : Math.abs(y1 - y0) / (Math.max(y0, y1) + 0.005) }); if (by > 12 || (way && dir && dir !== way)) end(); else way = way || dir; } end(); seen += n; }
    const mid = (l) => (l.length ? l.sort((p, q) => p - q)[l.length >> 1] : 0); return { share: covered / seen, wide: mid(wide), step: mid(jump), at: covered ? [px / covered / w, py / covered / h] : null }; };
  const across = look(w, h, (i, j) => j * w + i), down = look(h, w, (i, j) => i * w + j), best = across.share * across.wide > down.share * down.wide ? across : down, share = round(best.share, 3), shows = share > 0.03 && best.wide >= 7 && best.step >= 0.008; return { share, wide: best.wide, step: round(best.step * 100, 1), at: best.at?.map((v) => round(v, 2)) || null, shows };
}

export function report({ file, findings, holds }) {
  const out = [`${findings.some((f) => f.level === 'fault') ? 'FAULT' : 'LIT'}     ${basename(file)}`]; for (const f of findings) out.push(`     ${f.level === 'fault' ? 'fix ' : 'look'}  ${f.id}: ${f.said}${f.fix ? ` ${f.fix}` : ''}`); out.push(`     holds ${holds.join(' · ') || 'nothing'}`); return out.join('\n');
}

/** One file of any of the three sorts, read and judged. */
export async function checkFile(file, { browser = true } = {}) {
  if (!existsSync(file)) throw usage(`No such file: ${file}`); const kind = extname(file).toLowerCase();
  if (kind === '.png') { const b = bandsIn(shrinkless(decodePNG(readFileSync(file)))), where = b.at && `${b.at[1] < 0.34 ? 'the top' : b.at[1] > 0.66 ? 'the foot' : 'the middle'}`; return { file, findings: b.shows ? [{ id: 'bands', level: 'fault', said: `Bands about ${b.wide} px wide show over ${Math.round(b.share * 100)}% of the picture, mostly towards ${where}: each step changes the light by ${b.step}%.`, fix: 'Make the gradient again from its two colours with `light gradient … --out file.png`, which adds noise before rounding. Blurring this picture will not help.' }] : [], holds: b.shows ? [] : ['no bands'], facts: b }; }
  if (kind === '.css') { const s = shadowsIn(readFileSync(file, 'utf8')); return { file, ...judge(s) }; } if (!['.html', '.htm'].includes(kind)) throw usage(`check reads .css, .html and .png. ${basename(file)} is none of them.`);
  const s = shadowsIn(stylesOf(file)); let drawn = null; if (browser) try { drawn = await inUse(file); } catch (e) { if (e.code !== 'ENOBROWSER') throw e; }
  if (drawn) { const seen = drawn.map((d) => ({ ...d, dark: false, layers: parseShadow(d.value), ground: d.ground === 'picture' ? 'picture' : colourOf(d.ground) })).filter((d) => d.layers.length), key = (x) => x.layers.map((l) => [l.inset, round(l.x), round(l.y), round(l.blur), l.spread].join()).join('|'), have = new Set(seen.map(key)); s.shadows = [...seen, ...s.shadows.filter((x) => x.prop !== 'token' && !have.has(key(x)))]; } // what is drawn first, then what waits for a hover or the dark
  const r = judge(s); if (!drawn) r.holds.push('read, not drawn: no browser here'); return { file, ...r };
}
const shrinkless = (im) => (im.width * im.height > 12e6 ? { width: im.width, height: Math.floor(12e6 / im.width), data: im.data.subarray(0, im.width * Math.floor(12e6 / im.width) * 4) } : im); // never resized: that would smooth the bands away

// ------------------------------------------------------------------ command line

const OPTIONS = { angle: 1, height: 1, ground: 1, dark: 1, levels: 1, prefix: 1, as: 1, out: 1, show: 1, steps: 1, via: 1, long: 1, size: 1, down: 0, json: 0, force: 0, help: 0 };
const HELP = () => readFileSync(new URL(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim();
const save = (file, body, force) => { if (existsSync(file) && !force) throw usage(`${file} exists. Add --force to write over it.`); writeFileSync(file, body); };

export async function run(argv) {
  const o = {}, rest = []; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { rest.push(a); continue; } const [k, inline] = a.slice(2).split(/=(.*)/s); if (!(k in OPTIONS)) throw usage(`There is no option --${k}. Run it without arguments for the list.`); if (!OPTIONS[k]) { o[k] = true; continue; } const v = inline ?? argv[++i]; if (v === undefined || (inline === undefined && v.startsWith('--'))) throw usage(`--${k} needs a value.`); o[k] = v; }
  const [verb, ...what] = rest; if (!verb || o.help) return { text: HELP(), code: o.help ? 0 : 2 };
  if (verb === 'make') {
    if (what.length) throw usage(`make takes options only. What is "${what[0]}"?`); if (o.as && !['css', 'json'].includes(o.as)) throw usage('--as is css or json.'); if (o.prefix && !/^[a-z][a-z0-9-]*$/.test(o.prefix)) throw usage('--prefix is lower-case letters, such as lamp.');
    const L = lamp({ ...(o.angle ? { angle: Number(o.angle) } : {}), ...(o.height ? { height: o.height } : {}), ...(o.ground ? { ground: o.ground } : {}), ...(o.dark ? { dark: o.dark } : {}), ...(o.levels ? { levels: Number(o.levels) } : {}) }), text = o.json || o.as === 'json' ? JSON.stringify(L, null, 2) : toCSS(L, { prefix: o.prefix }), said = []; for (const f of [o.out, o.show]) if (f && existsSync(f) && !o.force) throw usage(`${f} exists. Add --force to write over it.`);
    if (o.out) { save(o.out, text, o.force); said.push(`Wrote ${o.out}.`); } if (o.show) { save(o.show, showPage(L, { prefix: o.prefix }), o.force); said.push(`Wrote ${o.show}: open it, and look at both sides.`); } return { text: said.length ? `${said.join('\n')}\n${L.notes.join('\n')}` : o.json || o.as === 'json' ? text : `${text}\n/* ${L.notes.join('\n   ')} */`, code: 0 };
  }
  if (verb === 'gradient') {
    if (what.length !== 2) throw usage('gradient needs two colours: gradient "#082542" "#16324f" --long 1600px'); const [a, b] = what.map((c, i) => hex(c, i ? 'The second colour' : 'The first colour')), via = o.via ? hex(o.via, '--via') : undefined, long = lengthOf(o.long || '1600px'), g = evenGradient(a, b, { steps: Number(o.steps || 9), via }), band = banding(g.at, long), notes = [];
    if (g.turn > 100 && !via) notes.push(`These two lie ${g.turn} degrees apart on the hue circle, so the way between them passes through colours you did not choose. Name one with --via.`); if (g.muddy > 0.4) notes.push('A plain mix of them would go grey in the middle. These steps go round it.');
    const layer = grain(toHex(g.at(0.5))), cssText = band.shows ? `background: ${layer}, ${g.css};` : `background: ${g.css};`; notes.push(band.shows ? `It will band: over ${long.px ? `${long.px} px` : `${round(long.mm / 1000, 2)} m`}, 8 bits hold ${band.colours} colours, each ${band.wide} ${band.unit} wide, and each step changes the light by ${band.step}% (seen from about 1%, estimate). ${long.px ? 'The CSS below lays fine noise over it. Some browsers soften the steps themselves, pictures and video do not.' : 'Add 1 to 2% noise in the artwork, or send 16 bits.'}` : `It will not band over ${long.px ? `${long.px} px` : `${round(long.mm / 1000, 2)} m`}: ${band.colours} colours, each ${band.wide} ${band.unit} wide.`);
    if (o.out) { if (extname(o.out).toLowerCase() !== '.png') throw usage('--out for a gradient is a .png file.'); const m = /^(\d{2,5})[x×](\d{2,5})$/.exec(o.size || '1600x900'); if (!m || m[1] * m[2] > 40e6) throw usage('--size is width x height in pixels, such as 1600x900, and under 40 million of them.'); save(o.out, encodePNG(dithered(g.at, Number(m[1]), Number(m[2]), { down: !!o.down })), o.force); notes.push(`Wrote ${o.out}, with noise of one step in 256 added before rounding.`); }
    return { text: o.json ? JSON.stringify({ stops: g.stops, even: g.even, least: g.least, turn: g.turn, muddy: g.muddy, band, css: cssText, notes }, null, 2) : [g.stops.join(' '), '', ...notes, '', o.down ? cssText.replace('90deg', '180deg') : cssText].join('\n'), code: 0 };
  }
  if (verb !== 'check') throw usage(`light knows make, gradient and check. "${verb}" is not one of them.`); if (!what.length) throw usage('Which file? For example: light check styles.css');
  const results = []; for (const f of what) results.push(await checkFile(f)); const bad = results.some((r) => r.findings.some((f) => f.level === 'fault')); return { text: o.json ? JSON.stringify(results.length === 1 ? results[0] : results, null, 2) : results.map(report).join('\n\n'), code: bad ? 1 : 0 };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = await run(process.argv.slice(2)); console.log(r.text); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = ['EUSAGE', 'EPICTURE', 'ENOTARGET'].includes(e.code) ? 2 : 3; }
}
