import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/feedback.js (import 'second-nature-design/feedback').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/** createFeedback: see the header of assets/feedback.js. */
export function createFeedback(options?: Record<string, any>): any;

/** A shared instance for the common case. */
export const feedback: { readonly types: readonly string[]; readonly configure: (...args: any[]) => any; readonly config: { readonly haptics: boolean; readonly sound: boolean; readonly volume: number; readonly minIntervalMs: number }; readonly play: (...args: any[]) => any };

/**
 * Controller rumble for games and TV interfaces (Gamepad API).
 * `weak` is the high-frequency motor (texture, UI ticks), `strong` the
 * low-frequency one (impacts). Keep UI rumble short and weak; save strong for
 * things that would be heavy in the world.
 */
export function rumble(gamepad: Gamepad, options?: { durationMs?: number; weak?: number; strong?: number }): any;
