#!/usr/bin/env node
/**
 * second-nature · distinct.mjs
 *
 * How typical is this page? Opens it in a browser on this machine, looks for the choices that nearly
 * every templated or generated page makes, and counts the ones it finds.
 *
 *   node distinct.mjs <page.html | http://localhost:3000/ | https://…> [--json] [--max 35]
 *
 * It measures sameness, not quality. A low score says "this does not look like the average page";
 * a page can be distinct and bad. Every mark is allowed when the subject asks for it: the list is
 * there so that each one is a decision. --max sets the score above which it exits 1.
 *
 * Weights follow what was counted where it was counted (DATED: 300 generated pages against 132 ordinary and 123 awarded
 * ones, one study), and our own judgement elsewhere. Habits age: count again before trusting an old list.
 * Not for a panel inside another program, which should look like its host: use host.mjs there.
 *
 * Exports: DATED, MARKS, marks(facts, phoneFacts), score(found), distinct(target).
 */
import { pathToFileURL } from 'node:url';
import { measure } from './browser.mjs';
import { parse } from '../assets/color.js';

const lch = (hex) => { try { return parse(hex); } catch { return { l: 1, c: 0, h: 0 }; } };
const vivid = (c) => c.c > 0.09;
const purple = (c) => c.h > 262 && c.h < 325 && c.c > 0.07;
const blue = (c) => c.h > 235 && c.h <= 275 && c.c > 0.1;
const share = (f, test) => f.grounds.filter(([k]) => k[0] === '#' && test(lch(k))).reduce((n, [, s]) => n + s, 0);
const content = (f) => f.rows.filter((r) => !r.footer);
const cards = (f) => content(f).filter((r) => r.equal && !r.raised && r.w > 160 && r.text > 24 && r.boxed >= 3);

// A handful of faces that arrive by default. Choosing one on purpose is fine; the mark asks whether anyone did.
const DEFAULT_FACES = /^(inter|inter tight|roboto|open sans|lato|montserrat|poppins|dm sans|plus jakarta sans|space grotesk|geist|geist sans|manrope|outfit|sora|figtree|work sans|nunito( sans)?|arial|helvetica( neue)?|system-ui|-apple-system|ui-sans-serif|segoe ui)$/i;
const SECOND_WAVE = /^(playfair display|instrument serif|fraunces|cormorant( garamond)?|dm serif display|newsreader|lora|libre baskerville)$/i;
const ALARM = /\b(seamless(ly)?|effortless(ly)?|supercharg\w+|unlock\w*|unleash\w*|elevate\w*|empower\w*|reimagin\w+|revolutioni[sz]\w+|game[- ]chang\w+|next[- ]gen(eration)?|world[- ]class|cutting[- ]edge|state[- ]of[- ]the[- ]art|all[- ]in[- ]one|built for modern|say goodbye to|take .{3,20} to the next level|in one place|loved by|trusted by)\b/gi;

/** When the list was last held against counts of real pages. */
export const DATED = '2026-12';

