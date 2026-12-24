// Run: node tests/light.test.mjs   light.mjs: one direction for every shadow, tints from the ground, even gradients, bands, and planted faults in stylesheets, a page and pictures
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../skills/second-nature/scripts/light.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { decodePNG, encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';
import { difference, parse } from '../skills/second-nature/assets/color.js';

let passed = 0; const ok = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const refuses = (fn, about) => assert.throws(fn, (e) => e.code === 'EUSAGE' && about.test(e.message) && !/undefined|NaN/.test(e.message));
const faults = (r) => r.findings.filter((f) => f.level === 'fault').map((f) => f.id), css = (text) => L.judge(L.shadowsIn(text));

console.log('One lamp');
await ok('every shadow of a family falls the same way, away from the lamp, and further with each level', () => {
  for (const angle of [90, 60, 120, 35]) for (const height of ['near', 'mid', 'far']) { const f = L.lamp({ angle, height, ground: '#b9e4d5' }), rad = (angle * Math.PI) / 180; let last = 0; for (const t of [f.light, f.dark]) { last = 0; for (const l of t.levels) { const cast = l.layers.at(-1), far = Math.hypot(cast.x, cast.y); assert.ok(far > last, 'further than the level below'); last = far; if (far > 4) { assert.ok(Math.abs(cast.x / far + Math.cos(rad)) < 0.04 && Math.abs(cast.y / far - Math.sin(rad)) < 0.04, `${angle} ${cast.x} ${cast.y}`); } } } }
  assert.ok(L.lamp({ angle: 60 }).light.levels[3].layers[1].x < 0, 'a lamp to the right throws to the left'); assert.match(L.lamp({ angle: 60 }).falls, /left/);
});
await ok('no shadow is black, and its hue is the ground\'s; a grey ground lends a breath of blue', () => { for (const g of ['#b9e4d5', '#f6c919', '#f3d7d0']) { const ink = parse(L.lamp({ ground: g }).light.ink); assert.ok(ink.c > 0.015, `${g} ${ink.c}`); assert.ok(Math.abs(((ink.h - parse(g).h + 540) % 360) - 180) < 4); } assert.ok(parse(L.lamp({ ground: '#f4f4f4' }).light.ink).c > 0.01); });
await ok('the same darkening on any ground: a deeper ground gets a stronger mix', () => { const a = L.lamp({ ground: '#ffffff' }).light.levels[1].layers[1].alpha, b = L.lamp({ ground: '#943320' }).light.levels[1].layers[1].alpha; assert.ok(b > a * 1.5, `${a} ${b}`); });
await ok('in the dark each level is a lighter surface, and the page is told so', () => { const d = L.lamp({ ground: '#b9e4d5' }).dark, ls = [d.ground, ...d.levels.map((l) => l.surface)].map((c) => parse(c).l); for (let i = 1; i < ls.length; i++) assert.ok(ls[i] - ls[i - 1] > 0.025); assert.match(d.edge, /inset/); const text = L.toCSS(L.lamp({})); for (const want of [/prefers-color-scheme: dark/, /data-theme="dark"/, /forced-colors/, /--lamp-shadow-4/]) assert.match(text, want); });
await ok('our own families pass our own check, at every height and on every ground', () => { for (const height of ['near', 'mid', 'far']) for (const ground of ['#b9e4d5', '#f4f6f8', '#943320', '#082542']) { const r = css(`body { background: ${ground} } ${L.toCSS(L.lamp({ angle: 60, height, ground }))}`); assert.deepEqual(r.findings, [], `${height} ${ground} ${r.findings.map((f) => f.said)}`); assert.equal(r.facts.levels, 4); } });
await ok('a lamp from below, a wrong height and too many levels are refused', () => { refuses(() => L.lamp({ angle: 270 }), /pressed in/); refuses(() => L.lamp({ height: 'high' }), /near, mid, far/); refuses(() => L.lamp({ levels: 9 }), /1 to 6/); refuses(() => L.lamp({ ground: 'sea' }), /needs a colour/); });

console.log('Gradients');
await ok('steps are even to the eye, the ends are kept, and the middle is not grey', () => { for (const [a, b, o] of [['#082542', '#b9e4d5'], ['#943320', '#f6c919'], ['#2b50d8', '#f0c430', { via: '#c43a6b' }]]) { const g = L.evenGradient(a, b, { steps: 9, ...o }); assert.equal(g.stops[0], a); assert.equal(g.stops[8], b); assert.ok(g.even > 0.82, `${a} ${b} ${g.even}`); } const g = L.evenGradient('#2b50d8', '#f0c430'); assert.ok(g.least > 0.08, `${g.least}`); assert.ok(g.turn > 100); refuses(() => L.evenGradient('#000000', '#ffffff', { steps: 1 }), /--steps/); });
await ok('two close darks over a wide screen band; far apart over a button they do not', () => { const near = L.banding(L.evenGradient('#082542', '#16324f').at, { px: 1600 }), far = L.banding(L.evenGradient('#082542', '#b9e4d5').at, { px: 300 }); assert.ok(near.shows && near.wide > 30, JSON.stringify(near)); assert.ok(!far.shows, JSON.stringify(far)); assert.ok(L.banding(L.evenGradient('#082542', '#16324f').at, { mm: 3000 }).shows); });
const plainRamp = (w, h, down) => L.dithered(L.evenGradient('#082542', '#16324f').at, w, h, { noise: 0, down });
await ok('planted: an undithered ramp bands, across and down; with our noise it is clean, and its colour has not moved', () => {
  for (const down of [false, true]) { const bad = L.bandsIn(plainRamp(900, 500, down)), good = L.dithered(L.evenGradient('#082542', '#16324f').at, 900, 500, { down }); assert.ok(bad.shows && bad.share > 0.8, JSON.stringify(bad)); assert.ok(!L.bandsIn(good).shows); }
  const a = plainRamp(400, 200), b = L.dithered(L.evenGradient('#082542', '#16324f').at, 400, 200), sum = (im) => im.data.reduce((x, y) => x + y, 0) / im.data.length; assert.ok(Math.abs(sum(a) - sum(b)) < 0.1);
});
await ok('flat colours, a chart of steps and a photograph-like field are not called bands', () => {
  const field = (f) => { const w = 480, h = 320, data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y), o = (y * w + x) * 4; data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = 255; } return { width: w, height: h, data }; };
  assert.ok(!L.bandsIn(field(() => [185, 228, 213])).shows); assert.ok(!L.bandsIn(field((x) => { const s = Math.floor(x / 60) * 28; return [s, s, 40 + s / 2]; })).shows, 'eight steps drawn on purpose'); assert.ok(!L.bandsIn(field((x, y) => [120 + 60 * Math.sin(x / 40) * Math.cos(y / 30), 130 + 50 * Math.sin(x / 33 + 1), 140])).shows);
});

