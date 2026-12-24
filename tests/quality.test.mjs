// Run: node tests/quality.test.mjs   — concepts, widening, the gate, proof, decisions, lessons, palettes tool, evolving
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as concept from '../skills/second-nature/scripts/concept.mjs';
import { WORN, draw, prompt } from '../skills/second-nature/scripts/widen.mjs';
import { QUESTIONS, LIMIT, floor, judge, settle } from '../skills/second-nature/scripts/gate.mjs';
import { marks, score } from '../skills/second-nature/scripts/distinct.mjs';
import { rows } from '../skills/second-nature/scripts/proof.mjs';
import { decide as lockOf, drift, readLock, writeLock } from '../skills/second-nature/scripts/lock.mjs';
import { lessons, record, read, rounds } from '../skills/second-nature/scripts/learn.mjs';
import zlib from 'node:zlib';
import { measure, findBrowser, cropPNG } from '../skills/second-nature/scripts/browser.mjs';
import * as pal from '../skills/second-nature/scripts/palettes.mjs';
import { decide, state, value } from '../tools/evolve.mjs';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const script = (n) => fileURLToPath(new URL(`../skills/second-nature/scripts/${n}`, import.meta.url));
const run = (n, args, opts = {}) => spawnSync(process.execPath, [script(n), ...args], { encoding: 'utf8', windowsHide: true, ...opts });
const dir = mkdtempSync(join(tmpdir(), 'sn-quality-'));
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));

await test('a deal is stable, and its concepts share nothing', () => {
  const o = { subject: 'a coffee roaster', reach: 'memorable' };
  for (const m of Object.keys(concept.load().media)) {
    const a = concept.deal(m, o), b = concept.deal(m, o);
    assert.deepEqual(a, b, m);
    for (const axis of ['structure', 'type', 'colour', 'image', 'rhythm', 'mechanism']) assert.equal(new Set(a.hand.map((h) => h[axis].id)).size, 3, `${m} ${axis}`);
    assert.ok(a.hand.some((h) => h.palettes.some((p) => p.mode === 'dark')) || a.hand.every((h) => h.palettes.length), m);
  }
  assert.notDeepEqual(concept.deal('page', o).hand, concept.deal('page', { ...o, round: 2 }).hand);
  assert.throws(() => concept.deal('page', { reach: 'huge' }), /No reach/);
});

await test('at most four questions, and a redesign asks what hurts', () => {
  for (const m of Object.keys(concept.load().media)) assert.ok(concept.questions(m).round1.length <= 4, m);
  assert.ok(concept.questions('page', { redesign: true }).round1.some((q) => q.id === 'hurts'));
});

await test('every form that names code names a function that ships', () => {
  for (const r of concept.load().recasts) for (const f of r.forms) if (f.code) {
    const file = new URL(`../skills/second-nature/assets/${f.file}`, import.meta.url);
    assert.ok(f.file && existsSync(file), `${r.id}: ${f.code} in ${f.file}`);
    assert.match(readFileSync(file, 'utf8'), new RegExp(`\\b${f.code}\\b|\\.${f.code}`), `${f.code} in ${f.file}`);
  }
});

await test('widening drops the likely, the worn and the unfounded', () => {
  const r = draw([
    { idea: 'A cream page with a serif and terracotta', from: 'coffee', chance: 0.02 },
    { idea: 'Centred headline', from: 'habit of sites', chance: 0.7 },
    { idea: 'Rows as long as the roast took', from: 'the roast log', chance: 0.03 },
    { idea: 'Something nice', from: '', chance: 0.01 },
    { idea: 'Rows as long as each roast took to finish', from: 'the roast log', chance: 0.03 },
  ]);
  assert.equal(r.drawn.length, 1); assert.match(r.drawn[0].idea, /Rows/);
  assert.deepEqual(r.dropped.map((d) => d.because.split(':')[0].split(' ')[0]), ['worn', 'likely', 'comes', 'too']);
  assert.equal(draw([{ idea: 'Rows as long as the roast took', from: 'the log', chance: 0.03 }], { past: ['rows as long as the roast took'] }).drawn.length, 0);
  const five = ['Rows as long as the roast', 'Smoke rings counted aloud', 'Sacks stacked by altitude', 'Burnt thumbprints'].map((idea) => ({ idea, from: 'the roastery', chance: 0.03 }));
  for (let seed = 1; seed < 30; seed++) assert.notEqual(draw(five, { seed }).drawn[0].idea, five[0].idea, 'the first idea is held back');
  assert.equal(draw(five).first, five[0].idea); assert.equal(draw(five, { first: true }).first, null);
  assert.deepEqual(draw(five, { seed: 7 }), draw(five, { seed: 7 }), 'a seed repeats a draw');
  assert.match(prompt('headline', { subject: 'x' }), /under 0\.1/); assert.throws(() => prompt('headline'), /subject/);
  assert.ok(WORN.some((w) => w.order === 1) && WORN.some((w) => w.order === 2));
});

