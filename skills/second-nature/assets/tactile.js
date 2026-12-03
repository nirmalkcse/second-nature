/**
 * second-nature · tactile.js
 *
 * Controls people enjoy operating: the ones with detents, weight and a clean stop.
 * Built on physics.js and feedback.js. Zero other dependencies.
 *
 *   pressable(el)                       a press that sinks on the way down and springs back
 *   dial(el, { min, max, step })        a rotary knob with detents you can feel
 *   scrubber(el, { min, max, step })    drag left and right on a number to change it
 *   holdToConfirm(el, { onConfirm })    a consequential action that asks for a second of intent
 *   magnetic(el)                        a target that leans toward a nearby pointer
 *   tilt(el)                            a surface that turns to face the pointer, with a moving highlight
 *   secret(KONAMI, fn)                  a key sequence for an easter egg
 *
 * Every one of them:
 *   - works from the keyboard and announces itself to assistive technology
 *   - keeps working, without travel or overshoot, under prefers-reduced-motion
 *   - plays haptics and sound through feedback.js, so one switch silences them all
 *   - returns { destroy() } and leaves the element as it found it
 *
 * What makes a control satisfying is not decoration. It is: an answer on the way down,
 * 1:1 tracking while held, discrete steps you can count, and an ending that is unmistakable.
 * See references/delight.md.
 */

import { animate, SPRINGS, prefersReducedMotion, rubberbandClamp } from './physics.js';
import { feedback as defaultFeedback } from './feedback.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const finePointer = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ── Pure helpers (no DOM; tested in tests/tactile.test.mjs) ─────────────── */

/** Snap a value to the nearest step, measured from `origin`. Avoids 0.30000000000000004. */
export function snapTo(value, step, origin = 0) {
  if (!step) return value;
  const n = Math.round((value - origin) / step);
  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 2);
  return Number((origin + n * step).toFixed(decimals));
}

/** How many detents lie between two values. Drives one tick per step, however fast the hand moves. */
export function detentsCrossed(previous, next, step, origin = 0) {
  if (!step) return 0;
  return Math.abs(Math.round((next - origin) / step) - Math.round((previous - origin) / step));
}

/** The angle in degrees of a point around a centre, 0 at twelve o'clock, clockwise positive, −180…180. */
export function angleAt(x, y, cx, cy) {
  return (Math.atan2(x - cx, cy - y) * 180) / Math.PI;
}

/** The shortest signed turn from one angle to another, so crossing ±180° does not jump. */
export function angleDelta(from, to) {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

/**
 * A matcher for a sequence of keys. Feed it each key; it returns true on the key that
 * completes the sequence. A wrong key restarts it (and may itself be the first key).
 */
export function sequenceMatcher(sequence) {
  let i = 0;
  const norm = (k) => (k.length === 1 ? k.toLowerCase() : k);
  return (key) => {
    const k = norm(key);
    if (k === norm(sequence[i])) i += 1;
    else i = k === norm(sequence[0]) ? 1 : 0;
    if (i === sequence.length) {
      i = 0;
      return true;
    }
    return false;
  };
}

export const KONAMI = Object.freeze([
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a',
]);

/* ── pressable ───────────────────────────────────────────────────────────── */

/**
 * The basic unit of feeling. Down: scale to `depth` in about 100 ms. Up: spring back.
 * The answer comes on the press, not on the click, so the control feels held.
 * Prefer CSS :active where it is enough; use this when you need the spring on release,
 * or a press that follows the finger off the element and cancels.
 */
export function pressable(el, { depth = 0.97, feedback = defaultFeedback, haptic = null } = {}) {
  let anim = null;
  let scale = 1;
  const apply = (v) => {
    scale = v;
    el.style.scale = String(v);
  };
  const to = (target, spring) => {
    const from = anim ? anim.stop() : { value: scale, velocity: 0 };
    anim = animate({ from: from.value, to: target, velocity: from.velocity, spring, onUpdate: apply });
  };
  const down = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (haptic) feedback.play(haptic);
    to(prefersReducedMotion() ? 1 : depth, SPRINGS.micro);
  };
  const up = () => to(1, SPRINGS.release);
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointerleave', up);
  el.addEventListener('pointercancel', up);
  return {
    destroy() {
      anim?.stop();
      el.style.scale = '';
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointerleave', up);
      el.removeEventListener('pointercancel', up);
    },
  };
}