console.log('Reading and judging');
await ok('shadows are read through variables, colour spaces and drop-shadow()', () => {
  const [a, b] = L.parseShadow('inset 0 1px 0 rgb(255 255 255 / 60%), -2px 0.5rem 1em -1px #0008'); assert.deepEqual([a.inset, a.y, b.x, b.y, b.blur, b.spread, L.parseShadow('0 1px 2px')[0].colour.a], [true, 1, -2, 8, 16, -1, 1]); assert.ok(Math.abs(b.colour.a - 0.533) < 0.01);
  const near = (x, y) => assert.ok(difference(x, parse(y)) < 1, `${JSON.stringify(x)} ${y}`); near(L.colourOf('hsl(210 78% 15%)'), '#082644'); near(L.colourOf('rgba(148, 51, 32, .5)'), '#943320'); near(L.colourOf('light-dark(#943320, #fff)'), '#943320'); near(L.colourOf('color-mix(in oklab, #943320 20%, transparent)'), '#943320'); assert.equal(L.colourOf('currentcolor'), null);
  const s = L.shadowsIn(':root{--ink: 8 37 66; --lift: 0 4px 10px rgb(var(--ink) / .2)} body{background:#fff} .a{box-shadow:var(--lift)} @media (prefers-color-scheme: dark){ .a{box-shadow:0 4px 10px #000} } .b{filter:blur(1px) drop-shadow(0 2px 5px rgb(0 0 0 / .3))} .c{box-shadow:var(--none, 0 9px 22px red)}'); assert.deepEqual(s.shadows.map((x) => [x.selector, x.dark, x.layers[0].y]), [['--lift', false, 4], ['.a', false, 4], ['.a', true, 4], ['.b', false, 2], ['.c', false, 9]]); assert.ok(s.ground.l > 0.99);
});
const clean = 'body{background:#b9e4d5} .card{box-shadow:0 1px 2px rgb(8 60 48 / .2)} .menu{box-shadow:0 8px 20px rgb(8 60 48 / .2)} .dialog{box-shadow:0 24px 60px rgb(8 60 48 / .2)}';
await ok('clean: three levels under one lamp; hard cut-out shadows; rings, rules, wells and pressed letters', () => {
  assert.deepEqual(css(clean).findings, []); assert.deepEqual(css('.a{box-shadow:3px 3px 0 #082542} .b{box-shadow:6px 6px 0 #082542}').findings, []);
  assert.deepEqual(css(`${clean} :focus{box-shadow:0 0 0 3px #943320} th{box-shadow:inset 0 -1px 0 #ddd} .well{box-shadow:inset 0 -14px 22px rgb(0 0 0 / .5)} h1{text-shadow:0 -1px 0 #fff} .raised{box-shadow:inset 0 1px 0 #fff, 0 1px 2px rgb(8 60 48 / .2)}`).findings, []);
});
for (const [what, want, text] of [
  ['one card lit from below', 'lamps', `${clean} .odd{box-shadow:0 -8px 20px rgb(8 60 48 / .2)}`],
  ['one card lit from the side', 'lamps', `${clean} .odd{box-shadow:14px 3px 34px rgb(8 60 48 / .2)}`],
  ['a second lamp hidden in a variable', 'lamps', `:root{--s: -7px 4px} ${clean} .odd{box-shadow:var(--s) 20px rgb(8 60 48 / .2)}`],
  ['a black shadow on sea green', 'black', 'body{background:#b9e4d5} .card{box-shadow:0 4px 10px rgb(0 0 0 / .2)}'],
  ['seven heights', 'levels', [1, 2, 4, 7, 12, 20, 34].map((y, i) => `.l${i}{box-shadow:0 ${y}px ${y * 2.5}px rgb(8 60 48 / .2)}`).join('')],
  ['two heights nobody can tell apart', 'twins', '.a{box-shadow:0 4px 10px rgb(8 60 48 / .2)} .b{box-shadow:0 5px 11px rgb(8 60 48 / .2)}'],
  ['a high thing with a tight shadow', 'blur', '.a{box-shadow:0 2px 6px rgb(8 60 48 / .2)} .b{box-shadow:0 8px 22px rgb(8 60 48 / .2)} .c{box-shadow:0 24px 5px rgb(8 60 48 / .2)}'],
  ['a bright edge at the foot', 'rim', '.a{box-shadow:inset 0 -1px 0 rgb(255 255 255 / .7), 0 4px 10px rgb(8 60 48 / .2)}'],
]) await ok(`planted: ${what}`, () => { const r = css(text); assert.deepEqual(faults(r), [want], JSON.stringify(r.findings)); assert.ok(r.findings[0].fix.length > 20); });

