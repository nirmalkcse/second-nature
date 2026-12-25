#!/usr/bin/env node
/**
 * second-nature · snippet.mjs
 *
 * The hard parts of pages and apps, each one worked out: structure, keyboard, states and the bad day. A snippet
 * takes every colour, size, face and corner from variables, so it arrives in the project's clothes and not its own.
 *
 *   node snippet.mjs list [--group web|app|mail|print]     what there is, a line each
 *   node snippet.mjs find "<words>"                        ranked, with the reason; says so when nothing fits
 *   node snippet.mjs <id>                                  what to paste, what it needs, its states, what goes wrong
 *   node snippet.mjs <id> --part head|html|css|js|text     only that part, ready to pipe
 *   node snippet.mjs <id> --to <folder>                    writes the parts as files, never over existing ones
 *   node snippet.mjs check [id …] [--shots <folder>]       opens them in a browser and proves what they promise
 *
 *   --set act=#0a5c44,corner=0      dress it on the way out: any variable, by its name after --s-
 *   --set act=var(--color-primary)  or point it at a variable the project has
 *   --json                          data
 *
 * Each snippet is one page in assets/snippets/ that runs from disk. The comment at its top says what it is and holds
 * its proof: keys to press and what must then be true (a `pose` line is a state worth a picture, for --shots). `check`
 * presses them at 320 and 1280 px, and also looks for sideways scroll, errors, missing names, faint text, text cut at
 * twice the size, hidden focus, movement for people who asked for none, a colour or font that is not a variable,
 * anything loaded, and right-to-left.
 *
 * Exits: 0 ok, 1 nothing fits or a check failed, 2 not usable as asked, 3 no browser.
 * Exports: OWN, GROUPS, ELSEWHERE, read, load, snippet, find, dress, mail, parts, text, write, faults, clash, steps, check,
 * SIZES. Importing runs nothing.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findBrowser, serve } from './browser.mjs';
import { probe } from './probe.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const OWN = join(HERE, '..', 'assets', 'snippets');
export const GROUPS = Object.freeze({ web: 'Pages', app: 'Apps', mail: 'Mail', print: 'Paper' });
const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const fail = (message, code) => Object.assign(new Error(message), { code });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Things people ask a snippet for that the library already does well: [words, file, what to use]. */
export const ELSEWHERE = Object.freeze([
  ['sortable list, reorder, drag and drop list, rearrange, drag to sort', 'assets/fidget.js', 'reorderable(list): drag and keyboard, announced. Add Move up and Move down buttons for people who cannot drag (WCAG 2.5.7)'],
  ['date picker, calendar, date range, booking dates, birthday', 'assets/calendar.js', 'dateField, dateRangePicker, calendarGrid. For a birthday three plain fields are quicker'],
  ['time picker, time zone', 'assets/calendar.js', 'timeField, timeWheel, timeZoneSelect'],
  ['carousel, slideshow, image gallery, product carousel, slider of pictures', 'assets/scroll.js', 'snapCarousel(track): native scrolling with buttons, dots and keys'],
  ['virtual list, thousands of rows, ten thousand rows, windowing', 'assets/scroll.js', 'virtualList(el): about 30 rows in the page, focus and position kept'],
  ['large title, collapsing title, pull to refresh, remember scroll position', 'assets/scroll.js', 'collapsingHeader, pullToRefresh, rememberScroll'],
  ['accordion, faq, faq section, questions and answers, disclosure, expandable rows, collapse, show more text', 'assets/kit.css', '.sn-accordion on native <details>'],
  ['tooltip, hint bubble', 'assets/kit.css', '.sn-tooltip, with tooltipGroup() in assets/micro.js'],
  ['toast, snackbar, notification stack', 'assets/micro.js', 'toast(message, { action }), or toastStack() in assets/transitions.js. For delete with undo: sn snippet undo'],
  ['pagination, breadcrumbs, switch, toggle switch, chip, badge, avatar, progress bar, stepper, spinner, select, checkbox, radio', 'assets/kit.css', 'a finished part each; the markup is in the comment above it'],
  ['copy button, copy to clipboard, saving button, loading button, autosave', 'assets/micro.js', 'copyButton, asyncButton, autosaveIndicator'],
  ['hold to confirm, dial, knob', 'assets/tactile.js', 'holdToConfirm, dial, scrubber'],
  ['swipe row, swipe action, swipe to delete', 'assets/fidget.js', 'swipeAction(row)'],
  ['back to top, scroll to top', 'assets/micro.css', 'back to top: shown by the scroll itself, no script'],
  ['phone number, telephone number, postcode field, character count, inline edit, slider, range', 'references/components/forms.md', 'each field with its anatomy, keyboard and words'],
  ['chat, chat bubble, messages, conversation, comment thread', 'references/components/content.md', 'section 6: conversation and rich text. For an assistant: references/ai-interfaces.md'],
  ['photo opens large, image zoom, zoom a photo, shared element, tap a photo, photo viewer', 'assets/transitions.js', 'sharedExpand(card, detail): the picture grows out of its place and goes back to it'],
  ['newsletter, marketing email', 'templates/email/newsletter.html', 'a finished one, with its plain text beside it'],
  ['business card, letterhead, invitation, menu card, cv, poster, flyer, certificate', 'templates/print/', 'sheets that print, with bleed and margins'],
  ['theme animation, dark mode animation', 'assets/transitions.js', 'themeWipe(toggle). The part without a flash is: sn snippet theme'],
  ['article, blog post, drop cap, long reading', 'assets/prose.css', 'long reading set properly, with notes, figures and print'],
  ['404 page, error page, not found page', 'references/components/feedback.md', 'section 6: what an error page says, in which order'],
]);

/* ── Reading a snippet ──────────────────────────────────────────────────── */

const LISTS = new Set(['change', 'wrong', 'proof', 'proof-phone', 'proof-desk', 'pose', 'see']);
const dedent = (s) => {
  const rows = s.replace(/\r/g, '').replace(/^\s*\n|\s+$/g, '').split('\n'),
    n = Math.min(...rows.filter((r) => r.trim()).map((r) => /^ */.exec(r)[0].length));
  return rows.map((r) => r.slice(Number.isFinite(n) ? n : 0).trimEnd()).join('\n');
};
const between = (s, name) => { const m = new RegExp(`<!-- @${name}\\b[^>]*-->([\\s\\S]*?)<!-- @end -->`).exec(s); return m ? dedent(m[1]) : ''; };

