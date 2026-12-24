#!/usr/bin/env node
/**
 * second-nature · judge.mjs
 *
 * The Design Judgement Scale: 0 to 100, tied to reference pictures at known places, always given as a level, a place and
 * a width ("Competent, 52, likely 36 to 68"), never as a bare number. Its job is to refuse weak work. Between two decent
 * designs it says "too close to call", because that is the truth: working designers agree on only 62 to 69 of 100 pairs.
 *
 *   node judge.mjs scale                                        the five levels, and what a picture at each looks like
 *   node judge.mjs prepare a.html b.png --kind poster --brief "…" [--refs folder] [--out judging]
 *        makes one folder to hand over: faults to look for, and pairs to choose between, in both orders. The key stays outside.
 *   node judge.mjs settle answers-1.json answers-2.json --key judging-key.json
 *        faults first, then the place of each design, then: fix, reject, accept, or a person decides
 *   node judge.mjs ballot --key judging-key.json [--out ballot.html]      the same pairs as a page for people to click through
 *
 *   --kind    page, app, tool, poster, banner, social, slide, document, card, pack, game, mark, still
 *   --refs    pictures named by their place: 30-stock-template.png, 70-tide-poster.jpg. Default: ours for that kind, where we have them. none: only rank these against each other.
 *   --rounds  how often each pair is asked, each time in both orders (default 1)      --json   data      --force   write over
 *
 * Two answer files from two separate looks are needed before a fault stands. Whoever made the work may not judge it.
 * Several calls to one model are one opinion asked often: the width never shrinks below what one judge's taste can hide.
 *
 * Exits: 0 something was accepted or needs a person, 1 nothing was, 2 usage, 3 no browser.
 * Exports: LEVELS, FAULTS, level, fit, settle, pairsFor, prepare, ballot, text. Importing runs nothing.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { camera } from './eye/camera.mjs';
import { KINDS, look } from './eye/checks.mjs';
import { crop, encodePNG, fit as shrink, sheet } from './eye/raster.mjs';
import { sheetOf } from './eye.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });

/** Five places on the scale. One level up is chosen about four times in five. */
export const LEVELS = Object.freeze([
  { at: 10, name: 'Broken', sign: 'Cannot be read or used as it stands: cut off, too faint, colliding.' },
  { at: 30, name: 'Weak', sign: 'Works, but nobody decided anything: a stock template with the words changed.' },
  { at: 50, name: 'Competent', sign: 'A careful professional would deliver it. Nothing a client would name as wrong. Forgotten tomorrow.' },
  { at: 70, name: 'Strong', sign: 'One clear idea that belongs to this subject, carried through every part.' },
  { at: 90, name: 'Outstanding', sign: 'People who know the field would keep it as a reference.' },
]);
export const level = (place) => LEVELS[Math.max(0, Math.min(4, Math.floor(place / 20)))];

/** Yes means the fault is there, and the answer names the place. `hard` ones send the work back whatever its place on the scale. */
export const FAULTS = Object.freeze([
  ['read', true, 'Is there a word you cannot read, or have to lean in for?'],
  ['collide', true, 'Does anything overlap, get cut off or touch an edge by accident?'],
  ['purpose', true, 'After three seconds, would a stranger be unable to say what this is and what to do next?'],
  ['missing', true, 'Is a fact the brief asks for missing or wrong?'],
  ['untrue', true, 'Does it claim something nobody could prove: invented figures, quotes, customers, prizes?'],
  ['unfinished', true, 'Is anything a placeholder, an empty box, a broken picture or a part left at its default?'],
  ['place', true, 'Would it fail where it will really be met: its size, distance, light, a thumb, one colour?'],
  ['order', false, 'Do two things fight to be seen first?'],
  ['uneven', false, 'Do gaps, edges or corners that ought to match differ?'],
  ['split', false, 'Do some parts look as if they came from another design?'],
  ['feeling', false, 'Does it feel like the opposite of what the brief, or the moment it is read in, asks for?'],
].map(([id, hard, ask]) => Object.freeze({ id, hard, ask })));

