/**
 * second-nature · craft.js
 *
 * Things you handle: glideHighlight, ruler, depthCarousel, plush, halftone, weightField, avatarFan,
 * safeTriangle, liftDrag. Styled by craft.css; needs physics.js and feedback.js. Each returns
 * { destroy() }. Reduced motion keeps the result and drops the travel.
 *
 * Performance: under 14 KB gzipped with comments. Layout is read when a gesture starts or a size
 * changes, never in a frame loop. One loop per piece; it stops at rest and off-screen.
 * Frames write transform, opacity, clip-path and custom properties; halftone also paints its
 * canvas, and weightField the weight of letters in fixed boxes.
 */

import { springAt, SPRINGS, springFromBounce, prefersReducedMotion, rubberbandClamp, project, VelocityTracker } from './physics.js';
import { feedback as defaultFeedback } from './feedback.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mod = (v, n) => ((v % n) + n) % n;
const TAU = Math.PI * 2;

/** The nearest step to `value`, counted from `min`. */
export function detent(value, { min = 0, max = Infinity, step = 1 } = {}) {
  return Number((min + clamp(Math.round((value - min) / step), 0, Math.floor((max - min) / step + 1e-9)) * step).toFixed(6));
}

/**
 * Lands a throw exactly on a stop and still feels like a free glide: a critically damped spring
 * released at v, a distance d away, is pure decay when its frequency is v / d. Too slow or
 * backwards: `fallback`.
 */
export function landingSpring(distance, velocity, fallback = SPRINGS.swift) {
  if (distance * velocity <= 0) return fallback;
  const duration = (TAU * distance) / velocity;
  return duration > 2.2 ? fallback : springFromBounce(Math.max(duration, 0.25), 0);
}

/** Is p inside the triangle a, b, c? Points are [x, y], in any winding. */
export function inTriangle(p, a, b, c) {
  const side = (o, q) => (q[0] - o[0]) * (p[1] - o[1]) - (q[1] - o[1]) * (p[0] - o[0]);
  const s = [side(a, b), side(b, c), side(c, a)];
  return s.every((v) => v >= 0) || s.every((v) => v <= 0);
}

/**
 * A card `offset` places from the front. `x` is in card widths and shrinks geometrically, as equal
 * steps into the distance do.
 */
export function depthTransform(offset) {
  const a = Math.abs(offset);
  return {
    x: Math.sign(offset) * 1.55 * (1 - 0.6 ** a),
    scale: 1 / (1 + 0.16 * a),
    dim: 1 - 0.62 ** a,
    opacity: clamp(3.4 - a, 0, 1),
    z: 100 - Math.round(a * 10),
  };
}

/** The radius of a dot that covers `coverage` (0 to 1) of a square cell. */
export const dotRadius = (coverage, cell) => cell * Math.sqrt(clamp(coverage, 0, 1) / Math.PI) * (coverage > 0.7 ? 1 + (coverage - 0.7) * 0.75 : 1);

/** Falls smoothly from 1 at the centre to 0 at `radius`. */
export function falloff(distance, radius) {
  const t = clamp(1 - distance / radius, 0, 1);
  return t * t * (3 - 2 * t);
}

const now = () => performance.now();
const node = (name, cls, parent) => {
  const el = document.createElement(name);
  el.className = cls;
  parent?.append(el);
  return el;
};
const directionOf = (el) => (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
const hides = (el) => el.setAttribute('aria-hidden', 'true');

/** addEventListener with one off switch. Passive unless told otherwise. */
function listeners() {
  const abort = new AbortController();
  const on = (el, names, fn, options) => {
    for (const name of names.split(' ')) el.addEventListener(name, fn, { passive: true, ...options, signal: abort.signal });
  };
  on.off = () => abort.abort();
  return on;
}

/** Remember attributes; returns the undo. */
function snapshot(el, attributes = []) {
  const saved = ['class', 'style', ...attributes].map((name) => [name, el.getAttribute(name)]);
  return () => saved.forEach(([name, value]) => (value === null ? el.removeAttribute(name) : el.setAttribute(name, value)));
}

function onResize(fn, ...els) {
  const observer = new ResizeObserver(fn);
  els.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

/** Several springs, one loop. Reduced motion and leaving the screen both mean: be there now. */
function springs(el, start, spring, write, rest = 0.05) {
  const values = [...start];
  const state = values.map((v) => ({ to: v, from: v, v0: 0, t0: 0, velocity: 0, spring, still: true }));
  let frame = 0;
  let visible = true;
  const tick = () => {
    frame = 0;
    const t = now();
    state.forEach((s, i) => {
      if (s.still) return;
      const at = visible ? springAt((t - s.t0) / 1000, { from: s.from, to: s.to, velocity: s.v0, spring: s.spring }) : { value: s.to, velocity: 0 };
      s.velocity = at.velocity;
      s.still = Math.abs(at.value - s.to) <= rest && Math.abs(at.velocity) <= rest * 30;
      values[i] = s.still ? s.to : at.value;
    });
    write(values);
    if (state.some((s) => !s.still)) frame ||= requestAnimationFrame(tick);
    else api.onRest?.();
  };
  const seen = new IntersectionObserver((entries) => (visible = entries.at(-1).isIntersecting));
  seen.observe(el);
  const api = {
    values,
    onRest: null,
    get moving() {
      return frame !== 0;
    },
    target: (i) => state[i].to,
    to(i, to, { velocity, spring: other } = {}) {
      const s = state[i];
      if (s.still && values[i] === to && !velocity) return;
      Object.assign(s, { from: values[i], to, v0: velocity ?? (s.still ? 0 : s.velocity), t0: now(), spring: other ?? spring, still: false });
      if (prefersReducedMotion()) api.set(i, to);
      else frame ||= requestAnimationFrame(tick);
    },
    set(i, value) {
      values[i] = value;
      Object.assign(state[i], { to: value, still: true });
      frame ||= requestAnimationFrame(tick);
    },
    destroy() {
      cancelAnimationFrame(frame);
      frame = 0;
      seen.disconnect();
    },
  };
  return api;
}

/** A sideways drag: slop, capture, one finger, release velocity, no stray click. */
function grab(el, on, { down, start, move, end, tap }) {
  const tracker = new VelocityTracker();
  let id = null;
  let origin = 0;
  let live = false;
  let swallow = false;
  on(el, 'pointerdown', (e) => {
    if (id !== null || e.button > 0) return;
    id = e.pointerId;
    origin = e.clientX;
    live = false;
    tracker.reset();
    tracker.add(origin, e.timeStamp);
    down?.(e);
  });
  on(el, 'pointermove', (e) => {
    if (e.pointerId !== id) return;
    if (!live) {
      if (Math.abs(e.clientX - origin) < 4) return;
      live = true;
      origin = e.clientX;
      el.setPointerCapture(id);
      start?.(e);
    }
    tracker.add(e.clientX, e.timeStamp);
    move(e.clientX - origin);
  });
  on(el, 'pointerup pointercancel', (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (!live) return tap?.(e);
    live = false;
    swallow = true;
    setTimeout(() => (swallow = false));
    end(e.type === 'pointercancel' ? 0 : tracker.velocity(e.timeStamp));
  });
  on(el, 'click', (e) => {
    if (!swallow) return;
    e.preventDefault();
    e.stopPropagation();
  }, { capture: true, passive: false });
  on(el, 'dragstart', (e) => e.preventDefault(), { passive: false });
}

/** A clone for show only. */
function ghost(el) {
  const copy = el.cloneNode(true);
  [copy, ...copy.querySelectorAll('[id],[name]')].forEach((n) => ['id', 'name'].forEach((a) => n.removeAttribute(a)));
  copy.inert = true;
  return copy;
}

const luma = (data, i) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];

/** A canvas for reading pixels back. */
const scratch = (width, height) => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });

/** Text for the ear, and a copy for the eye that can be taken apart. */
function facade(el, text) {
  const spoken = node('span', 'sn-c-sr');
  spoken.textContent = text;
  const face = node('span', 'sn-c-face');
  face.dir = 'auto'; // text order, not page order
  hides(face);
  el.replaceChildren(spoken, face);
  return face;
}

/** A field appears where the pointer is, then trails it. */
function chase(move, x, y) {
  if (move.values[2] < 0.02) {
    move.set(0, x);
    move.set(1, y);
  }
  move.to(0, x);
  move.to(1, y);
  move.to(2, 1);
}

const CURRENT = '[aria-current]:not([aria-current=false]),[aria-selected=true],[aria-checked=true],[aria-pressed=true],[aria-expanded=true]';

/**
 * One highlight for a row of items. It travels to what is pointed at or focused, and rests on the
 * one whose ARIA state says it is current.
 *
 *   glideHighlight(nav)
 *   glideHighlight(segments, { follow: 'current', ink: true })
 *
 * The leading edge runs ahead of the trailing one, which stretches it with speed. ink: true copies
 * the labels, so a letter turns to --sn-c-glide-ink exactly where the edge crosses it.
 */
export function glideHighlight(container, { items = ':scope > *', follow = 'pointer', ink = false } = {}) {
  const on = listeners();
  container.classList.add('sn-c-glide');
  let layer = null;
  let boxes = new Map();
  let target = null;
  let pointed = null;
  let shown = false;
  const all = () => [...container.querySelectorAll(items)].filter((el) => el !== layer);
  const itemOf = (from) => all().find((el) => el.contains(from));
  const resting = () => all().find((el) => el.matches(CURRENT) || el.querySelector(CURRENT));

  const build = () => {
    layer?.remove();
    layer = ink ? ghost(container) : node('span', '');
    layer.classList.remove('sn-c-glide');
    layer.classList.add('sn-c-glide-layer');
    layer.style.cssText = `opacity:${shown ? 1 : 0}`;
    hides(layer);
    container.append(layer);
  };
  const move = springs(container, [0, 0, 0, 0], SPRINGS.swift, (v) => {
    layer.style.clipPath = `inset(${v.map((n) => `${n.toFixed(2)}px`).join(' ')} round var(--sn-c-glide-radius))`;
  });
  const go = (el, jump) => {
    const box = boxes.get(el);
    if (el === target && !jump) return;
    target = el;
    if (!box) {
      shown = false;
      layer.style.opacity = 0;
      return;
    }
    box.forEach((v, i) => {
      if (jump || !shown) move.set(i, v);
      else move.to(i, v, { spring: v < move.values[i] ? springFromBounce(0.26, 0) : springFromBounce(0.42, 0) });
    });
    shown = true;
    layer.style.opacity = 1;
  };
  const settle = (jump) => go((follow === 'pointer' && pointed) || resting(), jump);
  const measure = () => {
    const c = container.getBoundingClientRect();
    boxes = new Map(all().map((el) => {
      const r = el.getBoundingClientRect();
      return [el, [r.top - c.top, c.right - r.right, c.bottom - r.bottom, r.left - c.left].map((v, i) => v - container[i % 2 ? 'clientLeft' : 'clientTop'])];
    }));
    settle(true);
  };

  if (follow === 'pointer') {
    on(container, 'pointerover', (e) => {
      if (e.pointerType === 'touch' || container.hasAttribute('data-sn-safe')) return;
      const el = itemOf(e.target);
      if (!el) return;
      pointed = el;
      settle();
    });
    on(container, 'focusin', (e) => {
      if (!e.target.matches(':focus-visible')) return;
      pointed = itemOf(e.target) ?? null;
      settle();
    });
    on(container, 'pointerleave focusout', () => {
      pointed = null;
      settle();
    });
  }
  build();
  const watch = new MutationObserver((records) => {
    if (records.every((r) => layer.contains(r.target))) return;
    if (records.some((r) => r.attributeName === 'aria-expanded')) pointed = null;
    settle();
  });
  watch.observe(container, { attributes: true, subtree: true, attributeFilter: ['aria-current', 'aria-selected', 'aria-checked', 'aria-pressed', 'aria-expanded'] });
  measure();
  const still = onResize(measure, container, ...all());
  return {
    /** After the items change. */
    refresh() {
      build();
      measure();
    },
    destroy() {
      still();
      watch.disconnect();
      on.off();
      move.destroy();
      layer.remove();
      container.classList.remove('sn-c-glide');
    },
  };
}

