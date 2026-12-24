// Run: node tests/office.test.mjs  brand/zip.mjs and brand/office.mjs: hostile ZIP files, sound packages, and what is on the theme
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { crc32, openZip, partName, unzip, zip } from '../skills/second-nature/scripts/brand/zip.mjs';
import { png } from '../skills/second-nature/scripts/logo/draw.mjs';
import { SLOTS, checkPairs, docx, layouts, pptx, readOffice, scan, settle, told, writeOffice } from '../skills/second-nature/scripts/brand/office.mjs';

const TOOL = fileURLToPath(new URL('../skills/second-nature/scripts/brand/office.mjs', import.meta.url));
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const refuses = (fn, says, code) => assert.throws(fn, (e) => { assert.match(e.message, says); if (code) assert.equal(e.code, code); assert.ok(!/\n/.test(e.message), 'one plain line'); return true; });

/** A ZIP written header by header, so that any fact in it can be a lie. */
function forged(entries, { count, comment = '' } = {}) {
  const out = [], list = []; let at = 0;
  for (const { name, data = '', method = 8, flags = 0, says = {}, localName = name, after = false, wide = false, at: place } of entries) {
    const body = Buffer.from(data), kept = method === 8 ? zlib.deflateRawSync(body) : body, sum = says.sum ?? crc32(body), size = says.size ?? body.length, packed = says.packed ?? kept.length, label = Buffer.from(name), own = Buffer.from(localName);
    const head = Buffer.alloc(30); head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(flags | (after ? 8 : 0), 6); head.writeUInt16LE(method, 8); if (!after) { head.writeUInt32LE(sum, 14); head.writeUInt32LE(packed, 18); head.writeUInt32LE(size, 22); } head.writeUInt16LE(own.length, 26);
    const tail = after ? Buffer.alloc(16) : Buffer.alloc(0); if (after) { tail.writeUInt32LE(0x08074b50, 0); tail.writeUInt32LE(sum, 4); tail.writeUInt32LE(packed, 8); tail.writeUInt32LE(size, 12); }
    const extra = wide ? Buffer.alloc(20) : Buffer.alloc(0); if (wide) { extra.writeUInt16LE(1, 0); extra.writeUInt16LE(16, 2); extra.writeBigUInt64LE(BigInt(size), 4); extra.writeBigUInt64LE(BigInt(packed), 12); }
    const entry = Buffer.alloc(46); entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(20, 6); entry.writeUInt16LE(flags | (after ? 8 : 0), 8); entry.writeUInt16LE(method, 10); entry.writeUInt32LE(sum, 16); entry.writeUInt32LE(wide ? 0xffffffff : packed, 20); entry.writeUInt32LE(wide ? 0xffffffff : size, 24); entry.writeUInt16LE(label.length, 28); entry.writeUInt16LE(extra.length, 30); entry.writeUInt32LE(place ?? at, 42);
    out.push(head, own, kept, tail); list.push(entry, label, extra); at += 30 + own.length + kept.length + tail.length;
  }
  const size = list.reduce((n, b) => n + b.length, 0), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(count ?? entries.length, 8); end.writeUInt16LE(count ?? entries.length, 10); end.writeUInt32LE(size, 12); end.writeUInt32LE(at, 16); end.writeUInt16LE(comment.length, 20);
  return Buffer.concat([...out, ...list, end, Buffer.from(comment)]);
}

/* ── zip.mjs ─────────────────────────────────────────────────────────────── */

test('what goes into a ZIP comes out, byte for byte: empty, tiny, random, and names in other scripts', () => {
  const noise = Buffer.from(Array.from({ length: 5000 }, (_, i) => (i * 7919 + (i >> 3) * 31) & 255));
  const parts = new Map([['empty.txt', ''], ['a/b.xml', '<a/>'], ['ελληνικά/தமிழ்.txt', 'ok'], ['noise.bin', noise], ['long.txt', 'waterline '.repeat(9000)]]), file = zip(parts), back = unzip(file);
  assert.deepEqual([...back.keys()], [...parts.keys()]);
  for (const [n, d] of parts) assert.deepEqual(back.get(n), Buffer.from(d), n);
  assert.ok(file.length < 9000, 'text is packed');
  assert.deepEqual(zip(parts), file, 'the same parts give the same bytes');
});

test('sizes that come after the data, 64-bit sizes and a comment at the end are read', () => {
  for (const o of [{ after: true }, { wide: true }, { method: 0 }]) assert.equal(openZip(forged([{ name: 'x.xml', data: '<x>12</x>', ...o }], { comment: 'made by another program' })).read('x.xml').toString(), '<x>12</x>');
});

