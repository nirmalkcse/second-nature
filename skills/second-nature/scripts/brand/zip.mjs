/**
 * second-nature · brand/zip.mjs
 *
 * Reads and writes ZIP files, with nothing to install. office.mjs uses it: a .pptx, .docx or .xlsx is a ZIP of XML.
 *
 *   zip([{ name, data, store? }])     → Buffer     data is a string or bytes; the smaller of stored and deflated is kept
 *   openZip(buffer, limits?)          → { names, has(name), size(name), read(name) }     inflates a part only when asked
 *   unzip(buffer, limits?)            → Map of name to Buffer, everything at once
 *   crc32(bytes) · partName(name)     the checksum; a name made safe, or an error
 *   LIMITS                            what is refused by default
 *
 * The same input always gives the same bytes: no clock is read, so two builds can be compared.
 * Reading trusts nothing the file says about itself. The list at the end of the file is the one that counts, and every
 * local header has to agree with it. Refused: parts that share bytes, parts that inflate to more than they declare,
 * names that climb out of the folder, two parts with one name, passwords, and files split over several disks.
 * Sizes come from the list, so archives written as a stream (with data descriptors) and Zip64 files read normally.
 * Errors carry the code EZIP.
 */
import zlib from 'node:zlib';

const MB = 1 << 20;
/** parts: how many. file, total: inflated bytes. ratio: inflated ÷ packed, asked only of parts over `small`. (convention) */
export const LIMITS = Object.freeze({ parts: 20_000, file: 256 * MB, total: 768 * MB, ratio: 400, small: 16 * MB });

const fail = (message) => Object.assign(new Error(message), { code: 'EZIP' });
const LOCAL = 0x04034b50, ENTRY = 0x02014b50, END = 0x06054b50, END64 = 0x06064b50, WHERE64 = 0x07064b50;
const UTF8 = 0x0800, MAX16 = 0xffff, MAX32 = 0xffffffff;

const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export function crc32(bytes) {
  if (zlib.crc32) return zlib.crc32(bytes);
  let c = MAX32; for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ MAX32) >>> 0;
}

/** Some old programs write backslashes: they are turned round first, and the rules are asked of the result. */
export function partName(raw) {
  const name = String(raw).replace(/\\/g, '/');
  // eslint-disable-next-line no-control-regex
  if (!name || /[\0-\x1f\x7f]/.test(name)) throw fail('A part of this file has an empty or unprintable name.');
  if (/^\/|^[a-z]:/i.test(name) || name.split('/').some((p) => p === '..' || p === '.')) throw fail(`The part "${raw}" points outside the file. Do not open this file.`);
  if (/\/\//.test(name)) throw fail(`The part name "${raw}" has an empty folder in it.`);
  return name;
}

/* ── Writing ── */

export function zip(entries) {
  const list = entries instanceof Map ? [...entries].map(([name, data]) => ({ name, data })) : entries;
  if (list.length >= MAX16) throw fail('More than 65,534 parts do not fit in a plain ZIP file.');
  const out = [], index = [], seen = new Set(); let at = 0;
  for (const { name: raw, data, store = false } of list) {
    const name = partName(raw), key = name.toLowerCase(), label = Buffer.from(name, 'utf8'), body = typeof data === 'string' ? Buffer.from(data, 'utf8') : Buffer.from(data.buffer ?? data, data.byteOffset, data.byteLength);
    if (seen.has(key)) throw fail(`Two parts are called "${name}".`); seen.add(key);
    const small = store || !body.length ? body : zlib.deflateRawSync(body, { level: 9 }), packed = small.length < body.length, kept = packed ? small : body;
    if (at + kept.length + 256 > MAX32) throw fail('More than 4 GB does not fit in a plain ZIP file.');
    const flags = label.length === name.length ? 0 : UTF8, head = Buffer.alloc(30), entry = Buffer.alloc(46), sum = crc32(body);
    // Both headers hold the same thirteen facts, two bytes later in the list. 0x21 is 1 January 1980, the first day ZIP can write.
    const facts = (b, i) => { b.writeUInt16LE(20, i); b.writeUInt16LE(flags, i + 2); b.writeUInt16LE(packed ? 8 : 0, i + 4); b.writeUInt16LE(0, i + 6); b.writeUInt16LE(0x21, i + 8); b.writeUInt32LE(sum, i + 10); b.writeUInt32LE(kept.length, i + 14); b.writeUInt32LE(body.length, i + 18); b.writeUInt16LE(label.length, i + 22); };
    head.writeUInt32LE(LOCAL, 0); facts(head, 4);
    entry.writeUInt32LE(ENTRY, 0); entry.writeUInt16LE(20, 4); facts(entry, 6); entry.writeUInt32LE(at, 42);
    out.push(head, label, kept); index.push(entry, label); at += 30 + label.length + kept.length;
  }
  const size = index.reduce((n, b) => n + b.length, 0), end = Buffer.alloc(22);
  end.writeUInt32LE(END, 0); end.writeUInt16LE(list.length, 8); end.writeUInt16LE(list.length, 10); end.writeUInt32LE(size, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...out, ...index, end]);
}

