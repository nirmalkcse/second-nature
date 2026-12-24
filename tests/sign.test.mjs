// Run: node tests/sign.test.mjs   sign.mjs and large-format.json: the published reading distances, units, making, laws, and real artwork with planted faults when a browser is here
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from '../skills/second-nature/scripts/sign.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { camera } from '../skills/second-nature/scripts/eye/camera.mjs';
import { facts } from '../skills/second-nature/scripts/scripts.mjs';
import { decodePNG, encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url)), near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`), IN = 25.4, FT = 0.3048, MPH = 0.44704;
let passed = 0; const ok = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const refuses = (fn, about) => assert.throws(fn, (e) => e.code === 'EUSAGE' && about.test(e.message) && !/undefined|NaN/.test(e.message));

console.log('Reading distance, against United States Sign Council 2018');
await ok('a board facing the reader: one inch of capital for 30 feet, and the two street factors', () => {
  near(S.letterFacing(30 * FT) / IN, 1, 1e-9); near(S.letterFacing(300 * FT) / IN, 10, 1e-9); near(S.letterFacing(40), 111.1, 0.1);
  near(S.letterFacing(1, { street: 'busy' }) / S.letterFacing(1), 1 / 0.83, 1e-9); near(S.letterFacing(1, { street: 'crowded' }) / S.letterFacing(1), 1 / 0.67, 1e-9); near(S.letterFacing(1, { caps: true }) / S.letterFacing(1), 1.15, 1e-9);
  near(S.letterFacing(530 * FT, { index: 31 }) / IN, 17, 0.12); // the worked example of its letter height section
});
await ok('a board flat along the road: the whole look-up table of the guide', () => {
  const table = { 10: [4, 6, 8, 10, 12], 20: [6, 8, 10, 12, 14], 40: [10, 12, 14, 16, 18], 60: [14, 16, 18, 20, 22], 100: [22, 24, 26, 28, 30], 400: [82, 84, 86, 88, 90] };
  for (const [offset, row] of Object.entries(table)) row.forEach((inches, i) => near(S.letterSideOn(((i + 1) * 10 + Number(offset)) * FT) / IN, inches, 1e-6));
  near(S.letterSideOn((2 * 10 + 37) * FT) / IN, 11.4, 0.01); near(S.letterSideOn((2 * 10 + 37) * FT, { index: 22 }) / IN, 15.5, 0.06);
});
await ok('side on needs six times the letter that the same distance asks from the front', () => near(S.letterSideOn(12) / S.letterFacing(12), 6, 0.001));
await ok('seconds to read: the example of 23 letters, and the averages for 30', () => {
  near(S.readingTime(23, { street: 'busy', turn: true }), 9.2, 0.05); near(S.readingTime(30, { turn: true }), 8, 0.2); near(S.readingTime(30), 4, 0.15); near(S.readingTime(30, { street: 'busy' }), 5, 0.25); near(S.readingTime(30, { street: 'busy', turn: true }), 10, 0.25); near(S.readingTime(30, { street: 'crowded', turn: true }), 11, 0.25);
});
await ok('the moment a parked car or a wall leaves to read a board side on', () => { for (const [mph, offset, lanes, s] of [[25, 10, 1, 0.94], [25, 10, 2, 1.42], [25, 40, 2, 2.83], [25, 100, 5, 7.09], [45, 10, 1, 0.52], [45, 40, 2, 1.57], [45, 400, 5, 11.81]]) near(S.sideOnWindow((lanes * 10 + offset) * FT, mph * MPH), s, 0.02); });
await ok('words and seconds are each other turned round', () => { for (const street of Object.keys(S.STREETS)) for (const turn of [false, true]) for (const w of [1, 4, 9]) assert.equal(S.wordsIn(S.readingTime(w * 5, { street, turn }), { street, turn }), w); assert.equal(S.wordsIn(0.2), 0); });

console.log('Units and making');
await ok('sizes in every unit people write', () => {
  for (const t of ['6x2m', '6 x 2 m', '6m x 200cm', '6000×2000mm', '6,0x2,0m']) { const a = S.area(t); near(a.w, 6000, 1e-6); near(a.h, 2000, 1e-6); }
  near(S.area('20x10ft').w, 6096, 1e-6); near(S.area('48x36in').h, 914.4, 1e-6); near(S.length('130 ft'), 39624, 1e-6); near(S.speedOf('50kmh'), 13.889, 0.001); near(S.speedOf('50 km/h'), 13.889, 0.001); near(S.speedOf('30mph'), 13.411, 0.001);
});
await ok('a number without a unit is refused with the way to write it', () => { refuses(() => S.area('6x2'), /6x2m/); refuses(() => S.area(undefined), /--size/); refuses(() => S.length('40', 'distance'), /40m or 130ft/); refuses(() => S.speedOf('50'), /50kmh/); refuses(() => S.area('0x2m'), /--size/); });
await ok('pixels follow the nearest eye, never 300 for a wall', () => { near(S.eyePpi(1), 87.3, 0.1); const p = S.pixels({ w: 6000, h: 2000 }, 10); assert.equal(p.send, 50); assert.equal(p.least, 18); assert.deepEqual(p.px, [11811, 3937]); assert.equal(S.pixels({ w: 850, h: 2000 }, 1).send, 180); assert.equal(S.pixels({ w: 210, h: 297 }, 0.3).send, 300); });
await ok('a page over 5,080 mm is worked at a tenth', () => { assert.equal(S.workingScale({ w: 4900, h: 2000 }), 1); assert.equal(S.workingScale({ w: 5000, h: 2000 }), 0.1); assert.equal(S.workingScale({ w: 60_000, h: 9000 }), 0.01); });
await ok('hem, eyelets, pocket, stand and frame each take their part', () => {
  const b = S.edgesOf({ w: 6000, h: 2000 }, ['hem', 'eyelets']); assert.equal(b.hidden.top, 50); assert.equal(b.safe.left, 100); assert.equal(b.eyelets.count, 32); assert.deepEqual(b.eyelets.every, [500, 500]);
  const r = S.edgesOf({ w: 850, h: 2000 }, ['rollup']); assert.equal(r.hidden.bottom, 150); assert.equal(r.hidden.left, 0); assert.ok(r.safe.bottom > 150); assert.equal(S.edgesOf({ w: 6000, h: 2000 }, ['pocket']).hidden.top, 100); refuses(() => S.edgesOf({ w: 1, h: 1 }, ['glue']), /knows/); assert.deepEqual(S.guessFinish({ w: 850, h: 2000 }), ['rollup']);
});
await ok('joins: none when one side fits the roll, else the fewest', () => { assert.equal(S.seams({ w: 12000, h: 3000 }).pieces, 1); assert.deepEqual(S.seams({ w: 12000, h: 6000 }), { pieces: 2, run: 'along', at: [3200] }); assert.deepEqual(S.seams({ w: 4000, h: 9000 }), { pieces: 2, run: 'down', at: [3200] }); assert.equal(S.seams({ w: 12000, h: 4800 }, 5000).pieces, 1); });
await ok('wind grows with the square of the speed', () => { const w = S.wind({ w: 6000, h: 2000 }, 60, 32); near(w.kgf, 250, 1); near(S.wind({ w: 6000, h: 2000 }, 120).n / w.n, 4, 0.01); near(w.each, 7.8, 0.05); });

console.log('Languages and the data');
await ok('scripts are told apart, numbers belong to none', () => { for (const [t, s] of [['நங்கூரம்', 'tamil'], ['नाव टिकट', 'devanagari'], ['ದೋಣಿ', 'kannada'], ['Boat tickets', 'latin'], ['تذاكر', 'arabic'], ['きっぷ', 'kana'], ['港', 'han'], ['1-2 3', null]]) assert.equal(S.scriptOf(t), s, t); });
await ok('5 : 3 : 2 comes out as 5 : 3 : 2 in letters, not in type sizes', () => {
  const law = S.lawFor('Chennai'), h = S.heights(['english', 'hindi', 'tamil'], 1500, law); assert.equal(law.id, 'tamil-nadu'); assert.deepEqual(h.map((x) => x.language), ['tamil', 'english', 'hindi']); near(h[0].letter / h[1].letter, 5 / 3, 0.02); near(h[0].letter / h[2].letter, 5 / 2, 0.03); assert.ok(h[0].size / h[1].size > 1.9, 'a Tamil letter fills less of its size');
  const k = S.heights(['kannada', 'english'], 1500, S.lawFor('bengaluru')); near(k[0].letter / k[1].letter, 1.5, 0.02); assert.equal(S.lawFor('atlantis'), null); assert.equal(S.heights(['english', 'french'], 1000)[0].share, 0.5);
});
const data = S.load(), formats = JSON.parse(readFileSync(at('skills/second-nature/assets/formats.json'), 'utf8'));
await ok('every size row has the shape of formats.json, a source, a date and a status, and a new id', () => {
  const keys = new Set(['id', 'name', 'group', 'medium', 'width', 'height', 'unit', 'aspect', 'fluid', 'bleed', 'safe', 'dpi', 'ppi', 'fps', 'colour', 'file', 'notes', 'source', 'checked', 'status', 'aka']), taken = new Set(formats.entries.map((e) => e.id)), seen = new Set(); assert.ok(data.entries.length >= 20);
  for (const e of data.entries) {
    assert.deepEqual(Object.keys(e).filter((k) => !keys.has(k)), [], e.id); for (const k of ['id', 'name', 'group', 'medium', 'width', 'height', 'unit', 'aspect', 'source', 'checked', 'status']) assert.ok(e[k], `${e.id} ${k}`); assert.match(e.id, /^[a-z0-9-]+$/); assert.ok(!taken.has(e.id), `${e.id} is in formats.json already`); assert.ok(!seen.has(e.id), `${e.id} twice`); seen.add(e.id);
    assert.match(e.checked, /^\d{4}-\d\d-\d\d$/); assert.ok(['documented', 'reported', 'convention', 'varies'].includes(e.status), e.id); assert.ok(['print', 'screen', 'video', 'physical'].includes(e.medium)); assert.ok(formats.entries.some((f) => f.group === e.group), `${e.id}: group ${e.group} exists`); const [x, y] = e.aspect.split(':').map(Number); near((x / y) / (e.width / e.height), 1, 0.01); assert.ok(e.source.length > 12, `${e.id}: a source in words`);
  }
});
await ok('every law says where, since when, how sure, and to ask locally', () => { for (const l of data.laws) { for (const k of ['id', 'place', 'type', 'first', 'rule', 'position', 'since', 'source', 'checked', 'status', 'ask']) assert.ok(l[k], `${l.id} ${k}`); assert.match(l.ask, /ask|local|authority/i); } assert.equal(new Set(data.laws.flatMap((l) => l.aliases)).size, data.laws.flatMap((l) => l.aliases).length); });

console.log('The plan');
const plan = (o) => { const s = S.makeSpec(o), p = S.plan(s); return { p, text: S.describePlan(p, s) }; };
await ok('a banner at 40 m gets every part of its brief, in one screen', () => { const { p, text } = plan({ size: '6x2m', distance: '40m', scripts: 'tamil,english', place: 'chennai' }); assert.equal(p.letters.mixed.quiet, 111); assert.equal(p.letters.capitals.crowded, 191); assert.equal(p.scale, 0.1); assert.deepEqual(p.page, [610, 210]); assert.equal(p.pixels.artwork, 500); assert.equal(p.law.place, 'Tamil Nadu, India'); assert.match(text, /Ask/); assert.ok(p.wind.at100.kgf > 600); assert.ok(text.length < 3400, `${text.length} characters`); assert.ok(!/undefined|NaN|\u2014/.test(text)); });
await ok('speed gives the distance and the words, and says what was asked too much', () => { const { p, text } = plan({ size: '6x2m', speed: '50kmh', words: '6' }); near(p.distance, 56.9, 0.1); assert.equal(p.words.fits, 6); assert.ok(p.turning.letter > p.letters.mixed.quiet * 1.9); const on = plan({ size: '12x4ft', side: 'on', lanes: '2', setback: '3m', speed: '50kmh', words: '6' }); assert.equal(on.p.words.fits, 1); assert.match(on.text, /Cut 5/); assert.equal(on.p.letters.mixed.quiet, 152); assert.equal(on.p.wrong, 25); assert.ok(!/undefined|NaN/.test(text + on.text)); });
await ok('a job that lacks something is sent back in one line', () => { refuses(() => S.makeSpec({ size: '6x2m' }), /--distance 40m/); refuses(() => S.makeSpec({ size: '6x2m', side: 'on', speed: '50kmh' }), /--lanes/); refuses(() => S.makeSpec({ size: '6x2m', distance: '40m', side: 'left' }), /facing/); refuses(() => S.makeSpec({ size: '6x2m', distance: '40m', near: '50m' }), /further/); refuses(() => S.makeSpec({ size: '6x2m', distance: '40m', words: 'many' }), /whole number/); assert.match(plan({ size: '6x2m', distance: '40m', place: 'atlantis' }).text, /does not mean there is none/); });
await ok('the command: help, exit codes, JSON and unknown words', () => { const cli = (...a) => spawnSync(process.execPath, [at('skills/second-nature/scripts/sign.mjs'), ...a], { encoding: 'utf8' }); const help = cli(); assert.equal(help.status, 2); assert.match(help.stdout, /sign\.mjs plan/); const j = cli('plan', '--size', '6x2m', '--distance', '40m', '--json'); assert.equal(j.status, 0); assert.equal(JSON.parse(j.stdout).letters.mixed.quiet, 111); const bad = cli('plan', '--size', '6x2'); assert.equal(bad.status, 2); assert.equal(bad.stderr.trim().split('\n').length, 1); assert.equal(cli('plan', '--colour', 'red').status, 2); });

// ------------------------------------------------------------------ artwork
const dir = mkdtempSync(join(tmpdir(), 'sign test ')), put = (name, body) => { const f = join(dir, name); writeFileSync(f, body); return f; }, ids = (r) => r.findings.filter((f) => f.level !== 'note').map((f) => f.id);
/** A board drawn in its own millimetres: lines are [text, x, baseline, size, fill, extra]. */
const board = (w, h, ground, lines, more = '') => `<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block;width:100%}text{font:700 1px Arial,Helvetica,sans-serif}</style><div id="art"><svg viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${ground}"/>${more}${lines.map(([t, x, y, s, f = '#0f2238', e = '']) => `<text x="${x}" y="${y}" style="font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:${s}px;fill:${f};${e}">${t}</text>`).join('')}</svg></div>`;
/** A PDF of one page in points, with one line of type; embedded or not. */
const pdf = (wmm, hmm, { embedded = false, size = 400 } = {}) => {
  const pt = 72 / 25.4, stream = `BT /F1 ${size} Tf 60 100 Td (Tide) Tj ET`, objects = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${wmm * pt} ${hmm * pt}]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>`, `<</Length ${stream.length}>>stream\n${stream}\nendstream`, `<</Type/Font/Subtype/TrueType/BaseFont/${embedded ? 'ABCDEF+' : ''}Harbour/FirstChar 84/LastChar 84/Widths[600]/FontDescriptor 6 0 R>>`, `<</Type/FontDescriptor/FontName/Harbour/Flags 32${embedded ? '/FontFile2 7 0 R' : ''}>>`, '<</Length 4>>stream\nabcd\nendstream'];
  let out = '%PDF-1.6\n'; const at = objects.map((o, i) => { const p = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = out.length; out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`; return Buffer.from(out, 'latin1');
};
/** Block letters as pixels: rows of [x, y, height, count, colour]. */
const paint = (w, h, ground, rows) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < data.length; i += 4) data.set([...ground, 255], i); for (const [x, y, tall, count, c] of rows) for (let n = 0; n < count; n++) { const s = Math.max(2, Math.round(tall * 0.2)), X = x + n * Math.round(tall * 0.8); for (let v = 0; v < tall; v++) for (let u = 0; u < Math.round(tall * 0.6); u++) if (u < s || v < s) data.set([...c, 255], ((y + v) * w + X + u) * 4); } return encodePNG({ width: w, height: h, data }); };

