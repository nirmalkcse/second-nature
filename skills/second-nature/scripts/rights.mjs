#!/usr/bin/env node
/**
 * second-nature · rights.mjs
 *
 * May we use this? Reads a project's fonts, pictures, icons, sound, film and models, says what each file says about
 * itself, and keeps one table (RIGHTS.md) of whose each is, under which licence, where the proof is and until when.
 * What has neither a licence in the file nor a line in the table is named before it is printed, shipped or handed over.
 *
 *   node rights.mjs <folder> [--json]             what is there, and what nobody can account for
 *   node rights.mjs <folder> --write              also make or update RIGHTS.md; what people wrote in it stays
 *   node rights.mjs <file.woff2>                  one file
 *
 * In the table, fill in Whose, Licence, Proof (an invoice, a page, an e-mail) and Until (a date, or "always").
 * A line may cover many files: write the folder and a star, photos/*.
 *
 * It reads labels: a font's own licence text and embedding flag, the copyright and origin fields of a picture, the marks
 * of well-known icon sets and picture agencies. It cannot see that a label is false, that a face or a building in a
 * photograph needs its own consent, or that a drawing copies another. It is a list for a person to check, not legal advice.
 *
 * Exits: 0 everything is accounted for, 1 something is not, 2 usage.
 * Exports: fontFacts, pictureFacts, svgFacts, scan, readTable, writeTable, report. Importing runs nothing.
 */
import { existsSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, extname, join, relative, resolve } from 'node:path';
import { brotliDecompressSync, inflateSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.second-nature', '.cache', '__pycache__']);
const FONTS = new Set(['.ttf', '.otf', '.woff', '.woff2', '.ttc']), PICTURES = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.tif', '.tiff', '.heic', '.psd']), OTHER = { '.mp3': 'sound', '.wav': 'sound', '.ogg': 'sound', '.m4a': 'sound', '.flac': 'sound', '.mp4': 'film', '.mov': 'film', '.webm': 'film', '.glb': 'model', '.gltf': 'model', '.usdz': 'model', '.fbx': 'model', '.obj': 'model', '.lottie': 'motion', '.riv': 'motion' };

/** Licences that let a file travel with the work. `keep` is what must go with it. */
const OPEN = [
  [/SIL Open Font Licen[cs]e|scripts\.sil\.org\/OFL|openfontlicense\.org/i, 'SIL Open Font License', 'its licence text and copyright line'],
  [/apache licen[cs]e|apache\.org\/licenses/i, 'Apache 2.0', 'its licence text and notices'],
  [/ubuntu font licen[cs]e/i, 'Ubuntu Font Licence', 'its licence text'],
  [/\bMIT licen[cs]e\b|opensource\.org\/licenses\/MIT/i, 'MIT', 'its licence text and copyright line'],
  [/creativecommons\.org\/publicdomain\/zero|\bCC0\b/i, 'CC0', null], [/creativecommons\.org\/publicdomain\/mark/i, 'Public domain mark', null],
  [/creativecommons\.org\/licenses\/by\/|\bCC[- ]BY(?![- ](?:SA|NC|ND))/i, 'CC BY', 'a credit where the work is seen'],
  [/creativecommons\.org\/licenses\/by-sa/i, 'CC BY-SA', 'a credit, and the same licence on what you make from it'],
];
const LIMITED = [[/creativecommons\.org\/licenses\/by-(?:nc|nd|nc-sa|nc-nd)|\bCC[- ]BY[- ]N[CD]/i, 'a Creative Commons licence that forbids selling or changing it'], [/personal use only|non-?commercial use|for evaluation|trial (?:version|font|licen[cs]e)|not for (?:commercial|resale)/i, 'a trial or personal licence']];
/** Faces that come with a system or a program: they may be named in a style sheet, not shipped as files. */
const SYSTEM = /^(SF (Pro|Compact|Mono)|San Francisco|New York|Helvetica Neue|Segoe|Calibri|Cambria|Consolas|Candara|Corbel|Constantia|Aptos|Arial|Times New Roman|Verdana|Georgia|Tahoma|Trebuchet|Bahnschrift|Impact|Franklin Gothic|Nirmala|Leelawadee|Yu Gothic|Meiryo|Microsoft|MS (Gothic|Mincho)|Roboto Flex System|Lucida|Avenir|Gill Sans|Futura|Optima|Menlo|Monaco|Geneva)\b/i;

const utf = (buf, wide) => { if (!wide) return buf.toString('latin1'); let s = ''; for (let i = 0; i + 1 < buf.length; i += 2) s += String.fromCharCode(buf.readUInt16BE(i)); return s; };
/** Tables of a font file, whatever it is wrapped in. */
function tables(b) {
  const tag = b.toString('latin1', 0, 4), out = {};
  if (tag === 'wOFF') { const n = b.readUInt16BE(12); for (let i = 0; i < n; i++) { const o = 44 + i * 20, name = b.toString('latin1', o, o + 4); if (name !== 'name' && name !== 'OS/2') continue; const at = b.readUInt32BE(o + 4), packed = b.readUInt32BE(o + 8), full = b.readUInt32BE(o + 12), piece = b.subarray(at, at + packed); out[name] = packed < full ? inflateSync(piece) : piece; } return out; }
  if (tag === 'wOF2') {
    const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];
    const n = b.readUInt16BE(12), size = b.readUInt32BE(20); let p = 48; const num = () => { let v = 0; for (let i = 0; i < 5; i++) { const c = b[p++]; v = v * 128 + (c & 127); if (!(c & 128)) break; } return v; }, dir = [];
    for (let i = 0; i < n; i++) { const f = b[p++], k = f & 63, how = f >> 6; let name; if (k === 63) { name = b.toString('latin1', p, p + 4); p += 4; } else name = KNOWN[k]; const full = num(), glyph = name === 'glyf' || name === 'loca', changed = glyph ? how !== 3 : how !== 0; dir.push([name, changed ? num() : full]); }
    const all = brotliDecompressSync(b.subarray(p, p + size)); let at = 0; for (const [name, len] of dir) { if (name === 'name' || name === 'OS/2') out[name] = all.subarray(at, at + len); at += len; } return out;
  }
  const base = tag === 'ttcf' ? b.readUInt32BE(12) : 0, n = b.readUInt16BE(base + 4); if (!/^(\0\x01\0\0|OTTO|true|ttcf)$/.test(tag) || n > 200) throw new Error('not a font');
  for (let i = 0; i < n; i++) { const o = base + 12 + i * 16, name = b.toString('latin1', o, o + 4); if (name === 'name' || name === 'OS/2') { const at = b.readUInt32BE(o + 8); out[name] = b.subarray(at, at + b.readUInt32BE(o + 12)); } } return out;
}

const about = (said) => { for (const [re, why] of LIMITED) if (re.test(said)) return { state: 'stop', licence: null, why: `it carries ${why}` }; for (const [re, name, keep] of OPEN) if (re.test(said)) return { state: 'ok', licence: name, keep }; return { state: 'ask', licence: null }; };

