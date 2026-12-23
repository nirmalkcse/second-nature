#!/usr/bin/env node
/**
 * second-nature · motion.mjs
 *
 * Chooses how something moves: 144 pieces of motion, 50 kinds of work, and curves made from meaning.
 *
 *   node motion.mjs find <words> [--cost low] [--family touch]     pieces that fit
 *   node motion.mjs for <kind of work>                             the lead piece, its support, tempo and budget
 *   node motion.mjs deal <kind of work> [--subject "…"] [--seed 1] a set to try, with a less expected lead
 *   node motion.mjs show <piece>                                   everything about one piece
 *   node motion.mjs ease [--ms 500] [--overshoot 6] [--anticipate 4]   a curve as CSS linear(), with its settling time
 *   node motion.mjs list                                           families and kinds of work
 *   --json prints data.
 *
 * Exports: PIECES, CASES, find, caseFor, deal, ease. Importing runs nothing.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { springFromBounce, springAt } from '../assets/physics.js';

const data = JSON.parse(readFileSync(new URL('../assets/motions.json', import.meta.url), 'utf8'));
export const PIECES = data.pieces, CASES = data.cases, FAMILIES = data.families;
const byId = new Map(PIECES.map((p) => [p.id, p]));
const words = (s) => String(s || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const stem = (w) => w.replace(/(?:ing|ies|es|s)$/, '').slice(0, 9);
const hit = (text, w) => words(text).some((t) => t === w || (stem(w).length > 2 && stem(t) === stem(w)) || (w.length > 4 && t.startsWith(w)));

/** Pieces that fit some words, best first. */
export function find(query, { cost = null, family = null, limit = 12 } = {}) {
  const q = words(query);
  return PIECES.filter((p) => (!cost || p.cost === cost) && (!family || p.family === family)).map((p) => ({ p, n: q.reduce((n, w) => n + (hit(`${p.id} ${p.name}`, w) ? 4 : 0) + (p.fits.some((f) => hit(f, w)) ? 3 : 0) + (hit(p.from, w) ? 2 : 0) + (hit(`${p.seen} ${p.how}`, w) ? 1 : 0), 0) }))
    .filter((x) => !q.length || x.n > 0).sort((a, b) => b.n - a.n).slice(0, limit).map((x) => x.p);
}

/** The kind of work that some words describe, or null. */
export function caseFor(query) {
  const q = words(query); let best = null, top = 0;
  for (const c of CASES) { const n = q.reduce((s, w) => s + (c.id === w ? 6 : 0) + (c.words.some((x) => x === w) ? 4 : c.words.some((x) => hit(x, w)) ? 2 : 0) + (hit(c.name, w) ? 1 : 0), 0); if (n > top) { top = n; best = c; } }
  return best;
}

const unknown = (q) => `No kind of work matches "${q}". Say what it is as well as whose: ${CASES.map((c) => c.id).join(', ')}.`;
const mix = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = (s) => [...String(s)].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);

/**
 * One lead, one handoff between places, one thing to handle and one way to wait. The lead is drawn from pieces
 * that fit but are not the one the table names, because that is the one everybody with this list would take.
 */
export function deal(kind, { subject = '', seed = 1 } = {}) {
  const c = caseFor(kind) || caseFor(subject); if (!c) throw new Error(unknown(kind));
  const random = mix(hash(`${c.id}|${subject}`) ^ Math.imul(seed, 2654435761)), pick = (list) => list[Math.floor(random() * list.length)];
  const fits = (p) => c.support.includes(p.id) || p.fits.some((f) => c.words.includes(f)), heavy = /\b(10|15|20|30|40|60) KB|video or CSS|vector/.test(c.budget);
  const light = (p) => !heavy || p.cost === 'low', taken = new Set([c.lead]);
  const from = (families, wide) => { const near = PIECES.filter((p) => families.includes(p.family) && !taken.has(p.id) && light(p) && fits(p)); const p = pick(near.length ? near : PIECES.filter((x) => families.includes(x.family) && !taken.has(x.id) && (wide || light(x)) && x.cost !== 'high')); taken.add(p.id); return p; };
  const lead = from(['object', 'light', 'nature', 'image', 'scroll', 'type', 'character', 'hand', 'data', 'arrive']);
  return { kind: c.id, name: c.name, subject, lead, handoff: from(['cut']), touch: from(['touch']), wait: from(['wait']), tempo: c.tempo, never: c.never, budget: c.budget, usual: byId.get(c.lead) };
}

/**
 * A curve from what it should feel like. `overshoot` and `anticipate` are percent of the distance.
 * Returns { css, ms, overshoot, peakAt }: `ms` is the full length, because a curve that swings needs longer to settle.
 */
