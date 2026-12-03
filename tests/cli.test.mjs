// Run: node tests/cli.test.mjs   — the sn command line: every command, --json, exit codes, colour, writes
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SN = join(ROOT, 'bin', 'sn.mjs');
const SKILL = join(ROOT, 'skills', 'second-nature');
const ESC = /\x1b\[/;

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

/** Run sn with a clean colour environment unless env overrides it. */
function sn(args, { cwd = ROOT, env = {} } = {}) {
  const base = { ...process.env };
  delete base.NO_COLOR; delete base.FORCE_COLOR; delete base.SN_BROWSER; delete base.CHROME_PATH;
  const r = spawnSync(process.execPath, [SN, ...args], { cwd, encoding: 'utf8', env: { ...base, ...env }, windowsHide: true, timeout: 60_000 });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
function json(args, opts) {
  const r = sn([...args, '--json'], opts);
  let body;
  try { body = JSON.parse(r.out); } catch { assert.fail(`sn ${args.join(' ')} --json did not print JSON (exit ${r.code}): ${r.out.slice(0, 200)} ${r.err.slice(0, 200)}`); }
  assert.equal(body.schemaVersion, 1, 'schemaVersion');
  assert.equal(body.exitCode, r.code, 'exitCode in the body matches the process');
  return { ...r, body };
}
const tmp = () => mkdtempSync(join(tmpdir(), 'sn test '));
const listTree = (dir, base = dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? listTree(p, base) : [p.slice(base.length + 1).split('\\').join('/')];
}).sort();

/* ── the contract ──────────────────────────────────────────────────────── */

test('--version prints the package version; help lists every command', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.equal(sn(['--version']).out.trim(), pkg.version);
  const help = sn(['help']);
  assert.equal(help.code, 0);
  for (const c of ['palette', 'contrast', 'tokens', 'preset', 'spring', 'effort', 'direction', 'mark', 'format', 'canvas', 'new', 'init', 'render', 'audit', 'review', 'library', 'principle', 'mcp', 'install', 'doctor']) {
    assert.match(help.out, new RegExp(`\\n  ${c}\\s`), `help lists ${c}`);
    const one = sn([c, '--help']);
    assert.equal(one.code, 0, `${c} --help`);
    assert.match(one.out, /Usage[\s\S]*Examples[\s\S]*Exit codes/, `${c} --help has usage, examples and exit codes`);
  }
  assert.equal(json(['help']).body.ok, true);
});

test('an unknown command or option exits 2 with a suggestion on stderr, nothing on stdout', () => {
  const r = sn(['pallete', '#fff']);
  assert.equal(r.code, 2);
  assert.equal(r.out, '');
  assert.match(r.err, /Did you mean "sn palette"/);
  const o = sn(['palette', '#fff', '--neutral-chrom', '0.01']);
  assert.equal(o.code, 2);
  assert.match(o.err, /--neutral-chroma/);
  const j = json(['palette', 'not-a-colour']);
  assert.equal(j.code, 2);
  assert.equal(j.body.ok, false);
  assert.equal(j.body.error.code, 'EUSAGE');
  assert.ok(j.body.error.hint, 'a hint comes with the error');
  assert.match(j.err, /Cannot read/);
});

test('no stack trace unless SN_DEBUG=1', () => {
  assert.doesNotMatch(sn(['contrast', 'nope', '#fff']).err, /\n\s+at /);
  assert.match(sn(['contrast', 'nope', '#fff'], { env: { SN_DEBUG: '1' } }).err, /\n\s+at /);
});