test('names that leave the folder are refused, whichever way the slash leans', () => {
  for (const n of ['../x', 'a/../../x', '..\\x', '/etc/x', 'C:\\x', 'c:x', 'a//b', 'a/./b', '', 'a\nb']) { refuses(() => partName(n), /part/i, 'EZIP'); refuses(() => zip([{ name: n, data: '' }]), /part/i, 'EZIP'); }
  refuses(() => openZip(forged([{ name: '../../evil.xml', data: 'x' }])), /outside the file/, 'EZIP');
  assert.equal(partName('ppt\\slides\\s.xml'), 'ppt/slides/s.xml');
});

test('a bomb is refused before anything is unpacked, and a lie about its size while unpacking', () => {
  const zeros = Buffer.alloc(20 * 1024 * 1024); refuses(() => openZip(forged([{ name: 'bomb', data: zeros }])), /times its size/, 'EZIP');
  refuses(() => openZip(forged([{ name: 'a', data: 'x', says: { size: 0xfffffff0 } }])), /limit is/, 'EZIP');
  refuses(() => openZip(forged([{ name: 'a', data: zeros, says: { size: 100 } }])).read('a'), /larger than it says/, 'EZIP');
  refuses(() => openZip(forged([{ name: 'a', data: 'abc', says: { size: 9 } }])).read('a'), /not the size/, 'EZIP');
  refuses(() => openZip(zip([{ name: 'a', data: 'aa' }, { name: 'b', data: 'bb' }]), { total: 3 }), /more than/, 'EZIP');
  refuses(() => openZip(forged([{ name: 'a', data: 'x' }], { count: 60000 })), /60,000 parts/, 'EZIP');
});

test('two parts on the same bytes, a second name, a double part and a wrong sum are refused', () => {
  const one = { name: 'a', data: 'same bytes' }; refuses(() => openZip(forged([one, { ...one, name: 'b', localName: 'a', at: 0 }])), /another name|same bytes/, 'EZIP');
  refuses(() => openZip(forged([{ ...one, localName: 'z' }])), /another name/, 'EZIP');
  refuses(() => openZip(forged([one, { ...one, name: 'A' }])), /Two parts/, 'EZIP');
  refuses(() => zip([one, { ...one, name: 'A' }]), /Two parts/, 'EZIP');
  refuses(() => openZip(forged([{ ...one, says: { sum: 1 } }])).read('a'), /checksum/, 'EZIP');
  refuses(() => openZip(forged([{ ...one, flags: 1 }])), /password/, 'EZIP');
  refuses(() => openZip(forged([{ ...one, method: 14 }])), /packed in a way/, 'EZIP');
  const whole = zip([one]); refuses(() => openZip(whole.subarray(0, whole.length - 30)), /cut off/, 'EZIP'); refuses(() => openZip(Buffer.from('not a zip file at all, only words')), /not a ZIP/, 'EZIP');
});

/* ── scan ────────────────────────────────────────────────────────────────── */

test('the XML walk gives names, attributes and text, whatever prefixes the file uses', () => {
  const seen = []; scan('<?xml version="1.0"?><z:p xmlns:z="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:q="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><!-- c --><z:t q:id="1" id=\'2\'>a &lt; b &#x20AC;</z:t><z:e/></z:p>', { open: (n, a, p) => seen.push([n, a, p.length]), text: (t) => seen.push(t), close: (n) => seen.push(`/${n}`) });
  assert.deepEqual(seen, [['a:p', {}, 0], ['a:t', { 'r:id': '1', id: '2' }, 1], 'a < b €', '/a:t', ['a:e', {}, 1], '/a:e', '/a:p']);
});

test('XML that Office would call corrupted is refused with its line', () => {
  for (const [xml, says] of [['<a>\n<b></a>', /line 2.*closes <b>/], ['<a>', /never closed/], ['<a b="1" b="2"/>', /twice/], ['<a>x & y</a>', /entity/], ['<a>&nbsp;</a>', /entity/], ['<a>&#0;</a>', /entity/], ['<!DOCTYPE a [<!ENTITY x "y">]><a>&x;</a>', /DOCTYPE/], ['<w:a/>', /not declared/], ['<a/><b/>', /second root/], ['<a b=1/>', /broken tag/], ['<a b="<"/>', /broken tag/], ['', /no element/], ['words', /outside/]]) refuses(() => scan(xml), says, 'EXML');
});

