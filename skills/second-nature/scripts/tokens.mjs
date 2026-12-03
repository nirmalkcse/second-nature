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
 *   node tokens.mjs --scale motion                 durations, cubic-bezier easings and springs as DTCG tokens
 *
 * Stack formats (colour plus space, radius, type sizes, durations, easings and springs where the target has them):
 *   --format scss              Sass variables, maps per appearance and a mixin that writes custom properties
 *   --format less              Less variables and detached-ruleset maps (Less 3.5+)
 *   --format js | ts           an ES module theme object; ts adds `as const` and types
 *   --format react-native      the same theme plus a useTheme() hook built on useColorScheme()
 *   --format flutter           Dart: a ThemeExtension, light and dark ColorScheme constants, snTheme()
 *   --format compose           Kotlin: Color values, lightColorScheme/darkColorScheme, a SnTheme composable
 *   --format style-dictionary  two Style Dictionary configs and DTCG sources (--out <dir> writes the files)
 *   --format tokens-studio     one Tokens Studio JSON file: sets, $themes and $metadata (--dtcg for $-prefixed keys)
 *   Options: --package <name> (compose)   --out <dir> (style-dictionary)
 *   Flutter, Compose and the Style Dictionary bundle were written without their toolchains: see each file's header.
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
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { palette, paletteToCSS, toHex, toCSS, parse, onColor, STEP_ROLES } from '../assets/color.js';
import { SPRINGS } from '../assets/physics.js';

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

/* ── Motion scales ─────────────────────────────────────────────────────── */

const readTokensCSS = () => readFileSync(new URL('../assets/tokens.css', import.meta.url), 'utf8');

/** The first `:root { … }` block: the defaults, before any reduced-motion or contrast override. */
const rootBlock = (css) => {
  const start = css.indexOf(':root {');
  return start < 0 ? css : css.slice(start, css.indexOf('}', start) + 1);
};

/**
 * Durations, cubic-bezier easings and baked spring curves from tokens.css (default values only).
 * @returns {{ duration: {name: string, ms: number}[], ease: {name: string, bezier: number[]}[], curve: {name: string, linear: string, ms: number}[] }}
 */
export function parseMotion(css) {
  const root = rootBlock(css);
  const duration = [...root.matchAll(/--sn-dur-([a-z0-9-]+):\s*(\d+(?:\.\d+)?)ms\s*;/g)].map((m) => ({ name: m[1], ms: Number(m[2]) }));
  const ease = [...root.matchAll(/--sn-ease-([a-z0-9-]+):\s*cubic-bezier\(([^)]*)\)\s*;/g)].map((m) => ({ name: m[1], bezier: m[2].split(',').map(Number) }));
  const ms = Object.fromEntries([...root.matchAll(/--sn-spring-([a-z]+)-duration:\s*(\d+)ms\s*;/g)].map((m) => [m[1], Number(m[2])]));
  const curve = [...root.matchAll(/--sn-spring-([a-z]+):\s*(linear\([^;]*\))\s*;/g)].map((m) => ({ name: m[1], linear: m[2], ms: ms[m[1]] }));
  return { duration, ease, curve };
}

/** The named springs of physics.js in every unit a platform asks for (mass 1). */
export function springTokens() {
  return Object.entries(SPRINGS).map(([name, s]) => ({
    name, duration: s.duration, bounce: s.bounce, mass: s.mass,
    stiffness: round(s.stiffness, 2), damping: round(s.damping, 2), dampingRatio: round(s.dampingRatio, 2),
  }));
}

/**
 * Motion as DTCG: duration and cubicBezier are spec types; the spec has no spring type, so each spring
 * is a group of three number tokens (mass, stiffness, damping) with its duration and bounce in $extensions.
 */
export function motionToDTCG(css) {
  const { duration, ease } = parseMotion(css);
  const out = {
    duration: { $type: 'duration', $description: 'Role-based durations. Under reduced motion base, slow and slower shorten (tokens.css).' },
    easing: { $type: 'cubicBezier', $description: 'Decelerating curves. There is no ease-in token on purpose.' },
    spring: { $type: 'number', $description: 'Springs as mass, stiffness and damping (mass 1). DTCG 2025.10 has no spring type.' },
  };
  for (const d of duration) out.duration[d.name] = { $value: { value: d.ms, unit: 'ms' } };
  for (const e of ease) out.easing[e.name] = { $value: e.bezier };
  for (const s of springTokens()) {
    out.spring[s.name] = {
      $extensions: { [EXT]: { duration: s.duration, bounce: s.bounce } },
      mass: { $value: s.mass }, stiffness: { $value: s.stiffness }, damping: { $value: s.damping },
    };
  }
  return out;
}

