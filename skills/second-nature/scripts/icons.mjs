#!/usr/bin/env node
/**
 * second-nature · icons.mjs
 *
 * Icons that look as if they came with the typeface: how thick, which set, one family or not, and the files to hand over.
 *
 *   node icons.mjs match "<typeface>" <text px> [--weight 400] [--file font.ttf] [--icon 20]     line, size, gap and the CSS
 *   node icons.mjs check <folder | file.svg …> [--at 16] [--sheet out.png]                       is it one family, and does it hold small
 *   node icons.mjs sets [words]                                                                  open sets: line, licence, good and bad at
 *   node icons.mjs kit <mark.svg> [--out folder] [--name "…"] [--ground "#hex"] [--dark "#hex"] [--small small.svg] [--force]
 *   node icons.mjs meaning "<word>"                                                              the picture people expect, or none
 *   --json prints data. check leaves 1 when it finds a fault, sets and meaning when nothing fits.
 *
 * kit writes the browser, iPhone, Android, Windows and Mac files and a picture of them in use. --ground is the colour
 * behind the mark, --dark the colour the mark takes on a dark tab, --small a simpler drawing for 32 px and under.
 * What it knows by heart, with sources and dates, is in assets/icons.json.
 *
 * Exports: run, book, tellCheck, contactSheet, and everything in icons/. Importing runs nothing.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { encodePNG, sheet } from './eye/raster.mjs';
import { checkFamily, FAULTS, groups, LIMITS } from './icons/check.mjs';
import { iconKit, macIcon, readable, windowsIcon } from './icons/kit.mjs';
import { css, fits, guess, installed, lookUp, measureFont, plan, stemOf } from './icons/match.mjs';
import { picture, readIcon } from './icons/read.mjs';
import { unwrap } from './icons/woff2.mjs';

export { checkFamily, FAULTS, groups, LIMITS, iconKit, macIcon, readable, windowsIcon, css, fits, guess, installed, lookUp, measureFont, plan, stemOf, readIcon, unwrap };

let known; /** assets/icons.json: sets, stems, ideas, sources. */
export const book = () => (known ??= JSON.parse(readFileSync(new URL('../assets/icons.json', import.meta.url), 'utf8')));
const usage = (say) => Object.assign(new Error(say), { code: 'EUSAGE' });
const n2 = (v, d = 2) => String(+(+v).toFixed(d)), wrap = (text, indent, width = 104) => { const lines = ['']; for (const w of String(text).split(' ')) { if (lines.at(-1) && lines.at(-1).length + w.length + 1 > width - indent) lines.push(''); lines[lines.length - 1] += `${lines.at(-1) ? ' ' : ''}${w}`; } return lines.join(`\n${' '.repeat(indent)}`); };
const row = (label, text, at = 15) => `  ${label.padEnd(at - 2)}${wrap(text, at)}`;
const names = (list, most = 6) => (list.length > most ? `${list.slice(0, most).join(', ')} and ${list.length - most} more` : list.join(', '));

/* ── match ── */

