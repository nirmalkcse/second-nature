// Run: node tests/scripts.test.mjs   Writing systems: the cards, faults planted one at a time, and the page that shows several side by side.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LETTERS, card, facts, find, judge, load, report, run, scriptOf, specimen } from '../skills/second-nature/scripts/scripts.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { camera } from '../skills/second-nature/scripts/eye/camera.mjs';

let passed = 0; const ok = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const data = load(), box = mkdtempSync(join(tmpdir(), 'sn scripts ')); process.on('exit', () => rmSync(box, { recursive: true, force: true }));
const of = (id) => data.systems.find((s) => s.id === id), must = (r) => r.findings.filter((f) => f.level !== 'note').map((f) => `${f.id} (${f.script}): ${f.said}`);
/** One piece of text as the page would report it, with nothing wrong. */
const piece = (id, o = {}) => { const s = of(id), size = o.size || 18; return { path: 'main > p', tag: 'p', text: s.sample, n: s.sample.length, lang: s.lang || s.codes[0], dir: s.dir, said: true, spacing: 0, transform: 'none', smallcaps: 'normal', weight: 400, italic: false, size, leading: s.line.body * size, normal: false, lines: 2, block: 500, align: 'start', wordBreak: 'normal', clip: null, tall: 60, border: [0, 0], padding: [0, 0], float: 'none', face: { list: ['Tarn Sans', s.faces.open[0], 'sans-serif'], has: [s.faces.open[0]], first: s.faces.open[0], missing: [], fake: { bold: false, italic: false } }, ...o }; };
const page = (items, o = {}) => ({ title: 'x', lang: 'en', dir: 'ltr', viewport: 1280, left: 0, items: [{ path: 'main > p', text: 'Plain English words enough to be most of the page, so that nobody asks for the page itself to be turned round. '.repeat(6), n: 660, latin: true, lang: 'en', dir: 'ltr' }, ...items], ...o });
const face = (id, o) => ({ ...piece(id).face, ...o });

await ok('fifteen scripts, set as their cards ask, have nothing to fix', () => { for (const s of data.systems) { const r = judge(page([piece(s.id)])); assert.deepEqual(must(r), [], s.id); assert.equal(Object.keys(r.scripts)[0], s.id); } assert.deepEqual(must(judge(page([]))), []); });
await ok('letter spacing on Greek, Chinese and Korean headlines is left alone, and bold with a real cut too', () => { assert.deepEqual(must(judge(page([piece('el', { spacing: 1 }), piece('zh-hant', { spacing: 1 }), piece('ko', { spacing: -0.5 }), piece('hi', { weight: 700 }), piece('cyrl', { italic: true })]))), []); });

