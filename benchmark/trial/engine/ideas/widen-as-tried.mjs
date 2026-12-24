#!/usr/bin/env node
/**
 * second-nature · widen.mjs
 *
 * Gets ideas past the first one that comes to mind. A model asked for one idea gives the likeliest,
 * so ask for five with the chance of each, throw away the likely ones, and let a script draw.
 *
 *   node widen.mjs truths --subject "…"                    the wording for twelve true things, to be written first
 *   node widen.mjs hands <truths.json> [--n 3] [--seed 7]  deals what each idea must be made from: two of them and a way of looking
 *   node widen.mjs ask <what> --subject "…" [--k 5]        the wording to answer (concept, headline, picture, form …)
 *   node widen.mjs draw <ideas.json> [--n 1] [--cap 0.1] [--seed 7] [--first] [--save]
 *   node widen.mjs worn                                    first and second defaults, by name
 *   --json prints data.
 *
 * ideas.json: [{ "idea": "…", "from": "what in the subject it comes from", "chance": 0.04 }]
 * draw drops an idea that is too likely, worn, tied to nothing in the subject, too close to another, or
 * already turned down here. It also holds back the idea that came first, whatever chance it was given: in our
 * own trial two designers working apart reached the same first idea, which one of them had put at 0.03.
 * --first lets it into the draw. Exit 1 when nothing is left: ask again.
 *
 * Which to use: `ask`. In our trial of 24 December 2026 five makers used each way on three subjects. With `ask`, 6 of 30 pairs of makers met
 * on the same idea; with `hands`, 2 of 30. But a blind reader gave the ideas from `ask` 3.9 of 5 and those from `hands` 2.9. Deal hands when a
 * list came out tame, or when it must on no account look like somebody else's, and expect to throw most of them away. The chances written
 * beside ideas are worth little: a poster that one maker had put at 0.06 was the one the other maker made.
 *
 * Verbalized Sampling (Zhang et al. 2025) measured 1.6 to 2.1 times the variety this way, in writing.
 * Nobody has measured it on visual design; the chances are the model's guesses, useful for order only.
 *
 * Exports: WORN, WAYS, prompt, truths, hands, draw. Importing runs nothing.
 */