const dir = mkdtempSync(join(tmpdir(), 'light test ')), at = (n) => join(dir, n), cli = (...a) => spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/light.mjs', import.meta.url)), ...a], { encoding: 'utf8' });
try {
  await ok('the command: help, exits, JSON, files, and no writing over them unasked', () => {
    assert.equal(cli().status, 2); assert.match(cli().stdout, /--angle/); writeFileSync(at('ok.css'), clean); writeFileSync(at('bad.css'), clean.replace('0 8px 20px', '0 -8px 20px')); writeFileSync(at('ramp.png'), encodePNG(plainRamp(600, 200)));
    assert.equal(cli('check', at('ok.css')).status, 0); const j = cli('check', at('ok.css'), at('bad.css'), at('ramp.png'), '--json'); assert.equal(j.status, 1, j.stderr); assert.deepEqual(JSON.parse(j.stdout).map(faults), [[], ['lamps'], ['bands']]); for (const bad of [['check', at('no.css')], ['check'], ['make', '--angle', '200'], ['gradient', '#fff'], ['shine'], ['make', '--glow']]) { const r = cli(...bad); assert.equal(r.status, 2, bad.join(' ')); assert.equal(r.stderr.trim().split('\n').length, 1); }
    const f = JSON.parse(cli('make', '--ground', '#b9e4d5', '--levels', '3', '--as', 'json').stdout); assert.equal(f.light.levels.length, 3); assert.equal(cli('make', '--out', at('lamp.css'), '--show', at('lamp.html')).status, 0); assert.ok(existsSync(at('lamp.html'))); assert.match(cli('make', '--out', at('lamp.css')).stderr, /--force/);
    const g = cli('gradient', '#082542', '#16324f', '--out', at('sky.png'), '--size', '500x300', '--down', '--json'); assert.equal(g.status, 0, g.stderr); assert.ok(JSON.parse(g.stdout).band.shows); const im = decodePNG(readFileSync(at('sky.png'))); assert.deepEqual([im.width, im.height, L.bandsIn(im).shows], [500, 300, false]);
  });
  if (!findBrowser()) console.log('  --  no browser here: pages were read and not drawn'); else await ok('planted in a page: a black shadow on a coloured panel, which only drawing it shows; its tinted twin is quiet', async () => {
    const page = (ink) => `<!doctype html><title>t</title><style>body{background:#fff;margin:0}.sea{background:#b9e4d5;padding:40px}.card{background:#fff;padding:30px;box-shadow:0 6px 15px ${ink}}</style><div class="sea"><div class="card">Hello</div></div>`; writeFileSync(at('black.html'), page('rgb(0 0 0 / .3)')); writeFileSync(at('tint.html'), page('rgb(8 60 48 / .3)')); const [a, b] = await Promise.all([L.checkFile(at('black.html')), L.checkFile(at('tint.html'))]); assert.deepEqual(faults(a), ['black']); assert.match(a.findings[0].said, /#b9e4d5/); assert.deepEqual(b.findings, []);
  });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${passed} passed`);