/* ── Stack formats: one model, many dialects ───────────────────────────── */

/**
 * Everything a stack format prints, resolved to plain values: colour scales and semantic names as hex
 * per appearance, Material-style error colours (always present, because Material requires them), and
 * the non-colour scales read from tokens.css.
 */
export function stackModel(accent, { status = true, css = readTokensCSS() } = {}) {
  const { result, semantic } = build(accent, { status });
  const scales = {};
  for (const [name, s] of Object.entries(result.scales)) scales[name] = { light: s.light.map(toHex), dark: s.dark.map(toHex) };
  const full = status ? result : palette({ accent, status: true });
  const error = { light: toHex(full.scales.danger.light[8]), dark: toHex(full.scales.danger.dark[8]) };
  const motion = parseMotion(css);
  return {
    accent: toHex(parse(accent)),
    scales,
    semantic: SEMANTIC.filter(([, s]) => status || !s.status).map(([name, s]) => ({ name, about: s.about, ref: s.step ?? null, ...semantic[name] })),
    error,
    onError: { light: onColor(error.light), dark: onColor(error.dark) },
    space: parseScale(css, 'space').map(({ name, value }) => ({ name, px: value })),
    radius: parseScale(css, 'radius').map(({ name, value }) => ({ name, px: value })),
    type: parseScale(css, 'type').map(({ name, value }) => ({ name, rem: value, px: round(value * 16, 3) })),
    duration: motion.duration,
    ease: motion.ease,
    curve: motion.curve,
    spring: springTokens(),
  };
}

const header = (m, comment, extra = []) => [
  `${comment} Generated by second-nature scripts/tokens.mjs from ${m.accent}. Do not edit by hand: regenerate.`,
  ...extra.map((line) => `${comment} ${line}`),
];

/** [name, hex] for every primitive step, the on-accent label and the semantic names, for one appearance. */
const flatColours = (m, mode) => [
  ...Object.entries(m.scales).flatMap(([name, s]) => s[mode].map((hex, i) => [`${name}-${i + 1}`, hex])),
  ...m.semantic.map((s) => [s.name, s[mode]]),
];

/* ── Sass ──────────────────────────────────────────────────────────────── */

/** Dart Sass with the module system (@use). Variables are !default so `@use … with (…)` can override them. */
export function toSCSS(accent, { prefix = 'sn', status = true, css } = {}) {
  const m = stackModel(accent, { status, css });
  const p = prefix ? `${prefix}-` : '';
  const out = [
    ...header(m, '//', [
      'Light values as variables (for Sass colour functions); both appearances as maps; a mixin that writes',
      `custom properties:  :root { @include ${p}theme('light'); }  @media (prefers-color-scheme: dark) { :root { @include ${p}theme('dark'); } }`,
    ]),
    "@use 'sass:map';",
    '',
  ];
  for (const mode of MODES) {
    out.push(`$${p}colors-${mode}: (`, ...flatColours(m, mode).map(([n, hex]) => `  '${n}': ${hex},`), ');');
  }
  out.push(`$${p}colors: ('light': $${p}colors-light, 'dark': $${p}colors-dark);`, '', '// Light values');
  for (const [n, hex] of flatColours(m, 'light')) out.push(`$${p}${n}: ${hex} !default;`);
  const scale = (title, key, rows) => {
    out.push('', `// ${title}`);
    for (const [n, v] of rows) out.push(`$${p}${key}-${n}: ${v} !default;`);
    out.push(`$${p}${key}: (${rows.map(([n]) => `'${n}': $${p}${key}-${n}`).join(', ')});`);
  };
  scale('Space, 4 px base', 'space', m.space.map((s) => [s.name, `${s.px}px`]));
  scale('Radius', 'radius', m.radius.map((s) => [s.name, `${s.px}px`]));
  scale('Type sizes (fluid display sizes stay in tokens.css)', 'font-size', m.type.map((s) => [s.name, `${s.rem}rem`]));
  scale('Durations', 'dur', m.duration.map((d) => [d.name, `${d.ms}ms`]));
  scale('Easings', 'ease', m.ease.map((e) => [e.name, `cubic-bezier(${e.bezier.join(', ')})`]));
  out.push('', '// Springs baked into linear(), with the duration each needs');
  for (const c of m.curve) out.push(`$${p}spring-${c.name}: ${c.linear} !default;`, `$${p}spring-${c.name}-duration: ${c.ms}ms !default;`);
  out.push(
    '',
    `/// Custom properties for one appearance, named as the css format names them (--${p}neutral-1, --${p}text-secondary).`,
    `@mixin ${p}theme($mode: 'light') {`,
    `  @each $name, $value in map.get($${p}colors, $mode) {`,
    `    --${p}#{$name}: #{$value};`,
    '  }',
    '}',
  );
  return out.join('\n');
}

