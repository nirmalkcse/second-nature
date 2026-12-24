#!/usr/bin/env node
/**
 * second-nature · logo.mjs
 *
 * Designs and tests logos: ideas, drawing, letters, measurements, lockups and the files to hand over.
 *
 *   node logo.mjs deal <field> [--name "…"] [--subject "…"] [--seed 1]      five starting points that differ
 *   node logo.mjs name "<name>" [--words "grip, iron, team"]                what its letters offer; words in pairs
 *   node logo.mjs usual                                                     the shapes that belong to nobody
 *   node logo.mjs draw <mark.mjs> [--out mark.svg]                          a drawing written with assets/logo.js, as SVG
 *   node logo.mjs letters "<name>" --font <file.ttf> [--axes wght=620] [--even 0.5] [--track -10] [--nudge 2:-12] [--swap 1=mark.svg] [--stencil 70] [--lead 1.5] [--out name.svg]
 *   node logo.mjs test <mark.svg…> [--rivals <folder>]                      16 px, one colour, likeness, anchors, balance
 *   node logo.mjs sheet <mark.svg…> --out sheet.html [--rivals <folder>] [--word "…"]   side by side in the same conditions
 *   node logo.mjs recall <mark.svg> --out recall.html [--rivals <folder>] the five-second memory test, to run with people
 *   node logo.mjs lockup <symbol.svg> <name.svg> [--form beside|stacked] [--ratio 1.6] [--space 0.5] [--out logo.svg]
 *   node logo.mjs kit <symbol.svg> [name.svg] --title "…" [--small small.svg] [--back "#fff"] [--favicon plain|tile] --out <folder>
 *   --json prints data. test leaves 1 when a mark fails.
 *
 * Exports: deal, study, cross, fieldFor, measure, compare, setWord, openFont, lockup, kit, sheet, recall, draw. Importing runs nothing.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as Logo from '../assets/logo.js';
import { deal, study, cross, fieldFor, KINDS, MOVES, FIELDS } from './logo/ideas.mjs';
import { measure, compare, signature } from './logo/measure.mjs';
import { openFont, setWord } from './logo/font.mjs';
import { lockup, kit, sheet, recall } from './logo/kit.mjs';
import { readSVG, writeSVG, esc, boxOf, toD } from './logo/draw.mjs';
import { USUAL } from './logo/usual.mjs';

export { deal, study, cross, fieldFor, measure, compare, signature, openFont, setWord, lockup, kit, sheet, recall, readSVG, writeSVG, KINDS, MOVES, FIELDS, USUAL };

/** Runs a drawing file: its default export takes everything in assets/logo.js and returns a shape, or a list of { shape, fill }. */
export async function draw(file, options = {}) {
  const make = (await import(`${pathToFileURL(resolve(file)).href}?t=${statSync(resolve(file)).mtimeMs}`)).default; if (typeof make !== 'function') throw new Error(`${file} has no default export. Write: export default ({ circle, cut }) => cut(circle(500, 500, 400), circle(640, 360, 180));`);
  return Logo.toSVG(await make(Logo), options);
}
/** Sets a name on several lines, split at |, with `lead` between baselines as a multiple of the capital height. */
export function setLines(font, text, { lead = 1.5, size = 1000, align = 'start', ...options } = {}) {
  const words = text.split('|').map((t) => setWord(font, t.trim(), { size, ...options })), wide = Math.max(...words.map((w) => w.box[2] - w.box[0])), last = words.length - 1;
  const letters = words.flatMap((w, i) => { const x = -w.box[0] + (align === 'middle' ? (wide - w.box[2] + w.box[0]) / 2 : 0), y = (i - last) * size * lead; return w.letters.map((l) => ({ ...l, x: l.x + x, d: l.d && toD(Logo.parsePath(l.d), { x, y }) })); });
  const top = words[0].box[1] - last * size * lead, box = [0, top, wide, words[last].box[3]]; return { ...words[last], text: words.map((w) => w.text).join(' '), letters, d: letters.map((l) => l.d).join(''), gaps: words.flatMap((w) => [...w.gaps, null]).slice(0, -1), box, width: wide, height: box[3] - box[1], lines: words.length };
}
/** One letter as a shape. Fonts that vary often leave their strokes overlapping: this makes them one outline. */
const glyph = (d) => { const loops = Logo.flatten(d, 0.5), area = (p) => p.reduce((a, [x, y], i) => { const q = p[(i + 1) % p.length]; return a + x * q[1] - q[0] * y; }, 0) / 2, subs = Logo.parsePath(d), a = loops.map(area), big = Math.sign(a[a.reduce((m, v, i) => (Math.abs(v) > Math.abs(a[m]) ? i : m), 0)]), one = (i) => Logo.path(toD([subs[i]], { decimals: 3 }));
  const solid = subs.map((_, i) => i).filter((i) => Math.sign(a[i]) === big), open = subs.map((_, i) => i).filter((i) => Math.sign(a[i]) === -big), within = (p, i) => p.some(([x, y]) => one(i).f(x, y) < -1), side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), knot = (p) => p.some((u, i) => { const v = p[(i + 1) % p.length]; for (let j = i + 2; j < p.length; j++) { const r = p[j], s = p[(j + 1) % p.length]; if ((i || j < p.length - 1) && side(u, v, r) * side(u, v, s) < 0 && side(r, s, u) * side(r, s, v) < 0) return true; } return false; }), overlap = loops.some(knot) || solid.length > 1 && solid.some((i) => solid.some((j) => i !== j && within(loops[i], j)));
  const s = Logo.union(solid.map(one)), whole = open.length ? Logo.cut(s, open.map(one)) : s, holes = () => { const l = overlap ? Logo.outline(whole).loops : loops, v = l.map(area), sign = Math.sign(v.reduce((m, q) => (Math.abs(q) > Math.abs(m) ? q : m), 0)); return l.filter((_, i) => Math.sign(v[i]) === -sign && Math.abs(v[i]) > 20).map((p) => p.map((q) => q[0])).map((x) => [Math.min(...x), Math.max(...x)]); }; // a closed letter may only close once its strokes are joined
  return { overlap, holes, whole }; };
