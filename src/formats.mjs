/**
 * second-nature · src/formats.mjs
 *
 * Format specifications (paper, cards, screens, social, video) and exact-size canvases, through the
 * pure functions of scripts/format.mjs and the data in assets/formats.json. Both are optional parts of
 * a copy: without the data every call throws an environment error that says so; without the script,
 * lookups still work from the data and only canvases need it.
 *
 *   formats()                                  → every entry
 *   format('instagram story')                  → { entry, others }   best match first
 *   canvas('a4', { as: 'svg', guides: true })  → SVG text (or an @page stylesheet with as: 'css')
 *   convertFormat('a4', 'px', { dpi: 300 })    → the entry in another unit
 *   pageSize('a4')                             → { width: 210, height: 297, unit: 'mm', css: '210mm 297mm' }
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { optional, envError, usageError, closest } from './core.mjs';

let DATA = null;
let SCRIPT = null;

/** The parsed formats.json, or throw when this copy has none. */
export function formatData() {
  if (DATA) return DATA;
  const path = optional('assets', 'formats.json');
  if (!path) throw envError('assets/formats.json is not part of this copy of Second Nature.', 'Update the package to get format specifications.', 'ENOFORMATS');
  DATA = JSON.parse(readFileSync(path, 'utf8'));
  const taken = new Set((DATA.entries || []).map((e) => e.id));
  for (const [file, key] of DATA.beside || []) { // as scripts/format.mjs does: sizes that live with the tools that use them
    const at = optional('assets', file); if (!at) continue;
    for (const { noText, smallestShown, format, maxBytes, hosts, ...e } of JSON.parse(readFileSync(at, 'utf8'))[key]) if (!taken.has(e.id)) { taken.add(e.id); DATA.entries.push(e); }
  }
  return DATA;
}

/** scripts/format.mjs as a module (importing it runs nothing), or null when this copy lacks it. */
export async function formatModule() {
  if (SCRIPT !== null) return SCRIPT || null;
  const path = optional('scripts', 'format.mjs');
  SCRIPT = path ? await import(pathToFileURL(path).href) : false;
  return SCRIPT || null;
}

/** Every format entry. */
export function formats() {
  const d = formatData();
  return Array.isArray(d) ? d : d.entries || [];
}

/** The group names, from the script when present, else from the data. */
export async function formatGroups() {
  const m = await formatModule();
  return m?.GROUPS ? [...m.GROUPS] : [...new Set(formats().map((e) => e.group))];
}

const flat = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Used only when scripts/format.mjs is absent: exact id, then name, then alias, then every word.
function fallbackResolve(entries, query) {
  const q = flat(query);
  const scored = [];
  for (const e of entries) {
    const hay = `${flat(e.id)} ${flat(e.name || '')} ${(e.aka || []).map(flat).join(' ')} ${flat(e.group || '')}`.split(' ');
    const ws = q.split(' ');
    let s = flat(e.id) === q ? 100 : flat(e.name || '') === q ? 90 : (e.aka || []).map(flat).includes(q) ? 60 : 0;
    if (!s && ws.every((w) => hay.some((h) => h === w || (w.length > 2 && h.startsWith(w))))) s = 20 - e.id.length / 100;
    if (s) scored.push([s, e]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  return scored.map(([, e]) => e);
}

/**
 * Look up a format by id or search words. Resolves to { entry, others }. Throws a usage error with
 * the closest ids when nothing matches.
 */
export async function format(query) {
  const q = String(query ?? '').trim();
  if (!q) throw usageError('Name a format.', 'Example: sn format a4   ·   sn format instagram story   ·   sn format 1080x1920');
  const entries = formats();
  const m = await formatModule();
  if (m) {
    try { return m.resolve(entries, q); } catch (e) {
      throw usageError(e.message.split('\n')[0], 'List them with: sn format --list');
    }
  }
  const hits = fallbackResolve(entries, q);
  if (!hits.length) {
    const near = closest(q, entries.map((e) => e.id));
    throw usageError(`No format matches "${q}".`, near ? `Did you mean "${near}"?` : 'List them with: sn format --list');
  }
  return { entry: hits[0], others: hits.slice(1) };
}

/** Formats in a group, or all of them. */
export async function formatList(group) {
  const groups = await formatGroups();
  if (group && !groups.includes(group)) throw usageError(`Unknown group "${group}".`, `Groups: ${groups.join(', ')}.`);
  return formats().filter((e) => !group || e.group === group);
}

/** The entry with its size, bleed and safe area in mm, in, px or pt. */
export async function convertFormat(query, unit, { dpi } = {}) {
  const m = await formatModule();
  if (!m) throw envError('Unit conversion is done by scripts/format.mjs, which is not part of this copy.', 'Update the package.', 'ENOSCRIPT');
  const { entry } = await format(query);
  if (!m.UNITS.includes(unit)) throw usageError(`Unknown unit "${unit}".`, `Units: ${m.UNITS.join(', ')}.`);
  if (entry.height == null) throw usageError(`${entry.id} has a fluid height; convert its width by hand.`);
  return m.convertEntry(entry, unit, { dpi });
}

/**
 * A canvas at the exact size of a format, drawn by scripts/format.mjs: as 'svg' (with bleed and
 * labelled trim, bleed and safe guides when asked) or 'css' (an @page rule for printing HTML).
 */
export async function canvas(query, { as = 'svg', bleed = false, guides = false } = {}) {
  if (!['svg', 'css'].includes(as)) throw usageError(`A canvas is svg or css, not "${as}".`);
  const m = await formatModule();
  if (!m) throw envError('Canvases are drawn by scripts/format.mjs, which is not part of this copy.', 'Update the package; sn format still looks formats up.', 'ENOSCRIPT');
  const { entry } = await format(query);
  try {
    return as === 'svg' ? m.toSVG(entry, { bleed, guides }) : m.toCSS(entry, { bleed });
  } catch (e) {
    throw usageError(e.message, as === 'css' ? 'Use --svg for a screen canvas.' : '');
  }
}

/** The page size of a format as a CSS @page size, in the format's own unit. */
export async function pageSize(query) {
  const { entry: e } = await format(query);
  if (!(e.width > 0 && e.height > 0)) throw usageError(`Format "${e.id}" has no fixed size.`, 'Choose a print or fixed-size format.');
  const unit = e.unit || 'px';
  return { id: e.id, width: e.width, height: e.height, unit, css: `${e.width}${unit} ${e.height}${unit}`, bleed: e.bleed ?? null, safe: e.safe ?? null };
}
