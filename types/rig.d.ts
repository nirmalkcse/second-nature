// Type declarations for skills/second-nature/assets/rig.js (import 'second-nature-design/rig').
// Written from the source and its JSDoc.
// Points are flat x, y, z; rotations are quaternions x, y, z, w. In 2D, z is 0 and turns are about z.

/** Any list of numbers that can be written in place. */
export type Numbers = number[] | Float32Array | Float64Array;
/** [x, y] or [x, y, z]. */
export type Vec = number[] | Float64Array;

/* Small maths */

/** Move `x` toward `to`, halving the distance every `halflife` seconds. */
export function damp(x: number, to: number, halflife: number, dt: number): number;

/** The short way round, in radians. */
export function lerpAngle(a: number, b: number, t: number): number;

/** One exact spring step in place: `s[i]` is the value, `s[i + 1]` its velocity. */
export function springStep<T extends Numbers>(
  s: T,
  i: number,
  to: number,
  dt: number,
  /** Seconds, as in physics.js. Default 0.5. */
  duration?: number,
  /** -1 to 1, as in physics.js. Default 0, which does not overshoot. */
  bounce?: number,
): T;

/** A small seeded random source, 0 to 1. */
export function seeded(seed?: number): () => number;

/** A turn of `angle` radians about a unit axis. Default axis z. */
export function quatAxis<T extends Numbers>(out: T, angle: number, x?: number, y?: number, z?: number, o?: number): T;

/** Parent a × child b. `o`, `i` and `j` are offsets into long arrays. */
export function quatMul<T extends Numbers>(out: T, a: Numbers, b: Numbers, o?: number, i?: number, j?: number): T;

/** Turn a vector by a quaternion. */
export function quatRotate<T extends Numbers>(out: T, q: Numbers, x: number, y: number, z: number, o?: number, i?: number): T;

/** The smallest turn from direction a to direction b, of any length. */
export function quatBetween<T extends Numbers>(out: T, ax: number, ay: number, az: number, bx: number, by: number, bz: number, o?: number): T;

/** Between two quaternions the short way, at constant speed. */
export function quatSlerp<T extends Numbers>(out: T, a: Numbers, b: Numbers, t: number, o?: number, i?: number, j?: number): T;

/* Bones */

export interface BoneDef {
  name: string;
  /** Name or index of the parent, which must be listed first. Leave out for a root. */
  parent?: string | number | null;
  /** Where the bone starts, in its parent's frame. */
  at?: number[];
  /** Rest angle about z, in radians. */
  turn?: number;
  /** Full rest rotation, instead of `turn`. */
  quat?: number[];
}

export type BoneKey = string | number;

export interface Skeleton {
  readonly names: string[];
  readonly length: number;
  /** Parent index for each bone, -1 for a root. */
  readonly parent: Int16Array;
  /** Local positions and rotations: write these, then call update(). */
  pos: Float64Array;
  rot: Float64Array;
  /** World positions and rotations: read these after update(). */
  worldPos: Float64Array;
  worldRot: Float64Array;
  /** The local pose it was made in. */
  readonly rest: { pos: Float64Array; rot: Float64Array };
  /** The world pose it was made in, which skin() and createRetarget() measure from. */
  readonly bind: { pos: Float64Array; rot: Float64Array };
  /** The index of a bone. Throws when there is none by that name. */
  index(bone: BoneKey): number;
  /** Local to world, from bone `from` down the list. */
  update(from?: BoneKey): Skeleton;
  /** Set a bone's angle about z, relative to its parent. Call update() after. */
  turn(bone: BoneKey, angle: number): Skeleton;
  /** Point a bone at a place in the world. `tip` is where its far end lies in its own frame. Default: along x. */
  aim(bone: BoneKey, x: number, y: number, z?: number, tip?: Vec | null): Skeleton;
  /** A point fixed to a bone, in the world. */
  point<T extends Numbers>(out: T, bone: BoneKey, x: number, y: number, z?: number): T;
  /** Back to the rest pose. */
  reset(): Skeleton;
}

export function createSkeleton(bones: BoneDef[]): Skeleton;

/* Solvers */

/** Soft reach: `d` well inside, never quite `total`. `soft` is a length. */
export function reach(d: number, total: number, soft: number): number;