export function ease({ ms = 500, overshoot = 0, anticipate = 0 } = {}) {
  if (!(ms >= 80 && ms <= 6000)) throw new Error('--ms is from 80 to 6000.'); if (!(overshoot >= 0 && overshoot <= 40)) throw new Error('--overshoot is from 0 to 40 percent.'); if (!(anticipate >= 0 && anticipate <= 30)) throw new Error('--anticipate is from 0 to 30 percent.');
  const o = overshoot / 100, zeta = o ? -Math.log(o) / Math.hypot(Math.PI, Math.log(o)) : 1, spring = springFromBounce(ms / 1000, 1 - zeta); // damped so that the first swing is exactly this much
  let end = 0; for (let t = 0; t < 12; t += 0.004) if (Math.abs(springAt(t, { spring }).value - 1) > 0.002) end = t;
  const dip = anticipate ? 0.22 * (ms / 1000) : 0, total = end + dip, a = anticipate / 100;
  const at = (t) => (t < dip ? -a * Math.sin((t / dip) * (Math.PI / 2)) ** 2 : -a + (1 + a) * springAt(t - dip, { spring }).value);
  const steps = Math.max(16, Math.min(48, Math.round(total * 40))), list = Array.from({ length: steps + 1 }, (_, i) => at((i / steps) * total)); list[0] = 0; list[steps] = 1;
  let peak = 0; list.forEach((v, i) => { if (v > list[peak]) peak = i; });
  return { css: `linear(${list.map((v) => String(Math.round(v * 1000) / 1000)).join(', ')})`, ms: Math.round(total * 1000), overshoot: Math.max(0, Math.round((list[peak] - 1) * 1000) / 10), peakAt: Math.round((peak / steps) * total * 1000) };
}

const line = (p) => `${p.id.padEnd(16)} ${p.name}. ${p.seen}.\n${' '.repeat(17)}${p.cost}, ${p.ours ? `assets/${p.ours.split('.')[0]}.js${p.ours.includes('.') ? ` ${p.ours.split('.')[1]}` : ''}` : 'no ready code'}, from ${p.from}`;
const full = (p) => `${p.name}  (${p.id}, ${p.cost})\n  seen     ${p.seen}\n  from     ${p.from}\n  how      ${p.how}\n  ours     ${p.ours ? `assets/${p.ours.replace('.', '.js  ')}${p.ours.includes('.') ? '' : '.js'}` : 'none'}\n  fits     ${p.fits.join(', ')}\n  without  ${p.still}`;

function main(argv) {
  const take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; }, i = argv.indexOf('--json'), json = i >= 0 && !!argv.splice(i, 1);
  const o = Object.fromEntries(['cost', 'family', 'subject', 'seed', 'ms', 'overshoot', 'anticipate'].map((k) => [k, take(k)])), [command, ...rest] = argv, q = rest.join(' ');
  const print = (d, t) => console.log(json ? JSON.stringify(d, null, 2) : t), num = (k, d) => { if (o[k] === undefined) return d; const n = Number(o[k]); if (!Number.isFinite(n)) throw new Error(`--${k} is a number.`); return n; };
  if (command === 'find') { if (o.family && !FAMILIES.some((f) => f.id === o.family)) throw new Error(`--family is ${FAMILIES.map((f) => f.id).join(', ')}.`); const l = find(q, o); print(l, l.length ? l.map(line).join('\n') : 'Nothing fits. Try the place, the material or the action.'); process.exitCode = l.length ? 0 : 1; }
  else if (command === 'for') { const c = caseFor(q); if (!c) throw new Error(unknown(q)); print({ ...c, lead: byId.get(c.lead), support: c.support.map((s) => byId.get(s)) }, `${c.name}\n  tempo      ${c.tempo}\n  leave out  ${c.never}\n  budget     ${c.budget}\n\nLead\n${line(byId.get(c.lead))}\n\nSupport\n${c.support.map((s) => line(byId.get(s))).join('\n')}`); }
  else if (command === 'deal') { const d = deal(q, { subject: o.subject, seed: num('seed', 1) }); print(d, `${d.name}${d.subject ? `: ${d.subject}` : ''}\n\nLEAD      ${line(d.lead)}\nHANDOFF   ${line(d.handoff)}\nTOUCH     ${line(d.touch)}\nWAIT      ${line(d.wait)}\n\n  tempo      ${d.tempo}\n  leave out  ${d.never}\n  budget     ${d.budget}\n  usual lead ${d.usual.name}: take it only for a reason\n\nName the thing in this subject that each one is. If one has no answer, deal again with --seed ${num('seed', 1) + 1}.`); }
  else if (command === 'show') { const p = byId.get(rest[0]); if (!p) throw new Error(`No piece "${rest[0] || ''}". Try: motion.mjs find ${rest[0] || 'paper'}`); print(p, full(p)); }
  else if (command === 'ease') { const e = ease({ ms: num('ms', 500), overshoot: num('overshoot', 0), anticipate: num('anticipate', 0) }); print(e, `transition: transform ${e.ms}ms ${e.css};\n\nPasses the end by ${e.overshoot}%, furthest at ${e.peakAt} ms.`); }
  else if (command === 'list') print({ families: FAMILIES, cases: CASES.map(({ id, name }) => ({ id, name })) }, `${FAMILIES.map((f) => `${f.id.padEnd(10)} ${f.name}. ${f.say}`).join('\n')}\n\n${CASES.map((c) => c.id).join(', ')}`);
  else { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(6, 13).map((l) => l.replace(/^ \* ?/, '')).join('\n')); process.exitCode = command ? 2 : 0; }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) { try { main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 2; } }