/* ── Writing ─────────────────────────────────────────────────────────────── */

const dir = mkdtempSync(join(tmpdir(), 'office test ')), at = (...p) => join(dir, ...p);
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const logo = (top, foot) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"><path fill="${top}" d="M0 0H300V60H0Z"/><path fill="${foot}" d="M0 60H300V100H0Z"/></svg>`;
writeFileSync(at('light.svg'), logo('#10243c', '#8f3524')); writeFileSync(at('dark.svg'), logo('#cfe8df', '#d9694f')); writeFileSync(at('one.svg'), logo('#10243c', '#10243c'));
/** An invented harbour, plainly invented, with every field that the writer reads. */
const HARBOUR = {
  id: 'wexmoor', version: '1.0.0', updated: '2026-05-04', names: [{ en: 'Wexmoor Harbour & Slip' }], owner: { role: 'Harbour office', contact: 'marks@wexmoor.example' },
  idea: { is: 'The gauge does not flatter. Read it first.', proof: 'The depth is posted at 06:15 every day', poles: ['level', 'early'], never: ['stock photos of yachts'] },
  logos: [{ id: 'l', file: 'light.svg', orientation: 'horizontal', background: 'light-bg' }, { id: 'd', file: 'dark.svg', orientation: 'horizontal', background: 'dark-bg' }, { id: 'o', file: 'one.svg', orientation: 'horizontal', background: 'transparent-bg', inks: 1 }],
  colors: { hull: { hex: '#cfe8df' }, stripe: { hex: '#ffffff' }, oxide: { hex: '#8f3524', only: 'under the line' }, ink: { hex: '#10243c' }, lamp: { hex: '#f4c430', only: 'one thing on a page' }, slate: { hex: '#33566b' } },
  themes: { light: { page: 'hull', text: 'ink', quiet: 'slate', brand: 'oxide', on_brand: 'stripe', action: 'ink', on_action: 'stripe', link: 'ink', next: 'lamp', on_next: 'ink' } },
  type: { roles: { display: 'Barlow Condensed', text: 'Barlow' }, fonts: [{ family: 'Barlow Condensed', weights: [600], instead: { office: 'Bahnschrift', Arab: 'Dubai' } }, { family: 'Barlow', weights: [400, 600], instead: { office: 'Segoe UI', Arab: 'Dubai' } }] },
  shape: { corner: 0, line: 2, band: { is: 'the line', fill: 'oxide', stripe: 'stripe' } }, voice: { traits: [{ is: 'exact', not: 'cold', yes: 'Two metres at <the> gate & falling.' }], casing: 'sentence' },
};
const BARE = { name: 'Volt', colors: { a: '#ffd400', b: '#111111' } }, SERIF = { name: 'Tarn', colors: { paper: '#fbf7ef', ink: '#1f2a2e', green: '#0e4d45', flare: '#e56a3d' }, type: { roles: { display: 'Fraunces', text: 'Source Sans 3' }, fonts: [{ family: 'Fraunces', weights: [600], licence: { office: false }, instead: { office: 'Georgia' } }] }, shape: { corner: 14 } };
// Drawing the example pictures takes most of a second, so only the first brand draws them.
const dot = at('dot.png'); writeFileSync(dot, png(new Uint8ClampedArray(16 * 9 * 4).fill(200), 16, 9)); const quick = { base: dir, picture: dot };
const look = settle(HARBOUR, { base: dir }), deck = pptx(look), text = docx(look), deckParts = unzip(deck.bytes), textParts = unzip(text.bytes);
const all = [['deck', deckParts], ['document', textParts], ['bare deck', unzip(pptx(settle(BARE, quick)).bytes)], ['bare document', unzip(docx(settle(BARE, quick)).bytes)], ['serif deck', unzip(pptx(settle(SERIF, quick)).bytes)], ['template', unzip(pptx(look, { template: true }).bytes)], ['Word template', unzip(docx(look, { template: true }).bytes)]];
const isXML = (n) => /\.(xml|rels)$/.test(n);

test('every XML part of every file is well formed', () => { let n = 0; for (const [what, parts] of all) for (const [name, data] of parts) if (isXML(name)) { try { scan(data.toString('utf8')); n++; } catch (e) { assert.fail(`${what}, ${name}: ${e.message}`); } } assert.ok(n > 200, `${n} parts`); });

