// Run: node tests/api.test.mjs   — the package API, its subpaths, the presets and the type declarations
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sn from '../src/index.mjs';
import * as rawColor from '../skills/second-nature/assets/color.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);

let passed = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

const EXPECTED = [
  'version', 'SecondNatureError',
  'palette', 'scale', 'contrast', 'apca', 'checkContrast', 'contrastLevel', 'onColor', 'ensureContrast', 'harmony', 'hex', 'SCHEMES', 'parseColour', 'color',
  'concepts', 'widen', 'palettes', 'measurePage', 'distinct', 'gate', 'settle', 'proof', 'film', 'motion', 'mesh', 'logo',
  'start', 'cards', 'look', 'repairs', 'judgement', 'measure', 'rights', 'checkMany', 'flows', 'chains', 'attempt', 'nextStep',
  'tokens', 'scaleTokens', 'TOKEN_FORMATS',
  'spring', 'springCSS', 'springCurve', 'rubberBand', 'rubberBandClamp', 'momentum', 'projectedProgress', 'nearest', 'SPRINGS', 'physics',
  'shapes', 'squircles', 'squircle', 'concentric',
  'directions', 'direction', 'deal', 'directionCSS', 'dateSeed', 'preset', 'presets', 'theme', 'initPlan',
  'effort', 'mark',
  'format', 'formats', 'formatList', 'convertFormat', 'canvas', 'pageSize',
  'templates', 'templateFields', 'fillTemplate',
  'render', 'renderPlan', 'findBrowser',
  'library', 'principle', 'principles', 'rubric', 'mediumFromFile',
  'audit', 'improve', 'improveText', 'assetPath', 'paths', 'brand', 'pdf', 'signs', 'mail', 'hosts', 'icons', 'snippets', 'writingSystems'];

test('exports exactly the documented names, and each is declared in types/index.d.ts', () => {
  assert.deepEqual(Object.keys(sn).sort(), [...EXPECTED].sort());
  const dts = readFileSync(join(ROOT, 'types', 'index.d.ts'), 'utf8');
  for (const name of EXPECTED) assert.match(dts, new RegExp(`export (declare )?(function|const|class) ${name}\\b`), `${name} is declared`);
  assert.equal(sn.version, pkg.version);
});

test('work with rules of its own', () => {
  const T = join(ROOT, 'skills', 'second-nature', 'templates'), b = sn.brand.load(join(T, 'brand', 'brand.json'));
  assert.ok(sn.brand.complete(b.raw).themes.dark); assert.ok(Array.isArray(sn.brand.check(b).findings)); assert.equal(sn.brand.theme('#7a1fa2').themes.light.roles.brand, '#7a1fa2');
  const file = sn.pdf.check(readFileSync(join(ROOT, 'tests', 'fixtures', 'one-page.pdf'))); assert.ok(file.length && file.every((f) => f.id && f.said));
  const plan = sn.signs.plan(sn.signs.spec({ size: '6x2m', distance: '40m' })); assert.ok(plan.letters && plan.pixels);
  assert.ok(sn.mail.check('<p style="display:flex">Hello</p>').findings.length); assert.ok(sn.mail.clients('flex').features.some((f) => f.id === 'flex-grid'));
  const hosts = sn.hosts.list(); assert.equal(sn.hosts.find('figma-plugin', hosts).id, 'figma-plugin');
  assert.ok(sn.icons.sets('thin').length); assert.equal(sn.icons.ideas('save').hits[0].idea, 'save');
  assert.equal(sn.snippets.find('one-time code')[0].id, 'code'); assert.ok(sn.snippets.get('code').html);
  assert.equal(sn.writingSystems.find('tamil').id, sn.writingSystems.list().find((w) => w.name === 'Tamil').id);
});

