// Run: node tests/pdf.test.mjs  eye/pdf-read.mjs and pdf.mjs: small PDFs built here by hand, faults planted in them, files bent on purpose
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { openPDF, readPDF, textOf } from '../skills/second-nature/scripts/eye/pdf-read.mjs';
import { checkPDF, decorate, guessUse, mendPDF, parseSize, printPDF, report } from '../skills/second-nature/scripts/pdf.mjs';

const TOOL = fileURLToPath(new URL('../skills/second-nature/scripts/pdf.mjs', import.meta.url)), TEMPLATES = new URL('../skills/second-nature/templates/pdf/', import.meta.url);
let passed = 0;
const ok = (name) => { passed++; console.log(`  ok  ${name}`); }, test = (name, fn) => { fn(); ok(name); };
const plain = (fn) => { try { fn(); } catch (e) { assert.equal(e.code, 'EPDF', e.stack); assert.doesNotMatch(e.message, /\n|undefined|NaN|\bat \S+:\d/); return e.message; } return assert.fail('it was read, and should not have been'); };

/* ── A PDF writer of thirty lines, so that a test can bend any part of a file ─────────────────────── */

const L1 = (s) => Buffer.from(s, 'latin1'), pad = (n, w = 10) => String(n).padStart(w, '0');
/** objects: { number: 'dictionary or value' or ['dictionary', bytes] }. table: classic, stream (all plain objects packed), hybrid (hybrid1: in one section), linear. */
function write(objects, { table = 'classic', info = null, extra = '', before = '' } = {}) {
  const parts = [L1(`${before}%PDF-1.7\n%\xe2\xe3\xcf\xd3\n`)], places = new Map(), base = before.length; let at = parts[0].length - base;
  const push = (x) => { const b = Buffer.isBuffer(x) ? x : L1(x); parts.push(b); at += b.length; };
  const put = (n, v) => { places.set(n, at); if (Array.isArray(v)) { push(`${n} 0 obj\n${v[0].replace(/>>\s*$/, `/Length ${v[1].length}>>`)}\nstream\n`); push(v[1]); push('\nendstream\nendobj\n'); } else push(`${n} 0 obj\n${v}\nendobj\n`); };
  const list = Object.entries(objects).filter(([, v]) => v).map(([n, v]) => [Number(n), v]), size = Math.max(...list.map(([n]) => n)) + 1, end = `/Root 1 0 R${info ? ` /Info ${info} 0 R` : ''}${extra}`;
  const rows = (nums, from = places) => nums.map((n) => (from.has(n) ? `${n} 1\n${pad(from.get(n))} 00000 n \n` : `${n} 1\n0000000000 00000 f \n`)).join('');
  if (table === 'linear') { // first page's table at the front, pointing back to the main one at the end, as fast web view files do
    const front = list.slice(0, 2), later = list.slice(2); push(`${size} 0 obj\n<</Linearized 1/L 0/H [0 0]/O 3/E 0/N 1/T 0>>\nendobj\n`); const first = at, hole = parts.length;
    const text = (prev) => `xref\n0 0\n${rows(front.map(([n]) => n))}trailer\n<</Size ${size + 1} ${end} /Prev ${pad(prev)}>>\nstartxref\n0\n%%EOF\n`; for (const [n] of front) places.set(n, 0); push(text(0));
    for (const [n, v] of front) put(n, v); for (const [n, v] of later) put(n, v); const main = at; push(`xref\n0 1\n0000000000 65535 f \n${rows(later.map(([n]) => n))}trailer\n<</Size ${size + 1}>>\nstartxref\n${first}\n%%EOF\n`);
    parts[hole] = L1(text(main)); return Buffer.concat(parts);
  }
  const packed = table === 'classic' ? [] : list.filter(([n, v]) => !Array.isArray(v) && (table === 'stream' || n > 2)); for (const [n, v] of list) if (!packed.some(([p]) => p === n)) put(n, v);
  if (table === 'classic') { const start = at; push(`xref\n0 1\n0000000000 65535 f \n${rows(list.map(([n]) => n))}trailer\n<</Size ${size} ${end}>>\nstartxref\n${start}\n%%EOF\n`); return Buffer.concat(parts); }
  let head = '', body = ''; for (const [n, v] of packed) { head += `${n} ${body.length} `; body += `${v} `; }
  put(size, [`<</Type/ObjStm/N ${packed.length}/First ${head.length}/Filter/FlateDecode>>`, zlib.deflateSync(L1(head + body))]);
  const table2 = Buffer.alloc((size + 2) * 5), start = at; places.set(size + 1, at); for (const [n, off] of places) { table2[n * 5] = 1; table2.writeUIntBE(off, n * 5 + 1, 3); }
  packed.forEach(([n], i) => { table2[n * 5] = 2; table2.writeUIntBE(size, n * 5 + 1, 3); table2[n * 5 + 4] = i; });
  const lines = []; for (let i = 0, was = Buffer.alloc(5); i < table2.length; i += 5) { const now = table2.subarray(i, i + 5); lines.push(Buffer.from([2]), Buffer.from(now.map((v, k) => (v - was[k]) & 255))); was = now; } // PNG "up" predictor, which every exporter uses
  put(size + 1, [`<</Type/XRef/Size ${size + 2}/W [1 3 1]/Filter/FlateDecode/DecodeParms <</Predictor 12/Columns 5>> ${end}>>`, zlib.deflateSync(Buffer.concat(lines))]);
  if (table === 'stream') { push(`startxref\n${start}\n%%EOF\n`); return Buffer.concat(parts); }
  const old = at; push(`xref\n0 1\n0000000000 65535 f \n${rows(list.map(([n]) => n))}trailer\n<</Size ${size + 2} ${end}${table === 'hybrid1' ? ` /XRefStm ${start}` : ''}>>\nstartxref\n${old}\n%%EOF\n`); if (table === 'hybrid1') return Buffer.concat(parts);
  const last = at; push(`xref\n0 0\ntrailer\n<</Size ${size + 2} ${end} /Prev ${old}/XRefStm ${start}>>\nstartxref\n${last}\n%%EOF\n`); return Buffer.concat(parts); // as office programs write it: the old table calls the packed objects free
}
const hex16 = (s) => `<FEFF${Buffer.from(s, 'utf16le').swap16().toString('hex')}>`;
const FONT = { 90: '<</Type/Font/Subtype/TrueType/BaseFont/ABCDEF+Hull/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 32/Widths [250]/FontDescriptor 91 0 R>>', 91: '<</Type/FontDescriptor/FontName/ABCDEF+Hull/Flags 32/MissingWidth 500/FontFile2 92 0 R>>', 92: ['<<>>', Buffer.alloc(40)] };
const picture = (w, h, space = 'DeviceGray') => [`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/BitsPerComponent 8/ColorSpace/${space}/Filter/FlateDecode>>`, zlib.deflateSync(Buffer.alloc(w * h * ({ DeviceGray: 1, DeviceRGB: 3, DeviceCMYK: 4 })[space], 90))];

