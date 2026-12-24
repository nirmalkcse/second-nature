import type { Point } from './common.js';
// Type declarations for skills/second-nature/assets/simulate.js (import 'second-nature-design/simulate').
// Written from the source and its JSDoc. Units are metres, kilograms, seconds and newtons, Y up.

/** A place or a direction, as [x, y, z]. */
export type Vec3 = [number, number, number] | number[];

/** A sine of whole turns that gives the same bits on every machine. */
export function wave(turns: number): number;

/** What a pixel is worth when `px` pixels stand for `m` metres. `gravity` is in px/s². */
export function metres(m: number, px: number): {
  scale: number;
  gravity: number;
  toPx(metres: number): number;
  toMetres(px: number): number;
};

/* ── Wind ── */

export interface WindOptions {
  /** Mean, m/s, at the height of the scene. A forecast is for 10 m up: use 0.5 to 0.7 of it. */
  speed?: number;
  /** Where it blows to, as a unit vector. */
  heading?: Vec3;
  /** Standard deviation over mean: 0.1 open sea, 0.2 to 0.3 a garden, 0.4 a street. */
  gust?: number;
  /** Metres of air in a typical gust, about 5 times the height above ground. */
  scale?: number;
  seed?: number;
  samples?: number;
  spacing?: number;
}

export interface Wind {
  /** May be changed while it blows, as may `gust` and `heading`. */
  speed: number;
  gust: number;
  heading: Vec3;
  /** The gusts along the wind, unit variance, one value every `spacing` metres: ready for a texture. */
  readonly table: Float32Array;
  readonly length: number;
  readonly spacing: number;
  /** Metres of air that have gone by. */
  travelled: number;
  advance(dt: number): void;
  /** Velocity of the air at a place, written into `out`. */
  at<T extends { [i: number]: number }>(out: T, x?: number, y?: number, z?: number): T;
}

/** Gusts with the spectrum of real wind, carried across the scene at the mean speed. */
export function createWind(options?: WindOptions): Wind;

/* ── Things to bump into ── */

/** Returns the distance to a surface, negative inside, and writes the way out into `n`. */
export interface Collider {
  (x: number, y: number, z: number, n: number[]): number;
  /** The space it fills, low corner then high. Without it, everything is tested against it. */
  box?: number[];
}

/** The ground, at height y. */
export function floor(y?: number): Collider;
/** A solid ball that things land on. */
export function ball(x: number, y: number, z: number, r: number): Collider;
/** A round bar from a to b. */
export function rod(a: Vec3, b: Vec3, r: number): Collider;
/** An open basket standing at y, h high: radius r at the foot and `top` at the rim. */
export function tub(x: number, y: number, z: number, r: number, h: number, top?: number, base?: number): Collider;

/* ── Rope, cloth and soft shapes ── */

export interface Fabric {
  /** Dry weight, kg/m². */
  density: number;
  /** N per metre of width. */
  stretch: number;
  shear: number;
  /** N·m. */
  bend: number;
}

export type FabricName = 'voile' | 'silk' | 'percale' | 'linen' | 'terry' | 'denim';

/** Weight and stiffness of real cloth. */
export const FABRICS: Readonly<Record<FabricName, Fabric>>;

/** What every simulation here has in common, and all that play() and bake() ask for. */
export interface Simulation {
  /** Seconds in one step. */
  readonly dt: number;
  /** True when nothing moves: step() then costs nothing. */
  asleep: boolean;
  /** Something is in the hand. */
  readonly held?: boolean;
  /** Numbers a particle or body in state(). */
  readonly stride?: number;
  step(): void;
  /** Work out what to draw, `a` (0 to 1) of the way from the last step to this one. */
  blend(a?: number): any;
  state?(): ArrayLike<number> & Iterable<number>;
  wake?(): void;
}

/** One rope, cloth or soft shape in a world. Its particles are `first` to `first + count - 1`. */
export interface Body {
  readonly kind: 'rope' | 'cloth' | 'soft';
  readonly first: number;
  readonly count: number;
  radius: number;
  /** Whether it meets the colliders. */
  collide: boolean;
  /** Whether it meets other cloth, when the world has a `thickness`. */
  touch: boolean;
  /** Its own list, used in place of the world's. */
  colliders?: Collider[];
}

export interface Rope extends Body {
  readonly kind: 'rope';
  /** Rest length, slack included. */
  readonly length: number;
}

export interface Cloth extends Body {
  readonly kind: 'cloth';
  readonly cols: number;
  readonly rows: number;
  readonly width: number;
  readonly height: number;
  readonly fabric: Fabric;
  drag: number;
  lift: number;
  /** kg of water per m² it now holds. */
  readonly water: number;
  /** The particle nearest to (u, v), each 0 to 1. */
  at(u: number, v: number): number;
  /** Make it wet: kg of water per m². */
  soak(water: number): void;
}

