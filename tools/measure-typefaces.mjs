#!/usr/bin/env node
/**
 * Measure every face named in tools/typefaces.src.mjs and write tools/typefaces.measured.json.
 *
 *   node tools/measure-typefaces.mjs              measure faces that are missing from the file
 *   node tools/measure-typefaces.mjs --all        measure everything again
 *
 * Needs the network; the build does not. Nothing it downloads is kept. For each family it reads
 *   the licence field, file names and source   github.com/google/fonts, METADATA.pb
 *   axes, weights and scripts                  fonts.google.com/metadata/fonts
 *   OpenType features                          the font file in the repository, and the one the Google
 *                                              Fonts service sends, which leaves many features out
 *   metrics and average letter width           the served file at each weight, so a variable face is
 *                                              measured at the weight that is used, not at its lightest;
 *                                              also at every width, slope and optical size a set asks for
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOICES, PAIRS } from './typefaces.src.mjs';
import { stylesOf, styleKey } from './typefaces-style.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'typefaces.measured.json');
const REPO = 'https://raw.githubusercontent.com/google/fonts/main';
const CSS = 'https://fonts.googleapis.com/css2';
const slug = (f) => f.toLowerCase().replace(/[^a-z0-9]/g, '');

async function get(url, as = 'text') {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'curl/8' } }); // an old agent is sent plain TrueType
      if (r.status === 404 || r.status === 400) return null;
      if (!r.ok) throw new Error(`${r.status}`);
      return as === 'text' ? await r.text() : Buffer.from(await r.arrayBuffer());
    } catch (e) { if (i > 3) throw new Error(`${url}: ${e.message}`); await new Promise((d) => setTimeout(d, 600 * (i + 1))); }
  }
}

/* ── a small TrueType reader ───────────────────────────────────────────── */

// Letter shares of ordinary English text, with the space: enough to predict the length of a line.
const SHARE = { ' ': 18, e: 10.4, t: 7.4, a: 6.6, o: 6.2, n: 5.8, i: 5.7, s: 5.2, r: 4.9, h: 5, l: 3.3, d: 3.5, u: 2.3, c: 2.2, m: 2, f: 1.8, w: 1.9, y: 1.6, g: 1.6, p: 1.6, b: 1.2, v: 0.8, k: 0.6 };

/** `at` ({ wght: 700, opsz: 1200 }) moves a variable font to a place in its design space; only letter widths follow. */
export function readFont(b, at) {
  const tables = {};
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const at = 12 + i * 16;
    tables[b.toString('latin1', at, at + 4).trim()] = b.readUInt32BE(at + 8);
  }
  const { head, hhea, hmtx, cmap, loca, glyf, GSUB } = tables;
  const os2 = tables['OS/2'];
  const em = b.readUInt16BE(head + 18);
  const long = b.readInt16BE(head + 50);
  const metrics = b.readUInt16BE(hhea + 34);
  const map = new Map();
  for (let i = 0; i < b.readUInt16BE(cmap + 2); i++) {
    const s = cmap + b.readUInt32BE(cmap + 8 + i * 8);
    if (b.readUInt16BE(s) !== 4) continue;
    const n = b.readUInt16BE(s + 6) / 2;
    for (let k = 0; k < n; k++) {
      const end = b.readUInt16BE(s + 14 + k * 2), start = b.readUInt16BE(s + 16 + n * 2 + k * 2);
      const delta = b.readUInt16BE(s + 16 + n * 4 + k * 2), ro = s + 16 + n * 6 + k * 2, range = b.readUInt16BE(ro);
      for (let c = start; c <= end && c < 0x250; c++) {
        let g = range ? b.readUInt16BE(ro + range + (c - start) * 2) : c;
        if (g || !range) g = (g + delta) & 0xffff;
        if (g) map.set(c, g);
      }
    }
  }
  const glyph = (ch) => map.get(ch.codePointAt(0)) || 0;
  const shift = at && tables.HVAR ? advances(b, tables, at) : () => 0;
  const width = (ch) => (b.readUInt16BE(hmtx + Math.min(glyph(ch), metrics - 1) * 4) + shift(glyph(ch))) / em;
  const box = (ch) => {
    if (!glyf) return null;
    const at = (g) => (long ? b.readUInt32BE(loca + g * 4) : b.readUInt16BE(loca + g * 2) * 2);
    const o = glyf + at(glyph(ch));
    return { low: b.readInt16BE(o + 4) / em, high: b.readInt16BE(o + 8) / em };
  };
  const features = new Set();
  if (GSUB) {
    const list = GSUB + b.readUInt16BE(GSUB + 6);
    for (let i = 0; i < b.readUInt16BE(list); i++) features.add(b.toString('latin1', list + 2 + i * 6, list + 6 + i * 6));
  }
  const total = Object.values(SHARE).reduce((a, x) => a + x, 0);
  const digits = [...'0123456789'].map(width);
  const typo = b.readUInt16BE(os2 + 62) & 128; // USE_TYPO_METRICS
  return {
    features: [...features].sort(),
    width: Object.entries(SHARE).reduce((n, [c, share]) => n + width(c) * share, 0) / total,
    capsWidth: Object.entries(SHARE).reduce((n, [c, share]) => n + width(c.toUpperCase()) * share, 0) / total,
    ascent: b.readInt16BE(typo ? os2 + 68 : hhea + 4) / em,
    descent: -b.readInt16BE(typo ? os2 + 70 : hhea + 6) / em,
    gap: b.readInt16BE(typo ? os2 + 72 : hhea + 8) / em,
    xHeight: box('x')?.high, capHeight: box('H')?.high,
    tall: Math.max(...[...'bdfhklÅ'].map((c) => box(c)?.high ?? 0)), deep: -Math.min(...[...'gjpqy'].map((c) => box(c)?.low ?? 0)),
    oldstyle: box('3') ? box('3').low < -0.05 : false,
    tabular: Math.max(...digits) - Math.min(...digits) < 0.004,
  };
}

