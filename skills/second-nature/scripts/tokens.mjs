#!/usr/bin/env node
/**
 * second-nature · tokens.mjs
 *
 * One colour in, design tokens out, in the format each platform reads.
 *
 *   node tokens.mjs "#D11F41" --format dtcg        W3C Design Tokens (Community Group) JSON, both modes
 *   node tokens.mjs "#D11F41" --format dtcg --mode dark   a core-spec file for one mode (no extensions)
 *   node tokens.mjs "#D11F41" --format resolver    a .resolver.json that joins the light and dark files
 *   node tokens.mjs "#D11F41" --format css         custom properties with light-dark(), plus semantic aliases
 *   node tokens.mjs "#D11F41" --format tailwind    a Tailwind v4 @theme block
 *   node tokens.mjs "#D11F41" --format swift       a SwiftUI Color extension with light and dark values
 *   node tokens.mjs "#D11F41" --format android     colors.xml for values/ and values-night/
 *   node tokens.mjs "#D11F41" --format json        plain hex, light and dark
 *   node tokens.mjs --scale space|radius|type      this library's non-colour scales as DTCG dimension tokens
 *
 * Options: --prefix <name>   --no-status
 *          --srgb  DTCG colour objects in sRGB instead of OKLCH (Figma's variable import reads sRGB and HSL only)
 *          --hex   DTCG colours as hex strings, for tools that predate the colour object
 *
 * The semantic layer is the same everywhere: page, surface, text, text-secondary, border, accent,
 * on-accent, success, warning, danger. Each is an alias of a step, so a component asks for a job and
 * never for a shade.
 *
 * DTCG notes (spec 2025.10, checked December 2026): a colour value is an object
 * { colorSpace, components, alpha?, hex? }; a dimension is { value, unit } with unit px or rem; an alias
 * is "{group.token}". The core Format module defines no modes. Modes belong to the separate Resolver
 * module (a .resolver.json that picks files per context). So the default DTCG output keeps one file
 * and stores the dark value under $extensions["com.second-nature"].dark, which the spec allows but no
 * tool reads by itself. For tools that follow the spec, use --mode light and --mode dark (two files) and
 * --format resolver. Importers differ on which colour spaces they read: Figma's native import accepts
 * sRGB and HSL objects and not OKLCH (Figma help, checked December 2026), so use --srgb for Figma, and
 * --hex when an importer rejects the object form altogether. Every value here is already inside the
 * sRGB gamut, so --srgb loses nothing but the hue-stable notation.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { palette, paletteToCSS, toHex, toCSS, parse, STEP_ROLES } from '../assets/color.js';

const EXT = 'com.second-nature';
const MODES = ['light', 'dark'];

/** Semantic name -> where it points. `step` is [scale, 1-based step]; `onAccent` is the label colour. */
export const SEMANTIC = Object.freeze([
  ['page', { step: ['neutral', 1], about: 'Page background' }],
  ['surface', { step: ['neutral', 2], about: 'Raised or inset surface: cards, sidebars, code' }],
  ['text', { step: ['neutral', 12], about: 'Primary text' }],
  ['text-secondary', { step: ['neutral', 11], about: 'Secondary text, reaches 4.5:1 on surface' }],
  ['border', { step: ['neutral', 7], about: 'Border of a control' }],
  ['accent', { step: ['accent', 9], about: 'The brand colour: the one thing that means "act here"' }],
  ['on-accent', { onAccent: true, about: 'Label colour on a solid accent' }],
  ['success', { step: ['success', 9], status: true, about: 'Success' }],
  ['warning', { step: ['warning', 9], status: true, about: 'Warning' }],
  ['danger', { step: ['danger', 9], status: true, about: 'Danger or destructive' }],
]);

/** The semantic entries that exist for these options. */
export function semanticNames({ status = true } = {}) {
  return SEMANTIC.filter(([, s]) => status || !s.status).map(([name]) => name);
}

/** Build the palette and resolve every semantic name to a hex for each mode. */
export function build(accent, { status = true } = {}) {
  const result = palette({ accent, status });
  const semantic = {};
  for (const [name, s] of SEMANTIC) {
    if (s.status && !status) continue;
    semantic[name] = {};
    for (const mode of MODES) {
      semantic[name][mode] = s.onAccent ? result.onAccent[mode] : toHex(result.scales[s.step[0]][mode][s.step[1] - 1]);
    }
  }
  return { result, semantic };
}

const round = (n, dp) => Number(n.toFixed(dp));

/**
 * A DTCG colour value from an OKLCH colour. The default is an OKLCH object, with an achromatic hue
 * written as "none". `srgb` gives an sRGB object whose components are the gamma-encoded channels,
 * 0 to 1, taken from the same hex so the two always agree. `hex` gives the bare string.
 */