/** Two bones, exactly. Writes [mx, my, mz, ex, ey, ez] and returns how far short of the target the end is. */
export function twoBone(
  out: Numbers,
  a: Vec,
  target: Vec,
  l1: number,
  l2: number,
  /** A point the knee or elbow leans toward. */
  pole: Vec,
  /** `soft` is a share of the whole length. Default 0.04; 0 turns it off. */
  options?: { soft?: number },
): number;

/** A cone half-angle in radians, or [lo, hi] signed about z. */
export type JointLimit = number | [number, number] | null | undefined;

/** Forward and backward reaching, in place on a flat xyz list. Returns the distance left to the target. */
export function fabrik(
  points: Numbers,
  lengths: Numbers,
  target: Vec,
  options?: {
    /** One for each bone, bounding its bend from the bone before. */
    limits?: JointLimit[] | null;
    /** The direction bone 0 bends from. */
    base?: Vec | null;
    /** Default 12. */
    iterations?: number;
    /** Default 0.05, in your units. */
    tolerance?: number;
  },
): number;

/** From chain `a` (keyed) to chain `b` (solved) by turning each bone, so none shrinks on the way. */
export function blendChain<T extends Numbers>(out: T, a: Numbers, b: Numbers, w: number): T;

/* Looking */

export interface LookPart {
  /** The most it turns either way, in radians. */
  limit: number;
  /** How long it takes, in seconds. */
  duration: number;
  /** The share of its limit it is happy to hold once the slower parts arrive. Default 0.35. */
  ease?: number;
}

/** Share a look between parts, quickest first. One for yaw, one for pitch. */
export function createLook(options?: { parts?: LookPart[] }): {
  /** The parts' angles, in radians. */
  readonly out: Float64Array;
  step(dt: number, angle: number): Float64Array;
};

export interface Hold {
  /** Where the point is now. */
  readonly at: number[];
  /** True while it keeps still, false during a thrust. */
  readonly holding: boolean;
  /** How far the carrier may move before it lets go. Writable. */
  reach: number;
  /** Length of the move to the next place, in seconds. Writable. */
  thrust: number;
  /** Takes where the point would be if it were bolted on. */
  step(dt: number, x: number, y: number, z?: number): number[];
  /** Put it somewhere at once. */
  set(x: number, y: number, z?: number): void;
}

/** A point that stays put in space while its carrier moves. `lead` is how far past the carrier it goes, as a share. */
export function createHold(options?: { reach?: number; lead?: number; thrust?: number }): Hold;

/* Controls and shapes */

/** Pairs [in, out], in order of the first. */
export type Keys = [number, number][];

/** A set-driven key: a smooth curve through the keys that never runs past one. Flat outside them. */
export function driven(keys: Keys): (value: number) => number;

export interface ControlDef {
  min?: number;
  max?: number;
  /** Where it starts. Default: 0, or the nearest end of the range. */
  value?: number;
  drives: Record<string, Keys>;
}

export function createControls(
  defs: Record<string, ControlDef>,
  /** What each channel holds before any control adds to it. */
  rest?: Record<string, number>,
): {
  value: Record<string, number>;
  readonly out: Record<string, number>;
  /** Set a control inside its range. */
  set(name: string, value: number): any;
  /** Work out every channel. */
  solve(): Record<string, number>;
};

/** The numbers of an SVG path, in order. Write arc flags with spaces around them. */
export function pathValues(d: string): Float64Array;

/** The path again with new numbers in the places of the old ones. */
export function pathString(d: string, values: Numbers, digits?: number): string;

export interface Corrective {
  /** The finished look at `when`, as a whole target. */
  shape: Numbers;
  /** The weights at which it is fully in. A value under 1 makes an in-between that peaks there. */
  when: Record<string, number>;
}

/** Blend shapes over any flat list of numbers. */
export function createShapes(
  base: Numbers,
  shapes: Record<string, Numbers>,
  options?: { correctives?: Corrective[]; limits?: { of: string[]; max: number }[] },
): {
  readonly names: string[];
  /** The weights last used, after limits. */
  readonly weights: Record<string, number>;
  readonly base: Float64Array;
  /** Writes the blend into `out`. Pass `out` as `from` to add a layer to what is there. */
  apply<T extends Numbers>(out: T, weights: Record<string, number>, from?: Numbers): T;
};

/* Whole poses */

