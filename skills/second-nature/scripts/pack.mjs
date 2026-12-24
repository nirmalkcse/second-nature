#!/usr/bin/env node
/**
 * second-nature · pack.mjs
 *
 * One card for each part of design (logo, colour, icons, spacing …) and for each kind of work (poster, app, sign …):
 * what to decide and in what order, what to run, the few pages worth opening, what stops the work, what most people
 * miss, how skill shows, and how to tell whether it worked. A card is short on purpose: it replaces a reading list.
 *
 *   node pack.mjs list [--kind element|medium]     every card in a line
 *   node pack.mjs <id>                             the card
 *   node pack.mjs <id> --levels                    four levels of skill, each one something you can see
 *   node pack.mjs <id> --measure                   how to tell whether the finished thing works
 *   node pack.mjs <id> --all                       everything on it
 *   node pack.mjs new <id> [--kind medium]         a blank card of your own, in .second-nature/packs/
 *   node pack.mjs lint [file.json …]               check cards: ours, or the ones named
 *
 *   --dir <folder>   the project whose own cards join in (default: here)     --json   data
 *
 * Your own cards live in the project, in .second-nature/packs/<id>.json. A card with the id of one of ours replaces it,
 * so a studio can keep its own way of making a logo without forking anything. `sn start` reads them too.
 *
 * Exits: 0 ok, 1 lint found something, 2 not usable as asked.
 * Exports: SHAPE, load, card, list, faults, blank, closest. Importing runs nothing.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), SKILL = join(HERE, '..');
export const OWN = join(SKILL, 'assets', 'packs'), THEIRS = join('.second-nature', 'packs');
/** A card must be cheap to read: this many characters is about 600 tokens. */
export const ROOM = 2400;

/** What a card holds. [least, most] counts items; a number is the longest text allowed. */
export const SHAPE = Object.freeze({
  name: 40, for: 150, group: 24,
  words: [3, 40], decide: [3, 6], do: [2, 7], read: [0, 3], take: [0, 4], stops: [3, 6], misses: [3, 8], measures: [2, 4], with: [0, 5],
});
const HYPE = /\b(world[- ]class|stunning|seamless(?:ly)?|unlock|supercharge|elevate|effortless(?:ly)?|cutting[- ]edge|revolutionary|breathtaking|next[- ]level|game[- ]chang\w+|delve|leverage)\b/i;
const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });

const parse = (path) => { try { return JSON.parse(readFileSync(path, 'utf8')); } catch (e) { throw usage(`${path} is not valid JSON: ${e.message}`); } };
const folder = (path, own) => (existsSync(path) ? readdirSync(path).filter((f) => f.endsWith('.json')).sort().map((f) => ({ ...parse(join(path, f)), from: own ? 'second-nature' : join(path, f) })) : []);

let ours;
/** Every card, by id: ours, then the project's own on top. */
export function load({ dir = '.' } = {}) {
  ours ??= folder(OWN, true);
  const all = new Map(ours.map((p) => [p.id, p]));
  for (const p of folder(join(resolve(dir), THEIRS), false)) if (p.id) all.set(p.id, p);
  return all;
}

const steps = (a, b) => { // letters apart, for "did you mean"
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) for (let j = 1, last = row[0]++; j <= b.length; j++) { const was = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] !== b[j - 1])); last = was; }
  return row[b.length];
};
export function closest(word, packs, n = 3) {
  const w = word.toLowerCase();
  return [...packs.values()].map((p) => ({ id: p.id, off: Math.min(...[p.id, p.name.toLowerCase(), ...p.words].map((x, i) => { const long = Math.max(w.length, x.length); return Math.min(steps(w, x) / long, x.includes(w) || w.includes(x) ? 0.8 * (1 - Math.min(w.length, x.length) / long) + 0.1 : 1) + (i < 2 ? 0 : 0.02); })) })).filter((x) => x.off < 0.6).sort((a, b) => a.off - b.off).slice(0, n).map((x) => x.id);
}
/** One card by id, or by any of its words when only one card has that word. */
export function card(id, { dir = '.' } = {}) {
  const packs = load({ dir }), key = String(id).toLowerCase().trim();
  if (packs.has(key)) return packs.get(key);
  const by = [...packs.values()].filter((p) => p.name.toLowerCase() === key || p.words.includes(key));
  if (by.length === 1) return by[0];
  const near = by.length ? by.map((p) => p.id) : closest(key, packs);
  throw usage(`No card called "${id}".${near.length ? ` Did you mean ${near.join(', ')}?` : ''} \`sn pack list\` shows them all.`);
}
export const list = ({ kind = null, dir = '.' } = {}) => [...load({ dir }).values()].filter((p) => !kind || p.kind === kind).map(({ id, name, kind: k, group, for: what, from }) => ({ id, name, kind: k, group, for: what, from }));