function matchOf(face, size, { weight, file, icon }) {
  let got, from; const read = (f) => { try { return readFileSync(f); } catch { throw usage(`Cannot read ${f}.`); } };
  if (file) { got = measureFont(read(file), { weight, size }); from = `measured in ${basename(file)}`; }
  else { got = lookUp(book().stems, face, weight ?? 400); const here = (!got || got.how === 'estimate') && installed(face, weight ?? 400); if (here) try { const m = measureFont(here.read(), { weight: weight ?? 400, size }); if (!got || !m.off) { got = m; from = `measured in the font on this machine (${basename(here.file)})`; } } catch { /* a font this reader cannot open: keep the estimate */ } }
  const table = !from; got ||= { name: face, ...guess(book().stems, weight ?? 400) }; const say = [];
  if (table) from = { measured: 'measured from the font file (assets/icons.json)', declared: 'declared by its maker (assets/icons.json)', 'worked out': `worked out between weights ${got.between?.join(' and ')}, which were measured`, estimate: '' }[got.how];
  if (table && got.how === 'estimate') { from = got.near ? `estimate: only weight ${got.near} was measured` : `estimate: the middle of ${book().stems.faces.filter((f) => f.kind === 'sans').length} sans faces`; say.push(got.near ? 'Give the font file with --file to be sure.' : `Nobody measured ${face}. Uprights run from ${n2(got.low, 3)} to ${n2(got.high, 3)} at this weight, so the line may be ${Math.round(Math.max(got.high / got.stem - 1, 1 - got.low / got.stem) * 100)}% off. Give the file: --file font.ttf (or .otf, .woff, .woff2).`); }
  if (got.asked) say.push(`${got.asked} is taken as ${got.name}.`); if (got.off) say.push(`This file is weight ${got.off}, not ${weight}. Give the file of that weight.`);
  const p = plan({ stem: got.stem, cap: got.cap, size, icon }), on = p.stroke[24], all = fits(book().sets, p), live = all.filter((s) => s.live), close = all.filter((s) => !s.live && Math.abs(s.off) <= 0.12), far = all.filter((s) => !s.live && Math.abs(s.off) > 0.12);
  if (p.upright < 1) say.push(`${n2(p.upright)} px is less than one pixel on a plain screen: grey there, sharp on a phone.`); if (on > 2.6) say.push(`A line of ${n2(on)} fills small gaps. Beside text this heavy use filled icons, or lighter text.`); if (got.kind === 'serif') say.push('A serif has thin strokes too: 10 to 15% less line often sits better. Look, then decide (estimate).');
  if (icon && (icon / size > 1.5 || icon / size < 1.05)) say.push(`${icon} px is ${n2(icon / size)} times the text. Beside a word 1.2 to 1.35 reads as one line (convention).`);
  return { typeface: got.name, weight: got.weight ?? weight ?? 400, text: size, stem: +n2(got.stem, 4), how: got.how, from, plan: p, css: css(p), live, close, far, say };
}
function tellMatch(m) {
  const p = m.plan, off = (s) => `${s.name}${s.style && s.style !== 'regular' ? ` ${s.style}` : ''} ${s.off > 0 ? '+' : ''}${Math.round(s.off * 100)}%`;
  return [`${m.typeface} ${m.weight}, ${p.text} px`, '', row('Upright', `${n2(m.stem, 3)} of the size, ${n2(p.upright)} px. ${m.from[0].toUpperCase()}${m.from.slice(1)}.`), row('Icon', `${p.icon} px`), row('Line', `${n2(p.stroke[24])} on a 24 grid, ${n2(p.stroke[20])} on 20, ${n2(p.stroke[16])} on 16: ${n2(p.upright)} px on screen, like the letters`), row('Gap', `${p.gap} px to the word, and more than that round the pair (convention)`), '', m.css, '', row('Set the line', m.live.map((s) => s.name).join(', ')), row('As drawn', `${m.close.length ? m.close.map(off).join(', ') : 'none within 12%'}${m.far.length ? `. Too far: ${m.far.map(off).join(', ')}` : ''}`), ...m.say.map((s) => row('Note', s))].join('\n');
}

/* ── check ── */

