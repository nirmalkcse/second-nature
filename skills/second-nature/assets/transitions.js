/**
 * second-nature · transitions.js
 *
 * Things that go from one state to another. Nothing here moves until a state changes.
 * The look is in transitions.css. Built on physics.js and feedback.js, nothing else.
 * Its companion for things you handle is craft.js; neither needs the other.
 *
 *   themeWipe(toggle, { apply, edge })     light to dark as one event that grows from the control
 *   decodeText(el, text)                   settle into new text from the leading edge
 *   swapText(el, next)                     a caption exchanged word by word
 *   splitFlap(el, value)                   a status or a time on turning flaps
 *   collapseRemove(item)                   a row leaves, the gap closes, undo reopens it
 *   sharedExpand(card, detail)             a card that becomes its detail view
 *   foldPanel(details)                     a disclosure that opens like folded paper
 *   toastStack(host)                       notices as a deck that fans open
 *   drawLine(path, { with })               a line drawn by scroll, or on arrival
 *
 * Every one returns { destroy() }, can be interrupted, and keeps its result but drops its
 * travel under prefers-reduced-motion.
 *
 * Performance: under 14 KB gzipped with these comments. Layout is read when a change starts or a
 * ResizeObserver fires, never inside a frame loop. Loops stop at rest and finish at once
 * off-screen. Frames write transform, opacity, clip-path and custom properties, with three
 * contained exceptions: the block size of a foldPanel, the inline size of a swapText caption,
 * and stroke-dashoffset in drawLine. The circular wipe moves a mask.
 */

import { springAt, SPRINGS, springFromBounce, springToCSS, prefersReducedMotion, project, draggable } from './physics.js';
import { feedback as defaultFeedback } from './feedback.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mod = (v, n) => ((v % n) + n) % n;
const TAU = Math.PI * 2;

/* ── Pure helpers ───────────────────────────────────────────────────────── */

/** The characters a flap turns through, ending on `to`. Long ways round are sampled down to `most`. */
export function flapSequence(from, to, charset, most = 5) {
  if (from === to) return [];
  const chars = [...charset];
  const a = chars.indexOf(from);
  const b = chars.indexOf(to);
  if (a < 0 || b < 0) return [to];
  const distance = mod(b - a, chars.length);
  const turns = Math.min(distance, most);
  return Array.from({ length: turns }, (_, i) => chars[(a + Math.round(((i + 1) * distance) / turns)) % chars.length]);
}

const CLASSES = ['aceosuvxz', 'bdghknpqy', 'ijlrtf', 'mw', 'ABDEFHKNPRSX', 'CGOQU', 'IJLT', 'MW', '0123456789'];

/**
 * One frame of decodeText. Characters behind `head` are set, `lead` of them are in flux and
 * the rest still show the old text. A character in flux is drawn from letters of similar width.
 */
export function decodeFrame(from, to, head, lead = 4) {
  const old = [...from];
  return [...to].map((char, i) => {
    if (i < head - lead || /\s/.test(char)) return { char, state: 'set' };
    if (i >= head) return { char: old[i] && old[i].trim() ? old[i] : '', state: 'old' };
    const family = CLASSES.find((c) => c.includes(char));
    return { char: family ? family[(i * 7 + head * 5) % family.length] : char, state: 'flux' };
  });
}

/**
 * Folded paper at `progress` 0 (shut) to 1 (flat). The height is what the fold leaves in view,
 * so the angle is acos(progress). Panels hinge on each other: the first turns by −angle and
 * each one after it by twice that, back and forth.
 */
export function foldGeometry(progress, heights) {
  const p = clamp(progress, 0, 1);
  const angle = (Math.acos(p) * 180) / Math.PI;
  return {
    angle,
    height: heights.reduce((a, b) => a + b, 0) * p,
    turns: heights.map((_, i) => (i === 0 ? -angle : i % 2 ? 2 * angle : -2 * angle)),
    shade: Math.sin((angle * Math.PI) / 180),
  };
}

/**
 * Where each notice sits, newest first. `y` is the distance up from the bottom edge.
 * Shut: the tops step up by `peek` behind the front one, and a tall notice behind a short one is
 * clipped so that it cannot show below it. Open: a list with `gap` between.
 */
export function stackLayout(heights, { open = false, limit = 3, gap = 10, peek = 10, shrink = 0.05 } = {}) {
  let sum = 0;
  return heights.map((h, i) => {
    if (open) {
      const y = sum;
      sum += h + gap;
      return { y, scale: 1, opacity: 1, clip: 0 };
    }
    const depth = Math.min(i, limit - 1);
    const scale = 1 - depth * shrink;
    return { y: heights[0] + peek * depth - h, scale, opacity: i < limit ? 1 : 0, clip: i ? Math.max(0, h - heights[0] / scale) : 0 };
  });
}

/**
 * The outline of a wipe as clip-path polygons, one per keyframe, all with the same number of
 * points. 'ink' is a seeded blot whose lobes drift as it spreads; 'blinds' are slats that open
 * one after another, starting level with the control.
 */
