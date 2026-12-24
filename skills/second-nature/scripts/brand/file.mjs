/**
 * second-nature · brand/file.mjs
 *
 * The brand file: what it may hold, how a short one is completed, and which day it is in it.
 *
 *   FIELDS                         every field of the format, as data
 *   load(path)                     { raw, dir, file, lines }: the JSON, and the line each field stands on
 *   strangers(raw)                 fields the format does not know: [{ path, near }]
 *   complete(raw)                  the same brand with nothing missing. What was worked out is listed in `derived`
 *   pairs(theme, colours)          every pair of colours that has to be readable, with its ratio
 *   live(span, today) ended(span, today) span(entry)   dates, one-off and yearly
 *   scriptOf(language) stackFor(brand, role, { script, use })
 *
 * A value that was not in the file is never passed off as one that was: `derived` names it, and so does every
 * file that brand.mjs writes. Importing runs nothing.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { contrast, difference, ensureContrast, onColor, parse, toHex } from '../../assets/color.js';

const T = 'text', N = 'number', B = 'yes or no', L = 'list', ANY = 'anything';
const span = { from: T, until: T, every: T };
/** The format. A list in square brackets repeats; '*' stands for a name of your own. */
export const FIELDS = {
  $schema: T, id: T, version: T, updated: T, names: [{ '*': T }], owner: { role: T, contact: T }, domain: T, url: T, languages: L,
  idea: { is: T, proof: T, poles: L, never: L },
  logos: [{ id: T, file: T, variant: T, orientation: T, background: T, minimum: { px: N, mm: N }, clear: T, cap: N, slots: L, inks: N, use: T, script: T }],
  colors: { '*': { hex: T, p3: T, cmyk: L, spot: T, ral: T, ncs: T, thread: T, proofed: B, only: T, use: T } },
  themes: { '*': { extends: T, ...span, may: L, region: T, why: T, '*': T } },
  share: { '*': L },
  type: { roles: { '*': T }, uses: L, scale: L, fonts: [{ family: T, weights: L, stretch: N, licence: { name: T, web: B, app: B, office: B, server: B, video: B, checked: T, note: T }, scripts: L, instead: { '*': ANY }, note: T, source: T }] },
  shape: { corner: N, line: N, band: { is: T, edge: T, fill: T, stripe: T }, cut: { at: N, by: N, low: N, high: N }, note: T },
  motion: { '*': ANY },
  voice: { traits: [{ is: T, not: T, yes: T, no: T }], terms: [{ use: T, not: L }], prohibited_terms: L, casing: T, spell: L },
  rules: L, guide: { form: T, line: T },
  architecture: { kind: T, why: T, parent: T, members: [{ id: T, name: T, kind: T, line: T, until: T, may: L, why: T }] },
  partners: { order: T, gap: T, divider: T, weight_ratio: L, max_marks: N, note: T },
  customer_theme: { may: L, keep: L, on_low_contrast: T },
  office: { slots: { '*': T }, words: { '*': ANY } },
  regions: [{ id: T, countries: L, languages: L, where: T, rule: T, level: T }],
  rebrand: { why: T, from: { names: L, logos: L, colors: L, fonts: L }, keep: [{ asset: T, fame: N, uniqueness: N, n: N, asked: T, guess: B, note: T }], phases: [{ id: T, ...span, rule: T, owner: T }], places: [{ place: T, owner: T, count: N, unit_cost: N, currency: T, phase: T, renewed: T, if_old: T, misleads: B }], old_ends: T, old_kept_in_use: L, roll_back_if: T, formerly: T },
  trademarks: [{ registry: T, mark: T, number: T, status: T, license_type: T, licensor_domain: T, countries: L, nice_classes: L, until: T }],
  exceptions: [{ what: T, where: T, why: T, until: T, path: T, checks: L }],
  guesses: [{ field: T, why: T }],
};
export const VARIANTS = ['primary', 'secondary', 'icon', 'wordmark', 'full-lockup'], ORIENTATIONS = ['square', 'horizontal', 'vertical', 'stacked'], BACKGROUNDS = ['dark-bg', 'light-bg', 'transparent-bg'];
export const USES = ['web', 'app', 'office', 'server', 'video'];
/** Roles that a page shares with every brand. Any `name` with an `on_name` beside it is a pair too. */
export const ROLES = ['page', 'surface', 'text', 'quiet', 'line', 'brand', 'on_brand', 'action', 'on_action', 'action_edge', 'link', 'focus', 'danger', 'on_danger'];
export const NOT_ROLES = new Set(['extends', 'from', 'until', 'every', 'may', 'region', 'why']);