/** A folder as people would write it: from here if it is below, by its last two names if it is somewhere else. */
const named = (d) => { const r = relative('.', d).replace(/\\/g, '/'); return !r ? basename(resolve(d)) : r.startsWith('..') || isAbsolute(r) ? resolve(d).split(/[\\/]/).slice(-2).join('/') : r; };
function collect(targets) {
  const out = [], add = (f, folder) => { out.push({ file: f, folder, name: basename(f, extname(f)), source: readFileSync(f, 'utf8') }); };
  for (const t of targets) { if (!existsSync(t)) throw usage(`There is no ${t}.`); if (!statSync(t).isDirectory()) { if (!/\.svg$/i.test(t)) throw usage(`${t} is not an SVG. check reads .svg files and folders of them.`); add(t, ''); continue; } const walk = (d, deep) => { for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const p = join(d, e.name); if (e.isDirectory()) { if (deep < 3 && !/^(node_modules|\.)/.test(e.name)) walk(p, deep + 1); } else if (/\.svg$/i.test(e.name)) add(p, named(d)); } }; walk(t, 0); }
  if (!out.length) throw usage('No SVG files there.'); return out;
}
/** Every size family of a set, each checked at the smallest size it is drawn for. */
export function checkAll(files, { at } = {}) {
  const list = groups(files).map((g) => ({ ...g, size: +(g.name.match(/ at (\d+)$/)?.[1] || 0), folder: g.name.replace(/ at \d+$/, '') }));
  return list.map((g) => { const smaller = Math.max(0, ...list.filter((o) => o.folder === g.folder && o.size && o !== g && (!g.size || o.size < g.size)).map((o) => o.size)), least = at || (smaller ? [16, 20, 24, 32, 40, 48].find((v) => v > smaller) || smaller : Math.min(16, g.size || 16)); return { name: g.name, ...checkFamily(g.icons, { at: least }) }; });
}
export function tellCheck(results, { wrote } = {}) {
  const out = []; for (const r of results) {
    const f = r.family, facts = [f.style, f.line && `line ${f.line} on 24`, f.grid, f.ends && `${f.ends} ends`, f.corner !== undefined && `corners ${f.corner}`, f.colour].filter(Boolean); if (out.length) out.push(''); out.push(`${r.name || 'These files'}: ${r.count} icon${r.count === 1 ? '' : 's'}${f.style ? `. Most are ${facts.join(', ')}` : ''}. Looked at down to ${r.at} px.`); if (r.faults.length) out.push('');
    let last, shown = 0, hidden = 0; for (const q of r.faults) { shown = q.id === last ? shown + 1 : 0; if (shown >= 4) { hidden++; continue; } last = q.id; out.push(row(`${FAULTS[q.id]}${q.level === 'look' ? '?' : ''}`, `${q.icons[0] === 'all' ? 'The whole set' : names(q.icons)}. ${q.say} ${q.fix}`, 11)); } if (hidden) out.push(row('', `and ${hidden} more findings of these kinds: --json lists them.`, 11)); if (r.count < 3) out.push(row('Note', 'A family needs at least three icons. These were only looked at one by one.', 11));
  }
  const n = results.reduce((a, r) => a + r.faults.filter((q) => q.level === 'fault').length, 0), m = results.reduce((a, r) => a + r.faults.length, 0) - n; out.push('', `${n ? `${n} fault${n === 1 ? '' : 's'}. Start at the top: a common grid and line often settle the rest.` : 'No faults measured. That is not the same as good: look at them in a row.'}${m ? ` ${m} to look at (?).` : ''}`); if (wrote) out.push(`Wrote ${wrote}. Look at it before you say it is done.`); return out.join('\n');
}
/** One picture: every icon at 16, 20, 24 and 48 px, black on white and white on black. A drawing made for 16 px is used there. */
export function contactSheet(files, { sizes = [16, 20, 24, 48], columns = 6 } = {}) {
  const own = new Map(), main = []; for (const f of files) { const m = f.name.match(/^(.*?)[-_@.](\d{2})(?:px)?$/), i = readIcon(f.source); if (!i.layers.length) continue; if (m && +m[2] === i.view[2] && files.some((o) => o.folder === f.folder && (o.name === m[1] || new RegExp(`^${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[-_@.]24$`).test(o.name)))) own.set(`${f.folder}/${m[1]} ${m[2]}`, i); else main.push({ f, i }); }
  const pad = 10, w = pad + sizes.reduce((a, n) => a + n + pad, 0), h = Math.max(...sizes) + pad * 2, cells = main.map(({ f, i }) => { const im = { width: w, height: h * 2, data: new Uint8ClampedArray(w * h * 2 * 4).fill(255) }; [[0, '#000000', 255], [h, '#ffffff', 0]].forEach(([top, ink, ground]) => { if (!ground) for (let p = w * h * 4; p < im.data.length; p += 4) im.data.set([0, 0, 0, 255], p); let x = pad; for (const n of sizes) { const icon = own.get(`${f.folder}/${f.name.replace(/[-_@.]24$/, '')} ${n}`) || i, d = picture(icon, n, { flat: ink }), y0 = top + Math.round((h - n) / 2); for (let y = 0; y < n; y++) for (let u = 0; u < n; u++) { const a = d[(y * n + u) * 4 + 3] / 255, o = ((y0 + y) * w + x + u) * 4, v = Math.round(ground + ((ground ? 0 : 255) - ground) * a); im.data[o] = im.data[o + 1] = im.data[o + 2] = v; } x += n + pad; } }); return { image: im, title: f.name.slice(0, Math.floor(w / 12)) }; });
  if (!cells.length) throw usage('Nothing in these files prints.'); const rows = []; for (let i = 0; i < cells.length; i += columns) rows.push(cells.slice(i, i + columns)); return encodePNG(sheet(rows, { type: 2, gap: 20 }));
}

