// Run: node tests/improve-native.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { improve } from '../skills/second-nature/scripts/improve/engine.mjs';
import { read, readerFor } from '../skills/second-nature/scripts/improve/readers.mjs';
import { RULES } from '../skills/second-nature/scripts/improve/rules.mjs';
import { NATIVE_RULES, PLATFORM_REF, nearestStyle, IOS_STYLES, M3_STYLES, nativeColor } from '../skills/second-nature/scripts/improve/native-rules.mjs';
import { mask, scanCalls } from '../skills/second-nature/scripts/improve/native-scan.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = join(root, 'tests', 'fixtures', 'improve-native');
const script = join(root, 'skills', 'second-nature', 'scripts', 'improve.mjs');
const src = (n) => readFileSync(join(dir, n), 'utf8');
const run = (n) => improve(src(n), { file: n });
const cli = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' });

const POOR = {
  'Poor.swift': ['contrast', 'small-text', 'native-text-scaling', 'native-hardcoded-color', 'native-touch-target', 'native-missing-label', 'native-reduced-motion', 'native-off-scale-spacing'],
  'Poor.kt': ['contrast', 'native-text-scaling', 'native-type-scale', 'native-hardcoded-color', 'native-touch-target', 'native-missing-label', 'native-off-scale-spacing'],
  'poor.dart': ['contrast', 'native-text-scaling', 'native-type-scale', 'native-hardcoded-color', 'native-touch-target', 'native-missing-label', 'native-off-scale-spacing'],
  'PoorScreen.tsx': ['contrast', 'small-text', 'off-scale-spacing', 'native-text-scaling', 'native-touch-target', 'native-missing-label', 'native-missing-role', 'native-reduced-motion'],
};
const CLEAN = ['Clean.swift', 'Clean.kt', 'clean.dart', 'CleanScreen.tsx'];
const ALL = [...Object.keys(POOR), ...CLEAN];

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

test('readers are chosen by extension, and React Native by its import', () => {
  assert.equal(readerFor('a/View.swift').id, 'swiftui');
  assert.equal(readerFor('Screen.kt').id, 'compose');
  assert.equal(readerFor('main.dart').id, 'flutter');
  assert.equal(read(src('PoorScreen.tsx'), 'PoorScreen.tsx').reader, 'react-native');
  assert.equal(read('export const A = () => <div className="p-4" />;', 'A.tsx').reader, 'jsx', 'a web component stays on the web reader');
  for (const n of ALL) assert.ok(read(src(n), n).platform, `${n}: platform set`);
});

test('each poor fixture reports what it holds', () => {
  for (const [n, rules] of Object.entries(POOR)) {
    const found = new Set(run(n).findings.map((f) => f.rule));
    for (const r of rules) assert.ok(found.has(r), `${n}: expected ${r}, found ${[...found].join(', ')}`);
    assert.deepEqual(run(n).notes, [], `${n}: read without problems`);
  }
});

test('no false positives: each clean fixture has no findings', () => {
  for (const n of CLEAN) {
    const r = run(n);
    assert.deepEqual(r.findings.map((f) => `${f.rule}:${f.line} ${f.message}`), [], n);
    assert.deepEqual(r.notes, [], n);
  }
});

test('report-only: no edits, no output change, no diff, in any mode', () => {
  for (const n of ALL) {
    const r = run(n);
    assert.equal(r.output, src(n), n);
    assert.equal(r.changed, false, n);
    assert.equal(r.diff, '', n);
    assert.ok(r.findings.every((f) => f.edits === null && f.fix === null), `${n}: an edit was proposed`);
    assert.ok(r.findings.every((f) => f.suggestion), `${n}: every finding suggests a change`);
  }
  assert.equal(NATIVE_RULES.every((r) => r.fixes === 'none'), true);
});

