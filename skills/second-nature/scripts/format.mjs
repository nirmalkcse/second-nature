#!/usr/bin/env node
/**
 * second-nature · format.mjs
 *
 * Look up a design format (paper, card, poster, slide, social post, ad, store asset, video) in
 * assets/formats.json, convert its size, and write a canvas at the exact size.
 *
 *   node format.mjs a4                          the spec, in plain text
 *   node format.mjs instagram story             search words: the best match, then other matches
 *   node format.mjs 1080x1920                   every format of that pixel size
 *   node format.mjs a4 --json                   the entry as JSON
 *   node format.mjs --list [group]              every id, or one group (print-paper, business-card,
 *                                               stationery, poster, packaging, signage, editorial, slides,
 *                                               social, video, ads, email, app-store, store-art, desktop-icon,
 *                                               installer, web, podcast, merch, other)
 *   node format.mjs a4 --convert px [--dpi 300] size, bleed and safe in mm, in, px or pt
 *   node format.mjs a4 --svg [--bleed] [--guides] [--out a4.svg]
 *                                               an SVG canvas in the entry's unit (mm or in for print, px for
 *                                               screen); --bleed grows the canvas by the bleed; --guides adds trim,
 *                                               bleed and safe lines, labelled, on a layer that does not print
 *   node format.mjs a4 --css [--bleed] [--out page.css]
 *                                               an @page rule and custom properties for printing HTML to PDF
 *
 * Units: 1 in = 25.4 mm = 72 pt. px needs a resolution: --dpi, else the entry's dpi or ppi, else 300 for
 * print units and 96 (the CSS pixel) for px entries. Sizes, sources and status marks are in the JSON;
 * the status says how far to trust a number (documented, reported, convention, varies).
 *
 * Exports (for tests and other scripts): load, find, search, resolve, closest, convert, edges, convertEntry,
 * withBleed, toSVG, toCSS, describe, run, UNITS, GROUPS.
 * Importing this module runs nothing.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DATA = new URL('../assets/formats.json', import.meta.url);

export const UNITS = ['mm', 'in', 'px', 'pt'];
export const GROUPS = ['print-paper', 'business-card', 'stationery', 'poster', 'packaging', 'signage', 'editorial', 'slides', 'social', 'video', 'ads', 'email', 'app-store', 'store-art', 'desktop-icon', 'installer', 'web', 'podcast', 'merch', 'other'];
const OURS = ['id', 'name', 'group', 'medium', 'width', 'height', 'unit', 'aspect', 'fluid', 'bleed', 'safe', 'dpi', 'ppi', 'fps', 'colour', 'file', 'notes', 'source', 'checked', 'status', 'aka'];

/** The database: { version, about, frameRates, frameRateRules, entries: [...] }. */
export function load(path = DATA) {
  const db = JSON.parse(readFileSync(path, 'utf8')); if (path !== DATA) return db;
  const taken = new Set(db.entries.map((e) => e.id)); // sizes that live with the tools that use them: signs, shop windows, program icons
  for (const [file, key] of db.beside || []) {
    const at = new URL(`../assets/${file}`, import.meta.url); if (!existsSync(at)) continue;
    for (const e of JSON.parse(readFileSync(at, 'utf8'))[key]) if (!taken.has(e.id)) { taken.add(e.id); db.entries.push(Object.fromEntries(OURS.filter((k) => e[k] !== undefined).map((k) => [k, e[k]]))); }
  }
  return db;
}

/** Exact id lookup, case-insensitive. */
export function find(entries, id) {
  const key = String(id).trim().toLowerCase();
  return entries.find((e) => e.id === key);
}

// ------------------------------------------------------------------ search

const norm = (s) => String(s).toLowerCase().replace(/×/g, 'x').replace(/[^a-z0-9.:x]+/g, ' ').trim();
const stem = (w) => (w.length > 3 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

function lev(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}
const similar = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length);

