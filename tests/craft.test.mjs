// Run: node tests/craft.test.mjs   — colour maths, tactile helpers, effort model
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  parse, toHex, toCSS, contrast, apca, onColor, ensureContrast, fit, inSRGB, maxChroma,
  harmony, scale, palette, paletteToCSS, STEP_ROLES,
} from '../skills/second-nature/assets/color.js';
import { snapTo, detentsCrossed, angleAt, angleDelta, sequenceMatcher, KONAMI } from '../skills/second-nature/assets/tactile.js';
import { klm, fitts, hick, steer } from '../skills/second-nature/scripts/effort.mjs';
import { gridSVG, checkSVG, KEYLINES } from '../skills/second-nature/scripts/mark.mjs';

const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

test('hex survives a round trip through OKLCH', () => {
  for (const hex of ['#d11f41', '#3b6ff5', '#ffcc00', '#000000', '#ffffff', '#808080', '#00ff00', '#123456']) {
    assert.equal(toHex(parse(hex)), hex);
  }
  assert.equal(toHex(parse('#abc')), '#aabbcc');
});

test('matches published OKLCH values', () => {
  const red = parse('#ff0000'); // Ottosson: L 0.628, C 0.258, h 29.2
  close(red.l, 0.628, 0.001, 'L'); close(red.c, 0.2577, 0.001, 'C'); close(red.h, 29.23, 0.05, 'h');
  close(parse('#ffffff').l, 1, 1e-6, 'white L');
  close(parse('#808080').c, 0, 1e-4, 'grey has no chroma');
  assert.deepEqual(parse('oklch(62.8% 0.258 29.2)'), { l: 0.628, c: 0.258, h: 29.2 });
});

test('WCAG contrast: known pairs', () => {
  close(contrast('#000', '#fff'), 21, 1e-9, 'black on white');
  close(contrast('#fff', '#fff'), 1, 1e-9, 'white on white');
  close(contrast('#777777', '#ffffff'), 4.48, 0.01, '#777 just fails AA');
  close(contrast('#767676', '#ffffff'), 4.54, 0.01, '#767676 just passes AA');
  assert.equal(contrast('#123', '#fed'), contrast('#fed', '#123'));
});

test('APCA: reference values and polarity', () => {
  close(apca('#000000', '#ffffff'), 106.0, 0.1, 'black on white');
  close(apca('#ffffff', '#000000'), -107.9, 0.1, 'white on black');
  close(apca('#888888', '#ffffff'), 63.1, 0.1, 'grey on white');
  close(apca('#ffffff', '#888888'), -68.5, 0.1, 'white on grey');
  assert.equal(apca('#444', '#444'), 0);
});

test('gamut fitting keeps lightness and hue, and only ever reduces chroma', () => {
  const wild = { l: 0.7, c: 0.4, h: 150 };
  assert.equal(inSRGB(wild), false);
  const f = fit(wild);
  assert.equal(inSRGB(f), true);
  assert.equal(f.l, 0.7); assert.equal(f.h, 150); assert.ok(f.c < 0.4 && f.c > 0.1);
  close(maxChroma(0.7, 150), f.c, 1e-9, 'maxChroma agrees');
  assert.deepEqual(fit({ l: 0.5, c: 0.05, h: 20 }), { l: 0.5, c: 0.05, h: 20 });
});

test('label colour follows the conformance line first', () => {
  assert.equal(onColor('#d11f41'), '#ffffff');
  assert.equal(onColor('#ffcc00'), '#000000');
  assert.equal(onColor('#111111'), '#ffffff');
  for (const bg of ['#d11f41', '#ffcc00', '#3b6ff5', '#0a7d4f', '#7c3aed', '#f97316']) {
    assert.ok(contrast(onColor(bg), bg) >= 4.5, `label on ${bg}`);
  }
});

