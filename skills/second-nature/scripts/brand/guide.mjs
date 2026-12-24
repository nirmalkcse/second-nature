/**
 * second-nature · brand/guide.mjs
 *
 * One printed page that says how a brand is used, built out of the brand itself: its paint covers the sheet in the
 * shares it declares, its own sentences are the examples, its own files are the pictures. A4, one side.
 *
 *   guide(brand, { logos, now })   an HTML page. logos: { id: { layers, box, ratio } } from marks.mjs
 *   FORMS                          bands: fields of paint, one level line. column: one quiet measure. plate: a ruled plate
 *   formOf(brand)                  the form the file asks for, or the one its shape and letters suggest
 *
 * Nothing here knows any brand. What is not in the file is left out, or marked as worked out: it is never made up.
 */
import { contrast } from '../../assets/color.js';
import { esc, writeSVG } from '../logo/draw.mjs';
import { SCRIPT_NAMES, ended, languagesOf, quoteFont, scriptOf, stackFor } from './file.mjs';

export const FORMS = ['bands', 'column', 'plate'];
const serif = (b) => stackFor(b, 'display').at(-1) === 'serif';
export function formOf(b) { if (FORMS.includes(b.guide?.form)) return { form: b.guide.form, given: true }; return { form: b.shape.band ? 'bands' : serif(b) ? 'column' : 'plate', given: false }; }

const MONTHS = 'January February March April May June July August September October November December'.split(' ');
export const dateSay = (d, year = true) => { const m = /^(?:(\d{4})-)?(\d\d)-(\d\d)$/.exec(d || ''); return m ? `${+m[3]} ${MONTHS[m[2] - 1]}${m[1] && year ? ` ${m[1]}` : ''}` : d || ''; };
const human = (s) => String(s).replace(/[_-]+/g, ' ');
const caser = (b) => { const c = b.voice?.casing || 'sentence'; return (s) => (c === 'upper' ? s.toUpperCase() : c === 'lower' ? s.toLowerCase() : c === 'title' ? s.replace(/\b([a-z])(?=[a-z]{3})/g, (x) => x.toUpperCase()) : s); };
const mix = (a, b, t) => { const v = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), [p, q] = [v(a), v(b)]; return `#${p.map((x, i) => Math.round(x + (q[i] - x) * t).toString(16).padStart(2, '0')).join('')}`; };

/** What there is to say, before anybody decides how it looks. */
export function facts(b, { now }) {
  const say = caser(b), r = Object.fromEntries(Object.entries(b.themes.light.roles).map(([k, v]) => [k, v.hex])), rebrand = b.rebrand || {}, phases = (rebrand.phases || []).filter((p) => !ended(p, now)), next = [...phases].filter((p) => p.from >= now).sort((x, y) => (x.from < y.from ? -1 : 1))[0] || phases[0] || null;
  const only = Object.entries(b.colors).filter(([, c]) => c.only), rules = b.rules?.length ? { list: b.rules.slice(0, 3), given: true } : { given: false, list: [b.logos[0]?.clear || b.logos[0]?.minimum ? `Keep ${b.logos[0].clear ? `${clearSay(b.logos[0].clear)} clear` : 'space'} round the logo${b.logos[0].minimum?.px ? `, and never draw it under ${b.logos[0].minimum.px} px high` : ''}.` : 'Do not redraw, stretch, turn or recolour the logo.', ...only.map(([k, c]) => `Use ${human(k)} for ${c.only}.`), rebrand.old_ends ? `The old mark stops on ${dateSay(rebrand.old_ends)}.` : `Words need 4.5:1 against what they stand on. The pairs that pass are in contrast.md.`].slice(0, 3) };
  // Which letters for what. The stand-ins for the office are here because that is where the wrong font is chosen.
  const letters = []; for (const [role, what] of [['display', 'headings'], ['text', 'text']]) { const family = b.type.roles[role], font = b.type.fonts.find((x) => x.family === family) || { family }, had = letters.find((x) => x.family === family), one = (v) => (Array.isArray(v) ? v[0] : v); if (had) { had.what = 'everything'; had.note = null; continue; } letters.push({ family, what, weights: font.weights || [], office: font.licence?.office === false || font.instead?.office ? one(font.instead?.office) || null : null, note: font.licence?.note || null }); }
  const scripts = [...new Set(languagesOf(b).map(scriptOf))].filter((x) => x && x !== 'Latn'), text = b.type.fonts.find((x) => x.family === b.type.roles.text), others = scripts.filter((x) => !(text?.scripts || ['Latn']).includes(x)).map((x) => ({ script: SCRIPT_NAMES[x] || x, face: [text?.instead?.[x]].flat()[0] })).filter((x) => x.face);
  return { say, r, rules, letters, others, next, old: rebrand.old_ends ? { ends: rebrand.old_ends, name: rebrand.from?.names?.[0] || null, formerly: rebrand.formerly || null } : null, pair: (b.voice?.traits || []).find((t) => t.yes && t.no) || null, terms: (b.voice?.terms || []).slice(0, 3), banned: (b.voice?.prohibited_terms || []).slice(0, 4), line: b.guide?.line || b.idea?.is || b.title, owner: b.owner || null, partner: b.partners || null };
}
const clearSay = (c) => String(c).replace(/^([\d.]+)\s*h$/, (_, n) => (n === '1' ? 'its own height' : n === '0.5' ? 'half its height' : n === '0.25' ? 'a quarter of its height' : `${n} of its height`)).replace(/^([\d.]+)\s*cap$/, (_, n) => (n === '1' ? 'one capital letter' : `${n} capital letters`));
const sizeSay = (m) => [m?.px && `${m.px} px`, m?.mm && `${m.mm} mm`].filter(Boolean).join(' · ') || 'no smallest size yet';
const inkSay = (c) => (c.cmyk ? `C${c.cmyk[0]} M${c.cmyk[1]} Y${c.cmyk[2]} K${c.cmyk[3]}${c.proofed ? '' : ' *'}` : '');
const lettersSay = (f, { office = true } = {}) => `${f.letters.map((l) => `${l.family}${l.weights.length ? ` ${l.weights.join(' and ')}` : ''} for ${l.what}`).join(', ')}.${office && f.letters.some((l) => l.office) ? ` In office files: ${[...new Set(f.letters.map((l) => l.office).filter(Boolean))].join(', ')}.` : ''}${f.others.length ? ` ${f.others.map((o) => `${o.script}: ${o.face}`).join('. ')}.` : ''}`;
const slotSay = (l) => l.use || (l.slots || []).map(human).join(', ') || human(l.id);