/* ── dial ────────────────────────────────────────────────────────────────── */

/**
 * A rotary knob. Drag around it; it turns with the hand and ticks at each detent.
 *
 *   dial(el, { min: 0, max: 10, step: 1, value: 3, onChange: v => … })
 *
 * `el` is the knob itself: it is rotated with CSS `rotate`, so draw a pointer mark on it.
 * `sweep` is how many degrees the whole range covers (270 is a volume knob; 360·n for multi-turn).
 * Turning past either end rubber-bands and springs back, so the limit is felt, not just hit.
 * Keyboard: arrows step, Page Up/Down step by ten, Home/End jump to the ends.
 */
export function dial(el, {
  min = 0, max = 100, step = 1, value = min, sweep = 270, label,
  onChange = () => {}, onCommit = () => {}, format = (v) => String(v), feedback = defaultFeedback,
} = {}) {
  const perUnit = sweep / (max - min);
  const start = -sweep / 2;
  let current = clamp(snapTo(value, step, min), min, max);
  let raw = current; // unsnapped, may exceed the range while dragging
  let anim = null;
  let lastAngle = 0;
  let dragging = false;

  const render = (v) => {
    el.style.rotate = `${start + (v - min) * perUnit}deg`;
  };
  const announce = () => {
    el.setAttribute('aria-valuenow', String(current));
    el.setAttribute('aria-valuetext', format(current));
  };
  const set = (next, { tick = true, commit = false } = {}) => {
    const snapped = clamp(snapTo(next, step, min), min, max);
    if (snapped !== current) {
      const n = detentsCrossed(current, snapped, step, min);
      current = snapped;
      announce();
      // One tick per detent crossed, capped: a fast spin should purr, not machine-gun.
      if (tick) for (let i = 0; i < Math.min(n, 3); i++) feedback.play(current === min || current === max ? 'rigid' : 'selection');
      onChange(current);
    }
    if (commit) onCommit(current);
  };

  el.setAttribute('role', 'slider');
  el.setAttribute('tabindex', el.getAttribute('tabindex') ?? '0');
  el.setAttribute('aria-valuemin', String(min));
  el.setAttribute('aria-valuemax', String(max));
  if (label) el.setAttribute('aria-label', label);
  el.style.touchAction = 'none';
  render(current);
  announce();

  const centre = () => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const down = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    anim?.stop();
    dragging = true;
    raw = current;
    lastAngle = angleAt(e.clientX, e.clientY, ...centre());
    el.setPointerCapture?.(e.pointerId);
    el.dataset.dragging = '';
  };
  const move = (e) => {
    if (!dragging) return;
    const a = angleAt(e.clientX, e.clientY, ...centre());
    raw += angleDelta(lastAngle, a) / perUnit;
    lastAngle = a;
    // The knob follows the hand exactly between detents and resists past the ends.
    render(rubberbandClamp(raw, min, max, (max - min) * 0.5));
    set(raw);
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    delete el.dataset.dragging;
    const from = rubberbandClamp(raw, min, max, (max - min) * 0.5);
    // Settle into the detent. A little bounce, because the hand supplied the energy.
    anim = animate({ from, to: current, spring: SPRINGS.release, onUpdate: render });
    onCommit(current);
  };
  const key = (e) => {
    const big = Math.max(step, (max - min) / 10);
    const moves = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big };
    let next = null;
    if (e.key in moves) next = current + moves[e.key];
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    if (next === null) return;
    e.preventDefault();
    set(next, { commit: true });
    anim?.stop();
    anim = animate({ from: parseFloat(el.style.rotate) / perUnit - start / perUnit + min || current, to: current, spring: SPRINGS.swift, onUpdate: render });
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', key);

  return {
    get value() { return current; },
    set(v) { set(v, { tick: false }); render(current); },
    destroy() {
      anim?.stop();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', key);
    },
  };
}

