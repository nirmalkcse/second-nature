// Run: node tests/understand.test.mjs  A vague request, badly spelt, is read as it was meant: and correct words are left alone
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { far, limits, mend, named, names, near, offer, ordinary, own, sense, tell, torn, understand, vocabulary } from '../skills/second-nature/scripts/understand.mjs';
import { route, start, text, trade } from '../skills/second-nature/scripts/start.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const script = fileURLToPath(new URL('../skills/second-nature/scripts/understand.mjs', import.meta.url)), run = (...a) => { const r = spawnSync(process.execPath, [script, ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const bare = mkdtempSync(join(tmpdir(), 'sn-understand-')), ids = (l) => l.map((f) => f.id), got = (t) => { const r = understand(t); return { feel: ids(r.feel), away: ids(r.away), readers: ids(r.readers), like: ids(r.like), parts: ids(r.parts), styles: ids(r.styles), colour: r.colour.map((c) => c.called) }; };

console.log('Slips of spelling');
test('how far one word is from another, a swap of neighbours counting once', () => { assert.equal(near('modren', 'modern'), 1); assert.equal(near('resturant', 'restaurant'), 1); assert.equal(near('same', 'same'), 0); assert.equal(near('retention', 'reception'), 2); assert.equal(near('short', 'a much longer word', 2), 3); });
test('a word spelt nearly like one the library knows is read as that word, and it says so', () => {
  const pairs = { resturant: 'restaurant', modren: 'modern', morden: 'modern', proffesional: 'professional', elegent: 'elegant', websit: 'website', dashbord: 'dashboard', invatations: 'invitations', coffe: 'coffee', luxurius: 'luxurious', minimalsit: 'minimalist' };
  for (const [said, meant] of Object.entries(pairs)) { const r = mend(`a ${said} for us`); assert.deepEqual(r.read, [[said, meant]], said); assert.equal(r.text, `a ${meant} for us`); }
  assert.deepEqual(mend('make my resturant websit more modren').read.map(([, b]) => b), ['restaurant', 'website', 'modern']);
});
test('a real word is never a slip, however near it is to another', () => {
  // each of these was read as another word before there was a list of real words: token as taken, rules as ruled
  const prose = 'The rules carry a selection of tokens. Each block is a layer, and the setting is a sample: decide, then export. Stable chroma, a scared farmer, a clock, a carol, the stream; they compete and transform. A stranger shares confidence, and the local accountancy is teenage.';
  assert.deepEqual(mend(prose).read, []); assert.equal(mend(prose).text, prose);
  assert.deepEqual(mend('retention is not reception, and a composite is no campsite').read, []);
});
test('two real words stay two, and a name is not a slip', () => {
  for (const t of ['take away the borders', 'check out our new site', 'let people work out the rate', 'break the line for ever']) assert.deepEqual(mend(t).read, [], t);
  assert.deepEqual(mend('a site like Monzo for Deliveroo riders, by Elegent Ltd').read, []); // a capital inside a sentence is a name
  assert.deepEqual(mend('Resturant menu please').read, [['Resturant', 'restaurant']]); // at the start of a sentence it is only a capital
});
test('without the list of real words nothing is mended at all', () => { assert.deepEqual(mend('make my resturant more modren', { usual: new Set() }), { text: 'make my resturant more modren', read: [] }); assert.ok(ordinary().size > 10000); assert.ok(vocabulary().has('restaurant')); });

