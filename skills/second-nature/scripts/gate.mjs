#!/usr/bin/env node
/**
 * second-nature · gate.mjs
 *
 * Decides which designs a person gets to see. Each candidate is opened in a real browser at desk and
 * phone size and has to pass three doors in order. Failing one means it goes back or is dropped.
 *
 *   node gate.mjs <a.html> [b.html …] [--reach finer|ours|memorable] [--kind page|tool|poster] [--json]
 *   node gate.mjs <a.html> [b.html …] --blind judging       also prepares a judging folder
 *   node gate.mjs <a.html> --film [--press "button.play"]    also films it: late frames, motion that never rests
 *   node gate.mjs --verdicts verdicts.json --key judging-key.json
 *
 *   1  Floor      facts: contrast, phone width, names, targets, pictures, weight, stillness. Any fail stops it.
 *                 With --film, movement is part of the floor (film.mjs), and the judge also gets a strip of frames.
 *   2  Sameness   the score from distinct.mjs, against the reach agreed with the person.
 *   3  Judgement  eight questions, a reason and then 1 to 5, from numbered screenshots, by someone who did not
 *                 make it. One answer under 3, or a mean under 4, stops it.
 *
 * A measured fault always stands: no judge can talk a design past the first two doors. A judge cannot be
 * the maker, and is checked too: one of the numbered designs is a deliberately typical page, and a judge
 * who lets it through, or gives anything straight fives, is set aside. Without verdicts the best a design
 * can get is "needs eyes".
 * Exit 0 when at least one design is through or waiting for eyes, 1 when none is, 3 when there is no browser.
 *
 * Exports: QUESTIONS, MOVES, LIMIT, ROUNDS, floor(desk, phone), judge(verdict), gate(targets, options), settle(verdicts, key).
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, rmSync, mkdtempSync } from 'node:fs';
import { resolve, basename, join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomInt } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { measure } from './browser.mjs';
import { marks, score } from './distinct.mjs';
import { read, record, rounds } from './learn.mjs';
import { film } from './film.mjs';

/** The judge's eight questions. Answer from what is on screen, 1 (no) to 5 (yes, and better than expected). */
export const QUESTIONS = Object.freeze([
  ['simple', 'Could you say what this is and what to do within three seconds? Is there nothing you would remove?'],
  ['physical', 'Do things look and answer like something with weight and material, for a reason that fits the subject?'],
  ['precise', 'Do edges, corners, gaps and sizes come from one system? Look at the corners and the baselines.'],
  ['answers', 'Does every control show its state, so nobody wonders whether it worked?'],
  ['whole', 'Does every part look like it belongs to the same thing, on the phone too?'],
  ['easy', 'Is there one path for the eye and one decision at a time?'],
  ['finish', 'Look at the smallest part. Was it designed, or did it arrive?'],
  ['own', 'Cover the name. Could a competitor use this unchanged? (5: impossible, 1: easily)'],
].map(([id, ask]) => Object.freeze({ id, ask })));
/** Asked as well when the design was filmed. */
export const MOVES = Object.freeze({ id: 'moves', ask: 'Look at the strip of frames. Does each movement start from a cause, show weight, and come to rest? Does it say something about this subject?' });

export const LIMIT = Object.freeze({ page: { finer: 45, ours: 33, memorable: 25 }, tool: { finer: 60, ours: 45, memorable: 35 }, poster: { finer: 45, ours: 33, memorable: 25 } });
/** A poster, a cover or a pack has no controls: these checks do not apply, and one question reads differently. */
const NOT_POSTER = new Set(['names', 'targets', 'document', 'smallest', 'thumb', 'focus', 'scale']);
const POSTER_ANSWERS = 'Does it answer what, where and when, in that order, from across the street and then up close?';

/** Most of the gain from fixing after a critique comes in the first round; by the third it is nearly gone. */
export const ROUNDS = 3;
/** Points of usual movement (film.mjs, MOTION_MARKS) at which it is a template's motion: three small habits, or two big ones. */
const TYPICAL_MOTION = 5;
const CONTROL = fileURLToPath(new URL('./control.html', import.meta.url));