const FAULTS = [
  ['letter spacing that cuts the bar of Hindi', 'spacing', 'stop', [piece('hi', { spacing: 1.4 })], /cuts the bar/],
  ['letter spacing between joined Arabic letters', 'spacing', 'stop', [piece('ar', { spacing: 0.9 })], /tears words apart/],
  ['tightened Urdu', 'spacing', 'stop', [piece('ur', { spacing: -0.4 })], /Never/],
  ['very wide Thai', 'spacing', 'fix', [piece('th', { spacing: 4 })], /tone mark/],
  ['italics on Tamil', 'italic', 'fix', [piece('ta', { italic: true })], /Stress it with: bold/],
  ['a slant on Chinese', 'italic', 'fix', [piece('zh-hans', { italic: true })], /mistake/],
  ['Russian slanted by the browser', 'fake', 'fix', [piece('cyrl', { italic: true, face: face('cyrl', { fake: { bold: false, italic: true } }) })], /т, д, г/],
  ['Amharic thickened by the browser', 'fake', 'fix', [piece('am', { weight: 700, face: face('am', { fake: { bold: true, italic: false } }) })], /thickens the regular/],
  ['a Windows face that has no bold', 'fake', 'fix', [piece('ja', { weight: 700, face: face('ja', { first: 'MS Gothic', has: ['MS Gothic'] }) })], /MS Gothic has no bold/],
  ['Hindi lines that touch', 'lines', 'stop', [piece('hi', { leading: 18 * 1.15 })], /1\.33/],
  ['Vietnamese lines that are tight', 'lines', 'fix', [piece('vi', { leading: 18 * 1.28 })], /tight/],
  ['Vietnamese capitals on tight lines', 'lines', 'fix', [piece('vi', { size: 40, transform: 'uppercase', leading: 40 * 1.24 })], /lines 1\.24/],
  ['marks cut off by a box', 'cut-off', 'fix', [piece('vi', { lines: 1, clip: 18, leading: 18 })], /they are cut/],
  ['Bengali marked as English', 'language', 'fix', [piece('bn', { lang: 'en' })], /lang="bn"/],
  ['Japanese with no lang', 'language', 'fix', [piece('ja', { lang: null })], /no lang at all.*Chinese and Japanese/],
  ['Hebrew from left to right', 'direction', 'stop', [piece('he', { dir: 'ltr' })], /dir="rtl"/],
  ['a list of faces without the letters', 'face', 'fix', [piece('ta', { face: face('ta', { list: ['Barlow', 'Arial', 'sans-serif'], has: [], first: null }) })], /Nirmala UI/],
  ['Urdu in an Arabic face', 'face', 'fix', [piece('ur', { face: face('ur', { list: ['Tahoma'], has: ['Tahoma'], first: 'Tahoma' }) })], /Nastaliq/],
  ['two letters from another face', 'letters', 'fix', [piece('vi', { face: face('vi', { missing: ['ẫ', 'ở'] }) })], /has no ẫ ở/],
  ['Arabic pushed to the left', 'mirror', 'fix', [piece('ar', { align: 'left' })], /text-align: start/],
  ['a quotation line on the wrong side', 'mirror', 'fix', [piece('he', { border: [4, 0], padding: [16, 0] })], /border-inline-start/],
  ['an arrow that points backwards', 'mirror', 'fix', [piece('ar', { text: 'ادخل الآن →', n: 11 })], /backwards/],
  ['Korean broken anywhere by rule', 'breaking', 'fix', [piece('ko', { wordBreak: 'break-all' })], /cuts words anywhere/],
  ['Greek capitals that keep their accents', 'capitals', 'fix', [piece('el', { lang: 'en', transform: 'uppercase' })], /accents stay on/],
  ['Thai at 10 px', 'small', 'fix', [piece('th', { size: 10, leading: 17 })], /10 px/],
  ['English commas in Chinese', 'marks', 'fix', [piece('zh-hans', { text: '茶还是热的,门也开着.' })], /full-width/],
  ['English marks in Arabic', 'marks', 'fix', [piece('ar', { text: 'هل الشاي ساخن?' })], /؟/],
];
for (const [what, id, level, items, said] of FAULTS) await ok(`finds ${what}`, () => { const r = judge(page(items)), hit = r.findings.filter((f) => f.id === id && f.level === level); assert.ok(hit.some((f) => said.test(f.said)), `${id} expected, got:\n${must(r).join('\n') || '(nothing)'}`); assert.ok(new Set(r.findings.filter((f) => f.level !== 'note').map((f) => f.id)).size <= 2, `strangers: ${must(r).join('\n')}`); });
await ok('a page that is mostly Arabic and still laid out as English', () => { const r = judge({ ...page([]), items: [piece('ar'), piece('ar', { path: 'main > h1' })] }); assert.match(must(r).join(), /scroll bar stay on the English side/); assert.deepEqual(must(judge({ ...page([]), dir: 'rtl', items: [piece('ar')] })), []); });
await ok('the same fault in ten places is said once', () => { const r = judge(page(Array.from({ length: 10 }, () => piece('hi', { spacing: 1 })))); assert.equal(r.findings.length, 1); assert.match(r.findings[0].said, /10 places/); assert.match(report({ file: 'x.html', ...r }), /^STOPPED[\s\S]*native reader/); });
await ok('one word of another language is a note, not a fault', () => { const r = judge(page([piece('ta', { text: 'தமிழ்', n: 5, lang: 'en', lines: 1 })])); assert.deepEqual(must(r), []); assert.equal(r.findings[0].level, 'note'); });

await ok('bold in a borrowed face: the page is not blamed when it names good faces that this computer lacks, and is when it names none', () => {
  const lacks = (list) => judge(page([piece('ar', { weight: 700, face: face('ar', { list, has: [], first: null, fake: { bold: true, italic: false } }) })])), r = lacks(['Segoe UI', 'Noto Naskh Arabic', 'sans-serif']); assert.deepEqual(must(r), []); assert.match(r.findings.find((f) => f.id === 'face').said, /not on this machine/);
  assert.deepEqual(lacks(['Tarn Sans', 'sans-serif']).findings.filter((f) => f.level === 'fix').map((f) => f.id).sort(), ['face', 'fake']);
});

