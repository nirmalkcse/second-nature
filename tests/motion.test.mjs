// Run: node tests/motion.test.mjs   (choosing motion, checking models, filming pages)
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PIECES, CASES, find, caseFor, deal, ease } from '../skills/second-nature/scripts/motion.mjs';
import { readModel, inspect, check, textureSize, BUDGETS } from '../skills/second-nature/scripts/mesh.mjs';
import { film, frames, verdict, MOTION_MARKS } from '../skills/second-nature/scripts/film.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const dir = mkdtempSync(join(tmpdir(), 'sn-motion-')); process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const script = (n) => fileURLToPath(new URL(`../skills/second-nature/scripts/${n}`, import.meta.url));

if (existsSync(new URL('../skills/second-nature/assets/story.js', import.meta.url))) await test('the inventory is up to date, whole and wide', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../tools/build-motions.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(PIECES.length >= 140 && CASES.length >= 50); assert.ok(PIECES.every((p) => p.still && p.from && p.how), 'each has a version without motion');
});

await test('pieces are found by place, material or action', () => {
  assert.ok(find('ticket').some((p) => p.id === 'tear')); assert.ok(find('paper').length >= 4);
  assert.ok(find('', { family: 'touch', cost: 'low', limit: 99 }).every((p) => p.family === 'touch' && p.cost === 'low')); assert.equal(find('zzzz').length, 0);
  assert.equal(caseFor('wedding invitation').id, 'invitation'); assert.equal(caseFor('a bakery').id, 'food'); assert.equal(caseFor('zzzz'), null);
});

await test('a deal never leads with the expected piece, is repeatable, and changes with its seed', () => {
  for (const c of CASES) for (let seed = 1; seed <= 6; seed++) { const d = deal(c.id, { subject: 'x', seed }); assert.notEqual(d.lead.id, c.lead, c.id); assert.equal(new Set([d.lead, d.handoff, d.touch, d.wait].map((p) => p.id)).size, 4); }
  assert.deepEqual(deal('food', { subject: 'noodles' }), deal('food', { subject: 'noodles' }));
  assert.ok(new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => deal('food', { seed }).lead.id)).size >= 3);
  assert.throws(() => deal('zzzz'), /food/);
});

await test('a curve goes past the end by what was asked, and by nothing else', () => {
  for (const o of [2, 8, 20, 35]) for (const ms of [200, 500, 1200]) assert.ok(Math.abs(ease({ overshoot: o, ms }).overshoot - o) <= o * 0.12 + 0.3, `${o} at ${ms}: ${ease({ overshoot: o, ms }).overshoot}`);
  assert.equal(ease().overshoot, 0); assert.match(ease({ anticipate: 6 }).css, /-0\.0/); assert.match(ease().css, /^linear\(0, .*, 1\)$/); assert.throws(() => ease({ ms: 5 }), /80/);
});

// A plane of two triangles with a 4096 px texture, built by hand.
const png = (w, h) => { const b = Buffer.alloc(64); b.writeUInt32BE(0x89504e47); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b; };
function glb({ normals = true, uv = true, scale = 1, w = 4096, material = {} } = {}) {
  const f = (a) => Buffer.from(new Float32Array(a).buffer), s = scale, parts = [f([0, 0, 0, s, 0, 0, s, s, 0, 0, s, 0]), f([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), f([0, 0, 1, 0, 1, 1, 0, 1]), Buffer.from(new Uint16Array([0, 1, 2, 0, 2, 3]).buffer), png(w, w)];
  let at = 0; const bufferViews = parts.map((p) => { const v = { buffer: 0, byteOffset: at, byteLength: p.length }; at += p.length; return v; }), bin = Buffer.concat([...parts, Buffer.alloc((4 - (at % 4)) % 4)]);
  const attributes = { POSITION: 0, ...(normals ? { NORMAL: 1 } : {}), ...(uv ? { TEXCOORD_0: 2 } : {}) };
  let json = JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, scale: [2, 1, 1] }, { mesh: 0 }], meshes: [{ name: 'plane', primitives: [{ attributes, indices: 3, material: 0 }] }], materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } }, ...material }], textures: [{ source: 0 }], images: [{ bufferView: 4, mimeType: 'image/png' }], buffers: [{ byteLength: bin.length }], bufferViews,
    accessors: [{ bufferView: 0, componentType: 5126, count: 4, type: 'VEC3', min: [0, 0, 0], max: [s, s, 0] }, { bufferView: 1, componentType: 5126, count: 4, type: 'VEC3' }, { bufferView: 2, componentType: 5126, count: 4, type: 'VEC2' }, { bufferView: 3, componentType: 5123, count: 6, type: 'SCALAR' }] });
  json += ' '.repeat((4 - (json.length % 4)) % 4); const head = Buffer.alloc(20); head.writeUInt32LE(0x46546c67); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + bin.length, 8); head.writeUInt32LE(json.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  const mid = Buffer.alloc(8); mid.writeUInt32LE(bin.length); mid.writeUInt32LE(0x004e4942, 4); const file = join(dir, `${Math.random()}.glb`); writeFileSync(file, Buffer.concat([head, Buffer.from(json), mid, bin])); return file;
}
await test('a model is counted, measured in place, and its faults are named', () => {
  const f = inspect(readModel(glb())); assert.equal(f.triangles, 4); assert.equal(f.draws, 2); assert.deepEqual(f.size, [2, 1, 0]); assert.equal(f.memoryMB, 85.33); assert.equal(f.spread[0].mid, 4096);
  const stops = (o, use) => check(inspect(readModel(glb(o))), use).filter((c) => !c.ok && c.stop).map((c) => c.id);
  assert.deepEqual(stops({ w: 1024 }), []); assert.deepEqual(stops({}), ['memory']); assert.deepEqual(stops({ normals: false, uv: false, w: 512 }), ['normals', 'uv']);
  assert.ok(check(inspect(readModel(glb({ scale: 300, w: 512 })))).some((c) => c.id === 'scale' && !c.ok)); assert.throws(() => check(f, 'zzz'), new RegExp(Object.keys(BUDGETS)[0]));
  const junk = join(dir, 'junk.glb'); writeFileSync(junk, 'not a model'); assert.throws(() => readModel(junk), /Not a glTF/); assert.equal(textureSize(Buffer.alloc(40)), null);
});

