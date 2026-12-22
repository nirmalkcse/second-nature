// Run: node tests/page.test.mjs   — page shapes, margin recipes, line counts, verdicts and scales
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RECIPES, PHI, parseSize, defaultRecipe, plan, toCSS, scale, describe } from '../skills/second-nature/scripts/page.mjs';
import { get as getPalette } from '../skills/second-nature/scripts/palettes.mjs';

const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const of = (size, options) => plan(parseSize(size), options);
const said = (p, about) => p.verdicts.find((v) => v.about === about);

test('sizes come from names, from mm, inches and px, and never without a unit', () => {
  const a5 = parseSize('a5');
  assert.deepEqual([a5.width, a5.height, a5.unit], [148, 210, 'mm']);
  const own = parseSize('5.5 × 8.5 in');
  close(own.width, 139.7, 1e-9, 'inches become mm'); assert.equal(own.unit, 'mm');
  assert.equal(parseSize('1440x900px').unit, 'px');
  assert.throws(() => parseSize('148x210'), /Say the unit/);
  assert.throws(() => parseSize('0x210mm'), /more than zero/);
  assert.throws(() => parseSize('zzzzqqq'), /No format matches/);
});

test('the usual recipe follows the page', () => {
  const pick = (s) => defaultRecipe(parseSize(s));
  assert.equal(pick('a4'), 'iso-ninths');
  assert.equal(pick('6x9in'), 'ninths');
  assert.equal(pick('240x282mm'), 'broad');
  assert.equal(pick('slide-16-9'), 'slide');
  assert.equal(pick('390x844px'), 'web');
});

test('A5 on ISO ninths: a golden block, 35 lines, 62 characters', () => {
  const p = of('a5');
  close(p.margins.spine, 16.444, 0.001, 'spine'); close(p.margins.fore, 2 * p.margins.spine, 1e-9, 'fore-edge is twice the spine');
  close(p.block.width, 98.667, 0.001, 'measure'); close(p.block.height, 160.667, 0.001, 'depth');
  close(p.block.ratio, PHI, 0.012, 'block shape');
  assert.equal(p.lines, 35); assert.equal(Math.round(p.characters), 62);
  assert.ok(p.verdicts.every((v) => v.level === 'good'));
});

test('ninths and twelfths repeat the page: 4/9 and 9/16 of its area', () => {
  for (const size of ['a4', '6x9in', '138x216mm']) {
    const nine = of(size, { recipe: 'ninths' }), twelve = of(size, { recipe: 'twelfths' });
    close(nine.block.share, 4 / 9, 1e-9, size); close(twelve.block.share, 9 / 16, 1e-9, size);
    close(nine.block.ratio, nine.page.ratio, 1e-9, 'same shape');
    assert.match(said(nine, 'shape').says, /repeats the page/);
  }
  const book = of('6x9in', { recipe: 'ninths' });
  close(book.block.height, book.page.width, 1e-9, 'on a 2:3 page the block is as deep as the page is wide');
});

test('margins, block and columns always add up to the page', () => {
  const sizes = { mm: ['a4', 'a5', 'us-letter', '240x282mm', '110x178mm'], px: ['1440x900px', '1920x1080px'] };
  for (const [id, r] of Object.entries(RECIPES)) for (const size of r.screen ? sizes.px : sizes.mm) {
    const p = of(size, { recipe: id }), m = p.margins;
    close(m.spine + p.block.width + m.fore, p.page.width, 1e-9, `${id} ${size} width`);
    close(m.top + p.block.height + m.foot, p.page.height, 1e-9, `${id} ${size} height`);
    if (p.columns > 1) close(p.columns * p.measure + (p.columns - 1) * p.gutter, p.block.width, 1e-9, `${id} columns`);
    if (p.note && p.page.unit === 'mm') assert.ok(p.note.gutter + p.note.width < m.fore, `${id} notes stay on the paper`);
    assert.ok(p.depth <= p.block.height + 0.02 * p.type.leading, `${id} ${size} lines fit`);
    assert.ok(m.foot >= m.top, `${id} ${size} foot`);
  }
});

