#!/usr/bin/env node
/**
 * second-nature · lock.mjs
 *
 * Once a design is chosen, writes down what was decided, and later says where a page has drifted.
 * Read from the drawn page, so it holds for any stack.
 *
 *   node lock.mjs write <page> [--concept "…"] [--density calm|working|dense] [--never "a; b"] [--out DESIGN.md]
 *   node lock.mjs check <page> [<page> …] [--from DESIGN.md] [--json]
 *
 * write keeps everything else in DESIGN.md and replaces only its own block. check exits 1 on drift.
 *
 * Exports: decide(measured), drift(lock, measured), readLock(text), writeLock(text, lock).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { difference } from '../assets/color.js';
import { measure } from './browser.mjs';
import { marks } from './distinct.mjs';

const OPEN = '<!-- second-nature:lock -->', CLOSE = '<!-- /second-nature:lock -->';
const DENSITY = { calm: 'one idea per screen', working: 'tools with room to think', dense: 'tables, panes, command bars' };
/** Two colours this close are one colour written twice; anything further off is a second colour, however alike it looks. */
const SAME = 0.5;
const views = (m) => m.views.map((v) => v.facts);
const colours = (f) => [...f.grounds.filter(([k]) => k.startsWith('#')), ...f.inks.filter(([, n]) => n >= 0.005)];

/** The decisions a page makes: colours by use, faces, text sizes, corners, typical choices it avoided. */
export function decide(m) {
  const fs = views(m); const set = (list) => [...new Set(list)];
  const near = []; for (const [hex, share] of fs.flatMap(colours).sort((a, b) => b[1] - a[1])) if (!near.some((n) => difference(n, hex) < SAME)) near.push(hex);
  return {
    colours: near.slice(0, 24), faces: set(fs.flatMap((f) => Object.keys(f.families))),
    sizes: set(fs.flatMap((f) => Object.keys(f.sizes).map(Number))).sort((a, b) => a - b), corners: set(fs.flatMap((f) => Object.keys(f.radii))),
    typical: marks(fs[0], fs.at(-1)).map((x) => x.id), stand: Object.fromEntries(fs.flatMap((f) => Object.entries(f.drawn || {}).filter(([asked, seen]) => asked !== seen))),
  };
}

/** What a page uses that was never decided: [{ what, value, nearest }]. */
export function drift(lock, m) {
  const now = decide(m), out = [];
  for (const c of now.colours) { const [n, d] = lock.colours.map((l) => [l, difference(l, c)]).sort((a, b) => a[1] - b[1])[0] || [null, 99]; if (d > SAME) out.push({ what: 'colour', value: c, nearest: n }); }
  for (const f of now.faces) if (!lock.faces.includes(f)) out.push({ what: 'face', value: f, nearest: lock.faces[0] });
  for (const [asked, seen] of Object.entries(now.stand)) if (lock.faces.includes(asked) && lock.stand && lock.stand[asked] !== seen) out.push({ what: 'face not there', value: `${asked}, drawn in ${seen}`, nearest: lock.stand[asked] || asked });
  for (const s of now.sizes) { const n = [...lock.sizes].sort((a, b) => Math.abs(a - s) - Math.abs(b - s))[0]; if (Math.abs(n - s) > 0.6) out.push({ what: 'text size', value: `${s} px`, nearest: `${n} px` }); }
  for (const r of now.corners) if (!lock.corners.includes(r)) out.push({ what: 'corner', value: r, nearest: lock.corners.join(', ') || 'square' });
  for (const t of now.typical) if (!lock.typical.includes(t)) out.push({ what: 'typical choice', value: t, nearest: null });
  return out;
}

export function readLock(text) {
  const a = text.indexOf(OPEN), b = text.indexOf(CLOSE); if (a < 0 || b < a) return null;
  const j = text.slice(a, b).match(/```json\n([\s\S]*?)\n```/); return j ? JSON.parse(j[1]) : null;
}

/** DESIGN.md with this lock in it. Everything outside the block is left as it was. */
export function writeLock(text, lock) {
  const block = [OPEN, '## Decided', '', ...(lock.concept ? [`**The idea.** ${lock.concept}`, ''] : []), ...(lock.density ? [`**Density.** ${lock.density}: ${DENSITY[lock.density]}.`, ''] : []),
    `- Colours: ${lock.colours.join(' ')}`, `- Faces: ${lock.faces.map((f) => (lock.stand?.[f] ? `${f} (not on this machine: drawn in ${lock.stand[f]})` : f)).join(', ')}`, `- Text sizes: ${lock.sizes.join(', ')} px`, `- Corners: ${lock.corners.join(', ') || 'square'}`,
    ...(lock.never?.length ? [`- Never here: ${lock.never.join('; ')}`] : []), '', 'New work uses these. A new value is a decision: make it on purpose, then run `lock write` again.', '', '```json', JSON.stringify(lock), '```', CLOSE].join('\n');
  const a = text.indexOf(OPEN), b = text.indexOf(CLOSE);
  return a >= 0 && b > a ? text.slice(0, a) + block + text.slice(b + CLOSE.length) : `${text.trim() || '# Design'}\n\n${block}\n`;
}

async function main(argv) {
  const take = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : d; };
  const json = argv.includes('--json') && !!argv.splice(argv.indexOf('--json'), 1);
  const concept = take('concept'), density = take('density'), never = take('never'), out = take('out', 'DESIGN.md'), from = take('from', 'DESIGN.md');
  const [command, ...pages] = argv;
  if (command === 'write' && pages.length === 1) {
    if (density && !DENSITY[density]) throw new Error(`--density is ${Object.keys(DENSITY).join(', ')}.`);
    const old = existsSync(out) ? readFileSync(out, 'utf8') : '', was = readLock(old) || {};
    const lock = { ...decide(await measure(pages[0])), concept: concept ?? was.concept, density: density ?? was.density, never: never ? never.split(';').map((s) => s.trim()).filter(Boolean) : was.never };
    writeFileSync(out, writeLock(old, lock)); console.log(json ? JSON.stringify(lock, null, 2) : `wrote ${out}: ${lock.colours.length} colours, ${lock.faces.length} faces, ${lock.sizes.length} text sizes, ${lock.corners.length} corners`);
  } else if (command === 'check' && pages.length) {
    const lock = existsSync(from) && readLock(readFileSync(from, 'utf8')); if (!lock) throw new Error(`No decisions in ${from}. Run lock write on the chosen page first.`);
    const all = []; for (const p of pages) all.push({ page: p, drift: drift(lock, await measure(p)) });
    console.log(json ? JSON.stringify(all, null, 2) : all.map((a) => [`${a.page}: ${a.drift.length ? `${a.drift.length} not decided` : 'holds'}`, ...a.drift.map((d) => `  ${d.what.padEnd(14)} ${d.value}${d.nearest ? `   nearest decided: ${d.nearest}` : ''}`)].join('\n')).join('\n'));
    process.exitCode = all.some((a) => a.drift.length) ? 1 : 0;
  } else { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(7, 9).map((l) => l.replace(/^ \* ?/, '')).join('\n')); process.exitCode = command ? 2 : 0; }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; });
