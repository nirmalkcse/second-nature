// Run: node tests/map.test.mjs  Everything the library holds has a place, and a need leads to it
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { find, law, load, need, text, unused, where } from '../skills/second-nature/scripts/map.mjs';
import { start, text as answer } from '../skills/second-nature/scripts/start.mjs';

let passed = 0; const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const ROOT = fileURLToPath(new URL('..', import.meta.url)), SK = join(ROOT, 'skills', 'second-nature'), walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; }), rel = (p) => relative(SK, p).split(sep).join('/');
const run = (...a) => { const r = spawnSync(process.execPath, [join(SK, 'scripts', 'map.mjs'), ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const m = load(), cards = readdirSync(join(SK, 'assets', 'packs')).map((f) => JSON.parse(readFileSync(join(SK, 'assets', 'packs', f), 'utf8')));

console.log('Nothing is left over');
await test('the map is as the files are now, and the build finds a place for everything', () => { const r = spawnSync(process.execPath, [join(ROOT, 'tools', 'build-map.mjs'), '--check'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); });
await test('every reference, command, template, worked-out part, reviewer and thing to take is in it, under a need that exists', () => {
  const on = [...walk(join(SK, 'references')).filter((p) => p.endsWith('.md')).map(rel), ...walk(join(SK, 'templates')).map(rel), ...readdirSync(join(SK, 'assets')).filter((f) => statSync(join(SK, 'assets', f)).isFile() && f !== 'map.json').map((f) => `assets/${f}`), ...readdirSync(join(SK, 'assets', 'snippets')).map((f) => `sn snippet ${f.replace(/\.html$/, '')}`), ...readdirSync(join(ROOT, 'agents')).map((f) => `agent ${f.replace(/\.md$/, '')}`)];
  for (const id of on) assert.ok(m.items[id], `${id} is not in the map: node tools/build-map.mjs`); const ids = new Set(m.needs.map((n) => n.id));
  for (const [id, it] of Object.entries(m.items)) { assert.ok(Object.keys(it.needs).length, `${id} has no place`); for (const n of Object.keys(it.needs)) assert.ok(ids.has(n), `${id} stands under "${n}", which is no need`); if (it.kind === 'reference' || it.kind === 'template' || it.kind === 'asset') assert.ok(existsSync(join(SK, id)), `${id} is in the map and not on disk`); }
  assert.equal(m.needs.filter((n) => n.kind === 'card').length, cards.length); assert.ok(m.laws >= 560); assert.ok(Object.keys(m.items).length >= 500);
});
await test('what a card names stands first under it, and every card has laws', () => {
  for (const c of cards) { const n = need(c.id), sure = Object.fromEntries([...n.read, ...n.take, ...n.run]); for (const r of c.read || []) assert.equal(sure[r.file], 4, `${c.id}: ${r.file}`); for (const t of (c.take || []).filter((t) => m.items[t])) assert.equal(sure[t], 4, `${c.id}: ${t}`); assert.ok(n.laws.length <= 8, `${c.id} has ${n.laws.length} laws`); for (const l of n.laws) { assert.match(l.grade, /^[ABC]$/, `${c.id}: ${l.name} is graded "${l.grade}"`); assert.ok(l.line && existsSync(join(SK, l.at.split('#')[0]))); } for (const list of [n.read, n.take, n.run]) assert.deepEqual(list.map(([, how]) => how), list.map(([, how]) => how).sort((a, b) => b - a), `${c.id}: the surest first`); }
});
await test('what no card leads to is known, is small, and is the tools and guides that serve every job', () => {
  const u = unused(); assert.ok(u.length <= 50, `${u.length} things are under no card`); for (const x of u) assert.ok(x.under.length, x.id); assert.deepEqual([...new Set(u.filter((x) => x.kind === 'snippet' || x.kind === 'template').map((x) => x.id))].filter((id) => !/README\.md$|templates\/index\.html$/.test(id)), []);
  for (const volume of ['deciding', 'perceiving', 'judging', 'learning']) assert.ok(!u.some((x) => x.id === `references/principles/${volume}.md`), `the volume on ${volume} is under no card`); // the psychology was once only in a list
});

console.log('A need leads to it');
await test('a need by its name: the card\'s own files first, then what they link to, with laws and what to take', () => {
  const c = need('colour'), t = text(c); assert.equal(c.kind, 'card'); assert.deepEqual(c.read.slice(0, 2).map(([id, how]) => how), [4, 4]); assert.ok(c.read.some(([id]) => id === 'references/color.md'));
  assert.match(t, /^Colour: Every colour has a job/); assert.match(t, /\nRun\n {2}sn contrast/); assert.match(t, /\nRead, one at a time, for a question you can state\n/); assert.match(t, /\(one link from the card's files\)/); assert.match(t, /\nLaws that apply, the most solid first[^\n]*\n {2}A {2}/); assert.match(t, /\nTake\n/); assert.match(t, /\nAsk\n {2}\/palette/); assert.match(t, /Goes with: sn map /);
  assert.equal(need('Colour').id, 'colour'); assert.equal(need('people').kind, 'theme'); assert.equal(need('all-components').kind, 'theme'); assert.equal(need('components').kind, 'card'); assert.equal(need('xyzzy'), null);
  assert.ok(text(c, { all: true }).length > t.length); assert.doesNotMatch(text(c, { all: true }), /: --all/);
});
await test('no answer is long, and none has a hole in it', () => { for (const n of m.needs) { const t = text(n); assert.ok(t.length < 5200, `${n.id}: ${t.length}`); assert.doesNotMatch(t, /undefined|\[object|NaN/, n.id); } });
await test('a request in plain words leads to its card, and to what else speaks of it', async () => {
  const f = await find('a pricing page that people trust'); assert.equal(f.need.id, 'website'); assert.ok(f.laws.some((l) => /pricing/i.test(l.name)), 'a law about prices');
  assert.equal((await find('a photorealistic mug')).need.id, '3d'); const none = await find('xyzzy plugh'); assert.equal(none.need, null); assert.deepEqual(none.also, []);
});
await test('from the other side: which needs a file serves, and how surely', () => {
  const w = where('assets/trace.js'); assert.deepEqual([w.needs[0].id, w.needs[0].how], ['3d', 4]); assert.ok(where('principles/deciding.md').needs.some((n) => n.id === 'shop' && n.how === 2)); assert.equal(where('palette').id, 'sn palette'); assert.throws(() => where('xyzzy.md'), /is not in the map/);
});

await test('every law the map names opens in full, from the skill folder alone', () => {
  for (const n of m.needs) for (const l of n.laws) { const x = law(l.name); assert.equal(x?.name, l.name); assert.match(x.text, /\*\*Evidence\.\*\*/, l.name); assert.ok(l.at.startsWith(x.at)); }
  assert.equal(law('xyzzy'), null); assert.equal(law(''), null); assert.match(run('--law', 'design fixation').out, /^Design fixation {3}\(references\/principles\/creating\.md\)\n\n\*\*In one line\.\*\*/); assert.equal(run('--law', 'xyzzy').code, 2);
  // a project may hold nothing but this folder: no answer of it may send people to a command that lives outside
  for (const f of ['map.mjs', 'start.mjs']) assert.doesNotMatch(readFileSync(join(SK, 'scripts', f), 'utf8').replace(/\/\*\*[\s\S]*?\*\//g, ''), /sn (principle|library)\b/, f); assert.match(readFileSync(join(SK, 'SKILL.md'), 'utf8'), /`sn map <need>`/);
});

console.log('The command, and the first answer');
await test('it prints its usage, the whole map, and data when asked', () => {
  assert.equal(run('--help').code, 0); assert.equal(run('colour', '--loud').code, 2); assert.equal(run('--where', 'xyzzy').code, 2);
  const whole = run('list').out; assert.match(whole, /^The map: \d+ things and \d+ laws under \d+ needs/); assert.match(whole, /\n {2}foundations {5}colour \d+ · composition \d+/); assert.match(whole, /\n {2}people {15}People: how they see, think, decide and feel · 8 to read/); assert.equal(run().out, whole);
  assert.match(run('--unused').out, /^\d+ of \d+ things are named by no card and found under none\. Each has a place all the same/); assert.match(run('xyzzy').out, /Nothing in the map answers to "xyzzy"/);
  const d = JSON.parse(run('logo', '--json').out); assert.equal(d.need.id, 'logo'); assert.ok(d.need.laws.length);
});
await test('the first answer points to it in one line, with the laws that apply', () => {
  const t = answer(start('a logo for a dosa counter')); assert.match(t, /\nMore than the card names: sn map logo \(\d+ to read, \d+ to take, \d+ to ask\)\. Laws that apply: [^\n]+ \([ABC]\) · [^\n]+: sn map --law "<name>"\.$/);
});

await test('what agents reached for is kept beside the map and shown, and the trials, documents and host packages are listed from their folders', () => {
  const m = load(), used = JSON.parse(readFileSync(new URL('../tools/map-used.json', import.meta.url), 'utf8')); assert.equal(m.used.builds, used.builds); assert.equal(m.used.things, Object.keys(used.used).length); for (const [id, n] of Object.entries(used.used)) { assert.equal(m.items[id]?.used, n, id); assert.ok(n >= 1 && n <= used.builds, id); }
  assert.equal(m.items['sn start'].used, used.builds, 'every recorded build began with sn start'); const out = run('--used').out; assert.match(out, new RegExp(`In ${used.builds} recorded builds`)); assert.match(out, /reference +\d+ of \d+/); assert.equal(JSON.parse(run('--used', '--json').out).builds, used.builds);
  assert.ok(m.beyond.trials.some(([d]) => d === 'versus') && m.beyond.trials.every(([, t]) => t), 'every trial has a plan with a title'); assert.ok(m.beyond.docs.some(([f]) => f === 'VERIFIED.md')); assert.ok(m.beyond.hosts.includes('codex'));
  const doc = readFileSync(new URL('../docs/MAP.md', import.meta.url), 'utf8'); assert.match(doc, /## What agents reached for/); assert.match(doc, /## Beyond the skill/);
});
console.log(`\n${passed} passed`);