/* ── Less ──────────────────────────────────────────────────────────────── */

/** Less 3.5+ (maps are detached rulesets: @sn-colors-dark[text-secondary]). Spring curves are escaped strings. */
export function toLess(accent, { prefix = 'sn', status = true, css } = {}) {
  const m = stackModel(accent, { status, css });
  const p = prefix ? `${prefix}-` : '';
  const out = [
    ...header(m, '//', [
      `Light values as variables; both appearances as maps: color: @${p}colors-dark[text];`,
      'For runtime light and dark, also load the css format and use var(--…) in components.',
    ]),
    '',
  ];
  for (const [n, hex] of flatColours(m, 'light')) out.push(`@${p}${n}: ${hex};`);
  for (const mode of MODES) {
    out.push('', `@${p}colors-${mode}: {`, ...flatColours(m, mode).map(([n, hex]) => `  ${n}: ${hex};`), '}');
  }
  const group = (title, rows) => {
    out.push('', `// ${title}`);
    for (const [n, v] of rows) out.push(`@${p}${n}: ${v};`);
  };
  group('Space, 4 px base', m.space.map((s) => [`space-${s.name}`, `${s.px}px`]));
  group('Radius', m.radius.map((s) => [`radius-${s.name}`, `${s.px}px`]));
  group('Type sizes', m.type.map((s) => [`font-size-${s.name}`, `${s.rem}rem`]));
  group('Durations', m.duration.map((d) => [`dur-${d.name}`, `${d.ms}ms`]));
  group('Easings', m.ease.map((e) => [`ease-${e.name}`, `cubic-bezier(${e.bezier.join(', ')})`]));
  group('Springs baked into linear()', m.curve.flatMap((c) => [[`spring-${c.name}`, `~"${c.linear}"`], [`spring-${c.name}-duration`, `${c.ms}ms`]]));
  return out.join('\n');
}

/* ── JavaScript, TypeScript, React Native ─────────────────────────────── */

const IDENT = /^[A-Za-z_$][\w$]*$/;
/** A JavaScript literal, two-space indented, single-quoted strings, unquoted keys where legal. */
export function jsLiteral(value, indent = '') {
  const next = `${indent}  `;
  if (Array.isArray(value)) return `[${value.map((x) => jsLiteral(x, next)).join(', ')}]`;
  if (value && typeof value === 'object') {
    const rows = Object.entries(value).map(([k, v]) => `${next}${IDENT.test(k) || /^(0|[1-9]\d*)$/.test(k) ? k : `'${k}'`}: ${jsLiteral(v, next)},`);
    return rows.length ? `{\n${rows.join('\n')}\n${indent}}` : '{}';
  }
  if (typeof value === 'string') return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  return String(value);
}

/** The theme as plain data: colours per appearance (semantic names camelCased, steps under `scale`), numbers elsewhere. */
export function themeData(m) {
  const colours = (mode) => ({
    ...Object.fromEntries(m.semantic.map((s) => [camel(s.name), s[mode]])),
    scale: Object.fromEntries(Object.entries(m.scales).map(([n, s]) => [n, Object.fromEntries(s[mode].map((hex, i) => [String(i + 1), hex]))])),
  });
  return {
    colors: { light: colours('light'), dark: colours('dark') },
    space: Object.fromEntries(m.space.map((s) => [s.name, s.px])),
    radius: Object.fromEntries(m.radius.map((s) => [s.name, s.px])),
    fontSize: Object.fromEntries(m.type.map((s) => [camel(s.name), s.px])),
    duration: Object.fromEntries(m.duration.map((d) => [d.name, d.ms])),
    easing: Object.fromEntries(m.ease.map((e) => [camel(e.name), e.bezier])),
    spring: Object.fromEntries(m.spring.map(({ name, ...s }) => [name, s])),
  };
}

const JS_NOTES = {
  colors: 'Hex per appearance. Components read the semantic names; steps 1 to 12 live under `scale`.',
  space: 'Spacing in px (dp on native), 4-point base.',
  radius: 'Corner radius in px. `full` is a capsule.',
  fontSize: 'Type sizes in px at a 16 px root (fluid display sizes stay in tokens.css).',
  duration: 'Durations in ms.',
  easing: 'cubic-bezier control points: cubic-bezier(...easing.out) on the web, Easing.bezier(...easing.out) in React Native.',
  spring: 'Springs, mass 1: Motion { stiffness, damping, mass }, Animated.spring and Reanimated withSpring take the same three.',
};

