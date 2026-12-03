// Run: node tests/shell.test.mjs   — the sn workspace, driven through a fake terminal
import assert from 'node:assert/strict';
import { PassThrough, Writable } from 'node:stream';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runShell } from '../src/cli/shell/index.mjs';
import { startScreen, pickTip } from '../src/cli/shell/start.mjs';
import { detectProject, detectTheme, shortPath } from '../src/cli/shell/detect.mjs';
import { filterMenu, fuzzy } from '../src/cli/shell/menu.mjs';
import { tokenize } from '../src/cli/shell/run.mjs';
import { fit, visible, strip } from '../src/cli/shell/frame.mjs';
import { painter } from '../src/cli/term.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

/** A terminal pair: keystrokes in, frames out, with a size. */
function fakeTerminal(columns = 80, rows = 30) {
  const input = new PassThrough();
  input.isTTY = true;
  input.setRawMode = (on) => { input.raw = on; return input; };
  const chunks = [];
  const output = new Writable({ write(chunk, _enc, cb) { chunks.push(chunk.toString()); cb(); } });
  output.isTTY = true;
  output.columns = columns;
  output.rows = rows;
  return {
    input, output, chunks,
    all: () => chunks.join(''),
    since: (n) => chunks.slice(n).join(''),
    async type(text) { for (const ch of text) { input.write(ch); await tick(); } await tick(5); },
    async key(seq) { input.write(seq); await tick(15); },
  };
}

const KEYS = { enter: '\r', tab: '\t', shiftTab: '\x1b[Z', up: '\x1b[A', down: '\x1b[B', ctrlC: '\x03', ctrlL: '\x0c', backspace: '\x7f' };

async function open(columns = 80, extraEnv = {}) {
  const term = fakeTerminal(columns);
  const config = mkdtempSync(join(tmpdir(), 'sn shell '));
  const env = { FORCE_COLOR: '3', NO_MOTION: '1', SN_UNICODE: '1', SN_CONFIG_DIR: config, ...extraEnv };
  const exit = runShell({ argv: [], input: term.input, output: term.output, env, cwd: ROOT, random: () => 0.25 });
  await tick(30);
  return { ...term, exit, config, close: () => rmSync(config, { recursive: true, force: true }) };
}

/** Every printed line, without escape codes, split on newlines (cursor moves removed). */
const linesOf = (text) => strip(text).split(/\r?\n|\r/);