/* ── sets and meaning ── */

const SAME = { fill: 'filled', solid: 'filled', outline: 'outlined', line: 'outlined', stroke: 'live', brand: 'company', brands: 'company', logos: 'company', company: 'company', pixel: 'pixel', free: '', open: '', icons: '', icon: '', set: '', for: '', a: '', with: '', and: '', android: 'material', google: 'material', microsoft: 'fluent', windows: 'fluent', ibm: 'carbon', github: 'octicons', duotone: 'two-tone' };
export function findSets(words = '') {
  const want = words.toLowerCase().split(/[\s,]+/).map((w) => SAME[w] ?? w).filter(Boolean), all = book().sets; if (!want.length) return all;
  return all.map((s) => { const text = `${s.id} ${s.name} ${s.styles.join(' ')} ${s.live ? 'live' : ''} ${s.ends} ${s.licence} ${s.good} grid ${s.grid}`.toLowerCase(); return { s, hits: want.filter((w) => text.includes(w)).length, name: want.some((w) => s.id === w || s.name.toLowerCase().split(' ')[0] === w) }; }).filter((x) => x.hits).sort((a, b) => b.name - a.name || b.hits - a.hits).filter((x, _, l) => (l[0].name ? x.name : x.hits === l[0].hits)).map((x) => x.s);
}
const tellSet = (s) => [`${s.name}   ${s.address}`, row('Size', `${s.count} icons (${s.counted}). Version ${s.version}.`), row('Drawing', `Grid ${s.grid}, line ${s.line}, ${s.ends} ends. ${s.styles.join(', ')}.`), row('Licence', `${s.licence}. Credit: ${s.credit}. In a logo or app icon: ${s.logo}${s.logo === 'allowed' ? ' by the licence' : ''}.`), row('Good', s.good), row('Bad', s.bad), row('Checked', `${s.checked}${s.unsure ? `. ${s.unsure}` : ''}`)].join('\n');
const tellSets = (all) => [`${'Set'.padEnd(20)}${'Icons'.padEnd(22)}${'Line'.padEnd(26)}Styles and licence`, ...all.map((s) => `${s.name.padEnd(20)}${s.count.padEnd(22)}${`${s.line}${/of|at/.test(s.line) ? '' : typeof s.grid === 'number' ? `, grid ${s.grid}` : ''}`.padEnd(26)}${s.styles.length > 4 ? `${s.styles.length} styles` : s.styles.join(', ')}. ${s.licence.split(/[,.;:](?: |$)| for /)[0]}${/^yes/.test(s.credit) ? ', credit needed' : ''}${/^forbidden|^only/.test(s.logo) ? ', not for logos' : ''}`), '', `Checked ${book().sets[0].checked}. More on one: node icons.mjs sets lucide. By need: node icons.mjs sets "filled 16".`, 'Live: the line is a stroke that you can set to your typeface. Take one set for a product, and draw what it lacks in its line.', 'Keep the licence text with the files you pass on. A downloaded icon makes a poor logo even where it is allowed: anybody else can use it too.'].join('\n');