/** Mix two poses, flat lists of quaternions. `mask[i]` scales the mix for bone i. */
export function blendPose<T extends Numbers>(out: T, a: Numbers, b: Numbers, w: number, mask?: Numbers | null): T;

/** What `pose` adds to `reference`. */
export function diffPose<T extends Numbers>(out: T, pose: Numbers, reference: Numbers): T;

/** Lay an additive pose over another, by `w`. */
export function addPose<T extends Numbers>(out: T, pose: Numbers, extra: Numbers, w?: number, mask?: Numbers | null): T;

export interface RetargetLeg {
  /** The source's foot bone. */
  from: BoneKey;
  /** Our bones. */
  upper: BoneKey;
  lower: BoneKey;
  foot: BoneKey;
  /** The direction the knee points. Default [0, 0, 1]. */
  pole?: number[];
}

/** Play one skeleton's motion on another with other proportions. Pose `from`, then call apply(). */
export function createRetarget(
  from: Skeleton,
  to: Skeleton,
  options?: {
    /** { theirName: ourName }, where names differ. */
    map?: Record<string, string>;
    /** The hips. Default bone 0. */
    root?: BoneKey;
    /** Scale of the root's travel. Default: our hip height over theirs. */
    scale?: number | null;
    legs?: RetargetLeg[];
  },
): { readonly scale: number; apply(): Skeleton };

/* Spring bones and steps */

/** A chain that trails behind what carries it. */
export function createStrand(options: {
  /** Flat xyz, the first point pinned. */
  points: Numbers;
  /** 0 to 1: how much of the pose it keeps, for each 1/60 s. Default 0.12. */
  stiffness?: number;
  /** 0 to 1: how soon it settles, for each 1/60 s. Default 0.12. */
  drag?: number;
  gravity?: number[];
  /** How much softer the tip is than the root. Default 0.5. */
  taper?: number;
  /** The most a link may turn from the pose, in radians. Default 1.2. */
  swing?: number;
  /** Spheres as [x, y, z, radius]. */
  colliders?: number[][] | null;
  /** Sub-steps for each second. Default 120. */
  hz?: number;
}): {
  readonly points: Float64Array;
  /** `rest` is where the points would be if it were stiff. */
  step(dt: number, rest: Numbers, wind?: number[] | null): Float64Array;
  /** Put it on a pose with no speed. */
  reset(rest: Numbers): void;
};

/** A foot in the air at `u` 0 to 1: [share of the ground covered, share of the lift]. */
export function swingPath<T extends Numbers>(out: T, u: number, clear?: number): T;

/** Leg offsets. Biped: left, right. Quadruped: left hind, left fore, right hind, right fore. */
export const GAITS: { readonly [K in 'biped' | 'walk' | 'trot' | 'pace' | 'bound']: readonly number[] };

export interface Foot {
  x: number;
  y: number;
  z: number;
  /** 0 to 1 through the air. */
  u: number;
  /** On the ground. While true, x and z do not change. */
  down: boolean;
  [member: string]: any;
}

export interface GaitBody {
  x: number;
  z: number;
  /** Radians, 0 along x. */
  heading: number;
  /** Units a second along the heading, or along `drift`. */
  speed?: number;
  /** Radians a second. */
  turning?: number;
  /** The direction of travel when it is not the heading. */
  drift?: number;
}

/** Steps for any number of legs. A planted foot cannot slide. */
export function createGait(options: {
  legs: {
    /** [forward, side] from the body, on the ground. */
    home: [number, number];
    /** Its share of the cycle: see GAITS. */
    offset: number;
  }[];
  /** The share of a cycle a foot is down. Default 0.7. */
  duty?: number;
  /** Ground covered in a full cycle. Default 100. */
  stride?: number;
  lift?: number;
  /** The least time a foot takes through the air, in seconds. */
  swing?: number;
  /** The share of the swing spent straight up, and again straight down. */
  clear?: number;
  /** How far from home a planted foot may be. Default `stride`. */
  reach?: number;
  /** Standing, how far from home a foot may stay, as a share of `stride`. */
  settle?: number;
  onLift?: ((leg: number, foot: Foot) => void) | null;
  onPlant?: ((leg: number, foot: Foot) => void) | null;
}): {
  readonly feet: Foot[];
  readonly phase: number;
  readonly airborne: boolean;
  /** Put every foot at home at once. */
  set(x: number, z: number, heading: number): void;
  step(dt: number, body: GaitBody): Foot[];
  /** Where the weight is, as [x, z]. */
  support<T extends Numbers>(out: T): T;
};

