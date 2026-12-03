// Run: node tests/tokens.test.mjs  — design-token output: DTCG, CSS, Tailwind, Swift, Android, JSON, scales
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { contrast } from '../skills/second-nature/assets/color.js';
import {
  toDTCG, toResolver, flattenTokens, resolveValue, toCSSTokens, toTailwind, toSwift, toAndroid,
  toPlainJSON, parseScale, scaleToDTCG, semanticNames, build, run,
} from '../skills/second-nature/scripts/tokens.mjs';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

const ACCENT = '#D11F41';
const SCALES = ['neutral', 'accent', 'success', 'warning', 'danger'];
const css = readFileSync(new URL('../skills/second-nature/assets/tokens.css', import.meta.url), 'utf8');
const cli = fileURLToPath(new URL('../skills/second-nature/scripts/tokens.mjs', import.meta.url));

test('DTCG output is JSON and every leaf has $value and a $type', () => {
  const doc = JSON.parse(JSON.stringify(toDTCG(ACCENT)));
  const leaves = [...flattenTokens(doc)];
  assert.equal(leaves.length, SCALES.length * 12 + semanticNames().length);
  for (const { path, token, type } of leaves) {
    assert.ok(token.$value !== undefined, `${path.join('.')} has $value`);
    assert.ok(type, `${path.join('.')} has a $type, own or inherited`);
  }
});

