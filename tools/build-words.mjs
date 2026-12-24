#!/usr/bin/env node
/**
 * second-nature · tools/build-words.mjs
 *
 * Writes assets/words.json from tools/words.src.txt: what people usually mean by a vague word for a design ("make it pop",
 * "more premium"), the first changes to try, what it is mistaken for, how to see that it worked, and what is known.
 * Each source says how far it was read. Where there is none, it says convention.
 *
 *   node tools/build-words.mjs [--check]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('./words.src.txt', import.meta.url)), out = fileURLToPath(new URL('../skills/second-nature/assets/words.json', import.meta.url));
const list = (t) => t.split(';').map((x) => x.trim()).filter(Boolean);
export function parse(text) {
  return text.replace(/\r\n/g, '\n').split(/\n\s*\n/).map((b) => b.split('\n').filter((l) => l && !l.startsWith('#'))).filter((b) => b.length).map((b) => {
    const kind = / \| kind: (\w+)$/.exec(b[0])?.[1]; if (kind) b.shift(); // "id | kind: reader" stands above the block of a word that is not a feeling
    const [id, words] = b[0].split(' | '), get = (k) => { const l = b.find((x) => x.startsWith(`${k}: `)); if (!l) throw new Error(`${id}: no "${k}"`); return l.slice(k.length + 2); }, said = words.split(',').map((w) => w.trim()).filter(Boolean);
    return { id: id.trim(), kind: kind || 'feel', words: said.map((w) => w.replace(/^-/, '')), against: said.filter((w) => w.startsWith('-')).map((w) => w.slice(1)), means: get('means'), try: list(get('try')), not: list(get('not')), check: get('check'), because: get('because') };
  });
}
/** A saying may stand twice only as a complaint under one word and a wish under another. */
export function doubles(words) { const seen = new Map(), out = []; for (const w of words) for (const x of w.words) { const now = w.against.includes(x); if (seen.has(x) && seen.get(x).now === now) out.push(`"${x}" stands under ${seen.get(x).id} and ${w.id}`); seen.set(x, { id: w.id, now }); } return out; }
const text = `{\n  "about": "What people usually mean by a vague word for a design, and the first changes to try: how it should feel, who it is for, what they point at, which colours. A saying listed under against is a complaint. Each reason says how far its source was read: (read), (abstract) or (convention). Change it, or put your own in .second-nature/words.json. Built from tools/words.src.txt.",\n  "words": [\n${parse(readFileSync(src, 'utf8')).map((t) => `    ${JSON.stringify(t)}`).join(',\n')}\n  ]\n}\n`;
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const twice = doubles(parse(readFileSync(src, 'utf8'))); if (twice.length) { console.error(twice.join('\n')); process.exit(1); }
  if (process.argv.includes('--check')) { if (readFileSync(out, 'utf8').replace(/\r\n/g, '\n') !== text) { console.error('assets/words.json is stale: node tools/build-words.mjs'); process.exitCode = 1; } } else { writeFileSync(out, text); console.log(`words.json: ${parse(readFileSync(src, 'utf8')).length} words, ${text.length} bytes`); }
}