test('every relationship leads to a part, every id that is used exists, every part has a type and a way to it', () => {
  for (const [what, parts] of all) {
    const ends = new Map(), kinds = new Map(), reached = new Set(['[Content_Types].xml']);
    scan(parts.get('[Content_Types].xml').toString(), { open: (n, a) => { if (n === 'ct:Default') ends.set(a.Extension, a.ContentType); if (n === 'ct:Override') { assert.ok(!kinds.has(a.PartName), 'one type each'); kinds.set(a.PartName.slice(1), a.ContentType); } } });
    for (const n of kinds.keys()) assert.ok(parts.has(n), `${what}: a type for ${n}, which is not there`);
    for (const n of parts.keys()) { assert.ok(kinds.has(n) || ends.has(n.split('.').pop()), `${what}: no type for ${n}`); if (n.endsWith('.xml') && n !== '[Content_Types].xml') assert.ok(kinds.has(n), `${what}: ${n} is only "application/xml"`); }
    const ids = (from) => { const file = from ? from.replace(/([^/]+)$/, '_rels/$1.rels') : '_rels/.rels', out = new Map(); if (parts.has(file)) { reached.add(file); scan(parts.get(file).toString(), { open: (n, a) => { if (n !== 'rel:Relationship') return; assert.ok(!out.has(a.Id)); out.set(a.Id, a.Target); const to = new URL(a.Target, `http://x/${from}`).pathname.slice(1); assert.ok(parts.has(to), `${what}: ${from} points at ${to}, which is not there`); if (!reached.has(to)) { reached.add(to); ids(to); } } }); } if (from && isXML(from)) { const used = new Set(); scan(parts.get(from).toString(), { open: (n, a) => { for (const k of ['r:id', 'r:embed', 'r:link']) if (a[k]) used.add(a[k]); } }); for (const u of used) assert.ok(out.has(u), `${what}: ${from} uses ${u}, which is not related`); } };
    ids(''); assert.deepEqual([...parts.keys()].filter((n) => !reached.has(n)), [], `${what}: nothing left lying about`);
  }
});

test('the parts that Office asks for are there', () => {
  for (const n of ['ppt/presentation.xml', 'ppt/presProps.xml', 'ppt/tableStyles.xml', 'ppt/slideMasters/slideMaster1.xml', 'ppt/theme/theme1.xml', 'docProps/core.xml', 'docProps/app.xml']) assert.ok(deckParts.has(n), n);
  for (const n of ['word/document.xml', 'word/styles.xml', 'word/settings.xml', 'word/numbering.xml', 'word/fontTable.xml', 'word/theme/theme1.xml', 'word/header1.xml', 'word/footer1.xml']) assert.ok(textParts.has(n), n);
  assert.equal([...deckParts.keys()].filter((n) => /slideLayouts\/slideLayout\d+\.xml$/.test(n)).length, 11);
  const types = (p) => p.get('[Content_Types].xml').toString(); assert.match(types(all[5][1]), /presentationml\.template\.main/); assert.match(types(all[6][1]), /wordprocessingml\.template\.main/);
});

test('each example slide fills its layout: a title, every placeholder known to the layout, no id twice', () => {
  const holders = (xml) => { const out = []; let id = 0; const ids = new Set(); scan(xml, { open: (n, a) => { if (n === 'p:cNvPr') { assert.ok(!ids.has(a.id), `id ${a.id} twice`); ids.add(a.id); id = a.id; } if (n === 'p:ph') out.push([a.type || 'obj', a.idx || '0', id].slice(0, 2).join(' ')); } }); return out; };
  const used = new Set();
  for (const [n, data] of deckParts) { const m = /^ppt\/slides\/slide(\d+)\.xml$/.exec(n); if (!m) continue; const rel = deckParts.get(`ppt/slides/_rels/slide${m[1]}.xml.rels`).toString(), layout = /slideLayout\d+\.xml/.exec(rel)[0]; used.add(layout); const own = holders(data.toString()), there = holders(deckParts.get(`ppt/slideLayouts/${layout}`).toString()); assert.ok(own.some((h) => /^(title|ctrTitle) /.test(h)), `${n} has a title`); for (const h of own) assert.ok(there.includes(h), `${n}: ${h} is not on ${layout}: ${there}`); }
  assert.equal(used.size, 11, 'one example for each layout at least');
});

