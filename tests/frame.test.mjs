// Run: node tests/frame.test.mjs   frame.mjs: grids that add up, three plans that share nothing and lead with their first stop, and planted faults in finished pieces
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as F from '../skills/second-nature/scripts/frame.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';

let passed = 0; const ok = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const refuses = (fn, about) => assert.throws(fn, (e) => about.test(e.message) && !/undefined|NaN/.test(e.message));
const SIZES = ['1080x1350', '1920x1080', '1080x1080', 'a2', 'a6', '6x2m', '850x2000mm', '1200x300', '90x55mm'], faults = (r) => r.findings.filter((f) => f.level === 'fault').map((f) => f.id);

console.log('Planning');
await ok('sizes are read from pixels, metres, inches and the table of formats', () => { assert.deepEqual([F.sizeOf('1080x1350').unit, F.sizeOf('6x2m').w, Math.round(F.sizeOf('24x36in').h), F.sizeOf('a2').w, F.sizeOf('a2', { turn: true }).w, F.sizeOf('a2').bleed], ['px', 6000, 914, 420, 594, 3]); refuses(() => F.sizeOf(''), /--size/); refuses(() => F.sizeOf('qqq'), /format/i); refuses(() => F.sizeOf('10x4000'), /ribbon/); });
await ok('every grid adds up: columns and gutters fill the width, rows are whole lines, a gutter is one line, and the foot is not a leftover', () => {
  for (const size of SIZES) for (const mood of Object.keys(F.MOODS)) { const g = F.gridFor(F.sizeOf(size), mood), near = (a, b) => assert.ok(Math.abs(a - b) < g.w * 0.002 + 0.2, `${size} ${mood} ${a} ${b}`); near(g.margin.left * 2 + g.cols * g.col + (g.cols - 1) * g.gutter, g.w); near(g.margin.top + g.margin.bottom + g.rows * g.row + (g.rows - 1) * g.gutter, g.h); assert.equal(g.gutter, g.line); assert.ok(Math.abs(g.row / g.line - Math.round(g.row / g.line)) < 1e-6); assert.ok(g.cols >= 1 && g.rows >= 1 && g.margin.bottom >= g.margin.top * 0.95 && g.margin.bottom < g.margin.top * 2.6, `${size} ${mood} ${JSON.stringify(g.margin)}`); }
  refuses(() => F.gridFor(F.sizeOf('a2'), 'sad'), /calm, urgent/);
});
await ok('three plans differ in place, scale and direction, on every format and in every mood; three more are other ones', () => {
  for (const size of SIZES) for (const mood of Object.keys(F.MOODS)) { const three = F.choose(F.ways(F.gridFor(F.sizeOf(size), mood), 3), mood); for (const k of ['place', 'way']) assert.equal(new Set(three.map((t) => t[k])).size, 3, `${size} ${mood} ${k}`); const share = three.map((t) => t.share).sort((a, b) => a - b); assert.ok(share[1] / share[0] > 1.3 && share[2] / share[1] > 1.3, `${size} ${mood} ${share}`); }
  const a = F.plan({ size: 'a2', mood: 'grand' }).three.map((t) => t.id), b = F.plan({ size: 'a2', mood: 'grand', other: 1 }).three.map((t) => t.id); assert.ok(!b.some((id) => a.includes(id)), `${a} ${b}`);
});
await ok('in every way, format and count, the first stop pulls hardest, nothing overlaps, and all of it stands on the grid or runs off the edge', () => {
  for (const [n, size] of SIZES.entries()) for (const stops of [1, 3, 5]) { const g = F.gridFor(F.sizeOf(size), 'calm'); const all = Object.values(F.ways(g, stops)); assert.ok(all.length >= (stops === 5 ? 5 : 9), `${size} ${stops}: only ${all.length} ways`); for (const a of all) { const what = `${size} ${a.id} ${stops}`; assert.equal(a.boxes.length, stops, what); assert.ok(a.share < 0.56, `${what} ${a.share}`); if (stops === 3 && [1, 3, 6].includes(n)) { const lead = F.leads(a, g); assert.ok(lead.ratio > 1.05, `${what} ${lead.ratio}`); }
    const own = a.boxes.filter((b) => !b.on); for (const b of a.boxes) { assert.ok([b.x, b.y, b.w, b.h].every(Number.isFinite) && b.w > 0 && b.h > 0, what); if (!b.bleed) assert.ok(b.x >= g.margin.left - 0.1 && b.x + b.w <= g.w - g.margin.right + 0.6 && b.y >= g.margin.top - 0.1 && b.y + b.h <= g.h - g.margin.bottom + 0.6, `${what} stop ${b.stop} leaves the margins`); }
    if (['diagonal', 'crop', 'centre'].includes(a.id)) continue; for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) { const p = own[i], q = own[j]; assert.ok(p.x + p.w <= q.x + 0.6 || q.x + q.w <= p.x + 0.6 || p.y + p.h <= q.y + 0.6 || q.y + q.h <= p.y + 0.6, `${what}: stops ${p.stop} and ${q.stop} lie on each other`); } } }
});
await ok('no plan claims the golden section or the thirds, and what it says is graded', () => { const text = Object.values(F.WAYS).map((w) => `${w.feels} ${w.why}`).join(' '); assert.doesNotMatch(text, /golden|thirds|fibonacci/i); assert.ok(Object.values(F.WAYS).every((w) => /^([A-D]|convention)$/.test(w.grade))); });

