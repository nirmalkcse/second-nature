#!/usr/bin/env node
/**
 * second-nature · direction.mjs
 *
 * List, show and deal aesthetic directions from assets/directions.json.
 * Prose alone lets a model drift to the same look every time; dealing by script does not.
 *
 *   node direction.mjs list                          id, name, kind, one line
 *   node direction.mjs show <id>                     the whole direction, readable
 *   node direction.mjs show <id> --css               a :root block: token overrides, palette from the seed, font stacks
 *   node direction.mjs deal [--seed n] [--avoid a,b] [--count 3]
 *                                                    directions that differ in kind; same seed, same deal.
 *                                                    The default seed is today's date (YYYYMMDD), so one day agrees with itself.
 *   --json on any command prints data instead of text.
 *
 * Exports (for tests and other scripts): load, deal, toCSS, dateSeed.
 * Importing this module runs nothing.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { palette, paletteToCSS } from '../assets/color.js';

const DATA = new URL('../assets/directions.json', import.meta.url);

/** The catalogue: { version, about, directions: [...] }. */
export function load(path = DATA) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** Today's date as an integer, e.g. 20261203. */
export function dateSeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

// mulberry32: a small seeded generator, so a deal is reproducible.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pick `count` directions that differ in kind. Deterministic for a seed.
 * `avoid` is a list of ids to leave out. If fewer kinds remain than `count`, repeats of a kind fill the rest.
 */
export function deal(directions, { seed = dateSeed(), avoid = [], count = 3 } = {}) {
  const pool = directions.filter((d) => !avoid.includes(d.id));
  const random = rng(seed);
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked = [];
  const kinds = new Set();
  for (const d of shuffled) {
    if (picked.length >= count) break;
    if (!kinds.has(d.kind)) { picked.push(d); kinds.add(d.kind); }
  }
  for (const d of shuffled) {
    if (picked.length >= count) break;
    if (!picked.includes(d)) picked.push(d);
  }
  return picked;
}

const stack = (face) => `'${face.family}', ${face.fallback}`;

/** A :root block that realises the direction on top of tokens.css. */
export function toCSS(d) {
  const pal = paletteToCSS(palette({ accent: d.colour.seed, neutralChroma: d.colour.neutralChroma }));
  const paletteLines = pal.split('\n').slice(1, -1); // inside the braces
  const lines = [`/* ${d.name} (${d.id}): ${d.kind}. Load on top of tokens.css. */`];
  const faces = [d.type.display, d.type.text, d.type.mono].filter(Boolean);
  for (const f of [...new Map(faces.map((f) => [f.family, f])).values()]) {
    lines.push(`/* Font: ${f.family}, ${f.licence}, from ${f.source} */`);
  }
  lines.push(`/* Mode bias: ${d.colour.mode}. Posture: ${d.colour.posture}. Set color-scheme to commit to one mode. */`);
  lines.push(':root {');
  lines.push(...paletteLines);
  lines.push('  /* The seed accent */', '  --sn-accent: var(--sn-accent-9);');
  lines.push('  /* Direction tokens */');
  for (const [name, value] of Object.entries(d.tokens)) lines.push(`  ${name}: ${value};`);
  lines.push('  /* Type */');
  lines.push(`  --sn-font-display: ${stack(d.type.display)};`);
  lines.push(`  --sn-font: ${stack(d.type.text)};`);
  if (d.type.mono) lines.push(`  --sn-font-mono: ${stack(d.type.mono)};`);
  const serif = (f) => /\bserif\b/.test(f.fallback) && !/sans-serif/.test(f.fallback);
  if (serif(d.type.display) || serif(d.type.text)) lines.push(`  --sn-font-serif: ${stack(serif(d.type.display) ? d.type.display : d.type.text)};`);
  lines.push('}');
  return lines.join('\n');
}

