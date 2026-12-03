import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/fidget.js (import 'second-nature-design/fidget').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/**
 * Angular velocity in degrees per second from pointer samples `[x, y, timeMs]` taken around
 * a centre. Clockwise on screen is positive, as in tactile.js `angleAt`.
 */
export function angularVelocity(samples: any, cx?: number, cy?: number): any;

/** Speed of a coasting wheel after `t` seconds: exponential decay, `friction` per second. */
export function coastVelocity(velocity: number, friction: number, t: number): any;

/** How far a wheel released at `velocity` (units/s) has turned after `t` seconds. */
export function coastAngle(velocity: number, friction: number, t: number): any;

/** Where the coast ends: velocity ÷ friction. Decide where a spin lands from this. */
export function restAngle(velocity: number, friction: number): any;

/**
 * A magnetic detent. Outside `radius` of the nearest step the value is untouched; inside, it
 * is drawn toward the step, more strongly the closer it gets. Continuous at the radius and
 * monotonic for strength below 1, so the thumb never jumps and never moves backwards.
 */
export function attract(value: number, step: number, radius: number, strength?: number, origin?: number): any;

/** The finger distance that `rubberband()` in physics.js turns into `shown`. Its inverse. */
export function unband(shown: number, dimension: number, coefficient?: number): any;

/** Frequency ratio for the nth pop of a run: one semitone a pop by default, capped at `cap` pops. */
export function runPitch(index: number, semitones?: number, cap?: number): any;

/** A copy of `list` with the item at `from` moved to `to`. Indices are clamped. */
export function arrayMove(list: HTMLElement, from: number, to: number): any;

/**
 * The slot a dragged item belongs in. It takes a neighbour's place when its leading edge
 * passes that neighbour's midpoint. `offset` is how far it has been dragged (down is positive),
 * `sizes` the heights of every item in order, `gap` the space between them.
 */
export function indexFromOffset(from: number, offset: number, sizes: any, gap?: number): any;

/** How far item `index` steps aside while the item from `from` hovers over slot `to`. */
export function shiftFor(index: number, from: number, to: number, span: number): any;

/** The offset at which a dragged item sits exactly in slot `to`. */
export function landingOffset(from: number, to: number, sizes: any, gap?: number): any;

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
export function spinnable(el: HTMLElement, options?: { friction?: number; detents?: number; angle?: number; nudge?: any; impulse?: number; maxVelocity?: number; tickRate?: number; label?: any; format?: any; onSpin?: (...args: any[]) => any; onRest?: (...args: any[]) => any; feedback?: any }): Controller;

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
export function detentSlider(el: HTMLElement, options?: { min?: number; max?: number; step?: number; value?: any; capture?: number; strength?: number; inset?: number; edge?: number; label?: any; format?: (...args: any[]) => any; onChange?: (...args: any[]) => any; onCommit?: (...args: any[]) => any; feedback?: any }): Controller;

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
export function elastic(el: HTMLElement, options?: { reach?: number; resistance?: number; axis?: string; threshold?: number; spring?: Spring; label?: any; onMove?: (...args: any[]) => any; onRelease?: (...args: any[]) => any; onTrigger?: any; feedback?: any }): Controller;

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
export function popGrid(container: HTMLElement, options?: { count?: number; columns?: number; label?: string; runGapMs?: number; semitones?: number; onPop?: (...args: any[]) => any; onChange?: (...args: any[]) => any; feedback?: any }): any;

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
export function swipeAction(row: HTMLElement, options?: { content?: any; actions?: any; width?: number; commitAt?: number; fullAt?: number; slop?: number; onPrimary?: (...args: any[]) => any; onOpenChange?: (...args: any[]) => any; feedback?: any }): Controller;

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
export function reorderable(list: HTMLElement, options?: { handle?: any; label?: (...args: any[]) => any; onReorder?: (...args: any[]) => any; feedback?: any }): Controller;
