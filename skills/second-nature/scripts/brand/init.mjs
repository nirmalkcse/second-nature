/**
 * second-nature · brand/init.mjs
 *
 * A first brand file, from a few answers or from a page that is already there. Whatever was worked out and not told is
 * written down as a guess, with the reason, so that nobody mistakes it for a decision.
 *
 *   starter({ name, colors, fonts, logos, uses, url })   the file from answers
 *   fromFacts(facts, given)                        the file from what page.mjs saw, and the drawings to save beside it
 *   colourName(hex)                                a plain name: "dark blue", "red", "light grey"
 */
import { contrast, difference, parse } from '../../assets/color.js';

const GENERIC = /^(serif|sans-serif|monospace|system-ui|ui-[\w-]+|-apple-system|BlinkMacSystemFont|cursive|fantasy)$/i;
export function colourName(hex) {
  const { l, c, h } = parse(hex); if (l > 0.985) return 'white'; if (l < 0.13) return 'black'; const tone = l > 0.86 ? 'light ' : l < 0.4 ? 'dark ' : ''; if (c < 0.022) return l > 0.95 ? 'paper' : l < 0.3 ? 'ink' : `${tone}grey`;
  const hue = [[12, 'pink'], [38, 'red'], [68, 'orange'], [112, 'yellow'], [158, 'green'], [205, 'teal'], [272, 'blue'], [318, 'violet'], [352, 'pink'], [361, 'red']].find(([to]) => h < to)[1]; return `${tone}${hue === 'orange' && l < 0.55 ? 'brown' : hue}`;
}
const key = (name, taken) => { const k = name.trim().normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'colour'; let out = k, i = 2; while (out in taken) out = `${k}_${i++}`; return out; };