/* ── scrubber ────────────────────────────────────────────────────────────── */

/**
 * A number you can drag. Press on the value and pull sideways: it changes with the hand,
 * one tick per step. Hold Shift for ten times the step, Alt for a tenth.
 * A plain click (no movement) is left alone, so the element can still be an editable field.
 *
 *   scrubber(el, { min: 0, max: 100, step: 1, value: 20, pixelsPerStep: 6, onChange })
 *
 * The element's text is the value unless you pass `render`. Use tabular figures on it
 * (font-variant-numeric: tabular-nums) or the layout will twitch as digits change width.
 */
export function scrubber(el, {
  min = -Infinity, max = Infinity, step = 1, value = 0, pixelsPerStep = 6, slop = 3, label,
  format = (v) => String(v), render = (v) => { el.textContent = format(v); },
  onChange = () => {}, onCommit = () => {}, feedback = defaultFeedback,
} = {}) {
  let current = clamp(value, min, max);
  let startX = 0;
  let startValue = current;
  let active = false;
  let moved = false;

  const set = (next, tick = true) => {
    const v = clamp(snapTo(next, step), min, max);
    if (v === current) return;
    if (tick) feedback.play(v === min || v === max ? 'rigid' : 'selection');
    current = v;
    el.setAttribute('aria-valuenow', String(v));
    el.setAttribute('aria-valuetext', format(v));
    render(v);
    onChange(v);
  };

  el.setAttribute('role', 'spinbutton');
  el.setAttribute('tabindex', el.getAttribute('tabindex') ?? '0');
  if (Number.isFinite(min)) el.setAttribute('aria-valuemin', String(min));
  if (Number.isFinite(max)) el.setAttribute('aria-valuemax', String(max));
  if (label) el.setAttribute('aria-label', label);
  el.setAttribute('aria-valuenow', String(current));
  el.style.touchAction = 'pan-y';
  el.style.cursor = 'ew-resize';
  render(current);

  const down = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    active = true;
    moved = false;
    startX = e.clientX;
    startValue = current;
    el.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!active) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < slop) return;
    if (!moved) {
      moved = true;
      startX = e.clientX - Math.sign(dx) * slop; // no jump when the slop is crossed
      el.dataset.scrubbing = '';
    }
    const scale = e.shiftKey ? 10 : e.altKey ? 0.1 : 1;
    set(startValue + ((e.clientX - startX) / pixelsPerStep) * step * scale);
  };
  const up = (e) => {
    if (!active) return;
    active = false;
    delete el.dataset.scrubbing;
    if (moved) {
      onCommit(current);
      // The pointer-up that ends a scrub must not also count as a click.
      const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      el.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0);
    }
    el.releasePointerCapture?.(e.pointerId);
  };
  const key = (e) => {
    const scale = e.shiftKey ? 10 : e.altKey ? 0.1 : 1;
    const moves = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: step * 10, PageDown: -step * 10 };
    if (e.key in moves) {
      e.preventDefault();
      set(current + moves[e.key] * scale);
      onCommit(current);
    } else if (e.key === 'Home' && Number.isFinite(min)) {
      e.preventDefault(); set(min); onCommit(current);
    } else if (e.key === 'End' && Number.isFinite(max)) {
      e.preventDefault(); set(max); onCommit(current);
    }
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', key);

  return {
    get value() { return current; },
    set(v) { set(v, false); },
    destroy() {
      el.style.cursor = '';
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', key);
    },
  };
}

/* ── holdToConfirm ───────────────────────────────────────────────────────── */

