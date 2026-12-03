/**
 * second-nature · src/library.mjs
 *
 * Reading the reference library from code: rank files for a few words, look up one entry in the
 * principles encyclopedia, and pull the acceptance rubric for a medium out of references/rubrics.md.
 *
 *   searchLibrary('dark mode contrast', { limit: 5 })   → [{ path, title, purpose, score, sections }]
 *   principle('fitts')                                   → { name, file, fields, text, alternatives }
 *   rubric('poster')                                     → { medium, title, text, shared }
 *
 * Plain text parsing of the house form (title, italic purpose line, ## sections, ### entries).
 * Nothing is cached between calls except the parsed file list, which lives for the process.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { SKILL, REFERENCES, usageError, envError, closest } from './core.mjs';

const STOP = new Set('a an and are as at be by for from how i in into is it of on or so the this to what when where which with do does my your vs'.split(' '));

let FILES = null;

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : name.endsWith('.md') ? [p] : [];
  });
}

/** Every library file, parsed once: SKILL.md plus references/**.md. */
export function libraryFiles() {
  if (FILES) return FILES;
  const paths = [join(SKILL, 'SKILL.md'), ...walk(REFERENCES)].filter(existsSync);
  FILES = paths.map((path) => {
    const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    const lines = text.split('\n');
    const title = (lines.find((l) => l.startsWith('# ')) || '').slice(2).trim();
    const purposeLine = lines.find((l) => /^\*[^*].*\*$/.test(l.trim()));
    return {
      path: relative(SKILL, path).split(sep).join('/'),
      title,
      purpose: purposeLine ? purposeLine.trim().slice(1, -1) : '',
      sections: lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim()),
      entries: lines.filter((l) => l.startsWith('### ')).map((l) => l.slice(4).trim()),
      lower: text.toLowerCase(),
      text,
    };
  });
  return FILES;
}

/** Split a query into search words: lower case, two characters or more, no stop words. */
const SPELLING = { color: 'colour', colors: 'colours', gray: 'grey', center: 'centre', behavior: 'behaviour', optimize: 'optimise', organize: 'organise', recognize: 'recognise' };

export function words(query) {
  return String(query).toLowerCase().split(/[^\p{L}\p{N}-]+/u).filter((w) => w.length >= 2 && !STOP.has(w)).map((w) => SPELLING[w] || w);
}

const count = (haystack, needle) => {
  let n = 0, i = 0;
  while ((i = haystack.indexOf(needle, i)) !== -1) { n++; i += needle.length; }
  return n;
};

/**
 * Rank library files for a query. Title and purpose line weigh most, then headings, then the body
 * (with diminishing returns, so a long file does not win on length). A file that holds every word
 * gets a bonus. Returns at most `limit` results, best first.
 */
export function searchLibrary(query, { limit = 8 } = {}) {
  const ws = words(query);
  if (!ws.length) throw usageError('Give at least one search word of two letters or more.', 'Example: sn library dark mode contrast');
  const results = [];
  for (const f of libraryFiles()) {
    let score = 0, present = 0;
    const matched = new Set();
    const title = f.title.toLowerCase(), purpose = f.purpose.toLowerCase();
    for (const w of ws) {
      const inBody = count(f.lower, w);
      if (!inBody) continue;
      present++;
      score += (title.includes(w) ? 12 : 0) + (purpose.includes(w) ? 6 : 0) + (f.path.toLowerCase().includes(w) ? 6 : 0);
      let headings = 0;
      for (const s of [...f.sections, ...f.entries]) if (s.toLowerCase().includes(w)) { headings++; matched.add(s); }
      score += Math.min(3, headings) * 2 + Math.min(14, Math.log2(1 + inBody) * 3);
    }
    if (!present) continue;
    if (present === ws.length && ws.length > 1) score *= 1.5;
    results.push({ path: f.path, title: f.title, purpose: f.purpose, score: Math.round(score * 10) / 10, sections: [...matched].slice(0, 4) });
  }
  return results.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path)).slice(0, limit);
}

/* ── principles ─────────────────────────────────────────────────────────── */

const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const FIELD = { 'In one line.': 'inOneLine', 'Origin.': 'origin', 'Evidence.': 'evidence', 'Use it to.': 'useItTo', 'Misuse.': 'misuse', 'See.': 'see' };

