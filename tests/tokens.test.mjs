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

console.log(`\n${passed} passed`);