export function starter({ name, colors = [], fonts = [], logos = [], uses = null, url = null, date } = {}) {
  const guesses = [], out = { $schema: 'second-nature/brand-1', id: String(name || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'brand', version: '0.1.0', updated: date, names: name ? [{ en: name }] : [], ...(url ? { url } : {}), owner: { role: '', contact: '' }, idea: { is: '' }, logos: logos.map((l, i) => ({ id: i ? `logo_${i + 1}` : 'main', file: l })), colors: {} };
  for (const c of colors) { const [n, hex] = c.includes('=') ? c.split('=') : [null, c]; const k = key(n || colourName(hex), out.colors); out.colors[k] = { hex: hex.toLowerCase() }; if (!n) guesses.push({ field: `colors.${k}`, why: `The name "${k}" was made from the value. Give it the name people use` }); }
  out.type = { fonts: fonts.map((f) => ({ family: f })), ...(uses ? { uses } : {}) }; if (!fonts.length) guesses.push({ field: 'type', why: 'No font was given' }); if (name) guesses.push({ field: 'names', why: 'Taken as English. Say otherwise with another language code' });
  return { file: { ...out, guesses }, save: {} };
}

export function fromFacts(facts, { name = null, date, url = null } = {}) {
  const guesses = [], guess = (field, why) => guesses.push({ field, why }), save = {}, ours = facts.colours.filter((c) => !c.partner && !c.code && !c.brand && c.alpha > 0.5), sum = (use) => { const m = new Map(); for (const c of ours.filter((x) => x.use === use)) m.set(c.hex, (m.get(c.hex) || 0) + (use === 'line' ? c.n : c.size || c.n)); return [...m].sort((a, b) => b[1] - a[1]); };
  const grounds = sum('ground'), inks = sum('words'), page = grounds.find(([h]) => parse(h).l > 0.55 || grounds.length === 1)?.[0] || '#ffffff', text = inks.find(([h]) => contrast(h, page) >= 4.5)?.[0] || '#111111', colors = {}, roles = {}, put = (hex, want) => { const had = Object.keys(colors).find((k) => difference(colors[k].hex, hex) < 0.5); if (had) return had; const k = key(want || colourName(hex), colors); colors[k] = { hex }; return k; };
  roles.page = put(page); guess('themes.light.page', 'The colour behind most of the page'); roles.text = put(text); guess('themes.light.text', 'The colour of most letters');
  const vivid = [...grounds.map(([h, n]) => [h, n]), ...sum('line'), ...sum('gradient'), ...inks].map(([h]) => h).filter((h, i, all) => all.indexOf(h) === i && parse(h).c > 0.05).sort((a, b) => parse(b).c - parse(a).c), button = ours.filter((c) => c.use === 'ground' && c.where.some((w) => /button|btn|cta/i.test(w.path)) && contrast(c.hex, page) >= 1.4).sort((a, b) => b.n - a.n)[0]?.hex, brand = button && parse(button).c > 0.05 ? button : vivid[0];
  if (brand) { roles.brand = put(brand); guess('themes.light.brand', button === brand ? 'The colour of the buttons' : 'The strongest colour on the page. A page can be loud in a colour that is not the brand’s'); } if (button) { roles.action = put(button); guess('themes.light.action', 'The colour of the buttons'); }
  for (const h of vivid.slice(0, 5)) { const had = Object.keys(colors).length, k = put(h); if (Object.keys(colors).length > had) guess(`colors.${k}`, 'Used on the page. It may be a status, a chart or somebody else’s'); }
  const type = facts.type.filter((t) => !t.code && !t.partner && t.script === 'Latn').sort((a, b) => b.chars - a.chars), families = [...new Set(type.map((t) => t.asked).filter((f) => !GENERIC.test(f)))].slice(0, 3), body = families[0], big = type.find((t) => t.asked !== body && !GENERIC.test(t.asked) && t.where.some((w) => /\bh[1-3]\b/.test(w.path)))?.asked; const fonts = families.map((family) => { const t = type.find((x) => x.asked === family); if (t.drawn !== family) guess('type.fonts', `${family} was asked for and ${t.drawn || 'something else'} was drawn. It may not be the brand’s font on other machines either`); const rest = [...new Set(t.list.slice(1).filter((f) => !/^(ui-|-apple-system|BlinkMac)/i.test(f)))].slice(0, 5); return { family, ...(rest.length ? { instead: { web: rest } } : {}) }; }); if (body) guess('type.roles', 'From the headings and the text of one page');
  // A mark: a drawing in the link to the front page, or one that calls itself a logo
  const marks = facts.marks.filter((m) => !m.partner && (m.home || m.hint) && m.kind !== 'background').sort((a, b) => (b.home ? 2 : 0) + (b.markup ? 1 : 0) - (a.home ? 2 : 0) - (a.markup ? 1 : 0)), logos = []; for (const m of marks) { if (!m.markup) continue; if (Object.values(save).includes(m.markup)) continue; const id = m.kind === 'icon' ? 'icon' : logos.length ? `logo_${logos.length + 1}` : 'main'; if (logos.some((l) => l.id === id)) continue; const file = `logo/${id}.svg`; save[file] = m.markup; logos.push({ id, file, ...(m.kind === 'icon' ? { variant: 'icon', slots: ['favicon'] } : {}) }); if (logos.length === 3) break; } if (logos.length) guess('logos', 'Drawings that stand where a logo stands. Put the real files in their place'); const bitmap = marks.find((m) => !m.markup && m.src); if (!logos.length && bitmap) guess('logos', `The logo on the page is a picture (${bitmap.src}). Ask for the drawing, as SVG`);
  const said = facts.said.find((s) => s.path === 'the name for shared links')?.text || facts.marks.find((m) => m.home && m.says)?.says || String(facts.title || '').split(/\s+[|\u2013\u2014:-]\s+|:\s/)[0], title = name || said || 'Unnamed'; if (!name) guess('names', 'From the title of the page'); const lang = String(facts.lang || 'en').split('-')[0]; if (!facts.lang) guess('languages', 'The page does not say its language');
  return { file: { $schema: 'second-nature/brand-1', id: key(title, {}), version: '0.1.0', updated: date, names: [{ [lang]: title }], ...(url ? { url } : {}), owner: { role: '', contact: '' }, idea: { is: '' }, logos, colors, themes: { light: roles }, type: { ...(big ? { roles: { display: big, text: body } } : {}), fonts }, guesses }, save };
}