export interface SoftShape extends Body {
  readonly kind: 'soft';
  pressure: number;
}

export interface RopeOptions {
  from: Vec3;
  to: Vec3;
  /** Points. 10 to 20 for a cord, 40 to 80 for a long line. */
  count?: number;
  /** kg per metre. */
  weight?: number;
  /** EA, in newtons. */
  stiffness?: number;
  /** N·m². 0 is limp. */
  bend?: number;
  rub?: number;
  /** 0.03 makes it 3% longer than the gap. */
  slack?: number;
  radius?: number;
  pinned?: 'both' | 'one' | 'none';
  collide?: boolean;
  touch?: boolean;
}

export interface ClothOptions {
  cols?: number;
  rows?: number;
  width?: number;
  height?: number;
  /** The corner it hangs from. */
  from?: Vec3;
  /** Where the point at (u, v) starts, in place of hanging from `from`. */
  at?: ((u: number, v: number) => Vec3) | null;
  /** Return false to leave that part out: a shirt, a pennant. */
  shape?: ((u: number, v: number) => boolean) | null;
  fabric?: FabricName | Partial<Fabric>;
  /** Strain at which a thread breaks: 0.15 is 15%. 0 never tears. */
  tear?: number;
  /** How many times softer a thread is when pushed than when pulled. */
  squash?: number;
  /** 0 to 1: how fast ripples die, leaving swing and fall alone. */
  rub?: number;
  drag?: number;
  lift?: number;
  radius?: number;
  collide?: boolean;
  touch?: boolean;
  free?: boolean;
}

export interface SoftOptions {
  /** The outline, anticlockwise. */
  points: Point[];
  density?: number;
  /** 0 a bag of water, 0.02 jelly, 1 rigid. */
  firmness?: number;
  /** 1.2 blows it up. */
  pressure?: number;
  squash?: number;
  stretch?: number;
  rub?: number;
  radius?: number;
  collide?: boolean;
  touch?: boolean;
}

/** A peg or a hook. */
export interface Link {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  t: number;
  length: number;
  compliance: number;
  /** Lets go above this many newtons. */
  strength: number;
  onBreak: ((link: Link) => void) | null;
  /** Its load now, in newtons, smoothed. */
  force: number;
  cut(): void;
}

/** A pinch of particles in the hand. */
export interface Hold {
  readonly index: number[];
  readonly body: Body;
  /** Where it is being taken. */
  readonly to: number[];
  move(x: number, y: number, z?: number): void;
  release(): void;
  [own: string]: any;
}

export interface WorldOptions {
  /** m/s². For a canvas with Y down use [0, 9.81, 0]. */
  gravity?: Vec3;
  dt?: number;
  /** 8 suits cloth, 16 a rope with a heavy weight on it. */
  substeps?: number;
  /** Share of speed lost in a second, about. */
  damping?: number;
  friction?: number;
  /** Keeps cloth out of cloth: 0.75 to 0.95 of the grid spacing. 0 turns it off. */
  thickness?: number;
  colliders?: Collider[];
  /** m/s below which everything may fall asleep. */
  sleepSpeed?: number;
}

export interface World extends Simulation {
  readonly count: number;
  /** Blended positions to draw, 3 numbers a particle. Fetch it again after adding a body. */
  readonly view: Float32Array;
  readonly position: Float64Array;
  readonly velocity: Float64Array;
  readonly inverseMass: Float64Array;
  readonly bodies: Body[];
  readonly links: Link[];
  colliders: Collider[];
  wind: Wind | null;
  /** How many threads have broken. */
  readonly torn: number;
  readonly held: boolean;
  readonly stride: 3;
  rope(options: RopeOptions): Rope;
  cloth(options?: ClothOptions): Cloth;
  soft(options: SoftOptions): SoftShape;
  /** Joins pairs of particles edge to edge, as a seam. */
  sew(pairs: [number, number][]): object;
  /** Nails a particle where it is, or at `to`. */
  pin(particle: number, to?: Vec3 | null): void;
  unpin(particle: number): void;
  /** Holds particle `a` within `length` of the point `t` of the way from b to c. */
  link(
    a: number,
    b: number,
    options?: {
      c?: number;
      t?: number;
      length?: number;
      compliance?: number;
      strength?: number;
      onBreak?: ((link: Link) => void) | null;
    },
  ): Link;
  /** The nearest particle, or -1. With `project`, distances are measured on screen. */
  pick(
    x: number,
    y: number,
    options?: {
      z?: number;
      within?: number;
      project?: ((x: number, y: number, z: number, out: number[]) => any) | null;
      only?: ((body: Body, particle: number) => boolean) | null;
    },
  ): number;
  bodyOf(particle: number): Body;
  grab(particle: number, options?: { radius?: number; compliance?: number }): Hold;
  /** False at an edge that has torn. */
  whole(edge: number): boolean;
  wake(): void;
  blend(a?: number): Float32Array;
  state(): Float64Array;
}

