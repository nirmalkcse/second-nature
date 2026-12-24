#!/usr/bin/env node
/**
 * second-nature · sign.mjs
 *
 * Signs, shop boards, vinyl banners, hoardings, vehicle sides and stands: what size the letters must be before
 * anyone designs, what is wrong with the finished artwork, and how the board looks from where people stand.
 *
 *   node sign.mjs plan  --size 6x2m --distance 40m                    smallest letters, pixels, safe area, seams, wind, file
 *   node sign.mjs plan  --size 6x2m --speed 50kmh --words 6           the same for people driving towards it
 *   node sign.mjs plan  --size 12x4ft --side on --lanes 2 --setback 3m --scripts tamil,english,hindi --place chennai
 *   node sign.mjs check art.html --size 6x2m --distance 40m           measures the artwork: svg, html, png, jpg, webp or pdf
 *   node sign.mjs see   art.html --size 6x2m --distance 40m [--light glare] [--out seen.png]
 *
 * Shared   --size WxH with mm, cm, m, in or ft · --distance 40m (facing: along the way they come; side on: straight across,
 *          from the far lane) · --side facing|on · --lanes 2 --setback 3m (side on, instead of a distance) · --speed 50kmh or 30mph
 *          --street quiet|busy|crowded · --near 3m (small print may wait until people are this close) · --finish hem,eyelets
 *          (also pocket, rollup, frame, none) · --roll 3.2m · --place chennai · --json
 * plan     --words 6 · --scripts tamil,english · --turn (drivers must turn in before the board) · --caps · --name kestle-fence
 * check    --only "#art" (default: the element with id art, else the whole page) · --set key=value (a data attribute of <html>)
 *          --bleed 50mm (the file runs past the trim) · --backlit
 * see      --light day|glare|dusk|night · --sight 20/20 · --out file.png · --force
 *
 * Letters  facing: United States Sign Council 2018, 30 ft of distance per inch of capital, less in busy streets.
 *          side on: the same guide's parallel-sign equation, inches = (lanes × 10 + setback in feet) ÷ 5.
 * Artwork  live words are measured one by one; words drawn as outlines by data-stop="1" with a <title>, or else from the pixels.
 * Exit 0 clean, 1 something to fix, 2 usage, 3 no browser. A png or pdf needs none.
 *
 * Exports: length, area, speedOf, letterFacing, letterSideOn, readingTime, wordsIn, sideOnWindow, eyePpi, pixels, workingScale,
 * edgesOf, seams, wind, lawFor, scriptOf, heights, makeSpec, need, plan, describePlan, measure, rowsOf, judge, report, seen, load.
 * Importing this module runs nothing.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { camera } from './eye/camera.mjs';
import { look, onGround } from './eye/checks.mjs';
import { blurPlane, deltaE, encodePNG, fit, labOf, linear, planes, resize, sheet } from './eye/raster.mjs';
import { readPDF } from './eye/pdf-read.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d;
const DATA = new URL('../assets/large-format.json', import.meta.url);
let data = null;
/** assets/large-format.json: sizes, finishes, materials and laws. */
export const load = () => (data ||= JSON.parse(readFileSync(DATA, 'utf8')));

// ------------------------------------------------------------------ units

const MM = { mm: 1, cm: 10, m: 1000, in: 25.4, inch: 25.4, '"': 25.4, ft: 304.8, feet: 304.8, "'": 304.8 };
const UNIT = '(mm|cm|m|inch|in|feet|ft|"|\')', NUM = '(\\d+(?:[.,]\\d+)?)';
const num = (s) => Number(s.replace(',', '.'));

/** "40m", "130 ft" → millimetres. A number without a unit is refused: 40 metres and 40 feet are both ordinary answers. */
export function length(text, what = 'length') {
  const m = new RegExp(`^\\s*${NUM}\\s*${UNIT}\\s*$`, 'i').exec(String(text));
  if (!m || !(num(m[1]) > 0)) throw usage(`--${what} needs a number and a unit, such as 40m or 130ft. This one is "${text}".`);
  return num(m[1]) * MM[m[2].toLowerCase()];
}
/** "6x2m", "20 x 10 ft", "850×2000mm", "6m x 200cm" → { w, h } in millimetres, width first. */
export function area(text) {
  const m = new RegExp(`^\\s*${NUM}\\s*${UNIT}?\\s*[x×*]\\s*${NUM}\\s*${UNIT}\\s*$`, 'i').exec(String(text ?? ''));
  if (!m || !(num(m[1]) > 0 && num(m[3]) > 0)) throw usage(`--size is width x height with a unit, such as 6x2m, 850x2000mm or 20x10ft.${text ? ` This one is "${text}".` : ''}`);
  return { w: num(m[1]) * MM[(m[2] || m[4]).toLowerCase()], h: num(m[3]) * MM[m[4].toLowerCase()] };
}
/** "50kmh", "50 km/h", "30mph" → metres per second. */
export function speedOf(text) {
  const m = new RegExp(`^\\s*${NUM}\\s*(km/?h|kph|mph|m/s)\\s*$`, 'i').exec(String(text));
  if (!m || !(num(m[1]) > 0)) throw usage(`--speed needs a number and a unit, such as 50kmh or 30mph. This one is "${text}".`);
  return num(m[1]) * ({ mph: 0.44704, 'm/s': 1 }[m[2].toLowerCase()] ?? 1 / 3.6);
}

// ------------------------------------------------------------------ reading at a distance

/** Feet of distance per inch of capital, for a driver who just passes the eyesight test. United States Sign Council (USSC) 2018, table 4 and page 17. */
export const INDEX = 30;
/** How much the street takes away, and how long things take there: USSC 2018, pages 12, 18 and 19. Seconds; back = looking back at the road, per letter. */
export const STREETS = Object.freeze({
  quiet: { keep: 1, detect: 0.5, back: 0.02, turn: 4 },
  busy: { keep: 0.83, detect: 1, back: 0.04, turn: 5 },
  crowded: { keep: 0.67, detect: 1, back: 0.04, turn: 6 },
});
const CAPS = 1.15, FT = 0.3048, LANE = 10 * FT, ARCMIN = Math.tan(Math.PI / 180 / 60); // capitals only: 15% more height, USSC 2018 page 15; one minute of arc = 0.29 mm per metre

/** Smallest capital in mm, for a board that faces the reader `metres` away. */
export const letterFacing = (metres, { index = INDEX, street = 'quiet', caps = false } = {}) => (metres * 1000) / (index * STREETS[street].keep * 12) * (caps ? CAPS : 1);
/** Smallest capital in mm, for a board that lies flat along the road. `metres` is straight across, from the far lane. USSC 2018 equations 1 and 2, pages 48 and 49. */
export const letterSideOn = (metres, { index = INDEX, street = 'quiet', caps = false } = {}) => ((metres / FT) / ((index * STREETS[street].keep) / 6)) * 25.4 * (caps ? CAPS : 1);
/** Seconds a driver needs: seeing it, reading it, looking back at the road, and turning in when `turn` is set. USSC 2018 table 2. */
export const readingTime = (letters, { street = 'quiet', turn = false } = {}) => { const s = STREETS[street]; return s.detect + letters * (0.1 + s.back) + (turn ? s.turn : 0); };
/** How many five-letter words fit in that many seconds. */
export const wordsIn = (seconds, { street = 'quiet', turn = false } = {}) => { const s = STREETS[street]; return Math.max(0, Math.floor((seconds - s.detect - (turn ? s.turn : 0)) / (5 * (0.1 + s.back)) + 1e-9)); };
/** Seconds a board flat along the road can be read, from 30° until the driver is beside it. Matches USSC 2018 table 6. */
export const sideOnWindow = (metres, v) => metres / Math.tan(Math.PI / 6) / v;

/** Pixels per inch that normal sight can tell apart at that distance: one minute of arc each. */
export const eyePpi = (metres) => 25.4 / (metres * 1000 * ARCMIN);
/**
 * Pixels per inch at full size: limit (the eye), least (what to refuse below), send (what to supply).
 * least is never under 18, the lowest figure owners of large boards publish (OAAA 18 to 25; an Australian owner 18).
 * send is twice the eye's limit, at least 50, which a German poster printer asks for, and at most 300.
 */
export function pixels({ w, h }, nearest) {
  const limit = eyePpi(nearest), send = Math.min(300, Math.max(50, Math.ceil((limit * 2) / 10) * 10)), least = Math.min(send, Math.max(18, limit));
  return { limit: round(limit, 1), least: Math.round(least), send, px: [Math.round((w / 25.4) * send), Math.round((h / 25.4) * send)], at300: [Math.round((w / 25.4) * 300), Math.round((h / 25.4) * 300)] };
}
/** Work at full size while the page stays under 5,080 mm, where PDF pages and many artboards stop; above that at a tenth. */
export const workingScale = ({ w, h }, bleed = 50) => (Math.max(w, h) + bleed * 2 <= 5080 ? 1 : Math.max(w, h) + bleed * 2 <= 50_800 ? 0.1 : 0.01);

// ------------------------------------------------------------------ making

const four = (v) => (typeof v === 'number' ? { top: v, right: v, bottom: v, left: v } : v);
/** A stand when it has a stand's proportions; otherwise a hemmed banner with eyelets. Only a guess, and plan() says so. */
export const guessFinish = ({ w, h }) => (h / w >= 1.6 && w >= 550 && w <= 1550 && h >= 1500 && h <= 2300 ? ['rollup'] : ['hem', 'eyelets']);

/** What the finishing takes away: hidden (sewn, punched, inside a stand), safe (keep words inside this), and the eyelets. All in mm from the trim. */
export function edgesOf({ w, h }, finish = ['hem', 'eyelets']) {
  const kinds = load().finishes, short = Math.min(w, h), hidden = { top: 0, right: 0, bottom: 0, left: 0 };
  for (const f of finish) { const k = kinds[f]; if (!k) throw usage(`--finish knows ${Object.keys(kinds).join(', ')}. "${f}" is not one of them.`); const e = four(k.hidden); for (const s of Object.keys(hidden)) hidden[s] = Math.max(hidden[s], e[s]); }
  const soft = finish.some((f) => f === 'hem' || f === 'eyelets' || f === 'pocket'), clear = soft ? Math.max(Math.min(75, short * 0.09), short * 0.05) : Math.min(Math.max(20, short * 0.045), 150), safe = {};
  for (const s of Object.keys(hidden)) safe[s] = Math.round(Math.max(clear, hidden[s] ? hidden[s] + Math.min(20, short * 0.02) : 0));
  let eyelets = null;
  if (finish.includes('eyelets')) { const every = kinds.eyelets.every, across = Math.max(1, Math.round(w / every)), down = Math.max(1, Math.round(h / every)); eyelets = { count: 2 * (across + down), every: [Math.round(w / across), Math.round(h / down)] }; }
  return { hidden, safe, eyelets };
}