console.log('What is wanted, what is not, and how strongly');
test('a feeling, a reader, a colour: each from the words it was said in', () => {
  assert.deepEqual(got('something clean and fresh for older people, in warm colours'), { feel: ['fresh'], away: [], readers: ['older'], like: [], parts: [], styles: [], colour: ['warm colours'] });
  assert.deepEqual(got('make it pop, navy and gold').colour, ['navy', 'gold']); assert.deepEqual(got('for kids aged 6, bright and playful').readers, ['children']);
});
test('"not", "less" and "too" turn a word round, and a "not" stops at the comma', () => {
  assert.deepEqual(got('not too playful').away, ['fun']); assert.deepEqual(got('less corporate, more friendly'), { ...got(''), feel: ['friendly'], away: ['professional'] });
  assert.deepEqual(got('no animations, dark mode').away, ['moving']); assert.deepEqual(got('no animations, dark mode').colour, ['dark mode']);
  assert.deepEqual(got('without being flashy, but bold').feel, ['bold']); assert.deepEqual(got("it isn't modern enough").feel, ['modern']);
});
test('a complaint asks for its opposite, whatever stands before it', () => {
  assert.deepEqual(got('way too busy').feel, ['clean']); assert.deepEqual(got('it looks dated and a bit cheap').feel, ['modern', 'cheap']); assert.deepEqual(got('not boring please').feel, ['boring']);
  assert.deepEqual(got('our site was made in 2009 and it shows').feel, ['modern']); assert.deepEqual(got(`made in ${new Date().getFullYear()}`).feel, []);
});
test('a saying that is a complaint here and a wish there is decided by the words round it', () => {
  assert.deepEqual(got('our site looks old-fashioned').feel, ['modern']); assert.deepEqual(got('Old-fashioned please, like the old days').feel, ['retro']); assert.deepEqual(got('I want it old-fashioned').feel, ['retro']);
  assert.deepEqual(got('it is too plain').feel, ['boring']); assert.deepEqual(got('keep it plain').feel, ['minimal']);
});
test('"a bit" and "much" say how strongly, and belong to the nearest word only', () => {
  const s = (t) => Object.fromEntries(sense(t).map((f) => [f.id, f.strength]));
  assert.deepEqual(s('a bit more premium'), { premium: 1 }); assert.deepEqual(s('way more premium'), { premium: 3 }); assert.deepEqual(s('more premium'), { premium: 2 }); assert.deepEqual(s('slightly bolder and much cleaner'), { bold: 1, clean: 3 });
  const t = tell(understand('just a bit more premium')).join('\n'); assert.match(t, /"more premium" \(only a little\) usually means/); assert.match(t, /How much: only a little: the first change alone/); assert.match(t, /Try first: far more empty space round one thing\.\n/); // one change, not three
});
test('something pointed at only counts with a word of pointing beside it', () => {
  assert.deepEqual(got('a poster for our apple pie stall').like, []); assert.deepEqual(got('like Apple but for plumbers').like, ['apple']); assert.deepEqual(got('Stripe-level polish').like, ['stripe']); assert.deepEqual(got('notion vibes').like, ['notion']);
  assert.deepEqual(understand('a site like Monzo').points, ['Monzo']); assert.deepEqual(understand('vintage, like old beer mats').points, ['old beer mats']); assert.deepEqual(understand('I would like it to work, like it used to').points, []);
  assert.match(tell(understand('like Monzo')).join('\n'), /They point at "Monzo", which is not written down here\. Look at the thing itself and take what it does, not its look/);
});
test('a part is known by the name people give it, and one they do not want is no part to work on', () => {
  assert.deepEqual(got('make the three lines thing bigger').parts, ['menu-button']); assert.deepEqual(got('the pop-up is annoying').parts, ['popup']); assert.deepEqual(got('the pop-up is annoying').feel, []); // a pop-up does not "pop"
  assert.deepEqual(got('no pictures of teeth').parts, []); assert.deepEqual(got('the bit at the top is too tall').parts, ['top-part']);
  assert.match(tell(understand('the three lines thing')).join('\n'), /"three lines thing" is the button that opens the menu\. Its trade name is the hamburger/);
});
test('a look that has a name is known, and what to watch in it', () => { assert.deepEqual(got('glassmorphism, but not brutalist').styles, ['glass']); assert.deepEqual(got('glassmorphism, but not brutalist').away, ['brutalist']); assert.match(tell(understand('glassmorphism')).join('\n'), /It is not: glass on glass/); });
test('wishes that pull against each other are named, in the order said, and neither is halved', () => {
  const r = understand('bold and exciting but also calm'); assert.deepEqual(r.torn.map(([a, b]) => [a.id, b.id]), [['bold', 'calm'], ['pop', 'calm']]);
  assert.match(tell(r).join('\n'), /"bold" and "calm" pull against each other\. Do not take half of each: let the one said first, "bold", lead the whole, and give "calm" one place of its own/);
  assert.match(tell(understand('a bit bold but very calm')).join('\n'), /let the stronger, "calm", lead/); assert.deepEqual(torn(sense('bold, not calm')), []);
});

