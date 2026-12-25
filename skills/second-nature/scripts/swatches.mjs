#!/usr/bin/env node
/**
 * second-nature · swatches.mjs
 *
 * A palette as the file a drawing tool opens: the same colours, by name, for Illustrator, Photoshop, InDesign and Affinity (.ase),
 * Procreate (.swatches), CorelDRAW (.xml), and GIMP, Inkscape and Krita (.gpl). And it reads such a file back.
 *
 *   node swatches.mjs ink=#1a2931 ground=#ecf3f5 "#bc6f4c" --for procreate [--name "Slow Harbour"] [--out harbour.swatches]
 *   node swatches.mjs --palette slow-harbour --for all --out handover/      one of the library's own palettes, in every format
 *   node swatches.mjs read harbour.ase                                       what a palette file holds     [--json]
 *
 * --for: illustrator, photoshop, indesign, affinity, procreate, coreldraw, gimp, inkscape, krita, or all.
 * Colours are sRGB. Procreate takes 30 swatches and no more. None of these files was opened in its application here:
 * each is written to the layout that was read (references/briefs-handoff.md, section 5, says where) and read back by this script.
 *
 * Exits: 0 done, 2 usage. Exports: FOR, parse, write, read, ase, procreate, corel, gimp. Importing runs nothing.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateRawSync, inflateRawSync } from 'node:zlib';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
/** Which file each tool opens. */
export const FOR = Object.freeze({ illustrator: 'ase', photoshop: 'ase', indesign: 'ase', affinity: 'ase', procreate: 'swatches', coreldraw: 'xml', gimp: 'gpl', inkscape: 'gpl', krita: 'gpl' });
const hex = (c) => `#${c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`, r6 = (n) => Math.round(n * 1e6) / 1e6;

/** "ink=#1a2931" or "#1a2931" → { name, rgb: [0..1 ×3] }. */
export function parse(word, i = 0) {
  const [, name, h] = /^(?:(.+?)=)?#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(word).trim()) || []; if (!h) throw usage(`"${word}" is not a colour. Write it as #1a2931, or with a name: ink=#1a2931.`);
  const full = h.length === 3 ? [...h].map((x) => x + x).join('') : h, rgb = [0, 2, 4].map((k) => parseInt(full.slice(k, k + 2), 16) / 255); return { name: (name || `Colour ${i + 1}`).trim(), rgb };
}