const size = (file, root = SKILL) => { const p = join(root, file.split('#')[0]); return existsSync(p) && statSync(p).isFile() ? statSync(p).size : null; };
const kb = (n) => (n === null ? '' : ` (${Math.max(1, Math.round(n / 1024))} KB)`);

/** The card as text. part: 'card' (default), 'levels', 'measure' or 'all'. */
export function text(p, { part = 'card' } = {}) {
  const out = [`${p.name}: ${p.for}`];
  const say = (title, rows) => { if (rows.length) out.push('', title, ...rows.map((r) => `  ${r}`)); };
  if (part === 'card' || part === 'all') {
    say('Decide, in this order', p.decide.map((d, i) => `${i + 1}. ${d.ask} ${d.pick}`));
    say('Do', p.do.map((d) => (d.run ? `${d.run}${d.gives ? `   ${d.gives}` : ''}` : d.act)));
    say('Stops it', p.stops.map((s) => `${s.fault}${s.seen ? `   [${s.seen}]` : ''}`));
    say('Most people miss', (part === 'all' ? p.misses : p.misses.slice(0, 4)));
    say('Open only if stuck', p.read.map((r) => `${r.file}${kb(size(r.file))}: ${r.for}`));
    if (p.take.length) say('Start from', p.take);
  }
  if (part === 'levels' || part === 'all') say('Levels of skill: the highest one whose signs are all there', [1, 2, 3, 4].map((n) => `${n}. ${p.levels[n]}`));
  if (part === 'measure' || part === 'all') say('Did it work?', p.measures.map((m) => `${m.what}. How: ${m.how} Good: ${m.good} [${m.grade}]`));
  if (part === 'card') out.push('', `More: sn pack ${p.id} --levels | --measure | --all${p.with.length ? `   Goes with: ${p.with.join(', ')}` : ''}`);
  return out.join('\n');
}

/** What is wrong with a card, as { at, says }. known: names of `sn` commands that exist; root: where its files are looked for. */
export function faults(p, { known = null, root = SKILL, ids = null, room = ROOM } = {}) {
  const bad = [], no = (at, says) => bad.push({ at, says });
  if (!p || typeof p !== 'object' || Array.isArray(p)) return [{ at: 'card', says: 'is not an object' }];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) no('id', 'must be lower-case words joined by hyphens');
  if (!['element', 'medium'].includes(p.kind)) no('kind', 'must be "element" (a part of design) or "medium" (a kind of work)');
  if (!['in', 'out'].includes(p.lane)) no('lane', 'must be "in" (fits what exists) or "out" (has a face of its own)');
  for (const [key, rule] of Object.entries(SHAPE)) {
    const v = p[key];
    if (typeof rule === 'number') { if (typeof v !== 'string' || !v.trim()) no(key, 'is missing'); else if (v.length > rule) no(key, `is ${v.length} characters; ${rule} is the most`); } else if (!Array.isArray(v)) no(key, 'must be a list'); else if (v.length < rule[0] || v.length > rule[1]) no(key, `has ${v.length} items; between ${rule[0]} and ${rule[1]} are allowed`);
  }
  const rows = (key, need) => { for (const [i, r] of (Array.isArray(p[key]) ? p[key] : []).entries()) for (const n of need) if (typeof r?.[n] !== 'string' || !r[n].trim()) no(`${key}[${i}]`, `needs "${n}"`); };
  rows('decide', ['ask', 'pick', 'why']); rows('read', ['file', 'for']); rows('stops', ['fault', 'seen']); rows('measures', ['what', 'how', 'good', 'grade']);
  for (const [i, d] of (Array.isArray(p.do) ? p.do : []).entries()) if (!d?.run && !d?.act) no(`do[${i}]`, 'needs "run" (a command) or "act" (something done by hand)');
  for (const n of [1, 2, 3, 4]) if (typeof p.levels?.[n] !== 'string' || p.levels[n].length < 20) no(`levels.${n}`, 'needs a sign that can be seen in the work');
  for (const [i, m] of (Array.isArray(p.measures) ? p.measures : []).entries()) if (m?.grade && !/^([A-D]|convention|estimate|unverified)$/.test(m.grade)) no(`measures[${i}].grade`, 'must be A, B, C, D, convention, estimate or unverified');
  if (bad.length) return bad;
  for (const w of p.words) if (w !== w.toLowerCase()) no('words', `"${w}" must be lower case`);
  for (const f of [...p.read.map((r) => r.file), ...p.take]) if (size(f, root) === null && !existsSync(join(root, f))) no('files', `${f} does not exist`);
  const said = JSON.stringify([p.for, p.decide, p.do, p.stops, p.misses, p.levels, p.measures, p.read.map((r) => r.for)]);
  if (/\u2014/.test(said)) no('words', 'uses an em dash'); const h = HYPE.exec(said); if (h) no('words', `"${h[0]}" says nothing: use a word that can be checked`);
  if (known) for (const m of said.matchAll(/\bsn ([a-z][a-z-]+)/g)) if (!known.has(m[1])) no('commands', `sn ${m[1]} is not a command`);
  if (ids) for (const w of p.with) if (!ids.has(w)) no('with', `${w} is not a card`);
  const long = text(p).length; if (long > room) no('length', `the card prints ${long} characters; ${room} is the most`);
  return bad;
}

