#!/usr/bin/env node
/**
 * typecheck.mjs: find the typesetting faults a program can find.
 *
 *   node typecheck.mjs <files or folders…>
 *   node typecheck.mjs page.html --json
 *   node typecheck.mjs notes.md --quotes   also report straight quotes in Markdown
 *
 * Reads HTML, Markdown and CSS. Text rules look only at words a reader sees: code, pre, kbd,
 * samp, script, style, attributes, comments, URLs and Markdown code are blanked first, and
 * line numbers stay true. Other file types return nothing, because a quote mark in program
 * source is syntax. Exit code 1 when something is found, 2 on a usage error.
 *
 * It reads source, not the rendered page. It cannot see a rag, a river, kerning, or which
 * font the browser really used.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const RULES = {
  'straight-quote': { said: 'Straight quotation mark in running text', fix: 'Use curly quotes: \u201C \u201D and \u2018 \u2019. After a digit use a prime: \u2032 or \u2033.' },
  'hyphen-range': { said: 'Hyphen between two numbers that form a range', fix: 'Use an en dash with no spaces: 9\u201311.' },
  'hyphen-dash': { said: 'Spaced hyphen used as a dash', fix: 'Use a spaced en dash, a colon, or two sentences.' },
  'double-hyphen': { said: 'Two hyphens used as a dash', fix: 'Use one real dash, a colon, or two sentences.' },
  'double-space': { said: 'Two spaces, or stacked non-breaking spaces, between words', fix: 'Use one space. Make gaps with margin or indent.' },
  'wrong-apostrophe': { said: 'Opening quote used where letters or digits are left out', fix: 'Use the apostrophe \u2019: \u2019tis, \u201990s.' },
  'stretched-type': { said: 'Letters stretched or squashed', fix: 'Use a condensed or wide cut, or the wdth axis through font-stretch.' },
  'fake-style': { said: 'Bold or italic asked of a font that has no such file here', fix: 'Load that cut in @font-face, or use a style you have. Set font-synthesis: none.' },
  'justify-no-hyphens': { said: 'Justified text without hyphenation', fix: 'Add hyphens: auto and a lang attribute, or set the text flush left.' },
  'long-centred': { said: 'Long text set centred', fix: 'Set it flush left. Centre three short lines at most.' },
  'tight-tracking': { said: 'Small lower-case text with tight tracking', fix: 'Set letter-spacing to 0. To save space, edit the words or widen the column.' },
  'loose-tracking': { said: 'Lower-case text with loose tracking', fix: 'Set letter-spacing near 0. Keep wide tracking for capitals and small capitals.' },
  'table-figures': { said: 'A table of numbers, and no tabular figures in the styles', fix: 'Add font-variant-numeric: tabular-nums lining-nums to the table.' },
};

const HTML = new Set(['.html', '.htm', '.vue', '.svelte', '.astro']);
const MARKDOWN = new Set(['.md', '.markdown']);
const CSS = new Set(['.css', '.scss', '.less', '.pcss']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor']);
const LONG = 200; // characters: about three lines at a normal measure

/** Replace with a filler of the same length, keeping line breaks, so every index and line survives. */
const blank = (s, fill = ' ') => s.replace(/[^\n]/g, fill);
const HOLE = '\uE000'; // where code or a URL was, inside a sentence
const TAG = '\uE001'; // where a tag was
const lineAt = (text, i) => { let n = 1; for (let k = 0; k < i; k++) if (text.charCodeAt(k) === 10) n++; return n; };

/* ── Words ───────────────────────────────────────────────────────────── */

const URLS = /\b(?:https?:\/\/|www\.)[^\s<>\]]+|\b[\w.+-]+@[\w-]+\.[\w.]+/g;

function htmlWords(text) {
  return text
    .replace(/<!--[\s\S]*?-->/g, (s) => blank(s))
    .replace(/<(script|style|pre|code|kbd|samp|var|textarea|svg|math|title|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, (s) => blank(s, HOLE))
    .replace(/<[a-z!/](?:"[^"]*"|'[^']*'|[^'">])*>/gi, (s) => blank(s, TAG))
    .replace(/\{\{[\s\S]*?\}\}/g, (s) => blank(s, HOLE))
    .replace(URLS, (s) => blank(s, HOLE));
}

