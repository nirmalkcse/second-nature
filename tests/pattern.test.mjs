// Run: node tests/pattern.test.mjs   pattern.mjs: the draft of each cloth, tiles that join, the same bytes for the same seed, and planted faults in tiles drawn here
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from '../skills/second-nature/scripts/pattern.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { camera } from '../skills/second-nature/scripts/eye/camera.mjs';
import { encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';
import { contrast, difference } from '../skills/second-nature/assets/color.js';

let passed = 0; const ok = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const refuses = (fn, about) => assert.throws(fn, (e) => e.code === 'EUSAGE' && about.test(e.message) && !/undefined|NaN/.test(e.message));
const MARK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><style>.a{fill:red}</style><script>alert(1)</script><defs><path id="a" d="M0 0H30L15 20Z"/></defs><use href="#a" fill="#123456" onclick="x()"/><image href="https://example.com/x.png"/></svg>';
const all = Object.entries(P.KINDS).flatMap(([k, v]) => (v.motifs || [undefined]).map((motif) => [k, { motif, ...(k === 'mark' ? { mark: MARK } : {}) }]));

console.log('Making');
await ok('houndstooth, herringbone and twill come out of their drafts: two over, two under, and a clean break at each turn', () => {
  const { twill, herringbone, plain } = P.DRAFTS;
  for (let p = 0; p < 8; p++) { const row = Array.from({ length: 8 }, (_, e) => P.lifted(twill, e, p)); assert.equal(row.filter(Boolean).length, 4); for (let e = 0; e < 8; e++) assert.equal(P.lifted(twill, e, p), P.lifted(twill, e + 1, p + 1), 'each line moves one thread along'); }
  for (const e of [11, 23]) for (let p = 0; p < 4; p++) assert.notEqual(P.lifted(herringbone, e, p), P.lifted(herringbone, e + 1, p), 'at the turn, over meets under in every row'); assert.equal(P.lifted(plain, 0, 0), !P.lifted(plain, 1, 0));
  const colour = (e, p) => (P.lifted(twill, e, p) ? e % 8 < 4 : p % 8 < 4), dark = (e0, p0) => { let n = 0; for (let p = 0; p < 4; p++) for (let e = 0; e < 4; e++) n += colour(e0 + e, p0 + p); return n; }; assert.deepEqual([dark(0, 0), dark(4, 4), dark(4, 0), dark(0, 4)], [16, 0, 8, 8], 'a dark square, a light square, and two of broken twill');
});
await ok('half-drop and brick take an even count, so the shifted column meets itself', () => { const h = P.cells(3, 2, 'halfdrop'); assert.equal(h.across, 4); assert.equal(h.at.length, 8); assert.equal(h.at.find((c) => c.c === 1 && c.r === 0).y - h.at.find((c) => c.c === 0 && c.r === 0).y, 0.25); assert.equal(P.cells(2, 3, 'brick').down, 4); });
await ok('the same words give the same bytes, another seed gives others, and every file is small', () => { for (const [k, o] of all) { const one = P.make(k, { ...o, seed: 5 }), size = one.length; assert.equal(one, P.make(k, { ...o, seed: 5 })); if (!['mark', 'check', 'linen'].includes(k)) assert.notEqual(one, P.make(k, { ...o, seed: 6 }), k); assert.ok(size < 70_000, `${k} ${size}`); assert.doesNotMatch(one, /NaN|undefined|Infinity/, k); assert.doesNotMatch(one, /<!--/); } });
await ok('--quiet leaves tones that words can stand on, and keeps the hue', () => { const [g, a, b] = P.hush(['#b9e4d5', '#082542', '#943320']); assert.ok(difference(g, a) < 3.6 && difference(g, b) < 3.6 && difference(g, a) > 2, `${difference(g, a)}`); assert.ok(contrast('#082542', a) > 10); });
await ok('a mark is cleaned: no script, style, handler or outside file, and its ids are its own', () => { const { inner, box } = P.readMark(MARK, { id: 'z' }); assert.deepEqual(box, [0, 0, 30, 20]); assert.doesNotMatch(inner, /script|style=|<style|onclick|example\.com|#123456/); assert.match(inner, /id="z-a"/); assert.match(inner, /href="#z-a"/); assert.match(P.readMark(MARK, { id: 'z', keep: true }).inner, /#123456/); refuses(() => P.readMark('<p>no</p>'), /no SVG/); refuses(() => P.readMark('<svg viewBox="0 0 1 1"></svg>'), /no shapes/); });
await ok('what cannot be made is refused in one line', () => { refuses(() => P.make('blob'), /houndstooth/); refuses(() => P.make('block', { motif: 'cat' }), /fish, sprig, shell/); refuses(() => P.make('knot', { repeat: 'brick' }), /own repeat/); refuses(() => P.make('mark', {}), /--mark/); refuses(() => P.make('ikat', { size: '4 miles' }), /320mm/); refuses(() => P.readColours('#12345, red'), /not a colour/); });

// ------------------------------------------------------------------ tiles drawn here, so no browser is needed
/** Paint a tile from a function of place (0 to 1) that gives ink from 0 to 1; four samples a pixel. */
const paint = (w, h, ink, { from = [232, 241, 236], to = [8, 37, 66], alpha } = {}) => { const data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) v += ink((x + a) / w, (y + b) / h) / 4; const o = (y * w + x) * 4; for (let c = 0; c < 3; c++) data[o + c] = from[c] + (to[c] - from[c]) * v; data[o + 3] = alpha ? alpha(x, y) : 255; } return { width: w, height: h, data }; };
const wrap = (d) => { const v = Math.abs(d) % 1; return Math.min(v, 1 - v); }, dots = (list) => (x, y) => (list.some(([a, b, r]) => Math.hypot(wrap(x - a), wrap(y - b)) < r) ? 1 : 0);
const net = (nx, ny, r, more = [], drop = () => false) => { const l = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const p = [(i + 0.5) / nx, (j + (i % 2 ? 0.75 : 0.25)) / ny, r * (1 + 0.12 * Math.sin(i * 5 + j * 3))]; if (!drop(...p)) l.push(p); } return [...l, ...more]; };
const stripes = (n) => (x) => (((x * n) % 1) < 0.5 ? 1 : 0), slant = (n, m) => (x, y) => ((((x * n + y * m) % 1) + 1) % 1 < 0.5 ? 1 : 0), faults = (r) => r.findings.filter((f) => f.level === 'fault').map((f) => f.id), tile = paint(320, 320, dots(net(6, 6, 0.045)));
const cut = (im, w, h) => { const data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) data.set(im.data.subarray(y * im.width * 4, (y * im.width + w) * 4), y * w * 4); return { width: w, height: h, data }; };

