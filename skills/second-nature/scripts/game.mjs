#!/usr/bin/env node
/**
 * second-nature · game.mjs
 *
 * Three checks for the parts a game interface is made of: the panels, the screen, the shop window.
 *
 *   node game.mjs slice panel.png [--insets 24,24,24,24] [--out proof.png] [--force] [--json]
 *   node game.mjs check shot.png --screen tv|desk|handheld|phone [--bare off.png] [more.png …] [--json]
 *   node game.mjs store [steam|appstore|play|itch|xbox|meta|epic|switch|playstation] [--check folder] [--out strip.png] [--force] [--json]
 *
 * slice  Nine-slice panels. Finds the cuts when none are given (top, right, bottom, left, in pixels), says whether the
 *        parts that grow are flat or repeat, whether the edge is clean and the size sane, prints the cuts for CSS, Unity,
 *        Godot and Unreal, and draws the panel at its smallest, wide and tall, on light and on dark.
 * check  A screenshot, or a page to photograph, at one viewing distance: smallest lettering, the edge a television may
 *        cut, contrast at the worst place, how much of the view is covered. One picture cannot say what is interface and
 *        what is game: --bare is the same moment with the interface off, and further shots from other places do nearly as well.
 * store  Every picture a store asks for, its size, what must not be on it. --check holds a folder against the list and
 *        shrinks each capsule to the size it is seen at. --out draws those small ones to look at.
 *
 * It measures and does not judge taste. Look at the proof with your own eyes, and play the thing.
 * Facts, sources and dates: assets/game-screens.json. Guide: references/media/game-parts.md.
 * Exit 0 nothing to fix, 1 findings, 2 usage or a file that cannot be read, 3 no browser (PNG files need none).
 *
 * Exports: FACTS, runSlice, runCheck, runStore, run, and all of game/slice.mjs, game/check.mjs, game/store.mjs.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { camera } from './eye/camera.mjs';
import { decodePNG, encodePNG, resize, sheet } from './eye/raster.mjs';
import { checkShot } from './game/check.mjs';
import { findInsets, judgeSlice, proof, values } from './game/slice.mjs';
import { header, judgeFiles, judgePicture, sortFiles } from './game/store.mjs';

export * from './game/slice.mjs';
export * from './game/check.mjs';
export * from './game/store.mjs';
export const FACTS = JSON.parse(readFileSync(new URL('../assets/game-screens.json', import.meta.url), 'utf8'));

const fail = (message, code) => Object.assign(new Error(message), { code }), usage = (message) => fail(message, 'EUSAGE');
const bad = (findings) => findings.some((f) => f.level !== 'note'), SCREENS = Object.keys(FACTS.screens).join(', '), STORES = Object.keys(FACTS.stores).join(', ');
const lines = (findings, most = 8) => [...findings.slice(0, most).flatMap((f) => [`  ${f.level.padEnd(5)} ${f.says}`, `        ${f.fix}`]), ...(findings.length > most ? [`  and ${findings.length - most} more: --json shows all.`] : [])];
const read = (path) => { if (!existsSync(path) || !statSync(path).isFile()) throw usage(`There is no file ${path}.`); try { return decodePNG(readFileSync(path)); } catch (e) { throw usage(`${path} could not be read as a PNG: ${e.message} Export it as PNG and try again.`); } };
const write = (path, image, force) => { if (existsSync(path) && !force) throw usage(`${path} exists. Add --force to write over it.`); writeFileSync(path, encodePNG(image)); return path; };

// ------------------------------------------------------------------ slice

export function runSlice(image, { insets = null, name = 'panel.png' } = {}) {
  const found = findInsets(image), use = insets || found?.insets;
  if (!use) return { size: [image.width, image.height], insets: null, findings: [{ level: 'stop', id: 'no-repeat', says: 'No part of the middle stays the same, across or down: this is a picture, not a panel that can grow.', fix: 'Draw it with a flat or repeating stretch of at least 4 px in both directions, or use it at one size only.' }], values: null, smallest: null, tile: false };
  const j = judgeSlice(image, use, { breaks: insets ? null : found.breaks }), dead = j.findings.some((f) => f.id === 'no-middle');
  return { size: [image.width, image.height], insets: use, given: Boolean(insets), found: found?.insets || null, smallest: j.smallest, tile: j.tile, empty: j.empty, findings: j.findings, values: dead ? null : values(use, image, { name, tile: j.tile, empty: j.empty }) };
}
const four = (i) => `${i.top}, ${i.right}, ${i.bottom}, ${i.left}`;
function sayInsets(text) {
  const n = String(text).split(',').map((s) => Number(s.trim())); if (![1, 2, 4].includes(n.length) || n.some((v) => !Number.isInteger(v) || v < 0)) throw usage('--insets is one, two or four whole numbers: top, right, bottom, left. For example --insets 24,24,24,24');
  const [t, r = t, b = t, l = r] = n; return { top: t, right: r, bottom: b, left: l };
}

// ------------------------------------------------------------------ check

export async function runCheck(files, { screen, bare = null, cam = null } = {}) {
  const spec = FACTS.screens[screen]; if (!spec) throw usage(`Which screen? --screen is one of ${SCREENS}.`);
  let own = null; const shoot = async (f) => { if (extname(f).toLowerCase() === '.png') return { image: read(f), sizes: null }; const c = cam || (own ||= await camera()), s = await c.take(f, { width: spec.size[0], height: spec.size[1], scale: screen === 'phone' ? 2 : 1 }); return { image: s.image, sizes: s.live ? s.texts.filter((t) => t.text?.trim() && t.w > 1 && t.h > 1).map((t) => t.size * s.scale) : null }; };
  try { const shots = []; for (const f of files) shots.push(await shoot(f)); const off = bare ? (await shoot(bare)).image : null; return { screen, ...checkShot(shots[0].image, spec, { bare: off, others: shots.slice(1).map((s) => s.image), sizes: shots[0].sizes, contrast: FACTS.contrast }) }; } finally { await own?.close(); }
}

// ------------------------------------------------------------------ store

export async function runStore(id, folder, { cam = null, draw = false } = {}) {
  const store = FACTS.stores[id], files = [];
  for (const name of readdirSync(folder)) { const path = join(folder, name); if (!/\.(png|jpe?g|webp|gif|ico)$/i.test(name) || !statSync(path).isFile()) continue; const b = readFileSync(path), h = header(b); if (h) files.push({ name, path, bytes: b.length, ...h }); }
  if (!files.length) throw usage(`No pictures in ${folder}: PNG, JPEG, WebP, GIF or ICO.`);
  const sorted = sortFiles(store, files), findings = judgeFiles(store, sorted), strip = [], done = new Map(); let own = null, blind = 0;
  const open = async (f) => { if (done.has(f)) return done.get(f); let image = null; try { image = f.format === 'png' ? decodePNG(readFileSync(f.path)) : f.format === 'ico' ? null : (await (cam || (own ||= await camera())).take(f.path)).image; } catch { /* counted below */ } if (!image) blind++; done.set(f, image); return image; };
  try {
    for (const { picture: p, files: mine, near, shared } of sorted.rows) for (const f of (mine.length ? mine : near).slice(0, p.count ? 0 : 4)) {
      if (p.only === 'any' && !(draw && p.seen)) continue; const image = await open(f); if (!image) continue; if (!shared) findings.push(...judgePicture(p, image, f.name));
      const least = p.seen?.length ? p.seen.reduce((a, b) => (b[0] < a[0] ? b : a)) : null; if (draw && least && !shared) { strip.push({ image: resize(image, ...least), title: `${p.id} ${least.join('x')}` }); }
    }
  } finally { await own?.close(); }
  const rank = { stop: 0, fix: 1, note: 2 }; findings.sort((a, b) => rank[a.level] - rank[b.level]);
  return { store: id, folder, files: files.length, have: sorted.rows.filter((r) => r.files.length).map((r) => r.picture.id), stray: sorted.stray.map((f) => f.name), only: sorted.rows.filter((r) => r.picture.need === 'if' && !r.files.length).map((r) => `${r.picture.name}, if ${r.picture.when}`), findings, blind, strip };
}
/** The small ones at true size, and once more held closer. */
function stripSheet(strip) { const rows = [[]]; let w = 0; for (const s of strip) { if (w + s.image.width > 900 && rows.at(-1).length) { rows.push([]); w = 0; } w += s.image.width + 28; rows.at(-1).push(s); } return sheet(rows); }
const NEED = { yes: 'yes', if: 'if', may: 'may' };
function tell(id, s) {
  const out = [`${s.name.toUpperCase()}   ${s.page}   ${s.status === 'documented' ? `read ${FACTS.checked}` : s.status}`];
  if (s.status === 'private') return `${out[0]}\n  The sizes are shown to registered partners only. We have none we could check, so none are given.\n  Take them from the partner site, then ask of each picture what this tool asks: can the name be read at its smallest size?`;
  for (const p of s.pictures) out.push(`  ${p.name.padEnd(25)}${p.sizes.slice(0, 2).map((z) => z.join(' × ')).join(' or ')}${p.sizes.length > 2 ? ' …' : ''}${p.count ? `, ${p.count[1] ? `${p.count.join(' to ')}` : `${p.count[0]} or more`}` : ''}  ${NEED[p.need]}${p.when ? ` ${p.when}` : ''}${p.only === 'none' ? '; no words' : p.only === 'name' ? '; name only' : ''}${p.alpha === 'yes' ? '; transparent' : p.alpha === 'no' ? '; no alpha' : ''}${p.seen && p.id !== 'icon' ? `; seen at ${p.seen.at(-1).join(' × ')}` : ''}`);
  return [...out, ...s.rules.map((r) => `  ${r}`), `Next: sn game store ${id} --check <folder>`].join('\n');
}