export function wipeFrames(edge, { x, y, width, height, seed = 7, frames = 14, slats = 9 }) {
  const px = (list) => `polygon(${list.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})`;
  const steps = Array.from({ length: frames + 1 }, (_, i) => i / frames);
  if (edge === 'blinds') {
    const h = height / slats;
    const near = clamp(Math.floor(y / h), 0, slats - 1);
    const far = Math.max(near, slats - 1 - near) || 1;
    return steps.map((t) => px(Array.from({ length: slats }, (_, i) => {
      const wait = (Math.abs(i - near) / far) * 0.45;
      const local = clamp((t - wait) / 0.55, 0, 1);
      const top = i * h;
      const end = top + (h + 1) * (1 - (1 - local) ** 3);
      return [[-1, top - (local && 1)], [width + 1, top - (local && 1)], [width + 1, end], [-1, end]];
    }).flat()));
  }
  const far = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  let s = seed;
  const random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const waves = [2, 3, 5, 7, 11].map((k) => ({ k, size: 0.2 / Math.sqrt(k), phase: random() * TAU, drift: (random() - 0.5) * 2.4 }));
  const most = 1 - waves.reduce((sum, w) => sum + w.size, 0);
  return steps.map((t) => {
    const reach = (far * 1.02 * t) / most;
    return px(Array.from({ length: 320 }, (_, i) => {
      const angle = (i / 320) * TAU;
      const lobe = waves.reduce((sum, w) => sum + w.size * Math.sin(w.k * angle + w.phase + w.drift * t), 1);
      return [x + Math.cos(angle) * reach * lobe, y + Math.sin(angle) * reach * lobe];
    }));
  });
}

/* ── Shared machinery ────────────────────────────────────────────────────── */