test('NO_COLOR and pipes produce no escape codes; FORCE_COLOR and --color do', () => {
  for (const args of [['palette', '#D11F41'], ['contrast', '#6b7280', '#ffffff'], ['preset', 'calm'], ['direction', 'list'], ['principle', 'fitts'], ['doctor'], ['help']]) {
    assert.doesNotMatch(sn(args, { env: { NO_COLOR: '1' } }).out, ESC, `NO_COLOR: sn ${args.join(' ')}`);
    assert.doesNotMatch(sn(args).out, ESC, `piped: sn ${args.join(' ')}`);
  }
  assert.match(sn(['palette', '#D11F41'], { env: { FORCE_COLOR: '3' } }).out, /\x1b\[48;2;209;31;65m/);
  assert.match(sn(['contrast', '#000', '#fff', '--color']).out, ESC);
  assert.doesNotMatch(sn(['contrast', '#000', '#fff', '--color'], { env: { NO_COLOR: '1' } }).out.replace(/\x1b\[[0-9;]*m/g, ''), ESC);
  assert.doesNotMatch(sn(['contrast', '#000', '#fff', '--no-color'], { env: { FORCE_COLOR: '3' } }).out, ESC);
});

/* ── every command with --json ─────────────────────────────────────────── */

test('colour: palette, contrast, tokens, preset', () => {
  const p = json(['palette', '#D11F41']);
  assert.equal(p.code, 0);
  assert.equal(p.body.data.accent, '#d11f41');
  assert.equal(p.body.data.scales.neutral.light.length, 12);
  assert.equal(json(['palette', '#D11F41', '--scheme', 'triadic']).body.data.colours.length, 3);
  assert.match(json(['palette', '#D11F41', '--css']).body.data.css, /--sn-accent-9: light-dark\(/);
  const good = json(['contrast', '#1d1d1f', 'white']);
  assert.equal(good.code, 0);
  assert.equal(good.body.data.level, 'AAA');
  const weak = json(['contrast', '#9ca3af', '#ffffff']);
  assert.equal(weak.code, 1, 'below 4.5 is a finding, exit 1');
  assert.equal(weak.body.ok, true);
  assert.equal(json(['contrast', '#9ca3af', '#ffffff', '--min', '2']).code, 0);
  assert.equal(sn(['contrast', '#000']).code, 2);
  const css = json(['tokens', '#D11F41', '--format', 'css']);
  assert.match(css.body.data.text, /--sn-/);
  assert.ok(json(['tokens', '#D11F41', '--format', 'dtcg']).body.data.tokens.color);
  assert.ok(json(['tokens', '--scale', 'space']).body.data.tokens);
  assert.equal(sn(['tokens', '#D11F41']).code, 2, 'no --format');
  assert.equal(sn(['tokens', '#D11F41', '--format', 'xml']).code, 2);
  assert.match(json(['tokens', '#D11F41', '--format', 'compose', '--package', 'com.acme.ui']).body.data.text, /package com\.acme\.ui/, 'formats and options pass through to the script');
  assert.ok(json(['tokens', '--scale', 'motion']).body.data.tokens);
  const td = tmp();
  try {
    const sd = json(['tokens', '#D11F41', '--format', 'style-dictionary', '--out', 'sd'], { cwd: td });
    assert.equal(sd.body.data.dryRun, true);
    assert.deepEqual(readdirSync(td), [], '--out without --yes writes nothing');
    assert.equal(json(['tokens', '#D11F41', '--format', 'style-dictionary', '--out', 'sd', '--yes'], { cwd: td }).code, 0);
    assert.ok(listTree(td).includes('sd/tokens/light.tokens.json'));
    assert.equal(json(['tokens', '#D11F41', '--format', 'scss', '--out', 't.scss', '--yes'], { cwd: td }).code, 0);
    assert.equal(sn(['tokens', '#000000', '--format', 'scss', '--out', 't.scss', '--yes'], { cwd: td }).code, 2, 'no overwrite without --force');
  } finally { rmSync(td, { recursive: true, force: true }); }
  assert.equal(json(['preset']).body.data.presets.length, 6);
  assert.equal(json(['preset', 'calm']).body.data.contrastOK, true);
  assert.match(json(['preset', 'luxury', '--css']).body.data.css, /--sn-dur-base: 360ms/);
  assert.match(sn(['preset', 'clam']).err, /Did you mean "calm"/);
});

test('motion: spring and effort', () => {
  const s = json(['spring', '--duration', '0.4', '--bounce', '0.2']);
  assert.equal(s.body.data.spring.duration, 0.4);
  assert.ok(s.body.data.overshootPercent > 0 && s.body.data.settleMs > 300);
  assert.ok(s.body.data.samples.length > 20);
  assert.equal(json(['spring', '--preset', 'smooth']).body.data.overshootPercent, 0);
  assert.ok(json(['spring', '--stiffness', '170', '--damping', '26']).body.data.spring.dampingRatio > 0.9);
  assert.match(sn(['spring', '--preset', 'snappy']).out, /SwiftUI[\s\S]*Jetpack Compose/);
  assert.ok(Object.keys(json(['spring', '--tokens']).body.data.tokens).length >= 12);
  assert.equal(sn(['spring', '--bounce', '3']).code, 2);
  assert.equal(sn(['spring', '--preset', 'wobbly']).code, 2);
  assert.ok(json(['effort', 'M P B M H K*12']).body.data.seconds > 3);
  assert.equal(json(['effort', '--compare', 'M P B M P B', 'M K']).body.data.faster, 'b');
  assert.ok(json(['effort', '--fitts', '600', '44']).body.data.bits > 3);
  assert.ok(json(['effort', '--hick', '7']).body.data.seconds > 0.2);
  assert.ok(json(['effort', '--steer', '240', '28']).body.data.index > 8);
  assert.equal(sn(['effort', 'M Q']).code, 2);
  assert.equal(sn(['effort']).code, 2);
});

test('direction and mark', () => {
  assert.equal(json(['direction', 'list']).body.data.directions.length, JSON.parse(readFileSync(join(SKILL, 'assets', 'directions.json'), 'utf8')).directions.length);
  const d1 = json(['direction', 'deal', '--seed', '42']).body.data.hand.map((d) => d.id);
  const d2 = json(['direction', 'deal', '--seed', '42']).body.data.hand.map((d) => d.id);
  assert.deepEqual(d1, d2, 'same seed, same deal');
  assert.equal(new Set(json(['direction', 'deal', '--seed', '42']).body.data.hand.map((d) => d.kind)).size, 3);
  assert.equal(json(['direction', 'show', 'swiss-grid']).body.data.id, 'swiss-grid');
  assert.match(json(['direction', 'show', 'swiss-grid', '--css']).body.data.css, /:root \{/);
  assert.match(sn(['direction', 'show', 'swiss-gird']).err, /Did you mean "swiss-grid"/);
  assert.match(json(['mark', 'grid']).body.data.svg, /^<svg/);
  assert.match(json(['mark', 'kit']).body.data.kit, /manifest/);
  const dir = tmp();
  try {
    writeFileSync(join(dir, 'logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><title>Logo</title><path d="M0 0h24v24H0z" fill="currentColor"/></svg>');
    writeFileSync(join(dir, 'bad.svg'), '<svg width="24" height="24"><text>A</text></svg>');
    assert.equal(json(['mark', 'check', 'logo.svg'], { cwd: dir }).code, 0);
    assert.equal(json(['mark', 'check', 'bad.svg'], { cwd: dir }).code, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  assert.equal(sn(['mark', 'paint']).code, 2);
});

test('format and canvas', () => {
  const f = json(['format', 'a4']);
  assert.equal(f.body.data.entry.id, 'a4');
  assert.equal(f.body.data.entry.width, 210);
  assert.ok(json(['format', '--list', 'social']).body.data.formats.length > 5);
  assert.equal(Math.round(json(['format', 'a4', '--convert', 'px', '--dpi', '300']).body.data.width), 2480);
  assert.equal(sn(['format', 'zzqqxx']).code, 2);
  assert.match(json(['canvas', 'a5', '--svg', '--guides']).body.data.svg, /<svg[^>]+148mm/);
  assert.match(json(['canvas', 'a5', '--css']).body.data.css, /@page/);
  assert.equal(sn(['canvas']).code, 2);
});

test('library, principle, review', () => {
  const l = json(['library', 'calendar', 'date', 'picker']);
  assert.ok(l.body.data.results.length > 0);
  assert.match(l.body.data.results[0].path, /dates-times|calendar/);
  assert.equal(sn(['library', '--read', '../../package.json']).code, 2, 'reads stay inside the library');
  assert.match(json(['library', '--read', 'color.md']).body.data.text, /^# /);
  assert.equal(json(['principle', 'fitts']).body.data.name, "Fitts's law");
  assert.ok(json(['principle', '--list']).body.data.count >= 200);
  assert.match(sn(['principle', 'fittz']).err, /Fitts/);
  assert.equal(json(['review', '--medium', 'poster']).body.data.medium, 'poster');
  assert.match(json(['review', '--medium', 'slides']).body.data.rubric, /Deck/);
  assert.equal(sn(['review']).code, 2);
  assert.equal(sn(['review', '--medium', 'pottery']).code, 2);
});

test('audit and doctor', () => {
  const a = json(['audit', join('skills', 'second-nature', 'assets', 'keywords.css')]);
  assert.equal(a.code, 0);
  assert.equal(a.body.data.scanned, 1);
  assert.equal(sn(['audit', 'no/such/path']).code, 2);
  assert.equal(sn(['audit']).code, 2);
  const d = json(['doctor']);
  assert.equal(d.code, 0);
  assert.ok(d.body.data.checks.some((c) => c.name === 'Node.js' && c.status === 'ok'));
});

test('improve and figma-audit run their scripts when present, and say so when not', () => {
  for (const [cmd, script] of [['improve', 'improve.mjs'], ['figma-audit', 'figma-audit.mjs']]) {
    const present = existsSync(join(SKILL, 'scripts', script));
    const r = sn([cmd, 'skills/second-nature/assets/keywords.css', '--json']);
    if (present) assert.ok([0, 1].includes(r.code) || (cmd === 'figma-audit' && r.code === 2), `${cmd} ran (exit ${r.code})`);
    else { assert.equal(r.code, 3, `${cmd} without its script is an environment error`); assert.match(r.err, new RegExp(script)); }
  }
});

test('mcp --config and install (dry run) write nothing', () => {
  const m = json(['mcp', '--config']);
  assert.ok(m.body.data.tools.includes('palette'));
  assert.equal(m.body.data.config.mcpServers['second-nature'].command, 'sn');
  const dir = tmp();
  try {
    const i = json(['install', 'codex', '--dir', dir], { cwd: dir });
    assert.equal(i.code, 0);
    assert.equal(i.body.data.dryRun, true);
    assert.deepEqual(readdirSync(dir), [], 'a dry run writes nothing');
    assert.equal(sn(['install', 'netscape']).code, 2);
    assert.match(sn(['install', 'claude']).out, /claude plugin install/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

/* ── writing files ─────────────────────────────────────────────────────── */

test('sn init: dry run writes nothing; --yes writes exactly the four files; no overwrite without --force', () => {
  const dir = tmp();
  try {
    const dry = json(['init', '--preset', 'calm'], { cwd: dir });
    assert.equal(dry.code, 0);
    assert.equal(dry.body.data.dryRun, true);
    assert.deepEqual(readdirSync(dir), []);
    const real = json(['init', '--preset', 'calm', '--yes'], { cwd: dir });
    assert.equal(real.code, 0);
    assert.deepEqual(listTree(dir), ['second-nature/base.css', 'second-nature/kit.css', 'second-nature/theme.css', 'second-nature/tokens.css']);
    assert.equal(readFileSync(join(dir, 'second-nature', 'tokens.css'), 'utf8'), readFileSync(join(SKILL, 'assets', 'tokens.css'), 'utf8'));
    assert.match(readFileSync(join(dir, 'second-nature', 'theme.css'), 'utf8'), /preset calm[\s\S]*--sn-radius-lg: 14px/);
    const again = sn(['init', '--accent', '#D11F41', '--yes'], { cwd: dir });
    assert.equal(again.code, 2, 'a changed theme.css is not overwritten without --force');
    assert.match(again.err, /--force/);
    assert.match(readFileSync(join(dir, 'second-nature', 'theme.css'), 'utf8'), /preset calm/, 'refused plan left the file alone');
    assert.equal(sn(['init', '--accent', '#D11F41', '--yes', '--force'], { cwd: dir }).code, 0);
    assert.match(readFileSync(join(dir, 'second-nature', 'theme.css'), 'utf8'), /accent #d11f41/);
    const extra = json(['init', '--direction', 'swiss-grid', '--with', 'keywords,micro', '--dir', 'styles/sn', '--yes'], { cwd: dir });
    assert.equal(extra.code, 0);
    assert.deepEqual(listTree(join(dir, 'styles')), ['sn/base.css', 'sn/keywords.css', 'sn/kit.css', 'sn/micro.css', 'sn/theme.css', 'sn/tokens.css']);
    assert.equal(sn(['init'], { cwd: dir }).code, 2, 'init needs a preset, accent or direction');
    assert.equal(sn(['init', '--preset', 'calm', '--with', 'sparkles'], { cwd: dir }).code, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('sn new: lists, shows fields, prints to stdout, writes only with --yes, into a path with spaces', () => {
  const list = json(['new', '--list']).body.data.templates;
  assert.ok(list.some((t) => t.id === 'print/business-card'));
  const fields = json(['new', 'business-card', '--fields']).body.data.fields;
  assert.ok(fields.name && fields.format.options.includes('us'));
  const stdout = sn(['new', 'business-card', '--name', 'Ada Lovelace']);
  assert.equal(stdout.code, 0);
  assert.match(stdout.out, /name: 'Ada Lovelace'/);
  const dir = tmp();
  try {
    assert.equal(sn(['new', 'business-card', '--name', 'Ada', '--out', 'my card.html'], { cwd: dir }).code, 0);
    assert.deepEqual(readdirSync(dir), [], 'without --yes nothing is written');
    const w = json(['new', 'business-card', '--name', "Ada O'Neil", '--format', 'us', '--address', '1 Main St|Springfield', '--accent', '#123456', '--out', 'my card.html', '--yes'], { cwd: dir });
    assert.equal(w.code, 0);
    assert.deepEqual(readdirSync(dir), ['my card.html']);
    const html = readFileSync(join(dir, 'my card.html'), 'utf8');
    assert.match(html, /name: 'Ada O\\'Neil'/);
    assert.match(html, /format: 'us'/);
    assert.match(html, /address: \['1 Main St', 'Springfield'\]/);
    assert.match(html, /--accent: #123456;/);
    assert.match(html, /<html[^>]+data-format="us"/);
    assert.equal(sn(['new', 'business-card', '--name', 'B', '--out', 'my card.html', '--yes'], { cwd: dir }).code, 2, 'no overwrite without --force');
    assert.match(sn(['new', 'business-card', '--address', 'One St', '--address', 'Town']).out, /address: \['One St', 'Town'\]/, 'a repeated flag makes a list (shell-safe on Windows cmd)');
    assert.equal(sn(['new', 'business-card', '--name', 'A', '--name', 'B']).code, 2, 'a single field given twice');
    assert.equal(sn(['new', 'business-card', '--nmae', 'B']).code, 2, 'unknown field');
    assert.match(sn(['new', 'business-card', '--nmae', 'B']).err, /Did you mean "name"/);
    assert.equal(sn(['new', 'business-card', '--format', 'a4']).code, 2, 'a value outside the options');
    assert.equal(sn(['new', 'no-such-template']).code, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('sn canvas --out and sn render: dry run by default', () => {
  const dir = tmp();
  try {
    assert.equal(sn(['canvas', 'a6', '--out', 'a6.svg'], { cwd: dir }).code, 0);
    assert.deepEqual(readdirSync(dir), []);
    assert.equal(sn(['canvas', 'a6', '--out', 'a6.svg', '--yes'], { cwd: dir }).code, 0);
    assert.deepEqual(readdirSync(dir), ['a6.svg']);
    writeFileSync(join(dir, 'page.html'), '<!doctype html><title>t</title><p>Hello</p>');
    const r = sn(['render', 'page.html', '--pdf', '--json'], { cwd: dir });
    if (r.code === 0) {
      const body = JSON.parse(r.out);
      assert.equal(body.data.dryRun, true);
      assert.ok(!existsSync(join(dir, 'page.pdf')), 'a dry run renders nothing');
    } else {
      assert.equal(r.code, 3, 'no browser is an environment error');
    }
    assert.equal(sn(['render', 'page.html', '--pdf', '--json'], { cwd: dir, env: { SN_BROWSER: join(dir, 'no-such-browser') } }).code, 3);
    assert.equal(sn(['render', 'page.html'], { cwd: dir }).code, 2, 'needs --pdf or --png');
    assert.equal(sn(['render', 'missing.html', '--pdf'], { cwd: dir }).code, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

console.log(`\n${passed} passed`);