const fail = (message) => Object.assign(new Error(message), { code: 'EBRAND' });
const isMap = (v) => v && typeof v === 'object' && !Array.isArray(v);
export const HEX = /^#[0-9a-f]{6}$/i;

/** Where each value of a JSON text begins: { 'themes.dark.link': 42 }. */
function linesOf(text) {
  const out = {}; let i = 0, line = 1;
  const white = () => { while (i < text.length && /[\s,:]/.test(text[i])) { if (text[i] === '\n') line++; i++; } };
  const string = () => { let s = ''; i++; while (i < text.length && text[i] !== '"') { if (text[i] === '\\') s += text[i++]; s += text[i++]; } i++; try { return JSON.parse(`"${s}"`); } catch { return s; } };
  const value = (path) => {
    white(); if (path) out[path] ??= line; const c = text[i];
    if (c === '{') { i++; for (white(); i < text.length && text[i] !== '}'; white()) { const at = line, k = string(), p = path ? `${path}.${k}` : k; out[p] = at; value(p); } i++; }
    else if (c === '[') { i++; let n = 0; for (white(); i < text.length && text[i] !== ']'; white()) value(`${path}.${n++}`); i++; }
    else if (c === '"') string(); else while (i < text.length && !/[\s,\]}]/.test(text[i])) i++;
  };
  value(''); return out;
}

export function load(path) {
  const file = resolve(path); if (!existsSync(file)) throw fail(`No file "${path}". Write one with: brand init --name "…" --color "#…" --font "…" --logo logo.svg`);
  const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); let raw;
  try { raw = JSON.parse(text); } catch (e) { const at = Number(/position (\d+)/.exec(e.message)?.[1]); throw fail(`${path} is not valid JSON${Number.isFinite(at) ? `, near line ${text.slice(0, at).split('\n').length}` : ''}: ${e.message.replace(/ in JSON.*| \(line.*/s, '')}.`); }
  if (!isMap(raw)) throw fail(`${path} holds a list or a single value. A brand file is an object: { "names": […], "logos": […], … }`);
  if (raw.house || raw.brands || raw.authoritative_location) throw fail(`${path} is an AdCP brand.json, the file a company publishes at /.well-known/brand.json. This tool reads its own format and can write that one: brand build <file>.`);
  return { raw, dir: dirname(file), file, lines: linesOf(text) };
}

/** Edits between two words; two letters changed over is one slip, not two. */
const distance = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i && j ? 0 : i + j))); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };
/** The closest of several words, when it is close enough to have been meant. */
export function closest(word, list, most = Math.max(1, Math.floor(word.length / 3))) { const w = word.toLowerCase(), [best] = list.map((l) => [l, distance(w, l.toLowerCase())]).sort((a, b) => a[1] - b[1]); return best && best[1] <= most ? best[0] : null; }