test('nothing outside the themes types a colour or a face in', () => {
  for (const [what, parts] of all) for (const [n, data] of parts) if (/\.xml$/.test(n) && !/\/theme\//.test(n)) { const xml = data.toString(); assert.ok(!/srgbClr|sysClr|prstClr/.test(xml), `${what}, ${n}: a colour`); scan(xml, { open: (e, a) => { if (e === 'a:latin') assert.match(a.typeface, /^\+/, n); if (e === 'w:rFonts') assert.ok(!a['w:ascii'], n); if (e === 'w:color') assert.ok(a['w:themeColor'], n); if (e === 'w:shd' && a['w:fill'] !== 'auto') assert.ok(a['w:themeFill'], n); } }); }
});

test('boxes lie on the slide, whatever the brand', () => {
  for (const brand of [HARBOUR, BARE, SERIF, { ...BARE, name: 'A very long name for a night market that never seems to end' }]) for (const l of layouts(settle(brand, { base: dir }))) for (const p of l.list) { const [x, y, w, h] = p.box; assert.ok(w > 0 && h > 0, `${l.name}, ${p.name}`); assert.ok(x > -20 && y >= 0 && x + w <= 961 && y + h <= 700, `${l.name}, ${p.name}: ${p.box.map(Math.round)}`); }
});

test('no text is under 11 points on a slide', () => { for (const l of layouts(look)) for (const p of l.list) for (const s of p.levels) assert.ok(s.size >= 11, `${l.name}, ${p.name}: ${s.size}`); });

test('the twelve colours follow the jobs in the brand file, and what was made up says so', () => {
  const s = look.slots; assert.deepEqual(Object.keys(s).sort(), Object.keys(SLOTS).sort());
  assert.equal(s.lt1.hex, '#cfe8df'); assert.equal(s.dk1.hex, '#10243c'); assert.equal(s.dk2.hex, '#8f3524'); assert.equal(s.accent6.from, 'slate');
  assert.notEqual(s.accent1.from, 'oxide', 'a colour kept for one place is not the fill of every new shape');
  assert.equal(s.accent2.from, 'lamp', 'buttons are in the text colour, so the one thing to notice is the role with a partner');
  for (const c of Object.values(s)) assert.equal(c.derived, !Object.values(HARBOUR.colors).some((v) => v.hex === c.hex), `${c.slot} ${c.from}`);
});

test('every pair of letter and ground can be read, or the report names it', () => {
  for (const b of [HARBOUR, BARE, SERIF]) { const l = settle(b, quick); pptx(l); docx(l); const p = checkPairs(l); assert.ok(p.length > 3); assert.ok(p.every((q) => q.ok), JSON.stringify(p.filter((q) => !q.ok))); }
  const faint = { ...HARBOUR, colors: { ...HARBOUR.colors, ink: { hex: '#9fb8b0' } } }, r = writeOffice(faint, at('faint'), quick); assert.equal(r.ok, false); assert.ok(r.pairs[0].ratio < r.pairs[0].need && r.pairs[0].where.length);
});

test('a logo is only used where all its colours can be seen, then the one-ink version, then the name in type', () => {
  const svg = look.logo.dark.svg.toString(); assert.ok(!/8f3524|d9694f/i.test(svg), 'no red on the red'); assert.match(svg, /#ffffff/i); assert.match(look.logo.light.svg.toString(), /8f3524/i);
  const none = settle({ ...HARBOUR, logos: HARBOUR.logos.slice(0, 2) }, { base: dir }); assert.equal(none.logo.dark, null); assert.ok(none.notes.some((n) => /set in type/.test(n)));
  assert.ok(settle({ ...HARBOUR, logos: [{ file: 'gone.svg', background: 'light-bg' }] }, { base: dir }).notes.some((n) => /Not found.*gone\.svg/.test(n)));
});

test('faces: the brand names them, the stand-in is said aloud, and a licence that bars Office is kept', () => {
  assert.equal(look.type.display.face, 'Barlow Condensed SemiBold'); assert.ok(look.notes.some((n) => /no font file is inside/.test(n) && /Bahnschrift/.test(n)));
  const out = settle(HARBOUR, { base: dir, standIn: true }); assert.equal(out.type.display.face, 'Bahnschrift SemiBold Condensed', 'a narrow face stays narrow'); assert.equal(out.type.text.face, 'Segoe UI'); assert.ok(out.notes.some((n) => /not with macOS/.test(n)));
  const serif = settle(SERIF); assert.equal(serif.type.display.face, 'Georgia'); assert.ok(serif.notes.some((n) => /licence of Fraunces does not cover Office/.test(n)));
  assert.match(deckParts.get('ppt/theme/theme1.xml').toString(), /<a:font script="Arab" typeface="Dubai"\/>/);
  assert.ok(settle(BARE).notes.some((n) => /no typeface/.test(n)));
});

test('words with < and & survive, and the notes on the first slide say what was decided', () => {
  const shown = [...deckParts].filter(([n]) => /slides\/slide\d+\.xml$/.test(n)).map(([, d]) => { let t = ''; scan(d.toString(), { text: (s) => { t += s; } }); return t; }).join('|').replace(/\u00a0/g, ' '); assert.ok(shown.includes('Two metres at <the> gate & falling.')); assert.ok(shown.includes('06:15'), 'a time is one number');
  const notes = [...deckParts].find(([n]) => /notesSlides\/notesSlide1\.xml$/.test(n)); assert.match(notes[1].toString(), /no font file is inside/);
});

test('files are written once, replaced only when asked, and come out the same each time', () => {
  const r = writeOffice(HARBOUR, at('out folder'), { ...quick, templates: true }); assert.deepEqual(r.files.map((f) => f.file.split(/[\\/]/).pop()), ['wexmoor.pptx', 'wexmoor.docx', 'wexmoor.potx', 'wexmoor.dotx']); assert.equal(r.ok, true);
  const before = readFileSync(r.files[0].file); refuses(() => writeOffice(HARBOUR, at('out folder'), quick), /Already there.*--force/, 'EUSAGE');
  writeOffice(HARBOUR, at('out folder'), { ...quick, force: true }); assert.deepEqual(readFileSync(r.files[0].file), before); assert.deepEqual(pptx(settle(HARBOUR, { base: dir })).bytes, deck.bytes, 'the drawings too');
  refuses(() => writeOffice({ name: 'x' }, at('x'), {}), /no colours/, 'EBRAND'); assert.ok(!existsSync(at('x')), 'nothing is left behind'); refuses(() => settle({ ...HARBOUR, office: { slots: { accent9: 'ink' } } }, {}), /accent9/, 'EBRAND');
});

/* ── Reading ─────────────────────────────────────────────────────────────── */

test('what was written reads back as wholly on the theme', () => {
  for (const [made, kind] of [[deck, 'pptx'], [text, 'docx'], [pptx(look, { template: true }), 'potx'], [docx(look, { template: true }), 'dotx']]) {
    const r = readOffice(made.bytes); assert.equal(r.kind, kind); assert.equal(r.theme.name, 'Wexmoor Harbour & Slip'); for (const [slot, { hex }] of Object.entries(look.slots)) assert.equal(r.theme.colours[slot], hex);
    assert.equal(r.theme.fonts.headings, 'Barlow Condensed SemiBold'); assert.equal(r.theme.fonts.scripts.Arab.text, 'Dubai'); assert.ok(r.theme.custom.some((c) => c.name === 'Lamp' && c.hex === '#f4c430'));
    assert.deepEqual([...r.colours, ...r.fonts].filter((c) => !c.themed), []); assert.ok(r.colours.length > 5); assert.equal(r.onTheme.colours, 1); assert.deepEqual(r.unread, []); assert.ok(r.pictures.length && r.pictures.every((p) => p.bytes.length && p.where.length));
  }
});

const change = (bytes, part, fn) => { const parts = unzip(bytes), was = parts.get(part).toString(), now = fn(was); assert.notEqual(now, was, `nothing changed in ${part}`); parts.set(part, now); return zip(parts); };
const find = (r, hex) => r.colours.filter((c) => c.hex === hex && !c.themed);

test('a colour and a face typed into one slide are found on that slide, in the order people see', () => {
  let bytes = change(deck.bytes, 'ppt/slides/slide4.xml', (x) => x.replace(/<a:rPr lang="en-GB" dirty="0">|<a:rPr lang="en-GB" dirty="0"\/>/, '<a:rPr lang="en-GB"><a:solidFill><a:srgbClr val="FF0066"/></a:solidFill><a:latin typeface="Papyrus"/></a:rPr>').replace(/(FF0066[\s\S]*?<\/a:rPr>)<\/a:rPr>/, '$1'));
  let r = readOffice(bytes); assert.deepEqual(find(r, '#ff0066').map((c) => [c.where, c.use, c.in, c.near]), [['slide 4', ['text'], 'content', undefined]]); assert.deepEqual(r.fonts.filter((f) => !f.themed).map((f) => [f.name, f.where]), [['Papyrus', 'slide 4']]); assert.ok(r.onTheme.colours < 1);
  bytes = change(bytes, 'ppt/presentation.xml', (x) => { const ids = x.match(/<p:sldId [^>]*>/g); return x.replace(ids.join(''), [ids[3], ...ids.slice(0, 3), ...ids.slice(4)].join('')); });
  assert.equal(find(readOffice(bytes), '#ff0066')[0].where, 'slide 1', 'the order is the order of the deck, not of the file names');
  assert.match(told('x.pptx', r), /by hand {4}1 colour and 1 typeface[\s\S]*#ff0066 {2}text, 1 ×: slide 4/);
});

test('a typed-in colour that is all but a theme colour is told apart from a stranger', () => {
  const to = (hex) => find(readOffice(change(deck.bytes, 'ppt/slides/slide1.xml', (x) => x.replace('</p:spTree>', `<p:sp><p:nvSpPr><p:cNvPr id="900" name="x"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:solidFill><a:srgbClr val="${hex.slice(1)}"/></a:solidFill><a:ln><a:solidFill><a:schemeClr val="tx1"><a:lumMod val="50000"/><a:lumOff val="50000"/></a:schemeClr></a:solidFill></a:ln></p:spPr></p:sp></p:spTree>`))), hex)[0];
  assert.deepEqual(to('#f4c430').near, { slot: 'accent2', hex: '#f4c430', same: true }); assert.equal(to('#f0c42e').near.same, false); assert.equal(to('#7a1fa2').near, undefined); assert.deepEqual(to('#7a1fa2').use, ['fill']);
});

test('in Word a place is the heading above it, and a style is a place too', () => {
  let bytes = change(text.bytes, 'word/document.xml', (x) => x.replace('<w:sectPr>', '<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Tide </w:t></w:r><w:r><w:rPr><w:color w:val="C00000"/></w:rPr><w:t>tables</w:t></w:r></w:p><w:p><w:r><w:rPr><w:rFonts w:ascii="Papyrus" w:hAnsi="Papyrus"/><w:color w:val="00B050"/><w:highlight w:val="yellow"/></w:rPr><w:t>x</w:t></w:r><w:r><w:rPr><w:color w:val="123456" w:themeColor="accent2" w:themeShade="80"/></w:rPr><w:t>y</w:t></w:r></w:p><w:sectPr>'));
  bytes = change(bytes, 'word/styles.xml', (x) => x.replace(/(<w:style [^>]*w:styleId="Quote">[\s\S]*?)<w:color [^>]*\/>/, '$1<w:color w:val="0070C0"/>'));
  const r = readOffice(bytes); assert.equal(find(r, '#c00000')[0].where, 'heading "Tide tables"'); assert.equal(find(r, '#00b050')[0].where, 'under "Tide tables"'); assert.deepEqual(find(r, '#ffff00')[0].use, ['highlight']); assert.deepEqual([find(r, '#0070c0')[0].where, find(r, '#0070c0')[0].in], ['style "Quote"', 'template']); assert.deepEqual(r.fonts.filter((f) => !f.themed).map((f) => [f.name, f.count]), [['Papyrus', 1]]);
  const half = r.colours.find((c) => c.slot === 'accent2' && c.where === 'under "Tide tables"' && c.use.includes('text')); assert.equal(half.hex, '#8b6b07', 'accent 2 at half its lightness, from the theme and not from the stale value beside it');
});

test('a workbook is read sheet by sheet, and only the formats that cells use count', () => {
  const M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006', S = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const book = zip([{ name: '[Content_Types].xml', data: `<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${S}sheet.main+xml"/></Types>` }, { name: '_rels/.rels', data: `<Relationships xmlns="${P}/relationships"><Relationship Id="a" Type="${R}/officeDocument" Target="/xl/workbook.xml"/></Relationships>` },
    { name: 'xl/_rels/workbook.xml.rels', data: `<Relationships xmlns="${P}/relationships"><Relationship Id="a" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="b" Type="${R}/styles" Target="styles.xml"/><Relationship Id="c" Type="${R}/theme" Target="theme/theme1.xml"/></Relationships>` }, { name: 'xl/workbook.xml', data: `<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="Fees &amp; dues" sheetId="1" r:id="a"/></sheets></workbook>` }, { name: 'xl/theme/theme1.xml', data: deckParts.get('ppt/theme/theme1.xml') },
    { name: 'xl/styles.xml', data: `<styleSheet xmlns="${M}"><fonts><font><color theme="1"/><name val="Barlow"/><scheme val="minor"/></font><font><color rgb="FFC00000"/><name val="Papyrus"/></font><font><color rgb="FF00FF99"/><name val="Never used"/></font></fonts><fills><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="solid"><fgColor theme="4" tint="0.5"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor indexed="22"/></patternFill></fill></fills><borders><border><bottom/></border></borders><cellXfs><xf fontId="0" fillId="0" borderId="0"/><xf fontId="1" fillId="1" borderId="0"/><xf fontId="2" fillId="0" borderId="0"/><xf fontId="0" fillId="2" borderId="0"/></cellXfs></styleSheet>` },
    { name: 'xl/worksheets/sheet1.xml', data: `<worksheet xmlns="${M}"><sheetPr><tabColor rgb="FF0070C0"/></sheetPr><sheetData><row r="1"><c r="A1"><v>1</v></c><c r="B1" s="1"><v>2</v></c><c r="C1" s="1"/></row></sheetData></worksheet>` }]);
  const r = readOffice(book); assert.equal(r.kind, 'xlsx'); assert.deepEqual(find(r, '#c00000').map((c) => [c.where, c.count]), [['sheet "Fees & dues"', 2]]); assert.deepEqual(find(r, '#0070c0')[0].use, ['tab']); assert.deepEqual(find(r, '#00ff99'), [], 'a format that no cell uses is not in the sheet');
  assert.ok(r.colours.some((c) => c.slot === 'dk1' && c.count === 1), 'index 1 is the dark text, although light comes first in the list'); assert.ok(r.colours.some((c) => c.slot === 'accent1' && c.hex !== look.slots.accent1.hex), 'a tint is worked out'); assert.deepEqual(r.fonts.filter((f) => !f.themed).map((f) => f.name), ['Papyrus']); assert.deepEqual(r.unread, [{ what: 'colour 22 of the old palette', where: ['cell formats'] }]);
});

test('files that cannot be read say what to do, in one line', () => {
  refuses(() => readOffice(at('nothing.pptx')), /No file/, 'EUSAGE'); refuses(() => readOffice(Buffer.concat([Buffer.from('d0cf11e0a1b11ae1', 'hex'), Buffer.alloc(600)])), /password/, 'EOFFICE'); refuses(() => readOffice(Buffer.from('hello, this is only text in a file')), /not an Office file/, 'EOFFICE');
  refuses(() => readOffice(zip([{ name: 'a.txt', data: 'x' }])), /not an Office file/, 'EOFFICE'); refuses(() => readOffice(change(deck.bytes, 'ppt/slides/slide2.xml', (x) => x.slice(0, -40))), /slide2\.xml: XML, line/, 'EOFFICE');
  const parts = unzip(deck.bytes); parts.delete('ppt/slides/slide3.xml'); assert.deepEqual(readOffice(zip(parts)).unread, [{ what: 'a slide that is missing from the file', where: ['slide 3'] }]);
});

/* ── Command line ────────────────────────────────────────────────────────── */

test('the command line: help, write, read, refusals and exit codes, in a folder with spaces', () => {
  const run = (...a) => { const r = spawnSync(process.execPath, [TOOL, ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout, err: r.stderr }; };
  mkdirSync(at('a b'), { recursive: true }); writeFileSync(at('a b', 'brand.json'), JSON.stringify({ ...HARBOUR, logos: [] })); writeFileSync(at('a b', 'bad.json'), '{ "a": ');
  const help = run(); assert.equal(help.code, 2); assert.match(help.out, /office\.mjs write/); assert.match(help.out, /office\.mjs read/); assert.match(help.out, /Exit 0/);
  const made = run('write', at('a b', 'brand.json'), '--out', at('a b', 'files'), '--json'); assert.equal(made.code, 0, made.err); assert.equal(JSON.parse(made.out).slides.length, 12);
  const again = run('write', at('a b', 'brand.json'), '--out', at('a b', 'files')); assert.equal(again.code, 2); assert.match(again.err, /--force/);
  const read = run('read', at('a b', 'files', 'wexmoor.pptx'), '--json'); assert.equal(read.code, 0, read.err); const data = JSON.parse(read.out); assert.equal(data.kind, 'pptx'); assert.ok(data.pictures.every((p) => p.size && p.sha1 && !p.bytes));
  for (const [a, code, says] of [[['write', at('a b', 'bad.json'), '--out', dir], 2, /not valid JSON/], [['write', at('a b', 'brand.json')], 2, /--out/], [['read', at('no.pptx')], 2, /No file/], [['read', at('light.svg')], 3, /not an Office file/], [['paint'], 2, /not a command/], [['read', 'x', '--loud'], 2, /Unknown option --loud/]]) { const r = run(...a); assert.equal(r.code, code, a.join(' ')); assert.match(r.err, says); assert.ok(!/\n\s+at /.test(r.err), 'no stack'); }
});

console.log(`\n${passed} passed`);
