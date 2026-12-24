// Run: node tests/states.test.mjs   Flows: the engine against recorded answers of XState, one planted fault for each rule, and the eight flows that ship
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Machine from '../skills/second-nature/assets/machine.js';
import { RULES, check, draw, gaps, kind, kinds, paths, sheet } from '../skills/second-nature/scripts/states.mjs';

const { LOOP, first, flow, react, read } = Machine;
let passed = 0; const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const SCRIPT = fileURLToPath(new URL('../skills/second-nature/scripts/states.mjs', import.meta.url)), run = (...a) => { const r = spawnSync(process.execPath, [SCRIPT, ...a], { encoding: 'utf8' }); return { code: r.status, out: (r.stdout + r.stderr).trim() }; };
const S = (sees, more = {}) => ({ ...more, meta: { sees, ...(more.meta || {}) } });
/** A sound flow; each fault below is planted in a copy of it. */
const good = () => ({ id: 'form', initial: 'open', states: {
  open: S('A form', { on: { SEND: 'sending' } }),
  sending: S('Sending', { invoke: { src: 'ask', onDone: 'done', onError: 'failed' }, after: { 9000: 'late' }, on: { STOP: 'open' } }),
  late: S('Still going', { on: { SEND: 'sending', STOP: 'open' }, meta: { says: 'Slow' } }),
  failed: S('Not sent', { on: { SEND: 'sending' }, meta: { says: 'Not sent' } }),
  done: S('Sent', { type: 'final' }) } });
const rules = (d) => check(d).findings.map((f) => f.rule), planted = (spoil) => { const d = good(); spoil(d.states, d); return d; };