/** A clean file for screens and screen readers: heading, words, link, picture, table, folio marked as decoration. */
const SAY = 'Kestle sails at 06:40 when the wind is under 28 knots, and says so by 05:30.';
const screen = (change = () => {}, options) => {
  const o = { ...FONT,
    1: '<</Type/Catalog/Pages 2 0 R/Lang (en-GB)/ViewerPreferences <</DisplayDocTitle true>>/MarkInfo <</Marked true>>/StructTreeRoot 10 0 R>>', 2: '<</Type/Pages/Kids [3 0 R]/Count 1>>',
    3: '<</Type/Page/Parent 2 0 R/MediaBox [0 0 595.28 841.89]/Resources <</Font <</F 90 0 R>>/XObject <</I 5 0 R>>>>/Contents 4 0 R/Annots [6 0 R]/Tabs/S/StructParents 0>>',
    4: ['<<>>', L1(`/H1 <</MCID 0>> BDC BT /F 28 Tf 72 740 Td (Winter timetable) Tj ET EMC
/P <</MCID 1>> BDC BT /F 11 Tf 72 700 Td (${SAY}) Tj 0 -16 Td (${SAY}) Tj 0 -16 Td (${SAY}) Tj 0 -16 Td (${SAY}) Tj ET EMC
/Link <</MCID 2>> BDC BT /F 11 Tf 72 620 Td (Boats from Holm) Tj ET EMC
/Figure <</MCID 3>> BDC q 200 0 0 100 72 480 cm /I Do Q EMC
/H2 <</MCID 9>> BDC BT /F 18 Tf 72 440 Td (Weekdays) Tj ET EMC
/TH <</MCID 4>> BDC BT /F 11 Tf 72 400 Td (Leaves) Tj ET EMC /TH <</MCID 5>> BDC BT /F 11 Tf 172 400 Td (Arrives) Tj ET EMC
/TD <</MCID 6>> BDC BT /F 11 Tf 72 380 Td (06:40) Tj ET EMC /TD <</MCID 7>> BDC BT /F 11 Tf 172 380 Td (07:20) Tj ET EMC
/Artifact BMC BT /F 11 Tf 72 40 Td (1) Tj ET EMC`)],
    5: picture(600, 300), 6: '<</Type/Annot/Subtype/Link/Rect [72 616 160 632]/Contents (Boats from Holm, kestle.example)/A <</S/URI/URI (https://kestle.example/holm)>>/StructParent 1>>', 7: `<</Title (Winter timetable)/Producer (Hand)>>`,
    10: '<</Type/StructTreeRoot/K 11 0 R>>', 11: '<</S/Document/P 10 0 R/K [12 0 R 13 0 R 14 0 R 15 0 R 19 0 R 16 0 R]>>', 12: '<</S/H1/P 11 0 R/Pg 3 0 R/K 0>>', 13: '<</S/P/P 11 0 R/Pg 3 0 R/K [1]>>',
    14: '<</S/Link/P 11 0 R/Pg 3 0 R/K [2 <</Type/OBJR/Obj 6 0 R/Pg 3 0 R>>]>>', 15: '<</S/Figure/P 11 0 R/Pg 3 0 R/K 3/Alt (The slip at Holm at low water)>>', 16: '<</S/Table/P 11 0 R/Pg 3 0 R/K [17 0 R 18 0 R]>>', 17: '<</S/TR/P 16 0 R/Pg 3 0 R/K [<</S/TH/K 4>> <</S/TH/K 5>>]>>', 18: '<</S/TR/P 16 0 R/Pg 3 0 R/K [<</S/TD/K 6>> <</S/TD/K 7>>]>>', 19: '<</S/H2/P 11 0 R/Pg 3 0 R/K 9>>' };
  change(o); return write(o, { info: 7, ...options });
};
/** A clean file for the press: A5 with 3 mm bleed, four inks, black text, a picture at 300 ppi, an output intent. */
const BLEED = 'TrimBox [8.504 8.504 428.032 603.78]/BleedBox [0 0 436.536 612.284]';
const press = (change = () => {}) => {
  const o = { ...FONT, 1: '<</Type/Catalog/Pages 2 0 R/OutputIntents [<</Type/OutputIntent/S/GTS_PDFX/OutputConditionIdentifier (House)/DestOutputProfile 9 0 R>>]>>', 2: '<</Type/Pages/Kids [3 0 R]/Count 1>>', 9: ['<</N 4>>', Buffer.alloc(200)],
    3: `<</Type/Page/Parent 2 0 R/MediaBox [0 0 436.536 612.284]/${BLEED}/Resources <</Font <</F 90 0 R>>/XObject <</I 5 0 R>>>>/Contents 4 0 R>>`,
    4: ['<<>>', L1(`0.3 0 0.2 0 k 0 0 436.536 612.284 re f
0 0 0 1 k BT /F 24 Tf 40 540 Td (The first boat) Tj /F 10 Tf 0 -30 Td (${SAY.slice(0, 40)}) Tj ET
0 0 0 1 K 0.5 w 40 500 m 390 500 l S
q 144 0 0 72 40 380 cm /I Do Q`)], 5: picture(600, 300, 'DeviceCMYK') };
  change(o); return write(o);
};
const ids = (pdf, ...uses) => checkPDF(readPDF(pdf), { uses }).map((x) => x.id), swap = (n, a, b) => (o) => { const was = Array.isArray(o[n]) ? o[n][1].toString('latin1') : o[n]; assert.ok(was.includes(a), `object ${n} holds ${a}`); o[n] = Array.isArray(o[n]) ? [o[n][0], L1(was.replace(a, b))] : was.replace(a, b); };