/** What a font file says about itself. */
export function fontFacts(buffer) {
  let t; try { t = tables(buffer); } catch { return { kind: 'font', name: null, state: 'ask', why: 'it could not be read as a font' }; }
  const names = {}; if (t.name) { const b = t.name, n = b.readUInt16BE(2), base = b.readUInt16BE(4); for (let i = 0; i < n; i++) { const o = 6 + i * 12; if (o + 12 > b.length) break; const id = b.readUInt16BE(o + 6), len = b.readUInt16BE(o + 8), at = base + b.readUInt16BE(o + 10); if (![0, 1, 4, 7, 9, 13, 14, 16].includes(id)) continue; const s = utf(b.subarray(at, at + len), b.readUInt16BE(o) !== 1).replace(/\s+/g, ' ').trim(); if (s && (!names[id] || b.readUInt16BE(o) === 3)) names[id] = s; } }
  const flag = t['OS/2'] && t['OS/2'].length > 10 ? t['OS/2'].readUInt16BE(8) : null, name = names[16] || names[1] || names[4] || null, said = [names[13], names[14], names[0]].filter(Boolean).join(' '), a = about(said), out = { kind: 'font', name, whose: (names[0] || names[9] || '').slice(0, 120) || null, ...a, embed: flag === null ? null : flag & 2 ? 'restricted' : flag & 4 ? 'print and preview' : flag & 8 ? 'editable' : 'installable' };
  if (a.state === 'ok') return out; if (name && SYSTEM.test(name)) return { ...out, state: 'stop', why: 'it comes with a system or a program: name it in the style sheet, do not ship the file' };
  if (out.embed === 'restricted') return { ...out, state: 'stop', why: 'its own flag forbids embedding' }; return { ...out, why: a.why || (names[13] || names[14] ? `its licence is the maker's own: ${(names[14] || names[13]).slice(0, 80)}` : 'it names no licence') };
}

/** Signs of where a picture came from, in its name. */
const AGENCY = [[/shutterstock[_-]?\d+/i, 'Shutterstock'], [/gettyimages[_-]?\d+/i, 'Getty Images'], [/istock(photo)?[_-]?\d+/i, 'iStock'], [/adobestock[_-]?\d+/i, 'Adobe Stock'], [/depositphotos[_-]?\d+/i, 'Depositphotos'], [/dreamstime/i, 'Dreamstime'], [/alamy/i, 'Alamy'], [/123rf/i, '123RF'], [/freepik/i, 'Freepik'], [/pexels/i, 'Pexels'], [/unsplash/i, 'Unsplash'], [/pixabay/i, 'Pixabay']];
const MACHINE = /trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia|midjourney|dall[-·]?e|stable diffusion|firefly|imagen|flux\.1|sampler: ?\w+/i;
const field = (s, name) => { const m = new RegExp(`<${name}>\\s*(?:<rdf:(?:Alt|Seq|Bag)>\\s*<rdf:li[^>]*>)?([^<]{2,200})`, 'i').exec(s) || new RegExp(`${name}="([^"]{2,200})"`, 'i').exec(s); return m ? m[1].trim() : null; };
/** The copyright and artist fields that a camera writes. */
function exif(b) {
  const i = b.indexOf('Exif\0\0', 0, 'latin1'); if (i < 0) return {}; const t = b.subarray(i + 6), le = t.toString('latin1', 0, 2) === 'II', u16 = (o) => (le ? t.readUInt16LE(o) : t.readUInt16BE(o)), u32 = (o) => (le ? t.readUInt32LE(o) : t.readUInt32BE(o)), out = {};
  try { const at = u32(4), n = u16(at); for (let k = 0; k < n && k < 200; k++) { const o = at + 2 + k * 12, tag = u16(o); if (tag !== 0x8298 && tag !== 0x013b) continue; const len = u32(o + 4), from = len <= 4 ? o + 8 : u32(o + 8); out[tag === 0x8298 ? 'rights' : 'by'] = t.toString('latin1', from, from + len).replace(/\0+/g, ' ').trim(); } } catch { /* damaged fields are no fields */ } return out;
}
/** What a picture file says about itself. */
export function pictureFacts(buffer, file = '') {
  const s = buffer.length > 6e6 ? Buffer.concat([buffer.subarray(0, 3e6), buffer.subarray(-3e6)]).toString('latin1') : buffer.toString('latin1'), x = exif(buffer), rights = field(s, 'dc:rights') || field(s, 'photoshop:Copyright') || x.rights || /tEXtCopyright\0([^\0]{2,120}?)(?=.{4}\0\0|$)/s.exec(s)?.[1] || null, by = field(s, 'dc:creator') || field(s, 'photoshop:Credit') || x.by || null, page = field(s, 'xmpRights:WebStatement') || field(s, 'cc:license') || /<cc:license rdf:resource="([^"]+)/i.exec(s)?.[1] || null;
  const agency = AGENCY.find(([re]) => re.test(basename(file)))?.[1] || null, made = MACHINE.test(s.slice(0, 200_000)) || /tEXtparameters\0/.test(s), signed = s.includes('c2pa') || s.includes('jumb'), a = about([rights, page].filter(Boolean).join(' ')), out = { kind: 'picture', name: basename(file), whose: by || rights, ...a, page, agency, machine: made, signed };
  if (a.state === 'ok') return made ? { ...out, why: 'made with a model: say so where people could take it for a photograph' } : out;
  if (/\b(comp|preview|watermark(ed)?|lowres|low-res|fpo)\b/i.test(basename(file)) && agency) return { ...out, state: 'stop', why: `it looks like an unpaid ${agency} preview` };
  return { ...out, why: a.why || (agency ? `it comes from ${agency}: keep the licence number and what it allows` : made ? 'made with a model: note which, under which terms, and tell people where they could take it for a photograph' : rights ? `it is marked "${rights.slice(0, 60)}"` : 'it says nothing about its owner') };
}