/**
 * For the action that cannot be undone. The person holds; a fill advances at a constant
 * rate (linear, because it represents time itself); letting go early springs it back to
 * nothing; completing it lands with a heavier haptic. It replaces "Are you sure?" with
 * one deliberate, cancellable gesture.
 *
 *   holdToConfirm(button, { duration: 900, onConfirm })
 *
 * Progress is exposed as the custom property --hold (0…1) on the element: draw the fill
 * with it (`scale: var(--hold) 1`, a conic-gradient, a stroke-dashoffset).
 * Keyboard: hold Space or Enter. A quick press does nothing and the hint says why:
 * supply `onHint` to show "Hold to delete".
 */
export function holdToConfirm(el, {
  duration = 900, onConfirm = () => {}, onHint = () => {}, onProgress = () => {}, feedback = defaultFeedback,
} = {}) {
  let startedAt = 0;
  let frame = 0;
  let holding = false;
  let anim = null;
  let progress = 0;
  let ticks = 0;

  const paint = (p) => {
    progress = p;
    el.style.setProperty('--hold', p.toFixed(4));
    onProgress(p);
  };
  const tick = () => {
    if (!holding) return;
    const p = clamp((performance.now() - startedAt) / duration, 0, 1);
    paint(p);
    // A quickening pulse: three ticks on the way, so progress is felt as well as seen.
    const due = Math.floor(p * 4);
    if (due > ticks && due < 4) { ticks = due; feedback.play('light'); }
    if (p >= 1) {
      holding = false;
      delete el.dataset.holding;
      el.dataset.confirmed = '';
      feedback.play('success');
      onConfirm();
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  const begin = () => {
    if (holding || el.disabled) return;
    anim?.stop();
    delete el.dataset.confirmed;
    holding = true;
    ticks = 0;
    startedAt = performance.now() - progress * duration;
    el.dataset.holding = '';
    frame = requestAnimationFrame(tick);
  };
  const cancel = () => {
    if (!holding) return;
    holding = false;
    cancelAnimationFrame(frame);
    delete el.dataset.holding;
    if (progress < 0.25) onHint();
    anim = animate({ from: progress, to: 0, spring: SPRINGS.swift, restDelta: 0.002, restSpeed: 0.01, onUpdate: paint });
  };
  const keyDown = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(); } };
  const keyUp = (e) => { if (e.key === ' ' || e.key === 'Enter') cancel(); };
  const block = (e) => e.preventDefault(); // long-press must not open a context menu on touch

  paint(0);
  el.addEventListener('pointerdown', begin);
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointerleave', cancel);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('keydown', keyDown);
  el.addEventListener('keyup', keyUp);
  el.addEventListener('blur', cancel);
  el.addEventListener('contextmenu', block);

  return {
    reset() { anim?.stop(); delete el.dataset.confirmed; paint(0); },
    destroy() {
      cancelAnimationFrame(frame);
      anim?.stop();
      el.style.removeProperty('--hold');
      el.removeEventListener('pointerdown', begin);
      el.removeEventListener('pointerup', cancel);
      el.removeEventListener('pointerleave', cancel);
      el.removeEventListener('pointercancel', cancel);
      el.removeEventListener('keydown', keyDown);
      el.removeEventListener('keyup', keyUp);
      el.removeEventListener('blur', cancel);
      el.removeEventListener('contextmenu', block);
    },
  };
}

/* ── magnetic ────────────────────────────────────────────────────────────── */

/**
 * The element leans toward a pointer that comes near, and springs home when it leaves.
 * It makes a target easier to hit (it meets the hand part-way) and gives the cursor
 * something to play with. Pointer devices only; it does nothing on touch or under
 * reduced motion. Keep `strength` low: past about 0.35 the target runs away from clicks.
 *
 *   magnetic(button, { strength: 0.25, radius: 90 })
 */