function themeModule(m, { ts = false, native = false } = {}) {
  const data = themeData(m);
  const asConst = ts ? ' as const' : '';
  const out = [...header(m, '//', native ? ['React Native: useTheme() follows the system appearance; null from useColorScheme() means light.'] : [])];
  if (native) out.push("import { useColorScheme } from 'react-native';");
  for (const [key, value] of Object.entries(data)) out.push('', `/** ${JS_NOTES[key]} */`, `export const ${key} = ${jsLiteral(value)}${asConst};`);
  out.push('', 'export const theme = { colors, space, radius, fontSize, duration, easing, spring };');
  if (ts) {
    out.push(
      '',
      'export type ColorScheme = keyof typeof colors;',
      'export type Colors = (typeof colors)[ColorScheme];',
      `export type SemanticColor = ${m.semantic.map((s) => `'${camel(s.name)}'`).join(' | ')};`,
      'export type Theme = typeof theme;',
    );
  }
  const param = ts ? 'scheme: string | null | undefined' : 'scheme';
  out.push(
    '',
    '/** The theme for one appearance: `color` holds that appearance\'s colours. Anything but "dark" gives light. */',
    `export function themeFor(${param}) {`,
    "  const mode = scheme === 'dark' ? 'dark' : 'light';",
    '  return { ...theme, scheme: mode, color: colors[mode] };',
    '}',
  );
  if (native) {
    out.push('', '/** The theme for the current system appearance. Re-renders when it changes. */', 'export function useTheme() {', '  return themeFor(useColorScheme());', '}');
  }
  out.push('', 'export default theme;');
  return out.join('\n');
}

export function toJS(accent, { status = true, css } = {}) { return themeModule(stackModel(accent, { status, css })); }
export function toTS(accent, { status = true, css } = {}) { return themeModule(stackModel(accent, { status, css }), { ts: true }); }
export function toReactNative(accent, { status = true, css } = {}) { return themeModule(stackModel(accent, { status, css }), { native: true }); }

/* ── Material roles (Flutter and Compose) ─────────────────────────────── */

/**
 * How the semantic layer maps onto Material colour roles. outline is step 8 (a control identified only by
 * its border needs 3:1), outlineVariant step 6; containers step up the neutral scale.
 */
export function materialRoles(m, mode) {
  const n = (i) => m.scales.neutral[mode][i - 1];
  const a = (i) => m.scales.accent[mode][i - 1];
  const sem = Object.fromEntries(m.semantic.map((s) => [s.name, s[mode]]));
  return [
    ['primary', sem.accent], ['onPrimary', sem['on-accent']],
    ['primaryContainer', a(3)], ['onPrimaryContainer', a(12)],
    ['secondary', n(12)], ['onSecondary', n(1)],
    ['error', m.error[mode]], ['onError', m.onError[mode]],
    ['surface', sem.page], ['onSurface', sem.text], ['onSurfaceVariant', sem['text-secondary']],
    ['surfaceContainerLowest', n(1)], ['surfaceContainerLow', sem.surface], ['surfaceContainer', n(3)],
    ['surfaceContainerHigh', n(4)], ['surfaceContainerHighest', n(5)],
    ['outline', n(8)], ['outlineVariant', n(6)],
  ];
}

const argb = (hex) => `0xFF${hex.slice(1).toUpperCase()}`;
const typeName = (prefix) => (prefix ? cap(camel(prefix)) : 'App');
const dartDouble = (n) => (Number.isInteger(n) ? `${n}.0` : String(n));
const ktFloat = (n) => `${n}f`;

/* ── Flutter ───────────────────────────────────────────────────────────── */

