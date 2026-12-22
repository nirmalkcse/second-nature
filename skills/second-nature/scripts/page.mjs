#!/usr/bin/env node
/**
 * second-nature · page.mjs
 *
 * The shape of a page: margins, text block, lines and line length for any format, with a plain verdict.
 *
 *   node page.mjs a5                                    a format by name (assets/formats.json), with its usual recipe
 *   node page.mjs 148x210mm --recipe twelfths           any size in mm, in or px
 *   node page.mjs a4 --recipe annotated --size 11 --leading 15 [--face-width 0.45] [--single]
 *   node page.mjs a5 --margins 20,20,22,24              your own spine, top, fore-edge and foot, judged the same way
 *   node page.mjs 1440x900px --css                      CSS: @page for paper, a grid for screens
 *   node page.mjs scale 10 [--steps 8] [--double]       sizes and spaces from one ruler; --double adds the second strand
 *   node page.mjs recipes                               every recipe, with its margins and its job
 *   --json on any command prints data. Type is in pt on paper and px on screens; --face-width is the average
 *   letter with its space, in em (0.45 suits most book faces; measure yours: references/type/pages.md).
 *
 * Exports: RECIPES, parseSize, defaultRecipe, plan, verdicts, toCSS, scale, describe. Importing runs nothing.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { load, resolve, convert } from './format.mjs';

export const PHI = (1 + Math.sqrt(5)) / 2;
const PT = 72 / 25.4; // points in a millimetre
/** Under this share the block looks like a failed copy of the page; at or under SAME it is the page's shape. */
const NEAR = 0.02, SAME = 0.004;
/** The least spine that KDP accepts for a paperback of 24 to 150 pages: 0.375 in. */
const SPINE_FLOOR = 9.525;

/**
 * Each recipe turns a page into margins: spine, top, fore (the outer edge) and foot, in the page's unit.
 * `range` is the line length it is for, in characters; `parts` splits the block into columns.
 */
export const RECIPES = {
  'iso-ninths': { name: 'ISO ninths', job: 'A4, A5 and A6 pages for reading', says: 'spine and top w/9, fore-edge and foot 2w/9',
    margins: (w) => ({ spine: w / 9, top: w / 9, fore: 2 * w / 9, foot: 2 * w / 9 }) },
  'iso-twelfths': { name: 'ISO twelfths', job: 'A sizes where paper or page count matters', says: 'spine and top w/12, fore-edge and foot w/6',
    margins: (w) => ({ spine: w / 12, top: w / 12, fore: w / 6, foot: w / 6 }) },
  ninths: { name: 'Ninths', job: 'an unhurried book; the block repeats the page', says: 'spine w/9, top h/9, fore-edge 2w/9, foot 2h/9',
    margins: (w, h) => ({ spine: w / 9, top: h / 9, fore: 2 * w / 9, foot: 2 * h / 9 }) },
  twelfths: { name: 'Twelfths', job: 'the same book on less paper', says: 'spine w/12, top h/12, fore-edge w/6, foot h/6',
    margins: (w, h) => ({ spine: w / 12, top: h / 12, fore: w / 6, foot: h / 6 }) },
  sidenotes: { name: 'Side notes', job: 'short notes beside the text, inside the fore-edge', says: 'as ISO ninths, with a note column in the fore-edge',
    margins: (w) => ({ spine: w / 9, top: w / 9, fore: 2 * w / 9, foot: 2 * w / 9 }),
    note: (w) => ({ gutter: w / 45, width: 2 * w / 9 - w / 45 - w / 20 }) },
  annotated: { name: 'Annotated', job: 'manuals and study editions with a working margin', says: 'spine w/12, top h/18, fore-edge w/3, foot h/9',
    margins: (w, h) => ({ spine: w / 12, top: h / 18, fore: w / 3, foot: h / 9 }),
    note: (w) => ({ gutter: w / 36, width: w / 3 - w / 36 - w / 12 }) },
  poem: { name: 'Poem', job: 'verse, centred as a block', says: 'spine, fore-edge and foot w/5, top w/10', range: [30, 60],
    margins: (w) => ({ spine: w / 5, top: w / 10, fore: w / 5, foot: w / 5 }) },
  index: { name: 'Index', job: 'short entries in many columns', says: 'spine w/20, top h/30, fore-edge w/15, foot h/15, five columns', range: [22, 45], size: 0.7,
    margins: (w, h) => ({ spine: w / 20, top: h / 30, fore: w / 15, foot: h / 15 }), columns: 5, gutter: (w) => w / 60 },
  broad: { name: 'Broad book', job: 'wide pages in two columns: art, essays with pictures', says: 'spine h/11, top 5/6 of it, fore-edge 5/2, foot 3/2, two columns', range: [32, 55],
    margins: (w, h) => ({ spine: h / 11, top: 5 * h / 66, fore: 5 * h / 22, foot: 3 * h / 22 }), columns: 2, gutter: (w, h) => h / 44 },
  slide: { name: 'Slide', job: 'one exhibit and a few words on a wide screen', says: 'left w/12, right w/6; a square for the exhibit, the rest for words', range: [20, 45], screen: true,
    margins: (w, h) => {
      const deep = Math.min((0.75 * w) / PHI, 0.86 * h);
      return { spine: w / 12, top: 0.4 * (h - deep), fore: w / 6, foot: 0.6 * (h - deep) };
    } },
  web: { name: 'Web article', job: 'a text column and a note column, set off centre', says: 'left w/9, right 2w/9, the rest split 1.618 to 1 and no wider than 57 em', screen: true,
    margins: (w) => (w < 960 ? { spine: 20, top: 40, fore: 20, foot: 60 } : { spine: w / 9, top: 81, fore: 2 * w / 9, foot: 121.5 }) },
};

