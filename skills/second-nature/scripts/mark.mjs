#!/usr/bin/env node
/**
 * second-nature · mark.mjs
 *
 * Tools for building a logo, an app icon or an icon set.
 *
 *   node mark.mjs grid > grid.svg                 construction grid for an app icon or logo (1024)
 *   node mark.mjs grid --icon > grid.svg          construction grid for a 24-unit interface icon
 *   node mark.mjs check logo.svg [more.svg]       check an SVG against the authoring rules
 *   node mark.mjs kit                             the markup and manifest a site needs for its icons
 *
 * The grid shows: the canvas, the continuous-corner outline, keyline shapes of equal visual
 * weight (square, circle, tall and wide rectangles), centre lines and diagonals, and the
 * circle inside which a maskable icon must keep its subject. Open it under your drawing.
 */
import { readFileSync } from 'node:fs';
import { continuousCornerPath } from '../assets/squircle.js';

/** Keyline proportions as fractions of the canvas, after the common 24-unit icon grid. */
export const KEYLINES = Object.freeze({
  live: 20 / 24, //         everything stays inside this
  circle: 20 / 24, //       round marks fill the most
  square: 18 / 24, //       square marks a little less, or they look bigger than circles
  rectLong: 20 / 24, //     wide or tall marks: long side
  rectShort: 16 / 24, //    …and short side
  maskableSafe: 0.8, //     maskable icons: subject inside a circle of this diameter
  appIconRadius: 0.2237, // corner radius of the home-screen shape, as a fraction of its width
});

export function gridSVG({ size = 1024, icon = false } = {}) {
  const s = icon ? 24 : size;
  const c = s / 2;
  const k = KEYLINES;
  const hair = icon ? 0.04 : s / 1024;
  const rect = (w, h, extra = '') => `<rect x="${c - (w * s) / 2}" y="${c - (h * s) / 2}" width="${w * s}" height="${h * s}" ${extra}/>`;
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" fill="none" stroke="#e5484d" stroke-width="${hair}">`,
    `<title>${icon ? 'Interface icon' : 'Mark and app icon'} construction grid</title>`,
    `<rect width="${s}" height="${s}" stroke="#8b8d98"/>`,
  ];
  if (icon) {
    // The pixel grid matters at this size.
    const lines = [];
    for (let i = 1; i < 24; i++) lines.push(`M${i} 0V24M0 ${i}H24`);
    parts.push(`<path d="${lines.join('')}" stroke="#8b8d98" stroke-opacity="0.25"/>`);
  } else {
    parts.push(`<path d="${continuousCornerPath(s, s, s * k.appIconRadius)}" stroke="#8b8d98"/>`);
    parts.push(`<circle cx="${c}" cy="${c}" r="${(s * k.maskableSafe) / 2}" stroke="#3e63dd" stroke-dasharray="${s / 64} ${s / 64}"/>`);
  }
  parts.push(
    rect(k.live, k.live, 'stroke-opacity="0.35"'),
    rect(k.square, k.square, `rx="${s / 24 / 2}"`),
    `<circle cx="${c}" cy="${c}" r="${(s * k.circle) / 2}"/>`,
    rect(k.rectLong, k.rectShort, `rx="${s / 24 / 2}" stroke-opacity="0.6"`),
    rect(k.rectShort, k.rectLong, `rx="${s / 24 / 2}" stroke-opacity="0.6"`),
    `<path d="M${c} 0V${s}M0 ${c}H${s}M0 0L${s} ${s}M${s} 0L0 ${s}" stroke-opacity="0.35"/>`,
    '</svg>',
  );
  return parts.join('\n');
}

