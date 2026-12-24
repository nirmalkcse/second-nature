#!/usr/bin/env node
/**
 * second-nature · measure.mjs
 *
 * Did it work? One question for each kind of work, the people it takes, and sums that say how sure an answer is.
 * Decide the pass line before you look. A number without its width is not a result.
 *
 *   node measure.mjs plan poster [--out plan.md]        what to ask, of how many, and what counts as yes
 *   node measure.mjs rate 16/20 [--pass 70]             a share, with its width
 *   node measure.mjs versus 11/20 18/20                 two versions, different people
 *   node measure.mjs prefer 21/30                       which do you like better: is it more than chance?
 *   node measure.mjs times 34,41,52,58 [66,71,90,120]   task times, one version or two
 *   node measure.mjs sus answers.csv                    System Usability Scale: ten answers from 1 to 5 on each line
 *   node measure.mjs need --margin 10 | --from 50 --to 70 | --split 65          how many people
 *   --json   data
 *
 * Sums as in references/quantitative-ux.md: adjusted Wald for shares, log times for durations, Newcombe for a difference.
 * Widths hold the true value 95 times in 100, if the people asked are like the people it is for.
 *
 * Exits: 0 ok (or the pass line was met), 1 the pass line was clearly missed or cannot be told yet, 2 usage.
 * Exports: share, versus, prefer, times, sus, need, plan. Importing runs nothing.
 */
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { card } from './pack.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const Z = 1.959964, POWER = 0.841621;