/** untested: written without a Dart compiler. Material 3 ColorScheme roles as of Flutter 3.22+ (surfaceContainer*). */
export function toFlutter(accent, { prefix = 'sn', status = true, css } = {}) {
  const m = stackModel(accent, { status, css });
  const P = typeName(prefix);
  const lc = P.charAt(0).toLowerCase() + P.slice(1);
  const scaleNames = Object.keys(m.scales);
  const sem = m.semantic.map((s) => ({ ...s, id: camel(s.name) }));
  const out = [
    ...header(m, '//', [
      'untested: generated without a Dart compiler. Check it builds with `flutter analyze`.',
      `MaterialApp(theme: ${lc}Theme(Brightness.light), darkTheme: ${lc}Theme(Brightness.dark))`,
      `Read the extension: Theme.of(context).extension<${P}Colors>()!.textSecondary`,
    ]),
    "import 'package:flutter/material.dart';",
    "import 'package:flutter/physics.dart';",
    '',
    '/// Twelve steps of one hue. scale[9] is step 9, as in the twelve-step model.',
    '@immutable',
    `class ${P}Scale {`,
    `  const ${P}Scale(this.steps);`,
    '  final List<Color> steps;',
    '  Color operator [](int step) => steps[step - 1];',
    '}',
    '',
    '@immutable',
    `class ${P}Palette {`,
    `  const ${P}Palette({${scaleNames.map((n) => `required this.${n}`).join(', ')}});`,
    ...scaleNames.map((n) => `  final ${P}Scale ${n};`),
  ];
  for (const mode of MODES) {
    out.push('', `  static const ${mode} = ${P}Palette(`);
    for (const n of scaleNames) out.push(`    ${n}: ${P}Scale(<Color>[${m.scales[n][mode].map((h) => `Color(${argb(h)})`).join(', ')}]),`);
    out.push('  );');
  }
  out.push(
    '}',
    '',
    '/// The semantic layer as a ThemeExtension, so it follows the theme and animates between appearances.',
    '@immutable',
    `class ${P}Colors extends ThemeExtension<${P}Colors> {`,
    `  const ${P}Colors({${[...sem.map((s) => `required this.${s.id}`), 'required this.palette'].join(', ')}});`,
    '',
    ...sem.map((s) => `  /// ${s.about}\n  final Color ${s.id};`),
    `  final ${P}Palette palette;`,
  );
  for (const mode of MODES) {
    out.push('', `  static const ${mode} = ${P}Colors(`, ...sem.map((s) => `    ${s.id}: Color(${argb(s[mode])}),`), `    palette: ${P}Palette.${mode},`, '  );');
  }
  out.push(
    '',
    '  @override',
    `  ${P}Colors copyWith({${[...sem.map((s) => `Color? ${s.id}`), `${P}Palette? palette`].join(', ')}}) {`,
    `    return ${P}Colors(`,
    ...sem.map((s) => `      ${s.id}: ${s.id} ?? this.${s.id},`),
    '      palette: palette ?? this.palette,',
    '    );',
    '  }',
    '',
    '  @override',
    `  ${P}Colors lerp(ThemeExtension<${P}Colors>? other, double t) {`,
    `    if (other is! ${P}Colors) return this;`,
    `    return ${P}Colors(`,
    ...sem.map((s) => `      ${s.id}: Color.lerp(${s.id}, other.${s.id}, t)!,`),
    '      palette: t < 0.5 ? palette : other.palette,',
    '    );',
    '  }',
    '}',
  );
  for (const mode of MODES) {
    out.push('', `const ColorScheme ${lc}${cap(mode)}ColorScheme = ColorScheme(`, `  brightness: Brightness.${mode},`);
    for (const [role, hex] of materialRoles(m, mode)) out.push(`  ${role}: Color(${argb(hex)}),`);
    out.push(');');
  }
  out.push(
    '',
    `/// ThemeData for one appearance, with the ${P}Colors extension attached.`,
    `ThemeData ${lc}Theme(Brightness brightness) {`,
    '  final dark = brightness == Brightness.dark;',
    `  final colors = dark ? ${P}Colors.dark : ${P}Colors.light;`,
    '  return ThemeData(',
    `    colorScheme: dark ? ${lc}DarkColorScheme : ${lc}LightColorScheme,`,
    '    scaffoldBackgroundColor: colors.page,',
    '    extensions: <ThemeExtension<dynamic>>[colors],',
    '  );',
    '}',
    '',
    '/// Space, radius and type in logical pixels; durations; curves; springs (mass 1).',
    `class ${P}Tokens {`,
    `  ${P}Tokens._();`,
    ...m.space.map((s) => `  static const double space${s.name} = ${dartDouble(s.px)};`),
    ...m.radius.map((s) => `  static const double radius${cap(camel(s.name))} = ${dartDouble(s.px)};`),
    ...m.type.map((s) => `  static const double fontSize${cap(camel(s.name))} = ${dartDouble(s.px)};`),
    ...m.duration.map((d) => `  static const Duration dur${cap(camel(d.name))} = Duration(milliseconds: ${d.ms});`),
    ...m.ease.map((e) => `  static const Cubic ease${cap(camel(e.name))} = Cubic(${e.bezier.map(dartDouble).join(', ')});`),
    ...m.spring.map((s) => `  static const SpringDescription spring${cap(s.name)} = SpringDescription(mass: ${dartDouble(s.mass)}, stiffness: ${dartDouble(s.stiffness)}, damping: ${dartDouble(s.damping)});`),
    '}',
  );
  return out.join('\n');
}

