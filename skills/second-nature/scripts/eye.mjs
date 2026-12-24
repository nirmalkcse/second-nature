#!/usr/bin/env node
/**
 * second-nature · eye.mjs
 *
 * Looks at a finished design the way a designer steps back from the wall: half-closed eyes, no colour, very small.
 * Any medium: a page, a poster, a banner, a slide, a pack, a game screen, a render. It measures the picture, says
 * what is seen first, and writes one sheet to look at.
 *
 *   node eye.mjs <file or address…> [--kind poster] [--out sheet.png] [--json]
 *   node eye.mjs poster.html --kind poster --size 1080x1350 --only "#poster" --media print
 *   node eye.mjs banner.png --kind banner --stops "4,10,60,40; 5,60,30,12"     what must be first, second, last (x,y,w,h in %)
 *   node eye.mjs page.html --dark                                              as a reader with a dark theme sees it (else light)
 *   node eye.mjs shot.png --kind game --screen 2                               one screen further down a long page
 *   node eye.mjs poster.html --kind poster --done room,rank                    after repairs: names the next one
 *
 * Kinds: page, app, tool, poster, banner, social, slide, document, pack, game, mark, still.
 * In HTML, mark the order before you build: data-stop="1", data-stop="2", data-stop="3".
 *
 * It stops a design for two things only: words too faint for what they sit on, and something being louder than the
 * element the maker declared first. All else is a note. It sees contrast and size, not meaning: it does not know a face
 * from a stain, and it does not know what is beautiful. repair.mjs says what to do about a note.
 * Exit 0 nothing stopped, 1 something did, 2 usage, 3 no browser.
 *
 * Exports: see(targets, options), sheetOf(shot, result), report(results), parseStops(text).
 */
import { next } from './repair.mjs';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { camera } from './eye/camera.mjs';
import { KINDS, look } from './eye/checks.mjs';
import { heat } from './eye/squint.mjs';
import { blurPlane, encodePNG, fit, resize, sheet } from './eye/raster.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });

/** "4,10,60,40; 5,60,30,12" → { 1: box, 2: box }, each from 0 to 1. */
export function parseStops(text) {
  if (!text) return null;
  return Object.fromEntries(String(text).split(';').map((s) => s.trim()).filter(Boolean).map((s, i) => {
    const v = s.split(',').map(Number); if (v.length !== 4 || v.some((n) => !(n >= 0 && n <= 100))) throw usage(`A stop is x,y,width,height in percent of the picture, such as 4,10,60,40. This one is "${s}".`);
    const [x, y, w, h] = v.map((n) => n / 100); return [i + 1, { x, y, w, h }];
  }));
}

const each = (image, fn) => { const out = { width: image.width, height: image.height, data: new Uint8ClampedArray(image.data) }; for (let i = 0; i < out.data.length; i += 4) fn(out.data, i); return out; };
const grey = (image) => each(image, (d, i) => { const v = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = v; });
function soft(image, sigma) {
  const { width: w, height: h, data } = image, out = new Uint8ClampedArray(data);
  for (let c = 0; c < 3; c++) { const p = new Float32Array(w * h); for (let i = 0; i < p.length; i++) p[i] = data[i * 4 + c]; const b = blurPlane(p, w, h, sigma); for (let i = 0; i < p.length; i++) out[i * 4 + c] = b[i]; }
  return { width: w, height: h, data: out };
}

/** One picture to look at: as made, first read, half-closed eyes, without colour, small. */
export function sheetOf(shot, { seen, kind }) {
  const wide = shot.width >= shot.height, side = wide ? 760 : 620, main = fit(shot.image, side), half = fit(shot.image, wide ? 370 : 300), thumb = KINDS[kind].thumb, k = thumb / Math.max(shot.image.width, shot.image.height), tiny = k < 1 ? resize(shot.image, shot.image.width * k, shot.image.height * k) : shot.image;
  const eyes = [{ image: soft(half, half.width * 0.018), title: half.width < 190 ? 'blurred' : 'half-closed eyes' }, { image: grey(half), title: half.width < 170 ? 'grey' : 'without colour' }];
  return wide ? sheet([[{ image: main, title: 'as made' }, { image: fit(heat(main, seen), side), title: 'what pulls first' }], [...eyes, { image: tiny, title: `small: ${thumb} px` }]]) : sheet([[{ image: main, title: 'as made' }, { image: heat(main, seen), title: 'what pulls first' }, ...eyes, { image: tiny, title: `small: ${thumb} px` }]]);
}

