import type { Spring, Controller, Point } from './common.js';
// Type declarations for skills/second-nature/assets/choreo.js (import 'second-nature-design/choreo').
// Written from the source and its JSDoc.

/** Progress from 0 to 1 in, progress out. The result may pass 1 or go below 0. */
export type Ease = (p: number) => number;

/** An S curve with its two ends set apart: 0 is a hard start or stop, 1 a long, soft one. */
export function sCurve(leave?: number, arrive?: number): Ease;

/** Passes the mark by exactly `percent`, `count` swings in all, then rests exactly on 1. */
export function overshoot(percent?: number, count?: number): Ease;

/** Goes back by `percent` for `lead` of the time, then does the move with `then`. */
export function anticipate(percent?: number, options?: { lead?: number; then?: Ease }): Ease;

/** Most of the way early, then a long creep. `quick` from 4 to 16. */
export function settle(quick?: number): Ease;

/** Dropped under gravity. `keep` is the share of speed kept at each contact; `contacts` is when it hits, 0 to 1. */
export function bounce(keep?: number, count?: number): Ease & { contacts: number[] };

/** A spring from physics.js as an ease and the seconds it needs. */
export function springEase(spring?: Spring): { ease: Ease; duration: number };

/** Any ease as CSS linear(), with only the points that shape it. */
export function cssEase(ease: Ease, options?: { tolerance?: number; samples?: number }): string;

/** Starting points by material: overshoot [percent, count], largest squash, lag of a loose part in seconds. */
export const MATERIALS: Readonly<Record<
  'stone' | 'glass' | 'wood' | 'metal' | 'card' | 'paper' | 'clay' | 'leather' | 'cloth' | 'rubber' | 'jelly',
  Readonly<{ over: readonly [number, number]; squash: number; lag: number }>
>>;

/** One pose. Channels: x, y, r (degrees), s, sx, sy, kx, o (opacity), any attribute, any --property. */
export interface Pose {
  /** Seconds. */
  at: number;
  /** How slowly it leaves this pose, 0 to 1. Default 0.3. */
  out?: number;
  /** How softly it arrives in this pose, 0 to 1. Default 0.7. */
  in?: number;
  /** The whole move into this pose, instead of `out` and `in`. */
  ease?: Ease;
  /** Bows the path into this pose by this share of its length. Positive is up, or right for a vertical move. */
  arc?: number;
  /** A passing pose: goes through without stopping. */
  through?: boolean;
  /** Stays exactly here until the next pose, then jumps. */
  hold?: boolean;
  /** A number is blended; anything else is replaced on the pose. */
  [channel: string]: any;
}

export interface Keys {
  readonly names: string[];
  readonly start: number;
  readonly duration: number;
  /** Writes the channels at time t into `out` and returns it. */
  at(t: number, out?: Record<string, any>): Record<string, any>;
  /** Units per second for every numeric channel. */
  velocity(t: number, out?: Record<string, any>): Record<string, any>;
  /** When it last came to rest, or t itself while it moves. */
  restSince(t: number): number;
}

/** Poses in time, with separate ease out of and into each, arcs and passing poses. */
export function keys(poses: Pose[]): Keys;

/** Time as held drawings: each stays up for `on` frames of `fps`. `on: 0` leaves time alone. */
export function onTwos(t: number, options?: { on?: number; fps?: number; phase?: number }): number;

/** An exposure sheet: how many frames each drawing is held. */
export function exposure(holds: number[], fps?: number): { duration: number; start(i: number): number; at(t: number): number };

/** Where a hand put it down against where it meant to: each from -1 to 1, the same for the same seed and tick. */
export function wobble(seed: number, tick: number, out?: { x: number; y: number; r: number }): { x: number; y: number; r: number };

/** The same outline traced again, for drawing number `drawing`. */
export function boil(points: Point[], drawing: number, options?: { seed?: number; amount?: number; waves?: number; drawings?: number }): [number, number][];

export interface TrackOptions {
  /** Seconds, or a label. */
  at?: number | string;
  /** 24ths of a second each drawing is held on this track; 0 is smooth. Default: the timeline's. */
  on?: number;
  /** Placement error of a handled piece. Changes only while the piece moves, and only in held time. */
  wobble?: { seed?: number; px?: number; deg?: number };
}

