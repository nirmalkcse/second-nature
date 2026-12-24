// Run: node tests/game.test.mjs   game.mjs, its three parts and game-screens.json: planted faults in panels, screens and store folders, clean ones that must stay quiet, and the game template sailed by its own rules
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../skills/second-nature/scripts/game.mjs';
import { decodePNG, encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url)), tool = at('skills/second-nature/scripts/game.mjs'), home = at('skills/second-nature/templates/game/');
let passed = 0; const ok = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const ids = (r) => r.findings.map((f) => f.id), has = (r, id, about) => { const f = r.findings.find((x) => x.id === id); assert.ok(f, `expected ${id}, got ${ids(r).join(', ') || 'nothing'}`); if (about) assert.match(f.says, about); assert.ok(f.fix, 'says what to do'); return f; };
const loud = (r) => r.findings.filter((f) => f.level !== 'note'), cli = (...a) => { const r = spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8', cwd: dir }); return { code: r.status, out: r.stdout, err: r.stderr }; };

// ---- drawn here, so that every fault is known: a rounded panel with a 4 px frame, and letters on a 5 × 7 grid
const canvas = (w, h, f) => { const data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(f(x, y), (y * w + x) * 4); return { width: w, height: h, data }; };
/** Two flat colours, one above the other: quick to make at any size. */
const bands = (w, h, split, above, below = above) => { const im = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }, word = (c) => new Uint32Array(Uint8Array.of(...c.slice(0, 3), 255).buffer)[0], px = new Uint32Array(im.data.buffer); px.fill(word(above)); px.fill(word(below), Math.round(split) * w); return im; };
const inside = (w, h, r, m) => (x, y) => x >= m && x <= w - m && y >= m && y <= h - m && Math.hypot(Math.max(m + r - x, 0, x - (w - m - r)), Math.max(m + r - y, 0, y - (h - m - r))) <= r;
const cover = (f, x, y) => { let n = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) n += f(x + (u + 0.5) / 4, y + (v + 0.5) / 4); return n / 16; };
const FILL = [240, 236, 224], RIM = [120, 62, 30], plain = (x, y, c, a) => [...c, a * 255];
const panel = (change = plain, { w = 64, h = 64, r = 14 } = {}) => canvas(w, h, (x, y) => { const a = cover(inside(w, h, r, 0), x, y), k = cover(inside(w, h, r - 4, 4), x, y); return change(x, y, a ? FILL.map((f, i) => f * k + RIM[i] * (1 - k)) : RIM, a); });
const FACE = { a: '01110100011000111111100011000110001', c: '01110100011000010000100001000101110', d: '11110100011000110001100011000111110', e: '11111100001000011110100001000011111', h: '10001100011000111111100011000110001', i: '01110001000010000100001000010001110', k: '10001100101010011000101001001010001', l: '10000100001000010000100001000011111', n: '10001110011010110011100011000110001', o: '01110100011000110001100011000101110', r: '11110100011000111110101001001010001', s: '01111100001000001110000010000111110', t: '11111001000010000100001000010000100', w: '10001100011000110101101011101110001' };
/** Letters z px to a grid cell; edge draws a rim of another colour round them. */
function type(im, words, x, y, z, ink, edge = null) { const dot = (X, Y, w, c) => { for (let v = Math.max(0, Y); v < Math.min(im.height, Y + w); v++) for (let u = Math.max(0, X); u < Math.min(im.width, X + w); u++) im.data.set([...c, 255], (v * im.width + u) * 4); }; for (const [c, g] of edge ? [[edge, Math.max(2, Math.round(z * 0.7))], [ink, 0]] : [[ink, 0]]) [...words].forEach((l, n) => FACE[l] && [...FACE[l]].forEach((b, i) => { if (b === '1') dot(x + (n * 6 + (i % 5)) * z - g, y + Math.floor(i / 5) * z - g, z + g * 2, c); })); return im; }
const box = (im, x, y, w, h, c) => { for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) im.data.set([...c, 255], (v * im.width + u) * 4); return im; };
const copy = (im) => ({ ...im, data: im.data.slice() }), dir = mkdtempSync(join(tmpdir(), 'sn game ')); // a path with a space in it
const save = (name, im) => { const p = join(dir, name); writeFileSync(p, encodePNG(im)); return p; };