function words(e) {
  const own = new Set([...e.id.split('-'), ...norm(e.name).split(' ')].filter(Boolean).map(stem));
  const all = new Set([...own, e.group, e.medium, ...(e.aka || []).flatMap((a) => norm(a).split(' ')).map(stem), ...(e.aka || []).map(norm)]);
  if (e.height != null) all.add(`${e.width}x${e.height}`);
  return { own, all };
}

/**
 * Fuzzy search on id, name, group and aka words. Every query word must match: exactly (3 points, 3.5 if it
 * is in the id or name), as a prefix (2) or, for words without digits, within a small edit distance (1).
 * A word such as 1080x1920 matches that exact size. Returns [{ entry, score }], best first.
 */
export function search(entries, query, { limit = Infinity, all = true } = {}) {
  const tokens = norm(query).split(' ').filter(Boolean).map(stem);
  if (!tokens.length) return [];
  const joined = tokens.join('-');
  const out = [];
  for (const entry of entries) {
    const { own, all: hay } = words(entry);
    let score = 0;
    let hits = 0;
    for (const t of tokens) {
      let s = 0;
      if (hay.has(t)) s = own.has(t) ? 3.5 : 3;
      else if (t.length >= 2 && [...hay].some((w) => w.startsWith(t))) s = 2;
      else if (t.length >= 4 && !/\d/.test(t)) { // numbers and sizes match exactly, never by edit distance
        const best = Math.max(0, ...[...hay].map((w) => similar(t, w)));
        if (best >= 0.75) s = 1;
      }
      if (s) hits++;
      score += s;
    }
    if (all ? hits < tokens.length : hits === 0) continue;
    if (entry.id === joined) score += 100;
    else if (entry.id.startsWith(joined)) score += 1;
    out.push({ entry, score: score - entry.id.length * 0.01 });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** The n ids closest to the query: partial word matches first, then edit distance on the id. */
export function closest(entries, query, n = 5) {
  const partial = search(entries, query, { all: false }).map((r) => r.entry.id);
  const q = norm(query).replace(/ /g, '-');
  const byId = [...entries].sort((a, b) => lev(q, a.id) - lev(q, b.id)).map((e) => e.id);
  return [...new Set([...partial, ...byId])].slice(0, n);
}

/** An id or search words to { entry, others }. Throws with the closest matches when nothing matches. */
export function resolve(entries, query) {
  const exact = find(entries, query);
  if (exact) return { entry: exact, others: [] };
  const hits = search(entries, query);
  if (!hits.length) {
    throw new Error(`No format matches "${query}". Closest: ${closest(entries, query).join(', ')}.\nRun: node format.mjs --list`);
  }
  return { entry: hits[0].entry, others: hits.slice(1).map((h) => h.entry) };
}

// ------------------------------------------------------------------ units

const PER_INCH = { mm: 25.4, in: 1, pt: 72 };

/** Convert a length between mm, in, pt and px. px uses dpi (default 300). */
export function convert(value, from, to, { dpi = 300 } = {}) {
  for (const u of [from, to]) if (!UNITS.includes(u)) throw new Error(`Unknown unit "${u}". Use ${UNITS.join(', ')}.`);
  if (!(dpi > 0)) throw new Error('dpi must be a positive number.');
  if (from === to) return value;
  const inches = from === 'px' ? value / dpi : value / PER_INCH[from];
  return to === 'px' ? inches * dpi : inches * PER_INCH[to];
}

/** A bleed or safe value as { top, right, bottom, left }, or null when not specified. */
export function edges(v) {
  if (v == null) return null;
  if (typeof v === 'number') return { top: v, right: v, bottom: v, left: v };
  return { top: v.top, right: v.right, bottom: v.bottom, left: v.left };
}

const defaultDpi = (e, dpi) => dpi ?? e.dpi ?? e.ppi ?? (e.unit === 'px' ? 96 : 300);

/** The entry with width, height, bleed and safe in another unit (unrounded). */
export function convertEntry(entry, unit, { dpi } = {}) {
  const r = defaultDpi(entry, dpi);
  const c = (v) => (v == null ? v : convert(v, entry.unit, unit, { dpi: r }));
  const side = (v) => {
    if (v == null) return v;
    if (typeof v === 'number') return c(v);
    const e = edges(v);
    return { top: c(e.top), right: c(e.right), bottom: c(e.bottom), left: c(e.left) };
  };
  return { ...entry, unit, width: c(entry.width), height: c(entry.height), bleed: side(entry.bleed), safe: side(entry.safe), convertedAt: r };
}

/** Width and height including bleed. */
export function withBleed(entry) {
  const b = edges(entry.bleed) || { top: 0, right: 0, bottom: 0, left: 0 };
  return { width: entry.width + b.left + b.right, height: entry.height + b.top + b.bottom };
}

const DECIMALS = { mm: 3, in: 3, pt: 2, px: 1 };
const fmt = (n, unit, d = DECIMALS[unit] ?? 2) => String(+Number(n).toFixed(d));
const size = (w, h, unit, d) => `${fmt(w, unit, d)} × ${fmt(h, unit, d)} ${unit}`;
function sideText(v, unit) {
  if (v == null) return 'not specified';
  if (!hasArea(v)) return 'none';
  if (typeof v === 'number') return `${fmt(v, unit)} ${unit}`;
  const e = edges(v);
  if (e.top === e.bottom && e.left === e.right && e.top === e.left) return `${fmt(e.top, unit)} ${unit}`;
  return `top ${fmt(e.top, unit)}, right ${fmt(e.right, unit)}, bottom ${fmt(e.bottom, unit)}, left ${fmt(e.left, unit)} ${unit}`;
}
const hasArea = (v) => v != null && Object.values(edges(v)).some((x) => x > 0);

// ------------------------------------------------------------------ text

/** The entry as readable text. */
export function describe(e) {
  const lines = [`${e.name}  [${e.id}]`, `Group       ${e.group} · ${e.medium}`];
  if (e.height == null) lines.push(`Size        ${fmt(e.width, e.unit)} ${e.unit} wide, height ${e.fluid === 'height' ? 'fluid' : 'not fixed'}`);
  else {
    let alt = '';
    if (e.unit === 'mm') alt = `  (${size(convert(e.width, 'mm', 'in'), convert(e.height, 'mm', 'in'), 'in')})`;
    if (e.unit === 'in') alt = `  (${size(convert(e.width, 'in', 'mm'), convert(e.height, 'in', 'mm'), 'mm')})`;
    lines.push(`Size        ${size(e.width, e.height, e.unit)}${alt}  aspect ${e.aspect}`);
    if (hasArea(e.bleed)) {
      const b = withBleed(e);
      lines.push(`With bleed  ${size(b.width, b.height, e.unit)}  (bleed ${sideText(e.bleed, e.unit)})`);
    } else lines.push(`Bleed       ${e.bleed === 0 ? 'none' : sideText(e.bleed, e.unit)}`);
  }
  lines.push(`Safe        ${hasArea(e.safe) ? `${sideText(e.safe, e.unit)} inside the trim` : e.safe === 0 ? 'none stated' : 'not specified'}`);
  if (e.dpi && e.height != null) {
    lines.push(`Resolution  ${e.dpi} dpi effective → ${size(convert(e.width, e.unit, 'px', { dpi: e.dpi }), convert(e.height, e.unit, 'px', { dpi: e.dpi }), 'px', 0)}`);
  }
  if (e.ppi) lines.push(`Pixels      ${e.ppi} px per inch → ${size(e.width * e.ppi, e.height * e.ppi, 'px', 0)}`);
  if (e.fps) lines.push(`Frame rate  ${e.fps.join(', ')} fps`);
  lines.push(`Colour      ${[].concat(e.colour).join(' + ')}`);
  if (e.file) lines.push(`File        ${e.file}`);
  if (e.notes) lines.push(`Notes       ${e.notes}`);
  lines.push(`Source      ${e.source} · checked ${e.checked} · ${e.status}`);
  return lines.join('\n');
}

// ------------------------------------------------------------------ SVG

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v) => String(+Number(v).toFixed(4));

/**
 * An SVG canvas at the exact size, in the entry's unit (width="210mm" for mm, "8.5in" for in, unitless px).
 * The viewBox origin is the trim corner, so artwork coordinates are trim coordinates; with bleed the
 * viewBox starts at minus the bleed. Guides sit in their own layer, hidden when printed from a browser
 * (@media print) and marked as an Inkscape layer; in Illustrator set that layer to non-printing.
 */
export function toSVG(e, { bleed = false, guides = false } = {}) {
  if (e.height == null) throw new Error(`${e.id} has a fluid height; there is no fixed canvas to draw.`);
  const b = bleed && hasArea(e.bleed) ? edges(e.bleed) : { top: 0, right: 0, bottom: 0, left: 0 };
  const W = e.width + b.left + b.right;
  const H = e.height + b.top + b.bottom;
  const u = e.unit === 'px' ? '' : e.unit;
  const label = Math.max(Math.min(e.width, e.height) * 0.022, 0);
  const out = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<!-- ${esc(e.name)} (${e.id}): trim ${esc(size(e.width, e.height, e.unit))}; bleed ${esc(sideText(e.bleed, e.unit))}; safe ${esc(sideText(e.safe, e.unit))}. ${esc(e.source)}, ${e.status}, checked ${e.checked}. Generated by second-nature format.mjs. -->`,
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${n(W)}${u}" height="${n(H)}${u}" viewBox="${n(-b.left)} ${n(-b.top)} ${n(W)} ${n(H)}">`,
    `  <title>${esc(e.name)}</title>`,
    '  <style>@media print { .sn-guides { display: none; } }</style>',
    '  <g id="artwork" inkscape:groupmode="layer" inkscape:label="Artwork">',
    `    <rect id="background" x="${n(-b.left)}" y="${n(-b.top)}" width="${n(W)}" height="${n(H)}" fill="#ffffff"/>`,
    '  </g>',
  ];
  if (guides) {
    const stroke = 'vector-effect="non-scaling-stroke" stroke-width="1" fill="none"';
    const g = ['  <g id="guides" class="sn-guides" inkscape:groupmode="layer" inkscape:label="Guides (do not print)">'];
    const legend = [[`Trim ${size(e.width, e.height, e.unit)}`, '#0a84ff']];
    if (bleed && hasArea(e.bleed)) {
      g.push(`    <rect id="bleed" x="${n(-b.left)}" y="${n(-b.top)}" width="${n(W)}" height="${n(H)}" stroke="#ff2d55" ${stroke}/>`);
      legend.push([`Bleed ${sideText(e.bleed, e.unit)}`, '#ff2d55']);
    } else if (hasArea(e.bleed)) legend.push([`Bleed ${sideText(e.bleed, e.unit)} (not on this canvas: use --bleed)`, '#ff2d55']);
    g.push(`    <rect id="trim" x="0" y="0" width="${n(e.width)}" height="${n(e.height)}" stroke="#0a84ff" ${stroke}/>`);
    if (hasArea(e.safe)) {
      const s = edges(e.safe);
      g.push(`    <rect id="safe" x="${n(s.left)}" y="${n(s.top)}" width="${n(e.width - s.left - s.right)}" height="${n(e.height - s.top - s.bottom)}" stroke="#1f9d55" stroke-dasharray="4 3" ${stroke}/>`);
      legend.push([`Safe ${sideText(e.safe, e.unit)}`, '#1f9d55']);
    }
    const s = edges(e.safe) || { top: 0, left: 0 };
    const x = Math.max(s.left, 0) + label * 0.5;
    legend.forEach(([text, colour], i) => {
      g.push(`    <text x="${n(x)}" y="${n(Math.max(s.top, 0) + label * (1.4 + i * 1.3))}" font-family="system-ui, sans-serif" font-size="${n(label)}" fill="${colour}">${esc(text)}</text>`);
    });
    g.push('  </g>');
    out.push(...g);
  }
  out.push('</svg>');
  return out.join('\n') + '\n';
}

