#!/usr/bin/env node
/**
 * second-nature · mail.mjs
 *
 * Reads an e-mail before it is sent and says what will go wrong in real inboxes: what Gmail cuts, what Outlook and Gmail drop,
 * which words cannot be read when a phone turns the colours over, and what is left with pictures off.
 *
 *   node mail.mjs check <message.html> [--text message.txt] [--subject "…"] [--service] [--json]
 *                                           every fault, worst first. The twin is found by itself when it has the same name.
 *                                           --service: a receipt or notice to one person, not mail to a list
 *   node mail.mjs look <message.html> [--out sheet.png] [--dark full|partial|own] [--force] [--json]
 *                                           one sheet: as made, colours turned over, pictures off, on a phone
 *   node mail.mjs clients [feature] [--json]
 *                                           what each mail program does, with the day it was tested, the source and a grade
 *
 * check opens no browser. It reads the HTML, works out the colour of every word and what it stands on, and does the sum
 * that Microsoft publishes for turning colours over. Gmail's own sum is not public, so for Gmail this is a model.
 * No mail program runs here. A real send to real inboxes, light, dark and with pictures off, remains the test.
 * Exit 0 when nothing must be fixed, 1 when something must, 2 for a question that cannot be answered, 3 when there is no browser.
 *
 * Exports: parse(html), declarations(text), rules(css), computed(doc, view), words(doc, styles), turner(mode), contrast(a, b),
 * judge(html, options), twin(doc, styles, text), look(file, options), clients(query), report(result), run(argv).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { decodePNG, encodePNG, resize, sheet } from './eye/raster.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
export const load = () => JSON.parse(readFileSync(new URL('../assets/mail-clients.json', import.meta.url), 'utf8'));
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d, tidy = (s) => String(s).replace(/[\u200b-\u200f\u2060\ufeff\u00ad\u034f]/g, '').replace(/[\s\u00a0\u2000-\u200a\u202f]+/g, ' ').trim();
const quote = (t, n = 44) => `"${t.length > n ? `${t.slice(0, n - 1).trim()}…` : t}"`, number = (n) => n.toLocaleString('en-GB');

// ------------------------------------------------------------------ reading HTML, as much of it as mail uses

const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' ')), RAW = new Set(['style', 'script', 'title', 'textarea', 'xml']);
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', zwnj: '\u200c', zwj: '\u200d', shy: '\u00ad', middot: '·', bull: '•', ndash: '–', mdash: '\u2014', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', copy: '©', reg: '®', trade: '™', euro: '€', pound: '£', times: '×', eacute: 'é', egrave: 'è', uuml: 'ü', ouml: 'ö', auml: 'ä', szlig: 'ß', rarr: '→', larr: '←', thinsp: '\u2009', ensp: '\u2002', emsp: '\u2003' };
export const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);?/gi, (all, k) => { if (k[0] !== '#') return NAMED[k] ?? NAMED[k.toLowerCase()] ?? all; const n = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : Number(k.slice(1)); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
/** What a new tag closes by itself, and what it may not reach past. */
const CLOSES = { p: [/^p$/, /^(td|th|div|table|body)$/], li: [/^li$/, /^(ul|ol)$/], tr: [/^(tr|td|th)$/, /^table$/], td: [/^(td|th)$/, /^(tr|table)$/], th: [/^(td|th)$/, /^(tr|table)$/] };

/** HTML → { root, all, comments, doctype, html }. Nodes: { tag, attrs, kids, up, at } or { text, up, at }. [if mso] parts stay comments, as every other program sees them. */
export function parse(html) {
  const root = { tag: '#root', attrs: {}, kids: [], up: null, at: 0 }, all = [], comments = []; let here = root, doctype = false;
  const text = (t, at) => { if (t) here.kids.push({ text: t, up: here, at }); }, token = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\/?[a-z][^\s/>]*(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</gi;
  for (let m; (m = token.exec(html));) {
    const t = m[0];
    if (t.startsWith('<!--')) { comments.push({ text: t.slice(4, -3), at: m.index }); continue; }
    if (t.startsWith('<!')) { if (/^<!doctype/i.test(t)) doctype = true; continue; }
    if (t[0] !== '<' || t.length < 3) { text(decode(t), m.index); continue; }
    const tag = /^<\/?([^\s/>]+)/.exec(t)[1].toLowerCase();
    if (t[1] === '/') { let e = here; while (e.up && e.tag !== tag) { if (e.tag === 'table' && /^(td|tr|p|div|span|a)$/.test(tag)) break; e = e.up; } if (e.tag === tag && e.up) here = e.up; continue; }
    const attrs = {}; for (const a of t.slice(tag.length + 1, -1).matchAll(/([^\s=/"'>]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g)) { const k = a[1].toLowerCase(); if (!(k in attrs)) attrs[k] = a[2] === undefined ? '' : decode(/^["']/.test(a[2]) ? a[2].slice(1, -1) : a[2]); }
    if (CLOSES[tag]) for (let e = here; e.up && !CLOSES[tag][1].test(e.tag); e = e.up) if (CLOSES[tag][0].test(e.tag)) here = e.up;
    const node = { tag, attrs, kids: [], up: here, at: m.index }; here.kids.push(node); all.push(node);
    if (RAW.has(tag)) { const end = html.slice(token.lastIndex).search(new RegExp(`</${tag}\\b`, 'i')), stop = end < 0 ? html.length : token.lastIndex + end; node.raw = html.slice(token.lastIndex, stop); token.lastIndex = stop; }
    if (!VOID.has(tag) && !/\/>$/.test(t)) here = node;
  }
  return { root, all, comments, doctype, html };
}
const upTo = (e, test) => { for (let x = e; x; x = x.up) if (x.tag && test(x)) return x; return null; }, has = (e, names) => ` ${e.attrs.class || ''} `.includes(` ${names} `);

// ------------------------------------------------------------------ reading CSS

/** "a:b; c:url(x;y)" → [{ prop, value, important }] */
export function declarations(text) {
  const out = []; let depth = 0, mark = '', from = 0; const cut = (to) => { const s = text.slice(from, to), i = s.indexOf(':'); if (i > 0) { const raw = s.slice(i + 1).trim(), important = /!\s*important\s*$/i.test(raw); if (raw) out.push({ prop: s.slice(0, i).trim().toLowerCase(), value: raw.replace(/\s*!\s*important\s*$/i, ''), important }); } from = to + 1; };
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (mark) { if (c === mark) mark = ''; } else if (c === '"' || c === "'") mark = c; else if (c === '(') depth++; else if (c === ')') depth--; else if (c === ';' && depth <= 0) cut(i); } cut(text.length); return out;
}
/** CSS → { rules: [{ media, selectors, list }], at: ["@font-face", …], broken }. */
export function rules(css) {
  const out = [], at = []; let broken = false; const clean = css.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/<!--|-->/g, ' ');
  const read = (text, media) => { let i = 0; while (i < text.length) {
    const open = text.indexOf('{', i), semi = text.indexOf(';', i); if (/^\s*@(import|charset|namespace)/i.test(text.slice(i)) && semi >= 0 && (open < 0 || semi < open)) { at.push(text.slice(i, semi).trim()); i = semi + 1; continue; }
    if (open < 0) { if (text.slice(i).trim()) broken = true; return; }
    let depth = 1, j = open + 1; for (; j < text.length && depth; j++) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; } if (depth) broken = true;
    const head = text.slice(i, open).trim(), body = text.slice(open + 1, depth ? j : j - 1); i = j; if (head.startsWith('}')) broken = true;
    if (head.startsWith('@')) { at.push(head); if (/^@media/i.test(head)) read(body, [...media, head.slice(6).trim().toLowerCase()]); } else out.push({ media, selectors: head.split(',').map((s) => s.trim()).filter(Boolean), text: head, list: declarations(body) });
  } };
  read(clean, []); return { rules: out, at, broken };
}
const compound = (s) => { const m = /^([a-z][\w-]*|\*)?((?:[.#][\w-]+)*)$/i.exec(s); return m && { tag: m[1] && m[1] !== '*' ? m[1].toLowerCase() : null, classes: [...m[2].matchAll(/\.([\w-]+)/g)].map((x) => x[1]), id: /#([\w-]+)/.exec(m[2])?.[1] }; };
const memo = new Map(), selector = (s) => { if (!memo.has(s)) { const parts = s.replace(/\s*>\s*/g, ' > ').trim().split(/\s+/), steps = []; let ok = true; for (let i = 0; i < parts.length; i++) { if (parts[i] === '>') continue; const c = compound(parts[i]); if (!c) { ok = false; break; } steps.push({ ...c, child: parts[i - 1] === '>' }); } memo.set(s, ok && steps.length ? { steps, weight: steps.reduce((n, c) => n + (c.id ? 100 : 0) + c.classes.length * 10 + (c.tag ? 1 : 0), 0) } : null); } return memo.get(s); };
const isIt = (e, c) => (!c.tag || c.tag === e.tag) && (!c.id || c.id === e.attrs.id) && c.classes.every((k) => has(e, k));
function matches(e, sel) { const s = sel.steps; const go = (x, i) => { if (!isIt(x, s[i])) return false; if (!i) return true; for (let u = x.up; u && u.tag !== '#root'; u = u.up) { if (go(u, i - 1)) return true; if (s[i].child) return false; } return false; }; return go(e, s.length - 1); }
const mediaOn = (list, { dark, width }) => list.every((q) => q.split(',').some((one) => { if (/\bprint\b/.test(one) || /-webkit-min-device-pixel|mso|owa/.test(one)) return false; const d = /prefers-color-scheme\s*:\s*(dark|light)/.exec(one); if (d && (d[1] === 'dark') !== dark) return false; const hi = /max-(?:device-)?width\s*:\s*([\d.]+)px/.exec(one), lo = /min-(?:device-)?width\s*:\s*([\d.]+)px/.exec(one); return !(hi && width > hi[1]) && !(lo && width < lo[1]); }));

// ------------------------------------------------------------------ colour

const WORDS = { black: '#000000', white: '#ffffff', red: '#ff0000', green: '#008000', blue: '#0000ff', navy: '#000080', gray: '#808080', grey: '#808080', silver: '#c0c0c0', maroon: '#800000', olive: '#808000', teal: '#008080', purple: '#800080', yellow: '#ffff00', orange: '#ffa500', lime: '#00ff00', aqua: '#00ffff', fuchsia: '#ff00ff', whitesmoke: '#f5f5f5', lightgray: '#d3d3d3', lightgrey: '#d3d3d3', darkgray: '#a9a9a9', darkgrey: '#a9a9a9', dimgray: '#696969', gainsboro: '#dcdcdc', ivory: '#fffff0', beige: '#f5f5dc', crimson: '#dc143c', gold: '#ffd700', tomato: '#ff6347', pink: '#ffc0cb', brown: '#a52a2a', midnightblue: '#191970' };
/** Any colour that mail can use → [r, g, b, a], or null. */
export function colour(value) {
  const v = String(value).trim().toLowerCase(); if (v === 'transparent') return [0, 0, 0, 0]; const h = /^#?([0-9a-f]{3,8})$/.exec(WORDS[v] || v)?.[1];
  if (h && [3, 4, 6, 8].includes(h.length) && (WORDS[v] || v[0] === '#' || h.length === 6)) { const f = h.length < 5 ? [...h].map((c) => c + c).join('') : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)).concat(f.length === 8 ? parseInt(f.slice(6), 16) / 255 : 1); }
  const m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)(%?)\s*)?\)$/.exec(v); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[5] ? m[4] / 100 : +m[4]] : null;
}
export const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const over = (a, b) => (a[3] >= 1 ? a : [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1));