/** One level is 20 places, and a level up wins 4 times in 5. */
const UNIT = 20 / Math.log(4);
/** How far one judge's taste may lie from other people's, in the unit of the fit. A placeholder until your own judge has been measured. */
export const TASTE = 0.7;
const Z80 = 1.2816;

/** Solve A x = b for a small symmetric matrix, and give the diagonal of its inverse too. */
function invert(A) {
  const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c] || 1e-12; for (let k = 0; k < 2 * n; k++) M[c][k] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = 0; k < 2 * n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r) => r.slice(n));
}

/**
 * Bradley-Terry by Newton steps. results: [{ a, b, won }] with won 1 (a), 0 (b) or 0.5 (tie, or a choice that turned with the order).
 * fixed: { name: place } for references. Each design starts with half a win and half a loss at 50, so a clean sweep stays finite.
 * → { name: { place, low, high, level, seen } }, the interval holding 80 per cent, taste included.
 */
export function fit(results, { fixed = {}, taste = TASTE, judges = 1 } = {}) {
  const names = [...new Set(results.flatMap((r) => [r.a, r.b]))].filter((n) => !(n in fixed)), at = (n) => (n in fixed ? (fixed[n] - 50) / UNIT : theta[names.indexOf(n)]), theta = names.map(() => 0), n = names.length;
  const seen = Object.fromEntries(names.map((x) => [x, results.filter((r) => r.a === x || r.b === x).length])); let C = [];
  for (let step = 0; step < 60; step++) {
    const g = names.map(() => 0), H = names.map(() => names.map(() => 0));
    const push = (i, j, won, x, w = 1) => { const p = 1 / (1 + Math.exp(-x)), v = w * p * (1 - p), d = w * (won - p); if (i >= 0) { g[i] += d; H[i][i] += v; } if (j >= 0) { g[j] -= d; H[j][j] += v; } if (i >= 0 && j >= 0) { H[i][j] -= v; H[j][i] -= v; } };
    for (const r of results) push(names.indexOf(r.a), names.indexOf(r.b), r.won, at(r.a) - at(r.b));
    for (let i = 0; i < n; i++) push(i, -1, 0.5, theta[i], 1);
    C = invert(H); let big = 0; for (let i = 0; i < n; i++) { let d = 0; for (let j = 0; j < n; j++) d += C[i][j] * g[j]; d = Math.max(-1.5, Math.min(1.5, d)); theta[i] += d; big = Math.max(big, Math.abs(d)); }
    if (big < 1e-7) break;
  }
  const marks = Object.values(fixed), floor = Math.max(0, Math.min(50, ...marks) - 10), roof = Math.min(100, Math.max(50, ...marks) + 10); // nothing can be placed far beyond the last reference
  const own = (taste * taste) / Math.max(1, judges), clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const out = Object.fromEntries(names.map((x, i) => { const half = Z80 * Math.sqrt(C[i][i] + own) * UNIT, place = Math.max(floor, Math.min(roof, 50 + theta[i] * UNIT)); return [x, { place: clamp(place), low: clamp(place - half), high: clamp(place + half), level: level(place).name, seen: seen[x] }]; }));
  const best = names.reduce((a, b) => (a === null || out[b].place > out[a].place ? b : a), null), i = names.indexOf(best);
  for (const [j, x] of names.entries()) out[x].top = x === best || (theta[i] - theta[j]) < Z80 * Math.sqrt(Math.max(0, C[i][i] + C[j][j] - 2 * C[i][j]) + 2 * own); // not clearly behind the best
  return out;
}