test('the start screen fits 80 and 120 columns, with mark, name, version, folder, stack and a tip', async () => {
  for (const cols of [80, 120]) {
    const p = painter(3);
    const project = detectProject(ROOT);
    const lines = startScreen({ p, cols: cols - 1, cwd: ROOT, project, tip: pickTip(() => 0.5), notices: ['one', 'two'] });
    for (const l of lines) assert.ok(visible(l) <= cols - 1, `${cols}: "${strip(l)}" is ${visible(l)} wide`);
    const text = lines.map(strip).join('\n');
    assert.match(text, /Second Nature v\d/);
    assert.match(text, /▀|▄/, 'the pixel mark is drawn in half blocks');
    assert.match(text, /in .*second-nature/);
    assert.match(text, /found npm/);
    assert.match(text, /tip .+ \[?[AB]/);
    assert.match(text, /1 more notice · \/notices/);
  }
});

test('the live workspace draws frames no wider than the terminal at 80 and 120 columns', async () => {
  for (const cols of [80, 120]) {
    const t = await open(cols);
    await t.type('/pal');
    for (const l of linesOf(t.all())) assert.ok([...l].length <= cols, `${cols} columns: a ${[...l].length}-wide line: "${l}"`);
    await t.key(KEYS.ctrlC); await t.key(KEYS.ctrlC); await t.key(KEYS.ctrlC);
    assert.equal(await t.exit, 0);
    t.close();
  }
});

test('/pal filters the menu to palette; tab completes; enter runs and draws swatches', async () => {
  const t = await open(100);
  await t.type('/pal');
  const menu = strip(t.all());
  assert.match(menu, /❯ \/palette\s+A checked light and dark palette/);
  assert.deepEqual(filterMenu('pal', 'make').map((e) => e.name)[0], 'palette');
  await t.key(KEYS.tab);
  assert.match(strip(t.all()).split('│ › ').pop(), /^\/palette /, 'tab completed the command');
  assert.match(strip(t.all()), /<colour>/, 'the argument hint follows the command');
  const before = t.chunks.length;
  await t.type('#D11F41');
  await t.key(KEYS.enter);
  await tick(150);
  const out = t.since(before);
  assert.match(out, /\x1b\[48;2;209;31;65m/, 'the accent appears as a true-colour swatch');
  assert.match(strip(out), /Palette/);
  assert.match(strip(out), /\[?AAA\]?|AAA/, 'checks carry their level in words');
  assert.match(strip(out), /neutral\s+L/);
  await t.key(KEYS.ctrlC); await t.key(KEYS.ctrlC);
  assert.equal(await t.exit, 0);
  t.close();
});

test('shift+tab cycles make, review and library; tab tab does the same', async () => {
  const t = await open(100);
  assert.match(strip(t.all()), /make mode/);
  await t.key(KEYS.shiftTab);
  assert.match(strip(t.since(t.chunks.length - 1)), /review mode/);
  await t.key(KEYS.shiftTab);
  assert.match(strip(t.since(t.chunks.length - 1)), /library mode/);
  await t.key(KEYS.tab); await t.key(KEYS.tab);
  assert.match(strip(t.since(t.chunks.length - 1)), /make mode/, 'tab tab on an empty line cycles too');
  await t.key(KEYS.ctrlC); await t.key(KEYS.ctrlC);
  await t.exit;
  t.close();
});

test('ctrl+c clears the line, then twice leaves with the cursor shown and raw mode off', async () => {
  const t = await open(80);
  await t.type('/spring');
  await t.key(KEYS.ctrlC);
  assert.doesNotMatch(strip(t.since(t.chunks.length - 1)).split('│ › ').pop(), /^\/spring/, 'the line was cleared');
  await t.key(KEYS.ctrlC);
  assert.match(strip(t.since(t.chunks.length - 1)), /press ctrl\+c again/);
  await t.key(KEYS.ctrlC);
  assert.equal(await t.exit, 0);
  const all = t.all();
  assert.ok(all.lastIndexOf('\x1b[?25h') > all.lastIndexOf('\x1b[?25l'), 'the cursor is shown last');
  assert.equal(t.input.raw, false, 'raw mode is turned off');
  t.close();
});

test('plain words search the library; history is written only after a command, and only to the config folder', async () => {
  const t = await open(100);
  assert.ok(!existsSync(join(t.config, 'history')), 'nothing is written before the first command');
  await t.type('spring bounce');
  await t.key(KEYS.enter);
  await tick(200);
  assert.match(strip(t.all()), /best \d+ for "spring bounce"/);
  assert.equal(readFileSync(join(t.config, 'history'), 'utf8'), 'spring bounce\n');
  await t.key(KEYS.up);
  assert.match(strip(t.since(t.chunks.length - 1)), /spring bounce/, 'up recalls the last line');
  await t.key(KEYS.ctrlC); await t.key(KEYS.ctrlC); await t.key(KEYS.ctrlC);
  await t.exit;
  t.close();
});

test('--no-history writes nothing; ? shows shortcuts; ctrl+l redraws; contrast and format views render', async () => {
  const term = fakeTerminal(100);
  const config = mkdtempSync(join(tmpdir(), 'sn shell '));
  const exit = runShell({ argv: ['--no-history', '--theme', 'light'], input: term.input, output: term.output, env: { FORCE_COLOR: '3', NO_MOTION: '1', SN_UNICODE: '1', SN_CONFIG_DIR: config }, cwd: ROOT });
  await tick(30);
  assert.match(strip(term.all()), /light terminal/);
  await term.type('?');
  assert.match(strip(term.all()), /shift\+tab\s+switch mode/);
  await term.key(KEYS.backspace);
  await term.type('/contrast #6b7280 white');
  await term.key(KEYS.enter); await tick(100);
  assert.match(strip(term.all()), /4\.83 : 1\s+\[?\s*AA/);
  await term.type('/format a4');
  await term.key(KEYS.enter); await tick(150);
  const out = strip(term.all());
  assert.match(out, /┌[─┄]+┐/, 'the canvas outline is drawn');
  assert.match(out, /trim\s+210 × 297 mm/);
  assert.match(out, /bleed\s+3 mm/);
  await term.key(KEYS.ctrlL);
  await term.key(KEYS.ctrlC); await term.key(KEYS.ctrlC);
  await exit;
  assert.ok(!existsSync(join(config, 'history')));
  rmSync(config, { recursive: true, force: true });
});

test('helpers: fuzzy, tokenize, fit, theme and paths', () => {
  assert.ok(fuzzy('pal', 'palette') > fuzzy('pal', 'principle-all') || fuzzy('pal', 'principle-all') === null);
  assert.equal(fuzzy('zz', 'palette'), null);
  assert.deepEqual(tokenize('/palette "#D11 F41" --css'), ['/palette', '#D11 F41', '--css']);
  assert.deepEqual(tokenize("new card --name 'Ada Lovelace'"), ['new', 'card', '--name', 'Ada Lovelace']);
  assert.equal(visible(fit('\x1b[1mhello world\x1b[22m', 6)), 6);
  assert.equal(detectTheme(undefined, { COLORFGBG: '0;15' }).theme, 'light');
  assert.equal(detectTheme(undefined, { COLORFGBG: '15;0' }).theme, 'dark');
  assert.equal(detectTheme('light', {}).theme, 'light');
  assert.equal(detectTheme(undefined, {}).theme, 'dark');
  assert.match(shortPath(join('/home/ada', 'app'), '/home/ada').replace(/\\/g, '/'), /^~\/app$|app$/);
});

test('outside a terminal, sn prints the plain help; --plain forces it', () => {
  const env = { ...process.env };
  delete env.NO_COLOR; delete env.FORCE_COLOR;
  const piped = spawnSync(process.execPath, [join(ROOT, 'bin', 'sn.mjs')], { encoding: 'utf8', env });
  assert.equal(piped.status, 0);
  assert.match(piped.stdout, /^sn · Second Nature/);
  assert.doesNotMatch(piped.stdout, /\x1b\[/);
  const plain = spawnSync(process.execPath, [join(ROOT, 'bin', 'sn.mjs'), '--plain'], { encoding: 'utf8', env });
  assert.match(plain.stdout, /Exit codes/);
  const shell = spawnSync(process.execPath, [join(ROOT, 'bin', 'sn.mjs'), 'shell'], { encoding: 'utf8', env });
  assert.equal(shell.status, 0);
  assert.match(shell.stdout, /^sn · Second Nature/);
});

for (const [name, fn] of tests) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}
console.log(`\n${passed} passed`);
