import type { Spring, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/craft.js (import 'second-nature-design/craft').
// Written from the source and its JSDoc.

/** Anything with play(name): the feedback object from feedback.js, or your own. */
export interface FeedbackPlayer {
  play(name: string): any;
}

/** The nearest step to `value`, counted from `min`. */
export function detent(value: number, options?: { min?: number; max?: number; step?: number }): number;

/**
 * Lands a throw exactly on a stop and still feels like a free glide. Velocity is in units per
 * second. Too slow or backwards: `fallback`.
 */
export function landingSpring(distance: number, velocity: number, fallback?: Spring): Spring;

/** Is p inside the triangle a, b, c? Points are [x, y], in any winding. */
export function inTriangle(p: [number, number], a: [number, number], b: [number, number], c: [number, number]): boolean;

/** A card `offset` places from the front. `x` is in card widths. */
export function depthTransform(offset: number): { x: number; scale: number; dim: number; opacity: number; z: number };

/** The radius of a dot that covers `coverage` (0 to 1) of a square cell. */
export function dotRadius(coverage: number, cell: number): number;

/** Falls smoothly from 1 at the centre to 0 at `radius`. */
export function falloff(distance: number, radius: number): number;

/**
 * One highlight for a row of items. It travels to what is pointed at or focused, and rests on the
 * one whose ARIA state says it is current. ink: true copies the labels, so a letter turns to
 * --sn-c-glide-ink exactly where the edge crosses it.
 */
export function glideHighlight(
  container: HTMLElement,
  options?: { items?: string; follow?: 'pointer' | 'current'; ink?: boolean },
): Controller & {
  /** After the items change. */
  refresh(): void;
};

export interface RulerOptions {
  min?: number;
  max?: number;
  /** The detents. */
  step?: number;
  /** Marks per step. */
  ticks?: number;
  /** Units between labels. */
  major?: number;
  /** Units for Page Up and Page Down. Default: `major`. */
  page?: number;
  /** Pixels between marks. */
  pitch?: number;
  value?: number;
  /** The accessible name. */
  label?: string | null;
  /** Labels and the spoken value. */
  format?: (value: number) => string;
  /** The raw position, on every frame that the scale moves. */
  onSlide?: (value: number) => void;
  /** Each detent as it passes. */
  onInput?: (value: number) => void;
  /** The value at rest. */
  onChange?: (value: number) => void;
  feedback?: FeedbackPlayer;
}

/** Pick a value by sliding a graduated scale under a fixed hairline. role="slider". */
export function ruler(el: HTMLElement, options?: RulerOptions): Controller & {
  readonly value: number;
  set(value: number, options?: { jump?: boolean }): void;
};

/** A front card with its neighbours receding. The children are the cards; all but the front are inert. */
export function depthCarousel(
  el: HTMLElement,
  options?: {
    index?: number;
    label?: string | null;
    prev?: HTMLButtonElement | null;
    next?: HTMLButtonElement | null;
    onChange?: (index: number, card: HTMLElement) => void;
    feedback?: FeedbackPlayer;
  },
): Controller & { readonly index: number; go(index: number): void };

/** A soft surface that dents under the finger, follows it and springs back. */
export function plush(el: HTMLElement, options?: { feedback?: FeedbackPlayer }): Controller;

/** Light from 0 to 1 at a position from 0 to 1, or null for no dot. */
export type LightSource = (u: number, v: number) => number | null;

export interface HalftoneOptions {
  source?: LightSource | HTMLImageElement | HTMLCanvasElement | null;
  /** Pixels between dots, along the turned grid. */
  cell?: number;
  /** Any CSS colour. Default: the canvas's own `color`. */
  ink?: string | null;
  /** How much a dot grows at the pointer. 0 turns the pointer off. */
  swell?: number;
  radius?: number;
}

/**
 * A picture as dots whose size carries the tone. Dark ink dots the shadows and light ink the
 * lights. An image keeps its alt text; name a canvas yourself.
 */
export function halftone(
  target: HTMLImageElement | HTMLCanvasElement,
  options?: HalftoneOptions,
): Controller & { readonly canvas: HTMLCanvasElement; update(options?: HalftoneOptions): void };

/**
 * A headline whose letters gain weight near the pointer. Without a weight axis, on touch or under
 * reduced motion it does nothing; `active` says whether it took hold, once the font has loaded.
 */
export function weightField(
  el: HTMLElement,
  options?: { to?: number; radius?: number },
): Controller & { readonly active: boolean };

/** Overlapped avatars that spread, the pointed one lifted and named. */
export function avatarFan(
  group: HTMLElement,
  options?: { gap?: number; lift?: number; grow?: number },
): Controller & { close(): void };

/** Submenus that forgive a pointer cutting the corner. `patience` is in milliseconds. */
export function safeTriangle(menu: HTMLElement, options?: { patience?: number }): Controller & { close(): void };

/** The lifted look for a list that uses reorderable() from fidget.js. `max` is the tilt in degrees. */
export function liftDrag(list: HTMLElement, options?: { max?: number }): Controller;