/** '148x210mm', '5.5x8.5 in' or a format name → { name, width, height, unit: 'mm' | 'px', group }. */
export function parseSize(text) {
  const own = String(text).trim().match(/^([\d.]+)\s*[x×]\s*([\d.]+)\s*(mm|in|px)?$/i);
  let page;
  if (own) {
    const [, w, h, unit] = own;
    if (!unit) throw new Error(`Say the unit: ${w}x${h}mm, ${w}x${h}in or ${w}x${h}px.`);
    page = { name: 'Your page', width: Number(w), height: Number(h), unit: unit.toLowerCase(), group: 'own' };
  } else {
    const { entry } = resolve(load().entries, text);
    if (entry.height == null) throw new Error(`${entry.name} has no fixed height. Give a size, such as ${entry.width}x900${entry.unit}.`);
    page = { name: entry.name, id: entry.id, width: entry.width, height: entry.height, unit: entry.unit, group: entry.group };
  }
  if (!(page.width > 0 && page.height > 0)) throw new Error('Width and height must be more than zero.');
  if (page.unit === 'in') Object.assign(page, { width: convert(page.width, 'in', 'mm'), height: convert(page.height, 'in', 'mm'), unit: 'mm' });
  return page;
}

/** The usual recipe for a page: by shape on paper, by use on a screen. */
export function defaultRecipe({ width, height, unit, group }) {
  if (unit === 'px') return group === 'slides' || (group !== 'own' && group !== 'web' && width / height >= 1.5) ? 'slide' : 'web';
  const p = height / width;
  if (p < 1.25) return 'broad';
  return p > 1.38 && p < 1.45 ? 'iso-ninths' : 'ninths';
}

const positive = (n, what) => { if (!(Number.isFinite(n) && n > 0)) throw new Error(`${what} needs a number above zero.`); return n; };

/**
 * Work out a page. size and leading are pt on paper and px on screens; faceWidth is the average letter in em.
 * single: one-sided sheets, with equal side margins and the same measure.
 */
