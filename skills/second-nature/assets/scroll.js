/**
 * second-nature · scroll.js
 *
 * Scrolling that stays native: the platform keeps its own inertia, rubber-banding, scroll
 * anchoring and assistive-technology support, and this file only adds what scrolling lacks.
 * Styles are in scroll.css. Built on physics.js and feedback.js. Zero other dependencies.
 *
 *   virtualList(el, { count, itemSize | estimateSize, render })   10,000 rows, about 30 in the DOM; focus and position kept
 *   snapCarousel(track, { prev, next, indicators })               scroll-snap slides with buttons, dots and native keys
 *   collapsingHeader(header, { distance })                        a large title that folds into the bar as the page scrolls
 *   pullToRefresh(el, { onRefresh, button })                      touch pull with resistance, and a button for everyone else
 *   rememberScroll(el, key)                                       save and restore a scroll position across navigations
 *   frameMonitor({ onUpdate })                                    measured refresh rate and late frames, for development
 *
 * What this file never does, and why:
 *   - It never sets `scroll-behavior` and never intercepts wheel or touch events to fake
 *     smoothness. `scroll-behavior: smooth` changes only programmatic and navigation scrolls,
 *     never the wheel, touch or the scrollbar, and the browser picks its duration and easing
 *     (MDN, scroll-behavior). Scripted "smooth scroll" replaces native scrolling instead: the
 *     best-known library, Lenis (README, version 1.3.30), states its own limits, among them a
 *     60 fps cap in Safari (30 fps in Low Power Mode), no smoothing over iframes, extra set-up for
 *     nested scrollers and no CSS scroll-snap. On a 120 Hz display that is half the frames the
 *     native scroll would have drawn, plus a script between the finger and the page.
 *     Programmatic scrolls here pass `behavior` per call: 'smooth', or 'auto' under
 *     prefers-reduced-motion.
 *   - Every scroll, wheel and touch listener is passive. A listener that might cancel the event
 *     makes the browser wait for it before scrolling; a passive one cannot cancel it, so the
 *     scroll starts at once (MDN, addEventListener).
 *   - Work driven by scroll position is batched into one requestAnimationFrame, and motion is
 *     timed from the frame's own timestamp, which all callbacks in a frame share (MDN,
 *     requestAnimationFrame). Where CSS can do the work (scroll-snap, scroll-driven animations),
 *     CSS does it.
 *
 * Browser support, as of December 2026 (MDN browser-compat-data, read 3 December 2026):
 * scroll-driven animations in Chrome 115, Safari 26, Firefox 159 (a script stands in elsewhere);
 * scrollend in Chrome 114, Firefox 109, Safari 26.2 (a timer stands in elsewhere). Scroll
 * anchoring is Baseline 2026 (MDN, via research J). The long-animation-frame entry type used by
 * frameMonitor() is Chromium only (not re-checked); without it the monitor counts late frames alone.
 *
 * The pure helpers at the top have no DOM and are tested in tests/scroll.test.mjs.
 * Checked in Chromium on a desktop only: pull to refresh and the carousel on real phones are untested.
 */

import { prefersReducedMotion, rubberband } from './physics.js';
import { feedback as defaultFeedback } from './feedback.js';

const hasDOM = typeof document !== 'undefined';
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ── Pure helpers (no DOM; tested in tests/scroll.test.mjs) ──────────────── */

/**
 * Which rows of a fixed-height list to draw. `end` is exclusive. `first` and `last` are the
 * rows actually in view; `overscan` rows either side are drawn too, so a fast scroll does not
 * show blank space before the next frame fills it.
 *   fixedWindow({ scrollTop: 1000, viewport: 400, itemSize: 40, count: 10000, overscan: 5 })
 *   → { start: 20, end: 40, first: 25, last: 34, offset: 800, total: 400000 }
 */
export function fixedWindow({ scrollTop, viewport, itemSize, count, overscan = 6 }) {
  if (!(count > 0) || !(itemSize > 0)) return { start: 0, end: 0, first: 0, last: -1, offset: 0, total: 0 };
  const top = clamp(scrollTop, 0, Math.max(0, count * itemSize - viewport));
  const first = clamp(Math.floor(top / itemSize), 0, count - 1);
  const last = clamp(Math.ceil((top + viewport) / itemSize) - 1, first, count - 1);
  const start = Math.max(0, first - overscan);
  return { start, end: Math.min(count, last + 1 + overscan), first, last, offset: start * itemSize, total: count * itemSize };
}

