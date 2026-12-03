// Run: node tests/improve.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, copyFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { improve, improveSource, applyEdits, buildContext } from '../skills/second-nature/scripts/improve/engine.mjs';
import { read, registerReader, readerFor } from '../skills/second-nature/scripts/improve/readers.mjs';
import { createDoc } from '../skills/second-nature/scripts/improve/ir.mjs';
import { RULES } from '../skills/second-nature/scripts/improve/rules.mjs';
import { unifiedDiff, applyPatch } from '../skills/second-nature/scripts/improve/diff.mjs';
import { readColor, repairContrast } from '../skills/second-nature/scripts/improve/values.mjs';
import { COLORS } from '../skills/second-nature/scripts/improve/tailwind.mjs';
import { contrast, parse } from '../skills/second-nature/assets/color.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = join(root, 'tests', 'fixtures', 'improve');
const script = join(root, 'skills', 'second-nature', 'scripts', 'improve.mjs');
const fixtures = readdirSync(dir).filter((n) => statSync(join(dir, n)).isFile()).sort();
const src = (n) => readFileSync(join(dir, n), 'utf8');
const expected = (n) => readFileSync(join(dir, 'expected', n), 'utf8');
const cli = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' });

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

test('a fixture for every reader', () => {
  const readers = new Set(fixtures.map((n) => readerFor(n)?.id));
  for (const id of ['css', 'scss', 'less', 'html', 'vue', 'svelte', 'angular', 'angular-template', 'jsx', 'ts']) assert.ok(readers.has(id) || (id === 'ts' && readers.has('jsx')), `no fixture read by ${id}`);
});

test('fixes match the expected output, fixture by fixture', () => {
  for (const n of fixtures) assert.equal(improve(src(n), { file: n }).output, expected(n), n);
});

test('every auto-fix is idempotent: a second run changes nothing', () => {
  for (const n of fixtures) {
    const again = improve(expected(n), { file: n });
    assert.equal(again.output, expected(n), n);
    assert.deepEqual(again.findings.filter((f) => f.edits).map((f) => `${f.rule}:${f.line}`), [], n);
  }
});

test('fixes never break parsing', () => {
  for (const n of fixtures) {
    const before = read(src(n), n);
    const after = read(expected(n), n);
    assert.equal(after.unparsed.length, before.unparsed.length, `${n}: unparsed regions`);
    assert.equal(after.elements.length, before.elements.length, `${n}: elements`);
    assert.equal(after.classLists.length, before.classLists.length, `${n}: class lists`);
    assert.equal(after.sheets.filter((s) => !s.editable).length, before.sheets.filter((s) => !s.editable).length, `${n}: locked sheets`);
    assert.ok(after.blocks.length >= before.blocks.length, `${n}: blocks`);
  }
});

test('fixes preserve unrelated bytes: the output is the source plus exactly the reported edits', () => {
  for (const n of fixtures) {
    const s = src(n);
    const r = improve(s, { file: n });
    const edits = r.findings.flatMap((f) => f.edits || []);
    assert.equal(r.passes <= 1 ? applyEdits(s, edits) : r.output, r.output, n);
    // Every removed line holds an edit; nothing else moved.
    const touched = new Set();
    for (const e of edits) for (let l = s.slice(0, e.start).split('\n').length; l <= s.slice(0, Math.max(e.start, e.end - 1)).split('\n').length; l++) touched.add(l);
    let line = 0;
    for (const p of r.diff.split('\n')) {
      const h = /^@@ -(\d+)/.exec(p);
      if (h) { line = Number(h[1]); continue; }
      if (p.startsWith('---') || p.startsWith('+++') || p.startsWith('+') || p.startsWith('\\')) continue;
      if (p.startsWith('-')) assert.ok(touched.has(line), `${n}: line ${line} changed without an edit`);
      if (p.startsWith('-') || p.startsWith(' ')) line++;
    }
  }
});

test('text that is not understood is reported and left untouched', () => {
  const r = improve(src('broken.css'), { file: 'broken.css' });
  assert.equal(r.output, src('broken.css'));
  assert.ok(r.notes.some((x) => /not understood/.test(x.message) && x.line === 2), JSON.stringify(r.notes));
  assert.ok(r.findings.length > 0, 'still reports what it can see');
  assert.ok(r.findings.every((f) => !f.edits));
});

