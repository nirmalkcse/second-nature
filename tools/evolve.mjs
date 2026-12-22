#!/usr/bin/env node
/**
 * Improves the skill from its own results, and refuses to when it did not improve.
 *
 *   node tools/evolve.mjs briefs [--split propose|select|test]     the briefs, as text to give a maker
 *   node tools/evolve.mjs score <folder> [--blind <folder>] [--judged <folder>]
 *   node tools/evolve.mjs decide <current.json> <candidate.json> --edits edits.json
 *   node tools/evolve.mjs state                                    rounds so far, and whether to stop
 *
 * <folder> holds one page per brief: <brief id>/index.html. `score` runs the gate at the reach each
 * brief asks for and writes score.json. --blind makes one judging folder per kind of design; save each
 * judge's answer there as verdicts.json, then pass the same folder as --judged. `decide` accepts a candidate only when it is strictly better on
 * the select briefs, nothing that passed the floor now fails it, and the edits are few and small.
 * Everything else goes to benchmark/briefs/rejected.json with its scores, so it is not tried again.
 * It stops after 10 rounds, or 5 in a row without a gain. It never edits the skill: a person does.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gate, settle } from '../skills/second-nature/scripts/gate.mjs';

const HOME = new URL('../benchmark/briefs/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
export const MAX = Object.freeze({ edits: 4, lines: 40, rounds: 10, stale: 5 });

/** One number per brief, 0 to 100: nothing for a page that fails the floor, then half judgement, half distinctness. */
export function value({ door, sameness, judged }) {
  if (door === 'floor') return 0;
  const own = Math.max(0, 100 - sameness);
  return Math.round(judged == null ? own / 2 : own / 2 + ((judged - 1) / 4) * 50);
}

/** Compare two scores on the briefs they share. Ties are refusals. */
export function decide(now, next, edits) {
  const why = [];
  if (!Array.isArray(edits) || !edits.length) why.push('No edits listed.');
  else {
    if (edits.length > MAX.edits) why.push(`${edits.length} edits; the limit is ${MAX.edits}.`);
    for (const e of edits) {
      if (!e.file || !e.reason || !['add', 'replace', 'delete'].includes(e.kind)) why.push('Each edit needs file, kind (add, replace, delete) and reason.');
      const n = String(e.text || '').split('\n').length; if (n > MAX.lines) why.push(`${e.file}: ${n} lines in one edit; the limit is ${MAX.lines}.`);
    }
  }
  const a = now.briefs.filter((b) => b.split === 'select'), b = next.briefs.filter((x) => x.split === 'select');
  if (!a.length || a.map((x) => x.id).sort().join() !== b.map((x) => x.id).sort().join()) why.push('Both need scores for the same select briefs.');
  if (a.some((x) => x.judged == null) !== b.some((x) => x.judged == null)) why.push('One was judged and the other was not.');
  const mean = (l) => (l.length ? l.reduce((n, x) => n + x.value, 0) / l.length : 0);
  const before = Math.round(mean(a) * 10) / 10, after = Math.round(mean(b) * 10) / 10;
  if (!(after > before)) why.push(`Not better: ${before} before, ${after} after.`);
  for (const x of b) { const was = a.find((y) => y.id === x.id); if (was && was.door !== 'floor' && x.door === 'floor') why.push(`${x.id} passed the floor before and fails it now.`); }
  return { accept: !why.length, before, after, why };
}

/** Where the search stands: { rounds, stale, stop }. */
export function state(log) {
  let stale = 0; for (const r of [...log].reverse()) { if (r.accept) break; stale++; }
  return { rounds: log.length, accepted: log.filter((r) => r.accept).length, stale, stop: log.length >= MAX.rounds ? 'ten rounds done' : stale >= MAX.stale ? 'five in a row without a gain' : null };
}

async function score(folder, { blind, judged: from }) {
  const { briefs } = json(new URL('briefs.json', HOME)); const list = briefs.filter((b) => existsSync(join(folder, b.id, 'index.html')));
  if (!list.length) throw new Error(`No <brief id>/index.html in ${folder}.`);
  let judged = {};
  if (from) for (const kind of new Set(list.map((b) => b.kind))) {
    if (!existsSync(join(from, kind, 'verdicts.json'))) continue;
    const s = settle(json(join(from, kind, 'verdicts.json')), json(join(from, `${kind}-key.json`))); if (s.void) throw new Error(`${kind}: ${s.void}`);
    for (const r of s.results) judged[resolve(r.target)] = r.judged?.mean;
  }
  const out = [];
  for (const b of list) { const page = resolve(folder, b.id, 'index.html'); const [r] = (await gate([page], { reach: b.answers.reach, kind: b.kind })).results; const row = { id: b.id, split: b.split, door: r.door, sameness: r.sameness, stops: r.checks.filter((c) => !c.ok && c.stop).map((c) => c.said), marks: r.found.map((m) => m.id), judged: judged[page] ?? null }; out.push({ ...row, value: value(row) }); }
  if (blind) for (const kind of new Set(list.map((b) => b.kind))) await gate(list.filter((b) => b.kind === kind).map((b) => resolve(folder, b.id, 'index.html')), { reach: 'finer', kind, blind: join(blind, kind) });
  const result = { folder, briefs: out }; writeFileSync(join(folder, 'score.json'), `${JSON.stringify(result, null, 1)}\n`);
  return result;
}

async function main(argv) {
  const take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; };
  const split = take('split'), edits = take('edits'), blind = take('blind'), judged = take('judged'); const [command, a, b] = argv;
  const logFile = new URL('rejected.json', HOME), log = json(logFile);
  if (command === 'briefs') {
    for (const x of json(new URL('briefs.json', HOME)).briefs) if (!split || x.split === split) console.log(`## ${x.id}  (${x.split}, ${x.medium})\n${x.ask}\nThe client, when asked:\n${Object.entries(x.answers).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`);
  } else if (command === 'score' && a) {
    const r = await score(a, { blind, judged }); for (const x of r.briefs) console.log(`${String(x.value).padStart(3)}  ${x.id.padEnd(20)} sameness ${String(x.sameness).padStart(3)}  ${x.judged == null ? 'not judged' : `judged ${x.judged}`}  ${x.door ? `stopped at ${x.door}` : ''}${x.stops.length ? `: ${x.stops.join('; ')}` : ''}`);
  } else if (command === 'decide' && b) {
    const s = state(log); if (s.stop) throw new Error(`Stop: ${s.stop}. Start again only with a new idea of what is wrong.`);
    const list = edits ? json(edits) : []; const d = decide(json(a), json(b), list);
    writeFileSync(logFile, `${JSON.stringify([...log, { round: log.length + 1, ...d, edits: list }], null, 1)}\n`);
    console.log(d.accept ? `KEEP: ${d.before} → ${d.after}. Apply it by hand, then run npm test.` : `REFUSED:\n${d.why.map((w) => `  ${w}`).join('\n')}`); process.exitCode = d.accept ? 0 : 1;
  } else if (command === 'state') { const s = state(log); console.log(`${s.rounds} rounds, ${s.accepted} kept, ${s.stale} since the last gain. ${s.stop ? `Stop: ${s.stop}.` : 'Go on.'}`); }
  else { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 8).map((l) => l.replace(/^ \* ?/, '')).join('\n')); process.exitCode = command ? 2 : 0; }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 2; });
