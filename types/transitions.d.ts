import type { Spring, Controller } from './common.js';
import type { FeedbackPlayer } from './craft.js';
// Type declarations for skills/second-nature/assets/transitions.js (import 'second-nature-design/transitions').
// Written from the source and its JSDoc.

/** The characters a flap turns through, ending on `to`. Long ways round are sampled down to `most`. */
export function flapSequence(from: string, to: string, charset: string, most?: number): string[];

/** One frame of decodeText: one cell per character of `to`. */
export function decodeFrame(
  from: string,
  to: string,
  head: number,
  lead?: number,
): { char: string; state: 'set' | 'flux' | 'old' }[];

/** Folded paper at `progress` 0 (shut) to 1 (flat). Angles are in degrees; `turns` are relative to the panel before. */
export function foldGeometry(
  progress: number,
  heights: number[],
): { angle: number; height: number; turns: number[]; shade: number };

/** Where each notice sits, newest first. `y` is the distance up from the bottom edge. */
export function stackLayout(
  heights: number[],
  options?: { open?: boolean; limit?: number; gap?: number; peek?: number; shrink?: number },
): { y: number; scale: number; opacity: number; clip: number }[];

/** The outline of a wipe as clip-path polygons, one per keyframe, all with the same number of points. */
export function wipeFrames(
  edge: 'ink' | 'blinds',
  options: { x: number; y: number; width: number; height: number; seed?: number; frames?: number; slats?: number },
): string[];

export type WipeEdge = 'circle' | 'ink' | 'blinds';

export interface WipeOptions {
  /** Changes the theme, synchronously. */
  apply?: () => void;
  /** Where it grows from. Default: the toggle. */
  origin?: Element | { x: number; y: number } | null;
  edge?: WipeEdge;
}

/** Change the theme as one event that grows from the control that caused it. */
export function themeWipe(
  toggle: HTMLElement | null,
  options?: WipeOptions & { seed?: number; soft?: number },
): Controller & { run(options?: WipeOptions): any };

/** A change of text still on its way. */
export interface TextChange extends Controller {
  /** Resolves when the new text is at rest. */
  readonly finished: Promise<any>;
}

/** Settle into new text from the leading edge, with no change of layout. Screen readers get only the result. */
export function decodeText(el: HTMLElement, text: string, options?: { lead?: number; tickMs?: number }): TextChange;

/** A caption exchanged word by word behind a mask, while its width springs to fit. */
export function swapText(el: HTMLElement, next: string): TextChange;

/** A row leaves, the gap closes, and undo opens it again. `carry` moves along with the list. */
export function collapseRemove(
  item: HTMLElement,
  options?: { carry?: HTMLElement[]; feedback?: FeedbackPlayer },
): Controller & { readonly removed: boolean; undo(): void };

/**
 * A card that becomes its detail view, and the way back. Parts are paired by data-sn-part; inside
 * the detail, [data-sn-back] closes it.
 */
export function sharedExpand(
  card: HTMLElement,
  detail: HTMLElement,
  options?: { trigger?: HTMLElement | null; onOpen?: () => void; onClose?: () => void },
): Controller & { open(): Promise<void>; close(): Promise<void> };

/** A line drawn by scroll, or once on arrival. */
export function drawLine(path: SVGGeometryElement, options?: { with?: 'scroll' | 'view' }): Controller;

/** A <details> that opens like folded paper. */
export function foldPanel(
  details: HTMLDetailsElement,
  options?: { panels?: number; spring?: Spring },
): Controller & { toggle(open?: boolean): void };

/** The default characters of a flap, in turning order. */
export const FLAPS: string;

/** A status or a time on turning flaps. */
export function splitFlap(
  el: HTMLElement,
  value?: string,
  options?: { charset?: string; length?: number; turnMs?: number; staggerMs?: number; live?: boolean },
): Controller & { readonly value: string; set(value: string): void };

export interface NoticeOptions {
  /** The label of one button. */
  action?: string;
  onAction?: () => void;
  /** Milliseconds on show; Infinity keeps it until it is dismissed. */
  duration?: number;
}

/** Several notices as a deck that fans open. Every clock stops while it is open. */
export function toastStack(
  host: HTMLElement,
  options?: { limit?: number; duration?: number; label?: string; closeLabel?: string; feedback?: FeedbackPlayer },
): Controller & { push(message: string, options?: NoticeOptions): Controller & { element: HTMLElement; dismiss(): void }; readonly size: number; clear(): void };
