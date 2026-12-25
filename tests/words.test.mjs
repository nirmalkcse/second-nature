// Run: node tests/words.test.mjs  The words of a page are weighed: what runs long, is said twice or says nothing is named, and a plain page is left alone
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { read, told, weigh } from '../skills/second-nature/scripts/words.mjs';
import { rank, tally } from '../skills/second-nature/scripts/next.mjs';

let passed = 0; const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const dir = mkdtempSync(join(tmpdir(), 'sn-words-')), page = (name, body) => { const f = join(dir, name); writeFileSync(f, `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Baths</title><style>body{font:18px/1.5 system-ui;margin:24px;max-width:40rem}</style>${body}</html>`); return f; };
const block = (kind, text, top = 100) => ({ kind, text, top, left: 0 }), P = (blocks, rows = []) => ({ blocks, rows, view: 800, tall: 2000, title: 't' }), kinds = (r) => r.findings.map((f) => `${f.kind}:${f.where}`);

console.log('Weighed, without a browser');
await test('a plain page has nothing to cut, and its words are counted', () => {
  const r = weigh(P([block('heading', 'Swim today'), block('text', 'Open from seven to nine. A swim costs four pounds fifty.'), block('button', 'Book a lane'), block('text', 'Bring a towel.', 1200)]));
  assert.deepEqual(r.findings, []); assert.equal(r.words.all, 19); assert.equal(r.words.first, 16); assert.match(told(r).join('\n'), /19 words on the page, 16 of them in the first view/);
});
await test('over its length: a heading, a button, a label, a tab, a sentence, a first view', () => {
  const long = Array.from({ length: 34 }, (_, i) => `word${i}`).join(' ');
  const r = weigh(P([block('heading', 'Everything you could ever want to know about our pool'), block('button', 'Press here to book your lane right now'), block('label', 'The name you were given at birth'), block('choice', 'Our opening hours today'), block('text', `Short one. ${long}.`), block('option', 'Takes it, and then the connection breaks for a while')]));
  assert.deepEqual(kinds(r).sort(), ['long:button', 'long:heading', 'long:label', 'long:sentence']);
  const wall = weigh(P(Array.from({ length: 20 }, (_, i) => block('text', `Line ${i} has just eight plain words here.`)))); assert.ok(wall.findings.some((f) => f.where === 'first view'), 'a wall of text in the first view');
  assert.ok(!weigh(P(Array.from({ length: 40 }, (_, i) => block('cell', `Cell ${i} of a long table of figures`)))).findings.length, 'a table is looked up, not read');
});
await test('said twice: word for word, a run of eight words, a heading that its sentence repeats', () => {
  const para = 'We lend you the boat, the paddle and the buoyancy aid for your first three sessions.';
  assert.deepEqual(kinds(weigh(P([block('text', para), block('text', 'Something else entirely stands here.'), block('text', para, 900)]))), ['twice:text']);
  assert.ok(kinds(weigh(P([block('text', para), block('text', `Remember that we lend you the boat, the paddle and the buoyancy aid when you come.`, 900)]))).includes('twice:run'));
  assert.deepEqual(kinds(weigh(P([block('heading', 'How a session runs'), block('text', 'How a session runs. First we meet at the slip.')]))), ['twice:heading']);
  assert.deepEqual(weigh(P([block('heading', 'How a session runs'), block('text', 'We meet at the slip at nine.')])).findings, []);
  const fact = 'Every two weeks, on Thursdays. Next: Thursday 7 January.'; assert.deepEqual(weigh(P([block('text', fact), block('text', 'Rubbish goes out with it.'), block('text', fact, 900)])).findings, [], 'a line with a figure in it is a fact, and may recur');
});
await test('says nothing: padding and praise in a sentence, and a label that names nothing', () => {
  const r = weigh(P([block('text', 'We leverage cutting-edge tools in order to help you.'), block('button', 'Learn more'), block('link', 'Click here'), block('button', 'See the prices')]));
  assert.equal(r.findings.filter((f) => f.kind === 'nothing').length, 3); assert.match(r.findings.find((f) => f.where === 'text').say, /"leverage", "cutting-edge", "in order to"/);
  assert.ok(!weigh(P([block('text', 'Leverage is what a longer paddle gives you.')])).findings.some((f) => /"leverage is"/.test(f.say)));
});
await test('too many at once: nine choices in a row with nothing grouping them, and seven are let be', () => {
  assert.deepEqual(kinds(weigh(P([], [{ n: 9, groups: 0, top: 0, names: ['Home', 'About'] }]))), ['many:choices']); assert.deepEqual(weigh(P([], [{ n: 7, groups: 0, top: 0, names: [] }, { n: 12, groups: 3, top: 0, names: [] }])).findings, []);
});

