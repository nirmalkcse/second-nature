// Run: node tests/typefaces.test.mjs. The type library, type.mjs and the browser page.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { load, find, pair, get, css, link, check, scale } from '../skills/second-nature/scripts/type.mjs';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ok  ' + name); };
const root = fileURLToPath(new URL('..', import.meta.url));
const skill = join(root, 'skills', 'second-nature');
const script = join(skill, 'scripts', 'type.mjs');
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
const lib = load();
const faceOf = (family) => lib.faces.find((f) => f.family === family);
const voiceOf = (family) => lib.voices.find((v) => v.id === faceOf(family).voice);
const rules = (text) => check(text).map((x) => x.rule);

console.log('library');
test('is up to date with its source and breaks no rule', () => {
  execFileSync(process.execPath, [join(root, 'tools', 'build-typefaces.mjs'), '--check'], { stdio: 'pipe' });
});
test('has the promised size, and every face an open licence and a source', () => {
  assert.equal(lib.voices.length, 28);
  assert.ok(lib.pairs.length >= 40);
  for (const f of lib.faces) assert.ok(/^(OFL-1\.1|Apache-2\.0)$/.test(f.licence) && /^(ofl|apache)\//.test(f.source), f.family);
});
test('every voice offers at least two faces that are not overused', () => {
  for (const v of lib.voices) assert.ok(lib.faces.filter((f) => f.voice === v.id && f.worn !== 'overused').length >= 2, v.id);
});
test('at most a quarter of the sets are a serif headline over a sans of any kind', () => {
  const n = lib.pairs.filter((p) => voiceOf(p.display.family).cls === 'serif' && voiceOf(p.text.family).cls === 'sans').length;
  assert.ok(n <= lib.pairs.length / 4, `${n} of ${lib.pairs.length}`);
});
test('no set uses an overused face, and no two share a headline face', () => {
  for (const p of lib.pairs) for (const s of [p.display, p.text, p.data]) assert.notEqual(faceOf(s.family).worn, 'overused', p.id);
  assert.equal(new Set(lib.pairs.map((p) => p.display.family)).size, lib.pairs.length);
});
test('no set uses a face that distinct.mjs warns about', () => {
  const source = readFileSync(join(skill, 'scripts', 'distinct.mjs'), 'utf8');
  const lists = ['DEFAULT_FACES', 'SECOND_WAVE'].map((n) => new RegExp(source.match(new RegExp(`const ${n} = /(.+)/i;`))[1], 'i'));
  for (const p of lib.pairs) for (const s of [p.display, p.text, p.data]) assert.ok(!lists.some((r) => r.test(s.family)), `${p.id} ${s.family}`);
});
test('ships no font files', () => {
  const files = readdirSync(root, { recursive: true }).map(String).filter((f) => !/node_modules|\.git[\\/]/.test(f));
  assert.deepEqual(files.filter((f) => /\.(ttf|otf|woff2?|eot)$/i.test(f)), []);
});

console.log('find and pair');
test('a subject finds faces filed under it', () => {
  assert.ok(find({ words: 'whisky' }).some((f) => f.voice === 'wedge-serif'));
});
test('--fresh and --voice narrow the list', () => {
  assert.ok(find({ words: 'magazine', fresh: true, count: 30 }).every((f) => f.worn === 'fresh'));
  assert.ok(find({ voice: 'fat-face', count: 30 }).every((f) => f.voice === 'fat-face'));
  assert.throws(() => find({ voice: 'nope' }), /No voice/);
});
test('overused faces never come before fresh ones of equal fit', () => {
  const rank = { fresh: 0, familiar: 1, overused: 2 };
  const list = find({ voice: 'sharp-contrast', count: 30 }).map((f) => rank[f.worn]);
  assert.deepEqual(list, [...list].sort());
});
test('three sets for a subject have three different headline voices', () => {
  for (const words of ['museum', 'finance', 'restaurant', 'music', 'children']) {
    const got = pair({ words });
    assert.equal(got.length, 3, words);
    assert.equal(new Set(got.map((p) => voiceOf(p.display.family).id)).size, 3, words);
  }
});
test('everyday words reach the subjects they mean', () => {
  for (const words of ['startup', 'pizza', 'dentist', 'yoga', 'fintech', 'kids', 'beer']) assert.ok(pair({ words }).length, words);
});
test('--not leaves a family out, in any role', () => {
  const [first] = pair({ words: 'museum' });
  for (const p of pair({ words: 'museum', count: 10, not: [first.text.family] })) assert.ok(![p.display, p.text, p.data].some((s) => s.family === first.text.family));
});
test('words that match nothing give nothing, not a guess', () => {
  assert.deepEqual(pair({ words: 'xyzzy' }), []);
  assert.deepEqual(find({ words: 'xyzzy' }), []);
});

console.log('css');
test('every set makes complete CSS with matched fallbacks and sizes in range', () => {
  for (const p of lib.pairs) {
    const out = css(p);
    assert.doesNotMatch(out, /undefined|NaN|null/, p.id);
    for (const s of [p.display, p.text, p.data]) assert.ok(out.includes(`"${s.family}", "${s.family} Fallback`), `${p.id} ${s.family}`);
    for (const [, n] of out.matchAll(/size-adjust: ([\d.]+)%/g)) assert.ok(n > 50 && n < 170, `${p.id} size-adjust ${n}`);
    const z = scale(p);
    assert.ok(z.text >= 16 && z.text <= 21 && z.data >= 13 && z.display[0] < z.display[1] && z.display[0] > z.second, p.id);
    assert.ok(z.lineHeight >= 1.4 && z.lineHeight <= 1.65, p.id);
  }
});
test('the CSS it writes passes its own check', () => {
  for (const p of lib.pairs) assert.deepEqual(check(`${css(p)}\n${css(p, { selfHost: true })}`), [], p.id);
});
test('links list axes in the order the service needs: lower case, then upper case', () => {
  const url = link([{ family: 'Commissioner', weight: 800, axes: { FLAR: 100, VOLM: 100 } }]);
  assert.match(url, /family=Commissioner:wght,FLAR,VOLM@800,100,100&display=swap$/);
  assert.match(link([{ family: 'Playfair', weight: 400, italic: true, axes: {} }]), /Playfair:ital,opsz,wght@1,5\.\.1200,400/);
  assert.match(link([{ family: 'Bevan', weight: 400, axes: {} }]), /family=Bevan&/);
});
test('self-hosting writes @font-face with licence and source, and no Google address', () => {
  const out = css(get('banknote'), { selfHost: true });
  assert.match(out, /OFL-1\.1, https:\/\/github\.com\/google\/fonts/);
  assert.doesNotMatch(out, /googleapis/);
});
test('get finds a set, a face and a voice, by id or by name', () => {
  assert.equal(get('tide-tables').kind, 'pair');
  assert.equal(get('EB Garamond').kind, 'face');
  assert.equal(get('wedge-serif').kind, 'voice');
  assert.throws(() => get('nope'), /Nothing called/);
});

console.log('check');
const google = (q) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${q}&amp;display=swap">`;
test('names overused faces, stock sets and the stock recipe', () => {
  const got = rules(`${google('Instrument+Serif&amp;family=Inter:wght@400;600&amp;family=JetBrains+Mono')}<style>h1{font-family:"Instrument Serif",serif;font-weight:400}body{font-family:Inter,sans-serif}code{font-family:"JetBrains Mono",monospace}</style>`);
  for (const rule of ['overused-face', 'overused-set', 'overused-recipe']) assert.ok(got.includes(rule), rule);
});
test('finds a fake bold, including the one a browser gives headings by default', () => {
  assert.ok(rules(`${google('Bevan')}<style>h1{font-family:Bevan}</style>`).includes('fake-bold'));
  assert.ok(!rules(`${google('Bevan')}<style>h1{font-family:Bevan;font-weight:400}</style>`).includes('fake-bold'));
  assert.ok(rules('@font-face{font-family:"Own";src:url(a.woff2);font-weight:400}.x{font-family:Own;font-weight:700}').includes('fake-bold'));
  assert.ok(!rules('@font-face{font-family:"Own";src:url(a.woff2);font-weight:100 900}.x{font-family:Own;font-weight:700}').includes('fake-bold'));
});
test('finds a fake italic', () => {
  assert.ok(rules(`${google('Cardo')}<style>.q{font-family:Cardo;font-style:italic}</style>`).includes('fake-italic'));
  assert.ok(!rules(`${google('Cardo:ital@0;1')}<style>.q{font-family:Cardo;font-style:italic}</style>`).includes('fake-italic'));
});
test('finds single-cut hairlines set small, through a custom property and shorthand', () => {
  assert.ok(rules(':root{--t:"Rozha One",serif}.note{font:400 1rem/1.4 var(--t)}').includes('hairline-small'));
  assert.ok(!rules('.note{font:400 4rem/1 "Rozha One",serif}').includes('hairline-small'));
});
test('a face with optical sizes may be small, unless they are switched off', () => {
  const face = google('Playfair:opsz,wght@5..1200,400');
  assert.ok(!rules(`${face}<style>p{font:400 16px/1.5 Playfair}</style>`).includes('hairline-small'));
  assert.ok(rules(`${face}<style>p{font:400 16px/1.5 Playfair;font-optical-sizing:none}</style>`).includes('hairline-small'));
});
test('finds features a Google link does not carry, and numbered alternates', () => {
  assert.ok(rules(`${google('EB+Garamond')}<style>.a{font-family:"EB Garamond";font-variant-caps:small-caps}</style>`).includes('lost-feature'));
  assert.ok(rules('.a{font-variant-alternates:styleset(1)}').includes('numbered-alternate'));
});
test('a plain page with a fresh set is clean', () => {
  assert.deepEqual(check(`${google('Overpass:wght@400;700')}<style>body{font:400 1rem/1.5 Overpass,sans-serif}h1{font-weight:700}</style>`), []);
});

console.log('command line');
test('exit codes: 0 found, 1 broken, 2 wrong use', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sn-type-'));
  try {
    writeFileSync(join(dir, 'tired.css'), 'body{font-family:Inter,sans-serif}');
    writeFileSync(join(dir, 'broken.css'), '.a{font-variant-alternates:styleset(1)}');
    assert.equal(run('check', join(dir, 'tired.css')).status, 0);
    assert.equal(run('check', join(dir, 'tired.css'), '--strict').status, 1);
    assert.equal(run('check', join(dir, 'broken.css')).status, 1);
    assert.equal(run('check', join(dir, 'missing.css')).status, 2);
  } finally { rmSync(dir, { recursive: true }); }
  assert.equal(run().status, 0);
  assert.equal(run('nonsense').status, 2);
  assert.equal(run('show', 'nope').status, 2);
  assert.equal(run('pair', 'museum', '--count', 'x').status, 2);
});
test('--json prints data for every command', () => {
  for (const args of [['find', 'bakery'], ['pair', 'bakery'], ['show', 'night-bake'], ['show', 'night-bake', '--css'], ['voices']]) assert.ok(JSON.parse(run(...args, '--json').stdout), args.join(' '));
});

console.log('browser page');
const page = readFileSync(join(skill, 'templates', 'type', 'browse.html'), 'utf8');
test('draws every set, once, with its words', () => {
  assert.deepEqual([...page.matchAll(/<article data-id="([^"]+)"/g)].map((m) => m[1]), lib.pairs.map((p) => p.id));
});
test('loads nothing until a sheet is near, and says where the fonts come from', () => {
  const start = page.slice(0, page.indexOf('<main>'));
  assert.doesNotMatch(start, /<link|@import|url\(/);
  assert.match(start, /Google sees your address/);
  assert.match(page, /IntersectionObserver/);
});
test('holds no local paths', () => {
  for (const file of ['assets/typefaces.json', 'references/type/voices.md', 'references/type/faces.md', 'templates/type/browse.html']) assert.doesNotMatch(readFileSync(join(skill, file), 'utf8'), /[A-Z]:[\\/]Users|\/home\/|AppData/, file);
});

console.log(`\n${passed} passed`);