test('DTCG colours are structured objects with a hex fallback; --hex gives strings', () => {
  const doc = toDTCG(ACCENT);
  const v = doc.color.accent['9'].$value;
  assert.equal(v.colorSpace, 'oklch');
  assert.equal(v.components.length, 3);
  assert.match(v.hex, /^#[0-9a-f]{6}$/);
  assert.equal(v.alpha, 1);
  assert.match(toDTCG(ACCENT, { hex: true }).color.accent['9'].$value, /^#[0-9a-f]{6}$/);
});

test('every DTCG alias resolves to an existing token', () => {
  for (const mode of ['both', 'light', 'dark']) {
    const doc = toDTCG(ACCENT, { mode });
    let aliases = 0;
    for (const { token } of flattenTokens(doc)) {
      if (typeof token.$value === 'string' && token.$value.startsWith('{')) {
        aliases++;
        assert.equal(typeof resolveValue(doc, token.$value), 'object', 'resolves to a colour');
      }
    }
    assert.ok(aliases >= 8, `semantic aliases present in ${mode}`);
  }
  assert.throws(() => resolveValue(toDTCG(ACCENT), '{color.nope.1}'));
});

test('light and dark are both present, and they differ', () => {
  const both = toDTCG(ACCENT);
  const t = both.color.neutral['1'];
  const ext = t.$extensions['com.second-nature'].dark;
  assert.ok(ext, 'dark value in extensions');
  assert.notEqual(t.$value.hex, ext.hex);
  const light = toDTCG(ACCENT, { mode: 'light' });
  const dark = toDTCG(ACCENT, { mode: 'dark' });
  assert.equal(light.color.neutral['1'].$extensions, undefined, 'core file has no extensions');
  assert.equal(dark.color.neutral['1'].$value.hex, ext.hex);
  const r = toResolver();
  assert.equal(r.version, '2025.10');
  assert.deepEqual(Object.keys(r.modifiers.theme.contexts), ['light', 'dark']);
});

test('--no-status drops the status scales and their aliases', () => {
  const doc = toDTCG(ACCENT, { status: false });
  assert.equal(doc.color.success, undefined);
  assert.equal(doc.semantic.danger, undefined);
  assert.ok(doc.semantic.accent);
});

test('CSS output uses light-dark() and carries the semantic names', () => {
  const out = toCSSTokens(ACCENT);
  assert.ok(out.includes('light-dark('));
  for (const name of semanticNames()) assert.ok(out.includes(`--sn-${name}`), name);
  assert.ok(out.includes('--sn-text-secondary: var(--sn-neutral-11);'));
  assert.ok(out.trim().endsWith('}'));
  assert.ok(toCSSTokens(ACCENT, { prefix: 'acme' }).includes('--acme-page: var(--acme-neutral-1);'));
});

test('Tailwind output opens @theme and names --color-accent-9', () => {
  const out = toTailwind(ACCENT);
  assert.match(out, /@theme \{/);
  assert.ok(out.includes('--color-accent-9: light-dark('));
  assert.ok(out.includes('@theme inline {'));
  assert.ok(out.includes('--color-text-secondary: var(--color-neutral-11);'));
  assert.equal((out.match(/--color-(neutral|accent|success|warning|danger)-\d+: light-dark/g) || []).length, 60);
});

test('Swift has one entry per step and per semantic name', () => {
  const out = toSwift(ACCENT);
  for (const s of SCALES) {
    for (let i = 1; i <= 12; i++) assert.ok(out.includes(`static let sn${s[0].toUpperCase() + s.slice(1)}${i} =`), `${s} ${i}`);
  }
  for (const n of ['snPage', 'snTextSecondary', 'snOnAccent', 'snDanger']) assert.ok(out.includes(`static let ${n} =`), n);
  assert.ok(out.startsWith('// untested'));
});

test('Android has two labelled blocks with one colour per step', () => {
  const out = toAndroid(ACCENT);
  assert.ok(out.includes('res/values/colors.xml') && out.includes('res/values-night/colors.xml'));
  const [light, night] = out.split('<!-- res/values-night');
  const entry = /<color name="(neutral|accent|success|warning|danger)_\d+">#FF[0-9A-F]{6}</g;
  assert.equal((light.match(entry) || []).length, 60);
  assert.equal((night.match(entry) || []).length, 60);
  assert.ok(light.includes('<color name="text_secondary">@color/neutral_11</color>'));
  assert.ok(light.includes('name="on_accent"') && night.includes('name="on_accent"'));
});

test('plain JSON is hex for both modes', () => {
  const j = toPlainJSON(ACCENT);
  assert.match(j.light.neutral['1'], /^#[0-9a-f]{6}$/);
  assert.match(j.dark.accent['12'], /^#[0-9a-f]{6}$/);
  assert.equal(Object.keys(j.light.neutral).length, 12);
  assert.equal(Object.keys(j.semantic.dark).length, semanticNames().length);
});

test('semantic text meets 4.5:1 on page and surface in both modes, for several accents', () => {
  for (const accent of ['#D11F41', '#3b6ff5', '#ffcc00', '#2a9d8f']) {
    const { semantic } = build(accent);
    for (const mode of ['light', 'dark']) {
      for (const fg of ['text', 'text-secondary']) {
        for (const bg of ['page', 'surface']) {
          const ratio = contrast(semantic[fg][mode], semantic[bg][mode]);
          assert.ok(ratio >= 4.5, `${accent} ${mode} ${fg} on ${bg}: ${ratio.toFixed(2)}`);
        }
      }
      assert.ok(contrast(semantic['on-accent'][mode], semantic.accent[mode]) >= 4.5, `${accent} ${mode} on-accent`);
    }
  }
});

test('space and radius scales parse to numbers; type to rem', () => {
  const space = parseScale(css, 'space');
  assert.ok(space.length >= 10);
  assert.deepEqual(space[0], { name: '1', value: 4, unit: 'px' });
  for (const s of space) assert.ok(Number.isFinite(s.value) && s.unit === 'px');
  const radius = parseScale(css, 'radius');
  assert.ok(radius.some((r) => r.name === 'md' && r.value === 14));
  assert.ok(radius.some((r) => r.name === 'full' && r.value === 9999));
  const type = parseScale(css, 'type');
  assert.ok(type.some((t) => t.name === 'body' && t.value === 1.0625 && t.unit === 'rem'));
  assert.ok(!type.some((t) => t.name === 'display'), 'clamp() sizes are skipped');
  const dtcg = scaleToDTCG(css, 'space');
  assert.equal(dtcg.space.$type, 'dimension');
  assert.deepEqual(dtcg.space['4'].$value, { value: 16, unit: 'px' });
  assert.throws(() => parseScale(css, 'nope'));
});

test('the CLI runs each format and the scales', () => {
  for (const f of ['dtcg', 'css', 'tailwind', 'swift', 'android', 'json', 'resolver']) {
    const out = execFileSync(process.execPath, [cli, ACCENT, '--format', f], { encoding: 'utf8' });
    assert.ok(out.length > 100, f);
  }
  JSON.parse(execFileSync(process.execPath, [cli, '--scale', 'radius'], { encoding: 'utf8' }));
});


test('--srgb gives sRGB colour objects that agree with their hex, in every mode', () => {
  const doc = toDTCG(ACCENT, { srgb: true });
  const tokens = [...Object.values(doc.color.accent), ...Object.values(doc.color.neutral)].filter((x) => x && x.$value);
  assert.ok(tokens.length >= 24);
  for (const token of tokens) {
    for (const v of [token.$value, token.$extensions['com.second-nature'].dark]) {
      assert.equal(v.colorSpace, 'srgb');
      assert.equal(v.components.length, 3);
      for (const c of v.components) assert.ok(c >= 0 && c <= 1, 'component in range');
      const back = '#' + v.components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
      assert.equal(back, v.hex);
    }
  }
  assert.equal(doc.semantic['on-accent'].$value.colorSpace, 'srgb');
  assert.equal(doc.semantic.accent.$value, '{color.accent.9}');
  const cli = JSON.parse(run([ACCENT, '--format', 'dtcg', '--mode', 'dark', '--srgb']));
  assert.equal(cli.color.accent['9'].$value.colorSpace, 'srgb');
  assert.equal(cli.color.accent['9'].$extensions, undefined);
  assert.equal(JSON.parse(run([ACCENT, '--format', 'dtcg'])).color.accent['9'].$value.colorSpace, 'oklch');
});

/* ── Stack formats ─────────────────────────────────────────────────────── */

import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SPRINGS } from '../skills/second-nature/assets/physics.js';
import {
  stackModel, themeData, toSCSS, toLess, toJS, toTS, toReactNative, toFlutter, toCompose,
  toStyleDictionary, toTokensStudio, motionToDTCG, parseMotion, materialRoles, jsLiteral, writeFiles,
} from '../skills/second-nature/scripts/tokens.mjs';

/** Brackets balance once comments and string literals are removed (a structural parse for Dart, Kotlin, Sass, Less). */
function balanced(src) {
  const stack = [];
  const open = { ')': '(', ']': '[', '}': '{' };
  let quote = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 1; continue; }
    if (c === '"' || c === "'") quote = c;
    else if ('([{'.includes(c)) stack.push(c);
    else if (')]}'.includes(c) && stack.pop() !== open[c]) return false;
  }
  return stack.length === 0 && quote === null;
}
const code = (src) => src.split('\n').filter((l) => !/^\s*\/\//.test(l)); // lines that are not comments
const COLOURS = SCALES.length * 12 + semanticNames().length; // primitives plus semantic names, per appearance

const tmp = mkdtempSync(join(tmpdir(), 'sn-tokens-'));
const writeTmp = (name, text) => { const p = join(tmp, name); writeFileSync(p, text); return p; };
const jsPath = writeTmp('theme.mjs', toJS(ACCENT));
const jsModule = await import(pathToFileURL(jsPath).href);
const rnSource = toReactNative(ACCENT).replace("import { useColorScheme } from 'react-native';", 'let scheme = null; const useColorScheme = () => scheme; export const setScheme = (s) => { scheme = s; };');
const rnModule = await import(pathToFileURL(writeTmp('theme.native.mjs', rnSource)).href);
const tsPath = writeTmp('theme.ts', toTS(ACCENT));
const tsModule = process.features?.typescript ? await import(pathToFileURL(tsPath).href) : null;

test('stack model: hex per appearance, scales from tokens.css, springs from physics.js', () => {
  const m = stackModel(ACCENT, { css });
  for (const s of SCALES) for (const mode of ['light', 'dark']) assert.equal(m.scales[s][mode].length, 12);
  assert.deepEqual(m.space[3], { name: '4', px: 16 });
  assert.ok(m.type.some((t) => t.name === 'body' && t.px === 17));
  assert.equal(m.spring.length, Object.keys(SPRINGS).length);
  assert.ok(m.error.light && m.onError.dark, 'Material error colours exist even with --no-status');
  assert.ok(stackModel(ACCENT, { css, status: false }).error.light);
});

test('motion: defaults only (the reduced-motion block is ignored), as DTCG duration, cubicBezier and number', () => {
  const { duration, ease, curve } = parseMotion(css);
  assert.deepEqual(duration.find((d) => d.name === 'base'), { name: 'base', ms: 240 });
  assert.deepEqual(ease.find((e) => e.name === 'out').bezier, [0.22, 1, 0.36, 1]);
  assert.ok(curve.every((c) => c.linear.startsWith('linear(') && c.ms > 0) && curve.length >= 6);
  const doc = motionToDTCG(css);
  assert.deepEqual(doc.duration.fast.$value, { value: 160, unit: 'ms' });
  for (const { token, type } of flattenTokens(doc)) {
    assert.ok(type, 'every motion token has a type');
    if (type === 'cubicBezier') {
      assert.equal(token.$value.length, 4);
      assert.ok(token.$value[0] >= 0 && token.$value[0] <= 1 && token.$value[2] >= 0 && token.$value[2] <= 1, 'x in 0..1');
    }
  }
  assert.ok(Math.abs(doc.spring.smooth.stiffness.$value - SPRINGS.smooth.stiffness) < 0.01);
  assert.equal(JSON.parse(run(['--scale', 'motion'])).duration.$type, 'duration');
});

test('scss: balanced, two complete maps, !default variables, scales and a theme mixin', () => {
  const out = toSCSS(ACCENT);
  assert.ok(balanced(out));
  assert.ok(out.indexOf("@use 'sass:map';") < out.indexOf('$sn-colors-light'), '@use comes first');
  for (const mode of ['light', 'dark']) {
    const block = out.slice(out.indexOf(`$sn-colors-${mode}: (`), out.indexOf(');', out.indexOf(`$sn-colors-${mode}: (`)));
    assert.equal((block.match(/^ {2}'[a-z0-9-]+': #[0-9a-f]{6},$/gm) || []).length, COLOURS, mode);
  }
  for (const line of code(out)) {
    if (/^\$/.test(line) && !line.endsWith('(')) assert.match(line, /^\$[a-z0-9-]+: .+;$/, line.slice(0, 60));
  }
  assert.ok(out.includes('$sn-space-4: 16px !default;') && out.includes('$sn-dur-fast: 160ms !default;'));
  assert.ok(out.includes('$sn-text-secondary: #') && out.includes('@mixin sn-theme($mode'));
  assert.ok(out.includes('--sn-#{$name}: #{$value};'));
  assert.ok(toSCSS(ACCENT, { prefix: 'acme' }).includes('@mixin acme-theme('));
});

test('less: balanced, variables end in semicolons, maps per appearance, springs escaped', () => {
  const out = toLess(ACCENT);
  assert.ok(balanced(out));
  for (const line of code(out)) {
    if (/^@[a-z0-9-]+:/.test(line) && !line.endsWith('{')) assert.match(line, /^@[a-z0-9-]+: .+;$/, line.slice(0, 60));
  }
  assert.equal((out.match(/^ {2}[a-z0-9-]+: #[0-9a-f]{6};$/gm) || []).length, COLOURS * 2);
  assert.ok(out.includes('@sn-colors-dark: {') && out.includes('@sn-radius-md: 14px;'));
  assert.match(out, /@sn-spring-smooth: ~"linear\([^"]+\)";/);
});

test('js: node --check passes, and the module exports the theme data', () => {
  execFileSync(process.execPath, ['--check', jsPath]);
  const data = themeData(stackModel(ACCENT, { css }));
  assert.deepEqual({ ...jsModule.colors }, JSON.parse(JSON.stringify(data.colors)));
  assert.equal(jsModule.space[4], 16);
  assert.equal(jsModule.radius['2xl'], 38);
  assert.deepEqual(jsModule.easing.out, [0.22, 1, 0.36, 1]);
  assert.equal(jsModule.themeFor('dark').color.page, data.colors.dark.page);
  assert.equal(jsModule.themeFor(null).scheme, 'light');
  assert.equal(jsModule.default, jsModule.theme);
  const c = jsModule.colors.light;
  assert.ok(contrast(c.textSecondary, c.surface) >= 4.5 && contrast(c.onAccent, c.accent) >= 4.5);
  assert.equal(jsLiteral({ a: 1, 'b-c': [1, 2], 3: 'x\'y' }), "{\n  3: 'x\\'y',\n  a: 1,\n  'b-c': [1, 2],\n}");
});

test('ts: types and as const are present; Node strips them and gets the same values as js', () => {
  const out = toTS(ACCENT);
  assert.ok(out.includes('} as const;') && out.includes('export type SemanticColor = '));
  assert.ok(out.includes('export function themeFor(scheme: string | null | undefined)'));
  if (tsModule) {
    assert.deepEqual(JSON.parse(JSON.stringify(tsModule.theme)), JSON.parse(JSON.stringify(jsModule.theme)));
  } else {
    console.log('      (this Node cannot strip types: TS import skipped)');
  }
});

test('react-native: imports useColorScheme; useTheme follows it, null means light', () => {
  const out = toReactNative(ACCENT);
  assert.ok(out.includes("import { useColorScheme } from 'react-native';"));
  execFileSync(process.execPath, ['--check', writeTmp('rn-check.mjs', out)]);
  rnModule.setScheme('dark');
  assert.equal(rnModule.useTheme().color.page, jsModule.colors.dark.page);
  rnModule.setScheme(null);
  assert.equal(rnModule.useTheme().scheme, 'light');
  assert.ok(rnModule.spring.smooth.stiffness > 0 && rnModule.spring.smooth.mass === 1);
});

test('flutter: balanced Dart with a ThemeExtension, required ColorScheme roles and no deprecated ones', () => {
  const out = toFlutter(ACCENT);
  assert.ok(out.includes('// untested'));
  assert.ok(balanced(out));
  assert.ok(out.includes('class SnColors extends ThemeExtension<SnColors>'));
  for (const fn of ['copyWith(', 'lerp(ThemeExtension<SnColors>? other, double t)']) assert.ok(out.includes(fn), fn);
  for (const mode of ['Light', 'Dark']) {
    const start = out.indexOf(`const ColorScheme sn${mode}ColorScheme = ColorScheme(`);
    const block = out.slice(start, out.indexOf(');', start));
    for (const role of ['brightness', 'primary', 'onPrimary', 'secondary', 'onSecondary', 'error', 'onError', 'surface', 'onSurface']) {
      assert.match(block, new RegExp(`\\n  ${role}: `), `${mode} ${role}`);
    }
    for (const gone of ['background', 'onBackground', 'surfaceVariant']) assert.ok(!new RegExp(`\\n  ${gone}: `).test(block), `${gone} is deprecated`);
  }
  const fields = [...out.matchAll(/^ {2}final Color (\w+);$/gm)].map((x) => x[1]);
  assert.equal(fields.length, semanticNames().length);
  for (const f of fields) assert.ok(out.includes(`${f}: Color.lerp(${f}, other.${f}, t)!,`) && out.includes(`${f}: ${f} ?? this.${f},`), f);
  assert.equal((out.match(/Color\(0xFF[0-9A-F]{6}\)/g) || []).length, COLOURS * 2 + materialRoles(stackModel(ACCENT, { css }), 'light').length * 2);
  assert.ok(out.includes('static const Duration durFast = Duration(milliseconds: 160);'));
  assert.ok(out.includes('static const Cubic easeOut = Cubic(0.22, 1.0, 0.36, 1.0);'));
  assert.match(out, /static const SpringDescription springSmooth = SpringDescription\(mass: 1\.0, stiffness: [\d.]+, damping: [\d.]+\);/);
});

test('compose: balanced Kotlin; colour-scheme arguments are all real Material 3 parameters', () => {
  const out = toCompose(ACCENT, { packageName: 'com.acme.theme' });
  assert.ok(out.includes('// untested') && out.includes('package com.acme.theme'));
  assert.ok(balanced(out));
  // Parameter names of lightColorScheme/darkColorScheme (androidx.compose.material3 reference, December 2026).
  const allowed = new Set('primary onPrimary primaryContainer onPrimaryContainer inversePrimary secondary onSecondary secondaryContainer onSecondaryContainer tertiary onTertiary tertiaryContainer onTertiaryContainer background onBackground surface onSurface surfaceVariant onSurfaceVariant surfaceTint inverseSurface inverseOnSurface error onError errorContainer onErrorContainer outline outlineVariant scrim surfaceBright surfaceContainer surfaceContainerHigh surfaceContainerHighest surfaceContainerLow surfaceContainerLowest surfaceDim'.split(' '));
  for (const mode of ['light', 'dark']) {
    const start = out.indexOf(`${mode}ColorScheme(`);
    const args = [...out.slice(start, out.indexOf('\n)', start)).matchAll(/^ {4}(\w+) = Color\(0xFF[0-9A-F]{6}\),$/gm)].map((x) => x[1]);
    assert.ok(args.length >= 18, `${mode} has its roles`);
    for (const a of args) assert.ok(allowed.has(a), `${a} is a ${mode}ColorScheme parameter`);
  }
  assert.ok(out.includes('val Space4 = 16.dp') && out.includes('val FontSizeBody = 17.sp'));
  assert.ok(out.includes('fun <T> springSmooth(): SpringSpec<T> = spring(dampingRatio = 1f, stiffness = '));
  assert.ok(out.includes('fun SnTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit)'));
});

test('style-dictionary: configs point at files that exist, with built-in formats, and every alias resolves', () => {
  const files = toStyleDictionary(ACCENT);
  const formats = new Set(['css/variables', 'scss/variables', 'javascript/es6', 'ios-swift/class.swift', 'android/resources', 'compose/object', 'flutter/class.dart']);
  const groups = new Set(['css', 'scss', 'js', 'ios-swift', 'android', 'compose', 'flutter']);
  for (const mode of ['light', 'dark']) {
    const config = JSON.parse(JSON.stringify(files[`sd.${mode}.json`]));
    for (const src of config.source) assert.ok(files[src], src);
    for (const platform of Object.values(config.platforms)) {
      assert.ok(groups.has(platform.transformGroup), platform.transformGroup);
      for (const f of platform.files) assert.ok(formats.has(f.format), f.format);
    }
    const merged = { ...files['tokens/base.tokens.json'], ...files[`tokens/${mode}.tokens.json`] };
    let aliases = 0;
    for (const { token, type } of flattenTokens(merged)) {
      assert.ok(type, 'typed');
      if (typeof token.$value === 'string' && token.$value.startsWith('{')) {
        aliases++;
        assert.match(resolveValue(merged, token.$value), /^#[0-9a-f]{6}$/);
      }
    }
    assert.ok(aliases >= 5);
  }
  const dir = join(tmp, 'sd');
  run([ACCENT, '--format', 'style-dictionary', '--out', dir]);
  assert.equal(JSON.parse(readFileSync(join(dir, 'tokens', 'dark.tokens.json'), 'utf8')).page.$value, '{color.neutral.1}');
  assert.equal(writeFiles(join(tmp, 'w'), { 'a/b.txt': 'x' }).length, 1);
});

test('tokens-studio: sets, $themes and $metadata agree; aliases resolve inside each theme', () => {
  for (const dtcg of [false, true]) {
    const doc = JSON.parse(run([ACCENT, '--format', 'tokens-studio', ...(dtcg ? ['--dtcg'] : [])]));
    const v = dtcg ? '$value' : 'value';
    const sets = Object.keys(doc).filter((k) => !k.startsWith('$'));
    assert.deepEqual(doc.$metadata.tokenSetOrder, sets);
    for (const theme of doc.$themes) {
      assert.ok(theme.id && theme.name && theme.group === 'mode');
      const enabled = Object.keys(theme.selectedTokenSets);
      for (const s of enabled) assert.ok(sets.includes(s), s);
      const merged = Object.assign({}, ...enabled.map((s) => doc[s]));
      for (const [name, token] of Object.entries(merged.semantic)) {
        const ref = token[v];
        if (!ref.startsWith('{')) continue;
        let node = merged;
        for (const part of ref.slice(1, -1).split('.')) node = node[part];
        assert.match(node[v], /^#[0-9a-f]{6}$/, `${theme.name} ${name}`);
      }
    }
    assert.equal(doc.core.radius.md[v], '14px');
    assert.equal(doc.core.space['4'][dtcg ? '$type' : 'type'], 'spacing');
    if (dtcg) assert.equal(doc.core.space['4'].$description, '', 'DTCG mode always writes a description');
  }
});

test('the CLI runs every stack format', () => {
  for (const f of ['scss', 'less', 'js', 'ts', 'react-native', 'flutter', 'compose', 'style-dictionary', 'tokens-studio']) {
    const out = execFileSync(process.execPath, [cli, ACCENT, '--format', f, '--no-status'], { encoding: 'utf8' });
    assert.ok(out.length > 500, f);
  }
  assert.ok(run([ACCENT, '--format', 'compose', '--package', 'org.x.ui']).includes('package org.x.ui'));
});

rmSync(tmp, { recursive: true, force: true });

console.log(`\n${passed} passed`);