/* ── Clean files are quiet, planted faults are found ───────────────────────────────────────────── */

test('a clean file for screen and access gives no finding at all', () => { const f = readPDF(screen()); assert.deepEqual(checkPDF(f, { uses: ['screen', 'access'] }), []); assert.deepEqual(guessUse(f), ['screen', 'access']); });
test('a clean file for the press gives no finding at all, and is known as one', () => { const f = readPDF(press()); assert.deepEqual(checkPDF(f, { uses: ['print'] }), []); assert.ok(guessUse(f).includes('print')); });

const many = (n) => (o) => { o[2] = `<</Type/Pages/Kids [3 0 R ${Array.from({ length: n - 1 }, (_, i) => `${100 + i} 0 R`).join(' ')}]/Count ${n}>>`; for (let i = 0; i < n - 1; i++) o[100 + i] = '<</Type/Page/Parent 2 0 R/MediaBox [0 0 595.28 841.89]/Resources <</Font <</F 90 0 R>>>>/Contents 99 0 R/StructParents 0>>'; o[99] = ['<<>>', L1('/Artifact BMC BT /F 11 Tf 72 400 Td (Holm) Tj ET EMC')]; };
const FAULTS = [ // what is wrong, how it is planted, where it must be found, how bad: and nothing else may be said
  ['no title', swap(7, '/Title (Winter timetable)', ''), 'access', 'title', 'stop'],
  ['a file name for a title', swap(7, 'Winter timetable', 'final_v3.docx'), 'screen', 'title-name', 'fix'],
  ['a title the window hides', swap(1, 'DisplayDocTitle true', 'DisplayDocTitle false'), 'screen', 'title-hidden', 'fix'],
  ['no language', swap(1, '/Lang (en-GB)', ''), 'access', 'language', 'stop'],
  ['tags that are not declared', swap(1, 'Marked true', 'Marked false'), 'access', 'untagged', 'stop'],
  ['a picture without a description', swap(15, '/Alt (The slip at Holm at low water)', ''), 'access', 'alt', 'stop'],
  ['a description that is a file name', swap(15, 'The slip at Holm at low water', 'IMG_2041.jpg'), 'access', 'alt-weak', 'fix'],
  ['a level of heading left out', swap(19, '/S/H2', '/S/H4'), 'access', 'heading-skip', 'fix'],
  ['a table without header cells', (o) => { o[17] = o[17].replaceAll('/TH', '/TD'); }, 'access', 'table-heads', 'fix'],
  ['words outside the tags', swap(4, '/Artifact BMC BT /F 11 Tf 72 40 Td (1) Tj ET EMC', 'BT /F 11 Tf 72 40 Td (Page 1) Tj ET'), 'access', 'loose-text', 'fix'],
  ['a form field without a spoken name', (o) => { o[8] = '<</Type/Annot/Subtype/Widget/FT/Tx/T (box1)/Rect [72 300 200 320]>>'; swap(3, '[6 0 R]', '[6 0 R 8 0 R]')(o); swap(1, '/Lang', '/AcroForm <</Fields [8 0 R]>>/Lang')(o); }, 'access', 'field-name', 'stop'],
  ['a link that says "click here"', swap(4, '(Boats from Holm)', '(Click here)'), 'screen', 'link-vague', 'fix'],
  ['a link to the maker’s own disk', swap(6, 'https://kestle.example/holm', 'file:///C:/work/holm.html'), 'screen', 'link-local', 'stop'],
  ['words set too small for a screen', (o) => { o[4] = [o[4][0], L1(o[4][1].toString('latin1').replaceAll('/F 11 Tf', '/F 7 Tf'))]; }, 'screen', 'small-text', 'fix'],
  ['25 pages and no bookmarks', many(25), 'screen', 'bookmarks', 'fix'],
  ['a font that is not in the file', swap(91, '/FontFile2 92 0 R', ''), 'screen', 'fonts', 'fix'],
  ['a trim box outside the page', swap(3, '[8.504 8.504 428.032 603.78]', '[8.504 8.504 460 603.78]'), 'print', 'trim-box', 'stop'],
  ['colour that stops at the cut', swap(4, '0 0 436.536 612.284 re', '8.504 0 419.528 612.284 re'), 'print', 'bleed', 'stop'],
  ['a picture at 72 ppi', (o) => { o[5] = picture(144, 72, 'DeviceCMYK'); }, 'print', 'ppi', 'stop'],
  ['one RGB colour in a CMYK job', swap(4, '0 0 0 1 K', '0 0 0 RG'), 'print', 'rgb-in-cmyk', 'fix'],
  ['a line of 0.1 pt', swap(4, '0.5 w', '0.1 w'), 'print', 'hairline', 'fix'],
  ['a dark ground of 390% ink', swap(4, '0.3 0 0.2 0 k', '1 1 1 0.9 k'), 'print', 'ink', 'fix'],
  ['small text in four inks', swap(4, '0 0 0 1 k BT', '0.7 0.6 0.6 1 k BT'), 'print', 'mixed-black', 'fix'],
  ['words 1 mm from the cut', swap(4, 'BT /F 24 Tf 40 540', 'BT /F 24 Tf 11.4 540'), 'print', 'too-near-cut', 'fix'],
  ['no output intent', (o) => { o[1] = '<</Type/Catalog/Pages 2 0 R>>'; }, 'print', 'output-intent', 'note'],
];
test(`${FAULTS.length} planted faults are each found, with how bad they are, and nothing else is reported`, () => {
  for (const [name, plant, use, id, harm] of FAULTS) {
    const found = checkPDF(readPDF((use === 'print' ? press : screen)(plant)), { uses: [use] }); assert.deepEqual(found.map((x) => `${x.harm} ${x.id}`), [`${harm} ${id}`], name);
    const [x] = found; assert.ok(x.said.length < 220 && x.fix.length > 10 && /^(certain|likely|maybe)$/.test(x.sure), name); assert.doesNotMatch(x.said + x.fix, /undefined|NaN|null/, name);
  }
});
test('the worst comes first, with its page; the words "conforms" and "PDF/UA" are never said', () => {
  const pdf = screen((o) => { swap(15, '/Alt (The slip at Holm at low water)', '')(o); swap(19, '/S/H2', '/S/H4')(o); }), facts = readPDF(pdf), findings = checkPDF(facts, { uses: ['access'] }), text = report({ file: 'a.pdf', uses: ['access'], facts, findings });
  assert.deepEqual(findings.map((x) => x.id), ['alt', 'heading-skip']); assert.equal(findings[0].page, 1); assert.match(text, /^STOPPED .*\n {2}stop {2}p 1 .*\n {2}fix {3}p 1 /); assert.doesNotMatch(text, /PDF\/UA|conform/i);
  const f = readPDF(screen()); assert.match(report({ file: 'a.pdf', uses: ['access'], facts: f, findings: [] }), /^PASSES OUR CHECKS[\s\S]*No validator has run/);
});
test('a false claim to a standard is found, and only when a fault stops the file', () => {
  const claim = (o) => { o[8] = ['<</Type/Metadata/Subtype/XML>>', L1('<x:xmpmeta><rdf:RDF><rdf:Description><pdfuaid:part>1</pdfuaid:part></rdf:Description></rdf:RDF></x:xmpmeta>')]; swap(1, '/Lang', '/Metadata 8 0 R/Lang')(o); };
  assert.deepEqual(ids(screen(claim), 'access'), []); assert.ok(ids(screen((o) => { claim(o); swap(15, '/Alt (The slip at Holm at low water)', '')(o); }), 'access').includes('claim'));
});