console.log('The engine');
await test('answers as XState did, on 80 machines made by chance', () => {
  const { traces } = JSON.parse(readFileSync(new URL('./fixtures/xstate-traces.json', import.meta.url), 'utf8')); assert.equal(traces.length, 80);
  for (const [i, t] of traces.entries()) { const m = read(t.flow), holds = (e) => t.given[e.guard]; assert.deepEqual(m.faults, []); let at = first(m, holds); const see = () => at.key.split(' + ').sort().join(' + ') + (at.ended ? ' .' : ''); assert.equal(see(), t.seen[0], `${i} at the start`); t.send.split(' ').forEach((event, k) => { if (!at.ended) at = react(at, event, holds) || at; assert.equal(see(), t.seen[k + 1], `machine ${i}, step ${k + 1}, ${event}`); }); }
});
await test('answers as XState did when conditions read what actions have just changed, on 60 machines', () => {
  const { traces } = JSON.parse(readFileSync(new URL('./fixtures/xstate-context-traces.json', import.meta.url), 'utf8')), acts = { inc: (c) => ({ n: c.n + 1, t: `${c.t}i` }), dbl: (c) => ({ n: (c.n * 2 + 1) % 97, t: `${c.t}d` }), zero: (c) => ({ n: 0, t: `${c.t}z` }), log: () => {} }, tests = { g0: (c) => c.n % 2 === 0, g1: (c) => c.n % 3 === 1, g2: (c) => c.n < 4 }; assert.equal(traces.length, 60);
  for (const [i, t] of traces.entries()) { const f = flow(t.flow, { guards: tests, actions: acts }), see = () => [[...f.now.states].sort().join('+'), f.now.context.n, f.now.context.t.slice(-60), f.now.ended]; assert.deepEqual(see(), t.seen[0], `${i} at the start`); t.send.split(' ').forEach((e, k) => { f.send(e); assert.deepEqual(see(), t.seen[k + 1], `machine ${i}, step ${k + 1}, ${e}`); }); }
});
await test('fetch, keep, then empty or full: the condition sees what was kept, and counting comes to an end', () => {
  const f = flow({ id: 'k', initial: 'a', context: { n: 0 }, states: { a: { on: { SET: { target: 'look', actions: 'put' } } }, look: { always: [{ guard: 'some', target: 'full' }, { target: 'empty' }] }, full: { always: { guard: 'more', actions: 'less' } }, empty: {} } }, { guards: { some: (c) => c.n > 0, more: (c) => c.n > 1 }, actions: { put: () => ({ n: 5 }), less: (c) => ({ n: c.n - 1 }) } }); f.send('SET'); assert.deepEqual([f.now.states[0], f.now.context.n], ['full', 1]);
  assert.deepEqual(check({ initial: 'a', states: { a: S('a', { always: { actions: 'log' }, on: { X: 'b' } }), b: S('b', { type: 'final' }) } }).findings, []);
});
await test('an action that throws undoes its step, a listener that throws harms nobody, and stop means stop', () => {
  let called = 0; const d = { id: 't', initial: 'a', context: { n: 0 }, states: { a: { on: { GO: { target: 'b', actions: ['add', 'break'] }, HALT: { target: 'b', actions: 'halt' }, FINE: { target: 'b' } } }, b: { invoke: { src: 'call', onDone: 'a', onError: 'a' }, on: { BACK: 'a' } } } }, err = console.error; let f; console.error = () => {};
  try { const make = () => flow(d, { actions: { add: (c) => ({ n: c.n + 1 }), break: () => { throw new Error('no'); }, halt: () => f.stop() }, calls: { call: () => { called++; return new Promise(() => {}); } } }); f = make(); assert.throws(() => f.send('GO'), /no/); assert.deepEqual([f.now.states[0], f.now.context.n, f.is('a')], ['a', 0, true]); const heard = []; f.listen(() => { throw new Error('ear'); }); f.listen((n) => heard.push(n.states[0])); assert.equal(f.send('FINE'), true); assert.deepEqual(heard, ['b']); f = make(); called = 0; f.send('HALT'); assert.equal(called, 0); } finally { console.error = err; }
});
await test('what is sent from inside waits its turn, a call may speak at once, and an answered call is no wait', async () => { let f; const heard = []; f = flow({ id: 'q', initial: 'on', states: { on: { invoke: { src: 'watch' }, on: { OFF: { target: 'off', actions: 'more' } } }, off: { invoke: { src: 'ask', onDone: { actions: 'keep' }, onError: 'on' }, on: { X: 'on' } } } }, { actions: { more: () => { heard.push(f?.send('NONSENSE')); }, keep: () => ({ kept: 1 }) }, calls: { watch: ({ send }) => { send('OFF'); return new Promise(() => {}); }, ask: () => 1 } }); assert.deepEqual(f.now.states, ['off']); assert.equal(f.now.waiting, true); await new Promise((r) => { setTimeout(r); }); assert.equal(f.now.context.kept, 1); assert.equal(f.now.waiting, false); });
await test('focus and words belong to arriving: they are not given again, and a neighbour does not speak over them', () => { const f = flow({ id: 'p', type: 'parallel', states: { a: { initial: 'x', states: { x: { on: { GO: 'y' } }, y: { meta: { says: 'Arrived', focus: '#y' }, on: { TYPE: { actions: 'note' } } } } }, b: { initial: 'deep', states: { deep: { initial: 'er', states: { er: { meta: { says: 'Old news' } } } } } } } }, { actions: { note: () => ({ n: 1 }) } }); f.send('GO'); assert.deepEqual([f.now.says, f.now.focus], ['Arrived', '#y']); f.send('TYPE'); assert.equal(f.now.focus, undefined); });
await test('an endless round is named, not run', () => { const m = read({ initial: 'a', states: { a: { always: 'b' }, b: { always: 'a' } } }); assert.throws(() => first(m), (e) => e.code === LOOP); });
await test('runs: calls, limits, a late answer that is ignored, and an end', async () => {
  const timers = new Map(); let n = 0; const clock = { setTimeout: (f, ms) => { timers.set(++n, [f, ms]); return n; }, clearTimeout: (i) => timers.delete(i) }, waiting = [], heard = [];
  const f = flow(good(), { clock, calls: { ask: ({ signal }) => new Promise((yes, no) => waiting.push({ yes, no, signal })) } }); f.listen((now) => heard.push(now.states[0])); const tick = () => new Promise((r) => { setTimeout(r); });
  assert.equal(f.send('STOP'), false); assert.ok(f.can('SEND')); assert.equal(f.send('SEND'), true); assert.ok(f.now.waiting); await tick(); f.send('STOP'); assert.ok(waiting[0].signal.aborted); assert.equal(timers.size, 0); waiting[0].yes(); await tick(); assert.deepEqual(f.now.states, ['open']);
  f.send('SEND'); [...timers.values()][0][0](); assert.deepEqual(f.now.states, ['late']); f.send('SEND'); await tick(); waiting.at(-1).no(new Error('off')); await tick(); assert.equal(f.now.says, 'Not sent'); f.send('SEND'); await tick(); waiting.at(-1).yes(); await tick(); assert.ok(f.now.ended); assert.equal(f.send('SEND'), false); assert.equal(heard.at(-1), 'done');
});
await test('actions change the context, guards read it, and what is missing is said before it runs', () => {
  const d = { id: 'n', initial: 'a', context: { n: 0 }, states: { a: { on: { ADD: { actions: 'add' }, GO: { target: 'b', guard: 'enough' } } }, b: {} } };
  assert.throws(() => flow(d), /needs guards: enough/); const f = flow(d, { guards: { enough: (c) => c.n > 1 }, actions: { add: (c, e) => ({ n: c.n + e.by }) } }); f.send('ADD', { by: 1 }); assert.equal(f.send('GO'), false); f.send('ADD', { by: 1 }); assert.equal(f.send('GO'), true); assert.equal(f.now.context.n, 2);
});
await test('every export is in the header and in types/machine.d.ts', () => { const src = readFileSync(new URL('../skills/second-nature/assets/machine.js', import.meta.url), 'utf8'), head = src.match(/Exports: ([^\n]*)\./)[1].split(', ').sort(), types = readFileSync(new URL('../types/machine.d.ts', import.meta.url), 'utf8'); assert.deepEqual(Object.keys(Machine).sort(), head); for (const k of head) assert.match(types, new RegExp(`export (function|const) ${k}\\b`)); });