/** The floor as checks: { id, ok, stop, said }. `stop` ones block; the rest are notes to answer. */
export function floor(desk, phone = desk, kind = 'page') {
  const c = (id, ok, said, stop = true) => ({ id, ok, stop, said });
  const low = [...desk.low, ...phone.low].sort((a, b) => a.ratio - b.ratio)[0];
  const sizes = Object.keys(desk.sizes).length;
  const radii = Object.keys(desk.radii).length;
  const tiny = Math.min(desk.smallest || 0, phone.smallest || 0);
  const kb = Math.round(Math.max(desk.bytes, phone.bytes) / 1024);
  const all = [
    c('contrast', !low, low ? `${desk.lowContrast + phone.lowContrast} texts too faint; worst ${low.ratio}:1, "${low.text}" ${low.color} on ${low.on}` : 'all measured text passes'),
    c('phone', phone.overflow <= 1, phone.overflow > 1 ? `${phone.overflow} px wider than the phone` : 'fits the phone'),
    c('names', !(desk.unnamed + phone.unnamed), desk.unnamed + phone.unnamed ? `${Math.max(desk.unnamed, phone.unnamed)} controls have no name` : 'every control has a name'),
    c('targets', !phone.small24, phone.small24 ? `${phone.small24} controls under 24 px on the phone` : 'no control under 24 px'),
    c('pictures', !desk.noAlt && !desk.broken, desk.noAlt || desk.broken ? `${desk.noAlt} pictures without alt, ${desk.broken} broken` : 'pictures load and have alt'),
    c('document', !!desk.lang && !!desk.title && desk.headings.filter((h) => h === 1).length === 1, `lang ${desk.lang || 'missing'}, ${desk.title ? 'title' : 'no title'}, ${desk.headings.filter((h) => h === 1).length} h1`),
    c('smallest', tiny >= 11, tiny ? `smallest text ${tiny} px` : 'no live text: search and screen readers get nothing'),
    c('steady', Math.max(desk.shift, phone.shift) <= 0.1, `layout shift ${Math.max(desk.shift, phone.shift)}`),
    c('light', kb <= 4000 && desk.busy <= 300, `${kb} KB unpacked, main thread blocked ${desk.busy} ms`, kb > 4000 || desk.busy > 800),
    c('thumb', phone.small44 <= Math.max(2, phone.targets * 0.15), `${phone.small44} of ${phone.targets} controls under 44 px on the phone`, false),
    c('still', desk.endless <= 1, `${desk.endless} animations that never end`, false),
    c('scale', sizes <= 9, `${sizes} text sizes`, false),
    c('corners', radii <= 5, `${radii} corner sizes`, false),
    c('focus', desk.first.actions <= 3, `${desk.first.actions} buttons in the first screen`, false),
    ...(kind === 'page' ? [c('choices', phone.first.choices <= 7, `${phone.first.choices} things to press in the phone's first screen: is the message clear before the choosing starts?`, false)] : []),
    c('unseen', desk.unknownContrast <= 6, `${desk.unknownContrast} texts sit on pictures or gradients: check those by eye`, false),
  ];
  return kind === 'poster' ? all.filter((x) => !NOT_POSTER.has(x.id)) : all;
}

/** A judge's answers → { ok, mean, weakest }. Each is { because, score }; throws when one is missing or has no reason. */
export function judge(verdict, filmed = false) {
  const answers = [...QUESTIONS, ...(filmed ? [MOVES] : [])].map((q) => {
    const a = verdict?.[q.id], v = Number(a?.score);
    if (!(v >= 1 && v <= 5)) throw new Error(`Verdict needs "${q.id}" with a score from 1 to 5.`);
    if (String(a.because || '').trim().length < 12) throw new Error(`Verdict needs a reason for "${q.id}": what on the screen shows it.`);
    return { ...q, v, because: a.because };
  });
  const mean = Math.round((answers.reduce((n, a) => n + a.v, 0) / answers.length) * 100) / 100;
  const weakest = answers.reduce((a, b) => (b.v < a.v ? b : a));
  return { ok: mean >= 4 && weakest.v >= 3, mean, weakest: { id: weakest.id, score: weakest.v, because: weakest.because }, flawless: answers.every((a) => a.v === 5) };
}

const nameOf = (t) => (/^https?:/.test(t) ? t : basename(t));