/* ── Jetpack Compose ───────────────────────────────────────────────────── */

/** untested: written without a Kotlin compiler. Material 3 for Compose (androidx.compose.material3). */
export function toCompose(accent, { prefix = 'sn', status = true, css, packageName = 'com.example.ui.theme' } = {}) {
  const m = stackModel(accent, { status, css });
  const P = typeName(prefix);
  const scaleNames = Object.keys(m.scales);
  const sem = m.semantic.map((s) => ({ ...s, id: camel(s.name) }));
  const out = [
    ...header(m, '//', [
      'untested: generated without a Kotlin compiler. Check it builds in Android Studio.',
      `Wrap the app in ${P}Theme { … }; read the semantic layer with Local${P}Colors.current.textSecondary.`,
    ]),
    `package ${packageName}`,
    '',
    'import androidx.compose.animation.core.CubicBezierEasing',
    'import androidx.compose.animation.core.SpringSpec',
    'import androidx.compose.animation.core.spring',
    'import androidx.compose.foundation.isSystemInDarkTheme',
    'import androidx.compose.material3.MaterialTheme',
    'import androidx.compose.material3.darkColorScheme',
    'import androidx.compose.material3.lightColorScheme',
    'import androidx.compose.runtime.Composable',
    'import androidx.compose.runtime.CompositionLocalProvider',
    'import androidx.compose.runtime.Immutable',
    'import androidx.compose.runtime.staticCompositionLocalOf',
    'import androidx.compose.ui.graphics.Color',
    'import androidx.compose.ui.unit.dp',
    'import androidx.compose.ui.unit.sp',
    '',
    '/** Twelve steps of one hue. scale[9] is step 9, as in the twelve-step model. */',
    '@Immutable',
    `class ${P}Scale(private val steps: List<Color>) {`,
    '    operator fun get(step: Int): Color = steps[step - 1]',
    '}',
    '',
    '@Immutable',
    `data class ${P}Palette(${scaleNames.map((n) => `val ${n}: ${P}Scale`).join(', ')})`,
    '',
    '/** The semantic layer. Components ask for a job, never for a step. */',
    '@Immutable',
    `data class ${P}Colors(`,
    ...sem.map((s) => `    val ${s.id}: Color,`),
    `    val palette: ${P}Palette,`,
    ')',
  ];
  for (const mode of MODES) {
    out.push('', `val ${P}${cap(mode)}Colors = ${P}Colors(`, ...sem.map((s) => `    ${s.id} = Color(${argb(s[mode])}),`));
    out.push(`    palette = ${P}Palette(`);
    for (const n of scaleNames) out.push(`        ${n} = ${P}Scale(listOf(${m.scales[n][mode].map((h) => `Color(${argb(h)})`).join(', ')})),`);
    out.push('    ),', ')');
  }
  out.push('', `val Local${P}Colors = staticCompositionLocalOf { ${P}LightColors }`);
  for (const mode of MODES) {
    out.push('', `private val ${P}${cap(mode)}Scheme = ${mode}ColorScheme(`);
    const roles = materialRoles(m, mode);
    const sur = Object.fromEntries(roles);
    for (const [role, hex] of [...roles, ['background', sur.surface], ['onBackground', sur.onSurface]]) out.push(`    ${role} = Color(${argb(hex)}),`);
    out.push(')');
  }
  out.push(
    '',
    `object ${P}Tokens {`,
    ...m.space.map((s) => `    val Space${s.name} = ${s.px}.dp`),
    ...m.radius.map((s) => `    val Radius${cap(camel(s.name))} = ${s.px}.dp`),
    ...m.type.map((s) => `    val FontSize${cap(camel(s.name))} = ${s.px}.sp`),
    ...m.duration.map((d) => `    const val Dur${cap(camel(d.name))}Millis = ${d.ms}`),
    ...m.ease.map((e) => `    val Ease${cap(camel(e.name))} = CubicBezierEasing(${e.bezier.map(ktFloat).join(', ')})`),
    ...m.spring.map((s) => `    fun <T> spring${cap(s.name)}(): SpringSpec<T> = spring(dampingRatio = ${ktFloat(s.dampingRatio)}, stiffness = ${ktFloat(s.stiffness)})`),
    '}',
    '',
    '@Composable',
    `fun ${P}Theme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {`,
    `    val colors = if (darkTheme) ${P}DarkColors else ${P}LightColors`,
    `    CompositionLocalProvider(Local${P}Colors provides colors) {`,
    `        MaterialTheme(colorScheme = if (darkTheme) ${P}DarkScheme else ${P}LightScheme, content = content)`,
    '    }',
    '}',
  );
  return out.join('\n');
}