test('the slide: 1440 × 890 on 1920 × 1080, a square and a column of words', () => {
  const p = of('slide-16-9');
  assert.equal(p.margins.spine, 160); assert.equal(p.margins.fore, 320);
  close(p.block.height, 890, 0.1, 'depth'); close(p.exhibit, p.block.height, 1e-9, 'the exhibit is square');
  close(p.exhibit + p.gutter + p.measure, 1440, 1e-9, 'parts');
  assert.throws(() => of('1080x1350px', { recipe: 'slide' }), /wide frame/);
  assert.throws(() => of('a4', { recipe: 'slide' }), /for screens/);
});

test('the web article: notes when wide, one column on a phone', () => {
  const wide = of('1440x900px'), phone = of('390x844px');
  close(wide.measure / wide.note.width, PHI, 1e-9, 'text to notes');
  assert.equal(Math.round(wide.characters), 70);
  for (const size of ['1024x768px', '1920x1080px', '2560x1440px']) {
    const p = of(size);
    assert.equal(said(p, 'line length').level, 'good', size);
    close(p.margins.fore, 2 * p.margins.spine, 1e-9, 'one part left, two parts right');
  }
  assert.equal(phone.note, null); assert.equal(phone.measure, 350);
  assert.equal(said(phone, 'line length').level, 'good');
});

test('verdicts name the fault and a fix', () => {
  assert.match(said(of('a4'), 'line length').says, /too long: 88 .*two columns/);
  assert.match(said(of('a6', { size: 14, recipe: 'annotated' }), 'line length').says, /too short/);
  const near = of('a5', { margins: { spine: 16, top: 16, fore: 24, foot: 39 } });
  close(near.block.ratio, 1.435, 0.001, 'a block just off the page shape');
  assert.match(said(near, 'shape').says, /near miss/);
  assert.match(said(of('a5', { margins: { spine: 15, top: 15, fore: 15, foot: 15 } }), 'margins').says, /all four are equal/);
  assert.match(said(of('a5', { margins: { spine: 15, top: 30, fore: 25, foot: 15 } }), 'margins').says, /foot is smaller/);
  assert.match(said(of('a5', { recipe: 'index' }), 'binding').says, /9\.5 mm/);
  assert.match(said(of('a5', { size: 10, leading: 10.5 }), 'leading').says, /tight/);
});