/** Joins overlapping strokes, and with `stencil` (a width, in units where a capital is 1000 high) opens every closed letter so that nothing falls out. */
export function tidyWord(word, { stencil = 0 } = {}) {
  let joined = 0, bridged = 0; const w = (stencil * word.size) / 1000, letters = word.letters.map((l) => { if (!l.d) return l; const g = glyph(l.d), holes = w ? g.holes() : []; if (!g.overlap && !holes.length) return l; let s = g.whole; if (g.overlap) joined++;
    if (holes.length) { bridged++; const b = s.box, x = (Math.min(...holes.map((h) => h[0])) + Math.max(...holes.map((h) => h[1]))) / 2; s = Logo.cut(s, Logo.box(x - w / 2, b[1] - 9, w, b[3] - b[1] + 18)); } return { ...l, d: Logo.outline(s).d }; });
  return { ...word, letters, d: letters.map((l) => l.d || '').join(''), joined, bridged };
}
const svgOf = (word, { title = word.text } = {}) => { const p = 0, b = word.box; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b[0] - p} ${b[1] - p} ${+(b[2] - b[0]).toFixed(2)} ${+(b[3] - b[1]).toFixed(2)}" data-cap="${word.size}" data-baseline="0"${word.low ? ` data-x-height="${word.xHeight}"` : ''} fill="currentColor" role="img"><title>${esc(title)}</title>${word.letters.filter((l) => l.d).map((l) => `<path d="${l.d}"/>`).join('')}</svg>\n`; };
/** Puts a drawing in the place of one letter (index from 0), as tall as that letter was, and closes up the rest. */
export function swapLetter(word, index, source) {
  const old = word.letters[index]; if (!old?.d) throw new Error('--swap is 1=mark.svg: the number of the letter, then the file.'); const pts = Logo.flatten(old.d, 1).flat(), was = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  const art = readSVG(source), b = boxOf(art.layers), k = (was[3] - was[1]) / (b[3] - b[1]), by = (b[2] - b[0]) * k - (was[2] - was[0]), slide = (d, x) => toD(Logo.parsePath(d), { x });
  const letters = word.letters.map((l, i) => (i < index || !l.d ? l : i === index ? { ...l, d: art.layers.map((q) => toD(q.subs, { k, x: was[0] - b[0] * k, y: was[1] - b[1] * k })).join('') } : { ...l, x: l.x + by, d: slide(l.d, by) }));
  return { ...word, letters, d: letters.map((l) => l.d).join(''), box: [word.box[0], word.box[1], word.box[2] + by, word.box[3]], width: word.width + by };
}
export { svgOf as wordSVG };
const folder = (dir) => { if (!dir) return []; if (!existsSync(dir)) throw new Error(`No folder "${dir}".`); return readdirSync(dir).filter((f) => extname(f).toLowerCase() === '.svg').map((f) => ({ name: basename(f, extname(f)), source: readFileSync(join(dir, f), 'utf8') })); };
const put = (file, data) => { mkdirSync(dirname(resolve(file)), { recursive: true }); writeFileSync(file, data); return file; };
const wrap = (s, w = 92, by = '            ') => { let out = '', n = 0; for (const x of s.split(' ')) { if (n + x.length > w) { out += `\n${by}`; n = 0; } out += `${n ? ' ' : ''}${x}`; n += x.length + 1; } return out; };