/** Where pieces from a roll must be joined. Fewest joins win; on a tie they run along the board, where they can lie between lines of words. */
export function seams({ w, h }, roll = load().roll.width) {
  if (Math.min(w, h) <= roll) return { pieces: 1, run: null, at: [] };
  const cuts = (side) => Array.from({ length: Math.ceil(side / roll) - 1 }, (_, i) => Math.round((i + 1) * roll)), along = cuts(h), across = cuts(w);
  return along.length <= across.length ? { pieces: along.length + 1, run: 'along', at: along } : { pieces: across.length + 1, run: 'down', at: across };
}

/** Wind on a flat banner: newtons, kilograms-force, and the pull on one eyelet if all share it. Pressure 0.613 v² with a drag of 1.2. */
export function wind({ w, h }, kmh, eyelets = 0) { const n = 0.613 * (kmh / 3.6) ** 2 * 1.2 * (w * h) / 1e6; return { n: Math.round(n), kgf: Math.round(n / 9.81), each: eyelets ? round(n / 9.81 / eyelets, 1) : null }; }

// ------------------------------------------------------------------ languages

/** Height of a plain letter without the signs above and below it, as a share of the type size. Measured in Bahnschrift, Segoe UI, Nirmala UI, Dubai, Leelawadee UI, Yu Gothic and Malgun Gothic. Other faces differ, some by a tenth, so this is for planning: on artwork with live words the letters of its own face are measured. */
export const BODY = Object.freeze({ latin: 0.71, cyrillic: 0.7, greek: 0.7, tamil: 0.59, devanagari: 0.73, kannada: 0.8, bengali: 0.73, telugu: 0.86, malayalam: 0.72, gujarati: 0.72, gurmukhi: 0.73, sinhala: 0.6, oriya: 0.73, arabic: 0.72, hebrew: 0.61, thai: 0.52, han: 0.83, kana: 0.8, hangul: 0.86 });
/** A letter of each script with nothing above it or below, to be measured in the face that is really used. */
const PLAIN = { tamil: 'ட', devanagari: 'न', kannada: 'ನ', bengali: 'ন', telugu: 'న', malayalam: 'ന', gujarati: 'ન', gurmukhi: 'ਨ', sinhala: 'න', oriya: 'ନ', arabic: 'ا', hebrew: 'ה', thai: 'น', han: '日', kana: 'あ', hangul: '한' };
const SCRIPTS = { latin: 'Latin', cyrillic: 'Cyrillic', greek: 'Greek', tamil: 'Tamil', devanagari: 'Devanagari', kannada: 'Kannada', bengali: 'Bengali', telugu: 'Telugu', malayalam: 'Malayalam', gujarati: 'Gujarati', gurmukhi: 'Gurmukhi', sinhala: 'Sinhala', oriya: 'Oriya', arabic: 'Arabic', hebrew: 'Hebrew', thai: 'Thai', han: 'Han', kana: 'Hiragana', hangul: 'Hangul' };
const TESTS = Object.entries(SCRIPTS).map(([k, v]) => [k, new RegExp(`\\p{Script=${v}}`, 'gu')]);
const WRITTEN = { hindi: 'devanagari', marathi: 'devanagari', nepali: 'devanagari', sanskrit: 'devanagari', punjabi: 'gurmukhi', odia: 'oriya', urdu: 'arabic', persian: 'arabic', farsi: 'arabic', russian: 'cyrillic', ukrainian: 'cyrillic', chinese: 'han', japanese: 'kana', korean: 'hangul' };
/** The script most of the letters belong to, or null for numbers and marks. */
export function scriptOf(text) { let best = null, most = 0; for (const [k, re] of TESTS) { const n = (String(text).match(re) || []).length; if (n > most) { most = n; best = k; } } return best; }
const writes = (language) => { const l = String(language).trim().toLowerCase(); return BODY[l] ? l : WRITTEN[l] || 'latin'; };

/** The law for a place, or null. Names of cities count. */
export function lawFor(place) {
  const p = String(place || '').trim().toLowerCase().replace(/[\s_]+/g, ' ').replace(/-/g, ' '); if (!p) return null;
  return load().laws.find((l) => l.id.replace(/-/g, ' ') === p || l.place.toLowerCase() === p || l.place.toLowerCase().split(',')[0] === p || l.aliases.includes(p)) || null;
}

/** Letter heights in mm for each language on a board of this height, with a tenth of the height kept clear above and below. */
export function heights(scripts, boardMm, law = null) {
  const list = scripts.map((s) => s.trim().toLowerCase()).filter(Boolean); if (!list.length) return [];
  const first = law && list.find((s) => s === law.first || writes(s) === writes(law.first)), order = first ? [first, ...list.filter((s) => s !== first)] : list, usable = boardMm * 0.8, one = (language, share) => ({ language, share: round(share, 3), letter: Math.round(usable * share * 0.8), size: Math.round((usable * share * 0.8) / BODY[writes(language)]) });
  if (first && law.type === 'ratio') { // the first and the second have their own number; the rest share the last one's height
    const english = order.find((s) => s !== first && writes(s) === 'latin'), rows = [first, ...(english ? [english] : []), ...order.filter((s) => s !== first && s !== english)], of = rows.map((s) => law.ratio[s === first ? 0 : s === english ? 1 : law.ratio.length - 1]), sum = Math.max(of.reduce((a, b) => a + b, 0), law.ratio.reduce((a, b) => a + b, 0));
    return rows.map((s, i) => one(s, of[i] / sum));
  }
  if (first && order.length > 1) { const lead = law.type === 'share' ? law.share : law.type === 'min' ? law.times / (law.times + order.length - 1) : law.type === 'max' ? 1 / (1 + law.times * (order.length - 1)) : 1 / order.length; return order.map((s, i) => one(s, i ? (1 - lead) / (order.length - 1) : lead)); }
  return order.map((s) => one(s, 1 / order.length));
}

// ------------------------------------------------------------------ the brief, in numbers

/** Options as typed → one checked description of the job. Throws a plain sentence when something is missing or cannot be. */
export function makeSpec(o = {}) {
  const size = area(o.size), side = o.side || 'facing', street = o.street || 'quiet'; let place = null;
  if (!['facing', 'on'].includes(side)) throw usage('--side is facing (they come towards it) or on (it lies flat along the road).');
  if (!STREETS[street]) throw usage(`--street is ${Object.keys(STREETS).join(', ')}.`);
  if (o.place) { place = lawFor(o.place); if (!place) place = { unknown: String(o.place) }; }
  const speed = o.speed ? speedOf(o.speed) : null, near = o.near ? length(o.near, 'near') / 1000 : null, words = o.words === undefined ? null : Number(o.words);
  if (words !== null && !(Number.isInteger(words) && words > 0)) throw usage('--words is a whole number, such as 6.');
  let distance = o.distance ? length(o.distance, 'distance') / 1000 : null, from = 'given';
  if (side === 'on' && (o.lanes || o.setback)) {
    const lanes = Number(o.lanes ?? 2); if (!(lanes >= 1 && lanes <= 12)) throw usage('--lanes is a number from 1 to 12.');
    distance = lanes * LANE + (o.setback ? length(o.setback, 'setback') / 1000 : 0); from = `${lanes} ${lanes === 1 ? 'lane' : 'lanes'}${o.setback ? ` and ${o.setback} of setback` : ''}`;
  }
  if (side === 'on' && !distance) throw usage('A board flat along the road needs --lanes 2 --setback 3m, or --distance straight across from the far lane.');
  if (!distance && !speed) throw usage('Say how far away it is read, --distance 40m, or how fast people come, --speed 50kmh.');
  if (!distance) { distance = speed * readingTime((words || 6) * 5, { street, turn: !!o.turn }); from = 'speed'; }
  if (near && near > distance) throw usage(`--near ${o.near} is further away than the distance the board is read from.`);
  const finish = o.finish ? String(o.finish).toLowerCase().split(',').map((f) => f.trim()).filter(Boolean).map((f) => ({ hems: 'hem', hemmed: 'hem', eyelet: 'eyelets', grommets: 'eyelets', pockets: 'pocket', 'roll-up': 'rollup', framed: 'frame' })[f] || f) : guessFinish(size);
  const roll = o.roll ? length(o.roll, 'roll') : load().roll.width, scripts = o.scripts ? [].concat(o.scripts).flatMap((s) => String(s).split(',')).map((s) => s.trim()).filter(Boolean) : [];
  return { size, side, street, distance, from, near, speed, words, turn: !!o.turn, caps: !!o.caps, finish, guessed: !o.finish, roll, scripts, law: place && !place.unknown ? place : null, noLaw: place?.unknown || null, bleed: o.bleed ? length(o.bleed, 'bleed') : null, backlit: !!o.backlit, name: o.name || null };
}
/** Smallest capital in mm for this job; `at` metres instead of the far distance, for words people walk up to. */
export const need = (spec, { caps = false, at = null, street = spec.street } = {}) => (at ? letterFacing(at, { caps }) : spec.side === 'on' ? letterSideOn(spec.distance, { street, caps }) : letterFacing(spec.distance, { street, caps }));
/** Seconds the board can be read by somebody driving; null for people on foot. */
export const seconds = (spec, reach = spec.distance) => (spec.speed ? (spec.side === 'on' ? sideOnWindow(spec.distance, spec.speed) : Math.min(spec.distance, reach) / spec.speed) : null);

/** Everything to settle before the design starts. */
export function plan(spec) {
  const { size } = spec, by = (caps) => Object.fromEntries(Object.keys(STREETS).map((s) => [s, Math.round(need(spec, { caps, street: s }))])), time = seconds(spec), nearest = spec.near || Math.min(spec.distance, 10), ppi = pixels(size, nearest), edge = edgesOf(size, spec.finish), joins = seams(size, spec.roll), scale = workingScale(size);
  const bleed = spec.bleed ?? (spec.finish.includes('rollup') ? 5 : spec.finish.includes('frame') ? 10 : 50), page = [(size.w + bleed * 2) * scale, (size.h + bleed * 2) * scale].map((v) => round(v, 1)), out = { size, distance: round(spec.distance, 1), side: spec.side, letters: { mixed: by(false), capitals: by(true) }, seconds: time && round(time, 1), words: null };
  if (time) out.words = { fits: Math.min(9, spec.side === 'on' ? Math.max(1, wordsIn(time, spec)) : wordsIn(time, spec)), asked: spec.words };
  if (spec.speed && spec.side === 'facing') out.turning = { seconds: round(readingTime((spec.words || 6) * 5, { ...spec, turn: true }), 1), distance: Math.round(spec.speed * readingTime((spec.words || 6) * 5, { ...spec, turn: true })) }, out.turning.letter = Math.round(letterFacing(out.turning.distance, { street: spec.street, caps: spec.caps }));
  if (spec.side === 'on') out.wrong = Math.round(letterFacing(spec.distance, { street: spec.street }));
  out.pixels = { ...ppi, nearest: round(nearest, 1), artwork: Math.round(ppi.send / scale) }; out.scale = scale; out.bleed = bleed; out.page = page; out.edges = edge; out.finish = spec.finish; out.guessed = spec.guessed; out.seams = joins; out.roll = spec.roll;
  if (!spec.finish.includes('rollup') && !spec.finish.includes('none')) out.wind = { area: round((size.w * size.h) / 1e6, 1), at60: wind(size, 60, edge.eyelets?.count), at100: wind(size, 100, edge.eyelets?.count) };
  if (spec.scripts.length) { out.languages = heights(spec.scripts, size.h, spec.law); out.languages.forEach((l) => { l.holds = l.letter >= need(spec); }); }
  if (spec.law) out.law = { place: spec.law.place, rule: spec.law.rule, position: spec.law.position, since: spec.law.since, checked: spec.law.checked, status: spec.law.status, source: spec.law.source, ask: spec.law.ask };
  if (spec.noLaw) out.law = { place: spec.noLaw, rule: null, ask: `No rule for "${spec.noLaw}" is on file, which does not mean there is none. Ask the local authority.` };
  const whole = `W${Math.round(size.w)}xH${Math.round(size.h)}mm`; out.file = `${spec.name || 'client_job'}_${whole}_${scale === 1 ? '100pct' : `${scale * 100}pct`}_front_v1.pdf`;
  return out;
}

