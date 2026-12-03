/**
 * second-nature · fidget.js
 *
 * Things people pick up and play with: a wheel that spins, a slider with steps you can feel,
 * a tether you can pull, bubbles that pop, a row that slides aside, a list you can rearrange.
 * Built on physics.js, feedback.js and the angle helpers in tactile.js. Zero other dependencies.
 *
 *   spinnable(el, { detents, friction })      a wheel with angular momentum: drag, flick, catch
 *   detentSlider(el, { min, max, step })      a slider whose thumb is drawn into each step
 *   elastic(el, { threshold, onTrigger })     pull it any way; it resists, then springs home
 *   popGrid(container, { count, columns })    toggles that pop; slide a finger to paint a run
 *   swipeAction(row, { onPrimary })           a row that slides aside to uncover its actions
 *   reorderable(list, { onReorder })          drag to rearrange; neighbours part to make room
 *
 * Every one of them:
 *   - works with pointer, touch and keyboard, and sets the role and ARIA state it needs
 *   - keeps working, without travel or overshoot, under prefers-reduced-motion
 *   - plays haptics and sound through feedback.js, so one switch silences them all
 *   - returns { …, destroy() } and leaves the element as it found it
 *
 * These are for play, for signature moments and for controls used often. They reward an action
 * someone chose: none of them keeps a score, a streak or a reason to come back.
 * Every constant here is a starting point (estimate). Friction, capture radius and spring feel
 * cannot be judged from code: tune them by hand, on a real device. See references/delight.md.
 */

import {
  animate, SPRINGS, springFromBounce, prefersReducedMotion, rubberband, rubberbandClamp, projectedProgress, VelocityTracker,
} from './physics.js';
import { feedback as defaultFeedback } from './feedback.js';
import { angleAt, angleDelta, snapTo, detentsCrossed } from './tactile.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const now = () => performance.now();
const primaryButton = (e) => e.button === undefined || e.button === 0;
const NATIVE = /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/;

/* ── Pure helpers (no DOM; tested in tests/fidget.test.mjs) ──────────────── */

/**
 * Angular velocity in degrees per second from pointer samples `[x, y, timeMs]` taken around
 * a centre. Clockwise on screen is positive, as in tactile.js `angleAt`.
 */
export function angularVelocity(samples, cx = 0, cy = 0) {
  if (samples.length < 2) return 0;
  let turned = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = angleAt(samples[i - 1][0], samples[i - 1][1], cx, cy);
    const b = angleAt(samples[i][0], samples[i][1], cx, cy);
    turned += angleDelta(a, b);
  }
  const dt = samples[samples.length - 1][2] - samples[0][2];
  return dt > 0 ? (turned / dt) * 1000 : 0;
}

/** Speed of a coasting wheel after `t` seconds: exponential decay, `friction` per second. */
export function coastVelocity(velocity, friction, t) {
  return velocity * Math.exp(-friction * t);
}

/** How far a wheel released at `velocity` (units/s) has turned after `t` seconds. */
export function coastAngle(velocity, friction, t) {
  if (!(friction > 0)) return velocity * t;
  return (velocity / friction) * (1 - Math.exp(-friction * t));
}

/** Where the coast ends: velocity ÷ friction. Decide where a spin lands from this. */
export function restAngle(velocity, friction) {
  if (!velocity) return 0;
  return friction > 0 ? velocity / friction : Math.sign(velocity) * Infinity;
}

/**
 * A magnetic detent. Outside `radius` of the nearest step the value is untouched; inside, it
 * is drawn toward the step, more strongly the closer it gets. Continuous at the radius and
 * monotonic for strength below 1, so the thumb never jumps and never moves backwards.
 */
export function attract(value, step, radius, strength = 0.6, origin = 0) {
  if (!step || !(radius > 0)) return value;
  const target = origin + Math.round((value - origin) / step) * step;
  const d = value - target;
  const r = Math.min(radius, Math.abs(step) / 2);
  if (Math.abs(d) >= r) return value;
  return target + d * (1 - clamp(strength, 0, 1) * (1 - Math.abs(d) / r));
}

/** The finger distance that `rubberband()` in physics.js turns into `shown`. Its inverse. */
export function unband(shown, dimension, coefficient = 0.55) {
  const s = Math.min(Math.abs(shown), dimension * 0.999);
  return (Math.sign(shown) * dimension * s) / (coefficient * (dimension - s));
}

/** Frequency ratio for the nth pop of a run: one semitone a pop by default, capped at `cap` pops. */
export function runPitch(index, semitones = 1, cap = 12) {
  return 2 ** ((clamp(index, 0, cap) * semitones) / 12);
}

/** A copy of `list` with the item at `from` moved to `to`. Indices are clamped. */
export function arrayMove(list, from, to) {
  const next = list.slice();
  if (!next.length) return next;
  const [item] = next.splice(clamp(from, 0, next.length - 1), 1);
  next.splice(clamp(to, 0, next.length), 0, item);
  return next;
}

/**
 * The slot a dragged item belongs in. It takes a neighbour's place when its leading edge
 * passes that neighbour's midpoint. `offset` is how far it has been dragged (down is positive),
 * `sizes` the heights of every item in order, `gap` the space between them.
 */
export function indexFromOffset(from, offset, sizes, gap = 0) {
  const tops = [];
  let y = 0;
  for (const s of sizes) {
    tops.push(y);
    y += s + gap;
  }
  const top = tops[from] + offset;
  const bottom = top + sizes[from];
  let index = from;
  for (let j = from + 1; j < sizes.length && bottom > tops[j] + sizes[j] / 2; j++) index = j;
  for (let j = from - 1; j >= 0 && top < tops[j] + sizes[j] / 2; j--) index = j;
  return index;
}

/** How far item `index` steps aside while the item from `from` hovers over slot `to`. */
export function shiftFor(index, from, to, span) {
  if (index > from && index <= to) return -span;
  if (index < from && index >= to) return span;
  return 0;
}

