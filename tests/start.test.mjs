// Run: node tests/start.test.mjs  From a request in plain words to the right card, lane, size and order, without reading anything twice
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeLock } from '../skills/second-nature/scripts/lock.mjs';
import { load } from '../skills/second-nature/scripts/pack.mjs';
import { known, route, sizeIn, start, survey, text, trade } from '../skills/second-nature/scripts/start.mjs';

let passed = 0; const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const run = (...a) => { const r = spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/start.mjs', import.meta.url)), ...a], { encoding: 'utf8' }); return { code: r.status, out: (r.stdout + r.stderr).trim() }; };
const { requests } = JSON.parse(readFileSync(new URL('./fixtures/requests.json', import.meta.url), 'utf8'));
const wrong = (list) => list.flatMap((r) => { const g = route(r.say), out = []; if (![r.lead].flat().includes(g.lead)) out.push(`"${r.say}" went to ${g.lead}, not ${r.lead}`); if (r.lane && g.lane !== r.lane) out.push(`"${r.say}" is lane ${g.lane}, not ${r.lane}`); if (r.parts) { if (JSON.stringify(g.parts) !== JSON.stringify(r.parts)) out.push(`"${r.say}" is ${g.parts}, not ${r.parts}`); } return out; });

console.log('Finding the card');
test(`${requests.filter((r) => !r.held && !r.met).length} requests in people's own words open the right card`, () => { const bad = wrong(requests.filter((r) => !r.held && !r.met)); assert.deepEqual(bad, []); });
const tally = (list) => { const asked = list.filter((r) => !r.unsure), wrong = asked.filter((r) => ![r.lead].flat().includes(route(r.say).lead)); return { of: asked.length, right: asked.length - wrong.length, sure: wrong.filter((r) => !route(r.say).unsure).map((r) => r.say), missed: list.filter((r) => r.unsure && !route(r.say).unsure).map((r) => r.say) }; };
test('requests from outside, since used to improve the words: nine in ten', () => { const t = tally(requests.filter((r) => r.met)); assert.ok(t.right >= t.of * 0.9, JSON.stringify(t)); assert.deepEqual(t.missed, []); });
test('requests nobody has tuned for: two in three, and hardly ever sure and wrong', () => { const t = tally(requests.filter((r) => r.held)); assert.equal(t.of, 92); assert.ok(t.right >= 62, JSON.stringify(t)); assert.ok(t.sure.length <= 4, JSON.stringify(t.sure)); assert.deepEqual(t.missed, []); });
test('unsure, it offers a short choice and no card', () => { const s = start('something to give to 300 relatives'), t = text(s); assert.ok(s.unsure); assert.match(t, /do not name a kind of work/); assert.match(t, /--as poster/); assert.doesNotMatch(t, /Not finished while/); assert.ok(t.length < 1500, String(t.length)); });
test('a project adds hints of its own', () => { const d = mkdtempSync(join(tmpdir(), 'sn-hint-')); try { mkdirSync(join(d, '.second-nature')); writeFileSync(join(d, '.second-nature', 'clues.json'), JSON.stringify({ clues: { sign: 'totem plinth kiosk' } })); assert.equal(route('a totem and a plinth by the kiosk', { dir: d }).lead, 'sign'); } finally { rmSync(d, { recursive: true, force: true }); } });
test('every card can be reached by its own name', () => { for (const p of load().values()) assert.equal(route(p.name).lead, p.id, p.name); });
test('words that fit nothing are admitted, not guessed', () => { const r = route('xyzzy plugh'); assert.equal(r.lead, null); assert.match(text(start('xyzzy plugh')), /do not name a kind of work/); assert.throws(() => route('  '), /Say what is wanted/); });
test('what it is comes before what it is for', () => { assert.equal(route('a poster for our app').lead, 'poster'); assert.equal(route('an app for poster collectors').lead, 'app'); });

test('one line in passing is enough: what is wanted counts wherever it stands, and a tool is known by what it does', () => {
  for (const [q, id] of [['we run a small outdoor swimming pool in the hills, need a website', 'website'], ['we are three friends with a food truck, looking for a logo', 'logo'], ['a booking form for our physio practice', 'website'], ['something to plan who works when at our care home', 'saas'], ['something that reminds me to water the plants', 'app'], ['a way to split the bills after a holiday', 'app']]) { const r = route(q); assert.equal(r.lead, id, q); assert.equal(r.unsure, false, q); }
  assert.match(text(start('something to plan who works when at our care home')), /Taken as a tool for people at work.*--as app/); assert.ok(route('something to give to 300 relatives').unsure); assert.equal(route('a poster about something to remember').lead, 'poster');
});

console.log('Sizes');
test('sizes are read in the units people use', () => { const f = (t) => { const s = sizeIn(t); return s && [s.w, s.h, s.unit]; }; assert.deepEqual(f('10 by 4 feet'), [3048, 1219, 'mm']); assert.deepEqual(f('a banner 6m x 1.2 m'), [6000, 1200, 'mm']); assert.deepEqual(f('1080x1350'), [1080, 1350, 'px']); assert.deepEqual(f('90 × 50 mm card'), [90, 50, 'mm']); });
test('two small numbers without a unit are asked about, not guessed', () => assert.equal(sizeIn('a banner 10 by 4').unit, null));
test('a paper size is known by its name', () => { const s = sizeIn('an a4 leaflet', ['leaflet']); assert.deepEqual([s.w, s.h, s.unit].slice(0, 3), [210, 297, 'mm']); });

console.log('What is already settled');
const dir = mkdtempSync(join(tmpdir(), 'sn-start-'));
try {
  test('an empty project has nothing to say', () => { const k = known({ dir }); assert.deepEqual([k.lock, k.brand, k.lessons], [null, null, []]); });
  test('decisions and a brand file come first in the answer', () => { writeFileSync(join(dir, 'DESIGN.md'), writeLock('', { colours: ['#b9e4d5', '#082542'], faces: ['Barlow'], sizes: [16], corners: [], typical: [], concept: 'the waterline' })); mkdirSync(join(dir, 'brand')); writeFileSync(join(dir, 'brand', 'brand.json'), '{}'); const t = text(start('a poster for the winter timetable', { dir })); assert.ok(t.indexOf('the waterline') < t.indexOf('Decide')); assert.match(t, /brand\.json/); });
  test('a card of the project’s own is found by its own words', () => { mkdirSync(join(dir, '.second-nature', 'packs'), { recursive: true }); const p = structuredClone(load().get('poster')); Object.assign(p, { id: 'ferry-ticket', name: 'Ferry ticket', words: ['boarding ticket', 'ferry ticket', 'day ticket'] }); writeFileSync(join(dir, '.second-nature', 'packs', 'ferry-ticket.json'), JSON.stringify(p)); assert.equal(route('a new boarding ticket', { dir }).lead, 'ferry-ticket'); });
} finally { rmSync(dir, { recursive: true, force: true }); }

console.log('One line and nobody to ask');
const there = mkdtempSync(join(tmpdir(), 'sn-there-')), put = (f, t) => { mkdirSync(join(there, f, '..'), { recursive: true }); writeFileSync(join(there, f), t); };
try {
  put('shop/index.html', '<!doctype html><title>Orders - Fernhill</title><h1>Orders</h1><input><select></select><table><tr><td>1</td></tr><tr><td>2</td></tr></table>'); put('bare/readme.txt', 'x'); put('shop/node_modules/x/index.html', '<title>Not ours</title>');
  test('"make this look better" reads the page that is lying there, and asks nothing', () => { for (const say of ['make this look better', 'this looks awful can you fix it', 'can you make it nicer', 'our screen looks dated']) { const s = start(say, { dir: join(there, 'shop') }), t = text(s); assert.equal(s.lane, 'renew', say); assert.equal(s.lead, 'saas'); assert.match(t, /to renew · index\.html/); assert.match(t, /sn next index\.html --kind tool/); assert.match(t, /Ask nothing/); assert.doesNotMatch(t, /One question/); assert.match(t, /what is late, and for whom|find one thing by its number/); } });
  test('a new tool in an empty folder has nothing to fit into, and beside other screens it has', () => { const say = 'something to plan who works when at our care home', a = start(say, { dir: join(there, 'bare') }), b = start(say, { dir: join(there, 'shop') }); assert.equal(a.lane, 'out'); assert.match(text(a), /every name of the week at once/); assert.match(text(a), /Does one person plan it/); assert.doesNotMatch(text(a), /Keep it small/); assert.equal(b.lane, 'in'); assert.equal(start('fix the filter in the admin table', { dir: join(there, 'bare') }).lane, 'in'); });
  test('without a page there it does not pretend, and a small wish stays small', () => { assert.notEqual(start('make this look better', { dir: join(there, 'bare') }).lane, 'renew'); assert.equal(start('fix the spacing on the settings page', { dir: join(there, 'shop') }).lane, 'in'); assert.equal(start('a new website for our farm, something beautiful', { dir: join(there, 'shop') }).lane, 'out'); });
  test('pages of others are not read, and what they are is told from what is in them', () => { const s = survey(join(there, 'shop')); assert.deepEqual(s.pages.map((p) => p.file), ['index.html']); put('c/buy.html', '<title>Cup</title><button>Add to basket</button>'); assert.equal(survey(join(there, 'c')).pages[0].card, 'shop'); assert.deepEqual(survey(join(there, 'nowhere')).pages, []); });
  test('a known trade brings its wants, its usual look and one question; an unknown one is written down first', () => { const t = text(start('make me a website for my bakery', { dir: join(there, 'bare') })); for (const x of [/open now, and until when/, /croissant/, /how each loaf is cut/, /One question[^\n]*\n  Should people come by/, /data-fill/, /--kind page/]) assert.match(t, x); assert.equal((t.match(/\?  ?\[/g) || []).length <= 4, true); const u = text(start('a website for our glass eye workshop', { dir: join(there, 'bare') })); assert.match(u, /Nobody has written this trade down/); });
  test('the longest name of a trade wins, and a project may write its own', () => { assert.equal(trade('a site for our bike shop').id, 'garage'); assert.equal(trade('xyzzy'), null); mkdirSync(join(there, 'own', '.second-nature'), { recursive: true }); writeFileSync(join(there, 'own', '.second-nature', 'trades.json'), JSON.stringify({ trades: [{ id: 'eyes', name: 'glass eyes', words: ['glass eye workshop'], wants: ['a fitting'], usual: ['blue'], true: ['the tray of irises'], ask: 'Who?', else: 'patients' }] })); assert.match(text(start('a website for our glass eye workshop', { dir: join(there, 'own') })), /tray of irises/); });
  test('every trade is whole, and none is written in a way that says nothing', () => { const { trades } = JSON.parse(readFileSync(new URL('../skills/second-nature/assets/trades.json', import.meta.url), 'utf8')); assert.ok(trades.length >= 40); const seen = new Set(); for (const t of trades) { assert.ok(t.wants.length >= 3 && t.usual.length >= 4 && t.true.length >= 3 && t.ask.endsWith('?') && t.else, t.id); for (const w of t.words) { assert.ok(!seen.has(w), `${w} stands under two trades`); seen.add(w); assert.equal(w, w.toLowerCase()); } assert.doesNotMatch(JSON.stringify(t), /\u2014|seamless|elevate/); } assert.equal(spawnSync(process.execPath, [fileURLToPath(new URL('../tools/build-trades.mjs', import.meta.url)), '--check']).status, 0); });
  test('a phone app is not given the size of a picture for a shop', () => { assert.equal(start('an app to track my plants', { dir: join(there, 'bare') }).size, null); assert.ok(start('app store screenshots for our app', { dir: join(there, 'bare') }).size); });
} finally { rmSync(there, { recursive: true, force: true }); }

console.log('The answer');
test('it is short, whole, and says what stops the work', () => { for (const p of load().values()) { const t = text(start(p.name)); assert.ok(t.length < 4200, `${p.id}: ${t.length}`); assert.doesNotMatch(t, /undefined|\[object|null/, p.id); assert.match(t, /Not finished while/); } });
test('a small change is told to stay small; a new piece is asked its questions once', () => { assert.match(text(start('fix the spacing on the settings page')), /Keep it small/); assert.doesNotMatch(text(start('fix the spacing on the settings page')), /Ask once/); assert.match(text(start('design a poster for a jazz night')), /Ask once/); });
test('several pieces come in the order that lets each settle things for the next', () => { const s = start('website, business card and logo for a carpenter'); assert.equal(s.lead, 'logo'); assert.match(text(s), /3 pieces\. Make them in this order/); });
test('the command: help, data, another card, and mistakes', () => { assert.equal(run().code, 2); assert.equal(JSON.parse(run('a poster', '--json').out).lead, 'poster'); assert.match(run('a poster', '--as', 'logo').out, /^Logo/); assert.match(run('a poster', '--as', 'logoo').out, /Did you mean logo/); assert.match(run('a poster', '--loud').out, /not an option/); });
console.log(`\n${passed} passed`);