export function plan(page, { recipe, margins, size, leading, faceWidth = 0.45, single = false } = {}) {
  const { width: w, height: h, unit } = page;
  const id = margins ? 'own' : recipe || defaultRecipe(page);
  const r = margins ? { name: 'Your margins', says: 'as given' } : RECIPES[id];
  if (!r) throw new Error(`No recipe "${id}". Recipes: ${Object.keys(RECIPES).join(', ')}.`);
  if (r.screen && unit !== 'px') throw new Error(`The ${id} recipe is for screens: give the size in px.`);
  if (id === 'slide' && w / h < 1.2) throw new Error('The slide recipe needs a wide frame. Try --recipe iso-ninths.');
  const paper = unit === 'mm';
  const type = positive(size ?? (paper ? 10 : id === 'slide' ? 32 : 18) * (r.size || 1), '--size');
  const lead = positive(leading ?? type * (paper ? 1.3 : id === 'slide' ? 1.35 : 1.5), '--leading');
  positive(faceWidth, '--face-width');
  const m = { ...(margins || r.margins(w, h)) };
  if (id === 'web' && w >= 960) { // on a very wide window the text stops growing and the margins take the rest, still 1 to 2
    const spare = Math.max(0, w - m.spine - m.fore - 57 * type);
    m.spine += spare / 3; m.fore += (2 * spare) / 3;
  }
  if (single) m.spine = m.fore = (m.spine + m.fore) / 2;
  const block = { width: w - m.spine - m.fore, height: h - m.top - m.foot };
  if (Object.values(m).some((v) => !(v >= 0)) || block.width <= 0 || block.height <= 0) throw new Error('These margins leave no room for text.');
  const per = paper ? 1 / PT : 1; // page units in one unit of type
  const count = (width, at = type) => width / (at * faceWidth * per);

  // Columns inside the block, and notes in the fore-edge.
  let parts, note = null;
  if (id === 'slide') {
    const gutter = h / 27, square = Math.min(block.height, 0.7 * block.width);
    parts = { columns: 1, gutter, exhibit: square, measure: block.width - square - gutter };
  } else if (id === 'web' && w >= 960) {
    const gutter = 40, measure = (block.width - gutter) * (PHI / (1 + PHI));
    parts = { columns: 1, gutter, measure };
    note = { gutter, width: block.width - gutter - measure };
  } else if (id === 'web') parts = { columns: 1, gutter: 0, measure: Math.min(block.width, 34 * type) };
  else {
    const columns = r.columns || 1, gutter = columns > 1 ? r.gutter(w, h) : 0;
    parts = { columns, gutter, measure: (block.width - gutter * (columns - 1)) / columns };
  }
  if (r.note && !single) note = r.note(w, h);
  if (note) note.characters = count(note.width, type * 0.8);

  const lines = Math.floor(block.height / (lead * per) + 0.02);
  const depth = lines * lead * per;
  const out = {
    page: { ...page, ratio: h / w }, recipe: id, name: r.name, says: r.says, single, margins: m,
    block: { ...block, ratio: block.height / block.width, share: (block.width * block.height) / (w * h) },
    type: { size: type, leading: lead, faceWidth, unit: paper ? 'pt' : 'px' },
    ...parts, note, characters: count(parts.measure), lines, depth, spare: block.height - depth, range: r.range || (paper || w >= 600 ? [45, 75] : [32, 75]), // a phone cannot hold 45
  };
  out.verdicts = verdicts(out);
  return out;
}

function shape(p, add) {
  const off = Math.abs(p.block.ratio / p.page.ratio - 1);
  const block = `1:${p.block.ratio.toFixed(2)}`, page = `1:${p.page.ratio.toFixed(2)}`;
  if (off <= SAME) add('good', 'shape', 'the block repeats the page shape, so keep the margins uneven.');
  else if (off < NEAR) add('watch', 'shape', `near miss: the block (${block}) almost copies the page (${page}). Match it exactly or move at least 5% away.`);
  else add('good', 'shape', `the block (${block}) differs from the page (${page}).`);
}

