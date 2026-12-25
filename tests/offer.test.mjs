// Run: node tests/offer.test.mjs  What a change takes away from a visitor is noticed, and rewording, restyling and reordering are not taken for it
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lost, offer, told, weigh } from '../skills/second-nature/scripts/offer.mjs';
import { better, next, report } from '../skills/second-nature/scripts/next.mjs';

let passed = 0; const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const dir = mkdtempSync(join(tmpdir(), 'sn-offer-')), page = (name, body) => { writeFileSync(join(dir, name), `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Baths</title><style>body{font:18px/1.5 system-ui;margin:24px;color:#111;background:#fff}button,a,select,label{display:inline-block;min-height:44px;min-width:44px;margin:6px;padding:8px 14px;font:inherit}</style><main>${body}</main></html>`); return join(dir, name); };
const head = '<h1>Swim today</h1><p>Open 07:00 to 21:00. £4.50 a swim.</p>', lanes = [1, 2, 3, 4].map((n) => `<button>Lane ${n}</button>`).join(''), foot = '<a href="/prices">Prices</a> <button id="go">Book a lane</button>';
const A = page('a.html', `${head}<div>${lanes}</div>${foot}`), o = (press, extra = {}) => ({ press: press.map((p) => (typeof p === 'string' ? { name: p, key: '', kind: 'press' } : p)), behind: [], words: [], facts: [], ...extra });

console.log('Told apart, without a browser');
await test('what went behind a press, what is gone, and what is only said in other words', () => {
  const before = o(['Court 1, free', 'Court 2, free', 'Court 3, free', '1 hour', '2 hours', { name: 'Book', key: 'go', kind: 'press' }, { name: 'Prices', key: '/prices', kind: 'press' }]);
  const l = lost(before, o([{ name: 'Court', key: '', kind: 'picker' }, { name: 'Reserve this court', key: 'go', kind: 'press' }, { name: 'What it costs', key: '/prices', kind: 'press' }], { behind: ['Court 1', 'Court 2', 'Court 3'] }));
  assert.deepEqual(l.hidden, ['Court …, free (3 of them)']); assert.deepEqual(l.gone, ['1 hour', '2 hours']); assert.equal(l.count, 5); // the button and the link kept their id and address: reworded, not taken away
  assert.equal(lost(before, before).count, 0); assert.equal(lost(o(['Book a lane now', 'Lane 1', 'Lane 2']), o(['Book a lane', 'Lane 2', 'Lane 1'])).count, 0); // most of its words are there, and order does not matter
  assert.equal(lost(o(['See the timetable', 'A', 'B', 'C', 'D', 'E', 'F', 'G']), o(['A', 'B', 'C', 'D', 'E', 'F', 'G'], { words: ['Come and see the timetable below'] })).count, 0); // still said in plain words
});
await test('one thing among many is nothing to speak of; two are, and so is one of four', () => {
  assert.equal(weigh({ hidden: ['a'], gone: [], pressed: 12 }), 0); assert.equal(weigh({ hidden: ['a'], gone: ['b'], pressed: 12 }), 2); assert.equal(weigh({ hidden: [], gone: ['a'], pressed: 4 }), 1); assert.equal(weigh({ hidden: [], gone: [], facts: 5, pressed: 9 }), 0); assert.equal(weigh({ hidden: [], gone: [], facts: 9, pressed: 9 }), 3);
  assert.deepEqual(told({ count: 0 }), []); const t = told({ hidden: ['Lane … (4 of them)'], gone: ['Prices'], facts: 0, count: 5 }, { since: 3 }).join('\n');
  assert.match(t, /^Taken away from a visitor since version 3, on arrival and before anything is pressed:\n {2}now behind a press: Lane … \(4 of them\)\n {2}gone: Prices\n {2}If people came for these, put them back where they are seen\. If it was meant, say so when you show it: no check here can tell\.$/);
});
await test('a version that lost things is not the better one for a note that went with them', () => {
  const t = (finish, lostN) => ({ works: 0, read: 0, order: 0, holds: 0, finish, own: 0, ...(lostN ? { lost: lostN } : {}) });
  assert.equal(better(t(0, 9), t(1)), 1); assert.equal(better(t(0), t(1)), -1); assert.equal(better({ ...t(3, 9), works: 0 }, { ...t(0), works: 1 }), -1); // a page that works still outranks one that does not
});

