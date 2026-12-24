// Writes demo/kestle/poster.html. node demo/kestle/poster.mjs
import { writeFileSync } from 'node:fs';
import { figures } from './numerals.mjs';
import { word, TIDES } from '../../skills/second-nature/templates/brand/mark.mjs';

// The sheet is A1 (594 × 841 mm) drawn at 2 units to the millimetre. The waterline is the only line on it.
const W = 1188, H = 1682, WATER = 884, STRIPE = 34, SIDE = 64, slip = 52;
const f = figures('16:30'), scale = (W - 2 * SIDE - slip) / f.width, k = 1.96, tall = 1000 * scale * k; // the dry half hangs from the left margin, the wet half ends at the right one
const top = WATER - tall * 0.665, name = word({ tide: TIDES.high }), nk = 232 / name.width, time = `<path d="${f.d}" fill-rule="evenodd" transform="translate(${SIDE} ${top.toFixed(1)}) scale(${scale.toFixed(4)} ${(scale * k).toFixed(4)})"/>`;
writeFileSync(new URL('./poster.html', import.meta.url), `<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Kestle: 16:30 to Far Ness is in doubt</title><meta name="viewport" content="width=device-width">
<style>
  @page { size: 594mm 841mm; margin: 0 }
  html, body { margin: 0; background: #943320 }
  svg { display: block; width: 100%; max-width: 1188px; margin: auto; height: auto }
  text { font-family: "Barlow Condensed", Bahnschrift, "DIN Alternate", "Franklin Gothic Medium Cond", sans-serif; font-stretch: 75%; font-weight: 700 }
  .plain { font-weight: 600; font-stretch: 87% }
  @media print { svg { width: 594mm; max-width: none } }
</style>
<svg id="poster" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kestle. 16:30 to Far Ness is in doubt: wind. 14:10 to Skerra sails. The tide decides. We tell you early.">
  <defs><clipPath id="dry"><path d="M0 0H${W}V${WATER}H0Z"/></clipPath><clipPath id="wet"><path d="M0 ${WATER + STRIPE}H${W}V${H}H0Z"/></clipPath></defs>
  <path fill="#b9e4d5" d="M0 0H${W}V${WATER}H0Z"/>
  <path fill="#fff" d="M0 ${WATER}H${W}V${WATER + STRIPE}H0Z"/>
  <path fill="#943320" d="M0 ${WATER + STRIPE}H${W}V${H}H0Z"/>
  <g data-stop="1"><title>16:30</title><g clip-path="url(#dry)" fill="#082542">${time}</g><g clip-path="url(#wet)" fill="#b9e4d5"><g transform="translate(${slip})">${time}</g></g></g>
  <text data-stop="2" y="1310" font-size="146" fill="#fff"><tspan x="${SIDE}">to Far Ness</tspan> <tspan x="${SIDE}" dy="142">is in doubt: wind.</tspan></text>
  <g data-stop="3"><title>14:10 sails.</title><rect x="${SIDE}" y="${H - 158}" width="340" height="94" fill="#f6c919"/><text x="${SIDE + 24}" y="${H - 87}" font-size="74" fill="#082542">14:10 sails.</text></g>
  <text x="${W - SIDE}" y="${H - 87}" font-size="44" class="plain" fill="#fff" text-anchor="end">The tide decides. We tell you early.</text>
  <text x="${W - SIDE}" y="${SIDE + 67}" font-size="44" class="plain" fill="#082542" text-anchor="end">Ferries to the three islands</text>
  <g transform="translate(${SIDE} ${SIDE}) scale(${nk})" fill="#082542"><path d="${name.above}"/><path d="${name.below}"/></g>
</svg>
</html>
`);