console.log('Laying it over a finished piece');
const PAPER = [250, 248, 240], INK = [8, 37, 66], art = (boxes, { w = 600, h = 800 } = {}) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < data.length; i += 4) { data.set(PAPER, i); data[i + 3] = 255; } for (const [x, y, bw, bh, c = INK] of boxes) for (let v = Math.max(0, y); v < Math.min(h, y + bh); v++) for (let u = Math.max(0, x); u < Math.min(w, x + bw); u++) data.set(c, (v * w + u) * 4); return { width: w, height: h, data }; };
const shot = (boxes, more = {}) => ({ image: art(boxes), width: 600, height: 800, texts: [], pictures: [], stops: {}, live: false, ...more });
const good = [[50, 60, 500, 260], [50, 380, 235, 60], [315, 380, 235, 60], [50, 480, 235, 90], [315, 480, 235, 90], [50, 720, 160, 20]];
await ok('clean: a page on two columns, and one that is centred', () => {
  const a = F.over(shot(good)); assert.deepEqual(a.findings, [], JSON.stringify(a.findings)); assert.deepEqual(a.facts.margin, { left: 50, top: 60, right: 50, bottom: 60 }); assert.ok(a.holds.includes('2 left edges'));
  const b = F.over(shot([[150, 100, 300, 200], [156, 340, 288, 30], [200, 420, 200, 20]])); assert.deepEqual(faults(b), [], 'centred things share their middle'); assert.ok(Math.abs(b.facts.balance[0] - 0.5) < 0.03);
});
const nudge = (i, d) => good.map((b, j) => (j === i ? b.map((v, n) => v + (d[n] || 0)) : b));
for (const [what, want, boxes, more] of [
  ['a column five pixels out of line', ['nearly'], nudge(3, [5, 0, 0])],
  ['a last line six pixels in', ['nearly'], nudge(5, [6])],
  ['two pictures whose tops miss by four', ['nearly'], nudge(4, [0, 4, 0, 3])],
  ['a side margin of 50 against one of 57', ['nearly', 'sides'], [[50, 60, 493, 260], [50, 380, 235, 60], [308, 380, 235, 60], [50, 480, 500, 90]].map((b, i) => (i === 3 ? [50, 480, 486, 90] : b))],
  ['a shape that stops four pixels short of the edge', ['edge'], [[4, 60, 480, 300], [80, 500, 300, 60]]],
  ['a first stop that is not seen first', ['order'], good, { live: true, stops: { 1: { x: 50, y: 720, w: 160, h: 20 }, 2: { x: 50, y: 60, w: 500, h: 260 } } }],
]) await ok(`planted: ${what}`, () => { const r = F.over(shot(boxes, more)), got = faults(r); assert.ok(got.length && got.every((id) => want.includes(id)), `${got} ${JSON.stringify(r.findings)}`); assert.ok(r.findings.every((f) => f.level === 'note' || f.fix.length > 10)); });
await ok('columns are read only where they are there', () => { const at = (cols, gut) => { const col = (500 - (cols - 1) * gut) / cols; return Array.from({ length: cols }, (_, i) => ({ x: 50 + i * (col + gut), y: 100 + (i % 2) * 90, w: col, h: 60, kind: 'shape' })); }; for (const [c, g] of [[3, 20], [4, 16], [6, 12]]) assert.equal(F.fitGrid(at(c, g), 600)?.cols, c); assert.equal(F.fitGrid([[50, 100], [131, 90], [246, 70], [329, 200], [418, 60]].map(([x, w], i) => ({ x, w, y: i * 70, h: 40, kind: 'shape' })), 600), null); });
await ok('the drawing holds the piece, its margins, its order and its miss', () => { const s = shot(nudge(3, [5, 0, 0])), svg = F.overlay(s.image, F.over(s)); assert.match(svg, /^<svg/); assert.doesNotMatch(svg, /NaN|undefined/); assert.match(svg, /data:image\/png;base64/); assert.match(svg, /lines that miss each other/); assert.ok((svg.match(/<circle/g) || []).length >= 2); });