/* ── The same file, stored in every way ────────────────────────────────────────────────────────── */

const facts = (pdf) => { const { how, bytes, version, producer, ...rest } = readPDF(pdf); return JSON.stringify(rest, (k, v) => (k === 'num' ? undefined : v)); };
test('object streams, cross-reference streams, hybrid and linearised files read the same as a plain one', () => {
  const base = facts(screen()); for (const [table, sign] of [['stream', 'packed'], ['hybrid', 'hybrid'], ['hybrid1', 'hybrid'], ['linear', 'linearised']]) { const pdf = screen(undefined, { table }), f = readPDF(pdf); assert.equal(f.how.repaired, null, `${table}: ${f.how.repaired}`); assert.ok(f.how[sign], `${table} is known as ${sign}`); assert.equal(facts(pdf), base, table); }
});
test('titles in hex, UTF-16, UTF-8, escapes and octal are all read', () => {
  const title = (t) => readPDF(screen(swap(7, '(Winter timetable)', t))).title;
  assert.equal(title(hex16('Winter – குளிர்காலம் 🛳')), 'Winter – குளிர்காலம் 🛳'); assert.equal(title('<57 69 6E 7>'), 'Winp', 'an odd digit counts as followed by 0'); assert.equal(title('(a \\(b\\) \\101\\102 (c)\\\n d)'), 'a (b) AB (c) d');
  assert.equal(textOf(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('Ferry à quai')])), 'Ferry à quai'); assert.equal(textOf(Buffer.from([0x80, 0x20, 0x85])), '• –', 'the old PDF alphabet has its own bullet and dash');
});
test('text in hex and by glyph number is read through its map; without a map it is reported', () => {
  const wide = (map) => (o) => { o[90] = `<</Type/Font/Subtype/Type0/BaseFont/ABCDEF+Hull/Encoding/Identity-H/DescendantFonts [93 0 R]${map ? '/ToUnicode 94 0 R' : ''}>>`; o[93] = '<</Type/Font/Subtype/CIDFontType2/BaseFont/ABCDEF+Hull/DW 500/FontDescriptor 91 0 R>>'; o[94] = ['<<>>', L1('1 beginbfrange <0001> <001A> <0041> endbfrange 1 beginbfchar <0020> <0020> endbfchar')]; o[4] = ['<<>>', L1('/H1 <</MCID 0>> BDC BT /F 28 Tf 72 740 Td [<0008000F> -20 <000C000D>] TJ ET EMC')]; };
  assert.equal(readPDF(screen(wide(true))).heads[0].text, 'HOLM'); assert.ok(ids(screen(wide(false)), 'access').includes('no-text-map'));
});
test('a rotated page is measured as it is seen; UserUnit makes it larger', () => {
  const f = readPDF(press(swap(3, '/Contents', '/Rotate 90/Contents'))), p = f.pages[0]; assert.deepEqual(p.trim.map(Math.round), [210, 148]); assert.deepEqual(checkPDF(f, { uses: ['print'] }), []);
  const big = readPDF(screen(swap(3, '/Contents', '/UserUnit 2/Contents'))); assert.deepEqual(big.pages[0].media.map(Math.round), [420, 594]); assert.equal(big.pictures[0].ppi, 108);
});
test('boxes and resources handed down from the page tree count, and boxes written backwards are turned round', () => {
  const f = readPDF(press((o) => { o[3] = '<</Type/Page/Parent 2 0 R/TrimBox [428.032 603.78 8.504 8.504]/Contents 4 0 R>>'; o[2] = '<</Type/Pages/Kids [3 0 R]/Count 1/MediaBox [0 0 436.536 612.284]/Resources <</Font <</F 90 0 R>>/XObject <</I 5 0 R>>>>>>'; }));
  assert.deepEqual(f.pages[0].trim.map(Math.round), [148, 210]); assert.deepEqual(checkPDF(f, { uses: ['print'] }), []);
});
test('the newest copy of an object wins, and one taken out is gone, as in a file that was edited and saved', () => {
  const was = screen(), start = /startxref\s+(\d+)/.exec(was.toString('latin1'))[1], at = was.length, more = '7 0 obj\n<</Title (Spring timetable)>>\nendobj\n', pdf = Buffer.concat([was, L1(`${more}xref\n7 1\n${pad(at)} 00000 n \ntrailer\n<</Size 93/Root 1 0 R/Info 7 0 R/Prev ${start}>>\nstartxref\n${at + more.length}\n%%EOF\n`)]);
  const f = readPDF(pdf); assert.equal(f.title, 'Spring timetable'); assert.equal(f.how.updates, 2); assert.equal(f.how.repaired, null);
  const gone = readPDF(Buffer.concat([was, L1(`xref\n6 1\n0000000000 00001 f \ntrailer\n<</Size 93/Root 1 0 R/Info 7 0 R/Prev ${start}>>\nstartxref\n${at}\n%%EOF\n`)])); assert.equal(gone.links.list.length, 0, 'an object taken out later is gone'); assert.equal(gone.how.repaired, null);
});
test('content in ASCII85, hex and run lengths is unpacked', () => {
  const text = o4().toString('latin1'), hexed = `${Buffer.from(text, 'latin1').toString('hex')}>`, run = Buffer.concat([...Array(Math.ceil(text.length / 128)).keys()].map((i) => { const s = L1(text.slice(i * 128, i * 128 + 128)); return Buffer.concat([Buffer.from([s.length - 1]), s]); }).concat(Buffer.from([128])));
  for (const [filter, bytes] of [['ASCIIHexDecode', L1(hexed)], ['RunLengthDecode', run], ['ASCII85Decode', L1(a85(L1(text)))]]) assert.equal(facts(screen((o) => { o[4] = [`<</Filter/${filter}>>`, bytes]; })), facts(screen()), filter);
});
function o4() { let v; screen((o) => { v = o[4][1]; }); return v; }
function a85(b) { let s = ''; for (let i = 0; i < b.length; i += 4) { const c = Buffer.alloc(4), n = b.copy(c, 0, i, i + 4); let v = c.readUInt32BE(0), t = ''; for (let k = 0; k < 5; k++) { t = String.fromCharCode(33 + (v % 85)) + t; v = Math.floor(v / 85); } s += n === 4 && t === '!!!!!' ? 'z' : t.slice(0, n + 1); } return `${s}~>`; }