function dealt(d) {
  return `${d.field.name}${d.name ? `: ${d.name}` : ''}${d.subject ? `, ${d.subject}` : ''}\n\n  tone       ${d.field.tone}\n  judge on   ${d.field.place}\n  used up    ${wrap(`${d.field.also}${d.field.usual.length ? `; ${d.field.usual.map((u) => USUAL.find((x) => x.id === u).name).join(', ')}` : ''}`, 92, '             ')}\n\n${d.cards.map((c, i) => `${i + 1}  ${c.kind.name.toUpperCase()}, by "${c.move.name}"${c.stretch ? '  (the stretch)' : ''}\n   look at  ${c.look}${c.own ? '  (yours)' : ''}\n   see      ${c.move.seen}\n   how      ${wrap(c.move.how)}\n   mind     ${wrap(c.move.risk)}${c.letters ? `\n   letters  ${c.letters}` : ''}`).join('\n\n')}\n\n${d.cards.some((c) => c.own) ? '' : 'These come from the field, not from the client, so anybody in it could be given them. Add --subject "fact, fact, fact": things that\nhappen here and nowhere else.\n'}They are prompts, not answers. Before them, write ten one-sentence ideas from what happens at this client (process.md, section 5).\nFind a real one of each thing before you draw it. Draw three or more in black, then: logo.mjs sheet a.svg b.svg c.svg --out sheet.html\nNone of these: --seed ${d.seed + 1}.`;
}
const told = (file, m) => `${file}\n  ${m.kind}, ${m.parts} part${m.parts === 1 ? '' : 's'}, ${m.holes} hole${m.holes === 1 ? '' : 's'}, ${m.anchors} anchors, ${Math.round(m.ink * 100)}% ink${m.smallest ? `, holds from about ${m.smallest} px` : ''}${m.thread ? `, and in thread or cut vinyl from about ${m.thread} mm wide` : ''}\n${m.found.map((f) => `  ${f.level.padEnd(4)} ${wrap(f.say, 96, '       ')}${f.fix && f.level !== 'ok' ? `\n       ${wrap(f.fix, 96, '       ')}` : ''}`).join('\n')}`;

