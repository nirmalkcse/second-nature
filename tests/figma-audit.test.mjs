// Run: node tests/figma-audit.test.mjs  — offline Figma audit (REST file, REST variables, DTCG) and the plugin build
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import {
  run, auditTree, auditVariables, normaliseREST, restRoots, normaliseVariables, detect,
  rgbToHex, over, colourDistance, cluster, isLargeText, FIGMA_RULES, SCHEMA_VERSION,
} from '../skills/second-nature/scripts/figma-audit.mjs';
import { toDTCG } from '../skills/second-nature/scripts/tokens.mjs';
import { buildCode, sharedRegion } from '../integrations/figma-plugin/build.mjs';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };

const root = fileURLToPath(new URL('..', import.meta.url));
const fixture = (name) => join(root, 'tests', 'fixtures', 'figma', name);
const cli = join(root, 'skills', 'second-nature', 'scripts', 'figma-audit.mjs');
const json = (...args) => JSON.parse(run([...args, '--json']).text);
const rules = (report) => new Set(report.findings.map((f) => f.rule));
const byNode = (report, id) => report.findings.filter((f) => f.nodeId === id).map((f) => f.rule);
const tmp = mkdtempSync(join(tmpdir(), 'sn-figma-'));

await test('pure helpers: hex, blending, OKLab distance, clustering, large text', () => {
  assert.equal(rgbToHex({ r: 1, g: 0.8, b: 0 }), '#ffcc00');
  assert.equal(over('#000000', 0.5, '#ffffff'), '#808080');
  assert.equal(over('#123456', 1, '#ffffff'), '#123456');
  assert.ok(colourDistance('#1a1a1a', '#1b1b1b') < 0.01 && colourDistance('#000000', '#ffffff') > 0.9);
  const c = cluster(new Map([[16, 9], [17, 1], [24, 4]]), (a, b) => Math.max(a, b) / Math.min(a, b) < 1.08);
  assert.deepEqual(c.map((x) => x.members), [[16, 17], [24]]);
  assert.ok(isLargeText(24, 400) && isLargeText(18.66, 700) && !isLargeText(18.66, 600));
});

await test('the messy file trips every node rule, in audit.mjs severity words', () => {
  const report = json(fixture('messy-file.json'));
  for (const rule of ['figma-contrast', 'figma-target-tiny', 'figma-target-small', 'figma-small-text', 'figma-off-grid', 'figma-unbound-fill', 'figma-layer-names', 'figma-colour-sprawl']) {
    assert.ok(rules(report).has(rule), rule);
  }
  for (const f of report.findings) {
    assert.ok(['trust', 'cheap', 'polish', 'generic'].includes(f.severity));
    assert.equal(f.severity, FIGMA_RULES[f.rule].severity);
    assert.ok(f.title && f.why && f.fix, 'carries title, why and fix');
  }
});

await test('contrast is measured against the nearest solid fill behind the text, with opacity', () => {
  const report = json(fixture('messy-file.json'));
  const caption = report.findings.find((f) => f.nodeId === '1:4' && f.rule === 'figma-contrast');
  assert.equal(caption.background, '#f2f2f2', 'the card, not the page');
  assert.ok(caption.ratio > 1.8 && caption.ratio < 2.1);
  assert.equal(report.findings.find((f) => f.nodeId === '1:9' && f.rule === 'figma-contrast').background, '#ffcc00', 'an earlier sibling behind it');
  const faded = report.findings.find((f) => f.nodeId === '2:4' && f.rule === 'figma-contrast');
  assert.notEqual(faded.foreground, '#1a1a1a', '50% layer opacity lightens the text');
  assert.ok(!report.findings.some((f) => f.nodeId === '1:3' && f.rule === 'figma-contrast'), 'dark title on the card passes');
});

await test('hidden layers, instance internals and desktop frames are left alone', () => {
  const report = json(fixture('messy-file.json'));
  assert.deepEqual(byNode(report, '1:10'), [], 'hidden text');
  assert.deepEqual(byNode(report, 'I1:5;9:2'), [], 'a vector inside an instance');
  assert.ok(!byNode(report, '2:2').some((r) => r.startsWith('figma-target')), 'a small button on a desktop frame');
  assert.ok(byNode(report, '1:7').includes('figma-target-small'), '40 × 40 on a mobile frame');
  assert.ok(byNode(report, '1:11').includes('figma-target-tiny'), 'a text link with a prototype link, 22 px tall');
  const noMobile = json(fixture('messy-file.json'), '--mobile', '^never$');
  assert.ok(!rules(noMobile).has('figma-target-small') && !rules(noMobile).has('figma-target-tiny'));
});

