import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/physics.js (import 'second-nature-design/physics').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/**
 * @param {number} duration  Perceptual duration in seconds. Not the settle time:
 *                           a spring has no fixed end, it just gets close.
 * @param {number} bounce    0 = no overshoot (critically damped). 0.15 = a little,
 *                           0.3 = clearly bouncy. Above ~0.4 looks like a toy.
 *                           Negative values over-damp (slower, flatter).
 */
export function springFromBounce(duration?: number, bounce?: number): Spring;

/** The other direction: physical parameters → duration / bounce. */
export function springFromPhysical(options?: { mass?: Spring; stiffness?: number; damping?: number }): any;

/**
 * Named springs. `smooth`, `snappy`, `bouncy` and `interactive` mirror the
 * SwiftUI presets; the rest are role-based starting points. Tune by feel.
 */
export const SPRINGS: { readonly micro: { readonly mass: number; readonly stiffness: number; readonly damping: number; readonly dampingRatio: number; readonly duration: number; readonly bounce: number }; readonly swift: { readonly mass: number; readonly stiffness: number; readonly damping: number; readonly dampingRatio: number; readonly duration: number; readonly bounce: number }; readonly smooth: { readonly mass: number; readonly stiffness: number; readonly damping: number; readonly dampingRatio: number; readonly duration: number; readonly bounce: number }; readonly snappy: { readonly mass: number; readonly stiffness: number; readonly damping: number; readonly dampingRatio: number; readonly duration: number; readonly bounce: number }; readonly bouncy: { readonly mass: number; readonly stiffness: number; readonly damping: number; readonly dampingRatio: number; readonly duration: number; readonly bounce: number }; readonly release: { readonly mass: number; readonly stiffness: number; readonly damping: number; readonly dampingRatio: number; readonly duration: number; readonly bounce: number }; readonly interactive: { readonly mass: number; readonly stiffness: number; readonly damping: number; readonly dampingRatio: number; readonly duration: number; readonly bounce: number } };

/**
 * State of a spring at time t.
 * @returns {{ value: number, velocity: number }}
 */
export function springAt(t: number, options?: { from?: { value: number; velocity: number }; to?: number; velocity?: number; spring?: Spring }): { value: number, velocity: number };

/**
 * Seconds until the spring stays within `restDelta` of the target.
 * Useful for CSS durations; never gate user input on it.
 */
export function settleTime(options?: { from?: number; to?: number; velocity?: number; spring?: Spring; restDelta?: any }): any;

/**
 * @returns {{ easing: string, durationMs: number }}
 *   e.g. `transition: transform ${durationMs}ms ${easing}`
 */
export function springToCSS(spring?: Spring, options?: { tolerance?: number }): { easing: string, durationMs: number };

/**
 * Rubber-banding: the further you pull past an edge, the less it follows.
 * It approaches `dimension` but never reaches it, so it always gives a little.
 *
 * @param {number} overshoot   distance past the edge (signed)
 * @param {number} dimension   size of the view along this axis
 * @param {number} coefficient 0.55 is the classic scroll-view feel
 */
export function rubberband(overshoot: number, dimension: number, coefficient?: number): number;

/** Follow 1:1 inside [min, max]; resist progressively outside it. */
export function rubberbandClamp(value: number, min: number, max: number, dimension?: any, coefficient?: number): number;

/** Fraction of velocity kept per millisecond, as scroll views define it. */
export const DECELERATION: { readonly normal: number; readonly fast: number };

/**
 * How far momentum will carry something released at `velocity` (units/s).
 * Decide where a flick lands from this, not from where the finger let go.
 */
export function project(velocity: number, decelerationRate?: any): number;

/** State of a free glide (inertial scrolling) at time t. */
export function decayAt(t: number, options?: { from?: { value: number; velocity: number }; velocity?: number; decelerationRate?: any }): any;

/** The value in `points` closest to `value`. */
export function nearest(points: any, value: number): number;

/** VelocityTracker: see the header of assets/physics.js. */
export class VelocityTracker {
  constructor(...args: any[]);
  [member: string]: any;
}

/** prefersReducedMotion: see the header of assets/physics.js. */
export function prefersReducedMotion(): boolean;