try {
  console.log('Panels');
  const clean = panel(), template = decodePNG(readFileSync(join(home, 'panel.png')));
  await ok('two clean panels stay quiet, and the cuts found are right and even', () => {
    const a = G.runSlice(clean), b = G.runSlice(template); assert.deepEqual([a.findings, b.findings], [[], []]);
    assert.deepEqual(a.insets, { top: 16, right: 16, bottom: 16, left: 16 }); assert.deepEqual(b.insets, { top: 28, right: 28, bottom: 28, left: 28 }); assert.equal(b.empty, true); assert.equal(a.empty, false);
  });
  await ok('fault 1: a rivet in the middle of the top edge', () => { const im = panel((x, y, c, a) => (Math.hypot(x - 32, y - 2) < 2.2 ? [250, 220, 90, 255] : plain(x, y, c, a))); has(G.runSlice(im), 'break', /x 3\d to 3\d/); has(G.runSlice(im, { insets: { top: 16, right: 16, bottom: 16, left: 16 } }), 'smear', /top edge/); });
  await ok('fault 2 and 3: cut out of white, cut out of black', () => { for (const [name, m] of [['white', 255], ['black', 0]]) has(G.runSlice(panel((x, y, c, a) => [...c.map((v) => v * a + m * (1 - a)), a * 255])), 'fringe', new RegExp(name)); });
  await ok('fault 4: no transparency at all, corners left white', () => has(G.runSlice(panel((x, y, c, a) => [...c.map((v) => v * a + 255 * (1 - a)), 255])), 'corners', /white/));
  await ok('fault 5: a shadow cut off by the edge; the same shadow with room is quiet', () => {
    const shade = (fall) => canvas(96, 96, (x, y) => { const d = Math.max(20 - x, x - 75, 20 - y, y - 75, 0); return d ? [0, 0, 0, Math.max(0, 150 - d * fall)] : [...FILL, 255]; });
    has(G.runSlice(shade(6)), 'cut-shadow'); assert.deepEqual(G.runSlice(shade(8)).findings, []);
  });
  await ok('fault 6: a pattern that does not come out whole; a whole one is set to repeat', () => {
    const rope = (p) => panel((x, y, c, a) => plain(x, y, (y < 4 || y > 59) && x >= 14 && x < 50 && (x - 14) % p < 3 ? [40, 20, 10] : c, a)), cuts = { insets: { top: 14, right: 14, bottom: 14, left: 14 } };
    has(G.runSlice(rope(8), cuts), 'seam', /every 8 px but is 36/); const good = G.runSlice(rope(6), cuts); assert.deepEqual(good.findings, []); assert.equal(good.tile, true); assert.match(good.values.css, /round;$/); assert.match(good.values.unity, /Tiled/); assert.equal(G.runSlice(rope(6)).tile, true);
  });
  await ok('fault 7: a middle full of texture', () => has(G.runSlice(panel((x, y, c, a) => plain(x, y, x > 8 && x < 56 && y > 8 && y < 56 ? c.map((v) => v - ((x * 7919 + y * 104729) % 37)) : c, a))), 'middle'));
  await ok('fault 8: an edge that falls between two pixels', () => has(G.runSlice(canvas(64, 64, (x, y) => [...RIM, x === 0 || y === 0 || x === 63 || y === 63 ? 128 : 255])), 'half-pixel', /top, right, bottom and left/));
  await ok('fault 9: cuts that leave no middle; a photograph has no cuts at all', () => { has(G.runSlice(clean, { insets: { top: 32, right: 32, bottom: 32, left: 32 } }), 'no-middle'); has(G.runSlice(canvas(80, 80, (x, y) => [(x * 37 + y * 91) % 255, (x * y) % 255, (x * 13) % 255, 255])), 'no-repeat'); });
  await ok('notes, not faults: a fade, a size off the block grid, a middle larger than it needs to be', () => {
    const fade = G.runSlice(panel((x, y, c, a) => plain(x, y, c.map((v) => v - y), a))), odd = G.runSlice(panel(plain, { w: 62, h: 66, r: 13 })), big = G.runSlice(panel(plain, { w: 400, h: 300 }));
    has(fade, 'slope'); has(odd, 'size', /62 × 66/); has(big, 'waste', /36 × 36/); assert.deepEqual([...loud(fade), ...loud(odd), ...loud(big)], []);
  });
  await ok('the four engines get the same cuts in their own order', () => {
    const v = G.values({ top: 8, right: 12, bottom: 16, left: 20 }, { width: 80, height: 64 }, { name: 'a.png' });
    assert.match(v.css, /border-width: 8px 12px 16px 20px; border-image: url\("a\.png"\) 8 12 16 20 fill stretch;/); assert.match(v.unity, /new Vector4\(20, 16, 12, 8\)/); assert.match(v.godot, /left 20, _top 8, _right 12, _bottom 16/); assert.match(v.unreal, /Left 0\.25, Top 0\.125, Right 0\.15, Bottom 0\.25/);
  });
  await ok('a drawn box keeps its corners to the pixel, at every size', () => {
    const c = { top: 16, right: 16, bottom: 16, left: 16 }, px = (im, x, y) => [...im.data.subarray((y * im.width + x) * 4, (y * im.width + x) * 4 + 4)];
    for (const [w, h] of [[32, 32], [300, 64], [64, 211]]) { const g = G.grow(clean, c, w, h); for (const [x, y] of [[0, 0], [5, 3], [15, 15]]) { assert.deepEqual(px(g, x, y), px(clean, x, y)); assert.deepEqual(px(g, w - 1 - x, h - 1 - y), px(clean, 63 - x, 63 - y)); } }
  });

  console.log('Screens');
  // A hill, a pale sky and four plates 120 px in, each with letters 28 px high
  const sky = canvas(1920, 1080, (x, y) => (y > 620 + Math.sin(x / 260) * 60 ? [34, 66, 52, 255] : [188, 220, 232, 255])), NIGHT = [16, 32, 44], SNOW = [255, 255, 255];
  const plate = (im, x, y, words, z = 4, ink = SNOW) => type(box(im, x, y, words.length * 6 * z + 40, 7 * z + 32, NIGHT), words, x + 20, y + 16, z, ink), four = (im) => { plate(im, 120, 80, 'find the kiln'); plate(im, 1440, 80, 'north coast'); plate(im, 120, 940, 'oars and sail'); return plate(im, 1440, 940, 'three rocks'); };
  const good = four(copy(sky)), tv = G.FACTS.screens.tv, see = (im, more, screen = tv) => G.checkShot(im, screen, more);
  await ok('a clean screen stays quiet with one shot, with the bare one, and with a second place', () => {
    const night = bands(1920, 1080, 700, [30, 30, 60], [120, 84, 40]);
    for (const more of [{}, { bare: sky }, { others: [four(night)] }]) { const r = see(good, more); assert.deepEqual(r.findings, []); assert.equal(r.facts.lines, 4); assert.equal(r.facts.smallest[0], 28); }
    const r = see(good, { bare: sky }); assert.ok(r.facts.share > 2 && r.facts.share < 6); assert.equal(r.facts.middle, 0); assert.ok(see(good).unknown.some((u) => /--bare/.test(u)));
  });
  await ok('fault 10: lettering too small for a sofa, though fine at a desk', () => { const im = plate(copy(good), 800, 940, 'the last street', 2); has(see(im), 'small-type', /under 26 px/); assert.deepEqual(see(im, {}, G.FACTS.screens.desk).findings, []); });
  await ok('fault 11: words in the edge that a set may cut', () => has(see(plate(copy(good), 20, 500, 'the coast')), 'safe-area', /left \(\d+, 5\d\d\)/));
  await ok('fault 12: a grey on a dark plate, below 4.5 to 1', () => has(see(plate(copy(good), 800, 500, 'low tide', 4, [90, 106, 118])), 'contrast', /4\.5:1/));
  await ok('fault 13: white letters straight on the pale sky, even when they have sunk into it', () => { const im = type(copy(good), 'the kiln', 860, 300, 4, SNOW); has(see(im, { bare: sky }), 'contrast', /drops to 1\.\d:1/); });
  await ok('fault 14: letters without a plate that hold here and are lost over the sky; an edge round them mends it', () => {
    const im = type(copy(good), 'the kiln', 860, 860, 4, SNOW), r = see(im, { bare: sky }); has(r, 'no-plate', /lightest part/);
    assert.deepEqual(see(type(copy(good), 'the kiln', 860, 860, 4, SNOW, NIGHT), { bare: sky }).findings, []);
  });
  await ok('fault 15: a box over the middle of play', () => has(see(box(copy(good), 660, 340, 600, 400, NIGHT), { bare: sky }), 'middle'));
  await ok('pictures of different sizes are refused in plain words', () => assert.throws(() => see(good, { bare: clean }), (e) => e.code === 'EUSAGE' && /one size/.test(e.message)));

  console.log('Stores');
  await ok('every row can be used: sizes, need, words allowed, a status and a page', () => {
    for (const [id, s] of Object.entries(G.FACTS.stores)) { assert.ok(s.page && ['documented', 'reported', 'unverified', 'private'].includes(s.status), id); assert.equal(s.pictures.length === 0, s.status === 'private', id); for (const p of s.pictures) { assert.ok(p.sizes.length && p.sizes.flat().every((n) => Number.isInteger(n) && n > 0), `${id} ${p.id}`); assert.ok(['yes', 'if', 'may'].includes(p.need) && ['none', 'name', 'any'].includes(p.only), `${id} ${p.id}`); assert.equal(p.need === 'if', Boolean(p.when), `${id} ${p.id}`); } }
    for (const s of Object.values(G.FACTS.screens)) assert.ok(s.floor < s.aim && s.aim < s.large && s.source, s.name);
  });
  await ok('the numbers agree with the game card', () => { const s = G.FACTS.screens; assert.deepEqual([s.tv.floor, s.desk.floor, s.handheld.aim, s.handheld.floor], [26, 18, 12, 9]); assert.deepEqual(G.FACTS.stores.steam.pictures.find((p) => p.id === 'small').seen.at(-1), [120, 45]); });
  const SEA = [185, 228, 213, 255], art = (w, h, words = 'kestle', share = 0.8, top = 0.3) => { const im = bands(w, h, h * 0.9, SEA, [148, 51, 32]), z = Math.max(1, Math.floor((w * share) / (words.length * 6))); return type(im, words, Math.round((w - words.length * 6 * z) / 2), Math.round(h * top), z, [8, 37, 66]); };
  const folder = join(dir, 'steam pictures'); mkdirSync(folder); const put = (n, im) => writeFileSync(join(folder, n), encodePNG(im)), jpg = (w, h) => Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 17, 8, h >> 8, h & 255, w >> 8, w & 255, 3, 1, 0x11, 0, 2, 0x11, 0, 3, 0x11, 0, 0xff, 0xd9]);
  const clear = canvas(1280, 300, () => [0, 0, 0, 0]); type(clear, 'kestle', 20, 20, 34, [8, 37, 66]);
  put('header.png', art(920, 430)); put('small_capsule.png', art(462, 174)); put('main.png', art(1232, 706)); put('vertical.png', art(748, 896)); put('library_capsule.png', art(600, 900)); put('library_hero.png', bands(3840, 1240, 700, SEA, [148, 51, 32])); put('library_logo.png', clear); put('icon.png', bands(256, 256, 256, SEA)); const shotFile = encodePNG(bands(1920, 1080, 1080, SEA)); for (let i = 1; i <= 5; i++) writeFileSync(join(folder, `screenshot_${i}.png`), shotFile); writeFileSync(join(folder, 'app_icon.jpg'), jpg(184, 184));
  await ok('a complete Steam folder stays quiet, and one header serves the page and the library', async () => { const r = await G.runStore('steam', folder, { draw: true, cam: { take: async () => { throw new Error('no browser in this test'); } } }); assert.deepEqual(loud(r), []); assert.equal(r.blind, 1); assert.equal(r.have.length, 11); assert.ok(r.have.includes('library-header')); assert.ok(r.strip.some((s) => s.image.width === 120 && s.image.height === 45)); });
  await ok('faults 16 to 21: missing, half size, unreadable small, words on the hero, a logo with a ground, too few shots', async () => {
    rmSync(join(folder, 'main.png')); put('header.png', art(460, 215)); put('small_capsule.png', art(462, 174, 'kestle', 0.2)); put('library_hero.png', art(3840, 1240, 'slack water', 0.4)); put('library_logo.png', art(1280, 720)); rmSync(join(folder, 'screenshot_5.png'));
    const r = await G.runStore('steam', folder); has(r, 'missing', /Main capsule/); has(r, 'wrong-size', /header\.png is 460 × 215/); has(r, 'unreadable', /120 × 45/); has(r, 'words', /library_hero/); has(r, 'needs-alpha', /library_logo/); has(r, 'too-few', /4 of at least 5/);
  });
  await ok('Play and App Store: transparency, weight and shape', () => {
    const play = G.FACTS.stores.play, shot = play.pictures.find((p) => p.id === 'screenshot'), f = (name, width, height, more) => ({ name, width, height, alpha: false, format: 'png', bytes: 1000, ...more });
    assert.ok(G.fits(shot, f('a', 1080, 2400))); assert.ok(!G.fits(shot, f('a', 1080, 2600))); assert.ok(!G.fits(shot, f('a', 300, 600)));
    const say = (s, files) => ({ findings: G.judgeFiles(s, G.sortFiles(s, files)) }); has(say(play, [f('feature.png', 1024, 500, { alpha: true })]), 'no-alpha'); has(say(play, [f('icon.png', 512, 512, { bytes: 2e6 })]), 'heavy', /1024 KB/); has(say(G.FACTS.stores.appstore, [f('icon.png', 1024, 1024, { alpha: true })]), 'no-alpha');
    const itch = G.FACTS.stores.itch.pictures[0]; assert.ok(G.fits(itch, f('cover', 1260, 1000))); assert.ok(!G.fits(itch, f('cover', 1000, 1000)));
  });
  await ok('file heads are read without opening the picture', () => { assert.deepEqual(G.header(jpg(1920, 1080)), { format: 'jpg', height: 1080, width: 1920, alpha: false }); assert.deepEqual(G.header(encodePNG(clean)), { format: 'png', width: 64, height: 64, alpha: true }); assert.equal(G.header(Buffer.from('not a picture, whatever it is called')), null); });

  console.log('The command');
  await ok('no arguments prints help and stops at 2; so do an unknown verb, option and screen', () => { const h = cli(); assert.equal(h.code, 2); assert.match(h.out, /game\.mjs slice/); assert.ok(!/import|Exports/.test(h.out)); for (const a of [['dance'], ['slice', 'x.png', '--loud'], ['check', 'x.png'], ['check', 'x.png', '--screen', 'moon'], ['slice', 'none.png'], ['store', 'nowhere'], ['store', 'switch', '--check', '.']]) { const r = cli(...a); assert.equal(r.code, 2, a.join(' ')); assert.equal(r.err.trim().split('\n').length, 1, r.err); } });
  await ok('slice writes one proof, will not write over it, and gives JSON', () => {
    const p = save('box.png', clean), a = cli('slice', p); assert.equal(a.code, 0, a.err); assert.ok(existsSync(join(dir, 'box-proof.png'))); assert.ok(decodePNG(readFileSync(join(dir, 'box-proof.png'))).width > 400);
    const b = cli('slice', p); assert.equal(b.code, 2); assert.match(b.err, /--force/); const c = JSON.parse(cli('slice', p, '--force', '--json').out); assert.equal(c.ok, true); assert.equal(c.insets.left, 16);
    const d = cli('slice', p, '--insets', '4', '--out', 'other.png'); assert.equal(d.code, 1); assert.match(d.out, /it would cut at 16, 16, 16, 16/);
  });
  await ok('check and store answer in few words, with the right exit', () => {
    const shot = save('shot.png', good), bare = save('bare.png', sky), a = cli('check', shot, '--screen', 'tv', '--bare', bare); assert.equal(a.code, 0, a.err || a.out); assert.match(a.out, /^HOLDS/); assert.ok(a.out.length < 1200);
    const b = cli('store', 'steam', '--check', folder); assert.equal(b.code, 1); assert.ok(b.out.length < 2600, `${b.out.length} characters`); assert.match(cli('store', 'eshop').out, /partners only/); assert.match(cli('store').out, /Epic.*unverified/);
  });

  console.log('Slack Water, the template');
  const page = readFileSync(join(home, 'hud.html'), 'utf8'), rules = page.slice(page.indexOf('/*<rules>*/'), page.indexOf('/*</rules>*/')), from = page.indexOf('const SAILINGS = ['), data = page.slice(from, page.indexOf('/* ═', from));
  await ok('one file under 60 KB that asks the network for nothing', () => { assert.ok(Buffer.byteLength(page) < 60_000); assert.ok(!/(?:src|href)\s*=\s*["'](?!data:|#)|@import|fetch\(|https?:\/\/(?!www\.w3\.org)/i.test(page)); assert.match(page, /prefers-reduced-motion/); assert.match(page, /visibilitychange/); });
  const { begin, step, pilot, SAILINGS } = new Function(`${data}${rules}; return { begin, step, pilot, SAILINGS };`)(), aboard = SAILINGS.reduce((n, s) => n + s.cargo.length, 0);
  const sail = (width, helm) => { const g = begin(width), log = []; for (let i = 0; !g.over && i < 200 * 60; i++) log.push(...step(g, helm(g), 1 / 60)); return { ...g, log }; };
  await ok('on every width of sea a steady hand brings everything home, and no hand at all runs her aground', () => {
    for (const width of [84, 130, 216]) { const steady = sail(width, pilot), idle = sail(width, () => 0); assert.deepEqual([steady.over, steady.landed, steady.lost], ['slack', aboard, 0], `width ${width}`); assert.equal(idle.over, 'aground', `width ${width}`); assert.ok(idle.landed > 0, 'the first crossing forgives'); assert.ok(idle.lost > 0 && idle.log.includes('overboard'), 'cargo goes before she does'); }
  });
  await ok('keys are enough: full helm or none, a seventh of a second late, still wins', () => { const late = []; const r = sail(130, (g) => { const p = pilot(g); late.push(p > 0.3 ? 1 : p < -0.3 ? -1 : 0); return late[Math.max(0, late.length - 10)]; }); assert.equal(r.over, 'slack'); assert.ok(r.landed >= aboard - 2, `${r.landed} landed`); });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`${passed} passed`);