/** The offset at which a dragged item sits exactly in slot `to`. */
export function landingOffset(from, to, sizes, gap = 0) {
  let offset = 0;
  for (let j = from + 1; j <= to; j++) offset += sizes[j] + gap;
  for (let j = to; j < from; j++) offset -= sizes[j] + gap;
  return offset;
}

/* ── Shared plumbing ─────────────────────────────────────────────────────── */

/** Remember attributes and inline styles; the returned function puts them back. */
function snapshot(el, attributes = [], styles = []) {
  const a = attributes.map((n) => [n, el.getAttribute(n)]);
  const s = styles.map((n) => [n, el.style.getPropertyValue(n)]);
  return () => {
    for (const [n, v] of a) v === null ? el.removeAttribute(n) : el.setAttribute(n, v);
    for (const [n, v] of s) v ? el.style.setProperty(n, v) : el.style.removeProperty(n);
  };
}

function listen(target, handlers, options) {
  for (const [type, fn] of Object.entries(handlers)) target.addEventListener(type, fn, options);
  return () => { for (const [type, fn] of Object.entries(handlers)) target.removeEventListener(type, fn, options); };
}

/** A spring to a target. Under reduced motion it arrives at once: the state changes, nothing travels. */
function glide({ from, to, onUpdate, onComplete = () => {}, ...rest }) {
  if (!prefersReducedMotion()) return animate({ from, to, onUpdate, onComplete, ...rest });
  onUpdate(to, 0);
  onComplete(to);
  return { done: true, value: to, velocity: 0, stop: () => ({ value: to, velocity: 0 }) };
}

const flag = (el, name, on) => (on ? el.setAttribute(`data-${name}`, '') : el.removeAttribute(`data-${name}`));

/**
 * feedback.js plays fixed pitches, and a run of pops has to climb. So the haptic goes through
 * the feedback object, and the tone is made here in the same voice (a sine click with a fast
 * fall), only when that object has sound switched on, and at its volume.
 */
let audio = null;
let lastTone = 0;
function playPitched(feedback, type, ratio, hz = 620, seconds = 0.05) {
  const { sound = false, volume = 0.5 } = feedback.config ?? {};
  if (!sound || typeof feedback.configure !== 'function') return feedback.play(type);
  feedback.configure({ sound: false });
  feedback.play(type); // the haptic alone
  feedback.configure({ sound: true });
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC || now() - lastTone < 28) return false;
  lastTone = now();
  audio ??= new AC({ latencyHint: 'interactive' });
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.frequency.setValueAtTime(hz * ratio, t);
  osc.frequency.exponentialRampToValueAtTime(hz * ratio * 0.86, t + seconds);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0001, 0.4 * volume * 0.12), t + 0.002);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp).connect(audio.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
  return true;
}

/* ── spinnable ───────────────────────────────────────────────────────────── */

const SEAT = springFromBounce(0.35, 0.15); // into a detent: the hand supplied the energy
const STOP = springFromBounce(0.45, 0); // a free wheel's last few degrees, without a creeping tail
const DEAD_ZONE = 8; // px from the axle inside which a pointer's angle is noise

/**
 * A wheel with angular momentum. Drag around its centre and it turns with the hand; flick and
 * it coasts, losing a fixed share of its speed each second (`friction`), then stops in one
 * motion. Touch it while it spins and it stops at once.
 *
 *   spinnable(el, { detents: 12, friction: 1.1, onSpin: (angle, velocity) => …, onRest: (angle) => … })
 *
 * `el` is rotated with CSS `rotate`: draw a mark on it, or the turning cannot be seen.
 * `detents` is the number of clicks per turn (0 for a smooth wheel). Each one ticks as it
 * passes, at most `tickRate` times a second, so a fast spin purrs. With detents it always
 * comes to rest in one. Angles are in degrees, clockwise positive, and are not wrapped.
 * Keyboard: arrows nudge one detent (or `nudge` degrees), Space gives a push the way it last
 * turned (Shift+Space the other way), Escape stops it, Home returns it to the top.
 * Under reduced motion it turns with the hand and does not coast.
 */