console.log('What words cannot give: the reader names it');
test('people seldom say the word: whoever read the request names what is meant, and the table answers', () => {
  const said = 'I want a sign for the egg stall at the end of the lane. People come past at forty so they dont see it';
  assert.deepEqual(ids(understand(said).feel), []); // nothing in these words is a word of the table
  const r = understand(said, { meant: 'pop:3,busy,-fun,writing' }); assert.deepEqual([ids(r.feel), ids(r.readers), ids(r.away), ids(r.parts), r.feel[0].strength, r.named], [['pop'], ['busy'], ['fun'], ['writing'], 3, true]);
  const t = tell(r, { ask: true }).join('\n'); assert.match(t, /pop \(strongly\), as you read it, means: the main thing does not win the first glance\n {2}How much: strongly/); assert.match(t, /busy, as you read it, means: readers who give it two seconds/); assert.match(t, /writing, as you read it, is the words themselves/); assert.doesNotMatch(t, /Is more meant/); // named already: no need to offer
  assert.deepEqual(ids(understand('make it pop', { meant: '-pop' }).away), ['pop']); assert.deepEqual(ids(understand('make it pop', { meant: '-pop' }).feel), []); // the reader wins over the words
});
test('the names are offered in a few lines, and a name the table does not have is refused with the nearest ones', () => {
  const o = offer().join('\n'); assert.match(o, /^Is more meant than these words say\? You read people better than a table of words does/); assert.match(o, /--meant calm,older,writing/); assert.match(o, /\n {2}feel: {3}pop clean modern/); assert.match(o, /\n {2}for: {4}children teenagers older/); assert.ok(o.length < 1100, `${o.length} characters`);
  for (const [k, ids2] of Object.entries(names())) for (const id of ids2) assert.ok(o.includes(` ${id}`), `${k} ${id} is offered`);
  assert.throws(() => named('clam'), /"clam" is not a name of the table\. Nearest: clean, calm/); assert.deepEqual(named(''), []); assert.deepEqual(named('calm, -pop older:1').map((n) => [n.id, n.way, n.strength]), [['calm', 'want', 2], ['pop', 'away', 2], ['older', 'want', 1]]);
});

console.log('Limits, and how far to go');
test('what must stay and what must not be there, in their own words', () => {
  assert.deepEqual(limits('keep the name and the colours, make it bigger'), { not: [], keep: ['name', 'colours'] }); assert.deepEqual(limits('No stock photos of muscle men please').not, ['stock photos of muscle men']);
  assert.deepEqual(limits('peaceful, not the usual lotus flower').not, ['lotus flower']); assert.deepEqual(limits("just tweak the buttons. the orange stays, and don't touch the logo").keep, ['logo', 'orange']);
  assert.deepEqual(limits('Dont change where things are too much').keep, ['where things are']); assert.deepEqual(limits('bigger letters without changing everything else'), { not: [], keep: ['everything else'] });
  assert.deepEqual(limits('I have no idea, no rush, keep it simple'), { not: [], keep: [] }); // sayings, not limits
});
test('a limit said in the table\'s own words is not said twice', () => { const r = understand('keep the brand colours, no animations'); assert.deepEqual(r.keep, ['brand colours']); assert.deepEqual(r.not, []); assert.deepEqual(ids(r.away), ['moving']); });
test('how far: a small change or a new start, and a small brewery is not a small change', () => {
  assert.equal(far('just a bit more premium').how, 'small'); assert.equal(far('Small change please: can the pictures move').how, 'small'); assert.equal(far('start again from scratch').how, 'large'); assert.equal(far('We are a small brewery and want a whole new identity').how, 'large');
  assert.equal(far('I just want it tidy').how, null); assert.equal(far('a poster for the fair').how, null); assert.equal(far("redesign it, but don't change too much").how, 'small'); // the limit wins
});
test('the words that are theirs alone are kept apart: the subject, which no table knows', () => { assert.deepEqual(own('a cover for my book about my years on the railways', ['book', 'cover']), ['years', 'railways']); assert.deepEqual(understand('make it pop').own, []); });

