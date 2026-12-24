// Run: node tests/eye.test.mjs   — the picture core, the first-read map, the checks, and one real look when a browser is here
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = (p) => new URL(`../skills/second-nature/scripts/${p}`, import.meta.url);
const R = await import(at('eye/raster.mjs')), S = await import(at('eye/squint.mjs')), C = await import(at('eye/checks.mjs')), E = await import(at('eye.mjs')), { findBrowser } = await import(at('browser.mjs'));
let n = 0; const ok = async (name, fn) => { await fn(); n++; console.log(`  ok  ${name}`); };

/** A PNG built by hand, so that kinds our own writer never makes are read as well. */
function png({ width, height, depth, type, rows, extra = [], interlace = 0 }) {
  const chunk = (name, body) => { const t = Buffer.concat([Buffer.from(name), body]), o = Buffer.alloc(t.length + 8); o.writeUInt32BE(body.length); t.copy(o, 4); return o; }; // the reader does not check sums
  const head = Buffer.alloc(13); head.writeUInt32BE(width); head.writeUInt32BE(height, 4); head[8] = depth; head[9] = type; head[12] = interlace;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), ...extra.map(([k, b]) => chunk(k, Buffer.from(b))), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows.map((r) => Buffer.from(r))))), chunk('IEND', Buffer.alloc(0))]);
}
const px = (im, x, y) => [...im.data.slice((y * im.width + x) * 4, (y * im.width + x) * 4 + 4)];
/** A flat picture with boxes on it: [x, y, w, h, [r, g, b]]. */
function paint(width, height, ground, boxes) {
  const data = new Uint8ClampedArray(width * height * 4); for (let i = 0; i < data.length; i += 4) data.set([...ground, 255], i);
  for (const [x, y, w, h, c] of boxes) for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) data.set([...c, 255], (v * width + u) * 4);
  return { width, height, data };
}
const line = (o) => ({ x: 100, y: 100, w: 400, h: 24, size: 18, weight: 400, family: 'Test', ink: [20, 20, 20, 1], text: 'Some words', chars: 40, leading: 27, block: 1, line: 0, lines: 1, role: 'text', off: false, ...o });
const find = (r, id) => r.checks.find((c) => c.id === id);