test('ensureContrast reaches the ratio and keeps the hue', () => {
  const c = ensureContrast('#f3868a', '#ffffff', 4.5);
  assert.ok(contrast(c, '#ffffff') >= 4.5);
  close(c.h, parse('#f3868a').h, 0.01, 'hue');
});

test('harmony returns the base hue first and stays in 0–360', () => {
  assert.deepEqual(harmony(20, 'split-complementary'), [20, 170, 230]);
  assert.deepEqual(harmony(300, 'triadic'), [300, 60, 180]);
  assert.deepEqual(harmony(10, 'analogous'), [10, 340, 40]);
  assert.throws(() => harmony(0, 'rainbow'));
});

test('a scale has twelve displayable steps, ordered by lightness, with readable text steps', () => {
  assert.equal(STEP_ROLES.length, 12);
  for (const hue of [25, 75, 150, 257, 320]) {
    const s = scale({ hue, chroma: 0.17 });
    for (const mode of ['light', 'dark']) {
      assert.equal(s[mode].length, 12);
      assert.ok(s[mode].every(inSRGB), `in gamut ${hue} ${mode}`);
      const bg = s[mode].slice(0, 8).map((c) => c.l);
      const sorted = [...bg].sort((a, b) => (mode === 'light' ? b - a : a - b));
      assert.deepEqual(bg, sorted, `steps 1–8 monotonic ${hue} ${mode}`);
      assert.ok(contrast(s[mode][10], s[mode][1]) >= 4.5, `step 11 on 2, hue ${hue} ${mode}`);
      assert.ok(contrast(s[mode][11], s[mode][1]) >= 7, `step 12 on 2, hue ${hue} ${mode}`);
    }
  }
});