/** Which pairs to ask for: every design against every reference, designs against each other, and one check of the judge. Both orders each. */
export function pairsFor(designs, refs, { rounds = 1, shuffle = (list) => list } = {}) {
  const set = []; for (let k = 0; k < rounds; k++) {
    for (const d of designs) for (const r of refs) set.push([d, r.name], [r.name, d]);
    for (let i = 0; i < designs.length; i++) for (let j = i + 1; j < designs.length; j++) set.push([designs[i], designs[j]], [designs[j], designs[i]]);
  }
  const low = [...refs].sort((a, b) => a.at - b.at)[0], high = [...refs].sort((a, b) => b.at - a.at)[0];
  if (low && high && high.at - low.at >= 30) set.push([low.name, high.name], [high.name, low.name]);
  return shuffle(set).map(([a, b], i) => ({ id: String(i + 1).padStart(2, '0'), a, b }));
}

/** Answers of one or more judges, against the key. */
export function settle(answers, key) {
  if (!answers.length) throw usage('Give at least one answer file.');
  const names = Object.keys(key.designs).map((n) => key.designs[n]), refs = Object.fromEntries(key.refs.map((r) => [r.name, r.at])), out = { kind: key.kind, void: [], designs: [], judges: answers.length };
  const checks = key.pairs.filter((p) => p.a in refs && p.b in refs), sound = [];
  for (const [i, a] of answers.entries()) { // a judge who cannot tell a broken piece from a strong one is not used for the scale
    const who = a.judge || `answers ${i + 1}`, wrong = checks.filter((p) => { const said = String(a.pairs?.[p.id] || '').toUpperCase(); return said && said !== (refs[p.a] > refs[p.b] ? 'A' : 'B'); });
    if (a.pairs && checks.length && !checks.some((p) => a.pairs[p.id])) out.void.push(`${who} left out the pair that checks the judge.`); else if (wrong.length) out.void.push(`${who} put a weak reference above a strong one, so those choices are not used.`); else if (a.pairs) sound.push(a);
  }
  const results = [];
  for (const a of sound) {
    const said = new Map(); for (const p of key.pairs) { const v = String(a.pairs[p.id] || '').trim().toUpperCase(); if (!v) continue; if (!/^(A|B|TIE|=)$/.test(v)) throw usage(`Pair ${p.id}: answer A, B or tie, not "${a.pairs[p.id]}".`); if (p.a in refs && p.b in refs) continue; const two = [p.a, p.b].sort(), won = v === 'A' ? p.a : v === 'B' ? p.b : null, k = two.join('\n'); said.set(k, [...(said.get(k) || []), won]); }
    for (const [k, list] of said) { const [x, y] = k.split('\n'); for (let i = 0; i < list.length; i += 2) { const both = list.slice(i, i + 2), won = both.every((w) => w === both[0]) && both[0] ? (both[0] === x ? 1 : 0) : 0.5; for (let c = 0; c < both.length; c++) results.push({ a: x, b: y, won, turned: both.length === 2 && both[0] !== both[1] }); } }
  }
  const people = sound.filter((a) => a.who === 'person').length, models = sound.length > people ? 1 : 0; // one family of models is one opinion
  const places = results.length ? fit(results, { fixed: refs, judges: people + models }) : {}; out.turned = results.length ? Math.round((results.filter((r) => r.turned).length / results.length) * 100) / 100 : null;
  const looks = answers.filter((a) => a.faults), need = looks.length > 1 ? 2 : 1;
  for (const [n, name] of Object.entries(key.designs)) {
    const faults = FAULTS.map((f) => { const yes = looks.map((a) => a.faults[n]?.[f.id]).filter((v) => v && (v === true || v.yes === true)); return { ...f, said: yes.length, where: yes.map((v) => v.where).filter(Boolean) }; }).filter((f) => f.said);
    const stand = faults.filter((f) => f.said >= need), hard = [...(key.stops?.[name] || []).map((s) => ({ id: s.id, ask: s.said, hard: true, measured: true, where: [] })), ...stand.filter((f) => f.hard)], p = places[name] || null;
    const missing = looks.some((a) => !a.faults[n]); if (missing) out.void.push(`Design ${n} was not looked at in every answer file.`);
    const status = hard.length ? 'fix' : !p ? 'person' : p.high < 40 ? 'reject' : p.low > 40 && looks.length > 1 && key.refs.length ? 'accept' : 'person';
    out.designs.push({ n, name, status, place: p, hard, soft: stand.filter((f) => !f.hard), once: faults.filter((f) => f.said < need), why: hard.length ? 'a fault stands' : !p ? 'no usable choices' : p.high < 40 ? 'even the kindest reading is below competent' : p.low > 40 ? (looks.length > 1 ? 'even the harshest reading is competent' : 'only one look for faults') : 'the scale cannot tell' });
  }
  const rank = { accept: 0, person: 1, fix: 2, reject: 3 }; out.designs.sort((a, b) => rank[a.status] - rank[b.status] || (b.place?.place || 0) - (a.place?.place || 0));
  out.top = names.length > 1 ? out.designs.filter((d) => d.place?.top && d.status !== 'reject').map((d) => d.name) : []; out.placed = key.placed || null; return out;
}