import { existsSync, readFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { read, record } from './learn.mjs';

/** Looks reached for by reflex: the first default, and the fashionable escape from it. */
export const WORN = Object.freeze([
  ['purple or blue gradient', 1, /\b(purple|violet|indigo|blue)[ -]?(to|and|\/|,)?[ -]?(purple|violet|indigo|blue|pink)?\s*gradient|aurora|mesh gradient/i],
  ['three equal cards', 1, /three (equal )?(feature )?(cards|columns)|3[- ]col/i],
  ['glass panels', 1, /glassmorph|frosted glass|glass (card|panel)/i],
  ['floating dashboard picture', 1, /(floating|tilted|angled) (dashboard|screenshot|mockup|laptop|phone)/i],
  ['centred headline with two buttons', 1, /cent(er|re)d (headline|hero)|two buttons/i],
  ['cream paper, serif, terracotta', 2, /(cream|beige|ivory|off-?white|warm paper).{0,60}(serif|terracotta|rust|clay)|terracotta/i],
  ['black with one neon colour', 2, /(near-?black|black|dark).{0,40}(neon|acid|lime|electric)|terminal (look|green|aesthetic)/i],
  ['Swiss grid as a costume', 2, /\bswiss\b|international style|helvetica (grid|poster)/i],
  ['editorial or magazine as a costume', 2, /\beditorial\b|magazine[- ](style|like|layout)|broadsheet/i],
  ['brutalism as a costume', 2, /brutalis/i],
  ['bento grid', 2, /\bbento\b/i],
  ['film grain over everything', 2, /film grain|grain(y)? (overlay|texture)|noise texture/i],
  ['tiny mono capitals', 2, /mono(space)? (caps|capitals|label|eyebrow)|coordinates in the corner/i],
  ['blueprint or specification sheet', 2, /blueprint|spec(ification)? sheet|technical drawing/i],
  ['one italic serif word', 2, /(one|single) italic|italic (serif )?(word|accent)/i],
].map(([name, order, test]) => Object.freeze({ name, order, test })));

/** The wording to answer. Five at a time: with more, quality falls (Zhang et al. 2025, section 4.1). */
export function prompt(what, { subject, k = 5, cap = 0.1 } = {}) {
  if (!subject) throw new Error('ask needs --subject: what this is for, with one true detail.');
  return [`Subject: ${subject}`, '',
    `Write ${k} possible answers for the ${what}. For each, give the chance (0 to 1) that another good designer with this brief would arrive at it.`,
    `Only answers with a chance under ${cap}. Sample from the edges of what is possible, not from the middle.`,
    'Each must come from something true about this subject that you can point at: an object, a tool, a place, a habit, a word its people use, a mark it leaves.',
    'Write them down in the order they come to you. The first to arrive is the one others reach too, whatever chance you give it.',
    'Say what someone would see, in one sentence. No style names: "Swiss", "editorial" and "brutalist" are costumes, not ideas.', '',
    'Save as JSON: [{ "idea": "what is seen", "from": "the true thing it comes from", "chance": 0.04 }]', 'Then: node widen.mjs draw ideas.json'].join('\n');
}

/** Ways of looking. Each says what is done to a thing, and none of them names a style. */
export const WAYS = Object.freeze(['shown by what is missing', 'at its true size', 'seen from straight above', 'seen from inside it', 'the moment before', 'the moment after, by the traces that are left', 'one whole day, from one edge to the other', 'in the order of how often it happens', 'as the list of what can go wrong', 'by the hand that holds it', 'the same thing repeated until the repeating says something', 'cut in half', 'by its shadow or its reflection', 'as what people really say, word for word', 'by weight: what is heavy lies low', 'from the farthest to the nearest', 'as something that can be folded, torn or turned over', 'as a measure: the thing itself is the scale', 'in the words of somebody who does not like it', 'by its sound, made visible', 'as a way with stops on it', 'as the label, ticket or tag that belongs to it', 'worn by use: what a hundred hands have done to it', 'as its own instructions', 'through a hole, a window or a frame', 'by who has it now, and who had it before']);

/** The wording for the true things, which come before any idea. */
export function truths({ subject } = {}) {
  if (!subject) throw new Error('truths needs --subject: what this is for.');
  return [`Subject: ${subject}`, '', 'Write twelve true things about it, before any idea. Each one a thing somebody could point at or hear: an object, a tool, a part of the place, an hour, a habit, a mark that is left, a word its people use, something that annoys them.', 'Small and exact beats large and fine: "the bucket that catches the drip", not "community". No feelings, no styles, no ideas for a design. Go on past the first six, which everybody writes.', '', 'Save as JSON, a plain list: ["…", "…"]', 'Then: node widen.mjs hands truths.json'].join('\n');
}
const dice = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/**
 * Deals `n` hands: { from: [a, b], way }. Chance comes in before there is an idea, because a list of ideas is the same list in every head
 * that made it. No thing and no way is dealt twice while there are others. Without a seed every deal is another one.
 */
export function hands(list, { n = 3, one = false, seed = randomInt(1, 2 ** 31) } = {}) {
  const all = [...new Set((Array.isArray(list) ? list : []).map((t) => String(t?.thing ?? t ?? '').trim()).filter((t) => t.length > 3))]; if (all.length < 6) throw new Error(`Expected a list of at least six true things; ${all.length} can be used. Twelve are better: with few, everybody holds the same hand.`);
  const roll = dice(seed), mix = (l) => { const out = [...l]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; }; let things = [], ways = []; const next = () => { if (!things.length) things = mix(all); return things.pop(); };
  return { seed, hands: Array.from({ length: n }, () => { const a = next(); if (one) return { from: [a], way: null }; let b = next(); while (b === a) b = next(); if (!ways.length) ways = mix(WAYS); return { from: [a, b], way: ways.pop() }; }) };
}

const tokens = (s) => new Set(String(s).toLowerCase().match(/\p{L}{4,}/gu) || []);
const alike = (a, b) => { const x = tokens(a), y = tokens(b); if (!x.size || !y.size) return 0; let n = 0; for (const t of x) if (y.has(t)) n++; return n / Math.min(x.size, y.size); };

/**
 * Drop what fails, then draw `n` of the rest. Draws are weighted by chance but flattened (power 1/2), so the
 * unlikely ones have a real turn. The first idea in the list is held back as a spare unless `first` is set.
 * Returns { drawn, spare, dropped: [{ idea, because }], first }.
 */
export function draw(ideas, { n = 1, cap = 0.1, seed = 1, past = [], first = false } = {}) {
  if (!Array.isArray(ideas) || !ideas.length) throw new Error('Expected a list of { idea, from, chance }.');
  const dropped = [], left = [];
  for (const i of ideas) {
    const chance = Number(i.chance), worn = WORN.find((w) => w.test.test(i.idea || ''));
    const twin = left.find((x) => alike(x.idea, i.idea) > 0.6), before = past.find((p) => alike(p, i.idea) > 0.6);
    const because = !i.idea ? 'empty' : !(chance >= 0 && chance <= 1) ? 'no chance given' : chance > cap ? `likely (${chance}): others will make it`
      : worn ? `worn: ${worn.name}` : !i.from || String(i.from).trim().length < 4 ? 'comes from nothing in the subject' : twin ? 'too close to another' : before ? 'turned down here before' : null;
    if (because) dropped.push({ idea: i.idea || '', because }); else left.push({ ...i, chance });
  }
  const random = dice(seed);
  const held = !first && left.length > n && left[0].idea === ideas[0].idea ? left.shift() : null;
  const pool = [...left], drawn = [];
  while (drawn.length < n && pool.length) {
    const w = pool.map((i) => Math.sqrt(Math.max(i.chance, 0.005))); let r = random() * w.reduce((x, y) => x + y, 0), k = 0;
    while (k < pool.length - 1 && (r -= w[k]) > 0) k++;
    drawn.push(pool.splice(k, 1)[0]);
  }
  return { drawn, spare: held ? [...pool, held] : pool, dropped, first: held ? held.idea : null };
}

function main(argv) {
  const take = (name, d) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv.splice(i, 2)[1] : d; };
  const has = (name) => { const i = argv.indexOf(`--${name}`); if (i < 0) return false; argv.splice(i, 1); return true; };
  const json = has('json'), save = has('save'), first = has('first'), one = has('one'), subject = take('subject'), k = Number(take('k', 5)), many = take('n'), n = Number(many ?? 1), argvN = Number(many ?? 3), cap = Number(take('cap', 0.1)), given = take('seed'), seed = Number(given ?? randomInt(1, 2 ** 31)); // one fixed seed draws the same place in everybody's list
  const [command, ...rest] = argv; const print = (d, t) => console.log(json ? JSON.stringify(d, null, 2) : t);
  if (command === 'ask') { const t = prompt(rest.join(' ') || 'concept', { subject, k, cap }); print({ prompt: t }, t); }
  else if (command === 'truths') { const t = truths({ subject }); print({ prompt: t }, t); }
  else if (command === 'hands') {
    if (!rest[0] || !existsSync(rest[0])) throw new Error(`No such file: ${rest[0] || 'truths.json'}`); const h = hands(JSON.parse(readFileSync(rest[0], 'utf8')), { n: argvN, one, ...(given === undefined ? {} : { seed: Number(given) }) }); if (save) record({ kind: 'deal', seed: h.seed, hands: h.hands }, { create: true });
    print(h, [...h.hands.map((x, i) => `${'ABCDEFGH'[i] || i + 1}  ${[...x.from, x.way].filter(Boolean).join('\n   ')}`), '', ...(one ? ['For each one idea, the simplest that this one thing gives: one picture, one meaning, understood in a second by somebody who passes. Say what they would see, in one sentence.', 'Add nothing to it to make it clever. If a thing gives nothing, say so and let it go.'] : ['For each hand one idea that needs all three of its lines; with one of them gone it falls apart. Say what somebody would see, in one sentence.', 'Strange is good, forced is not: look for the place where the two things really touch.']), 'Then make one rough of each and choose by looking.', `Dealt with --seed ${h.seed}.`].join('\n'));
  } else if (command === 'worn') print(WORN.map(({ name, order }) => ({ name, order })), WORN.map((w) => `${w.order === 1 ? 'first default ' : 'second default'}  ${w.name}`).join('\n'));
  else if (command === 'draw') {
    if (!rest[0] || !existsSync(rest[0])) throw new Error(`No such file: ${rest[0] || 'ideas.json'}`);
    const past = read().filter((e) => e.kind === 'dropped' && e.said).map((e) => e.said);
    const r = draw(JSON.parse(readFileSync(rest[0], 'utf8')), { n, cap, seed, past, first });
    if (save) record({ kind: 'draw', drawn: r.drawn.map((d) => d.idea), out: r.dropped }, { create: true });
    print(r, [...r.drawn.map((d) => `make   ${d.idea}\n       from ${d.from}`), ...r.spare.map((d) => `spare  ${d.idea}${d.idea === r.first ? '\n       came first, so others may reach it too' : ''}`), ...r.dropped.map((d) => `drop   ${d.idea}\n       ${d.because}`), ...(r.drawn.length ? ['', `Drawn by chance, with --seed ${seed}. If your eye prefers a spare, take the spare.`] : ['', 'Nothing left. Ask again, and look closer at the subject.'])].join('\n'));
    process.exitCode = r.drawn.length ? 0 : 1;
  } else {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(7, 13).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
    process.exitCode = command ? 2 : 0;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