/**
 * How a mail program turns colours over. Self-contained, because its source is also sent to the page for the picture.
 *   full      everything: same hue, lightness turned round, white becoming #333333. Microsoft's published sum; close to the Gmail iPhone app.
 *   partial   only what cannot be read on #333333: dark words are lightened, and grounds darkened until their words stand out.
 */
export function turner(mode) {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, enc = (v) => { v = Math.max(0, Math.min(1, v)); return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055); };
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), g = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787), BASE = 21.247, dark = [51, 51, 51, 1];
  const lab = (c) => { const [r, G, b] = c.slice(0, 3).map(lin), x = f((0.4124564 * r + 0.3575761 * G + 0.1804375 * b) / 0.95047), y = f(0.2126729 * r + 0.7151522 * G + 0.072175 * b), z = f((0.0193339 * r + 0.119192 * G + 0.9503041 * b) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const rgb = ([L, a, b], alpha) => { const y = (L + 16) / 116, X = g(y + a / 500) * 0.95047, Y = g(y), Z = g(y - b / 200) * 1.08883; return [3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z, -0.969266 * X + 1.8760108 * Y + 0.041556 * Z, 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z].map(enc).concat(alpha); };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]), ratio = (p, q) => { const a = lum(p), b = lum(q); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  const flip = (c) => { const [L, a, b] = lab(c); return rgb([((100 - L) * (100 - BASE)) / 100 + BASE, a, b], c[3]); }, same = (c) => c;
  if (mode === 'full') return { ink: flip, ground: flip, line: flip, canvas: flip([255, 255, 255, 1]), ratio };
  if (mode !== 'partial') return { ink: same, ground: same, line: same, canvas: null, ratio };
  const lift = (c) => { if (ratio(c, dark) >= 4.5) return c; const [L, a, b] = lab(c); for (let l = Math.max(L, 100 - L); l < 100; l += 2) { const t = rgb([l, a, b], c[3]); if (ratio(t, dark) >= 4.5) return t; } return [255, 255, 255, c[3]]; };
  const sink = (c, ink) => { if (c[3] < 0.05 || ratio(c, ink) >= 4.5) return c; const [L, a, b] = lab(c); for (let l = Math.min(L, ((100 - L) * (100 - BASE)) / 100 + BASE); l > BASE; l -= 2) { const t = rgb([l, a, b], c[3]); if (ratio(t, ink) >= 4.5) return t; } return rgb([BASE, a, b], c[3]); };
  return { ink: lift, ground: sink, line: same, canvas: dark, ratio };
}
export const contrast = (a, b) => turner('none').ratio(a, b);

// ------------------------------------------------------------------ what each word looks like and stands on

