import type { Point } from './common.js';
// Type declarations for skills/second-nature/assets/story.js (import 'second-nature-design/story').
// Written from the source and its JSDoc. story.js imports physics.js and shapes.js. It does not use choreo.js,
// but any ease from choreo.js fits wherever an Ease is asked for here.

/** Progress from 0 to 1 in, progress out. */
export type Ease = (p: number) => number;

/** One leg of a scene. With `to` it moves there; without it the picture holds. */
export interface Beat {
  /** Progress of the scene at the end of this beat, 0 to 1. It never runs backwards. */
  to?: number;
  /** How much scrolling it takes, in heights of the window. Default 0.5. */
  screens?: number;
  /** How long it takes as a film. Default four seconds for each screen. */
  seconds?: number;
  ease?: Ease;
}

export interface Hold { from: number; to: number; p: number; t: number; seconds: number }

/** Distance to progress, with holds where the picture stands still. */
export function pace(beats?: readonly Beat[]): {
  legs: Array<{ s: number; t: number; screens: number; seconds: number; p: number; to: number; ease: Ease }>;
  holds: Hold[];
  screens: number;
  seconds: number;
  at(screens: number): number;
};

/** How long a caption has to stand. Pass the words, or how many there are. */
export function readingTime(words: string | number, options?: { perMinute?: number; glance?: number; screensPerSecond?: number }): { words: number; seconds: number; screens: number };

/** A round thing, or anything with a middle, a size and a turn: pixels from the middle of the frame, degrees. */
export interface Shape { x: number; y: number; r: number; turn?: number }

export type SegueKind = 'cut' | 'match' | 'pass' | 'hole' | 'whip' | 'iris' | 'blinds' | 'doors' | 'light';

/** A shape, a function of the frame, or a selector of an element inside the scene's own [data-picture]. */
export type ShapeSource = Shape | string | ((width: number, height: number) => Shape);

/** How one scene hands over to the next. */
export interface SegueSpec {
  kind?: SegueKind;
  /** Scrolling it takes. Default 0.7. */
  screens?: number;
  /** Seconds as a film. Default 1.2. */
  seconds?: number;
  /** match: the shape in the outgoing scene. hole: the hole. iris: where it closes. pass, whip: 'left' or 'right'. */
  from?: ShapeSource | 'left' | 'right';
  /** match: the shape in the incoming scene. iris: where it opens. */
  to?: ShapeSource;
  /** Seconds before the cut at which onCue is called. Default 0.4. */
  lead?: number;
  /** match: extra turn in degrees over the whole move. */
  spin?: number;
  /** pass: half the width of the thing going by, in pixels, and how far its edge leans. */
  wide?: number;
  lean?: number;
  /** hole: how much larger the scene behind starts out. */
  grow?: number;
  /** whip: how far it goes past the mark, as a share of the frame. */
  over?: number;
  /** blinds */
  slats?: number;
  stagger?: number;
  /** doors: shut on the old scene instead of opening on the new one. */
  shut?: boolean;
  /** light: the share of the time that is dark. */
  gap?: number;
}

export interface SceneSpec {
  /** Taken from the section when left out. */
  id?: string;
  /** For the scene list. Taken from the scene's heading when left out. */
  name?: string;
  beats?: readonly Beat[];
  segue?: SegueSpec;
  camera?: readonly CameraPose[];
}

export interface PlannedScene {
  id: string;
  index: number;
  /** Screens. */
  from: number;
  to: number;
  /** Seconds. */
  start: number;
  end: number;
  holds: Array<{ from: number; to: number; at: number; p: number; seconds: number }>;
  /** Where links, steps and stills land: the middle of the first hold. */
  rest: { from: number; to: number; at: number; p: number; seconds: number };
  own: ReturnType<typeof pace>;
}

export interface PlannedCut extends SegueSpec { kind: SegueKind; index: number; from: any; to: any; mid: number; start: number; end: number }

/** Where the story is. */
export interface Spot {
  index: number;
  /** Progress of the scene, 0 to 1. */
  p: number;
  /** The segue in progress, or null. */
  cut: PlannedCut | null;
  /** How far through the segue, 0 to 1. The scene changes at 0.5. */
  q: number;
  screens: number;
  seconds: number;
}

export interface Plan {
  scenes: PlannedScene[];
  cuts: PlannedCut[];
  screens: number;
  seconds: number;
  secondsAt(screens: number): number;
  screensAt(seconds: number): number;
  /** Writes into `out` and returns it. With `stills`, each scene stands at its hold and cuts are plain. */
  at(screens: number, out?: Partial<Spot>, stills?: boolean): Spot;
}

/** Scenes and the segues between them, on one line of screens and one of seconds. */
export function plan(scenes: readonly SceneSpec[]): Plan;

