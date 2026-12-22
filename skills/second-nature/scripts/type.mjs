#!/usr/bin/env node
/**
 * second-nature · type.mjs
 *
 * Openly licensed typefaces sorted by what they say, ready sets of two or three, and a check for tired ones.
 *
 *   node type.mjs find <words> [--voice wedge-serif] [--fresh] [--count 8]    faces for a subject or a quality
 *   node type.mjs pair <words> [--count 3] [--not "Family, Family"]          sets for a subject, unlike each other
 *   node type.mjs show <id> [--css] [--self-host]                            a set, a face or a voice; CSS with matched fallbacks
 *   node type.mjs check <css or html files> [--strict]                       tired sets, fake bold, hairlines set small, lost features
 *   node type.mjs voices                                                     the 28 voices the library is sorted by
 *   --json on any command prints data. templates/type/browse.html shows every set in use.
 *
 * check exits 1 when something is broken; tired choices alone only do so with --strict.
 *
 * Exports: load, find, pair, get, css, link, check. Importing runs nothing.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

let cache;
/** The type library: { feelings, voices, faces, pairs, instead, sets, also, fallbacks }. */
export const load = () => (cache ??= JSON.parse(readFileSync(new URL('../assets/typefaces.json', import.meta.url), 'utf8')));

const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const slug = (s) => plain(s).replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const round = (n, d = 2) => Number(n.toFixed(d));
const face = (family) => load().faces.find((f) => f.id === slug(family));
const voiceOf = (f) => load().voices.find((v) => v.id === f.voice);

/** A set, a face or a voice by id or by name, with `kind` saying which. */
export function get(id) {
  const key = slug(id), { pairs, faces, voices } = load();
  for (const [kind, list] of [['pair', pairs], ['face', faces], ['voice', voices]]) {
    const hit = list.find((x) => x.id === key || slug(x.name ?? x.family) === key);
    if (hit) return { kind, ...hit };
  }
  throw new Error(`Nothing called "${id}". Try: node type.mjs find ${id}, or node type.mjs pair ${id}`);
}

const terms = (words) => {
  const { also } = load();
  const list = plain(words).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !/^(the|and|for|with|from|that|this|our|new)$/.test(w));
  return [...new Set(list.flatMap((w) => [w, ...(also[w] || also[w.replace(/s$/, '')] || [])]).map((w) => w.replace(/s$/, '')))];
};
// Whole words from their start, so "art" finds "arts" and "artist" but not "party".
const hits = (list, text) => list.reduce((n, w) => n + (` ${plain(text).replace(/[^a-z0-9]+/g, ' ')}`.includes(` ${w}`) ? 1 : 0), 0);
const RANK = { fresh: 0, familiar: 1, overused: 2 };

/** Faces for words about a subject, a look or a quality. `fresh` leaves out familiar and overused ones. */
export function find({ words = '', voice, fresh = false, count = 8 } = {}) {
  const { faces, voices } = load();
  if (voice && !voices.some((v) => v.id === voice)) throw new Error(`No voice "${voice}". Voices: ${voices.map((v) => v.id).join(', ')}.`);
  const list = terms(words);
  const rows = faces.filter((f) => (!voice || f.voice === voice) && (!fresh || f.worn === 'fresh')).map((f) => {
    const v = voiceOf(f);
    return { f, n: hits(list, f.family) * 6 + hits(list, f.note) * 4 + hits(list, v.subjects) * 3 + hits(list, `${v.name} ${v.does}`) * 2 + hits(list, v.look) };
  });
  const any = rows.some((r) => r.n);
  if (list.length && !any && !voice) return [];
  return rows.filter((r) => !any || r.n).sort((a, b) => b.n - a.n || RANK[a.f.worn] - RANK[b.f.worn]).slice(0, count).map((r) => r.f);
}

const families = (p) => [...new Set([p.display, p.text, p.data].map((s) => s.family))];