/**
 * Pick a value by sliding a graduated scale under a fixed hairline.
 *
 *   ruler(el, { min: 0, max: 29, step: 1, major: 7, ticks: 4, value: 3, label: 'Night' })
 *
 * step: detents. ticks: marks per step. major: units between labels. pitch: px between marks.
 * format(value): labels and spoken value. onSlide(raw) follows the scale, onInput(value) fires at
 * each detent, onChange(value) at rest. The scale moves behind a still, bell-shaped window, so a
 * frame costs a few transforms at any length.
 */
export function ruler(el, {
  min = 0, max = 100, step = 1, ticks = 1, major = step * 10, page = major, pitch = 10, value = min, label = null,
  format = String, onSlide = () => {}, onInput = () => {}, onChange = () => {}, feedback = defaultFeedback,
} = {}) {
  const on = listeners();
  const attrs = { role: 'slider', 'aria-valuemin': min, 'aria-valuemax': max, ...(label && { 'aria-label': label }) };
  const undo = snapshot(el, [...Object.keys(attrs), 'tabindex', 'aria-valuenow', 'aria-valuetext']);
  const before = [...el.childNodes];
  const scale = (pitch * ticks) / step; // px per unit
  let shown = detent(value, { min, max, step });
  let settled = shown;
  let half = 0;
  let sign = 1;
  let start = 0;
  let labels = [];

  el.classList.add('sn-c-ruler');
  el.replaceChildren();
  const minor = node('span', 'sn-c-ruler-minor', el);
  const tall = node('span', 'sn-c-ruler-major', el);
  const bands = [[minor, pitch], [tall, major * scale]].map(([window, tile]) => {
    const band = node('span', 'sn-c-ruler-band', window);
    const strip = node('span', 'sn-c-ruler-strip', band);
    strip.style.backgroundSize = `${tile}px 100%`;
    strip.style.setProperty('--sn-c-tile', `${tile}px`);
    return { band, strip, tile };
  });
  const words = node('span', 'sn-c-ruler-labels', el);
  node('span', 'sn-c-ruler-hair', el);
  [...el.children].forEach(hides);
  for (const name in attrs) el.setAttribute(name, attrs[name]);
  if (!el.hasAttribute('tabindex')) el.tabIndex = 0;

  const say = (v) => {
    el.setAttribute('aria-valuenow', v);
    el.setAttribute('aria-valuetext', format(v));
  };
  const move = springs(el, [shown], SPRINGS.swift, ([v]) => {
    const zero = half - sign * (v - min) * scale; // where `min` is, in px from the left
    const end = zero + sign * (max - min) * scale;
    const from = Math.max(0, Math.min(zero, end));
    const to = Math.max(0, half * 2 - Math.max(zero, end) - 1);
    for (const { band, strip, tile } of bands) {
      strip.style.transform = `translate3d(${(mod(zero, tile) - tile).toFixed(2)}px,0,0)`;
      band.style.clipPath = from || to ? `inset(0 ${to.toFixed(2)}px 0 ${from.toFixed(2)}px)` : '';
    }
    words.style.transform = `translate3d(${zero.toFixed(2)}px,0,0)`;
    const gap = major * scale;
    const first = Math.floor((v - min) / major - half / gap);
    for (let i = 0; i < labels.length; i++) {
      const k = first + mod(i - first, labels.length);
      if (labels[i].at === k) continue;
      labels[i].at = k;
      const at = min + k * major;
      const real = k >= 0 && at <= max + 1e-9;
      labels[i].el.textContent = real ? format(detent(at, { min, step: major })) : '';
      labels[i].el.style.transform = `translate3d(${sign * k * gap}px,0,0) translateX(-50%)`;
    }
    onSlide(clamp(v, min, max));
    const next = detent(v, { min, max, step });
    if (next !== shown) {
      shown = next;
      say(next);
      feedback.play('selection');
      onInput(next);
    }
  }, 0.02 / scale);
  move.onRest = () => {
    if (held || shown === settled) return;
    settled = shown;
    onChange(shown);
  };
  let held = false;

  const measure = () => {
    half = Math.round(el.clientWidth / 2);
    sign = directionOf(el);
    for (const [window, foot, sigma] of [[minor, 0.3, 74], [tall, 0.56, 96]]) {
      const points = Array.from({ length: 41 }, (_, i) => {
        const x = (i / 20 - 1) * 260;
        const tallness = foot + (1 - foot) * Math.exp(-((x / sigma) ** 2) / 2);
        return `${(half + x).toFixed(1)}px ${((1 - tallness) * 100).toFixed(2)}%`;
      });
      const low = `${((1 - foot) * 100).toFixed(2)}%`;
      window.style.clipPath = `polygon(0 100%,0 ${low},${points.join(',')},100% ${low},100% 100%)`;
    }
    const need = Math.ceil((half * 2) / (major * scale)) + 2;
    while (labels.length < need) labels.push({ el: node('span', 'sn-c-ruler-label', words), at: null });
    while (labels.length > need) labels.pop().el.remove();
    labels.forEach((l) => (l.at = null));
    move.set(0, move.values[0]);
  };
  const glide = (to, options) => move.to(0, detent(to, { min, max, step }), options);

  grab(el, on, {
    down: () => {
      held = true;
      if (move.moving) move.set(0, move.values[0]);
    },
    start: () => {
      start = move.values[0];
      el.dataset.held = '';
    },
    move: (dx) => move.set(0, rubberbandClamp(start - (sign * dx) / scale, min, max, (half * 2) / scale)),
    end: (velocity) => {
      held = false;
      delete el.dataset.held;
      const v = clamp(-sign * velocity, -5200, 5200) / scale;
      const at = move.values[0];
      const wish = at + project(v, 0.9965);
      const to = detent(wish, { min, max, step });
      const past = wish < min || wish > max;
      glide(to, { velocity: v, spring: past ? springFromBounce(0.55, 0.12) : landingSpring(to - at, v) });
    },
    tap: (e) => {
      held = false;
      const x = e.clientX - el.getBoundingClientRect().left - half;
      glide(move.values[0] + (e.type === 'pointerup' && Math.abs(x) > pitch ? (sign * x) / scale : 0), { spring: SPRINGS.smooth });
    },
  });
  on(el, 'keydown', (e) => {
    const now = move.target(0);
    const by = { ArrowRight: sign * step, ArrowLeft: -sign * step, ArrowUp: step, ArrowDown: -step, PageUp: page, PageDown: -page }[e.key];
    const to = by !== undefined ? now + by : { Home: min, End: max }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    glide(to);
  }, { passive: false });

  say(shown);
  measure();
  const still = onResize(measure, el);
  return {
    get value() {
      return shown;
    },
    set: (v, { jump = false } = {}) => (jump ? move.set(0, detent(v, { min, max, step })) : glide(v, { spring: SPRINGS.smooth })),
    destroy() {
      still();
      on.off();
      move.destroy();
      el.replaceChildren(...before);
      undo();
    },
  };
}