try {
  console.log('Artwork read without a browser');
  const eye = await camera(), flat = async (name, body, o) => { const spec = S.makeSpec(o); return S.judge(await S.measure(put(name, body), spec, { cam: eye }), spec); };
  await ok('planted: a PDF without its typeface, and one of the wrong proportion', async () => { const o = { size: '6x2m', distance: '40m' }; assert.deepEqual(ids(await flat('a.pdf', pdf(610, 210, { embedded: true }), o)), []); assert.deepEqual(ids(await flat('b.pdf', pdf(610, 210), o)), ['fonts']); assert.deepEqual(ids(await flat('c.pdf', pdf(420, 297, { embedded: true }), o)), ['proportion']); assert.deepEqual(ids(await flat('d.pdf', pdf(610, 210, { embedded: true, size: 20 }), o)), ['letters']); });
  await ok('a clean picture is quiet; planted: small letters, faint letters, too few pixels', async () => {
    const o = { size: '3x1m', distance: '40m' }, sea = [195, 221, 210], navy = [15, 34, 56], top = [150, 150, 320, 8, navy], good = await flat('a.png', paint(2400, 800, sea, [top, [150, 560, 130, 12, navy]]), o); assert.deepEqual(ids(good), []); near(good.facts.largest.cap, 400, 12);
    assert.deepEqual(ids(await flat('b.png', paint(2400, 800, sea, [top, [150, 560, 70, 14, navy]]), o)), ['letters']); assert.deepEqual(ids(await flat('c.png', paint(2400, 800, sea, [[150, 150, 320, 8, [140, 180, 165]]]), o)), ['contrast']); assert.deepEqual(ids(await flat('d.png', paint(600, 200, sea, [[40, 40, 80, 8, navy]]), o)), ['resolution']);
  });
  await eye.close();

  console.log('Artwork in a browser');
  if (!findBrowser()) console.log('  --  no browser here: the pages were skipped'); else {
    const cam = await camera(), read = async (body, o = {}, name = 'page.html') => { const spec = S.makeSpec({ size: '6x2m', distance: '40m', finish: 'hem,eyelets', ...o }); return S.judge(await S.measure(put(name, body), spec, { cam, wait: 40, long: 1200 }), spec); }, sea = '#c3ddd2', name = ['Kestle', 200, 420, 300], head = ['Tide first', 200, 1100, 760], good = [name, head];
    try {
      const svg = (html) => html.replace(/[\s\S]*<svg/, '<svg xmlns="http://www.w3.org/2000/svg"').replace(/<\/svg>[\s\S]*/, '</svg>'), tamil = 'font-family:Nirmala UI,Noto Sans Tamil,sans-serif', soft = 'filter:drop-shadow(0 0 60px #0f2238) drop-shadow(0 0 60px #0f2238)', low = `<image x="4400" y="1100" width="1200" height="700" preserveAspectRatio="none" href="data:image/png;base64,${paint(480, 280, [30, 90, 110], []).toString('base64')}"/>`;
      const small = board(6000, 2000, sea, [...good, ['Boats leave from the north quay', 200, 1700, 110]], `${low}<rect x="70" y="70" width="5860" height="1860" fill="none" stroke="#0f2238" stroke-width="16"/>`);
      /** Faults that do not touch each other share a page, and each page must give exactly its own. Worst first, as they are reported. */
      const planted = [
        ['letters too small, a picture too coarse, a thin frame', ['letters', 'resolution', 'frame'], small],
        ['red on green of one lightness', ['contrast'], board(6000, 2000, '#4d8a5a', [['Tide first', 200, 1100, 760, '#b8553f']])],
        ['words that cross into the dark, a name too near the edge', ['ground', 'safe'], board(6000, 2000, sea, [head, ['Kestle', 60, 420, 300]], '<rect x="2400" y="450" width="3600" height="800" fill="#1d3450"/>')],
        ['a name in the hem, a phone number', ['hidden', 'phone'], board(6000, 2000, sea, [head, ['Kestle', 10, 420, 300], ['0800 555 0199', 200, 1700, 260]])],
        ['eleven words at 50 km/h, a glow', ['words', 'glow'], board(6000, 2000, sea, [['Tide first', 200, 1100, 760, '#0f2238', soft], ['Boats to every island', 200, 1500, 260], ['Every day of the winter', 200, 1800, 260]]), { distance: undefined, speed: '50kmh' }],
        ['hairline letters', ['strokes'], board(6000, 2000, sea, [name, ['Tide first', 200, 1100, 760, '#0f2238', 'fill:none;stroke:#0f2238;stroke-width:7']])],
        ['a weld through the headline', ['seam'], board(6000, 4000, sea, [['Kestle', 200, 800, 500], ['Tide first', 200, 3400, 760]]), { size: '6x4m' }],
        ['words at knee height on a stand', ['low'], board(850, 2000, sea, [['Kestle', 60, 300, 180], ['Read the tide', 60, 1500, 110]]), { size: '850x2000mm', distance: '8m', finish: 'rollup' }],
        ['English larger than Tamil and above it, white ground lit from behind', ['law', 'glare'], board(3600, 1500, '#ffffff', [['Kestle', 200, 500, 400], ['நங்கூரம்', 200, 1200, 300, '#0f2238', tamil]]), { size: '3.6x1.5m', distance: '15m', place: 'chennai', finish: 'frame', backlit: true }],
        ['an svg of the wrong shape with live type', ['proportion', 'fonts'], svg(board(6000, 2000, sea, good)), { size: '6x3m' }, 'art.svg'],
      ];
      let art; const again = (o) => S.judge(art, S.makeSpec({ size: '6x2m', distance: '40m', finish: 'hem,eyelets', ...o }));
      await ok('clean: a banner in Latin letters gives no finding, and its capitals are measured right', async () => { const f = put('clean.html', board(6000, 2000, sea, good)); art = await S.measure(f, S.makeSpec({ size: '6x2m', distance: '40m' }), { cam, wait: 40, long: 1200 }); const r = again({}); assert.deepEqual(r.findings, []); near(r.facts.largest.cap, 760 * 0.73, 14); assert.equal(r.facts.words, 3); }); // capitals are .716 of the size, and the d and f stand a little higher
      await ok('the same banner hung flat along the road is far too small', () => { const r = again({ side: 'on' }); assert.ok(ids(r).includes('letters')); assert.match(r.findings[0].said, /side-on equation/); assert.equal(ids(again({ distance: '300m' }))[0], 'letters'); });
      for (const [what, want, body, o, file] of planted) await ok(`planted: ${what}`, async () => { const r = await read(body, o, file); assert.deepEqual(ids(r), want, r.findings.map((f) => `${f.level} ${f.id}: ${f.said}`).join('\n')); assert.ok(r.findings.every((f) => !/undefined|NaN|\u2014/.test(f.said))); });
      await ok('small print may wait for people who walk up to it', async () => { assert.deepEqual(ids(await read(small, { near: '5m' })), ['resolution', 'frame']); });
      await ok('words drawn as outlines are measured: by their name, or from the pixels when nobody named them', async () => {
        const bars = (x, y, tall) => Array.from({ length: 8 }, (_, i) => `<path d="M${x + i * tall * 0.7} ${y}h${tall * 0.5}v${tall * 0.2}h${-tall * 0.3}v${tall * 0.8}h${-tall * 0.2}Z" fill="#0f2238"/>`).join(''), named = board(6000, 2000, sea, [], `<g data-stop="1"><title>TIDE FIRST</title>${bars(300, 500, 600)}</g>`), r = await read(named); assert.deepEqual(ids(r), []); near(r.facts.largest.cap, 600, 6); assert.equal(r.facts.words, 2);
        assert.deepEqual(ids(await read(board(6000, 2000, sea, [], `<g data-stop="1"><title>TIDE FIRST</title>${bars(300, 500, 90)}</g>`))), ['letters']); const plain = await read(board(6000, 2000, sea, [], bars(300, 500, 600))); assert.deepEqual(ids(plain), []); near(plain.facts.largest.cap, 600, 12);
      });
      const many = at('skills/second-nature/templates/sign/board-multilingual.html'), clean = (file, o, more = {}) => async () => { const spec = S.makeSpec(o), r = S.judge(await S.measure(at(`skills/second-nature/templates/sign/${file}.html`), spec, { cam, wait: 120, long: 1200, ...more }), spec); assert.deepEqual(ids(r), [], r.findings.map((f) => f.said).join(' | ')); };
      await ok('clean: the template banner.html', clean('banner', { size: '6x2m', distance: '40m' })); await ok('clean: the template rollup.html', clean('rollup', { size: '850x2000mm', distance: '8m', near: '2m', finish: 'rollup' }));
      // The board is lettered in Tamil, Hindi and Kannada. A borrowed face is thinner and of another height, and saying so is the checker's work, so it is judged only in a face it names
      const lacking = (await facts(many, { cam })).items.filter((i) => i.face && !i.face.has.length); if (['win32', 'darwin'].includes(process.platform)) assert.equal(lacking.length, 0, 'this system has the faces');
      if (!lacking.length) await ok('letters are measured in the face that is used: one a fifth smaller breaks the law of Chennai at the same type size', async () => {
        const lent = (by) => `<style>@font-face{font-family:Lent;src:local('Nirmala UI'),local('Noto Sans Tamil'),local('Noto Sans Tamil Regular'),local('NotoSansTamil-Regular'),local('Tamil Sangam MN');size-adjust:${by}%}</style>`, o = { size: '3.6x1.5m', distance: '15m', place: 'chennai', finish: 'frame' };
        const cap = async (by, size) => { const r = await read(board(3600, 1500, sea, [['நங்கூரம்', 200, 600, size, '#0f2238', 'font-family:Lent'], ['Kestle', 200, 1200, 210]], lent(by)), o); return [r.facts.largest.cap, ids(r).includes('law')]; };
        const share = (await cap(100, 480))[0] / 480, size = Math.round((210 * 0.716 * 5 / 3 * 1.04) / share), [full, broken] = await cap(100, size), [less, breaks] = await cap(80, size); // just lawful in this face, whatever its letters measure
        near(less / full, 0.8, 0.02); assert.deepEqual([broken, breaks], [false, true]);
      });
      if (lacking.length) console.log(`  --  no face here for "${lacking[0].text}": the board in several languages was not judged`);
      else { await ok('clean: the template board-multilingual.html', clean('board-multilingual', { size: '3.6x1.5m', distance: '15m', place: 'chennai', finish: 'frame' })); await ok('the other rule of the multilingual board holds too', clean('board-multilingual', { size: '3.6x1.5m', distance: '15m', place: 'bengaluru', finish: 'frame' }, { set: ['rule=60-40'] })); }
    } finally { await cam.close(); }
  }

  console.log('The view from there');
  await ok('the board has its true angle: 6 m from 40 m is 8.6 degrees and 340 pixels', () => { const art = decodePNG(paint(1200, 400, [195, 221, 210], [[75, 100, 100, 9, [15, 34, 56]]])), spec = S.makeSpec({ size: '6x2m', distance: '40m' }), r = S.seen(art, spec); near(r.angle[0], 8.6, 0.05); assert.deepEqual(r.size, [340, 113]); assert.ok(r.sheet.width > 1000); const on = S.seen(art, S.makeSpec({ size: '6x2m', distance: '40m', side: 'on' })); near(on.size[0] / r.size[0], 0.25, 0.01); near(on.size[1] / r.size[1], 0.5, 0.01); });
  await ok('distance eats detail and glare eats contrast, in that order of the sheet', () => {
    const art = decodePNG(paint(1200, 400, [255, 255, 255], [[75, 150, 24, 30, [0, 0, 0]]])), spread = (light, distance) => { const { sheet } = S.seen(art, S.makeSpec({ size: '6x2m', distance }), { light }); let lo = 255, hi = 0; const y0 = Math.round(sheet.height * 0.45), y1 = Math.round(sheet.height * 0.62); for (let y = y0; y < y1; y++) for (let x = 60; x < sheet.width - 60; x++) { const v = sheet.data[(y * sheet.width + x) * 4]; if (v < lo) lo = v; if (v > hi) hi = v; } return hi - lo; };
    const close = spread('day', '20m'), far = spread('day', '250m'), glare = spread('glare', '20m'); assert.ok(close > 200, `close ${close}`); assert.ok(far < close * 0.8, `far ${far}`); assert.ok(glare < close * 0.75, `glare ${glare}`); refuses(() => S.seen(art, S.makeSpec({ size: '6x2m', distance: '20m' }), { light: 'moon' }), /day/);
  });
  await ok('see writes one picture and never over another without being told', async () => { const png = put('s.png', paint(1200, 400, [195, 221, 210], [[75, 100, 100, 9, [15, 34, 56]]])), out = join(dir, 'seen.png'), args = ['see', png, '--size', '6x2m', '--distance', '40m', '--out', out]; const r = await S.run(args); assert.equal(r.code, 0); assert.match(r.text, /model/); assert.ok(existsSync(out)); await assert.rejects(S.run(args), (e) => e.code === 'EUSAGE' && /--force/.test(e.message)); assert.equal((await S.run([...args, '--force'])).code, 0); await assert.rejects(S.run(['see', put('p.pdf', pdf(610, 210)), '--size', '6x2m', '--distance', '40m']), /PNG/); });
} finally { rmSync(dir, { recursive: true, force: true }); }

console.log(`\n${passed} passed`);