test('contrast fixes reach the target, in CSS, inline styles, JS objects and Tailwind classes', () => {
  let fixed = 0;
  for (const n of fixtures) {
    const before = improve(src(n), { file: n }).findings.filter((f) => f.rule === 'contrast' && f.edits);
    fixed += before.length;
    const after = improve(expected(n), { file: n }).findings.filter((f) => f.rule === 'contrast');
    for (const f of before) assert.ok(!after.some((a) => a.line === f.line && a.message.split(':')[0] === f.message.split(':')[0]), `${n}:${f.line} still fails`);
  }
  assert.ok(fixed >= 10, `only ${fixed} contrast fixes exercised`);
});

test('repairContrast reaches the ratio and keeps the hue, in every notation', () => {
  const pairs = [['#999', '#fff'], ['#a3a3a3', '#fafafa'], ['#ffffff', '#6366f1'], ['rgb(120 160 220)', '#ffffff'], ['hsl(150, 40%, 60%)', '#ffffff'], ['oklch(70% 0.12 30)', '#ffffff'], ['#444', '#222'], ['#D11F41', '#111111'], ['gray', 'white']];
  for (const [f, b] of pairs) {
    for (const need of [3, 4.5, 7]) {
      const fg = readColor(f);
      const bg = readColor(b);
      const r = repairContrast(fg, bg, need);
      assert.ok(r, `${f} on ${b} at ${need}`);
      const written = readColor(r.value);
      const ratio = r.which === 'text' ? contrast(written.hex, bg.hex) : contrast(fg.hex, written.hex);
      assert.ok(ratio >= need, `${f} on ${b}: ${ratio} < ${need}`);
      const moved = r.which === 'text' ? fg : bg;
      const a = parse(moved.hex);
      const c = parse(written.hex);
      if (a.c > 0.04 && c.c > 0.04) assert.ok(Math.abs(((a.h - c.h + 540) % 360) - 180) < 6, `${f}: hue drifted ${a.h} → ${c.h}`);
      if (moved.format !== 'named') assert.equal(written.format.replace('hex3', 'hex'), moved.format.replace('hex3', 'hex'), `${f}: notation kept`);
    }
  }
});

test('diff output applies cleanly and reproduces the fix', () => {
  for (const n of fixtures) {
    const s = src(n);
    const r = improve(s, { file: n });
    assert.equal(applyPatch(s, r.diff), r.output, n);
  }
  const noEol = '.a { color: #999; background: #fff; }';
  const r = improve(noEol, { file: 'x.css' });
  assert.equal(applyPatch(noEol, r.diff), r.output, 'a file without a final newline');
  assert.equal(applyPatch('something else\n', r.diff), null, 'a diff for another file does not apply');
});

test('CRLF files keep CRLF, including in inserted rules', () => {
  const s = src('poor.css').replace(/\r?\n/g, '\r\n');
  const r = improve(s, { file: 'poor.css' });
  assert.equal(r.output, expected('poor.css').replace(/\r?\n/g, '\r\n'));
  assert.equal(applyPatch(s, r.diff), r.output);
});

test('each reader finds what its fixture holds', () => {
  const want = {
    'poor.css': ['contrast', 'focus-removed', 'reduced-motion', 'transition-all', 'layout-animation', 'small-text', 'px-font-size', 'tight-leading', 'long-measure', 'off-scale-spacing', 'scatter', 'tap-target-min', 'z-index-escalation'],
    'poor.html': ['contrast', 'focus-removed', 'reduced-motion', 'transition-all', 'tight-leading', 'long-measure', 'off-scale-spacing', 'zoom-disabled', 'img-alt', 'unlabelled-control', 'clickable-div', 'heading-skip', 'missing-lang'],
    'styles.scss': ['contrast', 'focus-removed', 'reduced-motion', 'transition-all', 'tight-leading', 'off-scale-spacing'],
    'styles.less': ['contrast', 'reduced-motion', 'transition-all', 'small-text', 'off-scale-spacing'],
    'Card.jsx': ['contrast', 'focus-removed', 'reduced-motion', 'transition-all', 'small-text', 'tight-leading', 'long-measure', 'off-scale-spacing', 'tap-target-min', 'img-alt', 'clickable-div'],
    'Button.tsx': ['contrast', 'focus-removed', 'reduced-motion', 'transition-all', 'off-scale-spacing'],
    'Widget.vue': ['contrast', 'focus-removed', 'reduced-motion', 'transition-all', 'off-scale-spacing', 'img-alt', 'unlabelled-control', 'clickable-div'],
    'Widget.svelte': ['contrast', 'reduced-motion', 'transition-all', 'off-scale-spacing', 'clickable-div'],
    'hero.component.ts': ['contrast', 'focus-removed', 'reduced-motion', 'transition-all', 'off-scale-spacing', 'clickable-div'],
    'list.component.html': ['contrast', 'off-scale-spacing', 'clickable-div', 'unlabelled-control'],
    'tokens.css': ['hardcoded-token', 'off-scale-spacing'],
  };
  for (const [n, rules] of Object.entries(want)) {
    const found = new Set(improve(src(n), { file: n }).findings.map((f) => f.rule));
    for (const r of rules) assert.ok(found.has(r), `${n}: expected ${r}, found ${[...found].join(', ')}`);
  }
});