await test('sprawl: thresholds are options, and proposals cluster near values', () => {
  const report = json(fixture('messy-file.json'), '--max-font-sizes', '3', '--max-radii', '3');
  assert.ok(rules(report).has('figma-type-sprawl') && rules(report).has('figma-radius-sprawl'));
  assert.deepEqual(report.proposals.fontSizes.map((x) => x.value), [11, 15, 17, 20, 28]);
  assert.ok(report.proposals.radii.some((r) => r.value === 'full'), 'a 50 px corner on a 100 px square is a capsule');
  assert.ok(report.proposals.colours.some((c) => c.members.includes('#1a1a1a') && c.members.includes('#1b1b1b')));
  assert.ok(!rules(json(fixture('messy-file.json'))).has('figma-type-sprawl'), 'five sizes is within the default');
});

await test('with a variables export, loose colours get the nearest variable (text for text), or none when nothing is close', () => {
  const report = json(fixture('messy-file.json'), '--variables', fixture('variables.json'));
  const title = report.findings.find((f) => f.nodeId === '1:3' && f.rule === 'figma-unbound-fill');
  assert.equal(title.suggestion.name, 'text/primary');
  assert.ok(title.suggestion.distance < 0.002);
  const banner = report.findings.find((f) => f.nodeId === '1:8' && f.rule === 'figma-unbound-fill');
  assert.equal(banner.suggestion, undefined, 'no variable is near #ffcc00');
});

await test('a clean file reports nothing, and --strict exits 0 on it and 1 on the messy one', () => {
  const report = json(fixture('clean-file.json'));
  assert.deepEqual(report.findings, [], JSON.stringify(report.findings, null, 2));
  assert.equal(spawnSync(process.execPath, [cli, fixture('clean-file.json'), '--strict']).status, 0);
  assert.equal(spawnSync(process.execPath, [cli, fixture('messy-file.json'), '--strict']).status, 1);
  assert.equal(spawnSync(process.execPath, [cli]).status, 2, 'usage');
});

await test('--json carries schemaVersion, input kinds and counts', () => {
  const report = JSON.parse(execFileSync(process.execPath, [cli, fixture('messy-file.json'), '--json'], { encoding: 'utf8' }));
  assert.equal(report.schemaVersion, SCHEMA_VERSION);
  assert.equal(report.schemaVersion, 1);
  assert.deepEqual(report.input.map((i) => i.kind), ['file']);
  assert.equal(report.counts.trust + report.counts.cheap + report.counts.polish + report.counts.generic, report.findings.length);
  const text = execFileSync(process.execPath, [cli, fixture('messy-file.json')], { encoding: 'utf8' });
  assert.ok(text.includes('Breaks trust') && text.includes('Feels cheap') && text.includes('Polish'));
});

await test('a /nodes response and a page filter are read too', () => {
  const file = JSON.parse(readFileSync(fixture('messy-file.json'), 'utf8'));
  const frame = file.document.children[0].children[0];
  const roots = restRoots({ nodes: { '1:1': { document: frame } } });
  assert.equal(roots[0].node.id, '1:1');
  assert.ok(auditTree(roots).findings.some((f) => f.rule === 'figma-contrast'));
  assert.equal(restRoots(file, { page: 'Nope' }).length, 0);
  assert.equal(detect(file), 'file');
  assert.throws(() => restRoots({}));
});

await test('REST variables: contrast per mode, off-grid space, default names, two names for one colour', () => {
  const report = json(fixture('variables.json'));
  assert.deepEqual(report.input.map((i) => i.kind), ['variables']);
  const contrastModes = report.findings.filter((f) => f.rule === 'figma-contrast').map((f) => f.detail.split(':')[0]);
  assert.ok(contrastModes.length >= 1 && contrastModes.every((m) => m === 'Dark'), 'light text/primary passes, dark fails');
  assert.ok(rules(report).has('figma-off-grid') && rules(report).has('figma-variable-names'));
  const dupes = report.findings.find((f) => f.rule === 'figma-colour-sprawl');
  assert.ok(dupes.detail.includes('brand') && !dupes.detail.includes('semantic'), 'aliases are not duplicates');
  const vars = normaliseVariables([{ json: JSON.parse(readFileSync(fixture('variables.json'), 'utf8')), file: 'variables.json' }]);
  const accent = vars.find((v) => v.name === 'semantic/accent');
  assert.equal(accent.alias, true);
  assert.equal(accent.values.Light, '#d11f41', 'the alias resolves');
});

