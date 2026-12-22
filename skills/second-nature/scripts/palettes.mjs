#!/usr/bin/env node
/**
 * second-nature · palettes.mjs
 *
 * Checked palettes to start from, and tools that make any other palette work.
 *
 *   node palettes.mjs find <words> [--theme calm] [--mode light|dark] [--near "#hex"] [--count 6]
 *   node palettes.mjs show <id> [--css]                 five roles, what passes, both appearances as CSS
 *   node palettes.mjs for <use case>                    how colour works in a poster, a dashboard, a menu …
 *   node palettes.mjs adapt <colours or link> [--css]   any palette (a Color Hunt or Coolors link too) → roles, repaired
 *   node palettes.mjs range <id>                        the same colours in different areas, for a series
 *   node palettes.mjs gradient <from> <to> [--via c] [--steps 5]
 *   node palettes.mjs chart [--count 6] [--character clear|vivid|muted|earthy|cool|warm] [--on "#hex"] [--first "#hex"]
 *   node palettes.mjs themes                            the 24 feelings the library is sorted by
 *   --json on any command prints data. templates/color/browse.html shows every palette in use.
 *
 * Exports: load, find, get, recipe. Importing runs nothing.
 */
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parse, difference, gradient, onColor } from '../assets/color.js';
import { ROLES, CHARACTERS, adapt, categorical, measure, problems, range, readColours, themeCSS } from '../assets/palettes.js';

const asset = (n) => new URL(`../assets/${n}`, import.meta.url);
let cache;
/** The palette library: { themes, palettes, data }. */
export const load = () => (cache ??= JSON.parse(readFileSync(asset('palettes.json'), 'utf8')));
/** One palette by id. */
export function get(id) {
  const p = load().palettes.find((x) => x.id === String(id).toLowerCase());
  if (!p) throw new Error(`No palette "${id}". Try: node palettes.mjs find ${id}`);
  return p;
}

/** Palettes matching words (name, subject, theme, feeling), a theme, a mode, or nearest a colour. Words rank; they do not have to match. */
export function find({ words = '', theme, mode, near, count = 6 } = {}) {
  const { themes, palettes } = load();
  const byId = new Map(themes.map((t) => [t.id, t]));
  if (theme && !byId.has(theme)) throw new Error(`No theme "${theme}". Themes: ${themes.map((t) => t.id).join(', ')}.`);
  const terms = words.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2).map((w) => w.replace(/s$/, ''));
  const target = near && parse(near);
  const rows = palettes.filter((p) => (!theme || p.theme === theme) && (!mode || p.mode === mode)).map((p) => {
    const t = byId.get(p.theme);
    const name = p.name.toLowerCase(), subject = p.subject.toLowerCase(), feel = `${t.id} ${t.name} ${t.feels}`.toLowerCase();
    const hits = terms.reduce((n, w) => n + (name.includes(w) ? 4 : 0) + (subject.includes(w) ? 3 : 0) + (feel.includes(w) ? 2 : 0), 0);
    const far = target ? Math.min(...['main', 'accent', 'ground'].map((r) => difference(target, parse(p[r])))) : 0;
    return { p, hits, far };
  });
  const any = rows.some((r) => r.hits);
  return rows.filter((r) => !terms.length || !any || r.hits).sort((a, b) => b.hits - a.hits || a.far - b.far).slice(0, count).map((r) => r.p);
}

/** The recipe for a use case: jobs, areas, rules and palettes. Without words, every recipe. */
export function recipe(words) {
  if (!existsSync(asset('color-recipes.json'))) throw new Error('assets/color-recipes.json is missing.');
  const { recipes } = JSON.parse(readFileSync(asset('color-recipes.json'), 'utf8'));
  if (!words) return recipes;
  const q = words.toLowerCase();
  const text = (r) => ` ${r.id} ${r.name} ${[].concat(r.words).join(' ')} `.toLowerCase();
  const hit = recipes.find((r) => r.id === q || r.name.toLowerCase() === q)
    || recipes.map((r) => ({ r, n: q.split(/\s+/).filter((w) => text(r).includes(w)).length })).sort((a, b) => b.n - a.n).find((x) => x.n)?.r;
  if (!hit) throw new Error(`No recipe for "${words}". Recipes: ${recipes.map((r) => r.id).join(', ')}.`);
  return hit;
}

const colour = (process.stdout.isTTY || process.env.FORCE_COLOR) && !process.env.NO_COLOR;
const chip = (hex, text = '    ') => {
  if (!colour) return hex;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(';');
  return `\x1b[48;2;${rgb(hex)}m\x1b[38;2;${rgb(onColor(hex))}m${text}\x1b[0m`;
};
const strip = (p) => ROLES.map((r) => chip(p[r], ` ${p[r]} `)).join(colour ? '' : ' ');