test('Tailwind classes map to the same rules, by class substitution', () => {
  const r = improve('<p class="text-gray-400 bg-white p-[13px] text-[10px] leading-tight max-w-5xl transition-all outline-none z-[9999]">x</p>', { file: 'x.html' });
  const out = r.output;
  for (const cls of ['text-gray-500', 'p-3', 'leading-normal', 'max-w-prose', 'transition ', 'focus-visible:outline-2']) assert.ok(out.includes(cls), `${cls} in ${out}`);
  assert.ok(out.includes('text-[10px]'), 'tiny text is a suggestion, not a silent resize');
  const rules = new Set(r.findings.map((f) => f.rule));
  for (const id of ['contrast', 'off-scale-spacing', 'small-text', 'tight-leading', 'long-measure', 'transition-all', 'focus-removed', 'z-index-escalation']) assert.ok(rules.has(id), id);
  assert.equal(COLORS.gray[400], '#9ca3af', 'palette is Tailwind v3.4');
});

test('styled-components interpolations and SCSS variables are never edited', () => {
  const out = expected('Button.tsx');
  assert.ok(out.includes('border-radius: ${(p) => p.size ?? 6}px;'));
  assert.ok(out.includes('background: ${(p) => p.tone};'));
  const scss = expected('styles.scss');
  assert.ok(scss.includes('padding: $gap;') && scss.includes('.icon-#{$brand} { width: 18px; }') && scss.includes('@include focus-ring(red);'));
});

test('tokens: exact matches become var(), near values snap to a token', () => {
  const out = expected('tokens.css');
  assert.ok(out.includes('padding: var(--sn-space-2) var(--sn-space-4);'), out);
  assert.ok(out.includes('color: var(--brand);') && out.includes('border-radius: var(--sn-radius-sm);'));
  const ctx = buildContext([read(src('tokens.css'), 'tokens.css')]);
  const other = improveSource('.x { margin: 15px; gap: var(--sn-space-1); }', { file: 'x.css', context: ctx });
  assert.equal(other.output, '.x { margin: var(--sn-space-4); gap: var(--sn-space-1); }', 'project tokens reach a file that reads them');
  const alone = improveSource('.x { margin: 15px; color: #1f6feb; }', { file: 'page.css', context: ctx });
  assert.equal(alone.output, '.x { margin: 16px; color: #1f6feb; }', 'a file that never loads the tokens gets no var() it cannot resolve');
});

test('a new reader plugs in and every rule runs on it, report-only', () => {
  registerReader({
    id: 'toy',
    extensions: ['.toy'],
    read(source, file) {
      const doc = createDoc(source, { file, reader: 'toy' });
      const block = { selector: 'Text', header: 'Text', decls: [], line: 1, media: [], keyframes: false, element: null, close: -1, indent: '', sheet: null };
      source.split('\n').forEach((l, i) => {
        const m = /^(\w[\w-]*)\s*=\s*(.+)$/.exec(l.trim());
        if (m) block.decls.push({ prop: m[1], value: m[2], line: i + 1, start: -1, end: -1, important: false, editable: false, syntax: 'css', quote: null, block });
      });
      doc.blocks.push(block);
      return doc;
    },
  });
  const r = improve('font-size = 10px\ncolor = #aaaaaa\nbackground = #ffffff\n', { file: 'a.toy' });
  assert.deepEqual([...new Set(r.findings.map((f) => f.rule))].sort(), ['contrast', 'small-text']);
  assert.ok(r.findings.every((f) => !f.edits) && !r.changed);
});