await test('inside the loop only what says nothing and what is said twice speaks, at most twice, as a small thing left to do', () => {
  const para = 'We lend you the boat, the paddle and the buoyancy aid for your first three sessions.', long = Array.from({ length: 34 }, (_, i) => `word${i}`).join(' ');
  const words = weigh(P([block('heading', 'Everything you could ever want to know about our pool'), block('text', `${long}.`), block('text', 'We leverage cutting-edge tools in order to help you.'), block('button', 'Learn more'), block('text', para), block('text', 'Other things stand here too.'), block('text', para, 900)]));
  assert.ok(words.findings.length >= 5); const list = rank({ kind: 'page', tried: null, floor: [], looks: [], same: null, words }), mine = list.filter((x) => x.id.startsWith('words-'));
  assert.equal(mine.length, 2); assert.ok(mine.every((x) => x.group === 'finish' && /^(Says nothing|Said twice): "/.test(x.say) && x.fix)); assert.deepEqual([...new Set(mine.map((x) => x.id))].sort(), ['words-nothing', 'words-twice'].filter((id) => mine.some((x) => x.id === id))); assert.equal(tally(list).finish, 2); assert.equal(tally(list).works + tally(list).read + tally(list).order, 0);
  assert.deepEqual(rank({ kind: 'page', tried: null, floor: [], looks: [], same: null, words: null }).filter((x) => x.id.startsWith('words-')), [], 'a page whose words could not be read says nothing about them');
});

console.log('Read from a page');
await test('a row that can be pressed is measured by its name, and the name of a place may be Next', async () => {
  const f = page('r.html', '<button><b>Quiz Pro Quo</b> <span>place 2, 30 points, joker played in round three</span></button><nav><a href="/n">Next</a><a href="/w">Weeks</a></nav><button>Next</button>');
  const r = weigh(await read(f)); assert.deepEqual(kinds(r), ['nothing:button'], told(r).join('\n')); assert.equal(r.words.all, 15);
});
await test('a page is read as a visitor gets it: hidden text is not counted, a label is measured by its name, an inline link is part of its sentence', async () => {
  const f = page('a.html', '<h1>Swim today</h1><p>Open from seven to nine. See <a href="/p">the prices</a> first.</p><p hidden>This paragraph is hidden and has many words that nobody can read at all.</p><label>Name <small>As it stands on your card, with every middle name.</small><input></label><button>Book a lane</button><nav><a href="/a">Home</a><a href="/b">Lanes</a></nav>');
  const got = await read(f), r = weigh(got); assert.deepEqual(r.findings, [], told(r).join('\n')); assert.deepEqual(got.blocks.map((b) => `${b.kind}:${b.text}`), ['heading:Swim today', 'text:Open from seven to nine. See the prices first.', 'label:Name', 'button:Book a lane', 'choice:Home', 'choice:Lanes']);
});
await test('the command: what to cut, its exit, JSON, help and a wrong option', async () => {
  const f = page('b.html', '<h1>Swim</h1><p>We are pleased to welcome you. In order to swim, book.</p><button>Submit</button>'), bin = fileURLToPath(new URL('../skills/second-nature/scripts/words.mjs', import.meta.url)), run = (...a) => { const r = spawnSync(process.execPath, [bin, ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
  const a = run(f); assert.equal(a.code, 1); assert.match(a.out, /Says nothing/); assert.match(a.out, /"Submit" does not say what follows/); assert.match(a.out, /It warns; the writer decides/);
  const j = JSON.parse(run(f, '--json').out); assert.equal(j.words.all, 13); assert.ok(j.findings.length >= 2);
  assert.equal(run('--help').code, 0); assert.match(run('--help').out, /node words\.mjs page\.html/); assert.equal(run(f, '--loud').code, 2); assert.equal(run().code, 2);
});
rmSync(dir, { recursive: true, force: true });
console.log(`\n${passed} passed`);