/** Ready sets for a subject or a feeling, best first and unlike each other. `not` lists families to avoid; `near` marks a set chosen for its feeling only. */
export function pair({ words = '', count = 3, not = [] } = {}) {
  const { pairs, feelings } = load();
  const banned = new Set([].concat(not).map(slug).filter(Boolean));
  const list = terms(words);
  const rows = pairs.filter((p) => !families(p).some((f) => banned.has(slug(f)))).map((p) => ({
    p, n: hits(list, p.subjects) * 5 + hits(list, p.feels.map((f) => `${f} ${feelings[f]}`).join(' ')) * 3 + hits(list, p.name) * 2 + hits(list, `${voiceOf(face(p.display.family)).name} ${families(p).join(' ')}`),
  }));
  if (list.length && !rows.some((r) => r.n)) return [];
  // Take the best, then the best of what is left with a cost for repeating its voice or its build.
  const out = [];
  while (rows.length && out.length < count) {
    const cost = (p) => out.reduce((c, q) => c + (voiceOf(face(p.display.family)).id === voiceOf(face(q.display.family)).id ? 3 : 0) + (p.build === q.build ? 1.5 : 0) + (p.feels.some((f) => q.feels.includes(f)) ? 0.5 : 0), 0);
    rows.sort((a, b) => (b.n - cost(b.p)) - (a.n - cost(a.p)));
    const [best] = rows.splice(0, 1);
    if (list.length && !best.n) break;
    out.push(best.p);
  }
  // Too few sets name the subject: add the ones closest in feeling to the best match, and say so.
  if (list.length && out.length < count) {
    const like = (p) => p.feels.filter((f) => out[0].feels.includes(f)).length;
    const rest = pairs.filter((p) => !out.includes(p) && like(p) && !families(p).some((f) => banned.has(slug(f))));
    out.push(...rest.sort((a, b) => like(b) - like(a)).slice(0, count - out.length).map((p) => ({ ...p, near: true })));
  }
  return out;
}

/* ── CSS ───────────────────────────────────────────────────────────────── */

const tagOrder = (a, b) => (/^[a-z]/.test(a) === /^[a-z]/.test(b) ? (a < b ? -1 : 1) : /^[a-z]/.test(a) ? -1 : 1);
const roles = (p) => [p.display, p.text, p.data];

/** The Google Fonts address for a list of styles: only the weights and axes that are used. */
export function link(styles) {
  const byFamily = new Map();
  for (const s of styles) byFamily.set(s.family, [...(byFamily.get(s.family) || []), s]);
  const query = [...byFamily].map(([family, list]) => {
    const f = face(family);
    const range = {};
    for (const [tag, [low, normal, high]] of Object.entries(f.axes)) {
      if (tag === 'wght' || tag === 'ital') continue;
      if (tag === 'opsz') range.opsz = [low, high];
      else if (list.some((s) => s.axes?.[tag] !== undefined)) {
        const used = list.map((s) => s.axes?.[tag] ?? normal);
        range[tag] = [Math.min(...used), Math.max(...used)];
      }
    }
    const italic = list.some((s) => s.italic);
    const weighted = f.weights.length > 1;
    const tags = [...(italic ? ['ital'] : []), ...Object.keys(range), ...(weighted ? ['wght'] : [])].sort(tagOrder);
    const rows = [...new Set(list.map((s) => tags.map((t) => (t === 'ital' ? (s.italic ? 1 : 0) : t === 'wght' ? s.weight : range[t][0] === range[t][1] ? range[t][0] : range[t].join('..'))).join(',')))]
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    return `family=${family.replace(/ /g, '+')}${tags.length ? `:${tags.join(',')}@${rows.join(';')}` : ''}`;
  });
  return `https://fonts.googleapis.com/css2?${query.join('&')}&display=swap`;
}

/** The system font standing in while a face loads, scaled so that a line of text keeps its length and height. */
function fallback(style) {
  const f = face(style.family), v = voiceOf(f);
  const sys = load().fallbacks[f.system];
  const heavy = style.weight >= 600 || v.dark;
  const key = [style.weight, style.italic ? 'italic' : '', ...Object.entries(style.axes || {}).map(([k, n]) => `${k}=${n}`), style.caps && 'caps'].filter(Boolean).join(' ');
  const near = Object.keys(f.width).filter((k) => /^\d+$/.test(k)).reduce((a, b) => (Math.abs(b - style.weight) < Math.abs(a - style.weight) ? b : a));
  const adjust = (f.width[key] ?? f.width[near]) / sys[`${heavy ? 'bold' : ''}${style.caps ? 'CapsWidth' : 'Width'}`.replace(/^./, (c) => c.toLowerCase())];
  const pc = (n) => `${round(n * 100, 1)}%`;
  return { local: heavy ? sys.boldLocal : sys.local, sizeAdjust: pc(adjust), ascent: pc(f.ascent / adjust), descent: pc(f.descent / adjust), gap: pc(f.gap / adjust), stack: sys.stack };
}

