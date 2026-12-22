import type { Colour, OKLCH, PaletteResult } from './common.js';
// Type declarations for skills/second-nature/assets/color.js (import 'second-nature-design/color').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/** Is this OKLCH colour displayable in sRGB without clipping? */
export function inSRGB(color: Colour): boolean;

/** Reduce chroma (keeping lightness and hue) until the colour fits sRGB. */
export function fit(color: Colour): OKLCH;

/** The most chroma sRGB can show at this lightness and hue. */
export function maxChroma(l: number, h: number): number;

/** toHex: see the header of assets/color.js. */
export function toHex(color: Colour): string;

/** `oklch(62% 0.19 257)` — what to write in CSS. Values are gamut-fitted first. */
export function toCSS(color: Colour): string;

/** Accepts `#rgb`, `#rrggbb`, `oklch(L C H)` (L as 0–1 or a percentage), or an { l, c, h } object. */
export function parse(input: Colour): OKLCH;

/** WCAG 2 relative luminance, 0–1. */
export function luminance(color: Colour): number;

/** WCAG 2 contrast ratio, 1–21. Body text needs 4.5, large text and interface parts 3. */
export function contrast(a: Colour, b: Colour): number;

/**
 * APCA lightness contrast (the 0.0.98G-4g constants), as Lc. Positive: dark text on light.
 * Negative: light text on dark. Unlike the WCAG 2 ratio it knows that polarity matters and
 * that mid-tone pairs read worse than their ratio suggests. Rough guide: |Lc| 90 preferred
 * and 75 minimum for body text, 60 for large text, 45 for headlines and interface parts,
 * 30 for anything meant to be noticed, 15 for the faintest divider.
 * APCA is not part of WCAG 2: use contrast() for conformance and this for judgement.
 */
export function apca(text: Colour, background: Colour): number;

/**
 * Black or white for a label on this background. If only one reaches 4.5:1 it wins, because
 * that is the conformance line. If both do (or neither), the one with more perceptual
 * contrast wins. On mid-tone fills the two measures can disagree: white often looks better
 * on a saturated blue or red than its ratio says. When that matters, change the fill's
 * lightness until the label you want passes, instead of shipping a label that fails.
 */
export function onColor(background: Colour, options?: { dark?: string; light?: string; ratio?: number }): string;

/** Move a colour's lightness, away from the background, until it reaches the ratio. Hue is kept. */
export function ensureContrast(color: Colour, background: Colour, ratio?: number): OKLCH;

/** Hues for a scheme, in OKLCH degrees. The first is always the one you passed in. */
export function harmony(hue: number, scheme?: string): number[];

/**
 * What each of the twelve steps is for. A component picks a step by its job,
 * so any hue dropped into the same scale gives the same hierarchy.
 */
export const STEP_ROLES: readonly string[];

/**
 * Twelve steps for one hue, for light and dark appearances.
 *   hue      OKLCH hue, degrees
 *   chroma   peak chroma (the solid step). 0.01 gives a tinted neutral, 0.12–0.2 a brand colour
 *   solid    lightness of the solid step. Default 0.6 light / 0.66 dark, a level at which most hues
 *            can carry real chroma. Dark mode's solid is lighter and a little less saturated,
 *            because saturated colour on a dark ground appears to glow.
 * Step 11 is adjusted until it reaches 4.5:1 on step 2, and step 12 until it reaches 7:1.
 */
export function scale(options?: { hue?: number; chroma?: number; solid?: { light?: number; dark?: number } }): { light: OKLCH[]; dark: OKLCH[] };

/**
 * A whole palette from one colour: a neutral scale faintly tinted with the accent's hue
 * (a pure grey beside a colour reads as slightly the opposite colour), the accent scale
 * with the solid step set to the colour you gave, and the checks that matter.
 */
export function palette(options?: { accent?: Colour; neutralChroma?: number; status?: boolean }): PaletteResult;

/** The palette as custom properties using light-dark(), ready to paste into :root. */
export function paletteToCSS(result: PaletteResult, options?: { prefix?: string }): string;

/**
 * How different two colours look: straight-line distance in OKLab, times 100. About 2 is just
 * noticeable side by side; under 10 two chart series are easy to confuse; 20 and over is clearly
 * another colour.
 */
export function difference(a: Colour, b: Colour): number;

/** The colour as seen with a full colour-vision deficiency: 'protan', 'deutan', 'tritan', or 'grey' for none at all. */
export function simulate(color: Colour, type?: 'protan' | 'deutan' | 'tritan' | 'grey'): OKLCH;

/** The smallest difference between two colours across normal, protan, deutan and tritan vision. */
export function worstDifference(a: Colour, b: Colour): number;

/** Mix two colours in OKLab. `t` 0 gives the first, 1 the second. */
export function mix(a: Colour, b: Colour, t?: number): OKLCH;

/**
 * A gradient that stays colourful in the middle: hex stops, a CSS gradient with a hex fallback, and how
 * much chroma a plain RGB mix would lose at its worst point (0 to 1; over 0.4 looks grey).
 */
export function gradient(from: Colour, to: Colour, options?: { steps?: number; path?: 'shorter' | 'longer'; via?: Colour }): { stops: string[]; css: string; muddy: number };
