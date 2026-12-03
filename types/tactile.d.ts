import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/tactile.js (import 'second-nature-design/tactile').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/** Snap a value to the nearest step, measured from `origin`. Avoids 0.30000000000000004. */
export function snapTo(value: number, step: number, origin?: number): any;

/** How many detents lie between two values. Drives one tick per step, however fast the hand moves. */
export function detentsCrossed(previous: number, next: HTMLElement, step: number, origin?: number): any;

/** The angle in degrees of a point around a centre, 0 at twelve o'clock, clockwise positive, −180…180. */
export function angleAt(x: number, y: number, cx: number, cy: number): any;

/** The shortest signed turn from one angle to another, so crossing ±180° does not jump. */
export function angleDelta(from: number, to: number): any;

/**
 * A matcher for a sequence of keys. Feed it each key; it returns true on the key that
 * completes the sequence. A wrong key restarts it (and may itself be the first key).
 */
export function sequenceMatcher(sequence: string): any;

/** KONAMI: see the header of assets/tactile.js. */
export const KONAMI: readonly string[];

/**
 * The basic unit of feeling. Down: scale to `depth` in about 100 ms. Up: spring back.
 * The answer comes on the press, not on the click, so the control feels held.
 * Prefer CSS :active where it is enough; use this when you need the spring on release,
 * or a press that follows the finger off the element and cancels.
 */
export function pressable(el: HTMLElement, options?: { depth?: number; feedback?: any; haptic?: any }): Controller;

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
export function dial(el: HTMLElement, options?: { min?: number; max?: number; step?: number; value?: any; sweep?: number; label?: any; onChange?: (...args: any[]) => any; onCommit?: (...args: any[]) => any; format?: (...args: any[]) => any; feedback?: any }): Controller;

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
export function scrubber(el: HTMLElement, options?: { min?: any; max?: any; step?: number; value?: number; pixelsPerStep?: number; slop?: number; label?: any; format?: (...args: any[]) => any; render?: (...args: any[]) => any; onChange?: (...args: any[]) => any; onCommit?: (...args: any[]) => any; feedback?: any }): Controller;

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
export function holdToConfirm(el: HTMLElement, options?: { duration?: number; onConfirm?: (...args: any[]) => any; onHint?: (...args: any[]) => any; onProgress?: (...args: any[]) => any; feedback?: any }): Controller;

/**
 * The element leans toward a pointer that comes near, and springs home when it leaves.
 * It makes a target easier to hit (it meets the hand part-way) and gives the cursor
 * something to play with. Pointer devices only; it does nothing on touch or under
 * reduced motion. Keep `strength` low: past about 0.35 the target runs away from clicks.
 *
 *   magnetic(button, { strength: 0.25, radius: 90 })
 */
export function magnetic(el: HTMLElement, options?: { strength?: number; radius?: number; spring?: Spring }): Controller;

/**
 * A card that turns a few degrees to face the pointer, with a highlight that moves
 * across it as a real glossy surface would. For one hero object, not for a grid of them.
 * Exposes --tilt-x and --tilt-y (0…1 across the element) for a highlight gradient:
 *   background: radial-gradient(circle at calc(var(--tilt-x) * 100%) calc(var(--tilt-y) * 100%), #fff3, transparent 60%);
 * Pointer devices only. The parent needs `perspective: 800px` (or so).
 */
export function tilt(el: HTMLElement, options?: { max?: number; spring?: Spring }): Controller;

/**
 * Run something when a key sequence is typed. For easter eggs: a reward for the curious
 * that nobody needs and nobody is blocked by. Ignores keys typed into fields.
 * Load whatever the egg shows inside `fn` (a dynamic import), so it costs nothing until found.
 *
 *   secret(KONAMI, () => import('./confetti.js').then(m => m.fire()))
 */
export function secret(sequence: string, fn: (...args: any[]) => any, options?: { target?: any }): Controller;