function markdownWords(text) {
  let fence = null;
  const lines = text.split('\n').map((line, i, all) => {
    const mark = line.match(/^\s*(?:>\s*)*(`{3,}|~{3,})/);
    if (fence) { if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null; return blank(line); }
    if (mark) { fence = mark[1]; return blank(line); }
    if (/^( {4}|\t)/.test(line) && !(all[i - 1] || '').trim()) return blank(line);
    if (/^\s*\[[^\]]+\]:\s/.test(line)) return blank(line);
    return line;
  });
  if (/^---\s*$/.test(lines[0])) { // front matter
    const end = lines.findIndex((l, i) => i && /^---\s*$/.test(l));
    for (let i = 0; i <= end; i++) lines[i] = blank(lines[i]);
  }
  return htmlWords(lines.join('\n')
    .replace(/(`+)(?!`)([^\n]*?[^`\n])\1(?!`)/g, (s) => blank(s, HOLE))
    .replace(/(\]\()([^)\n]*)(\))/g, (_, a, b, c) => a + blank(b, HOLE) + c));
}

const MONTH = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)';

/** A digit pair is a range unless its surroundings say it is a code, a date, a score or a phone number. */
function isRange(words, m) {
  const [whole, a, b] = m;
  const before = words.slice(Math.max(0, m.index - 24), m.index);
  const after = words.slice(m.index + whole.length, m.index + whole.length + 12);
  if (/[\w\-+/.:#=\u2212\uE000]$/.test(before) || /^(?:[\w/:=\uE000]|-|\.\d)/.test(after)) return false;
  if (/\b(?:ISO|IEC|EN|DIN|BS|ANSI|ASTM|IEEE|RFC|UTF|SHA|MIL|WCAG|ISBN|ISSN|Tel|Phone|Call|Fax|Part|Model|No\.|Boeing|COVID|CVE)[\s:.]*(?:[\d.]+[\s,]*)?$/i.test(before)) return false;
  if (/^0\d/.test(a) || /^0\d/.test(b)) return new RegExp(`${MONTH}\\w*\\s*$`).test(before); // 06-12 is a date or a code
  if (a.length > 4 || b.length > 4) return false;
  const [x, y] = [Number(a), Number(b)];
  if (a.length === 4 && b.length === 2) return y > 12 && y > x % 100; // 1914-18 is a range, 2026-10 may be a month
  return x < y && (x <= 5 || y / x <= 10); // a falling pair is a score, a wide jump is a reference number
}

function checkWords(words, add, { markdown, quotes }) {
  if (quotes) for (const m of words.matchAll(/["']/g)) {
    const before = words[m.index - 1] || ' ';
    const after = words[m.index + 1] || ' ';
    if (before === '\\') continue;
    if (!/[\p{L}\p{N}]/u.test(before + after) && !/[.,!?…)]/.test(before)) continue;
    add('straight-quote', m.index);
  }
  for (const m of words.matchAll(/(?<!\d)(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)(?!\d)/g)) if (isRange(words, m)) add('hyphen-range', m.index);
  for (const m of words.matchAll(/[\p{L}\d,.)\u201D\u2019] - (?=[\p{L}\d(\u201C\u2018])/gu)) {
    if (/\d/.test(m[0][0] + words[m.index + m[0].length])) continue; // 5 - 3 and 1 - x are sums
    if (/\+ (?:and|or)$/.test(words.slice(0, m.index + 1)) || /^(?:and|or|key|sign|button)\b/.test(words.slice(m.index + m[0].length))) continue; // the + and - keys
    add('hyphen-dash', m.index + 2);
  }
  for (const m of words.matchAll(/(?<=[\p{L}\d,.)\u201D] ?)--(?=(?: ?)[\p{L}\d(\u201C])/gu)) {
    if (/ $/.test(words.slice(0, m.index)) && !/^-- /.test(words.slice(m.index, m.index + 3))) continue; // " --flag"
    add('double-hyphen', m.index);
  }
  // Source indentation and line breaks collapse in HTML, so only a gap after a stop on one line counts.
  for (const m of words.matchAll(/[\p{L}\p{N}][.!?:][\u201D\u2019)]? {2,}(?=[\p{Lu}\u201C\u2018(])/gu)) {
    if (markdown && /^\s*\|/.test(words.slice(words.lastIndexOf('\n', m.index) + 1))) continue; // padded table cells
    add('double-space', m.index);
  }
  for (const m of words.matchAll(/(?:&nbsp;|&#160;|\u00A0)[ \t]*(?:&nbsp;|&#160;|\u00A0)+/gi)) add('double-space', m.index);
  for (const m of words.matchAll(/(?:\u2018|&lsquo;)(?=(?:tis|twas|twere|em|cause|til)\b(?![^\n\u2018]{0,40}\u2019(?!\p{L}))|\d0s\b)/giu)) add('wrong-apostrophe', m.index);
}

/* ── Styles ──────────────────────────────────────────────────────────── */

const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (s) => blank(s));

/** Leaf rules only: [{ selector, at, body, index }]. Enclosing at-rules and nested parents are listed in `at`. */
export function rulesOf(css) {
  const text = noComments(css);
  const out = [];
  const stack = [];
  let from = 0;
  let quote = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === quote && text[i - 1] !== '\\') quote = ''; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '{') {
      stack.push({ selector: text.slice(from, i).trim(), index: from + text.slice(from, i).search(/\S|$/), body: '' });
      from = i + 1;
    } else if (c === ';' || c === '}') {
      const top = stack[stack.length - 1];
      if (top) top.body += `${text.slice(from, i)};`;
      from = i + 1;
      if (c === '}' && stack.length) {
        const done = stack.pop();
        if (done.body.replace(/[;\s]/g, '')) out.push({ ...done, at: stack.map((s) => s.selector) });
      }
    }
  }
  return out;
}

const declarations = (body) => {
  const map = new Map();
  for (const m of body.matchAll(/(?:^|;)\s*(-?-?[\w-]+)\s*:\s*([^;]+)/g)) map.set(m[1].toLowerCase(), m[2].replace(/!important/, '').trim());
  return map;
};

const px = (value) => { // em depends on the parent, so it stays unknown
  const m = /^(-?\d*\.?\d+)(px|rem|pt)$/.exec(value || '');
  if (!m) return null;
  return Number(m[1]) * { px: 1, rem: 16, pt: 4 / 3 }[m[2]];
};

const sizeOf = (d) => {
  if (d.has('font-size')) return px(d.get('font-size'));
  const m = /(?:^|\s)(-?\d*\.?\d+(?:px|rem|em|pt))(?:\s*\/|\s)/.exec(d.get('font') || '');
  return m ? px(m[1]) : null;
};

/** Letter-spacing as a share of the type size, or null when it cannot be known from the rule. */
const trackingOf = (d, size) => {
  const m = /^(-?\d*\.?\d+)(em|px|rem)$/.exec(d.get('letter-spacing') || '');
  if (!m) return null;
  if (m[2] === 'em') return Number(m[1]);
  return size ? (Number(m[1]) * (m[2] === 'rem' ? 16 : 1)) / size : null;
};

const BODY = /(?:^|[\s,>])(?:body|html|p|li|dd|blockquote|article|main|:root)(?=$|[\s,:.[])|(?:^|[\s,])[.#][\w-]*(?:prose|body|text|copy|paragraph|lede|lead)\b/i;
const TEXTUAL = /(?:^|[\s,>])(?:h[1-6]|p|a|li|span|strong|em|b|i|blockquote|figcaption|label|button|text|tspan)(?=$|[\s,:.[])|[.#][\w-]*(?:title|heading|headline|text|word|letter|type|logo|label|caption|quote)\b/i;
const CAPS = /uppercase|small-caps|petite-caps|unicase/;

/** Unequal scaling on the two axes. Mirroring (-1) and collapsing to 0 or 1 for a bar are not stretching. */
function stretched(value) {
  let x = 1;
  let y = 1;
  let found = false;
  for (const m of value.matchAll(/scale(X|Y|3d)?\(\s*(-?[\d.]+%?)\s*(?:,\s*(-?[\d.]+%?))?[^)]*\)/g)) {
    const n = (s) => (s.endsWith('%') ? Number(s.slice(0, -1)) / 100 : Number(s));
    const a = Math.abs(n(m[2]));
    const b = m[3] === undefined ? a : Math.abs(n(m[3]));
    if (m[1] === 'X') x *= a; else if (m[1] === 'Y') y *= a; else { x *= a; y *= b; }
    found = true;
  }
  return found && x > 0 && y > 0 && Math.abs(x / y - 1) > 0.02;
}

function checkRule(rule, add) {
  if (/^@/.test(rule.selector) || rule.at.some((a) => /^@(?:-\w+-)?keyframes/.test(a))) return;
  const d = declarations(rule.body);
  const where = [...rule.at.filter((a) => !a.startsWith('@')), rule.selector].join(' ');
  const drawn = /::?(?:before|after)$/.test(rule.selector); // hairlines and other drawn parts
  const setsType = [...d.keys()].some((k) => /^(?:font|letter-spacing|text-(?!align))/.test(k));
  const caps = CAPS.test(`${d.get('text-transform')} ${d.get('font-variant')} ${d.get('font-variant-caps')} ${d.get('font')}`);
  if (!drawn && (setsType || TEXTUAL.test(where))) {
    const two = /^(-?[\d.]+)\s+(-?[\d.]+)$/.exec(d.get('scale') || '');
    if (stretched(d.get('transform') || '') || (two && Math.abs(two[1]) !== Math.abs(two[2]) && Number(two[1]) && Number(two[2]))) add('stretched-type', rule.index);
  }
  if (d.get('text-align') === 'justify' && !/^(?:auto|manual)$/.test(d.get('hyphens') || d.get('-webkit-hyphens') || '')) add('justify-no-hyphens', rule.index);
  const size = sizeOf(d);
  const tracking = trackingOf(d, size);
  if (tracking !== null && !caps) {
    const body = BODY.test(rule.selector) && !/h[1-6]/.test(rule.selector);
    if ((size === null ? body && !d.has('font-size') : size < 18) && tracking <= -0.02) add('tight-tracking', rule.index);
    // Very small text may be opened a little, so only reading sizes count here.
    if (body && (size === null ? !d.has('font-size') : size >= 12 && size < 20) && tracking >= 0.04) add('loose-tracking', rule.index);
  }
}

/** Families given by @font-face whose files cover no bold, or no italic, while a rule asks for one. */
function checkFaces(rules, add) {
  const faces = new Map();
  const clean = (f) => f.replace(/["']/g, '').trim().toLowerCase();
  for (const r of rules) {
    if (r.selector !== '@font-face') continue;
    const d = declarations(r.body);
    if (!d.has('font-family') || /local\(/.test(d.get('src') || '') && !/url\(/.test(d.get('src'))) continue; // metric fallbacks
    const [lo, hi] = (d.get('font-weight') || '400').replace('normal', '400').replace('bold', '700').split(/\s+/).map(Number);
    const face = faces.get(clean(d.get('font-family'))) || { max: 0, italic: false };
    face.max = Math.max(face.max, hi || lo);
    if (/italic|oblique/.test(d.get('font-style') || '')) face.italic = true;
    faces.set(clean(d.get('font-family')), face);
  }
  if (!faces.size) return;
  for (const r of rules) {
    if (r.selector.startsWith('@')) continue;
    const d = declarations(r.body);
    const short = d.get('font') || '';
    const family = clean((d.get('font-family') || short.replace(/^.*?\d(?:px|r?em|pt|%|vw|cq\w)(?:\s*\/\s*[\w.%]+)?\s+/, '')).split(',')[0]);
    const face = faces.get(family);
    if (!face) continue;
    const weight = Number((d.get('font-weight') || (short.match(/\b([1-9]00|bold)\b/) || [])[1] || '400').replace('bold', '700'));
    const italic = /italic|oblique/.test(d.get('font-style') || short);
    if ((weight >= 600 && face.max < 600) || (italic && !face.italic)) add('fake-style', r.index);
  }
}

/* ── Markup ──────────────────────────────────────────────────────────── */

const attr = (tag, name) => (new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag) || []).slice(1).find((v) => v !== undefined) ?? '';
const readable = (html) => html.replace(/<[^>]*>/g, '').replace(/&\w+;/g, 'x').replace(/\s+/g, ' ').trim();

function checkMarkup(text, rules, add) {
  const live = text.replace(/<!--[\s\S]*?-->|<(script|style|pre|code|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, (s) => blank(s));
  for (const m of live.matchAll(/<(?:text|tspan|textPath)\b[^>]*>/gi)) {
    if (/lengthAdjust\s*=\s*["']spacingAndGlyphs/i.test(m[0]) && /textLength/i.test(m[0])) add('stretched-type', m.index);
  }
  const centred = new Set();
  const tags = new Set();
  for (const r of rules) {
    if (declarations(r.body).get('text-align') !== 'center') continue;
    for (const s of r.selector.split(',')) {
      const one = s.trim();
      if (/^\.[\w-]+$/.test(one)) centred.add(one.slice(1));
      else if (/^(?:p|li|blockquote)$/.test(one)) tags.add(one);
    }
  }
  for (const m of live.matchAll(/<(p|li|blockquote|dd|figcaption)\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/\1\s*>/gi)) {
    const style = attr(m[2], 'style');
    const mine = attr(m[2], 'class').split(/\s+/).some((c) => centred.has(c)) || tags.has(m[1].toLowerCase());
    if ((/text-align\s*:\s*center/.test(style) || mine) && readable(m[3]).length > LONG) add('long-centred', m.index);
  }
  for (const m of live.matchAll(/<[a-z][\w-]*\s(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
    const style = attr(m[0], 'style');
    if (style && !/\{\{|\$\{/.test(style)) checkRule({ selector: /^<(\w+)/.exec(m[0])[1], at: [], body: style, index: 0 }, (id) => add(id, m.index));
  }
  const external = /<link\b[^>]*rel\s*=\s*["']?stylesheet/i.test(live);
  const tabular = rules.some((r) => /tabular-nums|["']tnum["']|monospace/.test(r.body));
  if (tabular || external || !rules.length) return; // no styles here to judge
  for (const m of live.matchAll(/<table\b[\s\S]*?<\/table\s*>/gi)) {
    if (/tabular-nums/.test(m[0])) continue;
    const classes = attr(m[0].match(/<table\b[^>]*>/i)[0], 'class').split(/\s+/).filter(Boolean);
    if (classes.some((c) => !rules.some((r) => r.selector.includes(`.${c}`)))) continue; // styled in another file
    const cells = [...m[0].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td\s*>/gi)].map((c) => readable(c[1]));
    const numbers = cells.filter((c) => /^[-\u2212+]?[$€£¥₹]?\s?\d[\d,.\s]*\s?(?:%|[a-z]{1,3})?$/i.test(c));
    if (numbers.length >= 4) add('table-figures', m.index);
  }
}

/* ── The check ───────────────────────────────────────────────────────── */

/**
 * Check one file's text. `file` decides how it is read. Returns [{ line, id, said, fix }] in line order.
 * Straight quotes in Markdown are left alone unless `quotes` is true: they are how Markdown is
 * typed, and many renderers curl them on the way out.
 */
export function check(text, { file = 'text.html', quotes = false } = {}) {
  const ext = extname(file).toLowerCase();
  const source = text.replace(/\r\n/g, '\n');
  const found = [];
  const add = (id, index) => {
    const line = lineAt(source, index);
    if (!found.some((f) => f.line === line && f.id === id)) found.push({ line, id, said: RULES[id].said, fix: RULES[id].fix });
  };
  if (CSS.has(ext)) {
    const rules = rulesOf(source);
    for (const r of rules) checkRule(r, add);
    checkFaces(rules, add);
  } else if (HTML.has(ext)) {
    // Blank everything outside <style>, so a rule's index is its index in the file.
    let css = '';
    let at = 0;
    for (const m of source.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style\s*>/gi)) {
      const start = m.index + m[1].length;
      css += blank(source.slice(at, start)) + m[2];
      at = start + m[2].length;
    }
    const rules = rulesOf(css);
    for (const r of rules) checkRule(r, add);
    checkFaces(rules, add);
    checkMarkup(source, rules, add);
    checkWords(htmlWords(source), add, { markdown: false, quotes: true });
  } else if (MARKDOWN.has(ext)) {
    checkWords(markdownWords(source), add, { markdown: true, quotes });
  }
  return found.sort((a, b) => a.line - b.line || a.id.localeCompare(b.id));
}

/* ── CLI ─────────────────────────────────────────────────────────────── */

const known = (file) => [HTML, MARKDOWN, CSS].some((s) => s.has(extname(file).toLowerCase()));

const collect = (path) => (statSync(path).isDirectory()
  ? readdirSync(path).filter((n) => !n.startsWith('.') && !SKIP_DIRS.has(n)).flatMap((n) => collect(join(path, n)))
  : known(path) ? [path] : []);

function main(argv) {
  const json = argv.includes('--json');
  const quotes = argv.includes('--quotes');
  const paths = argv.filter((a) => !a.startsWith('--'));
  const odd = argv.filter((a) => a.startsWith('--') && !['--json', '--quotes', '--help'].includes(a));
  if (!paths.length || odd.length || argv.includes('--help')) {
    console.log('Usage: node typecheck.mjs <files or folders…> [--json] [--quotes]\n\n--quotes also reports straight quotes in Markdown.\nReads .html .md .css and .vue .svelte .astro. Exit 0: clean. 1: findings. 2: usage error.');
    return argv.includes('--help') ? 0 : 2;
  }
  let files;
  try { files = paths.flatMap(collect); } catch (e) { console.error(`Cannot read ${e.path}`); return 2; }
  const findings = files.flatMap((file) => check(readFileSync(file, 'utf8'), { file, quotes }).map((f) => ({ file: file.replace(/\\/g, '/'), ...f })));
  if (json) {
    console.log(JSON.stringify({ files: files.length, findings }, null, 2));
  } else {
    for (const f of findings) console.log(`${f.file}:${f.line}  ${f.id}\n    ${f.said}. ${f.fix}`);
    console.log(`${findings.length ? '\n' : ''}${files.length} file${files.length === 1 ? '' : 's'} read, ${findings.length} finding${findings.length === 1 ? '' : 's'}`);
  }
  return findings.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = main(process.argv.slice(2));