/* ── Reading ── */

const big = (b, at) => { const n = b.readBigUInt64LE(at); if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw fail('A size in this file is impossibly large.'); return Number(n); };

/** Where the list of parts starts, how long it is and how many it holds. */
function listing(b) {
  if (b.length < 22) throw fail('This is not a ZIP file: it is too short.');
  let e = -1;
  for (let i = b.length - 22, low = Math.max(0, b.length - 22 - MAX16); i >= low; i--) if (b.readUInt32LE(i) === END && i + 22 + b.readUInt16LE(i + 20) <= b.length) { e = i; break; }
  if (e < 0) throw fail(b.readUInt32LE(0) === LOCAL ? 'The end of this ZIP file is missing: it was probably cut off while downloading or copying.' : 'This is not a ZIP file.');
  let disks = b.readUInt16LE(e + 4) | b.readUInt16LE(e + 6), count = b.readUInt16LE(e + 10), size = b.readUInt32LE(e + 12), start = b.readUInt32LE(e + 16), limit = e;
  if ((count === MAX16 || size === MAX32 || start === MAX32) && e >= 20 && b.readUInt32LE(e - 20) === WHERE64) {
    const w = big(b, e - 12); if (w + 56 > e - 20 || b.readUInt32LE(w) !== END64) throw fail('The Zip64 record of this file is damaged.');
    disks = b.readUInt32LE(w + 16) | b.readUInt32LE(w + 20); count = big(b, w + 32); size = big(b, w + 40); start = big(b, w + 48); limit = w;
  }
  if (disks) throw fail('This ZIP file is split over several disks. Join the pieces first.');
  if (start + size > limit) throw fail('The list of parts lies outside the file: it is damaged.');
  return { count, start, stop: start + size };
}

const strict = new TextDecoder('utf-8', { fatal: true });
const nameOf = (bytes) => { try { return strict.decode(bytes); } catch { return bytes.toString('latin1'); } };