export function findIdeas(word) {
  const w = word.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(), all = book().ideas, of = (i) => [i.idea, ...i.also], stem = (s) => s.replace(/(?<=.{3})(ing|ed|es|s|e)$/, ''); if (!w) return { hits: [], pictures: [] };
  for (const test of [(i) => i.idea === w, (i) => i.also.includes(w), (i) => of(i).some((x) => stem(x) === stem(w)), (i) => of(i).some((x) => x.split(' ').includes(w) || w.split(' ').includes(x)), (i) => w.length > 3 && of(i).some((x) => x.startsWith(w))]) { const hits = all.filter(test); if (hits.length) return { hits: hits.slice(0, 4), pictures: [] }; }
  return { hits: [], pictures: all.filter((i) => `${i.picture || ''} ${i.second || ''}`.toLowerCase().split(/[^\p{L}-]+/u).some((x) => x === w || stem(x) === stem(w))) };
}
const TURNS = { turns: 'turns round, so that it still points where the text goes', stays: 'stays as it is', choose: 'your choice, the same everywhere', localise: 'draw it with the letters or numbers of that language', real: 'follows the real direction, not the text' };
const BESIDE = { alone: 'can stand alone. Give it a name for screen readers', label: 'put the word beside it', word: 'use the word. The picture alone is not understood well enough' };
const tellIdea = (i) => [i.idea, row('Picture', `${i.picture ? `${i.picture}${i.second ? `. Second: ${i.second}` : ''}` : `none that most people read${i.second && !/^the words? /.test(i.second) ? `. Often tried: ${i.second}` : ''}`}.`, 17), ...(i.mixed ? [row('Taken for', `${i.mixed}.`, 17)] : []), row('Use', `${BESIDE[i.use]}.`, 17), row('Right to left', `${TURNS[i.rtl]}.`, 17), ...(i.note ? [row('Note', i.note, 17)] : []), row('Rests on', i.tested ? `a test: ${i.tested.map((t) => book().sources[t][0]).join('; ')}` : 'habit: what most products do. No test found.', 17)].join('\n');

/* ── The command line ── */

const HELP = () => readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 17).map((l) => l.replace(/^ \* ?/, '')).join('\n').trim();
const whole = (v, name, low, high) => { const n = Number(v); if (!Number.isFinite(n) || n < low || n > high) throw usage(`${name} is a number from ${low} to ${high}, not "${v}".`); return n; };