/* ── Files that cannot be read, or only just ───────────────────────────────────────────────────── */

test('what is not a PDF, is empty, locked or cut short gets one plain line, never a stack trace', () => {
  assert.match(plain(() => readPDF(Buffer.alloc(0))), /empty/); assert.match(plain(() => readPDF(L1('<!doctype html><p>hello'))), /Not a PDF/); assert.match(plain(() => readPDF(screen().subarray(0, 60))), /no pages|cut short/);
  assert.match(plain(() => readPDF(screen((o) => { o[8] = '<</Filter/Standard/V 5/R 6>>'; }, { extra: '/Encrypt 8 0 R' }))), /password|encrypted|locked/i);
});
test('a damaged table is read round, and said; mending such a file is refused', () => {
  const bent = Buffer.from(screen()), i = bent.lastIndexOf('startxref'); bent.write('startxref\n99', i, 'latin1'); const f = readPDF(bent); assert.ok(f.how.repaired); assert.equal(f.title, 'Winter timetable'); assert.equal(f.heads.length, 2);
  assert.deepEqual(ids(bent, 'access'), ['damaged']); assert.match(plain(() => mendPDF(bent, { title: 'x' })), /damaged/);
  const lead = readPDF(screen(undefined, { before: 'HTTP/1.1 200 OK\r\n\r\n' })); assert.equal(lead.title, 'Winter timetable', 'stray bytes before the file');
});
test('circles in the page tree, the tag tree, forms and the table of tables come to an end', () => {
  assert.equal(readPDF(screen(swap(2, '[3 0 R]', '[3 0 R 2 0 R]'))).pages.length, 1); readPDF(screen(swap(13, '/K [1]', '/K [1 11 0 R]')));
  readPDF(screen((o) => { o[5] = ['<</Type/XObject/Subtype/Form/BBox [0 0 1 1]/Resources <</XObject <</I 5 0 R>>>>>>', L1('/I Do')]; })); const s = screen(undefined, { extra: '/Prev 00000' }), start = /startxref\s+(\d+)/.exec(s.toString('latin1'))[1]; assert.equal(readPDF(Buffer.from(s.toString('latin1').replace('/Prev 00000', `/Prev ${start.padStart(5, '0')}`), 'latin1')).title, 'Winter timetable');
});
test('300 files with bytes knocked out are read or refused in plain words', () => {
  let seed = 11; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; }, bases = [screen(), screen(undefined, { table: 'stream' }), press()]; let refused = 0;
  for (let i = 0; i < 300; i++) { let b = Buffer.from(bases[i % 3]); if (i % 2) b = b.subarray(0, rnd(b.length)); else for (let k = 0; k < 12; k++) b[rnd(b.length)] = rnd(256); for (const go of [() => checkPDF(readPDF(b), { uses: ['screen', 'print', 'access'] }), () => mendPDF(b, { lang: 'en' })]) try { go(); } catch (e) { assert.equal(e.code, 'EPDF', e.stack); refused++; } }
  assert.ok(refused > 50, 'the damage was real');
});
test('an empty page is a stop when it is all there is, and a fix when it trails', () => {
  assert.deepEqual(ids(screen((o) => { o[4] = ['<<>>', L1('')]; o[10] = o[11] = null; swap(1, '/StructTreeRoot 10 0 R', '')(o); swap(3, '/Annots [6 0 R]', '')(o); }), 'screen'), ['blank-page']);
  const f = checkPDF(readPDF(screen((o) => { many(2)(o); o[99] = ['<<>>', L1('')]; })), { uses: ['screen'] }); assert.deepEqual(f.map((x) => `${x.harm} ${x.id} ${x.page}`), ['fix blank-page 2']);
});