/**
 * A front card with its neighbours receding. Drag, flick, use the arrow keys, or press a card at
 * the back. The children are the cards; all but the front are inert.
 *
 *   depthCarousel(el, { label: 'Lunar seas', prev, next, onChange: (i) => … })
 */
export function depthCarousel(el, { index = 0, label = null, prev = null, next = null, onChange = () => {}, feedback = defaultFeedback } = {}) {
  const on = listeners();
  const cards = [...el.children];
  const undo = [el, ...cards].map((n) => snapshot(n, ['role', 'aria-label', 'aria-roledescription', 'tabindex']));
  const last = cards.length - 1;
  let width = 1;
  let sign = 1;
  let front = clamp(index, 0, last);
  let start = front;

  el.classList.add('sn-c-depth');
  el.setAttribute('role', 'group');
  el.setAttribute('aria-roledescription', 'carousel');
  if (label) el.setAttribute('aria-label', label);
  if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
  cards.forEach((card, i) => {
    card.classList.add('sn-c-depth-card');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'slide');
    if (!card.hasAttribute('aria-label')) card.setAttribute('aria-label', `${i + 1} / ${cards.length}`);
  });
  const spoken = node('span', 'sn-c-sr');
  spoken.setAttribute('aria-live', 'polite');
  el.after(spoken);

  const render = ([p]) => {
    cards.forEach((card, i) => {
      const t = depthTransform(i - p);
      card.style.transform = `translate3d(${(t.x * width * sign).toFixed(2)}px,0,0) scale(${t.scale.toFixed(4)})`;
      card.style.setProperty('--sn-c-dim', t.dim.toFixed(3));
      card.style.opacity = t.opacity;
      card.style.zIndex = t.z;
      card.style.visibility = t.opacity ? '' : 'hidden';
    });
  };
  const move = springs(el, [front], SPRINGS.smooth, render, 0.0006);
  const settle = (to, options) => {
    to = clamp(to, 0, last);
    if (to !== front) {
      front = to;
      feedback.play('selection');
      onChange(to, cards[to]);
    }
    cards.forEach((card, i) => {
      card.inert = i !== to;
      card.toggleAttribute('data-front', i === to);
    });
    if (prev) prev.disabled = to === 0;
    if (next) next.disabled = to === last;
    move.to(0, to, options);
  };
  const go = (to) => {
    settle(to);
    spoken.textContent = cards[front].getAttribute('aria-label');
  };
  const measure = () => {
    width = cards[0]?.offsetWidth || 1;
    sign = directionOf(el);
    render(move.values);
  };

  grab(el, on, {
    down: () => move.set(0, move.values[0]),
    start: () => {
      start = move.values[0];
      el.dataset.held = '';
    },
    move: (dx) => move.set(0, rubberbandClamp(start - (sign * dx) / (width * 0.8), 0, last, 1)),
    end: (velocity) => {
      delete el.dataset.held;
      const v = clamp((-sign * velocity) / (width * 0.8), -9, 9);
      const at = move.values[0];
      const to = clamp(Math.round(at + clamp(project(v) * 0.5, -2, 2)), 0, last);
      settle(to, { velocity: v, spring: at < 0 || at > last ? SPRINGS.release : landingSpring(to - at, v, SPRINGS.release) });
    },
    tap: (e) => {
      // Cards at the back are inert, so the press arrives here.
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left - box.width / 2;
      const hit = cards
        .map((_, i) => ({ i, ...depthTransform(i - front) }))
        .filter((t) => t.opacity > 0.5 && Math.abs(x - t.x * width * sign) < (width * t.scale) / 2)
        .sort((a, b) => b.z - a.z)[0];
      settle(hit?.i ?? Math.round(move.values[0]));
    },
  });
  on(el, 'keydown', (e) => {
    const to = { ArrowRight: front + sign, ArrowLeft: front - sign, Home: 0, End: last }[e.key];
    if (to === undefined || e.target.closest('input, select, textarea')) return;
    e.preventDefault();
    if (cards[front].contains(document.activeElement)) el.focus({ preventScroll: true });
    go(to);
  }, { passive: false });
  if (prev) on(prev, 'click', () => go(front - 1));
  if (next) on(next, 'click', () => go(front + 1));

  measure();
  settle(front);
  const still = onResize(measure, el, cards[0]);
  return {
    get index() {
      return front;
    },
    go,
    destroy() {
      still();
      on.off();
      move.destroy();
      spoken.remove();
      cards.forEach((card) => (card.inert = false));
      undo.forEach((fn) => fn());
    },
  };
}