const mm = (v) => `${Math.round(v).toLocaleString('en-GB')} mm`;
const sides = (e) => (e.top === e.bottom && e.left === e.right && e.top === e.left ? mm(e.top) : `top ${e.top}, sides ${e.left}, bottom ${mm(e.bottom)}`);
/** The plan as short lines of text. */
export function describePlan(p, spec) {
  const L = [], put = (k, ...v) => v.filter(Boolean).forEach((t, i) => L.push(`${(i ? '' : k).padEnd(10)}${t}`)), cap = p.letters.capitals, low = p.letters.mixed, on = p.side === 'on';
  put('Board', `${mm(p.size.w)} × ${mm(p.size.h)}, ${on ? `flat along the road, ${p.distance} m straight across (${spec.from})` : `facing people ${p.distance} m away${spec.from === 'speed' ? ', where they must start to read' : ''}`}${spec.speed ? `, ${round(spec.speed * 3.6)} km/h` : ''}`);
  put('Letters', `at least ${low.quiet} mm capitals; ${low.busy} in a busy street, ${low.crowded} in a crowded one`, `all in capitals: ${cap.quiet}, ${cap.busy}, ${cap.crowded} mm. A floor: make the first line two to four times as large (estimate)`,
    on ? `USSC 2018 side-on equation. The rule for facing signs would give ${p.wrong} mm here and fail` : 'USSC 2018: 30 ft per inch of capital, × 0.83 busy, × 0.67 crowded',
    p.turning && !spec.turn && `if drivers must turn in at the board: ${p.turning.letter} mm, read from ${p.turning.distance} m (add --turn)`);
  if (p.words) put('Words', `${p.words.fits} ${p.words.fits === 1 ? 'word' : 'words'} at most: ${p.seconds} s to read it in (USSC 2018 table ${on ? '6' : '2'})${p.words.fits === 9 ? '; the clock allows more, but nine is the outdoor habit (Lamar, C)' : ''}`, p.words.asked > p.words.fits && `You asked for ${p.words.asked}. Cut ${p.words.asked - p.words.fits}, or ${on ? 'accept that drivers read only the name' : 'make them readable from further away'}`);
  else put('Words', 'people on foot have time, but one line must do the job from the far distance: seven words or fewer (Lamar, C)');
  put('Pixels', `${p.pixels.send} ppi at full size, so ${p.pixels.px.map((v) => v.toLocaleString('en-GB')).join(' × ')} px. At ${p.pixels.nearest} m the eye stops at ${p.pixels.limit}${spec.near ? '' : ' (say --near for the nearest reader)'}, not 300`);
  put('Artwork', `at ${p.scale * 100}%: page ${p.page.join(' × ')} mm with ${p.bleed} mm of bleed (full size), pictures at ${p.pixels.artwork} ppi on that page${p.scale < 1 ? '. PDF pages stop at 5,080 mm' : ''}`);
  put('Edges', `${p.finish.map((f) => load().finishes[f].name.toLowerCase()).join(' and ')}${p.guessed ? ' (assumed: say --finish)' : ''}: ${sides(p.edges.hidden)} is lost`, `words and logos stay ${sides(p.edges.safe)} from the trim${p.edges.eyelets ? `; ${p.edges.eyelets.count} eyelets, one every ${p.edges.eyelets.every.join(' and ')} mm` : ''}. No thin frame near the edge`);
  put('Seams', p.seams.pieces === 1 ? `none: one piece from a ${round(p.roll / 1000, 2)} m roll` : `${p.seams.pieces} pieces from a ${round(p.roll / 1000, 2)} m roll, joined ${p.seams.run === 'along' ? 'along the board, from the top' : 'down the board, from the left'} at ${p.seams.at.map(mm).join(', ')}. Ask the roll width; keep faces and small type off the joins`);
  if (p.wind) put('Wind', `${p.wind.area} m²: about ${p.wind.at60.kgf} kgf at 60 km/h and ${p.wind.at100.kgf} at 100${p.wind.at60.each ? `, or ${p.wind.at60.each} and ${p.wind.at100.each} kgf on each eyelet` : ''} (computed, drag 1.2)`, `${p.wind.at100.kgf > 200 ? 'over 200 kgf (our line) somebody who can sign for the structure checks the fixings; ' : ''}slits do almost nothing (wind-tunnel test, 2016)`);
  if (p.languages) put('Languages', ...p.languages.map((l) => `${l.language}: ${Math.round(l.share * 100)}% of the height, letters ${l.letter} mm, set at about ${l.size} mm type size${l.holds ? '' : ', TOO SMALL for this distance'}`), 'measure plain letters, not type sizes. Every line needs a native reader');
  if (p.law) put('Law', p.law.rule ? `${p.law.place}: ${p.law.rule}` : p.law.ask, p.law.rule && `${p.law.since}. Checked ${p.law.checked}, ${p.law.status}. ${p.law.ask}`);
  put('Hand over', p.file, 'PDF, type in outlines, pictures inside, CMYK in the shop\'s profile, and a small proof with the sizes written on it. The shop\'s own sheet wins');
  return L.join('\n');
}

// ------------------------------------------------------------------ measuring artwork

const lstar = (r, g, b) => { const y = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
const part = (list, q) => { if (!list.length) return 0; const s = Float32Array.from(list).sort(); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };

/** Width of strokes in a mask: for each inked pixel the shorter of its runs across and down. thin is the thinnest tenth, stem the usual. */
function strokes(mask, w, h) {
  const run = new Uint16Array(w * h).fill(65535), pass = (n, m, at) => { for (let k = 0; k < n; k++) for (let i = 0; i < m;) { if (!mask[at(k, i)]) { i++; continue; } let j = i; while (j < m && mask[at(k, j)]) j++; for (let q = i; q < j; q++) { const o = at(k, q); if (j - i < run[o]) run[o] = j - i; } i = j; } };
  pass(h, w, (k, i) => k * w + i); pass(w, h, (k, i) => i * w + k); const all = []; for (let i = 0; i < run.length; i++) if (mask[i]) all.push(run[i]);
  return { thin: part(all, 0.1), stem: part(all, 0.5) };
}

/** What one line of live text really puts on the board: its bounds, capital height, strokes and contrast, in picture pixels. Null when nothing shows. */
function inkOf(t, image, bare, k) {
  const x0 = Math.max(0, Math.floor((t.x - t.size * 0.15) * k)), x1 = Math.min(image.width, Math.ceil((t.x + t.w + t.size * 0.15) * k)), y0 = Math.max(0, Math.floor(t.y * k)), y1 = Math.min(image.height, Math.ceil((t.y + t.h) * k)), w = x1 - x0, h = y1 - y0; if (w < 2 || h < 3) return null;
  const diff = new Uint8Array(w * h), tones = new Uint32Array(256);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((y + y0) * image.width + x + x0) * 4, d = Math.max(Math.abs(image.data[o] - bare.data[o]), Math.abs(image.data[o + 1] - bare.data[o + 1]), Math.abs(image.data[o + 2] - bare.data[o + 2])); diff[y * w + x] = d; tones[d]++; }
  let top = 255; for (let left = Math.max(3, w * h * 0.004); top > 0 && (left -= tones[top]) > 0;) top--;
  if (top < 5) return null;
  const mask = new Uint8Array(w * h), rows = new Uint32Array(h); let soft = 0, hard = 0;
  for (let i = 0; i < diff.length; i++) { if (diff[i] > Math.max(6, top * 0.08)) soft++; if (diff[i] >= top * 0.5) { mask[i] = 1; hard++; rows[(i / w) | 0]++; } }
  // The line itself: from its middle up and down until a clear gap. A thin stripe across the letters is not a gap between lines.
  let mid = Math.floor(h * 0.3); for (let y = mid; y < h * 0.85; y++) if (rows[y] > rows[mid]) mid = y; if (!rows[mid]) return null;
  const jump = Math.max(1, Math.round(t.size * k * 0.12)), reach = (step) => { let y = mid, gap = 0; for (let q = mid + step; q >= 0 && q < h; q += step) { if (rows[q]) { y = q; gap = 0; } else if (++gap > jump) break; } return y; }, a = reach(-1), z = reach(1);
  for (let y = 0; y < h; y++) if (y < a || y > z) mask.fill(0, y * w, (y + 1) * w);
  let l = w, r = 0; for (let y = a; y <= z; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) { if (x < l) l = x; if (x > r) r = x; }
  let base = z; if (/[gjpqyQ,;()ç]/.test(t.text)) { const usual = part(Array.from(rows.subarray(a, z + 1)), 0.5); while (base > a && rows[base] < usual * 0.4) base--; }
  const { thin, stem } = strokes(mask, w, h), gaps = [], ink = [0, 0, 0], ground = [0, 0, 0], faint = []; let n = 0;
  // Letters that are there but hardly differ from what is behind them: flat patches of weak difference, not the soft edges of strong ones
  for (let y = Math.max(1, a); y < Math.min(h - 1, z + 1); y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, d = diff[i]; if (d < 3 || d >= top * 0.5 || [i - 1, i + 1, i - w, i + w].some((q) => Math.abs(diff[q] - d) > 2)) continue; const o = ((y + y0) * image.width + x + x0) * 4, p = image.data, q = bare.data; faint.push(Math.abs(lstar(p[o], p[o + 1], p[o + 2]) - lstar(q[o], q[o + 1], q[o + 2]))); }
  for (let y = Math.max(1, a); y < Math.min(h - 1, z + 1); y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (!mask[i] || (stem >= 4 && !(mask[i - 1] && mask[i + 1] && mask[i - w] && mask[i + w])) || (stem < 4 && diff[i] < top * 0.85)) continue;
    const o = ((y + y0) * image.width + x + x0) * 4, p = image.data, q = bare.data; gaps.push(Math.abs(lstar(p[o], p[o + 1], p[o + 2]) - lstar(q[o], q[o + 1], q[o + 2]))); for (let c = 0; c < 3; c++) { ink[c] += p[o + c]; ground[c] += q[o + c]; } n++;
  }
  const mean = (v) => v.map((c) => Math.round(c / Math.max(1, n)));
  return { x: x0 + l, y: y0 + a, w: r - l + 1, h: z - a + 1, tall: base - a + 1, thin, stem, contrast: { worst: part(gaps, 0.1), usual: part(gaps, 0.5), best: part(gaps, 0.9) }, hue: n ? deltaE(labOf(mean(ink)), labOf(mean(ground))) : 0, halo: stem >= 4 && soft > hard * (stem >= 8 ? 1.35 : 1.8), sunk: faint.length > hard * 0.08 ? part(faint, 0.5) : null };
}