console.log('Inside the first command');
test('a feeling is not the kind of work: the work that was named leads', () => {
  assert.equal(route('the website is too busy').lead, 'website'); assert.equal(route('Too busy, my eyes hurt').lead, 'composition'); // nothing named: the part of design leads
  assert.equal(route('new sign for above the chippy, keep the name and colours').lead, 'sign'); assert.equal(route('a colour palette for our website').lead, 'colour'); // named first, the work is only where it goes
  assert.equal(route('can the pictures on my photography site move when you scroll').lead, 'website'); assert.equal(route('the site looks boring. make it bolder but keep the fonts').lead, 'website');
  assert.equal(route('make the three lines thing bigger on my app').lead, 'app'); assert.equal(route('a poster for our app').lead, 'poster');
});
test('their own trade is found, not a word that only passes by', () => {
  assert.equal(trade('facebook ads for my gym. No stock photos of muscle men').id, 'gym'); assert.equal(trade('my pixel art farming game, old-school and cosy'), null); assert.equal(trade('a logo for my plumbing business').id, 'tradesperson');
  assert.equal(trade('labels for my honey jars, I sell at the farmers market').id, 'food-producer'); assert.equal(trade('an app for my taxi company').id, 'transport'); assert.equal(trade('something to plan who works when in our care home').id, 'shift-planning');
});
test('the answer begins with what was understood, and the data carries it without the whole table', () => {
  const s = start('make my resturant websit more modren and less cluttered, not too playful, my customers are mostly older', { dir: bare }), t = text(s);
  assert.equal(s.lead, 'website'); assert.equal(s.trade.id, 'restaurant'); assert.equal(s.task, 'make my resturant websit more modren and less cluttered, not too playful, my customers are mostly older'); // what was asked stays as asked
  assert.match(t, /Understood, each from their own words\. One word from them changes it\n  Read "resturant" as "restaurant", "websit" as "website", "modren" as "modern"\.\n  Not wanted: "playful"/); assert.match(t, /"older" usually means: readers with long experience/); assert.ok(t.indexOf('Understood') < t.indexOf('What people want here (restaurant)'));
  const data = JSON.parse(JSON.stringify(s.read)); assert.deepEqual(data.feel.map((f) => [f.id, f.called, f.way, f.strength]), [['modern', 'more modern', 'want', 2], ['clean', 'cluttered', 'want', 2]]); assert.equal(data.feel[0].word, undefined); assert.ok(JSON.stringify(s.read).length < 1500);
  assert.doesNotMatch(text(start('a menu for a dosa counter', { dir: bare })), /Understood/); assert.match(text(start('a menu for a dosa counter', { dir: bare })), /Is more meant than these words say\?/); // nothing vague in the words: the names are offered all the same
  const again = text(start('a menu for a dosa counter', { dir: bare, meant: 'premium:1,busy' })); assert.match(again, /premium \(only a little\), as you read it, means: costly, and held back/); assert.doesNotMatch(again, /Is more meant/);
});
test('a project may write its own words, and they come first', () => {
  mkdirSync(join(bare, '.second-nature'), { recursive: true }); writeFileSync(join(bare, '.second-nature', 'words.json'), JSON.stringify({ words: [{ id: 'ours', kind: 'like', words: ['like the old site'], means: 'the 2019 page with the tide table on top', try: ['a'], not: ['b'], check: 'c', because: 'we say so (convention)' }] }));
  try { assert.deepEqual(ids(understand('like the old site please', { dir: bare }).like), ['ours']); assert.deepEqual(ids(understand('like the old site please').like), []); } finally { rmSync(join(bare, '.second-nature'), { recursive: true, force: true }); }
});

console.log('Requests written by others');
const every = JSON.parse(readFileSync(new URL('./fixtures/vague.json', import.meta.url), 'utf8'));
test('on 90 requests written without sight of this library, but with its names in hand, most of what was meant is found from the words alone', () => {
  const all = every.filter((x) => x.set === 'one' || x.set === 'two'), T = {}, add = (slot, ok, of) => { T[slot] ||= [0, 0]; T[slot][0] += ok; T[slot][1] += of; };
  const MEDIA = 'website app saas shop poster banner sign social ads logo rebrand deck pdf print email packaging game film book'.split(' '), toks = (t) => String(t).toLowerCase().split(/[^a-z0-9+&]+/).filter((w) => w.length >= 3);
  const hit = (want, list) => toks(want).some((w) => list.some((g) => toks(g).some((x) => x === w || (w.length > 4 && (x.startsWith(w.slice(0, -1)) || w.startsWith(x.slice(0, -1)))))));
  let slips = 0, slipsRead = 0, slipsWrong = 0;
  for (const x of all) {
    const s = start(x.say, { dir: bare }), r = s.read, exact = (slot, want, have) => add(slot, want.filter((w) => have.includes(w)).length, want.length), loose = (slot, want, have) => add(slot, want.filter((w) => hit(w, have)).length, want.length);
    add('kind', (MEDIA.includes(s.lead) ? s.lead : null) === x.kind ? 1 : 0, 1); exact('wants', x.wants, ids(r.feel)); exact('avoids', x.avoids, ids(r.away)); exact('readers', x.readers, ids(r.readers));
    loose('like', x.like, [...r.like.flatMap((l) => [l.called, l.id]), ...r.points, ...r.styles.flatMap((l) => [l.called, l.id])]); loose('colour', x.colour, [...r.colour, ...r.away].map((c) => c.called)); loose('not', x.not, [...r.not, ...r.away.map((a) => a.called)]); loose('keep', x.keep, r.keep); add('degree', (r.far.how || null) === x.degree ? 1 : 0, 1);
    const stem = (w) => w.toLowerCase().replace(/(es|s)$/, ''); slips += x.typos.length; for (const [a, b] of r.read) { const t = x.typos.find(([w]) => w.toLowerCase() === a.toLowerCase()); if (t && stem(t[1]) === stem(b)) slipsRead++; else slipsWrong++; }
  }
  // floors a little under what was measured, so that a change which loses understanding is seen. What was measured stands in docs/VERIFIED.md
  const floor = { kind: 0.88, wants: 0.92, avoids: 0.8, readers: 0.9, like: 0.85, colour: 0.9, not: 0.85, keep: 0.85, degree: 0.9 };
  for (const [slot, least] of Object.entries(floor)) assert.ok(T[slot][0] / T[slot][1] >= least, `${slot}: ${T[slot][0]} of ${T[slot][1]}`);
  assert.ok(slipsRead / slips >= 0.75, `slips read: ${slipsRead} of ${slips}`); assert.ok(slipsWrong <= 1, `${slipsWrong} words were changed that were no slips`);
});