test('a palette from any accent passes its required checks', () => {
  for (const accent of ['#D11F41', '#3b6ff5', '#ffcc00', '#111111', '#0a7d4f', '#7c3aed', '#f97316', '#e5e5e5']) {
    const p = palette({ accent });
    const failures = p.checks.filter((c) => !c.pass && !c.advice);
    assert.deepEqual(failures, [], `required checks for ${accent}`);
    assert.equal(toHex(p.scales.accent.light[8]), toHex(parse(accent)), 'the solid step is the colour given');
  }
  const css = paletteToCSS(palette({ accent: '#D11F41' }));
  assert.match(css, /--sn-accent-9: light-dark\(oklch\(/);
  assert.match(css, /color-scheme: light dark/);
  assert.equal((css.match(/--sn-neutral-\d+:/g) || []).length, 12);
});

test('neutrals carry an even whisper of the accent hue', () => {
  const n = palette({ accent: '#3b6ff5' }).scales.neutral.light;
  assert.ok(n.slice(1, 8).every((c) => c.c > 0.006 && c.c < 0.02));
});

test('snapping and detent counting', () => {
  assert.equal(snapTo(0.30000000000000004, 0.1), 0.3);
  assert.equal(snapTo(7.4, 5), 5);
  assert.equal(snapTo(7.6, 5), 10);
  assert.equal(snapTo(13, 5, 1), 11);
  assert.equal(detentsCrossed(0, 3.4, 1), 3);
  assert.equal(detentsCrossed(2.9, 3.1, 1), 0);
  assert.equal(detentsCrossed(10, 4, 2), 3);
  assert.equal(detentsCrossed(1, 2, 0), 0);
});

test('angles: twelve o’clock is zero, clockwise is positive, and the seam does not jump', () => {
  close(angleAt(0, -10, 0, 0), 0, 1e-9, 'up');
  close(angleAt(10, 0, 0, 0), 90, 1e-9, 'right');
  close(angleAt(-10, 0, 0, 0), -90, 1e-9, 'left');
  close(Math.abs(angleAt(0, 10, 0, 0)), 180, 1e-9, 'down');
  assert.equal(angleDelta(170, -170), 20);
  assert.equal(angleDelta(-170, 170), -20);
  assert.equal(angleDelta(10, 40), 30);
});

test('key sequences: completes, restarts on a wrong key, ignores letter case', () => {
  const m = sequenceMatcher(KONAMI);
  const keys = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'B', 'A'];
  assert.deepEqual(keys.map(m), [false, false, false, false, false, false, false, false, false, true]);
  const abc = sequenceMatcher(['a', 'b', 'c']);
  assert.deepEqual(['a', 'b', 'x', 'a', 'a', 'b', 'c'].map(abc), [false, false, false, false, false, false, true]);
});

test('keystroke-level model adds up', () => {
  const r = klm('M P B  M H K*12  W1.5');
  close(r.seconds, 1.35 + 1.1 + 0.2 + 1.35 + 0.4 + 2.4 + 1.5, 1e-9, 'total');
  assert.equal(r.actions, 15);
  close(r.totals.K, 2.4, 1e-9, 'typing');
  assert.throws(() => klm('M Q'));
});

test('Fitts, Hick and steering behave as their laws say', () => {
  close(fitts(700, 100).bits, 3, 1e-9, 'log2(8)');
  assert.ok(fitts(600, 88).seconds < fitts(600, 44).seconds);
  close(fitts(300, 44).bits, fitts(600, 88).bits, 1e-9, 'halving distance equals doubling width');
  close(hick(7).bits, 3, 1e-9, 'log2(8)');
  close(steer(240, 28).index, 240 / 28, 1e-9, 'tunnel index');
  close(steer(480, 28).seconds - steer(240, 28).seconds, steer(240, 28).seconds - 0.1, 1e-9, 'steering is linear');
});

test('construction grids are valid SVG with the keyline shapes', () => {
  const app = gridSVG();
  assert.match(app, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 1024 1024"/);
  assert.equal((app.match(/<circle /g) || []).length, 2, 'keyline circle and maskable safe circle');
  assert.ok(app.includes(`r="${(1024 * KEYLINES.maskableSafe) / 2}"`));
  const icon = gridSVG({ icon: true });
  assert.match(icon, /viewBox="0 0 24 24"/);
  assert.ok(icon.includes('width="18" height="18"') && icon.includes('r="10"'));
  assert.deepEqual(checkSVG(app).filter((r) => r.level === 'fail'), []);
});

test('SVG checks catch what breaks a mark and pass a clean icon', () => {
  const bad = checkSVG('<svg width="24" height="24"><text>a</text><image href="x.png"/><path fill="#ff0000" d="M0 0"/></svg>');
  const fails = bad.filter((r) => r.level === 'fail').map((r) => r.message).join(' ');
  assert.match(fails, /viewBox/);
  assert.match(fails, /text/);
  assert.match(fails, /embedded image/);
  assert.ok(bad.some((r) => r.level === 'warn' && /Fixed width/.test(r.message)));
  const good = checkSVG('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16v16H4z"/></svg>');
  assert.ok(good.every((r) => r.level === 'ok'), JSON.stringify(good));
  assert.equal(checkSVG('<div></div>')[0].level, 'fail');
});

test('the shipped tokens meet the floor they set: labels on the accent, and the focus ring against the page', () => {
  const css = readFileSync(new URL('../skills/second-nature/assets/tokens.css', import.meta.url), 'utf8');
  const pair = (name) => {
    const m = css.match(new RegExp(`--sn-${name}:\\s*light-dark\\(((?:[^(),]|\\([^()]*\\))+),\\s*((?:[^(),]|\\([^()]*\\))+)\\)`));
    assert.ok(m, `--sn-${name} is a light-dark() pair`);
    return { light: toHex(parse(m[1].trim())), dark: toHex(parse(m[2].trim())) };
  };
  const accent = pair('accent');
  const onAccent = pair('on-accent');
  const page = pair('bg');
  for (const mode of ['light', 'dark']) {
    assert.ok(contrast(onAccent[mode], accent[mode]) >= 4.5, `label on accent, ${mode}: ${contrast(onAccent[mode], accent[mode]).toFixed(2)}`);
    assert.ok(contrast(accent[mode], page[mode]) >= 3, `focus ring (accent) against the page, ${mode}`);
  }
  assert.match(css, /--sn-focus-ring:[^;]*var\(--sn-accent\)\s*;/, 'the focus ring is the solid accent, not a tint of it');
});

test('every colour that carries words meets 4.5:1 on every surface, in both appearances', () => {
  const css = readFileSync(new URL('../skills/second-nature/assets/tokens.css', import.meta.url), 'utf8');
  const root = css.slice(0, css.indexOf('@media'));
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const overHex = (ink, alpha, under) => hex(rgb(under).map((v, i) => ink[i] * alpha + v * (1 - alpha)));
  const two = (name, re) => {
    const m = root.match(new RegExp(`--sn-${name}:\\s*light-dark\\(${re},\\s*${re}\\)`));
    assert.ok(m, `--sn-${name} has the expected form`);
    return m;
  };
  const HEX = '(#[0-9a-fA-F]{6})';
  const ALPHA = 'rgb\\((\\d+) (\\d+) (\\d+) / ([\\d.]+)\\)';
  const OKLCH = '(oklch\\([^()]+\\))';
  const surfaces = { light: {}, dark: {} };
  for (const s of ['bg', 'bg-2', 'bg-3']) {
    const m = two(s, HEX);
    surfaces.light[s] = m[1];
    surfaces.dark[s] = m[2];
  }
  const translucent = (name) => {
    const m = two(name, ALPHA);
    return { light: { ink: [m[1], m[2], m[3]].map(Number), alpha: Number(m[4]) }, dark: { ink: [m[5], m[6], m[7]].map(Number), alpha: Number(m[8]) } };
  };
  const fill2 = translucent('fill-2');
  for (const mode of ['light', 'dark']) {
    surfaces[mode]['fill-2 on bg-2'] = overHex(fill2[mode].ink, fill2[mode].alpha, surfaces[mode]['bg-2']);
  }
  // Labels are translucent: composite each over the surface it sits on.
  for (const name of ['label', 'label-2', 'label-3']) {
    const label = translucent(name);
    for (const mode of ['light', 'dark']) {
      for (const s of ['bg', 'bg-2', 'bg-3']) {
        const under = surfaces[mode][s];
        const ratio = contrast(overHex(label[mode].ink, label[mode].alpha, under), under);
        assert.ok(ratio >= 4.5, `${name} on ${s}, ${mode}: ${ratio.toFixed(2)}`);
      }
    }
  }
  // The decorative level must stay below the text levels, or the ladder has no bottom.
  assert.ok(translucent('label-4').light.alpha < translucent('label-3').light.alpha);
  // Accent and status colours as words: the light value is the fill pulled toward black in OKLCH.
  for (const name of ['accent', 'success', 'warning', 'danger']) {
    const base = two(name, OKLCH);
    const text = root.match(new RegExp(`--sn-${name}-text:\\s*light-dark\\(color-mix\\(in oklch, var\\(--sn-${name}\\) (\\d+)%, black\\), var\\(--sn-${name}\\)\\)`));
    assert.ok(text, `--sn-${name}-text is the fill mixed toward black, then the fill itself`);
    const share = Number(text[1]) / 100;
    const fill = parse(base[1]);
    const words = { light: toHex({ ...fill, l: fill.l * share, c: fill.c * share }), dark: toHex(parse(base[2])) };
    for (const mode of ['light', 'dark']) {
      for (const [s, under] of Object.entries(surfaces[mode])) {
        const ratio = contrast(words[mode], under);
        assert.ok(ratio >= 4.5, `${name}-text on ${s}, ${mode}: ${ratio.toFixed(2)}`);
      }
    }
  }
});

console.log(`\n${passed} passed`);