export const blank = (id, kind = 'element') => ({
  id, name: id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()), kind, group: 'ours', lane: kind === 'medium' ? 'out' : 'in',
  for: 'What good looks like, in one sentence that could be false.', words: [id.replace(/-/g, ' '), 'another way to say it', 'a third'],
  decide: [1, 2, 3].map((n) => ({ ask: `Question ${n}?`, pick: 'The default, and when to leave it.', why: 'The reason.' })),
  do: [{ run: 'sn look file.html', gives: 'what it gives' }, { act: 'Something done by hand.' }],
  read: [], take: [], stops: [1, 2, 3].map((n) => ({ fault: `A fault that stops the work (${n}).`, seen: 'how it is seen' })), misses: ['One thing most people miss.', 'A second.', 'A third.'],
  levels: { 1: 'What a beginner’s work shows, as a sign you can see.', 2: 'What sound work shows, as a sign you can see.', 3: 'What strong work shows, as a sign you can see.', 4: 'What the best work shows, as a sign you can see.' },
  measures: [1, 2].map((n) => ({ what: `What to measure (${n})`, how: 'How, with how many people.', good: 'The figure that means yes.', grade: 'estimate' })), with: [],
});

/* ---- command line ---- */
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const argv = process.argv.slice(2), json = argv.includes('--json'), take = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const words = argv.filter((a, i) => !a.startsWith('--') && !['--dir', '--kind'].includes(argv[i - 1])), dir = take('--dir') || '.', kind = take('--kind');
  try {
    const odd = argv.find((a) => a.startsWith('--') && !['--json', '--dir', '--kind', '--levels', '--measure', '--all', '--help'].includes(a)); if (odd) throw usage(`${odd} is not an option of this command.`);
    if (!words.length || argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = argv.includes('--help') ? 0 : 2; } else if (words[0] === 'list') {
      if (kind && !['element', 'medium'].includes(kind)) throw usage('--kind is element or medium.');
      const all = list({ kind, dir }); if (json) console.log(JSON.stringify(all, null, 2)); else for (const k of ['medium', 'element']) { const some = all.filter((p) => p.kind === k); if (some.length) console.log(`${k === 'medium' ? 'Kinds of work' : 'Parts of design'}\n${some.map((p) => `  ${p.id.padEnd(16)} ${p.for}${p.from === 'second-nature' ? '' : '   (yours)'}`).join('\n')}\n`); }
    } else if (words[0] === 'new') {
      if (!words[1]) throw usage('Name the card: sn pack new embroidery'); const p = blank(words[1].toLowerCase(), kind || 'element'), file = join(resolve(dir), THEIRS, `${p.id}.json`), wrong = faults(p).find((f) => f.at === 'id' || f.at === 'kind'); if (wrong) throw usage(`${wrong.at} ${wrong.says}.`);
      if (existsSync(file)) throw usage(`${file} is already there. Edit it, or choose another name.`);
      mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, `${JSON.stringify(p, null, 2)}\n`); console.log(json ? JSON.stringify({ wrote: file }) : `Wrote ${file}. Fill it in, then: sn pack lint ${file}`);
    } else if (words[0] === 'lint') {
      const all = load({ dir }), named = words.slice(1), some = named.length ? named.map((f) => { if (!existsSync(f)) throw usage(`No such file: ${f}`); return { ...parse(f), from: f }; }) : [...all.values()];
      const found = some.flatMap((p) => faults(p, { ids: new Set([...all.keys(), p.id]), root: p.from === 'second-nature' ? SKILL : resolve(dir) }).map((f) => ({ card: p.id || p.from, ...f })));
      console.log(json ? JSON.stringify({ cards: some.length, found }, null, 2) : `${found.map((f) => `${f.card}: ${f.at} ${f.says}`).join('\n')}${found.length ? '\n' : ''}${some.length} card${some.length === 1 ? '' : 's'} read, ${found.length || 'nothing'} to fix.`); process.exitCode = found.length ? 1 : 0;
    } else {
      const p = card(words.join(' '), { dir }), part = argv.includes('--all') ? 'all' : argv.includes('--levels') ? 'levels' : argv.includes('--measure') ? 'measure' : 'card';
      console.log(json ? JSON.stringify(p, null, 2) : text(p, { part }));
    }
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
