/**
 * second-nature · brand/theme.mjs
 *
 * A customer's colour inside somebody else's product, made safe without telling them it is a different colour.
 *
 *   customerTheme(hex, { brand, name })   { themes: { light, dark }, notes, exact }   what is used, what was moved, and why
 *   customerCSS(theme, { prefix })        one block of custom properties for [data-customer="…"]
 *
 * Black or white always reaches at least 4.58:1 on any colour, so a label can be saved. The colour against the page
 * cannot: yellow on white is yellow on white. So the exact colour stays on large areas, and a second one, for
 * buttons and links, is moved in lightness only until it can be seen. Both are shown. The product keeps what
 * must never depend on a customer: focus, danger and the size of text.
 */
import { contrast, difference, parse, worstDifference } from '../../assets/color.js';
import { HEX, complete, labelFor, reach } from './file.mjs';

const r1 = (v) => Math.floor(v * 10) / 10, fail = (m) => Object.assign(new Error(m), { code: 'EBRAND' });
/** What to call the direction a colour was moved in. */
const moved = (a, b) => (parse(b).l < parse(a).l ? 'darker' : 'lighter');

export function customerTheme(input, { brand = null, name = 'customer' } = {}) {
  const hex = /^#[0-9a-f]{3}$/i.test(input || '') ? `#${[...input.slice(1)].map((c) => c + c).join('')}`.toLowerCase() : String(input || '').toLowerCase();
  if (!HEX.test(hex)) throw fail(`"${input}" is not a colour this reads. Write it as "#1a7f5a", in quotes.`);
  const b = brand ? (brand.derived ? brand : complete(brand)) : complete({ names: [{ en: 'Product' }], colors: { page: '#ffffff', text: '#1b1b1f', brand: '#1b1b1f' } }), rule = b.customer_theme || {}, keepExact = rule.on_low_contrast === 'keep_and_edge', themes = {}, notes = [];
  for (const mode of ['light', 'dark']) {
    const base = Object.fromEntries(Object.entries(b.themes[mode].roles).map(([k, v]) => [k, v.hex])), grounds = [base.page, base.surface].filter(Boolean), hard = (h) => grounds.reduce((p, g) => (contrast(h, g) < contrast(h, p) ? g : p)), ground = hard(hex), own = [base.page, base.text], changes = [], roles = { brand: hex, on_brand: labelFor(hex, own) }, seen = contrast(hex, ground);
    if (seen >= 3) roles.action = hex; else if (keepExact) { roles.action = hex; roles.action_edge = base.text; changes.push({ role: 'action_edge', to: base.text, why: `${hex} reaches only ${r1(seen)}:1 against the page, and a button needs 3:1. The file asks to keep the colour, so the button gets an edge in the text colour.` }); }
    else { roles.action = reach(hex, ground, 3); changes.push({ role: 'action', from: hex, to: roles.action, by: Math.round(difference(hex, roles.action)), why: `${hex} reaches only ${r1(seen)}:1 against the ${mode} page, and a button needs 3:1. This one is ${moved(hex, roles.action)}, the same hue, and reaches ${r1(contrast(roles.action, ground))}:1.` }); }
    roles.on_action = labelFor(roles.action, own); const worst = hard(roles.action); roles.link = reach(roles.action, contrast(roles.action, worst) < contrast(roles.action, ground) ? worst : ground, 4.5); for (const g of grounds) roles.link = reach(roles.link, g, 4.5);
    if (roles.link !== roles.action) changes.push({ role: 'link', from: roles.action, to: roles.link, by: Math.round(difference(roles.action, roles.link)), why: `Links are words, and words need 4.5:1. This one reaches ${r1(contrast(roles.link, ground))}:1.` });
    const danger = b.colors.danger?.hex || (b.themes[mode].roles.danger?.hex ?? null), p = parse(roles.action);
    if (danger ? worstDifference(roles.action, danger) < 10 : p.c > 0.1 && p.h > 12 && p.h < 40) notes.push({ level: 'look', mode, say: `In the ${mode} theme the button colour ${roles.action} is ${danger ? `close to the colour of warnings, ${danger}${difference(roles.action, danger) >= 10 ? ', for people who see red and green alike' : ''}` : 'a red, and warnings are usually red'}. Give warnings a sign and a word as well as a colour.` });
    themes[mode] = { roles, changes, exact: roles.action === hex };
    if (contrast(hex, base.page) < 1.25) notes.push({ level: 'look', mode, say: `A large area in ${hex} can hardly be told from the ${mode} page (${r1(contrast(hex, base.page))}:1). Give it an edge.` });
  }
  if (parse(hex).c < 0.02) notes.push({ level: 'look', say: `${hex} has almost no hue, so the button derived from it is a plain grey. Ask the customer for a second colour.` });
  return { name, hex, themes, notes, exact: Object.values(themes).every((t) => t.exact), kept: ['focus', 'danger', 'text', 'page'] };
}

export const slug = (s) => String(s).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'customer';
export function customerCSS(t, { prefix = '' } = {}) {
  const { light, dark } = t.themes, keys = [...new Set([...Object.keys(light.roles), ...Object.keys(dark.roles)])], v = (k) => { const a = light.roles[k], z = dark.roles[k]; return a === z ? a : `light-dark(${a || 'transparent'}, ${z || 'transparent'})`; };
  return `/* ${String(t.name).replace(/\*\//g, '')}: ${t.hex} on large areas${t.exact ? ', and on buttons' : '; buttons and links use a colour moved until it can be seen'}. Focus, warnings, page and text stay the product's own. */\n[data-customer="${slug(t.name)}"] {\n${keys.map((k) => `  --${prefix}${k.replace(/_/g, '-')}: ${v(k)};`).join('\n')}\n}\n`;
}