function describe(d) {
  const t = d.type;
  const face = (f) => (f ? `${f.family} (${f.licence}; ${f.source})` : 'none');
  return [
    `${d.name}  [${d.id}]  kind: ${d.kind}`,
    d.inOneLine,
    '',
    `Feels like   ${d.feelsLike.join('; ')}`,
    `Suits        ${d.suits}`,
    `Avoid for    ${d.avoidFor}`,
    '',
    'Type',
    `  display    ${face(t.display)}`,
    `  text       ${face(t.text)}`,
    `  mono       ${face(t.mono)}`,
    `  scale ${t.scale}, display tracking ${t.tracking}, weights ${t.weights.join('/')}`,
    `  ${t.note}`,
    'Colour',
    `  seed ${d.colour.seed}, neutral chroma ${d.colour.neutralChroma}, mode ${d.colour.mode}, posture ${d.colour.posture}`,
    'Shape',
    `  radius ${d.shape.radius}; corners ${d.shape.corners}; border ${d.shape.border}; shadow ${d.shape.shadow}`,
    'Space',
    `  ${d.space.density}; ${d.space.rhythm}`,
    'Layout',
    `  grid ${d.layout.grid}; alignment ${d.layout.alignment}`,
    ...d.layout.moves.map((m) => `  move: ${m}`),
    'Motion',
    `  ${d.motion.spring} spring, ${d.motion.duration}s, bounce ${d.motion.bounce}. ${d.motion.character}`,
    'Imagery',
    `  ${d.imagery}`,
    'Signature (pick one)',
    ...d.signature.map((s) => `  - ${s}`),
    'How it becomes a template',
    `  ${d.cliches}`,
    '',
    `Token overrides: ${Object.keys(d.tokens).length} (run with --css)`,
  ].join('\n');
}

function usage() {
  console.log(`Usage:
  node direction.mjs list [--json]
  node direction.mjs show <id> [--css] [--json]
  node direction.mjs deal [--seed n] [--avoid id,id] [--count 3] [--json]`);
}

function main(argv) {
  const flag = (n) => argv.includes(`--${n}`);
  const option = (n, fallback) => {
    const i = argv.indexOf(`--${n}`);
    return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : fallback;
  };
  const valueFlags = new Set(['seed', 'avoid', 'count']);
  const positional = argv.filter((a, i) => !a.startsWith('--') && !valueFlags.has((argv[i - 1] || '').replace(/^--/, '')));
  const [command, id] = positional;
  const { directions } = load();
  const brief = (d) => ({ id: d.id, name: d.name, kind: d.kind, inOneLine: d.inOneLine });

  if (command === 'list') {
    if (flag('json')) return console.log(JSON.stringify(directions.map(brief), null, 2));
    const w = Math.max(...directions.map((d) => d.id.length));
    const k = Math.max(...directions.map((d) => d.kind.length));
    for (const d of directions) console.log(`${d.id.padEnd(w)}  ${d.kind.padEnd(k)}  ${d.name}: ${d.inOneLine}`);
  } else if (command === 'show') {
    const d = directions.find((x) => x.id === id);
    if (!d) throw new Error(`No direction "${id}". Run: node direction.mjs list`);
    if (flag('css')) console.log(toCSS(d));
    else if (flag('json')) console.log(JSON.stringify(d, null, 2));
    else console.log(describe(d));
  } else if (command === 'deal') {
    const seed = Number(option('seed', dateSeed()));
    if (!Number.isFinite(seed)) throw new Error('--seed needs a number.');
    const avoid = option('avoid', '').split(',').map((s) => s.trim()).filter(Boolean);
    for (const a of avoid) if (!directions.some((d) => d.id === a)) throw new Error(`--avoid: no direction "${a}".`);
    const count = Number(option('count', 3));
    const hand = deal(directions, { seed, avoid, count });
    if (flag('json')) return console.log(JSON.stringify({ seed, hand: hand.map(brief) }, null, 2));
    console.log(`Dealt ${hand.length} (seed ${seed}). Write the point of view first, then choose or reject; build the one you can defend.\n`);
    for (const d of hand) console.log(`  ${d.id}  [${d.kind}]\n    ${d.name}: ${d.inOneLine}\n    feels like ${d.feelsLike.join('; ')}\n    suits: ${d.suits}\n`);
  } else {
    usage();
    process.exitCode = command ? 2 : 0;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