test('on 40 requests written freely, words alone find little, and with what a reader names nearly all of it is found', () => {
  const all = every.filter((x) => x.set === 'three'), count = (use) => { const T = { wants: [0, 0], readers: [0, 0], parts: [0, 0] }; for (const x of all) { const r = understand(x.say, use ? { meant: x.meant } : {}); for (const [slot, have] of [['wants', ids(r.feel)], ['readers', ids(r.readers)], ['parts', ids(r.parts)]]) { T[slot][0] += x[slot].filter((w) => have.includes(w)).length; T[slot][1] += x[slot].length; } } return T; };
  const alone = count(false), read = count(true); assert.equal(all.length, 40);
  assert.ok(alone.wants[0] / alone.wants[1] < 0.5, 'if words alone now find half of what is meant, say so in docs/VERIFIED.md and raise this'); // people say "it gives me a headache", not "calm"
  for (const [slot, least] of [['wants', 0.85], ['readers', 0.9], ['parts', 0.9]]) assert.ok(read[slot][0] / read[slot][1] >= least, `${slot}: ${read[slot][0]} of ${read[slot][1]}`);
  for (const x of all) assert.deepEqual(mend(x.say).read.filter(([a, b]) => !x.typos.some(([w]) => w.toLowerCase() === a.toLowerCase())), [], x.say.slice(0, 40)); // no word changed that was no slip
});

test('the kind of work in requests written freely: 37 of 40 in the set it was built on, 29 of 40 in the set it had not seen', () => {
  const MEDIA = 'website app saas shop poster banner sign social ads logo rebrand deck pdf print email packaging game film book'.split(' '), right = (set) => every.filter((x) => x.set === set).filter((x) => { const s = start(x.say, { dir: bare }); return (MEDIA.includes(s.lead) ? s.lead : null) === x.kind; }).length;
  assert.ok(right('three') >= 35, `set three: ${right('three')} of 40`); assert.ok(right('four') >= 27, `set four: ${right('four')} of 40`); // floors a little under what was measured (benchmark/trial/vague)
});

console.log('The command');
test('it prints its usage, refuses what it does not know, and gives data when asked', () => {
  assert.equal(run('--help').code, 0); assert.match(run('--help').out, /understand\.mjs/); assert.equal(run().code, 2); assert.equal(run('make it pop', '--loud').code, 2); assert.equal(run('make it pop', '--dir', join(bare, 'nowhere')).code, 2);
  const r = run('just a bit more premium, like Apple, navy', '--json'); assert.equal(r.code, 0); const d = JSON.parse(r.out); assert.deepEqual([d.feel[0].id, d.feel[0].strength, d.like[0].id, d.colour[0].called, d.far.how], ['premium', 1, 'apple', 'navy', 'small']);
  assert.match(run('xyzzy plugh').out, /^Is more meant than these words say\?/); assert.match(run('--names').out, /^feel\n {2}pop {13}the main thing does not win the first glance/); assert.equal(run('make it pop', '--meant', 'clam').code, 2);
});

rmSync(bare, { recursive: true, force: true });
console.log(`\n${passed} passed`);