const calm = { ms: 1500, changes: 0, calls: 0, script: 0, draws: 0, triangles: 0, running: 0, video: 0 }, run = (beats) => ({ ms: 1000, beats, calls: 60, script: 60, draws: 0, triangles: 0, long: [] });
const facts = (o = {}) => ({ gl: 'NVIDIA', rest: calm, after: calm, reduced: calm, scroll: run(Array(60).fill(16.7)), pointer: run(Array(60).fill(16.7)), page: { pause: false, canvases: [], marquee: false, typed: false, smoothLib: false }, anims: [], layout: {}, shift: 0, wheel: 0, ...o });
const stopped = (o) => verdict(facts(o)).checks.filter((c) => !c.ok && c.stop).map((c) => c.id);
await test('late frames are counted against the screen, and a page stuck at 30 is late', () => {
  assert.equal(frames(Array(100).fill(8.33)).hz, 120); assert.equal(frames([...Array(99).fill(16.7), 50]).late, 1); assert.equal(frames(Array(50).fill(33.4)).share, 1); assert.equal(frames([]).count, 0);
});
await test('what stutters, never rests, or ignores a request for less motion is stopped', () => {
  assert.deepEqual(stopped(), []); assert.deepEqual(stopped({ scroll: run(Array(60).fill(40)) }), ['scroll']);
  assert.deepEqual(stopped({ gl: 'Google SwiftShader', scroll: run(Array(60).fill(40)) }), [], 'software drawing is not judged');
  assert.deepEqual(stopped({ after: { ...calm, changes: 90 } }), ['pause']); assert.deepEqual(stopped({ after: { ...calm, calls: 90 } }), [], 'a loop that changes nothing is only a note'); assert.deepEqual(stopped({ after: { ...calm, changes: 90 }, page: { ...facts().page, pause: true } }), []);
  assert.deepEqual(stopped({ reduced: { ...calm, running: 2 } }), ['reduced']); assert.ok(MOTION_MARKS.length >= 8);
});

if (!findBrowser()) console.log('  --  no browser here: filming was skipped');
else await test('a real page is filmed: its loop, its layout motion and its sameness are seen', async () => {
  const page = join(dir, 'p.html'), out = join(dir, 'strip.png');
  writeFileSync(page, `<!doctype html><html lang="en"><title>p</title><style>body{height:2600px}@keyframes s{to{transform:rotate(1turn)}}@keyframes u{from{opacity:0;transform:translateY(20px)}}b{display:block;width:60px;height:60px;background:#a30;animation:s 2s linear infinite}i{display:block;height:20px;animation:u 1.2s ease both}</style><h1>p</h1><b></b>${[1, 2, 3, 4, 5, 6].map((n) => `<i style="width:${n * 20}px">${n}</i>`).join('')}<div id="m" style="position:absolute;left:0px;width:9px;height:9px"></div><script>let n=0;(function f(){m.style.left=(n++%200)+'px';requestAnimationFrame(f)})()</script></html>`);
  const f = await film(page, { seconds: 1, out }), ids = f.checks.filter((c) => !c.ok).map((c) => c.id), marks = f.found.map((m) => m.id);
  for (const id of ['pause', 'reduced', 'layout']) assert.ok(ids.includes(id), `${id} in ${ids}`); for (const id of ['all-rise', 'turntable']) assert.ok(marks.includes(id), `${id} in ${marks}`);
  assert.ok(f.scroll.beats.length > 20); assert.ok(existsSync(out) && readFileSync(out).length > 5000);
});

await test('the scripts answer on the command line and refuse nonsense', () => {
  const go = (n, ...a) => spawnSync(process.execPath, [script(n), ...a], { encoding: 'utf8' });
  assert.equal(go('motion.mjs').status, 0); assert.equal(go('motion.mjs', 'nope').status, 2); assert.equal(JSON.parse(go('motion.mjs', 'show', 'tear', '--json').stdout).id, 'tear');
  assert.equal(go('mesh.mjs').status, 2); assert.equal(go('mesh.mjs', glb()).status, 1); assert.equal(go('mesh.mjs', glb({ w: 512 }), '--for', 'small').status, 0); assert.equal(go('film.mjs').status, 2); assert.equal(go('film.mjs', 'no.html').status, 2);
});
console.log(`\n${passed} passed`);