/* ── Mending ───────────────────────────────────────────────────────────────────────────────────── */

const poor = (o) => { swap(7, '/Title (Winter timetable)', '')(o); swap(1, '/Lang (en-GB)/ViewerPreferences <</DisplayDocTitle true>>', '')(o); swap(6, '/Contents (Boats from Holm, kestle.example)', '')(o); swap(3, '/Tabs/S', '')(o); };
test('mending clears title, language, link and tab faults in every kind of file, and leaves each old byte alone', () => {
  for (const table of ['classic', 'stream', 'hybrid', 'linear']) {
    const was = screen(poor, { table }); assert.deepEqual(ids(was, 'access'), ['title', 'language', 'tab-order', 'link-description']);
    const { pdf, done, left } = mendPDF(was, { lang: 'en-GB' }), f = readPDF(pdf); assert.ok(pdf.subarray(0, was.length).equals(was), table); assert.equal(f.how.repaired, null); assert.deepEqual(ids(pdf, 'screen', 'access'), [], table);
    assert.equal(f.title, 'Winter timetable', 'taken from the first heading'); assert.match(f.links.list[0].says, /^Boats from Holm, kestle\.example/); assert.ok(done.length >= 5); assert.deepEqual(left, table === 'linear' ? left.filter((x) => /fast opening/.test(x)) : []);
    const again = mendPDF(pdf); assert.deepEqual(again.done, []); assert.ok(again.pdf.equals(pdf), 'a second run changes nothing');
  }
});
test('a title in any script goes in and comes back; a language is asked for, never guessed', () => {
  const r = mendPDF(screen(poor), { title: 'குளிர்கால அட்டவணை (2027) – Holm' }); assert.equal(readPDF(r.pdf).title, 'குளிர்கால அட்டவணை (2027) – Holm'); assert.ok(r.left.some((x) => /language/i.test(x)));
});
test('bookmarks are made from the headings, one inside the other', () => {
  const pdf = mendPDF(screen(), { outline: true }).pdf, f = openPDF(pdf), top = f.get(f.root.Outlines), one = f.get(top.First), two = f.get(one.First); assert.equal(textOf(one.Title), 'Winter timetable'); assert.equal(textOf(two.Title), 'Weekdays'); assert.equal(one.Count, -1); assert.equal(two.Parent.num, top.First.num); assert.equal(two.Dest[0].num, 3);
});
test('trim and bleed boxes go round the middle of the page, and a page too small is refused', () => {
  const bare = press((o) => { swap(3, `/${BLEED}`, '')(o); }); assert.deepEqual(ids(bare, 'print'), ['bleed']); const r = mendPDF(bare, { trim: [148, 210] }); assert.deepEqual(ids(r.pdf, 'print'), []); assert.deepEqual(readPDF(r.pdf).pages[0].trim.map(Math.round), [148, 210]);
  assert.throws(() => mendPDF(bare, { trim: [210, 297] }), (e) => e.code === 'EUSAGE' && /smaller than the trim/.test(e.message));
  assert.deepEqual(readPDF(mendPDF(press((o) => { swap(3, `/${BLEED}`, '/Rotate 90')(o); }), { trim: [210, 148] }).pdf).pages[0].trim.map(Math.round), [210, 148], 'a rotated page');
});
test('a signed file is not touched', () => { assert.match(plain(() => mendPDF(screen((o) => { o[8] = '<</FT/Sig/T (s)/V <</Type/Sig/Filter/Adobe.PPKLite/ByteRange [0 1 2 3]/Contents <00>>>/Subtype/Widget/Rect [0 0 0 0]>>'; swap(1, '/Lang', '/AcroForm <</SigFlags 3/Fields [8 0 R]>>/Lang')(o); }), { title: 'New' })), /signed/); });
test('decoration marks go round what has none, and round nothing else', () => {
  const run = (s, skip) => decorate(L1(s), skip).bytes.toString('latin1').replace(/\s+/g, ' ').trim();
  assert.equal(run('q 0 0 9 9 re f Q'), 'q /Artifact BMC 0 0 9 9 re f EMC Q'); assert.equal(run('/P <</MCID 0>> BDC BT (a) Tj ET EMC'), '/P <</MCID 0>> BDC BT (a) Tj ET EMC');
  assert.equal(run('BT /F 9 Tf (ET f) Tj ET'), '/Artifact BMC BT /F 9 Tf (ET f) Tj ET EMC', 'words inside a string are not orders'); assert.equal(run('0 0 9 9 re W n'), '0 0 9 9 re W n', 'a clip is not a drawing'); assert.equal(run('/A Do /B Do', (n) => n === 'B'), '/Artifact BMC /A Do EMC /B Do');
});