await test('a call without onDone keeps watching, sends events, and is no wait', () => { let tell; const f = flow({ id: 'w', initial: 'on', invoke: { src: 'watch' }, on: { OFF: '.off' }, states: { on: {}, off: {} } }, { calls: { watch: ({ send }) => { tell = send; return new Promise(() => {}); } } }); assert.equal(f.now.waiting, false); tell('OFF'); assert.deepEqual(f.now.states, ['off']); f.stop(); assert.equal(tell('OFF'), false); });
await test('a delay may have a name, given when it runs', () => { const d = { id: 'd', initial: 'a', states: { a: { after: { pause: 'b' } }, b: {} } }; assert.throws(() => flow(d), /needs delays: pause/); let asked; const f = flow(d, { delays: { pause: (c) => c.n * 2 }, context: { n: 21 }, clock: { setTimeout: (go, ms) => { asked = [go, ms]; return 1; }, clearTimeout() {} } }); assert.equal(asked[1], 42); asked[0](); assert.deepEqual(f.now.states, ['b']); assert.ok(rules({ initial: 'a', states: { a: { after: { '-3': 'a' } } } }).includes('broken')); });

console.log('The check');
await test('a sound flow has no finding', () => assert.deepEqual(check(good()).findings, []));
const PLANT = {
  broken: (s) => { s.open.on.SEND = 'nowhere'; }, loop: (s) => { s.open.always = 'late'; s.late.always = 'open'; }, unreachable: (s) => { s.lost = S('Lost', { on: { X: 'open' } }); },
  shadowed: (s) => { s.open.on.SEND = ['sending', { target: 'late', guard: 'slow' }]; }, stuck: (s) => { s.open.on.HELP = 'help'; s.help = S('Help'); }, 'no-failure': (s) => { delete s.sending.invoke.onError; }, watch: (s) => { s.open.invoke = { src: 'connection' }; },
  never: (s, d) => { d.type = 'parallel'; delete d.initial; const inner = { ...s }; for (const k of Object.keys(s)) delete s[k]; s.one = { initial: 'open', states: inner }; s.two = { initial: 'reading', states: { reading: S('Reading', { on: { EDIT: 'editing' } }), editing: S('Editing', { on: { READ: 'reading' } }) } }; d.meta = { never: [['one.sending', 'two.editing']] }; },
  clash: (s) => { s.open.on.BOTH = 'both'; s.both = { type: 'parallel', states: { a: { initial: 'x', states: { x: S('x', { on: { GO: 'was' } }), was: { type: 'history' } } }, b: { initial: 'y', states: { y: S('y', { on: { GO: '#form.open' } }) } } } }; },
  trap: (s) => { s.open.on.HELP = 'help'; s.help = S('Help', { on: { MORE: 'more' } }); s.more = S('More', { on: { LESS: 'help' } }); }, 'may-loop': (s) => { s.open.always = { target: 'late', guard: 'odd' }; s.late.always = { target: 'open', guard: 'odd' }; },
  'no-limit': (s) => { delete s.sending.after; delete s.late; }, 'no-cancel': (s) => { delete s.sending.on; }, 'no-retry': (s) => { s.failed.on = { CLOSE: 'over' }; s.over = S('Over', { type: 'final' }); }, 'no-fallback': (s) => { s.open.on.SEND = { target: 'sending', guard: 'valid' }; },
  'not-again': (s) => { s.sending.on.AGAIN = 'sending'; }, unknown: (s) => { s.sending.meta.writes = 'one key'; s.sending.after = { 9000: 'failed' }; delete s.late; }, dropped: (s) => { s.sending.meta.writes = 'one key'; }, repeat: (s) => { s.sending.meta.writes = true; },
  unseen: (s) => { delete s.failed.meta.sees; }, silent: (s) => { delete s.failed.meta.says; }, 'same-face': (s) => { s.failed.meta.sees = 'A form'; s.failed.on = { SEND: 'late', AGAIN: 'sending' }; },
};
await test('there is a planted fault for every rule, and each is found', () => { assert.deepEqual(Object.keys(PLANT).sort(), Object.keys(RULES).sort()); for (const [rule, spoil] of Object.entries(PLANT)) assert.ok(rules(planted(spoil)).includes(rule), `${rule}: ${rules(planted(spoil))}`); });
await test('a look-up that fails is not a "no"', () => { const d = planted((s) => { s.sending.meta.writes = 'one key'; s.late = S('Looking', { invoke: { src: 'look', onDone: 'done', onError: 'failed' }, after: { 5000: 'open' }, on: { STOP: 'open' }, meta: { says: 'Looking' } }); }); assert.ok(check(d).findings.some((f) => f.rule === 'unknown' && f.at === 'late')); d.states.late.invoke.onError = 'open'; assert.ok(!check(d).findings.some((f) => f.rule === 'unknown')); });
await test('a finding is accepted with a reason, never without, and a broken file never', () => { const d = planted(PLANT['no-cancel']); d.states.sending.meta.allow = { 'no-cancel': '' }; assert.ok(rules(d).includes('no-cancel')); d.states.sending.meta.allow['no-cancel'] = 'half a second at most'; const r = check(d); assert.ok(!r.findings.some((f) => f.rule === 'no-cancel')); assert.equal(r.allowed[0].reason, 'half a second at most'); const b = planted(PLANT.broken); b.states.open.meta.allow = { broken: 'why not' }; assert.ok(rules(b).includes('broken')); });
await test('nonsense is answered, not thrown at', () => { for (const d of [null, 3, [], {}, { states: {} }, { initial: 'a', states: { a: null } }, { initial: 'a', states: { a: { type: 'parallel' } } }, { initial: 'a', states: { a: { onn: {} } } }]) assert.ok(rules(d).includes('broken'), JSON.stringify(d)); });

