#!/usr/bin/env node
/**
 * second-nature · learn.mjs
 *
 * What a project remembers about its own design work, and the few lessons worth carrying forward.
 * The other scripts add to the trace as they run; you add what the person said.
 *
 *   node learn.mjs note <chosen|corrected|praised|dropped> "what they said" [--on <component>]
 *   node learn.mjs lessons [--write]      what keeps happening; --write saves them to .second-nature/lessons.md
 *   node learn.mjs trace [--last 20]      the record, newest last
 *   --json on any command prints data. --dir names another project folder.
 *
 * The trace is a file in the project (.second-nature/trace.jsonl). Nothing is sent anywhere.
 * A lesson needs a person's correction, or the same fault in three pieces of work. At most twelve are
 * kept, because a long list is not read.
 *
 * Exports: record, read, lessons, rounds. Importing runs nothing.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const FOLDER = '.second-nature';
export const KINDS = Object.freeze(['chosen', 'corrected', 'praised', 'dropped']);
const at = (dir, name) => join(resolve(dir), FOLDER, name);

/** Add one event. Only writes when the project already has the folder, or `create` is set, so a one-off run leaves nothing behind. */
export function record(event, { dir = '.', create = false } = {}) {
  const file = at(dir, 'trace.jsonl');
  if (!existsSync(dirname(file))) { if (!create) return null; mkdirSync(dirname(file), { recursive: true }); }
  const row = { at: new Date().toISOString().slice(0, 19), ...event };
  appendFileSync(file, `${JSON.stringify(row)}\n`);
  return row;
}

/** Every event, oldest first. Damaged lines are skipped, not fatal. */
export function read({ dir = '.' } = {}) {
  const file = at(dir, 'trace.jsonl');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
}

/** How many times the gate has seen this file since it last got through. */
export function rounds(target, events) {
  let n = 0;
  for (const e of events) if (e.kind === 'gate' && e.target === target) n = e.status === 'through' ? 0 : n + 1;
  return n;
}

/** Lessons with their evidence: { say, why, seen, from: 'person' | 'pattern' }, strongest first. */
export function lessons(events, { min = 3, max = 12 } = {}) {
  const out = [];
  const said = new Map();
  for (const e of events) if (e.kind === 'corrected' || e.kind === 'praised') {
    const key = `${e.kind}|${(e.on || '').toLowerCase()}|${e.said.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()}`;
    const s = said.get(key) || { say: `${e.kind === 'praised' ? 'Keep doing' : 'They asked for'}${e.on ? ` (${e.on})` : ''}: ${e.said}`, why: 'said by the person', seen: 0, from: 'person' };
    s.seen++; said.set(key, s);
  }
  out.push(...said.values());
  // The same fault in different files is a habit. The same file failing three times is one unfinished page.
  const faults = new Map();
  for (const e of events) if (e.kind === 'gate') for (const f of [...(e.stops || []), ...(e.marks || [])]) {
    const s = faults.get(f.id) || { say: f.said, files: new Set() }; s.files.add(e.target); faults.set(f.id, s);
  }
  for (const f of faults.values()) if (f.files.size >= min) out.push({ say: `Check before showing: ${f.say}`, why: `stopped ${f.files.size} pieces of work`, seen: f.files.size, from: 'pattern' });
  return out.sort((a, b) => (a.from === b.from ? b.seen - a.seen : a.from === 'person' ? -1 : 1)).slice(0, max);
}

const page = (list) => `# Lessons for this project\n\nWritten by learn.mjs from .second-nature/trace.jsonl. Read before designing here. Delete any that is wrong.\n\n${list.map((l) => `- ${l.say} (${l.why}${l.seen > 1 && l.from === 'person' ? `, ${l.seen} times` : ''})`).join('\n')}\n`;

function main(argv) {
  const take = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : d; };
  const has = (n) => { const i = argv.indexOf(`--${n}`); if (i < 0) return false; argv.splice(i, 1); return true; };
  const json = has('json'), write = has('write'), dir = take('dir', '.'), on = take('on'), last = Number(take('last', 20));
  const [command, ...rest] = argv; const print = (d, t) => console.log(json ? JSON.stringify(d, null, 2) : t);
  if (command === 'note') {
    const [kind, ...words] = rest; const said = words.join(' ').trim();
    if (!KINDS.includes(kind) || !said) throw new Error(`note needs one of ${KINDS.join(', ')}, then what was said.`);
    const row = record({ kind, said, ...(on ? { on } : {}) }, { dir, create: true }); print(row, `noted: ${kind}, ${said}`);
  } else if (command === 'trace') {
    const rows = read({ dir }).slice(-last);
    print(rows, rows.map((e) => `${e.at}  ${e.kind.padEnd(9)} ${e.said || [e.target && basename(e.target), e.status, e.door && `at ${e.door}`, e.drawn && `drawn: ${e.drawn.join(' | ')}`].filter(Boolean).join(' ')}`).join('\n') || 'Nothing recorded yet.');
  } else if (command === 'lessons') {
    const list = lessons(read({ dir }));
    if (write && list.length) { mkdirSync(dirname(at(dir, 'x')), { recursive: true }); writeFileSync(at(dir, 'lessons.md'), page(list)); }
    print(list, list.length ? `${list.map((l) => `· ${l.say}\n    ${l.why}`).join('\n')}${write ? `\n\nwrote ${FOLDER}/lessons.md` : ''}` : 'No lessons yet: that takes a correction, or the same fault in three pieces of work.');
  } else {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(7, 11).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
    process.exitCode = command ? 2 : 0;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