const shape = (s) => {
  const { wdth, ...rest } = s.axes || {};
  return [`font-weight: ${s.weight}`, s.italic && 'font-style: italic', wdth && `font-stretch: ${wdth}%`, Object.keys(rest).length && `font-variation-settings: ${Object.entries(rest).map(([k, n]) => `"${k}" ${n}`).join(', ')}`].filter(Boolean);
};
const rem = (px) => `${round(px / 16, 3)}rem`;

/** Sizes for a set: the text size comes from the height of the lowercase, the rest from the ratio. */
export function scale(p) {
  const [d, t, n] = roles(p).map((s) => face(s.family));
  const text = Math.min(21, Math.max(16, Math.round((8.5 / t.xHeight) * 2) / 2));
  const same = p.data.family === p.text.family;
  const data = Math.max(13, Math.round(text * (same ? 0.88 : Math.min(1.1, (t.xHeight / n.xHeight) * 0.92)) * 2) / 2);
  const top = Math.round(text * p.ratio);
  const second = Math.round(text * Math.sqrt(p.ratio)), third = Math.round(text * p.ratio ** 0.28);
  const low = Math.round(Math.max(second * 1.15, top * 0.52));
  const lineHeight = round(Math.min(1.65, Math.max(1.4, 1.42 + (t.xHeight - 0.42) * 1.3)));
  const floor = voiceOf(d).px[0];
  return { text, data, small: Math.max(13, Math.round(text * 0.85 * 2) / 2), third, second, display: [low, top], lineHeight, floor };
}

function fontFaces(styles) {
  const seen = new Set();
  return styles.flatMap((s) => {
    const key = `${s.family}|${s.italic ? 'i' : ''}|${face(s.family).axes.wght ? '' : s.weight}`;
    if (seen.has(key)) return [];
    seen.add(key);
    const f = face(s.family), file = f.axes.wght || f.weights.length === 1 ? (s.italic ? f.italicFile : f.file) : `the ${s.weight}${s.italic ? ' italic' : ''} file`;
    const range = f.axes.wght ? `${f.axes.wght[0]} ${f.axes.wght[2]}` : String(s.weight);
    return [`/* ${f.licence}, https://github.com/google/fonts/tree/main/${f.source}  file: ${file} */`,
      `@font-face { font-family: "${s.family}"; src: url("/fonts/${slug(s.family)}${f.axes.wght || f.weights.length === 1 ? '' : `-${s.weight}`}${s.italic ? '-italic' : ''}.woff2") format("woff2"); font-weight: ${range}; font-style: ${s.italic ? 'italic' : 'normal'};${f.axes.wdth ? ` font-stretch: ${f.axes.wdth[0]}% ${f.axes.wdth[2]}%;` : ''} font-display: swap; }`];
  });
}
function stacks(styles, names) {
  const faces = [], lines = [];
  const seen = new Set();
  styles.forEach((s, i) => {
    const b = fallback(s), name = `${s.family} Fallback${seen.has(s.family) ? ` ${names[i]}` : ''}`;
    seen.add(s.family);
    faces.push(`@font-face { font-family: "${name}"; src: ${b.local.map((l) => `local("${l}")`).join(', ')}; size-adjust: ${b.sizeAdjust}; ascent-override: ${b.ascent}; descent-override: ${b.descent}; line-gap-override: ${b.gap}; }`);
    lines.push(`  --font-${names[i]}: "${s.family}", "${name}", ${b.stack};`);
  });
  return { faces, lines };
}