/** Adobe Swatch Exchange: big-endian; the count in the header is of blocks, a group's start and end among them. */
export function ase(name, colours) {
  const text = (s) => { const b = Buffer.alloc(2 + (s.length + 1) * 2); b.writeUInt16BE(s.length + 1, 0); for (let i = 0; i < s.length; i++) b.writeUInt16BE(s.charCodeAt(i), 2 + i * 2); return b; }, block = (type, body) => { const h = Buffer.alloc(6); h.writeUInt16BE(type, 0); h.writeUInt32BE(body.length, 2); return Buffer.concat([h, body]); };
  const head = Buffer.alloc(12); head.write('ASEF', 0, 'ascii'); head.writeUInt16BE(1, 4); head.writeUInt16BE(0, 6); head.writeUInt32BE(colours.length + 2, 8);
  const entries = colours.map((c) => { const v = Buffer.alloc(4 + 12 + 2); v.write('RGB ', 0, 'ascii'); c.rgb.forEach((x, i) => v.writeFloatBE(x, 4 + i * 4)); v.writeUInt16BE(2, 16); return block(0x0001, Buffer.concat([text(c.name), v])); });
  return Buffer.concat([head, block(0xc001, text(name)), ...entries, block(0xc002, Buffer.alloc(0))]);
}
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = 0xffffffff; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
/** Procreate: a ZIP with one entry, Swatches.json; hue, saturation and brightness from 0 to 1; thirty places. */
export function procreate(name, colours) {
  const hsb = ([r, g, b]) => { const max = Math.max(r, g, b), d = max - Math.min(r, g, b), h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return { hue: r6(h / 6), saturation: r6(max ? d / max : 0), brightness: r6(max), alpha: 1, colorSpace: 0 }; };
  const data = Buffer.from(JSON.stringify([{ name, swatches: Array.from({ length: 30 }, (_, i) => (colours[i] ? hsb(colours[i].rgb) : null)) }])), packed = deflateRawSync(data), file = Buffer.from('Swatches.json'), sum = crc(data);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8); local.writeUInt16LE(0x21, 12); local.writeUInt32LE(sum, 14); local.writeUInt32LE(packed.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(file.length, 26);
  const dir = Buffer.alloc(46); dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(20, 4); dir.writeUInt16LE(20, 6); dir.writeUInt16LE(8, 10); dir.writeUInt16LE(0x21, 14); dir.writeUInt32LE(sum, 16); dir.writeUInt32LE(packed.length, 20); dir.writeUInt32LE(data.length, 24); dir.writeUInt16LE(file.length, 28);
  const end = Buffer.alloc(22), at = 30 + file.length + packed.length; end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + file.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([local, file, packed, dir, file, end]);
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** CorelDRAW: palette, colors, page, color; each channel from 0 to 1. */
export const corel = (name, colours, guid = randomUUID()) => `<?xml version="1.0"?>\n<palette guid="${guid}" name="${esc(name)}"><colors><page>${colours.map((c) => `<color cs="RGB" name="${esc(c.name)}" tints="${c.rgb.map(r6).join(',')}"/>`).join('')}</page></colors></palette>\n`;
/** GIMP, Inkscape, Krita: the first line is the mark, then the name, then one colour a line from 0 to 255. */
export const gimp = (name, colours) => `GIMP Palette\nName: ${name}\nColumns: 0\n#\n${colours.map((c) => `${c.rgb.map((v) => String(Math.round(v * 255)).padStart(3)).join(' ')}\t${c.name}`).join('\n')}\n`;
const MAKE = { ase, swatches: procreate, xml: corel, gpl: gimp };

/** The files for one tool or for all: [{ file, kind, data, note }]. */
export function write(name, colours, tool = 'all') {
  if (!colours.length) throw usage('No colours were given.'); const kinds = tool === 'all' ? [...new Set(Object.values(FOR))] : [FOR[String(tool).toLowerCase()]]; if (!kinds[0]) throw usage(`"${tool}" is not a tool this writes for. It writes for: ${Object.keys(FOR).join(', ')}, or all.`);
  const stem = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'palette';
  return kinds.map((k) => ({ file: `${stem}.${k}`, kind: k, data: MAKE[k](name, colours), opens: Object.keys(FOR).filter((t) => FOR[t] === k), note: k === 'swatches' && colours.length > 30 ? `Procreate takes 30 swatches: ${colours.length - 30} were left out.` : '' }));
}

/** Reads any of the four back: { kind, name, colours: [{ name, rgb }] }. */
export function read(file) {
  const b = readFileSync(file), kind = extname(file).slice(1).toLowerCase();
  if (b.subarray(0, 4).toString('ascii') === 'ASEF') { let at = 12, name = ''; const colours = [], n = b.readUInt32BE(8); for (let i = 0; i < n; i++) { const type = b.readUInt16BE(at), len = b.readUInt32BE(at + 2), body = b.subarray(at + 6, at + 6 + len); at += 6 + len; if (type === 0xc002) continue; const chars = body.readUInt16BE(0), text = Array.from({ length: chars - 1 }, (_, k) => String.fromCharCode(body.readUInt16BE(2 + k * 2))).join(''); if (type === 0xc001) { name = text; continue; } const p = 2 + chars * 2, model = body.subarray(p, p + 4).toString('ascii'); if (model !== 'RGB ') throw usage(`${basename(file)} holds a ${model.trim()} colour: this reads RGB.`); colours.push({ name: text, rgb: [0, 1, 2].map((k) => body.readFloatBE(p + 4 + k * 4)) }); } if (at !== b.length) throw usage(`${basename(file)}: its blocks do not add up to its length.`); return { kind: 'ase', name, colours }; }
  if (b.readUInt32LE(0) === 0x04034b50) { const nameLen = b.readUInt16LE(26), extra = b.readUInt16LE(28), size = b.readUInt32LE(18), entry = b.subarray(30, 30 + nameLen).toString(); if (entry !== 'Swatches.json') throw usage(`${basename(file)}: its first entry is ${entry}, not Swatches.json.`); const raw = b.subarray(30 + nameLen + extra, 30 + nameLen + extra + size), json = b.readUInt16LE(8) === 8 ? inflateRawSync(raw) : raw; if (crc(json) !== b.readUInt32LE(14)) throw usage(`${basename(file)}: the check sum does not fit.`); const top = JSON.parse(json.toString()), p = Array.isArray(top) ? top[0] : top;
    const rgb = ({ hue: h, saturation: s, brightness: v }) => { const i = Math.floor(h * 6), f = h * 6 - i, x = v * (1 - s), y = v * (1 - f * s), z = v * (1 - (1 - f) * s); return [[v, z, x], [y, v, x], [x, v, z], [x, y, v], [z, x, v], [v, x, y]][i % 6]; }; return { kind: 'swatches', name: p.name, colours: p.swatches.filter(Boolean).map((s, i) => ({ name: `Colour ${i + 1}`, rgb: rgb(s) })) }; }
  const text = b.toString('utf8');
  if (text.startsWith('GIMP Palette')) { const lines = text.split('\n'); return { kind: 'gpl', name: (/^Name: (.*)$/.exec(lines[1]) || [])[1]?.trim() || basename(file, '.gpl'), colours: lines.slice(1).map((l) => /^\s*(\d+)\s+(\d+)\s+(\d+)\s*(.*)$/.exec(l)).filter(Boolean).map((m) => ({ name: m[4].trim(), rgb: [m[1], m[2], m[3]].map((v) => Number(v) / 255) })) }; }
  if (/<palette\b/.test(text)) { const un = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); return { kind: 'xml', name: un((/<palette\b[^>]*\bname=["']([^"']*)["']/.exec(text) || [])[1] || ''), colours: [...text.matchAll(/<color\b([^>]*)\/?>/g)].map(([, a]) => ({ name: un((/\bname=["']([^"']*)["']/.exec(a) || [])[1] || ''), rgb: ((/\btints=["']([^"']*)["']/.exec(a) || [])[1] || '').split(',').map(Number) })) }; }
  throw usage(`${basename(file)} is none of the palette files this knows (${kind || 'no ending'}).`);
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), take = (k) => { const i = argv.indexOf(k); if (i < 0) return ''; const v = argv[i + 1]; if (v === undefined || v.startsWith('--')) throw usage(`${k} needs a value.`); argv.splice(i, 2); return v; };
  try {
    if (argv.includes('--help') || !argv.length) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exit(argv.length ? 0 : 2); }
    const tool = take('--for') || 'all', out = take('--out'), id = take('--palette'), asJson = argv.includes('--json'), rest = argv.filter((a) => a !== '--json'), odd = rest.find((a) => a.startsWith('--')); let name = take('--name'); if (odd && !['--name'].includes(odd)) throw usage(`${odd} is not an option of this command.`);
    if (rest[0] === 'read') { if (!rest[1] || !existsSync(rest[1])) throw usage('read needs a palette file that is there.'); const p = read(rest[1]); console.log(asJson ? JSON.stringify(p, null, 2) : [`${basename(rest[1])}: "${p.name}", ${p.colours.length} colours`, ...p.colours.map((c) => `  ${hex(c.rgb)}  ${c.name}`)].join('\n')); }
    else { let colours = rest.filter((a) => a !== name).map(parse);
      if (id) { const all = JSON.parse(readFileSync(new URL('../assets/palettes.json', import.meta.url), 'utf8')).palettes, p = all.find((x) => x.id === id.toLowerCase() || x.name.toLowerCase() === id.toLowerCase()); if (!p) throw usage(`"${id}" is not one of the library's palettes (sn palettes).`); name ||= p.name; colours = [...['ground', 'ink', 'main', 'support', 'accent'].map((job) => parse(`${job}=${p[job]}`)), ...colours]; }
      const files = write(name || 'Palette', colours, tool); if (out) { const single = files.length === 1 && extname(out) !== '' && !(existsSync(out) && statSync(out).isDirectory()); if (!single) mkdirSync(out, { recursive: true }); for (const f of files) { const to = single ? out : join(out, f.file); writeFileSync(to, f.data); f.to = to; const back = read(to); if (back.colours.length !== Math.min(colours.length, f.kind === 'swatches' ? 30 : Infinity)) throw new Error(`${to} does not read back as it was written.`); } }
      console.log(asJson ? JSON.stringify(files.map(({ data, ...f }) => ({ ...f, bytes: data.length })), null, 2) : [`"${name || 'Palette'}", ${colours.length} colours: ${colours.map((c) => `${c.name} ${hex(c.rgb)}`).join(', ')}`, '', ...files.map((f) => `  ${(f.to || f.file).padEnd(34)} ${String(f.data.length).padStart(6)} bytes   opens in ${f.opens.join(', ')}${f.note ? `   ${f.note}` : ''}`), '', out ? 'Each was read back by this script and holds the same colours. None was opened in its application here.' : 'Nothing was written: give --out <folder or file>.'].join('\n')); }
  } catch (e) { if (e.code === 'EUSAGE') { console.error(e.message); process.exitCode = 2; } else throw e; }
}