/** The result in words. */
export function text(r) {
  const out = r.void.map((v) => `SET ASIDE   ${v}`), say = { accept: 'ACCEPT', person: 'A PERSON DECIDES', fix: 'FIX', reject: 'REJECT' };
  for (const d of r.designs) {
    out.push(`${say[d.status]}   ${basename(d.name)}${d.place ? `   ${d.place.level}, ${d.place.place}, likely ${d.place.low} to ${d.place.high} (${d.place.seen} choices)` : ''}   ${d.why}`);
    for (const f of d.hard) out.push(`     fix    ${f.id}: ${f.measured ? f.ask : f.where.join('; ') || f.ask}`); for (const f of d.soft) out.push(`     look   ${f.id}: ${f.where.join('; ') || f.ask}`); for (const f of d.once) out.push(`     once   ${f.id}: ${f.where.join('; ') || f.ask} Only one look saw it.`);
  }
  if (r.top.length > 1) out.push(`Too close to call between ${r.top.map((n) => basename(n)).join(', ')}: let a person choose by looking.`); else if (r.top.length === 1) out.push(`${basename(r.top[0])} is clearly ahead of the others.`);
  if (r.turned !== null && r.turned > 0.4) out.push(`${Math.round(r.turned * 100)} of 100 choices turned with the order. This judge is close to guessing here.`);
  if (r.placed) out.push(r.placed); return out.join('\n');
}

const HERE = fileURLToPath(new URL('.', import.meta.url)), OURS = join(HERE, '..', 'assets', 'judge');
/** References: files named by their place, 30-name.png. */
export function references(folder) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder).filter((f) => /^\d{1,3}-.+\.(png|jpe?g|webp|avif)$/i.test(f)).sort().map((f) => ({ name: f.replace(/\.[^.]+$/, ''), at: Number(/^\d+/.exec(f)[0]), file: join(folder, f) })).filter((r) => r.at >= 0 && r.at <= 100);
}

