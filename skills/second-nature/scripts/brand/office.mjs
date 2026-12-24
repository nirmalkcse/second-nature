#!/usr/bin/env node
/**
 * second-nature · brand/office.mjs
 *
 * One brand.json in, a PowerPoint deck and a Word document out, built on a real theme. And the way back: which
 * colours and typefaces in an Office file come from its theme, and which were typed in by hand.
 *
 *   node office.mjs write brand.json --out <folder>    writes <id>.pptx and <id>.docx
 *       --stand-in         sets the Office stand-in faces in the theme, for files that leave the house
 *       --templates        writes .potx and .dotx as well: opening one starts a new, untitled file
 *       --words <file>     your own words for the examples (JSON; the shape is wordsFor() below)
 *       --picture <file>   a PNG or JPEG for the two picture slides, instead of the drawn stand-in
 *       --paper letter     US Letter for the Word file (A4 without it)
 *       --force            may overwrite
 *   node office.mjs read <file>                        .pptx .potx .docx .dotx .xlsx: what is on the theme, place by place
 *   --json prints data. Exit 0 done, 1 a colour pair in the brand file cannot be read, 2 usage, 3 the file cannot be opened.
 *
 * A deck on its theme is rebranded by changing one part; a deck with typed-in colours is rebranded slide by slide. So
 * nothing written here types a colour in: every fill, line and letter points at the theme (tested).
 * A brand fact that is missing is never invented. What had to be derived is marked derived, in the report and in the
 * notes under the first slide.
 *
 * Exports: writeOffice(brand, folder, options), readOffice(file), settle(brand, options), wordsFor(brand, look),
 *          layouts(look), pptx(look), docx(look), checkPairs(look), scan(xml, handlers), told(name, reading),
 *          SLOTS, STAND_INS. Importing runs nothing.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse, toHex, contrast, luminance, difference, worstDifference, ensureContrast, mix } from '../../assets/color.js';
import { readSVG, writeSVG, paint, png, boxOf, hex, rgb } from '../logo/draw.mjs';
import { zip, openZip } from './zip.mjs';

const fail = (message, code = 'EOFFICE') => Object.assign(new Error(message), { code });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '');
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const plain = (name) => cap(String(name).replace(/[_-]+/g, ' '));
const and = (list, word = 'and') => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} ${word} ${list.at(-1)}`);
const uniq = (list) => [...new Set(list)];
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

/* ══ 1. From brand file to decisions ══════════════════════════════════════════════════════════════════════════════ */

/** The twelve places in an Office theme, and what each is used for. */
export const SLOTS = Object.freeze({
  dk1: 'text', lt1: 'the page', dk2: 'large fields and dark grounds', lt2: 'the second light ground', accent1: 'shapes and the first chart series',
  accent2: 'the one thing to notice', accent3: 'the third series', accent4: 'the fourth series', accent5: 'the fifth series', accent6: 'quiet text, and whatever in a chart is only context', hlink: 'links', folHlink: 'links already followed',
});

/**
 * Faces that come with Windows or with Office: their kind, how wide an average letter is (em, estimate), how far the line
 * reaches below the baseline (em, from the font files; Bahnschrift measured in a rendered slide), whose figures hang below the
 * line (low), and which are missing on a Mac.
 */
export const STAND_INS = Object.freeze({
  Arial: { kind: 'sans', width: 0.44, deep: 0.212 }, 'Arial Narrow': { kind: 'sans', width: 0.36, deep: 0.212 }, Aptos: { kind: 'sans', width: 0.45 }, Calibri: { kind: 'sans', width: 0.41, deep: 0.25 }, Verdana: { kind: 'sans', width: 0.51, deep: 0.21 }, Tahoma: { kind: 'sans', width: 0.45, deep: 0.207 },
  'Trebuchet MS': { kind: 'sans', width: 0.45, deep: 0.222 }, 'Franklin Gothic Book': { kind: 'sans', width: 0.42, deep: 0.217 }, 'Franklin Gothic Medium': { kind: 'sans', width: 0.42, deep: 0.217 }, 'Franklin Gothic Medium Cond': { kind: 'sans', width: 0.365, deep: 0.217 }, 'Century Gothic': { kind: 'sans', width: 0.49, deep: 0.22 }, 'Segoe UI': { kind: 'sans', width: 0.46, deep: 0.251, windows: true }, Bahnschrift: { kind: 'sans', width: 0.45, deep: 0.245, windows: true },
  Georgia: { kind: 'serif', width: 0.44, deep: 0.219, low: true }, 'Times New Roman': { kind: 'serif', width: 0.39, deep: 0.216 }, Cambria: { kind: 'serif', width: 0.43, deep: 0.222 }, Constantia: { kind: 'serif', width: 0.43, deep: 0.249, low: true }, Garamond: { kind: 'serif', width: 0.38, deep: 0.263 }, 'Palatino Linotype': { kind: 'serif', width: 0.44, deep: 0.284 }, 'Book Antiqua': { kind: 'serif', width: 0.44, deep: 0.282 },
  Consolas: { kind: 'mono', width: 0.55, deep: 0.257 }, 'Courier New': { kind: 'mono', width: 0.6, deep: 0.3 },
});
/** Faces that are heavy already: Office would fake a bold on top. */
const HEAVY = /semibold|medium|demi|black|heavy/i;
/** Office shows each weight but regular and bold as a family of its own. */
const WEIGHTS = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 500: 'Medium', 600: 'SemiBold', 800: 'ExtraBold', 900: 'Black' };
/** The scripts an Office theme can name a face for. Latin, Greek and Cyrillic share the main face. */
const SCRIPTS = new Set('Jpan Hang Hans Hant Arab Hebr Thai Ethi Beng Gujr Khmr Knda Guru Cans Cher Yiii Tibt Thaa Deva Telu Taml Syrc Orya Mlym Laoo Sinh Mong Viet Uigh Geor'.split(' '));

let library; // widths and kinds of 153 open faces, read once and only when needed
const faceData = (family) => { try { library ??= JSON.parse(readFileSync(new URL('../../assets/typefaces.json', import.meta.url), 'utf8')).faces; } catch { library = []; } return library.find((f) => f.family.toLowerCase() === String(family).toLowerCase()); };
const known = (face) => STAND_INS[face] || STAND_INS[String(face).replace(/( SemiBold| Semibold| Light)?( Condensed| SemiCondensed)?$/, '')];
const widthOf = (family, bold) => { const own = known(family); if (/^Bahnschrift.*Condensed/.test(family)) return bold ? 0.36 : 0.35; if (own) return own.width * (bold ? 1.07 : 1); const d = faceData(family)?.width; return d ? d[bold ? 700 : 400] ?? Object.values(d)[0] : null; };

/** The stand-in as Office lists it, keeping narrow faces narrow: "Bahnschrift" for Barlow Condensed is Bahnschrift Condensed. */
function standIn(name, family, heavy) {
  const narrow = /condensed|narrow|compressed/i.test(family) && !/condensed|narrow/i.test(name);
  if (name === 'Bahnschrift') return `Bahnschrift${heavy ? ' SemiBold' : ''}${narrow ? ' Condensed' : ''}`;
  if (name === 'Arial' && narrow) return 'Arial Narrow';
  if (name === 'Segoe UI' && heavy) return 'Segoe UI Semibold';
  return name;
}

const hslOf = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo; if (!d) return [0, 0, l]; const s = l > 0.5 ? d / (2 - hi - lo) : d / (hi + lo), h = hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6, s, l]; };
const hexFrom = ([h, s, l]) => { const c = (1 - Math.abs(2 * l - 1)) * s, m = l - c / 2, k = h * 6, x = c * (1 - Math.abs((k % 2) - 1)), [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(k) % 6]; return `#${[r, g, b].map((v) => Math.round(Math.min(1, Math.max(0, v + m)) * 255).toString(16).padStart(2, '0')).join('')}`; };
const clamp = (v) => Math.min(1, Math.max(0, v));