/** A logo as inline SVG. `ground` is what it stands on: a part that cannot be seen there takes the `instead` colour. */
function draw(logo, { flat = null, ground = null, instead = null, title = '', cls = '' } = {}) {
  if (!logo?.layers) return ''; const layers = logo.layers.map((l) => ({ ...l, fill: flat || (ground && instead && contrast(l.fill, ground) < 3 ? instead : l.fill) }));
  return writeSVG(layers, { frame: logo.box, title }).replace('<svg ', `<svg ${cls ? `class="${cls}" ` : ''}`).trim();
}
/** The mark that names the brand: the widest one for light grounds. */
export const mainLogo = (b, logos) => b.logos.filter((l) => logos[l.id]?.layers && l.background !== 'dark-bg' && !l.script).sort((x, y) => (y.variant === 'icon' ? 0 : 1) - (x.variant === 'icon' ? 0 : 1) || (x.inks || 9) - (y.inks || 9) && (y.inks ? 1 : 0) - (x.inks ? 1 : 0) || 0).sort((x, y) => ['full-lockup', 'primary', 'wordmark', 'secondary', 'icon', undefined].indexOf(x.variant) - ['full-lockup', 'primary', 'wordmark', 'secondary', 'icon', undefined].indexOf(y.variant) || (x.inks ? 1 : 0) - (y.inks ? 1 : 0))[0] || null;

const head = (b, f, css) => {
  const face = (role) => stackFor(b, role).map(quoteFont).join(', '), of = (role) => b.type.fonts.find((x) => x.family === b.type.roles[role]) || {}, w = (role, d) => { const l = of(role).weights || []; return l.length ? (role === 'text' ? Math.min(...l) : Math.max(...l)) : d; };
  return `<!doctype html>
<html lang="${esc(Object.keys(b.names[0] || { en: 1 })[0].replace('_', '-'))}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(b.title)}: how it is used, version ${esc(b.version)}</title>
<style>
/* Written by "sn brand build" from brand.json. Print it: A4, no margins, backgrounds on. */
@page { size: A4 portrait; margin: 0 }
:root { color-scheme: light; ${Object.entries(f.r).map(([k, v]) => `--${k.replace(/_/g, '-')}: ${v};`).join(' ')} --display: ${face('display')}; --texts: ${face('text')}; --data: ${face('data')}; --corner: ${b.shape.corner}px; --rule: ${b.shape.line}px }
* { box-sizing: border-box; margin: 0; padding: 0 }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font: ${w('text', 400)} 9.4pt/1.42 var(--texts); color: var(--text); font-stretch: ${of('text').stretch || 100}% }
h1, h2, .d { font-family: var(--display); font-weight: ${w('display', 700)}; font-stretch: ${of('display').stretch || 100}%; line-height: 1 }
.n { font-family: var(--data); font-stretch: ${of('data').stretch || 100}%; font-variant-numeric: tabular-nums }
svg { display: block; max-width: 100% }
ul, ol { list-style: none }
.sheet { position: relative; width: 210mm; min-height: 297mm; margin: 0 auto; overflow: hidden }
@media print { .sheet { height: 297mm } body { background: none !important } }
${css}
</style>
</head>
`;
};
const foot = (b, f) => `${Object.values(b.colors).some((c) => c.cmyk && !c.proofed) ? '* Not yet compared with a printed sample. ' : ''}${f.owner ? `Ask ${esc(f.owner.role ? f.owner.role.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()) : 'the owner')}${f.owner.contact ? `, ${esc(f.owner.contact)}` : ''}.` : ''}`;