const lgamma = (x) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const k of c) s += k / ++y; return -t + Math.log((2.5066282746310005 * s) / x); };
function tBelow(t, df) { const k = Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) / Math.sqrt(df * Math.PI), f = (u) => k * (1 + (u * u) / df) ** (-(df + 1) / 2), n = 800, h = Math.abs(t) / n; let s = f(0) + f(Math.abs(t)); for (let i = 1; i < n; i++) s += f(i * h) * (i % 2 ? 4 : 2); return t >= 0 ? 0.5 + (s * h) / 3 : 0.5 - (s * h) / 3; }
export const tAt = (p, df) => { let lo = 0, hi = 700; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (tBelow(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; };
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, spread = (l) => { const m = mean(l); return Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / (l.length - 1)); };

/** x of n → { x, n, share, low, high } (adjusted Wald). */
export function share(x, n) {
  if (!(Number.isInteger(x) && Number.isInteger(n) && n > 0 && x >= 0 && x <= n)) throw usage(`${x}/${n} is not a count out of a total, such as 16/20.`);
  const m = n + Z * Z, p = (x + (Z * Z) / 2) / m, w = Z * Math.sqrt((p * (1 - p)) / m); return { x, n, share: x / n, low: Math.max(0, p - w), high: Math.min(1, p + w) };
}
const wilson = (x, n) => { const p = x / n, d = 1 + (Z * Z) / n, c = p + (Z * Z) / (2 * n), w = Z * Math.sqrt((p * (1 - p)) / n + (Z * Z) / (4 * n * n)); return [(c - w) / d, (c + w) / d]; };
/** Two shares from different people → the difference (second less first) with its width (Newcombe). */
export function versus([x1, n1], [x2, n2]) {
  const a = share(x1, n1), b = share(x2, n2), [l1, u1] = wilson(x1, n1), [l2, u2] = wilson(x2, n2), d = b.share - a.share;
  const low = d - Math.sqrt((b.share - l2) ** 2 + (u1 - a.share) ** 2), high = d + Math.sqrt((u2 - b.share) ** 2 + (a.share - l1) ** 2); return { a, b, diff: d, low, high, sure: low > 0 ? 'second' : high < 0 ? 'first' : null };
}
/** Of n people x chose one of two. Exact two-sided chance of a split at least this uneven from coin tosses. */
export function prefer(x, n) { const s = share(x, n), k = Math.max(x, n - x), choose = (r) => Math.exp(lgamma(n + 1) - lgamma(r + 1) - lgamma(n - r + 1) - n * Math.LN2); let p = 0; for (let r = k; r <= n; r++) p += choose(r); return { ...s, chance: Math.min(1, 2 * p) }; }
/** Durations: the middle on the log scale, with its width; for two lists, how many times as long the second takes. */
export function times(a, b = null) {
  for (const l of [a, b]) if (l && (l.length < 2 || l.some((v) => !(v > 0)))) throw usage('Times are at least two numbers above zero, separated by commas.');
  const one = (l) => { const g = l.map(Math.log), m = mean(g), e = (tAt(0.975, g.length - 1) * spread(g)) / Math.sqrt(g.length); return { n: l.length, middle: Math.exp(m), low: Math.exp(m - e), high: Math.exp(m + e) }; }; if (!b) return one(a);
  const A = a.map(Math.log), B = b.map(Math.log), va = spread(A) ** 2 / A.length, vb = spread(B) ** 2 / B.length, df = va + vb ? (va + vb) ** 2 / (va ** 2 / (A.length - 1) + vb ** 2 / (B.length - 1)) : A.length + B.length - 2, d = mean(B) - mean(A), e = tAt(0.975, df) * Math.sqrt(va + vb), low = Math.exp(d - e), high = Math.exp(d + e);
  return { a: one(a), b: one(b), ratio: Math.exp(d), low, high, sure: high < 1 ? 'second' : low > 1 ? 'first' : null };
}
/** Ten answers a person, 1 to 5, in the order of the questionnaire → the mean score with its width. About 68 is usual. */
export function sus(rows) {
  const scores = rows.map((r, i) => { if (r.length !== 10 || r.some((v) => !(v >= 1 && v <= 5))) throw usage(`Line ${i + 1} needs ten answers from 1 to 5; it has ${r.length}: ${r.join(',')}`); return 2.5 * r.reduce((s, v, k) => s + (k % 2 ? 5 - v : v - 1), 0); });
  if (scores.length < 2) throw usage('One person is not a score. Ask at least five to find faults, twenty to report it.'); const m = mean(scores), e = (tAt(0.975, scores.length - 1) * spread(scores)) / Math.sqrt(scores.length); return { n: scores.length, score: m, low: Math.max(0, m - e), high: Math.min(100, m + e), scores };
}
/** How many people. margin: a share to within ± that many points. from, to: to see that change four times in five, per version. split: a preference of that many in 100. */
export function need({ margin = null, from = null, to = null, split = null, p = 50 } = {}) {
  const ok = (v) => v > 0 && v < 100; if (margin !== null) { if (!ok(margin)) throw usage('--margin is points out of 100, such as 10.'); const q = p / 100; return { people: Math.ceil((Z * Z * q * (1 - q)) / (margin / 100) ** 2 - Z * Z), per: 'in all' }; }
  if (from !== null || to !== null) { if (!ok(from) || !ok(to) || from === to) throw usage('--from and --to are two different shares out of 100, such as --from 50 --to 70.'); const a = from / 100, b = to / 100; return { people: Math.ceil(((Z + POWER) ** 2 * (a * (1 - a) + b * (1 - b))) / (a - b) ** 2), per: 'for each version' }; }
  if (split !== null) { if (!ok(split) || split === 50) throw usage('--split is the larger side out of 100, such as 65.'); const q = split / 100; return { people: Math.ceil(((Z * 0.5 + POWER * Math.sqrt(q * (1 - q))) / (q - 0.5)) ** 2), per: 'in all' }; }
  throw usage('Say what you need to see: --margin 10, or --from 50 --to 70, or --split 65.');
}

/** A page to work from: the questions of one card, what counts as yes, and room for the answers. */
export function plan(id, { dir = '.' } = {}) {
  const p = card(id, { dir });
  return `# Did it work? ${p.name}\n\n${p.for}\n\nChoose one measure as the one that counts, and write the pass line now, before anybody sees the work.\n\n${p.measures.map((m, i) => `## ${i + 1}. ${m.what}\n\n- How: ${m.how}\n- Good: ${m.good}\n- Trust in this measure: ${({ A: 'A, shown more than once', B: 'B, one good study', C: 'C, common practice', D: 'D, weak or disputed' })[m.grade] || m.grade}\n- Pass line, agreed before looking: ______\n- Result: ___ of ___ people   (then: sn measure rate __/__ --pass __)\n`).join('\n')}\n## Who was asked\n\n- People like those it is for: ______   Not colleagues, not the client.\n- Where and how it was shown, at what size: ______\n- What was not tested: ______\n`;
}

const pc = (v) => `${Math.round(v * 100)}`, s1 = (v) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10), pair = (t) => { const m = /^(\d+)\s*\/\s*(\d+)$/.exec(t || ''); if (!m) throw usage(`Write counts as 16/20, not "${t ?? ''}".`); return [Number(m[1]), Number(m[2])]; }, list = (t) => { const l = String(t || '').split(/[,;\s]+/).filter(Boolean).map(Number); if (!l.length || l.some(Number.isNaN)) throw usage(`Write times as 34,41,52, not "${t ?? ''}".`); return l; };
const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; }, flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); }, num = (n) => { const v = take(n); if (v === undefined) return null; if (Number.isNaN(Number(v))) throw usage(`--${n} is a number.`); return Number(v); };
  try {
    const json = flag('json'), help = flag('help'), force = flag('force'), out = take('out'), dir = take('dir') || '.', pass = num('pass'), ask = { margin: num('margin'), from: num('from'), to: num('to'), split: num('split') }, odd = argv.find((a) => a.startsWith('--')), [verb, ...rest] = argv; if (odd) throw usage(`${odd} is not an option of this command.`);
    let data, say, ok = true;
    if (!verb || help) { say = readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim(); if (!help) process.exitCode = 2; } else if (verb === 'plan') { if (!rest[0]) throw usage('Name a card: sn measure plan poster'); const t = plan(rest.join(' '), { dir }); if (out) { if (existsSync(out) && !force) throw usage(`${out} is already there. Add --force to write over it.`); writeFileSync(out, t); say = `Wrote ${out}. Fill in the pass line before anybody sees the work.`; } else say = t; data = { plan: t, wrote: out || null }; } else if (verb === 'rate') {
      const r = data = share(...pair(rest[0])); say = `${r.x} of ${r.n}: ${pc(r.share)}%, likely ${pc(r.low)} to ${pc(r.high)}.`; if (pass !== null) { const q = pass / 100; data.pass = r.low >= q ? 'met' : r.high < q ? 'missed' : 'open'; ok = data.pass === 'met'; say += data.pass === 'met' ? ` The pass line of ${pass}% is met.` : data.pass === 'missed' ? ` The pass line of ${pass}% is missed.` : ` The pass line of ${pass}% lies inside that width: it cannot be told yet.`; } else if (r.n < 20) say += ' Enough to find faults, too few to report a rate.';
    } else if (verb === 'versus') { const r = data = versus(pair(rest[0]), pair(rest[1])); say = `First ${pc(r.a.share)}%, second ${pc(r.b.share)}%. The second is ${r.diff >= 0 ? 'ahead' : 'behind'} by ${pc(Math.abs(r.diff))} points, likely ${pc(r.low)} to ${pc(r.high)}. ${r.sure ? `The ${r.sure} is better.` : 'No difference was shown; that is not proof that there is none.'}`; } else if (verb === 'prefer') { const r = data = prefer(...pair(rest[0])); say = `${r.x} of ${r.n} chose it: ${pc(r.share)}%, likely ${pc(r.low)} to ${pc(r.high)}. Coin tosses would split this unevenly ${r.chance < 0.001 ? 'less than once in 1,000 times' : `${s1(r.chance * 100)} times in 100`}. ${r.chance < 0.05 ? 'More than chance.' : 'Not more than chance can do.'} Liking is not the same as working.`; } else if (verb === 'times') {
      const r = data = times(list(rest[0]), rest[1] ? list(rest[1]) : null); say = rest[1] ? `First ${s1(r.a.middle)}, second ${s1(r.b.middle)}. The second takes ${Math.round(r.ratio * 100) / 100} times as long, likely ${Math.round(r.low * 100) / 100} to ${Math.round(r.high * 100) / 100}. ${r.sure ? `The ${r.sure} is quicker.` : 'No difference was shown.'}` : `Middle ${s1(r.middle)}, likely ${s1(r.low)} to ${s1(r.high)}, from ${r.n} people. Count only attempts that succeeded, and none where people were talking.`;
    } else if (verb === 'sus') { if (!rest[0] || !existsSync(rest[0])) throw usage(rest[0] ? `No such file: ${rest[0]}` : 'Name the file: ten answers from 1 to 5 on each line.'); const rows = readFileSync(rest[0], 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => /^\d/.test(l)).map((l) => l.split(/[,;\t ]+/).map(Number)), r = data = sus(rows); say = `SUS ${Math.round(r.score)}, likely ${Math.round(r.low)} to ${Math.round(r.high)}, from ${r.n} people. About 68 is usual. ${r.low > 68 ? 'Better than usual.' : r.high < 68 ? 'Worse than usual.' : 'It cannot be told apart from the usual.'}`; } else if (verb === 'need') { const r = data = need(ask); say = `${r.people} people ${r.per}.`; } else throw usage(`There is no "measure ${verb}". Use plan, rate, versus, prefer, times, sus or need.`);
    console.log(json && data ? JSON.stringify(data, null, 2) : say); if (!ok) process.exitCode = 1;
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