/** The words of the page as lines on the board, in mm from its top left corner. */
function linesOf(shot, k) {
  const plain = Object.fromEntries(shot.pictures.flatMap((p) => { const m = /^plain ([\d.]+) (.+)$/.exec(p.alt); return m ? [[m[2], Number(m[1])]] : []; }));
  const { image, bare, texts, scale } = shot, twin = (t, o) => o !== t && o.text === t.text && Math.abs(o.x - t.x) < Math.max(t.w * 0.2, t.size * 0.3) && Math.abs(o.y - t.y) < t.h * 0.3, own = texts.filter((t, i) => /[\p{L}\p{N}]/u.test(t.text) && (!t.off || false) && !texts.some((o, j) => twin(t, o) && !o.off && j < i)), whole = new Map();
  for (const t of own) { const key = `${t.block}|${t.size}|${t.lines}`; if (t.lines > 1) whole.set(key, (whole.get(key) || '') + t.text); }
  const told = new Set(); // a text of several lines comes in slices: its words are counted once, on its first line
  return own.map((t) => {
    const key = `${t.block}|${t.size}|${t.lines}`, full = t.lines > 1 ? (told.has(key) ? '' : whole.get(key)) : t.text; told.add(key);
    const i = inkOf(t, image, bare, scale), script = scriptOf(t.text) || 'latin', px = k / scale, latin = script === 'latin' || script === 'cyrillic' || script === 'greek', tall = /[\p{Lu}\p{N}bdfhkltß]/u.test(t.text) || t.caps, em = t.size * k;
    const cap = latin && i && i.tall * px < em * 1.1 ? (i.tall * px) / (tall ? 1 : 0.72) : em * (plain[`${script} ${t.weight} ${t.family}`] ?? BODY[script]), under = i ? onGround(t, bare, scale) : null; if (i && i.sunk !== null && under?.uneven) i.contrast.worst = Math.min(i.contrast.worst, i.sunk);
    return { text: t.text, full, words: (full.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’.:&/-]*/gu) || []).length, script, caps: latin && (t.caps || (/\p{Lu}/u.test(t.text) && !/\p{Ll}/u.test(t.text))), cap, em, x: i ? i.x * px : t.x * k, y: i ? i.y * px : t.y * k, w: i ? i.w * px : t.w * k, h: i ? i.h * px : t.h * k, thin: i ? i.thin * px : null, stem: i ? i.stem * px : null, fine: i ? i.stem >= 2 : false, contrast: i ? i.contrast : { worst: 0, usual: 0, best: 0 }, hue: i ? i.hue : 0, glow: !!i?.halo && !under?.uneven, uneven: !!under?.uneven, family: t.family };
  });
}

/** Words drawn as outlines and named with data-stop and a <title>: measured by their box and the height of their letters. Words that are live text anyway are left to it. */
function outlinesOf(shot, k, lines, about) {
  const { image, scale } = shot, out = [];
  for (const [n, s] of Object.entries(shot.stops || {})) {
    const [cap, caps] = about[n] || []; if (!cap || !/[\p{L}\p{N}]/u.test(s.says)) continue; const words = (s.says.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’.:&/-]*/gu) || []).length, x = s.x * k, y = s.y * k, w = s.w * k, h = s.h * k, live = lines.filter((l) => l.x + l.w / 2 > x && l.x + l.w / 2 < x + w && l.y + l.h / 2 > y && l.y + l.h / 2 < y + h);
    if (live.length) { live[0].words += Math.max(0, words - live.reduce((m, l) => m + l.words, 0)); continue; }
    const x0 = Math.max(0, Math.round(s.x * scale)), x1 = Math.min(image.width, Math.round((s.x + s.w) * scale)), gaps = []; for (let v = Math.max(0, Math.round(s.y * scale)); v < Math.min(image.height, (s.y + s.h) * scale); v++) { const row = []; for (let u = x0; u < x1; u++) { const o = (v * image.width + u) * 4; row.push(lstar(image.data[o], image.data[o + 1], image.data[o + 2])); } gaps.push(part(row, 0.92) - part(row, 0.08)); }
    out.push({ text: s.says, full: s.says, words, script: scriptOf(s.says) || 'latin', caps: !!caps, cap: cap * k, em: null, x, y, w, h, thin: null, stem: null, fine: false, contrast: { worst: part(gaps, 0.25), usual: part(gaps, 0.5), best: part(gaps, 0.9) }, hue: 0, glow: false, uneven: false, drawn: true });
  }
  return out;
}

/**
 * Rows of letters found in a picture, for artwork that arrives as pixels: { x, y, w, h, cap, words, thin, contrast }, in pixels.
 * It joins neighbouring pixels of one colour into shapes and looks for four or more of like height and colour standing in a row.
 * Good on flat design; it misses script lettering and letters over photographs, and says how many it found so nobody trusts it blindly.
 */
export function rowsOf(picture) {
  const image = fit(picture, 1800), k = picture.width / image.width, { width: w, height: h } = image, { L, a, b } = planes(image), home = new Int32Array(w * h).fill(-1), shapes = [], stack = new Int32Array(w * h);
  for (let s = 0; s < home.length; s++) {
    if (home[s] >= 0) continue; const id = shapes.length; let n = 0, top = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const l = L[s], u = a[s], v = b[s]; stack[top++] = s; home[s] = id;
    while (top) { const i = stack[--top], x = i % w, y = (i / w) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < home.length && home[j] < 0 && Math.abs(L[j] - l) + Math.hypot(a[j] - u, b[j] - v) < 12) { home[j] = id; stack[top++] = j; } }
    shapes.push({ id, n, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, L: l, a: u, b: v });
  }
  const found = shapes.filter((s) => s.h >= 6 && s.h < h * 0.7 && s.n >= 8 && s.n / (s.w * s.h) > 0.1 && s.w < s.h * 2.2 && s.x > 0 && s.y > 0 && s.x + s.w < w && s.y + s.h < h).sort((p, q) => p.x - q.x), used = new Set(), rows = [];
  const letters = found.filter((s) => !found.some((o) => o !== s && o.n > s.n * 1.8 && s.n < (s.w + s.h) * 1.5 && s.x > o.x - 3 && s.y > o.y - 3 && s.x + s.w < o.x + o.w + 3 && s.y + s.h < o.y + o.h + 3)); // the soft edge round a letter is not a second letter
  for (const first of letters) {
    if (used.has(first)) continue; const row = [first]; let last = first;
    for (const s of letters) { if (s === first || used.has(s) || s.x < last.x + last.w * 0.5) continue; const big = Math.max(last.h, s.h); if (s.x - last.x - last.w > big * 1.1) { if (s.x > last.x + last.w + big * 3) break; continue; } if (Math.abs(s.y + s.h - last.y - last.h) < big * 0.28 && s.h > big * 0.5 && last.h > big * 0.5 && Math.abs(s.L - first.L) + Math.hypot(s.a - first.a, s.b - first.b) < 18) { row.push(s); last = s; } }
    if (row.length < 4) continue; row.forEach((s) => used.add(s)); const cap = part(row.map((s) => s.h), 0.8), x = row[0].x, y = Math.min(...row.map((s) => s.y)), W = last.x + last.w - x, H = Math.max(...row.map((s) => s.y + s.h)) - y, ids = new Set(row.map((s) => s.id)), mask = new Uint8Array(W * H), under = [];
    for (let q = 0; q < H; q++) for (let p = 0; p < W; p++) { const i = (y + q) * w + x + p; if (ids.has(home[i])) mask[q * W + p] = 1; else under.push(L[i]); }
    const gaps = row.slice(1).map((s, i) => s.x - row[i].x - row[i].w), t = strokes(mask, W, H), contrast = Math.abs(part(row.map((s) => s.L), 0.5) - part(under, 0.5));
    rows.push({ x: x * k, y: y * k, w: W * k, h: H * k, cap: cap * k, words: 1 + gaps.filter((g) => g > cap * 0.3).length, letters: row.length, thin: t.thin * k, stem: t.stem * k, fine: t.stem >= 2, contrast });
  }
  return rows.filter((r) => r.contrast > 6).sort((p, q) => q.cap - p.cap);
}

/** A found row as a line on the board: `k` is mm per pixel. */
const fromPixels = (r, k) => ({ text: `row of ${r.letters} letters`, full: '', words: r.words, script: null, caps: false, cap: r.cap * k, em: null, x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k, thin: r.thin * k, stem: r.stem * k, fine: r.fine, contrast: { worst: r.contrast, usual: r.contrast, best: r.contrast }, hue: 99, guess: true });

/** Width and height in pixels from the first bytes of a PNG, JPEG, WebP or GIF, without decoding it. */
function pixelSize(b) {
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)];
  if (b.toString('latin1', 8, 12) === 'WEBP') { const kind = b.toString('latin1', 12, 16); if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  if (b[0] === 0xff && b[1] === 0xd8) for (let p = 2; p + 9 < b.length;) { if (b[p] !== 0xff) { p++; continue; } const m = b[p + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(p + 7), b.readUInt16BE(p + 5)]; if (m === 0xff || (m >= 0xd0 && m <= 0xd9)) { p += m === 0xff ? 1 : 2; continue; } p += 2 + b.readUInt16BE(p + 2); }
  return null;
}

/**
 * Runs in the page before the picture is taken. The camera brings back pictures with their labels, so what else must be known travels as
 * empty marks with a label: the real pixels and drawn size of each picture, the letter height of words drawn as outlines (data-stop with a <title>),
 * and the height of a plain letter, as a share of the type size, in each face that sets words of another script.
 */
