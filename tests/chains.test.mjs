// Run: node tests/chains.test.mjs   Large applications in parts: planted clashes, what is out of date and what is not, honest sums, briefs, and the checks that end a part
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULES, brief, check, decisions, foreign, hash, overlap, shape, starter, status } from '../skills/second-nature/scripts/chains.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const SCRIPT = fileURLToPath(new URL('../skills/second-nature/scripts/chains.mjs', import.meta.url)), { COMMANDS } = await import('../src/cli/registry.mjs'), known = new Set(COMMANDS.map((c) => c.name));
const C = (makes, needs = [], more = {}) => ({ hides: 'one thing', makes: [makes], needs, owns: [makes], size: 1, ends: [{ run: `node check.js ${makes}`, proves: 'it works' }], fails: 'say so', ...more });
const good = () => ({ name: 'P', goal: 'for them', writers: 2, chains: { base: C('base.json'), left: C('left/', ['base.json']), right: C('right/', ['base.json']), whole: C('app/', ['left/', 'right/']) } });
const rules = (p) => check(p, { known }).findings.map((f) => f.rule), planted = (spoil) => { const p = good(); spoil(p.chains, p); return p; };
const dir = mkdtempSync(join(tmpdir(), 'sn-chains-')), put = (f, text) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); }, run = (...a) => { const r = spawnSync(process.execPath, [SCRIPT, ...a], { cwd: dir, encoding: 'utf8' }); return { code: r.status, out: (r.stdout + r.stderr).trim() }; };