await test('DTCG files (one per mode): the library’s own tokens pass; a weak text colour fails', () => {
  const light = join(tmp, 'light.tokens.json');
  const dark = join(tmp, 'dark.tokens.json');
  writeFileSync(light, JSON.stringify(toDTCG('#D11F41', { mode: 'light', srgb: true })));
  writeFileSync(dark, JSON.stringify(toDTCG('#D11F41', { mode: 'dark', srgb: true })));
  const report = json(light, dark);
  assert.deepEqual(report.findings, [], JSON.stringify(report.findings, null, 2));
  assert.equal(report.scanned.variables, 70);
  const weak = toDTCG('#D11F41', { mode: 'light', hex: true });
  weak.semantic.text.$value = '#cccccc';
  writeFileSync(light, JSON.stringify(weak));
  const failing = json(light);
  assert.ok(failing.findings.some((f) => f.rule === 'figma-contrast' && f.detail.includes('semantic/text on semantic/page')));
  assert.equal(auditVariables([]).findings.length, 0);
});

await test('normaliseREST keeps what the rules need', () => {
  const n = normaliseREST({
    id: '1', name: 'Row', type: 'FRAME', layoutMode: 'HORIZONTAL', itemSpacing: 8, primaryAxisAlignItems: 'SPACE_BETWEEN',
    rectangleCornerRadii: [4, 4, 0, 0], fills: [{ type: 'SOLID', opacity: 0.5, color: { r: 0, g: 0, b: 0, a: 1 } }], children: [],
  });
  assert.equal(n.layout.spaceBetween, true);
  assert.deepEqual(n.radius, [4, 4, 0, 0]);
  assert.equal(n.fills[0].alpha, 0.5);
  assert.equal(n.fills[0].hex, '#000000');
});

/* ── The plugin ────────────────────────────────────────────────────────── */

const pluginDir = join(root, 'integrations', 'figma-plugin');
const code = readFileSync(join(pluginDir, 'code.js'), 'utf8').replace(/\r\n/g, '\n');

await test('plugin: code.js is the current build of its sources, and parses', () => {
  assert.equal(code, buildCode(), 'run node integrations/figma-plugin/build.mjs');
  execFileSync(process.execPath, ['--check', join(pluginDir, 'code.js')]);
  assert.ok(!/^\s*(import|export)\s/m.test(code), 'a classic script');
  assert.throws(() => sharedRegion('no markers here'));
});

await test('plugin: manifest has the current required fields and no network', () => {
  const m = JSON.parse(readFileSync(join(pluginDir, 'manifest.json'), 'utf8'));
  for (const key of ['name', 'id', 'api', 'main', 'editorType']) assert.ok(m[key], key);
  assert.equal(m.documentAccess, 'dynamic-page');
  assert.deepEqual(m.networkAccess.allowedDomains, ['none']);
  assert.deepEqual(m.editorType, ['figma']);
  assert.equal(m.main, 'code.js');
  assert.equal(m.ui, 'ui.html');
  const ui = readFileSync(join(pluginDir, 'ui.html'), 'utf8');
  assert.ok(ui.includes("parent.postMessage({ pluginMessage: message }, '*')"));
  assert.ok(!/innerHTML/.test(ui), 'layer names are never parsed as markup');
});