/* ── Command line ──────────────────────────────────────────────────────────────────────────────── */

test('sizes: names, millimetres and inches; nonsense is refused', () => { assert.deepEqual(parseSize('a4'), [210, 297]); assert.deepEqual(parseSize('85x55'), [85, 55]); assert.deepEqual(parseSize('8.5 x 11 in').map(Math.round), [216, 279]); for (const bad of ['big', '5x5', '99999x20', '']) assert.throws(() => parseSize(bad), { code: 'EUSAGE' }); });
const folder = mkdtempSync(join(tmpdir(), 'sn pdf ü ')), at = (n) => join(folder, n), sn = (...args) => { const r = spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' }); assert.doesNotMatch(r.stderr, /\n\s+at /, 'no stack trace'); return r; };
try {
  test('exit codes, --json, --force and paths with spaces and accents', () => {
    writeFileSync(at('good.pdf'), screen()); writeFileSync(at('poor.pdf'), screen(poor)); writeFileSync(at('no.pdf'), 'hello');
    const help = sn(); assert.equal(help.status, 2); assert.match(help.stdout, /sn pdf|pdf\.mjs check/); assert.equal(sn('check', at('good.pdf')).status, 0); const bad = sn('check', at('poor.pdf'), '--json'); assert.equal(bad.status, 1); assert.equal(JSON.parse(bad.stdout).passes, false);
    assert.equal(sn('check', at('no.pdf')).status, 2); assert.match(sn('check', at('none.pdf')).stderr, /^No such file/); assert.match(sn('check', at('good.pdf'), '--for', 'web').stderr, /screen, print or access/); assert.match(sn('check', at('good.pdf'), '--colour').stderr, /no option --colour/);
    assert.equal(sn('mend', at('poor.pdf'), at('new.pdf'), '--lang', 'en-GB').status, 0); const twice = sn('mend', at('poor.pdf'), at('new.pdf')); assert.equal(twice.status, 2); assert.match(twice.stderr, /--force/); assert.match(sn('mend', at('poor.pdf'), at('poor.pdf'), '--force').stderr, /new file/); assert.ok(readFileSync(at('poor.pdf')).equals(screen(poor)));
  });

  /* ── With a browser ──────────────────────────────────────────────────────────────────────────── */
  const browser = findBrowser(); if (!browser) console.log('  skip  four printing tests: no Chrome, Edge, Chromium or Brave on this machine');
  else {
    mkdirSync(at('a page')); writeFileSync(join(at('a page'), 'p.html'), '<!doctype html><html lang="en-GB"><style>@page{size:A5;@bottom-center{content:counter(page)}}h2{break-before:page}</style><h1>Boats</h1><img src="gone.png" alt="A boat"><a href="#two">Second <span data-page>9</span></a><h2>One</h2><p>Holm.</p><h2 id="two">Two</h2><p>Skerra.</p></html>');
    const r = await printPDF(join(at('a page'), 'p.html')), f = readPDF(r.pdf); assert.equal(f.title, 'Boats'); assert.equal(f.lang, 'en-GB'); assert.deepEqual(f.pages.map((p) => p.trim.map(Math.round)), [[148, 210], [148, 210], [148, 210]]); assert.equal(f.links.list[0].text, 'Second 3'); assert.ok(r.notes.some((x) => /did not load: “gone\.png”/.test(x))); ok('a page prints with its title, language and size; a wrong page number is put right; a lost picture is named');
    const m = mendPDF(r.pdf, { outline: true }); assert.ok(readPDF(r.pdf).pages.some((p) => p.loose.chars)); assert.ok(readPDF(m.pdf).pages.every((p) => !p.loose.chars && !p.loose.art)); assert.deepEqual(readPDF(m.pdf).heads.map((h) => h.text), ['Boats', 'One', 'Two']); ok('its page numbers end up marked as decoration and its headings as they were');
    for (const [name, pages] of [['invoice', 1], ['long-report', 8]]) {
      const p = await printPDF(fileURLToPath(new URL(`${name}.html`, TEMPLATES))), done = mendPDF(p.pdf, { outline: p.outline }).pdf, facts = readPDF(done), hurt = checkPDF(facts, { uses: ['screen', 'access'] }).filter((x) => x.harm !== 'note');
      assert.deepEqual(hurt, [], name); assert.equal(facts.pages.length, pages, name); assert.deepEqual(p.notes, [], name);
      if (name === 'long-report') { for (const l of facts.links.list.filter((x) => / \d+$/.test(x.text))) assert.equal(Number(/\d+$/.exec(l.text)[0]), l.to, l.text); const big = facts.tables[0]; assert.equal(big.rows, 35, '20 weekday boats, 12 on Saturday, two day names and the header, tagged once although it is drawn on two pages'); }
      ok(`the ${name} template prints on ${pages} ${pages === 1 ? 'page' : 'pages'} and passes our checks`);
    }
  }
} finally { rmSync(folder, { recursive: true, force: true }); assert.ok(!existsSync(folder)); }

console.log(`\n${passed} passed`);