console.log('Judging');
await ok('clean: dots in half-drop, slanted stripes that fit, and stripes that are meant', () => {
  for (const [im, o] of [[tile, { use: 'wall', wide: 265 }], [paint(320, 320, slant(8, 8)), {}], [paint(300, 300, stripes(6)), { bands: true }], [paint(320, 320, dots(net(6, 6, 0.045)), { to: [214, 228, 221] }), { under: 16, shown: 320 }]]) { const r = P.judge(im, o); assert.deepEqual(faults(r), [], r.findings.map((f) => f.said).join('\n')); assert.ok(r.holds.includes('joins on all four sides')); }
});
const planted = [
  ['a tile cut 14 px too narrow', ['join'], () => [cut(tile, 306, 320)]],
  ['a tile cut too short', ['join'], () => [cut(tile, 320, 300)]],
  ['slanted stripes in a tile that does not hold a whole number', ['join'], () => [paint(320, 320, slant(8, 7.4))]],
  ['stripes that touch at the edge but miss a beat', ['rhythm'], () => [paint(320, 320, stripes(9.5)), { bands: true }]],
  ['a gutter between the rows of neighbouring tiles', ['band'], () => [paint(320, 320, dots(net(8, 8, 0.036, [], (x, y) => y > 0.84)))]],
  ['one spot four times as strong as the rest', ['loud'], () => [paint(320, 320, dots(net(6, 6, 0.036, [[0.42, 0.4, 0.1]])))]],
  ['one bare place in an even field', ['hole'], () => [paint(320, 320, dots(net(10, 10, 0.03, [], (x, y) => Math.hypot(x - 0.45, y - 0.5) < 0.13)))]],
  ['half see-through pixels round the edge', ['edge'], () => [paint(320, 320, dots(net(6, 6, 0.045)), { alpha: (x, y) => (x && y && x < 319 && y < 319 ? 255 : 128) })]],
  ['a tile of 300 mm on a roll 530 mm wide', ['roll'], () => [tile, { use: 'wall', wide: 300 }]],
  ['strong stripes of 29 mm seen from five metres', ['tiring'], () => [paint(320, 320, stripes(9)), { use: 'cloth', wide: 261, away: 5000, bands: true }]],
  ['words of 16 px on ink and paper', ['faint'], () => [tile, { under: 16, shown: 320 }]],
  ['marks as large as the letters, not much paler', ['busy'], () => [paint(320, 320, dots(net(12, 12, 0.022)), { to: [150, 176, 166] }), { under: 18, shown: 320 }]],
];
for (const [what, want, of] of planted) await ok(`planted: ${what}`, () => { const [im, o] = of(), r = P.judge(im, o); assert.deepEqual(faults(r), want, JSON.stringify([r.findings.map((f) => f.said), r.facts])); assert.ok(r.findings.every((f) => f.level === 'note' || f.fix.length > 10)); });
await ok('one motif alone is a remark, not a fault; and an arrow has an up and a down', () => {
  const r = P.judge(paint(240, 240, dots([[0.5, 0.5, 0.2]]))); assert.deepEqual(faults(r), []); assert.ok(r.findings.some((f) => f.id === 'one-motif'));
  const arrow = (x, y) => { const u = Math.abs(((x * 4) % 1) - 0.5), v = (y * 4) % 1; return v > 0.15 && v < 0.85 && u < (v - 0.15) * 0.6 ? 1 : 0; }; assert.ok(P.judge(paint(256, 256, arrow)).findings.some((f) => f.id === 'one-way')); assert.ok(!P.judge(tile).findings.some((f) => f.id === 'one-way'));
});