/** Fields the format does not know, and values of the wrong kind. Names starting with $ or x- are yours to use. */
export function strangers(raw) {
  const out = [];
  const walk = (v, spec, path) => {
    if (spec === ANY || v === null || v === undefined) return;
    if (Array.isArray(spec)) { if (!Array.isArray(v)) { if (!(path === 'names' && typeof v === 'string')) out.push({ path, wrong: 'a list in [ ]' }); } else v.forEach((x, i) => walk(x, spec[0], `${path}.${i}`)); return; }
    if (spec === T) { if (typeof v !== 'string') out.push({ path, wrong: 'text in quotes' }); return; }
    if (spec === N) { if (typeof v !== 'number') out.push({ path, wrong: 'a number' }); return; }
    if (spec === B) { if (typeof v !== 'boolean') out.push({ path, wrong: 'true or false' }); return; }
    if (spec === L) { if (!Array.isArray(v)) out.push({ path, wrong: 'a list in [ ]' }); return; }
    if (!isMap(v)) { if (!((path === 'type' || path.startsWith('colors.')) && typeof v === 'string')) out.push({ path, wrong: 'an object in { }' }); return; }
    const known = Object.keys(spec).filter((k) => k !== '*');
    for (const [k, x] of Object.entries(v)) {
      const at = path ? `${path}.${k}` : k; if (k in spec) walk(x, spec[k], at); else if ('*' in spec) walk(x, spec['*'], at); else if (!/^(\$|x-)/.test(k)) out.push({ path: at, near: closest(k, known) });
    }
  };
  walk(raw, FIELDS, ''); return out;
}

/* ── Dates ── */

export const isDate = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!m) return false; const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3]; };
export const isDay = (s) => /^\d\d-\d\d$/.test(s || '') && isDate(`2024-${s}`);
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Is a dated entry in force? Yearly ones ("12-01" to "01-06", every "year") may run over the new year. */
export function live({ from, until, every }, now) {
  if (every === 'year') { const d = now.slice(5), a = from || '01-01', z = until || '12-31'; return a <= z ? d >= a && d <= z : d >= a || d <= z; }
  return (!from || now >= from) && (!until || now <= until);
}
export const ended = ({ until, every }, now) => every !== 'year' && !!until && now > until;

/* ── Languages and fonts ── */

export const LANGUAGES = { Arab: ['ar', 'fa', 'ur'], Hebr: ['he'], Cyrl: ['ru', 'uk', 'bg', 'sr'], Grek: ['el'], Deva: ['hi', 'mr', 'ne'], Taml: ['ta'], Telu: ['te'], Beng: ['bn'], Gujr: ['gu'], Knda: ['kn'], Mlym: ['ml'], Guru: ['pa'], Thai: ['th'], Jpan: ['ja'], Kore: ['ko'], Hans: ['zh-Hans', 'zh-CN'], Hant: ['zh-Hant', 'zh-TW'] };
export const RTL = new Set(['Arab', 'Hebr']);
export const SCRIPT_NAMES = { Latn: 'Latin', Arab: 'Arabic', Hebr: 'Hebrew', Cyrl: 'Cyrillic', Grek: 'Greek', Deva: 'Devanagari', Taml: 'Tamil', Telu: 'Telugu', Beng: 'Bengali', Gujr: 'Gujarati', Knda: 'Kannada', Mlym: 'Malayalam', Guru: 'Gurmukhi', Thai: 'Thai', Jpan: 'Japanese', Kore: 'Korean', Hans: 'Chinese (simplified)', Hant: 'Chinese (traditional)' };
export function scriptOf(language) { try { return new Intl.Locale(String(language).replace(/_/g, '-')).maximize().script || 'Latn'; } catch { return null; } }
export const languagesOf = (brand) => [...new Set([...(brand.languages || []), ...(brand.names || []).flatMap((n) => Object.keys(n || {}))])];

const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|math|emoji)$/;
export const quoteFont = (f) => (GENERIC.test(f) ? f : `"${f.replace(/["\\]/g, '')}"`);
/** Faces for a role, in the order they are tried: the font, then its stand-ins. */
export function stackFor(brand, role, { script = 'Latn', use = 'web' } = {}) {
  const family = brand.type.roles[role] || brand.type.roles.text, font = brand.type.fonts.find((f) => f.family === family) || { family };
  const own = (font.scripts || ['Latn']).includes(script), other = list(font.instead?.[script]), stand = [...list(font.instead?.[use]), ...(use === 'web' ? [] : list(font.instead?.web))];
  const all = [...(own ? [family] : other), ...(own ? stand : [family, ...stand])]; if (!all.some((f) => GENERIC.test(f))) all.push(/mono/i.test(role) ? 'monospace' : font.generic || (/serif|georgia|garamond|caslon|baskerville|times|palatino|antiqua|roman/i.test(all.join(' ')) && !/sans/i.test(family) ? 'serif' : 'sans-serif'));
  return [...new Set(all)];
}