/** One page → its card and its parts. Pure: takes the text of the file. */
export function read(source, file = null) {
  const s = source.replace(/\r/g, ''), top = /<!--\n([\s\S]*?)\n-->/.exec(s), card = { id: null, file };
  for (const k of LISTS) card[k.replace(/-(\w)/, (_, c) => c.toUpperCase())] = [];
  if (!top) return { ...card, css: {}, html: '', js: '', head: '', plain: '' };
  let at = null;
  for (const row of top[1].split('\n')) {
    const m = /^ {2}([a-z][a-z-]*): *(.*)$/.exec(row), key = m && m[1].replace(/-(\w)/, (_, c) => c.toUpperCase());
    if (m) {
      if (LISTS.has(m[1])) card[key].push(m[2]); else card[key] = m[2]; at = key;
    } else if (at && row.trim()) { if (Array.isArray(card[at])) card[at].push(`${card[at].pop()} ${row.trim()}`); else card[at] += ` ${row.trim()}`; }
  }
  card.id = card.snippet || null; delete card.snippet;
  card.group = (card.group || '').split(',').map((x) => x.trim()).filter(Boolean);
  card.words = (card.words || '').split(',').map((x) => x.trim()).filter(Boolean);
  card.states = (card.states || '').split(' · ').map((x) => x.trim()).filter(Boolean);
  const css = {}, sheet = /<style>([\s\S]*?)<\/style>/.exec(s)?.[1] || '',
    cuts = [...sheet.matchAll(/^[ \t]*\/\* @(vars|shared|own|page)\b[^*]*\*\/[ \t]*\n/gm)];
  for (const [i, m] of cuts.entries()) css[m[1]] = dedent(sheet.slice(m.index + m[0].length, cuts[i + 1]?.index));
  const script = [...s.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => dedent(m[1].split(/^[ \t]*\/\* @page\b[^*]*\*\//m)[0])).filter(Boolean).join('\n\n');
  return { ...card, head: between(s, 'head'), html: between(s, 'html'), css, js: script, plain: dedent(/<script type="text\/plain"[^>]*>([\s\S]*?)<\/script>/.exec(s)?.[1] || ''), source: s };
}

let shelf;
/** Every snippet, by id. */
export function load(dir = OWN) {
  if (dir === OWN && shelf) return shelf;
  const all = new Map((existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith('.html')).sort().map((f) => {
    const p = read(readFileSync(join(dir, f), 'utf8'), join(dir, f)); return [p.id || f.replace(/\.html$/, ''), p];
  }));
  if (dir === OWN) shelf = all;
  return all;
}
export function snippet(id, all = load()) {
  const key = String(id).toLowerCase().trim(); if (all.has(key)) return all.get(key);
  const near = find(key.replace(/-/g, ' '), { all }), first = near.fits[0] || near.close[0];
  throw usage(`No snippet called "${id}".${first ? ` Did you mean ${first.id}?` : ''} \`sn snippet list\` shows them all.`);
}

/* ── Finding one ────────────────────────────────────────────────────────── */

const IDLE = new Set('a an and are as at be by can for from have how i in into is it its make me my need of on one or our so some that the their them then there thing something this to up want we when where which with without you your page snippet code component simple nice good css html js'.split(' '));
const stem = (w) => (w.length > 4 ? w.replace(/(?:ings?|ed|es|s)$/, '') : w).replace(/(.{3,})e$/, '$1').replace(/([^aeiou])\1$/, '$1');
const terms = (s) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const stems = (s) => { const all = terms(s), kept = all.filter((w) => !IDLE.has(w)); return [...new Set((kept.length ? kept : all).map(stem))]; };
const flat = (s) => ` ${terms(s).map(stem).join(' ')} `;

/** Ranks snippets for a wish in plain words. → { fits, close, elsewhere }, each { id, name, for, why, score }. */
export function find(wish, { all = load(), group = null } = {}) {
  const asked = stems(wish), said = flat(wish), pool = [...all.values()].filter((p) => !group || p.group.includes(group));
  const index = [...all.values()].map((p) => ({ name: new Set(stems(`${p.id} ${p.name}`)), words: new Set(p.words.flatMap(stems)), rest: new Set(stems(`${p.for} ${p.states.join(' ')}`)) }));
  // a word that half of them share says little
  const worth = (t) => { const n = index.filter((x) => x.name.has(t) || x.words.has(t)).length; return n ? 1 / Math.sqrt(n) : 1; };
  const total = asked.reduce((n, t) => n + worth(t), 0) || 1;
  const weigh = (name, words, rest) => {
    const phrase = words.filter((w) => {
      const f = flat(w); return said.includes(f) && f.trim();
    }).sort((a, b) => b.length - a.length)[0], N = new Set(stems(name)), W = new Set(words.flatMap(stems)), R = new Set(stems(rest));
    const hit = asked.filter((t) => N.has(t) || W.has(t)), soft = asked.filter((t) => !hit.includes(t) && R.has(t));
    const cover = (hit.reduce((n, t) => n + worth(t), 0) + 0.4 * soft.reduce((n, t) => n + worth(t), 0)) / total;
    const back = (t) => terms(wish).find((w) => stem(w) === t) || t;
    return { score: Math.round((cover + (phrase ? 0.35 + 0.1 * terms(phrase).length : 0) + 0.08 * hit.filter((t) => N.has(t)).length) * 100) / 100, cover, phrase, why: phrase ? `it is for "${phrase}"` : hit.length || soft.length ? `shares ${[...hit, ...soft].map((t) => `"${back(t)}"`).join(', ')}` : '' };
  };
  const ranked = pool.map((p) => ({ id: p.id, name: p.name, for: p.for, ...weigh(`${p.id} ${p.name}`, p.words, `${p.for} ${p.states.join(' ')}`) })).filter((p) => p.score > 0.12).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const sure = (x) => (x.phrase && (x.cover >= 0.4 || x.phrase.includes(' '))) || x.cover >= 0.7, trim = ({ cover, phrase, ...x }) => x;
  const elsewhere = ELSEWHERE.map(([words, file, use]) => ({ file, use, ...weigh('', words.split(', '), '') })).filter(sure).sort((a, b) => b.score - a.score).slice(0, 2);
  const fits = ranked.filter(sure).filter((x, _, l) => x.score >= l[0].score * 0.5);
  return { fits: fits.slice(0, 5).map(trim), close: ranked.filter((x) => !fits.includes(x)).slice(0, 3).map(trim), elsewhere: elsewhere.map(trim) };
}

/* ── Handing it over ────────────────────────────────────────────────────── */

/** Puts new values into the block of variables. set: { act: '#0a5c44', … } by name after --s-. */
export function dress(vars, set = {}) {
  let out = vars;
  for (const [k, v] of Object.entries(set)) {
    const name = k.replace(/^-*(?:s-)?/, ''), row = new RegExp(`(--s-${name}:)\\s*[^;]+;`);
    if (!/^[a-z-]+$/.test(name) || !row.test(out)) throw usage(`This snippet has no variable called --s-${name}. It has: ${[...vars.matchAll(/--s-([a-z-]+):/g)].map((m) => m[1]).join(', ')}.`);
    if (/[;{}<]/.test(v)) throw usage(`"${v}" is not a value.`); out = out.replace(row, (_, a) => `${a} ${v};`);
  }
  return out;
}

const pair = (s, open) => {
  let depth = 0;
  for (let i = open; i < s.length; i++) { if (s[i] === '(' || s[i] === '{') depth++; else if ((s[i] === ')' || s[i] === '}') && !--depth) return i; }
  return s.length;
};
const split = (s) => {
  const out = [];
  let d = 0, from = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') d++; else if (s[i] === ')') d--; else if (s[i] === ',' && !d) { out.push(s.slice(from, i)); from = i + 1; }
  }
  return [...out, s.slice(from)].map((x) => x.trim());
};
/** Mail programs drop variables, so a letter leaves with its values written in. dark: which half of light-dark(). */
function settle(s, values, dark) {
  let out = s;
  for (let i; (i = out.search(/var\(--/)) >= 0;) {
    const end = pair(out, i + 3), [name, ...back] = split(out.slice(i + 4, end));
    out = out.slice(0, i) + (values[name] ?? back.join(', ')) + out.slice(end + 1);
  }
  for (let i; (i = out.indexOf('light-dark(')) >= 0;) {
    const end = pair(out, i + 10), two = split(out.slice(i + 11, end)); out = out.slice(0, i) + two[dark ? 1 : 0] + out.slice(end + 1);
  }
  return out.replace(/(\d*\.?\d+)rem\b/g, (_, n) => `${Math.round(n * 16)}px`).replace(/calc\((\d*\.?\d+)px \* (\d*\.?\d+)\)/g, (_, a, b) => `${Math.round(a * b)}px`);
}
export function mail(p, set = {}) {
  const vars = dress(p.css.vars, set), values = Object.fromEntries([...vars.matchAll(/(--s-[a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  let css = p.css.own || ''; const i = css.indexOf('@media (prefers-color-scheme: dark)');
  if (i >= 0) {
    const open = css.indexOf('{', i), end = pair(css, open) + 1;
    css = settle(css.slice(0, i), values, false) + settle(css.slice(i, end), values, true) + settle(css.slice(end), values, false);
  } else css = settle(css, values, false);
  const inset = (s, n) => s.split('\n').map((r) => (r ? ' '.repeat(n) + r : r)).join('\n');
  return `<!doctype html>\n<html lang="en" dir="ltr">\n<head>\n${inset(p.head, 2)}\n  <style>\n${inset(css, 4)}\n  </style>\n</head>\n<body style="margin:0;padding:0;background-color:${settle('var(--s-paper)', values, false)}">\n${settle(p.html, values, false)}\n</body>\n</html>`;
}

/** What is pasted, in order: [{ part, title, code, ext }]. */
export function parts(p, { set = {} } = {}) {
  const own = (s) => s.replace(/"data:\w+\/([a-z]+)[^"]{120,}"/g, '"your-file.$1"'); // a film is inside only so that the page runs by itself
  const out = [], add = (part, title, code, ext) => { if (code) out.push({ part, title, code, ext }); };
  if (p.group.includes('mail')) {
    add('html', 'HTML: the whole message, values written in because mail programs drop variables', mail(p, set), '.html');
    add('text', 'Plain text: send it in the same message', p.plain, '.txt');
    return out;
  }
  add('head', 'HEAD: before the first stylesheet', p.head, '.head.html'); add('html', 'HTML', own(p.html), '.html');
  add('css', 'CSS, variables: point these at yours. The only place with a colour, a size or a font', dress(p.css.vars || '', set), '.css');
  add('css', 'CSS, shared: the same in every snippet, so paste it once, or use your own button and field', p.css.shared, '.css');
  add('css', 'CSS', p.css.own, '.css'); add('js', 'JS: a module, nothing to import', p.js, '.js');
  return out;
}

const wrap = (s, width, pad) => {
  const rows = [''];
  for (const w of s.split(' ')) {
    if (rows.at(-1).length + w.length + 1 > width && rows.at(-1)) rows.push(''); rows[rows.length - 1] += (rows.at(-1) ? ' ' : '') + w;
  }
  return rows.join(`\n${' '.repeat(pad)}`);
};
export function text(p, { set = {} } = {}) {
  const row = (k, v) => (v ? `${k.padEnd(9)}${wrap(v, 104, 9)}` : null),
    kind = (x) => ({ html: 'html', css: 'css', js: 'js', head: 'html', text: '' })[x];
  const head = [`${p.name}  (${p.id})`, wrap(p.for, 113, 0), '', row('Needs', p.needs), row('Keys', p.keys), row('States', p.states.join(' · ')), ...p.change.map((c, i) => row(i ? '' : 'Change', c)), ...p.wrong.map((w, i) => row(i ? '' : 'Mistakes', `${i + 1}. ${w}`)), row('Instead', p.instead), row('More', p.see.join(' · '))].filter((r) => r !== null);
  return `${head.join('\n')}\n${parts(p, { set }).map((x) => `\n--- ${x.title}\n\`\`\`${kind(x.part)}\n${x.code}\n\`\`\``).join('\n')}\n\nSee it run: ${p.file}`;
}

/** Writes the parts into a folder. Nothing is written when any of the files is already there. */
export function write(p, folder, { set = {} } = {}) {
  const files = new Map();
  for (const x of parts(p, { set })) {
    const f = join(resolve(folder), p.id + x.ext); files.set(f, `${files.has(f) ? `${files.get(f)}\n` : ''}${x.code}\n`);
  }
  const there = [...files.keys()].filter((f) => existsSync(f));
  if (there.length) throw usage(`${there.map((f) => basename(f)).join(', ')} ${there.length > 1 ? 'are' : 'is'} already in ${resolve(folder)}. Nothing was written: choose another folder, or move ${there.length > 1 ? 'them' : 'it'} first.`);
  mkdirSync(resolve(folder), { recursive: true }); for (const [f, code] of files) writeFileSync(f, code);
  return [...files.keys()];
}

/* ── What can be seen without a browser ─────────────────────────────────── */

const NAMED = 'aliceblue|aqua|azure|beige|black|blue|brown|coral|crimson|cyan|gold|gray|green|grey|indigo|ivory|khaki|lavender|lime|magenta|maroon|navy|olive|orange|orchid|pink|plum|purple|red|salmon|silver|tan|teal|tomato|turquoise|violet|wheat|white|yellow|dark[a-z]+|light(?!-dark)[a-z]+|medium[a-z]+|pale[a-z]+|deep[a-z]+';
const COLOUR = new RegExp(`#[0-9a-f]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|light-dark)\\(|(?<![\\w-])(?:${NAMED})(?![\\w-])`, 'i');
const HYPE = /\b(world[- ]class|stunning|seamless(?:ly)?|unlock|supercharge|elevate|effortless(?:ly)?|cutting[- ]edge|revolutionary|breathtaking|next[- ]level|game[- ]chang\w+|delve|leverage)\b/i;
const bare = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/url\("?data:[^)]*\)/g, 'none');
const decls = (css) => [...bare(css).matchAll(/([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)].map((m) => ({ prop: m[1].toLowerCase(), value: m[2].trim() }));
const variables = (css) => Object.fromEntries([...(css || '').matchAll(/(--s-[a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

/** What is wrong with one snippet, read as text. → [{ at, says }]. */
export function faults(p) {
  const bad = [], no = (at, says) => bad.push({ at, says }), src = p.source || '';
  for (const k of ['id', 'name', 'for', 'needs']) if (!p[k]) no('card', `has no "${k === 'id' ? 'snippet' : k}" line`);
  if (!p.group?.length || p.group.some((g) => !GROUPS[g])) no('card', `group must be one or more of ${Object.keys(GROUPS).join(', ')}`);
  for (const [k, n] of [['words', 4], ['states', 2], ['change', 1], ['proof', 1]]) if ((p[k] || []).length < n) no('card', `needs at least ${n} of "${k}"`);
  if (p.wrong?.length !== 2) no('card', 'needs exactly two "wrong" lines: the mistakes most people make');
  if (!p.html) no('page', 'has no <!-- @html --> part'); if (!p.css?.vars) no('page', 'has no /* @vars */ block');
  for (const line of [...p.proof || [], ...p.proofPhone || [], ...p.proofDesk || [], ...p.pose || []]) {
    try { steps(line); } catch (e) { no('proof', e.message); }
  }
  for (const [view, own] of [['a phone', p.proofPhone], ['a desktop', p.proofDesk]]) if (!/(?:^|; )(?:press|tab|type)\b/.test([...p.proof || [], ...own || []].join(' ; '))) no('proof', `presses no key on ${view}`);
  const letter = p.group?.includes('mail'), css = [p.css?.shared, p.css?.own, p.css?.page].filter(Boolean).join('\n'),
    inline = [...p.html.matchAll(/style="([^"]*)"/g)].map((m) => `${m[1]};`).join('\n'),
    marks = [...src.matchAll(/\b(?:fill|stroke|stop-color|bgcolor|color)="([^"]+)"/g)].map((m) => m[1]);
  for (const { prop, value } of decls(`x{${css}}\nx{${inline}}`)) {
    if (COLOUR.test(value) && !prop.startsWith('--')) no('clothes', `writes a colour: ${prop}: ${value.slice(0, 50)}`);
    if ((prop === 'font-family' && !/^(var\(|inherit)/.test(value)) || (prop === 'font' && !/inherit|var\(/.test(value))) no('clothes', `writes a font: ${prop}: ${value.slice(0, 50)}`);
    if (prop === 'font-size' && !/^(?:(?:max|calc)\((?:16px, )?)?(?:var\(|inherit|[\d.]+em|[\d.]+%|100%)/.test(value)) no('clothes', `writes a text size: ${prop}: ${value}`);
    if (/radius$/.test(prop) && !/var\(|^0|50%|inherit/.test(value)) no('clothes', `writes a corner: ${prop}: ${value}`);
    if (/^(margin|padding|gap|row-gap|column-gap)/.test(prop) && [...value.matchAll(/(\d*\.?\d+)(px|rem)/g)].some((m) => m[2] === 'rem' || Number(m[1]) > 2)) no('clothes', `writes a distance: ${prop}: ${value}`);
    if (!letter && (/^(margin|padding|border)-(left|right)|^(left|right)$|(left|right)-radius$/.test(prop) || (/^(text-align|float|clear)$/.test(prop) && /^(left|right)$/.test(value)))) no('direction', `${prop}: ${value} does not turn round in right-to-left; use the logical property`);
  }
  for (const m of marks) if (!/^(var\(|currentColor|none|inherit|transparent)/i.test(m)) no('clothes', `writes a colour in the markup: ${m}`);
  const used = new Set([...src.replace(p.css?.vars || '\0', '').matchAll(/var\((--s-[a-z-]+)/g)].map((m) => m[1])), has = variables(p.css?.vars);
  for (const m of (p.css?.vars || '').matchAll(/var\((--s-[a-z-]+)/g)) used.add(m[1]);
  for (const v of used) if (!(v in has)) no('clothes', `${v} is used but not declared`);
  for (const v of Object.keys(has)) if (!used.has(v)) no('clothes', `${v} is declared but not used`);
  const code = src.replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*(?:\/\/|\*).*$|\/\*[\s\S]*?\*\//gm, '');
  for (const m of code.matchAll(/(?:<(?:script|img|video|audio|source|track|iframe|image)\b[^>]*?\b(?:src|poster|srcset)="|<link\b(?![^>]*\brel="(?:alternate|canonical)")[^>]*?\bhref="|@import\s+|url\(["']?)([^"')\s]+)/g)) if (!/^(data:|#|blob:|\$\{)/.test(m[1])) no('network', `loads ${m[1].slice(0, 60)}`);
  if (!/<html [^>]*lang=/.test(src)) no('page', 'has no language');
  if (!/<title>[^<]+</.test(src)) no('page', 'has no title'); if (!/name="viewport" content="width=device-width/.test(src)) no('page', 'has no viewport line, so a phone draws it 980 px wide');
  if ((src.match(/<h1\b/g) || []).length !== 1) no('page', 'needs one h1');
  const ids = [...p.html.matchAll(/\sid="([^"$]+)"/g)].map((m) => m[1]);
  for (const i of new Set(ids)) if (ids.filter((x) => x === i).length > 1) no('page', `has the id "${i}" twice`);
  if (/\u2014/.test(src)) no('words', 'uses an em dash'); const h = HYPE.exec(src); if (h) no('words', `"${h[0]}" says nothing`);
  if (letter) {
    const m = mail(p);
    if (/var\(|light-dark\(|<script|display:\s*(?:flex|grid)|position:/.test(m)) no('mail', 'still holds something mail programs drop');
    if (Buffer.byteLength(m) > 100_000) no('mail', 'is over 100 KB; Gmail cuts a message at about 102 KB');
  }
  return bad;
}
/** Snippets live together on one page: a variable or a shared rule must mean the same in all of them. */
export function clash(all = load()) {
  const seen = new Map(), bad = [], same = (id, key, value) => {
    const was = seen.get(key);
    if (!was) seen.set(key, { id, value });
    else if (was.value !== value) bad.push({ id, at: 'shared', says: `${key} differs from the one in ${was.id}` });
  };
  for (const p of all.values()) {
    if (p.group.includes('mail')) continue;
    for (const [k, v] of Object.entries(variables(p.css.vars))) same(p.id, k, v);
    for (const m of (p.css.shared || '').matchAll(/^\/\* (\w[\w ]*) \*\/\n([\s\S]*?)(?=^\/\* \w[\w ]* \*\/\n|(?![\s\S]))/gm)) same(p.id, `the shared part "${m[1]}"`, m[2].trim());
  }
  return bad;
}

/* ── The proof ──────────────────────────────────────────────────────────── */

const VERBS = { focus: 1, tab: 0, 'back-tab': 0, type: 1, press: 1, paste: 1, click: 1, choose: 1, drop: 1, is: 1, wait: 1, fresh: 0, reload: 0, back: 0, forward: 0, go: 1, clear: 0, offline: 0, online: 0, size: 1, prints: 1 };
/** 'focus #a ; type 12 ; is x' → [{ verb, rest }]. */
export function steps(line) {
  return line.split(/\s;\s/).map((s) => {
    const [, verb, rest] = /^([a-z-]+)(?:\s+([\s\S]+))?$/.exec(s.trim()) || [];
    if (!(verb in VERBS)) throw usage(`"${s.trim().slice(0, 40)}" is not a step. Steps: ${Object.keys(VERBS).join(', ')}.`);
    if (VERBS[verb] && !rest) throw usage(`"${verb}" needs something after it.`);
    return { verb, rest: rest || '' };
  });
}

const KEYS = { Tab: 9, Enter: 13, Escape: 27, Space: 32, PageUp: 33, PageDown: 34, End: 35, Home: 36, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Backspace: 8, Delete: 46 },
  MODS = { Alt: 1, Control: 2, Meta: 4, Shift: 8 };

/** Put into every page before it runs. Self-contained, because its source is sent. */
function kit() {
  const shown = (e) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true,
    short = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 40);
  const hiddenText = (e) => {
    for (let x = e; x; x = x.parentElement) {
      const c = getComputedStyle(x); if (c.clipPath === 'inset(50%)' || Number(c.opacity) === 0) return true;
    }
    return false;
  };
  const S = globalThis.__sn = {
    $: (q) => document.querySelector(q), $$: (q) => [...document.querySelectorAll(q)], at: (q) => !!document.activeElement?.matches(q),
    text: (q) => { const e = document.querySelector(q); return (e && shown(e) ? e.innerText : '').replace(/\s+/g, ' ').trim(); },
    seen: (q) => {
      const e = document.querySelector(q);
      if (!e || !shown(e)) return false;
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    },
    /** Whether what this page stores arrives. A frame beside it hears of a change only when the browser has it. */
    stores: () => new Promise((yes) => {
      const f = document.createElement('iframe'), end = (r) => { f.remove(); yes(r); }; f.hidden = true; document.documentElement.append(f);
      f.contentWindow.addEventListener('storage', (e) => { if (e.key === '__sn') { if (e.newValue === null) end(true); else localStorage.removeItem('__sn'); } });
      setTimeout(() => end(false), 1500); try { localStorage.setItem('__sn', '1'); } catch { end(true); }
    }),
    wide: () => { const e = document.scrollingElement; return Math.max(0, e.scrollWidth - e.clientWidth); },
    /** Text that leaves the page, is cut by its box, or spills out of a painted one. */
    cut() {
      const out = new Set(), W = document.documentElement.clientWidth, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const el = n.parentElement;
        if (!n.data.trim() || /^(SCRIPT|STYLE|OPTION|TEMPLATE|TITLE|TEXTAREA)$/i.test(el.tagName) || el.ownerSVGElement || !shown(el) || hiddenText(el)) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        for (const q of r.getClientRects()) {
          if (q.width < 1) continue; let free = false, box = null;
          for (let a = el; a && a !== document.documentElement && !free; a = a.parentElement) {
            const c = getComputedStyle(a), b = a.getBoundingClientRect(); if (c.display === 'inline') continue;
            if (/auto|scroll/.test(c.overflowX + c.overflowY) && (a.scrollWidth > a.clientWidth + 1 || a.scrollHeight > a.clientHeight + 1)) { free = true; break; }
            if (/hidden|clip/.test(c.overflowX + c.overflowY) && (q.right > b.right + 2 || q.left < b.left - 2 || q.bottom > b.bottom + 4 || q.top < b.top - 4)) out.add(`"${short(n.data)}" is cut`);
            if (!box && (parseFloat(c.borderInlineStartWidth) > 0 || !/^rgba\(0, 0, 0, 0\)|^transparent|\/ 0\)$/.test(c.backgroundColor))) {
              box = a;
              if (q.right > b.right + 2 || q.left < b.left - 2 || q.bottom > b.bottom + 6) out.add(`"${short(n.data)}" spills out of its box`);
            }
            if (c.position === 'fixed') break;
          }
          if (!free && (q.right > W + 1 || q.left < -1)) out.add(`"${short(n.data)}" leaves the page`);
        }
      }
      return [...out];
    },
    /** With every colour variable set to one colour and every face to one name, whatever differs was written elsewhere. */
    strangers(vars) {
      const root = document.documentElement, was = root.getAttribute('style') || '', out = new Set(),
        cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), memo = new Map();
      cv.canvas.width = cv.canvas.height = 1;
      const still = new CSSStyleSheet(); still.replaceSync('*,*::before,*::after{transition:none!important;animation:none!important}');
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, still]; root.style.setProperty('--sn-font', 'Zzz');
      for (const [k, v] of Object.entries(vars)) if (/shade$/.test(k)) root.style.setProperty(k, 'none');
      else if (/face$|mono$/.test(k)) root.style.setProperty(k, 'Zzz');
      else if (/light-dark\(|#[0-9a-f]{3}|rgb\(|color-mix/i.test(v)) root.style.setProperty(k, 'rgb(40, 90, 160)');
      const ours = (css) => {
        if (!memo.has(css)) {
          cv.clearRect(0, 0, 1, 1); cv.fillStyle = css; cv.fillRect(0, 0, 1, 1);
          const d = cv.getImageData(0, 0, 1, 1).data;
          memo.set(css, d[3] < 60 || (Math.abs(d[0] - 40) < 6 && Math.abs(d[1] - 90) < 6 && Math.abs(d[2] - 160) < 6));
        }
        return memo.get(css);
      };
      for (const e of document.body.querySelectorAll('*')) {
        if (/^(SCRIPT|STYLE|TEMPLATE|OPTION|SOURCE|TRACK|BR)$/.test(e.tagName) || !shown(e)) continue;
        const c = getComputedStyle(e),
          who = e.tagName.toLowerCase() + (e.className?.baseVal ?? e.className ? `.${String(e.className?.baseVal ?? e.className).split(' ')[0]}` : ''),
          own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()),
          field = /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.tagName) && !/checkbox|radio|range|file/.test(e.type);
        const check = (what, v) => { if (!ours(v)) out.add(`${who}: ${what} ${v}`); };
        if (own || field) { check('text', c.color); if (!/^"?Zzz/.test(c.fontFamily)) out.add(`${who}: font ${c.fontFamily.slice(0, 30)}`); }
        check('background', c.backgroundColor);
        for (const s of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(c[`border${s}Width`]) > 0 && c[`border${s}Style`] !== 'none') check('border', c[`border${s}Color`]);
        if (/checkbox|radio|range/.test(e.type || '') && c.appearance !== 'none' && Number(c.opacity) > 0 && c.accentColor === 'auto') out.add(`${who}: ${e.type} without an accent colour`);
        if (e instanceof SVGElement && !(e instanceof SVGSVGElement) && e.getBoundingClientRect().width) {
          if (c.fill !== 'none') check('fill', c.fill); if (c.stroke !== 'none') check('stroke', c.stroke);
        }
      }
      root.setAttribute('style', was); document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== still); return [...out];
    },
    /** The edge of a field against what it sits on: 3:1 (WCAG 2.2, SC 1.4.11). */
    edges() {
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1;
      const px = (under, css) => {
        cv.fillStyle = under; cv.fillRect(0, 0, 1, 1); cv.fillStyle = css; cv.fillRect(0, 0, 1, 1); return cv.getImageData(0, 0, 1, 1).data;
      }, lum = (d) => {
        const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        return 0.2126 * f(d[0]) + 0.7152 * f(d[1]) + 0.0722 * f(d[2]);
      };
      const out = []; for (const e of document.querySelectorAll('input:not([type=checkbox],[type=radio],[type=range],[type=file]),select,textarea')) {
        if (!shown(e) || hiddenText(e)) continue;
        const c = getComputedStyle(e);
        let g = e.parentElement; while (g && /, 0\)$|^transparent/.test(getComputedStyle(g).backgroundColor)) g = g.parentElement;
        const ground = g ? getComputedStyle(g).backgroundColor : getComputedStyle(document.body).backgroundColor;
        if (!parseFloat(c.borderBottomWidth)) continue;
        const a = lum(px(ground, c.borderBottomColor)), b = lum(px(ground, ground)), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        if (r < 3) out.push(`the edge of ${e.name || e.id || e.type} is ${r.toFixed(1)}:1`);
      } return out;
    },
    moving: () => document.getAnimations().filter((a) => {
      if (a.playState !== 'running' || !a.effect?.getKeyframes) return false;
      const t = a.effect.getTiming(), k = a.effect.getKeyframes();
      return (Number(t.duration) > 20 && k.some((f) => ['transform', 'translate', 'scale', 'rotate', 'top', 'left', 'insetBlockStart', 'insetBlockEnd', 'height', 'width', 'blockSize'].some((p) => p in f))) || t.iterations === Infinity;
    }).map((a) => `${a.effect.target?.className || a.effect.target?.tagName}`),
    /** Where the keyboard is: can it be seen, and is anything on top of it? */
    here() {
      const e = document.activeElement; if (!e || e === document.body || e === document.documentElement) return null;
      const near = [e, ...(e.labels || []), e.parentElement, e.parentElement?.parentElement, e.nextElementSibling].filter(Boolean), ring = near.some((x) => {
        const c = getComputedStyle(x); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2;
      });
      let r = e.getBoundingClientRect();
      if ((r.width < 4 || Number(getComputedStyle(e).opacity) === 0) && e.labels?.[0]) r = e.labels[0].getBoundingClientRect();
      const x = Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width / 2, 60))),
        y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2)), top = document.elementFromPoint(x, y);
      const mine = top && (top === e || e.contains(top) || [...(e.labels || [])].some((l) => l.contains(top)) || near.slice(1, 3).some((n) => n.contains(top) && n !== document.body)),
        inside = r.bottom > 1 && r.top < innerHeight - 1;
      e.__n = (e.__n || 0) + 1;
      return { who: `${e.tagName.toLowerCase()} "${short(e.computedName || e.textContent || e.name || '')}"`, ring, clear: !!mine && inside, again: e.__n > 12 };
    },
    async files(list) {
      const d = new DataTransfer();
      for (const f of list) {
        const [name, size, type] = f.split(':');
        d.items.add(new File([new Uint8Array(Number(size) || 10)], name, { type: type || 'image/jpeg', lastModified: 0 }));
      }
      return d;
    },
  };
}

function connect(child) {
  const out = child.stdio[3], back = child.stdio[4], waiting = new Map(), ears = new Map(); let id = 0, rest = '';
  back.setEncoding('utf8');
  back.on('data', (d) => {
    rest += d;
    for (let i; (i = rest.indexOf('\0')) >= 0;) {
      const m = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1);
      if (m.id) {
        const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w?.no(fail(m.error.message, 'EMEASURE')); else w?.yes(m.result);
      } else ears.get(m.sessionId)?.(m.method, m.params);
    }
  });
  const end = () => { for (const w of waiting.values()) w.no(fail('The browser closed during the check.', 'EMEASURE')); waiting.clear(); };
  child.on('exit', end); child.on('error', end); out.on('error', () => {});
  return { ears, send: (method, params = {}, sessionId) => new Promise((yes, no) => {
    waiting.set(++id, { yes, no }); out.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`);
  }) };
}

async function open(cdp, url, { width, height, phone, keeps = false, again: twice = keeps }) {
  // Files on disk all share one storage, and two pages are proved at once: each gets a browser of its own to keep things in
  const { browserContextId } = await cdp.send('Target.createBrowserContext', {}),
    { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true, browserContextId }),
    { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => cdp.send(m, p, sessionId), errors = [], asked = []; let loaded = () => {};
  cdp.ears.set(sessionId, (method, p) => {
    if (method === 'Page.loadEventFired') loaded();
    if (method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description?.split('\n')[0] || p.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && /^(error|assert|warning)$/.test(p.type)) errors.push(p.args.map((a) => a.value ?? a.description).join(' '));
    // what cannot be reached after an "offline" step is the point of that step
    if (method === 'Log.entryAdded' && p.entry.level === 'error' && !/INTERNET_DISCONNECTED/.test(p.entry.text)) errors.push(p.entry.text);
    if (method === 'Network.requestWillBeSent' && p.type !== 'Document' && !/^(data|blob):/.test(p.request.url)) asked.push(p.request.url);
    if (method === 'Page.javascriptDialogOpening') {
      if (p.type !== 'beforeunload') errors.push(`opens a browser ${p.type}: "${p.message}"`);
      s('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
    }
  });
  await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Log.enable'), s('Network.enable'), s('Emulation.setFocusEmulationEnabled', { enabled: true }), s('Page.addScriptToEvaluateOnNewDocument', { source: `(${kit})();__sn.probe=${probe}` })]);
  const size = (w, h) => s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: phone });
  const media = (dark, more = '') => s('Emulation.setEmulatedMedia', { media: more, features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: phone ? 'reduce' : 'no-preference' }] });
  await size(width, height); if (phone) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await media(false);
  const run = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw fail(r.exceptionDetails.exception?.description?.split('\n')[0] || r.exceptionDetails.text, 'EMEASURE');
    return r.result.value;
  };
  const settled = async (act) => {
    const done = new Promise((r) => { loaded = r; }); await act(); await Promise.race([done, sleep(5000)]); loaded = () => {};
    await run('new Promise((r)=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))');
  };
  // About one load in a thousand on a busy machine, Chrome gives a page a storage that is not connected to anything: what it saves is gone at the next load. Such a page is loaded again (measured: 2,080 rounds, 4 found, nothing lost)
  // tried again by loading the same address again, never by going there a second time: that would put it twice into the history, and Back would lead to itself
  const alive = async (act) => { for (let i = 0; i < 5; i++) { await settled(i ? () => s('Page.reload') : act); if (!keeps || await run('__sn.stores()')) return; } };
  // a reload is only tried again where the page keeps things in storage shared with other tabs: one that takes what it kept in its own tab on loading would find nothing the second time
  const go = (to = url) => alive(() => s('Page.navigate', { url: to })), again = () => (twice ? alive(() => s('Page.reload')) : settled(() => s('Page.reload')));
  const press = async (name, times = 1) => {
    // Mod is the key a platform's shortcuts hang on: Command on a Mac, Control elsewhere. A page that listens for the one does not hear the other
    const bits = name.split('+'), key = bits.pop() || '+', mods = bits.reduce((n, m) => n | (MODS[m === 'Mod' ? (process.platform === 'darwin' ? 'Meta' : 'Control') : m] || 0), 0), one = [...key].length === 1,
      code = KEYS[key] ?? (/[a-z\d]/i.test(key) ? key.toUpperCase().codePointAt(0) : 0),
      chars = mods & 7 ? undefined : key === 'Enter' ? '\r' : key === 'Space' ? ' ' : one ? key : undefined;
    const what = { key: key === 'Space' ? ' ' : key, code: one ? (/[a-z]/i.test(key) ? `Key${key.toUpperCase()}` : /\d/.test(key) ? `Digit${key}` : '') : key, windowsVirtualKeyCode: code, modifiers: mods };
    for (let i = 0; i < times; i++) {
      await s('Input.dispatchKeyEvent', { type: chars ? 'keyDown' : 'rawKeyDown', ...what, ...(chars ? { text: chars } : {}) });
      await s('Input.dispatchKeyEvent', { type: 'keyUp', ...what });
    }
  };
  const shot = async (file) => writeFileSync(file, Buffer.from((await s('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  const online = (on = true) => s('Network.emulateNetworkConditions', { offline: !on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  return { s, run, go, again, press, size, media, online, settled, errors, asked, shot, close: () => {
    cdp.ears.delete(sessionId); return cdp.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
  } };
}

/** Plays one line of proof. Throws with the step that did not hold. */
async function play(page, line, seen) {
  const q = JSON.stringify, scope = '{$,$$,at,text,seen}=__sn';
  for (const { verb, rest } of steps(line)) {
    const wrong = (why) => fail(`${verb} ${rest}: ${why}`, 'EPROOF');
    if (verb === 'focus') {
      if (!await page.run(`(()=>{const e=document.querySelector(${q(rest)});if(!e)return false;e.focus();return document.activeElement===e})()`)) throw wrong('nothing there takes focus');
    } else if (verb === 'tab') await page.press('Tab', Number(rest) || 1);
    else if (verb === 'back-tab') await page.press('Shift+Tab', Number(rest) || 1);
    else if (verb === 'type') {
      for (const c of rest) await page.press(c === ' ' ? 'Space' : c);
    } else if (verb === 'press') {
      const [k, n] = rest.split(/\s+/); await page.press(k, Number(n) || 1);
    } else if (verb === 'paste') await page.run(`(()=>{const e=document.activeElement,d=new DataTransfer();d.setData('text/plain',${q(rest)});if(e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true})))document.execCommand('insertText',false,${q(rest)})})()`);
    else if (verb === 'click') {
      const r = await page.run(`(()=>{const e=document.querySelector(${q(rest)});if(!e)return null;e.scrollIntoView({block:'nearest',behavior:'instant'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);
      if (!r) throw wrong('nothing there');
      for (const type of ['mousePressed', 'mouseReleased']) await page.s('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', clickCount: 1 });
    } else if (verb === 'choose') {
      const [sel, ...f] = rest.split(' ');
      await page.run(`(async()=>{const e=document.querySelector(${q(sel)});e.files=(await __sn.files(${q(f)})).files;e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
    } else if (verb === 'drop') {
      const [sel, ...f] = rest.split(' ');
      await page.run(`(async()=>{const e=document.querySelector(${q(sel)}),d=await __sn.files(${q(f)});for(const t of['dragenter','dragover','drop'])e.dispatchEvent(new DragEvent(t,{dataTransfer:d,bubbles:true,cancelable:true}))})()`);
    } else if (verb === 'is') {
      let ok = false, note = '';
      for (const end = Date.now() + 5000; !ok && Date.now() < end;) {
        try { ok = await page.run(`(()=>{const ${scope};return !!(${rest})})()`); note = ''; } catch (e) { note = ` (${e.message})`; }
        if (!ok) await sleep(25);
      }
      if (!ok) throw wrong(`not so${note}`);
    } else if (verb === 'wait') await sleep(Math.min(2000, Number(rest) || 0)); else if (verb === 'fresh') await page.go();
    else if (verb === 'reload') await page.again();
    else if (verb === 'back') await page.run('history.back()').catch(() => {});
    else if (verb === 'forward') await page.run('history.forward()').catch(() => {});
    else if (verb === 'go') await page.go(await page.run(`new URL(${q(rest)},location.href).href`));
    else if (verb === 'clear') await page.run('localStorage.clear();sessionStorage.clear()');
    else if (verb === 'offline' || verb === 'online') await page.online(verb === 'online');
    else if (verb === 'size') {
      const [w, h] = rest.split('x').map(Number); await page.size(w, h || 800); await sleep(60);
    } else if (verb === 'prints') {
      const [, n, w] = /^(\d+) (\d+)$/.exec(rest) || [],
        pdf = Buffer.from((await page.s('Page.printToPDF', { preferCSSPageSize: true, printBackground: false })).data, 'base64').toString('latin1'),
        count = (pdf.match(/\/Type\s*\/Page\b/g) || []).length,
        mm = Math.round((Number(/\/MediaBox\s*\[\s*[\d.]+\s+[\d.]+\s+([\d.]+)/.exec(pdf)?.[1]) || 0) / 72 * 25.4);
      if (count !== Number(n) || Math.abs(mm - Number(w)) > 1) throw wrong(`printed ${count} page${count === 1 ? '' : 's'}, ${mm} mm wide`);
    }
    await seen?.(`${verb} ${rest}`);
  }
}

const NAMES = new Set(['button', 'link', 'textbox', 'searchbox', 'combobox', 'checkbox', 'radio', 'slider', 'spinbutton', 'switch', 'tab', 'menuitem', 'menuitemradio', 'menuitemcheckbox', 'listbox', 'menu', 'dialog', 'image', 'progressbar', 'radiogroup']);

async function prove(cdp, p, view, shots) {
  // A page that keeps things for a reload or for Back is proved from a local server at every width. Opened as a file, Chrome on a busy machine now and then
  // loses what a tab stored just before it left the page, and the proof then fails for a reason that is not the page's (seen about one run in three under load).
  const text0 = readFileSync(p.file, 'utf8'), keeps = /\b(?:local|session)Storage\b|history\.state\b/.test(text0);
  const found = new Set(), no = (at, says) => found.add(`${at}: ${says}`), phone = view.width < 600, host = phone || keeps ? await serve(p.file, async (req, res) => {
    if (req.url !== '/favicon.ico') return false; res.writeHead(204).end(); return true;
  }) : null, page = await open(cdp, host ? host.base + host.path : pathToFileURL(p.file).href, { ...view, phone, keeps, again: /\blocalStorage\b/.test(text0) });
  const look = async (when) => {
    const w = await page.run('__sn.wide()'); if (w > 0) no('sideways', `${w} px too wide ${when}`);
    const f = await page.run('(()=>{const y=scrollY,r=__sn.probe(window);scrollTo({top:y,behavior:"instant"});return{low:r.low.slice(0,3),small:phoneSmall(r),edges:__sn.edges()};function phoneSmall(r){return r.small24}})()');
    for (const l of f.low) no('contrast', `"${l.text}" is ${l.ratio}:1, ${l.color} on ${l.on} ${when}`);
    for (const e of f.edges) no('contrast', `${e} ${when}`);
    if (phone && f.small) no('targets', `${f.small} controls under 24 px ${when}`);
    for (const c of await page.run('__sn.cut()')) no('cut', `${c} ${when}`);
    const { nodes } = await page.s('Accessibility.getFullAXTree');
    for (const n of nodes) if (!n.ignored && NAMES.has(n.role?.value) && !n.name?.value?.trim()) no('names', `a ${n.role.value} has no name ${when}`);
  };
  try {
    await page.go();
    if (await page.run('localStorage.length+sessionStorage.length')) {
      await page.run('localStorage.clear();sessionStorage.clear()'); await page.go();
    }
    if (shots) {
      await page.shot(join(shots, `${p.id}-${view.width}.png`));
      if (phone) {
        await page.media(true); await sleep(200); await page.shot(join(shots, `${p.id}-dark.png`)); await page.media(false); await sleep(200);
      }
    }
    for (const [i, line] of shots ? p.pose.entries() : []) {
      await page.go(); await play(page, line); await sleep(250); await page.shot(join(shots, `${p.id}-${view.width}-pose${i + 1}.png`));
      await page.online();
    }
    if (shots) { await page.run('localStorage.clear();sessionStorage.clear()'); await page.go(); }
    await look('when it opens');
    await page.media(true); await sleep(60);
    for (const l of await page.run('(()=>{const r=__sn.probe(window);scrollTo({top:0,behavior:"instant"});return r.low.slice(0,3)})()')) no('contrast', `"${l.text}" is ${l.ratio}:1, ${l.color} on ${l.on} in the dark`);
    for (const e of await page.run('__sn.edges()')) no('contrast', `${e} in the dark`);
    await page.media(false);
    if (!p.group.includes('mail')) for (const x of (await page.run(`__sn.strangers(${JSON.stringify(variables(p.css.vars))})`)).slice(0, 5)) no('clothes', x);
    const frame = 'new Promise((r)=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))';
    for (const [name, on, off] of [['at twice the text size in a wide face', `(()=>{const s=document.documentElement.style;s.fontSize='200%';s.setProperty('--sn-font','${WIDE[0]}');s.setProperty('--sn-font-mono','${WIDE[1]}')})()`, "(()=>{const s=document.documentElement.style;s.fontSize='';s.removeProperty('--sn-font');s.removeProperty('--sn-font-mono')})()"], ['in right-to-left', "document.documentElement.dir='rtl'", "document.documentElement.dir='ltr'"]]) {
      await page.run(on); await page.run(frame);
      const w = await page.run('__sn.wide()');
      if (w > 0) no('sideways', `${w} px too wide ${name}`);
      for (const c of await page.run('__sn.cut()')) no('cut', `${c} ${name}`);
      if (shots && phone) await page.shot(join(shots, `${p.id}-${/twice/.test(name) ? 'large' : 'rtl'}.png`));
      await page.run(off);
    }
    await page.go();
    for (let i = 0; i < 40; i++) {
      await page.press('Tab'); await sleep(phone ? 0 : 5);
      const h = await page.run('__sn.here()');
      if (!h || h.again) break;
      if (!h.ring) no('focus', `nothing shows that ${h.who} has the keyboard`);
      if (!h.clear) {
        await sleep(250);
        const again = await page.run('__sn.here()');
        if (again && !again.clear) no('focus', `${h.who} is covered or off the screen when it has the keyboard`);
      }
    }
    const calm = phone ? async (step) => {
      for (const m of await page.run('__sn.moving()').catch(() => [])) no('motion', `${m} still moves for people who asked for less, after ${step.slice(0, 40)}`);
    } : null;
    let n = 0; for (const line of [...p.proof, ...(phone ? p.proofPhone : p.proofDesk)]) {
      await page.media(false); await page.size(view.width, view.height); await page.go(); n++;
      try {
        await play(page, line, calm);
      } catch (e) { if (shots) await page.shot(join(shots, `${p.id}-${view.width}-failed-${n}.png`)); no('keys', e.message); }
      await look(`after proof ${n}`); if (shots) await page.shot(join(shots, `${p.id}-${view.width}-${n}.png`)); await page.online();
    }
    for (const e of new Set(page.errors)) no('errors', e);
    for (const u of new Set(page.asked)) if (!u.endsWith('/favicon.ico')) no('network', `asked for ${u.slice(0, 80)}`);
  } catch (e) { no('page', e.message); } finally { await page.close(); host?.close(); }
  return [...found].map((f) => { const i = f.indexOf(': '); return { at: f.slice(0, i), says: `${f.slice(i + 2)} [${view.width}]` }; });
}

/** The widest faces people are likely to be shown: Linux falls back on DejaVu, and Verdana and Lucida Console are as wide. Text that fits in these fits in the rest. */
const WIDE = ['Verdana, DejaVu Sans, sans-serif', 'Lucida Console, DejaVu Sans Mono, Menlo, monospace'];
export const SIZES = Object.freeze([{ width: 320, height: 640 }, { width: 1280, height: 800 }]);
/** Proves snippets in a browser, two pages at a time. → [{ id, ms, faults: [{ at, says }] }]. Rejects with ENOBROWSER. */
export async function check(ids = [], { all = load(), sizes = SIZES, shots = null, onDone = null } = {}) {
  const list = ids.length ? ids.map((i) => snippet(i, all)) : [...all.values()],
    results = new Map(list.map((p) => [p.id, { id: p.id, ms: 0, faults: faults(p) }]));
  const browser = findBrowser();
  if (!browser) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser.', 'ENOBROWSER');
  if (shots) mkdirSync(shots, { recursive: true });
  const profile = mkdtempSync(join(tmpdir(), 'sn-snippet-')),
    child = spawn(browser.path, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars', '--disable-background-networking', '--force-color-profile=srgb', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  try {
    const cdp = connect(child), jobs = list.flatMap((p) => sizes.map((v) => ({ p, v }))), left = new Map(list.map((p) => [p.id, sizes.length]));
    const worker = async () => {
      for (let j; (j = jobs.shift());) {
        const t = Date.now(), bad = await prove(cdp, j.p, j.v, shots), r = results.get(j.p.id); r.ms += Date.now() - t; r.faults.push(...bad);
        left.set(j.p.id, left.get(j.p.id) - 1);
        if (!left.get(j.p.id)) onDone?.(r);
      }
    };
    await Promise.all([worker(), worker()]);
    cdp.send('Browser.close').catch(() => {}); await Promise.race([new Promise((r) => child.once('exit', r)), sleep(3000)]);
  } finally {
    child.kill(); for (let i = 0; i < 8; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); } }
  }
  return [...results.values()];
}

/* ---- command line ---- */
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const argv = process.argv.slice(2), json = argv.includes('--json'), VALUED = ['--group', '--part', '--to', '--set', '--shots'], take = (n) => {
    const i = argv.indexOf(n);
    if (i < 0) return null;
    if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw usage(`${n} needs a value.`);
    return argv[i + 1];
  };
  const words = argv.filter((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1])), say = (s) => console.log(s);
  try {
    const odd = argv.find((a, i) => a.startsWith('--') && ![...VALUED, '--json', '--help'].includes(a) && !VALUED.includes(argv[i - 1]));
    if (odd) throw usage(`${odd} is not an option of this command. Run it with no words to see them.`);
    const group = take('--group'), part = take('--part'), to = take('--to'), shots = take('--shots'), set = Object.fromEntries((take('--set') ? split(take('--set')) : []).map((x) => {
      const i = x.indexOf('=');
      if (i < 1) throw usage(`--set wants name=value, such as --set act=#0a5c44. "${x}" is not.`);
      return [x.slice(0, i).trim(), x.slice(i + 1).trim()];
    }));
    if (group && !GROUPS[group]) throw usage(`--group is ${Object.keys(GROUPS).join(', ')}.`);
    if (!words.length || argv.includes('--help')) {
      say(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim());
      process.exitCode = argv.includes('--help') ? 0 : 2;
    } else if (words[0] === 'list') {
      const all = [...load().values()].filter((p) => !group || p.group.includes(group));
      if (json) say(JSON.stringify(all.map((p) => ({ id: p.id, name: p.name, group: p.group, for: p.for })), null, 2));
      else say(`${all.map((p) => `  ${p.id.padEnd(12)} ${p.name.padEnd(37)} ${p.group.join(', ')}`).join('\n')}\n\n${all.length} snippets. One of them: sn snippet ${all[0]?.id}   By words: sn snippet find "paste a code"`);
    } else if (words[0] === 'find') {
      const wish = words.slice(1).join(' ');
      if (!wish.trim()) throw usage('Say what for: sn snippet find "sticky header"');
      const r = find(wish, { group });
      if (json) say(JSON.stringify(r, null, 2));
      else {
        const rows = (l) => l.map((x) => `  ${x.id.padEnd(12)} ${x.name}: ${x.why}`).join('\n');
        if (r.fits.length) say(`${rows(r.fits)}\n\nTake it: sn snippet ${r.fits[0].id}`);
        else say(`Nothing here fits "${wish}".${r.close.length && !r.elsewhere.length ? ` Nearest, and probably not it:\n${rows(r.close)}` : ''}`);
        if (r.elsewhere.length) say(`${r.fits.length ? '\n' : ''}Already in the library:\n${r.elsewhere.map((x) => `  ${x.file}: ${x.use}`).join('\n')}`);
      } process.exitCode = r.fits.length || r.elsewhere.length ? 0 : 1;
    } else if (words[0] === 'check') {
      const began = Date.now(),
        done = await check(words.slice(1), { shots: shots && resolve(shots), onDone: json ? null : (r) => say(r.faults.length ? `  no  ${r.id}\n${r.faults.map((f) => `        ${f.at}: ${f.says}`).join('\n')}` : `  ok  ${r.id}`) }),
        odds = words.length > 1 ? [] : clash(), bad = done.filter((r) => r.faults.length).length;
      if (json) say(JSON.stringify({ checked: done.length, faulty: bad, clash: odds, results: done }, null, 2));
      else say(`${odds.map((o) => `  no  ${o.id}: ${o.says}\n`).join('')}\n${done.length - bad} of ${done.length} hold at ${SIZES.map((s) => s.width).join(' and ')} px, in ${Math.round((Date.now() - began) / 1000)} s.`);
      process.exitCode = bad || odds.length ? 1 : 0;
    } else {
      const p = snippet(words.join('-'));
      if (part && !['head', 'html', 'css', 'js', 'text'].includes(part)) throw usage('--part is head, html, css, js or text.');
      if (to) {
        const files = write(p, to, { set }); say(json ? JSON.stringify({ wrote: files }) : `Wrote ${files.join('\n      ')}`);
      } else if (part) {
        const some = parts(p, { set }).filter((x) => x.part === part);
        if (!some.length) throw usage(`${p.id} has no ${part} part: it needs none.`);
        say(json ? JSON.stringify(some, null, 2) : some.map((x) => x.code).join('\n\n'));
      } else if (json) {
        const { source, css, js, html, head, plain, ...card } = p; say(JSON.stringify({ ...card, parts: parts(p, { set }) }, null, 2));
      } else say(text(p, { set }));
    }
  } catch (e) {
    if (!['EUSAGE', 'ENOBROWSER', 'EMEASURE'].includes(e.code)) throw e; console.error(e.message); process.exitCode = e.code === 'EUSAGE' ? 2 : 3;
  }
}
