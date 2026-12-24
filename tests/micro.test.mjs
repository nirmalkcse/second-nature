// Run: node tests/micro.test.mjs   — micro-interaction helpers, and the contract between micro.js and micro.css
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  diffDigits, rollDirection, busyWindow, busyGate, pausableTimer, tooltipDelay, countState, scrollTopVisible, alternate,
} from '../skills/second-nature/assets/micro.js';
import * as micro from '../skills/second-nature/assets/micro.js';

const asset = (name) => readFileSync(new URL(`../skills/second-nature/assets/${name}`, import.meta.url), 'utf8');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

/** A clock the test moves by hand. Timers fire in order as time passes them. */
function fakeClock() {
  let t = 0;
  let id = 0;
  const queue = new Map();
  return {
    now: () => t,
    setTimeout: (fn, ms) => { queue.set(++id, { at: t + ms, fn }); return id; },
    clearTimeout: (i) => { queue.delete(i); },
    advance(ms) {
      const end = t + ms;
      for (;;) {
        const due = [...queue.entries()].filter(([, e]) => e.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        queue.delete(due[0]);
        t = due[1].at;
        due[1].fn();
      }
      t = end;
    },
  };
}

test('digits are compared from the right, so the units stay the units', () => {
  const d = diffDigits('1,284', '1,290');
  assert.deepEqual(d.map((p) => p.change), ['same', 'same', 'same', 'roll', 'roll']);
  assert.deepEqual(d.slice(3).map((p) => [p.from, p.char]), [['8', '9'], ['4', '0']]);
  assert.ok(d.every((p, i) => p.digit === (i !== 1)), 'the comma is not a digit');
});

test('a number that gains or loses a digit keeps its existing places', () => {
  const up = diffDigits('999', '1,000');
  assert.deepEqual(up.map((p) => p.change), ['enter', 'enter', 'roll', 'roll', 'roll']);
  assert.deepEqual(up.slice(2).map((p) => p.from), ['9', '9', '9']);
  const down = diffDigits('12.50', '9.75');
  assert.deepEqual(down.map((p) => [p.char, p.change, p.from]), [['9', 'roll', '2'], ['.', 'same', null], ['7', 'roll', '5'], ['5', 'roll', '0']]);
  assert.deepEqual(diffDigits('', '42').map((p) => p.change), ['enter', 'enter']);
  assert.deepEqual(diffDigits(null, '7').map((p) => p.from), [null]);
});

test('a separator that takes the place of a digit is replaced, not rolled', () => {
  const d = diffDigits('1000', '1,000');
  assert.deepEqual(d.map((p) => p.change), ['enter', 'replace', 'same', 'same', 'same']);
  assert.equal(d[1].digit, false);
});

test('roll direction follows the number, in numbers, formatted strings and other scripts', () => {
  assert.equal(rollDirection(1284, 1290), 1);
  assert.equal(rollDirection(1290, 1284), -1);
  assert.equal(rollDirection(12, 12), 0);
  assert.equal(rollDirection('£1,290.00', '£1,284.50'), -1);
  assert.equal(rollDirection('99', '100'), 1);
  assert.equal(rollDirection('-5', '3'), 1);
  assert.equal(rollDirection('−3', '−8'), -1);
  assert.equal(rollDirection('١٢', '١٣'), 1, 'Arabic-Indic digits');
});

test('busy never flashes: skipped for quick work, held to a minimum once shown', () => {
  assert.deepEqual(busyWindow(90), { busyFrom: null, resultAt: 90 });
  assert.deepEqual(busyWindow(150), { busyFrom: null, resultAt: 150 });
  assert.deepEqual(busyWindow(200), { busyFrom: 150, resultAt: 550 });
  assert.deepEqual(busyWindow(2000), { busyFrom: 150, resultAt: 2000 });
  assert.deepEqual(busyWindow(400, { delay: 300, minimum: 600 }), { busyFrom: 300, resultAt: 900 });
});

test('the gate keeps the same promise against a clock', () => {
  for (const elapsed of [0, 60, 149, 151, 200, 549, 551, 3000]) {
    const clock = fakeClock();
    const log = [];
    const gate = busyGate({ onBusy: () => log.push(['busy', clock.now()]), onSettle: (r) => log.push([r, clock.now()]), timers: clock });
    gate.start();
    clock.advance(elapsed);
    gate.finish('ok');
    clock.advance(5000);
    const plan = busyWindow(elapsed);
    const expected = plan.busyFrom === null ? [['ok', plan.resultAt]] : [['busy', plan.busyFrom], ['ok', plan.resultAt]];
    assert.deepEqual(log, expected, `work that took ${elapsed} ms`);
    assert.equal(gate.pending, false);
  }
});

test('overlapping work is one busy period, and a cancelled gate says nothing', () => {
  const clock = fakeClock();
  const log = [];
  const gate = busyGate({ delay: 100, minimum: 300, onBusy: () => log.push('busy'), onSettle: (r) => log.push(r), timers: clock });
  gate.start();
  clock.advance(120); // busy is showing
  gate.finish('first'); // would settle at 400
  clock.advance(50);
  gate.start(); // a second save begins before the first result is shown
  clock.advance(1000);
  assert.deepEqual(log, ['busy'], 'still busy, shown once');
  assert.equal(gate.busy, true);
  gate.finish('second');
  assert.deepEqual(log, ['busy', 'second']);
  gate.start();
  gate.cancel();
  clock.advance(1000);
  assert.deepEqual(log, ['busy', 'second']);
  gate.finish('late'); // nothing is pending
  assert.deepEqual(log, ['busy', 'second']);
});

test('a toast clock pauses, resumes with what was left, and never ends the instant it resumes', () => {
  const clock = fakeClock();
  let fired = 0;
  const timer = pausableTimer(5000, () => fired++, clock);
  clock.advance(4000);
  timer.pause();
  assert.equal(timer.running, false);
  assert.equal(timer.remaining, 1000);
  clock.advance(60000); // the pointer rests on it for a minute
  assert.equal(fired, 0);
  timer.resume(1500); // at least a second and a half after the pointer leaves
  assert.equal(timer.remaining, 1500);
  clock.advance(1499);
  assert.equal(fired, 0);
  clock.advance(1);
  assert.equal(fired, 1);
  timer.resume();
  clock.advance(10000);
  assert.equal(fired, 1, 'fires once');

  let cancelled = 0;
  const other = pausableTimer(100, () => cancelled++, clock);
  other.cancel();
  clock.advance(1000);
  assert.equal(cancelled, 0);
});

test('the first tooltip waits and its neighbours do not', () => {
  assert.equal(tooltipDelay(1000, -Infinity), 500);
  assert.equal(tooltipDelay(1000, 900), 0, 'moved to the next within the cooldown');
  assert.equal(tooltipDelay(1000, 700), 0, 'exactly at the cooldown');
  assert.equal(tooltipDelay(1000, 600), 500, 'came back later: wait again');
  assert.equal(tooltipDelay(1000, 0, { delay: 300, cooldown: 2000 }), 0);
});

test('a counter is quiet until it matters, and says by how much it is over', () => {
  assert.deepEqual(countState(120, 160), { value: 0.75, level: 'quiet', remaining: 40 });
  assert.deepEqual(countState(128, 160), { value: 0.8, level: 'near', remaining: 32 });
  assert.deepEqual(countState(160, 160), { value: 1, level: 'near', remaining: 0 });
  assert.deepEqual(countState(165, 160), { value: 1, level: 'over', remaining: -5 });
  assert.deepEqual(countState(0, 160), { value: 0, level: 'quiet', remaining: 160 });
  assert.equal(countState(5, 0).level, 'over');
});

test('back-to-top appears after a screen and a half, not before', () => {
  assert.equal(scrollTopVisible(0, 800), false);
  assert.equal(scrollTopVisible(1200, 800), false);
  assert.equal(scrollTopVisible(1201, 800), true);
  assert.equal(scrollTopVisible(900, 800, 1), true);
  assert.equal(scrollTopVisible(5000, 0), false);
});

test('replaying an animation alternates between two names', () => {
  assert.equal(alternate(null), 'a');
  assert.equal(alternate(undefined), 'a');
  assert.equal(alternate('a'), 'b');
  assert.equal(alternate('b'), 'a');
});

/* ── The stylesheet keeps its own rules ──────────────────────────────────── */

const css = asset('micro.css');
const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
const js = asset('micro.js');

test('micro.css: braces balance and all twenty-eight recipes are present', () => {
  assert.equal((code.match(/\{/g) || []).length, (code.match(/\}/g) || []).length);
  const numbers = [...css.matchAll(/── (\d\d) · /g)].map((m) => Number(m[1]));
  assert.deepEqual(numbers, Array.from({ length: 28 }, (_, i) => i + 1));
});

test('micro.css: every token it uses exists in tokens.css or is defined in the file', () => {
  const defined = new Set([...(asset('tokens.css') + css).matchAll(/(--sn-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const used = new Set([...code.matchAll(/var\((--sn-[a-z0-9-]+)/g)].map((m) => m[1]));
  assert.deepEqual([...used].filter((name) => !defined.has(name)), []);
});

test('micro.css: transitions name their properties, from the allowed list, and never ease in', () => {
  const allowed = new Set(['opacity', 'scale', 'translate', 'rotate', 'transform', 'color', 'background-color', 'border-color',
    'stroke-dashoffset', 'grid-template-rows', 'outline-offset', 'visibility', 'display', 'overlay', 'none']);
  const transitions = [...code.matchAll(/[\s;{]transition:\s*([^;}]+)/g)].map((m) => m[1]);
  assert.ok(transitions.length > 30);
  for (const value of transitions) {
    const parts = value.replace(/\([^()]*(\([^()]*(\([^()]*\))*[^()]*\))*[^()]*\)/g, '()').split(',');
    for (const part of parts) {
      const property = part.trim().split(/\s+/)[0];
      assert.ok(allowed.has(property), `transition on "${property}" in: ${value.trim().slice(0, 80)}`);
    }
  }
  assert.equal(/\bease-in\b(?!-out)/.test(code), false, 'ease-in');
  assert.equal(/transition[^;]*\ball\b/.test(code), false, 'transition: all');
  const literal = [...code.matchAll(/transition(?:-duration)?:[^;}]*?(\d+)ms/g)].map((m) => Number(m[1]));
  assert.ok(literal.every((ms) => ms <= 60), 'durations come from tokens');
});

test('micro.css: hover is gated, reduced motion is handled, and nothing removes a focus outline', () => {
  let depth = 0;
  let gatedFrom = -1;
  let outside = '';
  for (let i = 0; i < code.length; i++) {
    if (gatedFrom < 0 && code.startsWith('@media (hover: hover) and (pointer: fine)', i)) gatedFrom = depth;
    if (code[i] === '{') depth++;
    if (code[i] === '}') { depth--; if (depth === gatedFrom) gatedFrom = -1; }
    if (gatedFrom < 0) outside += code[i];
  }
  assert.equal(/:hover/.test(outside), false, 'a :hover rule outside the hover media query');
  assert.match(code, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok((code.match(/var\(--sn-motion\)/g) || []).length > 20, 'distances are multiplied by --sn-motion');
  assert.equal(/outline:\s*(none|0)\b/.test(code), false);
});

test('micro.css: each replayable animation has two identical keyframe sets', () => {
  const frames = Object.fromEntries([...code.matchAll(/@keyframes (sn-m-[a-z-]+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)].map((m) => [m[1], m[2].replace(/\s+/g, ' ')]));
  for (const base of ['sn-m-shake', 'sn-m-bump', 'sn-m-flash', 'sn-m-roll-up', 'sn-m-roll-down']) {
    assert.ok(frames[`${base}-a`], `${base}-a`);
    assert.equal(frames[`${base}-a`], frames[`${base}-b`], base);
  }
});

await (async () => {
  const button = (third = true) => { const at = new Map(), ears = []; return { dataset: {}, said: [], setAttribute: (k, v) => at.set(k, v), removeAttribute: (k) => at.delete(k), getAttribute: (k) => at.get(k) ?? null, addEventListener: (_, f) => ears.push(f), removeEventListener() {}, querySelector: () => (third ? {} : null), press() { for (const f of ears) f({ preventDefault() {} }); } }; };
  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), quiet = { play() {} }, fast = { delay: 5, minimum: 5, resultMs: 20, limit: 40, feedback: quiet };
  const a = button(); let calls = 0, cut = null; micro.asyncButton(a, (e, { signal }) => { calls++; cut = signal; return new Promise(() => {}); }, fast); a.press(); a.press(); await wait(1);
  assert.equal(calls, 1, 'a second press while it waits is ignored'); assert.equal(a.getAttribute('aria-busy'), 'true'); await wait(70);
  assert.equal(a.dataset.state, 'unknown'); assert.equal(a.getAttribute('aria-busy'), null); assert.equal(cut.aborted, true); a.press(); await wait(1); assert.equal(calls, 2, 'it can be pressed again');
  const b = button(false); micro.asyncButton(b, () => new Promise(() => {}), fast); b.press(); await wait(70); assert.equal(b.dataset.state, 'idle', 'a button without words for the third answer goes back to rest');
  const c = button(); let yes; micro.asyncButton(c, () => new Promise((r) => { yes = r; }), fast); c.press(); await wait(70); yes(); await wait(10); assert.notEqual(c.dataset.state, 'done', 'an answer that comes after it gave up is not believed');
  const d = button(); micro.asyncButton(d, () => Promise.reject(new Error('no')), fast); d.press(); await wait(15); assert.equal(d.dataset.state, 'failed'); const e = button(); micro.asyncButton(e, () => 1, fast); e.press(); await wait(15); assert.equal(e.dataset.state, 'done');
  passed++; console.log('  ok  a button that waits gives up after a while, says that it does not know, and never calls silence a refusal');
})();

test('micro.js and micro.css agree on class names and state attributes', () => {
  const classes = new Set([...js.matchAll(/['"`. ](sn-m-[a-z-]+)/g)].map((m) => m[1]));
  assert.ok(classes.size >= 8);
  for (const name of classes) assert.ok(code.includes(`.${name}`), `micro.js uses .${name}, which micro.css does not style`);
  for (const attribute of ['data-state', 'data-warm', 'data-dismissed', 'data-leaving', 'data-visible', 'data-flash', 'data-roll', 'data-tick', 'data-sn-m-theme']) {
    assert.ok(code.includes(`[${attribute}`), `micro.css has no rule for ${attribute}`);
  }
  for (const state of ['idle', 'busy', 'done', 'failed', 'unknown']) assert.ok(code.includes(`[data-when='${state}']`), state);
});

test('the guide quotes the assets verbatim', () => {
  let guide;
  try {
    guide = readFileSync(new URL('../skills/second-nature/references/microinteractions.md', import.meta.url), 'utf8');
  } catch {
    return; // the guide is not part of every checkout
  }
  const squash = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
  const sources = { css: squash(css), js: squash(js) };
  const blocks = [...guide.replace(/\r\n/g, '\n').matchAll(/```(css|js)\n([\s\S]*?)```/g)];
  assert.ok(blocks.length >= 6, 'six recipes are shown');
  for (const [, lang, body] of blocks) {
    for (const piece of body.split(/\n(?=export function |@keyframes |@media |\.sn-m-)/)) {
      assert.ok(sources[lang].includes(squash(piece)), `not found in micro.${lang}: ${piece.trim().slice(0, 60)}`);
    }
  }
});

console.log(`\n${passed} passed`);