export function dtcgColor(color, { hex = false, srgb = false } = {}) {
  const h6 = toHex(color);
  if (hex) return h6;
  if (srgb) {
    const channel = (i) => round(parseInt(h6.slice(1 + i * 2, 3 + i * 2), 16) / 255, 4);
    return { colorSpace: 'srgb', components: [channel(0), channel(1), channel(2)], alpha: 1, hex: h6 };
  }
  const c = round(color.c, 4);
  return {
    colorSpace: 'oklch',
    components: [round(color.l, 4), c, c < 0.0005 || !Number.isFinite(color.h) ? 'none' : round(color.h, 2)],
    alpha: 1,
    hex: h6,
  };
}


/**
 * The DTCG document. mode "both" (default) writes light values and puts the dark value in $extensions;
 * "light" or "dark" writes a core-spec file with no extensions.
 */
export function toDTCG(accent, { status = true, mode = 'both', hex = false, srgb = false } = {}) {
  const { result, semantic } = build(accent, { status });
  const asColor = (c) => dtcgColor(typeof c === 'string' ? parse(c) : c, { hex, srgb });
  const pick = mode === 'dark' ? 'dark' : 'light';
  const colorGroup = { $type: 'color', $description: `Primitives from one accent. Steps follow the twelve-step model: 1 is the page, 12 is high-contrast text.` };
  for (const [name, s] of Object.entries(result.scales)) {
    const group = { $description: `${name} scale, 12 steps` };
    s[pick].forEach((step, i) => {
      const token = { $value: asColor(step), $description: STEP_ROLES[i] };
      if (mode === 'both') token.$extensions = { [EXT]: { dark: asColor(s.dark[i]) } };
      group[String(i + 1)] = token;
    });
    colorGroup[name] = group;
  }
  const semGroup = { $type: 'color', $description: 'Semantic aliases. Components use these, never the primitives.' };
  for (const [name, s] of SEMANTIC) {
    if (s.status && !status) continue;
    if (s.onAccent) {
      const token = { $value: asColor(semantic[name][pick]), $description: s.about };
      if (mode === 'both') token.$extensions = { [EXT]: { dark: asColor(semantic[name].dark) } };
      semGroup[name] = token;
    } else {
      semGroup[name] = { $value: `{color.${s.step[0]}.${s.step[1]}}`, $description: s.about };
    }
  }
  return { color: colorGroup, semantic: semGroup };
}

/** A Resolver-module document (2025.10) that applies the light or dark file on top of nothing else. */
export function toResolver({ light = 'tokens.light.json', dark = 'tokens.dark.json' } = {}) {
  return {
    version: '2025.10',
    name: 'second-nature',
    modifiers: { theme: { contexts: { light: [{ $ref: light }], dark: [{ $ref: dark }] }, default: 'light' } },
    resolutionOrder: [{ $ref: '#/modifiers/theme' }],
  };
}

/** Walk a DTCG document: yields { path, token, type } for every token, with $type inherited from groups. */
export function* flattenTokens(node, path = [], inheritedType) {
  const type = node.$type ?? inheritedType;
  if ('$value' in node) {
    yield { path, token: node, type };
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || typeof child !== 'object' || child === null) continue;
    yield* flattenTokens(child, [...path, key], type);
  }
}

/** Resolve "{a.b}" chains to the final $value. Throws on a missing target or a cycle. */
export function resolveValue(doc, value, seen = new Set()) {
  if (typeof value !== 'string' || !/^\{[^{}]+\}$/.test(value)) return value;
  const ref = value.slice(1, -1);
  if (seen.has(ref)) throw new Error(`Alias cycle at ${ref}`);
  seen.add(ref);
  let node = doc;
  for (const part of ref.split('.')) node = node?.[part];
  if (!node || !('$value' in node)) throw new Error(`Alias ${value} does not point at a token`);
  return resolveValue(doc, node.$value, seen);
}

/* ── CSS ───────────────────────────────────────────────────────────────── */

export function toCSSTokens(accent, { prefix = 'sn', status = true } = {}) {
  const { result } = build(accent, { status });
  const p = prefix ? `--${prefix}-` : '--';
  const lines = [paletteToCSS(result, { prefix }).replace(/\n\}$/, '')];
  lines.push('', '  /* Semantic layer: components use these names, never the steps. */');
  for (const [name, s] of SEMANTIC) {
    if (s.onAccent || (s.status && !status)) continue;
    lines.push(`  ${p}${name}: var(${p}${s.step[0]}-${s.step[1]});`);
  }
  lines.push('}');
  return lines.join('\n');
}