// ------------------------------------------------------------------ CSS

/**
 * An @page rule and custom properties for printing an HTML template to PDF at this size.
 * Print units only (mm or in). With bleed, the page size includes the bleed and .sn-page pads by bleed + safe.
 */
export function toCSS(e, { bleed = false } = {}) {
  if (e.unit !== 'mm' && e.unit !== 'in') throw new Error(`--css is for print sizes in mm or in; ${e.id} is in ${e.unit}. Use --svg for a screen canvas.`);
  const u = e.unit;
  const zero = { top: 0, right: 0, bottom: 0, left: 0 };
  const b = bleed && hasArea(e.bleed) ? edges(e.bleed) : zero;
  const s = edges(e.safe) || zero;
  const page = withBleed({ ...e, bleed: b });
  const v = (x) => `${n(x)}${u}`;
  return [
    `/* ${e.name} (${e.id}): trim ${size(e.width, e.height, u)}; bleed ${sideText(e.bleed, u)}${bleed ? ' (included)' : ' (not included: use --bleed)'}; safe ${sideText(e.safe, u)}.`,
    `   ${e.source}, ${e.status}, checked ${e.checked}. Generated by second-nature format.mjs.`,
    '   Print with margins "None" and background graphics on; in Puppeteer, page.pdf({ preferCSSPageSize: true, printBackground: true }).',
    '   One .sn-page element per printed page. */',
    '@page {',
    `  size: ${v(page.width)} ${v(page.height)};`,
    '  margin: 0;',
    '}',
    ':root {',
    `  --sn-page-width: ${v(e.width)};`,
    `  --sn-page-height: ${v(e.height)};`,
    ...['top', 'right', 'bottom', 'left'].map((k) => `  --sn-bleed-${k}: ${v(b[k])};`),
    ...['top', 'right', 'bottom', 'left'].map((k) => `  --sn-safe-${k}: ${v(s[k])};`),
    '}',
    'html, body { margin: 0; padding: 0; }',
    '.sn-page {',
    '  box-sizing: border-box;',
    '  position: relative;',
    '  overflow: hidden;',
    '  width: calc(var(--sn-page-width) + var(--sn-bleed-left) + var(--sn-bleed-right));',
    '  height: calc(var(--sn-page-height) + var(--sn-bleed-top) + var(--sn-bleed-bottom));',
    '  padding: calc(var(--sn-bleed-top) + var(--sn-safe-top)) calc(var(--sn-bleed-right) + var(--sn-safe-right)) calc(var(--sn-bleed-bottom) + var(--sn-safe-bottom)) calc(var(--sn-bleed-left) + var(--sn-safe-left));',
    '  break-after: page;',
    '}',
    '.sn-page:last-child { break-after: auto; }',
    '',
  ].join('\n');
}