/* Skin */

/** Bend an outline (`stride` 2) or a mesh (3) with its bones. */
export function skin<T extends Numbers>(
  out: T,
  rest: Numbers,
  joints: ArrayLike<number>,
  weights: ArrayLike<number>,
  skeleton: Skeleton,
  options?: { mode?: 'linear' | 'dual'; stride?: 2 | 3; influences?: number },
): T;

/** First weights to paint from, by distance to each bone. */
export function autoWeights(
  rest: Numbers,
  segments: { bone: number; from: number[]; to: number[] }[],
  options?: { stride?: 2 | 3; influences?: number; falloff?: number },
): { joints: Uint16Array; weights: Float32Array };

/* States and life */

/** Writes the seven numbers of a decaying offset that starts at `x` with speed `v`. */
export function inertia<T extends Numbers>(out: T, x: number, v: number, time: number, o?: number): T;

/** The offset left at time `t`. */
export function inertiaAt(coefficients: Numbers, t: number, o?: number): number;

export interface MachineState<C = any> {
  /** Write every channel for time `t` in this state. */
  pose(out: Float64Array, t: number, context: C): void;
  /** Name the next state, or return nothing to stay. */
  next?(t: number, context: C): string | null | undefined | void;
  /** Seconds to cross over into this state. */
  blend?: number;
  enter?(context: C): void;
  leave?(context: C): void;
}

/** States over a list of numbers, crossing over by inertialisation. */
export function createMachine<C = any>(options: {
  states: Record<string, MachineState<C>>;
  /** How many numbers a pose has. */
  channels: number;
  initial: string;
  /** Seconds. Default 0.35. */
  blend?: number;
  context?: C;
}): {
  readonly out: Float64Array;
  readonly speed: Float64Array;
  readonly state: string;
  /** Seconds in this state. */
  readonly time: number;
  /** Change state, at any moment. Keeps place and speed. */
  go(state: string, time?: number): any;
  step(dt: number): Float64Array;
};

export interface LifeOut {
  /** -1 breathed out, 1 breathed in. */
  breath: number;
  /** 0 open, 1 shut. */
  blink: number;
  /** Degrees off the target, [x, y]. */
  gaze: [number, number];
  /** Write 0 to 1: how hard it is concentrating. */
  alert: number;
}

/** Breath, blinks and glances on believable clocks. */
export function createLife(options?: {
  seed?: number;
  /** For each minute. Default 14. */
  breaths?: number;
  /** For each minute. Default 17. */
  blinks?: number;
  /** Seconds to shut, to stay shut, and to open. */
  close?: number;
  shut?: number;
  open?: number;
  /** The usual size of a glance, and the largest, in degrees. */
  glance?: number;
  most?: number;
  /** Mean seconds between glances. */
  every?: number;
}): { readonly out: LifeOut; blink(): void; step(dt: number): LifeOut };

/* On screen */

/** Move SVG groups with their bones. */
export function bindSVG(skeleton: Skeleton, elements: Record<string, Element>): { update(): void; destroy(): void };

/** Move a canvas into a bone's frame. Save before, restore after. */
export function enterBone(ctx: CanvasRenderingContext2D, skeleton: Skeleton, bone: BoneKey): void;

/** Copy local transforms onto three.js bones, matched by name or else by order. */
export function bindThree(skeleton: Skeleton, bones: any[] | Record<string, any>): { update(): void; destroy(): void };

export interface RigLoop {
  readonly paused: boolean;
  /** The visitor asked for less motion. */
  readonly calm: boolean;
  play(): void;
  pause(): void;
  /** Start again after step() returned false; under reduced motion, jump to the result. */
  wake(): void;
  destroy(): void;
}

/** A loop that rests, pauses and frees itself. */
export function runRig(
  el: Element,
  options: {
    /** Return false when everything is at rest. */
    step(dt: number): boolean | void;
    draw(alpha: number, dt: number): void;
    /** Under reduced motion: jump to the result and draw it. */
    still?: (() => void) | null;
    /** Steps for each second. 0 steps once a frame by the real time. Default 120. */
    hz?: number;
    /** Hears the smoothed frame time in ms. */
    onSlow?: ((ms: number) => void) | null;
  },
): RigLoop;