export interface TimelineOptions {
  loop?: boolean;
  /** Fixed length in seconds. Default: the end of the last track. */
  duration?: number;
  on?: number;
  fps?: number;
  speed?: number;
  /** Seconds a change of speed or direction takes. 0 is at once. */
  inertia?: number;
  /** The time or label shown instead of playing under prefers-reduced-motion. Default: the end. */
  still?: number | string;
  /** Rests while this element is off screen. */
  view?: Element;
  respectReducedMotion?: boolean;
  onUpdate?: (time: number) => void;
  onEnd?: () => void;
}

export interface Timeline extends Controller {
  on: number;
  add(target: object, poses: Pose[] | Keys, options?: TrackOptions): Timeline;
  add(callback: (progress: number, seconds: number) => void, options: TrackOptions & { duration?: number; ease?: Ease }): Timeline;
  add(child: Timeline, options?: TrackOptions & { speed?: number }): Timeline;
  label(name: string, at?: number): Timeline;
  /** Fires going forward in play, once each pass. Scrubbing is silent. */
  cue(at: number | string, fn: () => void): Timeline;
  render(time: number, on?: number): void;
  /** Move the clock on by dt seconds: what the frame loop does. For tests and exporters. */
  advance(dt: number): void;
  seek(time: number | string): Timeline;
  play(options?: { from?: number | string; force?: boolean }): Timeline;
  pause(): Timeline;
  reverse(): Timeline;
  toggle(): Timeline;
  /** A hand takes it: spring to these values from its present speed. */
  redirect(target: object, to: Record<string, number>, options?: { spring?: Spring }): Timeline;
  /** And lets it go back to the film. */
  rejoin(target: object, options?: { spring?: Spring }): Timeline;
  readonly time: number;
  readonly duration: number;
  readonly playing: boolean;
  rate: number;
  readonly labels: Record<string, number>;
}

/** Tracks of poses, callbacks and other timelines that can be scrubbed, reversed and interrupted. */
export function timeline(options?: TimelineOptions): Timeline;

export interface Follow {
  readonly values: Float64Array;
  readonly moving: boolean;
  set(value: number): Follow;
  update(value: number, dt: number): Follow;
  /** The whole performance as a function of time, so it can be scrubbed. */
  bake(path: (t: number) => number, duration: number, options?: { fps?: number; loop?: boolean }): (t: number, part: number) => number;
}

/** Follow-through: each part chases the one before it. `lag` is how far each runs behind, in seconds. */
export function follow(
  chain: number | Element[],
  options?: { lag?: number; bounce?: number; taper?: number; nested?: boolean; write?: (part: any, value: number, index: number) => void },
): Follow;

/** Shorter by k and wider to match, so the area stays the same. */
export function squash(k: number, out?: object): { sx: number; sy: number };

export interface Stretch { along: number; across: number; angle: number; a: number; b: number; c: number; d: number }

/** Stretch along the direction of travel without turning the picture. a, b, c, d are for matrix(). */
export function stretch(vx: number, vy: number, options?: { per?: number; max?: number }, out?: object): Stretch;

/** One outline from where a thing is back to where it was a frame ago. For simple shapes and single frames. */
export function smear(points: Point[], dx: number, dy: number, options?: { taper?: number; reach?: number }): Point[];

export interface StaggerOptions {
  by?: 'index' | 'distance' | 'path' | 'reading' | 'seed';
  from?: 'start' | 'end' | 'center' | 'edges' | number | Point;
  /** The longest delay, in seconds. */
  total?: number;
  /** Seconds between neighbours in order. Default 0.04. */
  each?: number;
  path?: Point[];
  rtl?: boolean;
  /** How far apart two tops may be and still count as one row. */
  row?: number;
  seed?: number;
  ease?: Ease;
}

/** Delays in seconds, one for each item. */
export function stagger(items: number | Point[], options?: StaggerOptions): number[];

/** The moments one frame sees while the shutter is open. 180 degrees is half the frame. */
export function shutterTimes(t: number, options?: { fps?: number; angle?: number; samples?: number }, out?: number[]): number[];

/** Motion blur by averaging several moments of `draw`. */
export function shutter(
  canvas: HTMLCanvasElement | null,
  draw: (ctx: CanvasRenderingContext2D, t: number) => void,
  options?: { fps?: number; angle?: number; max?: number; width?: number; height?: number },
): Controller & { readonly canvas: HTMLCanvasElement; render(t: number, travel?: number): HTMLCanvasElement };