/** Each mark: id, group, weight 1 to 3, what it is, what to ask instead, and its test. f = desk facts, p = phone facts. */
export const MARKS = [
  ['centred-hero', 'structure', 1, 'Headline centred in the first screen', 'Does this content have a centre? Try hanging it from an edge.', (f) => f.first.centred && f.first.size >= 32],
  ['eyebrow', 'structure', 3, 'Small label or pill above the headline', 'Say it in the headline, or cut it.', (f) => !!f.first.eyebrow],
  ['button-pair', 'structure', 1, 'Two buttons side by side, one filled, one outlined', 'Which one matters? Make the other a plain link or drop it.', (f) => f.first.pair],
  ['equal-cards', 'structure', 3, 'A row of equal boxed cards', 'Are these really equal? Use a list, a table, or one large and the rest small.', (f) => cards(f).length >= 1],
  ['more-equal-cards', 'structure', 2, 'Equal cards again, further down', 'Give each section the shape of its own content.', (f) => cards(f).length >= 3],
  ['alternating-rows', 'structure', 2, 'Picture left, picture right, picture left', 'Show the thing once, properly, and annotate it.', (f) => { const s = f.sections.map((x) => x.split).filter(Boolean); return s.length >= 2 && s.some((x, i) => i && x !== s[i - 1]); }],
  ['logo-strip', 'structure', 1, 'A strip of logos', 'What did one of them actually do with it?', (f) => content(f).some((r) => r.pictures >= 4 && r.h < 110 && r.text < 24)],
  ['stat-row', 'structure', 1, 'Three or four large figures in a row', 'Put the one that matters in a sentence that explains it.', (f) => content(f).some((r) => r.figures >= 3 && r.h < 260 && r.prices < r.n)],
  ['three-prices', 'structure', 1, 'Three price cards, one raised or tinted', 'Let people find their price: a ruler, a receipt, one sentence.', (f) => content(f).some((r) => r.prices >= 3 && r.n <= 4 && r.boxed >= 3 && r.buttons >= 2)],
  ['quote-cards', 'structure', 2, 'Quotes in equal cards', 'One voice at full width says more.', (f) => content(f).some((r) => r.quotes >= 3 && r.n <= 6)],
  ['accordion-faq', 'structure', 1, 'Questions folded in an accordion near the end', 'Answer each doubt where it arises.', (f) => f.details >= 4],
  ['footer-columns', 'structure', 1, 'Three or more columns of links in the footer', 'What would someone at the bottom of the page still need?', (f) => f.footerColumns >= 3],
  ['centred-sections', 'structure', 2, 'Most section headings centred', 'Keep one strong left edge.', (f) => { const s = f.sections.filter((x) => x.centred !== null); return s.length >= 3 && s.filter((x) => x.centred).length / s.length > 0.6; }],
  ['same-gaps', 'structure', 2, 'The same padding above every section', 'Let importance change the space.', (f) => { const p = f.sections.map((x) => x.pad).filter((x) => x > 20); return p.length >= 4 && new Set(p).size === 1; }],
  ['sidebar-stats', 'structure', 3, 'Sidebar, then a row of stat cards', 'Which one number decides anything? Lead with that.', (f) => f.sidebar && content(f).some((r) => r.boxed >= 3 && r.figures >= 3)],
  ['default-face', 'type', 1, 'A face that arrives by default carries everything', 'Set the real headline in three faces from this subject\'s world and look.', (f) => { const t = Object.entries(f.families).sort((a, b) => b[1] - a[1]); return t.length > 0 && t.filter(([k]) => DEFAULT_FACES.test(k)).reduce((n, [, v]) => n + v, 0) / f.chars > 0.9; }],
  ['second-wave-serif', 'type', 2, 'One of the few display serifs that replaced the default', 'Would a less worn face say this better?', (f) => Object.keys(f.families).some((k) => SECOND_WAVE.test(k))],
  ['timid-scale', 'type', 2, 'Largest type under three times the text size', 'Make one thing unmistakably large, or everything small on purpose.', (f) => { const s = Object.entries(f.sizes).filter(([, n]) => n >= 3).map(([k]) => Number(k)); const body = Object.entries(f.sizes).sort((a, b) => b[1] - a[1])[0]; return s.length > 0 && !f.sidebar && Math.max(...s) / Number(body[0]) < 3; }],
  ['gradient-headline', 'type', 3, 'Gradient-filled words', 'Let the words carry it.', (f) => f.gradientText > 0],
  ['one-word-coloured', 'type', 2, 'One word of the headline in another colour or italic', 'Is that the word that matters?', (f) => f.first.coloured],
  ['eyebrow-everywhere', 'type', 3, 'Spaced capital labels above most headings', 'Keep a label where it tells people something the heading does not.', (f) => f.eyebrows >= 3],
  ['purple', 'colour', 1, 'Purple or indigo as the main colour', 'What colour is the subject?', (f) => share(f, purple) > 0.03 || f.gradients.some((g) => g.some((c) => purple(lch(c))) && g.length > 1)],
  ['default-blue', 'colour', 1, 'White, grey and one blue', 'Blue is one choice among many: what is this subject\'s own?', (f) => { const v = f.grounds.filter(([k]) => k[0] === '#').map(([k, s]) => [lch(k), s]).filter(([c]) => vivid(c)); return v.length > 0 && v.every(([c]) => blue(c)) && share(f, (c) => c.l > 0.93 && c.c < 0.02) > 0.5; }],
  ['cream-terracotta', 'colour', 2, 'Cream ground with a terracotta accent', 'The second default. Sample the real material instead.', (f) => share(f, (c) => c.l > 0.92 && c.c > 0.008 && c.h > 55 && c.h < 110) > 0.4 && [...f.grounds, ...f.inks].some(([k]) => k[0] === '#' && ((c) => c.h > 25 && c.h < 60 && c.c > 0.09 && c.l > 0.45 && c.l < 0.72)(lch(k)))],
  ['no-colour', 'colour', 2, 'Colour covers almost nothing', 'Could one section, or the whole ground, be the colour?', (f) => f.pictures < 0.08 && !f.grounds.some(([k]) => k === 'gradient') && share(f, (c) => c.c > 0.035) < 0.015],
  ['dark-neon', 'colour', 2, 'Near-black with one glowing accent', 'Tint the dark, or light one real thing.', (f) => share(f, (c) => c.l < 0.2 && c.c < 0.03) > 0.7 && f.glows > 0 && [...f.grounds, ...f.inks].some(([k]) => k[0] === '#' && lch(k).c > 0.17)],
  ['gradient-ground', 'colour', 2, 'A gradient behind a section', 'Would flat colour or a picture say more?', (f) => (f.grounds.find(([k]) => k === 'gradient')?.[1] || 0) > 0.06],
  ['one-radius', 'surface', 1, 'Everything rounded by about the same amount', 'Let shape mean something: controls, sheets and pictures differ.', (f) => { const r = Object.entries(f.radii).filter(([k]) => k !== 'pill'); const n = r.reduce((a, [, v]) => a + v, 0); return n >= 8 && r.some(([k, v]) => Number(k) >= 8 && v / n > 0.7); }],
  ['soft-shadow', 'surface', 1, 'The same soft shadow on every block', 'Separate with space or tone first.', (f) => Math.max(0, ...f.shadows) >= 6],
  ['accent-stripe', 'surface', 2, 'A coloured stripe down one edge of a card', 'What does the colour say that the heading does not?', (f) => (f.stripes || 0) >= 2],
  ['glow', 'surface', 2, 'Blurred colour blobs', 'Remove them and see if anything is missed.', (f) => f.glows >= 1],
  ['icon-tile', 'surface', 2, 'Icons in tinted rounded squares', 'Would the sentence do without the icon?', (f) => f.tinted >= 3],
  ['emoji', 'surface', 2, 'Emoji used as icons', 'Draw it, or say it.', (f) => f.emoji >= 2],
  ['status-pills', 'surface', 1, 'Coloured pills as labels', 'Say it in words; mark only the exception.', (f) => f.pills >= 5],
  ['round-faces', 'surface', 1, 'Rows of small round portraits', 'Show people at work, or let them sign their name.', (f) => f.round >= 3],
  ['no-pictures', 'surface', 2, 'Nothing to look at: no picture, drawing or large type', 'What is the one thing worth seeing?', (f) => f.pictures < 0.02 && Math.max(0, ...Object.keys(f.sizes).map(Number)) < 90 && !f.sidebar],
  ['reveal-all', 'motion', 2, 'Sections waiting to fade in on scroll', 'Let content be there. Spend motion on one moment.', (f) => f.waiting >= 4],
  ['alarm-words', 'words', 2, 'Words that fit any company', 'Could it be pictured? Could it be false? Could only they say it?', (f) => (f.copy.match(ALARM) || []).length >= 2],
  ['arrows', 'words', 1, 'An arrow after every link', 'Underline it.', (f) => f.arrows >= 4],
  ['stars', 'words', 1, 'Five stars without a source', 'Who said so, where, and when?', (f) => f.stars >= 5],
].map(([id, group, weight, what, ask, test]) => ({ id, group, weight, what, ask, test }));

