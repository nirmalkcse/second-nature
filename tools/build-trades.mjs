#!/usr/bin/env node
/**
 * second-nature · tools/build-trades.mjs
 *
 * Writes assets/trades.json from tools/trades.src.txt: what people want from each trade, what its pages usually look like,
 * where a true thing hides, and the one question worth asking. All of it is judgement, and says so in the file.
 *
 *   node tools/build-trades.mjs [--check]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('./trades.src.txt', import.meta.url)), out = fileURLToPath(new URL('../skills/second-nature/assets/trades.json', import.meta.url));
const list = (t) => t.split(';').map((x) => x.trim()).filter(Boolean);
export function parse(text) {
  return text.replace(/\r\n/g, '\n').split(/\n\s*\n/).map((b) => b.split('\n').filter((l) => l && !l.startsWith('#'))).filter((b) => b.length).map((b) => {
    const [name, words] = b[0].split(' | '), get = (k) => { const l = b.find((x) => x.startsWith(`${k}: `)); if (!l) throw new Error(`${name}: no "${k}"`); return l.slice(k.length + 2); }, [ask, other] = get('ask').split(' | else: ');
    if (!other) throw new Error(`${name}: the question needs an answer to assume`); return { id: name.trim().replace(/ /g, '-'), name: name.trim(), words: words.split(',').map((w) => w.trim()), wants: list(get('wants')), usual: list(get('usual')), true: list(get('true')), ask: ask.trim(), else: other.trim(), ...(b.some((x) => x.startsWith('parts: ')) && { parts: get('parts').split(',').map((x) => x.trim()).filter(Boolean) }) };
  });
}
const text = `{\n  "about": "Judgement, not measurement: written by the maintainers from looking at many such pages. Change it, or put your own in .second-nature/trades.json. Built from tools/trades.src.txt.",\n  "trades": [\n${parse(readFileSync(src, 'utf8')).map((t) => `    ${JSON.stringify(t)}`).join(',\n')}\n  ]\n}\n`;
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--check')) { if (readFileSync(out, 'utf8').replace(/\r\n/g, '\n') !== text) { console.error('assets/trades.json is stale: node tools/build-trades.mjs'); process.exitCode = 1; } } else { writeFileSync(out, text); console.log(`trades.json: ${parse(readFileSync(src, 'utf8')).length} trades, ${text.length} bytes`); }
}