await test('what is not a fault stays quiet: a state passed through, two conditions that exclude each other, a refusal nobody can retry, a subscription', () => {
  const through = planted((s) => { s.sending.invoke.onDone = 'deciding'; s.deciding = { always: [{ target: 'done', guard: 'all' }, { target: 'open' }] }; }); assert.deepEqual(rules(through), []);
  const pair = planted((s) => { s.open.always = { target: 'late', guard: 'some' }; s.late.always = { target: 'open', guard: 'none' }; }); assert.deepEqual(rules(pair), []);
  const refused = planted((s) => { s.sending.invoke.onError = [{ target: 'barred', guard: 'forbidden' }, { target: 'failed' }]; s.barred = S('No access', { type: 'final' }); }); assert.deepEqual(rules(refused), []);
  const live = planted((s) => { s.open.invoke = { src: 'connection', onError: 'failed' }; }); assert.deepEqual(rules(live), []);
});
await test('a call that sounds like a write is asked about, and false settles it', () => { const d = planted((s) => { s.sending.invoke.src = 'sendMoney'; }); d.states.sending.after = { 9000: 'late' }; assert.ok(rules(d).includes('repeat')); d.states.sending.meta.writes = false; assert.deepEqual(rules(d), []); });

await test('an arrow for anything else is walked, a way there does not pass the start twice, one flat list may be forbidden', () => {
  const star = { initial: 'a', states: { a: S('a', { on: { '*': 'b' } }), b: S('b', { on: { BACK: 'a' } }) } }; assert.deepEqual(check(star).findings, []); assert.deepEqual(paths(star, { sneak: true }).sneak.map((x) => x.at.states[0]), []);
  const ring = { meta: { never: ['b', 'a'] }, initial: 'a', states: { a: S('a', { on: { ONE: 'b' } }), b: S('b', { on: { TWO: 'c' } }), c: S('c', { on: { THREE: 'a' } }) } }; assert.deepEqual(paths(ring, { sneak: true }).sneak.find((x) => x.at.states[0] === 'b').by, ['ONE']); assert.deepEqual(rules(ring), []);
  const two = { type: 'parallel', meta: { never: ['l.on', 'r.on'] }, states: Object.fromEntries(['l', 'r'].map((k) => [k, { initial: 'off', states: { off: S(`${k} off`, { on: { [k]: 'on' } }), on: S(`${k} on`, { on: { [k]: 'off' } }) } }])) }; assert.ok(rules(two).includes('never'));
});
await test('a walk that was cut short says so, and history cannot be where a flow starts', () => { const d = { type: 'parallel', states: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`r${i}`, { initial: 'a', states: { a: S('a', { on: { [`E${i}`]: 'b' } }), b: S('b', { on: { [`F${i}`]: 'a' } }) } }])) }, p = paths(d, { limit: 50 }); assert.ok(p.cut); assert.equal(p.of, 18); for (const h of [{ initial: 'h', states: { h: { type: 'history' }, a: {} } }, { initial: 'a', states: { a: {}, h: { type: 'history', target: 'h' } } }]) assert.ok(rules(h).includes('broken')); });