/* ── Tailwind v4 ───────────────────────────────────────────────────────── */

export function toTailwind(accent, { prefix = '', status = true } = {}) {
  const { result } = build(accent, { status });
  const n = (s) => `--color-${prefix ? `${prefix}-` : ''}${s}`;
  const out = [
    '/* Tailwind v4. Steps are light-dark() values, so they need color-scheme on the root. */',
    ':root { color-scheme: light dark; }',
    '',
    '@theme {',
  ];
  for (const [name, s] of Object.entries(result.scales)) {
    s.light.forEach((step, i) => out.push(`  ${n(`${name}-${i + 1}`)}: light-dark(${toCSS(step)}, ${toCSS(s.dark[i])});`));
  }
  out.push(`  ${n('on-accent')}: light-dark(${result.onAccent.light}, ${result.onAccent.dark});`, '}', '');
  out.push('/* inline: these point at other theme variables, so utilities should read the resolved value. */', '@theme inline {');
  for (const [name, s] of SEMANTIC) {
    if (s.onAccent || (s.status && !status)) continue;
    out.push(`  ${n(name)}: var(${n(`${s.step[0]}-${s.step[1]}`)});`);
  }
  out.push('}');
  return out.join('\n');
}

/* ── Swift ─────────────────────────────────────────────────────────────── */

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const swiftName = (prefix, name) => (prefix ? `${prefix}${cap(camel(name))}` : camel(name));
const swiftHex = (hex) => `0x${hex.slice(1).toUpperCase()}`;

/** untested: written without a Swift compiler. Uses UIColor/NSColor dynamic providers (iOS 13+, macOS 10.15+; Color(uiColor:) needs iOS 15+). */
export function toSwift(accent, { prefix = 'sn', status = true } = {}) {
  const { result, semantic } = build(accent, { status });
  const out = [
    '// untested: generated without a Swift compiler. Check it builds in Xcode.',
    '// Dynamic colours: UIColor(dynamicProvider:) on iOS, NSColor(name:dynamicProvider:) on macOS.',
    'import SwiftUI',
    '',
    'extension Color {',
    '    /// sRGB colour from a 0xRRGGBB literal.',
    '    init(hex: UInt32) {',
    '        self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: 1)',
    '    }',
    '',
    '    /// A colour that follows the appearance: light value in light mode, dark value in dark mode.',
    '    init(light: UInt32, dark: UInt32) {',
    '        #if canImport(UIKit)',
    '        self.init(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(Color(hex: dark)) : UIColor(Color(hex: light)) })',
    '        #elseif canImport(AppKit)',
    '        self.init(nsColor: NSColor(name: nil) { $0.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? NSColor(Color(hex: dark)) : NSColor(Color(hex: light)) })',
    '        #endif',
    '    }',
    '',
  ];
  for (const [name, s] of Object.entries(result.scales)) {
    out.push(`    // ${name}`);
    s.light.forEach((step, i) => {
      out.push(`    static let ${swiftName(prefix, `${name}-${i + 1}`)} = Color(light: ${swiftHex(toHex(step))}, dark: ${swiftHex(toHex(s.dark[i]))})`);
    });
  }
  out.push('', '    // semantic');
  for (const [name, s] of SEMANTIC) {
    if (s.status && !status) continue;
    const m = semantic[name];
    out.push(`    static let ${swiftName(prefix, name)} = Color(light: ${swiftHex(m.light)}, dark: ${swiftHex(m.dark)})`);
  }
  out.push('}');
  return out.join('\n');
}

/* ── Android ───────────────────────────────────────────────────────────── */

const snake = (s) => s.replace(/-/g, '_');

export function toAndroid(accent, { prefix = '', status = true } = {}) {
  const { result } = build(accent, { status });
  const n = (s) => snake(prefix ? `${prefix}_${s}` : s);
  const block = (mode) => {
    const lines = [];
    for (const [name, s] of Object.entries(result.scales)) {
      s[mode].forEach((step, i) => lines.push(`    <color name="${n(`${name}_${i + 1}`)}">${toHex(step).toUpperCase().replace('#', '#FF')}</color>`));
    }
    lines.push(`    <color name="${n('on_accent')}">${result.onAccent[mode].toUpperCase().replace('#', '#FF')}</color>`);
    return lines;
  };
  const sem = [];
  for (const [name, s] of SEMANTIC) {
    if (s.onAccent || (s.status && !status)) continue;
    sem.push(`    <color name="${n(snake(name))}">@color/${n(`${s.step[0]}_${s.step[1]}`)}</color>`);
  }
  return [
    '<!-- res/values/colors.xml (light). Colours are #AARRGGBB. -->',
    '<resources>',
    ...block('light'),
    '    <!-- Semantic aliases live here only: they resolve through the night resources at runtime. -->',
    ...sem,
    '</resources>',
    '',
    '<!-- res/values-night/colors.xml (dark). Same primitive names, dark values. -->',
    '<resources>',
    ...block('dark'),
    '</resources>',
  ].join('\n');
}