/* ── Bands ── */

/** The sheet is painted like the brand: a ground, one band at its foot or head, and the name standing across the line. */
function bands(b, logos, f) {
  const { r, say } = f, band = b.shape.band || {}, hexOf = (n) => b.colors[n]?.hex, fill = hexOf(band.fill) || r.brand, stripe = band.stripe ? hexOf(band.stripe) : null, on = fill === r.brand ? r.on_brand : contrast(r.page, fill) >= 4.5 ? r.page : contrast('#ffffff', fill) >= 4.5 ? '#ffffff' : r.text, main = mainLogo(b, logos), art = main && logos[main.id], wide = art && art.ratio > 2, cut = b.shape.cut?.at ?? 0.41, by = b.shape.cut?.by ?? 0, spot = r.next ? { bg: r.next, fg: r.on_next || r.text } : { bg: r.action, fg: r.on_action };
  const inBand = Object.entries(b.colors).filter(([, c]) => c.hex === fill)[0], pageName = Object.entries(b.colors).find(([, c]) => c.hex === r.page), stripeName = Object.entries(b.colors).find(([, c]) => c.hex === stripe), drawn = new Set([fill, r.page, stripe]), chips = Object.entries(b.colors).filter(([k, c]) => !drawn.has(c.hex) && c.hex !== spot.bg && (c.cmyk || Object.values(b.themes.light.roles).some((x) => x.name === k))), spotName = Object.entries(b.colors).find(([, c]) => c.hex === spot.bg), under = art ? art.layers.map((l) => { const [, y0, , y1] = boxOfLayer(l), line = art.box[1] + (art.box[3] - art.box[1]) * (1 - cut); return { ...l, fill: (y0 + y1) / 2 > line ? (contrast(l.fill, fill) >= 3 && l.fill !== r.text ? l.fill : contrast(r.page, fill) >= 3 ? r.page : on) : l.fill }; }) : [], line = art ? art.box[1] + (art.box[3] - art.box[1]) * (1 - cut) : 0, high = art ? art.box[3] - art.box[1] : 1, straddles = art && art.layers.some((l) => { const q = boxOfLayer(l); return line - q[1] > high * 0.06 && q[3] - line > high * 0.06 && contrast(l.fill, fill) < 3; });
  const css = `
html { overflow-x: clip } body { background: var(--page) }
@media screen { .sheet { overflow: visible } .water::before, .water::after { inset-inline: -100vmax !important } .water::before { bottom: -1px !important } .down { box-shadow: 0 0 0 100vmax ${fill}; clip-path: inset(-1px -100vmax -100vmax) } } /* one line, right across the window */
.sheet { background: var(--page); display: flex; flex-direction: column; font-size: 9.4pt }
.up, .down { padding-inline: 13mm }
.top { display: flex; justify-content: space-between; gap: 8mm; padding-top: 10mm; font-size: 8.4pt }
.lead { display: grid; grid-template-columns: 1fr 50mm; gap: 10mm; align-items: end; margin-top: 6mm }
h1 { font-size: 45pt; line-height: .9; letter-spacing: -.012em; text-wrap: balance }
.next { background: ${spot.bg}; color: ${spot.fg}; padding: 4mm 4.4mm 4.2mm; border-radius: var(--corner) }
.next .d { font-size: 23pt; line-height: .95; margin: .6mm 0 1.4mm }
.files { margin-top: 8mm; border-top: var(--rule) solid var(--text) }
.files li { display: grid; grid-template-columns: 33mm 1fr 50mm 25mm; gap: 4mm; align-items: center; min-height: 11.6mm; padding: 1.5mm 0; border-bottom: .75px solid color-mix(in srgb, var(--text) 38%, var(--page)) }
.files .pic { height: 8.2mm; display: flex; align-items: center; padding: 0 }
.files .pic svg { height: 6.4mm; width: auto }
.files .pic.sq svg { height: 8mm }
.files .night { background: ${b.themes.dark.roles.page.hex}; padding: 0 1.6mm; width: max-content }
.files .n:last-child { text-align: right; white-space: nowrap }
.files .f { overflow-wrap: anywhere }
.water { margin-top: auto; padding: 6mm 13mm 0; position: relative }
.water svg { width: 100%; height: auto; position: relative }
.water::before { content: ""; position: absolute; inset: auto 0 0 0; top: var(--at); background: ${fill} }
${stripe ? `.water::after { content: ""; position: absolute; inset-inline: 0; top: calc(var(--at) - 2.6mm); height: 2.6mm; background: ${stripe} }` : ''}
.water svg { z-index: 1 }
.down { background: ${fill}; color: ${on}; padding-top: 7mm; padding-bottom: 8mm }
.cols { display: grid; grid-template-columns: 1.08fr 1fr .92fr; gap: 9mm }
h2 { font-size: 15pt; margin-bottom: 2.6mm }
.rules { display: grid; gap: 2.6mm }
.rules li { font-size: 10.6pt; line-height: 1.34; text-wrap: pretty }
.words p + p { margin-top: 2.6mm }
.words .yes { font-family: var(--display); font-weight: 600; font-stretch: inherit; font-size: 15pt; line-height: 1.08; font-stretch: ${(b.type.fonts.find((x) => x.family === b.type.roles.display) || {}).stretch || 100}% }
s { text-decoration-thickness: 1px }
.also { display: grid; gap: 1.7mm }
.also li { display: grid; grid-template-columns: 9mm 1fr; gap: 2.6mm; align-items: center; line-height: 1.2; font-size: 8.4pt }
.also i { height: 7mm; ${'' /* a chip that matches the ground still needs an edge */}box-shadow: inset 0 0 0 .75px ${mix(fill, on, 0.55)}; border-radius: var(--corner) }
.also b { font-weight: 600 }
.tag { display: grid; grid-template-columns: 1.08fr 1fr .92fr; gap: 2mm 9mm; font-size: 8.4pt; padding-top: 4mm; margin-top: 6mm; border-top: .75px solid ${mix(fill, on, 0.55)} }
.own { font-size: 8pt; margin-top: 2.4mm }
.where { display: grid; grid-template-columns: 33mm 1fr; gap: 4mm; font-size: 8.4pt; margin-top: 3.4mm }
@media screen and (max-width: 760px) {
  body { background: ${fill}; font-size: 16px }
  .sheet { width: 100%; min-height: 0; font-size: 16px }
  .up, .down, .water { padding-inline: 20px } .top, .where, .tag, .also li { font-size: 14px }
  .top { flex-direction: column; gap: 2px; padding-top: 20px } .lead, .cols { grid-template-columns: 1fr; gap: 28px } .lead { margin-top: 28px }
  h1 { font-size: clamp(44px, 15vw, 84px) } .next { padding: 16px } .next .d { font-size: 34px } h2 { font-size: 26px } .rules li { font-size: 18px } .words .yes { font-size: 24px }
  .files li { grid-template-columns: 1fr auto; gap: 6px 16px; padding: 14px 0 } .files .u { grid-column: 1 / -1 } .files .pic { height: 40px } .files .pic svg { height: 30px } .files .pic.sq svg { height: 40px } .files .f { font-size: 14px } .files .n:last-child { font-size: 14px }
  .files .pic { grid-column: 1 / -1 } .water { padding-top: 36px } .also i { height: 32px } .also li { grid-template-columns: 44px 1fr; gap: 12px } .tag, .where { grid-template-columns: 1fr; gap: 8px } .own { font-size: 14px } .down { padding-block: 32px }
}`;
  const spotSay = spotName ? `<p class="n own">${esc(cap(human(spotName[0])))} ${spotName[1].hex}${spotName[1].cmyk ? `, ${inkSay(spotName[1])}` : ''}</p>` : '';
  const at = art && wide && !straddles ? `${((1 - cut) * 100).toFixed(2)}` : null;
  return `${head(b, f, css)}<body>
<main class="sheet">
<div class="up">
<div class="top"><span>${esc(b.title)}: how it looks and speaks</span><span>Version ${esc(b.version)}${b.updated ? `, ${dateSay(b.updated)}` : ''}</span></div>
<div class="lead"><h1>${esc(f.line).replace(/([.!?]) (?=\S)/g, '$1<br>')}</h1>${f.next ? `<div class="next"><span>Next</span><p class="d">${dateSay(f.next.from, false)}</p><p>${esc(cap(human(f.next.id)))}${f.next.rule ? `. ${esc(f.next.rule.split('. ')[0])}` : ' switches'}.</p>${spotSay}</div>` : f.old ? `<div class="next"><span>The old mark stops</span><p class="d">${dateSay(f.old.ends)}</p>${spotSay}</div>` : ''}</div>
<ul class="files" aria-label="Which file to use">${b.logos.filter((l) => logos[l.id]?.layers).slice(0, 5).map((l) => { const a = logos[l.id], dark = l.background === 'dark-bg'; return `<li><div class="pic${dark ? ' night' : ''}${a.ratio < 1.6 ? ' sq' : ''}">${draw(a, { title: `${b.title}, ${human(l.id)}` })}</div><div class="u">${esc(slotSay(l))}</div><div class="f n">${esc(l.file)}</div><div class="n">${sizeSay(l.minimum)}</div></li>`; }).join('')}</ul>
<div class="where">${pageName ? `<span><b>${esc(cap(human(pageName[0])))}</b> <span class="n">${pageName[1].hex}${pageName[1].cmyk ? `<br>${inkSay(pageName[1])}` : ''}</span></span>` : '<span></span>'}<span>${[pageName && shareSay(b, pageName[0]) ? `This ground covers ${shareSay(b, pageName[0])}.` : '', lettersSay(f)].filter(Boolean).map(esc).join(' ')}</span></div>
</div>
${at ? `<div class="water" style="--at: calc(6mm + (100% - 6mm) * ${(1 - cut).toFixed(4)})">${writeSVG(under, { frame: art.box, title: b.title }).trim()}</div>` : `<div class="water" style="--at: 100%">${art && wide ? draw(art, { title: b.title, ground: r.page, instead: r.text }) : ''}</div>`}
<div class="down">
<div class="cols">
<section><h2>${say(f.rules.list.length === 3 ? 'Three rules' : 'The rules')}</h2><ol class="rules">${f.rules.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
${f.pair ? `<section class="words"><h2>${say(cap(f.pair.is))}</h2><p class="yes">${esc(f.pair.yes)}</p><p><s>${esc(f.pair.no)}</s></p>${wordsSay(f) ? `<p>${wordsSay(f)}</p>` : ''}</section>` : ''}
<section><h2>${say('Paint')}</h2><ul class="also">${[inBand && [inBand[0], inBand[1]], stripeName, ...chips.slice(0, 3)].filter(Boolean).map(([k, c]) => `<li><i style="background:${c.hex}"></i><span><b>${esc(cap(human(k)))}</b> <span class="n">${c.hex}</span>${c.cmyk ? `<br><span class="n">${inkSay(c)}</span>` : ''}</span></li>`).join('')}</ul></section>
</div>
<div class="tag">${[f.partner?.note && `${esc(f.partner.note)}.`, f.old && `${f.old.name ? `${esc(f.old.name)} ends` : 'The old mark ends'} ${dateSay(f.old.ends)}.`, foot(b, f)].filter(Boolean).map((x) => `<span>${x}</span>`).join('')}</div>
</div>
</main>
</body>
</html>
`;
}
/* ── Column ── */