console.log('The flows that ship');
await test('eight flows, none with a finding, each with a sentence, and all of them can be run', () => { const all = kinds(); assert.equal(all.length, 8); for (const { id, for: what } of all) { const d = JSON.parse(kind(id)), r = check(d), m = read(d); assert.deepEqual(r.findings, [], id); assert.ok(what.length > 20); assert.doesNotMatch(JSON.stringify(d), /\u2014/); const any = (l) => Object.fromEntries(l.map((k) => [k, () => new Promise(() => {})])); const f = flow(d, { guards: Object.fromEntries(m.edges.filter((e) => e.guard).map((e) => [e.guard, () => true])), calls: any([...m.nodes.values()].flatMap((n) => n.calls.map((c) => c.src))), actions: {} }); f.stop(); } });
await test('walks use every arrow, and each step can really be taken', () => { for (const { id } of kinds()) { const d = JSON.parse(kind(id)), m = read(d), p = paths(d), used = new Set(); for (const w of p.walks) { let at = first(m, () => false); for (const s of w.steps) { const given = Object.fromEntries(s.given.map((g) => (g.startsWith('not ') ? [g.slice(4), false] : [g, true]))); at = react(at, s.event, (e) => given[e.guard]); assert.ok(at, `${id}: ${s.event}`); assert.deepEqual(at.key.split(' + '), s.then.states, id); for (const e of at.edges) used.add(e); } } assert.equal(used.size, p.arrows, id); } });
await test('what may not happen is listed, a table shows the holes', () => { const d = good(); assert.deepEqual(paths(d, { sneak: true }).sneak.find((s) => s.at.states[0] === 'open').send, ['STOP']); const g = gaps(d); assert.deepEqual(g.events, ['SEND', 'STOP']); assert.equal(g.rows[0].cells[1], ''); assert.equal(g.holes, 3); });
await test('a diagram and a page: every state is on them, and nothing in a name can break out', () => { const d = good(); d.states.open.meta.sees = '<script>alert(1)</script>'; const m = draw(d), h = sheet(d); for (const s of Object.keys(d.states)) { assert.match(m, new RegExp(`"${s}"`)); assert.match(h, new RegExp(`<h2>${s}</h2>`)); } assert.doesNotMatch(h, /<script>/); assert.match(h, /&lt;script&gt;/); });