/** What is wrong and what to do, in plain words: [{ level: 'good' | 'watch', about, says }]. */
export function verdicts(p) {
  const out = [];
  const add = (level, about, says) => out.push({ level, about, says });
  const [low, high] = p.range, n = Math.round(p.characters), fw = p.type.faceWidth;
  const sizeFor = (c) => Math.round((p.characters * p.type.size) / c * 2) / 2;
  const middle = Math.round((low + high) / 2 + (high === 75 ? 6 : 0));
  if (n > high) {
    const two = (p.characters - 2.5 / fw) / 2;
    add('watch', 'line length', `too long: ${n} characters, and ${low} to ${high} suits this page. ${two >= 32 && p.columns === 1 && p.page.unit === 'mm' ? `Set two columns of about ${Math.round(two)}, widen the margins` : 'Widen the margins'}, or use ${sizeFor(middle)} ${p.type.unit}.`);
  } else if (n < low) add('watch', 'line length', `too short: ${n} characters, and ${low} to ${high} suits this page. Narrow the margins${p.columns > 1 ? ', drop a column' : ''} or use ${sizeFor(middle)} ${p.type.unit}, and do not justify.`);
  else add('good', 'line length', `${n} characters, inside ${low} to ${high}.`);

  if (p.page.unit === 'mm') {
    if (p.recipe !== 'index') shape(p, add); // an index fills its page, so its shape says little
    const all = Object.values(p.margins);
    if (Math.max(...all) / Math.max(Math.min(...all), 1e-9) < 1.05) add('watch', 'margins', 'all four are equal, so the block looks low and still. Give the foot more than the top.');
    else if (p.margins.foot < p.margins.top) add('watch', 'margins', 'the foot is smaller than the top, so the block looks as if it is sliding off.');
    if (p.margins.spine < SPINE_FLOOR) add('watch', 'binding', `a spine of ${p.margins.spine.toFixed(1)} mm is under 9.5 mm, the least KDP takes for a paperback of 24 to 150 pages. Fine for a stapled or flat sheet.`);
  } else if (p.recipe === 'web') {
    const shape = p.page.height / p.measure;
    add(shape >= 1.2 ? 'good' : 'watch', 'shape', shape >= 1.2 ? `the visible column is taller than wide (1:${shape.toFixed(2)}).` : `the visible column is broad (1:${shape.toFixed(2)}): narrow it for long reading.`);
  }
  if (p.type.leading / p.type.size < 1.15) add('watch', 'leading', `${(p.type.leading / p.type.size).toFixed(2)} times the size is tight for more than a few lines.`);
  if (p.note && p.note.characters < 12) add('watch', 'notes', `the note column holds ${Math.round(p.note.characters)} characters at 80% size: room for a date or a name, not a sentence.`);
  return out;
}

const num = (n, d = 1) => String(+n.toFixed(d));