async function main(argv) {
  const take = (n) => { const i = argv.indexOf(`--${n}`); if (i < 0) return undefined; const v = argv.splice(i, 2)[1]; if (v === undefined) throw new Error(`--${n} needs a value.`); return v; }, flag = argv.indexOf('--json'), json = flag >= 0 && !!argv.splice(flag, 1);
  if (argv.includes('--help') || argv.includes('-h')) argv = [];
  const o = Object.fromEntries(['name', 'subject', 'seed', 'words', 'out', 'font', 'axes', 'even', 'track', 'nudge', 'size', 'rivals', 'word', 'form', 'ratio', 'space', 'title', 'small', 'back', 'fill', 'contact', 'favicon', 'swap', 'stencil', 'lead', 'align'].map((k) => [k, take(k)])), stray = argv.find((a) => a.startsWith('--')); if (stray) throw new Error(`Unknown option ${stray}.`);
  const [command, ...rest] = argv, num = (k, d) => { if (o[k] === undefined) return d; const n = Number(o[k]); if (!Number.isFinite(n)) throw new Error(`--${k} is a number.`); return n; }, print = (d, t) => console.log(json ? JSON.stringify(d, null, 2) : t), read = (f) => { if (!f || !existsSync(f)) throw new Error(f ? `No file "${f}".` : 'Give an SVG file.'); return readFileSync(f, 'utf8'); };
  const pairs = (s) => Object.fromEntries(String(s || '').split(',').filter(Boolean).map((p) => { const [k, v] = p.split(/[=:]/); if (!Number.isFinite(Number(v))) throw new Error(`"${p}" is not a name and a number.`); return [k.trim(), Number(v)]; }));
  if (command === 'deal') { const d = deal(rest.join(' '), { name: o.name, subject: o.subject, seed: num('seed', 1) }); print(d, dealt(d)); }
  else if (command === 'name') { const s = study(rest.join(' ')), w = o.words ? cross(o.words.split(','), rest.join(' ')) : []; print({ ...s, pairs: w }, `${s.name}: ${s.length} letters, initials ${s.initials}\n  kinds     ${s.kinds.join(', then ')}\n  outline   ${s.shape}${s.rare.length ? `\n  rare      ${s.rare.join(', ')}: few marks begin from ${s.rare.length > 1 ? 'these' : 'this'}` : ''}${s.trouble.length ? `\n  spacing   close by eye: ${s.trouble.join(', ')}` : ''}\n\n${s.finds.map((f) => `  ${f.say}  [${f.move}]`).join('\n')}${w.length ? `\n\nOne shape that is honestly both:\n${w.slice(0, 12).map((p) => `  ${p.join(' + ')}`).join('\n')}${w.length > 12 ? `\n  and ${w.length - 12} more with --json. Begin with the two that have least to do with each other.` : ''}` : ''}`); }
  else if (command === 'usual') print(USUAL.map(({ id, name, used }) => ({ id, name, used })), USUAL.map((u) => `${u.id.padEnd(16)} ${u.name}: ${u.used}`).join('\n'));
  else if (command === 'draw') { const svg = await draw(rest[0], { title: o.title || '', fill: o.fill || 'currentColor' }); if (o.out) { put(o.out, svg); const m = measure(svg); print({ file: o.out, ...m }, told(o.out, m)); } else console.log(svg); }
  else if (command === 'letters') {
    if (!o.font) throw new Error('letters needs --font with a .ttf, .otf or .woff file.'); const font = openFont(readFileSync(o.font), { axes: pairs(o.axes) }), w0 = (rest.join(' ').includes('|') ? setLines : setWord)(font, rest.join(' '), { size: num('size', 1000), track: num('track', 0), even: num('even', 0), nudge: pairs(o.nudge), ...(o.lead ? { lead: num('lead') } : {}), ...(o.align ? { align: o.align } : {}) }), w = tidyWord(w0, { stencil: num('stencil', 0) }), low = rest.join(' ') === rest.join(' ').toLowerCase(), svg = svgOf({ ...(o.swap ? swapLetter(w, ...((n) => [Number(n[0]) - 1, read(n.slice(1).join('='))])(o.swap.split('='))) : w), low }, { title: o.title || w.text }); if (o.out) put(o.out, svg);
    print({ ...w, licence: font.licence, licenceUrl: font.licenceUrl, axes: font.axes, file: o.out || null }, `${w.text} in ${font.name}${o.out ? `, written to ${o.out}` : ''}${w.joined ? `\n  ${w.joined} letter${w.joined === 1 ? '' : 's'} had strokes lying over each other: joined into one outline` : ''}${w.bridged ? `\n  ${w.bridged} closed letter${w.bridged === 1 ? '' : 's'} opened so that nothing falls out of a stencil` : ''}\n  white between letters, thousandths of an em: ${w.gaps.map((g) => (g ? `${g.pair} ${g.white}` : 'space')).join('  ')}\n${font.axes.length ? `  axes       ${font.axes.map((a) => `${a.tag} ${a.min} to ${a.max}`).join(', ')}\n` : ''}  licence    ${wrap((font.licence || 'none stated in the file').replace(/\s+/g, ' ').match(/^[\s\S]{0,900}?(?:\.(?=\s|$)[\s\S]{0,300}?){1,4}(?=\s|$)|^[\s\S]{0,900}/)[0], 92, '             ')}${font.licenceUrl ? `\n             ${font.licenceUrl}` : ''}\n             Check that it allows use in a logo before you keep it.${o.out ? '' : `\n\n${svg}`}`);
  }
  else if (command === 'test') { if (!rest.length) throw new Error('Give one or more SVG files.'); const rivals = folder(o.rivals), r = rest.map((f) => ({ file: f, ...measure(read(f), { rivals }) })); print(r.length === 1 ? r[0] : r, `${r.map((m) => told(m.file, m)).join('\n\n')}\n\nThis measures the drawing, not the idea. Look at it: logo.mjs sheet ${rest.join(' ')} --out sheet.html`); process.exitCode = r.every((m) => m.passes) ? 0 : 1; }
  else if (command === 'sheet') { if (!rest.length) throw new Error('Give one or more SVG files.'); if (!o.out) throw new Error('sheet needs --out with an .html file.'); const rivals = folder(o.rivals), out = o.out; put(out, sheet(rest.map((f) => ({ name: basename(f, extname(f)), source: read(f), report: measure(read(f), { rivals }) })), { rivals, word: o.word, title: o.title || 'Marks, side by side' })); print({ file: out }, `${out}: ${rest.length} mark${rest.length > 1 ? 's' : ''} in the same conditions.`); }
  else if (command === 'recall') { if (!o.out) throw new Error('recall needs --out with an .html file.'); const m = measure(read(rest[0])), out = o.out; put(out, recall(read(rest[0]), folder(o.rivals), { closest: m.usual.map((u) => u.id) })); print({ file: out }, `${out}: show it to five people who have not seen the mark. If two choose the same wrong one, look at those two together.`); }
  else if (command === 'lockup') { const l = lockup(read(rest[0]), read(rest[1]), { form: o.form || 'beside', ...(o.ratio ? { ratio: num('ratio') } : {}), ...(o.space ? { space: num('space') } : {}) }), svg = writeSVG(l.layers, { frame: l.box, title: o.title || '' }), a = measure(read(rest[0])), b = measure(read(rest[1])), k = (l.symbol[3] - l.symbol[1]) / (a.box[3] - a.box[1]), q = (l.name[3] - l.name[1]) / (b.box[3] - b.box[1]), ratio = a.weight && b.weight ? (a.weight * k) / (b.weight * q) : null; if (o.out) put(o.out, svg); print({ file: o.out || null, box: l.box, clear: l.clear, weight: ratio && +ratio.toFixed(2) }, `${o.out ? `${o.out}\n` : `${svg}\n`}  clear space   one capital height on every side${ratio ? `\n  weight        on the whole the symbol is ${ratio.toFixed(2)} × as thick as the letters: ${ratio > 0.8 && ratio < 1.25 ? 'one family' : ratio >= 1.8 || ratio <= 0.5 ? 'plainly different, which is fine if it is meant' : 'neither the same nor plainly different, so move one of them'}` : ''}`); }
  else if (command === 'kit') { if (!o.out) throw new Error('kit needs --out with a folder.'); const files = kit({ symbol: read(rest[0]), name: rest[1] ? read(rest[1]) : null, small: o.small ? read(o.small) : null, title: o.title || basename(rest[0], extname(rest[0])), back: o.back || '#ffffff', favicon: o.favicon || 'plain', contact: o.contact || '' }); for (const [f, data] of Object.entries(files)) put(join(o.out, f), data); print({ folder: o.out, files: Object.keys(files) }, `${Object.keys(files).length} files in ${o.out}. Start with README.md; guide.html shows the rules.\nStill to do by a person: a trademark search, a printed proof, a test with the audience.`); }
  else { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(6, 18).map((l) => l.replace(/^ \* ?/, '')).join('\n')); process.exitCode = command ? 2 : 0; }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 2; });