const verdict = (s) => Object.fromEntries(QUESTIONS.map((q, i) => [q.id, { because: 'the price column hangs on the line', score: typeof s === 'function' ? s(i) : s }]));
await test('a judge gives reasons, and one weak answer stops a design', () => {
  assert.equal(judge(verdict(4)).ok, true);
  assert.equal(judge(verdict((i) => (i === 7 ? 2 : 5))).ok, false);
  assert.throws(() => judge({ ...verdict(4), own: { score: 4, because: 'ok' } }), /reason/);
  assert.throws(() => judge({}), /simple/);
});

const key = { reach: 'ours', kind: 'page', limit: 33, designs: { 1: 'a.html', 2: 'control', 3: 'b.html' }, results: ['a.html', 'b.html', 'c.html'].map((target) => ({ target, door: target === 'c.html' ? 'floor' : null, status: target === 'c.html' ? 'stopped' : 'needs eyes', sameness: 20, checks: [], found: [] })) };
await test('a careless judge is set aside, and nobody can overrule a measured fault', () => {
  assert.match(settle({ 1: verdict(4), 2: verdict(4), 3: verdict(4) }, key).void, /typical page/);
  assert.match(settle({ 1: verdict(5), 2: verdict(2), 3: verdict(4) }, key).void, /straight fives/);
  const heads = { 1: 'Bay 23 is different', 2: 'Supercharge your workflow', 3: 'Bay 23 is drying out' }, said = (a, b, c) => settle({ 1: { reads: a, ...verdict(3) }, 2: { reads: b, ...verdict(2) }, 3: { reads: c, ...verdict(4) } }, { ...key, heads });
  assert.match(said('Bay 23 is drying out', 'Supercharge your workflow', 'Bay 23 is different').void, /mixed up/);
  assert.equal(said('Bay 23 is different', 'Supercharge your workflow', 'Bay 23 is drying out').void, undefined);
  assert.equal(said('', 'something else entirely', 'BAY 23 is drying out').void, undefined);
  const g = settle({ 1: verdict(3), 2: verdict(2), 3: verdict((i) => (i % 2 ? 4 : 5)) }, key);
  assert.deepEqual(g.results.map((r) => [r.target, r.status, r.door]), [['b.html', 'through', null], ['a.html', 'stopped', 'judgement'], ['c.html', 'stopped', 'floor']]);
  assert.throws(() => settle({ 1: verdict(4) }, key), /No verdict/);
});

await test('the more memorable the promise, the stricter the gate', () => {
  for (const l of Object.values(LIMIT)) assert.ok(l.finer > l.ours && l.ours > l.memorable);
});

await test('lessons: a correction counts at once, a fault only across three pieces', () => {
  const g = (target) => ({ kind: 'gate', target, status: 'stopped', stops: [{ id: 'contrast', said: 'text too faint' }], marks: [] });
  assert.equal(lessons([g('a'), g('a'), g('a')]).length, 0);
  assert.equal(lessons([g('a'), g('b'), g('c')]).length, 1);
  const l = lessons([g('a'), g('b'), g('c'), { kind: 'corrected', said: 'Less text', on: 'header' }]);
  assert.equal(l[0].from, 'person');
  assert.equal(rounds('a', [g('a'), g('a')]), 2);
  assert.equal(rounds('a', [g('a'), { kind: 'gate', target: 'a', status: 'through' }]), 0);
  assert.equal(record({ kind: 'x' }, { dir }), null, 'leaves no folder behind unless asked');
  record({ kind: 'praised', said: 'the footer' }, { dir, create: true }); assert.equal(read({ dir }).length, 1);
});