console.log('The command');
const dir = mkdtempSync(join(tmpdir(), 'sn-states-'));
try {
  await test('new, check, and never over an old file', () => { const f = join(dir, 'a.json'); assert.equal(run('new', 'save', '--out', f).code, 0); assert.equal(run('check', f).code, 0); assert.equal(run('new', 'load', '--out', f).code, 2); assert.equal(run('new', 'load', '--out', f, '--force').code, 0); const bad = join(dir, 'b.json'); writeFileSync(bad, JSON.stringify(planted(PLANT.stuck))); const r = run('check', f, bad); assert.equal(r.code, 1); assert.match(r.out, /help: Nothing leads out/); assert.equal(JSON.parse(run('check', bad, '--json').out).findings[0].rule, 'stuck'); });
  await test('a pattern is opened without a shell, data is written as data, a missing folder is named', () => { assert.match(run('check', join(dir, '*.json')).out, /a\.json[\s\S]*b\.json/); const o = join(dir, 'out.json'); run('check', join(dir, 'a.json'), '--json', '--out', o); assert.ok(JSON.parse(readFileSync(o, 'utf8')).states); assert.match(run('new', 'save', '--out', join(dir, 'no', 'x.json')).out, /There is no folder/); });
  await test('mistakes get one line', () => { for (const [a, say] of [[['check'], /Name the file/], [['check', 'no.json'], /No such file/], [['new', '../x'], /There are: edit/], [['fly'], /is not one of/], [['check', '--loud'], /not an option/], [['sheet', join(dir, 'a.json')], /--out/]]) { const r = run(...a); assert.equal(r.code, 2); assert.match(r.out, say); assert.equal(r.out.split('\n').length, 1); } assert.equal(run().code, 2); assert.equal(run('--help').code, 0); });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${passed} passed`);