/* ── Colours that were not given ── */

const chroma = (h) => parse(h).c, light = (h) => parse(h).l;
/** Moves a colour's lightness away from the ground until the ratio holds for the rounded hex, not only in theory. */
export function reach(hex, ground, ratio) { if (contrast(hex, ground) >= ratio) return hex.toLowerCase(); for (let want = ratio; want < ratio + 0.6; want += 0.05) { const h = toHex(ensureContrast(hex, ground, want)); if (contrast(h, ground) >= ratio) return h; } return onColor(ground, { ratio }); }
/** A label colour for a ground: one of the brand's own where it passes, black or white otherwise. One of those two always reaches 4.58. */
export function labelFor(ground, own = [], ratio = 4.5) { const good = own.filter((h) => contrast(h, ground) >= ratio).sort((a, b) => contrast(b, ground) - contrast(a, ground)); return good[0] || (contrast('#ffffff', ground) >= contrast('#000000', ground) ? '#ffffff' : '#000000'); }

function deriveLight(all, given) {
  const hexes = Object.values(all).map((c) => c.hex), r = { ...given }, hue = hexes.length ? hexes.reduce((a, b) => (chroma(b) > chroma(a) ? b : a)) : '#000000', h = parse(hue).h, tint = Math.min(0.008, chroma(hue) / 8), free = Object.values(all).filter((c) => !c.only).map((c) => c.hex);
  r.page ??= free.filter((x) => light(x) > 0.93).sort((a, b) => light(b) - light(a))[0] || toHex({ l: 0.985, c: tint / 2, h });
  r.text ??= free.filter((x) => contrast(x, r.page) >= 7).sort((a, b) => light(a) - light(b))[0] || toHex({ l: 0.24, c: tint * 2, h });
  r.brand ??= hue; r.on_brand ??= labelFor(r.brand, [r.page, r.text]);
  if (!r.action) { r.action = r.brand; if (contrast(r.action, r.page) < 3) r.action = reach(r.brand, r.page, 3); }
  r.on_action ??= labelFor(r.action, [r.page, r.text]); r.link ??= reach(contrast(r.action, r.page) >= 4.5 ? r.action : r.brand, r.page, 4.5); return r;
}
function deriveDark(l, given) {
  const r = { ...given }, h = parse(chroma(l.text) > 0.02 ? l.text : l.brand).h, c = Math.min(0.018, Math.max(chroma(l.text), chroma(l.brand) / 6));
  r.page ??= toHex({ l: 0.2, c, h }); r.text ??= toHex({ l: 0.94, c: Math.min(0.012, c), h: parse(l.page).h || h });
  const up = (x) => { const p = parse(x); return toHex({ l: Math.max(p.l, 0.72), c: p.c * 0.92, h: p.h }); };
  r.brand ??= contrast(l.brand, r.page) >= 3 ? l.brand : up(l.brand); r.on_brand ??= labelFor(r.brand, [r.page, r.text]);
  r.action ??= contrast(l.action, r.page) >= 3 ? l.action : reach(up(l.action), r.page, 3); r.on_action ??= labelFor(r.action, [r.page, r.text]);
  r.link ??= reach(up(l.link), r.page, 4.5); if (l.surface) r.surface ??= toHex({ l: 0.26, c, h }); if (l.quiet) r.quiet ??= reach(toHex({ l: 0.74, c: Math.min(c, 0.02), h }), r.surface || r.page, 4.5); return r;
}
/** The same theme for somebody who asked for more contrast: 7:1 for words, 4.5:1 for edges. */
function deriveContrast(t) {
  const r = { ...t }, ground = r.surface && contrast(r.surface, r.text) < contrast(r.page, r.text) ? r.surface : r.page;
  r.text = contrast(r.text, ground) >= 7 ? r.text : reach(r.text, ground, 7); r.link = reach(r.link, ground, 7); if (r.quiet) r.quiet = reach(r.quiet, ground, 7);
  for (const k of Object.keys(r).filter((x) => x.startsWith('on_') && r[x.slice(3)])) { const base = k.slice(3); if (contrast(r[k], r[base]) < 7) { r[k] = labelFor(r[base], [t[k]], 7); if (contrast(r[k], r[base]) < 7) r[base] = reach(r[base], r[k], 7); } }
  if (contrast(r.action, r.page) < 4.5) r.action_edge = r.text; return r;
}