const COUNT = `(async()=>{const art=document.querySelector(ONLY)||document.body,list=[],place=art.getBoundingClientRect();
const size=(src)=>new Promise((r)=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r(null);setTimeout(()=>r(null),4000);i.src=src});
for(const e of art.querySelectorAll('*')){const q=e.getBoundingClientRect();if(q.width<4||q.height<4)continue;let src=null;if(e.tagName==='IMG')src=e.currentSrc||e.src;else if(e.tagName==='image')src=e.href.baseVal;else{const m=/url\\("?([^")]+)"?\\)/.exec(getComputedStyle(e).backgroundImage);if(m&&!m[1].startsWith('#'))src=m[1]}
if(!src||/\\.svg(\\?|$)|^data:image\\/svg/i.test(src))continue;const n=await size(src);if(n)list.push([n,q,src.startsWith('data:')?'embedded picture':src.split('/').pop()])}
const mark=(t)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('aria-label',t);s.style.cssText='position:absolute;width:5px;height:5px;left:'+(place.x+scrollX+1)+'px;top:'+(place.y+scrollY+1)+'px';document.documentElement.append(s)};
for(const e of art.querySelectorAll('[data-stop]')){const h=[...(e.matches('path')?[e]:e.querySelectorAll('path'))].map((p)=>p.getBoundingClientRect().height).filter((v)=>v>3).sort((a,b)=>a-b);if(h.length)mark('outline '+e.dataset.stop+' '+h[h.length>>1].toFixed(2)+' '+(h.length>2&&h[0]>h[h.length-1]*0.88?1:0))}
const P=${JSON.stringify(Object.entries(PLAIN).map(([k, c]) => [k, SCRIPTS[k], c]))},told=new Set(),pen=document.createElement('canvas').getContext('2d'),walk=document.createTreeWalker(art,NodeFilter.SHOW_TEXT);
for(let n;(n=walk.nextNode())&&told.size<40;)for(const [k,name,c] of P){if(!new RegExp('\\\\p{Script='+name+'}','u').test(n.data))continue;const cs=getComputedStyle(n.parentElement),key=k+' '+(Number(cs.fontWeight)||400)+' '+cs.fontFamily.split(',')[0].replace(/["']/g,'').trim();if(told.has(key))continue;told.add(key);pen.font=cs.fontStyle+' '+cs.fontWeight+' 1000px '+cs.fontFamily;const m=pen.measureText(c),up=m.actualBoundingBoxAscent+(/^(han|kana|hangul)$/.test(k)?m.actualBoundingBoxDescent:0);if(up>200&&up<1400)mark('plain '+(up/1000).toFixed(3)+' '+key)}
for(const [n,q,name] of list.slice(0,60))mark('raster '+n.join('x')+' '+q.width.toFixed(1)+'x'+q.height.toFixed(1)+' '+name.slice(0,36))})()`;

/** A thin line that runs along the edge on three sides or more: it will show every millimetre of stretch. Returns its distance from the trim as a share of the short side. */
function frameOf(image) {
  const small = fit(image, 900), { L, width: w, height: h } = planes(small), short = Math.min(w, h), deep = Math.round(short * 0.075), found = [];
  for (const side of ['top', 'bottom', 'left', 'right']) {
    const across = side === 'top' || side === 'bottom', len = across ? w : h, at = (d, i) => (side === 'top' ? d * w + i : side === 'bottom' ? (h - 1 - d) * w + i : side === 'left' ? i * w + d : i * w + w - 1 - d), rows = [];
    for (let d = 0; d < deep + 4; d++) { const v = []; for (let i = Math.floor(len * 0.12); i < len * 0.88; i++) v.push(L[at(d, i)]); const m = part(v, 0.5); rows.push({ m, even: v.filter((x) => Math.abs(x - m) < 8).length / v.length }); }
    for (let d = 2; d < deep; d++) { let e = d; while (e < deep + 2 && Math.abs(rows[e].m - rows[d].m) < 6) e++; if (rows[d].even > 0.85 && e - d <= Math.max(3, short * 0.02) && e < rows.length && rows[d - 2].even > 0.8 && rows[e + 1]?.even > 0.6 && Math.abs(rows[d].m - rows[d - 2].m) > 12 && Math.abs(rows[d].m - rows[Math.min(rows.length - 1, e + 1)].m) > 12) { found.push(d / short); break; } }
  }
  return found.length >= 3 ? found.sort((p, q) => p - q)[1] : null;
}

/** An SVG as a page, so that its words can be read as text and not only seen. Pictures beside it are put inside. */
function pageOf(file) {
  let s = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/<\?xml[\s\S]*?\?>/g, '').replace(/<!DOCTYPE[\s\S]*?(?:\[[\s\S]*?\])?\s*>/i, '').replace(/<script[\s\S]*?<\/script>/gi, '');
  const open = /<svg\b[^>]*>/i.exec(s); if (!open) throw usage(`${basename(file)} has no <svg> element.`);
  const get = (n) => new RegExp(`\\s${n}\\s*=\\s*["']([^"']+)["']`, 'i').exec(open[0])?.[1], v = get('viewBox')?.trim().split(/[\s,]+/).map(Number), size = v?.length === 4 ? [v[2], v[3]] : [parseFloat(get('width')), parseFloat(get('height'))];
  if (!(size[0] > 0 && size[1] > 0)) throw usage(`${basename(file)} has neither a viewBox nor a width and height, so its proportion is unknown.`);
  let tag = open[0].replace(/\s(width|height|style)\s*=\s*("[^"]*"|'[^']*')/gi, ''); if (!v) tag = tag.replace(/^<svg/i, `<svg viewBox="0 0 ${size.join(' ')}"`); s = s.replace(open[0], tag);
  s = s.replace(/((?:xlink:)?href)\s*=\s*"(?!data:|#|https?:)([^"]+\.(png|jpe?g|webp|gif))"/gi, (all, name, path, kind) => { const f = resolve(dirname(file), decodeURIComponent(path)); return existsSync(f) ? `${name}="data:image/${kind.toLowerCase().replace('jpg', 'jpeg')};base64,${readFileSync(f).toString('base64')}"` : all; });
  const long = 2400 / Math.max(...size); return { size, html: `<!doctype html><meta charset="utf-8"><style>html,body{margin:0}#art{width:${size[0] * long}px;height:${size[1] * long}px}svg{display:block;width:100%;height:100%}</style><div id="art">${s}</div>` };
}

/** A file whose sides differ from the board's by the same amount all round carries bleed. Returns that bleed in mm, or null. */
function bleedIn(ratio, { w, h }) { if (Math.abs(ratio / (w / h) - 1) < 0.004 || Math.abs(1 - ratio) < 1e-6) return null; const b = (ratio * h - w) / (2 * (1 - ratio)); return b >= 2 && b <= Math.min(w, h) * 0.08 ? b : null; }

