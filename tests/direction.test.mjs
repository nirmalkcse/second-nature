// Run: node tests/direction.test.mjs   — the direction catalogue, its tokens, colours, and the dealer
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse, palette } from '../skills/second-nature/assets/color.js';
import { load, deal, toCSS, dateSeed } from '../skills/second-nature/scripts/direction.mjs';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

const raw = readFileSync(new URL('../skills/second-nature/assets/directions.json', import.meta.url), 'utf8');
const css = readFileSync(new URL('../skills/second-nature/assets/tokens.css', import.meta.url), 'utf8');
const { directions } = load();
const knownTokens = new Set(css.match(/--sn-[a-z0-9-]+(?=\s*:)/g));

const REQUIRED = ['id', 'name', 'kind', 'inOneLine', 'feelsLike', 'suits', 'avoidFor', 'type', 'colour', 'shape', 'space', 'layout', 'motion', 'imagery', 'signature', 'cliches', 'tokens'];

test('the JSON parses and holds 14 to 16 directions', () => {
  JSON.parse(raw);
  assert.ok(directions.length >= 14 && directions.length <= 16, `found ${directions.length}`);
});

test('ids are unique and kebab-case', () => {
  const ids = directions.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test('every direction has every required field, with the right shape', () => {
  for (const d of directions) {
    for (const f of REQUIRED) assert.ok(d[f] !== undefined && d[f] !== '', `${d.id} lacks ${f}`);
    assert.equal(d.feelsLike.length, 3, `${d.id} feelsLike`);
    assert.ok(d.signature.length >= 2 && d.signature.length <= 3, `${d.id} signature`);
    assert.ok(['light', 'dark', 'both'].includes(d.colour.mode), `${d.id} mode`);
    assert.ok(['restrained', 'committed', 'drenched'].includes(d.colour.posture), `${d.id} posture`);
    assert.ok(typeof d.motion.duration === 'number' && typeof d.motion.bounce === 'number', `${d.id} motion`);
    assert.ok(d.layout.moves.length >= 2, `${d.id} layout moves`);
    assert.ok(Object.keys(d.tokens).length >= 5, `${d.id} tokens`);
  }
  assert.ok(new Set(directions.map((d) => d.kind)).size >= 6, 'at least six kinds');
});

test('every typeface records a licence and a source', () => {
  for (const d of directions) {
    for (const role of ['display', 'text', 'mono']) {
      const f = d.type[role];
      if (!f) { assert.notEqual(role, 'display'); assert.notEqual(role, 'text'); continue; }
      assert.ok(f.family && f.fallback && f.licence && f.source, `${d.id} ${role}`);
      assert.match(f.licence, /Open Font License|ITF Free Font License/, `${d.id} ${role} licence`);
    }
    assert.ok(d.type.scale > 1 && d.type.tracking && d.type.weights.length >= 2, `${d.id} type scale`);
  }
});

test('the defaults the guide warns about are not recommended', () => {
  const banned = ['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Space Grotesk', 'Playfair Display', 'Open Sans', 'Lato'];
  for (const d of directions) for (const f of Object.values(d.type)) if (f && f.family) assert.ok(!banned.includes(f.family), `${d.id} uses ${f.family}`);
});

test('every token override exists in tokens.css', () => {
  for (const d of directions) for (const name of Object.keys(d.tokens)) assert.ok(knownTokens.has(name), `${d.id}: ${name} is not in tokens.css`);
});

test('every colour seed parses and yields a palette with no unexplained failure', () => {
  for (const d of directions) {
    const c = parse(d.colour.seed);
    assert.ok(Number.isFinite(c.l) && Number.isFinite(c.c) && Number.isFinite(c.h), `${d.id} seed`);
    const { checks } = palette({ accent: d.colour.seed, neutralChroma: d.colour.neutralChroma });
    const bad = checks.filter((k) => !k.pass && !k.advice);
    assert.deepEqual(bad, [], `${d.id}: ${JSON.stringify(bad)}`);
  }
});

test('deal is deterministic for a seed and differs between seeds', () => {
  const a = deal(directions, { seed: 7 }).map((d) => d.id);
  const b = deal(directions, { seed: 7 }).map((d) => d.id);
  assert.deepEqual(a, b);
  const others = new Set([1, 2, 3, 4, 5, 6, 8, 9].map((s) => deal(directions, { seed: s }).map((d) => d.id).join()));
  assert.ok(others.size > 1);
});

test('deal returns distinct directions that differ in kind', () => {
  for (let seed = 0; seed < 40; seed++) {
    for (const count of [2, 3, 4, 5]) {
      const hand = deal(directions, { seed, count });
      assert.equal(hand.length, count);
      assert.equal(new Set(hand.map((d) => d.id)).size, count);
      assert.equal(new Set(hand.map((d) => d.kind)).size, count, `seed ${seed} count ${count}`);
    }
  }
});

test('deal respects --avoid', () => {
  const avoid = directions.slice(0, 6).map((d) => d.id);
  for (let seed = 0; seed < 40; seed++) for (const d of deal(directions, { seed, avoid })) assert.ok(!avoid.includes(d.id));
});

test('the default seed is the date, so one day agrees with itself', () => {
  assert.equal(dateSeed(new Date(2026, 11, 3)), 20261203);
  assert.deepEqual(deal(directions).map((d) => d.id), deal(directions, { seed: dateSeed() }).map((d) => d.id));
});

test('toCSS emits light-dark(), the tokens, the seed accent and the font stacks', () => {
  for (const d of directions) {
    const out = toCSS(d);
    assert.ok(out.includes('light-dark('), d.id);
    assert.ok(out.startsWith('/*') && out.trimEnd().endsWith('}'), d.id);
    assert.ok(out.includes('--sn-accent: var(--sn-accent-9)'), d.id);
    assert.ok(out.includes(`--sn-font-display: '${d.type.display.family}'`), d.id);
    for (const [name, value] of Object.entries(d.tokens)) assert.ok(out.includes(`${name}: ${value};`), `${d.id} ${name}`);
  }
});

test('the CLI answers and importing it ran nothing', () => {
  const out = execFileSync(process.execPath, [fileURLToPath(new URL('../skills/second-nature/scripts/direction.mjs', import.meta.url)), 'deal', '--seed', '3', '--json'], { encoding: 'utf8' });
  assert.equal(JSON.parse(out).hand.length, 3);
});


