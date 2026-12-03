import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/scroll.js (import 'second-nature-design/scroll').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/**
 * Which rows of a fixed-height list to draw. `end` is exclusive. `first` and `last` are the
 * rows actually in view; `overscan` rows either side are drawn too, so a fast scroll does not
 * show blank space before the next frame fills it.
 *   fixedWindow({ scrollTop: 1000, viewport: 400, itemSize: 40, count: 10000, overscan: 5 })
 *   → { start: 20, end: 40, first: 25, last: 34, offset: 800, total: 400000 }
 */
export function fixedWindow(options: { scrollTop?: number; viewport?: number; itemSize?: any; count?: number; overscan?: number }): any;

/** Running offsets: result[i] is where row i starts, result[n] the total height. */
export function prefixSums(sizes: any): any;

/** The row under a position: the largest i with offsets[i] <= y. Binary search, O(log n). */
export function indexAt(offsets: any, y: number): any;

/** fixedWindow() for rows of different heights, from prefixSums() offsets. */
export function variableWindow(options: { scrollTop?: number; viewport?: number; offsets?: any; overscan?: number }): any;

/**
 * Heights of rows that are measured as they appear. Unmeasured rows count at `estimate`.
 * set() returns how far the row's bottom edge moved, so a list can keep what the person is
 * reading still when a row above it turns out taller or shorter than guessed.
 */
export class SizeCache {
  constructor(...args: any[]);
  [member: string]: any;
}

/**
 * How far to move scrollTop after rows were measured, so the row at `anchor` stays where the
 * person sees it: the sum of the changes above it. Browsers do this themselves for ordinary
 * content (scroll anchoring); a virtual list positions rows with transforms, which anchoring
 * ignores, so it does it here and opts out of the browser's with overflow-anchor: none.
 *   anchorShift([[2, +20], [7, -4], [30, +10]], 10) → 16
 */
export function anchorShift(changes: any, anchor: any): any;

/** The scrollTop that brings row [top, top + size) into a viewport, or null if it is already in. */
export function revealOffset(top: number, size: number, scrollTop: number, viewport: number, align?: string): any;

/** The index of the snap position nearest `value`. */
export function nearestIndex(positions: any, value: number): any;

/** How far a header has collapsed: 0 open, 1 folded, over `distance` px of scroll. */
export function collapseProgress(scrollTop: number, distance: number): any;

/**
 * Where a collapsing header should come to rest when scrolling stops between open and folded:
 * the nearer end, or null when it is already at one (or past the header).
 */
export function settleTarget(scrollTop: number, distance: number): any;

/**
 * The pull a person sees for a finger travel of `dy`: 1:1 up to `threshold`, then resisting,
 * so it always gives a little and never runs away (rubberband() from physics.js).
 *   pullDistance(40, 64) → 40      pullDistance(200, 64) → about 111
 */
export function pullDistance(dy: number, threshold?: number, range?: number): any;

/** Common display refresh rates, in Hz (24 for ProMotion's floor, WWDC21 10147; 144 per MDN). */
export const REFRESH_RATES: readonly number[];

/** A measured frame interval to the nearest common refresh rate, if within 4%; otherwise the measured rate. */
export function nominalRate(intervalMs: number): any;

/**
 * What a run of frame intervals (ms between requestAnimationFrame timestamps) says.
 * The display's rate comes from the median interval, which ignores the slow frames being
 * counted. A frame is late when it took more than 1.5 budgets, so at least one refresh went
 * by with nothing new; `dropped` estimates how many refreshes were missed in all.
 *   frameStats([8.3, 8.4, 8.3, 25, 8.3]) → { hz: 120, late: 1, dropped: 2, … }
 */
export function frameStats(intervals: any): any;

/** A saved scroll position, checked: { top, left } or null for anything else. */
export function readScrollRecord(text: string): any;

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
export function virtualList(el: HTMLElement, options?: { count?: number; itemSize?: number; estimateSize?: number; overscan?: number; render?: (...args: any[]) => any; label?: any; onActivate?: any }): any;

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
export function snapCarousel(track: HTMLElement, options?: { prev?: HTMLElement | null; next?: HTMLElement | null; indicators?: HTMLElement | null; label?: any; labels?: Record<string, any>; onChange?: (...args: any[]) => any }): Controller;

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
export function collapsingHeader(header: HTMLElement, options?: { scroller?: HTMLElement | null; distance?: number; settle?: boolean }): Controller;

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
export function pullToRefresh(el: HTMLElement, options?: { onRefresh?: (...args: any[]) => any; threshold?: number; button?: HTMLElement | null; labels?: Record<string, any>; feedback?: any }): Controller;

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
export function rememberScroll(el: HTMLElement, key: string, options?: { list?: HTMLElement | null; storage?: any }): any;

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
export function frameMonitor(options?: { onUpdate?: (...args: any[]) => any; windowMs?: number }): any;
