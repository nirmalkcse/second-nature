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
import { painter, unicodeOK } from '../src/cli/term.mjs';
import { bannerPixels, markPixels, bannerLines, wordPixels, accentHex, BANNER_WIDTH, MARK_WIDTH, oklch } from '../src/cli/shell/mark.mjs';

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
    if (cols === 120) {
      assert.match(text, /╭─ \d+\.\d+/, 'with the banner, the border carries only the version');
      assert.ok(lines.some((l) => /[▀▄]{40,}/.test(strip(l).replace(/ /g, ''))), 'the banner spells the name in half blocks');
    } else {
      assert.match(text, /╭─ Second Nature \d+\.\d+/, 'without room for the banner, the name and version are set into the border');
      assert.match(text, /▀|▄/, 'the fruit is drawn in half blocks');
    }
    assert.match(text, /Start here[\s\S]*\/palette/, 'three first moves are offered');
    assert.match(text, /second-nature/, 'the project is named');
    assert.match(text, /npm/, 'the stack is named');
    assert.doesNotMatch(text, /fixtures\//, 'test fixtures are not reported as the project\'s files');
    assert.match(text, /A principle[\s\S]*Grade [AB]\./, 'a principle is shown with its grade');
    assert.match(text, /2 notices {2}\/notices/, 'notices fold into a count');
    assert.doesNotMatch(text, /^ *! /m, 'no warning glyph on the start screen');
  }
});

test('the Seedling: a gold fruit, a lime sprout and the name in a 5 × 7 face', () => {
  const g = bannerPixels({ theme: 'dark' });
  assert.equal(g.length, 22);
  assert.equal(g[0].length, BANNER_WIDTH);
  // Hue of a pixel, in degrees, from its sRGB (good enough to tell gold from green).
  const hue = ([r, gr, b]) => { const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), d = mx - mn || 1; const h = mx === r ? ((gr - b) / d) % 6 : mx === gr ? (b - r) / d + 2 : (r - gr) / d + 4; return (h * 60 + 360) % 360; };
  const fruit = g[12][8], leaf = g[2][9];
  assert.ok(fruit && hue(fruit) > 15 && hue(fruit) < 60, `the fruit is gold (hue ${fruit && Math.round(hue(fruit))})`);
  assert.ok(leaf && hue(leaf) > 65 && hue(leaf) < 130, `the leaves are lime (hue ${leaf && Math.round(hue(leaf))})`);
  const highlight = g[8][4], shade = g[15][11];
  assert.ok(highlight.reduce((a, v) => a + v) > shade.reduce((a, v) => a + v), 'lit from the upper left');
  // The name: every pixel of the face is drawn in the ink, with a shadow down and to the right.
  const ink = oklch(0.93, 0, 0).map(Math.round);
  const on = wordPixels('SECOND NATURE', 19, 9);
  assert.equal(on.size, 194);
  for (const key of on) { const [x, y] = key.split(',').map(Number); assert.deepEqual(g[y][x].map(Math.round), ink, `${key} is ink`); }
  assert.ok(g[16][20], 'the name casts a shadow');
  // Light terminals: dark ink, and nothing left at the terminal's background.
  const light = bannerPixels({ theme: 'light' });
  const [x0, y0] = [...on][0].split(',').map(Number);
  assert.ok(light[y0][x0][0] < 100, 'the name is dark on a light terminal');
  assert.ok(light.flat().every((c) => !c || c.some((v) => v < 244)), 'no pixel is drawn in the background colour');
  // The compact mark, and colour-free fallbacks.
  assert.equal(markPixels().length, 12);
  assert.equal(markPixels()[0].length, MARK_WIDTH);
  const plain = bannerLines(painter(0));
  assert.equal(plain.length, 11);
  assert.ok(plain.every((l) => !l.includes('\x1b')), 'without colour, the shape is drawn in plain half blocks');
  assert.notEqual(accentHex('dark'), accentHex('light'));
  const p = painter(3), project = detectProject(ROOT);
  const ascii = startScreen({ p, cols: 119, cwd: ROOT, project, tip: null, unicode: false }).map(strip).join('\n');
  assert.doesNotMatch(ascii, /[▀▄█╭─│]/, 'without Unicode, no blocks or box lines');
  assert.match(ascii, /\+- Second Nature/);
  const mono = startScreen({ p: painter(0), cols: 119, cwd: ROOT, project, tip: null }).join('\n');
  assert.doesNotMatch(mono, /\x1b/, 'without colour, no escape codes');
  assert.match(mono, /Second Nature/, 'without colour the banner gives way to the name in text');
});

test('Unicode is detected on Windows 11 even when Windows Terminal sets no marker', () => {
  const win = (release) => ({ platform: 'win32', release });
  assert.equal(unicodeOK({}, win('10.0.26300')), true, 'Windows 11, started from the Run box: no WT_SESSION, still Unicode');
  assert.equal(unicodeOK({}, win('10.0.19045')), false, 'Windows 10 console host: ASCII');
  assert.equal(unicodeOK({ WT_SESSION: 'x' }, win('10.0.19045')), true, 'Windows Terminal says so');
  assert.equal(unicodeOK({ SN_UNICODE: '1' }, win('10.0.19045')), true, 'SN_UNICODE=1 forces it');
  assert.equal(unicodeOK({ SN_ASCII: '1' }, win('10.0.26300')), false, 'SN_ASCII=1 wins');
  assert.equal(unicodeOK({ TERM: 'xterm-256color' }, { platform: 'darwin', release: '24.0.0' }), true);
  assert.equal(unicodeOK({ TERM: 'linux' }, { platform: 'linux', release: '6.8.0' }), false, 'the Linux text console');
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
  assert.match(menu, /› \/palette\s+A checked light and dark palette/);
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
  assert.match(strip(t.all()), /● make\b/);
  await t.key(KEYS.shiftTab);
  assert.match(strip(t.since(t.chunks.length - 1)), /● review\b/);
  await t.key(KEYS.shiftTab);
  assert.match(strip(t.since(t.chunks.length - 1)), /● library\b/);
  await t.key(KEYS.tab); await t.key(KEYS.tab);
  assert.match(strip(t.since(t.chunks.length - 1)), /● make\b/, 'tab tab on an empty line cycles too');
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
  assert.match(term.all(), /38;2;180;185;193m/, 'the light theme draws the frame in the light tone');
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