/** CSS for the plan: @page rules with folios for paper, a grid for screens. */
export function toCSS(p) {
  const { margins: m, type, page } = p;
  if (page.unit === 'mm') {
    const mm = (n) => `${num(n, 2)}mm`;
    const foot = m.foot + p.spare; // the page keeps whole lines; the foot takes what is left
    const folio = (side) => `\n  @bottom-${side} { content: counter(page); vertical-align: top; padding-top: ${num(type.leading, 2)}pt; }`;
    const rule = (name, right, left, side) => `@page${name} {\n  margin: ${[m.top, right, foot, left].map(mm).join(' ')};${folio(side)}\n}`;
    return [`/* ${page.name}, ${p.name}: ${p.lines} lines of about ${Math.round(p.characters)} characters */`,
      `@page { size: ${mm(page.width)} ${mm(page.height)}; }`,
      ...(p.single ? [rule('', m.fore, m.spine, 'right')] : [rule(' :right', m.fore, m.spine, 'right'), rule(' :left', m.spine, m.fore, 'left')]),
      `body { margin: 0; font-size: ${num(type.size, 2)}pt; line-height: ${num(type.leading, 2)}pt; orphans: 2; widows: 2; }`,
      ...(p.columns > 1 ? [`main { columns: ${p.columns}; column-gap: ${mm(p.gutter)}; }`] : []),
      ...(p.note ? [`/* Notes sit outside the page box: ${mm(p.note.width)} wide, ${mm(p.note.gutter)} from the text. CSS cannot tell a left page\n   from a right one inside the flow, so set fixed sheets as templates/print/booklet.html does. */`] : []),
      '/* Folios in margin boxes print from Chromium 131; Firefox and Safari leave them out (December 2026). */'].join('\n');
  }
  const font = `  font-size: ${num(type.size / 16, 4)}rem;\n  line-height: ${num(type.leading / type.size, 3)};`;
  if (p.recipe === 'slide') {
    return `.slide {\n  box-sizing: border-box;\n  width: ${page.width}px;\n  height: ${page.height}px;\n  padding: ${[m.top, m.fore, m.foot, m.spine].map((n) => `${num(n, 0)}px`).join(' ')};\n  display: grid;\n  grid-template-columns: ${num(p.exhibit, 0)}px minmax(0, 1fr);\n  column-gap: ${num(p.gutter, 0)}px;\n  font-size: ${num(type.size)}px;\n  line-height: ${num(type.leading / type.size, 3)};\n}`;
  }
  if (p.recipe === 'web') {
    return `.article {\n  margin-inline: auto;\n  max-width: 34em;\n  padding: 2lh 1.25rem 3lh;\n${font}\n}\n.article > * { margin-block: 0; }\n.article > .note { margin-block: 1lh; font-size: .8em; }\n@media (min-width: 60rem) {\n  .article {\n    max-width: none;\n    margin-inline: max(100% / 9, (100% - 57em) / 3) max(200% / 9, (100% - 57em) / 1.5);\n    padding: 3lh 0 4.5lh;\n    display: grid;\n    grid-template-columns: minmax(0, 1.618fr) minmax(0, 1fr);\n    column-gap: 2.5rem;\n  }\n  .article > * { grid-column: 1; }\n  .article > .note { grid-column: 2; margin-block: 0; }\n}`;
  }
  const px = (n) => `${num(n, 0)}px`;
  return `.page {\n  box-sizing: border-box;\n  width: ${px(page.width)};\n  min-height: ${px(page.height)};\n  padding: ${[m.top, m.fore, m.foot, m.spine].map(px).join(' ')};\n${font}\n${p.columns > 1 ? `  columns: ${p.columns};\n  column-gap: ${px(p.gutter)};\n` : ''}}`;
}

/**
 * One ruler for sizes, spaces and widths. A strand grows by `ratio`; `double` weaves in a second strand at twice
 * the first, so the steps are small enough for type. Returns [{ step, value, whole, strand }], two steps below the base.
 */
export function scale(base, { steps = 8, ratio = PHI, double = false } = {}) {
  positive(base, 'scale');
  if (!(ratio > 1 && ratio < 4)) throw new Error('--ratio needs a number between 1 and 4.');
  if (!(Number.isInteger(steps) && steps > 0 && steps <= 40)) throw new Error('--steps needs a whole number from 1 to 40.');
  let second = 2; // twice the base, brought back between the base and its next step
  while (second >= ratio) second /= ratio;
  const pair = double && second > 1.001 ? [1, second] : [1];
  const at = (i) => { const k = pair.length, o = ((i % k) + k) % k; return { value: base * pair[o] * ratio ** Math.floor(i / k), strand: o + 1 }; };
  return Array.from({ length: steps + 3 }, (_, n) => { const step = n - 2, s = at(step); return { step, ...s, whole: s.value < 5 ? Math.round(s.value * 2) / 2 : Math.round(s.value) }; });
}

