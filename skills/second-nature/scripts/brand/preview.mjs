/**
 * second-nature · brand/preview.mjs
 *
 * A customer's colour shown as the product will use it, light and dark, so that somebody can say yes to it.
 *
 *   preview(theme, brand)   an HTML page: the colour they gave, the colour that is used, and where each stands
 */
import { esc } from '../logo/draw.mjs';
import { contrast, difference } from '../../assets/color.js';
import { quoteFont, stackFor } from './file.mjs';

export function preview(t, b) {
  const face = (r) => stackFor(b, r).map(quoteFont).join(', '), r1 = (v) => (Math.floor(v * 10) / 10).toFixed(1), side = (mode) => {
    const own = Object.fromEntries(Object.entries(b.themes[mode].roles).map(([k, v]) => [k, v.hex])), r = { ...own, ...t.themes[mode].roles }, card = r.surface || r.page, moved = r.action !== t.hex, quiet = r.quiet || r.text;
    return `<section style="background:${r.page};color:${r.text};color-scheme:${mode}"><h2>${mode === 'light' ? 'Light' : 'Dark'}</h2>
<div class="card" style="background:${card};${contrast(card, r.page) < 1.08 ? `box-shadow:inset 0 0 0 1px ${r.text}2e` : ''}"><div class="head" style="background:${r.brand};color:${r.on_brand}">${esc(t.name === 'customer' ? 'Their colour' : t.name)}</div><div class="in"><p>Your visit is booked for Thursday at 09:40. <a style="color:${r.link}">Change the time</a></p><div class="row"><span class="btn" style="background:${r.action};color:${r.on_action};${r.action_edge ? `box-shadow:inset 0 0 0 2px ${r.action_edge}` : ''}">Add to calendar</span><span class="btn" style="box-shadow:inset 0 0 0 1.5px ${r.action};color:${r.link}">Cancel</span></div></div></div>
<dl><dt>Large areas</dt><dd><i style="background:${r.brand}"></i><b>${r.brand}</b> as given. Its label is ${r.on_brand}, ${r1(contrast(r.on_brand, r.brand))}:1.</dd><dt>Buttons</dt><dd><i style="background:${r.action}"></i><b>${r.action}</b> ${moved ? `moved by ${Math.round(difference(t.hex, r.action))}, the same hue. ${r1(contrast(t.hex, card))}:1 became ${r1(contrast(r.action, card))}:1; a button needs 3.` : `as given. ${r1(contrast(r.action, card))}:1; a button needs 3.`}</dd><dt>Links</dt><dd><i style="background:${r.link}"></i><b>${r.link}</b> ${r.link === r.action ? 'the same as buttons.' : 'moved further, because words need more.'} ${r1(contrast(r.link, card))}:1; words need 4.5.</dd></dl></section>`; };
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(t.name)}: ${t.hex} in ${esc(b.title)}</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font:17px/1.5 ${face('text')};display:grid;grid-template-columns:1fr 1fr;min-height:100vh}section{padding:clamp(24px,5vw,72px)}h2{font:600 17px/1.2 ${face('text')};margin-bottom:32px}.card{overflow:hidden;border-radius:${b.shape.corner}px;max-width:440px}.head{padding:44px 26px 22px;font:700 34px/1 ${face('display')}}.in{padding:24px 26px 28px}.row{display:flex;gap:12px;margin-top:22px;flex-wrap:wrap}.btn{padding:11px 18px;font-weight:600;border-radius:${b.shape.corner}px}a{text-decoration:underline;text-underline-offset:3px}dl{margin-top:36px;display:grid;grid-template-columns:104px 1fr;gap:12px 16px;max-width:480px;font-size:15px;line-height:1.45}i{display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-right:7px}b{font-weight:600;font-variant-numeric:tabular-nums}@media(max-width:760px){body{grid-template-columns:1fr}dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:12px}}</style></head>
<body>${side('light')}${side('dark')}</body></html>
`;
}