/**
 * Drive a value with a spring.
 *
 *   const a = animate({ from: 0, to: 300, velocity: 1200, onUpdate: v => … });
 *   a.retarget(0);   // changes its mind mid-flight, keeps its velocity
 *   a.stop();        // returns { value, velocity } so a drag can take over
 *
 * Under prefers-reduced-motion the spring loses its bounce: the element still
 * arrives where physics says it should, without the overshoot.
 */
export function animate(options?: { from?: number; to?: number; velocity?: number; spring?: Spring; onUpdate?: (...args: any[]) => any; onComplete?: (...args: any[]) => any; restDelta?: number; restSpeed?: number; respectReducedMotion?: boolean }): any;

/**
 * Glide with momentum, then settle. If the glide would leave [min, max] it
 * hands its remaining velocity to a spring pulling back to the edge, which is
 * the bounce you feel at the end of a scroll.
 */
export function decay(options?: { from?: number; velocity?: number; decelerationRate?: any; min?: any; max?: any; edgeSpring?: Spring; onUpdate?: (...args: any[]) => any; onComplete?: (...args: any[]) => any; restSpeed?: number }): any;

/**
 * @param {HTMLElement} el
 * @param {object} o
 * @param {'x'|'y'} [o.axis='y']
 * @param {[number, number]|(() => [number, number])} [o.bounds]  resting range; outside it rubber-bands.
 *        Pass a function when the range depends on layout, so it survives a resize.
 * @param {number[]|(() => number[])|null} [o.snap]  rest only on these values
 * @param {number} [o.initial=0]
 * @param {number} [o.slop=4]                px of movement before a press becomes a drag
 * @param {object} [o.spring]                spring used after release
 * @param {HTMLElement} [o.handle=el]        element that receives the pointer
 * @param {(value:number, state:{dragging:boolean, velocity:number})=>void} [o.onUpdate]
 * @param {(e:{value:number, velocity:number, projected:number, target:number})=>number|void} [o.onRelease]
 *        return a number to override where it settles
 * @param {(target:number)=>void} [o.onSettle]
 */
export function draggable(el: HTMLElement, o?: Record<string, any>): Controller;

/**
 * Where a slider/swipe would be a moment after release, as a 0–1 fraction of
 * its track:  (distance + lookahead × speed) ÷ track
 *
 * Compare the result against a commit threshold. A slow, deliberate drag has
 * to physically reach it; a confident flick gets there on momentum. Raise the
 * threshold for consequential actions (≈0.85 for "power off"), lower it for
 * harmless ones (≈0.5).
 */
export function projectedProgress(distance: number, velocity: number, track: HTMLElement, lookahead?: number): number;

/**
 * A threshold that learns from hesitation. While `dwelling` is true it moves
 * a fraction of the way toward `ceiling` on every update; otherwise it falls
 * back toward `floor`. Use it when one gesture has two meanings separated by
 * a pause (flick = go home, pause = show switcher): the longer someone
 * lingers, the more clearly they mean the second, so the easier it gets.
 */
export function adaptiveThreshold(options?: { floor?: number; ceiling?: number; rate?: number }): any;

/**
 * @param {object} o
 * @param {number} [o.maxChange=1]      largest step the displayed value may take
 * @param {number} [o.intervalMs=1000]  at most one step per interval
 * @param {'down'|'up'|null} [o.monotonic=null]  refuse to move the other way
 * @returns {(raw:number, nowMs?:number)=>number} feed it raw values, show its output
 */
export function displayFilter(options?: { maxChange?: number; intervalMs?: number; monotonic?: any }): (raw:number, nowMs?:number)=>number;

/** Half-periods in ms. Close to one another, deliberately not equal. */
export const JIGGLE: { readonly xMs: number; readonly yMs: number; readonly tiltMs: number; readonly shift: number; readonly tiltDeg: number };

/**
 * Start jiggling an element (edit mode, "something here can be rearranged").
 * Runs on the compositor via the Web Animations API.
 *
 * @param {Element} el
 * @param {object} [o]
 * @param {number} [o.size=1]      size in grid units; tilt is divided by it
 * @param {number} [o.amount=1]    overall intensity
 * @returns {() => void} stop
 */
export function jiggle(el: Element, options?: { size?: number; amount?: number }): () => void;