test('one-sided sheets keep the measure and even the sides', () => {
  const book = of('a4'), sheet = of('a4', { single: true });
  assert.equal(sheet.margins.spine, sheet.margins.fore);
  close(sheet.block.width, book.block.width, 1e-9, 'measure');
  assert.ok(!/:left/.test(toCSS(sheet)) && /@page \{\n  margin/.test(toCSS(sheet)));
});

test('impossible pages are refused', () => {
  assert.throws(() => of('a5', { margins: { spine: 80, top: 10, fore: 80, foot: 10 } }), /no room/);
  assert.throws(() => of('a5', { margins: { spine: -1, top: 10, fore: 8, foot: 10 } }), /no room/);
  assert.throws(() => of('a5', { size: 0 }), /above zero/);
  assert.throws(() => of('a5', { recipe: 'nope' }), /No recipe/);
});

test('CSS: mirrored pages whose text box holds the whole lines', () => {
  const p = of('a5'), css = toCSS(p);
  assert.match(css, /@page \{ size: 148mm 210mm; \}/);
  const right = css.match(/:right \{\n  margin: ([\d.]+)mm ([\d.]+)mm ([\d.]+)mm ([\d.]+)mm/).slice(1).map(Number);
  const left = css.match(/:left \{\n  margin: ([\d.]+)mm ([\d.]+)mm ([\d.]+)mm ([\d.]+)mm/).slice(1).map(Number);
  assert.deepEqual([left[1], left[3]], [right[3], right[1]], 'left mirrors right');
  close(210 - right[0] - right[2], p.depth, 0.01, 'text box is 35 lines');
  assert.match(toCSS(of('slide-16-9')), /padding: 76px 320px 114px 160px/);
  assert.ok(toCSS(of('1440x900px')).includes('margin-inline: max(100% / 9, (100% - 57em) / 3) max(200% / 9, (100% - 57em) / 1.5);'));
  for (const id of Object.keys(RECIPES)) {
    const text = toCSS(of(RECIPES[id].screen ? '1920x1080px' : 'a4', { recipe: id }));
    assert.equal((text.match(/\{/g) || []).length, (text.match(/\}/g) || []).length, `${id} braces`);
    assert.ok(!/NaN|undefined/.test(text + describe(of(RECIPES[id].screen ? '1920x1080px' : 'a4', { recipe: id }))), id);
  }
});

test('two strands: known whole sizes, small steps, and doubles that meet', () => {
  const s = scale(8, { double: true, steps: 9 });
  assert.deepEqual(s.slice(2).map((x) => x.whole), [8, 10, 13, 16, 21, 26, 34, 42, 55, 68]);
  for (let i = 1; i < s.length; i++) { const step = s[i].value / s[i - 1].value; assert.ok(step > 1.23 && step < 1.32, `step ${step}`); }
  for (let i = 2; i < s.length; i++) close(s[i].value / s[i - 2].value, PHI, 1e-9, 'every second step');
  assert.equal(scale(18)[2].value, 18);
  assert.equal(scale(16, { ratio: 2, double: true }).length, 11);
  assert.throws(() => scale(0), /above zero/); assert.throws(() => scale(10, { steps: 1.5 }), /whole number/); assert.throws(() => scale(10, { ratio: 1 }), /between/);
});

test('the command: help, data, and errors that end with 2', () => {
  const file = fileURLToPath(new URL('../skills/second-nature/scripts/page.mjs', import.meta.url));
  const run = (...a) => spawnSync(process.execPath, [file, ...a], { encoding: 'utf8' });
  assert.equal(run().status, 0); assert.match(run().stdout, /node page\.mjs a5/);
  assert.match(run('a5', '--size', '10', '--leading', '13').stdout, /35 lines = 160\.51 mm/);
  assert.equal(JSON.parse(run('a5', '--json').stdout).lines, 35);
  assert.match(run('a5', '--margins', '15,15,18,17').stdout, /spine 15 · top 15 · fore-edge 18 · foot 17/);
  assert.match(run('scale', '18', '--double').stdout, /18\s+22\.2\s+29\.1\s+36\s+47\.1/);
  for (const bad of [['zzzzqqq'], ['a5', '--foo'], ['a5', '--size'], ['a5', '--size', 'x'], ['a5', '--margins', '1,2'], ['scale']]) {
    const r = run(...bad); assert.equal(r.status, 2, bad.join(' ')); assert.ok(r.stderr.trim() && !/at .*mjs:\d/.test(r.stderr), bad.join(' '));
  }
});

test('the booklet template keeps the recipe it names, and colours from the palette it names', () => {
  const html = readFileSync(new URL('../skills/second-nature/templates/print/booklet.html', import.meta.url), 'utf8');
  for (const [format, size] of [['a5', '148x210mm'], ['half-letter', '5.5x8.5in']]) {
    const p = of(size, { recipe: 'sidenotes', size: 10, leading: 13 });
    assert.match(html, new RegExp(`\\[data-format='${format}'\\] \\{[^}]*--lines: ${p.lines};`), `${format} holds ${p.lines} lines`);
    close(p.note.gutter, p.page.width / 45, 1e-9, 'gutter'); close(p.note.width, p.page.width * (2 / 9 - 1 / 45 - 1 / 20), 1e-9, 'note');
  }
  for (const rule of ['--ninth: calc(var(--trim-w) / 9)', '--note-gap: calc(var(--trim-w) / 45)', '- var(--trim-w) / 45 - var(--trim-w) / 20)', '--lead: 13pt']) assert.ok(html.includes(rule), rule);
  const palette = getPalette('observatory');
  for (const role of ['ground', 'ink', 'main', 'support', 'accent']) assert.ok(html.includes(palette[role]), role);
});

console.log(`\n${passed} passed`);