test('every rule names a library file and a section that exist', () => {
  for (const r of RULES) {
    const file = join(root, 'skills', 'second-nature', r.ref.file);
    assert.ok(existsSync(file), `${r.id}: ${r.ref.file}`);
    assert.ok(readFileSync(file, 'utf8').split(/\r?\n/).includes(`## ${r.ref.section}`), `${r.id}: § ${r.ref.section}`);
    assert.ok(['trust', 'cheap', 'polish'].includes(r.severity) && r.title && r.why, r.id);
  }
});

test('CLI: exit codes, JSON schema, rule filters and the audit merge', () => {
  const clean = cli('tests/fixtures/good.css', '--no-audit');
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.equal(cli('tests/fixtures/improve/poor.css', '--no-audit').status, 1);
  assert.equal(cli().status, 2, 'no paths');
  assert.equal(cli('tests/fixtures/improve/poor.css', '--frobnicate').status, 2, 'unknown flag');
  assert.equal(cli('tests/fixtures/improve/poor.css', '--only', 'no-such-rule').status, 2, 'unknown rule');
  assert.equal(cli('tests/fixtures/improve/poor.css', '--write').status, 2, '--write needs --yes');
  assert.equal(cli('tests/fixtures/improve/missing.css').status, 2, 'missing path');
  const json = JSON.parse(cli('tests/fixtures/improve/poor.html', '--json').stdout);
  assert.equal(json.schemaVersion, 1);
  assert.equal(json.mode, 'report');
  for (const k of ['files', 'findings', 'trust', 'cheap', 'polish', 'autoFixable']) assert.ok(k in json.summary, k);
  for (const f of json.findings) for (const k of ['rule', 'severity', 'file', 'line', 'message', 'fix', 'suggestion', 'ref', 'source']) assert.ok(k in f, `${f.rule}: ${k}`);
  assert.ok(json.findings.some((f) => f.rule === 'audit/filler-copy' && f.source === 'audit'), 'audit tells merged');
  assert.ok(!json.findings.some((f) => f.rule === 'audit/zoom-disabled'), 'overlapping audit rules are not doubled');
  const only = JSON.parse(cli('tests/fixtures/improve/poor.css', '--json', '--only', 'contrast').stdout);
  assert.ok(only.findings.length && only.findings.every((f) => f.rule === 'contrast'));
  const rules = cli('--rules');
  assert.equal(rules.status, 0);
  for (const r of RULES) assert.ok(rules.stdout.includes(r.id), r.id);
  const diff = cli('tests/fixtures/improve/poor.css', '--diff', '--no-audit');
  assert.equal(diff.status, 1);
  assert.equal(applyPatch(src('poor.css'), diff.stdout.replaceAll('tests/fixtures/improve/', '')), expected('poor.css'), 'CLI diff applies');
});

test('CLI: --write --yes writes in place with a .bak, and a second run has nothing to fix', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'sn-improve-'));
  try {
    for (const n of ['poor.css', 'Card.jsx']) copyFileSync(join(dir, n), join(tmp, n));
    const w = spawnSync(process.execPath, [script, tmp, '--write', '--yes', '--no-audit'], { encoding: 'utf8' });
    assert.equal(w.status, 1, 'suggestions remain');
    assert.equal(readFileSync(join(tmp, 'poor.css'), 'utf8'), expected('poor.css'));
    assert.equal(readFileSync(join(tmp, 'poor.css.bak'), 'utf8'), src('poor.css'));
    assert.equal(readFileSync(join(tmp, 'Card.jsx'), 'utf8'), expected('Card.jsx'));
    const again = JSON.parse(spawnSync(process.execPath, [script, tmp, '--json', '--no-audit'], { encoding: 'utf8' }).stdout);
    assert.equal(again.summary.autoFixable, 0);
    writeFileSync(join(tmp, 'b.css'), '.a { transition: all 1s; }\n.a:hover { opacity: .5; }\n');
    spawnSync(process.execPath, [script, join(tmp, 'b.css'), '--write', '--yes', '--no-backup', '--no-audit'], { encoding: 'utf8' });
    assert.equal(existsSync(join(tmp, 'b.css.bak')), false, '--no-backup');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('unified diff round-trips arbitrary edits', () => {
  const a = Array.from({ length: 60 }, (_, i) => `line ${i}`).join('\n') + '\n';
  const b = a.replace('line 3\n', 'line three\n').replace('line 40\n', '').replace('line 59\n', 'line 59\nline 60\n');
  assert.equal(applyPatch(a, unifiedDiff(a, b, 'x')), b);
  assert.equal(unifiedDiff(a, a, 'x'), '');
});

console.log(`\n${passed} passed`);