/** Look at each target. Options: kind, size [w, h], full, only, media, screen, stops, sheets (true keeps the picture). */
export async function see(targets, { kind = 'page', size = null, full, only = null, media = null, screen = 0, stops = null, sheets = false, done = [], dark = false, cam = null } = {}) {
  const K = KINDS[kind]; if (!K) throw usage(`--kind is one of ${Object.keys(KINDS).join(', ')}.`);
  const eye = cam || await camera(), out = [];
  try {
    for (const target of targets) {
      const shot = await eye.take(target, { width: size?.[0] || K.width, height: size?.[1] || K.height, full: full ?? (!size && !!K.full), only, media, screen, dark }), result = look(shot, { kind, stops });
      const seen = { target, kind, width: shot.width, height: shot.height, live: shot.live, stopped: result.checks.some((c) => c.stop), checks: result.checks, facts: result.facts }; out.push({ ...seen, next: moveFor(seen, done), ...(sheets ? { sheet: sheetOf(shot, { seen: result.seen, kind }) } : {}) });
    }
  } finally { if (!cam) await eye.close(); }
  return out;
}

/** The one repair to make now, from the ladder in repair.mjs: { verdict, id, name, move, because }. Null when nothing failed. */
export function moveFor(result, done = []) {
  const n = next(result, { done }); if (n.verdict === 'nothing') return null;
  return { verdict: n.verdict, id: n.rung.id, name: n.rung.name, move: [n.rung.move.all, n.medium && n.rung.move[n.medium]].filter(Boolean).join(' '), because: n.because, ...(n.verdict === 'rebuild' ? { keep: n.keep } : {}) };
}

export function report(results) {
  const out = [];
  for (const r of results) {
    const stops = r.checks.filter((c) => !c.ok && c.stop), notes = r.checks.filter((c) => !c.ok && !c.stop), good = r.checks.filter((c) => c.ok);
    out.push(`${stops.length ? 'STOPPED' : 'SEEN'}   ${/^https?:/.test(r.target) ? r.target : basename(r.target)}   ${KINDS[r.kind].name}, ${r.width} × ${r.height}`);
    out.push(`     first  ${r.facts.first || 'nothing'}${r.facts.second ? `, then ${r.facts.second}` : ''}`);
    for (const c of stops) out.push(`     fix    ${c.id}: ${c.said}`);
    for (const c of notes) out.push(`     look   ${c.id}: ${c.said}`);
    out.push(`     holds  ${good.map((c) => c.id).join(', ') || 'nothing measured'}`);
    if (r.next) out.push(`     next   ${r.next.verdict === 'rebuild' ? 'Rebuild it; do not repair this layout' : r.next.name} (${r.next.id}): ${r.next.move}`);
    if (!r.live) out.push('     This is a picture file: its words were not read. Measure the HTML or SVG source for contrast and type.');
    out.push('');
  }
  return out.join('\n').trimEnd();
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const argv = process.argv.slice(2), take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; }, flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); };
  try {
    const kind = take('kind') || 'page', out = take('out'), sizeText = take('size'), stops = parseStops(take('stops')), only = take('only') || null, media = take('media') || null, screen = Number(take('screen')) || 0, json = flag('json'), full = flag('full') || undefined, force = flag('force'), dark = flag('dark'), done = (take('done') || '').split(',').filter(Boolean), odd = argv.find((a) => a.startsWith('--')), targets = argv;
    if (odd) throw usage(`There is no option ${odd}.`);
    if (!targets.length) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 17).map((l) => l.replace(/^ \* ?/, '')).join('\n')); process.exitCode = 2; } else {
      const size = sizeText ? /^(\d{2,5})[x×,](\d{2,5})$/.exec(sizeText)?.slice(1).map(Number) : null; if (sizeText && !size) throw usage('--size is width x height in pixels, such as 1080x1350.');
      const name = (i) => (targets.length === 1 ? out : out.replace(/(\.png)?$/i, `-${i + 1}.png`)); if (out && !force) for (const i of targets.keys()) if (existsSync(name(i))) throw usage(`${name(i)} exists. Add --force to write over it.`);
      const results = await see(targets, { kind, size, full, only, media, screen, stops, done, dark, sheets: !!out });
      if (out) for (const [i, r] of results.entries()) { writeFileSync(name(i), encodePNG(r.sheet)); r.sheet = name(i); }
      console.log(json ? JSON.stringify(results.length === 1 ? results[0] : results, null, 2) : `${report(results)}${out ? `\n\nLook at ${results.map((r) => r.sheet).join(', ')}` : ''}`);
      process.exitCode = results.some((r) => r.stopped) ? 1 : 0;
    }
  } catch (e) { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; }
}