try {
  console.log('The plan');
  test('a sound plan has no finding', () => assert.deepEqual(check(good()).findings, []));
  test('a plan to start from has only the goal to fill in, however many tasks', () => { for (const n of [1, 2, 6]) { const p = starter('X', Array.from({ length: n }, (_, i) => `do thing ${i + 1}`)); assert.deepEqual(rules(p), ['goal'], String(n)); p.goal = 'for nurses'; assert.deepEqual(rules(p), []); } assert.throws(() => starter('X', []), /--tasks/); assert.throws(() => starter('X', ['Look']), /already/); assert.throws(() => starter('X', ['a b', 'a, b']), /once/); });
  const PLANT = {
    shape: (c) => { c.left.owner = 'me'; }, cycle: (c) => { c.left.needs.push('right/'); c.right.needs.push('left/'); }, unmade: (c) => { c.left.needs.push('contracts/ghost.json'); }, 'two-owners': (c) => { c.right.owns.push('left/a.js'); }, outside: (c) => { c.left.makes.push('elsewhere.js'); }, 'no-end': (c) => { c.left.ends = []; },
    'no-whole': (c) => { delete c.whole; }, command: (c) => { c.left.ends[0].run = 'sn fly'; }, goal: (c, p) => { p.goal = ''; }, hides: (c) => { delete c.left.hides; }, fails: (c) => { delete c.left.fails; }, crowd: (c, p) => { p.writers = 9; }, 'by-hand': (c) => { c.left.ends = [{ act: 'look', proves: 'x' }]; }, same: (c) => { c.whole.ends = [...c.left.ends]; },
  };
  test('there is a planted fault for every rule, and each is found', () => { assert.deepEqual(Object.keys(PLANT).sort(), Object.keys(RULES).sort()); for (const [rule, spoil] of Object.entries(PLANT)) { const got = rules(planted(spoil)); assert.ok(got.includes(rule), `${rule}: ${got}`); } });
  test('a path may not leave the project', () => { for (const bad of ['../x', '/etc/x', 'C:/x', '~/x', 'a/../../x']) assert.ok(rules(planted((c) => { c.left.owns.push(bad); })).includes('shape'), bad); });
  test('two patterns that could name one file are seen, two that could not are left alone', () => { for (const [a, b, yes] of [['src/', 'src/a.js', true], ['src/a/', 'src/ab/', false], ['*.json', 'a.json', true], ['*.json', 'b/a.json', false], ['**/*.css', 'src/x/a.css', true], ['src/*.css', 'src/*.js', false], ['src/**/a.js', 'src/a.js', true], ['a.js', './a.js', true], ['x+y.js', 'xxy.js', false]]) { assert.equal(overlap(a, b), yes, `${a} ${b}`); assert.equal(overlap(b, a), yes, `${b} ${a}`); } });

  console.log('Is it worth splitting?');
  test('waves, the longest line, and the time with one, two and many', () => { const p = good(); p.chains.left.size = 3; const s = shape(p); assert.deepEqual(s.waves, [['base'], ['left', 'right'], ['whole']]); assert.equal(s.total, 6); assert.equal(s.longest, 5); assert.deepEqual(s.path, ['base', 'left', 'whole']); assert.equal(s.time, 5); assert.equal(shape(p, { writers: 1 }).time, 6); assert.equal(shape(p, { writers: 50 }).time, 5); });
  test('it says so when one worker is better, and only then', () => { assert.ok(shape(good()).one); const line = { chains: { a: C('a'), b: C('b', ['a']), c: C('c', ['b']) } }; assert.ok(shape(line).one); const p = good(); for (const k of 'cdefgh') { p.chains[k] = C(`${k}/`, ['base.json'], { size: 4 }); p.chains.whole.needs.push(`${k}/`); } p.writers = 3; assert.ok(!shape(p).one); });

  console.log('What is out of date');
  test('spaces and the order of keys are not a change, a value is, and a need may be one part', () => { put('t.json', '{"a":{"x":1,"y":2},"b":1}'); const all = hash('t.json', dir), a = hash('t.json#a', dir); put('t.json', '{ "b": 1,\n "a": { "y": 2, "x": 1 } }'); assert.equal(hash('t.json', dir), all); put('t.json', '{"a":{"x":1,"y":2},"b":9}'); assert.notEqual(hash('t.json', dir), all); assert.equal(hash('t.json#a', dir), a); assert.equal(hash('t.json#zz', dir), null); assert.equal(hash('none.json', dir), null); put('u.txt', 'a\r\nb'); const u = hash('u.txt', dir); put('u.txt', 'a\nb'); assert.equal(hash('u.txt', dir), u); });
  test('from nothing to done, a change that travels, and one that stops', () => {
    put('check.js', "require('fs').readdirSync('.'); if (require('fs').existsSync('fail')) { console.error('a clear reason'); process.exit(1); }"); put('chains.json', JSON.stringify(good())); assert.match(run('next').out, /base\s+can start[\s\S]*left\s+waits\s+for base/);
    assert.match(run('pass', 'left', '--yes').out, /cannot be passed yet: base must be done first/); assert.match(run('pass', 'base', '--yes').out, /was to make base\.json\. It is not there/); put('base.json', '{"v":1,"w":1}'); const dry = run('pass', 'base'); assert.match(dry.out, /Would run[\s\S]*node check\.js base\.json/); assert.ok(!existsSync(join(dir, 'chains.done.json')));
    put('fail', ''); const no = run('pass', 'base', '--yes'); assert.equal(no.code, 1); assert.match(no.out, /a clear reason[\s\S]*say so/); assert.ok(!existsSync(join(dir, 'chains.done.json'))); rmSync(join(dir, 'fail'));
    assert.match(run('pass', 'base', '--yes').out, /Can start: left and right/); put('left/a.js', '1'); put('right/a.js', '1'); run('pass', 'left', '--yes'); run('pass', 'right', '--yes'); put('app/a.js', '1'); assert.match(run('pass', 'whole', '--yes').out, /So is everything else/);
    put('base.json', '{ "w": 1, "v": 1 }'); assert.match(run('next').out, /Everything is done/); put('base.json', '{"v":2,"w":1}'); assert.match(run('next').out, /base\s+out of date\s+base\.json changed after its check/); run('pass', 'base', '--yes'); const n = run('next').out; assert.match(n, /left\s+out of date\s+base\.json changed since/); assert.match(n, /whole\s+done/);
    assert.match(run('pass', 'left', '--yes').out, /same as before, so nothing after it/); run('pass', 'right', '--yes'); assert.match(run('next').out, /Everything is done/); put('left/a.js', '2'); assert.match(run('next').out, /left\s+out of date\s+left\/ changed after its check/);
  });
  test('a check done by hand has to be told', () => { const p = good(); p.chains.base.ends.push({ act: 'Read it aloud', proves: 'words' }); put('hand.json', JSON.stringify(p)); assert.match(run('pass', 'base', '--yes', '--plan', 'hand.json').out, /Read it aloud\. Do it, then say what you saw/); });

  console.log('For the worker');
  test('a brief stands alone: what to make, to read, to leave alone, and when to stop', () => { const p = good(), b = brief(p, 'left', { dir }); for (const say of [/# left: one thing/, /for them/, /`left\/`, used by whole/, /`base\.json`, made by base \(now [0-9a-f]{12}\)/, /Somebody else writes `base\.json`, `right\/` and `app\/`/, /node check\.js/, /After three tries/]) assert.match(b, say); assert.ok(b.length < 4000); assert.match(brief(starter('X', ['do it']), 'do-it', { dir }), /not there yet: do not start/); assert.throws(() => brief(p, 'nobody'), /There are: base/); });
  test('a file of somebody else is named with its owner', () => { assert.deepEqual(foreign(good(), 'left', ['left/x.js', 'right/y.js', 'z.js', 'chains.done.json']), [{ file: 'right/y.js', owner: 'right' }, { file: 'z.js', owner: null }]); assert.equal(run('mine', 'left', 'right/a.js').code, 1); });
  test('a data contract lists what nobody decided, and falls silent when it is all there', () => { const open = decisions({ things: { visit: { fields: { length: 'number', count: 'number, count' } }, place: { writes: false, fields: { name: 'text' }, old: 'a day', whenOld: 'x', none: 'x', offline: 'x' } } }).open; assert.deepEqual(open.map((o) => o.key), ['fields.length', 'old', 'whenOld', 'none', 'offline', 'twice', 'both', 'refused']); assert.ok(open.every((o) => o.thing === 'visit')); assert.throws(() => decisions({}), /needs "things"/); });
  test('mistakes get one line, and nothing is written over', () => { for (const [a, say] of [[['fly'], /is not one of/], [['brief'], /Name the chain/], [['brief', 'x'], /There are:/], [['check', 'no.json'], /There is no no\.json/], [['new'], /Name the application/], [['new', 'X', '--tasks', 'a b', '--out', 'chains.json'], /already there/], [['next', '--loud'], /not an option/]]) { const r = run(...a); assert.equal(r.code, 2, a.join(' ')); assert.match(r.out, say); assert.equal(r.out.split('\n').length, 1); } assert.equal(run('--help').code, 0); });
  test('the guide keeps its promises: every command in it exists', () => { const text = readFileSync(new URL('../skills/second-nature/references/whole-apps.md', import.meta.url), 'utf8'); for (const [, name] of text.matchAll(/`sn ([a-z]+)/g)) assert.ok(known.has(name), name); });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${passed} passed`);
