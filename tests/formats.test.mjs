// Run: node tests/formats.test.mjs  — the formats database and format.mjs: schema, known sizes, units, SVG, CSS, search, CLI
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  load, find, search, resolve, closest, convert, edges, convertEntry, withBleed, toSVG, toCSS, describe, run, UNITS, GROUPS,
} from '../skills/second-nature/scripts/format.mjs';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

const db = load();
const { entries } = db;
const byId = (id) => {
  const e = find(entries, id);
  assert.ok(e, `entry ${id} exists`);
  return e;
};
const cli = fileURLToPath(new URL('../skills/second-nature/scripts/format.mjs', import.meta.url));
const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

const MEDIA = ['print', 'screen', 'video', 'physical'];
const STATUS = ['documented', 'reported', 'convention', 'varies'];
const COLOUR = ['CMYK', 'RGB', 'sRGB', 'P3', 'spot'];
const KEYS = new Set(['id', 'name', 'group', 'medium', 'width', 'height', 'unit', 'aspect', 'fluid', 'bleed', 'safe', 'dpi', 'ppi', 'fps', 'colour', 'file', 'notes', 'source', 'checked', 'status', 'aka']);

/** A small well-formedness check: one root, balanced tags, quoted attributes, escaped text. */
function wellFormed(xml) {
  let s = xml.replace(/^<\?xml[^?]*\?>\s*/, '').replace(/<!--[\s\S]*?-->/g, '');
  const tag = /<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>/y;
  const stack = [];
  let roots = 0;
  let i = 0;
  while (i < s.length) {
    const lt = s.indexOf('<', i);
    const text = lt < 0 ? s.slice(i) : s.slice(i, lt);
    assert.ok(!/&(?!(amp|lt|gt|quot|apos|#\d+);)/.test(text), `unescaped & in text: ${text.slice(0, 40)}`);
    if (!stack.length) assert.equal(text.trim(), '', 'no text outside the root');
    if (lt < 0) break;
    tag.lastIndex = lt;
    const m = tag.exec(s);
    assert.ok(m, `malformed tag at ${s.slice(lt, lt + 60)}`);
    const [, closing, name, , self] = m;
    if (closing) assert.equal(stack.pop(), name, `closing </${name}> matches`);
    else if (!self) { if (!stack.length) roots++; stack.push(name); }
    else if (!stack.length) roots++;
    i = tag.lastIndex;
  }
  assert.equal(stack.length, 0, 'every tag closed');
  assert.equal(roots, 1, 'one root element');
  return true;
}

const parseAspect = (a) => {
  const [x, y] = a.split(':').map(Number);
  return x / y;
};
const sideOk = (v, e, what) => {
  if (v === null) return;
  if (typeof v === 'number') { assert.ok(v >= 0 && Number.isFinite(v), `${e.id} ${what} ≥ 0`); return; }
  assert.deepEqual(Object.keys(v).sort(), ['bottom', 'left', 'right', 'top'], `${e.id} ${what} edges`);
  for (const x of Object.values(v)) assert.ok(x >= 0 && Number.isFinite(x), `${e.id} ${what} edge ≥ 0`);
};

test('every entry has the schema: fields, enums, positive sizes, matching aspect', () => {
  assert.ok(entries.length >= 250, `${entries.length} entries`);
  for (const e of entries) {
    for (const k of Object.keys(e)) assert.ok(KEYS.has(k), `${e.id}: unknown key ${k}`);
    for (const k of ['id', 'name', 'group', 'medium', 'unit', 'aspect', 'source', 'checked', 'status']) {
      assert.equal(typeof e[k], 'string', `${e.id}: ${k}`);
      assert.ok(e[k].length > 0, `${e.id}: ${k} not empty`);
    }
    assert.match(e.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'kebab-case id');
    assert.ok(GROUPS.includes(e.group), `${e.id}: group ${e.group}`);
    assert.ok(MEDIA.includes(e.medium), `${e.id}: medium ${e.medium}`);
    assert.ok(['mm', 'in', 'px'].includes(e.unit), `${e.id}: unit ${e.unit}`);
    assert.ok(STATUS.includes(e.status), `${e.id}: status ${e.status}`);
    for (const c of [].concat(e.colour)) assert.ok(COLOUR.includes(c), `${e.id}: colour ${c}`);
    assert.match(e.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(e.width > 0 && Number.isFinite(e.width), `${e.id}: width`);
    if (e.height === null) {
      assert.equal(e.fluid, 'height', `${e.id}: a null height is declared fluid`);
      assert.equal(e.aspect, 'fluid');
    } else {
      assert.ok(e.height > 0 && Number.isFinite(e.height), `${e.id}: height`);
      const want = e.width / e.height;
      const got = parseAspect(e.aspect);
      assert.ok(Math.abs(got - want) / want < 0.01, `${e.id}: aspect ${e.aspect} vs ${e.width}×${e.height}`);
    }
    if (e.unit === 'px') {
      assert.ok(Number.isInteger(e.width), `${e.id}: whole pixels`);
      if (e.height !== null) assert.ok(Number.isInteger(e.height), `${e.id}: whole pixels`);
    }
    sideOk(e.bleed, e, 'bleed');
    sideOk(e.safe, e, 'safe');
    const s = edges(e.safe);
    if (s && e.height !== null) assert.ok(s.left + s.right < e.width && s.top + s.bottom < e.height, `${e.id}: safe area leaves room`);
    if (e.dpi != null) assert.ok(e.dpi > 0 && e.medium !== 'screen', `${e.id}: dpi`);
    if (e.fps) for (const f of e.fps) assert.ok(f > 0, `${e.id}: fps`);
    if (e.aka) for (const a of e.aka) assert.equal(typeof a, 'string');
    for (const k of ['file', 'notes']) if (e[k] !== undefined) assert.equal(typeof e[k], 'string');
  }
});

test('ids are unique', () => {
  const ids = entries.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('frame rates carry a standard and a status', () => {
  const fps = db.frameRates.map((f) => f.fps);
  for (const f of [24, 25, 30, 50, 60]) assert.ok(fps.includes(f), `${f} fps`);
  for (const f of db.frameRates) {
    assert.ok(f.standards.length > 0 && STATUS.includes(f.status));
  }
});

test('known values: A4, US Letter, 16:9 slide, business card, ISO halving', () => {
  const a4 = byId('a4');
  assert.deepEqual([a4.width, a4.height, a4.unit], [210, 297, 'mm']);
  const letter = byId('us-letter');
  assert.deepEqual([letter.width, letter.height, letter.unit], [8.5, 11, 'in']);
  const slide = byId('slide-16-9');
  assert.deepEqual([slide.width, slide.height, slide.unit, slide.aspect], [1920, 1080, 'px', '16:9']);
  const card = byId('business-card-us');
  assert.deepEqual([card.width, card.height, card.unit], [3.5, 2, 'in']);
  close(byId('a0').width * byId('a0').height / 1e6, 1, 0.001); // A0 is 1 m²
  for (const series of ['a', 'b']) {
    for (let i = 0; i < (series === 'a' ? 10 : 8); i++) {
      const big = byId(`${series}${i}`);
      const small = byId(`${series}${i + 1}`);
      assert.equal(small.height, big.width, `${series}${i + 1} height`);
      assert.equal(small.width, Math.floor(big.height / 2), `${series}${i + 1} width is half, rounded down`);
    }
  }
  assert.deepEqual([byId('envelope-c4').width, byId('envelope-c4').height], [229, 324]);
  assert.deepEqual([byId('envelope-dl').width, byId('envelope-dl').height], [110, 220]);
});

test('safe zones from platform specs land where the platforms put them', () => {
  const story = byId('instagram-story-ad');
  close(story.safe.top, 2560 * 0.14, 0.05);
  close(story.safe.bottom, 2560 * 0.35, 0.05);
  close(story.safe.left, 1440 * 0.06, 0.05);
  const banner = byId('youtube-banner');
  close(banner.width - banner.safe.left - banner.safe.right, 1235);
  close(banner.height - banner.safe.top - banner.safe.bottom, 338);
  assert.deepEqual(byId('pinterest-full-bleed').safe, { top: 270, right: 195, bottom: 440, left: 65 });
});

test('the catalogue covers each medium the library promises', () => {
  const ids = new Set(entries.map((e) => e.id));
  const must = [
    'a0', 'a10', 'b0', 'b8', 'envelope-c3', 'envelope-c8', 'envelope-dl', 'us-letter', 'us-legal', 'tabloid', 'us-envelope-10',
    'business-card-eu', 'business-card-japan', 'poster-24x36', 'ooh-uk-48-sheet', 'rollup-us', 'book-kdp-6x9', 'slide-16-9', 'slide-4-3',
    'instagram-feed-portrait', 'instagram-story-image', 'instagram-reels-ad', 'facebook-cover', 'linkedin-company-cover', 'x-header', 'tiktok-in-feed-ad',
    'youtube-thumbnail', 'pinterest-pin', 'threads-video', 'snapchat-full-screen-ad', 'iab-medium-rectangle', 'google-ads-half-page', 'email',
    'app-store-iphone-6-9', 'google-play-feature-graphic', 'favicon', 'apple-touch-icon', 'manifest-icon-192', 'manifest-icon-512', 'og-image',
    'podcast-cover-apple', 'video-1080p', 'video-uhd-4k', 'tshirt-dtg',
  ];
  for (const id of must) assert.ok(ids.has(id), id);
  for (const g of GROUPS.filter((g) => g !== 'packaging')) assert.ok(entries.some((e) => e.group === g), `group ${g}`);
});

test('unit conversion: exact anchors and round trips', () => {
  close(convert(25.4, 'mm', 'in'), 1);
  close(convert(1, 'in', 'pt'), 72);
  close(convert(210, 'mm', 'px', { dpi: 300 }), 2480.314960629921);
  close(convert(1920, 'px', 'in', { dpi: 144 }), 13.333333333333334);
  for (const from of UNITS) {
    for (const to of UNITS) {
      for (const v of [0.125, 3, 210, 1080]) {
        for (const dpi of [72, 96, 300]) close(convert(convert(v, from, to, { dpi }), to, from, { dpi }), v, 1e-9);
      }
    }
  }
  assert.throws(() => convert(1, 'cm', 'in'), /Unknown unit/);
  assert.throws(() => convert(1, 'in', 'px', { dpi: 0 }));
});

test('entries convert with their bleed and safe values', () => {
  const a4 = convertEntry(byId('a4'), 'px', { dpi: 300 });
  close(a4.width, 2480.314960629921);
  close(a4.bleed, convert(3, 'mm', 'px'));
  assert.equal(a4.convertedAt, 300);
  const letter = convertEntry(byId('us-letter'), 'mm');
  close(letter.width, 215.9, 1e-9);
  close(withBleed(letter).width, 215.9 + 2 * 3.175, 1e-9);
  const rollup = convertEntry(byId('rollup-us'), 'mm');
  close(rollup.safe.bottom, 152.4, 1e-9);
  assert.equal(convertEntry(byId('slide-16-9'), 'in').convertedAt, 96, 'px entries default to the CSS pixel');
  const kdp = byId('book-kdp-6x9');
  assert.equal(edges(kdp.bleed).left, 0, 'books bleed on three edges, never the spine');
});

test('SVG is well-formed XML with the exact size and viewBox', () => {
  const plain = toSVG(byId('a4'));
  wellFormed(plain);
  assert.ok(plain.includes('width="210mm" height="297mm" viewBox="0 0 210 297"'));
  assert.ok(!plain.includes('id="guides"'), 'guides only on request');
  const full = toSVG(byId('a4'), { bleed: true, guides: true });
  wellFormed(full);
  assert.ok(full.includes('width="216mm" height="303mm" viewBox="-3 -3 216 303"'));
  for (const id of ['trim', 'bleed', 'safe', 'guides', 'artwork']) assert.ok(full.includes(`id="${id}"`), id);
  assert.ok(full.includes('@media print { .sn-guides { display: none; } }'), 'guides do not print');
  assert.ok(full.includes('>Trim 210 × 297 mm<') && full.includes('>Bleed 3 mm<') && full.includes('>Safe 5 mm<'), 'labelled');
  const letter = toSVG(byId('us-letter'), { bleed: true });
  assert.ok(letter.includes('width="8.75in" height="11.25in" viewBox="-0.125 -0.125 8.75 11.25"'));
  const story = toSVG(byId('instagram-story-image'), { guides: true });
  assert.ok(story.includes('width="1440" height="2560" viewBox="0 0 1440 2560"'), 'px canvases are unitless');
  assert.throws(() => toSVG(byId('email')), /fluid/);
  for (const e of entries.filter((x) => x.height !== null)) wellFormed(toSVG(e, { bleed: true, guides: true }));
});

test('CSS carries the right @page size, with and without bleed', () => {
  const trim = toCSS(byId('a4'));
  assert.match(trim, /@page \{\n {2}size: 210mm 297mm;\n {2}margin: 0;/);
  assert.ok(trim.includes('--sn-bleed-top: 0mm;') && trim.includes('--sn-safe-left: 5mm;'));
  const bled = toCSS(byId('a4'), { bleed: true });
  assert.ok(bled.includes('size: 216mm 303mm;'));
  assert.ok(bled.includes('--sn-bleed-top: 3mm;'));
  assert.ok(toCSS(byId('us-letter')).includes('size: 8.5in 11in;'));
  assert.ok(toCSS(byId('slide-16-9-powerpoint')).includes('size: 13.333in 7.5in;'));
  const kdp = toCSS(byId('book-kdp-6x9'), { bleed: true });
  assert.ok(kdp.includes('size: 6.125in 9.25in;'), 'KDP page with bleed is trim + 0.125 in wide, + 0.25 in high');
  for (const css of [trim, bled, kdp]) assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length, 'braces balance');
  assert.throws(() => toCSS(byId('og-image')), /print sizes/);
});

test('search: fuzzy words, sizes, and closest matches for a miss', () => {
  const story = search(entries, 'instagram story');
  assert.ok(story.length >= 2);
  assert.match(story[0].entry.id, /^instagram-story/);
  assert.match(search(entries, 'instagram stories')[0].entry.id, /^instagram-story/);
  assert.equal(resolve(entries, 'A4').entry.id, 'a4');
  assert.equal(resolve(entries, 'business card japan').entry.id, 'business-card-japan');
  assert.equal(resolve(entries, 'youtube thumbnail').entry.id, 'youtube-thumbnail');
  assert.equal(resolve(entries, 'podcast cover apple').entry.id, 'podcast-cover-apple');
  assert.equal(resolve(entries, 'linkedin banner').entry.id.startsWith('linkedin'), true);
  for (const { entry } of search(entries, '1080x1920')) assert.deepEqual([entry.width, entry.height], [1080, 1920]);
  assert.ok(search(entries, 'pinterst').some((r) => r.entry.id.startsWith('pinterest')), 'one typo still matches');
  assert.throws(() => resolve(entries, 'instagrm stroy'), (err) => /Closest: .*instagram-story/.test(err.message));
  assert.equal(closest(entries, 'a44').length, 5);
});

test('describe gives the spec in plain text', () => {
  const text = describe(byId('a4'));
  for (const s of ['A4  [a4]', '210 × 297 mm', '216 × 303 mm', '2480 × 3508 px', 'documented']) assert.ok(text.includes(s), s);
  assert.ok(describe(byId('email')).includes('fluid'));
});

test('the CLI runs: lookup, JSON, list, convert, SVG, CSS, and a clear error', () => {
  const node = (...args) => execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
  assert.ok(node('a4').includes('210 × 297 mm'));
  assert.equal(JSON.parse(node('us-letter', '--json')).width, 8.5);
  assert.ok(node('instagram', 'story').includes('Other matches'));
  const list = node('--list', 'slides');
  assert.ok(list.includes('slide-16-9') && !/^  a4 /m.test(list) && !list.includes('print-paper'));
  assert.ok(JSON.parse(node('--list', '--json')).length === entries.length);
  assert.ok(node('a4', '--convert', 'px', '--dpi', '300').includes('2480 × 3508 px'));
  assert.ok(node('a4', '--convert', 'in').includes('8.268 × 11.693 in'));
  wellFormed(node('a4', '--svg', '--bleed', '--guides'));
  assert.ok(node('a5', '--css', '--bleed').includes('size: 154mm 216mm;'));
  const miss = spawnSync(process.execPath, [cli, 'zzqq-nothing'], { encoding: 'utf8' });
  assert.equal(miss.status, 2);
  assert.match(miss.stderr, /No format matches "zzqq-nothing"\. Closest: /);
  const bad = spawnSync(process.execPath, [cli, '--list', 'nope'], { encoding: 'utf8' });
  assert.equal(bad.status, 2);
  assert.equal(run(['--help']).startsWith('Usage:'), true);
});

console.log(`\n${passed} passed`);