/**
 * A soft surface that dents under the finger, follows it and springs back.
 */
export function plush(el, { feedback = defaultFeedback } = {}) {
  const on = listeners();
  const undo = snapshot(el);
  el.classList.add('sn-c-plush');
  const dent = node('span', 'sn-c-plush-dent', el);
  hides(dent);
  let box = null;
  const move = springs(el, [0, 0, 0], springFromBounce(0.45, 0.32), ([x, y, p]) => {
    const lean = (part) => `${(part * p * 5).toFixed(2)}deg`;
    const look = { x: `${x.toFixed(1)}px`, y: `${y.toFixed(1)}px`, press: p.toFixed(3), 'lean-x': lean(x / box.width - 0.5), 'lean-y': lean(0.5 - y / box.height) };
    for (const name in look) el.style.setProperty(`--sn-c-${name}`, look[name]);
  }, 0.002);
  const press = (x, y) => {
    move.set(0, x);
    move.set(1, y);
    move.to(2, 1, { spring: SPRINGS.micro });
    feedback.play('soft');
  };
  const place = (e) => [clamp(e.clientX - box.left, 0, box.width), clamp(e.clientY - box.top, 0, box.height)];
  const release = () => box && move.to(2, 0);
  let id = null;
  on(el, 'pointerdown', (e) => {
    if (e.button > 0) return;
    id = e.pointerId;
    box = el.getBoundingClientRect();
    press(...place(e));
  });
  on(el, 'pointermove', (e) => {
    if (e.pointerId !== id) return;
    place(e).forEach((v, i) => move.set(i, v));
  });
  on(window, 'pointerup pointercancel', (e) => {
    if (e.pointerId !== id) return;
    id = null;
    release();
  });
  on(el, 'keydown', (e) => {
    if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return;
    box = el.getBoundingClientRect();
    press(box.width / 2, box.height / 2);
  });
  on(el, 'keyup blur', release);
  return {
    destroy() {
      on.off();
      move.destroy();
      dent.remove();
      undo();
    },
  };
}

/**
 * A picture as dots whose size carries the tone, on a grid turned 45°, as printers do.
 *
 *   halftone(img)
 *   halftone(canvas, { source: (u, v) => light, cell: 7 })
 *
 * source: an image, a canvas, or a function of position (0 to 1) that returns light (0 to 1) or
 * null for no dot. Dark ink dots the shadows, light ink the lights, so dark mode is never a
 * negative. Near the pointer only dots within `radius` are redrawn; update({ source }) is cheap
 * enough for a drag. An image keeps its alt text; name a canvas yourself.
 */
export function halftone(target, options = {}) {
  const o = { source: null, cell: 8, ink: null, swell: 0.55, radius: 90, ...options };
  const on = listeners();
  const isImage = target.tagName === 'IMG';
  const canvas = isImage ? document.createElement('canvas') : target;
  const undo = snapshot(target);
  canvas.className = `${target.className} sn-c-halftone`;
  if (isImage) {
    target.after(canvas);
    target.classList.add('sn-c-sr');
    hides(canvas);
    o.source ??= target;
  }
  const ctx = canvas.getContext('2d');
  const pixel = scratch(1, 1);
  let width = 0;
  let height = 0;
  let ratio = 1;
  let ink = '#000';
  let light = false;
  let cols = 0;
  let rows = 0;
  let radii = new Float32Array(0);
  let last = null;

  const reader = () => {
    if (typeof o.source === 'function') return o.source;
    const w = o.source.naturalWidth || o.source.width;
    const h = o.source.naturalHeight || o.source.height;
    if (!w || !h) return () => null;
    const s = scratch(cols, rows);
    const fit = Math.max(width / w, height / h);
    const [sw, sh] = [width / fit, height / fit];
    s.drawImage(o.source, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, cols, rows);
    const { data } = s.getImageData(0, 0, cols, rows);
    return (u, v) => {
      const i = (Math.floor(v * rows) * cols + Math.floor(u * cols)) * 4;
      return data[i + 3] < 8 ? null : luma(data, i) / 255;
    };
  };
  const paint = (box, [px, py, strength]) => {
    const step = o.cell / Math.SQRT2;
    const [x0, y0, x1, y1] = box.map((v, i) => clamp(Math.round(v), 0, i % 2 ? height : width));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
    ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let r = Math.max(0, Math.floor(y0 / step) - 2); r < Math.min(rows, y1 / step + 2); r++) {
      for (let c = Math.max(0, Math.floor(x0 / step) - 2); c < Math.min(cols, x1 / step + 2); c++) {
        if ((r + c) % 2) continue;
        let size = radii[r * cols + c];
        if (size < 0.22) continue;
        const [x, y] = [(c + 0.5) * step, (r + 0.5) * step];
        if (strength) size *= 1 + o.swell * strength * falloff(Math.hypot(x - px, y - py), o.radius);
        ctx.moveTo(x + size, y);
        ctx.arc(x, y, size, 0, TAU);
      }
    }
    ctx.fill();
    ctx.restore();
  };
  const sample = () => {
    const light_ = reader();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r + c) % 2) continue;
        const tone = light_((c + 0.5) / cols, (r + 0.5) / rows);
        radii[r * cols + c] = tone === null ? 0 : dotRadius(light ? tone : 1 - tone, o.cell);
      }
    }
  };
  const move = springs(canvas, [0, 0, 0], springFromBounce(0.35, 0), (v) => {
    const [x, y, strength] = v;
    const reach = o.radius + o.cell * 2;
    const box = [x - reach, y - reach, x + reach, y + reach];
    paint(last ? box.map((b, i) => Math[i < 2 ? 'min' : 'max'](b, last[i])) : box, v);
    last = strength > 0.001 ? box : null;
  }, 0.004);
  const draw = () => {
    if (!width || !o.source) return;
    sample();
    paint([0, 0, width, height], move.values);
  };
  const tone = (colors) => {
    for (const color of ['#888', ...colors]) {
      pixel.fillStyle = color;
      pixel.fillRect(0, 0, 1, 1);
    }
    return luma(pixel.getImageData(0, 0, 1, 1).data, 0);
  };
  const dress = () => {
    ink = o.ink ?? getComputedStyle(canvas).color;
    // Red is light on black and dark on white.
    const under = [];
    for (let el = canvas; el; el = el.parentElement) under.unshift(getComputedStyle(el).backgroundColor);
    light = tone([ink]) > tone(under);
    draw();
  };
  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const step = o.cell / Math.SQRT2;
    cols = Math.ceil(width / step);
    rows = Math.ceil(height / step);
    radii = new Float32Array(cols * rows);
    dress();
  };
  if (o.swell) {
    on(canvas, 'pointermove pointerdown', (e) => {
      if (prefersReducedMotion()) return;
      chase(move, e.offsetX, e.offsetY);
    });
    on(canvas, 'pointerleave pointercancel', () => move.to(2, 0));
  }
  if (isImage && !target.complete) on(target, 'load', measure);
  const still = onResize(measure, canvas);
  const themed = new MutationObserver(dress);
  themed.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
  on(matchMedia('(prefers-color-scheme: dark)'), 'change', dress);
  measure();
  return {
    canvas,
    update(next = {}) {
      const resized = next.cell && next.cell !== o.cell;
      Object.assign(o, next);
      if (resized) measure();
      else if (next.ink) dress();
      else draw();
    },
    destroy() {
      still();
      themed.disconnect();
      on.off();
      move.destroy();
      if (isImage) canvas.remove();
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
      undo();
    },
  };
}

