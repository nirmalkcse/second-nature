// Run: node tests/logo.test.mjs  logo.js and scripts/logo.mjs: drawing, tracing, measuring, letters and the kit
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../skills/second-nature/assets/logo.js';
import * as K from '../skills/second-nature/scripts/logo.mjs';

const root = new URL('..', import.meta.url), at = (p) => fileURLToPath(new URL(p, root));
const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);
let passed = 0; const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const svg = (s, o) => L.toSVG(s, o), disc = L.circle(500, 500, 400), tile = L.box(200, 200, 600, 600);
const boot = () => L.cut(L.path('M250 130H530C520 330 540 450 660 520C790 590 880 620 880 740V850H250C190 700 200 330 250 130Z'), L.box(440, 780, 150, 90));
const ids = (m, level) => m.found.filter((f) => f.level === level).map((f) => f.id);

await test('a circle is four anchors, a square four, and both have the right area', () => {
  const c = L.outline(disc), b = L.outline(tile); assert.equal(c.anchors, 4); assert.equal(b.anchors, 4);
  near(c.area, Math.PI * 400 ** 2, 300); near(b.area, 360000, 60); c.centre.forEach((v) => near(v, 500, 0.5));
});
await test('arcs packed the way optimisers write them are read as they were meant', () => {
  const [a] = L.parsePath('M5 5a.75.75 0 01.53 1.28L9 9'), [b] = L.parsePath('M5 5 a 0.75 0.75 0 0 1 0.53 1.28 L 9 9'); assert.deepEqual(a, b); near(a.segments.at(-2).at(-1), 6.28, 1e-9);
});
await test('corners land where they were drawn', () => {
  const p = [[137, 211], [842, 333], [505, 871]], o = L.outline(L.poly(p)); assert.equal(o.anchors, 3);
  const n = o.d.match(/-?[\d.]+/g).map(Number); for (const [x, y] of p) assert.ok(n.some((v) => Math.abs(v - x) < 0.2) && n.some((v) => Math.abs(v - y) < 0.2), `${x},${y} in ${o.d}`);
});
await test('cut, meet, either and gap do what they say', () => {
  const a = L.box(100, 100, 400, 400), b = L.box(300, 300, 400, 400), area = (s) => L.outline(s).area;
  near(area(L.union(a, b)), 280000, 100); near(area(L.cut(a, b)), 120000, 100); near(area(L.meet(a, b)), 40000, 100); near(area(L.either(a, b)), 240000, 300);
  const g = L.gap(L.box(0, 400, 1000, 200), disc, 50); assert.ok(g.f(85, 500) < 0 === false && g.f(40, 500) < 0, 'the channel is 50 wide'); near(L.outline(L.grow(tile, 30)).box[0], 170, 0.6);
});
await test('the outline survives being parsed and flattened again', () => { const o = L.outline(boot()), again = L.outline(L.path(o.d)); near(again.area / o.area, 1, 0.002); assert.ok(o.anchors <= 22, `${o.anchors} anchors`); });
await test('the audit names a spare point, a kink of nothing, and a near-level line', () => {
  assert.deepEqual(L.audit('M0 0H100V100H0Z').faults, []); assert.ok(L.audit('M0 0H50H100V100H0Z').faults.some((f) => f.kind === 'spare')); assert.ok(L.audit('M0 0L400 3V300H0Z').faults.some((f) => f.kind === 'slip'));
});
await test('the smallest circle round a square is its half diagonal', () => { const c = L.fitCircle(tile); near(c.r, 300 * Math.SQRT2, 3); near(c.x, 500, 3); });
await test('a sound mark passes; a hairline, a white patch and a plain disc do not', () => {
  const good = K.measure(svg(boot())); assert.equal(good.passes, true, JSON.stringify(good.found)); assert.equal(good.kind, 'symbol');
  assert.ok(ids(K.measure(svg(L.union(L.ring(500, 500, 400, 20), L.box(300, 300, 400, 400)))), 'fail').length, 'a 20 unit line is a third of a pixel at 16');
  const patch = K.measure('<svg viewBox="0 0 100 100"><path fill="#000" d="M0 0H100V100H0Z"/><path fill="#fff" d="M30 30H70V70H30Z"/></svg>'); assert.equal(patch.passes, false);
  const plain = K.measure(svg(disc)); assert.ok(plain.usual[0].score > 0.9); assert.equal(plain.passes, false);
});
await test('a rival that is the same mark is caught, mirrored or not', () => {
  const m = boot(), flip = L.mirror(m); for (const r of [m, flip]) { const t = K.measure(svg(m), { rivals: [{ name: 'them', source: svg(r) }] }); assert.ok(t.found.some((f) => /them/.test(f.say) && f.level !== 'ok'), JSON.stringify(t.found)); }
  const other = K.measure(svg(m), { rivals: [{ name: 'them', source: svg(L.ngon(500, 500, 400, 5)) }] }); assert.ok(!other.found.some((f) => /them/.test(f.say) && f.level === 'fail'));
});
await test('every usual shape draws, and is nearest to itself', () => { for (const u of K.USUAL) { const m = K.measure(svg(u.shape())); assert.ok(m.usual[0].score > 0.95, `${u.id} ${m.usual[0].id} ${m.usual[0].score}`); } });
await test('letters are studied: turned pairs, mirrors, holes, doubles', () => {
  const s = (n) => K.study(n).finds.map((f) => f.say).join(' '); assert.match(s('OTTO'), /same in a mirror/); assert.match(s('NOON'), /upside down/); assert.match(s('Moth Wren'), /one shape turned/); assert.match(s('Bobbin'), /Double b/i); assert.throws(() => K.study('  '), /letters/);
});
await test('five starting points differ, repeat with a seed, and end with a stretch', () => {
  for (const f of K.FIELDS) for (const seed of [1, 2]) { const d = K.deal(f.id, { name: 'Alder', seed }); assert.equal(d.field.id, f.id); assert.equal(d.cards.length, 5); assert.equal(new Set(d.cards.map((c) => c.move.id)).size, 5, f.id); assert.equal(new Set(d.cards.map((c) => c.look)).size, 5, f.id); assert.ok(new Set(d.cards.map((c) => c.kind.id)).size >= 4, f.id); assert.equal(d.cards[4].stretch, true); }
  assert.deepEqual(K.deal('bakery', { seed: 3 }).cards, K.deal('bakery', { seed: 3 }).cards); assert.notDeepEqual(K.deal('bakery', { seed: 3 }).cards, K.deal('bakery', { seed: 4 }).cards); assert.throws(() => K.deal('zzz'), /No field/);
});
await test('a font is read and set, and evening closes the difference between gaps', () => {
  const file = ['C:/Windows/Fonts/bahnschrift.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'].find(existsSync); if (!file) return console.log('      (no system font found: not run)');
  const font = K.openFont(readFileSync(file)), spread = (w) => { const v = w.gaps.map((g) => g.white); return Math.max(...v) - Math.min(...v); }, a = K.setWord(font, 'LATHE'), b = K.setWord(font, 'LATHE', { even: 1 }); assert.equal(a.letters.length, 5); assert.ok(spread(b) < spread(a) * 0.35, `${spread(a)} to ${spread(b)}`);
  const s = K.wordSVG({ ...a, low: false }), l = K.lockup(svg(boot()), s); near(l.name[3] - l.name[1], 100, 6); assert.ok(l.symbol[2] < l.name[0]); assert.throws(() => K.setWord(font, '\u{10FFFF}'), /has no/);
});
await test('a stroke swells, a skip is square to it, and a wide gap is seen', () => {
  const s = L.stroke('M100 500H900', [40, 200]), a = L.outline(s); near(a.box[3] - a.box[1], 200, 4); near(a.area, 800 * 120, 2500);
  const c = L.cut(L.box(50, 450, 900, 105), L.across('M50 500H950', 0.5, 78)), m = K.measure(svg(c)); assert.equal(m.parts, 2); near(m.gap.units, 79, 4); near(L.outline(c).area, (900 - 78) * 105, 300);
});
await test('facts about the client come before the field, an unknown field is no obstacle, and pairs skip the name', () => {
  const d = K.deal('pen repair by post', { subject: 'ink on the slip, a padded envelope' }); assert.equal(d.cards.filter((c) => c.own).length, 2); assert.equal(K.deal('zzz', { subject: 'ink on the slip, a padded envelope' }).cards.length, 5);
  const p = K.cross(['salt', 'marsh', 'ink'], 'Saltmarsh Post'); assert.equal(p.length, 2);
});
await test('letters open for a stencil, two lines stack, and the test says what would fall out', () => {
  const file = ['C:/Windows/Fonts/bahnschrift.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'].find(existsSync); if (!file) return console.log('      (no system font found: not run)');
  const font = K.openFont(readFileSync(file)), w = K.setLines(font, 'Rode | 8B'), said = (x) => K.measure(K.wordSVG(x)).found.find((f) => f.id === 'stencil'); assert.equal(w.lines, 2); assert.ok(w.height > 2000);
  assert.equal(said(K.tidyWord(w)).level, 'note'); const cut = K.tidyWord(w, { stencil: 80 }); assert.equal(cut.bridged, 6); assert.equal(said(cut).level, 'ok');
  assert.match(L.outline(L.cut(L.box(200, 200, 500, 600), L.circle(450, 300, 150), L.box(180, 150, 540, 60))).d, /C600 267\.72 589\.37 235\.82 570 210H/, 'no stray anchor beside a corner');
});
await test('the kit holds every file, valid, and refuses a mark that cannot be printed in one ink', () => {
  const files = K.kit({ symbol: svg(boot()), title: 'Alder & Sons', back: '#f3c64b' }), size = (n) => { const b = files[n]; assert.equal(b.toString('latin1', 1, 4), 'PNG', n); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  for (const [n, w] of [['icons/apple-touch-icon.png', 180], ['icons/icon-192.png', 192], ['icons/icon-512.png', 512], ['icons/icon-maskable-512.png', 512], ['icons/app-icon-1024.png', 1024], ['social/avatar-1024.png', 1024]]) assert.deepEqual(size(n), [w, w]); assert.deepEqual(size('social/link-preview-1200x630.png'), [1200, 630]);
  assert.equal(files['icons/favicon.ico'].readUInt16LE(4), 3); assert.equal(JSON.parse(files['icons/site.webmanifest']).name, 'Alder & Sons'); assert.match(files['print/symbol-black.pdf'], /^%PDF-1\.4[\s\S]*0 0 0 1 k[\s\S]*%%EOF\n$/); const pdf = files['print/symbol-black.pdf'], xref = +pdf.match(/startxref\n(\d+)/)[1]; assert.equal(pdf.slice(xref, xref + 4), 'xref');
  assert.match(files['social/email-bimi.svg'], /baseProfile="tiny-ps"/); assert.ok(files['social/email-bimi.svg'].length < 32768); assert.match(files['logo/symbol-white.svg'], /#fff/i); for (const f of Object.keys(files).filter((n) => /\.(svg|html)$/.test(n))) assert.doesNotMatch(String(files[f]), /NaN|undefined|Alder & Sons/, f); assert.match(files['icons/favicon.svg'], /prefers-color-scheme/); assert.match(files['README.md'], /Safari does not follow/);
  assert.match(K.kit({ symbol: svg(boot()), favicon: 'tile', back: '#f3c64b' })['icons/favicon.svg'], /<rect/); assert.throws(() => K.kit({ symbol: '<svg viewBox="0 0 9 9"><path d="M0 0H9V9H0Z"/><path fill="#fff" d="M3 3H6V6H3Z"/></svg>' }), /real holes/);
});
await test('the command draws, tests, and says what is wrong', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sn-logo-')), run = (...a) => spawnSync(process.execPath, [at('skills/second-nature/scripts/logo.mjs'), ...a], { cwd: dir, encoding: 'utf8' });
  try {
    writeFileSync(join(dir, 'm.mjs'), 'export default ({ box, cut, circle }) => cut(box(150, 250, 700, 600), circle(620, 250, 210));'); let r = run('draw', 'm.mjs', '--out', 'm.svg'); assert.equal(r.status, 0, r.stderr); r = run('test', 'm.svg', '--json'); assert.equal(JSON.parse(r.stdout).kind, 'symbol');
    r = run('sheet', 'm.svg', '--out', 's.html'); assert.equal(r.status, 0, r.stderr); assert.doesNotMatch(readFileSync(join(dir, 's.html'), 'utf8'), /NaN|undefined/); r = run('recall', 'm.svg', '--out', 'r.html'); assert.equal(r.status, 0, r.stderr); r = run('letters', 'x'); assert.equal(r.status, 2); assert.match(r.stderr, /--font/); assert.equal(run('nonsense').status, 2); assert.equal(run('test', 'none.svg').status, 2);
    assert.equal(run('--help').status, 0); r = run('sheet', 'm.svg'); assert.equal(r.status, 2); assert.match(r.stderr, /--out/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
await test('the lists match their source, and the engine stays under 16 KB', () => { execFileSync(process.execPath, [at('tools/build-logos.mjs'), '--check']); const n = gzipSync(readFileSync(at('skills/second-nature/assets/logo.js'))).length; assert.ok(n < 16384, `${n} bytes`); });
console.log(`\n${passed} passed`);