/** One light theme with every role as a hex value, and the name of the colour it came from. */
function rolesOf(brand, say) {
  const named = {}, source = brand.colors || brand.colours || {};
  for (const [name, value] of Object.entries(source)) { const raw = typeof value === 'string' ? value : value?.hex ?? value?.oklch ?? value?.value; if (raw) try { named[name] = { name, hex: (/^#[0-9a-f]{6}$/i.test(raw) ? raw : toHex(parse(raw))).toLowerCase(), only: value?.only || null }; } catch { say.push(`The colour "${name}" could not be read and was left out.`); } }
  if (!Object.keys(named).length) throw fail('The brand file has no colours. Add at least two under "colors", each with a "hex".', 'EBRAND');
  const themes = brand.themes || {}, base = themes.light || Object.values(themes).find((t) => !t.extends) || {}, theme = base.extends ? { ...themes[base.extends], ...base } : base;
  const list = Object.values(named), pick = (role, other) => { const v = theme[role]; if (named[v]) return { ...named[v], derived: false }; if (/^#[0-9a-f]{6}$/i.test(v || '')) return { name: v, hex: v.toLowerCase(), derived: false }; return { ...other(), derived: true }; };
  const chroma = (c) => parse(c.hex).c, byLight = [...list].sort((a, b) => luminance(b.hex) - luminance(a.hex));
  const page = pick('page', () => (luminance(byLight[0].hex) > 0.75 ? byLight[0] : { name: 'white', hex: '#ffffff' }));
  const brandly = pick('brand', () => [...list].filter((c) => c.hex !== page.hex).sort((a, b) => chroma(b) - chroma(a))[0] || list[0]);
  const text = pick('text', () => { const d = byLight.at(-1); return contrast(d.hex, page.hex) >= 7 ? d : { name: 'dark brand', hex: toHex(ensureContrast({ ...parse(brandly.hex), c: Math.min(0.03, parse(brandly.hex).c) }, page.hex, 12)) }; });
  const onBrand = pick('on_brand', () => (contrast(page.hex, brandly.hex) >= contrast(text.hex, brandly.hex) ? page : text));
  const action = pick('action', () => [...list].filter((c) => ![page.hex, text.hex, brandly.hex].includes(c.hex)).sort((a, b) => chroma(b) - chroma(a))[0] || brandly);
  const onAction = pick('on_action', () => (contrast(page.hex, action.hex) >= contrast(text.hex, action.hex) ? page : text));
  /* The one thing to notice is the action colour, unless buttons are set in the text colour. Then it is the role with a partner
     of its own ("next" beside "on_next"), or the colour the brand file keeps for one thing. */
  const plainAction = [page.hex, text.hex].includes(action.hex), own = Object.keys(theme).find((k) => named[theme[k]] && theme[`on_${k}`] && !['brand', 'action', 'page', 'surface', 'danger'].includes(k)), kept = list.find((c) => /\bone\b/i.test(c.only || ''));
  const notice = !plainAction ? action : own ? { ...named[theme[own]], derived: false } : kept ? { ...kept, derived: false } : list.filter((c) => ![page.hex, text.hex, brandly.hex].includes(c.hex)).sort((a, b) => chroma(b) - chroma(a))[0] || action;
  const onNotice = notice.hex === action.hex ? onAction : named[theme[`on_${own}`]] || (contrast(page.hex, notice.hex) >= contrast(text.hex, notice.hex) ? page : text), quiet = named[theme.quiet] || null;
  const link = pick('link', () => (contrast(action.hex, page.hex) >= 4.5 ? action : contrast(brandly.hex, page.hex) >= 4.5 ? brandly : text));
  return { named, page, text, brand: brandly, onBrand, action: notice, onAction: onNotice, quiet, link };
}

/** Everything the writers need, decided once: twelve colours, faces, shapes, words. No files are written here. */
export function settle(brand, { standIn: outside = false, base = null, words = null, picture = null, paper = 'a4' } = {}) {
  if (!brand || typeof brand !== 'object') throw fail('Give the contents of a brand.json.', 'EBRAND');
  const notes = [], first = brand.names?.[0], title = (typeof first === 'string' ? first : first?.en ?? Object.values(first || {})[0]) || brand.name || plain(brand.id || 'Brand'), id = String(brand.id || title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/^(.{12,40}?)-.*$/, (all, head) => (all.length > 40 ? head : all)) || 'brand';
  const r = rolesOf(brand, notes), light = (c) => luminance(c.hex) > 0.6, shape = brand.shape || {}, band = shape.band || shape.waterline || null, slots = {};
  const put = (slot, c) => { const own = r.named[c.name]?.hex === c.hex; slots[slot] = { slot, hex: c.hex, from: c.name, derived: !own && !/^#/.test(c.name), for: SLOTS[slot] }; };
  const byName = (v) => r.named[v] || (/^#[0-9a-f]{6}$/i.test(v || '') ? { name: v, hex: v.toLowerCase() } : null);

  put('lt1', r.page); put('dk1', r.text);
  const field = byName(band?.fill ?? band?.colour ?? band?.color) || r.brand, stripe = byName(band?.stripe);
  // The dark ground has to carry light text. A yellow brand cannot: then the darkest other colour does it, and the yellow stays on accent 1.
  const deep = contrast(field.hex, r.page.hex) >= 4.5 ? field : Object.values(r.named).filter((c) => c.hex !== r.text.hex && !c.only && contrast(c.hex, r.page.hex) >= 7).sort((a, b) => parse(b.hex).c - parse(a.hex).c)[0] || { name: `${r.text.name}, a little lighter`, hex: toHex(mix(r.text.hex, r.page.hex, 0.14)) };
  put('dk2', deep);
  const others = Object.values(r.named).filter((c) => light(c) && parse(c.hex).c < 0.06 && difference(c.hex, r.page.hex) >= 3).sort((a, b) => luminance(b.hex) - luminance(a.hex));
  put('lt2', stripe && light(stripe) ? stripe : light(r.onBrand) && difference(r.onBrand.hex, r.page.hex) >= 2 ? r.onBrand : others[0] || { name: `${r.page.name} with a tenth of ${r.brand.name}`, hex: toHex(mix(r.page.hex, r.brand.hex, 0.1)) });
  // A colour the brand file limits ("only": …) must not become the fill of every new shape.
  const lead = r.named[r.brand.name]?.only || r.brand.hex === r.action.hex ? r.text : r.brand;
  put('accent1', lead); put('accent2', r.action);
  const taken = [lead.hex, r.action.hex], far = (hex) => Math.min(...taken.map((t) => worstDifference(t, hex)));
  const elsewhere = new Set(Object.values(brand.themes || {}).filter((t) => t !== brand.themes.light).flatMap((t) => Object.values(t).filter((v) => typeof v === 'string'))), here = new Set(Object.values(brand.themes?.light || {})), free = Object.values(r.named).filter((c) => !c.only && c.name !== r.quiet?.name && (here.has(c.name) || !elsewhere.has(c.name)) && difference(c.hex, r.page.hex) >= 12 && c.hex !== slots.lt2.hex), tone = parse(r.page.hex).c > 0.012 ? r.page : r.brand, hue = tone.hex;
  const made = [{ name: `${tone.name}, deepened`, hex: toHex(ensureContrast({ ...parse(hue), l: 0.62, c: Math.min(0.12, Math.max(0.055, parse(hue).c * 2)) }, r.page.hex, 3)) }, { name: `${lead.name}, lightened`, hex: toHex(mix(lead.hex, r.page.hex, 0.62)) }, { name: `${r.text.name}, lightened`, hex: toHex(ensureContrast(mix(r.text.hex, r.page.hex, 0.4), r.page.hex, 3)) }, { name: `${tone.name}, between light and deep`, hex: toHex(ensureContrast({ ...parse(hue), l: 0.74, c: Math.min(0.1, Math.max(0.05, parse(hue).c * 2)) }, r.page.hex, 1.5)) }];
  for (const slot of ['accent3', 'accent4', 'accent5']) {
    const next = free.filter((c) => far(c.hex) >= 9).sort((a, b) => far(b.hex) - far(a.hex))[0], own = next || made.splice(made.map((c, i) => [far(c.hex), i]).sort((a, b) => b[0] - a[0])[0][1], 1)[0];
    put(slot, own); taken.push(own.hex);
  }
  // Quiet is a mix of text and page, not a lighter shade of the text: Office's own shades turn a navy into a bright blue.
  put('accent6', r.quiet && contrast(r.quiet.hex, r.page.hex) >= 4.5 && contrast(r.quiet.hex, '#ffffff') >= 4.5 ? r.quiet : { name: `${r.text.name} and ${r.page.name}, mixed`, hex: toHex(ensureContrast(mix(r.text.hex, r.page.hex, 0.5), r.page.hex, 4.6)) });
  const link = contrast(r.link.hex, r.page.hex) >= 4.5 ? r.link : r.text; if (link !== r.link) notes.push(`The link colour ${r.link.name} is too faint to read on ${r.page.name}, so links use ${r.text.name}.`);
  put('hlink', link); put('folHlink', { name: link.name === r.text.name ? `${link.name}, lightened` : `${link.name} and ${r.text.name}, mixed`, hex: toHex(ensureContrast(mix(link.hex, mix(r.text.hex, r.page.hex, 0.3), 0.55), r.page.hex, 4.5)) });
  // The brand file may settle any slot by hand: "office": { "slots": { "accent3": "sea_light" } }
  for (const [slot, name] of Object.entries(brand.office?.slots || {})) { const c = byName(name); if (!SLOTS[slot] || !c) throw fail(`office.slots.${slot}: "${name}" is not a colour of this brand, or "${slot}" is not one of ${Object.keys(SLOTS).join(', ')}.`, 'EBRAND'); put(slot, c); }
  const guessed = [['page', r.page], ['text', r.text], ['brand', r.brand], ['action', r.action]].filter(([, c]) => c.derived); if (guessed.length) notes.push(`The brand file gives these colours no job, so one was chosen: ${guessed.map(([k, c]) => `${k} is ${c.name}`).join(', ')}. Name them under themes.light to be sure.`);

  /* A colour is written as a slot and, for quiet text, a step towards the light: 'dk1+35' is Office's own "35% lighter". */
  const hexOf = (spec) => { const [slot, up = 0] = spec.split('+'), s = slots[{ tx1: 'dk1', bg1: 'lt1', tx2: 'dk2', bg2: 'lt2' }[slot] || slot].hex; if (!+up) return s; const [h, q, l] = hslOf(s); return hexFrom([h, q, clamp(l * (1 - up / 100) + up / 100)]); };
  const best = (ground, wanted) => { const same = wanted && ['lt1', 'lt2', 'dk1'].find((s) => slots[s].hex === wanted.hex); if (same && contrast(slots[same].hex, ground) >= 4.5) return same; return ['lt1', 'lt2', 'dk1'].sort((a, b) => contrast(slots[b].hex, ground) - contrast(slots[a].hex, ground))[0]; };
  const fieldSlot = contrast(r.brand.hex, r.page.hex) >= 4.5 || band ? 'dk2' : slots.accent1.hex === r.brand.hex ? 'accent1' : 'accent2', onField = best(slots[fieldSlot].hex, r.onBrand), onAction = best(slots.accent2.hex, r.onAction);
  const quiet = contrast(slots.accent6.hex, r.page.hex) >= 4.5 ? 'accent6' : 'tx1', quietPaper = contrast(slots.accent6.hex, '#ffffff') >= 4.5 ? 'accent6' : 'dk1';

  /* Faces. */
  const roles = brand.type?.roles || {}, fonts = brand.type?.fonts || [], fontOf = (family) => fonts.find((f) => f.family === family) || { family }, any = fonts[0]?.family;
  const families = { display: roles.display || roles.heading || any || roles.text, text: roles.text || roles.body || fonts[1]?.family || any || roles.display };
  if (!families.display) { families.display = families.text = 'Arial'; notes.push('The brand file names no typeface, so the files are set in Arial. That is a gap, not a choice.'); }
  const face = (role) => {
    const family = families[role], f = fontOf(family), list = (f.weights || []).map(Number), weight = role === 'text' ? (list.includes(400) || !list.length ? 400 : [...list].sort((a, b) => Math.abs(a - 400) - Math.abs(b - 400))[0]) : list.length ? [...list].sort((a, b) => Math.abs(a - 600) - Math.abs(b - 600) || b - a)[0] : 700;
    const heavy = weight >= 550, home = !!STAND_INS[family], wanted = f.instead?.office || null, barred = f.licence?.office === false, use = !home && (outside || barred);
    const guess = { serif: 'Georgia', mono: 'Consolas' }[faceData(family)?.system] || 'Arial', other = standIn(wanted || guess, family, heavy);
    const own = weight === 400 || weight === 700 ? { face: family, bold: weight === 700 } : { face: WEIGHTS[weight] ? `${family} ${WEIGHTS[weight]}` : family, bold: false };
    // Bold of a stand-in only where the family has no heavier member of its own.
    const swap = { face: other, bold: heavy && !HEAVY.test(other) }, chosen = home ? { face: family, bold: heavy } : use ? swap : own;
    const wide = [widthOf(family, heavy), widthOf(use ? other : 'Calibri', false)];
    return { role, family, weight, ...chosen, kind: STAND_INS[family]?.kind || faceData(family)?.system || STAND_INS[wanted]?.kind || 'sans', system: home, standIn: home ? null : other, standInFrom: home ? null : wanted ? 'the brand file' : 'this tool: the brand file names none', used: use ? 'stand-in' : 'brand', barred, width: widthOf(use ? other : family, heavy && !(use && HEAVY.test(other))) || 0.45, deep: use || home ? known(chosen.face)?.deep ?? 0.21 : ((d) => (d > 0.3 ? (d + 0.25) / 2 : d))(faceData(family)?.descent ?? 0.21), // over 0.3: half way to the face that may replace it
      wider: wide[0] && wide[1] ? wide[1] / wide[0] : null, windows: !!STAND_INS[wanted || guess]?.windows, instead: f.instead || {} };
  };
  const type = { display: face('display'), text: face('text') };
  // Large figures: the face the brand names for data, or the headings, unless their old-style figures would hang into the line below.
  const low = known(type.display.face)?.low || (type.display.used === 'brand' && faceData(type.display.family)?.oldstyle), data = roles.data;
  type.figures = data && data === families.text && data !== families.display ? 'mn' : low ? 'mn' : 'mj';
  for (const f of uniq([type.display, type.text])) {
    if (f.system) continue; const job = f.role === 'display' ? 'Headings' : 'Text';
    if (f.barred) notes.push(`${job}: the licence of ${f.family} does not cover Office, so the theme uses ${f.standIn} (${f.standInFrom}).`);
    else if (outside) notes.push(`${job}: set in ${f.standIn}, the stand-in for ${f.family} (${f.standInFrom}).`);
    else notes.push(`${job}: the theme names ${f.face}; no font file is inside. Microsoft 365 fetches some faces by itself. Where it cannot, PowerPoint for Windows showed Calibri when this was tested${f.wider > 1.08 ? `, about ${Math.round((f.wider - 1) * 100)}% wider: check the line breaks` : ''}${f.role === 'display' ? '' : `, and Word is told to use ${f.standIn}`}. To be sure, install ${f.family}, or write the file again with --stand-in, which sets ${f.standIn}.`);
    if (f.windows && (outside || f.barred)) notes.push(`${f.standIn} comes with Windows, not with macOS. A Mac will replace it again.`);
  }
  const scripts = [type.display, type.text].map((f) => Object.entries(f.instead).filter(([k]) => SCRIPTS.has(k))); if (scripts.flat().length) notes.push(`Other scripts: ${uniq(scripts.flat().map(([k, v]) => `${k} uses ${v}`)).join(', ')}. These have to be installed too.`);

  /* The mark. The version drawn for the ground wins; with no drawing the name is set in type, and the report says so. */
  const logos = brand.logos || [], missing = [], load = (l) => {
    if (!l?.file || !base) return null; const path = resolve(base, l.file); if (!existsSync(path)) { missing.push(l.file); return null; }
    if (/\.png$/i.test(path)) { const data = readFileSync(path); return { png: data, ...sizeOf(data), id: l.id }; }
    try { const art = readSVG(readFileSync(path, 'utf8'), { current: r.text.hex }), b = boxOf(art.layers), w = b[2] - b[0], h = b[3] - b[1], pw = Math.round(Math.min(1600, Math.max(240, (320 * w) / h))), ph = Math.max(1, Math.round((pw * h) / w)); return { fills: art.layers.map((q) => hex(rgb(q.fill))), draw: (flat) => ({ svg: writeSVG(art.layers, { frame: b, title, flat }), png: png(paint(art.layers, { width: pw, height: ph, frame: b, flat }), pw, ph), width: w, height: h, id: l.id }) }; } catch (e) { notes.push(`The logo ${l.file} could not be drawn: ${e.message}`); return null; }
  };
  const wide = (l) => (/horizontal/.test(l.orientation || '') ? 2 : 0) + (/full|word|primary/.test(l.variant || '') ? 1 : 0), order = (list) => list.sort((a, b) => wide(b) - wide(a));
  // A version drawn for dark grounds is not safe on every dark ground: a red in it disappears on a red field. So every colour is measured.
  const mark = (dark, grounds, ink) => {
    for (const l of order(logos.filter((q) => q.inks !== 1 && (dark ? /dark/ : /light/).test(q.background || '')))) { const m = load(l); if (m && (m.fills || []).every((c) => grounds.every((g) => contrast(c, g) >= 3))) return m.draw ? m.draw() : m; }
    for (const l of order(logos.filter((q) => q.inks === 1 && /horizontal/.test(q.orientation || 'horizontal')))) { const m = load(l); if (m?.draw) return m.draw(ink); }
    return null;
  };
  const onLight = mark(false, [r.page.hex, slots.lt2.hex], slots.dk1.hex), onDark = mark(true, [slots[fieldSlot].hex], slots[onField].hex); if (missing.length) notes.push(`Not found, so the name is set in type instead: ${uniq(missing).join(', ')}.`); else if (!logos.length) notes.push('The brand file names no logo, so the name is set in type.'); else if (!onLight || !onDark) notes.push(`No logo in the brand file can be read on ${onLight ? `the field colour (${slots[fieldSlot].from})` : 'the page'}, so the name is set in type there. A version in one ink ("inks": 1) would do.`);

  const look = { id, title, brand, slots, hexOf, field: fieldSlot, onField, onAction, quiet, quietPaper, band: band ? { ...band, stripe: stripe ? ['lt2', 'lt1'].find((s) => slots[s].hex === stripe.hex) : null } : null, corner: Math.max(0, parseFloat(shape.corner ?? shape.radius) || 0), line: Math.max(0.5, (parseFloat(shape.line) || 1) * 0.75), type, scripts, logo: { light: onLight, dark: onDark }, names: Object.fromEntries(Object.entries(r).filter(([k, v]) => k !== 'named' && v).map(([k, v]) => [k, v])), named: r.named, notes, pairs: [], paper: /^letter$/i.test(paper) ? 'letter' : 'a4', stamp: /^\d{4}-\d{2}-\d{2}/.test(brand.updated || '') ? brand.updated.slice(0, 10) : null };
  if (Object.values(slots).some((s) => s.derived)) notes.push(`Colours made here, because the brand file has none for the place: ${Object.values(slots).filter((s) => s.derived).map((s) => `${s.slot} (${s.from})`).join(', ')}.`);
  const faint = ['accent1', 'accent2', 'accent3', 'accent4', 'accent5'].filter((s) => contrast(slots[s].hex, slots.lt1.hex) < 3); if (faint.length) notes.push(`Under 3:1 on the page: ${faint.map((s) => `${s} (${slots[s].from})`).join(', ')}. In a chart, label these directly or give them an edge.`);
  look.picture = picture ? photo(picture) : null; look.words = merge(wordsFor(brand, look), brand.office?.words, words);
  return look;
}

const merge = (...all) => { const out = {}; for (const one of all) for (const [k, v] of Object.entries(one || {})) out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && !Array.isArray(out[k]) ? merge(out[k], v) : v; return out; };

/** Width and height of a PNG or JPEG, from its header. */
function sizeOf(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), kind: 'png' };
  if (b.length > 4 && b.readUInt16BE(0) === 0xffd8) for (let i = 2; i + 9 < b.length;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m === 0xff) { i++; continue; } if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7), kind: 'jpeg' }; i += m === 1 || (m >= 0xd0 && m <= 0xd9) ? 2 : 2 + b.readUInt16BE(i + 2); }
  throw fail('The picture has to be a PNG or a JPEG.', 'EUSAGE');
}
const photo = (file) => { if (!existsSync(file)) throw fail(`No picture at "${file}".`, 'EUSAGE'); const data = readFileSync(file); return { data, ...sizeOf(data) }; };

/* ══ 2. Words and pictures for the examples ═══════════════════════════════════════════════════════════════════════ */

/**
 * Example words, taken from the brand file's own idea, proof, voice and colours. Any part can be replaced: brand.office.words
 * or --words with the same shape. ==so== marks the few words that carry the action colour.
 */
export function wordsFor(brand, look) {
  const { title, names, slots, named } = look, idea = brand.idea || {}, voice = brand.voice || {}, trait = voice.traits?.[0], share = brand.share || {}, never = idea.never || [], poles = idea.poles || [];
  const cut = String(idea.is || '').match(/^(.*?)(?::|\. |; )\s*(.+)$/), head = cap(cut ? cut[1] : idea.is || 'A title that says what this is'), tail = cap(cut ? cut[2] : idea.is ? idea.proof || '' : 'Who it is for, or what it asks').replace(/([^.]\w)\.$/, '$1'), number = String(idea.proof || '').match(/\d{1,2}:\d{2}|\d[\d,.]*\d%?|\d+%?/)?.[0];
  const stop = (s) => (/[.!?…]$/.test(s) ? s : `${s}.`), ratio = (a, b) => `${(Math.floor(contrast(a, b) * 10) / 10).toFixed(1)}:1`, pc = (v) => `${Math.round(v * 100)}%`, range = (n) => (share[n] ? (share[n][0] ? `Between ${pc(share[n][0])} and ${pc(share[n][1])} of a page.` : `At most ${pc(share[n][1])} of a page.`) : null), only = named[names.brand.name]?.only, asked = named[names.action.name]?.only;
  const term = voice.terms?.find((t) => t.use && t.not), banned = voice.prohibited_terms || voice.banned || [], page = names.page.hex, leads = plain(names.brand.name), asks = plain(names.action.name), alone = names.brand.hex === names.action.hex;
  const rules = [term && `Say ${term.use}, not ${and([].concat(term.not), 'or')}.`, banned.length && `Leave out ${and(banned.slice(0, 3).map((b) => `“${b}”`))}.`, voice.casing === 'sentence' && 'Write headings the way you write a sentence: one capital, at the start.', never.length && `Never use ${and(never.slice(0, 2), 'or')}.`].filter(Boolean);
  const KEYS = ['page', 'text', 'brand', 'action', 'link', 'quiet'].filter((k) => names[k]), used = uniq(KEYS.map((k) => names[k].name)).slice(0, 5), job = { page: 'The page itself', text: 'Words, lines and buttons', brand: only ? `Only ${only}` : alone ? 'The one thing to notice' : 'Large fields and our name', action: 'The one thing to notice', link: 'Links', quiet: 'Small print' };
  const rows = used.map((n) => { const roles = KEYS.filter((k) => names[k].name === n), hex = names[roles[0]].hex; return [plain(n), cap(job[roles[0]]), hex.toUpperCase(), roles[0] === 'page' ? 'none' : ratio(hex, page)]; });
  const shares = Object.entries(share).filter(([, v]) => Array.isArray(v)).slice(0, 6), strength = Object.values(slots).filter((s) => !s.derived && s.slot !== 'lt1' && !/link/i.test(s.slot)).filter((s, i, a) => a.findIndex((q) => q.hex === s.hex) === i).slice(0, 6).map((s) => [plain(s.from), Math.floor(contrast(s.hex, page) * 10) / 10]);
  const words = {
    title: { title: head, subtitle: tail, note: brand.owner?.role && look.stamp ? `${brand.owner.role}, ${new Date(`${look.stamp}T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}` : 'Team or place, and date' },
    section: { number: '1', title: 'How we look and sound', text: 'What stays the same on every page, so that people know it is us before they read the name.' },
    statement: never.length ? { text: never.slice(0, 2).map((n, i, a) => `No ${i === a.length - 1 ? n.replace(/(\S+(?: \S+)?)$/, '==$1==') : n}.`).join('\n'), support: `${poles.length ? `${title} is ${and(poles)}. ` : ''}What we leave out says as much as what we put in.` } : { text: idea.is ? `${head.replace(/^(.*?)(\S+ \S+)$/, '$1==$2==')}.${cut ? `\n${stop(tail)}` : ''}` : 'Say the one thing people should ==remember tomorrow==.', support: 'If a page does not show this, leave it out.' },
    text: { title: trait ? (/ /.test(trait.is) ? cap(`${trait.is}, not ${trait.not}`) : `Sound ${trait.is}, not ${trait.not}`) : 'Say it the way you would across a table', lines: rules.length ? rules : ['Put the answer first and the reasons after it.', 'One idea on a slide. If it needs two, make two slides.', 'Use the words your reader uses.'] },
    columns: { title: 'Two colours, two jobs', left: alone ? { head: `${plain(names.text.name)} does the work`, lines: ['It carries the words, the lines and most of what you draw.'] } : { head: `${leads} leads`, lines: [only ? `Its place is ${only}, and nowhere else.` : 'It carries large fields and our name.', range(names.brand.name)].filter(Boolean) }, right: { head: `${asks} asks`, lines: [asked ? `Keep it for ${asked}.` : 'Keep it for the one thing you want people to notice or do.', range(names.action.name) || 'Two of them on a page, and neither works.'] } },
    picture: { title: 'Show the real thing', caption: look.picture ? 'Say who or what this is, where and when, and whose picture it is.' : `A drawing keeps the place. To use a photograph, select it and choose Change Picture. ${never.some((n) => /photo|picture|image/i.test(n)) ? `Not here: ${never.find((n) => /photo|picture|image/i.test(n))}.` : 'Choose one with a single subject, and room around it.'}` },
    full: { title: 'One picture, one line', caption: 'The picture keeps its own colours. The words stand on ours, so they can always be read.' },
    number: number ? { number, text: stop(idea.proof), source: 'Say where the number comes from and when it was counted.' } : { number: ratio(names.text.hex, page), text: 'is how clearly our text stands out from the page. The rule asks for 4.5:1.', source: 'Measured with the WCAG 2.2 formula from the two colours in this file.' },
    table: { title: 'Which colour does which job', head: ['Colour', 'Job', 'Value', 'Contrast on the page'], rows, mark: Math.max(0, used.indexOf(names.action.name)), source: 'Contrast after WCAG 2.2. Text needs 4.5:1; large text, icons and edges need 3:1.' },
    chart: shares.length > 1 ? { title: 'How much of a page each colour may take', names: shares.map(([n]) => plain(n)), series: [{ name: 'At most, % of the page', values: shares.map(([, v]) => Math.round(v[1] * 100)) }], unit: '%', mark: Math.max(0, shares.findIndex(([n]) => n === names.action.name)), source: 'Upper limits from the brand file. Photographs are left out of the count.' } : { title: 'How clearly each colour stands out from the page', names: strength.map(([n]) => n), series: [{ name: 'Contrast, to 1', values: strength.map(([, v]) => v) }], unit: ':1', mark: Math.max(0, strength.findIndex(([n]) => n === asks)), source: 'WCAG 2.2 formula. Text needs 4.5:1; large text, icons and edges need 3:1.' },
    quote: trait?.yes ? { text: trait.yes, by: `How we sound: ${trait.is}, not ${trait.not}` } : { text: idea.is ? stop(cap(idea.is)) : 'Say one thing, and say it plainly.', by: title },
    closing: { title: 'Start from this file, not from an old one', lines: [['Colours', 'The top row of the colour menu is ours. Pick from it and a change of brand reaches your slide.'], ['Pictures and shapes', 'Copy a slide you like, then change what is on it. The layouts are under New Slide.'], ['Questions', [brand.owner?.role, brand.owner?.contact].filter(Boolean).join('\n') || 'The person who looks after the brand.']] },
  };
  words.doc = {
    title: head, subtitle: tail, footer: head,
    lead: `${idea.proof ? `${stop(cap(idea.proof))} ` : ''}This document shows the styles in the ${title} template. Write in it, and the look takes care of itself.`,
    one: 'Write first, style second', body: ['Type your text, then pick a style from the Styles gallery: Heading 1 to 3, Lead, Quote, Caption, List Bullet, List Number. Do not set a size or a colour by hand. A style can be changed once for the whole document; a hand-set colour has to be found again on every page.', rules.length ? 'The way we write is part of the look:' : 'Three habits do most of the work:'], bullets: rules.length ? rules : words.text.lines,
    quote: words.quote.text, by: words.quote.by,
    two: 'Colour has a job', twoBody: 'Every colour in this file comes from the theme, the first row in the colour menu. Text stays dark. One thing on a page may stand out, not three.', table: words.table, caption: 'Table 1. Contrast is measured on the page colour. Text needs 4.5:1.',
    three: 'Before you send it', steps: ['Replace every example word, and check that the title in the header has followed.', 'Read the headings alone. They should tell the story without the text.', 'Export a PDF with its structure tags on, for people who use a screen reader.'],
    pictureTitle: 'A picture with its caption', pictureCaption: look.picture ? 'Figure 1. Say what the picture shows, why it is here and whose it is.' : 'Figure 1. A drawing that keeps the place. Say what the picture shows and why it is here.',
  };
  return words;
}

/**
 * Two flat drawings that keep the place of a photograph, made only from the theme's colours: a buoy at the waterline,
 * and a coast with a low sun. No shading and no gradient, so they read as drawings and nobody keeps them by mistake.
 */
function still(look, which) {
  look.stills ??= {}; return (look.stills[which] ??= drawn(look, which));
}
function drawn(look, which) {
  const h = (s) => look.hexOf(s), page = h('lt1'), pale = toHex(mix(page, '#ffffff', luminance(page) > 0.92 ? 0 : 0.45)), sky = luminance(page) > 0.92 ? h('lt2') : pale, deep = h('dk1'), spot = h('accent2'), white = luminance(h('lt2')) > luminance(page) ? h('lt2') : page, cool = ['accent3', 'dk2', 'accent1', 'accent4', 'accent5'].map(h).find((c) => { const q = parse(c); return q.c > 0.03 && q.h > 140 && q.h < 290 && difference(c, deep) > 8; }) || toHex(mix(deep, page, 0.35)), land = ['accent3', 'accent4', 'accent5'].map(h).find((c) => difference(c, deep) > 20 && difference(c, spot) > 15) || h('accent3'), sea = toHex(mix(deep, cool, 0.22)), lit = toHex(mix(deep, cool, 0.42));
  const swell = (y, a, n, x0 = -50, w = 1700) => { let d = `M${x0} ${y}`; for (let i = 0; i < n; i++) { const s = w / n; d += `q${s / 4} ${-a} ${s / 2} 0t${s / 2} 0`; } return `${d}V1300H${x0}Z`; };
  const tint = (t) => toHex(mix(sky, land, t)), glint = (x, y, w, t, c = lit) => `<path fill="${c}" d="M${x} ${y}q${w / 2} ${-t} ${w} 0q${-w / 2} ${t} ${-w} 0Z"/>`;
  const art = which === 'near'
    ? `<rect width="1600" height="1200" fill="${sky}"/><circle cx="1010" cy="620" r="330" fill="${spot}"/><path fill="${deep}" d="M998 190h24v130h-24zM940 268h140v24h-140z"/><circle cx="1010" cy="176" r="40" fill="${deep}"/><path fill="${toHex(mix(spot, deep, 0.2))}" d="M1010 950a330 330 0 0 1-306-206 330 330 0 0 0 612 0 330 330 0 0 1-306 206z"/><path fill="${white}" d="M680.6 640H1339.4A330 330 0 0 1 1328.6 706H691.4A330 330 0 0 1 680.6 640Z"/><path fill="${sea}" d="${swell(770, 22, 5)}"/>${glint(620, 850, 520, 16)}${glint(180, 930, 330, 12)}${glint(900, 990, 560, 18)}${glint(320, 1090, 620, 20)}`
    : `<rect width="1600" height="700" fill="${sky}"/><circle cx="1130" cy="330" r="104" fill="${spot}"/><path fill="${tint(0.34)}" d="M0 402C200 296 360 286 520 348S820 430 1000 384 1400 300 1600 372V540H0Z"/><path fill="${tint(0.68)}" d="M1600 404C1500 398 1420 436 1330 462S1130 512 1010 540H1600Z"/><path fill="${land}" d="M0 300C150 296 262 398 420 440S700 498 900 540H0Z"/><path fill="${sea}" d="M0 524H1600V700H0Z"/>${glint(1010, 552, 240, 6, toHex(mix(spot, sea, 0.35)))}${glint(1050, 582, 170, 6, toHex(mix(spot, sea, 0.5)))}${glint(1000, 612, 260, 7, toHex(mix(spot, sea, 0.68)))}${glint(120, 580, 420, 9)}${glint(420, 634, 520, 12)}${glint(1280, 640, 300, 9)}`;
  const [w, hgt] = which === 'near' ? [1600, 1200] : [1600, 700], { layers } = readSVG(`<svg viewBox="0 0 ${w} ${hgt}">${art}</svg>`);
  return { data: png(paint(layers, { width: w, height: hgt, frame: [0, 0, w, hgt], background: sky, fine: 4 }), w, hgt), width: w, height: hgt, kind: 'png' };
}

/* ══ 3. Theme, shared by both files ═══════════════════════════════════════════════════════════════════════════════ */

const bare = (hex) => hex.replace('#', '').toUpperCase();
/** A theme colour in DrawingML: 'dk1', or 'dk1+35' for Office's own 35% lighter. */
const ink = (spec) => { const [slot, up = 0] = spec.split('+'); return +up ? `<a:schemeClr val="${slot}"><a:lumMod val="${(100 - up) * 1000}"/><a:lumOff val="${up * 1000}"/></a:schemeClr>` : `<a:schemeClr val="${slot}"/>`; };
const fill = (spec) => (spec ? `<a:solidFill>${ink(spec)}</a:solidFill>` : '<a:noFill/>');

function theme(look, { shapes = true } = {}) {
  const { slots, type, scripts, title } = look, face = (f, list) => `<a:latin typeface="${esc(f.face)}"/><a:ea typeface=""/><a:cs typeface=""/>${list.map(([k, v]) => `<a:font script="${k}" typeface="${esc(v)}"/>`).join('')}`;
  const line = (w) => `<a:ln w="${w}" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>`, flat = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', none = '<a:effectStyle><a:effectLst/></a:effectStyle>';
  const defaults = shapes ? `<a:spDef><a:spPr>${fill('accent1')}<a:ln><a:noFill/></a:ln></a:spPr><a:bodyPr lIns="144000" tIns="108000" rIns="144000" bIns="108000" rtlCol="0" anchor="ctr"/><a:lstStyle><a:defPPr algn="l"><a:defRPr sz="1600">${fill(lightOn(look, 'accent1'))}</a:defRPr></a:defPPr></a:lstStyle></a:spDef><a:lnDef><a:spPr><a:ln w="${Math.round(look.line * 12700)}">${fill('tx1')}</a:ln></a:spPr><a:bodyPr/><a:lstStyle/></a:lnDef><a:txDef><a:spPr><a:noFill/></a:spPr><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0"><a:spAutoFit/></a:bodyPr><a:lstStyle><a:defPPr><a:defRPr sz="1600"/></a:defPPr></a:lstStyle></a:txDef>` : '';
  const all = Object.values(look.named).slice(0, 50);
  return `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${esc(title)}"><a:themeElements><a:clrScheme name="${esc(title)}">${Object.keys(SLOTS).map((s) => `<a:${s}><a:srgbClr val="${bare(slots[s].hex)}"/></a:${s}>`).join('')}</a:clrScheme><a:fontScheme name="${esc(title)}"><a:majorFont>${face(type.display, scripts[0])}</a:majorFont><a:minorFont>${face(type.text, scripts[1])}</a:minorFont></a:fontScheme><a:fmtScheme name="Flat"><a:fillStyleLst>${flat.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${line(6350)}${line(12700)}${line(19050)}</a:lnStyleLst><a:effectStyleLst>${none.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${flat.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults>${defaults}</a:objectDefaults><a:extraClrSchemeLst/><a:custClrLst>${all.map((c) => `<a:custClr name="${esc(plain(c.name))}"><a:srgbClr val="${bare(c.hex)}"/></a:custClr>`).join('')}</a:custClrLst></a:theme>`;
}
/** The slot that reads best on another slot. */
const lightOn = (look, slot) => ['lt1', 'lt2', 'dk1'].sort((a, b) => contrast(look.hexOf(b), look.hexOf(slot)) - contrast(look.hexOf(a), look.hexOf(slot)))[0];

const TYPES = { rels: 'application/vnd.openxmlformats-package.relationships+xml', xml: 'application/xml', png: 'image/png', jpeg: 'image/jpeg', svg: 'image/svg+xml', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
const OFFICE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PACK = 'http://schemas.openxmlformats.org/package/2006';
const OOXML = 'application/vnd.openxmlformats-officedocument.';

/** Collects parts with their relationships, and writes the content types from what is really there. */
class Package {
  constructor() { this.parts = new Map(); this.kinds = new Map(); this.links = new Map(); }
  add(name, data, kind) { this.parts.set(name, data); if (kind) this.kinds.set(name, kind); return name; }
  /** Relates one part ('' for the package) to another and returns the id. The same pair gets the same id. */
  link(from, to, type) { const list = this.links.get(from) || this.links.set(from, []).get(from), full = type.startsWith('http') ? type : `${OFFICE}/${type}`, was = list.findIndex((l) => l.to === to && l.type === full); if (was >= 0) return `rId${was + 1}`; list.push({ to, type: full }); return `rId${list.length}`; }
  media(data, kind) { const name = createHash('sha1').update(data).digest('hex').slice(0, 12), root = this.root; const path = `${root}/media/${name}.${kind}`; if (!this.parts.has(path)) this.parts.set(path, data); return path; }
  bytes() {
    const rel = (from, to) => { const a = from.split('/').slice(0, -1), b = to.split('/'); while (a.length && b.length > 1 && a[0] === b[0]) { a.shift(); b.shift(); } return `${'../'.repeat(a.length)}${b.join('/')}`; };
    const rels = [...this.links].map(([from, list]) => ({ name: from ? from.replace(/([^/]+)$/, '_rels/$1.rels') : '_rels/.rels', data: `${HEAD}<Relationships xmlns="${PACK}/relationships">${list.map((l, i) => `<Relationship Id="rId${i + 1}" Type="${l.type}" Target="${esc(rel(from, l.to))}"/>`).join('')}</Relationships>` }));
    const ends = uniq(['rels', 'xml', ...[...this.parts.keys()].filter((n) => !this.kinds.has(n)).map((n) => n.split('.').pop())]);
    const types = `${HEAD}<Types xmlns="${PACK}/content-types">${ends.map((e) => `<Default Extension="${e}" ContentType="${TYPES[e]}"/>`).join('')}${[...this.kinds].map(([n, k]) => `<Override PartName="/${n}" ContentType="${k}"/>`).join('')}</Types>`;
    return zip([{ name: '[Content_Types].xml', data: types }, ...rels.filter((r) => r.name === '_rels/.rels'), ...[...this.parts].map(([name, data]) => ({ name, data })), ...rels.filter((r) => r.name !== '_rels/.rels')]);
  }
  properties(look, { title, about, app, main }) {
    this.link('', main, 'officeDocument');
    this.add('docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="${PACK}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(title)}</dc:title><dc:subject>${esc(`${look.title} template`)}</dc:subject><dc:creator>${esc(look.title)}</dc:creator><dc:description>${esc(about)}</dc:description><dc:language>en-GB</dc:language>${look.stamp ? `<dcterms:created xsi:type="dcterms:W3CDTF">${look.stamp}T00:00:00Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${look.stamp}T00:00:00Z</dcterms:modified>` : ''}</cp:coreProperties>`, 'application/vnd.openxmlformats-package.core-properties+xml');
    this.link('', 'docProps/core.xml', `${PACK}/relationships/metadata/core-properties`);
    this.add('docProps/app.xml', `${HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>${app}</Application><Company>${esc(look.title)}</Company></Properties>`, `${OOXML}extended-properties+xml`);
    this.link('', 'docProps/app.xml', 'extended-properties');
  }
}
const about = (look) => `${look.title}: colours and faces come from the theme. ${look.notes.join(' ')}`;
const mm = (v) => Math.round(v * 12700); // points to EMU
/** A picture, with the drawing itself beside the PNG when there is one: sharp at any size in current Office. */
const blip = (pack, from, art) => { const image = pack.link(from, pack.media(art.png ?? art.data, art.kind || 'png'), 'image'), svg = art.svg ? pack.link(from, pack.media(art.svg, 'svg'), 'image') : null; return svg ? `<a:blip r:embed="${image}"><a:extLst><a:ext uri="{96DAC541-7B7A-43D3-8B79-37D633B846F1}"><asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" r:embed="${svg}"/></a:ext></a:extLst></a:blip>` : `<a:blip r:embed="${image}"/>`; };
/** How much to cut from each side so that a picture fills a box. */
const cover = (art, w, h) => { const a = art.width / art.height, b = w / h, cut = Math.round((1 - (a > b ? b / a : a / b)) * 50000); return !cut ? '' : a > b ? `<a:srcRect l="${cut}" r="${cut}"/>` : `<a:srcRect t="${cut}" b="${cut}"/>`; };

/* ══ 4. PowerPoint ════════════════════════════════════════════════════════════════════════════════════════════════ */

const W = 960, H = 540, M = 54, COL = 54.5, GUT = 18; // points; twelve columns
const x = (i) => M + i * (COL + GUT), wide = (n) => n * (COL + GUT) - GUT;
const FOOT = 42;
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const MAP = 'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"';

/** Where the colour field begins on each layout. With a band in the brand file its height is all that changes; without one it is the whole slide or nothing. */
const LEVEL = { title: 190, section: 398, statement: FOOT, text: FOOT, columns: FOOT, picture: FOOT, full: 138, number: 176, table: FOOT, quote: 142, closing: 442 };
const FULL = new Set(['title', 'section', 'closing']), KEEP = new Set(['full']);

/** PowerPoint calls a file corrupted when one box has a negative side, so none is ever written. */
const xfrm = ([a, b, c, d], tag = 'a') => { if (!(c >= 0 && d >= 0)) throw fail(`A box came out with a negative side (${[a, b, c, d].map(Math.round).join(', ')}).`); return `<${tag}:xfrm><a:off x="${mm(a)}" y="${mm(b)}"/><a:ext cx="${mm(c)}" cy="${mm(d)}"/></${tag}:xfrm>`; };
/** Text with ==marked words==, as runs. A short mark is kept on one line: a colour bar broken over two lines looks like a mistake. */
const together = (t) => (t.length <= 28 ? t.replace(/ /g, '\u00a0') : t);
const runs = (look, text, extra = '') => String(text).split('==').map((t, i) => (t ? `<a:r><a:rPr lang="en-GB" dirty="0">${i % 2 ? `${fill(look.onAction)}<a:highlight>${ink('accent2')}</a:highlight>` : ''}${extra}</a:rPr><a:t>${esc(i % 2 ? together(t) : t)}</a:t></a:r>` : '')).join('');
/** A string, or a list of strings and [level, string]. A line break inside a string starts a new line of the same paragraph. */
const paras = (look, value) => (Array.isArray(value) ? value : [value]).map((v) => { const [level, text] = Array.isArray(v) ? v : [0, v]; return `<a:p>${level ? `<a:pPr lvl="${level}"/>` : ''}${String(text).split('\n').map((t) => runs(look, t)).join('<a:br><a:rPr lang="en-GB" dirty="0"/></a:br>')}</a:p>`; }).join('');
const levelXML = (n, { size, bold = false, color, font = 'mn', align = 'l', left = 0, hang = 0, bullet = null, before = 0, line = 100 }) => `<a:lvl${n}pPr marL="${mm(left)}" indent="${mm(-hang)}" algn="${align}" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="${line * 1000}"/></a:lnSpc><a:spcBef><a:spcPts val="${Math.round(before * 100)}"/></a:spcBef>${bullet ? `<a:buFont typeface="+mj-lt"/><a:buChar char="${bullet}"/>` : '<a:buNone/>'}<a:defRPr sz="${Math.round(size * 100)}" b="${bold ? 1 : 0}" i="0" kern="1200">${fill(color)}<a:latin typeface="+${font}-lt"/><a:ea typeface="+${font}-ea"/><a:cs typeface="+${font}-cs"/></a:defRPr></a:lvl${n}pPr>`;

/** Narrow faces are set larger and wide ones smaller, so that a title holds about the same number of words in every brand. */
const scaleOf = (look) => Math.min(1.2, Math.max(0.86, 0.44 / look.type.display.width));

/** The eleven layouts as data: field height, fixed shapes and placeholders. Sizes are points on a 960 × 540 slide. */
export function layouts(look) {
  const { type, band, line, words: q } = look, k = scaleOf(look), D = type.display.bold, s = band?.stripe ? 10 : 0;
  // Where the name is set in type and is long, it gets smaller first, then the footer text moves over.
  const typed = !(look.logo.light && look.logo.dark), run = look.title.length * (type.display.width + 0.05), small = typed ? Math.max(11, Math.min(14, (wide(4) - GUT) / run)) : 14, start = typed ? Math.min(7, Math.max(4, Math.ceil((run * small + GUT) / (COL + GUT)))) : 4;
  const level = (id) => (band ? LEVEL[id] : FULL.has(id) ? H : KEEP.has(id) ? LEVEL[id] : 0);
  const make = (id, name, kind, build) => {
    const h = level(id), top = H - h, full = h >= H, stripe = h && !full && band?.stripe ? (h > FOOT ? s : 6) : 0;
    const ground = (y) => (h && y >= top ? look.field : 'bg1'), tone = (y, soft) => (ground(y) !== 'bg1' ? look.onField : soft ? look.quiet : 'tx1');
    const list = [], ph = (role, use, idx, box, o) => { const mid = o.anchor === 'b' ? box[1] + box[3] - 6 : box[1] + 6, color = o.color || tone(mid, o.soft), levels = o.levels || [{}]; for (const l of levels) look.pairs.push({ where: name, text: color, ground: o.on || ground(mid), size: Math.round(l.size || o.size), bold: !!(l.bold ?? o.bold) }); list.push({ role, use, idx, box, name: o.name || cap(role), prompt: o.prompt, anchor: o.anchor || 't', levels: levels.map((l) => ({ line: o.line || 100, size: o.size, bold: o.bold, font: o.font || 'mn', align: o.align, color, ...l })) }); };
    const fixed = []; build(ph, { top, stripe, over: top - stripe, tone, fixed, ground });
    const foot = (role, use, idx, box, o) => ph(role, use, idx, [box[0], H - FOOT, box[1], FOOT], { size: 11, anchor: 'ctr', soft: true, ...o });
    if (!['title', 'closing'].includes(id)) { foot('date', 'dt', 10, [x(8), wide(3)], { align: 'r', name: 'Date' }); foot('footer', 'ftr', 11, [x(start), wide(8 - start)], { name: 'Footer' }); foot('page', 'sldNum', 12, [x(11), wide(1)], { align: 'r', name: 'Slide number' }); }
    return { id, name, kind, h, top, full, stripe, list, fixed, mark: ['title', 'closing'].includes(id) ? { x: M, y: id === 'closing' ? 34 : 42, h: id === 'closing' ? 30 : 36, on: ground(50) } : { x: M, y: H - FOOT / 2 - 9.5, h: 19, size: small, on: ground(H - 5) } };
  };
  const body = (size) => [{ size, before: size * 0.5, line: 104 }, { size: size - 2, left: 18, hang: 18, bullet: '–', before: size * 0.3, line: 104 }, { size: size - 4, left: 36, hang: 18, bullet: '–', before: size * 0.2 }];
  const F = type.figures, FB = F === 'mn' ? true : D, sit = (size) => size * (F === 'mn' ? type.text : type.display).deep; // the line reaches this far below the baseline: figures can stand on the stripe
  return [
    make('title', 'Title', 'title', (ph, { top, over, fixed }) => {
      ph('title', 'ctrTitle', null, [M, 92, wide(12), (top ? over : 354) - 102], { size: 90 * k, bold: D, font: 'mj', anchor: 'b', line: 82, prompt: 'Say what this is, in one line' });
      ph('subtitle', 'subTitle', 1, [M, top === 0 ? 372 : top + 22, wide(8), 66], { size: 24, prompt: 'Who it is for, or what it asks' });
      ph('note', 'body', 13, [M, H - 58, wide(8), 28], { size: 14, anchor: 'b', prompt: 'Team or place, and date' });
      if (!band) fixed.push({ box: [M, 354, W - 2 * M, 0], line, on: true });
    }),
    make('section', 'Section', 'secHead', (ph, { top, over, fixed }) => {
      const size = 78 * k; ph('number', 'body', 13, [M, 34, wide(3), (top ? over : 132) - 34 + sit(size)], { size, bold: FB, font: F, anchor: 'b', line: 100, color: top ? 'tx1' : look.onField, on: top ? 'bg1' : look.field, prompt: '1' });
      ph('title', 'title', null, [M, top ? top + 30 : 172, wide(12), 200], { size: 78 * k, bold: D, font: 'mj', line: 82, prompt: 'The name of this part' });
      ph('text', 'body', 1, [M, 392, wide(7), 84], { size: 20, anchor: 'b', prompt: 'What the reader gets from it, in a sentence' });
      if (!band) fixed.push({ box: [M, 140, W - 2 * M, 0], line, on: true });
    }),
    make('statement', 'One statement', null, (ph) => {
      ph('title', 'title', null, [M, 50, wide(12), 312], { size: 70 * k, bold: D, font: 'mj', line: 98, name: 'Statement', prompt: 'One sentence that could stand alone on a wall' });
      ph('text', 'body', 1, [x(7), 372, wide(5), 92], { size: 18, anchor: 'b', soft: true, prompt: 'The reason, or what follows from it' });
    }),
    make('text', 'Title and text', 'obj', (ph) => {
      ph('title', 'title', null, [M, 50, wide(5), 330], { size: 46 * k, bold: D, font: 'mj', line: 88, prompt: 'The point, as a short sentence' });
      ph('body', null, 1, [x(6), 56, wide(6), 408], { size: 24, levels: body(24).map((l, i) => (i ? l : { ...l, before: 11 })), name: 'Text', prompt: 'Text. Press Tab for a list' });
    }),
    make('columns', 'Two columns', 'twoTxTwoObj', (ph, { fixed }) => {
      ph('title', 'title', null, [M, 50, wide(10), 104], { size: 38 * k, bold: D, font: 'mj', line: 88, prompt: 'What the two have to do with each other' });
      for (const [side, at, h, b] of [['left', 0, 13, 1], ['right', 6, 14, 2]]) {
        ph(`${side}Head`, 'body', h, [x(at), 176, wide(6) - (at ? 0 : 9), 58], { size: 22, bold: true, anchor: 'b', name: `${cap(side)} heading`, prompt: 'Heading' });
        ph(side, null, b, [x(at), 256, wide(6) - (at ? 24 : 33), 210], { size: 20, levels: body(20).map((l, i) => (i ? l : { ...l, before: 8 })), name: `${cap(side)} text`, prompt: 'Text. Press Tab for a list' });
        fixed.push({ box: [x(at), 243, wide(6) - (at ? 0 : 9), 0], line: line * 2 });
      }
    }),
    make('picture', 'Picture with caption', 'picTx', (ph, { over, top }) => {
      ph('title', 'title', null, [x(8), 50, wide(4), 170], { size: 40 * k, bold: D, font: 'mj', line: 88, prompt: 'What to see in it' });
      ph('caption', 'body', 2, [x(8), 236, wide(4), 228], { size: 16, anchor: 'b', soft: true, levels: [{ size: 16, before: 6, line: 104 }], prompt: 'Who or what, where, when, and whose picture it is' });
      ph('picture', 'pic', 13, look.corner && !band ? [M, 54, x(8) - 36 - M, 410] : [0, 0, x(8) - 36, top === H ? H - FOOT - 8 : over], { size: 14, soft: true, prompt: 'Picture' });
    }),
    make('full', 'Full picture', null, (ph, { top, over }) => {
      ph('title', 'title', null, [M, top + 18, wide(6) - 24, 78], { size: 36 * k, bold: D, font: 'mj', line: 88, prompt: 'One line for the picture' });
      ph('caption', 'body', 2, [x(6), top + 22, wide(6), 72], { size: 16, prompt: 'What it shows, and whose picture it is' });
      ph('picture', 'pic', 13, [0, 0, W, over], { size: 14, soft: true, prompt: 'Picture' });
    }),
    make('number', 'Big number', null, (ph, { over, top }) => {
      const size = 320 * Math.min(1.12, F === 'mn' ? 0.9 : k), floor = top === H ? 348 : over; ph('title', 'title', null, [M - size * 0.03, 20, wide(12), floor - 20 + sit(size)], { size, bold: FB, font: F, anchor: 'b', line: 100, color: 'tx1', on: 'bg1', name: 'Number', prompt: '00' });
      ph('text', 'body', 1, [M, top === H ? 372 : top + 22, wide(7), 84], { size: 26, line: 96, prompt: 'What the number counts, and since when' });
      ph('source', 'body', 13, [x(8), top === H ? 374 : top + 24, wide(4), 80], { size: 14, soft: true, prompt: 'Source and date' });
    }),
    make('table', 'Table or chart', null, (ph) => {
      ph('title', 'title', null, [M, 50, wide(11), 84], { size: 38 * k, bold: D, font: 'mj', line: 88, prompt: 'What the figures say, as a sentence' });
      ph('data', null, 14, [M, 146, wide(12), 300], { size: 18, levels: body(18), name: 'Table or chart', prompt: 'Insert a table or a chart' });
      ph('source', 'body', 13, [M, 456, wide(10), 24], { size: 12, soft: true, anchor: 'ctr', prompt: 'Source and date' });
    }),
    make('quote', 'Quote', null, (ph, { over, top }) => {
      const size = 62 * k; ph('title', 'title', null, [M, 40, wide(12), (top === H ? 372 : over - 14) - 40], { size, bold: D, font: 'mj', anchor: 'b', line: 86, levels: [{ size, left: size * 0.36, hang: size * 0.36 }], name: 'Quote', prompt: '“What was said, word for word”' });
      ph('by', 'body', 1, [M + size * 0.36, top === H ? 392 : top + 20, wide(9), 56], { size: 20, name: 'Who said it', prompt: 'Who said it, and when' });
    }),
    make('closing', 'Closing', null, (ph, { top, fixed }) => {
      ph('title', 'title', null, [M, top ? top + 32 : 130, wide(12), 200], { size: 72 * k, bold: D, font: 'mj', line: 82, prompt: 'What happens next' });
      [0, 1, 2].forEach((i) => { ph(`col${i}`, 'body', 13 + i, [x(i * 4), 380, wide(4) - 12, 118], { size: 18, levels: [{ size: 18, bold: true, line: 100 }, { size: 15, before: 4, line: 104 }], name: `Column ${i + 1}`, prompt: i === 2 ? 'Who to ask' : 'Next step' }); fixed.push({ box: [x(i * 4), 368, wide(4) - 12, 0], line: line * 2, on: true }); });
    }),
  ].map((l) => ({ ...l, text: q[l.id] }));
}

const USES = {
  title: 'First slide. The title sits above the line, the details below it.', section: 'Opens a part. Use it when a deck has more than about ten slides.', statement: 'One sentence and nothing else. Use it for what people should still know tomorrow. Mark a few words with Text Highlight Colour, once.',
  text: 'The everyday slide. The first level has no bullet; press Tab for a list. Over about sixty words, make it two slides or a document.', columns: 'Two things of equal weight: before and after, for and against. If one matters more, use Title and text.', picture: 'Click the icon to place a picture. It is cropped to fill; use Crop to move it.',
  full: 'A picture that carries the slide by itself. The words stay on our colour, so their contrast does not depend on the picture.', number: 'One figure, up to five characters. Say what it counts, and give the source.', table: 'Insert a table or a chart from the icon. New tables take the template’s own style; new charts take the theme colours in order. Colour one row or one bar, not more.',
  quote: 'Real words from a real person, with their name and leave. The first quotation mark hangs in the margin.', closing: 'What happens next, and who to ask. Better than “Thank you”.',
};

/** The deck as { name, bytes, slides }. `look` comes from settle(). */
export function pptx(look, { template = false } = {}) {
  const pack = new Package(); pack.root = 'ppt'; const PML = `${OOXML}presentationml.`, { words, title } = look, plan = layouts(look), art = { near: look.picture || still(look, 'near'), far: look.picture || still(look, 'far') };
  const guid = `{${createHash('sha1').update(`${look.id} table`).digest('hex').toUpperCase().replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12}).*$/, '$1-$2-5$3-A$4-$5')}}`;
  let nextId = 2; const id = () => nextId++, fresh = () => { nextId = 2; };
  const tree = (inner, bg = '') => `<p:cSld${bg}<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${inner}</p:spTree></p:cSld>`;
  const rect = (name, box, spec) => `<p:sp><p:nvSpPr><p:cNvPr id="${id()}" name="${esc(name)}"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>${xfrm(box)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${fill(spec)}<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p><a:endParaRPr lang="en-GB"/></a:p></p:txBody></p:sp>`;
  const rule = (f, l) => `<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id()}" name="Line"/><p:cNvCxnSpPr/><p:nvPr userDrawn="1"/></p:nvCxnSpPr><p:spPr>${xfrm(f.box)}<a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="${mm(f.line)}">${fill(f.on ? look.onField : 'tx1')}</a:ln></p:spPr></p:cxnSp>`;
  const mark = (from, { x: mx, y, h, on, size = h * 0.74 }) => {
    const dark = on !== 'bg1', logo = dark ? look.logo.dark : look.logo.light;
    if (logo) return `<p:pic><p:nvPicPr><p:cNvPr id="${id()}" name="${esc(title)} logo" descr="${esc(title)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr userDrawn="1"/></p:nvPicPr><p:blipFill>${blip(pack, from, logo)}<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm([mx, y, (h * logo.width) / logo.height, h])}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id()}" name="Name"/><p:cNvSpPr txBox="1"/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>${xfrm([mx, y - h * 0.1, wide(h > 24 ? 6 : 3), h * 1.2])}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="${Math.round(size * 100)}" b="${look.type.display.bold ? 1 : 0}">${fill(dark ? look.onField : 'tx1')}<a:latin typeface="+mj-lt"/></a:rPr><a:t>${esc(title)}</a:t></a:r></a:p></p:txBody></p:sp>`;
  };
  const field = (l) => (l.h ? `${l.full ? '' : rect(look.band?.is ? cap(look.band.is) : 'Field', [0, l.top, W, l.h], look.field)}${l.stripe ? rect('Stripe', [0, l.top - l.stripe, W, l.stripe], look.band.stripe) : ''}` : '');
  const tag = (p) => `<p:ph${p.use ? ` type="${p.use}"` : ''}${p.use === 'sldNum' || p.use === 'ftr' || p.use === 'dt' ? ' sz="quarter"' : ''}${p.idx != null ? ` idx="${p.idx}"` : ''}`;
  const slot = (p, onLayout = true) => {
    const geo = p.use === 'pic' && look.corner && p.box[0] > 0 ? `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.min(50000, Math.round((look.corner * 0.75 * 100000) / Math.min(p.box[2], p.box[3])))}"/></a:avLst></a:prstGeom>` : '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>', levels = p.levels.map((l, i) => levelXML(i + 1, l)).join('');
    const text = p.use === 'sldNum' ? '<a:p><a:fld id="{B6F15528-21DE-4FAA-801E-634DDDAF4B2B}" type="slidenum"><a:rPr lang="en-GB"/><a:t>‹#›</a:t></a:fld><a:endParaRPr lang="en-GB"/></a:p>' : p.use === 'ftr' || p.use === 'dt' ? '<a:p><a:endParaRPr lang="en-GB"/></a:p>' : [p.prompt, p.levels.length > 1 && 'Second level', p.levels.length > 2 && 'Third level'].filter(Boolean).map((t, i) => `<a:p><a:pPr lvl="${i}"/><a:r><a:rPr lang="en-GB"/><a:t>${esc(t)}</a:t></a:r></a:p>`).join('');
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id()}" name="${esc(p.name)}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr>${tag(p)}${onLayout && p.prompt ? ' hasCustomPrompt="1"' : ''}/></p:nvPr></p:nvSpPr><p:spPr>${xfrm(p.box)}${geo}${p.use === 'pic' ? fill('bg2') : ''}</p:spPr><p:txBody><a:bodyPr vert="horz" wrap="square" lIns="${p.use === 'pic' ? mm(M) : 0}" tIns="${p.use === 'pic' ? mm(M) : 0}" rIns="0" bIns="0" rtlCol="0" anchor="${p.anchor}"><a:normAutofit/></a:bodyPr><a:lstStyle>${levels}</a:lstStyle>${text}</p:txBody></p:sp>`;
  };

  /* Master: the quiet version of every slide. Layouts whose field differs draw their own. */
  const PRES = 'ppt/presentation.xml', MASTER = 'ppt/slideMasters/slideMaster1.xml', usual = plan.find((l) => l.id === 'text'), at = (i) => `ppt/slideLayouts/slideLayout${i + 1}.xml`, T = usual.list[0], B = usual.list[1];
  fresh(); const titleLevel = { ...T.levels[0], color: 'tx1' }, bodyLevels = [...B.levels, { ...B.levels[2], left: 54 }, { ...B.levels[2], left: 72 }].map((l) => ({ ...l, color: 'tx1' }));
  const masterShapes = `${field(usual)}${mark(MASTER, usual.mark)}${slot({ ...T, name: 'Title', box: [M, 50, wide(10), 84], prompt: 'Title' }, false)}${slot({ ...B, name: 'Text', use: 'body', box: [M, 146, wide(12), 318], prompt: 'Text' }, false)}${usual.list.slice(2).map((p) => slot(p, false)).join('')}`;
  const guides = `<p:extLst><p:ext uri="{27BBF7A9-308A-43DC-89C8-2F10F3537804}"><p15:sldGuideLst xmlns:p15="http://schemas.microsoft.com/office/powerpoint/2012/main">${[['horz', 50], ['horz', H - FOOT], ...[M, x(4) - GUT / 2, W / 2, x(8) - GUT / 2, W - M].map((v) => ['vert', v])].map(([dir, v], i) => `<p15:guide id="${i + 1}"${dir === 'horz' ? ' orient="horz"' : ''} pos="${Math.round(v * 8)}" userDrawn="1"><p15:clr>${ink('accent6')}</p15:clr></p15:guide>`).join('')}</p15:sldGuideLst></p:ext></p:extLst>`;
  const layoutIds = plan.map((_, i) => `<p:sldLayoutId id="${2147483649 + i}" r:id="${pack.link(MASTER, at(i), 'slideLayout')}"/>`).join('');
  pack.link(MASTER, 'ppt/theme/theme1.xml', 'theme');
  pack.add(MASTER, `${HEAD}<p:sldMaster ${NS} preserve="1">${tree(masterShapes, `><p:bg><p:bgPr>${fill('bg1')}<a:effectLst/></p:bgPr></p:bg>`)}<p:clrMap ${MAP}/><p:sldLayoutIdLst>${layoutIds}</p:sldLayoutIdLst><p:hf hdr="0" dt="0"/><p:txStyles><p:titleStyle>${levelXML(1, titleLevel)}</p:titleStyle><p:bodyStyle>${bodyLevels.map((l, i) => levelXML(i + 1, l)).join('')}</p:bodyStyle><p:otherStyle><a:defPPr><a:defRPr lang="en-GB"/></a:defPPr>${levelXML(1, { size: 16, color: 'tx1' })}</p:otherStyle></p:txStyles>${guides}</p:sldMaster>`, `${PML}slideMaster+xml`);

  /* Layouts. On a whole slide of the dark ground the colour map turns over, so that whatever people add is light too. */
  const turned = look.onField !== 'dk1' && look.field === 'dk2' ? `<p:clrMapOvr><a:overrideClrMapping ${MAP.replace('bg1="lt1"', 'bg1="dk2"').replace('tx1="dk1"', `tx1="${look.onField}"`).replace('bg2="lt2"', 'bg2="dk1"').replace('tx2="dk2"', 'tx2="lt2"').replace('hlink="hlink"', `hlink="${look.onField}"`).replace('folHlink="folHlink"', `folHlink="${look.onField}"`)}/></p:clrMapOvr>` : null, same = '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>';
  plan.forEach((l, i) => {
    fresh(); const own = l.h !== usual.h, shapes = `${own ? `${field(l)}${mark(at(i), l.mark)}` : ''}${l.fixed.map((f) => rule(f, l)).join('')}${l.list.map((p) => slot(p)).join('')}`;
    pack.link(at(i), MASTER, 'slideMaster');
    pack.add(at(i), `${HEAD}<p:sldLayout ${NS}${l.kind ? ` type="${l.kind}"` : ''} preserve="1"${own ? ' showMasterSp="0"' : ''} userDrawn="1">${tree(shapes, ` name="${esc(l.name)}">${l.full ? `<p:bg><p:bgPr>${fill(turned ? 'dk2' : look.field)}<a:effectLst/></p:bgPr></p:bg>` : ''}`)}${l.full && turned ? turned : same}</p:sldLayout>`, `${PML}slideLayout+xml`);
  });

  /* Example slides: one for each layout, and the table layout twice, once with a chart. */
  const slides = [], NOTES = 'ppt/notesMasters/notesMaster1.xml', values = (l) => { const q = l.text || {}; return { title: { title: q.title, subtitle: q.subtitle, note: q.note }, section: q, statement: { title: q.text, text: q.support }, text: { title: q.title, body: q.lines }, columns: { title: q.title, leftHead: q.left?.head, left: q.left?.lines, rightHead: q.right?.head, right: q.right?.lines }, picture: { title: q.title, caption: q.caption }, full: { title: q.title, caption: q.caption }, number: { title: q.number, text: q.text, source: q.source }, table: { title: q.title, source: q.source }, quote: { title: `“${String(q.text || '').replace(/^[“"]|[”"]$/g, '')}”`, by: q.by }, closing: { title: q.title, ...Object.fromEntries((q.lines || []).map(([a, b], i) => [`col${i}`, [a, [1, b]]])) } }[l.id]; };
  const slide = (l, layoutAt, given, middle) => {
    fresh(); const n = slides.length + 1, name = `ppt/slides/slide${n}.xml`, v = given || values(l); pack.link(name, at(layoutAt), 'slideLayout');
    const shapes = l.list.map((p) => {
      if (p.role === 'date') return '';
      if (p.use === 'pic') { const a = l.id === 'full' ? art.far : art.near; return `<p:pic><p:nvPicPr><p:cNvPr id="${id()}" name="${esc(p.name)}" descr="${esc(look.picture ? v.title : 'Drawing in the brand colours that keeps the place of a photograph')}"/><p:cNvPicPr><a:picLocks noGrp="1" noChangeAspect="1"/></p:cNvPicPr><p:nvPr>${tag(p)}/></p:nvPr></p:nvPicPr><p:blipFill>${blip(pack, name, a)}${cover(a, p.box[2], p.box[3])}<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr/></p:pic>`; }
      if (p.role === 'data') return middle(name, p);
      const text = p.use === 'sldNum' ? `<a:p><a:fld id="{B6F15528-21DE-4FAA-801E-634DDDAF4B2B}" type="slidenum"><a:rPr lang="en-GB" dirty="0"/><a:t>${n}</a:t></a:fld><a:endParaRPr lang="en-GB" dirty="0"/></a:p>` : p.use === 'ftr' ? paras(look, String(words.title.title || title).replace(/==/g, '')) : v[p.role] == null || v[p.role] === '' ? null : paras(look, v[p.role]);
      return text ? `<p:sp><p:nvSpPr><p:cNvPr id="${id()}" name="${esc(p.name)}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr>${tag(p)}/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${text}</p:txBody></p:sp>` : '';
    }).join('');
    pack.add(name, `${HEAD}<p:sld ${NS}>${tree(shapes, '>')}${l.full && turned ? turned : same}</p:sld>`, `${PML}slide+xml`);
    const note = `ppt/notesSlides/notesSlide${n}.xml`, lines = [`Layout: ${l.name}. ${USES[l.id]}`, ...(n === 1 ? ['', `About this file. ${title}.`, ...look.notes] : [])]; pack.link(name, note, 'notesSlide'); pack.link(note, name, 'slide'); pack.link(note, NOTES, 'notesMaster');
    pack.add(note, `${HEAD}<p:notes ${NS}>${tree(`<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${lines.map((t) => `<a:p>${t ? `<a:r><a:rPr lang="en-GB" dirty="0"/><a:t>${esc(t)}</a:t></a:r>` : ''}</a:p>`).join('')}</p:txBody></p:sp>`, '>')}${same}</p:notes>`, `${PML}notesSlide+xml`);
    slides.push({ name, layout: l.name, title: String(v.title || '').replace(/==/g, '') });
  };
  plan.forEach((l, i) => { if (l.id !== 'table') return slide(l, i); slide(l, i, null, (_, p) => tableFrame(look, words.table, p, guid, id())); slide(l, i, { title: words.chart.title, source: words.chart.source }, (from, p) => chartFrame(look, pack, words.chart, from, p, id())); });

  /* The rest of the package. */
  pack.add('ppt/theme/theme1.xml', theme(look), `${OOXML}theme+xml`); pack.add('ppt/theme/theme2.xml', theme(look, { shapes: false }), `${OOXML}theme+xml`);
  pack.link(NOTES, 'ppt/theme/theme2.xml', 'theme');
  pack.add(NOTES, `${HEAD}<p:notesMaster ${NS}>${tree(`<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg" idx="2"/></p:nvPr></p:nvSpPr><p:spPr>${xfrm([54, 54, 432, 243])}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln w="6350">${fill('tx1+50')}</a:ln></p:spPr></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" sz="quarter" idx="3"/></p:nvPr></p:nvSpPr><p:spPr>${xfrm([54, 324, 432, 342])}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0"/><a:lstStyle/><a:p><a:pPr lvl="0"/><a:r><a:rPr lang="en-GB"/><a:t>Notes</a:t></a:r></a:p></p:txBody></p:sp>`, `><p:bg><p:bgPr><a:noFill/><a:effectLst/></p:bgPr></p:bg>`)}<p:clrMap ${MAP}/><p:notesStyle>${levelXML(1, { size: 12, color: 'tx1', before: 4, line: 110 })}</p:notesStyle></p:notesMaster>`, `${PML}notesMaster+xml`);
  const ids = [`<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="${pack.link(PRES, MASTER, 'slideMaster')}"/></p:sldMasterIdLst>`, `<p:notesMasterIdLst><p:notesMasterId r:id="${pack.link(PRES, NOTES, 'notesMaster')}"/></p:notesMasterIdLst>`, `<p:sldIdLst>${slides.map((s, i) => `<p:sldId id="${256 + i}" r:id="${pack.link(PRES, s.name, 'slide')}"/>`).join('')}</p:sldIdLst>`];
  pack.link(PRES, 'ppt/presProps.xml', 'presProps'); pack.link(PRES, 'ppt/viewProps.xml', 'viewProps'); pack.link(PRES, 'ppt/theme/theme1.xml', 'theme'); pack.link(PRES, 'ppt/tableStyles.xml', 'tableStyles');
  pack.add(PRES, `${HEAD}<p:presentation ${NS} saveSubsetFonts="1" autoCompressPictures="0">${ids.join('')}<p:sldSz cx="${mm(W)}" cy="${mm(H)}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr><a:defRPr lang="en-GB"/></a:defPPr>${levelXML(1, { size: 16, color: 'tx1' })}</p:defaultTextStyle></p:presentation>`, `${PML}${template ? 'template' : 'presentation'}.main+xml`);
  pack.add('ppt/presProps.xml', `${HEAD}<p:presentationPr ${NS}/>`, `${PML}presProps+xml`);
  pack.add('ppt/viewProps.xml', `${HEAD}<p:viewPr ${NS}><p:normalViewPr><p:restoredLeft sz="15000"/><p:restoredTop sz="80000"/></p:normalViewPr><p:slideViewPr><p:cSldViewPr snapToGrid="0"><p:cViewPr varScale="1"><p:scale><a:sx n="100" d="100"/><a:sy n="100" d="100"/></p:scale><p:origin x="0" y="0"/></p:cViewPr></p:cSldViewPr></p:slideViewPr><p:notesTextViewPr><p:cViewPr><p:scale><a:sx n="1" d="1"/><a:sy n="1" d="1"/></p:scale><p:origin x="0" y="0"/></p:cViewPr></p:notesTextViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>`, `${PML}viewProps+xml`);
  pack.add('ppt/tableStyles.xml', tableStyles(look, guid), `${PML}tableStyles+xml`);
  pack.properties(look, { title: String(words.title.title || title).replace(/==/g, ''), about: about(look), app: 'Microsoft Office PowerPoint', main: PRES });
  return { name: `${look.id}.${template ? 'potx' : 'pptx'}`, bytes: pack.bytes(), slides };
}

/** The house table: lines between rows, a stronger one under the head, no boxes. New tables use it without asking. */
function tableStyles(look, guid) {
  const none = (s) => `<a:${s}><a:ln><a:noFill/></a:ln></a:${s}>`, ln = (s, w, c) => `<a:${s}><a:ln w="${mm(w)}" cmpd="sng">${fill(c)}</a:ln></a:${s}>`, text = (c, b) => `<a:tcTxStyle${b ? ' b="on"' : ''}><a:fontRef idx="minor"/>${ink(c)}</a:tcTxStyle>`, hair = look.line * 0.75;
  return `${HEAD}<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="${guid}"><a:tblStyle styleId="${guid}" styleName="${esc(look.title)}"><a:wholeTbl>${text('tx1')}<a:tcStyle><a:tcBdr>${none('left')}${none('right')}${none('top')}${ln('bottom', hair, look.quiet)}${ln('insideH', hair, look.quiet)}${none('insideV')}</a:tcBdr><a:fill><a:noFill/></a:fill></a:tcStyle></a:wholeTbl><a:band1H><a:tcStyle><a:tcBdr/><a:fill>${fill('bg2')}</a:fill></a:tcStyle></a:band1H><a:lastCol>${text('tx1', true)}<a:tcStyle><a:tcBdr/></a:tcStyle></a:lastCol><a:firstCol>${text('tx1', true)}<a:tcStyle><a:tcBdr/></a:tcStyle></a:firstCol><a:lastRow>${text('tx1', true)}<a:tcStyle><a:tcBdr>${ln('top', look.line * 2, 'tx1')}</a:tcBdr></a:tcStyle></a:lastRow><a:firstRow>${text('tx1', true)}<a:tcStyle><a:tcBdr>${ln('bottom', look.line * 2, 'tx1')}</a:tcBdr></a:tcStyle></a:firstRow></a:tblStyle></a:tblStyleLst>`;
}

const figures = (list) => list.every((v) => /^[\d\s.,:%+–-]+[a-z%]{0,4}$|^(none|–|-)?$/i.test(String(v)));
/** Column widths from what is in them, so that a column of figures does not take the room of a column of words. */
const shares = (rows, total) => { const n = rows[0].map((_, i) => Math.min(34, Math.max(9, ...rows.map((r) => String(r[i] ?? '').length))) + 3), sum = n.reduce((a, b) => a + b, 0), out = n.map((v) => Math.round((v / sum) * total)); out[0] += total - out.reduce((a, b) => a + b, 0); return out; };

function tableFrame(look, t, p, guid, id) {
  const all = [t.head, ...t.rows], cols = shares(all, mm(p.box[2])), high = Math.min(44, p.box[3] / all.length), right = t.head.map((_, i) => i > 0 && figures(t.rows.map((r) => r[i])));
  const cell = (v, i, r) => { const on = r - 1 === t.mark, first = i === 0, last = i === t.head.length - 1; return `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="${right[i] ? 'r' : 'l'}"/><a:r><a:rPr lang="en-GB" sz="${r ? 1800 : 1400}" dirty="0">${on ? fill(look.onAction) : ''}</a:rPr><a:t>${esc(v)}</a:t></a:r></a:p></a:txBody><a:tcPr marL="${mm(first ? 10 : 8)}" marR="${mm(last ? 10 : 8)}" marT="${mm(5)}" marB="${mm(5)}" anchor="${r ? 'ctr' : 'b'}">${on ? fill('accent2') : ''}</a:tcPr></a:tc>`; };
  if (t.mark != null && t.mark >= 0) look.pairs.push({ where: 'Table, marked row', text: look.onAction, ground: 'accent2', size: 18, bold: false });
  return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table" descr="${esc(`${t.title}: ${t.rows.length} rows; ${t.head.join(', ')}`)}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr><p:ph idx="${p.idx}"/></p:nvPr></p:nvGraphicFramePr>${xfrm([p.box[0], p.box[1], p.box[2], high * all.length], 'p')}<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"><a:tableStyleId>${guid}</a:tableStyleId></a:tblPr><a:tblGrid>${cols.map((c) => `<a:gridCol w="${c}"/>`).join('')}</a:tblGrid>${all.map((r, i) => `<a:tr h="${mm(high)}">${r.map((v, j) => cell(v, j, i)).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
}

const letter = (i) => String.fromCharCode(66 + i);
/** A native chart: quiet bars, one marked, the value at the end of each bar instead of a scale. Edit Data works, since the workbook is inside. */
function chartFrame(look, pack, c, from, p, id) {
  const CHART = 'ppt/charts/chart1.xml', BOOK = 'ppt/embeddings/Microsoft_Excel_Sheet1.xlsx', n = c.names.length, code = c.unit === '%' ? '0"%"' : c.unit === ':1' ? '0.0":1"' : c.unit ? `0.##"${c.unit}"` : 'General', one = c.series.length === 1;
  const text = (size, color, bold = 0) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${size * 100}" b="${bold}">${fill(color)}<a:latin typeface="+mn-lt"/></a:defRPr></a:pPr><a:endParaRPr lang="en-GB"/></a:p></c:txPr>`, paint2 = (spec) => `<c:spPr>${fill(spec)}<a:ln><a:noFill/></a:ln></c:spPr>`;
  const series = c.series.map((s, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>Sheet1!$${letter(i)}$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${esc(s.name)}</c:v></c:pt></c:strCache></c:strRef></c:tx>${paint2(one ? 'accent1' : ['accent1', 'accent6', 'accent3', 'accent4'][i % 4])}<c:invertIfNegative val="0"/>${one && c.mark >= 0 ? `<c:dPt><c:idx val="${c.mark}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/>${paint2('accent2')}</c:dPt>` : ''}<c:dLbls><c:numFmt formatCode="${esc(code)}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${text(18, 'tx1', 1)}<c:dLblPos val="outEnd"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:cat><c:strRef><c:f>Sheet1!$A$2:$A$${n + 1}</c:f><c:strCache><c:ptCount val="${n}"/>${c.names.map((t, j) => `<c:pt idx="${j}"><c:v>${esc(t)}</c:v></c:pt>`).join('')}</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>Sheet1!$${letter(i)}$2:$${letter(i)}$${n + 1}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${n}"/>${s.values.map((v, j) => `<c:pt idx="${j}"><c:v>${Number(v)}</c:v></c:pt>`).join('')}</c:numCache></c:numRef></c:val></c:ser>`).join('');
  const axis = (kind, a, b, inner) => `<c:${kind}><c:axId val="${a}"/><c:scaling><c:orientation val="${kind === 'catAx' ? 'maxMin' : 'minMax'}"/>${kind === 'valAx' ? '<c:min val="0"/>' : ''}</c:scaling>${inner}<c:crossAx val="${b}"/><c:crosses val="autoZero"/>`;
  pack.add(BOOK, workbook(c)); const book = pack.link(CHART, BOOK, 'package');
  pack.add(CHART, `${HEAD}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${OFFICE}"><c:date1904 val="0"/><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/><c:barChart><c:barDir val="bar"/><c:grouping val="clustered"/><c:varyColors val="0"/>${series}<c:gapWidth val="${one ? 45 : 60}"/><c:axId val="111111111"/><c:axId val="222222222"/></c:barChart>${axis('catAx', 111111111, 222222222, `<c:delete val="0"/><c:axPos val="l"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln w="${mm(look.line * 2)}">${fill('tx1')}</a:ln></c:spPr>${text(18, 'tx1')}`)}<c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>${axis('valAx', 222222222, 111111111, '<c:delete val="1"/><c:axPos val="t"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>')}<c:crossBetween val="between"/></c:valAx><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>${one ? '' : `<c:legend><c:legendPos val="t"/><c:overlay val="0"/>${text(14, 'tx1')}</c:legend>`}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${text(16, 'tx1')}<c:externalData r:id="${book}"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`, `${OOXML}drawingml.chart+xml`);
  return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Chart" descr="${esc(`${c.title}. ${c.names.map((q, i) => `${q}: ${c.series.map((s) => s.values[i]).join(' and ')}${c.unit || ''}`).join('; ')}`)}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr><p:ph idx="${p.idx}"/></p:nvPr></p:nvGraphicFramePr>${xfrm(p.box, 'p')}<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="${pack.link(from, CHART, 'chart')}"/></a:graphicData></a:graphic></p:graphicFrame>`;
}

/** The smallest workbook Excel opens: the numbers behind the chart. */
function workbook(c) {
  const S = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', pack = new Package(); pack.root = 'xl'; const SML = `${OOXML}spreadsheetml.`, text = (r, v) => `<c r="${r}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
  const rows = [`<row r="1">${text('A1', ' ')}${c.series.map((s, i) => text(`${letter(i)}1`, s.name)).join('')}</row>`, ...c.names.map((n, j) => `<row r="${j + 2}">${text(`A${j + 2}`, n)}${c.series.map((s, i) => `<c r="${letter(i)}${j + 2}"><v>${Number(s.values[j])}</v></c>`).join('')}</row>`)];
  pack.link('', 'xl/workbook.xml', 'officeDocument'); pack.add('xl/workbook.xml', `${HEAD}<workbook xmlns="${S}" xmlns:r="${OFFICE}"><sheets><sheet name="Sheet1" sheetId="1" r:id="${pack.link('xl/workbook.xml', 'xl/worksheets/sheet1.xml', 'worksheet')}"/></sheets></workbook>`, `${SML}sheet.main+xml`);
  pack.link('xl/workbook.xml', 'xl/styles.xml', 'styles'); pack.add('xl/worksheets/sheet1.xml', `${HEAD}<worksheet xmlns="${S}"><cols><col min="1" max="1" width="28" customWidth="1"/></cols><sheetData>${rows.join('')}</sheetData></worksheet>`, `${SML}worksheet+xml`);
  pack.add('xl/styles.xml', `${HEAD}<styleSheet xmlns="${S}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>`, `${SML}styles+xml`);
  return pack.bytes();
}

/* ══ 5. Word ══════════════════════════════════════════════════════════════════════════════════════════════════════ */

const TW = (pt) => Math.round(pt * 20);
const WNS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const WORD = { dk1: 'text1', tx1: 'text1', lt1: 'background1', bg1: 'background1', dk2: 'text2', tx2: 'text2', lt2: 'background2', bg2: 'background2', hlink: 'hyperlink', folHlink: 'followedHyperlink' };
/** Paper sizes and margins in points. The wide left margin is where headings hang, so the text keeps to about seventy characters. */
const PAPER = { a4: { w: 595.3, h: 841.9 }, letter: { w: 612, h: 792 } }, EDGE = 62, SIDE = 78, TOP = 86, BASE = 78;

/** The document as { name, bytes }. `look` comes from settle(). */
export function docx(look, { template = false } = {}) {
  const pack = new Package(); pack.root = 'word'; const WML = `${OOXML}wordprocessingml.`, { type, title, words, line, band } = look, q = words.doc, page = PAPER[look.paper], body = page.w - EDGE * 2 - SIDE, k = scaleOf(look);
  const DOC = 'word/document.xml', quiet = look.quietPaper, block = luminance(look.hexOf('lt1')) > 0.92 ? 'lt2' : 'lt1';
  const pair = (where, text, ground, size, bold = false) => look.pairs.push({ where: `Word, ${where}`, text, ground, size, bold });
  const at = (spec, name = 'themeColor', step = 'themeTint') => { const [slot, up = 0] = spec.split('+'); return `w:${name}="${WORD[slot] || slot}"${+up ? ` w:${step}="${Math.round(255 * (1 - up / 100)).toString(16).toUpperCase().padStart(2, '0')}"` : ''}`; };
  const colour = (spec) => `<w:color w:val="${bare(look.hexOf(spec))}" ${at(spec)}/>`, shade = (spec) => `<w:shd w:val="clear" w:color="auto" w:fill="${bare(look.hexOf(spec))}" ${at(spec, 'themeFill', 'themeFillTint')}/>`, edge = (side, pt, spec, space = 0) => `<w:${side} w:val="single" w:sz="${Math.round(pt * 8)}" w:space="${space}" w:color="${bare(look.hexOf(spec))}" ${at(spec)}/>`;
  const font = (major) => `<w:rFonts w:asciiTheme="${major ? 'major' : 'minor'}HAnsi" w:eastAsiaTheme="${major ? 'major' : 'minor'}EastAsia" w:hAnsiTheme="${major ? 'major' : 'minor'}HAnsi" w:cstheme="${major ? 'major' : 'minor'}Bidi"/>`;

  /* Styles. Only these show in the gallery; the two hundred others that Word keeps stay out of sight until used. */
  const styles = [], style = (id, name, { on = 'Normal', next = null, order = 1, major = false, size, bold = null, spec = null, before = 0, after = 0, lead = 300, left = 0, hang = 0, right = 0, keep = false, p = '', r = '', outline = null, list = null, link = '' }) => styles.push(`<w:style w:type="paragraph"${/^(Lead|Attribution)$/.test(id) ? ' w:customStyle="1"' : ''} w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="${on}"/>${next ? `<w:next w:val="${next}"/>` : ''}${link}<w:uiPriority w:val="${order}"/><w:qFormat/><w:pPr>${keep ? '<w:keepNext/><w:keepLines/>' : ''}${list ? `<w:numPr><w:numId w:val="${list}"/></w:numPr>` : ''}${p}<w:spacing w:before="${TW(before)}" w:after="${TW(after)}" w:line="${lead}" w:lineRule="auto"/><w:ind w:left="${TW(left)}" w:right="${TW(right)}"${hang ? ` w:hanging="${TW(hang)}"` : ''}/>${list ? '<w:contextualSpacing/>' : ''}${outline != null ? `<w:outlineLvl w:val="${outline}"/>` : ''}</w:pPr><w:rPr>${major ? font(true) : ''}${bold === null ? '' : bold ? '<w:b/><w:bCs/>' : '<w:b w:val="0"/><w:bCs w:val="0"/>'}${spec ? colour(spec) : ''}${size ? `<w:sz w:val="${Math.round(size * 2)}"/><w:szCs w:val="${Math.round(size * 2)}"/>` : ''}${r}</w:rPr></w:style>`);
  const D = type.display.bold, big = { major: true, bold: D, keep: true };
  // Normal stays empty and the everyday spacing sits in the defaults, or it would win over the table style and stretch every row.
  styles.push('<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:uiPriority w:val="0"/><w:qFormat/></w:style>');
  style('BodyText', 'Body Text', { order: 1, after: 8 });
  style('Title', 'Title', { ...big, next: 'Subtitle', order: 2, size: 40 * k, spec: 'dk1', lead: 204, after: 10 });
  style('Subtitle', 'Subtitle', { next: 'Lead', order: 3, size: 15, spec: 'dk1', lead: 276, after: 0 });
  style('Lead', 'Lead', { next: 'BodyText', order: 4, size: 14, spec: 'dk1', lead: 300, after: 14 });
  style('Heading1', 'heading 1', { ...big, next: 'BodyText', order: 5, size: 21 * k, spec: 'dk1', lead: 216, before: 22, after: 8, left: -SIDE, outline: 0 });
  style('Heading2', 'heading 2', { next: 'BodyText', order: 6, keep: true, bold: true, size: 13, spec: 'dk1', lead: 264, before: 16, after: 4, outline: 1 });
  style('Heading3', 'heading 3', { next: 'BodyText', order: 7, keep: true, bold: true, size: 10.5, spec: quiet, before: 12, after: 2, outline: 2 });
  style('ListBullet', 'List Bullet', { order: 8, after: 8, left: 14, hang: 14, list: 1 });
  style('ListNumber', 'List Number', { order: 9, after: 8, left: 18, hang: 18, list: 2 });
  style('Quote', 'Quote', { major: true, bold: D, next: 'Attribution', order: 10, size: 19 * k, spec: 'dk1', lead: 228, before: 16, after: 4, left: 0, keep: true, p: '' });
  style('Attribution', 'Attribution', { next: 'BodyText', order: 11, size: 9.5, spec: quiet, after: 16 });
  style('Caption', 'caption', { next: 'BodyText', order: 12, size: 9, spec: quiet, lead: 276, before: 6, after: 12 });
  style('Header', 'header', { order: 99, size: 9, spec: quiet, lead: 240, left: -SIDE, p: `<w:tabs><w:tab w:val="right" w:pos="${TW(body)}"/></w:tabs>` });
  style('Footer', 'footer', { order: 99, size: 9, spec: quiet, lead: 240, left: -SIDE, p: `<w:tabs><w:tab w:val="right" w:pos="${TW(body)}"/></w:tabs>` });
  for (const [n, size, spec, ground, bold] of [['text', 10.5, 'dk1', '#ffffff'], ['quiet text', 9, quiet, '#ffffff'], ['title', 40 * k, 'dk1', block, D], ['links', 10.5, 'hlink', '#ffffff'], ['marked words', 10.5, look.onAction, 'accent2']]) pair(n, spec, ground, Math.round(size), !!bold);
  const cellGap = `<w:tblCellMar><w:top w:w="${TW(4)}" w:type="dxa"/><w:left w:w="${TW(6)}" w:type="dxa"/><w:bottom w:w="${TW(4)}" w:type="dxa"/><w:right w:w="${TW(6)}" w:type="dxa"/></w:tblCellMar>`, TABLE = `${cap(look.id).replace(/[^A-Za-z0-9]/g, '')}Table`;
  const rest = `<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/></w:style><w:style w:type="character" w:customStyle="1" w:styleId="Marked"><w:name w:val="Marked"/><w:uiPriority w:val="13"/><w:qFormat/><w:rPr>${colour(look.onAction)}${shade('accent2')}</w:rPr></w:style><w:style w:type="character" w:styleId="Strong"><w:name w:val="Strong"/><w:uiPriority w:val="14"/><w:qFormat/><w:rPr><w:b/><w:bCs/></w:rPr></w:style><w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/><w:rPr>${colour('hlink')}<w:u w:val="single"/></w:rPr></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style><w:style w:type="numbering" w:default="1" w:styleId="NoList"><w:name w:val="No List"/><w:uiPriority w:val="99"/><w:semiHidden/></w:style><w:style w:type="table" w:customStyle="1" w:styleId="${TABLE}"><w:name w:val="${esc(title)} table"/><w:basedOn w:val="TableNormal"/><w:uiPriority w:val="15"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="0" w:line="264" w:lineRule="auto"/></w:pPr><w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblBorders>${edge('bottom', line * 0.75, quiet)}${edge('insideH', line * 0.75, quiet)}</w:tblBorders>${cellGap}</w:tblPr><w:tblStylePr w:type="firstRow"><w:rPr><w:b/><w:bCs/></w:rPr><w:tblPr/><w:tcPr><w:tcBorders>${edge('bottom', line * 2, 'dk1')}</w:tcBorders><w:vAlign w:val="bottom"/></w:tcPr></w:tblStylePr><w:tblStylePr w:type="firstCol"><w:rPr><w:b/><w:bCs/></w:rPr></w:tblStylePr></w:style>`;
  pack.add('word/styles.xml', `${HEAD}<w:styles ${WNS}><w:docDefaults><w:rPrDefault><w:rPr>${font(false)}${colour('dk1')}<w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-GB" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="${TW(8)}" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:latentStyles w:defLockedState="0" w:defUIPriority="99" w:defSemiHidden="1" w:defUnhideWhenUsed="1" w:defQFormat="0" w:count="376"/>${styles.join('')}${rest}</w:styles>`, `${WML}styles+xml`);

  /* Building blocks. */
  let pics = 0; const run = (t, r = '') => `<w:r>${r ? `<w:rPr>${r}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>`, text = (s) => String(s ?? '').split('==').map((t, i) => (t ? run(t, i % 2 ? '<w:rStyle w:val="Marked"/>' : '') : '')).join(''), p = (id, s, extra = '') => `<w:p><w:pPr><w:pStyle w:val="${id}"/>${extra}</w:pPr>${s.startsWith('<w:') ? s : text(s)}</w:p>`;
  const image = (from, art, w, h, about, crop = '') => { pics++; return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${mm(w)}" cy="${mm(h)}"/><wp:docPr id="${pics}" name="Picture ${pics}" descr="${esc(about)}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${pics}" name="Picture ${pics}" descr="${esc(about)}"/><pic:cNvPicPr><a:picLocks noChangeAspect="1"/></pic:cNvPicPr></pic:nvPicPr><pic:blipFill>${blip(pack, from, art)}${crop}<a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${mm(w)}" cy="${mm(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };
  const fieldRun = (code, shown) => `<w:fldSimple w:instr=" ${esc(code)} "><w:r><w:t>${esc(shown)}</w:t></w:r></w:fldSimple>`, tab = '<w:r><w:tab/></w:r>';

  /* The head of the first page is a table that floats at the top edge, so a longer title pushes the text down and never lies on it. */
  const strip = (h, spec, inner, rule = 'atLeast') => `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${TW(h)}" w:hRule="${rule}"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${TW(page.w + 1)}" w:type="dxa"/>${shade(spec)}</w:tcPr>${inner}</w:tc></w:tr>`, thin = '<w:p><w:pPr><w:pStyle w:val="Normal"/><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>';
  const logo = look.logo.light, name = logo ? image(DOC, logo, (30 * logo.width) / logo.height, 30, title) : `<w:r><w:rPr>${font(true)}${D ? '<w:b/>' : ''}<w:sz w:val="${Math.round(36 * k)}"/></w:rPr><w:t>${esc(title)}</w:t></w:r>`;
  const top = `<w:tbl><w:tblPr><w:tblpPr w:leftFromText="0" w:rightFromText="0" w:topFromText="0" w:bottomFromText="${TW(30)}" w:vertAnchor="page" w:horzAnchor="page" w:tblpXSpec="left" w:tblpYSpec="top"/><w:tblOverlap w:val="never"/><w:tblW w:w="${TW(page.w + 1)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="${TW(EDGE)}" w:type="dxa"/><w:right w:w="${TW(EDGE)}" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000"/></w:tblPr><w:tblGrid><w:gridCol w:w="${TW(page.w + 1)}"/></w:tblGrid>${strip(250, block, `<w:p><w:pPr><w:pStyle w:val="Normal"/><w:spacing w:before="${TW(48)}" w:after="${TW(64)}" w:line="240" w:lineRule="auto"/></w:pPr>${name}</w:p>${p('Title', q.title)}${p('Subtitle', q.subtitle, `<w:spacing w:after="${TW(22)}"/>`)}`)}${band?.stripe ? strip(6, band.stripe, thin, 'exact') : ''}${strip(band ? 20 : 8, look.field, thin, 'exact')}</w:tbl>`;
  const grid = (t) => { const all = body + SIDE, cols = shares([t.head, ...t.rows], TW(all)), right = t.head.map((_, i) => i > 0 && figures(t.rows.map((r) => r[i]))), cell = (v, i, on) => `<w:tc><w:tcPr><w:tcW w:w="${cols[i]}" w:type="dxa"/>${on ? shade('accent2') : ''}</w:tcPr><w:p><w:pPr>${right[i] ? '<w:jc w:val="right"/>' : ''}</w:pPr>${run(v, on ? colour(look.onAction) : '')}</w:p></w:tc>`; return `<w:tbl><w:tblPr><w:tblStyle w:val="${TABLE}"/><w:tblW w:w="${TW(all)}" w:type="dxa"/><w:tblInd w:w="${TW(-SIDE)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblLook w:val="00A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/><w:tblCaption w:val="${esc(t.title)}"/></w:tblPr><w:tblGrid>${cols.map((c) => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${t.head.map((v, i) => cell(v, i, false)).join('')}</w:tr>${t.rows.map((r, j) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((v, i) => cell(v, i, j === t.mark)).join('')}</w:tr>`).join('')}</w:tbl>`; };
  const art = look.picture || still(look, 'far'), ph = 150;
  const content = [top, p('Lead', q.lead), p('Heading1', q.one), ...q.body.map((t) => p('BodyText', t)), ...q.bullets.map((t) => p('ListBullet', t)), q.quote ? p('Quote', `“${String(q.quote).replace(/^[“"]|[”"]$/g, '')}”`) + p('Attribution', q.by) : '',
    p('Heading1', q.two, '<w:pageBreakBefore/><w:spacing w:before="0"/>'), ...[].concat(q.twoBody).map((t) => p('BodyText', t)), p('Caption', q.caption, '<w:keepNext/>'), grid(q.table), p('Heading2', q.three), ...q.steps.map((t) => p('ListNumber', t)), p('Heading3', q.pictureTitle), `<w:p><w:pPr><w:pStyle w:val="BodyText"/><w:keepNext/><w:spacing w:before="${TW(4)}" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>${image(DOC, art, body, ph, look.picture ? q.pictureCaption : 'Drawing in the brand colours that keeps the place of a photograph', cover(art, body, ph))}</w:p>`, p('Caption', q.pictureCaption)];
  const link = (file, kind, xml) => { pack.add(`word/${file}.xml`, `${HEAD}${xml}`, `${WML}${kind}+xml`); return pack.link(DOC, `word/${file}.xml`, kind); };
  const foot = `${p('Footer', `${run(title)}${tab}${run('Page ')}${fieldRun('PAGE', '1')}${run(' of ')}${fieldRun('NUMPAGES', '2')}`)}`;
  const refs = [['headerReference', 'first', link('header1', 'header', `<w:hdr ${WNS}><w:p><w:pPr><w:pStyle w:val="Header"/></w:pPr></w:p></w:hdr>`)], ['headerReference', 'default', link('header2', 'header', `<w:hdr ${WNS}>${p('Header', `${fieldRun('STYLEREF Title', q.title)}`)}</w:hdr>`)], ['footerReference', 'first', link('footer1', 'footer', `<w:ftr ${WNS}>${foot}</w:ftr>`)], ['footerReference', 'default', link('footer2', 'footer', `<w:ftr ${WNS}>${foot}</w:ftr>`)]];
  pack.add(DOC, `${HEAD}<w:document ${WNS}><w:body>${content.join('')}<w:sectPr>${refs.map(([tag, kind, id]) => `<w:${tag} w:type="${kind}" r:id="${id}"/>`).join('')}<w:pgSz w:w="${TW(page.w)}" w:h="${TW(page.h)}"/><w:pgMar w:top="${TW(TOP)}" w:right="${TW(EDGE)}" w:bottom="${TW(BASE)}" w:left="${TW(EDGE + SIDE)}" w:header="${TW(40)}" w:footer="${TW(36)}" w:gutter="0"/><w:titlePg/></w:sectPr></w:body></w:document>`, `${WML}${template ? 'template' : 'document'}.main+xml`);
  pack.link(DOC, 'word/styles.xml', 'styles'); pack.link(DOC, 'word/theme/theme1.xml', 'theme'); pack.add('word/theme/theme1.xml', theme(look, { shapes: false }), `${OOXML}theme+xml`);
  const step = (id, format, sign, left) => `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="hybridMultilevel"/>${[0, 1, 2].map((n) => `<w:lvl w:ilvl="${n}"><w:start w:val="1"/><w:numFmt w:val="${format}"/>${n ? '' : `<w:pStyle w:val="${format === 'bullet' ? 'ListBullet' : 'ListNumber'}"/>`}<w:lvlText w:val="${sign.replace('%1', `%${n + 1}`)}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${TW(left * (n + 1))}" w:hanging="${TW(left)}"/></w:pPr><w:rPr>${font(false)}${format === 'bullet' ? '' : '<w:b/>'}</w:rPr></w:lvl>`).join('')}</w:abstractNum>`;
  link('numbering', 'numbering', `<w:numbering ${WNS}>${step(0, 'bullet', '–', 14)}${step(1, 'decimal', '%1', 18)}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`);
  link('settings', 'settings', `<w:settings ${WNS}><w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/><w:defaultTableStyle w:val="${TABLE}"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat><w:themeFontLang w:val="en-GB"/><w:clrSchemeMapping w:bg1="light1" w:t1="dark1" w:bg2="light2" w:t2="dark2" w:accent1="accent1" w:accent2="accent2" w:accent3="accent3" w:accent4="accent4" w:accent5="accent5" w:accent6="accent6" w:hyperlink="hyperlink" w:followedHyperlink="followedHyperlink"/><w:decimalSymbol w:val="."/><w:listSeparator w:val=","/></w:settings>`);
  // altName tells Word what to use when the face is missing. PowerPoint has no such place.
  const faces = uniq([type.display, type.text]).filter((f, i, a) => a.findIndex((g) => g.face === f.face) === i); link('fontTable', 'fontTable', `<w:fonts ${WNS}>${faces.map((f) => `<w:font w:name="${esc(f.face)}">${f.standIn && f.used === 'brand' ? `<w:altName w:val="${esc(f.standIn)}"/>` : ''}<w:charset w:val="00"/><w:family w:val="${{ serif: 'roman', mono: 'modern' }[f.kind] || 'swiss'}"/><w:pitch w:val="${f.kind === 'mono' ? 'fixed' : 'variable'}"/></w:font>`).join('')}</w:fonts>`);
  pack.properties(look, { title: q.title, about: about(look), app: 'Microsoft Office Word', main: DOC });
  return { name: `${look.id}.${template ? 'dotx' : 'docx'}`, bytes: pack.bytes() };
}

/* ══ 6. Writing files ═════════════════════════════════════════════════════════════════════════════════════════════ */

/** Every pair of letter and ground the files use, checked: 4.5:1, or 3:1 from 24 pt, or 18.5 pt bold. */
export function checkPairs(look) {
  const hexAt = (s) => (s.startsWith('#') ? s : look.hexOf(s)), seen = new Map();
  for (const p of look.pairs) { const text = hexAt(p.text), ground = hexAt(p.ground), need = p.size >= 24 || (p.bold && p.size >= 18.5) ? 3 : 4.5, key = `${text}${ground}${need}`; if (!seen.has(key)) seen.set(key, { text, ground, need, ratio: Math.floor(contrast(text, ground) * 100) / 100, where: [] }); const w = seen.get(key).where; if (!w.includes(p.where)) w.push(p.where); }
  return [...seen.values()].map((p) => ({ ...p, ok: p.ratio >= p.need })).sort((a, b) => a.ratio / a.need - b.ratio / b.need);
}

/**
 * Writes the files and says what was decided. options: base (folder the logo paths start from), standIn, templates,
 * words, picture, paper, force. Returns { files, slides, theme, fonts, pairs, notes, ok }.
 */
export function writeOffice(brand, dir, options = {}) {
  if (!dir) throw fail('Say where to write: a folder.', 'EUSAGE');
  const look = settle(brand, options), made = [pptx(look), docx(look)]; if (options.templates) made.push(pptx(look, { template: true }), docx(look, { template: true }));
  const files = made.map((m) => join(dir, m.name)), there = files.filter((f) => existsSync(f)); if (there.length && !options.force) throw fail(`Already there: ${there.join(', ')}. Add --force to replace, or give another folder.`, 'EUSAGE');
  mkdirSync(dir, { recursive: true }); made.forEach((m, i) => writeFileSync(files[i], m.bytes));
  const pairs = checkPairs(look), face = (f) => ({ family: f.family, face: f.face, used: f.used, standIn: f.standIn, standInFrom: f.standInFrom, bold: f.bold, wider: f.wider && +f.wider.toFixed(2) });
  return { files: made.map((m, i) => ({ file: files[i], bytes: m.bytes.length })), slides: made[0].slides.map(({ layout, title }) => ({ layout, title })), theme: Object.values(look.slots), fonts: { headings: face(look.type.display), text: face(look.type.text) }, pairs, notes: look.notes, ok: pairs.every((p) => p.ok) };
}

/* ══ 7. Reading files ═════════════════════════════════════════════════════════════════════════════════════════════ */

const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
/** Office writes two families of namespaces, and other programs choose their own prefixes. Names come out the same for all. */
const NAMESPACES = [[/officeDocument\/(2006\/)?relationships$/, 'r'], [/wordprocessingml\/(2006\/)?main$/, 'w'], [/presentationml\/(2006\/)?main$/, 'p'], [/spreadsheetml\/(2006\/)?main$/, 'x'], [/drawingml\/(2006\/)?main$/, 'a'], [/drawingml\/(2006\/)?chart$/, 'c'], [/markup-compatibility\/2006$/, 'mc'], [/package\/2006\/relationships$/, 'rel'], [/package\/2006\/content-types$/, 'ct'], [/schemas-microsoft-com:vml$/, 'v']];
const TOKEN = /<(?:\/([^\s<>/]+)\s*>|([A-Za-z_][^\s<>/=]*)((?:\s+[^\s=<>/"']+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>|!--((?:(?!--)[\s\S])*)-->|\?(?:[^?]|\?(?!>))*\?>|!\[CDATA\[((?:(?!\]\]>)[\s\S])*)\]\]>)/y;

/**
 * Walks an XML part once and refuses what Office would call corrupted: tags that do not match, a stray & or <, an attribute
 * twice, a prefix nobody declared, two roots. handlers: open(name, attributes, path), close(name), text(string).
 */
export function scan(xml, { open, close, text } = {}) {
  const line = (at) => xml.slice(0, at).split('\n').length, bad = (what, at) => fail(`XML, line ${line(at)}: ${what}`, 'EXML');
  const plainText = (s, at) => (s.includes('&') ? s.replace(/&([^;&]{0,10}(?:;|$|(?=&))|[^;&]{0,11})/g, (all, e) => { const name = e.endsWith(';') ? e.slice(0, -1) : null; if (name && ENTITY[name]) return ENTITY[name]; const n = name && (/^#x[0-9a-f]+$/i.test(name) ? parseInt(name.slice(2), 16) : /^#\d+$/.test(name) ? Number(name.slice(1)) : -1); if (!name || !(n >= 9) || n > 0x10ffff || (n >= 0xd800 && n < 0xe000)) throw bad(`"&${e.slice(0, 10)}" is not an entity that Office knows.`, at); return String.fromCodePoint(n); }) : s);
  const stack = [], spaces = [new Map([['xml', 'xml']])], path = []; let at = xml.charCodeAt(0) === 0xfeff ? 1 : 0, roots = 0;
  const full = (name, isAttr, where) => { const cut = name.indexOf(':'), prefix = cut < 0 ? '' : name.slice(0, cut), local = cut < 0 ? name : name.slice(cut + 1); if (!prefix && isAttr) return local; const own = spaces.at(-1).get(prefix); if (own === undefined) { if (prefix) throw bad(`the prefix "${prefix}" is not declared.`, where); return local; } return own ? `${own}:${local}` : local; };
  while (at < xml.length) {
    const next = xml.indexOf('<', at), until = next < 0 ? xml.length : next;
    if (until > at) { const run = xml.slice(at, until); if (stack.length) { const said = plainText(run, at); text?.(said); } else if (run.trim()) throw bad('text outside the root element.', at); at = until; continue; }
    TOKEN.lastIndex = at; const m = TOKEN.exec(xml), after = TOKEN.lastIndex; /* a handler may start a walk of its own */ if (!m) throw bad(/^<!DOCTYPE/i.test(xml.slice(at, at + 9)) ? 'a DOCTYPE is not allowed in an Office file.' : `a broken tag: ${xml.slice(at, at + 40).replace(/\s+/g, ' ')}`, at);
    if (m[1]) { const top = stack.pop(); if (top !== m[1]) throw bad(`</${m[1]}> closes <${top || 'nothing'}>.`, at); path.pop(); close?.(full(m[1], false, at)); spaces.pop(); }
    else if (m[2]) {
      if (!stack.length && roots++) throw bad('a second root element.', at);
      const raw = new Map(); for (const [, k, q, d] of (m[3] || '').matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) { if (raw.has(k)) throw bad(`the attribute ${k} is there twice.`, at); raw.set(k, plainText(q ?? d, at)); }
      let scope = spaces.at(-1); for (const [k, v] of raw) if (k === 'xmlns' || k.startsWith('xmlns:')) { if (scope === spaces.at(-1)) scope = new Map(scope); const prefix = k.slice(6); scope.set(prefix, NAMESPACES.find(([re]) => re.test(v))?.[1] ?? prefix); }
      spaces.push(scope); const name = full(m[2], false, at), attrs = {}; for (const [k, v] of raw) if (!/^xmlns(:|$)/.test(k)) attrs[full(k, true, at)] = v;
      open?.(name, attrs, path); if (m[4]) { close?.(name); spaces.pop(); } else { stack.push(m[2]); path.push(name); }
    } else if (m[6] !== undefined) { if (!stack.length) throw bad('text outside the root element.', at); text?.(m[6]); }
    at = after;
  }
  if (stack.length) throw bad(`<${stack.at(-1)}> is never closed. The part is cut off.`, xml.length); if (!roots) throw bad('there is no element in it.', 0);
}
const decode = (b) => (b[0] === 0xff && b[1] === 0xfe ? b.subarray(2).toString('utf16le') : b[0] === 0xfe && b[1] === 0xff ? Buffer.from(b.subarray(2, b.length - (b.length % 2))).swap16().toString('utf16le') : b.toString('utf8').replace(/^\ufeff/, ''));

/** A package as Office sees it: parts by name, their types, and where each relationship leads. */
function openPackage(bytes) {
  let box; try { box = openZip(bytes); } catch (e) { if (e.code === 'EZIP') throw fail(`This is not an Office file that can be opened. ${e.message}`); throw e; }
  const names = new Map(box.names.map((n) => [n.toLowerCase(), n])), find = (n) => names.get(n.replace(/^\//, '').toLowerCase()), part = (n) => { const own = find(n); return own ? decode(box.read(own)) : null; }, kinds = new Map(), ends = new Map(), links = new Map();
  const types = part('[Content_Types].xml'); if (!types) throw fail('This is a ZIP file, but not an Office file: it has no [Content_Types].xml.');
  const walk = (name, handlers) => { const xml = part(name); if (xml === null) return false; let off = 0; try { scan(xml, { open: (n, a, p) => { if (off || n === 'mc:Fallback') { off++; return; } handlers.open?.(n, a, p); }, close: (n) => { if (off) { off--; return; } handlers.close?.(n); }, text: (t) => { if (!off) handlers.text?.(t); } }); } catch (e) { if (e.code === 'EXML') throw fail(`${name}: ${e.message}`); throw e; } return true; };
  walk('[Content_Types].xml', { open: (n, a) => { if (n === 'ct:Default') ends.set(String(a.Extension).toLowerCase(), a.ContentType); if (n === 'ct:Override') kinds.set(String(a.PartName).replace(/^\//, '').toLowerCase(), a.ContentType); } });
  const typeOf = (n) => kinds.get(n.toLowerCase()) ?? ends.get(n.split('.').pop().toLowerCase()) ?? null;
  const relsOf = (from) => { if (links.has(from)) return links.get(from); const out = [], base = from.split('/').slice(0, -1); links.set(from, out); walk(from ? from.replace(/([^/]+)$/, '_rels/$1.rels') : '_rels/.rels', { open: (n, a) => { if (n !== 'rel:Relationship') return; const outside = a.TargetMode === 'External'; let to = a.Target || ''; if (!outside) { to = to.split('#')[0]; const steps = to.startsWith('/') ? [] : [...base]; for (const s of to.split('/')) if (s === '..') steps.pop(); else if (s && s !== '.') steps.push(s); to = steps.join('/'); let own = find(to); if (!own) try { own = find(decodeURIComponent(to)); } catch { /* not an encoded name */ } out.push({ id: a.Id, type: String(a.Type).split('/').pop(), to: own || to, missing: !own }); } else out.push({ id: a.Id, type: String(a.Type).split('/').pop(), to, outside: true }); } }); return out; };
  return { names: box.names, read: box.read, find, walk, typeOf, relsOf, of: (from, type) => relsOf(from).filter((l) => l.type === type && !l.outside && !l.missing).map((l) => l.to) };
}

const SLOT_NAMES = Object.keys(SLOTS), SLOT_WORDS = { dark1: 'dk1', light1: 'lt1', dark2: 'dk2', light2: 'lt2', hyperlink: 'hlink', followedHyperlink: 'folHlink', text1: 'tx1', background1: 'bg1', text2: 'tx2', background2: 'bg2' };
const PLAIN_MAP = { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' };
/** The names an Office file uses most for a colour. Rarer ones are listed as not read. */
const NAMED = { black: '000000', white: 'ffffff', red: 'ff0000', green: '008000', blue: '0000ff', yellow: 'ffff00', cyan: '00ffff', aqua: '00ffff', magenta: 'ff00ff', fuchsia: 'ff00ff', lime: '00ff00', gray: '808080', grey: '808080', silver: 'c0c0c0', maroon: '800000', navy: '000080', olive: '808000', purple: '800080', teal: '008080', orange: 'ffa500' };
const MARKERS = { ...NAMED, green: '00ff00', darkBlue: '000080', darkCyan: '008080', darkGreen: '008000', darkMagenta: '800080', darkRed: '800000', darkYellow: '808000', darkGray: '808080', lightGray: 'c0c0c0' };
const BASIC = ['000000', 'ffffff', 'ff0000', '00ff00', '0000ff', 'ffff00', 'ff00ff', '00ffff'];
const six = (v) => (/^(?:[0-9a-f]{2})?[0-9a-f]{6}$/i.test(v || '') ? `#${v.slice(-6).toLowerCase()}` : null);
/** Lighter or darker the way Word and Excel do it: only the lightness moves. t from -1 (black) to 1 (white). Agrees with 1,053 values that Word had stored in its own templates. */
const shift = (hex, t) => { const [h, s, l] = hslOf(hex); return hexFrom([h, s, clamp(t < 0 ? l * (1 + t) : l * (1 - t) + t)]); };
const linear = { to: (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), from: (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) };
const each = (hex, fn) => `#${[1, 3, 5].map((i) => Math.round(clamp(linear.from(clamp(fn(linear.to(parseInt(hex.slice(i, i + 2), 16) / 255))))) * 255).toString(16).padStart(2, '0')).join('')}`;
/** The steps DrawingML puts on a colour. Tint and shade are mixed in linear light. Compared with what PowerPoint 16 answers for 27 cases: the same to the eye. */
const stepped = (hex, steps) => steps.reduce((c, [k, v]) => { if (k === 'tint') return each(c, (q) => q * v + 1 - v); if (k === 'shade') return each(c, (q) => q * v); const [h, s, l] = hslOf(c); return k === 'lumMod' ? hexFrom([h, s, clamp(l * v)]) : k === 'lumOff' ? hexFrom([h, s, clamp(l + v)]) : k === 'satMod' ? hexFrom([h, clamp(s * v), l]) : k === 'satOff' ? hexFrom([h, clamp(s + v), l]) : c; }, hex);

/** Gathers what is found: one entry for each colour or face, in each place, on the theme or typed in. */
function ledger() {
  const colours = new Map(), fonts = new Map(), unread = new Map();
  const add = (map, key, entry, use, count) => { const e = map.get(key) || map.set(key, { ...entry, use: [], count: 0 }).get(key); if (use && !e.use.includes(use)) e.use.push(use); e.count += count; };
  return {
    colour: (c, place, use, count = 1) => { if (c?.hex) add(colours, [c.hex, c.slot || '', place.where].join('|'), { hex: c.hex, themed: !!c.slot, ...(c.slot ? { slot: c.slot } : {}), where: place.where, in: place.in }, use, count); },
    font: (name, themed, place, use, count = 1) => { if (name) add(fonts, [name, themed || '', place.where].join('|'), { name, themed: !!themed, ...(themed ? { slot: themed } : {}), where: place.where, in: place.in }, use, count); },
    skip: (what, place) => { const list = unread.get(what) || unread.set(what, []).get(what); if (!list.includes(place.where)) list.push(place.where); },
    out: () => ({ colours: [...colours.values()], fonts: [...fonts.values()], unread: [...unread].map(([what, where]) => ({ what, where })) }),
  };
}

/** The twelve colours, the faces and the custom colours of a theme part. */
function readTheme(pack, part) {
  const t = { name: null, colours: {}, fonts: { headings: null, text: null, scripts: {} }, custom: [] }; let slot = null, face = null, custom = null;
  pack.walk(part, { open: (n, a, path) => {
    if (n === 'a:theme') t.name = a.name || null; const up = path.at(-1);
    if (up === 'a:clrScheme') slot = n.slice(2); else if (n === 'a:custClr') custom = a.name || ''; else if (n === 'a:majorFont') face = 'headings'; else if (n === 'a:minorFont') face = 'text';
    if (n === 'a:srgbClr' || n === 'a:sysClr') { const hex = six(a.val) || six(a.lastClr) || (a.val === 'window' ? '#ffffff' : a.val === 'windowText' ? '#000000' : null); if (up === 'a:custClr') t.custom.push({ name: custom, hex }); else if (slot && path.includes('a:clrScheme')) t.colours[slot] = hex; }
    if (face && n === 'a:latin') t.fonts[face] = a.typeface || null; else if (face && n === 'a:font') (t.fonts.scripts[a.script] ??= {})[face] = a.typeface;
  }, close: (n) => { if (n === 'a:majorFont' || n === 'a:minorFont') face = null; } });
  return t;
}

const COLOUR = new Set(['a:srgbClr', 'a:schemeClr', 'a:sysClr', 'a:prstClr', 'a:hslClr', 'a:scrgbClr']), PEN = new Set(['a:ln', 'a:lnL', 'a:lnR', 'a:lnT', 'a:lnB', 'a:lnTlToBr', 'a:lnBlToTr', 'a:lnRef', 'a:uLn', 'a:left', 'a:right', 'a:top', 'a:bottom', 'a:insideH', 'a:insideV']), WORDS = new Set(['a:rPr', 'a:defRPr', 'a:fontRef', 'a:buClr', 'a:tcTxStyle', 'a:highlight']), EFFECT = new Set(['a:effectLst', 'a:effectDag', 'a:effectRef', 'a:effectStyle', 'a:sp3d', 'a:scene3d']), GROUND = new Set(['p:bg', 'a:tblBg']);
const STYLE_REF = { 'a:fillRef': 'fill', 'a:lnRef': 'line', 'a:fontRef': 'text' };
/** Handlers for a part written in DrawingML. A shape's own fill beats the one its quick style names, so the beaten one is not counted. */
function drawing(book, theme, map, placeOf) {
  const slotOf = (v) => { const s = map[v] || PLAIN_MAP[v] || v; return SLOT_NAMES.includes(s) ? s : null; }, frames = []; let now = null, quiet = 0;
  const useOf = (path) => { for (let i = path.length - 1; i >= 0; i--) { const n = path[i]; if (EFFECT.has(n)) return 'effect'; if (PEN.has(n)) return 'line'; if (WORDS.has(n)) return n === 'a:highlight' ? 'highlight' : 'text'; if (GROUND.has(n)) return 'ground'; } return 'fill'; };
  const put = (c, use, ref) => { const place = placeOf(), shape = frames.at(-1); if (ref && shape) { shape.refs.push([c, use, place]); return; } if (shape) shape.own.add(use); book.colour(c, place, use); };
  return {
    open: (n, a, path) => {
      if (/:(sp|cxnSp|pic|wsp)$/.test(n)) frames.push({ own: new Set(), refs: [] });
      if (quiet || n === 'a:endParaRPr' || (STYLE_REF[n] && a.idx === '0') || n === 'a:effectRef') { quiet++; return; }
      if (n === 'a:noFill' && frames.length) frames.at(-1).own.add(useOf(path));
      if (COLOUR.has(n)) {
        const num = (k) => parseFloat(a[k]) / (/%$/.test(a[k]) ? 100 : 100000), use = useOf(path), ref = path.some((p) => STYLE_REF[p]); now = { name: n, use, ref, steps: [], slot: null, hex: null };
        if (n === 'a:schemeClr') { now.slot = a.val === 'phClr' ? null : slotOf(a.val); now.hex = now.slot && theme?.colours[now.slot]; if (a.val !== 'phClr' && !now.hex) { now.slot = null; book.skip(`theme colour "${a.val}" that the theme does not have`, placeOf()); } }
        else if (n === 'a:srgbClr') now.hex = six(a.val); else if (n === 'a:sysClr') now.hex = six(a.lastClr) || (/^window$/i.test(a.val) ? '#ffffff' : '#000000');
        else if (n === 'a:prstClr') { now.hex = six(NAMED[a.val]); if (!now.hex) book.skip(`the colour name "${a.val}"`, placeOf()); }
        else if (n === 'a:hslClr') now.hex = hexFrom([((Number(a.hue) / 21600000) % 1 + 1) % 1 || 0, clamp(num('sat')), clamp(num('lum'))]); else now.hex = `#${['r', 'g', 'b'].map((k) => Math.round(clamp(linear.from(clamp(num(k)))) * 255).toString(16).padStart(2, '0')).join('')}`;
      } else if (now && a.val !== undefined) { const v = parseFloat(a.val) / (/%$/.test(a.val) ? 100 : 100000); if (Number.isFinite(v)) now.steps.push([n.slice(2), v]); }
      else if ((n === 'a:latin' || n === 'a:ea' || n === 'a:cs') && a.typeface) { const m = /^\+(mj|mn)-(lt|ea|cs)$/.exec(a.typeface), which = m && (m[1] === 'mj' ? 'headings' : 'text'); if (!m) book.font(a.typeface, null, placeOf(), 'text'); else if (m[2] === 'lt' && theme?.fonts[which]) book.font(theme.fonts[which], which, placeOf(), 'text'); }
    },
    close: (n) => {
      if (quiet) quiet--; else if (now && n === now.name) { if (now.hex) put({ hex: stepped(now.hex, now.steps), slot: now.slot }, now.use, now.ref); now = null; }
      if (/:(sp|cxnSp|pic|wsp)$/.test(n)) { const f = frames.pop(); if (f) for (const [c, use, place] of f.refs) if (!f.own.has(use)) book.colour(c, place, use); }
    },
  };
}
const both = (...all) => ({ open: (...a) => all.forEach((h) => h?.open?.(...a)), close: (n) => all.forEach((h) => h?.close?.(n)), text: (t) => all.forEach((h) => h?.text?.(t)) });
/** Pictures and charts that hang on a part, and what is inside the charts. */
function hanging(pack, book, part, place, pictures, theme, map) {
  for (const l of pack.relsOf(part)) {
    if (l.outside || l.missing) { if (l.type === 'image') book.skip(l.outside ? 'a linked picture that is not in the file' : `the picture ${l.to}, which is missing`, place); continue; }
    if ((pack.typeOf(l.to) || '').startsWith('image/')) { const w = pictures.get(l.to) || pictures.set(l.to, []).get(l.to); if (!w.includes(place.where)) w.push(place.where); }
    else if (l.type === 'chart' || l.type === 'diagramData') { const own = { ...place, where: `${place.where}, ${l.type === 'chart' ? 'chart' : 'SmartArt'}` }; pack.walk(l.to, drawing(book, theme, map, () => own)); hanging(pack, book, l.to, own, pictures, theme, map); }
    else if (l.type === 'chartEx') book.skip('a chart of the newer kind', place);
  }
}

function readDeck(pack, main, book, pictures) {
  const slides = [], themes = new Map(), themeOf = (part) => { const t = pack.of(part, 'theme')[0]; if (!t) return null; if (!themes.has(t)) themes.set(t, readTheme(pack, t)); return themes.get(t); }, mapOf = (part) => { let m = null; pack.walk(part, { open: (n, a) => { if (n === 'p:clrMap' || n === 'a:overrideClrMapping') m = a; } }); return m; };
  const order = []; pack.walk(main, { open: (n, a) => { if (n === 'p:sldId') order.push(['slide', a['r:id']]); if (n === 'p:sldMasterId') order.push(['master', a['r:id']]); } });
  const target = (id) => pack.relsOf(main).find((l) => l.id === id && !l.missing)?.to, masters = order.filter(([k]) => k === 'master').map(([, id]) => target(id)).filter(Boolean), first = masters[0] ? themeOf(masters[0]) : null;
  const layoutsOf = new Map(); for (const m of masters) for (const l of pack.of(m, 'slideLayout')) layoutsOf.set(l, m);
  const visit = (part, place, theme, map) => { pack.walk(part, drawing(book, theme, map, () => place)); hanging(pack, book, part, place, pictures, theme, map); };
  const maps = new Map(masters.map((m) => [m, mapOf(m) || PLAIN_MAP]));
  order.filter(([k]) => k === 'slide').forEach(([, id], i) => {
    const place = { where: `slide ${i + 1}`, in: 'content' }, part = target(id); if (!part) { book.skip('a slide that is missing from the file', place); return; }
    const layout = pack.of(part, 'slideLayout')[0], master = layoutsOf.get(layout) || masters[0], theme = master ? themeOf(master) : first; slides.push(part); visit(part, place, theme, mapOf(part) || (layout && mapOf(layout)) || maps.get(master) || PLAIN_MAP);
  });
  for (const [layout, master] of layoutsOf) { let name = null; pack.walk(layout, { open: (n, a) => { if (n === 'p:cSld') name = a.name; } }); visit(layout, { where: `layout "${name || basename(layout, '.xml')}"`, in: 'template' }, themeOf(master), mapOf(layout) || maps.get(master)); }
  masters.forEach((m, i) => visit(m, { where: masters.length > 1 ? `master ${i + 1}` : 'master', in: 'template' }, themeOf(m), maps.get(m)));
  for (const part of pack.of(main, 'tableStyles')) { let name = ''; const at = () => ({ where: `table style "${name}"`, in: 'template' }), d = drawing(book, first, maps.get(masters[0]) || PLAIN_MAP, at); pack.walk(part, both({ open: (n, a) => { if (n === 'a:tblStyle') name = a.styleName || ''; } }, d)); }
  return { theme: first, count: { slides: slides.length, layouts: layoutsOf.size, masters: masters.length } };
}

const SIDES = new Set(['w:top', 'w:bottom', 'w:left', 'w:right', 'w:start', 'w:end', 'w:insideH', 'w:insideV', 'w:between', 'w:bar', 'w:tl2br', 'w:tr2bl', 'w:bdr']);
function readDocument(pack, main, book, pictures) {
  const themePart = pack.of(main, 'theme')[0], theme = themePart ? readTheme(pack, themePart) : null, one = (type) => pack.of(main, type)[0], map = { ...PLAIN_MAP };
  if (one('settings')) pack.walk(one('settings'), { open: (n, a) => { if (n === 'w:clrSchemeMapping') for (const [k, to] of [['bg1', 'w:bg1'], ['tx1', 'w:t1'], ['bg2', 'w:bg2'], ['tx2', 'w:t2']]) if (SLOT_WORDS[a[to]]) map[k] = SLOT_WORDS[a[to]]; } });
  const headings = new Set(), names = new Map();
  /** Colours and faces as Word writes them, sent to `place()`. */
  const words = (place, { faces = true } = {}) => {
    const colour = (use, value, name, tint, shade) => { const slot = name && (map[SLOT_WORDS[name] || name] || SLOT_WORDS[name] || name); if (name && name !== 'none') { const base = theme?.colours[slot]; if (!base) { book.skip(`theme colour "${name}" that the theme does not have`, place()); return; } const t = tint ? parseInt(tint, 16) / 255 : 1, s = shade ? parseInt(shade, 16) / 255 : 1; book.colour({ hex: s < 1 ? shift(base, s - 1) : t < 1 ? shift(base, 1 - t) : base, slot }, place(), use); } else if (six(value)) book.colour({ hex: six(value) }, place(), use); };
    return { open: (n, a) => {
      const v = (k) => a[`w:${k}`];
      if (n === 'w:color') colour('text', v('val'), v('themeColor'), v('themeTint'), v('themeShade'));
      else if (n === 'w:shd') { colour('ground', v('fill'), v('themeFill'), v('themeFillTint'), v('themeFillShade')); if (v('val') && !/^(clear|nil)$/.test(v('val'))) colour('ground', v('color'), v('themeColor'), v('themeTint'), v('themeShade')); }
      else if (n === 'w:highlight') { if (MARKERS[v('val')]) book.colour({ hex: `#${MARKERS[v('val')]}` }, place(), 'highlight'); }
      else if (SIDES.has(n) || n === 'w:u') { if (v('val') && !/^(nil|none)$/.test(v('val'))) colour('line', v('color'), v('themeColor'), v('themeTint'), v('themeShade')); }
      else if (n === 'w:background') colour('ground', v('color'), v('themeColor'), v('themeTint'), v('themeShade'));
      else if (n === 'w:rFonts' && faces) { const seen = new Set(); for (const k of ['ascii', 'hAnsi', 'eastAsia', 'cs']) { const themed = v(k === 'cs' ? 'cstheme' : `${k}Theme`), which = themed && (/^major/.test(themed) ? 'headings' : 'text'); if (which) { if ((k === 'ascii' || k === 'hAnsi') && theme?.fonts[which] && !seen.has(which)) { seen.add(which); book.font(theme.fonts[which], which, place(), 'text'); } } else if (v(k) && !seen.has(v(k))) { seen.add(v(k)); book.font(v(k), null, place(), 'text'); } } }
      else if (n.startsWith('v:')) for (const [k, use] of [['fillcolor', 'fill'], ['strokecolor', 'line']]) { const m = /^\s*(#[0-9a-f]{6}|#[0-9a-f]{3}|[a-z]+)/i.exec(a[k] || ''); if (m) { const hex = m[1][0] === '#' ? toHex(parse(m[1])) : six(NAMED[m[1].toLowerCase()]); if (hex) book.colour({ hex }, place(), use); } }
    } };
  };
  if (one('styles')) {
    let name = null, id = null; const place = () => ({ where: name ? `style "${name}"` : 'the defaults of the document', in: 'template' });
    pack.walk(one('styles'), both({ open: (n, a) => { if (n === 'w:style') { id = a['w:styleId']; name = id; } else if (n === 'w:name' && id) { name = cap(a['w:val']); names.set(id, name); if (/^(heading \d|title)$/i.test(name)) headings.add(id); } else if (n === 'w:outlineLvl' && id && Number(a['w:val']) < 9) headings.add(id); }, close: (n) => { if (n === 'w:style') { name = null; id = null; } } }, words(place)));
  }
  /* In the text a place is the heading above it. A paragraph waits until its end, because a heading names its own place. */
  let above = null; const paragraphs = [], held = []; const waiting = () => paragraphs.at(-1)?.place || { where: above ? `under "${above}"` : 'before the first heading', in: 'content' };
  const seen = { colour: (...a) => held.push(['colour', a]), font: (...a) => held.push(['font', a]), skip: (...a) => held.push(['skip', a]) }, real = { ...book };
  const outline = { open: (n, a) => { if (n === 'w:p') paragraphs.push({ place: { where: '', in: 'content' }, text: '', heading: false }); else if (n === 'w:pStyle' && paragraphs.length) paragraphs.at(-1).heading = headings.has(a['w:val']); }, text: (t) => { if (paragraphs.length) paragraphs.at(-1).text += t; }, close: (n) => { if (n === 'w:p') { const p = paragraphs.pop(), said = p.text.replace(/\s+/g, ' ').trim(); if (p.heading && said) above = said.length > 60 ? `${said.slice(0, 57).trim()}…` : said; Object.assign(p.place, { where: p.heading && said ? `heading "${above}"` : above ? `under "${above}"` : 'before the first heading' }); } } };
  Object.assign(book, seen); const text = both({ open: outline.open, text: outline.text }, words(waiting), drawing(book, theme, map, waiting), { close: outline.close });
  try { pack.walk(main, text); } finally { Object.assign(book, real); } for (const [kind, a] of held) book[kind](...a);
  hanging(pack, book, main, { where: 'the text', in: 'content' }, pictures, theme, map);
  for (const [type, where] of [['header', 'header'], ['footer', 'footer'], ['footnotes', 'footnotes'], ['endnotes', 'endnotes'], ['numbering', 'the list formats']]) for (const part of pack.of(main, type)) { const place = { where, in: /note/.test(type) ? 'content' : 'template' }; pack.walk(part, both(words(() => place, { faces: type !== 'numbering' }), drawing(book, theme, map, () => place))); hanging(pack, book, part, place, pictures, theme, map); }
  return { theme, count: { styles: names.size } };
}

const SHEET_ORDER = ['lt1', 'dk1', 'lt2', 'dk2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'];
function readWorkbook(pack, main, book, pictures) {
  const themePart = pack.of(main, 'theme')[0], theme = themePart ? readTheme(pack, themePart) : null, sheets = [], own = [];
  pack.walk(main, { open: (n, a) => { if (n === 'x:sheet') sheets.push({ name: a.name, to: pack.relsOf(main).find((l) => l.id === a['r:id'] && !l.missing)?.to }); } });
  const colour = (a, place) => { const t = parseFloat(a.tint) || 0; if (a.theme !== undefined) { const slot = SHEET_ORDER[Number(a.theme)], hex = theme?.colours[slot]; if (!hex) { book.skip(`theme colour ${a.theme} that the theme does not have`, place); return null; } return { hex: t ? shift(hex, t) : hex, slot }; } if (six(a.rgb)) return { hex: t ? shift(six(a.rgb), t) : six(a.rgb) }; if (a.indexed !== undefined) { const i = Number(a.indexed), v = own[i] || (i < 16 ? BASIC[i % 8] : null); if (v) return { hex: six(v) }; if (i < 64) book.skip(`colour ${i} of the old palette`, place); } return null; };
  const fonts = [], fills = [], borders = [], formats = [], styles = pack.of(main, 'styles')[0], anywhere = { where: 'cell formats', in: 'template' }, rules = { where: 'conditional formats', in: 'template' };
  if (styles) {
    pack.walk(styles, { open: (n, a, path) => { if (n === 'x:rgbColor' && path.at(-1) === 'x:indexedColors') own.push(a.rgb); } }); let font = null;
    pack.walk(styles, { open: (n, a, path) => {
      const up = path.at(-1), list = path[1];
      if (list === 'x:dxfs') { if (/^x:(color|fgColor|bgColor)$/.test(n)) book.colour(colour(a, rules), rules, /Color$/.test(n) ? 'ground' : up === 'x:font' ? 'text' : 'line'); return; }
      if (list === 'x:fonts') { if (n === 'x:font') fonts.push((font = {})); else if (n === 'x:color') font.colour = colour(a, anywhere); else if (n === 'x:name') font.name = a.val; else if (n === 'x:scheme') font.scheme = a.val; }
      else if (list === 'x:fills') { if (n === 'x:fill') fills.push([]); else if (n === 'x:patternFill') fills.at(-1).kind = a.patternType; else if (n === 'x:fgColor' || (n === 'x:bgColor' && !['solid', 'none', undefined].includes(fills.at(-1).kind)) || up === 'x:stop') { if (fills.at(-1).kind !== 'none') fills.at(-1).push(colour(a, anywhere)); } }
      else if (list === 'x:borders') { if (n === 'x:border') borders.push([]); else if (n === 'x:color') borders.at(-1).push(colour(a, anywhere)); }
      else if (list === 'x:cellXfs' && n === 'x:xf') formats.push({ font: Number(a.fontId) || 0, fill: Number(a.fillId) || 0, border: Number(a.borderId) || 0 });
    } });
  }
  const face = (f, place, count) => { if (!f?.name) return; const which = f.scheme === 'major' ? 'headings' : f.scheme === 'minor' ? 'text' : null; book.font(which ? theme?.fonts[which] || f.name : f.name, which, place, 'text', count); };
  for (const s of sheets) {
    const place = { where: `sheet "${s.name}"`, in: 'content' }; if (!s.to) { book.skip('a sheet that is missing from the file', place); continue; }
    const used = new Map(); pack.walk(s.to, { open: (n, a) => { if (n === 'x:c') { const k = Number(a.s) || 0; used.set(k, (used.get(k) || 0) + 1); } else if (n === 'x:tabColor') book.colour(colour(a, place), place, 'tab'); } });
    for (const [k, count] of used) { const f = formats[k]; if (!f) continue; const font = fonts[f.font]; if (font?.colour) book.colour(font.colour, place, 'text', count); face(font, place, count); for (const c of fills[f.fill] || []) book.colour(c, place, 'ground', count); for (const c of borders[f.border] || []) book.colour(c, place, 'line', count); }
    hanging(pack, book, s.to, place, pictures, theme, PLAIN_MAP);
    for (const d of pack.of(s.to, 'drawing')) { pack.walk(d, drawing(book, theme, PLAIN_MAP, () => place)); hanging(pack, book, d, place, pictures, theme, PLAIN_MAP); }
  }
  for (const part of pack.of(main, 'sharedStrings')) { const place = { where: 'words inside cells', in: 'content' }; let run = null; pack.walk(part, { open: (n, a) => { if (n === 'x:rPr') run = {}; else if (run && n === 'x:color') book.colour(colour(a, place), place, 'text'); else if (run && n === 'x:rFont') run.name = a.val; else if (run && n === 'x:scheme') run.scheme = a.val; }, close: (n) => { if (n === 'x:rPr') { face(run, place, 1); run = null; } } }); }
  return { theme, count: { sheets: sheets.length } };
}

const KINDS = [[/presentationml\.(presentation|slideshow)\.main|ms-powerpoint\.(presentation|slideshow)\.macro/i, 'pptx', readDeck], [/presentationml\.template\.main|ms-powerpoint\.template\.macro/i, 'potx', readDeck], [/wordprocessingml\.document\.main|ms-word\.document\.macro/i, 'docx', readDocument], [/wordprocessingml\.template\.main|ms-word\.template\.macro/i, 'dotx', readDocument], [/spreadsheetml\.(sheet|template)\.main|ms-excel\.(sheet|template)\.macro/i, 'xlsx', readWorkbook]];

/**
 * What an Office file is coloured and set with. Takes a path or the bytes. Returns { kind, theme, colours, fonts, pictures, unread, onTheme, count }.
 * Each colour is { hex, themed, where, in, use, count } and, on the theme, its slot; each font { name, themed, where, in, use, count }.
 * `where` is a slide, a heading, a style or a sheet; `in` says whether that is content or template. A typed-in colour that is all but a theme
 * colour carries `near`. Text that takes everything from its layout or style is not listed, because nothing is set on it. Notes and comments are not read.
 */
export function readOffice(source) {
  if (typeof source === 'string' && !existsSync(source)) throw fail(`No file "${source}".`, 'EUSAGE');
  const bytes = typeof source === 'string' ? readFileSync(source) : Buffer.from(source.buffer ?? source, source.byteOffset, source.byteLength);
  if (bytes.length > 8 && bytes.readUInt32BE(0) === 0xd0cf11e0) throw fail('This is an old .doc, .ppt or .xls, or it has a password. Open it in Office, save it as .docx, .pptx or .xlsx without a password, then read that.');
  const pack = openPackage(bytes), main = pack.of('', 'officeDocument')[0]; if (!main) throw fail('This is not a Word, PowerPoint or Excel file: nothing in it says where the document is.');
  const [, kind, read] = KINDS.find(([re]) => re.test(pack.typeOf(main) || '')) || []; if (!read) throw fail(`This kind of Office file is not read (${pack.typeOf(main) || 'no type given'}). Give a .pptx, .potx, .docx, .dotx or .xlsx.`);
  const book = ledger(), found = new Map(), { theme, count } = read(pack, main, book, found), out = book.out(), slots = Object.entries(theme?.colours || {}).filter(([, hex]) => hex);
  for (const c of out.colours) if (!c.themed) { const [slot, hex, d] = slots.map(([s, h]) => [s, h, difference(h, c.hex)]).sort((a, b) => a[2] - b[2])[0] || []; if (d <= 5) c.near = { slot, hex, same: d < 0.5 }; }
  const share = (list) => { const own = list.filter((e) => e.in === 'content'), all = own.reduce((n, e) => n + e.count, 0); return all ? own.filter((e) => e.themed).reduce((n, e) => n + e.count, 0) / all : null; };
  return { kind, theme, colours: out.colours, fonts: out.fonts, pictures: [...found].map(([name, where]) => ({ name, bytes: pack.read(name), where })), unread: out.unread, onTheme: { colours: share(out.colours), fonts: share(out.fonts) }, count };
}

/* ══ 8. Command line ══════════════════════════════════════════════════════════════════════════════════════════════ */

const some = (list, n = 6) => (list.length > n ? `${list.slice(0, n).join(', ')} and ${list.length - n} more` : list.join(', '));
const many = (n, one) => `${n} ${one}${n === 1 ? '' : one.endsWith('y') ? '' : 's'}`;
/** The reading in words: typed-in values first, because they are the work. */
export function told(name, r) {
  const what = { pptx: 'PowerPoint', potx: 'PowerPoint template', docx: 'Word', dotx: 'Word template', xlsx: 'Excel' }[r.kind], t = r.theme, group = (list, key) => { const m = new Map(); for (const e of list) { const g = m.get(e[key]) || m.set(e[key], { key: e[key], near: e.near, use: [], where: [], count: 0 }).get(e[key]); g.count += e.count; g.use = uniq([...g.use, ...e.use]); g.where.push(e.where); } return [...m.values()].sort((a, b) => b.count - a.count); };
  const typed = group(r.colours.filter((c) => !c.themed), 'hex'), faces = group(r.fonts.filter((f) => !f.themed), 'name'), pc = (v) => `${Math.floor(v * 100)}%`, count = Object.entries(r.count).filter(([, n]) => n).map(([k, n]) => `${n} ${n === 1 ? k.slice(0, -1) : k}`).join(', ');
  const lines = [`${name}: ${what}, ${count}`, t ? `  theme      ${t.name || 'without a name'}. Headings in ${t.fonts.headings || 'nothing named'}, text in ${t.fonts.text || 'nothing named'}` : '  theme      none', ...(t ? [`             ${Object.entries(t.colours).map(([k, v]) => `${k} ${v}`).join('  ').replace(/((?:\S+ \S+ {2}){5}\S+ \S+) {2}/g, '$1\n             ')}`] : [])];
  lines.push(typed.length || faces.length ? `  by hand    ${[typed.length && many(typed.length, 'colour'), faces.length && many(faces.length, 'typeface')].filter(Boolean).join(' and ')}` : '  by hand    nothing: every colour and face that is set comes from the theme');
  for (const c of typed) lines.push(`             ${c.key}  ${c.use.join(', ')}, ${c.count} ×: ${some(c.where)}${c.near ? `. ${c.near.same ? `The same as ${c.near.slot}, but it will not follow the theme` : `Close to ${c.near.slot} ${c.near.hex}`}` : ''}`);
  for (const f of faces) lines.push(`             ${f.key}, ${f.count} ×: ${some(f.where)}`);
  if (typed.length || faces.length) lines.push(`  on theme   ${[r.onTheme.colours != null && `${pc(r.onTheme.colours)} of the colours`, r.onTheme.fonts != null && `${pc(r.onTheme.fonts)} of the faces`].filter(Boolean).join(' and ') || 'nothing'} set in the content`);
  if (r.pictures.length) lines.push(`  pictures   ${r.pictures.length}: colours inside pictures are not read`); for (const u of r.unread) lines.push(`  not read   ${u.what}: ${some(u.where)}`);
  return lines.join('\n');
}
function wrote(r) {
  const face = (f) => `${f.face}${f.used === 'brand' && f.standIn ? ` (stand-in: ${f.standIn})` : ''}`, bad = r.pairs.filter((p) => !p.ok);
  return [...r.files.map((f) => `${f.file}  ${Math.round(f.bytes / 1024)} KB`), '', `  ${r.slides.length} example slides, ${uniq(r.slides.map((s) => s.layout)).length} layouts. Headings in ${face(r.fonts.headings)}, text in ${face(r.fonts.text)}.`, '', ...r.theme.map((s) => `  ${s.slot.padEnd(9)}${s.hex}  ${s.derived ? 'made here: ' : ''}${s.from}. For ${s.for}`), '', ...(bad.length ? bad.map((p) => `  Cannot be read: ${p.text} on ${p.ground} is ${p.ratio}:1 and needs ${p.need}:1 (${some(p.where, 3)}). Change one of the two in the brand file.`) : [`  All ${r.pairs.length} pairs of text and ground can be read. The closest is ${r.pairs[0].ratio}:1 where ${r.pairs[0].need}:1 is needed.`]), ...r.notes.map((n) => `  ${n}`)].join('\n');
}

function main(argv) {
  const has = (k) => { const i = argv.indexOf(`--${k}`); if (i < 0) return false; argv.splice(i, 1); return true; }, take = (k) => { const i = argv.indexOf(`--${k}`); if (i < 0) return null; const v = argv[i + 1]; if (v === undefined || v.startsWith('--')) throw fail(`--${k} needs a value.`, 'EUSAGE'); argv.splice(i, 2); return v; };
  if (!argv.length || has('help')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(7, 16).map((l) => l.replace(/^ \* ?/, '')).join('\n')); return argv.length ? 0 : 2; }
  const json = has('json'), force = has('force'), standInWanted = has('stand-in'), templates = has('templates'), out = take('out'), wordsFile = take('words'), picture = take('picture'), paper = take('paper') || 'a4', stray = argv.find((a) => a.startsWith('--')); if (stray) throw fail(`Unknown option ${stray}. Run office.mjs without anything to see them all.`, 'EUSAGE');
  const [command, file, more] = argv, data = (path, what) => { if (!existsSync(path)) throw fail(`No file "${path}".`, 'EUSAGE'); try { return JSON.parse(readFileSync(path, 'utf8').replace(/^\ufeff/, '')); } catch (e) { throw fail(`${what} "${path}" is not valid JSON: ${e.message}`, 'EUSAGE'); } };
  if (!['read', 'write'].includes(command)) throw fail(`"${command}" is not a command. There are two: write and read.`, 'EUSAGE'); if (more) throw fail(`One file at a time. "${more}" is one too many; put quotation marks around a path with spaces.`, 'EUSAGE');
  if (command === 'read') { if (!file) throw fail('read needs a .pptx, .potx, .docx, .dotx or .xlsx file.', 'EUSAGE'); const r = readOffice(file); console.log(json ? JSON.stringify({ file, ...r, pictures: r.pictures.map(({ bytes, ...p }) => ({ ...p, size: bytes.length, sha1: createHash('sha1').update(bytes).digest('hex') })) }, null, 2) : told(basename(file), r)); return 0; }
  if (!file) throw fail('write needs a brand.json file.', 'EUSAGE'); if (!out) throw fail('write needs --out with a folder.', 'EUSAGE'); if (!/^(a4|letter)$/i.test(paper)) throw fail('--paper is a4 or letter.', 'EUSAGE');
  const r = writeOffice(data(file, 'The brand file'), out, { base: dirname(resolve(file)), standIn: standInWanted, templates, words: wordsFile && data(wordsFile, 'The words file'), picture, paper, force }); console.log(json ? JSON.stringify(r, null, 2) : wrote(r)); return r.ok ? 0 : 1;
}

const BUSY = new Set(['EBUSY', 'EPERM', 'EACCES']);
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch (e) { console.error(BUSY.has(e.code) ? `"${e.path}" cannot be opened or written. If it is open in Office, close it there and run this again.` : e.message); process.exitCode = ['EUSAGE', 'EBRAND'].includes(e.code) ? 2 : 3; }
}