/** A weight axis? Draw two close weights and compare their ink. */
function hasWeightAxis(style) {
  const ctx = scratch(220, 60);
  const inked = (weight) => {
    ctx.clearRect(0, 0, 220, 60);
    ctx.font = `${weight} 40px ${style.fontFamily}`;
    ctx.fillText('Hamburg', 4, 44);
    const data = ctx.getImageData(0, 0, 220, 60).data;
    let sum = 0;
    for (let i = 3; i < data.length; i += 4) sum += data[i];
    return sum;
  };
  return inked(430) !== inked(470);
}

/**
 * A headline whose letters gain weight near the pointer.
 *
 *   weightField(heading, { to: 720, radius: 190 })
 *
 * Letters sit in boxes of fixed width, so nothing reflows. Without a weight axis, on touch or under
 * reduced motion it does nothing. Installed variable fonts need an @font-face: see craft.css.
 */
export function weightField(el, { to = 700, radius = 180 } = {}) {
  const style = getComputedStyle(el);
  const base = Number(style.fontWeight) || 400;
  const on = listeners();
  const kept = [...el.childNodes];
  const letters = [];
  let face = null;
  let still = null;
  let gone = false;
  let width = 0;
  let rect = null;

  const begin = () => {
    if (gone || prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches || !hasWeightAxis(style)) return;
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    face = facade(el, text);
    el.classList.add('sn-c-field');
    text.split(' ').forEach((word, i) => {
      if (i) face.append(' ');
      const box = node('span', 'sn-c-word', face);
      for (const char of word) {
        const cell = node('span', 'sn-c-letter', box);
        cell.textContent = char;
        letters.push({ cell, weight: base });
      }
    });
    on(window, 'scroll', () => (rect = null));
    on(document, 'pointermove', follow);
    on(document.documentElement, 'pointerleave', () => move.to(2, 0));
    still = onResize(([entry]) => {
      if (Math.abs(entry.contentRect.width - width) < 1) return;
      width = entry.contentRect.width;
      measure();
    }, el);
  };

  const measure = () => {
    rect = null;
    letters.forEach(({ cell }) => (cell.style.cssText = ''));
    const wide = (weight) => {
      face.style.fontWeight = weight;
      return letters.map(({ cell }) => cell.getBoundingClientRect().width);
    };
    const heavy = wide(to);
    const light = wide('');
    const o = el.getBoundingClientRect();
    letters.forEach((l, i) => {
      const r = l.cell.getBoundingClientRect();
      Object.assign(l, { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, line: Math.round(r.top - o.top), width: light[i], extra: heavy[i] - light[i], weight: base });
    });
    letters.forEach((l) => (l.cell.style.width = `${l.width.toFixed(2)}px`));
  };
  const move = springs(el, [0, 0, 0], springFromBounce(0.32, 0), ([x, y, strength]) => {
    let push = 0;
    let line = null;
    for (const l of letters) {
      if (l.line !== line) push = 0;
      line = l.line;
      const near = strength * falloff(Math.hypot(l.x - x, (l.y - y) * 1.15), radius);
      const weight = Math.round((base + (to - base) * near) / 4) * 4;
      const more = l.extra * near;
      if (weight !== l.weight) {
        l.weight = weight;
        l.cell.style.fontWeight = weight === base ? '' : weight;
      }
      const shift = push + more / 2;
      l.cell.style.transform = shift > 0.02 ? `translateX(${shift.toFixed(2)}px)` : '';
      push += more;
    }
  }, 0.004);

  const follow = (e) => {
    if (e.pointerType === 'touch') return;
    rect ??= el.getBoundingClientRect();
    const [x, y] = [e.clientX - rect.left, e.clientY - rect.top];
    const inside = x > -radius && y > -radius && x < rect.width + radius && y < rect.height + radius;
    if (!inside) return move.to(2, 0);
    chase(move, x, y);
  };
  // The axis can only be seen once the font itself is here.
  document.fonts.load(`${base} 40px ${style.fontFamily}`).then(begin, begin);
  return {
    get active() {
      return !!face;
    },
    destroy() {
      gone = true;
      move.destroy();
      on.off();
      if (!face) return;
      still();
      el.classList.remove('sn-c-field');
      el.replaceChildren(...kept);
    },
  };
}

