/**
 * second-nature · brand/check.mjs
 *
 * Reads a brand file and says what is wrong with it, with no browser.
 *
 *   checkFile(loaded, { now, model, uses })   { findings, counts, derived, brand }
 *   LEVELS                                    fail: measured and certain. look: a person decides. not read: we could not tell
 *
 * There is no score. One unreadable button among twenty passes is still an unreadable button.
 * A finding is { level, id, field, line, say, fix }.
 */
import { resolve } from 'node:path';
import { contrast, difference } from '../../assets/color.js';
import { BACKGROUNDS, HEX, ORIENTATIONS, RTL, SCRIPT_NAMES, USES, VARIANTS, closest, complete, daysBetween, ended, isDate, isDay, languagesOf, live, NOT_ROLES, pairs, scriptOf, strangers, today } from './file.mjs';
import { LIMITS, estimate, gapOf, reachOf } from './ink.mjs';
import { identify, leastHeight, readMark, thin } from './marks.mjs';

export const LEVELS = ['fail', 'look', 'not read'];
const REQUIRED = [['names', 'the name, one per language: [{ "en": "Name" }]'], ['logos', 'at least one logo: [{ "id": "main", "file": "logo.svg" }]'], ['colors', 'two colours or more: { "ink": "#1b1b1f", "red": "#c8102e" }'], ['type', 'one font: { "fonts": [{ "family": "…" }] }']];
const ROLE_SAY = { page: 'the page', surface: 'a raised surface', text: 'words', quiet: 'small print', link: 'links', action: 'a button', action_edge: 'the edge of a button', focus: 'the focus ring', danger: 'a warning', brand: 'the brand colour' };
const THREAD_LINE = 1.5; // mm, the thinnest line for thread and cut vinyl (references/logo, grade D)
const say = (k) => ROLE_SAY[k] || (k.startsWith('on_') ? `the label on ${ROLE_SAY[k.slice(3)] || k.slice(3)}` : k.replace(/_/g, ' '));
const wordIn = (text, w) => new RegExp(`(^|[^\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu').test(text);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function checkFile({ raw, dir = '.', lines = {} }, { now = today(), model = null, uses = null } = {}) {
  const found = [], brand = complete(raw), ink = model || estimate(), warned = new Set();
  const line = (f) => { for (let p = f; p; p = p.includes('.') ? p.slice(0, p.lastIndexOf('.')) : '') if (lines[p]) return lines[p]; return null; };
  const add = (level, id, field, text, fix = '') => found.push({ level, id, field, line: line(field), say: text, fix });

  // 1. The shape of the file
  for (const [f, what] of REQUIRED) { const v = raw[f] ?? (f === 'names' ? raw.name : undefined); if (!v || (Array.isArray(v) ? !v.length : typeof v === 'object' && !Object.keys(v).length)) add('fail', 'required', f, `"${f}" is missing: ${what}.`); }
  if (raw.colors && Object.keys(raw.colors).length === 1) add('fail', 'required', 'colors', 'There is one colour. Two are the least: one to write with and one to be known by.');
  if (/[\\/]\.well-known[\\/]?$/.test(dir)) add('look', 'address', 'id', 'This file stands at /.well-known/brand.json, which belongs to another format (AdCP).', 'Keep it in the repository and publish the adcp.brand.json that build writes.');
  if (raw.type && !brand.type.fonts.length) add('fail', 'required', 'type.fonts', '"type" names no font: { "fonts": [{ "family": "…" }] }.');
  for (const f of ['owner', 'updated']) if (!raw[f]) add('look', 'required', f, f === 'owner' ? 'Nobody owns this file. Name a role, not a person: { "role": "Head of brand", "contact": "…" }.' : 'There is no date on this file ("updated"), so nobody can tell whether they hold the current one.');
  for (const s of strangers(raw)) { if (s.wrong) add('fail', 'kind', s.path, `${s.path} should be ${s.wrong}.`); else add('look', 'unknown', s.path, `${s.path} is not a field of this format, so nothing reads it${s.near ? `. Did you mean "${s.near}"?` : '.'}`, s.near ? '' : 'Start a name of your own with x- to keep it without this line.'); }
  for (const g of brand.guesses) add('look', 'guess', g.field || 'guesses', `${g.field} is a guess: ${g.why || 'nobody has confirmed it'}.`, 'Confirm it with somebody who knows, then delete it from "guesses".');

  // 2. Colours, every pair in every theme
  for (const [k, v] of Object.entries(raw.colors || {})) { const h = typeof v === 'string' ? v : v?.hex; if (!HEX.test(h || '')) add('fail', 'colour', `colors.${k}`, `${k} is "${h ?? ''}", which is not a colour written as #rrggbb.`); }
  if (raw.themes && !raw.themes.light) add('fail', 'required', 'themes.light', 'There are themes but no "light" one. It is the one every other is measured against.');
  const wide = Object.fromEntries(Object.entries(raw.themes || {}).filter(([, t]) => t && typeof t === 'object'));
  for (const [name, t] of Object.entries(wide)) {
    const at = `themes.${name}`; if (t.extends && !wide[t.extends] && !['light', 'dark', 'contrast', 'contrast_dark'].includes(t.extends)) add('fail', 'reference', `${at}.extends`, `The ${name} theme extends "${t.extends}", which is not in the file.`);
    { const seen = [name]; for (let p = t.extends; p && wide[p]; p = wide[p].extends) { if (seen.includes(p)) { add('fail', 'reference', `${at}.extends`, `The ${name} theme extends itself: ${[...seen, p].join(' → ')}.`); break; } seen.push(p); } }
    for (const [k, v] of Object.entries(t)) if (!NOT_ROLES.has(k) && typeof v === 'string' && !HEX.test(v) && !raw.colors?.[v]) { const near = closest(v, Object.keys(raw.colors || {})); add('fail', 'reference', `${at}.${k}`, `${say(k)} in the ${name} theme is "${v}", which is not in "colors"${near ? `. Did you mean "${near}"?` : '.'}`); }
    if (t.may) for (const k of Object.keys(t).filter((x) => !NOT_ROLES.has(x))) if (!t.may.includes(k)) add('fail', 'may', `${at}.${k}`, `The ${name} theme may change ${t.may.join(', ')}, and it changes ${k} too.`, 'Add it to "may" on purpose, or take it out.');
    if (t.region && !(brand.regions || []).some((r) => r.id === t.region)) add('fail', 'reference', `${at}.region`, `The ${name} theme belongs to the region "${t.region}", which is not in "regions".`);
  }
  // A role whose colour cannot be read was filled in by us, so its pairs say nothing about the file
  const all = [], sound = (v) => HEX.test(v) || HEX.test((typeof raw.colors?.[v] === 'string' ? raw.colors[v] : raw.colors?.[v]?.hex) || ''), lost = new Set(Object.values(raw.themes || {}).flatMap((t) => Object.entries(t || {}).filter(([k, v]) => !NOT_ROLES.has(k) && typeof v === 'string' && !sound(v)).map(([k]) => k)));
  if (lost.size) add('not read', 'contrast', 'themes', `The pairs with ${[...lost].map(say).join(' and ')} were not measured, because the colour cannot be read.`);
  for (const t of Object.values(brand.themes)) for (const p of pairs(t)) {
    all.push({ theme: t.name, ...p }); if (p.ok || lost.has(p.fg) || lost.has(p.bg)) continue;
    const own = t.own.includes(p.fg) || t.own.includes(p.bg), key = `${p.fgHex}${p.bgHex}${p.need}${t.more ? 'c' : ''}`; if (warned.has(key) && !own) continue; warned.add(key);
    add('fail', 'contrast', t.own.includes(p.fg) || !t.own.includes(p.bg) ? `themes.${t.name}.${p.fg}` : `themes.${t.name}.${p.bg}`, `${t.name}: ${say(p.fg)} ${p.fgHex} on ${say(p.bg)} ${p.bgHex} is ${p.ratio}:1, and ${p.shape ? 'the edge of a control' : t.more ? 'words in high contrast' : 'words'} need ${p.need}:1.`, p.shape && p.fg === 'action' ? 'Give it an edge ("action_edge") or move the colour.' : '');
  }
  for (const [k, c] of Object.entries(brand.colors)) for (const [q, d] of Object.entries(brand.colors)) if (k < q) { const e = difference(c.hex, d.hex); if (e > 0 && e < 2) add('look', 'twins', `colors.${q}`, `${k} ${c.hex} and ${q} ${d.hex} cannot be told apart (${e.toFixed(1)}, and 2 is just visible). One of them is drift.`); }

  // 3. Shares of the page
  const share = Object.entries(raw.share || {}); for (const [k, v] of share) { if (!brand.colors[k]) add('fail', 'reference', `share.${k}`, `"share" names ${k}, which is not in "colors".`); if (!Array.isArray(v) || v.length !== 2 || v.some((x) => typeof x !== 'number' || x < 0 || x > 1) || v[0] > v[1]) add('fail', 'share', `share.${k}`, `The share of ${k} should be the least and the most, as [0.05, 0.3].`); }
  if (share.length && share.every(([, v]) => Array.isArray(v) && v.length === 2)) { const low = share.reduce((a, [, v]) => a + v[0], 0), high = share.reduce((a, [, v]) => a + v[1], 0); if (low > 1.0001) add('fail', 'share', 'share', `The least shares add up to ${Math.round(low * 100)}% of the page.`); else if (high < 0.9) add('look', 'share', 'share', `The largest shares add up to ${Math.round(high * 100)}%, so some of the page has no colour named for it.`); }

  // 4. Dates
  const dated = [...Object.entries(wide).map(([k, t]) => [`themes.${k}`, `the ${k} theme`, t]), ...(raw.exceptions || []).map((e, i) => [`exceptions.${i}`, `the exception "${e.what}"`, e]), ...(raw.architecture?.members || []).map((m, i) => [`architecture.members.${i}`, m.name || m.id, m]), ...(raw.rebrand?.phases || []).map((p, i) => [`rebrand.phases.${i}`, `the phase "${p.id}"`, p]), ...(raw.trademarks || []).map((m, i) => [`trademarks.${i}`, `the right to ${m.mark}`, m])];
  for (const [at, what, e] of dated) {
    let sound = true; for (const k of ['from', 'until']) if (e[k] !== undefined && !(e.every === 'year' ? isDay(e[k]) : isDate(e[k]))) { sound = false; add('fail', 'date', `${at}.${k}`, `"${e[k]}" is not a day in the calendar.`, e.every === 'year' ? 'Yearly dates are written month-day, as "12-01".' : 'Write year-month-day, as "2027-01-06".'); }
    if (e.every !== undefined && e.every !== 'year') add('fail', 'date', `${at}.every`, `"every" can only be "year", not "${e.every}".`);
    if (!sound) continue; if (e.from && e.until && e.every !== 'year' && e.from > e.until) { add('fail', 'date', `${at}.until`, `${what} ends (${e.until}) before it begins (${e.from}).`); continue; }
    const phase = at.startsWith('rebrand'); if (ended(e, now)) add(phase ? 'look' : 'fail', 'ended', `${at}.until`, phase ? `${what} was to be finished by ${e.until}. Is it?` : `${what} ended on ${e.until} and is still in the file.`, phase ? '' : 'Take it out, or give it a new date and a reason.');
    else if (e.until && e.every !== 'year' && daysBetween(now, e.until) <= 30 && live(e, now)) add('look', 'ending', `${at}.until`, `${what} ends in ${plural(daysBetween(now, e.until), 'day')}, on ${e.until}.`);
  }
  (raw.exceptions || []).forEach((e, i) => { if (!e.until) add('fail', 'open-ended', `exceptions.${i}`, `The exception "${e.what}" has no end date ("until"), so it is not an exception any more: it is the rule.`); if (!e.why) add('look', 'reason', `exceptions.${i}`, `The exception "${e.what}" gives no reason ("why").`); });
  if (raw.updated && !isDate(raw.updated)) add('fail', 'date', 'updated', `"${raw.updated}" is not a day written as year-month-day.`);

  // 5. Which brands there are
  const arch = raw.architecture; if (arch) {
    if (arch.kind && !['master', 'sub_brand', 'endorsed', 'independent'].includes(arch.kind)) add('fail', 'kind', 'architecture.kind', `"${arch.kind}" is not a kind of brand here. Use master, sub_brand, endorsed or independent.`);
    if (arch.kind && arch.kind !== 'master' && !arch.why) add('look', 'reason', 'architecture.kind', `The structure is "${arch.kind}" and gives no reason ("why"). One corporate brand went with higher firm value than mixed naming among 113 US firms (Rao, Agarwal and Dahlhoff 2004, a correlation), so any other choice should say why.`);
    (arch.members || []).forEach((m, i) => { if (m.kind === 'endorsed' && !m.until) add('fail', 'open-ended', `architecture.members.${i}`, `${m.name || m.id} is endorsed and has no end date ("until"). Keep it for good and call it independent, or say when it is absorbed.`); if (m.kind === 'endorsed' && !m.line) add('look', 'reason', `architecture.members.${i}`, `${m.name || m.id} is endorsed and has no line ("line": "part of …").`); });
  }

  // 6. Logos
  const marks = brand.logos.map((l, i) => { const at = `logos.${i}`; if (!l.file) { add('fail', 'logo-file', at, `The logo "${l.id}" names no file.`); return { l, i }; } const got = readMark(resolve(dir, l.file)); if (got.missing) add('fail', 'logo-file', `${at}.file`, `There is no file ${l.file}.`); else if (got.unread) add('not read', 'logo-file', `${at}.file`, `${l.file} could not be read: ${got.unread}`); else if (got.bitmap) add('not read', 'logo-file', `${at}.file`, `${l.file} is not an SVG, so its colours, thinnest line and likeness to the old marks were not checked.`); return { l, i, ...got }; });
  marks.forEach(({ l, i, layers, fills }) => {
    const at = `logos.${i}`; for (const [k, ok] of [['variant', VARIANTS], ['orientation', ORIENTATIONS], ['background', BACKGROUNDS]]) if (l[k] && !ok.includes(l[k])) add('fail', 'kind', `${at}.${k}`, `"${l[k]}" is not a ${k} here. Use ${ok.join(', ')}.`);
    if (!l.minimum) add('look', 'minimum', at, `The logo "${l.id}" has no smallest size ("minimum": { "px": 24, "mm": 8 }, its height).`); if (!layers) return;
    if (l.background && l.background !== 'transparent-bg') { const theme = brand.themes[l.background === 'dark-bg' ? 'dark' : 'light'], grounds = [theme.roles.page.hex], bad = grounds.flatMap((g) => fills.filter((f) => contrast(f, g) < 3).map((f) => ({ f, g, r: Math.floor(contrast(f, g) * 100) / 100 }))); if (bad.length) add(fills.every((f) => bad.some((b) => b.f === f)) ? 'fail' : 'look', 'logo-ground', at, `The logo "${l.id}" is for ${l.background === 'dark-bg' ? 'dark' : 'light'} grounds, and ${bad[0].f} reaches ${bad[0].r}:1 on ${bad[0].g}. Every part of a mark needs 3:1.`); }
    const inks = new Set(fills).size; if (l.inks === 1 && inks > 1) add('fail', 'one-ink', at, `The logo "${l.id}" says one ink and has ${inks} colours.`);
    if ((l.slots || []).some((x) => /embroider|thread|vinyl|engrav|stamp/.test(x)) && l.minimum?.mm) { const t = thin(layers, THREAD_LINE / l.minimum.mm); if (t.line >= 0.03 || t.gap >= 0.03) { const least = leastHeight(layers, THREAD_LINE); add('look', 'thread', `${at}.minimum.mm`, `At ${l.minimum.mm} mm high, ${t.line >= t.gap ? 'lines' : 'gaps'} of "${l.id}" are thinner than ${THREAD_LINE} mm, about what thread and cut vinyl can hold (grade D).`, least ? `Make it at least ${least} mm high, or draw it thicker.` : 'Draw it thicker.'); } }
  });
  { const many = marks.filter((m) => m.fills && new Set(m.fills).size > 1); if (many.length && !brand.logos.some((l) => l.inks === 1) && !marks.some((m) => m.fills?.length === 1)) add('look', 'one-ink', 'logos', 'Every logo here needs two colours or more, so there is nothing to stamp, engrave or sew.', 'Draw a version for one ink and mark it "inks": 1.'); }
  { const taken = {}; brand.logos.forEach((l, i) => (l.slots || []).forEach((s) => { const k = `${s}|${l.background || ''}|${l.script || ''}`; if (taken[k]) add('look', 'slot', `logos.${i}.slots`, `Two logos claim the slot "${s}" on the same ground: "${taken[k]}" and "${l.id}". People will pick either.`); else taken[k] = l.id; })); }

  // 7. Type: licence, scripts, stand-ins
  const names = brand.type.fonts.map((f) => f.family), need = uses || brand.type.uses, scripts = [...new Set(languagesOf(brand).map((l) => { const s = scriptOf(l); if (!s) add('fail', 'language', 'languages', `"${l}" is not a language code.`); return s; }).filter(Boolean))];
  for (const [role, family] of Object.entries(raw.type?.roles || {})) if (!names.includes(family)) add('fail', 'reference', `type.roles.${role}`, `The ${role} role uses "${family}", which is not in "fonts"${closest(family, names) ? `. Did you mean "${closest(family, names)}"?` : ', so nobody can tell its licence or its stand-in.'}`);
  for (const u of need) if (!USES.includes(u)) add('look', 'unknown', 'type.uses', `"${u}" is not a use this knows: ${USES.join(', ')}.`);
  brand.type.fonts.forEach((f, i) => {
    const at = `type.fonts.${i}`, licence = f.licence; if (!licence) { add('look', 'licence', at, `${f.family} has no licence entry, so nobody can tell where it may be used.`, '"licence": { "name": "…", "web": true, "office": false }'); return; }
    for (const u of need.filter((x) => USES.includes(x))) { if (licence[u] === undefined) add('fail', 'licence', `${at}.licence`, `The licence of ${f.family} says nothing about "${u}", and the file says the brand is used there.`, 'Read the licence, then write true or false.'); else if (licence[u] === false && !f.instead?.[u]) add('fail', 'licence', `${at}.instead`, `${f.family} may not be used for "${u}", and no stand-in is named.`, `"instead": { "${u}": "…" }`); }
    if (licence.checked && isDate(licence.checked) && daysBetween(licence.checked, now) > 365) add('look', 'licence', `${at}.licence.checked`, `The licence of ${f.family} was last read ${plural(Math.floor(daysBetween(licence.checked, now) / 30), 'month')} ago.`);
  });
  for (const s of scripts) for (const family of [...new Set(['display', 'text', 'data'].map((r) => brand.type.roles[r]))]) { const i = names.indexOf(family), f = brand.type.fonts[i]; if (!f || (f.scripts || ['Latn']).includes(s) || f.instead?.[s]) continue; add('fail', 'script', `type.fonts.${i}`, `The brand is written in ${SCRIPT_NAMES[s] || s} (${languagesOf(brand).filter((l) => scriptOf(l) === s).join(', ')}) and ${family} has no letters for it and no stand-in.`, `"instead": { "${s}": "…" }`); }
  if (scripts.some((s) => RTL.has(s)) && brand.logos.length && !brand.logos.some((l) => RTL.has(l.script))) add('look', 'script', 'logos', `The brand is written from right to left too, and no logo is drawn for ${SCRIPT_NAMES[scripts.find((s) => RTL.has(s))]} ("script": "Arab"). Never mirror the logo: move it to the other side.`);

  // 8. Ink
  const printed = Object.entries(brand.colors), unproofed = printed.filter(([, c]) => c.cmyk && !c.proofed);
  for (const [k, c] of printed) {
    if (c.cmyk && !(Array.isArray(c.cmyk) && c.cmyk.length === 4 && c.cmyk.every((v) => v >= 0 && v <= 100))) { add('fail', 'ink', `colors.${k}.cmyk`, `The CMYK of ${k} should be four numbers from 0 to 100.`); continue; }
    if (c.cmyk && c.cmyk.reduce((a, v) => a + v, 0) > LIMITS.ink) add('look', 'ink', `colors.${k}.cmyk`, `${k} asks for ${c.cmyk.reduce((a, v) => a + v, 0)}% ink. Most coated papers take ${LIMITS.ink}%: ask the printer.`);
    const best = reachOf(c.hex, ink); if (best.de > LIMITS.differs && !c.spot) add('look', 'ink', `colors.${k}`, `${k} ${c.hex} ${best.de > LIMITS.spot ? 'needs a spot ink' : 'will look different in print'}: the nearest four inks come is ${best.de} away (ΔE00; over ${LIMITS.differs} is plainly another colour).`);
    else if (c.cmyk) { const gap = gapOf(c.hex, c.cmyk, ink); if (gap > best.de + (ink.estimated ? 12 : 6)) add('look', 'ink', `colors.${k}.cmyk`, `The CMYK given for ${k} is ${gap} away from ${c.hex}, and ${best.cmyk.join(' ')} comes within ${best.de}. Is it for another paper?`); }
  }
  if (unproofed.length) add('look', 'proof', 'colors', `${plural(unproofed.length, 'CMYK value')} (${unproofed.map(([k]) => k).join(', ')}) ${unproofed.length === 1 ? 'has' : 'have'} not been compared with a printed sample.`, 'Print one, judge it in daylight, then set "proofed": true.');

  // 9. Words: the file keeps its own rules
  const v = raw.voice || {}, banned = v.prohibited_terms || []; (v.traits || []).forEach((t, i) => { for (const w of banned) if (t.yes && wordIn(t.yes, w)) add('fail', 'words', `voice.traits.${i}.yes`, `The example of how to write uses "${w}", which the file bans.`); for (const p of v.terms || []) for (const w of p.not || []) if (t.yes && wordIn(t.yes, w)) add('fail', 'words', `voice.traits.${i}.yes`, `The example of how to write says "${w}" where the file says "${p.use}".`); if (!t.yes || !t.no) add('look', 'words', `voice.traits.${i}`, `"${t.is}" has no pair of examples ("yes", "no"). A trait without them means something else to every writer.`); });
  for (const [k, s] of [['idea.is', raw.idea?.is], ...(raw.rules || []).map((r, i) => [`rules.${i}`, r])]) for (const w of banned) if (s && wordIn(s, w)) add('fail', 'words', k, `${k} uses "${w}", which the file bans.`);
  if (v.casing && !['sentence', 'title', 'upper', 'lower'].includes(v.casing)) add('fail', 'kind', 'voice.casing', `"casing" is sentence, title, upper or lower, not "${v.casing}".`);

  // 10. The move from the old brand
  const re = raw.rebrand; if (re) {
    if (!re.why) add('fail', 'reason', 'rebrand', 'The rebrand does not say what changed in the business ("why").', 'If nothing did, refresh the drawing and keep the name.');
    if (!re.from) add('fail', 'required', 'rebrand', 'The rebrand does not say what is being left behind ("from": names, logos, colors), so no old thing can be found.');
    if (re.from && !re.old_ends) add('fail', 'open-ended', 'rebrand', 'There is no day on which the old brand stops ("old_ends"). Two brands with no end date are two brands.');
    if (re.old_ends && !isDate(re.old_ends)) add('fail', 'date', 'rebrand.old_ends', `"${re.old_ends}" is not a day written as year-month-day.`);
    if (isDate(re.old_ends)) { const over = (re.phases || []).filter((p) => isDate(p.from) && p.from > re.old_ends), late = (re.phases || []).filter((p) => isDate(p.until) && p.until > re.old_ends); for (const p of over) add('fail', 'date', 'rebrand.phases', `The phase "${p.id}" begins (${p.from}) after the old brand has ended (${re.old_ends}).`); for (const p of late) add('look', 'date', 'rebrand.phases', `The phase "${p.id}" runs to ${p.until}, after the old brand is meant to have ended (${re.old_ends}).`); if (now > re.old_ends) add('look', 'ended', 'rebrand.old_ends', `The old brand ended on ${re.old_ends}. From now on every old mark that a scan finds is a fail.`); }
    if (!re.phases?.length) add('look', 'required', 'rebrand', 'There are no phases, so everybody will switch when they like. The order that works: inside, screens, whatever misleads if it stays old, print on reorder, signs and vehicles on their own cycle.');
    (re.keep || []).forEach((k, i) => { if (typeof k.fame !== 'number' && typeof k.uniqueness !== 'number' && !k.guess) add('fail', 'evidence', `rebrand.keep.${i}`, `"${k.asset}" is kept with no number behind it.`, 'Give fame, uniqueness and how many people were asked, or write "guess": true.'); else if (k.guess) add('look', 'evidence', `rebrand.keep.${i}`, `"${k.asset}" is kept on a guess. Of five kinds of asset tested with over 26,000 people, 15% were truly owned, and of colours 4% (Ipsos and JKR 2023).`); else if (k.n !== undefined && k.n < 100) add('look', 'evidence', `rebrand.keep.${i}`, `"${k.asset}" rests on ${k.n} people. That is a hint, not a number (convention).`); for (const f of ['fame', 'uniqueness']) if (typeof k[f] === 'number' && (k[f] < 0 || k[f] > 1)) add('fail', 'evidence', `rebrand.keep.${i}.${f}`, `${f} is a share from 0 to 1, not ${k[f]}.`); });
    if (!re.keep) add('look', 'evidence', 'rebrand', 'Nothing is listed under "keep". Which parts of the old brand do buyers know it by? Ask them before you drop any.');
    const old = (re.from?.logos || []).map((f, i) => { const got = readMark(resolve(dir, f)); if (got.missing) add('fail', 'logo-file', `rebrand.from.logos.${i}`, `There is no file ${f}, so the old mark cannot be looked for.`); else if (got.unread) add('not read', 'logo-file', `rebrand.from.logos.${i}`, `${f} could not be read: ${got.unread}`); return { file: f, ...got }; });
    for (const m of marks) for (const o of old) { if (!m.hash || !o.hash) continue; const same = m.hash === o.hash, like = !same && m.layers && o.layers ? identify(m, [{ ...o, id: o.file }])[0].score : 0; if (same || like > 0.985) add('fail', 'retired', `logos.${m.i}`, `The logo "${m.l.id}" is the retired mark ${o.file}${same ? ', the same file' : ''}.`); else if (like > 0.9) add('look', 'retired', `logos.${m.i}`, `The logo "${m.l.id}" is very like the retired ${o.file} (${Math.round(like * 100)}%). A scan may not tell them apart.`); }
    for (const [i, h] of (re.from?.colors || []).entries()) { if (!HEX.test(h)) { add('fail', 'colour', `rebrand.from.colors.${i}`, `"${h}" is not a colour written as #rrggbb.`); continue; } for (const [k, c] of printed) { const d = difference(h, c.hex); if (d < 2) add('look', 'retired', `colors.${k}`, `${k} ${c.hex} is also a colour of the old brand (${h}), so a scan cannot tell old from new by it.`); } }
    for (const n of re.from?.names || []) if (Object.values(brand.names[0] || {}).some((x) => x.toLowerCase() === n.toLowerCase())) add('look', 'retired', 'rebrand.from.names', `"${n}" is both the old name and the new one.`);
    (re.places || []).forEach((p, i) => { if (p.phase && !(re.phases || []).some((x) => x.id === p.phase)) add('fail', 'reference', `rebrand.places.${i}.phase`, `"${p.place}" switches in the phase "${p.phase}", which is not in "phases".`); if (!p.owner) add('look', 'reason', `rebrand.places.${i}`, `Nobody owns "${p.place}".`); });
  }
  for (const k of raw.customer_theme?.may || []) if (/focus|danger|text|size/.test(k)) add('look', 'customer', 'customer_theme.may', `Customers may change "${k}". One of them will choose a value that hides it.`);
  const counts = Object.fromEntries(LEVELS.map((l) => [l, found.filter((f) => f.level === l).length])); found.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  return { findings: found, counts, derived: brand.derived, brand, pairs: all, marks, ink: ink.name, now };
}
