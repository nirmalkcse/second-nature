// Run: node tests/repair.test.mjs  the repair ladder: its data, its search, its one next move, and the page that shows it
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { decode, list, load, looks, medium, next, rebuild, run, rung, search } from '../skills/second-nature/scripts/repair.mjs';

const skill = new URL('../skills/second-nature/', import.meta.url), file = (p) => readFileSync(new URL(p, skill), 'utf8');
const SCRIPT = fileURLToPath(new URL('scripts/repair.mjs', skill));
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const ids = (found) => found.map((f) => f.rung.id);
const check = (id, ok = false, stop = false) => ({ id, ok, stop, said: `${id} ${ok ? 'passes' : 'fails'}.` });
const look = (bad, { good = [], kind = 'poster', stop = [], ...more } = {}) => ({ target: 'a.html', kind, checks: [...bad.map((id) => check(id, false, stop.includes(id))), ...good.map((id) => check(id, true))], ...more });
const { rungs, signs, media, rebuild: rule } = load();

/* ── The data ──────────────────────────────────────────────────────────── */

test('eighteen rungs, numbered in order, each with every part a person needs', () => {
  assert.equal(rungs.length, 18);
  assert.equal(new Set(rungs.map((r) => r.id)).size, 18);
  rungs.forEach((r, i) => {
    assert.equal(r.order, i + 1);
    for (const k of ['name', 'why', 'test', 'overdone', 'skip', 'source']) assert.ok(r[k]?.length > 8, `${r.id} has no ${k}`);
    assert.ok(r.see.length >= 6, `${r.id} knows too few ways of saying it`);
    assert.match(r.grade, /^[A-D]$/);
    assert.ok(r.move.all.length > 60);
    for (const m of Object.keys(r.move)) assert.ok(m === 'all' || media[m], `${r.id} has a move for "${m}", which is no medium`);
  });
  assert.deepEqual([rungs[0].id, rungs[1].id, rungs.at(-1).id], ['stops', 'rebuild', 'idea']);
});

test('structure comes before light and colour, and those before refinement', () => {
  const at = (id) => rung(id).order;
  for (const [a, b] of [['cut', 'group'], ['group', 'align'], ['align', 'rank'], ['rank', 'ground'], ['ground', 'accent'], ['accent', 'lead'], ['voice', 'read'], ['read', 'break'], ['break', 'finish']]) assert.ok(at(a) < at(b), `${a} must come before ${b}`);
});