await test('decisions survive in DESIGN.md beside what a person wrote', () => {
  const lock = { colours: ['#ffffff', '#112233'], faces: ['Georgia'], sizes: [16, 40], corners: [], typical: [], concept: 'the roast log' };
  const text = writeLock('# Ours\n\nKeep this line.\n', lock);
  assert.match(text, /Keep this line/); assert.deepEqual(readLock(text), lock);
  const again = writeLock(text, { ...lock, sizes: [16] }); assert.match(again, /Keep this line/); assert.deepEqual(readLock(again).sizes, [16]); assert.equal(again.split('## Decided').length, 2);
  assert.equal(readLock('# nothing'), null);
});

await test('an edit to the skill has to win, in few and small steps', () => {
  const s = (v, door = null) => ({ briefs: ['a', 'b'].map((id) => ({ id, split: 'select', value: v, door, judged: 4 })) });
  const edits = [{ file: 'SKILL.md', kind: 'delete', reason: 'ignored' }];
  assert.equal(decide(s(50), s(60), edits).accept, true);
  assert.equal(decide(s(50), s(50), edits).accept, false);
  assert.equal(decide(s(50), s(60), [...edits, ...edits, ...edits, ...edits, ...edits]).accept, false);
  assert.equal(decide(s(50), { briefs: [{ id: 'a', split: 'select', value: 0, door: 'floor', judged: 4 }, { id: 'b', split: 'select', value: 150, judged: 4 }] }, edits).accept, false);
  assert.equal(value({ door: 'floor', sameness: 0, judged: 5 }), 0); assert.equal(value({ sameness: 0, judged: 5 }), 100);
  assert.match(state(Array(5).fill({ accept: false })).stop, /five/); assert.equal(state([{ accept: true }]).stop, null);
});

await test('briefs are complete, split three ways and never leak into the skill', () => {
  const { briefs } = JSON.parse(readFileSync(new URL('../benchmark/briefs/briefs.json', import.meta.url), 'utf8'));
  for (const s of ['propose', 'select', 'test']) assert.ok(briefs.filter((b) => b.split === s).length >= 3, s);
  const skill = ['SKILL.md', 'references/signature.md', 'references/contrasts.md'].map((f) => readFileSync(new URL(`../skills/second-nature/${f}`, import.meta.url), 'utf8')).join('\n').toLowerCase();
  for (const b of briefs) { concept.medium(b.medium); assert.ok(LIMIT[b.kind][b.answers.reach], b.id); if (b.split !== 'propose') assert.ok(!skill.includes(b.id.replace('-', ' ')), `${b.id} is named in the skill`); }
});

await test('palettes: finding, adapting a link, and refusing nonsense', () => {
  assert.equal(pal.load().palettes.length, 240);
  assert.ok(pal.find({ words: 'harbour fog' }).length); assert.ok(pal.find({ near: '#d11f41', count: 3 }).length === 3);
  assert.throws(() => pal.get('nope'), /No palette/);
  const r = run('palettes.mjs', ['adapt', 'https://colorhunt.co/palette/cb7087edbeca9fb0d8f2eae0', '--json']); assert.equal(r.status, 0, r.stderr);
  const p = JSON.parse(r.stdout); assert.ok(p.measure.text >= 4.5);
  for (const x of pal.recipe()) assert.equal(pal.recipe(x.id).id, x.id);
  assert.equal(run('palettes.mjs', ['show', 'nope']).status, 2);
});

await test('help prints and bad input exits 2', () => {
  for (const n of ['concept', 'widen', 'learn', 'lock', 'palettes', 'proof', 'gate', 'distinct']) {
    const h = run(`${n}.mjs`, [], { cwd: dir }); assert.match(h.stdout + h.stderr, /node (scripts\/)?\w+\.mjs/, n);
    assert.equal(run(`${n}.mjs`, n === 'proof' ? ['x.html', 'y.html'] : n === 'gate' || n === 'distinct' ? ['missing.html'] : ['nonsense'], { cwd: dir }).status, 2, n);
  }
});

