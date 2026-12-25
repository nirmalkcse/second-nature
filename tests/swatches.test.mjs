// Run: node tests/swatches.test.mjs  A palette is written as each drawing tool's own file, to the layout that was read, and reads back as the same colours
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';
import { FOR, ase, corel, gimp, parse, procreate, read, write } from '../skills/second-nature/scripts/swatches.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const dir = mkdtempSync(join(tmpdir(), 'sn-swatches-')), C = ['ink=#1a2931', 'ground=#ecf3f5', '#bc6f4c'].map(parse), near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.003);

console.log('Each layout, as it was read');
test('colours are read from #hex with or without a name, and anything else is refused', () => {
  assert.deepEqual(parse('ink=#1a2931'), { name: 'ink', rgb: [26 / 255, 41 / 255, 49 / 255] }); assert.equal(parse('#fff', 2).name, 'Colour 3'); assert.deepEqual(parse('fff').rgb, [1, 1, 1]); assert.throws(() => parse('teal'), /not a colour/);
});
test('.ase: ASEF, version 1.0, a count of blocks with the group start and end among them, names in UTF-16BE with their null, floats from 0 to 1', () => {
  const b = ase('Harbour', C); assert.equal(b.subarray(0, 4).toString('ascii'), 'ASEF'); assert.equal(b.readUInt16BE(4), 1); assert.equal(b.readUInt16BE(6), 0); assert.equal(b.readUInt32BE(8), C.length + 2);
  assert.equal(b.readUInt16BE(12), 0xc001); assert.equal(b.readUInt32BE(14), 2 + ('Harbour'.length + 1) * 2); assert.equal(b.readUInt16BE(18), 'Harbour'.length + 1);
  const at = 12 + 6 + b.readUInt32BE(14); assert.equal(b.readUInt16BE(at), 0x0001); assert.equal(b.readUInt32BE(at + 2), 2 + 2 * ('ink'.length + 1) + 4 + 4 * 3 + 2); // the length that the published dump gives for its own name and model
  assert.equal(b.subarray(b.length - 6).toString('hex'), 'c00200000000'); assert.equal(b.readUInt16BE(b.length - 8), 2);
});
test('.swatches: a ZIP with one entry called Swatches.json; hue, saturation and brightness from 0 to 1; thirty places, the empty ones null', () => {
  const b = procreate('Harbour', C); assert.equal(b.readUInt32LE(0), 0x04034b50); const n = b.readUInt16LE(26); assert.equal(b.subarray(30, 30 + n).toString(), 'Swatches.json');
  const j = JSON.parse(inflateRawSync(b.subarray(30 + n, 30 + n + b.readUInt32LE(18))).toString()); assert.ok(Array.isArray(j)); assert.equal(j[0].name, 'Harbour'); assert.equal(j[0].swatches.length, 30); assert.equal(j[0].swatches[3], null);
  assert.deepEqual(Object.keys(j[0].swatches[0]), ['hue', 'saturation', 'brightness', 'alpha', 'colorSpace']); for (const k of ['hue', 'saturation', 'brightness']) assert.ok(j[0].swatches[0][k] >= 0 && j[0].swatches[0][k] <= 1);
  assert.equal(procreate('x', Array.from({ length: 40 }, (_, i) => parse('#102030', i))).readUInt32LE(0), 0x04034b50); assert.match(write('x', Array.from({ length: 40 }, (_, i) => parse('#102030', i)), 'procreate')[0].note, /10 were left out/);
});
test('.xml for CorelDRAW and .gpl for GIMP: the element names and the first line that were read, channels from 0 to 1 and from 0 to 255', () => {
  const x = corel('Sea & "Sky"', C, '049eb95a-6929-46c0-b108-6d4b11653c8d'); assert.match(x, /^<\?xml version="1\.0"\?>\n<palette guid="049eb95a-6929-46c0-b108-6d4b11653c8d" name="Sea &amp; &quot;Sky&quot;"><colors><page><color cs="RGB" name="ink" tints="0\.101961,0\.160784,0\.192157"\/>/);
  const g = gimp('Harbour', C).split('\n'); assert.equal(g[0], 'GIMP Palette'); assert.equal(g[1], 'Name: Harbour'); assert.equal(g[4], ' 26  41  49\tink');
});

console.log('Written and read back');
test('every tool has its file, and each file reads back as the same colours', () => {
  assert.deepEqual([...new Set(Object.values(FOR))].sort(), ['ase', 'gpl', 'swatches', 'xml']); const files = write('Slow Harbour', C, 'all'); assert.deepEqual(files.map((f) => f.file), ['slow-harbour.ase', 'slow-harbour.swatches', 'slow-harbour.xml', 'slow-harbour.gpl']);
  for (const f of files) { const to = join(dir, f.file); writeFileSync(to, f.data); const back = read(to); assert.equal(back.name, 'Slow Harbour', f.kind); assert.equal(back.colours.length, 3, f.kind); back.colours.forEach((c, i) => assert.ok(near(c.rgb, C[i].rgb), `${f.kind} ${i}`)); if (f.kind !== 'swatches') assert.deepEqual(back.colours.map((c) => c.name), ['ink', 'ground', 'Colour 3'], f.kind); }
  assert.throws(() => write('x', C, 'sketchup'), /not a tool/); assert.throws(() => write('x', [], 'all'), /No colours/); writeFileSync(join(dir, 'odd.txt'), 'hello'); assert.throws(() => read(join(dir, 'odd.txt')), /none of the palette files/);
});
test('the command: one of the library\'s palettes for all tools, a file for one, reading back, help and wrong words', () => {
  const bin = fileURLToPath(new URL('../skills/second-nature/scripts/swatches.mjs', import.meta.url)), run = (...a) => { const r = spawnSync(process.execPath, [bin, ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
  const a = run('--palette', 'slow-harbour', '--for', 'all', '--out', join(dir, 'all')); assert.equal(a.code, 0, a.out); assert.match(a.out, /"Slow Harbour", 5 colours: ground #ecf3f5/); assert.match(a.out, /None was opened in its application here/); assert.equal(read(join(dir, 'all', 'slow-harbour.ase')).colours.length, 5);
  assert.equal(run('ink=#1a2931', '--for', 'procreate', '--out', join(dir, 'one.swatches')).code, 0); assert.match(run('read', join(dir, 'one.swatches')).out, /1 colours\n {2}#1a2931/); assert.match(run('ink=#1a2931', '--for', 'gimp').out, /Nothing was written/);
  assert.equal(run('--help').code, 0); assert.equal(run().code, 2); assert.equal(run('teal', '--for', 'gimp').code, 2); assert.equal(run('--palette', 'nope').code, 2); assert.equal(run('#fff', '--for', 'paint').code, 2);
});
rmSync(dir, { recursive: true, force: true });
console.log(`\n${passed} passed`);