/** Doors one and two for each target. With `blind`, also a folder of numbered screenshots and the sheet for a judge. */
export async function gate(targets, { reach = 'ours', kind = 'page', blind = null, film: filmed = false, press = null } = {}) {
  if (kind === 'app') kind = 'page'; // a phone app is a page that is met on a phone, and the phone is measured either way
  if (!LIMIT[kind]) throw new Error(`--kind is ${Object.keys(LIMIT).join(' or ')}.`);
  const limit = LIMIT[kind][reach];
  if (limit === undefined) throw new Error(`--reach is ${Object.keys(LIMIT.page).join(', ')}.`);
  const past = read(), work = blind && mkdtempSync(join(tmpdir(), 'sn-gate-')), results = [], heights = {}, strips = {}, heads = { [CONTROL]: 'Supercharge your workflow with seamless automation' };
  try {
    for (const [i, target] of targets.entries()) { // one at a time: two browsers measuring at once disturb each other
      const m = await measure(target);
      const desk = m.views[0].facts, phone = m.views.at(-1).facts;
      const checks = floor(desk, phone, kind), found = marks(desk, phone), same = score(found);
      if (filmed) {
        const f = await film(target, { press, out: work && join(work, `strip-${i}.png`) }); if (f.strip) strips[target] = f.strip;
        checks.push(...f.checks.map((c) => ({ ...c, id: `moves-${c.id}` })), ...f.found.map((m) => ({ id: `moves-${m.id}`, ok: false, stop: false, said: `${m.what}. ${m.ask}` })));
        const many = f.typical >= TYPICAL_MOTION; checks.push({ id: 'moves-usual', ok: !many, stop: many, said: `movement ${f.typical} points usual (limit ${TYPICAL_MOTION - 1})` });
      }
      const stops = checks.filter((c) => !c.ok && c.stop);
      const door = stops.length ? 'floor' : same > limit ? 'sameness' : null;
      results.push({ target, status: door ? 'stopped' : 'needs eyes', door, sameness: same, limit, round: rounds(target, past) + 1, checks, found });
      heights[target] = { desk: desk.height, phone: phone.height }; heads[target] = desk.first.h1;
    }
    const waiting = results.filter((r) => !r.door);
    if (blind && waiting.length) {
      const dir = resolve(blind); rmSync(join(dir, 'screens'), { recursive: true, force: true }); mkdirSync(join(dir, 'screens'), { recursive: true });
      const list = [...waiting.map((r) => r.target), CONTROL];
      for (let i = list.length - 1; i > 0; i--) { const j = randomInt(i + 1); [list[i], list[j]] = [list[j], list[i]]; }
      if (filmed) strips[CONTROL] = (await film(CONTROL, { out: join(work, 'strip-control.png') })).strip;
      for (const [i, t] of list.entries()) {
        if (strips[t]) copyFileSync(strips[t], join(dir, 'screens', `${i + 1}-strip.png`));
        const { shots } = await measure(t, { shots: join(work, String(i)), screens: 4, heights: heights[t] });
        for (const [name, file] of Object.entries(shots)) copyFileSync(file, join(dir, 'screens', `${i + 1}-${name}.png`));
      }
      writeFileSync(join(dir, 'sheet.md'), sheet(list.length, kind, filmed));
      const key = `${dir}-key.json`; // outside the folder the judge is given
      writeFileSync(key, `${JSON.stringify({ reach, kind, limit, film: filmed, designs: Object.fromEntries(list.map((t, i) => [i + 1, t === CONTROL ? 'control' : t])), heads: Object.fromEntries(list.map((t, i) => [i + 1, heads[t] || ''])), results }, null, 1)}\n`);
      return { reach, kind, limit, results, blind: dir, key };
    }
  } finally { if (work) rmSync(work, { recursive: true, force: true }); }
  return { reach, kind, limit, results };
}

const sheet = (n, kind, filmed, asked = [...QUESTIONS, ...(filmed ? [MOVES] : [])]) => `# Judge ${n} designs

Look at every picture in screens/: the number is the design, then desk or phone, then how far down the page.${filmed ? ' A strip shows it opening and being scrolled, eight frames for each, with times.' : ''}
You did not make these. Do not guess who did, and do not open any other file.
Start each design with "reads": the largest words in its first picture, copied exactly. It proves the scores belong to that number.
For each design answer all ${asked.length} questions. Write the reason first, naming something you can see, then the score:
1 no, 2 weak, 3 acceptable, 4 good, 5 better than you could have asked for. Most good work is a mix of 3, 4 and 5.

${asked.map((q) => `- **${q.id}**: ${kind === 'poster' && q.id === 'answers' ? POSTER_ANSWERS : q.ask}`).join('\n')}

Answer with JSON only:

{ "1": { "reads": "…", ${asked.map((q) => `"${q.id}": { "because": "…", "score": 0 }`).join(', ')} }, "2": { … } }
`;

/** A judge can swap two designs without noticing. [number, whose headline it quoted] when a quote fits another design better than its own. */
function mixUp(verdicts, heads = {}) {
  const set = (s) => new Set(String(s || '').toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []);
  const fit = (a, b) => { const x = set(a), y = set(b); let n = 0; for (const w of x) if (y.has(w)) n++; return x.size && y.size ? n / Math.min(x.size, y.size) : 0; };
  for (const [n, own] of Object.entries(heads)) for (const [m, other] of Object.entries(heads)) {
    const said = verdicts[n]?.reads; if (m !== n && said && fit(said, other) >= 0.6 && fit(said, other) > fit(said, own)) return [n, m];
  }
  return null;
}