/** A damped follower. Changes `state` and returns it. The same at any frame rate for a steady scroll. */
export function chase<T extends { x: number; v: number; goal: number }>(state: T, goal: number, dt: number, half?: number): T;

/** Part of the way from one shape to another; size grows by equal ratios. */
export function between(a: Shape, b: Shape, p: number, out?: Partial<Shape>): Required<Shape>;

export interface Move { x: number; y: number; scale: number; turn: number }

/** The move, about the middle of the frame, that lays `shape` exactly on `onto`. */
export function align(shape: Shape, onto: Shape, out?: Partial<Move>): Move;

/** One outline turning into another. Lists of points about their own middle. */
export function matchOutline(a: Point[], b: Point[], p: number, options?: { points?: number }): Point[];

export interface Placed extends Move { show: boolean; light: number; clip: string }
export interface Pose { a: Placed; b: Placed; top: 'a' | 'b'; shape?: Shape; pass?: number; speed?: number }

export const SEGUES: Readonly<Record<SegueKind, (p: number, options: any, a: Placed, b: Placed, out: Pose) => void>>;

/** How to place, clip and light the outgoing scene a and the incoming scene b. Reuse `out` to allocate nothing. */
export function segue(kind: SegueKind, p: number, options: { w: number; h: number; from?: any; to?: any } & Omit<SegueSpec, 'from' | 'to'>, out?: any): Pose;

/** `at` is progress; x and y are travel in pixels of the picture. */
export interface CameraPose { at: number; x?: number; y?: number; zoom?: number; turn?: number; ease?: Ease }
export interface Camera { x: number; y: number; zoom: number; turn: number }

export function cameraTrack(poses: readonly CameraPose[]): { at(p: number, out?: Partial<Camera>): Camera };

/** Where a layer goes. depth 1 is the subject, 4 is four times as far away. */
export function parallax(camera: Camera, depth?: number, out?: Partial<Move>): Move;

/** Named hands on one camera; write() adds them and calls you once. */
export function composer(write: (camera: Camera) => void): { set(name: string, offset: Partial<Camera>): void; remove(name: string): boolean; write(): Camera };

/** Which of `count` pages is up at p. */
export function flip(p: number, count: number, holds?: Record<number, number>): number;

export interface StoryState extends Spot {
  /** Screens a second. */
  velocity: number;
  direction: 1 | -1;
  playing: boolean;
  /** Reduced motion: the scene stands at its hold. */
  still: boolean;
  /** What the segue is doing, when the scenes have their own [data-picture]. */
  pose: Pose | null;
}

export interface Film {
  readonly plan: Plan;
  readonly state: StoryState;
  readonly duration: number;
  readonly seconds: number;
  readonly playing: boolean;
  /** Only ever call this from a person's own action. */
  play(): Film;
  pause(): Film;
  toggle(): Film;
  /** Go to a second and draw it now. The same second is always the same picture. */
  seek(seconds: number, options?: { scroll?: boolean }): Film;
  /** To a scene, by index or id. */
  go(to: number | string): Film;
  /** The next hold, or the one before with -1. */
  step(by?: number): Film;
  refresh(): Film;
  destroy(): void;
}

export interface StoryOptions {
  /** One for each [data-scene] section, in order. */
  scenes?: SceneSpec[];
  /** Seconds for the picture to close half of a gap behind the page. Default 0.07. */
  half?: number;
  /** Ease onto a hold when the page comes to rest near one. Any touch cancels it. Off by default. */
  snap?: boolean | { reach?: number };
  /** An element for the scene list. Links already in it are used; otherwise a list is made. */
  list?: HTMLElement | null;
  /** Keep the scene in the address, without adding to the history. Default true. */
  link?: boolean;
  /** Jumps longer than this many screens are cuts. Default 1.6. */
  jump?: number;
  /** Name of the scene list. */
  title?: string;
  onFrame?(state: StoryState): void;
  onScene?(scene: PlannedScene, from: PlannedScene | null, state: StoryState): void;
  /** Sound leads: called `lead` seconds before a cut, with the seconds left. */
  onCue?: ((cue: { cut: PlannedCut; to: PlannedScene; in: number }) => void) | null;
  onState?(film: Film): void;
}

/** Sticky stage, scenes, captions, scene list, links, film and print, over markup that reads without script. */
export function story(root: HTMLElement, options?: StoryOptions): Film;

/** Every frame in order, for a video. */
export function frames(film: Film, options?: { fps?: number; from?: number; to?: number; ready?: Promise<unknown> }): AsyncGenerator<{ index: number; count: number; seconds: number }>;

/** Whether to begin with stills. */
export function wantsStills(): boolean;