/** Read the artwork: { kind, ratio, bleed, lines, rasters, frame, look, light, fonts, … } with every length in mm on the board. */
export async function measure(file, spec, { cam = null, only = null, set = [], wait = 500, long: side = 2400 } = {}) {
  if (!existsSync(file)) throw usage(`There is no file ${file}.`);
  const kind = extname(file).toLowerCase(), { size } = spec, name = basename(file);
  if (kind === '.pdf') {
    const pdf = readPDF(readFileSync(file)), page = pdf.pages[0]; if (!page) throw usage(`${name} has no page.`);
    const box = page.trim, ratio = box[0] / box[1], bleed = page.trimmed ? null : spec.bleed ?? bleedIn(ratio, size), scale = box[0] / (size.w + (bleed || 0) * 2);
    return { file: name, kind: 'pdf', ratio, bleed: bleed ?? (page.trimmed && page.bleed > 0.1 ? page.bleed / scale : null), scale, page: box, pages: pdf.pages.length, lines: [], fonts: pdf.fonts, smallest: pdf.text.smallest ? (pdf.text.smallest * (25.4 / 72) * BODY.latin) / scale : null, colours: pdf.colours, rasters: pdf.pictures.map((p) => ({ name: `picture on page ${p.page}`, ppi: p.ppi * scale, w: p.mm[0] / scale, h: p.mm[1] / scale })) };
  }
  if (!['.html', '.htm', '.svg', '.png', '.jpg', '.jpeg', '.webp'].includes(kind)) throw usage(`${name}: sign reads svg, html, png, jpg, webp and pdf.`);
  const eye = cam || await camera(); let dir = null;
  try {
    if (['.png', '.jpg', '.jpeg', '.webp'].includes(kind)) {
      const real = pixelSize(readFileSync(file)), shot = await eye.take(file, {}), ratio = (real?.[0] || shot.width) / (real?.[1] || shot.height), bleed = spec.bleed ?? bleedIn(ratio, size), full = size.w + (bleed || 0) * 2, k = full / shot.width, b = bleed || 0;
      const lines = rowsOf(shot.image).map((r) => fromPixels(r, k)).map((l) => ({ ...l, x: l.x - b, y: l.y - b }));
      return { file: name, kind: 'picture', ratio, bleed, lines, rasters: [{ name: 'the whole file', ppi: (real?.[0] || shot.width) / (full / 25.4), w: size.w, h: size.h, px: real }], frame: frameOf(shot.image), look: look(shot, { kind: 'banner' }), light: lightGround(shot.image), image: shot.image };
    }
    let target = file, declared = null, pick = only; const source = kind === '.svg' ? null : readFileSync(file, 'utf8');
    if (kind === '.svg') { const p = pageOf(file); dir = mkdtempSync(join(tmpdir(), 'sn-sign-')); target = join(dir, 'sign.html'); writeFileSync(target, p.html); declared = p.size[0] / p.size[1]; pick = '#art'; } else if (!pick && /\sid\s*=\s*["']?art["'\s>]/.test(source)) pick = '#art';
    const long = side / Math.max(size.w, size.h), attrs = set.map((s) => { const [n, ...v] = String(s).split('='); return `document.documentElement.setAttribute('data-${n.replace(/[^\w-]/g, '')}',${JSON.stringify(v.join('='))});`; }).join('');
    const shot = await eye.take(target, { width: Math.max(320, Math.round(size.w * long)), height: Math.max(200, Math.round(size.h * long)), scale: 1.25, only: pick, phone: false, wait, alter: `(async()=>{${attrs}await new Promise((r)=>setTimeout(r,60));dispatchEvent(new Event('resize'));await new Promise((r)=>setTimeout(r,60));await ${COUNT.replace('ONLY', JSON.stringify(pick || 'body'))}})()` });
    const grown = !pick && shot.page && shot.page.height > shot.height * 1.02 ? shot.page.height : shot.height, ratio = declared || shot.width / grown, bleed = kind === '.svg' ? spec.bleed ?? bleedIn(ratio, size) : null, k = (size.w + (bleed || 0) * 2) / shot.width, b = bleed || 0;
    const about = Object.fromEntries(shot.pictures.flatMap((p) => { const m = /^outline (\S+) ([\d.]+) ([01])$/.exec(p.alt); return m ? [[m[1], [Number(m[2]), m[3] === '1']]] : []; })), live = linesOf(shot, k); let lines = [...live, ...outlinesOf(shot, k, live, about)];
    if (!lines.length) lines = rowsOf(shot.image).map((r) => fromPixels(r, k / shot.scale)); // everything is outlines and nothing says what they are
    lines = lines.map((l) => ({ ...l, x: l.x - b, y: l.y - b })); const rasters = shot.pictures.flatMap((p) => { const m = /^raster (\d+)x(\d+) ([\d.]+)x([\d.]+) (.*)$/.exec(p.alt); return m ? [{ name: m[5], w: m[3] * k, h: m[4] * k, ppi: Math.min(m[1] / ((m[3] * k) / 25.4), m[2] / ((m[4] * k) / 25.4)), px: [Number(m[1]), Number(m[2])] }] : []; });
    return { file: name, kind: kind === '.svg' ? 'svg' : 'html', ratio, bleed, lines, rasters, aside: shot.texts.filter((t) => t.off).length, frame: frameOf(shot.image), look: look({ ...shot, texts: shot.texts.filter((t) => !t.off), pictures: shot.pictures.filter((p) => !/^(raster|outline|plain) /.test(p.alt)) }, { kind: 'banner' }), light: lightGround(shot.image), fonts: [...new Set(live.map((l) => l.family))], image: shot.image };
  } finally { if (dir) rmSync(dir, { recursive: true, force: true }); if (!cam) await eye.close(); }
}
const lightGround = (image) => { const { L } = planes(fit(image, 240)); let n = 0; for (const v of L) if (v > 88) n++; return n / L.length; };

// ------------------------------------------------------------------ judging it

/** What each fault costs, worst first: work that cannot be used, words nobody can read, words that are cut, then the rest. */
export const HARM = Object.freeze(['proportion', 'fonts', 'nothing', 'letters', 'contrast', 'hidden', 'resolution', 'law', 'words', 'phone', 'ground', 'strokes', 'glow', 'safe', 'low', 'seam', 'frame', 'glare', 'colour', 'crowded', 'order', 'web']);
const quote = (t) => `"${t.length > 34 ? `${t.slice(0, 32).trim()}…` : t}"`;
const PHONE = /(?:\+|\b00)?\(?\d[\d\s().\-–]{7,}\d/;

/** Artwork (measure) against the job (makeSpec) → { findings, holds, facts }. Pure. A finding is { id, level: stop | fix | note, said, value }. */
export function judge(art, spec) {
  const out = [], tried = new Set(), { size } = spec, say = (id, level, said, value) => out.push({ id, level, said, ...(value === undefined ? {} : { value }) }), check = (id) => tried.add(id);
  const lines = art.lines || [], big = [...lines].sort((a, b) => b.cap - a.cap)[0], driving = !!spec.speed || spec.side === 'on', drop = big?.guess ? ' (Read from the pixels: check it by eye.)' : '';
  const far = (l) => need(spec, { caps: l.caps }), at = spec.side === 'on' ? `${round(spec.distance, 1)} m side on` : `${round(spec.distance, 1)} m`, reads = (l) => l.cap >= far(l) * 0.97;

  check('proportion'); const want = art.bleed ? (size.w + art.bleed * 2) / (size.h + art.bleed * 2) : size.w / size.h, off = art.ratio / want - 1;
  if (Math.abs(off) > 0.01) say('proportion', 'stop', `The artwork is ${round(art.ratio, 3)} : 1 and the board ${round(want, 3)} : 1. ${Math.abs(1 / art.ratio / want - 1) < 0.01 ? 'It is turned on its side.' : `It would be stretched or cut by ${round(Math.abs(off) * 100, 0)}%. Lay it out again at ${mm(size.w)} × ${mm(size.h)}.`}`, round(art.ratio, 3));

  if (art.kind === 'pdf') {
    check('fonts'); const loose = (art.fonts || []).filter((f) => !f.embedded);
    if (loose.length) say('fonts', 'stop', `${loose.map((f) => f.name).join(', ')} ${loose.length === 1 ? 'is' : 'are'} not inside the PDF: the shop's machine will put another face in its place. Turn the type into outlines and export again.`, loose.length);
    else if (art.fonts?.length) say('fonts', 'note', `Type is still live, with ${art.fonts.map((f) => f.name).join(', ')} embedded. Most shops ask for outlines: keep a live copy for yourself and send the outlined one.`);
    if (art.smallest) { check('letters'); const floor = need(spec, { at: spec.near }); if (art.smallest < floor) say('letters', 'fix', `The smallest type has capitals of about ${mm(art.smallest)} on the board; ${mm(floor)} are needed at ${spec.near ? `${spec.near} m` : at}.`, Math.round(art.smallest)); }
    if (art.colours?.DeviceRGB || art.colours?.['ICC RGB']) say('colour', 'note', 'Colours are RGB. Convert to the shop\'s CMYK profile and look at the strong ones again: bright greens, blues and oranges fall most.');
  }
  const typed = lines.filter((l) => l.family); if (art.kind === 'svg') check('fonts');
  if (art.kind === 'svg' && typed.length) { say('fonts', 'stop', `${typed.length} ${typed.length === 1 ? 'line is' : 'lines are'} live text in ${art.fonts.join(', ')}. A shop without that face prints another one. Turn the type into outlines for the file you send.`, typed.length); }

  if (art.kind !== 'pdf') {
    if (!big) { if (art.kind !== 'html') say('nothing', 'note', art.kind === 'svg' ? 'No words were found, live or drawn, so sizes were not checked. Check the file with live text before it is outlined.' : 'No rows of letters were found in this picture, so sizes and words were not checked. Measure the HTML or SVG it came from.'); else say('nothing', 'stop', 'There are no words on the board. Turn on the text, or point --only at the artwork. Words drawn as outlines are found by data-stop and a <title>.'); }
    else {
      check('letters'); const small = lines.filter((l) => l !== big && !reads(l)), lost = small.filter((l) => !spec.near || l.cap < need(spec, { caps: l.caps, at: spec.near }) * 0.97).sort((a, b) => a.cap / far(a) - b.cap / far(b));
      if (!reads(big)) say('letters', 'stop', `Even the largest words, ${quote(big.text)}, have ${mm(big.cap)} capitals; ${mm(far(big))} are the least at ${at}${spec.side === 'on' ? ' (USSC 2018, side-on equation)' : ''}. Make them ${round(Math.ceil((far(big) / big.cap) * 10) / 10, 1)} times as large${lines.length > 1 ? ', and cut words to make the room' : ''}.${drop}`, Math.round(big.cap));
      if (lost.length) { const w = lost[0], floor = spec.near ? need(spec, { caps: w.caps, at: spec.near }) : far(w); say('letters', 'fix', `${lost.length} ${lost.length === 1 ? 'line cannot' : 'lines cannot'} be read ${spec.near ? `even from ${spec.near} m` : `from ${at}`}: ${quote(w.text)} has ${mm(w.cap)} capitals, ${mm(floor)} are the least. Enlarge ${lost.length === 1 ? 'it' : 'them'}, or leave ${lost.length === 1 ? 'it' : 'them'} out${spec.near ? '' : '. If people walk up to it, say --near 3m'}.${drop}`, Math.round(w.cap)); }

      check('contrast'); const faint = lines.filter((l) => l.contrast.worst < 40).sort((a, b) => a.contrast.worst - b.contrast.worst), sunk = faint.filter((l) => l.contrast.best >= 45 && (l.uneven || l.contrast.best - l.contrast.worst > 12)), flat = faint.filter((l) => !sunk.includes(l));
      if (flat.length) { const w = flat[0]; say('contrast', w === big || w.contrast.usual < 20 ? 'stop' : 'fix', `${quote(w.text)} is only ${Math.round(w.contrast.usual)} steps of lightness from its ground, of 100; outdoors it needs 40, better 50.${w.hue > 25 && w.contrast.usual < 30 ? ' The two differ in hue, and hue is the first thing distance, dusk and colour-blind eyes lose.' : ''}${flat.length > 1 ? ` ${flat.length - 1} more ${flat.length === 2 ? 'line' : 'lines'} too.` : ''} Darken one side or lighten the other.${drop}`, Math.round(w.contrast.usual)); }
      if (lines.some((l) => l.uneven)) check('ground'); if (sunk.length) say('ground', sunk[0] === big ? 'stop' : 'fix', `${quote(sunk[0].text)} crosses light and dark and sinks into part of it (from ${Math.round(sunk[0].contrast.worst)} to ${Math.round(sunk[0].contrast.best)} steps). Give the words a flat ground.`, Math.round(sunk[0].contrast.worst));
      check('glow'); const glow = lines.filter((l) => l.glow); if (glow.length) say('glow', 'fix', `${quote(glow[0].text)} has a glow or a soft shadow. From far away it only blurs the edge of the letters: take it off and use contrast.`);

      check('strokes'); const eye = (l) => (reads(l) || !spec.near ? (spec.side === 'on' ? spec.distance * 2 : spec.distance) : spec.near) * 1000 * ARCMIN, soft = spec.finish.some((f) => f === 'hem' || f === 'eyelets' || f === 'pocket'), thin = lines.filter((l) => l.thin !== null && l.fine && (l.thin < eye(l) || (soft && l.thin < 2))).sort((a, b) => a.thin / eye(a) - b.thin / eye(b));
      if (thin.length) { const w = thin[0]; say('strokes', w === big && w.thin < eye(w) * 0.7 ? 'stop' : 'fix', `The thin strokes of ${quote(w.text)} are ${round(w.thin, 1)} mm wide; ${w.thin < eye(w) ? `under ${round(eye(w), 1)} mm the eye loses them at that distance` : 'the weave of a banner eats anything under 2 mm'}. Use a heavier, more even face.${drop}`, round(w.thin, 1)); }

      const seenFar = lines.filter((l) => !spec.near || l.cap >= far(l) * 2 || l === big), count = seenFar.reduce((n, l) => n + l.words, 0), time = seconds(spec, spec.side === 'on' ? undefined : (big.cap / letterFacing(1, { street: spec.street, caps: big.caps }))), fits = time ? Math.min(9, Math.max(1, wordsIn(time, spec))) : null; check('words');
      if (time && count > fits) say('words', count > fits * 2 ? 'stop' : 'fix', `${count} words, and somebody at ${round(spec.speed * 3.6)} km/h has ${round(time, 1)} s: time for ${fits}. Cut ${count - fits}. Keep the one thing they must know and the name.`, count);
      else if (!time && count > 15) say('words', 'fix', `${count} words are meant for ${at}. Above about nine nobody reads a board to its end (outdoor habit, Lamar). Move the rest to where people stand still${spec.near ? '' : ', and say --near for it'}.`, count);
      else if (!time && count > 9) say('words', 'note', `${count} words at ${at}. Nine is the usual ceiling outdoors.`, count);

      check('phone'); const told = lines.find((l) => PHONE.test(l.full || l.text) && (l.full || l.text).replace(/\D/g, '').length >= 8);
      if (told) { if (driving || (spec.distance >= 15 && !spec.near)) say('phone', 'fix', `${quote(told.text)}: nobody ${driving ? 'driving can note a number' : `${at} away writes down a number`}. Give a name they can search for, and use the room for it.`); else if (told !== big && told.cap > big.cap * 0.75) say('phone', 'fix', `The phone number is nearly as large as ${quote(big.text)}. It is the last thing people need: a third of that size will do.`); else if (told === big) say('phone', 'fix', 'The phone number is the largest thing on the board. People call after they know who you are: the name goes first.'); }
      const web = lines.find((l) => /(?:https?:\/\/|www\.)\S+|\b[\w-]+\.[a-z]{2,}\/\S+/i.test(l.full || l.text) && (l.full || l.text).match(/\S*[./]\S+/)?.[0].length > 18); if (web && driving) say('web', 'note', `${quote(web.text)} is too long to remember at speed. A name is enough.`);

      const edge = edgesOf(size, spec.finish), past = (l, e) => { const d = { left: l.x - e.left, top: l.y - e.top, right: size.w - e.right - l.x - l.w, bottom: size.h - e.bottom - l.y - l.h }; return Object.entries(d).sort((a, b) => a[1] - b[1])[0]; }, cut = lines.map((l) => [l, ...past(l, edge.hidden)]).filter((v) => v[2] < -1).sort((a, b) => a[2] - b[2]), tight = lines.map((l) => [l, ...past(l, edge.safe)]).filter((v) => v[2] < -2 && !cut.some((c) => c[0] === v[0])).sort((a, b) => a[2] - b[2]); check('hidden'); check('safe');
      if (cut.length) say('hidden', 'stop', `${quote(cut[0][0].text)} runs into the ${cut[0][1]} edge that the ${spec.finish.includes('rollup') ? 'stand' : spec.finish.includes('frame') ? 'frame' : spec.finish.join(' and ')} takes: ${mm(edge.hidden[cut[0][1]])} there. Move it ${mm(Math.max(1, edge.safe[cut[0][1]] - edge.hidden[cut[0][1]] - cut[0][2]))} inwards.`);
      if (tight.length) say('safe', 'fix', `${quote(tight[0][0].text)} stands ${mm(Math.max(0, edge.safe[tight[0][1]] + tight[0][2]))} from the ${tight[0][1]} edge; keep ${mm(edge.safe[tight[0][1]])}, because banners stretch and boards are trimmed by hand.`);
      if (spec.finish.includes('rollup')) { check('low'); const low = seenFar.filter((l) => size.h - l.y - l.h < 850).sort((a, b) => b.y - a.y); if (low.length) say('low', 'fix', `${quote(low[0].text)} ends ${mm(size.h - low[0].y - low[0].h)} above the floor, behind tables and people. Keep what matters above 900 mm.`); }
      const joins = seams(size, spec.roll); if (joins.at.length) { check('seam'); const hit = joins.at.flatMap((s) => lines.filter((l) => (joins.run === 'along' ? s > l.y + l.h * 0.08 && s < l.y + l.h * 0.92 : s > l.x && s < l.x + l.w && l.cap < 100)).map((l) => [s, l])); if (hit.length) say('seam', 'fix', `A weld ${joins.run === 'along' ? 'along the board' : 'down the board'} at ${mm(hit[0][0])} runs through ${quote(hit[0][1].text)}. Move the words off it, or ask for a wider roll (--roll 5m).`, hit[0][0]); }
      if (spec.law) lawful(spec.law, lines, size, say, check);
      const copy = lines.reduce((n, l) => n + l.w * l.h, 0) / (size.w * size.h); if (copy > 0.55) say('crowded', 'note', `Words cover ${Math.round(copy * 100)}% of the board. The sign makers' guide keeps 60% of it empty.`, round(copy, 2));
    }
    check('frame'); if (art.frame) say('frame', 'fix', `A thin line runs round the board ${mm(art.frame * Math.min(size.w, size.h))} from the edge. Vinyl stretches and hems wander, and a frame shows every millimetre: take it out, or make the border at least ${mm(Math.min(size.w, size.h) * 0.05)} wide.`);
    if (spec.backlit) { check('glare'); if (art.light > 0.4) say('glare', 'fix', `${Math.round(art.light * 100)}% of a board lit from behind is near white. At night it glares and eats the letters: dark ground, light letters.`, round(art.light, 2)); }
    for (const c of art.look?.checks || []) if (!/^Stop 1 ("[^"]+") has \d+% of the pull of \1/.test(c.said) && ((c.id === 'stop-order' && !c.ok) || (c.id === 'flat-values' && !c.ok))) say('order', c.stop ? 'fix' : 'note', c.said);
  }
  if (art.rasters?.length) {
    check('resolution'); const p = pixels(size, spec.near || Math.min(spec.distance, 10)), poor = art.rasters.filter((r) => r.ppi < p.least).sort((a, b) => a.ppi - b.ppi), low = art.rasters.filter((r) => r.ppi >= p.least && r.ppi < p.send * 0.8), over = art.rasters.filter((r) => r.ppi > p.send * 2.5 && (r.w / 25.4) * (r.h / 25.4) * r.ppi ** 2 > 60e6);
    if (poor.length) say('resolution', poor[0].ppi < p.least / 2 ? 'stop' : 'fix', `${poor[0].name === 'the whole file' ? 'The file' : quote(poor[0].name)} has ${round(poor[0].ppi, 1)} pixels per inch on the board; ${p.least} is the least and ${p.send} is right${poor[0].name === 'the whole file' ? `: ${p.px.map((v) => v.toLocaleString('en-GB')).join(' × ')} px. Type in a picture blurs first: send it as outlines` : ''}.`, round(poor[0].ppi, 1));
    else if (low.length) say('resolution', 'note', `${low[0].name === 'the whole file' ? 'The file' : quote(low[0].name)} has ${Math.round(low[0].ppi)} pixels per inch on the board. It will pass from a distance; ${p.send} is right.`, Math.round(low[0].ppi));
    else if (over.length) say('resolution', 'note', `${over[0].name === 'the whole file' ? 'The file' : quote(over[0].name)} has ${Math.round(over[0].ppi)} pixels per inch on the board. ${p.send} looks the same and is ${Math.round((over[0].ppi / p.send) ** 2)} times lighter.`, Math.round(over[0].ppi));
  }
  const rank = { stop: 0, fix: 1, note: 2 }; out.sort((a, b) => rank[a.level] - rank[b.level] || HARM.indexOf(a.id) - HARM.indexOf(b.id));
  return { findings: out, holds: [...tried].filter((id) => !out.some((f) => f.id === id)), facts: { kind: art.kind, words: lines.reduce((n, l) => n + l.words, 0), largest: big ? { text: big.text, cap: Math.round(big.cap), reach: Math.round(big.cap / letterFacing(1, { street: spec.street, caps: big.caps })) } : null, bleed: art.bleed ? round(art.bleed) : null, decoration: art.aside || 0 } };
}

/** Languages against the law of the place, by the height of plain letters. */
function lawful(law, lines, size, say, check) {
  const first = writes(law.first), best = (list) => list.reduce((m, l) => (!m || l.cap > m.cap ? l : m), null), mine = lines.filter((l) => l.script === first), rest = lines.filter((l) => l.script && l.script !== first), one = best(mine), tail = ` ${law.place}, ${law.since}; checked ${law.checked}. Ask locally.`;
  if (first === 'latin') { say('law', 'note', `${law.rule} Two languages in Latin letters cannot be told apart here: check it by eye.${tail}`); return; }
  check('law'); if (!one) { say('law', 'fix', `There is no ${law.first[0].toUpperCase()}${law.first.slice(1)} on the board. ${law.rule}${tail}`); return; }
  const other = best(rest); if (!other) return; const ratio = one.cap / other.cap, centre = (l) => l.y + l.h / 2, wrong = [];
  if (law.type === 'ratio') { const latin = best(rest.filter((l) => l.script === 'latin')), odd = best(rest.filter((l) => l.script !== 'latin')); if (latin && one.cap / latin.cap < (law.ratio[0] / law.ratio[1]) * 0.93) wrong.push(`${law.first} letters are ${round(one.cap / latin.cap, 2)} times the English; ${round(law.ratio[0] / law.ratio[1], 2)} is asked`); if (odd && one.cap / odd.cap < (law.ratio[0] / law.ratio[2]) * 0.93) wrong.push(`${law.first} letters are ${round(one.cap / odd.cap, 2)} times the third language; ${round(law.ratio[0] / law.ratio[2], 2)} is asked`); if (latin && odd && centre(odd) < centre(latin)) wrong.push('the third language stands above the English'); }
  if (law.type === 'share') { const sum = (l) => l.reduce((n, v) => n + v.cap * v.w, 0), share = sum(mine) / (sum(mine) + sum(rest)); if (share < law.share * 0.97 && ratio < law.share / (1 - law.share)) wrong.push(`${law.first} has ${Math.round(share * 100)}% of the lettering; ${law.share * 100}% is asked`); if (centre(one) > size.h / 2) wrong.push(`${law.first} is not in the upper half`); }
  if (law.type === 'min' && ratio < law.times * 0.97) wrong.push(`${law.first} letters are ${round(ratio, 2)} times the largest other language; ${law.times} is the least`);
  if (law.type !== 'min' && centre(one) > centre(other)) wrong.push(`${law.first} is not on top`);
  if (wrong.length) say('law', 'fix', `${wrong[0][0].toUpperCase()}${wrong.join('; ').slice(1)}.${tail}`, round(ratio, 2));
}

/** The findings as text, worst first. */
export function report(r) {
  const bad = r.findings.filter((f) => f.level !== 'note'), head = bad.some((f) => f.level === 'stop') ? 'STOPPED' : bad.length ? 'TO FIX' : 'CLEAN', out = [`${head.padEnd(10)}${r.file}   ${mm(r.spec.size.w)} × ${mm(r.spec.size.h)}, ${r.spec.side === 'on' ? 'side on, ' : ''}${round(r.spec.distance, 1)} m${r.spec.speed ? `, ${round(r.spec.speed * 3.6)} km/h` : ''}`];
  if (r.facts.largest) out.push(`${' '.repeat(5)}first  ${quote(r.facts.largest.text)}, ${mm(r.facts.largest.cap)} capitals, ${r.spec.side === 'on' ? '' : `readable to about ${r.facts.largest.reach} m, `}${r.facts.words} words in all`);
  for (const f of r.findings) out.push(`${' '.repeat(5)}${f.level.padEnd(7)}${f.id}: ${f.said}`);
  out.push(`${' '.repeat(5)}holds  ${r.holds.join(', ') || 'nothing measured'}`); if (r.facts.bleed) out.push(`${' '.repeat(5)}The file is taken to carry ${r.facts.bleed} mm of bleed.`); if (r.facts.decoration) out.push(`${' '.repeat(5)}Text marked aria-hidden (${r.facts.decoration}) was taken as decoration or as a second copy.`);
  if (r.facts.kind === 'pdf') out.push(`${' '.repeat(5)}A PDF is read here, not looked at: contrast, words, hem and seams were not checked. Check the page it came from, or a PNG of it.`);
  if (r.guessed) out.push(`${' '.repeat(5)}Finish assumed: ${r.spec.finish.join(' and ')}. Say --finish if it differs.`);
  return out.join('\n');
}

// ------------------------------------------------------------------ seeing it from there

/** Screen: 96 pixels per inch at 600 mm. Eye: a point spreads to about one minute of arc, taken as a Gaussian of 0.42 minutes; 20/40 sight doubles it. */
const SCREEN = Object.freeze({ mm: 25.4 / 96, away: 600, spread: 0.42 });
export const LIGHTS = Object.freeze({ day: 'plain daylight', glare: 'sun on glossy vinyl', dusk: 'dusk, unlit', night: 'night, lit from behind' });
const code = (v) => 255 * (v <= 0.0031308 ? Math.max(0, v) * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);

/** Blur and light in linear light. `perMinute` is pixels per minute of arc. */
function through(image, { perMinute, sight = 1, light = 'day' }) {
  const { width: w, height: h, data } = image, sigma = SCREEN.spread * perMinute * sight * (light === 'dusk' ? 1.5 : 1), P = [0, 1, 2].map((c) => { const p = new Float32Array(w * h); for (let i = 0; i < p.length; i++) p[i] = linear(data[i * 4 + c]); return blurPlane(p, w, h, sigma); }), out = new Uint8ClampedArray(data.length), halo = light === 'night' ? P.map((p) => blurPlane(p, w, h, perMinute * 9)) : null;
  for (let i = 0; i < w * h; i++) {
    let v = P.map((p) => p[i]); const y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    if (light === 'glare') v = v.map((x) => (x + 0.35) / 1.35); else if (light === 'dusk') v = v.map((x, c) => (x * 0.35 + y * 0.65) * 0.16 * [0.9, 1, 1.25][c] + 0.012); else if (light === 'night') v = v.map((x, c) => x * 0.92 + halo[c][i] * 0.4);
    for (let c = 0; c < 3; c++) out[i * 4 + c] = code(v[c]); out[i * 4 + 3] = 255;
  }
  return { width: w, height: h, data: out };
}
const WORLD = { day: ['#d3d8d8', '#a2a5a3', '#5c6263'], glare: ['#e4e8e8', '#c1c4c2', '#8b9192'], dusk: ['#3c434a', '#2b2f33', '#1a1d20'], night: ['#14171b', '#0e1012', '#30353a'] };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The board where it hangs, with a person of 1.7 m beside it, at the size it has from there on a screen at arm's length. */
function scene(board, spec, light) {
  const [air, floor, body] = WORLD[light].map(rgb), k = board.height / spec.size.h, stand = spec.size.h > spec.size.w && spec.size.h <= 2400, under = Math.round((stand ? 0 : spec.size.h < 1700 && spec.size.w < 8000 && spec.side === 'on' ? 2600 : 900) * k), man = 1700 * k, pad = Math.round(Math.min(56, Math.max(18, 500 * k))), W = Math.round(board.width + pad * 3 + man * 0.45), ground = Math.round(pad + board.height + under), H = Math.round(ground + pad), out = { width: W, height: H, data: new Uint8ClampedArray(W * H * 4) };
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) { const o = (y * W + x) * 4; out.data[o] = c[0]; out.data[o + 1] = c[1]; out.data[o + 2] = c[2]; out.data[o + 3] = 255; } }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, y < ground ? air : floor);
  if (!stand) for (const p of [0.12, 0.88]) for (let y = pad; y < ground; y++) for (let x = 0; x < Math.max(1, 90 * k); x++) put(Math.round(pad + board.width * p + x), y, body);
  for (let y = 0; y < board.height; y++) for (let x = 0; x < board.width; x++) { const o = (y * board.width + x) * 4; put(pad + x, pad + y, [board.data[o], board.data[o + 1], board.data[o + 2]]); }
  const cx = pad * 2 + board.width + man * 0.2, feet = ground + Math.round(man * 0.02), mix = (x, y, cover) => { if (cover > 0) { const o = (y * W + x) * 4; if (x >= 0 && y >= 0 && x < W && y < H) put(x, y, [0, 1, 2].map((c) => out.data[o + c] * (1 - cover) + body[c] * cover)); } };
  // A plain standing figure, in shares of its height: head, neck, rounded shoulders, a body that narrows, two legs
  const inside = (u, v) => { const x = Math.abs(u); return Math.hypot(u, (v - 0.932) * 0.86) < 0.052 || (v > 0.84 && v < 0.9 && x < 0.026) || (v > 0.78 && v <= 0.86 && Math.hypot(Math.max(0, x - 0.062), Math.max(0, v - 0.8)) < 0.05) || (v > 0.47 && v <= 0.8 && x < 0.112 - (0.8 - v) * 0.09) || (v >= 0 && v <= 0.47 && x > 0.008 && x < 0.082 - (0.47 - v) * 0.055); };
  for (let y = Math.floor(feet - man * 1.02); y <= feet; y++) for (let x = Math.floor(cx - man * 0.16); x <= cx + man * 0.16; x++) { let n = 0; for (let q = 0; q < 16; q++) if (inside((x + ((q & 3) + 0.5) / 4 - cx) / man, (feet - y - ((q >> 2) + 0.5) / 4) / man)) n++; mix(x, y, n / 16); }
  return out;
}

/** Artwork picture → a sheet: the board at its true size from there, then held closer with only the detail that reaches the eye. */
export function seen(image, spec, { light = 'day', sight = 1 } = {}) {
  if (!LIGHTS[light]) throw usage(`--light is ${Object.keys(LIGHTS).join(', ')}.`);
  const on = spec.side === 'on', away = (on ? spec.distance * 2 : spec.distance) * 1000, squash = on ? 0.5 : 1, wide = (spec.size.w * squash) / away, high = spec.size.h / away, minutes = [wide, high].map((v) => (2 * Math.atan(v / 2) * 180 * 60) / Math.PI), true1 = [wide, high].map((v) => (v * SCREEN.away) / SCREEN.mm);
  const shrink = Math.min(1, 1300 / Math.max(...true1)), arm = resize(image, Math.max(2, true1[0] * shrink), Math.max(2, true1[1] * shrink)), perTrue = (arm.width / minutes[0]), long = Math.max(...minutes), per = Math.min(3, 1400 / long, 1100 / minutes[1]), near = resize(image, minutes[0] * per, minutes[1] * per), zoom = per / (perTrue / shrink);
  const first = scene(through(arm, { perMinute: perTrue, sight, light }), spec, light), rows = [[{ image: first, title: `${shrink < 1 ? `${Math.round(shrink * 100)}% of true size` : 'true size'} from ${round(away / 1000, 1)} m${on ? ' at 30 degrees' : ''}, ${LIGHTS[light]}` }]], closer = [{ image: through(near, { perMinute: per, sight, light }), title: `${sight > 1 ? `20/${Math.round(sight * 20)}` : 'normal'} sight, held ${round(zoom, 1)} times closer` }], weak = { image: through(near, { perMinute: per, sight: sight * 2, light }), title: sight > 1 ? `20/${Math.round(sight * 40)} sight` : '20/40 sight, the driving limit' };
  if (near.width > near.height) rows.push(closer, [weak]); else rows.push([...closer, weak]);
  return { sheet: sheet(rows), angle: minutes.map((m) => round(m / 60, 1)), size: true1.map(Math.round), zoom: round(zoom, 1), away: round(away / 1000, 1) };
}

// ------------------------------------------------------------------ command line

const OPTIONS = { size: 1, distance: 1, side: 1, lanes: 1, setback: 1, speed: 1, street: 1, near: 1, finish: 1, roll: 1, place: 1, words: 1, scripts: 1, name: 1, only: 1, set: 1, bleed: 1, light: 1, sight: 1, out: 1, turn: 0, caps: 0, backlit: 0, json: 0, force: 0, help: 0 };
const HELP = () => readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 25).map((l) => l.replace(/^ \* ?/, '')).join('\n');