/** The plan in plain text. */
export function describe(p) {
  const u = p.page.unit, d = u === 'mm' ? 1 : 0, book = u === 'mm' && !p.single, f = (n) => num(n, d);
  const rows = [
    ['Page', `${f(p.page.width)} × ${f(p.page.height)} ${u}, 1:${p.page.ratio.toFixed(2)}`],
    ['Recipe', `${p.name}: ${p.says}${p.single ? '; one-sided, so the side margins are evened out' : ''}`],
    ['Margins', `${book ? 'spine' : 'left'} ${f(p.margins.spine)} · top ${f(p.margins.top)} · ${book ? 'fore-edge' : 'right'} ${f(p.margins.fore)} · foot ${f(p.margins.foot)} ${u}`],
    ['Block', `${f(p.block.width)} × ${f(p.block.height)} ${u}, 1:${p.block.ratio.toFixed(2)}, ${Math.round(p.block.share * 100)}% of the page`],
    ...(p.exhibit ? [['Exhibit', `${f(p.exhibit)} ${u} wide, then ${f(p.gutter)} of space and ${f(p.measure)} for words`]] : []),
    ...(p.columns > 1 ? [['Columns', `${p.columns} of ${f(p.measure)} ${u}, ${f(p.gutter)} apart`]] : []),
    ...(p.note ? [['Notes', `${f(p.note.width)} ${u} wide, ${f(p.note.gutter)} from the text, about ${Math.round(p.note.characters)} characters at 80% size`]] : []),
    ['Type', `${num(p.type.size)}/${num(p.type.leading)} ${p.type.unit}, average letter ${p.type.faceWidth} em (an estimate: measure your face)`],
    ['Line', `about ${Math.round(p.characters)} characters in ${f(p.measure)} ${u}`],
    ['Depth', `${p.lines} lines = ${num(p.depth, u === 'mm' ? 2 : 0)} ${u}${Math.abs(p.spare) >= 0.05 ? `; give the ${p.spare > 0 ? 'spare' : 'missing'} ${num(Math.abs(p.spare), u === 'mm' ? 2 : 0)} ${u} ${p.spare > 0 ? 'to' : 'from'} the foot` : ''}`],
  ];
  return [p.page.name, ...rows.map(([k, v]) => `  ${k.padEnd(9)} ${v}`), '', ...p.verdicts.map((v) => `  ${v.level.padEnd(9)} ${v.about}: ${v.says}`)].join('\n');
}

function main(argv) {
  const flag = (n) => argv.includes(`--${n}`);
  const valued = new Set(['recipe', 'size', 'leading', 'face-width', 'margins', 'steps', 'ratio']);
  const known = new Set([...valued, 'json', 'css', 'single', 'double', 'help']);
  const wrong = argv.find((a) => a.startsWith('--') && !known.has(a.slice(2)));
  if (wrong) throw new Error(`No option ${wrong}. Options: ${[...known].map((k) => `--${k}`).join(', ')}.`);
  const option = (n) => {
    const i = argv.indexOf(`--${n}`);
    if (i < 0) return undefined;
    if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) throw new Error(`--${n} needs a value.`);
    return argv[i + 1];
  };
  const number = (n) => { const v = option(n); return v === undefined ? undefined : positive(Number(v), `--${n}`); };
  const rest = argv.filter((a, i) => !a.startsWith('--') && !valued.has((argv[i - 1] || '').replace(/^--/, '')));
  const print = (data, text) => console.log(flag('json') ? JSON.stringify(data, null, 2) : text);

  if (!rest.length || flag('help')) {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(5, 15).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
  } else if (rest[0] === 'recipes') {
    print(Object.entries(RECIPES).map(([id, { name, job, says }]) => ({ id, name, job, says })), Object.entries(RECIPES).map(([id, r]) => `${id.padEnd(13)} ${r.job}\n${' '.repeat(14)}${r.says}`).join('\n'));
  } else if (rest[0] === 'scale') {
    if (rest.length < 2) throw new Error('scale needs a base size, such as: node page.mjs scale 10 --double');
    const s = scale(Number(rest[1]), { steps: number('steps') ?? 8, ratio: number('ratio') ?? PHI, double: flag('double') });
    print(s, [`exact  ${s.map((x) => num(x.value).padStart(6)).join('')}`, `whole  ${s.map((x) => String(x.whole).padStart(6)).join('')}`].join('\n'));
  } else {
    const own = option('margins')?.split(',').map(Number);
    if (own && (own.length !== 4 || own.some((n) => !(n >= 0)))) throw new Error('--margins needs four numbers: spine,top,fore-edge,foot.');
    const margins = own && { spine: own[0], top: own[1], fore: own[2], foot: own[3] };
    const p = plan(parseSize(rest.join(' ')), { recipe: option('recipe'), margins, size: number('size'), leading: number('leading'), faceWidth: number('face-width'), single: flag('single') });
    if (flag('css')) print({ ...p, css: toCSS(p) }, toCSS(p)); else print(p, describe(p));
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