const now = () => performance.now();
const node = (name, cls, parent) => {
  const el = document.createElement(name);
  el.className = cls;
  parent?.append(el);
  return el;
};
const directionOf = (el) => (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
const hides = (el) => el.setAttribute('aria-hidden', 'true');

/** addEventListener with one switch for all of them. Passive unless told otherwise. */
function listeners() {
  const abort = new AbortController();
  const on = (el, names, fn, options) => {
    for (const name of names.split(' ')) el.addEventListener(name, fn, { passive: true, ...options, signal: abort.signal });
  };
  on.off = () => abort.abort();
  return on;
}

/** Remember attributes and inline styles; the function returned puts them back. */
function snapshot(el, attributes = []) {
  const names = ['class', 'style', ...attributes];
  const saved = names.map((name) => [name, el.getAttribute(name)]);
  return () => saved.forEach(([name, value]) => (value === null ? el.removeAttribute(name) : el.setAttribute(name, value)));
}

function onResize(fn, ...els) {
  const observer = new ResizeObserver(fn);
  els.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

/**
 * Several springs, one frame loop. write(values) runs once a frame, only while something moves.
 * Reduced motion and leaving the screen both mean the same thing: be there now.
 */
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
      if (s.still) s.velocity = 0;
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
    velocity: (i) => state[i].velocity,
    target: (i) => state[i].to,
    /** Head for `to` from wherever it is, at whatever speed it has. */
    to(i, to, { velocity, spring: other } = {}) {
      const s = state[i];
      if (s.still && s.to === to && values[i] === to && !velocity) return;
      Object.assign(s, { from: values[i], to, v0: velocity ?? s.velocity, t0: now(), spring: other ?? spring, still: false });
      if (prefersReducedMotion()) {
        values[i] = to;
        Object.assign(s, { still: true, velocity: 0 });
      }
      frame ||= requestAnimationFrame(tick);
    },
    /** Be there now, on the next frame. This is what a held finger uses. */
    set(i, value) {
      values[i] = value;
      Object.assign(state[i], { to: value, still: true, velocity: 0 });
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

const baked = {};
const css = (name) => (baked[name] ??= springToCSS(SPRINGS[name]));
/** Web Animations timing for a named spring, or a short fade under reduced motion. */
const timing = (name, extra) => {
  const { easing, durationMs } = css(name);
  return prefersReducedMotion() ? { duration: 140, easing: 'ease-out', ...extra } : { duration: durationMs, easing, ...extra };
};

/** Clone for show: no ids, no focus, no voice. */
function ghost(el) {
  const copy = el.cloneNode(true);
  [copy, ...copy.querySelectorAll('[id],[name]')].forEach((n) => ['id', 'name'].forEach((a) => n.removeAttribute(a)));
  copy.inert = true;
  hides(copy);
  return copy;
}

/** Text for the ear in full, and a face for the eye that can be taken apart. */
function facade(el, text) {
  const spoken = node('span', 'sn-t-sr');
  spoken.textContent = text;
  const face = node('span', 'sn-t-face');
  face.dir = 'auto'; // pieces in the order of the text, not of the page
  hides(face);
  el.replaceChildren(spoken, face);
  return face;
}

/* ── themeWipe ───────────────────────────────────────────────────────────── */

let wiping = null;

/**
 * Change the theme as one event that grows from the control that caused it.
 *
 *   themeWipe(button, { apply: () => { root.dataset.theme = next(); }, edge: 'ink' })
 *
 * edge: 'circle' (a disc with a soft rim), 'ink' (a blot with a living outline) or 'blinds'.
 * `origin` is an element or { x, y }, by default the toggle. Without view transitions, and under
 * reduced motion, the change is instant. A second press skips to the end and starts again.
 * run({ apply, origin, edge }) serves a control with several choices.
 */
export function themeWipe(toggle, { apply = () => {}, origin = null, edge = 'circle', seed = 7, soft = 90 } = {}) {
  const root = document.documentElement;
  const run = (options = {}) => {
    const o = { apply, origin, edge, ...options };
    if (!document.startViewTransition || prefersReducedMotion()) {
      o.apply();
      return Promise.resolve();
    }
    wiping?.skipTransition();
    const spot = o.origin && !o.origin.getBoundingClientRect ? o.origin : null;
    const box = (spot ? null : o.origin ?? toggle)?.getBoundingClientRect();
    const x = spot?.x ?? (box ? box.left + box.width / 2 : innerWidth / 2);
    const y = spot?.y ?? (box ? box.top + box.height / 2 : innerHeight / 2);
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + soft;
    root.dataset.snWipe = o.edge;
    for (const [name, value] of [['x', x], ['y', y], ['soft', soft]]) root.style.setProperty(`--sn-t-wipe-${name}`, `${value}px`);
    const transition = (wiping = document.startViewTransition(() => {
      o.apply();
      getComputedStyle(root).color; // settle the new colours before they are pictured
    }));
    transition.ready.then(() => {
      const frames = o.edge === 'circle'
        ? { '--sn-t-wipe': ['0px', `${far}px`] }
        : { clipPath: wipeFrames(o.edge, { x, y, width: innerWidth, height: innerHeight, seed }) };
      root.animate(frames, {
        duration: o.edge === 'circle' ? 620 : 760,
        easing: o.edge === 'blinds' ? 'linear' : 'cubic-bezier(0.3, 0.1, 0.2, 1)',
        fill: 'both',
        pseudoElement: '::view-transition-new(root)',
      });
    }, () => {});
    return transition.finished.catch(() => {}).then(() => {
      if (wiping !== transition) return;
      wiping = null;
      delete root.dataset.snWipe;
      for (const name of ['x', 'y', 'soft']) root.style.removeProperty(`--sn-t-wipe-${name}`);
    });
  };
  const click = () => run();
  toggle?.addEventListener('click', click);
  return { run, destroy: () => toggle?.removeEventListener('click', click) };
}

/* ── decodeText ──────────────────────────────────────────────────────────── */

const decoding = new WeakMap();

/**
 * Settle into new text from the leading edge, a few characters in flux at a time.
 *
 *   decodeText(status, 'Waxing gibbous')
 *
 * The final text is laid out from the first frame and the moving characters are painted over
 * it, so nothing shifts while it resolves. Assistive technology only ever gets the final text.
 * Call it again at any time: it starts from what is on screen.
 */
export function decodeText(el, text, { lead = 4, tickMs = 28 } = {}) {
  const from = decoding.get(el)?.destroy() ?? el.textContent;
  const finish = () => {
    clearInterval(timer);
    decoding.delete(el);
    el.classList.remove('sn-t-decode');
    el.textContent = text;
    return text;
  };
  let timer = 0;
  const api = { finished: Promise.resolve(), destroy: finish };
  if (from === text) return api;
  if (prefersReducedMotion() || document.hidden) {
    finish();
    el.animate({ opacity: [0, 1] }, { duration: 140 });
    return api;
  }
  el.classList.add('sn-t-decode');
  const face = facade(el, text);
  const cells = [];
  for (const word of text.split(/(\s+)/)) {
    if (!word.trim()) {
      face.append(word);
      cells.push(...Array.from(word, () => null));
      continue;
    }
    const box = node('span', 'sn-t-word', face);
    for (const char of word) {
      const cell = node('span', 'sn-t-char', box);
      cell.textContent = char;
      cells.push(cell);
    }
  }
  const stride = Math.max(1, Math.round(cells.length / 26));
  let head = 0;
  const paint = () => {
    decodeFrame(from, text, head, lead).forEach(({ char, state }, i) => {
      if (!cells[i]) return;
      cells[i].dataset.state = state;
      cells[i].dataset.char = char;
    });
  };
  api.finished = new Promise((resolve) => {
    timer = setInterval(() => {
      head += stride;
      if (head < cells.length + lead) return paint();
      finish();
      resolve();
    }, tickMs);
  });
  paint();
  decoding.set(el, api);
  return api;
}

/* ── swapText ────────────────────────────────────────────────────────────── */

const swaps = new WeakMap();

/**
 * Change a caption word by word. Words that stay, stay; the others leave upward through a mask
 * as the new ones arrive, and the width springs to the new measure.
 *
 *   swapText(button.querySelector('span'), 'On the list')
 *
 * One line only. The accessible name changes at once. Calling it again takes over from the
 * width on screen.
 */
export function swapText(el, next) {
  const width = el.getBoundingClientRect().width;
  const from = swaps.get(el)?.destroy() ?? el.textContent.trim();
  if (from === next) return { finished: Promise.resolve(), destroy: () => next };
  el.classList.add('sn-t-swap');
  el.textContent = next;
  const goal = el.getBoundingClientRect().width;
  const face = facade(el, next);
  const old = from.split(/\s+/);
  const words = next.split(/\s+/);
  const reduced = prefersReducedMotion();
  const running = [];
  let moved = 0;
  words.forEach((word, i) => {
    if (i) face.append(' ');
    const box = node('span', 'sn-t-swap-word', face);
    const arriving = node('span', '', box);
    arriving.textContent = word;
    if (old[i] === word) return;
    const delay = reduced ? 0 : moved++ * 34;
    const travel = reduced ? ['none', 'none'] : ['translateY(105%)', 'none'];
    running.push(arriving.animate({ transform: travel, opacity: [0, 1] }, timing('swift', { delay, fill: 'backwards' })));
    if (!old[i] || reduced) return;
    const leaving = node('span', 'sn-t-swap-old', box);
    leaving.textContent = old[i];
    running.push(leaving.animate({ transform: ['none', 'translateY(-105%)'], opacity: [1, 0] }, timing('swift', { delay, fill: 'both' })));
  });
  if (!reduced && Math.abs(goal - width) > 0.5) running.push(el.animate({ width: [`${width}px`, `${goal}px`] }, timing('swift')));
  const api = {
    finished: Promise.all(running.map((a) => a.finished)).then(() => swaps.get(el) === api && api.destroy(), () => {}),
    destroy() {
      swaps.delete(el);
      running.forEach((a) => a.cancel());
      el.classList.remove('sn-t-swap');
      el.textContent = next;
      return next;
    },
  };
  swaps.set(el, api);
  return api;
}

/* ── collapseRemove ──────────────────────────────────────────────────────── */

const flights = new WeakMap();

/** Change the layout, then let everything glide from where it was. Catches a glide in progress. */
function flip(els, change) {
  const first = els.map((el) => [el.getBoundingClientRect(), flights.get(el)?.() ?? [0, 0]]);
  els.forEach((el) => (el.style.transform = ''));
  change();
  els.forEach((el, i) => {
    const [was, speed] = first[i];
    const is = el.getBoundingClientRect();
    const by = [was.left - is.left, was.top - is.top];
    if (!by[0] && !by[1]) return;
    const move = springs(el, by, SPRINGS.swift, ([x, y]) => (el.style.transform = x || y ? `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)` : ''));
    const stop = () => {
      const v = [move.velocity(0), move.velocity(1)];
      move.destroy();
      flights.delete(el);
      return v;
    };
    move.onRest = stop;
    flights.set(el, stop);
    el.style.transform = `translate3d(${by[0]}px,${by[1]}px,0)`;
    [0, 1].forEach((k) => move.to(k, 0, { velocity: speed[k] }));
  });
}

/**
 * Take a row out of its list: it leaves, its neighbours close the gap, and undo opens it again.
 *
 *   const removed = collapseRemove(row);
 *   notices.push('Row removed', { action: 'Undo', onAction: removed.undo });
 *
 * The row stays in the DOM, hidden, until destroy(), so undo brings back the same element with
 * its state. Focus moves to the same control in the next row, and returns on undo. Pass what
 * follows the list as `carry` so that it closes up with the rows.
 */
export function collapseRemove(item, { carry = [], feedback = defaultFeedback } = {}) {
  const list = item.parentElement;
  const restore = snapshot(item);
  const peers = () => [...list.children].filter((el) => el !== item && !el.classList.contains('sn-t-gone')).concat(carry);
  const focused = item.contains(document.activeElement) ? document.activeElement : null;
  const rows = [...list.children].filter((el) => !el.classList.contains('sn-t-gone'));
  const heir = rows[rows.indexOf(item) + 1] ?? rows[rows.indexOf(item) - 1];
  const place = { top: `${item.offsetTop}px`, left: `${item.offsetLeft}px`, width: `${item.offsetWidth}px` };
  const away = 24 * directionOf(list);
  let gone = true;
  let exit = null;
  const reduced = prefersReducedMotion();

  flip(peers(), () => {
    item.classList.add('sn-t-leaving');
    Object.assign(item.style, place);
  });
  item.inert = true;
  exit = item.animate({ opacity: [1, 0], transform: ['none', reduced ? 'none' : `translateX(${away}px) scale(0.98)`] }, { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
  exit.onfinish = () => gone && item.classList.add('sn-t-gone');
  if (focused) {
    const same = [...item.querySelectorAll('button, a, input')].indexOf(focused);
    const target = heir?.querySelectorAll('button, a, input')[same] ?? list;
    if (target === list && !list.hasAttribute('tabindex')) list.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  feedback.play('soft');

  return {
    get removed() {
      return gone;
    },
    undo() {
      if (!gone || !item.isConnected) return;
      gone = false;
      flip(peers(), () => {
        exit.cancel();
        restore();
      });
      item.inert = false;
      item.animate({ opacity: [0, 1], transform: [reduced ? 'none' : `translateX(${away / 2}px) scale(0.98)`, 'none'] }, timing('swift'));
      if (focused) focused.focus({ preventScroll: true });
      feedback.play('light');
    },
    /** Make it final: the row leaves the document. */
    destroy() {
      if (gone) item.remove();
    },
  };
}

/* ── sharedExpand ────────────────────────────────────────────────────────── */

/**
 * A card that becomes its detail view, and the way back.
 *
 *   sharedExpand(card, dialog)      // the detail is a <dialog>, or any element with `hidden`
 *
 * Parts that exist in both get the same data-sn-part ("media", "title"), and travel from one
 * place to the other; the surface itself carries the rest. A part only the detail has (its words)
 * waits until the others have made room. trigger: what opens it (default: the
 * card's own button or link, or the card). Inside the detail, [data-sn-back] closes it, and so
 * does Escape. Coming back restores scroll and focus. Without view transitions, and under
 * reduced motion, it is a short cross-fade.
 */
export function sharedExpand(card, detail, { trigger = null, onOpen = () => {}, onClose = () => {} } = {}) {
  const on = listeners();
  const opener = trigger ?? (card.matches('button, a') ? card : card.querySelector('button, a')) ?? card;
  const modal = detail instanceof HTMLDialogElement;
  let open = false;
  let scroll = [0, 0];
  let running = null;
  const parts = (root) => [[root, 'surface'], ...[...root.querySelectorAll('[data-sn-part]')].map((el) => [el, el.dataset.snPart])];
  const name = (root, yes) => {
    const other = parts(root === card ? detail : card).map(([, part]) => part);
    for (const [el, part] of parts(root)) {
      const shared = other.includes(part);
      el.style.viewTransitionName = yes ? `sn-t-shared-${part}` : '';
      el.style.viewTransitionClass = yes ? (!shared ? 'sn-t-late' : part === 'surface' ? 'sn-t-shared sn-t-part-surface' : 'sn-t-shared') : '';
    }
  };
  const swap = () => {
    card.toggleAttribute('data-expanded', open); // first: a hidden opener cannot take focus
    if (open) {
      modal ? detail.showModal() : (detail.hidden = false);
      if (!modal) {
        if (!detail.hasAttribute('tabindex')) detail.tabIndex = -1;
        detail.focus({ preventScroll: true });
      }
      onOpen();
    } else {
      modal ? detail.close() : (detail.hidden = true);
      scrollTo({ left: scroll[0], top: scroll[1], behavior: 'instant' });
      opener.focus({ preventScroll: true });
      onClose();
    }
  };
  const go = async (next) => {
    if (next === open) return;
    running?.skipTransition();
    if (next) scroll = [scrollX, scrollY];
    open = next;
    const [from, to] = next ? [card, detail] : [detail, card];
    if (!document.startViewTransition || prefersReducedMotion()) {
      swap();
      if (next) detail.animate({ opacity: [0, 1] }, { duration: 140, easing: 'ease-out' });
      return;
    }
    name(from, true);
    document.documentElement.dataset.snShared = next ? 'open' : 'close';
    const transition = (running = document.startViewTransition(() => {
      name(from, false);
      swap();
      name(to, true);
    }));
    transition.ready.catch(() => {});
    await transition.finished.catch(() => {});
    if (running !== transition) return;
    running = null;
    name(card, false);
    name(detail, false);
    delete document.documentElement.dataset.snShared;
  };
  if (!modal) detail.hidden = true;
  on(opener, 'click', (e) => {
    e.preventDefault();
    go(true);
  }, { passive: false });
  on(detail, 'click', (e) => (e.target.closest('[data-sn-back]') || (modal && e.target === detail)) && go(false));
  on(detail, 'cancel', (e) => {
    e.preventDefault();
    go(false);
  }, { passive: false });
  on(detail, 'keydown', (e) => !modal && e.key === 'Escape' && go(false));
  return {
    open: () => go(true),
    close: () => go(false),
    destroy() {
      running?.skipTransition();
      on.off();
      name(card, false);
      name(detail, false);
    },
  };
}

/* ── drawLine ────────────────────────────────────────────────────────────── */

/**
 * A line that draws itself: with the scroll, or once on arrival.
 *
 *   drawLine(document.querySelector('#light path'), { with: 'scroll' })
 *
 * Scroll-driven animation does the work where the browser has it (nothing runs on the main
 * thread's clock). Elsewhere one passive scroll listener stands in, and only while the drawing
 * is on screen. Reduced motion shows the finished line.
 */
export function drawLine(path, { with: mode = 'scroll' } = {}) {
  const svg = path.ownerSVGElement;
  const undo = [snapshot(path, ['pathLength', 'data-draw']), snapshot(svg)];
  path.classList.add('sn-t-draw');
  path.setAttribute('pathLength', 1);
  path.dataset.draw = mode;
  svg.classList.add('sn-t-drawing');
  const on = listeners();
  let observer = null;
  if (mode === 'view' || !CSS.supports('animation-timeline: view()')) {
    let frame = 0;
    let visible = false;
    let done = 0;
    const paint = () => {
      frame = 0;
      const box = svg.getBoundingClientRect();
      const p = clamp((innerHeight * 0.92 - box.top) / (box.height + innerHeight * 0.3), 0, 1);
      if (p !== done) path.style.setProperty('--sn-t-drawn', (done = p).toFixed(4));
    };
    if (mode === 'scroll') {
      path.dataset.draw = 'fallback';
      on(window, 'scroll resize', () => visible && (frame ||= requestAnimationFrame(paint)));
    }
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (mode === 'scroll') return paint();
      if (!visible) return;
      path.style.setProperty('--sn-t-drawn', 1);
      observer.disconnect();
    }, { threshold: mode === 'view' ? 0.35 : 0 });
    observer.observe(svg);
  }
  return {
    destroy() {
      observer?.disconnect();
      on.off();
      undo.forEach((fn) => fn());
    },
  };
}

/* ── foldPanel ───────────────────────────────────────────────────────────── */

/**
 * A native <details> that opens like folded paper: panels hinged to each other, with the height
 * of the disclosure following the angle of the fold.
 *
 *   document.querySelectorAll('details').forEach((d) => foldPanel(d));
 *
 * The paper is a copy made for the few hundred milliseconds it moves. Open, there is only the
 * real content: readable, selectable, focusable, printable. Press again halfway and it folds back
 * from where it is.
 */
export function foldPanel(details, { panels = 4, spring = springFromBounce(0.5, 0) } = {}) {
  const on = listeners();
  const summary = details.querySelector(':scope > summary');
  const body = node('div', 'sn-t-fold');
  const sheet = node('div', 'sn-t-fold-sheet', body);
  sheet.append(...[...details.childNodes].filter((n) => n !== summary));
  details.append(body);
  let paper = null;
  let leaves = [];
  let heights = [];
  let opening = details.open;

  const clear = () => {
    paper?.remove();
    paper = null;
    body.style.height = '';
    delete body.dataset.moving;
    details.toggleAttribute('data-closing', false);
  };
  const crease = () => {
    if (paper) return;
    const height = sheet.offsetHeight;
    const count = clamp(2 * Math.round(height / 130), 2, panels);
    const each = Math.floor(height / count);
    heights = Array.from({ length: count }, (_, i) => (i < count - 1 ? each : height - each * (count - 1)));
    paper = node('div', 'sn-t-fold-paper');
    let hinge = paper;
    leaves = heights.map((h, i) => {
      const leaf = node('div', 'sn-t-fold-leaf', hinge);
      const front = node('div', 'sn-t-fold-face', leaf);
      const copy = ghost(sheet);
      copy.style.transform = `translateY(${-each * i}px)`;
      front.append(copy);
      const shade = node('div', 'sn-t-fold-shade', front);
      shade.dataset.side = i % 2 ? 'up' : 'down';
      leaf.style.height = `${h}px`;
      if (i) leaf.style.top = `${heights[i - 1]}px`;
      hinge = leaf;
      return { leaf, shade };
    });
    body.append(paper);
    body.dataset.moving = '';
  };
  const move = springs(details, [details.open ? 1 : 0], spring, ([p]) => {
    if (!paper) return;
    const g = foldGeometry(p, heights);
    body.style.height = `${g.height.toFixed(1)}px`;
    leaves.forEach(({ leaf, shade }, i) => {
      leaf.style.transform = `rotateX(${g.turns[i].toFixed(2)}deg)`;
      shade.style.opacity = g.shade.toFixed(3);
    });
  }, 0.001);
  move.onRest = () => {
    if (!paper) return;
    if (!opening) details.open = false;
    clear();
  };
  const toggle = (next = !opening) => {
    if (next === opening) return;
    opening = next;
    if (prefersReducedMotion()) {
      details.open = next;
      if (next) sheet.animate({ opacity: [0, 1] }, { duration: 140 });
      move.set(0, next ? 1 : 0);
      return;
    }
    details.open = true;
    details.toggleAttribute('data-closing', !next);
    crease();
    if (!move.moving) body.style.height = `${foldGeometry(move.values[0], heights).height}px`;
    move.to(0, next ? 1 : 0);
  };
  on(summary, 'click', (e) => {
    e.preventDefault();
    toggle();
  }, { passive: false });
  // Opened or shut by something else: find in page, a shared name, a script.
  on(details, 'toggle', () => {
    if (paper || details.open === opening) return;
    opening = details.open;
    move.set(0, opening ? 1 : 0);
  });
  return {
    toggle,
    destroy() {
      on.off();
      move.destroy();
      clear();
      details.open = opening;
      body.replaceWith(...sheet.childNodes);
    },
  };
}

/* ── splitFlap ───────────────────────────────────────────────────────────── */

export const FLAPS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.,-+%/';

/**
 * A status, a date or a time on split flaps.
 *
 *   const board = splitFlap(el, 'THU 24 DEC');
 *   board.set('FRI 25 DEC');
 *
 * Each flap turns forward through the character set, as the real boards do, but never through
 * more than a few leaves. Neighbours start a moment apart. A new value during a turn is picked up
 * as soon as the leaf in the air has landed. `length` fixes the number of flaps.
 */
export function splitFlap(el, value = el.textContent.trim(), { charset = FLAPS, length = 0, turnMs = 74, staggerMs = 26, live = false } = {}) {
  const kept = [...el.childNodes];
  el.classList.add('sn-t-flaps');
  const face = facade(el, '');
  const spoken = el.firstChild;
  if (live) spoken.setAttribute('aria-live', 'polite');
  const cells = [];
  let gone = false;

  const cell = () => {
    const box = node('span', 'sn-t-flap', face);
    // still top (next), still bottom (current), falling top (current), landing bottom (next)
    const half = ['top', 'bottom', 'top', 'bottom'].map((side, i) => {
      const part = node('span', 'sn-t-flap-half', box);
      part.dataset.side = side;
      if (i > 1) part.dataset.leaf = '';
      return node('span', '', part);
    });
    const c = { box, now: ' ', goal: ' ', busy: false };
    const show = (i, char) => (half[i].textContent = char);
    const rest = (char) => {
      c.now = char;
      [0, 1, 2, 3].forEach((i) => show(i, char));
    };
    const turn = async (wait) => {
      if (c.busy) return;
      c.busy = true;
      if (wait) await new Promise((r) => setTimeout(r, wait));
      box.dataset.turning = '';
      while (c.now !== c.goal && !gone) {
        const path = flapSequence(c.now, c.goal, charset);
        const next = path[0];
        const landing = path.length === 1;
        const ms = landing ? turnMs * 1.9 : turnMs;
        show(0, next);
        show(3, next);
        const [falling, arriving] = [half[2].parentElement, half[3].parentElement];
        const shade = (part, from, to, options) => part.animate({ opacity: [from, to] }, { ...options, pseudoElement: '::after' });
        const drop = { duration: ms * 0.45, easing: 'cubic-bezier(0.4, 0, 0.9, 0.5)', fill: 'forwards' };
        const land = { duration: ms * 0.55, delay: ms * 0.45, easing: landing ? 'cubic-bezier(0.2, 0.8, 0.4, 1)' : 'linear', fill: 'both' };
        const moves = [
          falling.animate({ transform: ['rotateX(0)', 'rotateX(-90deg)'] }, drop),
          // The last leaf rattles once as it lands.
          arriving.animate({ transform: landing ? ['rotateX(90deg)', 'rotateX(0)', 'rotateX(11deg)', 'rotateX(0)'] : ['rotateX(90deg)', 'rotateX(0)'] }, land),
          shade(falling, 0, 0.5, drop),
          shade(arriving, 0.4, 0, land),
        ];
        await moves[1].finished.catch(() => {});
        if (gone) return;
        rest(next);
        moves.forEach((m) => m.cancel());
      }
      delete box.dataset.turning;
      c.busy = false;
    };
    rest(' ');
    return Object.assign(c, { rest, turn });
  };

  const api = {
    get value() {
      return spoken.textContent;
    },
    set(text) {
      text = String(text);
      if (text === spoken.textContent) return;
      const first = !cells.length;
      spoken.textContent = text;
      const chars = [...text.toUpperCase().padEnd(length)];
      while (cells.length < chars.length) cells.push(cell());
      while (cells.length > chars.length) cells.pop().box.remove();
      const instant = first || prefersReducedMotion() || document.hidden;
      let order = 0;
      cells.forEach((c, i) => {
        c.goal = chars[i];
        c.box.toggleAttribute('data-blank', chars[i] === ' ');
        if (instant) c.rest(chars[i]);
        else if (c.now !== c.goal) c.turn(order++ * staggerMs);
      });
    },
    destroy() {
      gone = true;
      el.classList.remove('sn-t-flaps');
      el.replaceChildren(...kept);
    },
  };
  api.set(value);
  return api;
}

/* ── toastStack ──────────────────────────────────────────────────────────── */

/**
 * Several notices as a deck. The newest is in front; pointing at it, tapping it or moving focus
 * into it fans the deck into a list, and every clock stops while it is open.
 *
 *   const notices = toastStack(host);
 *   notices.push('Tycho removed', { action: 'Undo', onAction: undo });
 *
 * Swipe a notice sideways, press its close button, or press Escape inside it to dismiss it.
 * For a single message that replaces the last one, use toast() in micro.js.
 */
export function toastStack(host, { limit = 3, duration = 6000, label = 'Notifications', closeLabel = 'Dismiss', feedback = defaultFeedback } = {}) {
  const on = listeners();
  const undo = snapshot(host, ['role', 'aria-label', 'aria-live']);
  host.classList.add('sn-t-toasts');
  for (const [name, value] of [['role', 'region'], ['aria-label', label], ['aria-live', 'polite']]) host.setAttribute(name, value);
  let notices = []; // newest first
  let open = false;
  let held = false;

  const layout = () => {
    const plan = stackLayout(notices.map((n) => n.height), { open, limit });
    notices.forEach((n, i) => {
      const { y, scale, opacity, clip } = plan[i];
      n.el.style.transform = `translate3d(0,${-y}px,0) scale(${scale})`;
      n.el.style.clipPath = clip ? `inset(0 0 ${clip}px 0 round var(--sn-t-toast-radius))` : '';
      n.el.style.opacity = opacity;
      n.el.style.zIndex = 100 - i;
      n.el.toggleAttribute('data-behind', !open && i > 0);
      n.el.inert = !open && i > 0;
    });
    host.toggleAttribute('data-open', open);
  };
  const clocks = () => {
    const hold = open || document.hidden;
    if (hold === held) return;
    held = hold;
    for (const n of notices) hold ? n.pause() : n.resume(1500);
  };
  const fan = (next) => {
    next &&= notices.length > 0;
    if (open !== next) {
      open = next;
      layout();
    }
    clocks();
  };

  on(host, 'pointerenter', (e) => e.pointerType !== 'touch' && fan(true));
  on(host, 'pointerleave', (e) => e.pointerType !== 'touch' && !host.contains(document.activeElement) && fan(false));
  on(host, 'focusin', () => fan(true));
  on(host, 'focusout', (e) => !host.contains(e.relatedTarget) && !host.matches(':hover') && fan(false));
  on(document, 'pointerdown', (e) => e.pointerType === 'touch' && fan(host.contains(e.target)));
  on(document, 'visibilitychange', clocks);

  const push = (message, { action, onAction, duration: ms = duration } = {}) => {
    const el = node('div', 'sn-t-toast');
    const text = node('span', 'sn-t-toast-text', el);
    text.textContent = message;
    const inner = listeners();
    let left = ms;
    let since = 0;
    let id = 0;
    const n = {
      el,
      height: 0,
      pause() {
        clearTimeout(id);
        left -= now() - since;
      },
      resume(least = 0) {
        clearTimeout(id);
        left = Math.max(left, least);
        since = now();
        if (Number.isFinite(left)) id = setTimeout(() => n.dismiss(), left);
      },
      dismiss() {
        const i = notices.indexOf(n);
        if (i < 0) return;
        clearTimeout(id);
        inner.off();
        notices.splice(i, 1);
        const next = notices[i] ?? notices[i - 1];
        if (el.contains(document.activeElement)) next?.el.querySelector('.sn-t-toast-close').focus();
        el.inert = true;
        el.dataset.leaving = '';
        setTimeout(() => {
          swipe.destroy();
          el.remove();
        }, 320);
        if (!notices.length) open = false;
        layout();
        clocks();
      },
    };
    if (action) {
      const button = node('button', 'sn-t-toast-action', el);
      button.type = 'button';
      button.textContent = action;
      inner(button, 'click', () => {
        onAction?.();
        n.dismiss();
      });
    }
    const close = node('button', 'sn-t-toast-close', el);
    close.type = 'button';
    close.setAttribute('aria-label', `${closeLabel}: ${message}`);
    inner(close, 'click', () => n.dismiss());
    inner(el, 'keydown', (e) => e.key === 'Escape' && n.dismiss());

    // Held 1:1; the release decides from where the throw was heading.
    const swipe = draggable(el, {
      axis: 'x',
      render: (x) => el.style.setProperty('--sn-t-swipe', `${x.toFixed(1)}px`),
      onRelease: ({ value, velocity }) => {
        const to = value + project(velocity) * 0.4;
        if (Math.abs(to) < el.offsetWidth * 0.45) return 0;
        n.dismiss();
        return Math.sign(to) * el.offsetWidth * 1.2;
      },
    });

    host.append(el);
    n.height = el.offsetHeight; // the one read: it also gives the entrance a place to start from
    notices.unshift(n);
    layout();
    n.resume();
    if (open || document.hidden) n.pause();
    feedback.play('light');
    return { element: el, dismiss: () => n.dismiss(), destroy: () => n.dismiss() };
  };

  const still = onResize(() => {
    for (const n of notices) n.height = n.el.offsetHeight;
    layout();
  }, host);

  return {
    push,
    get size() {
      return notices.length;
    },
    clear: () => [...notices].forEach((n) => n.dismiss()),
    destroy() {
      for (const n of notices) {
        n.pause();
        n.el.remove();
      }
      notices = [];
      still();
      on.off();
      undo();
    },
  };
}