const dir = mkdtempSync(join(tmpdir(), 'pattern test ')), at = (n) => join(dir, n), cli = (...a) => spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/pattern.mjs', import.meta.url)), ...a], { encoding: 'utf8' });
try {
  await ok('the command: help, exits, JSON, a real size, and no writing over a file unasked', () => {
    const help = cli(); assert.equal(help.status, 2); assert.match(help.stdout, /--quiet/); writeFileSync(at('m.svg'), MARK); writeFileSync(at('ok.png'), encodePNG(tile)); writeFileSync(at('bad.png'), encodePNG(cut(tile, 306, 320)));
    const made = cli('make', 'check', '--colours', '#082542 #b9e4d5', '--size', '320mm', '--out', at('t.svg'), '--json'); assert.equal(made.status, 0, made.stderr); assert.match(readFileSync(at('t.svg'), 'utf8'), /width="320mm"/); assert.deepEqual([P.facts(at('t.svg')).wide, P.facts(at('t.svg')).bands], [320, true]); assert.equal(cli('make', 'check', '--out', at('t.svg')).status, 2);
    const j = cli('check', at('ok.png'), at('bad.png'), '--json'); assert.equal(j.status, 1); assert.deepEqual(JSON.parse(j.stdout).map(faults), [[], ['join']]); assert.equal(cli('check', at('ok.png')).status, 0); assert.equal(cli('check', at('none.png')).status, 2); assert.match(cli('check', at('ok.png'), '--for', 'wall').stderr, /--wide 320mm/);
    const turned = cli('make', 'mark', '--mark', at('m.svg'), '--group', 'mirror'); assert.equal(turned.status, 2); assert.match(turned.stderr, /--mirror/); assert.match(cli('make', 'linen', '--colour', '#fff').stderr, /no option/);
  });
  if (!findBrowser()) console.log('  --  no browser here: the drawn tiles were not photographed'); else {
    const cam = await camera(); try {
      await ok('every kind we draw is quiet under its own judge, and so is a repeated mark in each group', async () => {
        const jobs = [...all, ...['tossed', 'quarter', 'brick'].map((group) => ['mark', { mark: MARK, group }])].map(([k, o], i) => { const file = at(`k${i}.svg`); writeFileSync(file, P.make(k, { ...o, seed: 7 })); return { k, o, file }; });
        while (jobs.length) for (const { k, o, shot } of await Promise.all(jobs.splice(0, 5).map(async (j) => ({ ...j, shot: await cam.take(j.file) })))) { const r = P.judge(shot.image, { bands: P.KINDS[k].bands }); assert.deepEqual(faults(r), [], `${k} ${o.motif || o.group || ''}: ${r.findings.map((f) => f.said).join(' ')}`); }
      });
      await ok('linen, quiet, carries words of 16 px; fish at full strength do not', async () => { for (const [k, o, want] of [['linen', { colours: ['#b9e4d5'], quiet: true }, []], ['knot', { quiet: true }, []], ['block', { motif: 'fish' }, ['faint']]]) { writeFileSync(at('w.svg'), P.make(k, o)); assert.deepEqual(faults(P.judge((await cam.take(at('w.svg'))).image, { under: 16, shown: 480 })), want, k); } });
    } finally { await cam.close(); }
    await ok('the sheet is written once', () => { const s = cli('sheet', at('t.svg'), '--out', at('s.png')); assert.equal(s.status, 0, s.stderr); assert.ok(existsSync(at('s.png'))); assert.equal(cli('sheet', at('t.svg'), '--out', at('s.png')).status, 2); });
  }
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${passed} passed`);