const px = (v, em = 16) => { const m = /^(-?[\d.]+)(px|pt|em|rem|%)?$/.exec(String(v ?? '').trim()); return m ? m[1] * ({ px: 1, pt: 4 / 3, em, rem: 16, '%': em / 100 }[m[2] || 'px']) : NaN; };
const sides = (v) => { const p = v.trim().split(/\s+/); return [p[0], p[1] ?? p[0], p[2] ?? p[0], p[3] ?? p[1] ?? p[0]]; };
/** A shorthand as its parts, so far as they matter here. */
function spread({ prop, value, important }) {
  const as = (o) => Object.entries(o).map(([k, v]) => ({ prop: k, value: v, important }));
  if (prop === 'background') { const flat = value.replace(/(?:[\w-]*gradient|url)\((?:[^()]|\([^()]*\))*\)/gi, ' ').split(/[\s/,]+(?![^(]*\))/).find((t) => colour(t)); return as({ 'background-color': flat || 'transparent', 'background-image': /url\(|gradient\(/i.test(value) ? value : 'none' }); }
  if (prop === 'padding') { const s = sides(value); return as({ 'padding-top': s[0], 'padding-right': s[1], 'padding-bottom': s[2], 'padding-left': s[3] }); }
  if (prop === 'font') { const m = /(?:^|\s)([\d.]+(?:px|pt|em|rem|%))(?:\s*\/\s*([\d.]+(?:px|pt|em|%)?))?\s+(.+)$/.exec(value); return m ? as({ 'font-size': m[1], 'line-height': m[2] || 'normal', 'font-family': m[3], 'font-weight': /\b(bold|[6-9]00)\b/.test(value) ? 'bold' : 'normal' }) : []; }
  return [{ prop, value, important }];
}
const DEFAULT = { h1: { size: 2, weight: 700 }, h2: { size: 1.5, weight: 700 }, h3: { size: 1.17, weight: 700 }, h4: { weight: 700 }, b: { weight: 700 }, strong: { weight: 700 }, th: { weight: 700 }, small: { size: 0.83 } };

/** The look of every element in one state: { dark, width, styles }. styles: false is a program that drops the style block. → Map(node → look) */
export function computed(doc, styles, { dark = false, width = 620, block = true } = {}) {
  const out = new Map(), live = block ? styles.flatMap((s) => s.rules).filter((r) => mediaOn(r.media, { dark, width })).flatMap((r) => r.selectors.map((s) => ({ sel: selector(s), list: r.list }))).filter((r) => r.sel) : [];
  const walk = (node, from) => {
    for (const e of node.kids) {
      if (!e.tag || RAW.has(e.tag) || e.tag === 'head') continue; const got = new Map(), put = (list, weight) => { for (const d of list.flatMap(spread)) { const w = weight + (d.important ? 1e6 : 0), was = got.get(d.prop); if (!was || w >= was.w) got.set(d.prop, { v: d.value, w }); } };
      const a = e.attrs; if (a.bgcolor) put([{ prop: 'background-color', value: a.bgcolor }], -1); if (a.background) put([{ prop: 'background-image', value: `url(${a.background})` }], -1); if (e.tag === 'font' && a.color) put([{ prop: 'color', value: a.color }], -1); if (e.tag === 'a') put([{ prop: 'color', value: '#0000ee' }], -2);
      for (const r of live) if (matches(e, r.sel)) put(r.list, r.sel.weight); if (a.style) put(declarations(a.style), 1e4);
      const v = (p) => got.get(p)?.v, d = DEFAULT[e.tag] || {}, size = px(v('font-size'), from.size) || from.size * (d.size || 1), wt = v('font-weight'), lh = v('line-height'), look = { size, weight: wt ? (/bold/.test(wt) ? 700 : /normal/.test(wt) ? 400 : Number(wt) || 400) : d.weight || from.weight, family: v('font-family') || from.family, ink: colour(v('color') || '') || from.ink, leading: lh === undefined ? from.leading : /^[\d.]+$/.test(lh) ? lh * size : px(lh, size), v };
      const bg = colour(v('background-color') || ''), image = /url\(|gradient\(/i.test(v('background-image') || '') ? v('background-image') : null; look.own = bg && bg[3] > 0.02 ? bg : null;
      look.ground = look.own ? { c: over(look.own, from.ground.c), by: e } : from.ground; look.picture = image ? { value: image, by: e, flat: !!look.own } : look.own ? null : from.picture;
      const none = (p) => /^0(px)?$/.test(v(p) || ''); look.gone = from.gone || 'hidden' in a || /^none/.test(v('display') || '') || (/hidden/.test(v('overflow') || '') && (none('max-height') || none('height'))) || none('opacity') || (px(v('font-size'), 16) <= 1 && !!v('font-size') && /hidden|mso-hide/.test(a.style || ''));
      look.quiet = from.quiet || a['aria-hidden'] === 'true'; out.set(e, look); walk(e, look);
    }
  };
  const white = [255, 255, 255, 1]; walk(doc.root, { size: 16, weight: 400, family: '', ink: [0, 0, 0, 1], leading: NaN, ground: { c: white, by: null }, picture: null, gone: false, quiet: false }); return out;
}

/** Every run of words with its look. hidden ones are marked. */
export function words(doc, looks) {
  const out = []; const walk = (n) => { for (const k of n.kids) { if (k.text !== undefined) { const text = tidy(k.text), look = looks.get(n); if (look && text) out.push({ text, el: n, at: k.at, look, hidden: look.gone }); } else if (!RAW.has(k.tag) && k.tag !== 'head') walk(k); } }; walk(doc.root); return out;
}
const says = (e) => tidy(e.kids.map((k) => (k.text !== undefined ? k.text : k.tag === 'img' ? ` ${k.attrs.alt || ''} ` : RAW.has(k.tag) ? '' : ` ${says(k)} `)).join(''));

// ------------------------------------------------------------------ the checks

/** Bytes of HTML. Gmail was seen to cut at 99,507 to about 105,000; sending tools add their own on top. */
export const LIMITS = Object.freeze({ cut: 99_500, near: 80_000, style: 16_384 });
const HARM = ['size', 'link', 'dropped', 'style-block', 'colours', 'turned-over', 'pictures', 'button', 'unsubscribe', 'address', 'subject', 'preheader', 'text', 'width', 'small', 'words', 'language', 'markup'];
const STOP_WORDS = /unsub|opt.?out|abmeld|abbestell|d[ée]sabonn|darse? de baja|cancelar suscrip|disiscri|afmelden|avsluta|avmeld|stop (these|getting|receiving)|إلغاء الاشتراك|הסר|சந்தா|सदस्यता/i;
const PLACE = /\b\d{1,5}[a-z]?,?\s+(?:[\p{Lu}][\p{L}'’.-]*\s+){0,4}(street|st|road|rd|avenue|ave|lane|ln|drive|dr|boulevard|blvd|quay|square|sq|way|place|court|terrace|close|pier|wharf|row|strasse|straße|straat|gasse|platz|rue|via|calle)\b|\bp\.?\s?o\.?\s?box\s+\d|\b[A-Z]{1,2}\d[A-Z\d]?\s\d[A-Z]{2}\b|\b[A-Z]{2}\s+\d{5}(-\d{4})?\b|\b(rue|via|calle|strada)\s+\p{L}+|\p{L}+(straße|strasse|straat|gasse)\s+\d+|\{\{[^}]*address[^}]*\}\}/iu;
const VAGUE = /^(click( here)?|here|read more|more|learn more|link|this|go|submit|find out more|see more|continue)[.!]?$/i;

/** The checks that need no browser. → { findings: [{ id, level, said, line, value? }], holds, facts }. options: text, subject, service, dir (for pictures beside the file), data. */
export function judge(html, { text = null, subject = null, service = false, dir = null, data = load() } = {}) {
  const doc = parse(html), out = [], tried = new Set(), lines = []; for (let i = -1; (i = html.indexOf('\n', i + 1)) >= 0;) lines.push(i); const lineOf = (at) => { let lo = 0, hi = lines.length; while (lo < hi) { const m = (lo + hi) >> 1; if (lines[m] < at) lo = m + 1; else hi = m; } return lo + 1; };
  const say = (id, level, said, at = null, value) => { if (!out.some((f) => f.id === id && f.said === said)) out.push({ id, level, said, ...(at === null ? {} : { line: lineOf(at) }), ...(value === undefined ? {} : { value }) }); }, check = (...ids) => ids.forEach((id) => tried.add(id));
  if (!doc.all.some((e) => /^(body|table|td|div|p|h1|a)$/.test(e.tag))) throw usage('There is no HTML message in that file. Give the .html part; the plain text goes with --text.');
  const styleTags = doc.all.filter((e) => e.tag === 'style'), styles = styleTags.map((e) => ({ ...rules(e.raw || ''), el: e })), light = computed(doc, styles), shown = words(doc, light), seen = shown.filter((w) => !w.hidden), heard = seen.filter((w) => !w.look.quiet), copy = heard.map((w) => w.text).join(' '), bytes = Buffer.byteLength(html, 'utf8');
  const mso = doc.comments.filter((c) => /^\[if[^\]]*mso/i.test(c.text) && !/^\[if\s*!mso/i.test(c.text)).map((c) => c.text).join('\n');

  // 1. weight
  check('size'); if (bytes >= LIMITS.cut) say('size', 'stop', `The HTML is ${number(bytes)} bytes. Gmail has been seen to cut a message at 99,507: the end, with the way to unsubscribe, goes behind a link. Take out sections, comments and repeated styles.`, null, bytes); else if (bytes >= LIMITS.near) say('size', 'fix', `The HTML is ${number(bytes)} bytes before your sending tool adds tracking to the links. Gmail cuts at about 100,000: keep it under ${number(LIMITS.near)}.`, null, bytes);

  // 2. the style block
  check('style-block'); const css = styleTags.reduce((n, e) => n + (e.raw || '').length, 0); if (css > LIMITS.style) say('style-block', 'stop', `The style blocks hold ${number(css)} characters. Gmail reads 16,384 and throws the rest away.`, styleTags[0].at, css);
  for (const s of styles) { if (s.broken) say('style-block', 'stop', 'A brace is missing or left over in a style block. Gmail throws the whole block away for that.', s.el.at); if (!upTo(s.el, (e) => e.tag === 'head')) say('style-block', 'fix', 'A style block stands outside the head. Gmail removes it there.', s.el.at); }

  // 3. what programs drop
  check('dropped'); const uses = [], use = (f, at, value, soft) => uses.push({ f, at, value, soft }), css3 = data.features.filter((f) => f.kind === 'css').map((f) => ({ f, p: new RegExp(f.match.prop, 'i'), v: f.match.value ? new RegExp(f.match.value, 'i') : null })), other = (kind) => data.features.filter((f) => f.kind === kind);
  const lookAt = (list, at, soft) => { for (const { f, p, v } of css3) { const hits = list.map((d, i) => [d, i]).filter(([d]) => p.test(d.prop) && (!v || v.test(d.value)) && !d.prop.startsWith('mso-') && !d.prop.startsWith('--')); for (const [d, i] of hits) { if (f.id === 'units' && list.slice(0, i).some((e) => e.prop === d.prop)) continue; if (f.level === 'ground' && (list.some((e) => e !== d && /^background(-color)?$/.test(e.prop) && (colour(e.value)?.[3] ?? 0) > 0.9) || spread(d).some((s) => s.prop === 'background-color' && (colour(s.value)?.[3] ?? 0) > 0.9))) continue; use(f, at, `${d.prop}: ${d.value}`, soft); } } };
  for (const e of doc.all) { if (e.attrs.style) { const list = declarations(e.attrs.style); if (!(f => f && f.gone)(light.get(e))) lookAt(e.attrs.bgcolor ? [...list, { prop: 'background-color', value: e.attrs.bgcolor }] : list, e.at, false); const imp = list.find((d) => d.important); if (imp) use(other('inline-important')[0], e.at, `${imp.prop}: ${imp.value} !important`, false); } for (const f of other('html')) if (new RegExp(f.match.tag, 'i').test(e.tag) && !(e.tag === 'canvas' && !e.up)) use(f, e.at, `<${e.tag}>`, false); if (e.tag === 'img') for (const f of other('image')) if (new RegExp(f.match.src, 'i').test(e.attrs.src || '')) use(f, e.at, (e.attrs.src || '').slice(0, 40), false); if (e.tag === 'link' && /stylesheet/i.test(e.attrs.rel || '')) use(data.features.find((f) => f.id === 'import'), e.at, '<link rel="stylesheet">', false); }
  for (const s of styles) { for (const r of s.rules) { const at = s.el.at, soft = r.media.length > 0 || /^(\[data-og|u \+|#MessageViewBody|\.ExternalClass)/i.test(r.text); if (!r.media.some((m) => /prefers-color-scheme/.test(m))) lookAt(r.list, at, soft); else for (const { f, p, v } of css3) if (f.level === 'stop' && r.list.some((d) => p.test(d.prop) && v?.test(d.value))) use(f, at, 'in your dark colours', false); for (const f of other('selector')) if (new RegExp(f.match.selector, 'i').test(r.text) && !(f.id === 'pseudo' && !r.list.some((d) => d.prop === 'content' && /["'][^"']+["']/.test(d.value)))) use(f, at, r.text.slice(0, 50), false); } for (const a of s.at) for (const f of other('at')) if (f.level !== 'quiet' && new RegExp(f.match.at, 'i').test(a)) use(f, s.el.at, a.slice(0, 50), false); }
  const quiet = new Set(); for (const [id, list] of Object.entries(Object.groupBy ? Object.groupBy(uses, (u) => u.f.id) : uses.reduce((o, u) => ((o[u.f.id] ||= []).push(u), o), {}))) { const { f } = list[0], hard = list.filter((u) => !u.soft), one = hard[0] || list[0]; if (f.level === 'quiet') { quiet.add(f.name.toLowerCase()); continue; } const level = hard.length ? (f.level === 'ground' ? 'fix' : f.level) : 'note', who = [['classic', 'classic Outlook'], ['new', 'new Outlook'], ['gmail', 'Gmail'], ['apple', 'Apple Mail']].filter(([k]) => f[k] === 'no').map(([, n]) => n); say('dropped', level, `${f.name} (${quote(one.value, 40)}${list.length > 1 ? `, ${list.length} places` : ''}): not in ${who.length > 1 ? `${who.slice(0, -1).join(', ')} or ${who.at(-1)}` : who[0] || 'every program'}. ${f.harm} Instead: ${f.instead[0].toLowerCase()}${f.instead.slice(1)}`, one.at, id); }
  // Looks that live only in the style block are lost where the block is
  if (styles.some((s) => s.rules.some((r) => !r.media.length))) { const bare = computed(doc, styles, { block: false }), full = computed(doc, styles.map((s) => ({ ...s, rules: s.rules.filter((r) => !r.media.length) }))); const lost = seen.find((w) => { const b = bare.get(w.el), a = full.get(w.el); return hex(a.ink) !== hex(b.ink) || hex(a.ground.c) !== hex(b.ground.c) || Math.abs(a.size - b.size) > 2; }); if (lost) say('style-block', 'fix', `The look of ${quote(lost.text)} is only in the style block. The Gmail app drops the block for addresses that are not Google ones, and so does "View entire message". Write the colour, ground and size on the element.`, lost.at); }

  // 4. words on their ground, as made and turned over
  check('colours', 'turned-over'); const need = (w) => (w.look.size >= 24 || (w.look.size >= 18.66 && w.look.weight >= 700) ? 3 : 4.5), pairs = (list, mode, ownDark) => {
    const T = turner(mode), worst = new Map(); for (const w of list) {
      if (w.hidden || /^[·|•\-–\s]+$/.test(w.text)) continue; const { ink, ground, picture } = w.look, g = ground.by && light !== null ? { c: ground.c, ink: (ownDark || light).get(ground.by)?.ink || [0, 0, 0, 1] } : { c: ground.c, ink: [0, 0, 0, 1] }, ink2 = T.ink(over(ink, ground.c)); let under = [T.ground(g.c, T.ink(g.ink))], what = 'ground'; if (!ground.by && T.canvas) under = [T.canvas];
      if (picture) { const stops = (picture.value.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || []).map(colour).filter(Boolean); if (/url\(/i.test(picture.value) || !stops.length) { if (mode !== 'none' && !worst.has('picture')) worst.set('picture', { w, picture: true, ratio: 0 }); continue; } under = stops.map((c) => over(c, ground.c)); what = 'gradient'; } // the picture stays as it is while the words change
      for (const u of under) { const r = T.ratio(ink2, u), k = `${hex(ink)} ${hex(ground.c)} ${what}`; if (!worst.has(k) || r < worst.get(k).ratio) worst.set(k, { w, ink: hex(over(ink, ground.c)), ground: what === 'gradient' ? hex(u) : hex(ground.c), to: [hex(ink2), hex(u)], ratio: r, need: need(w), what }); }
    } return [...worst.values()];
  };
  const asMade = pairs(shown, 'none'), facts = { bytes, pairs: [] }; for (const p of asMade) if (!p.picture && p.ratio < p.need) say('colours', 'fix', `${quote(p.w.text)}: ${p.ink} on ${p.ground} is ${round(p.ratio)} to 1 as made; ${p.need} is the least.`, p.w.at, round(p.ratio, 2));
  const faint = new Set(asMade.filter((p) => p.ratio < p.need).map((p) => `${p.ink}${p.ground}`));
  for (const [mode, who] of [['full', 'turned right over (iPhone Gmail, classic Outlook)'], ['partial', 'darkened where needed (Outlook on the web and phones, Android Gmail)']]) for (const p of pairs(shown, mode)) {
    if (p.picture) { say('turned-over', 'fix', `${quote(p.w.text)} stands on a picture. In dark mode a program may turn the words over and leave the picture. Put the words on a plain ground.`, p.w.at); continue; } if (mode === 'full') facts.pairs.push({ ink: p.ink, ground: p.ground, light: round(contrast(colour(p.ink), colour(p.ground)), 1), over: p.to, ratio: round(p.ratio, 1) }); if (faint.has(`${p.ink}${p.ground}`)) continue;
    if (p.ratio < 3) say('turned-over', 'fix', `${quote(p.w.text)}: ${p.ink} on ${p.ground} becomes ${p.to[0]} on ${p.to[1]} when colours are ${who}: ${round(p.ratio)} to 1${p.what === 'gradient' ? ', because the gradient stays' : ''}. Move the two further apart in lightness.`, p.w.at, round(p.ratio, 2)); else if (p.ratio < p.need) say('turned-over', 'note', `${quote(p.w.text)}: ${p.ink} on ${p.ground} becomes ${round(p.ratio)} to 1 when colours are ${who}. It can be read, with effort.`, p.w.at, round(p.ratio, 2)); }
  const darkRules = styles.some((s) => s.rules.some((r) => r.media.some((m) => /prefers-color-scheme\s*:\s*dark/.test(m)))), meta = doc.all.find((e) => e.tag === 'meta' && /^(supported-)?color-scheme/i.test(e.attrs.name || ''));
  if (darkRules) { const own = computed(doc, styles, { dark: true }), list = words(doc, own); for (const p of pairs(list, 'none', own)) if (!p.picture && p.ratio < p.need && !faint.has(`${p.ink}${p.ground}`)) say('turned-over', 'fix', `${quote(p.w.text)}: ${p.ink} on ${p.ground} in your own dark colours is ${round(p.ratio)} to 1. One of the two has no dark value.`, p.w.at, round(p.ratio, 2)); if (!meta) say('turned-over', 'fix', 'You wrote dark colours, and Apple Mail may never use them: add <meta name="color-scheme" content="light dark"> to the head.'); }

  // 5. pictures off
  check('pictures'); const pics = doc.all.filter((e) => e.tag === 'img' && light.get(e) && !light.get(e).gone && !(px(e.attrs.width) <= 2 || px(e.attrs.height) <= 2)), stopLink = doc.all.find((e) => e.tag === 'a' && STOP_WORDS.test(`${says(e)} ${e.attrs.href}`)), foot = stopLink && upTo(stopLink.up, (x) => /^(td|div|p|footer)$/.test(x.tag)), apart = foot && !doc.all.some((e) => /^(h1|h2|img)$/.test(e.tag) && upTo(e, (x) => x === foot)), live = heard.filter((w) => !(apart && upTo(w.el, (x) => x === foot))).map((w) => w.text).join(' ').replace(/\{\{[^}]*\}\}/g, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  for (const e of pics) {
    const { src = '', alt, width } = e.attrs, name = quote(basename(src.split('?')[0]) || 'a picture', 34), link = upTo(e, (x) => x.tag === 'a' && x.attrs.href), css1 = light.get(e).v;
    if (alt === undefined) say('pictures', 'fix', `${name} has no alt. With pictures off, some programs print the file name. Say what it shows, or alt="" when it is only decoration.`, e.at); else if (link && !tidy(alt) && !says(link)) say('pictures', 'stop', `${name} is a link and says nothing with pictures off. Write in alt where it leads.`, e.at); else if (/\.(png|jpe?g|gif|webp|svg)$/i.test(alt) || /^(image|picture|photo|logo|banner|img|header|hero)[\s_-]*\d*$/i.test(alt.trim())) say('pictures', 'fix', `The alt of ${name} is ${quote(alt)}. That is a label for you, not words for a reader.`, e.at); else if (alt.length > 150) say('pictures', 'fix', `The alt of ${name} is ${alt.length} characters: the message is inside the picture. Take the words out of it and set them as text.`, e.at);
    if (!/^\d+%?$/.test(width || '')) say('pictures', 'fix', `${name} has no width attribute. Classic Outlook then shows it at its full size, twice as wide as you meant.`, e.at); if (/^\d+%$/.test(width || '')) say('pictures', 'fix', `${name} has width="${width}". Classic Outlook takes that as a share of the file, not of the column: write the pixels.`, e.at);
    if (!css1('max-width') && !css1('width') && px(width) > 340) say('width', 'fix', `${name} is ${width} px wide and has no max-width: 100%. A phone makes everything smaller to fit it.`, e.at);
    if (dir && src && !/^(https?:|data:|cid:|\{\{|\/\/)/i.test(src)) { const file = resolve(dir, decodeURIComponent(src.split(/[?#]/)[0])); if (/\.png$/i.test(file) && existsSync(file)) { try { const d = decodePNG(readFileSync(file)), n = d.width * d.height; let clear = 0, ink = 0, L = 0; for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 40_000))) { const o = i * 4, a = d.data[o + 3]; if (a < 40) clear++; else if (a > 200) { ink++; L += 0.2126 * d.data[o] + 0.7152 * d.data[o + 1] + 0.0722 * d.data[o + 2]; } } if (clear > ink * 0.2 && ink && L / ink < 80 && contrast(light.get(e).ground.c, [51, 51, 51]) > 3) say('pictures', 'fix', `${name} is dark drawing on a clear ground. When the ground is turned dark, it goes. Give it a plate of its own colour, or a pale edge.`, e.at); } catch { /* a picture that cannot be read is the browser's business */ } } }
  }
  if (pics.length && live < 12) say('pictures', 'stop', `With pictures off, ${live} words are left above the small print. Classic Outlook starts with pictures off: set the message as text, and keep the picture for what only a picture can show.`, pics[0].at, live);

  // 6. links and the button
  check('link', 'button'); const links = doc.all.filter((e) => e.tag === 'a' && light.get(e) && !light.get(e).gone), buttons = [];
  for (const e of links) {
    const to = (e.attrs.href ?? '').trim(), label = says(e), here = `${quote(label || to || 'a link', 34)}`; if (e.attrs.name && !('href' in e.attrs)) continue;
    if (!to || to === '#') { say('link', 'stop', `${here} leads nowhere: its address is ${to ? '"#"' : 'missing'}.`, e.at); } else if (/^(javascript|file):|^https?:\/\/(localhost|127\.|192\.168\.|10\.)/i.test(to) || !/^(https?:|mailto:|tel:|sms:|#|\{\{|%%|\*\||\[\[|<%)/i.test(to)) say('link', 'stop', `${here} goes to ${quote(to)}. In somebody else's inbox that is nowhere: write the whole https address.`, e.at); else if (/^http:/i.test(to)) say('link', 'fix', `${here} uses http. Write https: phones warn about the other.`, e.at);
    if (!label) say('link', 'fix', 'A link has no words in it, so a screen reader says its address.', e.at); else if (VAGUE.test(label)) say('link', 'fix', `A link says only ${quote(label)}. Name what happens: "Track your parcel".`, e.at);
    const L = light.get(e), cell = upTo(e.up, (x) => /^(td|th)$/.test(x.tag)), C = cell && light.get(cell), alone = cell && says(cell) === label, outer = cell ? light.get(upTo(cell.up, (x) => /^(td|th|body)$/.test(x.tag)))?.ground.c || [255, 255, 255] : [255, 255, 255], ownGround = L.own, cellGround = alone && C.own && hex(C.ground.c) !== hex(outer) ? C.own : null, pad = (K, p) => px(K?.v(p), K?.size) || 0; if (!ownGround && !cellGround && !(alone && L.v('border') && pad(L, 'padding-top') > 4)) continue;
    const block = /block/.test(L.v('display') || ''), high = (L.leading || L.size * 1.2) + (block ? pad(L, 'padding-top') + pad(L, 'padding-bottom') : 0), tall = high + (alone ? pad(C, 'padding-top') + pad(C, 'padding-bottom') : 0); buttons.push({ to, label, at: e.at }); const alt = alone && /mso-padding-alt/i.test(cell.attrs.style || ''), vml = /roundrect|v:rect/i.test(mso);
    if (!block && pad(L, 'padding-top') > 2) say('button', 'fix', `The button ${here} has padding but is still inline, so its ground covers the lines above and below. Add display: inline-block.`, e.at);
    if (pad(L, 'padding-top') + pad(L, 'padding-left') > 8 && !alt && !vml && !(alone && pad(C, 'padding-top') > 4)) say('button', 'fix', `The button ${here} gets its size from padding on the link, and classic Outlook drops that: it shrinks to a strip behind the words. Put the ground on the table cell as well, with mso-padding-alt: ${Math.round(pad(L, 'padding-top'))}px ${Math.round(pad(L, 'padding-left'))}px on that cell.`, e.at);
    if (alone && !ownGround && pad(C, 'padding-top') > 6 && pad(L, 'padding-top') < 2) say('button', 'note', `Only the words of ${here} can be pressed, not the coloured cell round them. Move the padding from the cell to the link, and keep it for classic Outlook as mso-padding-alt.`, e.at);
    const edge = parseFloat(C?.v('border') || L.v('border') || '0') > 0, base = ownGround && cell ? C.ground.c : outer, face = (ownGround || cellGround); if (face && !edge) { const T = turner('partial'), a = T.ground([...face.slice(0, 3), 1], T.ink(L.ink)), b = T.ground([...base.slice(0, 3), 1], T.ink((C || L).ink)), was = contrast(face, base), now = T.ratio(a, b); if (was >= 2 && now < 1.6) say('button', 'note', `When colours are darkened where needed, the button ${here} turns ${hex(a)} on ${hex(b)} and loses its shape (${round(was)} to 1 becomes ${round(now)}). A border of the button's own colour is often left alone, and keeps the outline (not confirmed in every program).`, e.at, round(now, 2)); }
    if (tall < 44) say('button', 'fix', `The button ${here} is ${Math.round(tall)} px high. A thumb needs 44.`, e.at, Math.round(tall));
  }
  for (const e of pics) { const l = upTo(e, (x) => x.tag === 'a' && x.attrs.href); if (l && tidy(e.attrs.alt || '') && !heard.some((w) => upTo(w.el, (x) => x === l)) && /\b(buy|book|shop|order|get|start|join|read|see|track|pay|confirm|call|view|download|register|sign)\b/i.test(e.attrs.alt) && e.attrs.alt.split(' ').length <= 6) say('button', 'stop', `The button ${quote(e.attrs.alt)} is a picture. With pictures off it is an empty frame: build it from a cell and a link.`, e.at); }
  if (new Set(buttons.map((b) => b.to)).size > 1) say('button', 'note', `${new Set(buttons.map((b) => b.to)).size} different buttons: ${buttons.slice(0, 3).map((b) => quote(b.label, 24)).join(', ')}. One is a decision; two are a choice the reader puts off.`, buttons[1].at);

  // 7. stopping it, and who sent it
  const out1 = links.filter((e) => STOP_WORDS.test(`${says(e)} ${e.attrs.href}`));
  if (!service) {
    check('unsubscribe', 'address'); if (!out1.length) say('unsubscribe', 'stop', 'There is no link to unsubscribe. Gmail, Yahoo and the law in many places ask for one that can be clearly seen. A receipt or a notice to one person: say --service.');
    else { const w = seen.find((x) => upTo(x.el, (e) => out1.includes(e))), body = [...seen].sort((a, b) => b.text.length - a.text.length).slice(0, 3).reduce((n, x) => Math.max(n, x.look.size), 0); if (w && (w.look.size < 12 || (w.look.size < 14 && w.look.size < body * 0.75))) say('unsubscribe', 'fix', `Unsubscribe is set at ${round(w.look.size)} px. "Clearly visible" is Google's rule, and whoever cannot find it presses Spam.`, w.at, w.look.size); }
    if (!PLACE.test(copy) && !doc.all.some((e) => e.tag === 'address' && says(e))) say('address', 'fix', 'No postal address was found. Advertising to people in the United States must carry one. If it is there in a form this cannot see, put it in an <address> element.');
  }

  // 8. subject and the line after it
  check('subject', 'preheader'); const title = tidy(decode(doc.all.find((e) => e.tag === 'title')?.raw || '')), line = tidy(subject ?? title), from = subject === null ? ' (read from <title>)' : '';
  if (!line) say('subject', 'fix', 'No subject. Give it with --subject, or write it in <title>, which is also what "View in browser" shows.'); else {
    if (/^(untitled|document|email|newsletter|template|title|test|subject|no subject|your title.*)$/i.test(line) || /\bEDIT\b|lorem/i.test(line)) say('subject', 'fix', `The subject${from} is ${quote(line)}: nobody has written it yet.`); if (/^(re|fwd?|aw|wg)\s*:/i.test(line)) say('subject', 'stop', `The subject${from} pretends to be an answer: ${quote(line)}. That is a deceptive subject.`); const caps = line.replace(/[^\p{L}]/gu, ''); if (caps.length > 8 && caps === caps.toUpperCase() && caps !== caps.toLowerCase()) say('subject', 'fix', `The subject${from} is all capitals. It reads as shouting, and as spam.`); if (/[!?]{2,}|[$€£]{2,}/.test(line)) say('subject', 'fix', `The subject${from} shouts: ${quote(line)}.`); if (line.length > 70) say('subject', 'note', `The subject${from} is ${line.length} characters. A phone shows about the first 40 (convention): is the news in them? ${quote(line.slice(0, 40), 60)}`, null, line.length);
  }
  const first = shown[0], hidden = first?.hidden ? tidy(shown.slice(0, shown.findIndex((w) => !w.hidden) < 0 ? shown.length : shown.findIndex((w) => !w.hidden)).map((w) => w.text).join(' ')) : '', next = seen.slice(0, 12).map((w) => w.text).join(' ').slice(0, 90);
  if (!hidden) { if (/view (this|it|in|online)|browser|web version|having trouble|unsubscribe/i.test(next.slice(0, 50)) || seen[0] && next.length < 30) say('preheader', 'fix', `There is no line for the inbox. After the subject, people will read ${quote(next, 70)}`, first?.at); else say('preheader', 'fix', `There is no hidden first line, so the inbox shows the top of the message: ${quote(next, 70)} Write 40 to 100 characters that finish the subject's sentence.`, first?.at); } else {
    if (hidden.length < 30) say('preheader', 'fix', `The hidden first line is ${hidden.length} characters, and the inbox fills the rest with what comes next: ${quote(`${hidden} ${next}`, 80)}`, first.at, hidden.length); else if (hidden.length > 150) say('preheader', 'note', `The hidden first line is ${hidden.length} characters. Inboxes show 35 to 140 of them, and Google takes much hidden text for spam.`, first.at, hidden.length); const flat = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (line && (flat(hidden) === flat(line) || flat(hidden).startsWith(flat(line)))) say('preheader', 'fix', 'The hidden first line repeats the subject. It is the second thing people read: say the next fact.', first.at);
  }

  // 9. the plain-text twin
  check('text'); if (text === null) say('text', 'fix', 'There is no plain-text part. Some people and some watches read only that, and its absence counts against you with filters (convention). Write one and give it with --text.'); else { const t = twin(doc, light, text); facts.twin = { words: round(t.share, 2), missing: t.missing }; for (const m of t.links) say('text', 'fix', `The plain text has no address for ${quote(m.label || m.to)} (${m.to}).`); if (t.missing.length) say('text', 'fix', `The plain text does not say ${t.missing.slice(0, 6).map((x) => quote(x)).join(', ')}, and the HTML does.`); if (t.extra.length) say('text', 'fix', `The plain text says ${t.extra.slice(0, 6).map((x) => quote(x)).join(', ')}, and the HTML does not. One of the two is old.`); if (t.share < 0.6) say('text', 'fix', `The plain text holds ${Math.round(t.share * 100)}% of the words of the HTML. Two different messages were sent as one.`, null, round(t.share, 2)); if (/<\/?(p|br|a|td|div|span)\b/i.test(text)) say('text', 'fix', 'There are HTML tags in the plain text.'); }

  // 10. width
  check('width'); const widest = doc.all.filter((e) => light.get(e) && !light.get(e).gone).map((e) => ({ e, w: Math.max(/^\d+(px)?$/.test(e.attrs.width || '') ? parseInt(e.attrs.width, 10) : 0, px(light.get(e).v('width')) > 0 && /px$/.test(light.get(e).v('width') || '') ? px(light.get(e).v('width')) : 0) })).filter((x) => /^(table|td|th|div|img)$/.test(x.e.tag)).sort((a, b) => b.w - a.w)[0], phone = computed(doc, styles, { width: 390 });
  if (widest?.w > 680) say('width', 'fix', `The message is ${widest.w} px wide. The window beside a list of messages is often under 650: make it about 600.`, widest.e.at, widest.w);
  const rigid = doc.all.find((e) => { const l = phone.get(e); if (!l || l.gone || !/^(table|td|th|div)$/.test(e.tag)) return false; const w = px(l.v('width')) > 0 && /px$/.test(l.v('width') || '') ? px(l.v('width')) : l.v('width') ? 0 : /^\d+$/.test(e.attrs.width || '') ? Number(e.attrs.width) : 0; return w > 400 && !(/%$/.test(l.v('max-width') || '')); });
  if (rigid) say('width', 'fix', `On a phone this ${rigid.tag === 'table' ? 'table' : rigid.tag} is still ${px(phone.get(rigid).v('width')) || rigid.attrs.width} px wide, so everything is made smaller to fit. Use width="100%" with max-width: 600px, and a 600 px table for Outlook between [if mso] comments.`, rigid.at);
  else if (computed(doc, styles, { width: 390, block: false }) && doc.all.some((e) => { const b = light.get(e); return b && !b.gone && e.tag === 'table' && (/^\d+$/.test(e.attrs.width || '') ? Number(e.attrs.width) > 400 && !/%/.test(declarations(e.attrs.style || '').find((d) => d.prop === 'width')?.value || '') : false); })) say('width', 'note', 'The phone width is only in the style block. The Gmail app with an address that is not a Google one drops the block and shows the wide version, small.');
  if (!doc.all.some((e) => e.tag === 'table')) say('width', 'fix', 'No table holds the message, so classic Outlook gives it the full width of the window and drops the padding. Put one table of 600 px round it.'); else if (!doc.all.some((e) => e.tag === 'table' && (/^\d+$/.test(e.attrs.width || '') || /^\d/.test(light.get(e)?.v('max-width') || ''))) && !/<table[^>]*width/i.test(mso)) say('width', 'fix', 'No table has a width of its own. Classic Outlook will make the lines as long as the window.');

  // 11. small type, language, markup
  check('small', 'language', 'markup', 'words'); const tiny = seen.filter((w) => w.look.size < 13 && w.text.length > 12).sort((a, b) => a.look.size - b.look.size)[0]; if (tiny) say('small', 'fix', `${quote(tiny.text)} is ${round(tiny.look.size)} px. Phones enlarge anything under 13 or so, and break the layout: use 14.`, tiny.at, round(tiny.look.size)); const main = seen.filter((w) => w.text.length > 60).sort((a, b) => a.look.size - b.look.size)[0]; if (main && !tiny && main.look.size < 14) say('small', 'fix', `Running text at ${round(main.look.size)} px: 16 is right for a phone at arm's length.`, main.at);
  const root = doc.all.find((e) => e.tag === 'html'); if (!root?.attrs.lang) say('language', 'fix', 'The html element has no lang, so a screen reader reads it with the wrong voice.'); const rtl = /[\u0590-\u08ff]/.test(copy) && (copy.match(/[\u0590-\u08ff]/g) || []).length > copy.length * 0.3; if (rtl && root?.attrs.dir !== 'rtl' && !doc.all.some((e) => e.attrs.dir === 'rtl')) say('language', 'fix', 'The words run right to left and nothing says so: dir="rtl" on html, and on the outer table, because Gmail drops html.'); const outside = [...html].some((c) => c.codePointAt(0) > 127); if (outside && !/charset\s*=\s*["']?utf-?8/i.test(html)) say('markup', 'fix', 'There are letters outside plain English and no <meta charset="utf-8">: they may arrive as rubbish.');
  const plain = doc.all.filter((e) => e.tag === 'table' && !e.attrs.role && !e.kids.some((k) => k.tag === 'caption') && !doc.all.some((x) => x.tag === 'th' && upTo(x, (u) => u.tag === 'table') === e)); if (plain.length) say('markup', 'fix', `${plain.length} layout table${plain.length > 1 ? 's have' : ' has'} no role="presentation". A screen reader counts out the rows and columns.`, plain[0].at, plain.length); if (!doc.doctype) say('markup', 'fix', 'No <!doctype html>: some programs then measure boxes the old way.');
  const empty = /\{\{\s*([^}]*name[^}|]*)\}\}/i.exec(copy); if (empty && !/default|fallback|\|/.test(empty[0])) say('words', 'note', `${quote(empty[0])} has nothing to say when the name is missing. Send one to yourself with no data: "Hi ," goes to everybody without a name.`); if (/lorem ipsum/i.test(copy) || /\bTODO\b|\bXXX\b/.test(copy)) say('words', 'stop', 'There is filler text in the message.'); const stack = seen.find((w) => w.look.family && !/(sans-serif|serif|monospace|system-ui)\s*$/i.test(w.look.family)); if (stack) say('dropped', 'fix', `The type of ${quote(stack.text)} is ${quote(stack.look.family)} and ends without sans-serif or serif. Where the face is missing, the reader gets Times.`, stack.at);

  const rank = { stop: 0, fix: 1, note: 2 }; out.sort((a, b) => rank[a.level] - rank[b.level] || HARM.indexOf(a.id) - HARM.indexOf(b.id) || (a.line || 0) - (b.line || 0));
  Object.assign(facts, { subject: line, inbox: tidy(`${hidden || next}`).slice(0, 100), words: live, pictures: pics.length, buttons: buttons.map((b) => b.label), own_dark: darkRules, harmless: [...quiet] }); return { findings: out, holds: [...tried].filter((id) => !out.some((f) => f.id === id && f.level !== 'note')), facts, todo: todo(service) };
}
const todo = (service) => [...(service ? [] : ['Headers, in your sending tool, both under the DKIM signature:  List-Unsubscribe: <https://…>   List-Unsubscribe-Post: List-Unsubscribe=One-Click']), 'Send it for real: Gmail on an iPhone and an Android phone, Outlook on Windows, Apple Mail; light, dark, pictures off. Then press every link.'];

/** Does the plain text say the same? → { share, missing, extra, links } */
export function twin(doc, looks, text) {
  const body = words(doc, looks).filter((w) => !w.hidden && !w.look.quiet).map((w) => w.text).join(' '), flat = (s) => s.toLowerCase().replace(/[‘’]/g, "'"), list = (s) => flat(s).replace(/https?:\S+|\{\{[^}]*\}\}/g, ' ').match(/[\p{L}\p{M}\p{N}']+/gu) || [], bare = (u) => flat(u).replace(/^https?:\/\//, '').replace(/\/$/, '').trim();
  const mine = new Set(list(text)), all = list(body).filter((w) => w.length > 2), facts = (s) => [...new Set((s.replace(/https?:\S+|\{\{[^}]*\}\}/g, ' ').match(/[$€£₹¥]\s?\d[\d.,]*|\d{1,2}:\d{2}|\d[\d.,]*\s?%|\d[\d.,]*\d|\b\d\b(?!\.)/g) || []).map((v) => v.replace(/[.,]$/, '').replace(/\s/g, '')))], a = facts(body), b = facts(text), there = bare(text.replace(/\s+/g, ' '));
  const links = doc.all.filter((e) => e.tag === 'a' && e.attrs.href && !looks.get(e)?.gone && !/^(#|mailto:|tel:)/i.test(e.attrs.href)).map((e) => ({ to: e.attrs.href, label: says(e) })).filter((l, i, s) => s.findIndex((x) => x.to === l.to) === i && !there.includes(bare(l.to)));
  return { share: all.length ? all.filter((w) => mine.has(w)).length / all.length : 1, missing: a.filter((v) => !b.includes(v)), extra: b.filter((v) => !a.includes(v)), links };
}

// ------------------------------------------------------------------ the four pictures

/* The machine's own light or dark setting must not decide what is photographed, so the page's rules are switched by hand. */
const scheme = (dark) => `(()=>{for(const m of document.querySelectorAll('meta[name*="color-scheme"]'))m.remove();document.documentElement.style.setProperty('color-scheme','${dark ? 'dark' : 'light'}','important');const go=(l)=>{for(const r of l){if(r.media&&/prefers-color-scheme/.test(r.media.mediaText)){const d=/dark/.test(r.media.mediaText);r.media.mediaText=r.media.mediaText.replace(/\\(prefers-color-scheme:\\s*\\w+\\)/,d===${dark}?'(min-width:0px)':'(max-width:0px)')}if(r.cssRules)go(r.cssRules)}};for(const s of document.styleSheets)try{go(s.cssRules)}catch{}})();`;
const turnedOver = (mode) => `${scheme(false)}(()=>{const T=(${turner})('${mode}'),n=(s)=>{const m=/rgba?\\(([\\d.]+), ([\\d.]+), ([\\d.]+)(?:, ([\\d.]+))?\\)/.exec(s);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null},css=(c)=>'rgba('+c.slice(0,3).map(Math.round).join(',')+','+c[3]+')';const jobs=[];for(const e of [document.documentElement,...document.body.querySelectorAll('*'),document.body]){if(e.closest('svg'))continue;const c=getComputedStyle(e),ink=n(c.color),bg=n(c.backgroundColor),j={e,color:ink&&T.ink(ink)};if(bg&&bg[3]>0.02)j['background-color']=T.ground(bg,j.color);for(const s of ['top','right','bottom','left'])if(parseFloat(c['border-'+s+'-width'])>0){const b=n(c['border-'+s+'-color']);if(b)j['border-'+s+'-color']=T.line(b)}jobs.push(j)}for(const {e,...j} of jobs)for(const [k,v] of Object.entries(j))if(v)e.style.setProperty(k,css(v),'important');if(!jobs[0]['background-color'])document.documentElement.style.setProperty('background-color',css(T.canvas),'important')})()`;
const picturesOff = `${scheme(false)}(()=>{for(const i of document.querySelectorAll('img')){const c=getComputedStyle(i),w=parseFloat(i.getAttribute('width'))||0,h=parseFloat(i.getAttribute('height'))||0,s=document.createElement('span');if((w&&w<3)||(h&&h<3)){i.remove();continue}s.textContent=i.getAttribute('alt')||'';s.style.cssText='box-sizing:border-box;display:'+(c.display==='inline'?'inline-block':c.display)+';max-width:100%;'+(w?'width:'+w+'px;':'')+(h?'height:'+h+'px;':'min-height:24px;min-width:24px;')+'overflow:hidden;padding:4px;border:1px solid rgba(128,128,128,.6);text-align:left;font:'+c.font+';color:'+c.color+';background-color:'+c.backgroundColor;i.replaceWith(s)}for(const e of document.querySelectorAll('*')){if(getComputedStyle(e).backgroundImage.includes('url('))e.style.setProperty('background-image','none','important')}})()`;
export const DARK = Object.freeze({ full: 'colours turned over', partial: 'darkened where needed', own: 'your own dark colours' });

/** Which of the hosts that pictures come from cannot be found. Two seconds each at most, all at once. */
async function unreachable(html) {
  const hosts = [...new Set([...html.matchAll(/(?:src|background)\s*=\s*["']?https?:\/\/([^\/"'\s:?#>]+)|url\(\s*["']?https?:\/\/([^\/"'\s:?#)]+)/gi)].map((m) => (m[1] || m[2]).toLowerCase()))].filter((h) => !/^(localhost|[\d.]+)$|\.(localhost|test)$/.test(h)); if (!hosts.length) return [];
  const { Resolver } = await import('node:dns'), ask = (h) => new Promise((yes) => { const r = new Resolver({ timeout: 1500, tries: 1 }), end = (ok) => { clearTimeout(t); yes(ok ? null : h); }, t = setTimeout(() => { r.cancel(); end(false); }, 2000); r.resolve4(h, (e, a) => (a?.length ? end(true) : r.resolve6(h, (_, b) => end(!!b?.length)))); });
  return (await Promise.all(hosts.map(ask))).filter(Boolean);
}
/** The message without its tracking pictures, which would count this look as an opening, and without pictures nobody can fetch. */
export const still = (html, dead = []) => { const gone = (u) => dead.some((h) => new RegExp(`^https?://${h.replace(/\./g, '\\.')}([/:?#]|$)`, 'i').test(u)); return html.replace(/<img\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi, (tag) => { const small = /\s(?:width|height)\s*=\s*["']?[012](?:px)?["'\s>\/]/i.test(tag); return tag.replace(/(\ssrc\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/i, (all, a, v) => (small || gone(v.replace(/^["']|["']$/g, '')) ? `${a}"data:,"` : all)); }).replace(/url\(\s*(["']?)(https?:[^)"']+)\1\s*\)/gi, (all, q, u) => (gone(u) ? 'none' : all)); };

/** Photographs a message four ways → { sheet, shots: [{ title, width, height, image }], missing: hosts whose pictures could not be found }. dark is full, partial or own. */
export async function look(file, { dark = 'full', cam = null } = {}) {
  if (!DARK[dark]) throw usage(`--dark is ${Object.keys(DARK).join(', ')}.`); const { camera } = await import('./eye/camera.mjs'), { serve } = await import('./browser.mjs'), html = readText(file, 'message'), missing = await unreachable(html), page = still(html, missing), site = await serve(file, async (req, res, at) => { if (req.url !== at) return false; res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page); return true; }), eye = cam || await camera(), shots = [];
  try { for (const [title, width, alter] of [['as made', 600, scheme(false)], [DARK[dark], 600, dark === 'own' ? scheme(true) : turnedOver(dark)], ['pictures off', 600, picturesOff], ['on a phone, 390 px', 390, scheme(false)]]) { const s = await eye.take(site.base + site.path, { width, height: 500, full: true, wait: 250, alter }); shots.push({ title, width, height: s.height, image: s.image }); } } finally { if (!cam) await eye.close(); site.close(); }
  const k = Math.min(0.8, 1500 / Math.max(...shots.map((s) => s.height))); return { shots, missing, sheet: sheet([shots.map((s) => ({ title: s.title, image: resize(s.image, s.image.width * k, s.image.height * k) }))]) };
}

// ------------------------------------------------------------------ facts and reports

/** Rows that answer a word: features, programs and rules. No word: everything. */
export function clients(query = '', data = load()) {
  const plain = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), want = plain(query).split(' ').filter(Boolean); if (!want.length) return data;
  const of = (list, text) => { const hit = list.filter((r) => { const all = ` ${plain(text(r))}`; return want.every((w) => all.includes(` ${w}`)); }), exact = hit.filter((r) => plain(r.id) === want.join(' ')); return exact.length ? exact : hit; };
  return { clients: of(data.clients, (r) => `${r.id} ${r.name}`), features: of(data.features, (r) => `${r.id} ${r.name} ${r.match?.prop || ''}`), rules: of(data.rules, (r) => `${r.id} ${r.name}`) };
}
function tell({ clients: c, features: f, rules: r }, all) {
  const out = [], row = (label, text) => out.push(`     ${label.padEnd(9)}${text}`); for (const x of c) { out.push(`${x.name}   (${x.grade})`); row('draws', x.engine); row('dark', x.dark); row('pictures', x.pictures); row('styles', x.style); row('until', x.until); out.push(''); }
  if (all) { out.push(`${''.padEnd(34)}classic  new   gmail  apple   tested`); for (const x of f) out.push(`${x.id.padEnd(18)}${''.padEnd(16)}${x.classic.padEnd(9)}${x.new.padEnd(6)}${x.gmail.padEnd(7)}${x.apple.padEnd(8)}${x.tested}`); out.push('', `One in full: mail clients padding. Rules: ${r.map((x) => x.id).join(', ')}.`); } else {
    for (const x of f) { out.push(`${x.name}   (${x.grade})`); row('kept by', [['classic Outlook', x.classic], ['new Outlook', x.new], ['Gmail', x.gmail], ['Apple Mail', x.apple]].map(([n, v]) => `${n}: ${v}`).join(', ')); row('so', x.harm); row('instead', x.instead); row('source', `${x.source}; tested ${x.tested}`); out.push(''); } for (const x of r) { out.push(`${x.name}   (${x.grade})`); row('says', x.says); row('source', `${x.source}; read ${x.read}`); out.push(''); } }
  out.push('Tested by others on the day shown, not by us. Mail programs change without notice: a real send is the test.'); return out.join('\n');
}

/** The findings as text, worst first. */
export function report(r) {
  const bad = r.findings.filter((f) => f.level !== 'note'), pad = ' '.repeat(5), out = [`${(bad.some((f) => f.level === 'stop') ? 'STOPPED' : bad.length ? 'TO FIX' : 'CLEAN').padEnd(10)}${r.file}   ${number(r.facts.bytes)} bytes`, `${pad}inbox  ${r.facts.subject || '(no subject)'}  |  ${r.facts.inbox}`];
  for (const f of r.findings) out.push(`${pad}${f.level.padEnd(7)}${f.id}${f.line ? `, line ${f.line}` : ''}: ${f.said}`); const low = [...r.facts.pairs].sort((a, b) => a.ratio - b.ratio)[0]; if (low) out.push(`${pad}over   Turned over, the closest pair is ${low.ink} on ${low.ground}: ${low.light} to 1 becomes ${low.ratio} to 1. Worked out, not photographed.`);
  out.push(`${pad}holds  ${r.holds.join(', ') || 'nothing'}`); if (r.facts.harmless.length) out.push(`${pad}lost   without harm in some programs: ${r.facts.harmless.join(', ')}`); for (const t of r.todo) out.push(`${pad}yours  ${t}`); return out.join('\n');
}

// ------------------------------------------------------------------ command line

const OPTIONS = { text: 1, subject: 1, out: 1, dark: 1, service: 0, json: 0, force: 0, help: 0 }, HELP = () => readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 19).map((l) => l.replace(/^ \* ?/, '')).join('\n').trim();
const readText = (f, what) => { if (!existsSync(f)) throw usage(`There is no ${what} at ${f}.`); const b = readFileSync(f); return (b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le') : b.toString('utf8')).replace(/^\uFEFF/, ''); };

export async function run(argv) {
  const o = {}, rest = []; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { rest.push(a); continue; } const [k, inline] = a.slice(2).split(/=(.*)/s); if (!(k in OPTIONS)) throw usage(`There is no option --${k}. Run it without arguments for the list.`); if (!OPTIONS[k]) { o[k] = true; continue; } const v = inline ?? argv[++i]; if (v === undefined || (inline === undefined && v.startsWith('--'))) throw usage(`--${k} needs a value.`); o[k] = v; }
  const [verb, ...args] = rest; if (!verb || o.help) return { text: HELP(), code: o.help ? 0 : 2 };
  if (verb === 'clients') { const q = args.join(' '), got = clients(q), none = !got.features.length && !got.clients.length && !got.rules.length; if (o.json) return { text: JSON.stringify(got, null, 2), code: none ? 1 : 0 }; return none ? { text: `Nothing here is called "${q}". Try a CSS property, "dark", "gmail", or run "mail clients" for the list.`, code: 1 } : { text: tell(got, !q), code: 0 }; }
  if (!['check', 'look'].includes(verb)) throw usage(`mail knows check, look and clients. "${verb}" is not one of them.`); if (args.length !== 1) throw usage(args.length ? `${verb} takes one message at a time.` : `Which message? For example: mail ${verb} message.html`);
  const file = args[0]; if (!/\.html?$/i.test(file)) throw usage(`${file} is not an .html file. Save the HTML part of the message and give that.`); const html = readText(file, 'message');
  if (verb === 'check') { const near = join(dirname(file), `${basename(file, extname(file))}.txt`), at = o.text || (existsSync(near) ? near : null), r = { file: basename(file), ...judge(html, { text: at ? readText(at, 'plain text') : null, subject: o.subject ?? null, service: !!o.service, dir: dirname(file) }) }; return { text: o.json ? JSON.stringify({ ...r, ok: !r.findings.some((f) => f.level !== 'note') }, null, 2) : report(r), code: r.findings.some((f) => f.level !== 'note') ? 1 : 0 }; }
  const out = o.out || `${basename(file, extname(file))}-inboxes.png`; if (existsSync(out) && !o.force) throw usage(`${out} exists. Add --force to write over it.`); const r = await look(file, { dark: o.dark || 'full' }); writeFileSync(out, encodePNG(r.sheet));
  const shots = r.shots.map(({ title, width, height }) => ({ title, width, height })); return { text: o.json ? JSON.stringify({ out, dark: o.dark || 'full', shots, missing: r.missing }, null, 2) : `Wrote ${out}: ${shots.map((s) => `${s.title} (${s.width} × ${s.height})`).join(', ')}.${r.missing.length ? `\nThe pictures at ${r.missing.join(', ')} could not be found, so their place is empty.` : ''}\nLook at it: is the first thing still first in all four? ${o.dark === 'own' ? 'The second shows the dark colours you wrote.' : 'The second is a model of what programs do, not a photograph of one.'}\nA real send to real inboxes remains the test.`, code: 0 };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = await run(process.argv.slice(2)); console.log(r.text); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = ['EUSAGE', 'ENOTARGET'].includes(e.code) ? 2 : 3; }
}