/** A small stand-in for the plugin API: enough to run code.js end to end in Node. Not Figma. */
function stubFigma() {
  const posted = [];
  const collections = [];
  const variables = [];
  let n = 0;
  const solid = (r, g, b) => ({ type: 'SOLID', visible: true, opacity: 1, color: { r, g, b } });
  const text = { id: '1:3', name: 'Greeting', type: 'TEXT', visible: true, opacity: 1, fontSize: 14, fontWeight: 400, characters: 'Hello',
    absoluteBoundingBox: { x: 16, y: 16, width: 100, height: 20 }, fills: [solid(0.8, 0.8, 0.8)], strokes: [], reactions: [] };
  const frame = { id: '1:2', name: 'Mobile / Home', type: 'FRAME', visible: true, opacity: 1, cornerRadius: 0, layoutMode: 'VERTICAL',
    itemSpacing: 10, paddingTop: 16, paddingRight: 16, paddingBottom: 16, paddingLeft: 16, primaryAxisAlignItems: 'MIN',
    absoluteBoundingBox: { x: 0, y: 0, width: 393, height: 852 }, fills: [solid(1, 1, 1)], strokes: [], reactions: [], children: [text],
    findAll: () => [text] };
  const page = { id: '0:1', name: 'Page 1', type: 'PAGE', children: [frame], selection: [], backgrounds: [solid(0.96, 0.96, 0.96)], loadAsync: async () => {} };
  text.parent = frame;
  frame.parent = page;
  const figma = {
    mixed: Symbol('mixed'),
    command: '',
    currentPage: page,
    showUI() {},
    commitUndo() {},
    ui: { postMessage: (m) => posted.push(m), onmessage: null },
    viewport: { scrollAndZoomIntoView() {} },
    getNodeByIdAsync: async (id) => [frame, text].find((x) => x.id === id) || null,
    setCurrentPageAsync: async (p) => { figma.currentPage = p; },
    variables: {
      getLocalVariableCollectionsAsync: async () => collections,
      getLocalVariablesAsync: async (type) => variables.filter((v) => !type || v.resolvedType === type),
      getVariableByIdAsync: async (id) => variables.find((v) => v.id === id) || null,
      createVariableCollection(name) {
        const c = { id: `C${++n}`, name, modes: [{ modeId: 'm1', name: 'Mode 1' }] };
        c.renameMode = (id, to) => { c.modes.find((m) => m.modeId === id).name = to; };
        c.addMode = (to) => { const id = `m${c.modes.length + 1}`; c.modes.push({ modeId: id, name: to }); return id; };
        collections.push(c);
        return c;
      },
      createVariable(name, collection, resolvedType) {
        const v = { id: `V${++n}`, name, variableCollectionId: collection.id, resolvedType, valuesByMode: {}, codeSyntax: {} };
        v.setValueForMode = (mode, value) => { v.valuesByMode[mode] = value; };
        v.setVariableCodeSyntax = (platform, value) => { v.codeSyntax[platform] = value; };
        variables.push(v);
        return v;
      },
      createVariableAlias: (v) => ({ type: 'VARIABLE_ALIAS', id: v.id }),
      setBoundVariableForPaint: (paint, field, v) => ({ ...paint, boundVariables: { [field]: { type: 'VARIABLE_ALIAS', id: v.id } } }),
    },
  };
  return { figma, posted, collections, variables, frame, text, page };
}

await test('plugin (stubbed API, not Figma): audits a page, creates the collection, binds fills', async () => {
  const s = stubFigma();
  vm.runInNewContext(code, { figma: s.figma, __html__: '<html></html>', console });
  const send = (msg) => s.figma.ui.onmessage(msg);

  await send({ type: 'audit', scope: 'page' });
  let report = s.posted.pop().report;
  assert.ok(report.findings.some((f) => f.rule === 'figma-contrast' && f.nodeId === '1:3'), 'light grey on white');
  assert.ok(report.findings.some((f) => f.rule === 'figma-off-grid' && f.nodeId === '1:2'), 'gap 10');
  assert.ok(!report.findings.some((f) => f.rule === 'figma-unbound-fill'), 'no variables yet, so loose colours are not flagged');

  s.page.selection = [s.text];
  await send({ type: 'audit', scope: 'selection' });
  report = s.posted.pop().report;
  assert.ok(report.findings.some((f) => f.rule === 'figma-contrast'), 'the parent frame is the background behind the selected text');
  assert.ok(!report.findings.some((f) => f.nodeId === '1:2'), 'the ancestor is context, not audited');

  await send({ type: 'create-variables', accent: '#D11F41' });
  assert.equal(s.posted.pop().type, 'notice');
  assert.equal(s.collections.length, 1);
  assert.deepEqual(s.collections[0].modes.map((m) => m.name), ['Light', 'Dark']);
  assert.equal(s.variables.length, 5 * 12 + 10);
  const page = s.variables.find((v) => v.name === 'semantic/page');
  assert.equal(page.valuesByMode.m1.type, 'VARIABLE_ALIAS');
  assert.equal(page.codeSyntax.WEB, 'var(--sn-page)');
  await send({ type: 'create-variables', accent: '#3b6ff5' });
  assert.equal(s.variables.length, 70, 'running it again updates, it does not duplicate');

  s.page.selection = [s.frame];
  await send({ type: 'bind' });
  assert.match(s.posted.pop().message, /^Bound [1-9]/);
  assert.ok(s.frame.fills[0].boundVariables.color.id, 'the white frame fill is bound');

  await send({ type: 'select', id: '1:3' });
  assert.ok(s.page.selection.length === 1 && s.page.selection[0] === s.text, 'select layer selects it');
  s.page.selection = [];
  await send({ type: 'audit', scope: 'selection' });
  assert.equal(s.posted.pop().type, 'error', 'an empty selection says so');
});

rmSync(tmp, { recursive: true, force: true });
console.log(`\n${passed} passed`);