export function spinnable(el, {
  friction = 1.1, detents = 0, angle = 0, nudge, impulse = 540, maxVelocity = 2160, tickRate = 25, label, format,
  onSpin = () => {}, onRest = () => {}, feedback = defaultFeedback,
} = {}) {
  const step = detents > 0 ? 360 / detents : 0;
  const keyStep = nudge ?? (step || 15);
  const tail = step ? step / 2 : 12; // degrees left to run when the spring takes over from the coast
  const toDetent = (a) => (step ? Math.round(a / step) * step : a);
  const describe = format ?? ((a) => (step ? `${(Math.round(a / step) % detents) + 1} of ${detents}` : `${Math.round(a) % 360} degrees`));
  const restore = snapshot(el,
    ['role', 'tabindex', 'aria-label', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext', 'data-spinning', 'data-dragging'],
    ['rotate', 'touch-action']);

  let current = angle;
  let velocity = 0;
  let anim = null; // the settling spring, or a keyboard glide
  let frame = 0; // the coast
  let keyed = false;
  let goal = 0;
  let pointerId = null;
  let lastPointer = null;
  let lastIndex = step ? Math.round(current / step) : 0;
  let lastTick = 0;
  let direction = 1;
  const samples = [];

  const render = (a, v = 0) => {
    current = a;
    velocity = v;
    el.style.rotate = `${a.toFixed(2)}deg`;
    const index = step ? Math.round(a / step) : 0;
    if (index !== lastIndex) {
      lastIndex = index;
      // One tick per detent, capped: a fast spin should purr, not rattle.
      if (now() - lastTick >= 1000 / tickRate) {
        lastTick = now();
        feedback.play('selection');
      }
    }
    onSpin(a, v);
  };
  // Assistive technology hears where it came to rest, not every frame on the way.
  const announce = () => {
    const a = ((current % 360) + 360) % 360;
    el.setAttribute('aria-valuenow', String(Math.round(a) % 360));
    el.setAttribute('aria-valuetext', describe(a));
  };
  const halt = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    anim?.stop();
    anim = null;
    keyed = false;
    delete el.dataset.spinning;
  };
  const rest = () => {
    halt();
    velocity = 0;
    announce();
    onRest(current);
  };
  // The last stretch: a spring to the place the coast was heading (the nearest detent to it).
  const settle = (v) => {
    anim = glide({ from: current, to: toDetent(current + restAngle(v, friction)), velocity: v, spring: step ? SEAT : STOP, onUpdate: render, onComplete: rest });
  };
  const coast = (v0) => {
    const a0 = current;
    const t0 = now();
    el.dataset.spinning = '';
    const tick = () => {
      const t = (now() - t0) / 1000;
      const v = coastVelocity(v0, friction, t);
      render(a0 + coastAngle(v0, friction, t), v); // closed form: the frame rate cannot change the spin
      if (Math.abs(restAngle(v, friction)) <= tail) {
        frame = 0;
        settle(v);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const release = (v) => {
    halt();
    const speed = prefersReducedMotion() ? 0 : clamp(v, -maxVelocity, maxVelocity);
    if (speed) direction = Math.sign(speed);
    if (Math.abs(restAngle(speed, friction)) > tail) coast(speed);
    else settle(speed);
  };

  const centre = () => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const pointerAngle = (e, cx, cy) => (Math.hypot(e.clientX - cx, e.clientY - cy) < DEAD_ZONE ? null : angleAt(e.clientX, e.clientY, cx, cy));
  const down = (e) => {
    if (pointerId !== null || !primaryButton(e)) return;
    halt(); // a tap or a grab stops it at once
    velocity = 0;
    pointerId = e.pointerId;
    lastPointer = pointerAngle(e, ...centre());
    samples.length = 0;
    samples.push([e.clientX, e.clientY, e.timeStamp]);
    el.setPointerCapture?.(e.pointerId);
    el.dataset.dragging = '';
  };
  const move = (e) => {
    if (e.pointerId !== pointerId) return;
    const [cx, cy] = centre();
    const a = pointerAngle(e, cx, cy);
    if (a === null) return;
    samples.push([e.clientX, e.clientY, e.timeStamp]);
    while (samples.length > 2 && e.timeStamp - samples[0][2] > 100) samples.shift();
    if (lastPointer !== null) render(current + angleDelta(lastPointer, a), angularVelocity(samples, cx, cy));
    lastPointer = a;
  };
  const up = (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    delete el.dataset.dragging;
    // A hand that paused before lifting meant to stop it, not to throw it.
    const stale = e.timeStamp - samples[samples.length - 1][2] > 60;
    release(stale ? 0 : angularVelocity(samples, ...centre()));
  };
  const key = (e) => {
    const turns = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    if (e.key in turns || e.key === 'Home') {
      e.preventDefault();
      // Held keys add up: each press moves the goal on, and the glide keeps its speed.
      const base = keyed ? goal : toDetent(current);
      const v = velocity;
      halt();
      if (e.key !== 'Home') direction = turns[e.key];
      keyed = true;
      goal = e.key === 'Home' ? Math.round(current / 360) * 360 : base + direction * keyStep;
      anim = glide({ from: current, to: goal, velocity: v, spring: SPRINGS.swift, onUpdate: render, onComplete: rest });
    } else if (e.key === ' ') {
      e.preventDefault();
      if (e.repeat) return;
      const way = e.shiftKey ? -direction : direction;
      if (prefersReducedMotion()) {
        halt();
        render(toDetent(current + way * 90)); // no coast: a quarter turn, at once
        rest();
      } else release(velocity + way * impulse);
    } else if (e.key === 'Escape' && (frame || (anim && !anim.done))) {
      e.preventDefault();
      release(0);
    }
  };

  el.setAttribute('role', 'slider');
  el.setAttribute('tabindex', el.getAttribute('tabindex') ?? '0');
  el.setAttribute('aria-valuemin', '0');
  el.setAttribute('aria-valuemax', '359');
  if (label) el.setAttribute('aria-label', label);
  el.style.touchAction = 'none';
  el.style.rotate = `${current.toFixed(2)}deg`;
  announce();
  const off = listen(el, { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, keydown: key });

  return {
    get angle() { return current; },
    get velocity() { return velocity; },
    /** Push it, in degrees per second. */
    spin(v = impulse) { release(v); },
    stop() { release(0); },
    destroy() {
      halt();
      off();
      restore();
    },
  };
}

/* ── detentSlider ────────────────────────────────────────────────────────── */

/**
 * A slider with steps you can feel. The thumb follows the pointer 1:1, and within `capture`
 * (a fraction of a step) of each step it is drawn toward it, so the hand finds the steps
 * without looking. Each step ticks, the ends tick harder, and pulling past an end stretches
 * a little (up to `edge` px) and springs back.
 *
 *   detentSlider(el, { min: 0, max: 10, step: 1, value: 4, onChange: (v) => … })
 *
 * `el` is the track. It gets role "slider" and two custom properties to draw with:
 * `--value` (0…1, for the fill and the thumb) and `--overshoot` (px past an end, for the thumb).
 * `inset` is the space between each end of the element and the end of the thumb's travel.
 * Keyboard: arrows step, Page Up/Down move a tenth of the range, Home/End jump to the ends.
 */
export function detentSlider(el, {
  min = 0, max = 10, step = 1, value = min, capture = 0.3, strength = 0.6, inset = 0, edge = 40, label,
  format = (v) => String(v), onChange = () => {}, onCommit = () => {}, feedback = defaultFeedback,
} = {}) {
  const span = max - min;
  const rtl = getComputedStyle(el).direction === 'rtl';
  const restore = snapshot(el,
    ['role', 'tabindex', 'aria-label', 'aria-orientation', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext', 'data-dragging'],
    ['--value', '--overshoot', 'touch-action']);
  const fraction = (v) => (v - min) / span;
  let current = clamp(snapTo(value, step, min), min, max);
  let shown = fraction(current); // where the thumb is drawn, as a fraction; past 0…1 while stretched
  let anim = null;
  let pointerId = null;
  let grab = 0;

  const track = () => Math.max(1, el.getBoundingClientRect().width - inset * 2);
  const paint = (f) => {
    shown = f;
    const inside = clamp(f, 0, 1);
    el.style.setProperty('--value', inside.toFixed(4));
    el.style.setProperty('--overshoot', f === inside ? '0px' : `${((f - inside) * track() * (rtl ? -1 : 1)).toFixed(1)}px`);
  };
  const announce = () => {
    el.setAttribute('aria-valuenow', String(current));
    el.setAttribute('aria-valuetext', format(current));
  };
  const set = (next, tick = true) => {
    const snapped = clamp(snapTo(next, step, min), min, max);
    if (snapped === current) return false;
    const crossed = detentsCrossed(current, snapped, step, min);
    current = snapped;
    announce();
    if (tick && crossed) feedback.play(current === min || current === max ? 'rigid' : 'selection');
    onChange(current);
    return true;
  };
  const slideTo = (spring) => {
    anim?.stop();
    anim = glide({ from: shown, to: fraction(current), spring, restDelta: 0.0005, restSpeed: 0.005, onUpdate: paint });
  };
  const pointerFraction = (e) => {
    const r = el.getBoundingClientRect();
    return ((rtl ? r.right - e.clientX : e.clientX - r.left) - inset) / Math.max(1, r.width - inset * 2);
  };
  const follow = (f) => {
    const inside = clamp(f, 0, 1);
    const raw = min + inside * span;
    set(raw);
    // Inside the range: with the hand, leaning into the nearest step. Past an end: less and less.
    const drawn = fraction(attract(raw, step, capture * step, strength, min));
    const w = track();
    paint(drawn + (prefersReducedMotion() ? 0 : rubberband((f - inside) * w, edge) / w));
  };
  const down = (e) => {
    if (pointerId !== null || !primaryButton(e)) return;
    anim?.stop();
    pointerId = e.pointerId;
    const f = pointerFraction(e);
    // Keep hold of the thumb where it was touched; a press elsewhere on the track brings it to the pointer.
    grab = Math.abs(f - shown) * track() <= 22 ? f - shown : 0;
    el.setPointerCapture?.(e.pointerId);
    el.dataset.dragging = '';
    follow(f - grab);
  };
  const move = (e) => { if (e.pointerId === pointerId) follow(pointerFraction(e) - grab); };
  const up = (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    delete el.dataset.dragging;
    slideTo(SPRINGS.release); // seats in the step, or comes back from past the end
    onCommit(current);
  };
  const key = (e) => {
    const big = Math.max(step, snapTo(span / 10, step));
    const along = rtl ? -step : step;
    const moves = { ArrowRight: along, ArrowLeft: -along, ArrowUp: step, ArrowDown: -step, PageUp: big, PageDown: -big };
    let next = null;
    if (e.key in moves) next = current + moves[e.key];
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    if (next === null) return;
    e.preventDefault();
    if (set(next)) slideTo(SPRINGS.swift); // a key press pushed nothing, so nothing bounces
    onCommit(current);
  };

  el.setAttribute('role', 'slider');
  el.setAttribute('tabindex', el.getAttribute('tabindex') ?? '0');
  el.setAttribute('aria-orientation', 'horizontal');
  el.setAttribute('aria-valuemin', String(min));
  el.setAttribute('aria-valuemax', String(max));
  if (label) el.setAttribute('aria-label', label);
  el.style.touchAction = 'pan-y';
  paint(shown);
  announce();
  const off = listen(el, { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, keydown: key });

  return {
    get value() { return current; },
    set(v) {
      set(v, false);
      anim?.stop();
      paint(fraction(current));
    },
    destroy() {
      anim?.stop();
      off();
      restore();
    },
  };
}

/* ── elastic ─────────────────────────────────────────────────────────────── */

/**
 * Something on a tether. Pull it in any direction and it comes, less and less, never further
 * than `reach` px; let go and it springs home at the speed it was moving. Catch it on the way.
 *
 *   elastic(el, { threshold: 56, onTrigger: () => refresh(), onRelease: (distance, angle) => … })
 *
 * With a `threshold` (px the element itself has moved) it becomes pull-to-do: crossing the line
 * is felt as a haptic and sets `data-armed`; the action runs on release, never at the line, so
 * pulling back cancels. `onRelease(distance, angle, triggered)` always runs; the angle is in
 * degrees, 0 when pulled straight up, clockwise positive.
 * With `onTrigger` the element is also a button: a click, Enter or Space runs the same action
 * (called with 0, 0), so nobody has to drag (WCAG 2.5.7). `onMove(x, y)` reports every position,
 * for drawing the tether. Under reduced motion it follows the hand and returns without a spring.
 */
export function elastic(el, {
  reach = 160, resistance = 0.55, axis = 'both', threshold = 0, spring = SPRINGS.release, label,
  onMove = () => {}, onRelease = () => {}, onTrigger = null, feedback = defaultFeedback,
} = {}) {
  const native = NATIVE.test(el.tagName);
  const restore = snapshot(el, ['role', 'tabindex', 'aria-label', 'data-armed', 'data-pulling'], ['translate', 'touch-action']);
  const trackers = { x: new VelocityTracker(), y: new VelocityTracker() };
  const anims = { x: null, y: null };
  const pos = { x: 0, y: 0 };
  let pointerId = null;
  let origin = { x: 0, y: 0 };
  let armed = false;
  let pulled = false;
  let swallow = false;

  const place = () => {
    el.style.translate = `${pos.x.toFixed(1)}px ${pos.y.toFixed(1)}px`;
    onMove(pos.x, pos.y);
  };
  const arm = (on) => {
    if (on === armed) return;
    armed = on;
    flag(el, 'armed', on);
    feedback.play(on ? 'medium' : 'light'); // the line is felt in both directions
  };
  const home = (vx, vy) => {
    for (const [a, v] of [['x', vx], ['y', vy]]) {
      anims[a]?.stop();
      anims[a] = glide({ from: pos[a], to: 0, velocity: v, spring, onUpdate: (value) => { pos[a] = value; place(); } });
    }
  };
  const down = (e) => {
    if (pointerId !== null || !primaryButton(e)) return;
    pointerId = e.pointerId;
    anims.x?.stop(); // caught on the way home
    anims.y?.stop();
    // Work back to where the finger would have been, so picking it up mid-flight does not jump.
    const shown = Math.hypot(pos.x, pos.y);
    const k = shown > 0.5 ? unband(shown, reach, resistance) / shown : 0;
    origin = { x: e.clientX - pos.x * k, y: e.clientY - pos.y * k };
    pulled = false;
    trackers.x.reset();
    trackers.y.reset();
    el.setPointerCapture?.(e.pointerId);
    el.dataset.pulling = '';
  };
  const move = (e) => {
    if (e.pointerId !== pointerId) return;
    const dx = axis === 'y' ? 0 : e.clientX - origin.x;
    const dy = axis === 'x' ? 0 : e.clientY - origin.y;
    const raw = Math.hypot(dx, dy);
    if (raw > 4) pulled = true;
    const shown = rubberband(raw, reach, resistance);
    pos.x = raw ? (dx / raw) * shown : 0;
    pos.y = raw ? (dy / raw) * shown : 0;
    trackers.x.add(pos.x, e.timeStamp);
    trackers.y.add(pos.y, e.timeStamp);
    place();
    // A little hysteresis, so a hand resting on the line does not buzz.
    if (threshold > 0) arm(shown >= (armed ? threshold * 0.9 : threshold));
  };
  const up = (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    delete el.dataset.pulling;
    const distance = Math.hypot(pos.x, pos.y);
    const angle = angleAt(pos.x, pos.y, 0, 0);
    const triggered = armed && e.type === 'pointerup';
    armed = false;
    flag(el, 'armed', false);
    if (pulled) {
      swallow = true; // the click that ends a pull is not a press
      setTimeout(() => { swallow = false; }, 0);
    }
    home(trackers.x.velocity(e.timeStamp), trackers.y.velocity(e.timeStamp));
    onRelease(distance, angle, triggered);
    if (triggered) onTrigger?.(distance, angle);
  };
  const press = () => {
    feedback.play('medium');
    onTrigger(0, 0);
  };
  const click = (e) => {
    if (swallow) {
      e.preventDefault();
      e.stopPropagation();
    } else if (onTrigger) press();
  };
  const key = (e) => {
    if (native || !onTrigger || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    press();
  };

  if (onTrigger && !native) {
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
  }
  if (label) el.setAttribute('aria-label', label);
  el.style.touchAction = axis === 'x' ? 'pan-y' : axis === 'y' ? 'pan-x' : 'none';
  const off = listen(el, { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, keydown: key });
  const offClick = listen(el, { click }, true);

  return {
    get distance() { return Math.hypot(pos.x, pos.y); },
    destroy() {
      anims.x?.stop();
      anims.y?.stop();
      off();
      offClick();
      restore();
    },
  };
}

/* ── popGrid ─────────────────────────────────────────────────────────────── */

const POP = springFromBounce(0.35, 0.25); // small, and pushed by a finger: it may bounce

/**
 * A sheet of bubbles. Each is a real button with aria-pressed; pressing one pops it on the way
 * down. Slide a finger or the mouse across and every bubble it crosses changes once, to the
 * state the first one took (drag-painting). Along a quick run each pop sounds a semitone
 * higher (where sound is on) and gives a soft haptic. `reset()` brings them back in a short
 * stagger: about 30 ms apart, the whole sheet inside 300 ms.
 *
 *   const grid = popGrid(container, { count: 20, columns: 5, onChange: (popped, total) => … });
 *
 * It fills `container` with `count` buttons and sets `--columns` on it for a CSS grid. Style
 * `button[aria-pressed="true"]` as the popped state. The cells take `touch-action: none`, so a
 * touch that starts on one paints instead of scrolling: keep the sheet small.
 * Keyboard: one tab stop; arrows move between cells, Home/End along a row, Space or Enter toggles.
 */
export function popGrid(container, {
  count = 24, columns = 6, label = 'Bubble', runGapMs = 600, semitones = 1,
  onPop = () => {}, onChange = () => {}, feedback = defaultFeedback,
} = {}) {
  const restore = snapshot(container, ['role'], ['--columns']);
  const cells = Array.from({ length: count }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', `${label} ${i + 1}`);
    b.tabIndex = i === 0 ? 0 : -1;
    b.dataset.cell = String(i);
    b.style.touchAction = 'none';
    return b;
  });
  container.append(...cells);
  if (!container.hasAttribute('role')) container.setAttribute('role', 'group');
  container.style.setProperty('--columns', String(columns));

  const springs = new Map();
  const timers = [];
  let painting = null; // null with no pointer down; otherwise the state this stroke paints
  let pointerId = null;
  let pointerAt = -Infinity;
  let run = 0;
  let lastPop = -Infinity;

  const isPopped = (b) => b.getAttribute('aria-pressed') === 'true';
  const popped = () => cells.filter(isPopped).length;
  const cellOf = (node) => {
    const b = node?.closest?.('button[data-cell]');
    return b && container.contains(b) ? b : null;
  };
  const roam = (b) => { for (const c of cells) c.tabIndex = c === b ? 0 : -1; };
  const bounce = (b, from) => {
    if (prefersReducedMotion()) return; // the state changes; nothing travels
    springs.get(b)?.stop();
    springs.set(b, animate({
      from, to: 1, spring: POP, restDelta: 0.002, restSpeed: 0.02,
      onUpdate: (v) => { b.style.scale = v.toFixed(3); },
      onComplete: () => { b.style.scale = ''; },
    }));
  };
  const setCell = (b, on) => {
    if (isPopped(b) === on) return;
    b.setAttribute('aria-pressed', String(on));
    bounce(b, on ? 0.84 : 0.92);
    if (on) {
      run = now() - lastPop < runGapMs ? run + 1 : 0;
      lastPop = now();
      playPitched(feedback, 'soft', runPitch(run, semitones));
      onPop(cells.indexOf(b));
    } else feedback.play('selection');
    onChange(popped(), cells.length);
  };
  const down = (e) => {
    const b = cellOf(e.target);
    if (!b || painting !== null || !primaryButton(e)) return;
    pointerId = e.pointerId;
    pointerAt = now();
    painting = !isPopped(b);
    // A touch is captured by the cell it lands on; let go, so the cells it slides over can be found.
    try { b.releasePointerCapture(e.pointerId); } catch {}
    roam(b);
    setCell(b, painting);
  };
  const move = (e) => {
    if (painting === null || e.pointerId !== pointerId) return;
    const b = cellOf(document.elementFromPoint(e.clientX, e.clientY));
    if (b) setCell(b, painting);
  };
  const end = (e) => {
    if (e.pointerId !== pointerId) return;
    painting = null;
    pointerId = null;
    pointerAt = now();
  };
  // The pointer already answered on the way down. A click with no pointer behind it is the
  // keyboard or assistive technology, and toggles.
  const click = (e) => {
    const b = cellOf(e.target);
    if (!b || (e.detail !== 0 && now() - pointerAt < 800)) return;
    roam(b);
    setCell(b, !isPopped(b));
  };
  const key = (e) => {
    const i = cells.indexOf(cellOf(e.target));
    if (i < 0) return;
    const column = i % columns;
    const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -column, End: columns - 1 - column };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const j = e.key === 'End' ? Math.min(i + moves.End, cells.length - 1) : i + moves[e.key];
    if (j < 0 || j >= cells.length) return;
    roam(cells[j]);
    cells[j].focus();
  };
  const off = listen(container, { pointerdown: down, click, keydown: key });
  const offWindow = listen(window, { pointermove: move, pointerup: end, pointercancel: end });

  return {
    get popped() { return popped(); },
    /** Bring every popped bubble back, a few milliseconds apart. */
    reset() {
      const on = cells.filter(isPopped);
      if (!on.length) return;
      run = 0;
      feedback.play('soft'); // one for the sheet, not one each
      const gap = prefersReducedMotion() ? 0 : Math.min(30, 300 / on.length);
      on.forEach((b, i) => {
        timers.push(setTimeout(() => {
          b.setAttribute('aria-pressed', 'false');
          bounce(b, 0.9);
          if (i === on.length - 1) onChange(popped(), cells.length);
        }, i * gap));
      });
    },
    destroy() {
      timers.forEach(clearTimeout);
      for (const s of springs.values()) s.stop();
      off();
      offWindow();
      for (const b of cells) b.remove();
      restore();
    },
  };
}

/* ── swipeAction ─────────────────────────────────────────────────────────── */

/**
 * A list row that slides aside to uncover its actions. It follows the finger exactly up to the
 * width of the actions and stretches beyond; on release it opens or closes by where it was
 * going (`projectedProgress` against `commitAt`), so a short flick is enough. Pulled past
 * `fullAt` of the row's width it arms the primary action (a firmer haptic, `data-full` on the
 * row) and runs it on release. That line has to be reached by the hand: a flick alone never
 * triggers it, because the primary action is the consequential one.
 *
 *   const swipe = swipeAction(row, { onPrimary: () => archive(id) });
 *
 * `content` (default: the row's first child) is what slides; give it an opaque background.
 * `actions` (default: the last child) holds real buttons at the trailing edge, beneath it.
 * Never hide them with `inert`, `aria-hidden` or `display`: they are how a keyboard and
 * assistive technology reach the same actions, and the row opens when one takes focus.
 * For people who cannot drag (WCAG 2.5.7), give the row a visible button that calls `toggle()`.
 * The primary action is the button marked `data-primary`, or the last one.
 */
export function swipeAction(row, {
  content = row.firstElementChild, actions = row.lastElementChild, width, commitAt = 0.5, fullAt = 0.6, slop = 8,
  onPrimary, onOpenChange = () => {}, feedback = defaultFeedback,
} = {}) {
  const restoreRow = snapshot(row, ['data-open', 'data-full', 'data-swiping'], ['--swipe']);
  const restoreContent = snapshot(content, [], ['translate', 'touch-action']);
  const sign = getComputedStyle(row).direction === 'rtl' ? 1 : -1; // the way the content moves to uncover the actions
  const tracker = new VelocityTracker();
  const actionWidth = () => width ?? actions.offsetWidth;
  const rowWidth = () => row.getBoundingClientRect().width || 1;
  let d = 0; // px uncovered, as drawn
  let raw = 0; // px the finger has asked for
  let open = false;
  let armed = false;
  let anim = null;
  let pointerId = null;
  let dragging = false;
  let caught = false;
  let startX = 0;
  let startY = 0;
  let startRaw = 0;

  // 1:1 between closed and open; a rubber band outside that.
  const shape = (r, w = actionWidth()) => (r < 0 ? -rubberband(-r, rowWidth()) : r > w ? w + rubberband(r - w, rowWidth()) : r);
  const unshape = (v, w = actionWidth()) => (v < 0 ? -unband(-v, rowWidth()) : v > w ? w + unband(v - w, rowWidth()) : v);
  const place = (v) => {
    d = v;
    content.style.translate = `${(sign * v).toFixed(1)}px 0`;
    row.style.setProperty('--swipe', `${Math.max(0, v).toFixed(1)}px`);
  };
  const go = (target, velocity = 0, spring = SPRINGS.release) => {
    anim?.stop();
    anim = glide({ from: d, to: target, velocity, spring, onUpdate: place });
    if (target > 0 === open) return;
    open = target > 0;
    flag(row, 'open', open);
    onOpenChange(open);
  };
  const arm = (on) => {
    if (on === armed) return;
    armed = on;
    flag(row, 'full', on);
    feedback.play(on ? 'medium' : 'light');
  };
  const swallowClick = () => {
    const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    content.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => content.removeEventListener('click', swallow, { capture: true }), 0);
  };
  const down = (e) => {
    if (pointerId !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pointerId = e.pointerId;
    caught = !!anim && !anim.done;
    if (caught) anim.stop(); // caught mid-slide
    dragging = false;
    startX = e.clientX;
    startY = e.clientY;
    tracker.reset();
    tracker.add(e.clientX, e.timeStamp);
  };
  const move = (e) => {
    if (e.pointerId !== pointerId) return;
    if (!dragging) {
      const ax = Math.abs(e.clientX - startX);
      const ay = Math.abs(e.clientY - startY);
      if (ay > slop && ay > ax) { // a scroll, not a swipe: it is not ours
        pointerId = null;
        if (caught) go(open ? actionWidth() : 0);
        return;
      }
      if (ax < slop) return;
      dragging = true;
      startX = e.clientX; // re-base, so crossing the slop does not jump
      startRaw = unshape(d);
      try { content.setPointerCapture(pointerId); } catch {}
      row.dataset.swiping = '';
    }
    tracker.add(e.clientX, e.timeStamp);
    raw = startRaw + (e.clientX - startX) * sign;
    place(shape(raw));
    arm(raw >= fullAt * rowWidth());
  };
  const up = (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    if (!dragging) {
      // Caught and let go without moving: do not leave it stranded. A tap on an open row closes it.
      const tapped = e.type === 'pointerup' && open && !e.target.closest?.('button, a, input');
      if (tapped) swallowClick();
      if (tapped || caught) go(open && !tapped ? actionWidth() : 0, 0, SPRINGS.swift);
      return;
    }
    dragging = false;
    delete row.dataset.swiping;
    swallowClick();
    const velocity = tracker.velocity(e.timeStamp) * sign; // px/s, positive while opening
    const full = armed && e.type === 'pointerup';
    arm(false);
    if (full) {
      go(0, velocity);
      onPrimary ? onPrimary() : (actions.querySelector('[data-primary]') ?? [...actions.querySelectorAll('button')].pop())?.click();
      return;
    }
    const w = actionWidth();
    go(projectedProgress(raw, velocity, w) >= commitAt ? w : 0, velocity);
  };
  // Focus arriving on an action uncovers it; focus leaving the row covers it again. No bounce: nothing was thrown.
  const focusIn = () => { if (!open) go(actionWidth(), 0, SPRINGS.swift); };
  const focusOut = (e) => { if (open && !row.contains(e.relatedTarget)) go(0, 0, SPRINGS.swift); };

  content.style.touchAction = 'pan-y';
  const off = listen(content, { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up });
  const offFocus = listen(actions, { focusin: focusIn });
  const offBlur = listen(row, { focusout: focusOut });

  return {
    get isOpen() { return open; },
    open() { go(actionWidth(), 0, SPRINGS.swift); },
    close() { go(0, 0, SPRINGS.swift); },
    toggle() { go(open ? 0 : actionWidth(), 0, SPRINGS.swift); },
    destroy() {
      anim?.stop();
      off();
      offFocus();
      offBlur();
      restoreContent();
      restoreRow();
    },
  };
}

/* ── reorderable ─────────────────────────────────────────────────────────── */

const PART = springFromBounce(0.3, 0.1); // neighbours stepping aside

/**
 * A vertical list you can rearrange. The item under the pointer lifts (`data-lifted`: style it
 * with a 2–3% scale and a deeper shadow, above its neighbours), follows 1:1, and stretches
 * against the ends of the list. Each neighbour springs aside as the item's leading edge passes
 * its midpoint. On release the item settles into the gap (`data-dropping` while it lands), the
 * DOM is reordered, and `onReorder(from, to)` runs.
 *
 *   reorderable(list, { handle: '.grip', onReorder: (from, to) => save(arrayMove(order, from, to)) })
 *
 * `handle` is a selector for the part of each item that is grabbed and focused: prefer a real
 * <button> with a name ("Reorder Inbox"). Without it the whole item is the handle.
 * Keyboard, on the handle: Space or Enter lifts, the arrows move, Space or Enter drops, Escape
 * puts it back. Every step is announced through a live region added after the list.
 * Items are direct children of `list`, with an even gap. Call `refresh()` after adding items.
 */
export function reorderable(list, {
  handle = null, label = (item) => (item.getAttribute('aria-label') ?? item.textContent ?? '').trim(),
  onReorder = () => {}, feedback = defaultFeedback,
} = {}) {
  const live = document.createElement('div');
  live.setAttribute('aria-live', 'assertive');
  live.style.cssText = 'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  list.after(live);
  const say = (text) => { live.textContent = text; };
  const items = () => [...list.children];
  const itemOf = (node) => {
    let n = node;
    while (n && n.parentElement !== list) n = n.parentElement;
    return n;
  };
  const gripOf = (item) => (handle && item.querySelector(handle)) || item;
  const place = (el, y) => { el.style.translate = y ? `0 ${y.toFixed(1)}px` : ''; };
  const where = (item) => `position ${items().indexOf(item) + 1} of ${list.children.length}`;

  const restores = [];
  const prepare = () => {
    while (restores.length) restores.pop()();
    for (const item of items()) {
      const g = gripOf(item);
      restores.push(snapshot(item, ['data-lifted', 'data-dropping'], ['translate']), snapshot(g, ['tabindex', 'aria-roledescription'], ['touch-action']));
      if (!NATIVE.test(g.tagName) && !g.hasAttribute('tabindex')) g.setAttribute('tabindex', '0');
      if (g === item) g.setAttribute('aria-roledescription', 'sortable item');
      g.style.touchAction = 'none';
    }
  };

  let drag = null; // pointer: the item in the hand
  let settling = null; // pointer: the item on its way into place
  let held = null; // keyboard: the lifted item
  let busy = false; // the DOM is being reordered; a passing blur is not a drop
  const flips = [];

  const moveInDom = (item, to) => {
    const all = items();
    const from = all.indexOf(item);
    if (from === to) return;
    const focused = item.contains(document.activeElement) ? document.activeElement : null;
    busy = true;
    list.insertBefore(item, to > from ? all[to].nextSibling : all[to]);
    focused?.focus({ preventScroll: true });
    busy = false;
  };
  const part = (d) => {
    for (const n of d.others) {
      const target = shiftFor(n.index, d.from, d.to, d.span);
      if (target === n.target) continue;
      n.target = target;
      const was = n.anim ? n.anim.stop() : { velocity: 0 };
      n.anim = glide({ from: n.y, to: target, velocity: was.velocity, spring: PART, onUpdate: (v) => { n.y = v; place(n.el, v); } });
    }
  };
  // The transforms come off and the DOM takes the same arrangement, so nothing moves on screen.
  const finish = () => {
    if (!settling) return;
    const { item, from, to, others, anim } = settling;
    settling = null;
    anim?.stop();
    for (const n of others) {
      n.anim?.stop();
      place(n.el, 0);
    }
    place(item, 0);
    delete item.dataset.dropping;
    if (to === from) return;
    moveInDom(item, to);
    say(`${label(item)} moved to ${where(item)}.`);
    onReorder(from, to);
  };
  const letGo = (velocity, cancel = false) => {
    const d = drag;
    drag = null;
    if (cancel) {
      d.to = d.from;
      part(d);
    }
    delete d.item.dataset.lifted;
    d.item.dataset.dropping = '';
    feedback.play('soft');
    const s = { item: d.item, from: d.from, to: d.to, others: d.others, anim: null };
    settling = s;
    s.anim = glide({
      from: d.offset, to: landingOffset(d.from, d.to, d.sizes, d.gap), velocity, spring: SPRINGS.release,
      onUpdate: (v) => place(d.item, v), onComplete: finish,
    });
  };
  const down = (e) => {
    const item = itemOf(e.target);
    if (!item || drag || held || !primaryButton(e)) return;
    const g = gripOf(item);
    if (g !== item ? !g.contains(e.target) : !!e.target.closest('button, a, input, select, textarea')) return;
    finish(); // the last drop lands now: nothing makes the hand wait
    e.preventDefault(); // no text selection while dragging
    g.focus?.({ preventScroll: true });
    g.setPointerCapture?.(e.pointerId);
    const all = items();
    const rects = all.map((el) => el.getBoundingClientRect());
    const from = all.indexOf(item);
    const sizes = rects.map((r) => r.height);
    const gap = all.length > 1 ? Math.max(0, rects[1].top - rects[0].bottom) : 0;
    drag = {
      id: e.pointerId, item, from, to: from, sizes, gap, span: sizes[from] + gap, startY: e.clientY, offset: 0,
      min: rects[0].top - rects[from].top, max: rects[all.length - 1].bottom - rects[from].bottom,
      tracker: new VelocityTracker(),
      others: all.filter((el) => el !== item).map((el) => ({ el, index: all.indexOf(el), y: 0, target: 0, anim: null })),
    };
    item.dataset.lifted = '';
    feedback.play('light');
  };
  const move = (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    d.offset = rubberbandClamp(e.clientY - d.startY, d.min, d.max, d.span);
    place(d.item, d.offset);
    d.tracker.add(d.offset, e.timeStamp);
    const to = indexFromOffset(d.from, d.offset, d.sizes, d.gap);
    if (to === d.to) return;
    d.to = to;
    part(d);
    feedback.play('selection');
  };
  const up = (e) => {
    if (drag && e.pointerId === drag.id) letGo(drag.tracker.velocity(e.timeStamp), e.type === 'pointercancel');
  };

  // Keyboard moves reorder the DOM at once and slide the items from where they were (no bounce).
  const slide = (item, to) => {
    while (flips.length) {
      const f = flips.pop();
      f.anim.stop();
      place(f.el, 0);
    }
    const all = items();
    const before = all.map((el) => el.getBoundingClientRect().top);
    moveInDom(item, to);
    all.forEach((el, i) => {
      const delta = before[i] - el.getBoundingClientRect().top;
      if (delta) flips.push({ el, anim: glide({ from: delta, to: 0, spring: SPRINGS.swift, onUpdate: (v) => place(el, v) }) });
    });
  };
  const dropHeld = () => {
    const { item, from } = held;
    held = null;
    delete item.dataset.lifted;
    const to = items().indexOf(item);
    feedback.play('soft');
    say(`${label(item)} dropped, ${where(item)}.`);
    if (to !== from) onReorder(from, to);
  };
  const key = (e) => {
    if (drag) {
      if (e.key === 'Escape') {
        e.preventDefault();
        letGo(0, true);
      }
      return;
    }
    const item = itemOf(e.target);
    if (!item || gripOf(item) !== e.target) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (e.repeat) return;
      if (held) return dropHeld();
      finish();
      held = { item, from: items().indexOf(item) };
      item.dataset.lifted = '';
      feedback.play('light');
      say(`${label(item)} lifted, ${where(item)}. Arrow keys move it, Space drops it, Escape cancels.`);
    } else if (held && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const to = items().indexOf(item) + (e.key === 'ArrowDown' ? 1 : -1);
      if (to < 0 || to >= list.children.length) return;
      slide(item, to);
      feedback.play('selection');
      say(`${label(item)}, ${where(item)}.`);
    } else if (held && e.key === 'Escape') {
      e.preventDefault();
      slide(item, held.from);
      delete item.dataset.lifted;
      held = null;
      say(`Cancelled. ${label(item)} is back at ${where(item)}.`);
    }
  };
  // Tabbing away with an item lifted drops it where it is.
  const blur = (e) => { if (held && !busy && !held.item.contains(e.relatedTarget)) dropHeld(); };

  prepare();
  const off = listen(list, { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, keydown: key, focusout: blur });

  return {
    refresh: prepare,
    destroy() {
      if (drag) letGo(0, true);
      finish();
      if (held) delete held.item.dataset.lifted;
      held = null;
      for (const f of flips) {
        f.anim.stop();
        place(f.el, 0);
      }
      off();
      live.remove();
      while (restores.length) restores.pop()();
    },
  };
}