/** Ropes, cloth and soft shapes from particles and constraints (XPBD, small steps). */
export function createWorld(options?: WorldOptions): World;

/* ── Rigid shapes in the plane ── */

export interface RigidOptions {
  x?: number;
  y?: number;
  /** Radians. */
  angle?: number;
  vx?: number;
  vy?: number;
  spin?: number;
  /** A disc. */
  r?: number;
  /** A box, with `h`. */
  w?: number;
  h?: number;
  /** A convex outline, anticlockwise. */
  points?: Point[] | null;
  /** kg/m². */
  density?: number;
  friction?: number;
  /** Share of the speed it keeps. */
  bounce?: number;
  /** Never moves. */
  fixed?: boolean;
  /** Anything else is kept on the body. */
  [own: string]: any;
}

export interface Rigid {
  readonly id: number;
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  readonly asleep: boolean;
  /** Where to draw it. */
  readonly view: { x: number; y: number; angle: number };
  [own: string]: any;
}

export interface Bodies extends Simulation {
  /** In no fixed order: use `id`. */
  readonly list: Rigid[];
  readonly held: boolean;
  readonly stride: 3;
  add(options?: RigidOptions): Rigid;
  remove(body: Rigid): void;
  /** The body under a point, or the nearest within reach. */
  pick(x: number, y: number, options?: { within?: number }): Rigid | null;
  /** Pull a body by the point (x, y) with a damped spring. `strength` is in times its own weight. */
  grab(
    body: Rigid,
    x?: number,
    y?: number,
    options?: { hertz?: number; strength?: number },
  ): { move(x: number, y: number): void; release(): void; [own: string]: any };
  wake(): void;
  blend(a?: number): void;
  /** x, y and angle of every body, in the order they were added. */
  state(): Float64Array;
}

/** Discs, boxes and convex shapes: friction, bounce, stacks, sleep. */
export function createBodies(options?: {
  gravity?: Point;
  dt?: number;
  substeps?: number;
  /** m/s. Slower hits do not bounce. */
  bounceAbove?: number;
  /** Stiffness of a contact. */
  hertz?: number;
  sleepAfter?: number;
}): Bodies;

/* ── Many at once ── */

export interface Flock extends Simulation {
  readonly count: number;
  readonly view: Float32Array;
  readonly position: Float64Array;
  readonly velocity: Float64Array;
  /** Something to keep away from. */
  threat: { x: number; y: number; z?: number; reach: number } | null;
  blend(a?: number): Float32Array;
  state(): Float64Array;
}

/** Birds, fish or people that steer by their seven nearest neighbours. */
export function createFlock(options?: {
  count?: number;
  /** [w, h] or [w, h, d]. */
  box?: number[];
  sight?: number;
  gap?: number;
  speed?: number;
  /** Most acceleration, m/s². */
  agility?: number;
  separation?: number;
  alignment?: number;
  cohesion?: number;
  seed?: number;
  dt?: number;
}): Flock;

export interface Particles extends Simulation {
  /** Living points are 0 to count − 1, with no gaps. */
  readonly count: number;
  readonly view: Float32Array;
  readonly velocity: Float64Array;
  readonly age: Float32Array;
  readonly life: Float32Array;
  /** One number of yours a point, such as a colour or a size. */
  readonly look: Float32Array;
  /** The seeded random, so that what you emit is repeatable too. */
  random(): number;
  /** Returns its index, or -1 when full. */
  emit(
    x: number,
    y: number,
    z?: number,
    vx?: number,
    vy?: number,
    vz?: number,
    seconds?: number,
    look?: number,
  ): number;
  blend(a?: number): Float32Array;
  state(): Float64Array;
}

/** Many short-lived points: dust, sparks, rain, confetti. `drag` is 1/s. */
export function createParticles(options?: {
  capacity?: number;
  gravity?: Vec3;
  drag?: number;
  wind?: Wind | null;
  seed?: number;
  dt?: number;
}): Particles;

export interface Water extends Simulation {
  readonly cols: number;
  readonly rows: number;
  /** Blended heights in metres, row by row. */
  readonly view: Float32Array;
  readonly height: Float32Array;
  /** Press (or, with a negative depth, lift) a round patch. The level stays. */
  drop(x: number, y: number, radius?: number, depth?: number): void;
  /** Something drawn through the surface. */
  drag(x: number, y: number, dx: number, dy: number, radius?: number): void;
  /** Slope at a cell: the normal is (−out[0], 1, −out[1]). */
  slope<T extends { [i: number]: number }>(out: T, col: number, row: number): T;
  blend(a?: number): Float32Array;
  state(): Float32Array;
}