/* ── Plain JSON ────────────────────────────────────────────────────────── */

export function toPlainJSON(accent, { status = true } = {}) {
  const { result, semantic } = build(accent, { status });
  const out = { light: {}, dark: {}, semantic: { light: {}, dark: {} } };
  for (const [name, s] of Object.entries(result.scales)) {
    for (const mode of MODES) out[mode][name] = Object.fromEntries(s[mode].map((c, i) => [String(i + 1), toHex(c)]));
  }
  for (const [name, m] of Object.entries(semantic)) for (const mode of MODES) out.semantic[mode][name] = m[mode];
  out.semantic.light['on-accent'] = result.onAccent.light;
  out.semantic.dark['on-accent'] = result.onAccent.dark;
  return out;
}

/* ── Non-colour scales ─────────────────────────────────────────────────── */

const SCALE_PATTERNS = {
  space: { group: 'space', re: /--sn-space-(\d+):\s*(\d+(?:\.\d+)?)px\s*;/g, unit: 'px', desc: 'Spacing, 4pt base' },
  radius: { group: 'radius', re: /--sn-radius-([a-z0-9]+):\s*(\d+(?:\.\d+)?)px\s*;/g, unit: 'px', desc: 'Corner radius. "full" is a capsule.' },
  type: { group: 'type', re: /--sn-text-([a-z0-9-]+):\s*(\d+(?:\.\d+)?)rem\s*;/g, unit: 'rem', desc: 'Type sizes in rem (fluid sizes using clamp() are left out: DTCG dimensions are fixed values)' },
};

/** Parse a scale out of tokens.css text. Returns [{ name, value, unit }] in file order. */
export function parseScale(css, kind) {
  const p = SCALE_PATTERNS[kind];
  if (!p) throw new Error(`Unknown scale "${kind}". One of: ${Object.keys(SCALE_PATTERNS).join(', ')}.`);
  return [...css.matchAll(p.re)].map((m) => ({ name: m[1], value: Number(m[2]), unit: p.unit }));
}

export function scaleToDTCG(css, kind) {
  const p = SCALE_PATTERNS[kind];
  const group = { $type: 'dimension', $description: p.desc };
  for (const { name, value, unit } of parseScale(css, kind)) group[name] = { $value: { value, unit } };
  return { [p.group]: group };
}

/* ── CLI ───────────────────────────────────────────────────────────────── */

const FORMATS = ['dtcg', 'resolver', 'css', 'tailwind', 'swift', 'android', 'json'];

/** Run the CLI on an argv array; returns the text to print. */
export function run(argv) {
  const flag = (name) => argv.includes(`--${name}`);
  const option = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : undefined;
  };
  const valued = new Set(['format', 'prefix', 'scale', 'mode']);
  const positional = argv.filter((a, i) => !a.startsWith('--') && !valued.has((argv[i - 1] || '').replace(/^--/, '')));

  if (option('scale')) {
    const css = readFileSync(new URL('../assets/tokens.css', import.meta.url), 'utf8');
    return JSON.stringify(scaleToDTCG(css, option('scale')), null, 2);
  }
  const format = option('format');
  if (!format || !positional[0] && format !== 'resolver') {
    return `Usage:
  node tokens.mjs <colour> --format ${FORMATS.join('|')} [--prefix sn] [--no-status] [--mode light|dark] [--srgb] [--hex]
  node tokens.mjs --scale space|radius|type`;
  }
  if (!FORMATS.includes(format)) throw new Error(`Unknown format "${format}". One of: ${FORMATS.join(', ')}.`);
  const status = !flag('no-status');
  const prefix = option('prefix');
  const accent = positional[0];
  const json = (o) => JSON.stringify(o, null, 2);
  switch (format) {
    case 'dtcg': return json(toDTCG(accent, { status, mode: option('mode') ?? 'both', hex: flag('hex'), srgb: flag('srgb') }));
    case 'resolver': return json(toResolver());
    case 'css': return toCSSTokens(accent, { status, ...(prefix !== undefined && { prefix }) });
    case 'tailwind': return toTailwind(accent, { status, ...(prefix !== undefined && { prefix }) });
    case 'swift': return toSwift(accent, { status, ...(prefix !== undefined && { prefix }) });
    case 'android': return toAndroid(accent, { status, ...(prefix !== undefined && { prefix }) });
    default: return json(toPlainJSON(accent, { status }));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