test('every check has a rung, and no rung points to a check that does not exist', () => {
  const asked = ['first-read', 'stop-order', 'grey-first', 'small-first', 'clutter', 'collide', 'crowded-edge', 'near-miss', 'size-steps', 'levels', 'faces', 'text-on-picture', 'contrast', 'accent-share', 'loud-colours', 'flat-values', 'empty', 'balance', 'grouping', 'leading', 'measure'];
  for (const id of asked) assert.ok(signs[id], `no sign ${id}`);
  const eye = new URL('scripts/eye/checks.mjs', skill); // what the measuring tool says must have an answer here
  if (existsSync(eye)) for (const [, id] of readFileSync(eye, 'utf8').matchAll(/\badd\('([a-z-]+)'/g)) assert.ok(signs[id], `eye.mjs has the check "${id}", which no rung answers: add it to signs in assets/repairs.json`);
  for (const id of Object.keys(signs)) assert.ok(rungs.some((r) => r.signs.includes(id)), `nothing answers ${id}`);
  for (const r of rungs) for (const s of r.signs) assert.ok(signs[s], `${r.id} waits for "${s}"`);
});

test('every medium has its own values on the rungs that apply to it', () => {
  for (const m of Object.keys(media)) for (const r of list({ medium: m })) if (r.id !== 'rebuild') assert.ok(r.move[m], `${r.id} says nothing for ${m}`);
});

test('the sources that are files exist, and the sections they name exist', () => {
  for (const r of rungs) for (const m of r.source.matchAll(/([a-z][\w/-]*\.md)(?:,? sections? ([\d, and to]+))?/g)) {
    const path = new URL(`references/${m[1]}`, skill); assert.ok(existsSync(path), `${r.id}: ${m[1]}`);
    for (const n of (m[2] || '').match(/\d+/g) || []) assert.match(readFileSync(path, 'utf8'), new RegExp(`^## ${n}\\. `, 'm'), `${r.id}: ${m[1]} has no section ${n}`);
  }
});

test('plain words: no em dash, no hype, British spelling', () => {
  const text = file('assets/repairs.json');
  assert.doesNotMatch(text, /—|–/);
  assert.doesNotMatch(text, /\b(seamless|effortless|stunning|elevate|leverage|unleash|gray|center|centered)\b/i);
});

/* ── Search ────────────────────────────────────────────────────────────── */

test('what people say finds the rung that cures it', () => {
  for (const [words, want] of [
    ['nothing stands out', 'rank'], ['no visual hierarchy', 'rank'], ['I cannot read it from across the street', 'rank'], ['the headline gets lost', 'rank'],
    ['too busy', 'cut'], ['cluttered', 'cut'], ['way too much text', 'cut'], ['cramped', 'room'], ['text too close to the edge', 'room'], ['a big empty hole', 'room'],
    ['generic stock photography', 'picture'], ['clipart', 'picture'], ['labels far from fields', 'group'], ["can't tell what goes with what", 'group'],
    ['things are not lined up', 'align'], ['sloppy', 'align'], ["can't read the text on the picture", 'ground'], ['washed out', 'ground'], ['no contrast', 'ground'],
    ['the photo competes with the headline', 'rival'], ['background pattern too loud', 'rival'], ['too many colours', 'accent'], ['garish', 'accent'],
    ['top-heavy', 'balance'], ['nobody clicks the button', 'lead'], ['people cannot find the date', 'lead'], ['too many fonts', 'voice'], ["the icons don't match", 'voice'],
    ['lines are too long', 'read'], ['wall of text', 'read'], ["it's boring", 'break'], ['static', 'break'], ['kerning is off', 'finish'], ['feels unfinished', 'finish'],
    ['looks like a template', 'idea'], ['forgettable', 'idea'], ['I do not know where to look', 'stops'], ['confusing', 'stops'], ['everything is wrong', 'rebuild'], ['start from scratch', 'rebuild'],
  ]) assert.ok(ids(search(words)).includes(want), `"${words}" gave ${ids(search(words)) || 'nothing'}, not ${want}`);
});

test('slips, American spelling and accents are forgiven; a real word is not taken for a slip', () => {
  assert.ok(ids(search('clutered')).includes('cut'));
  assert.ok(ids(search('no heirarchy')).includes('rank'));
  assert.ok(ids(search('misalligned')).includes('align'));
  assert.ok(ids(search('colors clash')).includes('accent'));
  assert.ok(ids(search('CLICHÉ? No: Too Many Colours!!')).includes('accent'));
  assert.ok(!search('brand').some((f) => f.saw === 'bland'));
});

test('at most three come back, always in ladder order, and the closest is marked', () => {
  const found = search('the photo competes with the headline and the text on it is hard to read');
  assert.ok(found.length > 1 && found.length <= 3);
  assert.deepEqual(found.map((f) => f.rung.order), found.map((f) => f.rung.order).sort((a, b) => a - b));
  assert.equal(found.filter((f) => f.closest).length, 1);
  const boring = search('boring'); // the best match comes last here, because the picture is tried before the break
  assert.equal(boring.find((f) => f.closest).rung.id, 'break');
  assert.ok(boring.at(-1).closest);
});

test('words that say nothing about a fault find nothing', () => {
  for (const words of ['', 'the and of', 'purple elephants', 'zzzz', '12345', '???']) assert.deepEqual(search(words), [], words);
});

test('a rung that cannot apply to the medium is not offered', () => {
  assert.ok(!ids(search('stock photo', { medium: 'logo' })).includes('picture'));
  assert.ok(!list({ medium: 'favicon' }).some((r) => ['picture', 'lead', 'read'].includes(r.id)));
  assert.equal(list({ medium: 'poster' }).length, 18);
});

/* ── Names ─────────────────────────────────────────────────────────────── */

test('the kinds of eye.mjs are all media here, and other names are refused in one line', () => {
  for (const [kind, want] of [['page', 'screen'], ['app', 'screen'], ['tool', 'screen'], ['poster', 'poster'], ['banner', 'poster'], ['social', 'poster'], ['slide', 'deck'], ['slides', 'deck'], ['document', 'document'], ['pack', 'pack'], ['game', 'game'], ['HUD', 'game'], ['mark', 'logo'], ['still', 'poster']]) assert.equal(medium(kind), want, kind);
  const kinds = new URL('scripts/eye/checks.mjs', skill);
  if (existsSync(kinds)) for (const [, k] of (/KINDS = Object\.freeze\(\{([\s\S]*?)\n\}\)/.exec(readFileSync(kinds, 'utf8'))?.[1] || '').matchAll(/^ {2}(\w+):/gm)) assert.ok(medium(k), `eye.mjs has the kind "${k}", which the ladder does not know`);
  assert.equal(medium('sculpture'), null);
  assert.throws(() => search('busy', { medium: 'sculpture' }), /not a medium\. Use one of: screen/);
});

test('a rung answers to its id, its number and the start of its name', () => {
  assert.equal(rung('rank').order, 8); assert.equal(rung('8').id, 'rank'); assert.equal(rung('Quiet').id, 'rival'); assert.equal(rung('Give it room').id, 'room');
  assert.throws(() => rung('grond'), /Did you mean "ground"\?/);
  assert.throws(() => rung('99'), /There is no rung "99"/);
});

/* ── Rebuild ───────────────────────────────────────────────────────────── */

test('the rebuild rule: a wrong first read and two rungs of structure', () => {
  assert.ok(rebuild(['first-read', 'clutter', 'crowded-edge']).rebuild);
  assert.ok(rebuild(['stop-order', 'grouping', 'levels']).rebuild);
  assert.ok(!rebuild(['first-read', 'clutter']).rebuild, 'one rung of structure is a repair');
  assert.ok(!rebuild(['clutter', 'crowded-edge', 'levels']).rebuild, 'the right thing still comes first');
  assert.ok(rebuild(['clutter', 'crowded-edge', 'levels', 'grouping']).rebuild, 'all four fail');
});

test('two checks of one rung count once, and small faults never add up to a rebuild', () => {
  assert.ok(!rebuild(['first-read', 'levels', 'size-steps', 'small-first']).rebuild);
  assert.ok(!rebuild(['first-read', 'crowded-edge', 'empty']).rebuild);
  assert.ok(!rebuild(['first-read', 'near-miss', 'contrast', 'text-on-picture', 'faces', 'leading', 'measure', 'loud-colours', 'balance']).rebuild);
});

test('three moves without the right first read is enough; writing the stops is not a move', () => {
  assert.ok(!rebuild(['first-read'], ['stops', 'cut', 'group']).rebuild);
  assert.ok(rebuild(['first-read'], ['cut', 'group', 'rank']).rebuild);
  assert.ok(!rebuild(['contrast'], ['cut', 'group', 'rank', 'ground']).rebuild);
});

test('the rule in words is the rule in numbers', () => {
  assert.match(rule.say, /two or more of these four/); assert.equal(rule.withFirst, 2); assert.equal(rule.structure.length, 4);
  assert.match(rule.say, /all four fail/); assert.equal(rule.withoutFirst, 4);
  assert.match(rule.say, /three moves/); assert.equal(rule.tries, 3);
});

/* ── One next move ─────────────────────────────────────────────────────── */

test('the highest rung with a failing check comes first, whatever order the checks are in', () => {
  const n = next(look(['leading', 'faces', 'contrast', 'near-miss'], { stop: ['contrast'] }));
  assert.equal(n.verdict, 'move'); assert.equal(n.rung.id, 'align'); assert.deepEqual(n.because, ['near-miss fails.']);
  assert.deepEqual(n.rest, ['ground', 'voice', 'read']);
  assert.deepEqual(n.stops.map((c) => c.id), ['contrast'], 'a check that stops the piece is never forgotten');
  assert.equal(n.medium, 'poster');
});

test('lining up waits while the wrong thing is seen first, and comes back afterwards', () => {
  const l = look(['near-miss', 'stop-order', 'contrast']);
  assert.equal(next(l).rung.id, 'rank');
  assert.equal(next(l, { done: ['rank'] }).rung.id, 'rival');
  assert.equal(next(look(['near-miss', 'contrast'], { good: ['stop-order'] }), { done: ['rank', 'rival'] }).rung.id, 'align');
  assert.equal(next(look(['near-miss', 'stop-order', 'grouping'])).rung.id, 'group', 'what stands above it does not wait');
});

test('done rungs are passed over', () => {
  assert.equal(next(look(['near-miss', 'contrast']), { done: ['align'] }).rung.id, 'ground');
  assert.equal(next(look(['near-miss', 'contrast']), { done: ['7'] }).rung.id, 'ground');
  assert.throws(() => next(look(['contrast']), { done: ['polish'] }), /There is no rung "polish"/);
});

test('without declared stops a wrong first read asks for them; with them it goes on', () => {
  assert.equal(next(look(['first-read'])).rung.id, 'stops');
  assert.equal(next(look(['first-read'], { good: ['stop-order'] })).rung.id, 'rank');
  assert.equal(next(look(['stop-order'])).rung.id, 'rank');
  assert.equal(next(look(['first-read']), { done: ['stops'] }).rung.id, 'rank');
  assert.equal(next(look(['first-read'], { facts: { stops: [{ n: 1 }] } })).rung.id, 'rank');
  assert.equal(next(look(['contrast'])).rung.id, 'ground', 'a faint word needs no ranking to be mended');
});

test('the first read is followed down the ladder: rank, then the rival, then start again, then the idea', () => {
  const l = look(['first-read'], { good: ['stop-order'] });
  assert.equal(next(l).rung.id, 'rank');
  assert.equal(next(l, { done: ['rank'] }).rung.id, 'rival');
  assert.equal(next(l, { done: ['rank', 'rival'] }).verdict, 'rebuild');
  assert.equal(next(l, { done: ['rebuild'] }).rung.id, 'rank', 'after a rebuild the ladder starts at the top');
  assert.equal(next(l, { done: ['rebuild', 'rank', 'rival'] }).rung.id, 'idea');
  assert.equal(next(l, { done: ['rebuild', 'cut', 'rank', 'rival'] }).rung.id, 'idea');
});

test('a structure that fails together is rebuilt, once', () => {
  const l = look(['first-read', 'clutter', 'crowded-edge', 'contrast'], { stop: ['contrast'] }), n = next(l);
  assert.equal(n.verdict, 'rebuild'); assert.match(n.because[0], /2 of the 4 rungs of structure fail as well \(cut what serves no stop; give it room\)/);
  assert.ok(n.keep.length >= 3); assert.equal(n.stops[0].id, 'contrast');
  assert.equal(next(l, { done: ['rebuild', 'stops'] }).rung.id, 'cut');
});

test('a move that did not cure its check is asked for again, not dropped', () => {
  const n = next(look(['contrast'], { stop: ['contrast'] }), { done: ['ground'] });
  assert.equal(n.rung.id, 'ground'); assert.equal(n.again, true);
});

test('what no check looked at is named, so that silence is not taken for a pass', () => {
  const n = next(look(['contrast'], { good: ['near-miss', 'crowded-edge'] }));
  assert.deepEqual(n.unseen, ['cut', 'picture', 'group', 'rank']);
  assert.deepEqual(next(look(['contrast'], { good: ['near-miss', 'crowded-edge', 'clutter', 'grouping', 'levels'] }), { done: ['picture'] }).unseen, []);
});

test('nothing fails: nothing to repair, and the rungs that need a person are named', () => {
  const n = next(look([], { good: ['contrast', 'first-read', 'clutter'] }));
  assert.equal(n.verdict, 'nothing');
  for (const id of ['picture', 'break', 'finish', 'idea', 'group']) assert.ok(n.byEye.includes(id), id);
  assert.ok(!n.byEye.includes('cut') && !n.byEye.includes('ground'));
  assert.equal(next(look([])).verdict, 'nothing');
  const text = run(['next', 'x'], () => JSON.stringify(look([], { good: ['contrast', 'first-read'] }))).text; // few checks passed: say how little that proves
  assert.match(text, /Nothing to repair in what was measured/); assert.match(text, /says nothing about \d+ of the 18 rungs[\s\S]*3 cut/);
});

test('a check the ladder does not know is reported, not swallowed', () => {
  const n = next(look(['contrast', 'glare']));
  assert.deepEqual(n.unknown, [{ id: 'glare', said: 'glare fails.' }]);
  assert.equal(next(look(['glare'], { stop: ['glare'] })).verdict, 'nothing');
  assert.equal(next(look(['glare'], { stop: ['glare'] })).stops[0].id, 'glare');
});

test('a logo is never told to change its picture or set its paragraphs', () => {
  const n = next(look(['leading', 'faces'], { kind: 'mark' })); assert.equal(n.rung.id, 'voice'); assert.deepEqual(n.rest, []);
  assert.equal(next(look(['faces'], { kind: 'poster' }), { medium: 'logo' }).medium, 'logo', 'the person outranks the file');
});

/* ── Reading a look ────────────────────────────────────────────────────── */

test('one look, a list, and the shell\'s wrapper are all read; anything else is refused in one line', () => {
  const l = look(['contrast']);
  assert.equal(looks(l).length, 1); assert.equal(looks([l, l]).length, 2); assert.equal(looks({ schemaVersion: 1, ok: false, data: [l] }).length, 1);
  for (const bad of [null, [], {}, 'x', { checks: 'x' }, [{ checks: [{ id: 'contrast' }] }], [{ target: 'a' }], { data: {} }]) assert.throws(() => looks(bad), /This is not a look/);
});

test('a file written by an older PowerShell, or with a mark at the start, is read', () => {
  const text = JSON.stringify(look(['contrast'])), read = (bytes) => () => decode(bytes);
  assert.equal(run(['next', 'x', '--json'], read(Buffer.from(`\uFEFF${text}`, 'utf16le'))).data.rung.id, 'ground');
  assert.equal(run(['next', 'x', '--json'], read(Buffer.from(`\uFEFF${text}`, 'utf8'))).data.rung.id, 'ground');
});

/* ── The command line ──────────────────────────────────────────────────── */

const cli = (args, input) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', input }); return { code: r.status, out: r.stdout, err: r.stderr }; };

test('no arguments prints help and exits 2; each command says what it found', () => {
  const none = cli([]); assert.equal(none.code, 2); assert.match(none.out, /node repair\.mjs next look\.json/); assert.doesNotMatch(none.out, /Exports/);
  assert.equal(run(['--help']).code, 0);
  assert.match(run(['list']).text, / 8 {2}rank {5}Rank by size and weight/);
  const show = run(['show', 'rank', '--medium', 'poster']).text; assert.match(show, /2\.8 mm/); assert.doesNotMatch(show, /tabular|36 pt/);
  assert.match(run(['show', 'rank']).text, /poster[\s\S]*document[\s\S]*deck/);
  assert.match(run(['for', 'too', 'busy']).text, /3 of 18 {3}Cut what serves no stop/);
  assert.equal(run(['for', 'purple elephants']).code, 1);
});

test('next answers from a pipe, says what to type afterwards, and its exit code says whether there is work', () => {
  const some = cli(['next', '-', '--done', 'cut,6'], JSON.stringify(look(['near-miss'])));
  assert.equal(some.code, 1); assert.match(some.out, /Next: 7 of 18, line things up/); assert.match(some.out, /--done cut,room,align/);
  assert.equal(cli(['next', '-'], JSON.stringify(look([], { good: ['contrast'] }))).code, 0);
  const two = run(['next', 'x'], () => JSON.stringify([look(['contrast']), look([], { good: ['contrast'] })])); assert.equal(two.code, 1); assert.match(two.text, /Nothing to repair/);
  assert.match(run(['next', 'x'], () => JSON.stringify(look(['first-read', 'clutter', 'levels']))).text, /Rebuild\. Do not repair this layout[\s\S]*--done rebuild/);
});

test('mistakes are answered in one plain line and exit 2', () => {
  for (const [args, input, says] of [[['polish'], '', /no command "polish"/], [['next', 'no-such-look.json'], '', /Cannot read no-such-look\.json/], [['next', '-'], 'not json', /not JSON/], [['next', '-'], '{}', /not a look/], [['for'], '', /Say what looks wrong/], [['list', '--medium'], '', /--medium needs a value/], [['list', '--colour'], '', /no option --colour/], [['show', 'grond'], '', /Did you mean "ground"/]]) {
    const r = cli(args, input); assert.equal(r.code, 2, args.join(' ')); assert.match(r.err, says); assert.equal(r.err.trim().split('\n').length, 1); assert.equal(r.out, '');
  }
});

test('importing it runs nothing', () => {
  assert.equal(execFileSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(new URL('scripts/repair.mjs', skill).href)})`], { encoding: 'utf8' }), '');
});

/* ── The page and the guide ────────────────────────────────────────────── */

const page = file('templates/repair/before-after.html');
const sheets = [...page.matchAll(/<symbol id="p(\d)"[^>]*>([\s\S]*?)<\/symbol>/g)].map(([, , body]) => body);
const words = (body) => body.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();

test('the page shows one poster seven times, and no repair loses a fact', () => {
  assert.equal(sheets.length, 7);
  for (const [i, body] of sheets.entries()) {
    const text = words(body);
    for (const fact of [/friday 18 june/, /9(\.00)? pm/, /maltings yard, cooper street/, /10\.15/, /saturday 19 june/, /\bfree\b/, /folding chair/, /warm coat/, /binoculars/, /children/, /adult/, /pellbridge swift group/, /pellbridgeswifts\.example/, /01632 960 118/]) assert.match(text, fact, `sheet ${i} lost ${fact}`);
    if (i < 6) assert.match(text, /count the swifts home/); else assert.match(page, /aria-label="[^"]*tall drawn title/); // the last title is drawn, not typed
  }
});

test('the six moves are rungs of the ladder, in its order', () => {
  const told = [...page.matchAll(/Move (\d), rung (\d+) of 18<\/p><h2>([^<]+)/g)].map(([, move, order, name]) => ({ move: Number(move), order: Number(order), name }));
  assert.deepEqual(told.map((t) => t.move), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(told.map((t) => rung(String(t.order)).id), ['cut', 'group', 'align', 'rank', 'ground', 'idea']);
});

test('the page needs nothing from anywhere: no script, no network, no gradient on a poster', () => {
  assert.doesNotMatch(page, /<script|<img|@import|@font-face|src=|url\((?!#)/);
  assert.deepEqual([...page.matchAll(/https?:\/\/[^"' )]+/g)], []);
  for (const body of sheets) assert.doesNotMatch(body, /gradient|filter/i);
  assert.match(page, /<html lang="en-GB">/);
});

test('the guide has the rungs in the same order and stays short', () => {
  const guide = file('references/repair.md').replace(/\r/g, ''), at = rungs.map((r) => guide.indexOf(`**${r.name}**`));
  assert.ok(guide.split('\n').length <= 151);
  at.forEach((n, i) => { assert.ok(n > 0, `the guide does not name "${rungs[i].name}"`); if (i) assert.ok(n > at[i - 1], `"${rungs[i].name}" is out of order in the guide`); });
  assert.match(guide, /two or more of these four/); assert.match(guide, /three moves/);
});

console.log(`\n${passed} passed`);