await ok('which script: Chinese by lang, Japanese by its kana, Urdu by its letters, Vietnamese by its marks', () => {
  for (const s of data.systems) assert.equal(scriptOf(`${s.sample} ${s.more}`, s.lang || s.codes[0]), s.id, s.id); assert.equal(scriptOf('茶', 'ja'), 'ja'); assert.equal(scriptOf('茶', ''), 'zh-hans'); assert.equal(scriptOf('茶', 'zh-HK'), 'zh-hant'); assert.equal(scriptOf('お茶', ''), 'ja'); assert.equal(scriptOf(of('ur').sample, ''), 'ur'); assert.equal(scriptOf(of('vi').sample, ''), 'vi');
  assert.equal(scriptOf('A cliché, a façade and a naïve résumé', ''), 'latin'); assert.equal(scriptOf('We met Nguyễn at the harbour and talked about boats all day', 'en'), 'latin'); assert.equal(scriptOf('16:30 → 14:10', ''), null); for (const r of Object.values(LETTERS)) new RegExp(r, 'u');
});
await ok('a card is found by code, by name, by its own name and by script', () => { for (const [q, id] of [['ta', 'ta'], ['Tamil', 'ta'], ['தமிழ்', 'ta'], ['zh-TW', 'zh-hant'], ['zh', 'zh-hans'], ['persian', 'ar'], ['fa-IR', 'ar'], ['Nastaliq', 'ur'], ['Devanagari', 'hi'], ['nepali', 'hi'], ['Русский', null], ['uk', 'cyrl'], ['Tiếng Việt', 'vi'], ['日本語', 'ja'], ['tigrinya', 'am'], ['klingon', null]]) assert.equal(find(q)?.id ?? null, id, q); });
await ok('every card is whole: 15 rows, sizes that add up, a source, and what to ask a native reader', () => {
  assert.equal(data.systems.length, 15); for (const s of data.systems) { for (const k of ['native', 'word', 'sample', 'more', 'emphasis', 'breaking', 'numerals', 'punctuation']) assert.ok(s[k], `${s.id}.${k}`); assert.ok(s.line.touch <= s.line.least && s.line.least <= s.line.body && s.line.head <= s.line.body, s.id); assert.ok(s.ask.length && s.sources.length && s.mistakes.length >= 4 && s.faces.open.length >= 3, s.id); assert.doesNotMatch(JSON.stringify(s), /\u2014/); assert.match(s.bold.is + s.italic.is + s.capitals.is + s.spacing.is, /^(yes|no|care|harm)+$/); const c = card(s); assert.ok(c.includes(s.sample) && c.includes('Ask a native reader')); assert.ok(c.split('\n').every((l) => l.length <= 175), s.id); }
});
await ok('the specimen: safe text, your own words, no address outside, right to left where it belongs', () => { const h = specimen('Tea & <b>toast</b>', [{ system: of('ar'), head: 'شاي "ساخن"' }, { system: of('ta') }], { latin: "Bad'Face\"</style>" }); assert.match(h, /Tea &amp; &lt;b&gt;toast/); assert.match(h, /شاي &quot;ساخن&quot;/); assert.doesNotMatch(h, /https?:\/\//); assert.equal((h.match(/<\/style>/g) || []).length, 1); assert.match(h, /lang="ar" dir="rtl"/); assert.match(h, /A sample, not your headline/); });
await ok('the command: help, an unknown language, a missing page, a file that is there already', async () => {
  assert.equal((await run([])).code, 2); assert.match((await run([])).text, /Known: Vietnamese/); assert.equal((await run(['klingon'])).code, 1); assert.equal((await run(['ta'])).code, 0); assert.equal(JSON.parse((await run(['ta', '--json'])).text).id, 'ta'); const f = join(box, 'mine.html'); writeFileSync(f, 'mine');
  for (const bad of [['check'], ['check', 'nothing.html'], ['specimen', 'Tea'], ['specimen', 'Tea', '--langs', 'ta,klingon'], ['specimen', 'Tea', '--langs', 'ta', '--say', 'hi=x', '--out', join(box, 'n.html')], ['specimen', 'Tea', '--langs', 'ta', '--out', f], ['ta', '--colour']]) await assert.rejects(run(bad), (e) => e.code === 'EUSAGE', bad.join(' ')); assert.equal(readFileSync(f, 'utf8'), 'mine');
  const s = spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/scripts.mjs', import.meta.url)), 'check', 'nowhere.html'], { encoding: 'utf8' }); assert.equal(s.status, 2); assert.match(s.stderr, /There is no page at nowhere\.html/);
});

if (findBrowser()) {
  const cam = await camera(), write = (n, body, head = 'lang="en"') => { const f = join(box, n); writeFileSync(f, `<!doctype html><html ${head}><head><meta charset="utf-8"><title>t</title><style>body{font:18px/1.7 Arial,sans-serif;width:560px}</style></head><body>${body}</body></html>`); return f; };
  try {
    await ok('in a browser: a page with six faults, each found', async () => { const r = judge(await facts(write('bad page.html', `<p lang="hi" style="letter-spacing:2px">${of('hi').sample}</p><p lang="he">${of('he').sample}</p><p>${of('bn').sample}</p><p lang="ta" style="line-height:1;width:200px">${of('ta').sample}</p><p lang="ar" dir="rtl" style="border-left:4px solid;padding-left:20px">${of('ar').sample}</p><p lang="th" style="font-style:italic;font-size:10px">${of('th').sample}</p>`), { cam })), ids = new Set(r.findings.map((f) => `${f.id} ${f.script}`)); for (const want of ['spacing hi', 'direction he', 'language bn', 'lines ta', 'mirror ar', 'small th']) assert.ok(ids.has(want), `${want} not in ${[...ids].join(', ')}`); });
    await ok('in a browser: an Arabic page and the specimen of all fifteen have nothing to fix', async () => {
      const all = (id) => { const f = of(id).faces; return [...f.windows, ...f.apple, ...f.android].map((x) => `'${x}'`).join(','); }; assert.deepEqual(must(judge(await facts(write('clean.html', `<h1 style="font-family:${all('ar')};line-height:1.4">${of('ar').word}</h1><p style="font-family:${all('ar')};line-height:1.75">${of('ar').sample} ${of('ar').more}</p><p lang="en" dir="ltr">Kestle, an invented ferry line.</p>`, 'lang="ar" dir="rtl"'), { cam }))), []);
      const f = join(box, 'all.html'); writeFileSync(f, specimen('Tea', data.systems.map((system) => ({ system })))); assert.deepEqual(must(judge(await facts(f, { cam }))), []);
    });
    // Other computers have other faces. A system face, cut down by CSS, stands in for them
    const lent = (name, faces, more) => `<style>@font-face{font-family:'${name}';src:${faces.flatMap((f) => [f, `${f} Regular`, `${f.replace(/ /g, '')}-Regular`]).map((f) => `local('${f}')`).join(',')};${more}}</style>`, thai = async (n, family, more = '') => judge(await facts(write(n, `${more}<p lang="th" style="font-family:${family},sans-serif">${of('th').sample}</p>`), { cam })).findings.filter((f) => f.id === 'letters');
    await ok('in a browser: a Thai face that the system also falls back on is not said to lack its marks', async () => { for (const f of ['Tahoma', 'Leelawadee UI', 'Noto Sans Thai', 'Thonburi']) assert.deepEqual((await thai('marks.html', `'${f}'`)).map((x) => x.said), [], f); });
    const cut = await thai('tone.html', "'Lent Thai'", lent('Lent Thai', ['Leelawadee UI', 'Noto Sans Thai', 'Thonburi'], 'unicode-range:U+0E00-0E48,U+0E4A-0E7F')); if (cut.length) await ok('in a browser: a Thai face that does lack a tone mark is told so', () => assert.match(cut[0].said, /\u0e49/)); else { assert.notEqual(process.platform, 'win32', 'this system has the face'); console.log('  --  no Thai face here: a missing mark was not tested'); }
    await ok('in a browser: the specimen keeps its reading text at 14 px or more, however large the letters of a borrowed face are', async () => { const f = join(box, 'urdu.html'); writeFileSync(f, specimen('Tea', [{ system: of('ur') }]).replace('<style>', `${lent('Noto Nastaliq Urdu', ['Segoe UI', 'Noto Sans Arabic', 'Geeza Pro', 'DejaVu Sans'], 'size-adjust:190%')}<style>`)); const small = (await facts(f, { cam })).items.filter((i) => /more/.test(i.path) && i.size); assert.ok(small.length); assert.ok(small.every((i) => i.size >= 14), small.map((i) => i.size).join()); });
  } finally { await cam.close(); }
} else console.log('  --  no browser here: the page reader was not tested');
console.log(`${passed} passed`);