/** CSS for a set or a single face: the link (or @font-face rules), fallbacks, sizes, line heights and tracking. */
export function css(item, { selfHost = false } = {}) {
  const single = Boolean(item.family);
  const styles = single ? [{ family: item.family, weight: item.weights.reduce((a, b) => (Math.abs(b - 400) < Math.abs(a - 400) ? b : a)) }] : roles(item);
  const names = single ? ['text'] : ['display', 'text', 'data'];
  // Running text needs its own italic and bold as well, or emphasis disappears.
  const main = single ? face(item.family) : face(item.text.family);
  const body = single ? styles[0] : item.text;
  const bold = boldest(body);
  const wanted = [...styles, ...(main.italic ? [{ ...body, italic: true }] : []), ...(bold !== body.weight ? [{ ...body, weight: bold }] : [])];
  const missing = [!main.italic && 'italic', bold === body.weight && bold < 600 && 'bold'].filter(Boolean);
  const load_ = selfHost ? fontFaces(wanted) : [`/* In the head:\n   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n   <link rel="stylesheet" href="${link(wanted)}"> */`];
  if (missing.length) load_.push(`/* ${main.family} has no ${missing.join(' and no ')}: mark emphasis with ${main.italic ? 'its italic' : 'colour, size or space'}, never with a faked style. */`);
  const { faces, lines } = stacks(styles, names);
  if (single) return [`/* ${item.family}, ${item.licence} */`, ...load_, ...faces, ':root {', ...lines, '}'].join('\n');
  const z = scale(item), [low, top] = z.display;
  const slope = round(((top - low) / (1280 - 390)) * 100, 2);
  const t = item.track;
  const em = (n) => (round(n, 3) === 0 ? '0' : `${round(n, 3)}em`);
  const tooSmall = (px) => px < z.floor;
  const data = face(item.data.family);
  const title = (px) => (tooSmall(px) ? { font: 'text', shape: [`font-weight: ${boldest(item.text)}`], track: em(-0.005) } : { font: 'display', shape: [...shape(item.display), ...(item.caps ? ['text-transform: uppercase'] : [])], track: em(t * (px === z.second ? 0.6 : 0.35)) });
  const [h2, h3] = [title(z.second), title(z.third)];
  return [
    `/* ${item.name}: ${families(item).join(' + ')}. Sizes are a starting point (suggestion). */`,
    ...load_, ...faces,
    ':root {', ...lines,
    `  --size-display: clamp(${rem(low)}, ${rem(low - (slope * 390) / 100)} + ${slope}vw, ${rem(top)});`,
    `  --size-title: ${rem(z.second)};`, `  --size-subtitle: ${rem(z.third)};`, `  --size-text: ${rem(z.text)};`, `  --size-data: ${rem(z.data)};`, `  --size-small: ${rem(z.small)};`,
    '}',
    'html { font-synthesis: none; }',
    `body { font: ${item.text.weight} var(--size-text)/${z.lineHeight} var(--font-text);${shape(item.text).slice(1).map((s) => ` ${s};`).join('')} }`,
    `h1 { font-family: var(--font-display); ${shape(item.display).join('; ')}; font-size: var(--size-display); line-height: ${item.lead}; letter-spacing: ${em(t)};${item.caps ? ' text-transform: uppercase;' : ''} text-wrap: balance; }`,
    `h2 { font-family: var(--font-${h2.font}); ${h2.shape.join('; ')}; font-size: var(--size-title); line-height: ${round(Math.min(1.2, item.lead + 0.12))}; letter-spacing: ${h2.track}; text-wrap: balance; }`,
    `h3 { font-family: var(--font-${h3.font}); ${h3.shape.join('; ')}; font-size: var(--size-subtitle); line-height: 1.25; letter-spacing: ${h3.track}; }`,
    ...(tooSmall(z.third) ? [`/* ${tooSmall(z.second) ? 'h2 and h3 use' : 'h3 uses'} the text face: ${item.display.family} works from about ${z.floor}px. */`] : []),
    `.data { font-family: var(--font-data); ${shape(item.data).join('; ')}; font-size: var(--size-data); line-height: 1.4;${data.tabular === 'linked' || (selfHost && data.tabular) ? ' font-variant-numeric: tabular-nums lining-nums;' : ''} }`,
    `small { font-size: var(--size-small); line-height: 1.45; letter-spacing: 0.01em; }`,
    ...(data.tabular === false || (!selfHost && data.tabular === 'self-hosted') ? [`/* The figures of ${data.family} differ in width: fine for one line, not for a column of numbers. */`] : []),
  ].join('\n');
}
const boldest = (s) => { const w = face(s.family).weights; return w.includes(700) ? 700 : w.includes(600) ? 600 : s.weight; };

/* ── checking a page ───────────────────────────────────────────────────── */

