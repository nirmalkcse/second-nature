// Run: node tests/faults.test.mjs  Every fault the loop can report has its place in the library or is said to have none, every place exists, and the loop hands it over under the fault
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from '../skills/second-nature/scripts/map.mjs';
import { helpFor, report } from '../skills/second-nature/scripts/next.mjs';
import { load as snippets } from '../skills/second-nature/scripts/snippet.mjs';
import { findCommand } from '../src/cli/registry.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const SK = fileURLToPath(new URL('../skills/second-nature/', import.meta.url)), src = (f) => readFileSync(join(SK, 'scripts', f), 'utf8'), table = JSON.parse(readFileSync(join(SK, 'assets', 'faults.json'), 'utf8')).faults;
const map = (...a) => { const r = spawnSync(process.execPath, [join(SK, 'scripts', 'map.mjs'), ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };

console.log('The table');
test('every fault that the checkers can name stands in the table, and the table names no other', () => {
  const gate = src('gate.mjs'), floor = gate.slice(gate.indexOf('export function floor('), gate.indexOf('export function floor(') + 6000);
  const named = new Set([...[...src('eye/checks.mjs').matchAll(/add\('([a-z-]+)'/g)].map((m) => m[1]), ...[...src('try.mjs').matchAll(/add\('([a-z-]+)'/g)].map((m) => m[1]), ...[...floor.matchAll(/c\('([a-z-]+)',/g)].map((m) => m[1]), 'declare', 'sameness', 'words-nothing', 'words-twice']);
  assert.ok(named.size >= 60, `${named.size} faults found in the checkers`); for (const id of named) assert.ok(table[id], `${id} has no entry: give it its section in assets/faults.json, or say that the library holds nothing for it (none)`);
  for (const id of Object.keys(table)) assert.ok(named.has(id), `${id} is in the table and no checker reports it`);
});
test('every entry points at a section that is there under exactly that heading, at something to copy that exists, and at a command that exists', () => {
  const parts = new Set(snippets().keys()); let withSection = 0;
  for (const [id, e] of Object.entries(table)) {
    if (e.none) { assert.ok(!e.open && !e.take && !e.run && e.none.length > 20, `${id}: none stands alone, with its reason`); continue; }
    assert.ok(Array.isArray(e.open) && e.open.length === 2, `${id}: a guide and a heading`); const o = open(e.open[0], e.open[1]); assert.equal(o.section.heading, e.open[1], `${id}: the heading as it stands in ${o.file}`); assert.ok(o.section.lines >= 3 && o.section.lines <= 90, `${id}: ${o.section.lines} lines`); withSection++;
    assert.ok(e.gives && e.gives.split(/\s+/).length <= 20, `${id}: what the section gives, in a line`); assert.ok(['yes', 'partly'].includes(e.right), `${id}: a second reader has judged it, and what was judged wrong is not in the table`); assert.equal(!!e.lacks, e.right === 'partly', `${id}: what a section lacks is said when it only partly answers`);
    if (e.take) assert.ok(/^assets\//.test(e.take) ? existsSync(join(SK, e.take)) : parts.has(e.take), `${id}: ${e.take} is there to copy`);
    if (e.run) { const [sn, name] = e.run.split(' '); assert.equal(sn, 'sn', id); assert.ok(findCommand(name), `${id}: sn ${name} is a command`); }
  }
  assert.ok(withSection >= 55, `${withSection} faults have a section`);
});

console.log('In the loop');
test('the loop hands over a command to run for the fault, with the page in it, and says nothing where the library holds nothing', () => {
  const h = helpFor('fixed-text', 'shop/home.html'); assert.match(h.open, /^sn map --open [a-z/-]+ ".+"$/); assert.ok(h.gives); assert.match(h.run, /shop\/home\.html/); assert.ok(!/index\.html/.test(h.run)); assert.match(helpFor('twice').take, /^sn snippet [a-z-]+$/); assert.match(helpFor('fixed-text').take, /^assets\//);
  assert.equal(helpFor('dead'), null); assert.equal(helpFor('no-such-fault'), null); assert.equal(helpFor('trap'), null, 'a section a second reader found wrong is not handed over');
  assert.equal(helpFor('contrast').whole, true); assert.equal(helpFor('near-miss').whole, false);
  const e = { target: 'index.html', kind: 'page', looks: [], states: null }, list = [{ group: 'read', id: 'contrast', say: '8 texts too faint.', fix: 'Darken the words.' }, { group: 'finish', id: 'near-miss', say: 'Left edges at 23 and 27 px.', fix: '' }, { group: 'works', id: 'dead', say: 'Nothing happens on "Go".', fix: 'Make it do what it says.' }];
  const now = report({ e, list: [list[0], list[1]], verdict: 'CANNOT BE READ', change: null, version: 1, asks: [] }); assert.match(now, /Now\n  8 texts too faint\.\n  Darken the words\.\n  How, from the library: sn map --open color "7\. Contrast, measured two ways"   \(.+\)/); assert.ok(!/near-miss|composition/.test(now.split('Then')[1] || ''), 'what comes later is named without its guide: one thing at a time');
  const all = report({ e, list, verdict: 'DOES NOT WORK', change: null, version: 1, asks: [] }, { all: true }); assert.match(all, /Left edges at 23 and 27 px\.\n    Near it, in the library: sn map --open foundations\/composition "9\. /, 'a section that only partly answers is called near, not how'); assert.match(all, /Works\n  Nothing happens on "Go"\.\n    Make it do what it says\.\n\nFinish/, 'a fault the library holds nothing for gets no line');
});

console.log('A guide, one section at a time');
test('a guide opens as its headings with their lengths, and one section opens alone by its number or by words of its heading', () => {
  const g = open('layout'); assert.equal(g.file, 'references/layout.md'); assert.ok(g.sections.length >= 8 && g.sections.every((s) => s.heading && s.lines >= 0)); assert.ok(!g.sections.some((s) => /^contents$/i.test(s.heading)), 'the list of contents is not a section'); assert.equal(g.section, undefined);
  const five = open('layout', '5'); assert.match(five.section.heading, /^5\. /); assert.ok(five.section.text.startsWith('## 5. ')); assert.ok(!/\n## 6\. /.test(five.section.text), 'it ends where the next begins'); assert.equal(open('references/layout.md', five.section.heading).section.heading, five.section.heading); assert.equal(open('layout', '1').section.heading.startsWith('1.'), true, '"1" is section 1 and not section 10');
  assert.match(open('layout', 'phone hand').section.heading, /phone in the hand/i); assert.equal(open('palettes-loud').file, 'references/color/palettes-loud.md', 'a guide in a folder is found by its own name');
  const cut = open('layout', '3', { most: 5 }); assert.equal(cut.section.text.split('\n').length, 5); assert.equal(cut.section.more, cut.section.lines - 5);
  assert.throws(() => open('no-such-guide'), /No guide is called/); assert.throws(() => open('layout', 'no such part'), /is no section of references\/layout\.md\. Its sections:/); assert.throws(() => open(''), /Name a guide/);
});
test('the command: headings, one section, JSON, and a plain word when it is not there', () => {
  const list = map('--open', 'layout'); assert.equal(list.code, 0); assert.match(list.out, /references\/layout\.md · .+\n\n  1\. .+ \d+ lines/); assert.match(list.out, /One section and nothing else: sn map --open layout/);
  const one = map('--open', 'layout', '5'); assert.equal(one.code, 0); assert.match(one.out, /^references\/layout\.md · 5\. .+ \(\d+ lines\)\n\n## 5\. /); assert.ok(one.out.split('\n').length < 60);
  assert.equal(JSON.parse(map('--open', 'layout', '5', '--json').out).section.n, 5); const bad = map('--open', 'nonsuch'); assert.equal(bad.code, 2); assert.match(bad.out, /No guide is called "nonsuch"/);
});
console.log(`\n${passed} passed`);