await test('a picture is cut to its true width without changing a pixel, whatever filter each row uses', () => {
  if (!zlib.crc32) return;
  const W = 20, H = 5, cut = 7, bpp = 3, px = Buffer.from({ length: W * H * bpp }, (_, i) => (i * 73 + (i >> 3) * 31) & 255), line = W * bpp;
  const rows5 = []; for (let y = 0; y < H; y++) { const r = Buffer.alloc(line + 1); r[0] = y; // one row for each of the five filters
    for (let i = 0; i < line; i++) { const at = (yy, ii) => (yy < 0 || ii < 0 ? 0 : px[yy * line + ii]), a = at(y, i - bpp), u = at(y - 1, i), c = i < bpp ? 0 : at(y - 1, i - bpp), p = a + u - c;
      const d = [Math.abs(p - a), Math.abs(p - u), Math.abs(p - c)], paeth = d[0] <= d[1] && d[0] <= d[2] ? a : d[1] <= d[2] ? u : c; r[i + 1] = px[y * line + i] - [0, a, u, (a + u) >> 1, paeth][y]; }
    rows5.push(r); }
  const chunk = (t, b) => { const x = Buffer.concat([Buffer.from(t), b]), o = Buffer.alloc(x.length + 8); o.writeUInt32BE(b.length); x.copy(o, 4); o.writeUInt32BE(zlib.crc32(x), x.length + 4); return o; };
  const head = Buffer.alloc(13); head.writeUInt32BE(W); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2; const f = join(dir, 'crop.png');
  writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows5))), chunk('IEND', Buffer.alloc(0))]));
  assert.equal(cropPNG(f, cut), true); const b = readFileSync(f); assert.equal(b.readUInt32BE(16), cut); assert.equal(b.readUInt32BE(20), H);
  const raw = zlib.inflateSync(b.subarray(41, 41 + b.readUInt32BE(33)));
  for (let y = 0; y < H; y++) assert.deepEqual(raw.subarray(y * (cut * bpp + 1) + 1, (y + 1) * (cut * bpp + 1)), px.subarray(y * line, y * line + cut * bpp), `row ${y}`);
  assert.equal(cropPNG(f, cut), false, 'already narrow enough');
});