/**
 * Nothing missing. Colours are { name: { hex, … } }, themes are { name: { base, roles: { page: { hex, name } }, own, … } },
 * and `derived` lists every field that was worked out and not given.
 */
export function complete(raw) {
  const b = structuredClone(raw), derived = [], note = (f) => derived.push(f);
  b.names = Array.isArray(b.names) ? b.names : typeof b.name === 'string' ? [{ en: b.name }] : typeof b.names === 'string' ? [{ en: b.names }] : []; b.title = Object.values(b.names[0] || {})[0] || 'Unnamed';
  if (!b.id) { b.id = b.title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'brand'; note('id'); }
  b.version ||= (note('version'), '0.1.0');
  b.colors = Object.fromEntries(Object.entries(b.colors || {}).map(([k, v]) => [k, typeof v === 'string' ? { hex: v } : { ...v }]).filter(([, v]) => HEX.test(v.hex || '')).map(([k, v]) => [k, { ...v, hex: v.hex.toLowerCase() }]));
  b.logos = (Array.isArray(b.logos) ? b.logos : []).map((l, i) => { const o = typeof l === 'string' ? { file: l } : { ...l }; if (!o.id) { o.id = String(o.file || `logo_${i + 1}`).replace(/^.*[\\/]|\.\w+$/g, '').replace(/[^\w]+/g, '_').toLowerCase(); note(`logos.${i}.id`); } return o; });
  // Type
  const t = b.type = isMap(b.type) ? b.type : {}; if (typeof raw.type === 'string') t.fonts = [{ family: raw.type }];
  t.fonts = (t.fonts || []).map((f) => (typeof f === 'string' ? { family: f } : f)); t.roles ||= {}; const first = t.roles.text || t.roles.display || t.fonts[0]?.family || 'system-ui';
  for (const r of ['display', 'text', 'data']) if (!t.roles[r]) { t.roles[r] = r === 'data' ? t.roles.text || first : first; note(`type.roles.${r}`); }
  if (!t.scale) { t.scale = [14, 17, 24, 40, 72]; note('type.scale'); } if (!t.uses) { t.uses = ['web', 'office']; note('type.uses'); }
  b.shape = { corner: 0, line: 1, ...(b.shape || {}) }; for (const k of ['corner', 'line']) if (raw.shape?.[k] === undefined) note(`shape.${k}`);
  // Themes: read what is there, follow `extends`, work out the rest
  const src = b.themes && isMap(b.themes) ? b.themes : {}, hexOf = (v) => (HEX.test(v || '') ? v.toLowerCase() : b.colors[v]?.hex), nameOf = (h) => Object.keys(b.colors).find((k) => b.colors[k].hex === h) || null, out = {};
  const gather = (name, seen = []) => { const s = src[name]; if (!s || seen.includes(name)) return {}; return { ...(s.extends ? gather(s.extends, [...seen, name]) : {}), ...Object.fromEntries(Object.entries(s).filter(([k]) => !NOT_ROLES.has(k)).map(([k, v]) => [k, hexOf(v)]).filter(([, v]) => v)) }; };
  const put = (name, roles, given, more = {}) => { out[name] = { name, ...more, roles: Object.fromEntries(Object.entries(roles).map(([k, hex]) => [k, { hex, name: nameOf(hex), ...(k in given ? {} : { derived: true }) }])), own: Object.keys(src[name] || {}).filter((k) => !NOT_ROLES.has(k)) }; for (const k of Object.keys(roles)) if (!(k in given)) note(`themes.${name}.${k}`); };
  const plain = (r) => Object.fromEntries(Object.entries(out[r].roles).map(([k, v]) => [k, v.hex]));
  const lightGiven = gather('light'); put('light', deriveLight(b.colors, lightGiven), lightGiven, { base: 'light' });
  const darkGiven = gather('dark'); put('dark', deriveDark(plain('light'), darkGiven), darkGiven, { base: 'dark' });
  for (const [name, base] of [['contrast', 'light'], ['contrast_dark', 'dark']]) { const g = gather(name); put(name, { ...deriveContrast({ ...plain(base), ...g }), ...g }, g, { base, more: true }); }
  for (const [name, s] of Object.entries(src)) { if (out[name] || !isMap(s)) continue; const base = (function root(n, seen = []) { const e = src[n]?.extends; return n === 'dark' ? 'dark' : !e || seen.includes(n) ? (n === 'light' || !src[n] || light(gather(n).page || '#ffffff') > 0.5 ? 'light' : 'dark') : root(e, [...seen, n]); })(name), g = gather(name), whole = { ...plain(base), ...g }; put(name, whole, whole, { base, from: s.from, until: s.until, every: s.every, may: s.may, region: s.region, extends: s.extends, why: s.why, dated: !!(s.from || s.until) }); }
  b.themes = out; b.derived = derived; b.guesses = Array.isArray(b.guesses) ? b.guesses : []; return b;
}

