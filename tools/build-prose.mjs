#!/usr/bin/env node
/**
 * Copies assets/prose.css into templates/type/prose.html, so the template works as one file.
 *
 *   node tools/build-prose.mjs           write
 *   node tools/build-prose.mjs --check   exit 1 if the copy is out of date
 */
import { readFileSync, writeFileSync } from 'node:fs';

const at = (p) => new URL(`../skills/second-nature/${p}`, import.meta.url);
const read = (p) => readFileSync(at(p), 'utf8').replace(/\r\n/g, '\n');
const page = 'templates/type/prose.html';
const now = read(page);
const css = read('assets/prose.css').trim();
const next = now.replace(/(\/\* PROSE:START \*\/\n)[\s\S]*?(\/\* PROSE:END \*\/)/, (_, a, b) => `${a}${css}\n${b}`);

if (process.argv.includes('--check')) {
  if (next !== now) { console.error(`${page} is out of date. Run: node tools/build-prose.mjs`); process.exit(1); }
  console.log(`${page} matches assets/prose.css.`);
} else {
  writeFileSync(at(page), next);
  console.log(`${page} written.`);
}