const SETS = [[/class="[^"]*\blucide\b/i, 'Lucide', 'ISC'], [/Font Awesome (Free|Pro)[^>]*/i, 'Font Awesome', null], [/tabler-icon|icon-tabler/i, 'Tabler Icons', 'MIT'], [/class="[^"]*\bfeather\b/i, 'Feather', 'MIT'], [/class="[^"]*\bbi bi-/i, 'Bootstrap Icons', 'MIT'], [/heroicon/i, 'Heroicons', 'MIT'], [/remixicon|class="[^"]*\bri-/i, 'Remix Icon', null], [/phosphor/i, 'Phosphor', 'MIT'], [/material[- ](?:symbols|design icons)/i, 'Material Symbols', 'Apache 2.0']];
/** What a drawing says about itself. */
export function svgFacts(text, file = '') {
  const set = SETS.find(([re]) => re.test(text)), a = about(text.slice(0, 4000)), page = field(text, 'cc:license'), out = { kind: 'drawing', name: basename(file), whose: field(text, 'dc:creator') || set?.[1] || null, ...a, page };
  if (set && /Font Awesome Pro/i.test(text)) return { ...out, state: 'ask', licence: null, why: 'Font Awesome Pro: only for those with a paid seat' }; if (a.state === 'ok') return out; if (a.state === 'stop') return out;
  if (set?.[2]) return { ...out, state: 'ok', licence: set[2], keep: 'its licence text' }; if (set) return { ...out, why: set[1] === 'Remix Icon' ? 'Remix Icon changed its licence in January 2026: not for logos or app icons, and the package page may still show the old one' : `${set[1]}: read its licence` };
  return { ...out, why: 'it says nothing about who drew it' };
}

/** RIGHTS.md → rows. A row without a licence does not count as an answer. */
export function readTable(text) {
  const rows = []; for (const l of String(text).split(/\r?\n/)) { if (!/^\|/.test(l) || /^\|\s*:?-/.test(l)) continue; const c = l.split(/(?<!\\)\|/).slice(1, -1).map((v) => v.trim().replace(/\\\|/g, '|')); if (c.length < 7 || c[0] === 'File') continue; rows.push({ file: c[0].replace(/^`|`$/g, ''), what: c[1], whose: c[2], licence: c[3], proof: c[4], until: c[5], note: c[6] }); } return rows;
}
const covers = (row, file) => { if (row.file === file) return true; if (!row.file.includes('*')) return false; const re = new RegExp(`^${row.file.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`); return re.test(file); };
const over = (until, today) => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(until || ''); return !!m && `${m[1]}-${m[2]}-${m[3] || '31'}` < today; };