export async function run(argv) {
  const o = { set: [] }, rest = [];
  for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { rest.push(a); continue; } const [k, inline] = a.slice(2).split(/=(.*)/s); if (!(k in OPTIONS)) throw usage(`There is no option --${k}. Run it without arguments for the list.`); if (!OPTIONS[k]) { o[k] = true; continue; } const v = inline ?? argv[++i]; if (v === undefined || (inline === undefined && v.startsWith('--'))) throw usage(`--${k} needs a value.`); if (k === 'set') o.set.push(v); else o[k] = v; }
  const [verb, ...files] = rest; if (!verb || o.help) return { text: HELP(), code: verb || o.help ? 0 : 2 };
  if (!['plan', 'check', 'see'].includes(verb)) throw usage(`sign knows plan, check and see. "${verb}" is not one of them.`);
  const spec = makeSpec(o);
  if (verb === 'plan') { if (files.length) throw usage(`plan takes no file. To measure ${files[0]}, use: sign check ${files[0]} --size … --distance …`); const p = plan(spec); return { text: o.json ? JSON.stringify(p, null, 2) : describePlan(p, spec), code: 0 }; }
  if (!files.length) throw usage(`Which artwork? For example: sign ${verb} board.html --size 6x2m --distance 40m`);
  if (verb === 'see') {
    if (files.length > 1) throw usage('see takes one file at a time.'); if (extname(files[0]).toLowerCase() === '.pdf') throw usage('A PDF is read, not drawn. Export its page as a PNG, then: sign see page.png');
    const s = o.sight ? /^20\/(\d+)$/.exec(o.sight) : null; if (o.sight && !s) throw usage('--sight is written 20/20 or 20/40.'); if (o.light && !LIGHTS[o.light]) throw usage(`--light is ${Object.keys(LIGHTS).join(', ')}.`);
    const out = o.out || `${basename(files[0], extname(files[0]))}-from-${round(spec.distance)}m.png`; if (existsSync(out) && !o.force) throw usage(`${out} exists. Add --force to write over it.`);
    const art = await measure(files[0], spec, { only: o.only || null, set: o.set }), r = seen(art.image, spec, { light: o.light || 'day', sight: s ? Number(s[1]) / 20 : 1 }); writeFileSync(out, encodePNG(r.sheet));
    const facts = { out, away: r.away, degrees: r.angle, pixels: r.size, light: o.light || 'day', closer: r.zoom };
    return { text: o.json ? JSON.stringify(facts, null, 2) : `Wrote ${out}\nFrom ${r.away} m the board covers ${r.angle.join(' × ')} degrees: ${r.size.join(' × ')} px on a 96 ppi screen 60 cm away. Below it, the same view held ${r.zoom} times closer.\nA model of size and blur, ${LIGHTS[o.light || 'day']}. It knows nothing of traffic, trees, dirt or the street around it: print the name on one sheet and pace out the distance before you pay for the board.`, code: 0 };
  }
  const cam = await camera(), results = []; // it opens a browser only when a file needs one
  try { for (const f of files) { const art = await measure(f, spec, { cam, only: o.only || null, set: o.set }); results.push({ file: art.file, spec, guessed: spec.guessed, ...judge(art, spec) }); } } finally { await cam.close(); }
  const worst = results.some((r) => r.findings.some((f) => f.level !== 'note')); if (!o.json) return { text: results.map(report).join('\n\n'), code: worst ? 1 : 0 };
  const plain = results.map(({ file, findings, holds, facts }) => ({ file, ok: !findings.some((f) => f.level !== 'note'), findings, holds, facts })); return { text: JSON.stringify(plain.length === 1 ? plain[0] : plain, null, 2), code: worst ? 1 : 0 };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = await run(process.argv.slice(2)); console.log(r.text); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : ['EUSAGE', 'ENOTARGET', 'EPDF', 'EPICTURE'].includes(e.code) ? 2 : 3; }
}