/**
 * Overlapped avatars that spread, the pointed one lifted and named. The children are buttons or
 * links with an aria-label: one tab stop, then arrow keys. On touch the first tap only opens.
 */
export function avatarFan(group, { gap = 6, lift = 8, grow = 0.14 } = {}) {
  const on = listeners();
  const items = [...group.children];
  const undo = [group, ...items].map((el) => snapshot(el, ['tabindex', 'role']));
  const names = items.map((el) => (el.getAttribute('aria-label') ?? el.textContent).trim());
  group.classList.add('sn-c-fan');
  if (!group.hasAttribute('role')) group.setAttribute('role', 'group');
  const tag = node('span', 'sn-c-fan-name', group);
  hides(tag);

  let rest = [];
  let far = [];
  let width = 0;
  let sign = 1;
  let open = false;
  let current = -1;
  let timer = 0;

  const n = items.length;
  const move = springs(group, Array(n * 2 + 2).fill(0), SPRINGS.snappy, (v) => {
    items.forEach((el, i) => {
      el.style.transform = `translate3d(${v[i].toFixed(2)}px,${(-lift * v[n + i]).toFixed(2)}px,0) scale(${(1 + grow * v[n + i]).toFixed(4)})`;
    });
    tag.style.transform = `translate3d(${v[n * 2].toFixed(2)}px,0,0) translateX(-50%)`;
    tag.style.opacity = clamp(v[n * 2 + 1], 0, 1).toFixed(3);
  }, 0.004);

  const measure = () => {
    sign = directionOf(group);
    width = items[0]?.offsetWidth ?? 0;
    rest = items.map((el) => el.offsetLeft);
    const parent = group.parentElement.getBoundingClientRect();
    const first = group.getBoundingClientRect().left + rest[0];
    const room = sign > 0 ? parent.right - first : first + width - parent.left;
    const pitch = clamp((room - width) / Math.max(1, n - 1), 0, width + gap);
    far = rest.map((x, i) => rest[0] + sign * i * pitch - x);
    group.style.setProperty('--sn-c-fan-reach', `${pitch * (n - 1) + width}px`);
  };
  const arrange = () => {
    items.forEach((el, i) => {
      const lean = open && current >= 0 && i !== current ? Math.sign(i - current) * sign * width * grow * 0.5 : 0;
      move.to(i, open ? far[i] + lean : 0);
      move.to(n + i, open && i === current ? 1 : 0, { spring: SPRINGS.swift });
      el.style.zIndex = i === current ? n + 1 : i + 1;
    });
    if (current >= 0) {
      const x = rest[current] + far[current] + width / 2;
      tag.textContent = names[current];
      if (move.values[n * 2 + 1] < 0.05) move.set(n * 2, x);
      else move.to(n * 2, x, { spring: SPRINGS.swift });
    }
    move.to(n * 2 + 1, open && current >= 0 ? 1 : 0, { spring: SPRINGS.swift });
    group.toggleAttribute('data-open', open);
  };
  const point = (i) => {
    if (open && i === current) return;
    open = true;
    current = i;
    arrange();
  };
  const close = () => {
    open = false;
    current = -1;
    arrange();
  };
  // By place: the avatars move under the pointer, their places do not.
  const at = (e) => {
    const x = e.clientX - group.getBoundingClientRect().left - width / 2;
    const away = rest.map((r, i) => Math.abs(r + (open ? far[i] : 0) - x));
    return away.indexOf(Math.min(...away));
  };

  on(group, 'pointerenter pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    clearTimeout(timer);
    point(at(e));
  });
  on(group, 'pointerleave', (e) => {
    if (e.pointerType === 'touch') return;
    timer = setTimeout(() => {
      const i = items.findIndex((el) => el.matches(':focus-visible'));
      i < 0 ? close() : point(i);
    }, 90);
  });
  let opening = false;
  on(group, 'pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    opening = !open;
    point(at(e));
  });
  on(group, 'click', (e) => {
    if (!opening) return;
    opening = false;
    e.preventDefault();
    e.stopPropagation();
  }, { capture: true, passive: false });
  on(document, 'pointerdown', (e) => {
    if (open && e.pointerType === 'touch' && !group.contains(e.target)) close();
  });
  on(group, 'focusin', (e) => {
    const i = items.indexOf(e.target.closest('.sn-c-fan > *'));
    if (i < 0) return;
    items.forEach((el, k) => (el.tabIndex = k === i ? 0 : -1));
    if (e.target.matches(':focus-visible')) point(i);
  });
  on(group, 'focusout', (e) => {
    if (!group.contains(e.relatedTarget) && !group.matches(':hover')) close();
  });
  on(group, 'keydown', (e) => {
    const i = items.indexOf(document.activeElement);
    const to = { ArrowRight: i + sign, ArrowLeft: i - sign, Home: 0, End: n - 1 }[e.key];
    if (e.key === 'Escape') close();
    if (to === undefined || i < 0) return;
    e.preventDefault();
    items[clamp(to, 0, n - 1)].focus();
  }, { passive: false });
  items.forEach((el, i) => (el.tabIndex = i ? -1 : 0));
  measure();
  const still = onResize(() => {
    measure();
    arrange();
  }, group.parentElement);
  arrange();

  return {
    close,
    destroy() {
      clearTimeout(timer);
      still();
      on.off();
      move.destroy();
      tag.remove();
      undo.forEach((fn) => fn());
    },
  };
}

