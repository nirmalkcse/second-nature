#!/usr/bin/env node
/**
 * second-nature · palette.mjs
 *
 * One colour in, a checked palette out.
 *
 *   node palette.mjs "#D11F41"                 neutral + accent + status scales as CSS, with contrast checks
 *   node palette.mjs "#D11F41" --json          the same as data
 *   node palette.mjs --check "#6b7280" "#fff"  WCAG ratio and APCA Lc for one pair, and what it is good for
 *   node palette.mjs "#D11F41" --scheme split-complementary   hues for a scheme, as usable colours
 *
 * Options: --prefix sn   --neutral-chroma 0.012   --no-status
 */
import { palette, paletteToCSS, parse, toHex, toCSS, contrast, apca, harmony, fit, maxChroma } from '../assets/color.js';

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const valueFlags = new Set(['prefix', 'neutral-chroma', 'scheme']);
const positional = args.filter((a, i) => !a.startsWith('--') && !valueFlags.has((args[i - 1] || '').replace(/^--/, '')));

function usage() {
  console.log(`Usage:
  node palette.mjs <colour>                       palette as CSS custom properties, with checks
  node palette.mjs <colour> --json                the same as JSON
  node palette.mjs <colour> --scheme <name>       monochrome | analogous | complementary | split-complementary | triadic | tetradic
  node palette.mjs --check <text> <background>    contrast of one pair
Colours: #rgb, #rrggbb or "oklch(L C H)".`);
}

function verdict(ratio, lc) {
  const a = Math.abs(lc);
  const uses = [];
  if (ratio >= 7) uses.push('body text (AAA)');
  else if (ratio >= 4.5) uses.push('body text (AA)');
  else if (ratio >= 3) uses.push('large text, icons and control edges only (AA)');
  else uses.push('decoration only: fails WCAG 2 for text and for interface parts');
  if (ratio >= 4.5 && a < 60) uses.push('but it will read weakly: perceptual contrast is low for small text');
  if (ratio < 4.5 && a >= 75) uses.push('though it reads better than the ratio suggests (the mid-tone case WCAG 2 misjudges)');
  return uses.join('; ');
}

try {
  if (flag('help') || args.length === 0) {
    usage();
  } else if (flag('check')) {
    const [text, background] = positional;
    if (!text || !background) throw new Error('--check needs two colours: text, then background.');
    const ratio = contrast(text, background);
    const lc = apca(text, background);
    console.log(`${toHex(parse(text))} on ${toHex(parse(background))}`);
    console.log(`  WCAG 2 ratio  ${ratio.toFixed(2)} : 1`);
    console.log(`  APCA          Lc ${lc.toFixed(0)}`);
    console.log(`  Good for      ${verdict(ratio, lc)}`);
    process.exitCode = ratio >= 4.5 ? 0 : 1;
  } else if (option('scheme')) {
    const base = parse(positional[0]);
    const hues = harmony(base.h, option('scheme'));
    console.log(`${option('scheme')} from ${toHex(base)} (hues in OKLCH, same lightness, chroma fitted to each hue)`);
    for (const h of hues) {
      const c = fit({ l: base.l, c: Math.min(base.c, maxChroma(base.l, h)), h });
      console.log(`  ${toHex(c)}  ${toCSS(c)}`);
    }
    console.log('\nIn an interface, one of these is the accent. The others belong in illustration and charts.');
  } else {
    const result = palette({
      accent: positional[0],
      neutralChroma: Number(option('neutral-chroma', 0.012)),
      status: !flag('no-status'),
    });
    if (flag('json')) {
      const scales = Object.fromEntries(
        Object.entries(result.scales).map(([name, s]) => [name, { light: s.light.map(toHex), dark: s.dark.map(toHex) }]),
      );
      console.log(JSON.stringify({ scales, onAccent: result.onAccent, checks: result.checks }, null, 2));
    } else {
      console.log(paletteToCSS(result, { prefix: option('prefix', 'sn') }));
      console.log('\n/* Checks');
      for (const c of result.checks) {
        const mark = c.pass ? 'pass' : c.advice ? 'note' : 'FAIL';
        console.log(`   ${mark}  ${c.mode.padEnd(5)} ${c.what}: ${c.ratio}:1 (needs ${c.need}), Lc ${c.lc}`);
        if (!c.pass && c.advice) console.log(`         ${c.advice}`);
      }
      console.log('*/');
    }
    if (result.checks.some((c) => !c.pass && !c.advice)) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  usage();
  process.exitCode = 2;
}