/** The command line without the process: { code, text } or { code, data }. Files are written by `write(path, data)`. */
export function run(argv, { write = (p, d) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, d); } } = {}) {
  const args = [...argv], flag = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 && !!args.splice(i, 1); }, take = (n) => { const i = args.findIndex((a) => a === `--${n}` || a.startsWith(`--${n}=`)); if (i < 0) return undefined; const [a] = args.splice(i, 1); if (a.includes('=')) return a.slice(n.length + 3); const [v] = args.splice(i, 1); if (v === undefined || v.startsWith('--')) throw usage(`--${n} needs a value.`); return v; };
  const json = flag('json'), help = flag('help'), force = flag('force'), o = {}, given = {}; for (const k of ['weight', 'file', 'icon', 'at', 'sheet', 'out', 'name', 'ground', 'dark', 'small']) { const v = take(k); if (v !== undefined) { o[k] = v; given[k] = true; } } const odd = args.find((a) => a.startsWith('--')); if (odd) throw usage(`There is no option ${odd}. Run node icons.mjs for the list.`);
  const [command, ...rest] = args, ALLOW = { match: ['weight', 'file', 'icon'], check: ['at', 'sheet'], sets: [], meaning: [], kit: ['out', 'name', 'ground', 'dark', 'small'] }; if (!command || help) return { code: help ? 0 : 2, text: HELP() };
  if (!ALLOW[command]) throw usage(`There is no command "${command}". Commands: match, check, sets, kit, meaning.`); const extra = Object.keys(given).find((k) => !ALLOW[command].includes(k)); if (extra) throw usage(`${command} has no option --${extra}.`);

  if (command === 'match') {
    if (rest.length === 1 && o.file && Number.isFinite(parseFloat(rest[0]))) rest.unshift(basename(o.file)); if (rest.length !== 2) throw usage('Give the typeface and the text size: node icons.mjs match "Segoe UI" 16 --weight 600.');
    const m = matchOf(rest[0], whole(String(rest[1]).replace(/px$/, ''), 'The text size', 6, 400), { file: o.file, weight: o.weight && whole(o.weight, '--weight', 1, 1000), icon: o.icon && whole(o.icon, '--icon', 8, 512) }); return json ? { code: 0, data: m } : { code: 0, text: tellMatch(m) };
  }
  if (command === 'check') {
    if (!rest.length) throw usage('Give a folder or some files: node icons.mjs check icons/.'); if (o.sheet && !/\.png$/i.test(o.sheet)) throw usage('--sheet writes a .png.'); if (o.sheet && existsSync(o.sheet) && !force) throw usage(`${o.sheet} is already there. Add --force to replace it.`);
    const files = collect(rest), results = checkAll(files, { at: o.at && whole(o.at, '--at', 8, 256) }); if (o.sheet) write(o.sheet, contactSheet(files)); const code = results.every((r) => r.passes) ? 0 : 1; return json ? { code, data: { families: results, sheet: o.sheet || null } } : { code, text: tellCheck(results, { wrote: o.sheet }) };
  }
  if (command === 'sets') { const words = rest.join(' '), found = findSets(words); if (json) return { code: found.length ? 0 : 1, data: found }; if (!found.length) return { code: 1, text: `No set answers "${words}". Try filled, live, square, pixel, company, or a name. All of them: node icons.mjs sets.` }; return { code: 0, text: !words || found.length === book().sets.length ? tellSets(found) : [...found.slice(0, 4).map(tellSet), ...(found.length > 4 ? [`Also: ${found.slice(4).map((s) => s.name).join(', ')}.`] : [])].join('\n\n') }; }
  if (command === 'meaning') {
    const word = rest.join(' '); if (!word) throw usage('Say the idea: node icons.mjs meaning "save".'); const { hits, pictures } = findIdeas(word); if (json) return { code: hits.length || pictures.length ? 0 : 1, data: { asked: word, ideas: hits, pictureFor: pictures.map((i) => i.idea) } };
    if (hits.length) return { code: 0, text: hits.map(tellIdea).join('\n\n') }; if (pictures.length) return { code: 0, text: `"${word}" is a picture, not an idea. It is used for: ${names(pictures.map((i) => i.idea), 12)}. In one product let it mean one thing.` };
    return { code: 1, text: `Nothing is known about "${word}". Ask five people what they would draw for it. If they do not draw the same thing, use the word.` };
  }
  // kit
  if (rest.length !== 1) throw usage('Give one mark: node icons.mjs kit mark.svg --name "…" --ground "#hex".'); const read = (f) => { try { return readFileSync(f, 'utf8'); } catch { throw usage(`Cannot read ${f}.`); } }, out = o.out || join(dirname(rest[0]), 'icon-kit');
  let k; try { k = iconKit({ mark: read(rest[0]), small: o.small ? read(o.small) : null, name: o.name || basename(rest[0], extname(rest[0])), ground: o.ground, dark: o.dark }); } catch (e) { throw e.code === 'EUSAGE' ? e : usage(e.message); }
  const list = Object.keys(k.files), there = list.filter((f) => existsSync(join(out, f))); if (there.length && !force) throw usage(`${out} already holds ${names(there, 3)}. Choose another folder with --out, or replace them with --force.`); for (const f of list) write(join(out, f), k.files[f]);
  if (json) return { code: 0, data: { out, files: list, kind: k.kind, warnings: k.warnings, notes: k.notes } }; const tell = [['Browser', 'web/'], ['iPhone, iPad', 'ios/'], ['Android', 'android/'], ['Windows', 'windows/'], ['Mac', 'mac/']];
  return { code: 0, text: [`Wrote ${list.length} files to ${out}`, '', ...tell.map(([n, d]) => row(n, d === 'web/' ? 'web/: put them in the root of the site, and the lines of head.html in the head of every page' : d === 'android/' ? 'android/res/: background, foreground, one-colour layer, and the file that joins them' : d === 'windows/' ? 'windows/app.ico: 14 sizes, 16 to 256 px' : d === 'mac/' ? 'mac/app.icns: 16 to 1024 px, with the rounded square drawn in' : 'ios/app-icon-1024.png: square on purpose, the system rounds it. The web uses web/apple-touch-icon.png', 17)), '', ...k.warnings.map((w) => row('Warning', w, 11)), ...k.notes.map((w) => row('Note', w, 11)), ...(k.warnings.length || k.notes.length ? [''] : []), `Look at ${join(out, 'preview.png')} first: it shows the icon in a tab, on a phone, in the dock and on a taskbar.`].join('\n') };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = run(process.argv.slice(2)); console.log(r.data === undefined ? r.text : JSON.stringify(r.data, null, 2)); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = e.code === 'EUSAGE' ? 2 : 3; }
}
