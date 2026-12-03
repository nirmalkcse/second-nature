import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/squircle.js (import 'second-nature-design/squircle').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/**
 * iOS-style continuous corner.
 *
 * Construction follows the one Figma published in "Desperately seeking
 * squircles" (and the MIT-licensed figma-squircle by Tien Pham): each corner is
 * a circular arc covering 90°·(1 − smoothing), joined to the edges by cubic
 * béziers that ramp curvature gradually.
 *
 * @param {number} width
 * @param {number} height
 * @param {number} radius     nominal corner radius, as you would give border-radius
 * @param {number} smoothing  0 = plain rounded rect, 0.6 ≈ iOS, 1 = maximum
 */
export function continuousCornerPath(width: number, height: number, radius: number, smoothing?: number): string;

/**
 * Rectangle with superellipse corners:  |x/r|ⁿ + |y/r|ⁿ = 1
 *
 *   exponent 2  → circular arcs (plain border-radius)
 *   exponent 4  → CSS `corner-shape: squircle`
 *   exponent 2^k → CSS `corner-shape: superellipse(k)`
 *
 * Note that `radius` here is the size of the corner *box*. A squircle in the
 * same box as a circle looks tighter, because it hugs the corner more closely.
 * See `matchCircularRadius` to keep the perceived roundness.
 */
export function superellipsePath(width: number, height: number, radius: number, options?: { exponent?: string; segments?: number }): any;

/**
 * The corner-box size that makes a superellipse corner look as round as a
 * circular one of `radius` (same distance from the corner point to the curve's
 * apex). For a squircle this is ≈ 1.84 × radius.
 */
export function matchCircularRadius(radius: number, exponent?: number): number;

/**
 * Concentric corner radius: the radius a shape needs so that it sits evenly
 * inside its container. inner = outer − gap, never below `minimum`.
 */
export function concentricRadius(outerRadius: number, gap: number, minimum?: number): number;

/**
 * Keep an element clipped to a continuous corner as it resizes.
 * clip-path also clips box-shadow and borders: put the shadow on a wrapper
 * with `filter: drop-shadow(…)`, or draw the shape as an SVG background.
 *
 * @returns {() => void} call to stop observing
 */
export function applySquircle(el: HTMLElement, options?: { radius?: number; smoothing?: number }): () => void;
