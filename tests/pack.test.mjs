// Run: node tests/pack.test.mjs  Cards that are complete, short, true about their own files, and replaceable by a project
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOM, blank, card, faults, list, load, text } from '../skills/second-nature/scripts/pack.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const run = (...a) => { const r = spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/pack.mjs', import.meta.url)), ...a], { encoding: 'utf8' }); return { code: r.status, out: (r.stdout + r.stderr).trim() }; };
const good = () => { const p = structuredClone(card('poster')); return p; }, at = (p, o) => faults(p, o).map((f) => f.at);

console.log('Our cards');
test('every card is complete and points at files and cards that exist', () => { const all = load(), ids = new Set(all.keys()); for (const p of all.values()) assert.deepEqual(faults(p, { ids }), [], p.id); });
test('every card prints in one short read, whichever way it is asked for', () => { for (const p of load().values()) { assert.ok(text(p).length <= ROOM, p.id); for (const part of ['levels', 'measure', 'all']) assert.doesNotMatch(text(p, { part }), /undefined|\[object/, `${p.id} ${part}`); } });
test('no word leads to more cards of one kind than a person could choose from', () => { const by = new Map(); for (const p of load().values()) for (const w of p.words) by.set(w, [...(by.get(w) || []), p.id]); for (const [w, ids] of by) assert.ok(ids.length <= 2, `"${w}" is on ${ids.join(', ')}`); });
test('a card says how skill shows as something to look at, and how to tell whether the work worked', () => { for (const p of load().values()) { assert.equal(new Set(Object.values(p.levels)).size, 4, p.id); assert.ok(p.measures.some((m) => /\d|twice|half/.test(m.good + m.how)), `${p.id}: no measure with a figure`); } });

const { COMMANDS: rows } = await import('../src/cli/registry.mjs'), COMMANDS = new Map(rows.map((c) => [c.name, c.open ? { has: () => true } : new Set(['json', 'help', ...c.options.map((o) => o.name)])])); // sn new takes the fields of its template
test('every command on a card is a real one, with options it has', () => { for (const p of load().values()) for (const { run: line } of p.do) { if (!line) continue; const [sn, name] = line.split(' '); assert.equal(sn, 'sn', p.id); assert.ok(COMMANDS.has(name), `${p.id}: sn ${name} does not exist`); for (const [, o] of line.replace(/"[^"]*"/g, '').matchAll(/ --([a-z-]+)/g)) assert.ok(COMMANDS.get(name).has(o), `${p.id}: sn ${name} has no --${o}`); } });

console.log('Checking a card');
test('ten planted faults are each found', () => {
  const plant = [[(p) => { p.id = 'Big Poster'; }, 'id'], [(p) => { p.kind = 'thing'; }, 'kind'], [(p) => { p.decide = p.decide.slice(0, 1); }, 'decide'], [(p) => { p.for = 'x'.repeat(400); }, 'for'], [(p) => { delete p.levels[3]; }, 'levels.3'], [(p) => { p.measures[0].grade = 'sure'; }, 'measures[0].grade'], [(p) => { p.read[0].file = 'references/none.md'; }, 'files'], [(p) => { p.misses[0] = 'A stunning result.'; }, 'words'], [(p) => { p.misses[0] = 'One \u2014 two.'; }, 'words'], [(p) => { p.misses = p.misses.map((m) => m + ' and on'.repeat(90)); }, 'length']];
  for (const [spoil, where] of plant) { const p = good(); spoil(p); assert.ok(at(p).includes(where), `${where}: ${JSON.stringify(faults(p))}`); }
});
test('an untouched card and a blank one pass', () => { assert.deepEqual(faults(good()), []); assert.deepEqual(faults(blank('embroidery')), []); });
test('a card may not name a command that does not exist, nor a card that is not there', () => { const p = good(); p.do = [{ run: 'sn fly to the moon', gives: 'nothing' }, { act: 'Draw.' }]; p.with = ['nowhere']; assert.deepEqual(at(p, { known: new Set(['look']), ids: new Set(['poster']) }).filter((x) => x !== 'commands' || true).filter((x) => ['commands', 'with'].includes(x)).sort().filter((x, i, a) => a.indexOf(x) === i), ['commands', 'with']); });

console.log('A project’s own');
const dir = mkdtempSync(join(tmpdir(), 'sn-pack-'));
try {
  test('a new card is written once, never over an old one', () => { assert.equal(run('new', 'embroidery', '--dir', dir).code, 0); const f = join(dir, '.second-nature', 'packs', 'embroidery.json'); assert.ok(existsSync(f)); assert.match(run('new', 'embroidery', '--dir', dir).out, /already there/); assert.equal(run('lint', f).code, 0); });
  test('a card with the id of one of ours takes its place, and says it is theirs', () => { const p = good(); p.for = 'The way our studio makes posters.'; mkdirSync(join(dir, '.second-nature', 'packs'), { recursive: true }); writeFileSync(join(dir, '.second-nature', 'packs', 'poster.json'), JSON.stringify(p)); assert.equal(card('poster', { dir }).for, p.for); assert.notEqual(card('poster').for, p.for); assert.match(run('list', '--dir', dir).out, /The way our studio makes posters\.\s+\(yours\)/); });
  test('a broken file is named in one line', () => { writeFileSync(join(dir, '.second-nature', 'packs', 'bad.json'), '{ oops'); const r = run('list', '--dir', dir); assert.equal(r.code, 2); assert.match(r.out, /bad\.json is not valid JSON/); assert.equal(r.out.split('\n').length, 1); });
} finally { rmSync(dir, { recursive: true, force: true }); }

console.log('The way of working');
const guide = (f) => readFileSync(new URL(`../skills/second-nature/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
test('the skill stays short, because in a small blind trial 35 KB gave no better work than 7', () => { assert.ok(Buffer.byteLength(guide('SKILL.md')) <= 7168, 'SKILL.md is over 7 KB: move something out'); assert.ok(Buffer.byteLength(guide('references/interface.md')) <= 8192, 'interface.md is over 8 KB'); });
test('every file, command and option it names exists', () => { const s = guide('SKILL.md');
  for (const [, f] of s.matchAll(/`((?:references|assets|scripts|templates)\/[\w./-]*)`/g)) assert.ok(existsSync(new URL(`../skills/second-nature/${f}`, import.meta.url)), f);
  for (const [, line] of s.matchAll(/(?:^|`)sn ((?!<)[a-z][^`\n]*)/gm)) { const [name] = line.split(/\s/), c = COMMANDS.get(name); assert.ok(c || name === 'help', `sn ${name}`); for (const [, o] of line.split('     ')[0].matchAll(/--([a-z-]+)/g)) assert.ok(c.has(o), `sn ${name} --${o}`); } });

console.log('The command');
test('a slip of the pen gets a suggestion', () => { const r = run('postr'); assert.equal(r.code, 2); assert.match(r.out, /Did you mean poster/); });
test('help, an unknown option, and data', () => { assert.equal(run().code, 2); assert.equal(run('--help').code, 0); assert.match(run('poster', '--loud').out, /not an option/); assert.equal(JSON.parse(run('poster', '--json').out).id, 'poster'); assert.equal(JSON.parse(run('list', '--json').out).length, list().length); });
console.log(`\n${passed} passed`);