/** How much wider or narrower each glyph gets at a place in the design space: fvar, avar and HVAR. */
function advances(b, { fvar, avar, HVAR }, at) {
  const fixed = (o) => b.readInt32BE(o) / 65536, f2 = (o) => b.readInt16BE(o) / 16384;
  const count = b.readUInt16BE(fvar + 8), size = b.readUInt16BE(fvar + 10), first = fvar + b.readUInt16BE(fvar + 4);
  let seg = avar && avar + 8;
  const place = Array.from({ length: count }, (_, i) => {
    const o = first + i * size, tag = b.toString('latin1', o, o + 4), [low, normal, high] = [fixed(o + 4), fixed(o + 8), fixed(o + 12)];
    const v = Math.min(high, Math.max(low, at[tag] ?? normal));
    let n = v < normal ? (v - normal) / (normal - low) : v > normal ? (v - normal) / (high - normal) : 0;
    if (avar) {
      const pairs = Array.from({ length: b.readUInt16BE(seg) }, (__, k) => [f2(seg + 2 + k * 4), f2(seg + 4 + k * 4)]);
      seg += 2 + pairs.length * 4;
      const k = pairs.findIndex(([from]) => from >= n);
      if (k > 0) { const [[a, x], [c, y]] = [pairs[k - 1], pairs[k]]; n = x + ((n - a) / (c - a)) * (y - x); } else if (k === 0) [, n] = pairs[0];
    }
    return n;
  });
  const store = HVAR + b.readUInt32BE(HVAR + 4), mapAt = b.readUInt32BE(HVAR + 8);
  const regions = store + b.readUInt32BE(store + 2);
  const scalar = (r) => place.reduce((s, v, i) => {
    const o = regions + 4 + (r * count + i) * 6, [a, p, c] = [f2(o), f2(o + 2), f2(o + 4)];
    if (p === 0 || v === p) return s;
    if (v <= a || v >= c) return 0;
    return s * (v < p ? (v - a) / (p - a) : (c - v) / (c - p));
  }, 1);
  return (glyph) => {
    let [outer, inner] = [0, glyph];
    if (mapAt) {
      const m = HVAR + mapAt, format = b[m], entry = b[m + 1], n = format ? b.readUInt32BE(m + 2) : b.readUInt16BE(m + 2);
      const bytes = ((entry >> 4) & 3) + 1, bits = (entry & 15) + 1, x = b.readUIntBE(m + (format ? 6 : 4) + Math.min(glyph, n - 1) * bytes, bytes);
      [outer, inner] = [x >> bits, x & ((1 << bits) - 1)];
    }
    const d = store + b.readUInt32BE(store + 8 + outer * 4), words = b.readUInt16BE(d + 2) & 0x7fff, long = b.readUInt16BE(d + 2) & 0x8000, list = b.readUInt16BE(d + 4);
    const [wide, thin] = long ? [4, 2] : [2, 1];
    let o = d + 6 + list * 2 + inner * (words * wide + (list - words) * thin), sum = 0;
    for (let i = 0; i < list; i++) { const w = i < words ? wide : thin; sum += b.readIntBE(o, w) * scalar(b.readUInt16BE(d + 6 + i * 2)); o += w; }
    return sum;
  };
}

const round = (n) => (typeof n === 'number' ? Number(n.toFixed(4)) : n);
const KEEP = /^(smcp|c2sc|pcap|onum|lnum|tnum|pnum|dlig|hlig|hist|swsh|cswh|titl|case|salt|zero|frac|ornm|ss\d\d|cv\d\d)$/;

// Lower-case tags first, then upper-case, each in order: the order the service insists on.
const ordered = (tags) => tags.sort((a, b) => (/^[a-z]/.test(a) === /^[a-z]/.test(b) ? (a < b ? -1 : 1) : /^[a-z]/.test(a) ? -1 : 1));