console.log('In a browser');
await test('a page as it arrives: what can be pressed, what is behind a press, the facts on view', async () => {
  const a = await offer(A); assert.deepEqual(a.press.map((p) => p.name), ['Lane 1', 'Lane 2', 'Lane 3', 'Lane 4', 'Prices', 'Book a lane']); assert.deepEqual(a.behind, []); assert.deepEqual(a.facts, ['07:00', '21:00', '£4.50']);
  const radios = await offer(page('radios.html', `${head}<style>input[type=radio]{position:absolute;opacity:0;width:1px;height:1px}</style>${[1, 2, 3].map((n) => `<label><input type="radio" name="lane" value="${n}"> Lane ${n}</label>`).join('')}${foot}`));
  assert.deepEqual(radios.press.slice(0, 3).map((p) => [p.name, p.key]), [['Lane 1', ''], ['Lane 2', ''], ['Lane 3', '']]); // a choice drawn as its label is on view, and the group's name is no key
});
await test('hidden in a picker, in a closed panel, deleted: each is seen. Reworded, restyled, reordered: none is', async () => {
  const a = await offer(A), change = async (name, body) => lost(a, await offer(page(name, body)));
  const picker = await change('b.html', `${head}<select aria-label="Lane">${[1, 2, 3, 4].map((n) => `<option>Lane ${n}</option>`).join('')}</select>${foot}`); assert.deepEqual([picker.hidden, picker.gone, picker.count], [['Lane … (4 of them)'], [], 4]);
  const panel = await change('c.html', `${head}<details><summary>Lanes</summary>${lanes}</details>${foot}`); assert.deepEqual(panel.hidden, ['Lane … (4 of them)']);
  const gone = await change('d.html', `<h1>Swim today</h1>${foot}`); assert.deepEqual(gone.gone, ['Lane … (4 of them)']); assert.equal(gone.facts, 3);
  assert.equal((await change('e.html', `<h1>Come for a swim</h1><p>Open 07:00 to 21:00. £4.50 a swim.</p><div style="display:flex;flex-direction:row-reverse">${lanes}</div><a href="/prices">What it costs</a> <button id="go">Book now</button><style>body{background:#123;color:#fed;font-family:Georgia}</style>`)).count, 0);
  assert.equal(lost(a, await offer(A, { first: 'document.querySelector("div").remove()' })).gone[0], 'Lane … (4 of them)'); // a change tried without writing a file
});
await test('the loop says it after the change, counts the loss, and is quiet again when the things are back', async () => {
  const site = join(dir, 'site'), file = join(site, 'index.html'); spawnSync(process.execPath, ['-e', `require('fs').mkdirSync(${JSON.stringify(site)})`]); copyFileSync(A, file);
  const one = await next(file, { quick: true, dir: site }); assert.equal(one.taken, null);
  copyFileSync(join(dir, 'b.html'), file); const two = await next(file, { quick: true, dir: site }); assert.deepEqual([two.taken.hidden, two.taken.since], [['Lane … (4 of them)'], 1]); assert.match(report(two), /\nTaken away from a visitor since version 1, on arrival and before anything is pressed:\n {2}now behind a press: Lane … \(4 of them\)/);
  copyFileSync(A, file); const three = await next(file, { quick: true, dir: site }); assert.equal(three.taken, null); assert.doesNotMatch(report(three), /Taken away/);
});
await test('the command: one page, two pages, and its exits', () => {
  const run = (...a) => { const r = spawnSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/offer.mjs', import.meta.url)), ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
  assert.equal(run('--help').code, 0); assert.equal(run().code, 2); assert.equal(run(A, '--loud').code, 2); assert.equal(run(join(dir, 'nothing.html')).code, 2);
  assert.match(run(A).out, /6 things to press: Lane … \(4 of them\) · Prices · Book a lane/); const b = run(A, join(dir, 'b.html')); assert.equal(b.code, 1); assert.match(b.out, /now behind a press: Lane … \(4 of them\)/); assert.equal(run(A, A).code, 0);
});

rmSync(dir, { recursive: true, force: true });
console.log(`\n${passed} passed`);
