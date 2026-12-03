// Shared types for the second-nature-design declarations.

/** A colour in OKLCH: l lightness 0 to 1, c chroma 0 to about 0.37, h hue in degrees 0 to 360. */
export interface OKLCH {
  l: number;
  c: number;
  h: number;
}

/**
 * Any colour the library reads: "#rgb", "#rrggbb", "oklch(L C H)" (L as 0 to 1 or a percentage),
 * or an OKLCH object. The API layer (the package main) also reads "white" and "black".
 */
export type Colour = string | OKLCH;

/** A damped spring. duration is the perceptual duration in seconds; bounce runs from -1 to 1. */
export interface Spring {
  mass: number;
  stiffness: number;
  damping: number;
  /** 1 is critically damped (no overshoot); below 1 overshoots. */
  dampingRatio: number;
  duration: number;
  bounce: number;
}

/** A point as [x, y]. */
export type Point = [number, number] | number[];

/** What every interactive helper returns: call destroy() to remove its listeners and styles. */
export interface Controller {
  destroy(): void;
  [member: string]: any;
}

/** One contrast check inside a palette. ratio is WCAG 2 (1 to 21); lc is APCA. */
export interface PaletteCheck {
  mode: 'light' | 'dark';
  what: string;
  ratio: number;
  lc: number;
  need: number;
  pass: boolean;
  /** Present when a miss is a design note rather than a failure. */
  advice?: string;
}

/** assets/color.js palette(): OKLCH scales of twelve steps each. */
export interface PaletteResult {
  scales: Record<string, { light: OKLCH[]; dark: OKLCH[] }>;
  checks: PaletteCheck[];
  onAccent: { light: string; dark: string };
}