/** One quiet measure of text with its notes beside it. The outer edge of the sheet is painted, in the declared shares. */
function column(b, logos, f) {
  const { r, say } = f, main = mainLogo(b, logos), art = main && logos[main.id], shown = files(b, logos), rest = shown.slice(4), edge = shares(b), lit = (h) => (contrast(h, r.page) < 1.25 ? `box-shadow: inset .75px 0 0 ${mix(r.page, r.text, 0.35)};` : '');
  const css = `
body { background: var(--page) }
.sheet { background: var(--page); display: grid; grid-template-columns: 1fr 9mm; font-size: 10pt; line-height: 1.5 }
.in { display: flex; flex-direction: column; width: 137mm; padding: 17mm 0 14mm 19mm }
.mark svg { height: ${art && art.ratio < 1.6 ? 19 : 12}mm; width: auto; max-width: 80mm }
h1 { font-size: ${f.line.length > 60 ? 27 : f.line.length > 24 ? 36 : 56}pt; line-height: 1.04; letter-spacing: -.015em; font-weight: var(--quiet-weight); margin: ${f.line.length > 24 ? '24mm 0 13mm' : '27mm 0 16mm -.04em'}; text-wrap: balance }
h2 { font-size: 12.5pt; margin-bottom: 2mm }
section + section { margin-top: ${Object.keys(logos).length > 4 ? 6.8 : 9}mm }
.rules p + p { margin-top: 1.8mm }
blockquote { font-family: var(--display); font-size: 16pt; line-height: 1.26; text-wrap: pretty }
blockquote + p { margin-top: 2.4mm }
.files { font-size: 8.8pt; margin-top: 1mm }
.files li { display: grid; grid-template-columns: 28mm 1fr 34mm; gap: 5mm; align-items: center; padding: ${Object.keys(logos).length > 4 ? '1.3mm 0; min-height: 9.4mm' : '2.1mm 0; min-height: 11mm'} }
.files svg { height: 6.4mm; width: auto; max-width: 28mm }
.files .sq svg { height: 8mm }
.more { font-size: 8.8pt; margin-top: 1.4mm }
.files .night { background: ${b.themes.dark.roles.page.hex}; padding: 1.4mm 1.8mm; width: max-content }
.end { margin-top: auto; font-size: 8.4pt; line-height: 1.45 }
.end p { padding-top: 3mm; margin-top: 10mm; border-top: var(--rule) solid var(--text) }
.edge { display: flex; flex-direction: column; min-height: 100% }
.edge i { position: relative; min-height: 20mm; font-style: normal }
.edge i > span { position: absolute; right: 12mm; top: 1.6mm; width: 40mm; font-size: 8.4pt; line-height: 1.35; text-align: right; color: var(--text) }
.edge i:first-child > span { top: 17mm }
.edge b { font-weight: 600 }
@media screen and (max-width: 760px) {
  .sheet { width: 100%; min-height: 0; display: block; font-size: 17px } .in { display: block; width: auto; padding: 28px 22px 32px } h1 { font-size: clamp(32px, 9vw, 52px); margin: 48px 0 36px } h2 { font-size: 21px } blockquote { font-size: 25px }
  .files, .end, .more, .edge i > span { font-size: 14.5px } section + section { margin-top: 40px } .mark svg { height: ${art && art.ratio < 1.6 ? 68 : 40}px } .files li { grid-template-columns: 1fr; gap: 6px; padding: 14px 0 } .files svg { height: 28px; max-width: 100% } .files .sq svg { height: 40px } 
  .edge { min-height: 0 } .edge i { flex: none !important; min-height: 0 } .edge i > span, .edge i:first-child > span { position: static; display: block; padding: 12px 22px 14px; text-align: left; width: auto; color: var(--on) }
}`;
  return `${head(b, f, css).replace(':root { ', `:root { --quiet-weight: ${Math.min(...((b.type.fonts.find((x) => x.family === b.type.roles.display) || {}).weights || [500]))}; `)}<body>
<main class="sheet">
<div class="in">
<div class="mark">${draw(art, { title: b.title, ground: r.page, instead: r.text })}</div>
<h1>${esc(f.line)}</h1>
<section class="rules"><h2>${say(f.rules.list.length === 3 ? 'Three rules' : 'The rules')}</h2>${f.rules.list.map((x) => `<p>${esc(x)}</p>`).join('')}</section>
${f.pair ? `<section class="words"><h2>${esc(say(cap(f.pair.is)))}</h2><blockquote>${esc(f.pair.yes)}</blockquote><p>Not: <s>${esc(f.pair.no)}</s></p>${wordsSay(f) ? `<p>${wordsSay(f)}</p>` : ''}</section>` : ''}
<section><h2>${say('Letters')}</h2><p>${esc(lettersSay(f))}</p></section>
<section><h2>${say('Which file')}</h2><ul class="files">${shown.slice(0, 4).map(({ l, a, dark }) => `<li><div class="${dark ? 'night ' : ''}${a.ratio < 1.6 ? 'sq' : ''}">${draw(a, { title: `${b.title}, ${human(l.id)}` })}</div><div>${esc(cap(slotSay(l)))}</div><div class="n">${esc(l.file)}<br>${sizeSay(l.minimum)}</div></li>`).join('')}</ul>${rest.length ? `<p class="more">Also ${rest.map(({ l }) => esc(l.file)).join(', ')}.</p>` : ''}</section>
<div class="end"><p>${[f.partner?.note && `${esc(f.partner.note)}.`, f.next && `Next: ${esc(human(f.next.id))}, from ${dateSay(f.next.from)}.`, f.old && `${f.old.name ? `${esc(f.old.name)} ends` : 'The old mark ends'} ${dateSay(f.old.ends)}.`, `${esc(b.title)}, version ${esc(b.version)}${b.updated ? `, ${dateSay(b.updated)}` : ''}.`, foot(b, f)].filter(Boolean).join(' ')}</p></div>
</div>
<div class="edge">${edge.map(({ k, c, mid, say: s }) => `<i style="flex:${mid.toFixed(3)} 0 auto;background:${c.hex};--on:${contrast(c.hex, r.text) >= 4.5 ? r.text : contrast(c.hex, r.page) >= 4.5 ? r.page : contrast(c.hex, '#ffffff') >= 4.5 ? '#ffffff' : '#000000'};${lit(c.hex)}"><span><b>${esc(cap(human(k)))}</b><br><span class="n">${c.hex}${c.cmyk ? `<br>${inkSay(c)}` : ''}</span>${s ? `<br>${s}` : ''}</span></i>`).join('')}</div>
</main>
</body>
</html>
`;
}

/* ── Plate ── */

/** A ruled plate, as is riveted to a machine: every fact in its own cell, colour cells as wide as their share. */
function plate(b, logos, f) {
  const { r, say } = f, main = mainLogo(b, logos), art = main && logos[main.id], shown = files(b, logos), rest = shown.slice(4), edge = shares(b), stamp = b.logos.find((l) => l.background === 'dark-bg' && logos[l.id]?.layers), seen = art && art.layers.every((l) => contrast(l.fill, r.brand) >= 3), over = seen ? art : stamp && logos[stamp.id].layers.every((l) => contrast(l.fill, r.brand) >= 3) ? logos[stamp.id] : art, big = f.letters[0], label = (c) => (contrast(c, r.text) >= 4.5 ? r.text : contrast(c, r.page) >= 4.5 ? r.page : contrast(c, '#ffffff') >= 4.5 ? '#ffffff' : '#000000');
  const css = `
body { background: var(--page) }
.sheet { background: var(--page); padding: 10mm; font-size: 9pt; line-height: 1.42; --w: ${Math.max(1, b.shape.line)}px }
.plate { display: grid; grid-template-columns: repeat(12, 1fr); border: var(--w) solid var(--text); border-radius: var(--corner); overflow: hidden; min-height: 277mm; grid-template-rows: minmax(62mm, 1.15fr) auto minmax(50mm, 1fr) auto auto }
.plate > * { padding: 4mm 4.4mm; border-right: var(--w) solid var(--text); border-bottom: var(--w) solid var(--text); min-width: 0 }
.plate > .e { border-right: 0 } .plate > .z { border-bottom: 0 }
.a { grid-column: span 7; background: var(--brand); color: var(--on-brand); display: flex; align-items: center; justify-content: center; padding: 9mm !important }
.a svg { width: 100%; height: 100%; max-height: 70mm }
.b { grid-column: span 5; display: flex; flex-direction: column; justify-content: space-between }
h1 { font-size: ${f.line.length > 60 ? 18 : 24}pt; line-height: 1.06; letter-spacing: -.012em; text-wrap: balance }
h2 { font-size: 11pt; margin-bottom: 2mm }
.k { grid-column: 1 / -1; display: flex; padding: 0 !important }
.k div { min-width: 21mm; padding: 3.4mm 3mm 3mm 4.4mm; min-height: 30mm; display: flex; flex-direction: column; justify-content: space-between; font-size: 8pt; line-height: 1.36 }
.k div + div { border-left: var(--w) solid var(--text) } .k b { font-size: 9pt; font-weight: 600 }
.g { grid-column: span 5; display: flex; flex-direction: column; justify-content: space-between; container-type: size } .g .d { font-size: min(68cqh, 62cqw); line-height: .82; letter-spacing: -.03em; margin-left: -.04em }
.w { grid-column: span 7 }
.w .yes { font-family: var(--display); font-size: 15pt; line-height: 1.16; font-weight: 600; margin-bottom: 1.6mm }
.r { grid-column: span 5 } .r li + li { margin-top: 2.6mm; padding-top: 2.6mm; border-top: .75px solid color-mix(in srgb, var(--text) 35%, var(--page)) } .r li { font-size: 10.4pt; line-height: 1.38 }
.f { grid-column: span 7 }
.f li { display: grid; grid-template-columns: 26mm 1fr 30mm; gap: 4mm; align-items: center; min-height: 12mm; font-size: 8.4pt } .f li + li { border-top: .75px solid color-mix(in srgb, var(--text) 35%, var(--page)) }
.f svg { height: 6.4mm; width: auto; max-width: 26mm } .f .sq svg { height: 8mm } .f .night { background: ${b.themes.dark.roles.page.hex}; padding: 1.2mm 1.6mm; width: max-content; border-radius: min(var(--corner), 3px) }
.t { grid-column: span 4; font-size: 8.4pt } .t b { display: block; font-weight: 600 }
@media screen and (max-width: 760px) {
  .sheet { width: 100%; min-height: 0; padding: 12px; font-size: 16px } .plate { display: block; min-height: 0 } .plate > * { padding: 18px 16px; border-right: 0 } .a { padding: 32px 24px !important } .b { gap: 24px } h1 { font-size: 34px } h2 { font-size: 20px } .k { flex-wrap: wrap } .k div { flex: 1 0 50% !important; min-height: 110px; padding: 12px 16px; font-size: 14px } .k div + div { border-left: 0 } .k b { font-size: 16px } .g { container-type: normal; gap: 16px } .g .d { font-size: 110px } .w .yes { font-size: 24px } .r li { font-size: 17px } .f li, .t { font-size: 14.5px } .f li { grid-template-columns: 1fr; gap: 6px; padding: 12px 0 } .f svg { height: 28px; max-width: 100% } .f .sq svg { height: 38px } .t.e { border-bottom: 0 } .plate > .t:not(.e) { border-bottom: var(--w) solid var(--text) }
}`;
  return `${head(b, f, css)}<body>
<main class="sheet"><div class="plate">
<div class="a">${draw(over, { title: b.title, ground: r.brand, instead: r.on_brand })}</div>
<div class="b e"><h1>${esc(f.line)}</h1><p class="n">${esc(b.title)}, how it is used<br>Version ${esc(b.version)}${b.updated ? `, ${dateSay(b.updated)}` : ''}</p></div>
<div class="k e">${edge.map(({ k, c, mid, say: s }) => `<div style="flex:${mid.toFixed(3)} 1 0;background:${c.hex};color:${label(c.hex)}"><b>${esc(cap(human(k)))}</b><span class="n">${c.hex}${c.cmyk ? `<br>${inkSay(c)}` : ''}${s ? `<br>${s}` : ''}</span></div>`).join('')}</div>
<div class="g"><span class="d" aria-hidden="true">${/upper/.test(b.voice?.casing || '') ? 'AB' : 'Ag'}</span><p>${esc(lettersSay(f))}</p></div>
<div class="w e">${f.pair ? `<h2>${esc(say(cap(f.pair.is)))}</h2><p class="yes">${esc(f.pair.yes)}</p><p><s>${esc(f.pair.no)}</s></p>${wordsSay(f) ? `<p>${wordsSay(f)}</p>` : ''}` : `<h2>${say('Letters')}</h2><p class="yes">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789</p>`}</div>
<div class="r"><h2>${say('Rules')}</h2><ul>${f.rules.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
<div class="f e"><h2>${say('Which file')}</h2><ul>${files(b, logos).slice(0, 5).map(({ l, a, dark }) => `<li><div class="${dark ? 'night ' : ''}${a.ratio < 1.6 ? 'sq' : ''}">${draw(a, { title: `${b.title}, ${human(l.id)}` })}</div><div>${esc(cap(slotSay(l)))}</div><div class="n">${esc(l.file)}<br>${sizeSay(l.minimum)}</div></li>`).join('')}</ul></div>
<div class="t z">${f.next ? `<b>Next: ${dateSay(f.next.from)}</b>${esc(cap(human(f.next.id)))}${f.next.rule ? `. ${esc(f.next.rule)}` : ''}.` : `<b>Contrast</b>The pairs that pass are in contrast.md.`}</div>
<div class="t z">${f.old ? `<b>Old mark ends: ${dateSay(f.old.ends)}</b>${f.old.formerly ? `Until then: “${esc(f.old.formerly)}”.` : f.old.name ? `${esc(f.old.name)}.` : ''}` : f.partner?.note ? `<b>Partners</b>${esc(f.partner.note)}.` : `<b>Partners</b>Nothing is written down yet.`}</div>
<div class="t z e"><b>Who to ask</b>${foot(b, f) || 'Nobody is named in brand.json ("owner").'}</div>
</div></main>
</body>
</html>
`;
}

/** Colours in the order of their share, with the middle of the range as their size. Without shares they are equal, and no figure is shown. */
function shares(b) {
  const given = Object.entries(b.share || {}).filter(([k, v]) => b.colors[k] && Array.isArray(v)); if (given.length) return given.map(([k, v]) => ({ k, c: b.colors[k], mid: Math.max(0.02, (v[0] + v[1]) / 2), say: `${Math.round(v[0] * 100)} to ${Math.round(v[1] * 100)}%` })).sort((x, y) => y.mid - x.mid).slice(0, 6);
  const light = Object.values(b.themes.light.roles).map((x) => x.hex); return Object.entries(b.colors).sort(([, x], [, y]) => (light.includes(y.hex) ? 1 : 0) - (light.includes(x.hex) ? 1 : 0)).slice(0, 6).map(([k, c]) => ({ k, c, mid: 1, say: '' }));
}
const files = (b, logos) => b.logos.filter((l) => logos[l.id]?.layers).map((l) => ({ l, a: logos[l.id], dark: l.background === 'dark-bg' }));
const wordsSay = (f) => [f.terms.map((t) => `${esc(cap(t.use))}, not ${esc((t.not || [])[0] || '')}.`).join(' '), f.banned.length ? `Never ${f.banned.slice(0, 2).map((x) => `“${esc(x)}”`).join(' or ')}.` : ''].filter(Boolean).join(' ');
const cap = (s) => String(s).replace(/^\p{Ll}/u, (c) => c.toUpperCase());
const shareSay = (b, k) => { const v = b.share?.[k]; return v ? `${Math.round(v[0] * 100)} to ${Math.round(v[1] * 100)}% of any surface` : ''; };
const boxOfLayer = (l) => { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const s of l.subs) for (const p of [s.start, ...s.segments.map((q) => q.slice(-2))]) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); } return b; };

export function guide(b, { logos, now }) { const f = facts(b, { now }), { form } = formOf(b); return ({ bands, column, plate })[form](b, logos, f); }