// ------------------------------------------------------------------ command line

const OPTIONS = { insets: 1, out: 1, screen: 1, bare: 1, check: 1, force: 0, json: 0, help: 0 };
const HELP = () => readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 23).map((l) => l.replace(/^ \* ?/, '')).join('\n');

export async function run(argv) {
  const o = {}, rest = []; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { rest.push(a); continue; } const [k, inline] = a.slice(2).split(/=(.*)/s); if (!(k in OPTIONS)) throw usage(`There is no option --${k}. Run it without arguments for the list.`); if (!OPTIONS[k]) { o[k] = true; continue; } const v = inline ?? argv[++i]; if (v === undefined || v.startsWith('--')) throw usage(`--${k} needs a value.`); o[k] = v; }
  const [verb, ...files] = rest; if (!verb || o.help) return { text: HELP(), code: o.help ? 0 : 2 };
  const name = files[0] && basename(files[0]), json = (r) => JSON.stringify(r, null, 2);
  if (verb === 'slice') {
    if (files.length !== 1) throw usage('One panel at a time: sn game slice panel.png'); const image = read(files[0]), r = runSlice(image, { insets: o.insets ? sayInsets(o.insets) : null, name });
    let out = null; if (r.values) out = write(o.out || `${basename(files[0], extname(files[0]))}-proof.png`, proof(image, r.insets, r.tile), o.force);
    if (o.json) return { text: json({ file: files[0], ok: !bad(r.findings), ...r, proof: out }), code: bad(r.findings) ? 1 : 0 };
    const head = r.insets ? `cuts ${four(r.insets)} (top, right, bottom, left), ${r.given ? 'as given' : 'found'}; ${r.empty ? 'clear' : 'filled'} middle, edges ${r.tile ? 'repeat' : 'stretch'}` : 'no cuts';
    return { text: [`${bad(r.findings) ? 'NOT YET' : 'SOUND'}   ${name}   ${r.size.join(' × ')}   ${head}`, ...lines(r.findings), ...(r.given && r.found && four(r.found) !== four(r.insets) && bad(r.findings) ? [`  Left to itself it would cut at ${four(r.found)}.`] : []), ...(r.values ? [`  Smallest box ${r.smallest.join(' × ')}: never draw it smaller.`, `  CSS     ${r.values.css}`, `  Unity   ${r.values.unity}`, `  Godot   ${r.values.godot}`, `  Unreal  ${r.values.unreal}`, `Wrote ${out}. Look at it.`] : [])].join('\n'), code: bad(r.findings) ? 1 : 0 };
  }
  if (verb === 'check') {
    if (!files.length) throw usage('Which screenshot? For example: sn game check shot.png --screen tv'); if (!o.screen) throw usage(`Where is it played? --screen is one of ${SCREENS}.`);
    const r = await runCheck(files, { screen: o.screen, bare: o.bare }), s = FACTS.screens[o.screen], f = r.facts; if (o.json) return { text: json({ file: files[0], ok: !bad(r.findings), ...r }), code: bad(r.findings) ? 1 : 0 };
    return { text: [`${bad(r.findings) ? 'NOT YET' : 'HOLDS'}   ${name}   ${s.name}, ${s.away}   ${f.size.join(' × ')}`, ...lines(r.findings), `  measured  ${f.lines} ${f.lines === 1 ? 'line' : 'lines'} of lettering${f.smallest ? `; smallest ${f.smallest[0] === f.smallest[1] ? f.smallest[0] : `${f.smallest.join(' to ')}`} ${f.unit}, least allowed ${s.floor}` : ''}${f.worst ? `; lowest contrast ${f.worst}:1` : ''}${f.share !== null ? `; ${f.share}% of the view covered, ${f.middle}% of its middle` : ''}`, ...r.unknown.map((u) => `  cannot tell  ${u}.`)].join('\n'), code: bad(r.findings) ? 1 : 0 };
  }
  if (verb === 'store') {
    const id = files[0]?.toLowerCase().replace(/[^a-z]/g, ''), key = { nintendo: 'switch', eshop: 'switch', googleplay: 'play', google: 'play', apple: 'appstore', ios: 'appstore', itchio: 'itch', microsoft: 'xbox', quest: 'meta', horizon: 'meta', ps: 'playstation' }[id] || id;
    if (!id) return { text: o.json ? json(FACTS.stores) : [`Stores, read ${FACTS.checked}:`, ...Object.entries(FACTS.stores).map(([k, s]) => `  ${k.padEnd(12)}${s.name}: ${s.pictures.length ? `${s.pictures.filter((p) => p.need === 'yes').length} pictures it must have, ${s.pictures.length} in all` : 'sizes for partners only'}${s.status === 'unverified' ? ' (unverified)' : ''}`), 'Next: sn game store steam'].join('\n'), code: 0 };
    const store = FACTS.stores[key]; if (!store) throw usage(`No store called ${files[0]}. Known: ${STORES}.`); if (!o.check) return { text: o.json ? json(store) : tell(key, store), code: 0 };
    if (!store.pictures.length) throw usage(`${store.name} shows its sizes to partners only, so there is nothing to hold the folder against.`); if (!existsSync(o.check) || !statSync(o.check).isDirectory()) throw usage(`There is no folder ${o.check}.`);
    const { strip, ...r } = await runStore(key, o.check, { draw: Boolean(o.out) }), out = o.out && strip.length ? write(o.out, stripSheet(strip), o.force) : null; if (o.json) return { text: json({ ok: !bad(r.findings), ...r, strip: out }), code: bad(r.findings) ? 1 : 0 };
    return { text: [`${bad(r.findings) ? 'NOT YET' : 'COMPLETE'}   ${store.name}   ${r.files} ${r.files === 1 ? 'picture' : 'pictures'}, ${r.have.length} of ${store.pictures.filter((p) => p.need !== 'may').length} places filled${store.status === 'documented' ? '' : `   sizes ${store.status}`}`, ...lines(r.findings), ...(r.only.length ? [`  only if  ${r.only.join('; ')}.`] : []), ...(r.stray.length ? [`  not used  ${r.stray.slice(0, 4).join(', ')}${r.stray.length > 4 ? ` and ${r.stray.length - 4} more` : ''}.`] : []), ...(r.blind ? [`  ${r.blind} could not be opened, so only their size was checked.`] : []), out ? `Wrote ${out}: each at the smallest size it is seen at.` : '  Words are not read: check by eye that nothing but the name, and the official subtitle, is on a capsule.'].join('\n'), code: bad(r.findings) ? 1 : 0 };
  }
  throw usage(`game knows slice, check and store. "${verb}" is not one of them.`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = await run(process.argv.slice(2)); console.log(r.text); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = ['EUSAGE', 'ENOTARGET', 'EPICTURE', 'EPNG'].includes(e.code) ? 2 : 3; }
}