export function magnetic(el, { strength = 0.25, radius = 90, spring = SPRINGS.release } = {}) {
  if (!finePointer() || prefersReducedMotion()) return { destroy() {} };
  let x = 0;
  let y = 0;
  let ax = null;
  let ay = null;
  const apply = () => { el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`; };
  const home = () => {
    ax?.stop(); ay?.stop();
    ax = animate({ from: x, to: 0, spring, onUpdate: (v) => { x = v; apply(); } });
    ay = animate({ from: y, to: 0, spring, onUpdate: (v) => { y = v; apply(); } });
  };
  let near = false;
  const move = (e) => {
    const r = el.getBoundingClientRect();
    // Measure from where the element rests, not where it has been pulled to.
    const cx = r.left + r.width / 2 - x;
    const cy = r.top + r.height / 2 - y;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const reach = Math.max(r.width, r.height) / 2 + radius;
    const d = Math.hypot(dx, dy);
    if (d < reach) {
      near = true;
      ax?.stop(); ay?.stop();
      const pull = strength * (1 - d / reach) ** 0.6;
      x = dx * pull;
      y = dy * pull;
      apply();
    } else if (near) {
      near = false;
      home();
    }
  };
  window.addEventListener('pointermove', move, { passive: true });
  return {
    destroy() {
      window.removeEventListener('pointermove', move);
      ax?.stop(); ay?.stop();
      el.style.translate = '';
    },
  };
}

/* ── tilt ────────────────────────────────────────────────────────────────── */

/**
 * A card that turns a few degrees to face the pointer, with a highlight that moves
 * across it as a real glossy surface would. For one hero object, not for a grid of them.
 * Exposes --tilt-x and --tilt-y (0…1 across the element) for a highlight gradient:
 *   background: radial-gradient(circle at calc(var(--tilt-x) * 100%) calc(var(--tilt-y) * 100%), #fff3, transparent 60%);
 * Pointer devices only. The parent needs `perspective: 800px` (or so).
 */
export function tilt(el, { max = 8, spring = SPRINGS.smooth } = {}) {
  if (!finePointer() || prefersReducedMotion()) return { destroy() {} };
  let rx = 0;
  let ry = 0;
  let ax = null;
  let ay = null;
  const apply = () => { el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`; };
  const go = (tx, ty) => {
    const fx = ax ? ax.stop() : { value: rx, velocity: 0 };
    const fy = ay ? ay.stop() : { value: ry, velocity: 0 };
    ax = animate({ from: fx.value, to: tx, velocity: fx.velocity, spring, onUpdate: (v) => { rx = v; apply(); } });
    ay = animate({ from: fy.value, to: ty, velocity: fy.velocity, spring, onUpdate: (v) => { ry = v; apply(); } });
  };
  const move = (e) => {
    const r = el.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / r.width, 0, 1);
    const py = clamp((e.clientY - r.top) / r.height, 0, 1);
    el.style.setProperty('--tilt-x', px.toFixed(3));
    el.style.setProperty('--tilt-y', py.toFixed(3));
    go((0.5 - py) * 2 * max, (px - 0.5) * 2 * max);
  };
  const leave = () => go(0, 0);
  el.addEventListener('pointermove', move, { passive: true });
  el.addEventListener('pointerleave', leave);
  return {
    destroy() {
      ax?.stop(); ay?.stop();
      el.style.transform = '';
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    },
  };
}

/* ── secret ──────────────────────────────────────────────────────────────── */

/**
 * Run something when a key sequence is typed. For easter eggs: a reward for the curious
 * that nobody needs and nobody is blocked by. Ignores keys typed into fields.
 * Load whatever the egg shows inside `fn` (a dynamic import), so it costs nothing until found.
 *
 *   secret(KONAMI, () => import('./confetti.js').then(m => m.fire()))
 */
export function secret(sequence, fn, { target = typeof window !== 'undefined' ? window : null } = {}) {
  if (!target) return { destroy() {} };
  const match = sequenceMatcher(sequence);
  const onKey = (e) => {
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (match(e.key)) fn(e);
  };
  target.addEventListener('keydown', onKey);
  return { destroy() { target.removeEventListener('keydown', onKey); } };
}