/**
 * Submenus that forgive a pointer cutting the corner: rows it crosses on the way stay quiet.
 *
 *   <div role="menu"> <button role="menuitem" aria-haspopup="menu">Seas</button>
 *                     <div role="menu" class="sn-c-submenu">…</div> … </div>
 *
 * A submenu follows its row or is named by aria-controls, and shows while data-open is set. Keys
 * work as in any menu.
 */
export function safeTriangle(menu, { patience = 240 } = {}) {
  const on = listeners();
  const own = (scope) => [...scope.querySelectorAll('[role^=menuitem]')].filter((el) => el.closest('[role=menu]') === scope);
  const subOf = (item) => {
    if (!item?.hasAttribute('aria-haspopup')) return null;
    const next = item.nextElementSibling;
    return document.getElementById(item.getAttribute('aria-controls')) ?? (next?.matches('[role=menu]') ? next : null);
  };
  let open = null;
  let apex = null;
  let edge = null;
  let timer = 0;

  const show = (item) => {
    calm();
    if (item === open) return;
    if (open) {
      open.setAttribute('aria-expanded', 'false');
      subOf(open)?.removeAttribute('data-open');
    }
    const sub = subOf(item);
    open = sub ? item : null;
    edge = null;
    if (!sub) return;
    sub.dataset.open = '';
    item.setAttribute('aria-expanded', 'true');
    const s = sub.getBoundingClientRect();
    const i = item.getBoundingClientRect();
    const x = s.left + s.width / 2 > i.left + i.width / 2 ? s.left : s.right;
    edge = [[x, s.top - 8], [x, s.bottom + 8]];
  };
  const calm = () => {
    clearTimeout(timer);
    menu.removeAttribute('data-sn-safe');
  };
  own(menu).forEach((item) => subOf(item) && item.setAttribute('aria-expanded', 'false'));

  on(menu, 'pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const at = [e.clientX, e.clientY];
    if (open && subOf(open)?.contains(e.target)) return calm();
    const item = own(menu).find((el) => el.contains(e.target));
    if (!item || item === open || !open) {
      apex = at;
      if (item) show(item);
      return;
    }
    if (edge && apex && inTriangle(at, apex, ...edge)) {
      menu.dataset.snSafe = '';
      clearTimeout(timer);
      timer = setTimeout(() => show(item), patience);
      return;
    }
    apex = at;
    show(item);
  });
  on(menu, 'pointerleave', (e) => {
    if (e.pointerType === 'touch') return;
    clearTimeout(timer);
    timer = setTimeout(() => !menu.contains(document.activeElement) && show(null), patience);
  });
  on(menu, 'pointerenter', () => clearTimeout(timer));
  on(menu, 'click', (e) => {
    const item = own(menu).find((el) => el.contains(e.target));
    if (item && subOf(item)) show(item);
  });
  on(menu, 'keydown', (e) => {
    const scope = document.activeElement?.closest('[role=menu]');
    if (!scope || !menu.contains(scope)) return;
    const list = own(scope);
    const i = list.indexOf(document.activeElement);
    const [inward, outward] = directionOf(menu) > 0 ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
    const nested = scope !== menu;
    let to = { ArrowDown: list[(i + 1) % list.length], ArrowUp: list[mod(i - 1, list.length)], Home: list[0], End: list.at(-1) }[e.key];
    if (!nested && (e.key === inward || e.key === 'Enter' || e.key === ' ') && subOf(list[i])) {
      show(list[i]);
      to = own(subOf(open))[0];
    } else if (nested && (e.key === outward || e.key === 'Escape')) {
      to = open;
      show(null);
      e.stopImmediatePropagation();
    }
    if (!to) return;
    e.preventDefault();
    to.focus();
  }, { passive: false });
  return {
    close: () => show(null),
    destroy() {
      show(null);
      on.off();
    },
  };
}

/**
 * For a list that uses reorderable() from fidget.js: the held row rises on a shadow and tilts with
 * the speed of the hand.
 */
export function liftDrag(list, { max = 1.6 } = {}) {
  const on = listeners();
  const tracker = new VelocityTracker();
  let row = null;
  let timer = 0;
  list.classList.add('sn-c-lift');
  const tilt = springs(list, [0], springFromBounce(0.35, 0.2), ([v]) => {
    row?.style.setProperty('--sn-c-tilt', `${v.toFixed(3)}deg`);
    if (!v && row && !row.hasAttribute('data-lifted')) {
      row.style.removeProperty('--sn-c-tilt');
      row = null;
    }
  }, 0.004);
  on(list, 'pointermove', (e) => {
    const held = row?.hasAttribute('data-lifted') ? row : list.querySelector(':scope > [data-lifted]');
    if (!held) return;
    row = held;
    tracker.add(e.clientY, e.timeStamp);
    tilt.to(0, clamp((tracker.velocity(e.timeStamp) / 900) * max, -max, max) * directionOf(list));
    clearTimeout(timer);
    timer = setTimeout(() => tilt.to(0, 0), 70);
  });
  on(list, 'pointerup pointercancel', () => {
    clearTimeout(timer);
    tracker.reset();
    tilt.to(0, 0);
  });
  return {
    destroy() {
      clearTimeout(timer);
      on.off();
      tilt.destroy();
      row?.style.removeProperty('--sn-c-tilt');
      list.classList.remove('sn-c-lift');
    },
  };
}