export function openZip(input, limits = {}) {
  const b = Buffer.isBuffer(input) ? input : Buffer.from(input.buffer ?? input, input.byteOffset, input.byteLength), most = { ...LIMITS, ...limits };
  const { count, start, stop } = listing(b), parts = new Map(), lower = new Set(), ranges = []; let at = start, total = 0;
  if (count > most.parts) throw fail(`This file claims ${count.toLocaleString('en-GB')} parts; the limit is ${most.parts.toLocaleString('en-GB')}.`);
  for (let i = 0; i < count; i++) {
    if (at + 46 > stop || b.readUInt32LE(at) !== ENTRY) throw fail('The list of parts is damaged.');
    const flags = b.readUInt16LE(at + 8), method = b.readUInt16LE(at + 10), sum = b.readUInt32LE(at + 16), n = b.readUInt16LE(at + 28), x = b.readUInt16LE(at + 30), next = at + 46 + n + x + b.readUInt16LE(at + 32);
    let packed = b.readUInt32LE(at + 20), size = b.readUInt32LE(at + 24), local = b.readUInt32LE(at + 42);
    if (next > stop) throw fail('The list of parts is damaged.');
    const label = b.subarray(at + 46, at + 46 + n);
    for (let e = at + 46 + n, end = e + x; e + 4 <= end;) {
      const id = b.readUInt16LE(e), len = b.readUInt16LE(e + 2); if (e + 4 + len > end) break;
      if (id === 1) { let p = e + 4; const take = (was) => { if (was !== MAX32) return was; if (p + 8 > e + 4 + len) throw fail('A Zip64 size is missing.'); p += 8; return big(b, p - 8); }; size = take(size); packed = take(packed); local = take(local); }
      e += 4 + len;
    }
    at = next;
    const name = partName(nameOf(label));
    if (flags & 1) throw fail('This file is protected by a password. Save a copy without one and try again.');
    if (local + 30 > start || b.readUInt32LE(local) !== LOCAL) throw fail(`The part "${name}" does not start where the list says.`);
    const ln = b.readUInt16LE(local + 26), from = local + 30 + ln + b.readUInt16LE(local + 28);
    if (!label.equals(b.subarray(local + 30, local + 30 + ln))) throw fail(`The part "${name}" has another name in its own header. Do not open this file.`);
    if (from + packed > start) throw fail(`The part "${name}" runs past the end of the data.`);
    ranges.push([local, from + packed, name]);
    if (name.endsWith('/')) { if (size) throw fail(`The folder "${name}" has contents of its own.`); continue; }
    if (method !== 0 && method !== 8) throw fail(`The part "${name}" is packed in a way (${method}) that Office files do not use.`);
    if (method === 0 && packed !== size) throw fail(`The part "${name}" is stored whole but gives two sizes.`);
    if (lower.has(name.toLowerCase())) throw fail(`Two parts are called "${name}". Do not open this file.`); lower.add(name.toLowerCase());
    if (size > most.file) throw fail(`The part "${name}" would unpack to ${Math.round(size / MB)} MB; the limit is ${Math.round(most.file / MB)} MB.`);
    if (size > most.small && size / Math.max(1, packed) > most.ratio) throw fail(`The part "${name}" unpacks to ${Math.round(size / Math.max(1, packed))} times its size, which real documents do not do.`);
    if ((total += size) > most.total) throw fail(`This file would unpack to more than ${Math.round(most.total / MB)} MB.`);
    parts.set(name, { method, sum, packed, size, from });
  }
  ranges.sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < ranges.length; i++) if (ranges[i][0] < ranges[i - 1][1]) throw fail(`The parts "${ranges[i - 1][2]}" and "${ranges[i][2]}" share the same bytes. Do not open this file.`);

  const read = (name) => {
    const p = parts.get(name); if (!p) throw fail(`There is no part "${name}" in this file.`);
    const raw = b.subarray(p.from, p.from + p.packed); let data = raw;
    if (p.method === 8) {
      try { data = zlib.inflateRawSync(raw, { maxOutputLength: Math.max(1, p.size) }); } catch (e) { throw fail(e.code === 'ERR_BUFFER_TOO_LARGE' ? `The part "${name}" is larger than it says. Do not open this file.` : `The part "${name}" is damaged and could not be unpacked.`); }
      if (data.length !== p.size) throw fail(`The part "${name}" is not the size it says.`);
    }
    if (crc32(data) !== p.sum) throw fail(`The part "${name}" is damaged: its checksum does not match.`);
    return data;
  };
  return { names: [...parts.keys()], has: (name) => parts.has(name), size: (name) => parts.get(name)?.size, read };
}

export const unzip = (input, limits) => { const z = openZip(input, limits); return new Map(z.names.map((n) => [n, z.read(n)])); };