function describe(p) {
  const m = measure(p); const bad = problems(p);
  return [p.name ? `${p.name}  [${p.id}]  ${p.theme}, ${p.mode}: ${p.subject}` : 'Your colours, with jobs', '',
    ...ROLES.map((r) => `  ${r.padEnd(8)} ${chip(p[r], `  ${p[r]}  `)}`), '',
    `  text on ground ${m.text}:1 · buttons and links use ${m.action || 'neither colour as it is'} · main and accent stay ${m.apart} apart for every kind of colour vision (10 is safe)`,
    ...(p.changes || []).map((c) => `  changed: ${typeof c === 'string' ? c : c.said || JSON.stringify(c)}`), ...bad.map((b) => `  watch: ${b}`)].join('\n');
}

function main(argv) {
  const flag = (n) => argv.includes(`--${n}`);
  const valued = new Set(['theme', 'mode', 'near', 'count', 'via', 'steps', 'character', 'on', 'first']);
  const option = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined; };
  const [command, ...rest] = argv.filter((a, i) => !a.startsWith('--') && !valued.has((argv[i - 1] || '').replace(/^--/, '')));
  const print = (data, text) => console.log(flag('json') ? JSON.stringify(data, null, 2) : text);
  const number = (n, d) => { const v = option(n); if (v === undefined) return d; if (!Number.isInteger(Number(v)) || v < 1) throw new Error(`--${n} needs a whole number.`); return Number(v); };
  const need = (what) => { if (!rest.length) throw new Error(`${command} needs ${what}.`); };

  if (command === 'find' || command === 'list') {
    const hits = find({ words: rest.join(' '), theme: option('theme'), mode: option('mode'), near: option('near'), count: number('count', command === 'list' ? 240 : 6) });
    const w = Math.max(...hits.map((p) => p.id.length), 1);
    print(hits, hits.map((p) => `${strip(p)}  ${p.id.padEnd(w)}  ${p.theme}: ${p.subject}`).join('\n') || 'Nothing matches.');
  } else if (command === 'show') {
    need('an id'); const p = get(rest[0]);
    if (flag('css')) print({ id: p.id, css: themeCSS(p) }, themeCSS(p)); else print({ ...p, measure: measure(p) }, describe(p));
  } else if (command === 'for') {
    const r = recipe(rest.join(' '));
    if (Array.isArray(r)) print(r.map(({ id, name, job }) => ({ id, name, job })), r.map((x) => `${x.id.padEnd(22)} ${x.job}`).join('\n'));
    else print(r, [`${r.name}: ${r.job}`, `areas   ${Object.entries(r.split).map(([k, v]) => `${k} ${v}%`).join(' · ')}`, ...r.do.map((d) => `do      ${d}`), ...r.avoid.map((d) => `avoid   ${d}`), ...r.checks.map((d) => `check   ${d}`), '', ...r.palettes.map((id) => `${strip(get(id))}  ${id}`)].join('\n'));
  } else if (command === 'adapt') {
    need('two or more colours, or a palette link'); const p = adapt(readColours(rest.join(' ')), { mode: option('mode') || 'auto' });
    if (flag('css')) print({ ...p, css: themeCSS(p) }, themeCSS(p)); else print(p, describe(p));
  } else if (command === 'range') {
    need('an id'); const r = range(get(rest[0]));
    print(r, r.map((m) => `${chip(m.ground, `  ${m.ground}  `)} ink ${chip(m.ink, ` ${m.ink} `)} accent ${chip(m.accent, ` ${m.accent} `)} second ${chip(m.second, ` ${m.second} `)}  ${m.name}, ${m.ratio}:1`).join('\n'));
  } else if (command === 'gradient') {
    if (rest.length < 2) throw new Error('gradient needs two colours.');
    const g = gradient(rest[0], rest[1], { steps: number('steps', 5), ...(option('via') ? { via: option('via') } : {}) });
    print(g, [g.stops.map((s) => chip(s, `  ${s}  `)).join(colour ? '' : ' '), '', g.css, ...(g.muddy ? ['', 'A plain mix of these two goes grey in the middle; this path goes round it.'] : [])].join('\n'));
  } else if (command === 'chart') {
    const character = option('character') || 'clear';
    if (!CHARACTERS[character]) throw new Error(`--character is ${Object.keys(CHARACTERS).join(', ')}.`);
    const c = categorical({ count: number('count', 6), character, ...(option('on') ? { ground: option('on') } : {}), ...(option('first') ? { first: option('first') } : {}) });
    print(c, `${c.colours.map((x) => chip(x, `  ${x}  `)).join(colour ? '' : ' ')}\n\nclosest pair ${c.closest} apart for any kind of colour vision (under 7: label the series directly)`);
  } else if (command === 'themes') {
    const { themes } = load(); print(themes, themes.map((t) => `${t.id.padEnd(10)} ${t.feels}\n${' '.repeat(11)}${t.how}`).join('\n'));
  } else {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(5, 16).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
    process.exitCode = command ? 2 : 0;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
