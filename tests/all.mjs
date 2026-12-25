// Run: npm test   (or node tests/all.mjs quality cli)   — every *.test.mjs, several at a time; a failing one is printed in full
import { readdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url)), only = process.argv.slice(2);
const queue = readdirSync(here).filter((f) => f.endsWith('.test.mjs') && (!only.length || only.some((o) => f.startsWith(o))));
if (!queue.length) { console.error('No test file matches.'); process.exit(2); }
const failed = [], total = queue.length, began = Date.now();
const worker = async () => {
  for (let f; (f = queue.shift());) await new Promise((done) => {
    execFile(process.execPath, [here + f], { cwd: fileURLToPath(new URL('..', import.meta.url)), maxBuffer: 64 << 20, timeout: 300_000, windowsHide: true, env: { ...process.env, SN_RECORD: process.env.SN_RECORD ?? '0' } }, (error, out, err) => {
      if (error) { failed.push(f); console.log(`FAIL  ${f}\n${out}${err}`); } else console.log(`ok    ${f}`);
      done();
    });
  });
};
await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 1)) }, worker));
console.log(`\n${total - failed.length} of ${total} suites passed in ${Math.round((Date.now() - began) / 1000)} s${failed.length ? `. Failed: ${failed.join(', ')}` : ''}`);
process.exitCode = failed.length ? 1 : 0;