const dir = mkdtempSync(join(tmpdir(), 'frame test ')), at = (n) => join(dir, n), cli = (...a) => spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/frame.mjs', import.meta.url)), ...a], { encoding: 'utf8' });
try {
  await ok('the command: help, exits, JSON, files, and no writing over them unasked', () => {
    assert.equal(cli().status, 2); assert.match(cli().stdout, /--mood/); const p = cli('plan', '--size', 'a2', '--mood', 'grand', '--out', at('three.svg'), '--json'); assert.equal(p.status, 0, p.stderr); assert.equal(JSON.parse(p.stdout).three.length, 3); const svg = readFileSync(at('three.svg'), 'utf8'); for (const s of [1, 2, 3]) assert.equal((svg.match(new RegExp(`data-stop="${s}"`, 'g')) || []).length, 3); assert.equal(cli('plan', '--size', 'a2', '--out', at('three.svg')).status, 2);
    writeFileSync(at('good.png'), encodePNG(art(good))); writeFileSync(at('bad.png'), encodePNG(art(nudge(3, [5, 0, 0])))); assert.equal(cli('over', at('good.png')).status, 0); const b = cli('over', at('bad.png'), '--json', '--out', at('over.svg')); assert.equal(b.status, 1, b.stderr); assert.deepEqual(faults(JSON.parse(b.stdout)), ['nearly']); assert.ok(existsSync(at('over.svg')));
    for (const bad of [['plan'], ['plan', '--size', 'a2', '--pick', '4', '--out', at('x.svg')], ['plan', '--size', 'a2', '--stops', '9'], ['over'], ['over', at('none.png')], ['draw']]) { const r = cli(...bad); assert.equal(r.status, 2, `${bad.join(' ')} ${r.stderr}`); assert.ok(r.stderr.trim().split('\n').length <= 2); }
  });
  if (!findBrowser()) console.log('  --  no browser here: pages were not drawn'); else await ok('a picked plan opens as a page whose order holds, in HTML and in SVG', () => { for (const [size, mood, pick, file] of [['1080x1350', 'urgent', '1', 'p.html'], ['a2', 'grand', '3', 'q.svg']]) { assert.equal(cli('plan', '--size', size, '--mood', mood, '--pick', pick, '--out', at(file)).status, 0); const r = cli('over', at(file), '--size', size, '--json'); assert.ok(r.stdout, r.stderr); const j = JSON.parse(r.stdout); assert.ok(!faults(j).includes('order'), JSON.stringify(j.findings)); if (file.endsWith('html')) assert.ok(j.holds.some((h) => /order holds: 1, 2, 3/.test(h)), j.holds.join()); } });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${passed} passed`);