console.log('Pictures');
await ok('what is written is read back, with and without transparency', () => {
  for (const clear of [255, 90]) { const im = paint(33, 17, [12, 200, 99], [[3, 4, 9, 6, [250, 1, 77]]]); im.data[3] = clear; const back = R.decodePNG(R.encodePNG(im)); assert.deepEqual([back.width, back.height], [33, 17]); assert.deepEqual(Buffer.from(back.data), Buffer.from(im.data)); }
});
await ok('a palette with transparency, at 2 bits', () => { const im = R.decodePNG(png({ width: 5, height: 1, depth: 2, type: 3, rows: [[0, 0b00011011, 0b01000000]], extra: [['PLTE', [255, 0, 0, 0, 255, 0, 0, 0, 255, 9, 9, 9]], ['tRNS', [255, 128]]] })); assert.deepEqual(px(im, 0, 0), [255, 0, 0, 255]); assert.deepEqual(px(im, 1, 0), [0, 255, 0, 128]); assert.deepEqual(px(im, 3, 0), [9, 9, 9, 255]); assert.deepEqual(px(im, 4, 0), [0, 255, 0, 128]); });
await ok('one bit of grey, and sixteen', () => { const one = R.decodePNG(png({ width: 9, height: 1, depth: 1, type: 0, rows: [[0, 0b10100000, 0b10000000]] })); assert.deepEqual([0, 1, 2, 8].map((x) => px(one, x, 0)[0]), [255, 0, 255, 255]); const deep = R.decodePNG(png({ width: 2, height: 1, depth: 16, type: 0, rows: [[0, 200, 7, 10, 9]] })); assert.deepEqual([px(deep, 0, 0)[0], px(deep, 1, 0)[0]], [200, 10]); });
await ok('an interlaced picture lands every pixel in its place', () => { // 3 × 3 greys numbered 1 to 9; Adam7 sends them as 1 | – | – | 3 | 7 9 … by pass
  const v = (x, y) => (y * 3 + x + 1) * 20, passes = [[0, 0, 8, 8], [4, 0, 8, 8], [0, 4, 4, 8], [2, 0, 4, 4], [0, 2, 2, 4], [1, 0, 2, 2], [0, 1, 1, 2]], rows = [];
  for (const [x0, y0, dx, dy] of passes) for (let y = y0; y < 3; y += dy) { const r = []; for (let x = x0; x < 3; x += dx) r.push(v(x, y)); if (r.length) rows.push([0, ...r]); }
  const im = R.decodePNG(png({ width: 3, height: 3, depth: 8, type: 0, rows, interlace: 1 })); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) assert.equal(px(im, x, y)[0], v(x, y));
});
await ok('what is not a PNG, or is cut short, is refused in words', () => { assert.throws(() => R.decodePNG(Buffer.from('hello there, this is only text and not a picture')), /Not a PNG/); assert.throws(() => R.decodePNG(R.encodePNG(paint(4, 4, [0, 0, 0], [])).subarray(0, 46)), /cut short/); });
await ok('shrinking averages light, not numbers: half black and half white is 188, not 128', () => { const im = paint(64, 64, [0, 0, 0], []); for (let i = 0; i < im.data.length; i += 8) im.data.set([255, 255, 255], i); const v = px(R.resize(im, 8, 8), 4, 4)[0]; assert.ok(Math.abs(v - 188) <= 1, String(v)); });
await ok('blur keeps the total and spreads by its sigma', () => { const w = 121, p = new Float32Array(w * w); p[60 * w + 60] = 1; const b = R.blurPlane(p, w, w, 8); let sum = 0, spread = 0; b.forEach((v, i) => { sum += v; spread += v * ((i % w) - 60) ** 2; }); assert.ok(Math.abs(sum - 1) < 1e-3, String(sum)); assert.ok(Math.abs(Math.sqrt(spread / sum) - 8) < 0.5, String(Math.sqrt(spread / sum))); });
await ok('colour difference matches published pairs (Sharma, Wu and Dalal 2005)', () => { for (const [p, q, e] of [[[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425], [[50, 2.5, 0], [73, 25, -18], 27.1492], [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644], [[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082], [[50, -0.001, 2.49], [50, 0.0011, -2.49], 4.7461]]) assert.ok(Math.abs(R.deltaE(p, q) - e) < 1e-3); });

console.log('What is seen first');
await ok('the larger of two like shapes leads, wherever it stands', () => { for (const x of [60, 520]) { const s = S.squint(paint(800, 500, [250, 250, 250], [[x, 120, 220, 220, [20, 20, 20]], [x === 60 ? 620 : 100, 220, 60, 60, [20, 20, 20]]])); assert.ok(Math.abs(s.regions[0].cx * 800 - x - 110) < 40); assert.ok(s.regions[1].pull < 0.75); } });
await ok('two equal shapes are told to be equal', () => { const r = C.look({ image: paint(800, 500, [250, 250, 250], [[120, 170, 160, 160, [20, 20, 20]], [520, 170, 160, 160, [20, 20, 20]]]), width: 800, height: 500 }, { kind: 'still' }); assert.equal(find(r, 'first-read').ok, false); assert.match(find(r, 'first-read').said, /equally/); });
await ok('an empty picture has no first read and does not crash', () => { const r = C.look({ image: paint(300, 200, [90, 90, 90], []), width: 300, height: 200 }, { kind: 'still' }); assert.equal(find(r, 'first-read').ok, false); assert.equal(find(r, 'flat-values').ok, false); });
await ok('a declared first stop that something else beats stops the design', () => {
  const shot = { image: paint(800, 500, [250, 250, 250], [[60, 60, 300, 300, [200, 20, 20]], [560, 400, 90, 40, [60, 60, 60]]]), width: 800, height: 500 };
  const wrong = C.look(shot, { kind: 'poster', stops: { 1: { x: 0.7, y: 0.8, w: 0.12, h: 0.08 } } }), right = C.look(shot, { kind: 'poster', stops: { 1: { x: 0.07, y: 0.11, w: 0.39, h: 0.62 }, 2: { x: 0.7, y: 0.8, w: 0.12, h: 0.08 } } });
  assert.equal(find(wrong, 'stop-order').stop, true); assert.equal(find(right, 'stop-order').ok, true);
});
await ok('the ground a thing stands on, and a piece of it, are no rivals to it; a thing beside it is', () => {
  const lit = paint(1000, 700, [90, 70, 140], [[60, 120, 520, 520, [244, 196, 80]], [160, 200, 300, 60, [36, 32, 50]], [160, 280, 240, 60, [36, 32, 50]]]), at = (x, y, w, h) => ({ 1: { x, y, w, h, says: 'Open until 3' } });
  assert.notEqual(find(C.look({ image: lit, width: 1000, height: 700 }, { kind: 'page', stops: at(150, 190, 330, 160) }), 'stop-order').stop, true);
  const rival = paint(1000, 700, [240, 240, 240], [[60, 300, 120, 24, [90, 90, 90]], [560, 120, 360, 420, [210, 30, 30]]]); assert.equal(find(C.look({ image: rival, width: 1000, height: 700 }, { kind: 'page', stops: at(50, 290, 140, 44) }), 'stop-order').stop, true);
  assert.equal(find(C.look({ image: rival, width: 1000, height: 700 }, { kind: 'page', stops: at(50, 1800, 140, 44) }), 'stop-order'), undefined);
});
await ok('an order that rests on hue alone is found out', () => { const r = C.look({ image: paint(800, 500, [128, 128, 128], [[80, 120, 260, 260, [222, 76, 60]], [560, 200, 110, 110, [30, 30, 30]]]), width: 800, height: 500 }, { kind: 'poster', stops: { 1: { x: 0.1, y: 0.24, w: 0.33, h: 0.52 } } }); assert.equal(find(r, 'stop-order').ok, true); assert.equal(find(r, 'grey-first').ok, false); });

console.log('Words');
await ok('contrast is measured where the words sit, and the worst part decides', () => {
  const half = paint(600, 200, [255, 255, 255], [[300, 0, 300, 200, [70, 70, 70]]]), r = C.look({ image: half, bare: half, width: 600, height: 200, texts: [line({ x: 60, y: 80, w: 480 })] });
  assert.equal(find(r, 'text-on-picture').stop, true); assert.equal(find(r, 'contrast').ok, true);
});
await ok('a faint line on a flat ground is a contrast fault, and a see-through ink is worked out', () => { const g = paint(600, 200, [255, 255, 255], []), r = C.look({ image: g, bare: g, width: 600, height: 200, texts: [line({ ink: [0, 0, 0, 0.45] })] }); assert.equal(find(r, 'contrast').stop, true); });
await ok('large words need less, disabled words are left alone', () => { const g = paint(600, 200, [255, 255, 255], []), see = (t) => find(C.look({ image: g, bare: g, width: 600, height: 200, texts: [line(t)] }), 'contrast').ok; assert.equal(see({ ink: [140, 140, 140, 1] }), false); assert.equal(see({ ink: [140, 140, 140, 1], size: 40, h: 48 }), true); assert.equal(see({ ink: [200, 200, 200, 1], off: true }), true); });
await ok('a label hidden under its own highlighted copy is not a fault', () => { const g = paint(600, 200, [240, 240, 240], []), r = C.look({ image: g, bare: g, width: 600, height: 200, texts: [line({ ink: [255, 255, 255, 1] }), line({ ink: [10, 10, 10, 1] })] }); assert.equal(find(r, 'contrast').ok, true); });
await ok('near sizes, near edges, a floating heading and tight lines are noticed, and none of them stops anything', () => {
  const g = paint(1440, 900, [255, 255, 255], []), r = C.look({ image: g, bare: g, width: 1440, height: 900, texts: [line({ size: 25, h: 30, block: 1 }), line({ size: 24, h: 30, y: 200, x: 104, block: 2 }), line({ y: 300, block: 3, lines: 3, leading: 20 }), line({ y: 360, size: 25, h: 30, block: 4, role: 'h2' }), line({ y: 520, block: 5 })] });
  for (const id of ['levels', 'near-miss', 'grouping', 'leading', 'size-steps']) { assert.equal(find(r, id)?.ok, false, id); assert.equal(find(r, id).stop, false, id); }
});
await ok('words that lie on words stop the work; a small line over a huge letter, or a slight touch, is only asked about', () => {
  const g = paint(900, 600, [255, 255, 255], []), see = (...texts) => find(C.look({ image: g, bare: g, width: 900, height: 600, texts: texts.map((t, i) => line({ block: i + 1, ...t })) }, { kind: 'poster' }), 'collide');
  const a = { text: 'One line of words', x: 60, y: 100, w: 400, h: 48, size: 40 }, b = { ...a, text: 'Another line here' };
  assert.equal(see(a, { ...b, y: 112 }).stop, true); assert.equal(see(a, { ...b, y: 150 }).ok, true, 'the next line down'); assert.equal(see(a, { ...b, x: 470 }).ok, true, 'beside it');
  const huge = see({ ...a, text: '16', w: 500, h: 480, size: 400 }, { ...b, y: 300 }); assert.equal(huge.ok, false); assert.equal(huge.stop, false);
  assert.equal(see(a, { ...b, y: 104, ink: [250, 250, 250, 1] }).ok, true, 'a line nobody can see covers nothing');
});
await ok('stops are read from percentages, and nonsense is refused', () => { assert.deepEqual(E.parseStops('4,10,60,40; 5,60,30,12')[2], { x: 0.05, y: 0.6, w: 0.3, h: 0.12 }); assert.throws(() => E.parseStops('4,10,60'), /percent/); assert.equal(E.parseStops(undefined), null); });

console.log('The whole look');
const dir = mkdtempSync(join(tmpdir(), 'sn eye ')), cli = (...a) => spawnSync(process.execPath, [fileURLToPath(at('eye.mjs')), ...a], { encoding: 'utf8', cwd: dir });
try {
  await ok('a PNG is looked at without a browser, and the sheet is a picture', () => { writeFileSync(join(dir, 'a b.png'), R.encodePNG(paint(500, 700, [240, 230, 40], [[60, 80, 330, 360, [20, 30, 90]]]))); const r = cli('a b.png', '--kind', 'poster', '--out', 'sheet.png', '--json'); assert.equal(r.status, 0, r.stderr); assert.equal(JSON.parse(r.stdout).live, false); assert.ok(cli('sheet.png', '--kind', 'still', '--json').status === 0); assert.equal(cli('a b.png', '--out', 'sheet.png').status, 2); });
  await ok('help, an unknown kind, an unknown option and a missing file say what to do', () => { assert.equal(cli().status, 2); assert.match(cli('a b.png', '--kind', 'hat').stderr, /poster/); assert.match(cli('a b.png', '--hat').stderr, /no option/); assert.match(cli('none.png').stderr, /No such file/); });
  if (findBrowser()) await ok('words under a painted bar are covered, words under bare words are a pile', async () => {
    const page = (x, js = '') => `<!doctype html><html lang="en"><title>x</title><body style="margin:40px;font:18px/1.5 sans-serif"><h1 data-stop="1">A long heading for the page</h1><p id="p">Some words that run along the line here and go on.</p>${x}<script>q.style.top=p.getBoundingClientRect().top+'px'</script></body>`;
    writeFileSync(join(dir, 'pile.html'), page('<p id="q" style="position:fixed;left:44px;margin:0">Another line that lies on the first one</p>')); writeFileSync(join(dir, 'bar.html'), page('<p id="q" style="position:fixed;left:0;right:0;height:60px;margin:0;background:#123;color:#fff">A bar with a ground of its own</p>'));
    const r = await E.see([join(dir, 'pile.html'), join(dir, 'bar.html')], { kind: 'page' }); assert.equal(find(r[0], 'collide').ok, false); assert.equal(find(r[1], 'collide').ok, true); assert.equal(find(r[1], 'contrast').ok, true);
  });
  if (!findBrowser()) console.log('  --  no browser here: the page test is skipped'); else await ok('a page is read with its words, its stops and its ground', () => {
    writeFileSync(join(dir, 'p.html'), '<!doctype html><title>t</title><body style="margin:0;background:#17324a;font:18px sans-serif"><div style="position:absolute;left:0;top:590px;width:900px;height:60px;background:linear-gradient(90deg,#17324a,#9fb4c4)"></div><h1 data-stop="1" style="position:absolute;left:60px;top:60px;margin:0;font-size:120px;color:#fff;width:500px;line-height:1">Night boats</h1><p style="position:absolute;left:60px;top:600px;width:800px;color:#fff;font-size:22px">From the north pier, every hour until two in the morning, all summer</p></body>');
    const r = JSON.parse(cli('p.html', '--size', '900x700', '--kind', 'poster', '--json').stdout); assert.equal(find(r, 'text-on-picture').stop, true, JSON.stringify(r.checks)); assert.equal(find(r, 'contrast').ok, true); assert.equal(r.facts.stops[0].says, 'Night boats'); assert.equal(find(r, 'stop-order').ok, true, find(r, 'stop-order').said); assert.equal(find(r, 'grey-first').ok, true, find(r, 'grey-first').said); assert.match(r.facts.first, /^stop 1, .Night boats/);
  });
  await ok('a page that follows the theme is seen in light on every computer, and in dark when asked', async () => {
    const f = join(dir, 'theme.html'); writeFileSync(f, '<!doctype html><html lang="en"><title>t</title><style>:root{color-scheme:light dark}body{margin:0;height:100vh;background:#fff}@media(prefers-color-scheme:dark){body{background:#000}}</style><h1>Theme</h1>');
    const { camera } = await import('../skills/second-nature/scripts/eye/camera.mjs'), cam = await camera(); try { const at = async (dark) => { const { image: im } = await cam.take(f, { width: 400, height: 300, phone: false, dark }); return im.data[(im.width * 290 + 390) * 4]; }; assert.equal(await at(), 255); assert.equal(await at(true), 0); } finally { await cam.close(); }
  });
  await ok('a page reaches the files it names above its own folder, and nothing else up there', async () => {
    const { serve } = await import(at('browser.mjs')), { mkdirSync } = await import('node:fs'); mkdirSync(join(dir, 'up', 'deep'), { recursive: true });
    writeFileSync(join(dir, 'up', 'shared.css'), 'h1{color:#123}'); writeFileSync(join(dir, 'up', 'secret.txt'), 'no'); writeFileSync(join(dir, 'up', 'deep', 'own.txt'), 'mine'); writeFileSync(join(dir, 'up', 'deep', 'q.html'), '<!doctype html><link rel="stylesheet" href="../shared.css"><h1>Hi</h1>');
    const s = await serve(join(dir, 'up', 'deep', 'q.html')), get = async (p) => (await fetch(s.base + p)).status;
    try { assert.equal(s.path, '/deep/q.html'); assert.deepEqual([await get(s.path), await get('/shared.css'), await get('/deep/own.txt'), await get('/own.txt'), await get('/secret.txt'), await get('/%2e%2e/%2e%2e/p.html')], [200, 200, 200, 200, 404, 404]); } finally { s.close(); }
  });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${n} passed`);