if (!findBrowser()) console.log('  --  no browser here: the measuring tests were skipped');
else {
  writeFileSync(join(dir, 'known.html'), `<!doctype html><html lang="en"><title>Known</title><style>body{margin:0;background:#fff;font:16px/1.5 Georgia}header{position:fixed;top:0;color:#fff;padding:20px}.hero{background:#111;height:400px}.ok{background:linear-gradient(#000,#333);color:#fff;padding:20px;margin:0}.mixed{background:linear-gradient(#000,#fff);color:#fff;padding:20px;margin:0}</style><header>White on a dark hero</header><div class="hero"></div><h1>Known page</h1><p class="ok">Reads everywhere</p><p class="mixed">Reads in part</p><p style="color:#aaa">Truly faint</p><svg role="img" aria-label="A label" width="200" height="50"><rect width="200" height="50" fill="#222"/><text y="20" font-size="4">tiny art</text></svg><button style="width:18px;height:18px"></button></html>`);
  const typical = fileURLToPath(new URL('../skills/second-nature/scripts/control.html', import.meta.url));
  const [k, t] = await Promise.all([measure(join(dir, 'known.html')), measure(typical)]);
  await test('contrast is read from what is painted under the words', () => {
    const f = k.views[0].facts;
    assert.deepEqual(f.low.map((l) => l.text), ['Truly faint']); assert.equal(f.unknownContrast, 1); assert.ok(f.smallest >= 14, 'lettering inside a picture is not text');
    assert.equal(f.unnamed, 1);
    assert.ok(!floor(f, f, 'poster').some((c) => ['names', 'targets', 'smallest'].includes(c.id)), 'a poster has no controls to check');
    const bad = floor(f, k.views[1].facts).filter((c) => !c.ok && c.stop).map((c) => c.id); assert.deepEqual(bad, ['contrast', 'names', 'targets']);
  });
  await test('the control page is as typical as it is meant to be, and the known page is not', () => {
    assert.ok(score(marks(t.views[0].facts, t.views[1].facts)) >= 90); assert.ok(score(marks(k.views[0].facts, k.views[1].facts)) <= 25);
  });
  await test('proof compares, and drift is named', () => {
    const r = rows(t, k); assert.ok(r.find((x) => /Sameness/.test(x.name)).better); assert.ok(r.every((x) => x.before !== undefined && x.after !== undefined));
    const lock = lockOf(k); assert.deepEqual(drift(lock, k), []); assert.ok(drift(lock, t).some((d) => d.what === 'colour'));
  });
  await test('a colour slightly off is drift, and so is a face that is no longer there', () => {
    const lock = lockOf(k), off = structuredClone(k); off.views[0].facts.grounds.unshift(['#131313', 0.5]); const d = drift(lock, off).filter((x) => x.what === 'colour'); assert.deepEqual([d.length, d[0].value, d[0].nearest], [1, '#131313', '#111111'], 'two steps of grey');
    const gone = structuredClone(k); for (const v of gone.views) v.facts.drawn = { Georgia: 'serif' }; assert.deepEqual(drift(lock, gone).map((x) => [x.what, x.value]), [['face not there', 'Georgia, drawn in serif']]); assert.deepEqual(drift(lockOf(gone), gone), [], 'decided without it: no news');
  });
  await test('the face that is drawn is told from the face that was asked for', async () => {
    writeFileSync(join(dir, 'faces.html'), '<!doctype html><title>x</title><body style="background:#fff"><p style="font-family:\'No Such Face\',\'Nor This\',monospace">Asked for one thing</p><p style="font-family:serif">plain</p>' + ['#c00', '#0a0'].map((c) => `<div style="border-left:4px solid ${c};background:#eee;width:300px;height:80px">a card with a stripe</div>`).join('') + '<blockquote style="border-left:4px solid #c00;width:300px;height:80px">a quote is not a card</blockquote>');
    const f = (await measure(join(dir, 'faces.html'))).views[0].facts; assert.equal(f.drawn['No Such Face'], 'monospace'); assert.equal(f.drawn.serif, 'serif'); assert.equal(f.stripes, 2); assert.ok(marks(f).some((m) => m.id === 'accent-stripe'));
  });
  await test('a gradient is judged where the words are: a band elsewhere is not behind them, and a bad place under them still is', async () => {
    const T = (word, css, more = '') => `<p style="margin:0 0 20px;width:300px;height:100px;font:16px/20px sans-serif;box-sizing:border-box;${css}" ${more}>${word}</p>`;
    writeFileSync(join(dir, 'bands.html'), `<!doctype html><html lang="en"><title>x</title><body style="background:#fff;margin:0">${[
      // sound: the gold band lies at the top, the words below it
      T('Fine-band', 'background:linear-gradient(#c8ac8c 0 0) 0 0/100% 20px no-repeat,#261227;color:#c8ac8c;padding-top:50px'), T('Fine-stops', 'background:linear-gradient(#c8ac8c 0 20px,#261227 20px);color:#c8ac8c;padding-top:50px'), T('Fine-side', 'background:linear-gradient(90deg,#261227 0 70%,#c8ac8c 90%);color:#c8ac8c;padding-top:40px'),
      `<div style="position:relative;width:300px;height:80px;background:#07101d;color:#fff;font:900 40px sans-serif">Fine-cross<span aria-hidden="true" style="position:absolute;inset:0;color:#07101d;clip-path:circle(30px at 90% 50%)">Fine-cross</span></div>`,
      // not sound: the same colours, and now the words stand on them
      T('Bad-band', 'background:linear-gradient(#c8ac8c 0 0) 0 0/100% 40px no-repeat,#261227;color:#c8ac8c;padding-top:10px'), T('Bad-stops', 'background:linear-gradient(#c8ac8c 0 40px,#261227 40px);color:#c8ac8c;padding-top:10px'), T('Bad-side', 'background:linear-gradient(270deg,#261227 0 70%,#c8ac8c 90%);color:#c8ac8c;padding-top:40px'), T('Bad-slope', 'background:linear-gradient(45deg,#777,#888);color:#808080;padding-top:40px'),
    ].join('')}`);
    const { low } = (await measure(join(dir, 'bands.html'))).views[0].facts; assert.deepEqual(low.map((l) => l.text).sort(), ['Bad-band', 'Bad-side', 'Bad-slope', 'Bad-stops']);
  });
}
console.log(`\n${passed} passed`);