test('colour', () => {
  const p = sn.palette('#D11F41');
  assert.equal(p.accent, '#d11f41');
  assert.equal(p.ok, true);
  assert.equal(p.scales.accent.light[8], '#d11f41', 'the solid step is the colour given');
  assert.match(p.css, /--sn-accent-9: light-dark\(/);
  assert.deepEqual(Object.keys(sn.palette('#D11F41', { status: false }).scales), ['neutral', 'accent']);
  assert.equal(sn.scale('#3b6ff5').light.length, 12);
  assert.equal(sn.scale({ hue: 257, chroma: 0.16 }).dark.length, 12);
  close(sn.contrast('#000', '#fff'), 21, 1e-9, 'black on white');
  close(sn.contrast('#6b7280', 'white'), rawColor.contrast('#6b7280', '#ffffff'), 1e-12, 'same as the asset');
  assert.ok(sn.apca('#000', '#fff') > 100);
  const c = sn.checkContrast('#6b7280', '#ffffff');
  assert.deepEqual([c.level, c.passes.text, c.passes.aaa], ['AA', true, false]);
  assert.equal(sn.contrastLevel(3.2), 'AA large');
  assert.equal(sn.onColor('#ffcc00'), '#000000');
  assert.ok(sn.contrast(sn.ensureContrast('#9ca3af', '#ffffff', 4.5), '#ffffff') >= 4.5);
  assert.equal(sn.harmony('#D11F41', 'triadic').length, 3);
  assert.equal(sn.hex('oklch(0.5 0 0)').length, 7);
  assert.ok(sn.SCHEMES.includes('tetradic'));
  assert.equal(sn.parseColour('white').l > 0.99, true);
  assert.equal(typeof sn.color.parse, 'function');
  assert.throws(() => sn.palette('nope'), (e) => e instanceof sn.SecondNatureError && e.code === 'EUSAGE' && /#rgb/.test(e.hint));
  assert.throws(() => sn.harmony('#fff', 'pentadic'), sn.SecondNatureError);
});

test('tokens', () => {
  assert.match(sn.tokens('#D11F41', { format: 'css' }), /--sn-/);
  assert.match(sn.tokens('#D11F41', { format: 'tailwind' }), /@theme/);
  assert.match(sn.tokens('#D11F41', { format: 'swift' }), /Color/);
  assert.match(sn.tokens('#D11F41', { format: 'android' }), /<resources>|<color /);
  assert.ok(sn.tokens('#D11F41', { format: 'dtcg' }).color);
  assert.ok(sn.tokens('#D11F41', { format: 'json' }));
  assert.ok(sn.tokens(undefined, { format: 'resolver' }));
  for (const f of ['dtcg', 'resolver', 'css', 'tailwind', 'swift', 'android', 'json']) assert.ok(sn.TOKEN_FORMATS.includes(f), `TOKEN_FORMATS has ${f}`);
  for (const f of sn.TOKEN_FORMATS) assert.ok(sn.tokens('#D11F41', { format: f }), `tokens() writes ${f}`);
  assert.ok(sn.scaleTokens('space'));
  assert.throws(() => sn.scaleTokens('colour'), sn.SecondNatureError);
  assert.throws(() => sn.tokens('#D11F41', { format: 'xml' }), sn.SecondNatureError);
});

test('motion', () => {
  const s = sn.spring(0.4, 0.2);
  close(s.duration, 0.4, 1e-9, 'duration');
  assert.ok(s.overshoot > 0 && s.settleMs > 300 && s.css.durationMs > 0);
  assert.equal(sn.spring('smooth').overshoot, 0);
  assert.equal(sn.spring({ duration: 0.3 }).bounce, 0);
  assert.ok(sn.spring({ stiffness: 170, damping: 26 }).dampingRatio > 0.9);
  assert.throws(() => sn.spring('wobbly'), (e) => /smooth/.test(e.hint));
  assert.throws(() => sn.spring(9), sn.SecondNatureError);
  assert.match(sn.springCSS('snappy').value, /^\d+ms linear\(/);
  assert.match(sn.springCSS(sn.SPRINGS.micro).value, /ms linear/);
  const curve = sn.springCurve('bouncy', { count: 50 });
  assert.equal(curve.length, 50);
  close(curve.at(-1).value, 1, 0.01, 'a curve ends at the target');
  assert.ok(sn.rubberBand(1000, 400) < 400, 'rubber band never reaches the dimension');
  assert.equal(sn.rubberBandClamp(50, 0, 100), 50);
  close(sn.momentum(1000), 499, 1, 'momentum at 1000 px/s');
  close(sn.projectedProgress(100, 1000, 400), 1, 1e-9, 'projected progress');
  assert.equal(sn.nearest([0, 100, 200], 140), 100);
  assert.equal(typeof sn.physics.animate, 'function');
});

test('geometry', () => {
  assert.match(sn.squircle(100, 60, 20), /^M/);
  assert.equal(sn.concentric(20, 8), 12);
  assert.equal(sn.concentric(10, 12, 4), 4);
  assert.throws(() => sn.squircle(0, 10, 2), sn.SecondNatureError);
  assert.ok(sn.shapes.blob(7).length > 10);
  assert.match(sn.squircles.continuousCornerPath(10, 10, 2), /^M/);
});

test('directions, presets and themes', () => {
  assert.ok(sn.directions().length >= 16);
  assert.equal(sn.direction('swiss-grid').kind, 'systematic');
  assert.deepEqual(sn.deal({ seed: 9 }).map((d) => d.id), sn.deal({ seed: 9 }).map((d) => d.id));
  assert.match(sn.directionCSS('broadsheet'), /--sn-font-display/);
  assert.equal(sn.dateSeed(new Date(2026, 11, 3)), 20261203);
  assert.match(sn.theme({ direction: 'swiss-grid', preset: 'precise' }), /Direction: Swiss grid[\s\S]*Preset: Precise/);
  assert.match(sn.theme({ accent: '#D11F41' }), /accent #d11f41/);
  assert.throws(() => sn.theme({}), sn.SecondNatureError);
  const plan = sn.initPlan({ dir: 'x', preset: 'calm', with: ['keywords'] });
  assert.deepEqual(plan.items.map((i) => i.path.split(/[\\/]/).pop()), ['tokens.css', 'base.css', 'kit.css', 'keywords.css', 'theme.css']);
});

test('every preset passes the contrast floor and is complete', () => {
  const names = sn.presets();
  assert.deepEqual(names, ['calm', 'precise', 'editorial', 'playful', 'luxury', 'utility']);
  for (const name of names) {
    const p = sn.preset(name);
    for (const field of ['name', 'inOneLine', 'direction', 'accent', 'accentStrategy', 'type', 'radius', 'density', 'spring', 'motion', 'rationale', 'tokens']) assert.ok(p[field], `${name}.${field}`);
    sn.direction(p.direction);
    const pal = sn.palette(p.accent, { neutralChroma: p.neutralChroma });
    for (const check of pal.checks) assert.ok(check.pass, `${name}: ${check.mode} ${check.what} ${check.ratio}:${check.need}`);
    for (const mode of ['light', 'dark']) {
      assert.ok(sn.contrast(pal.onAccent[mode], pal.scales.accent[mode][8]) >= 4.5, `${name}: label on accent, ${mode}`);
      assert.ok(sn.contrast(pal.scales.accent[mode][10], pal.scales.neutral[mode][0]) >= 4.5, `${name}: accent text on page, ${mode}`);
    }
    assert.ok(p.spring.bounce <= 0.3, `${name}: bounce at or under 0.3`);
    assert.ok(Number.parseFloat(p.tokens['--sn-text-body'] ?? '1rem') >= 1, `${name}: body text at 16 px or more`);
    assert.ok(Number.parseFloat(p.tokens['--sn-hit'] ?? '44') >= 44, `${name}: hit area at least 44`);
  }
  assert.throws(() => sn.preset('clam'), (e) => /calm/.test(e.hint));
});

test('effort and mark', () => {
  close(sn.effort.klm('M P B').seconds, 2.65, 1e-9, 'KLM');
  assert.ok(sn.effort.fitts(600, 44).bits > 3);
  assert.ok(sn.effort.hick(7).seconds > 0.2);
  assert.ok(sn.effort.steer(240, 28).index > 8);
  assert.match(sn.mark.gridSVG(), /^<svg/);
  assert.ok(sn.mark.checkSVG('<svg viewBox="0 0 1 1"></svg>').length > 0);
});

test('formats', async () => {
  assert.ok(sn.formats().length > 100);
  assert.equal((await sn.format('a4')).entry.width, 210);
  assert.ok((await sn.formatList('social')).length > 5);
  close((await sn.convertFormat('a4', 'px', { dpi: 300 })).width, 2480.3, 0.1, 'A4 at 300 dpi');
  assert.match(await sn.canvas('a4', { as: 'svg', guides: true }), /<svg/);
  assert.match(await sn.canvas('a4', { as: 'css' }), /@page/);
  assert.equal((await sn.pageSize('a5')).css, '148mm 210mm');
  await assert.rejects(sn.format('zzqqxx'), sn.SecondNatureError);
});

test('templates', () => {
  const all = sn.templates();
  assert.ok(all.some((t) => t.id === 'print/business-card' && t.editable));
  assert.ok(sn.templateFields('business-card').fields.name);
  const out = sn.fillTemplate('business-card', { name: 'Ada', address: ['1 Main St', 'Town'] });
  assert.match(out.html, /name: 'Ada'/);
  assert.match(out.html, /address: \['1 Main St', 'Town'\]/);
  assert.throws(() => sn.fillTemplate('business-card', { nmae: 'x' }), (e) => /name/.test(e.hint));
});

test('render plan', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sn api '));
  try {
    writeFileSync(join(dir, 'a b.html'), '<!doctype html><p>x</p>');
    const b = sn.findBrowser();
    if (b) {
      const plan = sn.renderPlan(join(dir, 'a b.html'), { as: 'png', params: { format: 'us' } });
      assert.match(plan.url, /a%20b\.html\?format=us$/);
      assert.ok(plan.out.endsWith('a b.png'));
    } else assert.throws(() => sn.renderPlan(join(dir, 'a b.html')), (e) => e.code === 'ENOBROWSER');
    assert.throws(() => sn.renderPlan(join(dir, 'a b.html'), { as: 'gif' }), sn.SecondNatureError);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the library', () => {
  assert.match(sn.library('spring bounce', { limit: 3 })[0].path, /motion/);
  assert.equal(sn.principle('hick').name, 'Hick–Hyman law');
  assert.ok(sn.principles().every((e) => e.name && e.file));
  assert.match(sn.rubric('poster').text, /Poster/);
  assert.equal(sn.mediumFromFile('deck.pptx'), 'deck');
  assert.equal(sn.mediumFromFile('src/App.tsx'), 'interface');
});

test('audit and improve', async () => {
  const r = await sn.audit(join('skills', 'second-nature', 'assets', 'keywords.css'), { cwd: ROOT });
  assert.equal(r.scanned, 1);
  assert.equal(r.exitCode, 0);
  if (!existsSync(join(ROOT, 'skills', 'second-nature', 'scripts', 'improve.mjs'))) {
    await assert.rejects(sn.improve('src'), (e) => e.code === 'ENOSCRIPT');
  } else {
    const i = await sn.improve(join('skills', 'second-nature', 'assets', 'keywords.css'), { cwd: ROOT });
    assert.ok([0, 1].includes(i.exitCode));
    assert.equal(i.schemaVersion, 1);
    const t = sn.improveText('.a { transition: all 0.3s ease-in; }\n', { file: 'a.css' });
    assert.ok(t.findings.length > 0, 'the engine finds transition: all');
    assert.equal(typeof t.output, 'string');
    assert.equal(sn.improveText(t.output, { file: 'a.css' }).changed, false, 'running it on its own output changes nothing');
  }
});

test('files and paths', () => {
  assert.ok(existsSync(sn.assetPath('tokens.css')));
  assert.throws(() => sn.assetPath('../SKILL.md'), sn.SecondNatureError);
  assert.ok(existsSync(join(sn.paths.skill, 'SKILL.md')));
});

test('every subpath in package.json resolves, and each module subpath exports what its .d.ts declares', async () => {
  for (const [sub, target] of Object.entries(pkg.exports)) {
    const file = typeof target === 'string' ? target : target.default;
    assert.ok(existsSync(join(ROOT, file)), `${sub} -> ${file}`);
    if (typeof target === 'object' && target.types) assert.ok(existsSync(join(ROOT, target.types)), `${sub} types`);
    const resolved = fileURLToPath(import.meta.resolve(`${pkg.name}${sub === '.' ? '' : sub.slice(1)}`));
    assert.equal(resolved.toLowerCase(), join(ROOT, file).toLowerCase(), `self-reference ${sub}`);
  }
  for (const [sub, target] of Object.entries(pkg.exports)) {
    if (sub === '.' || typeof target === 'string') continue;
    const mod = await import(`${pkg.name}${sub.slice(1)}`);
    const dts = readFileSync(join(ROOT, target.types), 'utf8');
    const declared = [...dts.matchAll(/^export (?:declare )?(?:function|const|class) ([\w$]+)/gm)].map((m) => m[1]).sort();
    assert.deepEqual(declared, Object.keys(mod).sort(), `${sub}: declarations match exports`);
    for (const fn of dts.matchAll(/(\/\*\*[\s\S]*?\*\/)?\s*export function ([\w$]+)/g)) assert.ok(fn[1], `${sub}: ${fn[2]} has JSDoc`);
  }
});

test('package.json is ready to publish but has no install scripts', () => {
  assert.equal(pkg.private, undefined);
  assert.deepEqual(pkg.bin, { sn: 'bin/sn.mjs', 'second-nature': 'bin/sn.mjs' });
  for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish']) assert.equal(pkg.scripts[hook], undefined, `no ${hook} script`);
  assert.equal(pkg.engines.node, '>=20');
  assert.match(readFileSync(join(ROOT, 'bin', 'sn.mjs'), 'utf8'), /^#!\/usr\/bin\/env node\n/);
});

for (const [name, fn] of tests) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}
console.log(`\n${passed} passed`);