const shuffled = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = randomInt(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const matted = (image, w, h) => { const k = Math.min(w / image.width, h / image.height), im = k < 1 ? shrink(image, Math.max(image.width, image.height) * k) : image, data = new Uint8ClampedArray(w * h * 4).fill(236); for (let i = 3; i < data.length; i += 4) data[i] = 255; const ox = Math.floor((w - im.width) / 2), oy = Math.floor((h - im.height) / 2); for (let y = 0; y < im.height && y + oy < h; y++) for (let x = 0; x < im.width && x + ox < w; x++) { const s = (y * im.width + x) * 4, o = ((y + oy) * w + x + ox) * 4, a = im.data[s + 3] / 255; for (let c = 0; c < 3; c++) data[o + c] = im.data[s + c] * a + data[o + c] * (1 - a); } return { width: w, height: h, data }; };

/** Everything a judge needs, in one folder, and the key beside it. */
export async function prepare(targets, { kind = 'page', brief = '', refs = null, out = 'judging', rounds = 1, only = null, media = null, dark = false, cam = null } = {}) {
  const K = KINDS[kind]; if (!K) throw usage(`--kind is one of ${Object.keys(KINDS).join(', ')}.`); if (!targets.length) throw usage('Name at least one design.');
  const dir = resolve(out), shelf = refs === 'none' ? [] : references(refs || join(OURS, kind)); if (refs && refs !== 'none' && !shelf.length) throw usage(`${refs} holds no pictures named by their place, such as 30-template.png.`);
  if (targets.length + shelf.length < 2) throw usage(`One design and no references: there is nothing to compare it with. Give --refs a folder of pictures named by their place (30-template.png, 50-solid.png, 70-strong.png).`);
  const eye = cam || await camera(), shots = new Map(), stops = {};
  try {
    for (const t of targets) { const s = await eye.take(t, { width: K.width, height: K.height, full: !!K.full, only, media, dark }), r = look(s, { kind }); shots.set(t, { ...s, seen: r.seen, checks: r.checks }); stops[t] = r.checks.filter((c) => c.stop).map(({ id, said }) => ({ id, said })); }
    for (const r of shelf) shots.set(r.name, await eye.take(r.file, { width: K.width, height: K.height }));
  } finally { if (!cam) await eye.close(); }
  mkdirSync(join(dir, 'designs'), { recursive: true }); mkdirSync(join(dir, 'pairs'), { recursive: true });
  const order = shuffled(targets), designs = Object.fromEntries(order.map((t, i) => [i + 1, t])), pairs = pairsFor(targets, shelf, { rounds, shuffle: shuffled });
  for (const [n, t] of Object.entries(designs)) {
    const s = shots.get(t); writeFileSync(join(dir, 'designs', `${n}.png`), encodePNG(sheetOf(s, { seen: s.seen, kind })));
    const small = [...s.texts].filter((x) => x.text.length > 2).sort((a, b) => a.size - b.size)[0], cx = small ? (small.x + small.w / 2) * s.scale : s.image.width * 0.5, cy = small ? (small.y + small.h / 2) * s.scale : s.image.height * 0.8, w = Math.min(s.image.width, 720), h = Math.min(s.image.height, 420), x = Math.round(Math.max(0, Math.min(s.image.width - w, cx - w / 2))), y = Math.round(Math.max(0, Math.min(s.image.height - h, cy - h / 2)));
    writeFileSync(join(dir, 'designs', `${n}-close.png`), encodePNG(crop(s.image, x, y, w, h)));
  }
  const wide = K.width >= K.height, W = wide ? 640 : 460, H = wide ? 420 : 640;
  for (const p of pairs) writeFileSync(join(dir, 'pairs', `${p.id}.png`), encodePNG(sheet([[{ image: matted(shots.get(p.a).image, W, H), title: 'a' }, { image: matted(shots.get(p.b).image, W, H), title: 'b' }]], { gap: 20 })));
  writeFileSync(join(dir, 'read-me.md'), paper({ n: targets.length, pairs, brief, kind }));
  const key = { version: 1, kind, brief, designs, refs: shelf.map(({ name, at }) => ({ name, at })), pairs, stops, placed: !refs && shelf.length ? 'The references were placed by us, not by a panel of people. Read the level, and put more trust in the faults.' : null }, file = `${dir}-key.json`;
  writeFileSync(file, `${JSON.stringify({ ...key, files: Object.fromEntries(shelf.map((r) => [r.name, r.file])) }, null, 1)}\n`); return { dir, key: file, designs, refs: key.refs, pairs: pairs.length, stops };
}

const paper = ({ n, pairs, brief, kind }) => `# Judge ${n} ${n === 1 ? 'design' : 'designs'} (${KINDS[kind].name})

You did not make these. Do not guess who did. Open nothing outside this folder.
${brief ? `\n**The brief.** ${brief}\n` : ''}
## 1. Faults

For each design look at \`designs/<number>.png\` (as made, what pulls first, half-closed eyes, no colour, small) and \`designs/<number>-close.png\` (the smallest words at full size).
Answer each question yes or no. A yes names the place in the picture.

${FAULTS.map((f) => `- **${f.id}**: ${f.ask}`).join('\n')}

## 2. Pairs

For each picture in \`pairs/\`, one at a time: say to yourself in one sentence what A is and what B is, then answer one question.

**Which would you put in front of this client?** A, B, or tie. Judge the idea and how it is carried out. Tidy is not the same as good, and a rough piece can be the better one.
The same pair comes back in the other order. Do not look for it.

## Answer with JSON only

{ "judge": "who you are, with the exact model or role", "who": "model or person (you, the judge)",
  "faults": { ${Array.from({ length: Math.min(n, 2) }, (_, i) => `"${i + 1}": { ${FAULTS.slice(0, 2).map((f) => `"${f.id}": { "yes": false, "where": "" }`).join(', ')}, … }`).join(', ')}${n > 2 ? ', …' : ''} },
  "pairs": { ${pairs.slice(0, 3).map((p) => `"${p.id}": "A"`).join(', ')}, … up to "${pairs.at(-1).id}" } }
`;

/** The pairs as one page that works from a file, for people: two pictures, two keys, a file at the end. */
export async function ballot(key, { cam = null } = {}) {
  const eye = cam || await camera(), K = KINDS[key.kind], pics = {};
  try { for (const name of new Set(key.pairs.flatMap((p) => [p.a, p.b]))) { const s = await eye.take(key.files?.[name] || name, { width: K.width, height: K.height, full: !!K.full }); pics[name] = `data:image/png;base64,${encodePNG(shrink(s.image, 900)).toString('base64')}`; } } finally { if (!cam) await eye.close(); }
  const ids = Object.keys(pics), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Which one?</title>
<style>:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;height:100dvh;display:grid;grid-template-rows:auto 1fr auto;background:#ececec;color:#222;font:17px/1.45 system-ui,sans-serif}header,footer{padding:14px 20px;display:flex;gap:16px;align-items:baseline;flex-wrap:wrap}h1{font-size:19px;margin:0;font-weight:600}header p{margin:0;color:#555;max-width:70ch}main{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:0 20px;min-height:0}main button{all:unset;cursor:pointer;display:grid;place-items:center;min-height:0;border-radius:6px;outline-offset:4px}main button:focus-visible,footer button:focus-visible{outline:3px solid #1b4fd8}main img{max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 1px 3px #0003}main button:hover img{box-shadow:0 0 0 4px #222}footer{align-items:center}footer button{font:inherit;padding:10px 18px;border:1px solid #999;border-radius:6px;background:#fff;color:#222;cursor:pointer;min-height:44px}footer span{margin-left:auto;font-variant-numeric:tabular-nums;color:#555}@media(max-width:640px){main{grid-template-columns:1fr;grid-template-rows:1fr 1fr}}</style>
<header><h1>Which would you put in front of this client?</h1><p>${esc(key.brief || 'Judge the idea and how it is carried out.')}</p></header>
<main><button id="a" aria-label="Choose the first"><img id="ia" alt="First design"></button><button id="b" aria-label="Choose the second"><img id="ib" alt="Second design"></button></main>
<footer><button id="t">Too close to call</button><button id="u">Back one</button><span id="n"></span></footer>
<script>const P=${JSON.stringify(ids.map((i) => pics[i]))},Q=${JSON.stringify(key.pairs.map((p) => [p.id, ids.indexOf(p.a), ids.indexOf(p.b)]))},$=(i)=>document.getElementById(i),R={};let k=0;
const show=()=>{if(k>=Q.length){const o={judge:'a person',who:'person',pairs:R},l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));l.download='answers-'+Date.now().toString(36)+'.json';document.querySelector('main').innerHTML='<p style="grid-column:1/-1;place-self:center;font-size:22px">Done. Thank you. Your answers are in the file that was just saved.</p>';$('t').hidden=true;$('n').textContent='';l.click();return}const q=Q[k];$('ia').src=P[q[1]];$('ib').src=P[q[2]];$('n').textContent=(k+1)+' of '+Q.length};
const say=(v)=>{if(k<Q.length){R[Q[k][0]]=v;k++;show()}};$('a').onclick=()=>say('A');$('b').onclick=()=>say('B');$('t').onclick=()=>say('tie');$('u').onclick=()=>{if(k>0&&k<Q.length){k--;show()}};addEventListener('keydown',(e)=>{if(e.key==='ArrowLeft')say('A');else if(e.key==='ArrowRight')say('B');else if(e.key==='ArrowDown')say('tie')});show()</script></html>`;
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; }, flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); };
  try {
    const json = flag('json'), force = flag('force'), dark = flag('dark'), help = flag('help'), kind = take('kind') || 'page', brief = take('brief') || '', refs = take('refs') || null, out = take('out'), keyFile = take('key'), rounds = Number(take('rounds') || 1), only = take('only') || null, media = take('media') || null, odd = argv.find((a) => a.startsWith('--')), [verb, ...rest] = argv;
    if (odd) throw usage(`${odd} is not an option of this command.`); if (!(rounds >= 1 && rounds <= 5)) throw usage('--rounds is 1 to 5. More questions to one judge do not make it truer.');
    const open = (f) => { if (!f || !existsSync(f)) throw usage(f ? `No such file: ${f}` : 'Name the key: --key judging-key.json'); try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { throw usage(`${f} is not valid JSON: ${e.message}`); } };
    if (!verb || help) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = help ? 0 : 2; } else if (verb === 'scale') console.log(json ? JSON.stringify(LEVELS, null, 2) : `${LEVELS.map((l) => `${String(l.at).padStart(3)}  ${l.name.padEnd(12)} ${l.sign}`).join('\n')}\n\nOne level up is chosen about 4 times in 5. Under about 8 places nobody can see the difference.`); else if (verb === 'prepare') {
      const dir = out || 'judging'; if (!force && (existsSync(dir) || existsSync(`${resolve(dir)}-key.json`))) throw usage(`${dir} is already there. Choose another --out, or add --force.`);
      const r = await prepare(rest, { kind, brief, refs, out: dir, rounds, only, media, dark }); const stopped = Object.entries(r.stops).filter(([, s]) => s.length);
      console.log(json ? JSON.stringify(r, null, 2) : [...stopped.map(([t, s]) => `Before anybody judges it, fix ${basename(t)}: ${s[0].said}`), `Give ${basename(r.dir)}/ to a judge who did not make these: a fresh agent with nothing but that folder, or a person. Ask twice, separately.`, `${r.pairs} pairs${r.refs.length ? `, against ${r.refs.length} references` : ', no references: this can rank them, but not say how good they are'}. For people: node judge.mjs ballot --key ${basename(r.key)}`, `Then: node judge.mjs settle answers-1.json answers-2.json --key ${basename(r.key)}`].join('\n'));
    } else if (verb === 'settle') { const r = settle(rest.map(open), open(keyFile)); console.log(json ? JSON.stringify(r, null, 2) : text(r)); process.exitCode = r.designs.some((d) => d.status === 'accept' || d.status === 'person') ? 0 : 1; } else if (verb === 'ballot') {
      const file = out || 'ballot.html'; if (!force && existsSync(file)) throw usage(`${file} is already there. Choose another --out, or add --force.`); if (extname(file) !== '.html') throw usage('--out is an .html file.');
      const page = await ballot(open(keyFile)); writeFileSync(file, page); console.log(json ? JSON.stringify({ wrote: file, bytes: page.length }) : `Wrote ${file}. Send it to people who did not make the work. Each saves an answer file; settle them all together.`);
    } else throw usage(`There is no "judge ${verb}". Use scale, prepare, settle or ballot.`);
  } catch (e) { if (!e.code || !/^E(USAGE|NOBROWSER|NOTARGET|MEASURE)$/.test(e.code)) throw e; console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; }
}