const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|inherit|initial|unset|revert|-apple-system|blinkmacsystemfont|emoji|math)$/i;
const unquote = (s) => s.trim().replace(/^["']|["']$/g, '');

function readPage(text) {
  const html = /<(?:html|head|body|style|link|div|h1)\b/i.test(text);
  let source = html ? [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n') + [...text.matchAll(/<([a-z][\w-]*)[^>]*?\sstyle=("|')([\s\S]*?)\2/gi)].map((m) => `${m[1]}{${m[3].replace(/&quot;/g, '"')}}`).join('\n') : text;
  const loaded = new Map();
  const add = (family, entry) => loaded.set(slug(family), [...(loaded.get(slug(family)) || []), { family, ...entry }]);
  for (const [url] of text.replace(/&amp;/g, '&').matchAll(/https?:\/\/fonts\.googleapis\.com\/css2?\?[^"')\s>]+/g)) {
    for (const part of new URL(url).searchParams.getAll('family').flatMap((x) => x.split('|'))) {
      const [family, spec = ''] = part.split(':');
      const [tags, tuples] = spec.includes('@') ? [spec.split('@')[0].split(','), spec.split('@')[1].split(';')] : [['wght'], spec ? spec.split(',') : ['400']];
      for (const row of tuples) {
        const v = Object.fromEntries(row.split(',').map((x, i) => [tags[i], x]));
        const w = String(v.wght ?? '400').replace(/i(talic)?$/, '').split('..').map((n) => Number(n) || 400);
        add(family, { from: 'google', low: w[0], high: w.at(-1), italic: v.ital === '1' || /i(talic)?$/.test(row), opsz: tags.includes('opsz') });
      }
    }
  }
  source = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [], vars = {};
  for (const [, head, body] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decl = Object.fromEntries([...body.matchAll(/(?:^|;)\s*(--[\w-]+|[a-z-]+)\s*:\s*((?:[^;"']|"[^"]*"|'[^']*')+)/gi)].map((m) => [m[1].toLowerCase(), m[2].trim().replace(/\s*!important$/, '')]));
    for (const [k, v] of Object.entries(decl)) if (k.startsWith('--')) vars[k] ??= v;
    const selector = head.split(/[;}]/).pop().trim();
    if (/^@font-face/i.test(selector)) {
      if (!decl['font-family'] || /local\(/.test(decl.src || '') && !/url\(/.test(decl.src || '')) continue;
      const w = (decl['font-weight'] || '400').replace('normal', '400').replace('bold', '700').split(/\s+/).map(Number);
      add(unquote(decl['font-family']), { from: 'own', low: w[0], high: w.at(-1), italic: /italic|oblique/.test(decl['font-style'] || ''), opsz: true });
    } else if (!selector.startsWith('@')) for (const one of selector.split(',')) rules.push([one.trim(), decl]);
  }
  const value = (v, depth = 0) => (v && depth < 6 && /var\(/.test(v) ? value(v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (_, k, d) => vars[k] ?? d ?? ''), depth + 1) : v);
  // Rules with the same selector are one rule to a reader.
  const merged = new Map();
  for (const [selector, decl] of rules) {
    const now = merged.get(selector) || {};
    for (const [k, raw] of Object.entries(decl)) {
      const v = value(raw);
      if (k === 'font' && v) {
        const m = v.match(/^((?:[\w-]+\s+)*?)((?:clamp|min|max|calc)\([^/]*\)|[\d.]+(?:px|rem|em|pt|%|vw))(?:\s*\/\s*[\w.()+*\- ]+?)?\s+((?:["'a-z-]).*)$/i);
        if (m) Object.assign(now, { 'font-size': m[2], 'font-family': m[3], 'font-weight': m[1].match(/\b(\d{3}|bold)\b/)?.[1] || '400', 'font-style': /italic|oblique/.test(m[1]) ? 'italic' : 'normal' });
      } else now[k] = v;
    }
    merged.set(selector, now);
  }
  return { loaded, rules: merged, synthesis: !/font-synthesis(?:-weight)?\s*:\s*(none|style)/.test(source) };
}

/** Pixels for a size, taking the smallest a clamp allows. Sizes relative to an unknown parent give null. */
function pixels(v) {
  if (!v) return null;
  const clamp = v.match(/^(?:clamp|max)\(\s*([^,]+)/);
  const m = (clamp ? clamp[1] : v).trim().match(/^([\d.]+)(px|rem|pt)$/);
  return m ? Number(m[1]) * { px: 1, rem: 16, pt: 4 / 3 }[m[2]] : null;
}

const HAIRLINE = 28; // px. Below this, hairlines of a single display cut break up on ordinary screens (suggestion).
const LOSSY = { swsh: 'swash letters', cswh: 'swash letters', smcp: 'small capitals', c2sc: 'small capitals', pcap: 'petite capitals', onum: 'old-style figures', dlig: 'decorative ligatures', hist: 'historical forms', titl: 'titling forms', case: 'case-sensitive marks', zero: 'slashed zero', salt: 'alternates' };

/** Findings for one CSS or HTML text. `level` is "problem" (it will look broken) or "tired" (it will look like everyone's). */
export function check(text, { file = '' } = {}) {
  const { faces, instead, sets, pairs } = load();
  const { loaded, rules, synthesis } = readPage(String(text));
  const out = [], said = new Set();
  const say = (level, rule, where, message, fix) => { const k = `${rule}|${where}|${message}`; if (!said.has(k)) { said.add(k); out.push({ level, rule, file, where, message, fix }); } };
  const first = (stack) => (stack || '').split(',').map(unquote).find((n) => n && !GENERIC.test(n));
  const used = new Set([...loaded.values()].map((l) => l[0].family));

  for (const [selector, d] of rules) {
    const family = first(d['font-family']);
    const numbered = d['font-variant-alternates']?.match(/(styleset|character-variant|swash|stylistic)\(\s*\d/);
    if (numbered) say('problem', 'numbered-alternate', selector, `${numbered[1]}() takes a name, not a number, so the browser drops the line.`, 'Name it in @font-feature-values, or use font-feature-settings: "ss01".');
    if (!family || GENERIC.test(family)) continue;
    used.add(family);
    const f = faces.find((x) => x.id === slug(family)), files = loaded.get(slug(family));
    const last = selector.split(/[\s>+~]+/).pop();
    const heading = /^(h[1-6]|b|strong|th)\b/i.test(last);
    const weight = Number((d['font-weight'] || (heading ? '700' : '400')).replace('normal', '400').replace(/bolder|bold/, '700')) || 400;
    const italic = /italic|oblique/.test(d['font-style'] || '') || (/^(em|i|cite)\b/i.test(last) && !d['font-style']);
    const pool = files ? files.filter((x) => !italic || x.italic).concat(italic && !files.some((x) => x.italic) ? files : []) : f && [{ low: f.weights[0], high: f.weights.at(-1), italic: f.italic }];
    if (synthesis && pool?.length && weight >= 600 && Math.max(...pool.map((x) => x.high)) < 600) say('problem', 'fake-bold', selector, `${family} is asked for at ${weight}${d['font-weight'] ? '' : ' (the browser’s own weight for this element)'}, but only ${files ? 'loaded' : 'made'} up to ${Math.max(...pool.map((x) => x.high))}: the browser smears it.`, f && f.weights.at(-1) >= 600 ? 'Load the real bold.' : 'Set font-weight: 400, or choose a face with a bold.');
    if (synthesis && italic && files && !files.some((x) => x.italic)) say('problem', 'fake-italic', selector, `${family} is asked for in italic, but no italic is loaded: the browser slants the roman.`, f && !f.italic ? 'This family has no italic. Use the text face’s italic, or colour or size.' : 'Load the italic.');
    if (f && voiceOf(f).contrast) {
      const px = pixels(d['font-size']) ?? (/^(html|body|:root|p|li|td|small|label|button|a|input)$/i.test(last) ? 16 : null);
      const cut = f.axes.opsz && (!files || files.some((x) => x.opsz)) && d['font-optical-sizing'] !== 'none';
      if (px !== null && px < HAIRLINE && !cut) say('problem', 'hairline-small', selector, `${family} at ${round(px, 1)}px: its thin strokes are drawn for large sizes.`, f.axes.opsz ? 'Load its optical size axis (opsz) and leave font-optical-sizing on.' : `Use it from ${HAIRLINE}px, or a face with optical sizes such as Playfair or Bodoni Moda.`);
    }
    if (f && files?.every((x) => x.from === 'google')) {
      const asked = [...(d['font-feature-settings'] || '').matchAll(/["'](\w{4})["'](?!\s+(?:0|off))/g)].map((m) => m[1]);
      if (/small-caps/.test(d['font-variant-caps'] || d['font-variant'] || '')) asked.push('smcp');
      if (/oldstyle-nums/.test(d['font-variant-numeric'] || '') && f.oldstyle !== 'default') asked.push('onum');
      const lost = [...new Set(asked.filter((t) => f.features.includes(t) && !f.served.includes(t)))];
      if (lost.length) say('problem', 'lost-feature', selector, `${lost.map((t) => LOSSY[t] || `"${t}"`).join(' and ')} of ${family} ${lost.length > 1 ? 'are' : 'is'} in the font but not in the file Google Fonts sends, so nothing happens${lost.includes('smcp') ? ' or the browser fakes them' : ''}.`, f.smallCapsFamily && lost.includes('smcp') ? `Load ${f.smallCapsFamily}, or host the font yourself.` : 'Host the font yourself.');
    }
  }

  const names = [...used].map(slug);
  for (const family of used) {
    const hit = Object.entries(instead).find(([n]) => slug(n) === slug(family));
    if (hit) say('tired', 'overused-face', hit[0], `${hit[0]} is where ${hit[1][0]} usually ends up.`, `Same job, less seen: ${hit[1][1]}.`);
  }
  for (const s of sets) {
    const partner = s.with.find((w) => names.includes(slug(w)));
    if (names.includes(slug(s.display)) && partner) say('tired', 'overused-set', s.id, `${s.display} with ${partner} is a stock set.`, `Try ${s.instead.map((id) => `${pairs.find((p) => p.id === id).name} (${id})`).join(', ')}.`);
  }
  const known = [...used].map(face).filter(Boolean).map((f) => [f.family, voiceOf(f)]);
  const thin = known.find(([n, v]) => v.contrast || /Instrument Serif|Cormorant|Fraunces/.test(n)), neutral = known.find(([, v]) => v.id === 'systematic-grotesque'), mono = known.find(([, v]) => v.cls === 'mono');
  if (thin && neutral && mono) say('tired', 'overused-recipe', 'whole page', `A fine serif (${thin[0]}), a neutral sans (${neutral[0]}) and mono labels (${mono[0]}): changing one font will not hide the recipe.`, 'Change the build: one family in two widths, a sans headline over serif text, or a dark slab.');
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'problem' ? -1 : 1));
}

/* ── command line ──────────────────────────────────────────────────────── */

const say = (s) => [s.family, s.weight, s.italic && 'italic', ...Object.entries(s.axes || {}).map(([k, n]) => `${k} ${n}`)].filter(Boolean).join(' ');
const FEATURE = { smcp: 'small capitals', onum: 'old-style figures', swsh: 'swashes', dlig: 'decorative ligatures', hist: 'historical forms', pcap: 'petite capitals', ornm: 'ornaments', titl: 'titling forms' };
const extras = (f) => [...new Set([...f.features, ...(f.italicFeatures || [])].filter((t) => FEATURE[t] && !f.served.includes(t) && !(t === 'onum' && f.oldstyle === 'default') && !(t === 'smcp' && f.smallCaps === 'default')).map((t) => FEATURE[t]))];

function describePair(p) {
  const z = scale(p);
  const more = families(p).map(face).map((f) => [f.family, extras(f)]).filter(([, x]) => x.length);
  return [`${p.name}  [${p.id}]  ${p.feels.join(', ')}`, `  for       ${p.subjects}`, '',
    `  headline  ${say(p.display)}`, `  text      ${say(p.text)}`, `  data      ${say(p.data)}`, '', `  why       ${p.why}`,
    `  sizes     text ${z.text}px, headline ${z.display[0]} to ${z.display[1]}px (${p.ratio} times the text), line height ${z.lineHeight} and ${p.lead}`,
    `  palettes  ${p.palettes.join(', ')}`,
    ...(more.length ? [`  hosted by you, not linked: ${more.map(([n, x]) => `${n} gains ${x.join(', ')}`).join('; ')}`] : []),
    '', `  CSS: node type.mjs show ${p.id} --css`].join('\n');
}
function describeFace(f) {
  const v = voiceOf(f), axes = Object.entries(f.axes).map(([t, [a, , b]]) => `${t} ${a} to ${b}`).join(', ');
  const b = fallback({ family: f.family, weight: f.weights.reduce((x, y) => (Math.abs(y - 400) < Math.abs(x - 400) ? y : x)) });
  const yes = { default: 'by default', linked: 'yes', 'self-hosted': 'only if you host the file' };
  return [`${f.family}  [${f.id}]  ${f.worn}`, `  ${f.note}.`, '', `  voice     ${v.name}: ${v.does}`, `  works at  ${v.sizes}`,
    `  licence   ${f.licence}, github.com/google/fonts/tree/main/${f.source}`, `  axes      ${axes || 'none'}${axes ? '' : `; weights ${f.weights.join(', ')}`}`,
    `  italic    ${f.italic ? 'yes' : 'no'} · optical sizes ${f.opticalSize ? 'yes' : 'no'}${f.scripts.length ? ` · also ${f.scripts.join(', ')}` : ''}`,
    `  small capitals ${f.smallCapsFamily ? `in ${f.smallCapsFamily}` : yes[f.smallCaps] || 'no'} · old-style figures ${yes[f.oldstyle] || 'no'} · figures in columns ${yes[f.tabular] || 'no'}`,
    `  fallback  ${b.local[0]}, size-adjust ${b.sizeAdjust}`].join('\n');
}

function main(argv) {
  const flag = (n) => argv.includes(`--${n}`);
  const valued = new Set(['voice', 'count', 'not']);
  const option = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined; };
  const [command, ...rest] = argv.filter((a, i) => !a.startsWith('--') && !valued.has((argv[i - 1] || '').replace(/^--/, '')));
  const print = (data, text) => console.log(flag('json') ? JSON.stringify(data, null, 2) : text);
  const number = (n, d) => { const v = option(n); if (v === undefined) return d; if (!Number.isInteger(Number(v)) || v < 1) throw new Error(`--${n} needs a whole number.`); return Number(v); };
  const need = (what) => { if (!rest.length) throw new Error(`${command} needs ${what}.`); };

  if (command === 'find') {
    const list = find({ words: rest.join(' '), voice: option('voice'), fresh: flag('fresh'), count: number('count', 8) });
    const w = Math.max(...list.map((f) => f.family.length), 1);
    print(list, list.map((f) => `${f.family.padEnd(w)}  ${f.worn.padEnd(8)}  ${voiceOf(f).id.padEnd(22)}  ${f.note}`).join('\n') || 'Nothing matches. Try a subject (bakery, law), a look (slab, narrow), or: node type.mjs voices');
  } else if (command === 'pair') {
    const words = rest.join(' ');
    const list = pair({ words, count: number('count', 3), not: (option('not') || '').split(',') });
    print(list, list.length ? list.map((p) => `${p.name}  [${p.id}]  ${p.feels.join(', ')}${p.near ? '  (not made for this subject, but close in feeling)' : ''}\n  ${[...new Set([p.display, p.text, p.data].map(say))].join(' · ')}\n  ${p.why}`).join('\n\n')
      : `No set names "${words}". Describe it by feeling instead: ${Object.keys(load().feelings).join(', ')}.`);
  } else if (command === 'show') {
    need('an id'); const x = get(rest.join(' '));
    if (flag('css') && x.kind === 'voice') throw new Error('A voice has no CSS. Show one of its faces, or a set.');
    if (flag('css')) { const out = css(x, { selfHost: flag('self-host') }); print({ id: x.id, css: out }, out); }
    else if (x.kind === 'pair') print({ ...x, scale: scale(x) }, describePair(x));
    else if (x.kind === 'face') print(x, describeFace(x));
    else print(x, [`${x.name}  [${x.id}]`, `  looks like  ${x.look}`, `  does        ${x.does}`, `  suits       ${x.subjects}`, `  sizes       ${x.sizes}`, `  cliché      ${x.cliche}`, '', ...find({ voice: x.id, count: 20 }).map((f) => `  ${f.family.padEnd(28)} ${f.worn.padEnd(9)} ${f.note}`), '', `  sets: ${load().pairs.filter((p) => face(p.display.family).voice === x.id).map((p) => p.id).join(', ') || 'none yet'}`].join('\n'));
  } else if (command === 'check') {
    need('one or more CSS or HTML files');
    const list = rest.flatMap((f) => { let t; try { t = readFileSync(f, 'utf8'); } catch { throw new Error(`Cannot read ${f}.`); } return check(t, { file: f }); });
    const problems = list.filter((x) => x.level === 'problem').length;
    print(list, [...list.map((x) => `${x.level.padEnd(7)}  ${x.file}  ${x.where}\n         ${x.message}\n         ${x.fix}`), `${list.length ? '\n' : ''}${problems} broken, ${list.length - problems} tired, ${rest.length} file${rest.length > 1 ? 's' : ''} read. Each rule is read by itself: inherited fonts and sizes are not followed.`].join('\n'));
    if (problems || (flag('strict') && list.length)) process.exitCode = 1;
  } else if (command === 'voices') {
    const { voices } = load(); print(voices, voices.map((v) => `${v.id.padEnd(22)} ${v.does}\n${' '.repeat(23)}${v.subjects}`).join('\n'));
  } else {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(5, 14).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
    process.exitCode = command ? 2 : 0;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