/* ── Style Dictionary ──────────────────────────────────────────────────── */

/**
 * DTCG source files ($value, $type) and one Style Dictionary config per appearance. Colours are hex strings
 * and dimensions strings ("16px"), the forms Style Dictionary's built-in transforms have long read
 * (convention); switch to the 2025.10 object forms once your version's transforms read them.
 * Semantic names sit at the root, so the css platform with prefix "sn" yields --sn-page, --sn-color-neutral-1.
 * untested: not run through Style Dictionary in this repository.
 * @returns {Record<string, object>} file path -> JSON content
 */
export function toStyleDictionary(accent, { prefix = 'sn', status = true, css } = {}) {
  const m = stackModel(accent, { status, css });
  const base = {
    space: { $type: 'dimension', ...Object.fromEntries(m.space.map((s) => [s.name, { $value: `${s.px}px` }])) },
    radius: { $type: 'dimension', ...Object.fromEntries(m.radius.map((s) => [s.name, { $value: `${s.px}px` }])) },
    'font-size': { $type: 'dimension', ...Object.fromEntries(m.type.map((s) => [s.name, { $value: `${s.rem}rem` }])) },
    dur: { $type: 'duration', ...Object.fromEntries(m.duration.map((d) => [d.name, { $value: `${d.ms}ms` }])) },
    ease: { $type: 'cubicBezier', ...Object.fromEntries(m.ease.map((e) => [e.name, { $value: e.bezier }])) },
  };
  const modeFile = (mode) => {
    const color = { $type: 'color' };
    for (const [name, s] of Object.entries(m.scales)) {
      color[name] = Object.fromEntries(s[mode].map((hex, i) => [String(i + 1), { $value: hex, $description: STEP_ROLES[i] }]));
    }
    const doc = { color };
    for (const s of m.semantic) {
      doc[s.name] = { $type: 'color', $value: s.ref ? `{color.${s.ref[0]}.${s.ref[1]}}` : s[mode], $description: s.about };
    }
    return doc;
  };
  const P = typeName(prefix);
  const config = (mode) => {
    const M = cap(mode);
    return {
      source: ['tokens/base.tokens.json', `tokens/${mode}.tokens.json`],
      platforms: {
        css: {
          transformGroup: 'css', prefix, buildPath: 'build/css/',
          files: [{ destination: `tokens.${mode}.css`, format: 'css/variables', options: { outputReferences: true, selector: mode === 'dark' ? ":root[data-theme='dark']" : ':root' } }],
        },
        scss: { transformGroup: 'scss', prefix, buildPath: 'build/scss/', files: [{ destination: `_tokens.${mode}.scss`, format: 'scss/variables' }] },
        js: { transformGroup: 'js', buildPath: 'build/js/', files: [{ destination: `tokens.${mode}.js`, format: 'javascript/es6' }] },
        'ios-swift': { transformGroup: 'ios-swift', buildPath: 'build/ios/', files: [{ destination: `${P}Tokens${M}.swift`, format: 'ios-swift/class.swift', options: { className: `${P}Tokens${M}` } }] },
        android: { transformGroup: 'android', buildPath: mode === 'dark' ? 'build/android/values-night/' : 'build/android/values/', files: [{ destination: `${prefix || 'app'}_tokens.xml`, format: 'android/resources' }] },
        compose: { transformGroup: 'compose', buildPath: 'build/compose/', files: [{ destination: `${P}Tokens${M}.kt`, format: 'compose/object', options: { className: `${P}Tokens${M}`, packageName: 'com.example.tokens' } }] },
        flutter: { transformGroup: 'flutter', buildPath: 'build/flutter/', files: [{ destination: `${prefix || 'app'}_tokens_${mode}.dart`, format: 'flutter/class.dart', options: { className: `${P}Tokens${M}` } }] },
      },
    };
  };
  return {
    'sd.light.json': config('light'),
    'sd.dark.json': config('dark'),
    'tokens/base.tokens.json': base,
    'tokens/light.tokens.json': modeFile('light'),
    'tokens/dark.tokens.json': modeFile('dark'),
  };
}

/* ── Tokens Studio ─────────────────────────────────────────────────────── */

/**
 * One Tokens Studio file (single-file storage): token sets as top-level keys, `$themes` (one theme per
 * appearance in the group "mode", which Tokens Studio maps to a Figma variable collection and its modes)
 * and `$metadata.tokenSetOrder`. Legacy keys (value, type, description) by default; `dtcg: true` writes
 * $value, $type and $description (Tokens Studio's DTCG setting, and the shape Penpot imports).
 * Type names are Tokens Studio's: color, spacing, borderRadius, fontSizes. Motion is left out: no
 * duration type was confirmed in Tokens Studio's documentation.
 */