/** Running offsets: result[i] is where row i starts, result[n] the total height. */
export function prefixSums(sizes) {
  const out = new Float64Array(sizes.length + 1);
  for (let i = 0; i < sizes.length; i++) out[i + 1] = out[i] + sizes[i];
  return out;
}

/** The row under a position: the largest i with offsets[i] <= y. Binary search, O(log n). */
export function indexAt(offsets, y) {
  const n = offsets.length - 1;
  if (n <= 0) return 0;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (offsets[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** fixedWindow() for rows of different heights, from prefixSums() offsets. */
export function variableWindow({ scrollTop, viewport, offsets, overscan = 6 }) {
  const count = offsets.length - 1;
  if (count <= 0) return { start: 0, end: 0, first: 0, last: -1, offset: 0, total: 0 };
  const total = offsets[count];
  const top = clamp(scrollTop, 0, Math.max(0, total - viewport));
  const first = indexAt(offsets, top);
  const last = Math.max(first, indexAt(offsets, Math.max(top, top + viewport - 0.5)));
  const start = Math.max(0, first - overscan);
  return { start, end: Math.min(count, last + 1 + overscan), first, last, offset: offsets[start], total };
}

/**
 * Heights of rows that are measured as they appear. Unmeasured rows count at `estimate`.
 * set() returns how far the row's bottom edge moved, so a list can keep what the person is
 * reading still when a row above it turns out taller or shorter than guessed.
 */
export class SizeCache {
  constructor(count, estimate = 48) {
    this.estimate = estimate;
    this.sizes = new Float64Array(count).fill(estimate);
    this.dirty = true;
    this._offsets = null;
  }
  get count() {
    return this.sizes.length;
  }
  get offsets() {
    if (this.dirty) {
      this._offsets = prefixSums(this.sizes);
      this.dirty = false;
    }
    return this._offsets;
  }
  get total() {
    return this.offsets[this.count];
  }
  get(i) {
    return this.sizes[i];
  }
  /** Record a measured height; returns the change in px (0 when nothing changed). */
  set(i, size) {
    const delta = size - this.sizes[i];
    if (Math.abs(delta) < 0.5) return 0;
    this.sizes[i] = size;
    this.dirty = true;
    return delta;
  }
  /** Grow or shrink the list, keeping known heights. */
  resize(count) {
    const next = new Float64Array(count).fill(this.estimate);
    next.set(this.sizes.subarray(0, Math.min(count, this.sizes.length)));
    this.sizes = next;
    this.dirty = true;
  }
}

/**
 * How far to move scrollTop after rows were measured, so the row at `anchor` stays where the
 * person sees it: the sum of the changes above it. Browsers do this themselves for ordinary
 * content (scroll anchoring); a virtual list positions rows with transforms, which anchoring
 * ignores, so it does it here and opts out of the browser's with overflow-anchor: none.
 *   anchorShift([[2, +20], [7, -4], [30, +10]], 10) → 16
 */
export function anchorShift(changes, anchor) {
  let shift = 0;
  for (const [index, delta] of changes) if (index < anchor) shift += delta;
  return shift;
}

/** The scrollTop that brings row [top, top + size) into a viewport, or null if it is already in. */
export function revealOffset(top, size, scrollTop, viewport, align = 'auto') {
  if (align === 'start') return top;
  if (align === 'center') return top - (viewport - size) / 2;
  if (align === 'end') return top + size - viewport;
  if (top < scrollTop) return top;
  if (top + size > scrollTop + viewport) return top + size - viewport;
  return null;
}

/** The index of the snap position nearest `value`. */
export function nearestIndex(positions, value) {
  let best = 0;
  for (let i = 1; i < positions.length; i++) if (Math.abs(positions[i] - value) < Math.abs(positions[best] - value)) best = i;
  return best;
}

/** How far a header has collapsed: 0 open, 1 folded, over `distance` px of scroll. */
export function collapseProgress(scrollTop, distance) {
  return distance > 0 ? clamp(scrollTop / distance, 0, 1) : scrollTop > 0 ? 1 : 0;
}

/**
 * Where a collapsing header should come to rest when scrolling stops between open and folded:
 * the nearer end, or null when it is already at one (or past the header).
 */
export function settleTarget(scrollTop, distance) {
  if (scrollTop <= 0 || scrollTop >= distance) return null;
  return scrollTop < distance / 2 ? 0 : distance;
}

/**
 * The pull a person sees for a finger travel of `dy`: 1:1 up to `threshold`, then resisting,
 * so it always gives a little and never runs away (rubberband() from physics.js).
 *   pullDistance(40, 64) → 40      pullDistance(200, 64) → about 111
 */
export function pullDistance(dy, threshold = 64, range = threshold * 2) {
  if (dy <= 0) return 0;
  return dy <= threshold ? dy : threshold + rubberband(dy - threshold, range);
}

/** Common display refresh rates, in Hz (24 for ProMotion's floor, WWDC21 10147; 144 per MDN). */
export const REFRESH_RATES = Object.freeze([24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240]);

/** A measured frame interval to the nearest common refresh rate, if within 4%; otherwise the measured rate. */
export function nominalRate(intervalMs) {
  if (!(intervalMs > 0)) return 0;
  const hz = 1000 / intervalMs;
  const near = REFRESH_RATES.reduce((a, b) => (Math.abs(b - hz) < Math.abs(a - hz) ? b : a));
  return Math.abs(near - hz) / near <= 0.04 ? near : Math.round(hz);
}

/**
 * What a run of frame intervals (ms between requestAnimationFrame timestamps) says.
 * The display's rate comes from the median interval, which ignores the slow frames being
 * counted. A frame is late when it took more than 1.5 budgets, so at least one refresh went
 * by with nothing new; `dropped` estimates how many refreshes were missed in all.
 *   frameStats([8.3, 8.4, 8.3, 25, 8.3]) → { hz: 120, late: 1, dropped: 2, … }
 */
export function frameStats(intervals) {
  const list = intervals.filter((x) => x > 0);
  if (!list.length) return { hz: 0, measuredHz: 0, fps: 0, frames: 0, late: 0, dropped: 0, worstMs: 0, medianMs: 0, budgetMs: 0 };
  const sorted = [...list].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const medianMs = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const hz = nominalRate(medianMs);
  const budgetMs = hz ? 1000 / hz : medianMs;
  let late = 0;
  let dropped = 0;
  for (const x of list) {
    if (x > budgetMs * 1.5) late++;
    dropped += Math.max(0, Math.round(x / budgetMs) - 1);
  }
  const sum = list.reduce((a, b) => a + b, 0);
  return { hz, measuredHz: 1000 / medianMs, fps: (list.length * 1000) / sum, frames: list.length, late, dropped, worstMs: sorted[sorted.length - 1], medianMs, budgetMs };
}

/** A saved scroll position, checked: { top, left } or null for anything else. */
export function readScrollRecord(text) {
  try {
    const v = JSON.parse(text);
    return Number.isFinite(v?.top) && Number.isFinite(v?.left) ? { top: v.top, left: v.left, ...(Number.isInteger(v.index) ? { index: v.index, offset: Number(v.offset) || 0 } : {}) } : null;
  } catch {
    return null;
  }
}

/* ── Shared plumbing ─────────────────────────────────────────────────────── */

const PASSIVE = { passive: true };
function listen(target, handlers, options) {
  for (const [type, fn] of Object.entries(handlers)) target.addEventListener(type, fn, options);
  return () => {
    for (const [type, fn] of Object.entries(handlers)) target.removeEventListener(type, fn, options);
  };
}
const behaviour = () => (prefersReducedMotion() ? 'auto' : 'smooth');
const isRTL = (el) => getComputedStyle(el).direction === 'rtl';

/** Run `fn` at most once a frame, with the frame's timestamp. */
function perFrame(fn) {
  let id = 0;
  const run = (t) => {
    id = 0;
    fn(t);
  };
  const schedule = () => {
    if (!id) id = requestAnimationFrame(run);
  };
  schedule.cancel = () => {
    cancelAnimationFrame(id);
    id = 0;
  };
  return schedule;
}

/** Call `fn` when scrolling on `target` stops: scrollend where it exists, otherwise a quiet 120 ms. */
function onScrollEnd(target, fn) {
  if ('onscrollend' in window) return listen(target, { scrollend: fn });
  let timer = 0;
  const off = listen(target, { scroll: () => { clearTimeout(timer); timer = setTimeout(fn, 120); } }, PASSIVE);
  return () => {
    clearTimeout(timer);
    off();
  };
}

let liveRegion = null;
function announce(message) {
  if (!hasDOM) return;
  if (!liveRegion?.isConnected) {
    liveRegion = document.createElement('div');
    liveRegion.className = 'sn-scroll-sr';
    liveRegion.setAttribute('role', 'status');
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    document.body.append(liveRegion);
  }
  const region = liveRegion;
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

/* ── virtualList ─────────────────────────────────────────────────────────── */

/**
 * A long list that draws only the rows in view, plus `overscan` either side.
 *
 *   virtualList(el, { count: 10000, itemSize: 56, render: (i, row) => { row.textContent = names[i]; } })
 *   virtualList(el, { count, estimateSize: 72, render })     rows measure themselves
 *
 * `el` is the scroller: give it a height (scroll.css: .sn-vlist). Rows are role="listitem" with
 * aria-posinset and aria-setsize, so a screen reader hears "row 4,021 of 10,000" although only
 * thirty exist. One row is in the tab order; Up and Down, Page Up and Down, Home and End move
 * through all of them, and the focused row is never recycled, so focus survives any scroll.
 * Variable rows are measured with ResizeObserver; when a row above the first visible one
 * changes height, scrollTop moves by the difference, so the content under the eye stays put.
 * `render(i, row)` fills a row; rows are reused, so it must set everything it uses.
 */
export function virtualList(el, { count, itemSize = 0, estimateSize = 48, overscan = 6, render, label = null, onActivate = null } = {}) {
  const fixed = itemSize > 0;
  let n = count;
  const sizes = fixed ? null : new SizeCache(n, estimateSize);
  const before = { className: el.className, children: [...el.childNodes], label: el.getAttribute('aria-label') };
  el.classList.add('sn-vlist');
  const inner = document.createElement('div');
  inner.className = 'sn-vlist-inner';
  inner.setAttribute('role', 'list');
  if (label) inner.setAttribute('aria-label', label);
  el.replaceChildren(inner);

  const rows = new Map(); // index → node
  const pool = [];
  let active = 0;
  let windowNow = { start: 0, end: 0, first: 0, last: -1 };
  const topOf = (i) => (fixed ? i * itemSize : sizes.offsets[i]);
  const sizeOf = (i) => (fixed ? itemSize : sizes.get(i));
  const total = () => (fixed ? n * itemSize : sizes.total);

  const measure = fixed
    ? null
    : new ResizeObserver((entries) => {
        const changes = [];
        for (const entry of entries) {
          const i = Number(entry.target.dataset.index);
          if (!(i < n)) continue;
          const h = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
          const d = sizes.set(i, h);
          if (d) changes.push([i, d]);
        }
        if (!changes.length) return;
        const shift = anchorShift(changes, windowNow.first);
        if (shift && el.scrollTop > 0) el.scrollTop += shift; // keep what is being read in place
        update();
      });

  function place(node, i) {
    node.style.transform = `translateY(${topOf(i)}px)`;
    node.tabIndex = i === active ? 0 : -1;
  }
  function insertInOrder(node, i) {
    // Insert without moving existing rows, so the focused one is never detached.
    let after = null;
    for (const child of inner.children) {
      if (Number(child.dataset.index) > i) {
        after = child;
        break;
      }
    }
    inner.insertBefore(node, after);
  }
  function update() {
    const w = fixed
      ? fixedWindow({ scrollTop: el.scrollTop, viewport: el.clientHeight, itemSize, count: n, overscan })
      : variableWindow({ scrollTop: el.scrollTop, viewport: el.clientHeight, offsets: sizes.offsets, overscan });
    windowNow = w;
    inner.style.blockSize = `${total()}px`;
    const focusedRow = inner.contains(document.activeElement) ? document.activeElement.closest('.sn-vlist-row') : null;
    const focused = focusedRow ? Number(focusedRow.dataset.index) : null;
    for (const [i, node] of rows) {
      if ((i < w.start || i >= w.end) && i !== focused) {
        rows.delete(i);
        measure?.unobserve(node);
        node.remove();
        pool.push(node);
      }
    }
    for (let i = w.start; i < w.end; i++) {
      let node = rows.get(i);
      if (!node) {
        node = pool.pop() ?? document.createElement('div');
        node.className = 'sn-vlist-row';
        node.setAttribute('role', 'listitem');
        node.dataset.index = String(i);
        node.setAttribute('aria-posinset', String(i + 1));
        node.setAttribute('aria-setsize', String(n));
        if (fixed) node.style.blockSize = `${itemSize}px`;
        render(i, node);
        insertInOrder(node, i);
        rows.set(i, node);
        measure?.observe(node);
      }
      place(node, i);
    }
    if (focused !== null && rows.has(focused)) place(rows.get(focused), focused);
  }
  const schedule = perFrame(update);

  function scrollToIndex(i, { align = 'auto', behavior = 'auto' } = {}) {
    const index = clamp(i, 0, n - 1);
    const target = revealOffset(topOf(index), sizeOf(index), el.scrollTop, el.clientHeight, align);
    if (target !== null) el.scrollTo({ top: target, behavior: behavior === 'smooth' ? behaviour() : 'auto' });
    update();
  }
  function focusIndex(i) {
    const index = clamp(i, 0, n - 1);
    const previous = rows.get(active);
    active = index;
    if (previous) previous.tabIndex = -1;
    scrollToIndex(index);
    rows.get(index)?.focus({ preventScroll: true });
  }

  const offs = [
    listen(el, { scroll: schedule }, PASSIVE),
    listen(inner, {
      focusin: (e) => {
        const row = e.target.closest?.('.sn-vlist-row');
        if (!row) return;
        const i = Number(row.dataset.index);
        if (i !== active) {
          rows.get(active)?.setAttribute('tabindex', '-1');
          active = i;
          row.tabIndex = 0;
        }
      },
      keydown: (e) => {
        if (!e.target.classList?.contains('sn-vlist-row')) return;
        const page = Math.max(1, windowNow.last - windowNow.first);
        const to = { ArrowDown: active + 1, ArrowUp: active - 1, PageDown: active + page, PageUp: active - page, Home: 0, End: n - 1 }[e.key];
        if (to !== undefined) {
          e.preventDefault();
          focusIndex(to);
        } else if ((e.key === 'Enter' || e.key === ' ') && onActivate) {
          e.preventDefault();
          onActivate(active, rows.get(active));
        }
      },
      click: (e) => {
        const row = e.target.closest?.('.sn-vlist-row');
        if (row && onActivate) onActivate(Number(row.dataset.index), row);
      },
    }),
  ];
  const resize = new ResizeObserver(schedule);
  resize.observe(el);
  update();

  return {
    scrollToIndex,
    focusIndex,
    get range() {
      return { first: windowNow.first, last: windowNow.last };
    },
    /** Where the reading position is, as a row and an offset into it: restorable after heights change. */
    get anchor() {
      const i = windowNow.first;
      return { index: i, offset: el.scrollTop - topOf(i) };
    },
    scrollToAnchor({ index, offset = 0 }) {
      el.scrollTop = topOf(clamp(index, 0, n - 1)) + offset;
      update();
    },
    /** New data: a new count, and every drawn row rendered again. */
    refresh({ count: next = n } = {}) {
      n = next;
      sizes?.resize(n);
      active = clamp(active, 0, Math.max(0, n - 1));
      for (const [i, node] of rows) {
        if (i < n) {
          node.setAttribute('aria-setsize', String(n));
          render(i, node);
        }
      }
      update();
    },
    destroy() {
      schedule.cancel();
      offs.forEach((off) => off());
      measure?.disconnect();
      resize.disconnect();
      el.className = before.className;
      el.replaceChildren(...before.children);
    },
  };
}

/* ── snapCarousel ────────────────────────────────────────────────────────── */

/**
 * A row of slides on native scroll-snap. The browser does the scrolling, the momentum and the
 * snapping; this adds previous and next buttons, indicator dots, the slide semantics and the
 * current position.
 *
 *   snapCarousel(track, { prev: prevButton, next: nextButton, indicators: dotsContainer, label: 'Featured rooms' })
 *
 * `track` is the scroller; its children are the slides (scroll.css: .sn-carousel). Slides get
 * role="group", aria-roledescription="slide" and a name "3 of 8" (WAI-ARIA APG carousel). The
 * track is focusable, so arrow keys scroll it natively and the snap lands on the next slide;
 * nothing is intercepted. The buttons move one slide, smoothly unless reduced motion is set, and
 * are marked aria-disabled at the ends rather than disabled, so focus is never lost. Nothing
 * rotates by itself.
 */
export function snapCarousel(track, { prev = null, next = null, indicators = null, label = null, labels = {}, onChange = () => {} } = {}) {
  const L = { slide: (i, n) => `${i} of ${n}`, goTo: (i, n) => `Slide ${i} of ${n}`, carousel: 'carousel', slideRole: 'slide', ...labels };
  const slides = [...track.children];
  const saved = ['tabindex', 'aria-label', 'aria-roledescription', 'role'].map((a) => [a, track.getAttribute(a)]);
  track.classList.add('sn-carousel');
  track.setAttribute('role', 'region');
  track.setAttribute('aria-roledescription', L.carousel);
  if (label) track.setAttribute('aria-label', label);
  if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
  slides.forEach((s, i) => {
    s.setAttribute('role', 'group');
    s.setAttribute('aria-roledescription', L.slideRole);
    s.setAttribute('aria-label', L.slide(i + 1, slides.length));
  });

  let current = -1;
  const dots = indicators
    ? slides.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sn-carousel-dot';
        b.setAttribute('aria-label', L.goTo(i + 1, slides.length));
        b.addEventListener('click', () => go(i));
        indicators.append(b);
        return b;
      })
    : [];

  const padStart = () => parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
  const startEdge = (rect, rtl) => (rtl ? -rect.right : rect.left);
  function measure() {
    const rtl = isRTL(track);
    const base = startEdge(track.getBoundingClientRect(), rtl) + padStart();
    return slides.map((s) => startEdge(s.getBoundingClientRect(), rtl) - base);
  }
  function go(i) {
    const index = clamp(i, 0, slides.length - 1);
    const offsets = measure();
    track.scrollBy({ left: isRTL(track) ? -offsets[index] : offsets[index], behavior: behaviour() });
  }
  function sync() {
    const offsets = measure();
    const index = nearestIndex(offsets, 0);
    const max = track.scrollWidth - track.clientWidth;
    const atStart = Math.abs(track.scrollLeft) <= 1;
    const atEnd = Math.abs(track.scrollLeft) >= max - 1;
    prev?.setAttribute('aria-disabled', String(atStart));
    next?.setAttribute('aria-disabled', String(atEnd));
    // At the very end, the last slide may not reach the start edge: it is still the current one.
    const shown = atEnd && max > 0 ? slides.length - 1 : index;
    if (shown === current) return;
    current = shown;
    dots.forEach((d, i) => (i === shown ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    onChange(shown);
  }
  const schedule = perFrame(sync);
  const step = (delta) => (e) => {
    if (e.currentTarget.getAttribute('aria-disabled') === 'true') return;
    go(current + delta);
  };
  const offs = [listen(track, { scroll: schedule }, PASSIVE)];
  if (prev) offs.push(listen(prev, { click: step(-1) }));
  if (next) offs.push(listen(next, { click: step(1) }));
  const resize = new ResizeObserver(schedule);
  resize.observe(track);
  sync();

  return {
    go,
    get index() {
      return current;
    },
    destroy() {
      schedule.cancel();
      offs.forEach((off) => off());
      resize.disconnect();
      dots.forEach((d) => d.remove());
      for (const [a, v] of saved) v === null ? track.removeAttribute(a) : track.setAttribute(a, v);
      track.classList.remove('sn-carousel');
    },
  };
}

/* ── collapsingHeader ────────────────────────────────────────────────────── */

/**
 * A large title that folds into the bar as content scrolls under it, tied to the scroll
 * position rather than played on a timer. scroll.css drives it with a scroll-driven animation
 * where the browser has them (off the main thread); elsewhere this sets --sn-collapse (0 to 1)
 * from a passive scroll listener. When scrolling stops halfway, it settles open or folded
 * (iOS-style; Apple's behaviour was not re-read for this file); not under reduced motion.
 *
 *   collapsingHeader(view, { distance: 52 })
 *
 * `view` holds the bar, the title and the content that scrolls under them, so the bar can
 * stay stuck to the top for the whole length of the content (scroll.css: .sn-largetitle):
 *   <div class="sn-largetitle">
 *     <div class="sn-largetitle-bar"><span class="sn-largetitle-small" aria-hidden="true">Inbox</span></div>
 *     <h1 class="sn-largetitle-title">Inbox</h1>
 *     …content…
 *   </div>
 * The h1 stays the heading throughout; the small copy is decoration.
 * `scroller`: the scrolling element, or null for the page.
 */
export function collapsingHeader(header, { scroller = null, distance = 52, settle = true } = {}) {
  header.classList.add('sn-largetitle');
  header.style.setProperty('--sn-collapse-distance', `${distance}px`);
  const source = scroller ?? document.scrollingElement;
  const target = scroller ?? document;
  const native = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()');
  const offs = [];
  let schedule = null;
  if (!native) {
    header.dataset.fallback = '';
    schedule = perFrame(() => header.style.setProperty('--sn-collapse', collapseProgress(source.scrollTop, distance).toFixed(3)));
    offs.push(listen(target, { scroll: schedule }, PASSIVE));
    schedule();
  }
  if (settle) {
    offs.push(
      onScrollEnd(target, () => {
        if (prefersReducedMotion()) return;
        const to = settleTarget(source.scrollTop, distance);
        if (to !== null) source.scrollTo({ top: to, behavior: 'smooth' });
      }),
    );
  }
  return {
    destroy() {
      schedule?.cancel();
      offs.forEach((off) => off());
      header.classList.remove('sn-largetitle');
      delete header.dataset.fallback;
      header.style.removeProperty('--sn-collapse');
      header.style.removeProperty('--sn-collapse-distance');
    },
  };
}

/* ── pullToRefresh ───────────────────────────────────────────────────────── */

/**
 * Pull down at the top of a scroller to refresh: 1:1 to the threshold, resisting beyond it,
 * a haptic as it arms, refresh on release (gestures.md §8). Touch only; the `button` you pass
 * does the same for mouse, keyboard and switch users, and is not optional in spirit.
 *
 *   pullToRefresh(list, { onRefresh: () => fetchNew(), button: refreshButton })
 *
 * No touch event is ever cancelled. While the scroller is at its top, scroll.css sets
 * `touch-action: pan-x pan-down` on it, so the browser keeps every upward drag (scrolling down)
 * and hands the downward one to this code as pointer events; once scrolled, touch-action is
 * normal again. `onRefresh` returns a promise; the indicator spins until it settles.
 * Untested on real phones; whether iOS Safari honours the directional pan values was not
 * checked, and where it does not, the button is the way.
 */
export function pullToRefresh(el, { onRefresh = async () => {}, threshold = 64, button = null, labels = {}, feedback = defaultFeedback } = {}) {
  const L = { pull: 'Pull to refresh', release: 'Release to refresh', refreshing: 'Refreshing', done: 'Up to date', ...labels };
  const children = [...el.childNodes];
  el.classList.add('sn-ptr');
  const indicator = document.createElement('div');
  indicator.className = 'sn-ptr-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  indicator.innerHTML = '<svg class="sn-ptr-glyph" viewBox="0 0 24 24"><path class="sn-ptr-arrow" d="M12 5v13M6.5 12.5L12 18l5.5-5.5"/><circle class="sn-ptr-spinner" cx="12" cy="12" r="8" pathLength="1"/></svg><span class="sn-ptr-label"></span>';
  const content = document.createElement('div');
  content.className = 'sn-ptr-content';
  content.append(...children);
  el.replaceChildren(indicator, content);
  const text = indicator.querySelector('.sn-ptr-label');

  let state = 'idle';
  let from = null;
  const set = (next, pull = 0) => {
    state = next;
    el.dataset.state = next;
    el.style.setProperty('--sn-pull', `${pull.toFixed(1)}px`);
    el.style.setProperty('--sn-pull-progress', Math.min(1, pull / threshold).toFixed(3));
    text.textContent = { idle: L.pull, pulling: L.pull, armed: L.release, refreshing: L.refreshing, done: L.done }[next];
  };
  const atTop = () => el.scrollTop <= 0;
  const markTop = () => el.toggleAttribute('data-at-top', atTop());

  async function refresh() {
    if (state === 'refreshing') return;
    set('refreshing', threshold);
    el.setAttribute('aria-busy', 'true');
    button?.setAttribute('aria-disabled', 'true');
    announce(L.refreshing);
    try {
      await onRefresh();
      set('done', threshold);
      feedback.play('success');
      announce(L.done);
      await new Promise((r) => setTimeout(r, 600));
    } finally {
      el.removeAttribute('aria-busy');
      button?.removeAttribute('aria-disabled');
      set('idle', 0);
    }
  }

  const offs = [
    listen(el, { scroll: markTop }, PASSIVE),
    listen(el, {
      pointerdown: (e) => {
        if (e.pointerType !== 'touch' || state !== 'idle' || !atTop()) return;
        from = e.clientY;
      },
      pointermove: (e) => {
        if (from === null) return;
        const pull = pullDistance(e.clientY - from, threshold);
        if (pull <= 0) return set('idle', 0);
        const armed = pull >= threshold;
        if (armed !== (state === 'armed')) feedback.play(armed ? 'rigid' : 'light');
        set(armed ? 'armed' : 'pulling', pull);
      },
      pointerup: () => {
        if (from === null) return;
        from = null;
        if (state === 'armed') refresh();
        else set('idle', 0);
      },
      pointercancel: () => {
        from = null;
        if (state === 'pulling' || state === 'armed') set('idle', 0);
      },
    }),
  ];
  if (button) offs.push(listen(button, { click: () => button.getAttribute('aria-disabled') !== 'true' && refresh() }));
  markTop();
  set('idle', 0);

  return {
    refresh,
    get state() {
      return state;
    },
    destroy() {
      offs.forEach((off) => off());
      el.classList.remove('sn-ptr');
      el.removeAttribute('data-state');
      el.removeAttribute('data-at-top');
      el.replaceChildren(...children);
    },
  };
}

/* ── rememberScroll ──────────────────────────────────────────────────────── */

/**
 * Keep a scroll position across reloads and back-and-forward navigations, for a scroller the
 * browser does not restore itself (an inner panel, or a page whose content arrives late).
 * Saves to sessionStorage on scroll (debounced) and on pagehide; restore() puts it back, once
 * the content it refers to exists. Pass a virtual list as `list` to save the first row and the
 * offset into it instead of pixels, which survives rows being measured differently next time.
 * Storage can be blocked (private modes): then it does nothing, quietly.
 *
 *   const memory = rememberScroll(panel, 'orders');  …render…  memory.restore();
 */
export function rememberScroll(el, key, { list = null, storage = null } = {}) {
  const store = (() => {
    try {
      return storage ?? window.sessionStorage;
    } catch {
      return null;
    }
  })();
  const id = `sn-scroll:${key}`;
  const node = el === window || el === document ? document.scrollingElement : el;
  let timer = 0;
  const save = () => {
    clearTimeout(timer);
    const record = { top: node.scrollTop, left: node.scrollLeft, ...(list ? list.anchor : {}) };
    try {
      store?.setItem(id, JSON.stringify(record));
    } catch {
      /* storage full or blocked: nothing to do */
    }
  };
  const target = node === document.scrollingElement ? window : node;
  const offs = [
    listen(target, { scroll: () => { clearTimeout(timer); timer = setTimeout(save, 150); } }, PASSIVE),
    listen(window, { pagehide: save }),
  ];
  return {
    save,
    restore() {
      let record = null;
      try {
        record = readScrollRecord(store?.getItem(id));
      } catch {
        record = null;
      }
      if (!record) return false;
      if (list && record.index !== undefined) list.scrollToAnchor(record);
      else node.scrollTo({ top: record.top, left: record.left, behavior: 'auto' });
      return true;
    },
    forget() {
      try {
        store?.removeItem(id);
      } catch {
        /* ignore */
      }
    },
    destroy() {
      clearTimeout(timer);
      offs.forEach((off) => off());
    },
  };
}

/* ── frameMonitor ────────────────────────────────────────────────────────── */

/**
 * For development: how often the display refreshes and how many frames came late, measured
 * from requestAnimationFrame's own timestamps (MDN: every callback in a frame shares one).
 * Reports every `windowMs` through `onUpdate(stats)` (see frameStats()), plus `loaf`, the count
 * of long animation frames over 50 ms where the browser reports them (Chromium).
 *
 *   const monitor = frameMonitor({ onUpdate: (s) => (badge.textContent = `${s.hz} Hz · ${s.late} late`) });
 *
 * It keeps a frame loop running, which costs battery: never ship it switched on. A hidden tab
 * pauses requestAnimationFrame (MDN), and the gap is not counted. Many displays lower their
 * rate when nothing moves (ProMotion goes down to 24 Hz: WWDC21 10147), and Low Power Mode or
 * "Limit Frame Rate" caps them at 60, so read the figure while something is moving.
 */
export function frameMonitor({ onUpdate = () => {}, windowMs = 1000 } = {}) {
  let id = 0;
  let last = null;
  let since = null;
  let intervals = [];
  let loaf = 0;
  let observer = null;
  if (typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
    observer = new PerformanceObserver((list) => {
      loaf += list.getEntries().length;
    });
  }
  const tick = (t) => {
    if (last !== null) intervals.push(t - last);
    last = t;
    since ??= t;
    if (t - since >= windowMs) {
      onUpdate({ ...frameStats(intervals), loaf: observer ? loaf : null });
      intervals = [];
      loaf = 0;
      since = t;
    }
    id = requestAnimationFrame(tick);
  };
  const hidden = () => {
    if (document.hidden) {
      last = null;
      since = null;
      intervals = [];
    }
  };
  const api = {
    start() {
      if (id) return api;
      observer?.observe({ type: 'long-animation-frame', buffered: false });
      document.addEventListener('visibilitychange', hidden);
      id = requestAnimationFrame(tick);
      return api;
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
      last = since = null;
      intervals = [];
      observer?.disconnect();
      document.removeEventListener('visibilitychange', hidden);
      return api;
    },
    get running() {
      return id !== 0;
    },
    destroy() {
      api.stop();
    },
  };
  return api.start();
}