/** Check SVG source against the authoring rules. Returns [{ level: 'fail' | 'warn' | 'ok', message }]. */
export function checkSVG(source) {
  const out = [];
  const add = (level, message) => out.push({ level, message });
  const root = source.match(/<svg\b[^>]*>/i)?.[0];
  if (!root) return [{ level: 'fail', message: 'No <svg> element found.' }];

  if (/\bviewBox\s*=/.test(root)) add('ok', 'Has a viewBox.');
  else add('fail', 'No viewBox: it cannot scale. Add viewBox="0 0 W H".');

  if (/\b(width|height)\s*=\s*["']\d/.test(root)) add('warn', 'Fixed width/height on the root: remove them so the SVG takes the size it is given.');

  if (/<(image|foreignObject)\b/i.test(source) || /data:image\//i.test(source)) add('fail', 'Contains an embedded image or foreignObject: a mark must be pure vector.');
  if (/<text\b/i.test(source)) add('fail', 'Contains live <text>: the font will not be there. Convert to paths.');
  if (/<filter\b/i.test(source)) add('warn', 'Uses a filter: these fail or blur at small sizes and in some renderers.');
  if (/<(linearGradient|radialGradient)\b/i.test(source)) add('warn', 'Uses a gradient: make sure a one-colour version exists and works.');

  const colours = new Set((source.match(/(?:fill|stroke|stop-color)\s*[=:]\s*["']?\s*(#[0-9a-f]{3,8}|rgb[^"';)]*\)|[a-z]+)/gi) || [])
    .map((m) => m.replace(/.*[=:]\s*["']?\s*/, '').toLowerCase())
    .filter((v) => !['none', 'currentcolor', 'inherit', 'transparent', 'evenodd', 'nonzero', 'round', 'butt', 'square', 'miter', 'bevel'].includes(v)));
  if (/currentColor/i.test(source) && colours.size === 0) add('ok', 'Uses currentColor only: it will take the colour of the text around it.');
  else if (colours.size === 1) add('warn', `One hard-coded colour (${[...colours][0]}): use currentColor if this is a single-colour mark or an interface icon.`);
  else if (colours.size > 3) add('warn', `${colours.size} colours: check there is a one-colour version.`);

  if (/<title\b|aria-label\s*=|aria-hidden\s*=\s*["']true/i.test(source)) add('ok', 'Has a name, or is marked decorative.');
  else add('warn', 'No <title>, aria-label or aria-hidden: say what it is, or hide it from assistive technology.');

  if (/\bstroke-width\s*=/.test(source) && /\bstroke\s*=\s*["'](?!none)/.test(source)) add('warn', 'Has live strokes: fine for an icon set (consider vector-effect="non-scaling-stroke"); outline them for a final logo.');
  if (/<metadata\b|xmlns:(sodipodi|inkscape|sketch|xlink:href)|<!--\s*Generator/i.test(source)) add('warn', 'Contains editor metadata: run it through an optimiser and keep the viewBox.');

  const numbers = source.match(/\d+\.\d{4,}/g) || [];
  if (numbers.length > 8) add('warn', `${numbers.length} coordinates with four or more decimals: round them; whole numbers render sharper and smaller.`);
  const bytes = Buffer.byteLength(source);
  if (bytes > 12_000) add('warn', `${(bytes / 1024).toFixed(1)} kB: large for a mark. Simplify the paths.`);
  return out;
}

export const KIT = `<!-- In <head> -->
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#111111" media="(prefers-color-scheme: dark)">

// site.webmanifest
{
  "name": "Product name",
  "short_name": "Product",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}

Files to make
  favicon.ico              16, 32 and 48 px in one file, for old browsers and bare requests
  icon.svg                 the mark; add @media (prefers-color-scheme: dark) inside it to follow the theme
  apple-touch-icon.png     180 x 180, opaque, with its own padding (transparency turns black)
  icon-192.png, icon-512.png
  icon-maskable-512.png    full-bleed background; keep the subject inside the central 80% circle
  og.png                   1200 x 630 social preview: the mark and one line, legible as a thumbnail`;

function main(argv) {
  const [command, ...rest] = argv;
  if (command === 'grid') {
    console.log(gridSVG({ icon: rest.includes('--icon') }));
  } else if (command === 'kit') {
    console.log(KIT);
  } else if (command === 'check' && rest.length) {
    let failed = false;
    for (const file of rest) {
      const results = checkSVG(readFileSync(file, 'utf8'));
      console.log(`\n${file}`);
      for (const r of results) console.log(`  ${r.level.padEnd(4)} ${r.message}`);
      if (results.some((r) => r.level === 'fail')) failed = true;
    }
    console.log('\nThis checks the file, not the design: test it at 16 px, in one colour, and blurred.');
    process.exitCode = failed ? 1 : 0;
  } else {
    console.log('Usage:\n  node mark.mjs grid [--icon] > grid.svg\n  node mark.mjs check <file.svg> [more…]\n  node mark.mjs kit');
  }
}

// Run the command line only when this file is the entry script, not when it is imported.
if (typeof process !== 'undefined' && process.argv?.[1] && (await import('node:url')).pathToFileURL(process.argv[1]).href === import.meta.url) main(process.argv.slice(2));