/** What git is told to leave out is not handed to anybody, so it is not asked about. Without git, nothing is left out. */
function ignored(root) { const r = spawnSync('git', ['ls-files', '-z', '--others', '--ignored', '--exclude-standard', '--directory'], { cwd: root, encoding: 'utf8', windowsHide: true, timeout: 20_000, maxBuffer: 32 << 20 }); return new Set(r.status === 0 ? r.stdout.split('\0').filter(Boolean).map((f) => resolve(root, f)) : []); }

/** Everything in a folder that belongs to somebody: [{ file, kind, state, licence, whose, why, keep }], what needs a person first. */
export function scan(target, { today = new Date().toISOString().slice(0, 10), most = 4000 } = {}) {
  const root = resolve(target); if (!existsSync(root)) throw usage(`Nothing there: ${target}`); const files = [], one = statSync(root).isFile(), left = one ? new Set() : ignored(root), walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { if (files.length >= most) return; const f = join(d, e.name); if (left.has(f)) continue; if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(f); } else files.push(f); } }; if (one) files.push(root); else walk(root);
  const base = one ? resolve(root, '..') : root, table = existsSync(join(base, 'RIGHTS.md')) ? readTable(readFileSync(join(base, 'RIGHTS.md'), 'utf8')) : [], items = [], links = new Map();
  for (const f of files) {
    const ext = extname(f).toLowerCase(), file = relative(base, f).split('\\').join('/'); let it = null;
    if (FONTS.has(ext)) it = fontFacts(readFileSync(f)); else if (PICTURES.has(ext)) it = pictureFacts(readFileSync(f), file); else if (ext === '.svg') it = svgFacts(readFileSync(f, 'utf8'), file); else if (OTHER[ext]) { let said = ''; if (ext === '.gltf') { try { said = JSON.parse(readFileSync(f, 'utf8')).asset?.copyright || ''; } catch { /* unreadable is unanswered */ } } else if (ext === '.glb') { const b = readFileSync(f); said = /"copyright"\s*:\s*"([^"]{2,160})/.exec(b.subarray(0, 1e6).toString('utf8'))?.[1] || ''; } const a = about(said); it = { kind: OTHER[ext], name: basename(f), whose: said || null, ...a, why: a.why || (said ? `it is marked "${said.slice(0, 60)}"` : 'it says nothing about its owner') }; } else if (['.css', '.scss', '.html', '.htm', '.vue', '.svelte', '.jsx', '.tsx'].includes(ext) && statSync(f).size < 3e6) {
      for (const m of readFileSync(f, 'utf8').matchAll(/https?:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|p\.typekit\.net|fonts\.bunny\.net|cdn\.fontshare\.com|api\.fontshare\.com|use\.fontawesome\.com|kit\.fontawesome\.com|images\.unsplash\.com|images\.pexels\.com)[^\s"')]*/g)) { const k = m[1]; if (!links.has(k)) links.set(k, new Set()); links.get(k).add(file); }
    }
    if (!it) continue; const row = table.find((r) => covers(r, file)), item = { file, ...it };
    if (row?.licence) { Object.assign(item, { state: over(row.until, today) ? 'stop' : item.state === 'stop' && !row.proof ? 'stop' : 'ok', licence: row.licence, whose: row.whose || item.whose, proof: row.proof || null, until: row.until || null }); item.why = over(row.until, today) ? `the licence ended on ${row.until}` : item.state === 'stop' ? `${it.why}; the table gives no proof` : null; }
    items.push(item);
  }
  const rank = { stop: 0, ask: 1, ok: 2 }; items.sort((a, b) => rank[a.state] - rank[b.state] || a.file.localeCompare(b.file)); const lost = table.filter((r) => !r.file.includes('*') && !items.some((i) => i.file === r.file)).map((r) => r.file);
  return { root: base, items, links: [...links].map(([host, f]) => ({ host, files: [...f].slice(0, 3) })), lost, cut: files.length >= most };
}