let ENTRIES = null;
/** Every entry in references/principles/*.md, in A to Z order. */
export function principles() {
  if (ENTRIES) return ENTRIES;
  const dir = join(REFERENCES, 'principles');
  if (!existsSync(dir)) throw envError('The principles encyclopedia is not part of this copy.', 'Update the package.', 'ENOPRINCIPLES');
  ENTRIES = [];
  for (const path of walk(dir)) {
    if (path.endsWith('INDEX.md')) continue;
    const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    const file = relative(SKILL, path).split(sep).join('/');
    const blocks = text.split(/\n(?=### )/).slice(1);
    for (const block of blocks) {
      const body = block.split(/\n(?=## )/)[0].trim();
      const name = body.split('\n')[0].slice(4).trim();
      const fields = {};
      for (const line of body.split('\n')) {
        const m = line.match(/^\*\*(.+?)\*\*\s*(.*)$/);
        if (m && FIELD[m[1]]) fields[FIELD[m[1]]] = m[2].trim();
      }
      const grade = (fields.evidence || '').match(/^([ABCD])\b/)?.[1] ?? null;
      ENTRIES.push({ name, file, anchor: norm(name).replace(/ /g, '-'), grade, fields, text: body });
    }
  }
  ENTRIES.sort((a, b) => a.name.localeCompare(b.name));
  return ENTRIES;
}

/**
 * Find one principle by name: exact, then a name that starts with the query, then one that contains
 * it, then the nearest spelling. `alternatives` lists other names that also matched.
 */
export function principle(name) {
  const q = norm(name);
  if (!q) throw usageError('Name a principle.', 'Example: sn principle fitts   (sn principle --list for all of them)');
  const all = principles();
  const exact = all.filter((e) => norm(e.name) === q);
  const starts = all.filter((e) => norm(e.name).startsWith(q));
  const has = all.filter((e) => norm(e.name).includes(q) || norm(e.name).split(' ').some((w) => w.startsWith(q)));
  const pool = exact.length ? exact : starts.length ? starts : has;
  if (pool.length) {
    const [hit, ...rest] = pool;
    return { ...hit, alternatives: [...new Set([...rest, ...has].map((e) => e.name))].filter((n) => n !== hit.name).slice(0, 8) };
  }
  const keys = new Map();
  for (const e of all) { keys.set(norm(e.name), e.name); keys.set(norm(e.name).split(' ')[0], e.name); }
  const near = closest(q, [...keys.keys()]);
  const hint = near ? `Did you mean "${keys.get(near)}"?` : 'List them with: sn principle --list';
  throw usageError(`No principle matches "${name}".`, hint);
}

/* ── rubrics ────────────────────────────────────────────────────────────── */

/** Medium names, and the words that select each, for references/rubrics.md. */
export const MEDIA = Object.freeze({
  identity: ['identity', 'logo', 'brand', 'mark', 'icon', 'favicon'],
  poster: ['poster', 'flyer', 'billboard', 'outdoor'],
  editorial: ['editorial', 'spread', 'magazine', 'book', 'article', 'print'],
  deck: ['deck', 'slides', 'slide', 'presentation', 'keynote', 'pitch'],
  social: ['social', 'post', 'instagram', 'story', 'carousel', 'thumbnail'],
  packaging: ['packaging', 'pack', 'package', 'label', 'box'],
  sign: ['sign', 'signage', 'wayfinding', 'environmental'],
  interface: ['interface', 'ui', 'screen', 'web', 'app', 'page', 'website', 'dashboard'],
  motion: ['motion', 'video', 'animation', 'film', 'reel'],
  data: ['data', 'chart', 'graph', 'dataviz', 'infographic', 'table'],
});

/** Guess a medium from a file name, or null. */
export function mediumFromFile(file) {
  const f = String(file).toLowerCase();
  if (/\.(svg|ico)$/.test(f) && /logo|mark|icon|favicon/.test(f)) return 'identity';
  if (/\.(pptx?|key|odp)$/.test(f) || /deck|slides/.test(f)) return 'deck';
  if (/\.(mp4|mov|webm|gif|lottie|json)$/.test(f) && /motion|anim|video|reel/.test(f)) return 'motion';
  if (/\.(mp4|mov|webm)$/.test(f)) return 'motion';
  for (const [medium, keys] of Object.entries(MEDIA)) if (keys.some((k) => f.includes(k))) return medium;
  if (/\.(html?|css|scss|jsx?|tsx?|vue|svelte|astro|swift|kt|dart)$/.test(f)) return 'interface';
  return null;
}

/**
 * The rubric for one medium from references/rubrics.md, with the shared criteria (section 2)
 * that apply to every piece. Throws when the medium is unknown or the file is not installed.
 */
export function rubric(medium) {
  const path = join(REFERENCES, 'rubrics.md');
  if (!existsSync(path)) throw envError('references/rubrics.md is not part of this copy.', 'Update the package.', 'ENORUBRICS');
  const q = String(medium || '').toLowerCase();
  const key = Object.keys(MEDIA).find((k) => k === q || MEDIA[k].includes(q));
  if (!key) {
    const near = closest(q, Object.values(MEDIA).flat());
    throw usageError(`No rubric for "${medium}".`, `Media: ${Object.keys(MEDIA).join(', ')}.${near ? ` Did you mean "${near}"?` : ''}`);
  }
  const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const sections = text.split(/\n(?=## )/).slice(1).map((s) => ({ title: s.split('\n')[0].replace(/^## (\d+\.\s*)?/, '').trim(), text: s.trim() }));
  const pick = (k) => sections.find((s) => MEDIA[k].some((w) => s.title.toLowerCase().includes(w)) || s.title.toLowerCase().includes(k));
  const own = pick(key);
  if (!own) throw envError(`references/rubrics.md has no section for ${key}.`, 'The file may have changed shape; open it directly.', 'ENORUBRICS');
  const shared = sections.find((s) => /every piece|shares|shared/i.test(s.title)) || null;
  return { medium: key, title: own.title, text: own.text, shared: shared ? shared.text : null, file: 'references/rubrics.md' };
}