async function measure(family, meta, wanted) {
  const id = slug(family);
  let source, text;
  for (const kind of ['ofl', 'apache', 'ufl']) {
    text = await get(`${REPO}/${kind}/${id}/METADATA.pb`);
    if (text) { source = `${kind}/${id}`; break; }
  }
  if (!text) throw new Error(`${family}: no folder in google/fonts`);
  const files = [...text.matchAll(/style: "(\w+)"\s+weight: (\d+)\s+filename: "([^"]+)"/g)].map(([, style, weight, file]) => ({ style, weight: Number(weight), file }));
  const upright = files.filter((f) => f.style === 'normal').sort((a, b) => Math.abs(a.weight - 400) - Math.abs(b.weight - 400))[0];
  const own = readFont(await get(`${REPO}/${source}/${encodeURIComponent(upright.file)}`, 'bytes'));
  const italicFile = files.find((f) => f.style === 'italic');
  const ownItalic = italicFile && readFont(await get(`${REPO}/${source}/${encodeURIComponent(italicFile.file)}`, 'bytes'));
  const styles = Object.keys(meta.fonts);
  const weights = styles.filter((s) => !s.endsWith('i')).map(Number).sort((a, b) => a - b);
  const near = (w) => weights.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  const width = {};
  let served;
  const plainStyles = [...new Set([near(400), near(700), near(900)])].map((weight) => ({ family, weight, axes: {} }));
  for (const style of [...plainStyles, ...wanted]) {
    if (width[styleKey(style)] !== undefined) continue;
    if (!weights.includes(style.weight)) throw new Error(`${family}: a set asks for weight ${style.weight}, which it does not have`);
    const value = { ...style.axes, ...(style.italic ? { ital: 1 } : {}), wght: style.weight };
    const tags = ordered(Object.keys(value));
    const css = await get(`${CSS}?family=${encodeURIComponent(family)}:${tags.join(',')}@${tags.map((t) => value[t]).join(',')}`);
    const url = css?.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    // Some variable faces are only sent whole, to browsers. Those are measured in the repository file.
    const f = url ? readFont(await get(url, 'bytes')) : readFont(await get(`${REPO}/${source}/${encodeURIComponent((style.italic ? italicFile : upright).file)}`, 'bytes'), value);
    served ??= f;
    width[styleKey(style)] = round(style.caps ? f.capsWidth : f.width);
  }
  return {
    licence: text.match(/^license: "(\w+)"/m)[1] === 'OFL' ? 'OFL-1.1' : 'Apache-2.0',
    source, file: upright.file, ...(italicFile ? { italicFile: italicFile.file } : {}),
    axes: Object.fromEntries(meta.axes.map((a) => [a.tag, [a.min, a.defaultValue, a.max]])),
    weights, italic: Boolean(italicFile), scripts: meta.subsets.filter((s) => !/^(menu|latin|latin-ext)$/.test(s)),
    features: own.features.filter((f) => KEEP.test(f)),
    ...(ownItalic ? { italicFeatures: ownItalic.features.filter((f) => KEEP.test(f) && !own.features.includes(f)) } : {}),
    served: served.features.filter((f) => KEEP.test(f)),
    ...Object.fromEntries(['xHeight', 'capHeight', 'tall', 'deep', 'ascent', 'descent', 'gap'].map((k) => [k, round(served[k])])),
    oldstyle: served.oldstyle, tabular: served.tabular, width,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const have = existsSync(OUT) && !process.argv.includes('--all') ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
  const wanted = VOICES.flatMap((v) => v.faces.trim().split('\n').map((l) => l.split('|')[0].trim()));
  const list = JSON.parse((await get('https://fonts.google.com/metadata/fonts')).replace(/^\)\]\}'/, '')).familyMetadataList;
  const byName = new Map(list.map((f) => [f.family, f]));
  const styles = PAIRS.flatMap((p) => Object.values(stylesOf(p)));
  const todo = wanted.filter((f) => !have[f] || styles.some((s) => s.family === f && have[f].width[styleKey(s)] === undefined));
  const failed = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let f; (f = todo.shift()); ) {
      try { if (!byName.has(f)) throw new Error(`${f}: not in the Google Fonts list`); have[f] = await measure(f, byName.get(f), styles.filter((s) => s.family === f)); process.stdout.write('.'); } catch (e) { failed.push(e.message); }
    }
  }));
  const rows = wanted.filter((f) => have[f]).sort().map((f) => `${JSON.stringify(f)}: ${JSON.stringify(have[f])}`);
  writeFileSync(OUT, `{\n${rows.join(',\n')}\n}\n`);
  console.log(`\n${rows.length} faces measured, ${failed.length} failed.${failed.length ? `\n${failed.join('\n')}` : ''}`);
  process.exitCode = failed.length ? 1 : 0;
}