const cell = (v) => String(v || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
/** RIGHTS.md with every file in it. Lines a person wrote are kept as they are. */
export function writeTable(result, before = '') {
  const rows = readTable(before), out = [...rows]; for (const i of result.items) if (!rows.some((r) => covers(r, i.file))) out.push({ file: i.file, what: [i.kind, i.kind === 'font' ? i.name : null].filter(Boolean).join(': '), whose: i.whose, licence: i.licence || '', proof: i.licence ? 'in the file' : i.page || '', until: i.licence ? 'always' : '', note: [i.why, i.keep ? `Send ${i.keep} with it.` : null].filter(Boolean).join('. ') });
  const head = /^\|\s*File\s*\|/m.exec(before), intro = head ? before.slice(0, head.index).trimEnd() : '# Rights\n\nWhose each file is, and what lets us use it. A line without a licence is not settled. `photos/*` covers a folder. Until is a date (2027-06-30) or "always".';
  let after = ''; if (head) { const lines = before.slice(head.index).split(/\r?\n/); const end = lines.findIndex((l) => !/^\|/.test(l)); after = end < 0 ? '' : lines.slice(end).join('\n').trim(); }
  return `${intro}\n\n| File | What | Whose | Licence | Proof | Until | Note |\n| --- | --- | --- | --- | --- | --- | --- |\n${out.map((r) => `| ${[r.file, r.what, r.whose, r.licence, r.proof, r.until, r.note].map(cell).join(' | ')} |`).join('\n')}\n${after ? `\n${after}\n` : ''}`;
}

export function report(r) {
  const n = (s) => r.items.filter((i) => i.state === s), out = [], show = (title, list, most = 14) => { if (!list.length) return; out.push(title); const same = new Map(); for (const i of list) { const k = `${i.kind}|${i.why}`; same.set(k, [...(same.get(k) || []), i]); } let c = 0; for (const [, g] of same) { if (c++ >= most) { out.push(`  and ${same.size - most} more reasons (--json lists them all)`); break; } out.push(`  ${g[0].file}${g.length > 1 ? ` and ${g.length - 1} more` : ''}${g[0].kind === 'font' && g[0].name ? ` (${g[0].name})` : ''}: ${g[0].why || 'no licence'}`); } out.push(''); };
  show('STOP: not to be used as it stands', n('stop')); show('ASK: nobody has said whose this is', n('ask')); const keep = [...new Set(n('ok').filter((i) => i.keep).map((i) => `${i.licence}: send ${i.keep} with it`))]; if (keep.length) out.push('Settled, with a duty', ...keep.map((k) => `  ${k}`), '');
  if (r.links.length) out.push('Loaded from elsewhere: a visitor’s address goes there on every visit', ...r.links.map((l) => `  ${l.host} (${l.files.join(', ')})`), ''); if (r.lost.length) out.push(`In the table but not in the folder: ${r.lost.slice(0, 5).join(', ')}${r.lost.length > 5 ? ` and ${r.lost.length - 5} more` : ''}`, '');
  out.push(`${r.items.length} files that belong to somebody: ${n('ok').length} settled, ${n('ask').length} to ask about, ${n('stop').length} to stop.${r.cut ? ' The folder is large: only the first part was read.' : ''}`); return out.join('\n');
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); };
  try {
    const json = flag('json'), write = flag('write'), help = flag('help'), odd = argv.find((a) => a.startsWith('--')); if (odd) throw usage(`${odd} is not an option of this command.`);
    if (!argv.length || help) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = help ? 0 : 2; } else {
      const r = scan(argv[0]), open = r.items.filter((i) => i.state !== 'ok').length, file = join(r.root, 'RIGHTS.md'); if (write) writeFileSync(file, writeTable(r, existsSync(file) ? readFileSync(file, 'utf8') : ''));
      console.log(json ? JSON.stringify({ ...r, wrote: write ? file : null }, null, 2) : `${report(r)}${write ? `\nWrote ${file}. Fill in the empty cells.` : open ? '\nAdd --write to get a table to fill in.' : ''}`); process.exitCode = open ? 1 : 0;
    }
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