/**
 * Every pair that has to be told apart in one theme: { id, fg, bg, need, ratio, ok, grade }.
 * grade: 'text' at 4.5 and over, 'large' from 3, 'no' below. Words need 4.5 (WCAG 2.2, 1.4.3), parts of controls 3 (1.4.11).
 */
export function pairs(theme) {
  const r = Object.fromEntries(Object.entries(theme.roles).map(([k, v]) => [k, v.hex])), more = !!theme.more, word = more ? 7 : 4.5, part = more ? 4.5 : 3, out = [];
  const add = (fg, bg, need, what, extra) => { if (!r[fg] || !r[bg]) return; const ratio = Math.floor(contrast(r[fg], r[bg]) * 100) / 100; out.push({ id: `${fg}/${bg}`, fg, bg, fgHex: r[fg], bgHex: r[bg], need, ratio, what, ok: ratio >= need, grade: ratio >= 4.5 ? 'text' : ratio >= 3 ? 'large' : 'no', ...extra }); };
  for (const ground of ['page', 'surface']) { add('text', ground, word, 'words'); add('quiet', ground, word, 'small print'); add('link', ground, word, 'links'); }
  for (const k of Object.keys(r).filter((x) => x.startsWith('on_'))) add(k, k.slice(3), word, 'a label');
  for (const ground of ['page', 'surface']) { const edge = r.action_edge && r[ground] && contrast(r.action_edge, r[ground]) > contrast(r.action, r[ground]); if (r[ground]) add(edge ? 'action_edge' : 'action', ground, part, edge ? 'the edge of a button' : 'a button against its ground', { shape: true }); add('focus', ground, 3, 'the focus ring', { shape: true }); add('danger', ground, 3, 'a warning', { shape: true }); }
  return out;
}

/** Brand colours as a list, retired ones last. */
export const palette = (b) => [...Object.entries(b.colors).map(([name, c]) => ({ name, hex: c.hex })), ...Object.values(b.themes).flatMap((t) => Object.entries(t.roles).filter(([, v]) => v.derived).map(([k, v]) => ({ name: `${t.name}.${k}`, hex: v.hex, derived: true }))).filter((c, i, all) => all.findIndex((x) => x.hex === c.hex) === i && !Object.values(b.colors).some((k) => k.hex === c.hex))];
export const nearestColour = (hex, all) => all.reduce((best, c) => { const d = difference(hex, c.hex); return !best || d < best.distance ? { ...c, distance: Math.round(d * 100) / 100 } : best; }, null);