/** A water surface as a grid of heights. `speed` is that of its waves, m/s. */
export function createWater(options?: {
  cols?: number;
  rows?: number;
  spacing?: number;
  speed?: number;
  damping?: number;
  dt?: number;
}): Water;

/* ── Running and holding ── */

export interface Loop {
  readonly paused: boolean;
  readonly running: boolean;
  /** 0.5 to 1: the share of full resolution to draw at. */
  readonly quality: number;
  pause(): void;
  resume(): void;
  /** Call after changing anything. */
  wake(): void;
  /** Run on unseen, then draw once. */
  settle(seconds: number): void;
  destroy(): void;
}

/** Fixed steps, blended frames. Stops at rest, off screen and in a hidden tab, and does not start with reduced motion. */
export function play(
  sim: Simulation | Simulation[],
  draw: (seconds: number) => void,
  options?: {
    el?: Element | null;
    /** Seconds to run unseen first. */
    still?: number;
    onQuality?: ((quality: number) => void) | null;
    autoplay?: boolean;
  },
): Loop;

/** The ring that arrow keys move, in px within the element. */
export interface Mark {
  x: number;
  y: number;
  held: boolean;
  on: boolean;
  set: boolean;
}

/** Take hold of any point with pointer or keyboard. */
export function grabbable(
  el: HTMLElement,
  sim: World | Bodies,
  options: {
    /** What is at this pixel: a particle or a body, or null. */
    pick: (x: number, y: number) => number | Rigid | null;
    /** px to scene units. */
    toSim?: (x: number, y: number, held: any) => number[];
    /** Passed to sim.grab(). */
    grab?: { radius?: number; compliance?: number; hertz?: number; strength?: number };
    /** px an arrow key moves; Shift moves four times as far. */
    stride?: number;
    onGrab?: ((held: any) => void) | null;
    onMove?: ((held: any, x: number, y: number) => void) | null;
    onDrop?: ((held: any) => void) | null;
    onMark?: ((mark: Mark) => void) | null;
  },
): { readonly held: any; readonly mark: Mark; drop(): void; destroy(): void };

/* ── Recording ── */

export interface Recording {
  readonly frames: number;
  /** Numbers in a frame. */
  readonly count: number;
  readonly stride: number;
  readonly fps: number;
  readonly loop: boolean;
  readonly seconds: number;
  readonly low: number;
  readonly unit: number;
  readonly data: Int16Array;
  /** Values at t seconds, blended between frames, written into `out`. */
  at(t: number, out?: Float32Array): Float32Array;
}

/** Run a simulation now and keep what it did. `loop` is the seconds of overlap that close it. */
export function bake(
  sim: Simulation,
  options?: { seconds?: number; fps?: number; loop?: number; before?: ((frame: number) => void) | null },
): Recording;

/** A recording as one line of text. */
export function packBake(recording: Recording): string;
/** The recording back from the text that packed it. */
export function unpackBake(text: string): Recording;

/** Body `i` of a createBodies() recording, for element.animate(). */
export function bakedKeyframes(
  recording: Recording,
  i: number,
  options?: { scale?: number; flip?: boolean; tolerance?: number; x?: number; y?: number },
): { offset: number; transform: string; easing: string }[];

/** An outline through the particles in `order`: one SVG path string a frame. */
export function bakedPaths(
  recording: Recording,
  order: number[],
  options?: { scale?: number; flip?: boolean; closed?: boolean; x?: number; y?: number; digits?: number },
): string[];

/* ── Drawing ── */

export interface ClothMesh {
  readonly position: Float32Array;
  readonly normal: Float32Array;
  readonly uv: Float32Array;
  readonly index: Uint16Array | Uint32Array;
  readonly cols: number;
  readonly rows: number;
  /** Call after blend(), then upload position and normal. */
  update(): ClothMesh;
}

/** Positions, normals and UVs for WebGL, refined to a smooth surface. */
export function clothMesh(world: World, cloth: Cloth, options?: { refine?: number }): ClothMesh;

/** Scene to canvas px, written into `out`. */
export type Project = (x: number, y: number, z: number, out: number[]) => any;

/** A cloth on a 2D canvas, far patches first, lit by how it faces the light. */
export function drawCloth(
  ctx: CanvasRenderingContext2D,
  world: World,
  cloth: Cloth,
  look?: {
    x?: number;
    y?: number;
    scale?: number;
    refine?: number;
    light?: Vec3;
    /** [r, g, b] of the cloth at (u, v), read once. null leaves it out. */
    paint?: (u: number, v: number) => number[] | null;
    project?: Project | null;
  },
): void;

/** A rope as one smooth line. Set the stroke yourself. */
export function drawRope(
  ctx: CanvasRenderingContext2D,
  world: World,
  rope: Rope,
  options?: { x?: number; y?: number; scale?: number; project?: Project | null },
): void;