// Weights that add up to this read as "the average page". Set by measuring fixtures; see references/signature.md.
const FULL = 30;

/** The marks present on a page. `f` is the desk view's facts. */
export function marks(f, phone = f) {
  return MARKS.filter((m) => m.test(f, phone)).map(({ test, ...m }) => m);
}
/** 0 to 100: how close to the average page. */
export const score = (found) => Math.min(100, Math.round((found.reduce((n, m) => n + m.weight, 0) / FULL) * 100));
export const band = (n) => (n <= 20 ? 'its own' : n <= 40 ? 'some habits' : n <= 65 ? 'familiar' : 'typical');

/** Measure a page and count its typical choices. */
export async function distinct(target, options) {
  const m = await measure(target, options);
  const facts = m.views[0].facts;
  const found = marks(facts, m.views.at(-1).facts);
  return { target, score: score(found), band: band(score(found)), of: MARKS.length, found, measured: m };
}

export function report(r) {
  const groups = [...new Set(r.found.map((m) => m.group))];
  return [
    `Sameness ${r.score} of 100: ${r.band}. ${r.found.length} of ${r.of} typical choices found.`, '',
    ...groups.flatMap((g) => [g, ...r.found.filter((m) => m.group === g).sort((a, b) => b.weight - a.weight).map((m) => `  ${'•'.repeat(m.weight).padEnd(3)} ${m.what}\n      ${m.ask}`), '']),
    r.found.length ? 'Keep a mark only if you can say why this subject wants it.' : 'None of the listed habits. That is not a verdict on quality: look at it.',
  ].join('\n');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const argv = process.argv.slice(2);
  const i = argv.indexOf('--max'); const max = i >= 0 ? Number(argv.splice(i, 2)[1]) : null;
  const target = argv.find((a) => !a.startsWith('--'));
  if (!target) { console.log('node distinct.mjs <page.html | address> [--json] [--max 35]'); process.exitCode = 2; } else {
    try {
      const { measured, ...r } = await distinct(target);
      console.log(argv.includes('--json') ? JSON.stringify(r, null, 2) : report(r));
      if (max !== null && r.score > max) process.exitCode = 1;
    } catch (e) { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; }
  }
}