export function toTokensStudio(accent, { status = true, css, dtcg = false } = {}) {
  const m = stackModel(accent, { status, css });
  const k = dtcg ? { value: '$value', type: '$type', description: '$description' } : { value: 'value', type: 'type', description: 'description' };
  const token = (value, type, description = '') => ({ [k.value]: value, [k.type]: type, ...(description || dtcg ? { [k.description]: description } : {}) });
  const core = {
    space: Object.fromEntries(m.space.map((s) => [s.name, token(`${s.px}px`, 'spacing')])),
    radius: Object.fromEntries(m.radius.map((s) => [s.name, token(`${s.px}px`, 'borderRadius')])),
    'font-size': Object.fromEntries(m.type.map((s) => [s.name, token(`${s.px}px`, 'fontSizes')])),
  };
  const modeSet = (mode) => ({
    color: Object.fromEntries(Object.entries(m.scales).map(([n, s]) => [n, Object.fromEntries(s[mode].map((hex, i) => [String(i + 1), token(hex, 'color', STEP_ROLES[i])]))])),
    semantic: Object.fromEntries(m.semantic.map((s) => [s.name, token(s.ref ? `{color.${s.ref[0]}.${s.ref[1]}}` : s[mode], 'color', s.about)])),
  });
  return {
    core,
    light: modeSet('light'),
    dark: modeSet('dark'),
    $themes: MODES.map((mode) => ({ id: mode, name: mode, group: 'mode', selectedTokenSets: { core: 'source', [mode]: 'enabled' } })),
    $metadata: { tokenSetOrder: ['core', 'light', 'dark'] },
  };
}

/* ── CLI ───────────────────────────────────────────────────────────────── */

const FORMATS = ['dtcg', 'resolver', 'css', 'tailwind', 'swift', 'android', 'json',
  'scss', 'less', 'js', 'ts', 'react-native', 'flutter', 'compose', 'style-dictionary', 'tokens-studio'];

/** Write a files map (path -> JSON object or text) under a directory. Returns the paths written. */
export function writeFiles(dir, files) {
  return Object.entries(files).map(([path, content]) => {
    const target = join(dir, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
    return target;
  });
}

/** Run the CLI on an argv array; returns the text to print. */
export function run(argv) {
  const flag = (name) => argv.includes(`--${name}`);
  const option = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : undefined;
  };
  const valued = new Set(['format', 'prefix', 'scale', 'mode', 'out', 'package']);
  const positional = argv.filter((a, i) => !a.startsWith('--') && !valued.has((argv[i - 1] || '').replace(/^--/, '')));

  if (option('scale') === 'motion') return JSON.stringify(motionToDTCG(readTokensCSS()), null, 2);
  if (option('scale')) {
    const css = readFileSync(new URL('../assets/tokens.css', import.meta.url), 'utf8');
    return JSON.stringify(scaleToDTCG(css, option('scale')), null, 2);
  }
  const format = option('format');
  if (!format || !positional[0] && format !== 'resolver') {
    return `Usage:
  node tokens.mjs <colour> --format ${FORMATS.join('|')} [--prefix sn] [--no-status] [--mode light|dark] [--srgb] [--hex]
  node tokens.mjs --scale space|radius|type|motion
  Stack formats take --prefix and --no-status; compose takes --package <name>; style-dictionary takes --out <dir>;
  tokens-studio takes --dtcg.`;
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
    case 'scss': return toSCSS(accent, { status, ...(prefix !== undefined && { prefix }) });
    case 'less': return toLess(accent, { status, ...(prefix !== undefined && { prefix }) });
    case 'js': return toJS(accent, { status });
    case 'ts': return toTS(accent, { status });
    case 'react-native': return toReactNative(accent, { status });
    case 'flutter': return toFlutter(accent, { status, ...(prefix !== undefined && { prefix }) });
    case 'compose': return toCompose(accent, { status, ...(prefix !== undefined && { prefix }), ...(option('package') && { packageName: option('package') }) });
    case 'tokens-studio': return json(toTokensStudio(accent, { status, dtcg: flag('dtcg') }));
    case 'style-dictionary': {
      const files = toStyleDictionary(accent, { status, ...(prefix !== undefined && { prefix }) });
      if (!option('out')) return json(files);
      return writeFiles(option('out'), files).map((p) => `wrote ${p}`).join('\n');
    }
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