/** Door three: a judge's verdicts against the key. Returns the gate result, or `void` with the reason the judge was set aside. */
export function settle(verdicts, key) {
  const judged = Object.fromEntries(Object.entries(key.designs).map(([n, t]) => { if (!verdicts[n]) throw new Error(`No verdict for design ${n}.`); return [t, judge(verdicts[n], key.film)]; }));
  const mixed = mixUp(verdicts, key.heads);
  if (mixed) return { ...key, void: `This judge read "${verdicts[mixed[0]].reads}" on design ${mixed[0]}, which is what design ${mixed[1]} says. The numbers are mixed up: ask again.` };
  if (judged.control?.ok || judged.control?.mean >= 3.5) return { ...key, void: `This judge gave ${judged.control.mean} to the deliberately typical page. Ask another.` };
  const perfect = Object.entries(judged).find(([, j]) => j.flawless);
  if (perfect) return { ...key, void: 'This judge gave straight fives. Nothing is flawless: ask another, and ask what they would change.' };
  const results = key.results.map((r) => { const j = judged[r.target]; return !r.door && j ? { ...r, judged: j, status: j.ok ? 'through' : 'stopped', door: j.ok ? null : 'judgement' } : r; });
  const order = { through: 0, 'needs eyes': 1, stopped: 2 };
  results.sort((a, b) => order[a.status] - order[b.status] || (b.judged?.mean || 0) - (a.judged?.mean || 0) || a.sameness - b.sameness);
  return { reach: key.reach, kind: key.kind, limit: key.limit, results, control: judged.control?.mean };
}

const log = (g) => { for (const r of g.results) record({ kind: 'gate', target: r.target, status: r.status, door: r.door, sameness: r.sameness, judged: r.judged?.mean, stops: r.checks.filter((c) => !c.ok && c.stop).map(({ id, said }) => ({ id, said })), marks: r.found.map((m) => ({ id: m.id, said: m.what })) }); };

export function report(g) {
  if (g.void) return `SET ASIDE. ${g.void}`;
  const out = [];
  for (const r of g.results) {
    out.push(`${r.status.toUpperCase()}${r.door ? ` at ${r.door}` : ''}   ${nameOf(r.target)}   sameness ${r.sameness} (limit ${r.limit})${r.judged ? `   judged ${r.judged.mean}` : ''}${r.round > 1 ? `   round ${r.round}` : ''}`);
    for (const c of r.checks.filter((x) => !x.ok && x.stop)) out.push(`     fix    ${c.id}: ${c.said}`);
    if (r.door === 'sameness') for (const m of [...r.found].sort((a, b) => b.weight - a.weight).slice(0, 5)) out.push(`     change ${m.what}. ${m.ask}`);
    if (r.judged) out.push(`     weakest ${r.judged.weakest.id} ${r.judged.weakest.score}: ${r.judged.weakest.because}`);
    for (const c of r.checks.filter((x) => !x.ok && !x.stop)) out.push(`     look   ${c.said}`);
    if (r.door && r.round >= ROUNDS) out.push(`     This is round ${r.round}. More fixing will not save it: go back to the concept, or show it with its faults named.`);
    out.push('');
  }
  if (g.blind) out.push(`Give ${basename(g.blind)}/ to a judge who did not make these: a fresh agent with nothing but that folder, or a person.`, `Then: node gate.mjs --verdicts verdicts.json --key ${basename(g.key)}`);
  else if (g.results.some((r) => r.status === 'needs eyes')) out.push('Passed what can be measured. Now run again with --blind judging, and have someone who did not make it judge it.');
  if (g.results.every((r) => r.status === 'stopped')) out.push('None is good enough to show yet.');
  return out.join('\n').trimEnd();
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const argv = process.argv.slice(2);
  const take = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : d; };
  const reach = take('reach', 'ours'), kind = take('kind', 'page'), file = take('verdicts'), keyFile = take('key'), blind = take('blind'), press = take('press');
  const json = argv.includes('--json'), filmed = argv.includes('--film'); const targets = argv.filter((a) => !a.startsWith('--'));
  const load = (f) => { if (!f || !existsSync(f)) throw new Error(`No such file: ${f || '(--key is needed with --verdicts)'}`); return JSON.parse(readFileSync(f, 'utf8')); };
  if (!targets.length && !file) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(7, 11).map((l) => l.replace(/^ \* ?/, '')).join('\n')); process.exitCode = 2; } else {
    try {
      const g = file ? settle(load(file), load(keyFile)) : await gate(targets, { reach, kind, blind, film: filmed || !!press, press });
      if (!g.void) log(g);
      console.log(json ? JSON.stringify(g, null, 2) : report(g));
      process.exitCode = g.void || g.results.every((r) => r.status === 'stopped') ? 1 : 0;
    } catch (e) { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; }
  }
}