// ------------------------------------------------------------------ CLI

function usage() {
  return `Usage:
  node format.mjs <id or search words> [--json]
  node format.mjs --list [group] [--json]
  node format.mjs <id> --convert mm|in|px|pt [--dpi n]
  node format.mjs <id> --svg [--bleed] [--guides] [--out file.svg]
  node format.mjs <id> --css [--bleed] [--out file.css]
Groups: ${GROUPS.join(', ')}`;
}

/** Run the CLI on an argument list; returns the text it would print. Writes a file only with --out. */
export function run(argv, db = load()) {
  const valueFlags = new Set(['convert', 'dpi', 'out']);
  const flag = (k) => argv.includes(`--${k}`);
  const option = (k) => {
    const i = argv.indexOf(`--${k}`);
    if (i < 0) return undefined;
    if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) throw new Error(`--${k} needs a value.`);
    return argv[i + 1];
  };
  const known = new Set(['json', 'list', 'convert', 'dpi', 'svg', 'bleed', 'guides', 'css', 'out', 'help']);
  for (const a of argv) if (a.startsWith('--') && !known.has(a.slice(2))) throw new Error(`Unknown option ${a}.\n${usage()}`);
  const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && valueFlags.has(argv[i - 1].replace(/^--/, ''))));
  const { entries } = db;
  const json = flag('json');

  if (flag('help')) return usage();
  if (flag('list')) {
    const group = positional[0];
    if (group && !GROUPS.includes(group)) throw new Error(`Unknown group "${group}". Groups: ${GROUPS.join(', ')}.`);
    const list = entries.filter((e) => !group || e.group === group);
    if (json) return JSON.stringify(list.map(({ id, name, group: g, width, height, unit, status }) => ({ id, name, group: g, width, height, unit, status })), null, 2);
    const w = Math.max(...list.map((e) => e.id.length));
    const lines = [];
    for (const g of GROUPS) {
      const rows = list.filter((e) => e.group === g);
      if (!rows.length) continue;
      lines.push(`${g} (${rows.length})`);
      for (const e of rows) lines.push(`  ${e.id.padEnd(w)}  ${e.height == null ? `${fmt(e.width, e.unit)} ${e.unit} wide` : size(e.width, e.height, e.unit).padEnd(22)}  ${e.status.padEnd(10)}  ${e.name}`);
    }
    if (!list.length) lines.push(`No entries in ${group} yet.`);
    return lines.join('\n');
  }
  if (!positional.length) return usage();

  const { entry, others } = resolve(entries, positional.join(' '));
  const write = (text) => {
    const out = option('out');
    if (!out) return text;
    writeFileSync(out, text);
    return `Wrote ${out} (${entry.id})`;
  };
  if (flag('svg')) return write(toSVG(entry, { bleed: flag('bleed'), guides: flag('guides') }));
  if (flag('css')) return write(toCSS(entry, { bleed: flag('bleed') }));
  const unit = option('convert');
  if (unit !== undefined) {
    const dpiText = option('dpi');
    const dpi = dpiText === undefined ? undefined : Number(dpiText);
    if (dpiText !== undefined && !(dpi > 0)) throw new Error('--dpi needs a positive number.');
    if (entry.height == null) throw new Error(`${entry.id} has a fluid height; convert its width by hand.`);
    const c = convertEntry(entry, unit, { dpi });
    if (json) return JSON.stringify({ id: c.id, unit: c.unit, dpi: c.convertedAt, width: c.width, height: c.height, bleed: c.bleed, safe: c.safe }, null, 2);
    const d = unit === 'px' ? 0 : undefined;
    const lines = [`${entry.name}  [${entry.id}] in ${unit}${unit === 'px' || entry.unit === 'px' ? ` at ${c.convertedAt} dpi` : ''}`, `Size        ${size(c.width, c.height, unit, d)}`];
    if (hasArea(c.bleed)) {
      const b = withBleed(c);
      lines.push(`With bleed  ${size(b.width, b.height, unit, d)}  (bleed ${sideText(c.bleed, unit)})`);
    }
    if (hasArea(c.safe)) lines.push(`Safe        ${sideText(c.safe, unit)}`);
    return lines.join('\n');
  }
  if (json) return JSON.stringify(entry, null, 2);
  const more = others.length ? `\n\nOther matches: ${others.slice(0, 8).map((e) => e.id).join(', ')}${others.length > 8 ? `, and ${others.length - 8} more` : ''}` : '';
  return describe(entry) + more;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { console.log(run(process.argv.slice(2))); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