test('CLI: --diff is empty and --write --yes leaves the files byte-for-byte, with no backups', () => {
  const diff = cli('tests/fixtures/improve-native', '--diff', '--no-audit');
  assert.equal(diff.stdout, '', diff.stdout);
  assert.equal(diff.status, 1, 'findings still reported');
  const tmp = mkdtempSync(join(tmpdir(), 'sn-native-'));
  try {
    for (const n of ALL) copyFileSync(join(dir, n), join(tmp, n));
    const w = spawnSync(process.execPath, [script, tmp, '--write', '--yes', '--no-audit'], { encoding: 'utf8' });
    assert.equal(w.status, 1, w.stderr);
    for (const n of ALL) {
      assert.equal(readFileSync(join(tmp, n), 'utf8'), src(n), `${n} changed`);
      assert.equal(existsSync(join(tmp, `${n}.bak`)), false, `${n}.bak written`);
    }
    const json = JSON.parse(spawnSync(process.execPath, [script, tmp, '--json', '--no-audit'], { encoding: 'utf8' }).stdout);
    assert.equal(json.summary.autoFixable, 0);
    assert.equal(json.summary.written, 0);
    const readers = new Set(json.files.map((f) => f.reader));
    for (const id of ['swiftui', 'compose', 'flutter', 'react-native']) assert.ok(readers.has(id), id);
    for (const n of CLEAN) assert.equal(json.files.find((f) => f.file.endsWith(n)).findings, 0, n);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  for (const n of CLEAN) assert.equal(cli(join('tests', 'fixtures', 'improve-native', n), '--no-audit').status, 0, n);
});

test('suggestions carry the exact replacement in the platform\'s own code', () => {
  const says = (n, rule, text) => assert.ok(run(n).findings.some((f) => f.rule === rule && f.suggestion.includes(text)), `${n} ${rule}: "${text}"`);
  says('Poor.swift', 'native-text-scaling', '.font(.footnote.weight(.semibold))');
  says('Poor.swift', 'native-text-scaling', '.font(.custom("Avenir", size: 15, relativeTo: .subheadline))');
  says('Poor.swift', 'native-off-scale-spacing', '.padding(13) → .padding(12)');
  says('Poor.swift', 'native-reduced-motion', 'accessibilityReduceMotion');
  says('Poor.swift', 'contrast', 'Color(red: ');
  says('Poor.kt', 'native-text-scaling', 'fontSize = 12.sp');
  says('Poor.kt', 'native-type-scale', 'MaterialTheme.typography.bodyLarge');
  says('Poor.kt', 'native-touch-target', 'minimumInteractiveComponentSize()');
  says('Poor.kt', 'contrast', 'Color(0xFF');
  says('poor.dart', 'native-off-scale-spacing', 'EdgeInsets.all(12)');
  says('poor.dart', 'native-text-scaling', 'maxScaleFactor');
  says('poor.dart', 'native-missing-label', 'semanticLabel');
  says('PoorScreen.tsx', 'native-touch-target', 'hitSlop={12}');
  says('PoorScreen.tsx', 'native-missing-label', 'accessibilityLabel="Close"');
  says('PoorScreen.tsx', 'native-missing-role', 'accessibilityRole="button"');
});

test('severity follows the platform floor', () => {
  const sev = (n, rule, line) => run(n).findings.find((f) => f.rule === rule && f.line === line)?.severity;
  assert.equal(sev('Poor.swift', 'native-touch-target', 15), 'trust', '24 pt is under Apple\'s 28 pt minimum');
  assert.equal(sev('Poor.swift', 'native-touch-target', 19), 'cheap', '32 pt is under the 44 pt default');
  assert.equal(sev('PoorScreen.tsx', 'native-touch-target', 15), 'polish', '44 dp meets Apple, misses Android\'s 48');
  assert.equal(sev('PoorScreen.tsx', 'native-text-scaling', 10), 'trust', 'scaling switched off');
  assert.equal(sev('PoorScreen.tsx', 'native-text-scaling', 11), 'cheap', 'scaling capped at 120 per cent');
});

test('findings name a platform guide section that exists', () => {
  const has = (r) => readFileSync(join(root, 'skills', 'second-nature', r.file), 'utf8').split(/\r?\n/).includes(`## ${r.section}`);
  for (const r of Object.values(PLATFORM_REF)) assert.ok(has(r), `${r.file} § ${r.section}`);
  for (const r of NATIVE_RULES) assert.ok(has(r.ref) && RULES.includes(r), r.id);
  for (const n of Object.keys(POOR)) for (const f of run(n).findings) assert.ok(has(f.ref), `${n} ${f.rule}`);
});

test('code in comments and strings is ignored; unbalanced code is reported, not guessed', () => {
  const quiet = 'struct A: View {\n  // .font(.system(size: 9))\n  var body: some View { Text("Button { Image(systemName: \\"x\\") }").font(.body) }\n}\n';
  assert.deepEqual(improve(quiet, { file: 'A.swift' }).findings, []);
  const m = mask('let a = "x(" /* ) /* nested */ */ + 1');
  assert.equal(m.problem, null);
  assert.equal(m.text.length, 'let a = "x(" /* ) /* nested */ */ + 1'.length);
  assert.ok(!m.text.includes('('), m.text);
  const broken = improve('Column {\n  Text("a", fontSize = 9.sp\n', { file: 'B.kt' });
  assert.equal(broken.output, 'Column {\n  Text("a", fontSize = 9.sp\n');
  assert.ok(broken.notes.some((x) => /not understood/.test(x.message)), JSON.stringify(broken.notes));
  const dart = scanCalls("Padding(padding: const EdgeInsets.all(8), child: Text('a, b'))", { closures: false });
  assert.deepEqual(dart.calls.map((c) => c.name), ['Padding', 'EdgeInsets.all', 'Text']);
  assert.equal(dart.calls[0].args.length, 2, 'a comma inside a string does not split arguments');
});

test('type scales and colour notation', () => {
  assert.deepEqual(nearestStyle(17, IOS_STYLES), { name: 'body', size: 17, exact: true });
  assert.equal(nearestStyle(17, IOS_STYLES, true).name, 'headline');
  assert.equal(nearestStyle(9, IOS_STYLES).name, 'caption2');
  assert.equal(nearestStyle(15, M3_STYLES).name, 'bodyLarge');
  assert.equal(nearestStyle(57, M3_STYLES).name, 'displayLarge');
  assert.equal(nativeColor('compose', '#757575'), 'Color(0xFF757575)');
  assert.equal(nativeColor('swiftui', '#ff0000'), 'Color(red: 1, green: 0, blue: 0)');
  assert.equal(nativeColor('react-native', '#757575'), "'#757575'");
});

console.log(`\n${passed} passed`);
