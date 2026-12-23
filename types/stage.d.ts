import type { Controller } from './common.js';
// Type declarations for skills/second-nature/assets/stage.js (import 'second-nature-design/stage').
// Written from the source and its JSDoc. One scene unit is one centimetre, Y is up, angles in nodes are radians.

export type Vec3 = [number, number, number] | number[];
/** '#rrggbb' or '#rgb' as in CSS, or [r, g, b] in linear light. */
export type Light = string | number[];

/* ── modelling ──────────────────────────────────────────────────────────── */

export interface Mesh {
  position: Float32Array;
  normal: Float32Array;
  tangent: Float32Array;
  uv: Float32Array;
  index: Uint32Array;
  /** 1/radius in cm at each vertex: positive on an outside corner, negative in a groove. Drives edge wear. */
  curvature: Float32Array;
  center: number[];
  /** Radius of the sphere that holds it. */
  radius: number;
  /** Up to two meshes with the same vertices, mixed in by a node's `morph`. */
  targets?: Mesh[];
}

/** Where something is: the shape shared by nodes, instances and transform(). */
export interface Placement {
  position?: Vec3;
  /** Radians, turned about X, then Y, then Z. */
  rotation?: Vec3;
  scale?: number | Vec3;
}

export interface SectionOptions {
  /** 0 is a circle. Otherwise a polygon with a flat facing +x. */
  sides?: number;
  /** How far, in cm, each corner is rounded. */
  corner?: number;
  /** How far the flat that faces +x is pulled out into a pouring lip. */
  beak?: number;
  beakCorner?: number;
  /** 0 the polygon, 1 a circle: for a faceted body that ends in a round collar. */
  round?: number;
  /** Points per rounded corner. */
  steps?: number;
  /** Points round a circle. */
  segments?: number;
}

/** One closed ring of [x, z] points. The count depends only on `sides`, `steps` and `segments`. */
export function section(radius: number, options?: SectionOptions): [number, number][];

/** Round the corners of an open polyline of [x, y, radius] with true arcs. The ends stay where they are. */
export function fillet(points: number[][], steps?: number): [number, number][];

/** A skin over rings of [x, y, z], all the same length. Rising rings that turn from +x to +z face outward. */
export function loft(rings: number[][][], options?: { caps?: boolean }): Mesh;

/** A profile of [radius, y, fillet] turned round Y. Going up the outside faces out; `sides` cuts facets. */
export function lathe(profile: number[][], options?: SectionOptions & { fillet?: number }): Mesh;

/** An outline of [x, y, fillet] given depth along Z with rounded edges. A fillet must be wider than the bevel, or 0. */
export function extrude(
  outline: number[][],
  options?: { depth?: number; bevel?: number; steps?: number; fillet?: number },
): Mesh;

export function roundedBox(width?: number, height?: number, depth?: number, radius?: number): Mesh;
export function sphere(radius?: number, segments?: number): Mesh;
/** A flat ring facing up. */
export function disc(radius?: number, hole?: number, segments?: number): Mesh;

/** `count` points of a smooth path through `points`. */
export function curve(points: number[][], count?: number): number[][];

/** A pipe with round ends. `radius` may be a function of 0 to 1 along it; `flat` squashes the section. */
export function tube(
  points: number[][],
  radius?: number | ((t: number) => number),
  options?: { segments?: number; flat?: number; caps?: number },
): Mesh;

/** A right-handed screw thread that runs out at both ends. Negative `depth` cuts inward, for a nut. */
export function thread(options?: {
  radius?: number;
  pitch?: number;
  turns?: number;
  depth?: number;
  segments?: number;
}): Mesh;

/** Several meshes as one, for parts that never move apart. */
export function merge(meshes: Mesh[]): Mesh;
/** A moved copy. */
export function transform(mesh: Mesh, placement?: Placement): Mesh;
/** Sculpt: move every vertex to fn(point, normal), then rebuild normals and curvature. */
export function displace(mesh: Mesh, fn: (point: Float32Array, normal: Float32Array) => Vec3): Mesh;
/** Fill in normals (weighted by area), tangents, curvature and bounds. Changes and returns the mesh it is given. */
export function finish(mesh: { position: Float32Array; uv: Float32Array; index: Uint32Array }): Mesh;
/** Distance to the nearest face, in lengths of `direction`, or Infinity. */
export function hitMesh(mesh: Mesh, origin: Vec3, direction: Vec3): number;

/* ── matrices, column major, written into the first argument ────────────── */

export function compose<M extends Float32Array | number[]>(out: M, position?: Vec3, rotation?: Vec3, scale?: number | Vec3): M;
/** out = a × b. `out` must not be a or b. */
export function multiply<M extends Float32Array | number[]>(out: M, a: ArrayLike<number>, b: ArrayLike<number>): M;
/** For matrices whose last row is 0 0 0 1. */
export function invert<M extends Float32Array | number[]>(out: M, matrix: ArrayLike<number>): M;

/* ── light, lens and film ───────────────────────────────────────────────── */

/** A softbox, a strip or a card, hung at `at` and facing the middle of the set. */
export interface StudioLight {
  at: Vec3;
  /** Width and height, cm. */
  size?: [number, number];
  /** Brightness as seen: 1 is a white card, a softbox is 3 to 8. */
  power?: number;
  color?: Light;
  /** 0 a hard edge, 1 a gradient from the middle out. */
  soft?: number;
  /** How much the corners fall off, 0 to 1. */
  hot?: number;
  round?: boolean;
  /** Radians, about the line to the middle. */
  roll?: number;
  /** false: seen in reflections, but it throws no soft shadow. */
  casts?: boolean;
}

/** The room as the object sees it: painted once, then blurred for every roughness. */
export interface Studio {
  sky?: Light;
  horizon?: Light;
  ground?: Light;
  power?: number;
  /** At most eight. */
  lights?: StudioLight[];
  /** Directions that may throw soft shadows. Leave out what a wall would hide. */
  casts?: (direction: number[]) => boolean;
}

export function linear(colour: Light): number[];
/** The tone curve: linear scene light in, linear display light out, 18% grey held in place. */
export function filmic(rgb: number[], film?: Film): number[];
/** Linear light arriving from a direction. */
export function radiance(studio: Studio, direction: Vec3): number[];
/** `n` directions above the table as [x, y, z, weight], more of them where the studio is brighter. */
export function skySamples(studio: Studio, n?: number, turn?: number): number[][];

export interface Camera {
  at?: Vec3;
  to?: Vec3;
  /** Focal length, mm. 50 for a table, 85 to 100 for a product, 35 only for a room. */
  focal?: number;
  /** f-number. Smaller is a shallower focus. */
  stop?: number;
  /** Distance that is sharp, cm. 0 focuses on `to`. */
  focus?: number;
  /** Sensor, mm. Turned upright for a tall picture and cropped to its shape. */
  sensor?: [number, number];
  /** Slide the picture without turning the camera, as parts of its width and height. Uprights stay upright. */
  shift?: [number, number];
  roll?: number;
}
/** A camera as a crane has it: degrees round, degrees up, centimetres away. */
export interface Shot extends Omit<Camera, 'at'> {
  turn?: number;
  rise?: number;
  away?: number;
}

/** Half the field of view as tangents, the radius of the opening in cm, the cropped sensor height in mm. */
export function lens(camera: Camera, aspect: number): { x: number; y: number; opening: number; height: number; degrees: number };
/** Pixels that a point at `distance` cm smears over, on a picture `height` pixels tall. */
export function blurCircle(camera: Camera, distance: number, height: number, aspect?: number): number;
export function orbit(shot: Shot): Shot & { at: number[] };
/** Between two shots along an arc. `focus` is its own 0 to 1, so that the focus can be pulled after the move. */
export function crane(a: Shot, b: Shot, t: number, focus?: number): Shot & { at: number[] };

/* ── movement ───────────────────────────────────────────────────────────── */

/** How far part `i` of `n` has come when the whole is at `t`. `overlap` 0 is one after another, 1 all at once. */
export function explodeAt(t: number, i: number, n: number, overlap?: number): number;
/** Follow a target with weight and without overshoot. The same at any frame rate. True while it still moves. */
export function glide(state: { x: number; v: number }, target: number, dt: number, seconds?: number, rest?: number): boolean;
/** The i-th member of an even sequence in 0 to 1. `d` 0 to 7 picks one of eight that never line up. */
export function spread(i: number, d?: number): number;

/* ── the stage ──────────────────────────────────────────────────────────── */

/** Relief and roughness made in the shader, in cm of the object, so that it never blurs and needs no file. */
export interface Detail {
  /** Cast or sprayed grain: height 0.01 to 0.1, and grains per cm. */
  grain?: number;
  grainScale?: number;
  /** Brush marks along Y, or round Y with `spun`. */
  brush?: number;
  brushScale?: number;
  spun?: boolean;
  /** Fine scratches from years of handling, 0 to 1. */
  scratches?: number;
  scratchScale?: number;
  /** How much the roughness follows the grain. */
  vary?: number;
  /** Slow patches of lighter and darker colour, and patches per cm. */
  mottle?: number;
  mottleScale?: number;
  /** Large, slow unevenness of a cast or hand-made face, 0.01 to 0.1. */
  wobble?: number;
}

/** A second surface let through where a mask is high: dirt in corners, bare metal on edges. */
export interface Layer {
  color?: Light;
  roughness?: number;
  metal?: number;
  /** The mask: weights of slow noise (0 to 1), curvature (1/cm), V along the profile, and how closed in a point is. */
  by?: { noise?: number; edge?: number; v?: number; cavity?: number };
  /** The mask fades in between these two values. */
  from?: number;
  to?: number;
  amount?: number;
}

export interface Material {
  color?: Light;
  roughness?: number;
  /** 0 or 1. Nothing real is in between. */
  metal?: number;
  /** A clear lacquer or glaze over it, 0 to 1. */
  coat?: number;
  coatRoughness?: number;
  /** Stretch the highlight: 1 across U, −1 along it. */
  brushed?: number;
  /** The pale edge of cloth, 0 to 1. */
  sheen?: number;
  /** Mirror share of a non-metal seen straight on. 0.04 is plastic, glaze and most else. */
  reflectance?: number;
  /** Thin clear glass. Casts no shadow. */
  glass?: boolean;
  /** How much a glass wall tints, 0 to 1. */
  density?: number;
  /** Phase of slow rings on a liquid. Animate it with paint(). */
  ripple?: number;
  /** A canvas or image laid over the UVs, with alpha. */
  decal?: TexImageSource & { width: number; height: number };
  detail?: Detail;
  layers?: [Layer?, Layer?];
}

export interface StageNode extends Placement {
  id?: string;
  mesh?: Mesh;
  material?: Material;
  children?: StageNode[];
  visible?: boolean;
  /** Where it goes in the exploded view, relative to its parent, and its turn in the order. */
  explode?: Vec3;
  order?: number;
  /** Weights of mesh.targets. */
  morph?: [number?, number?];
  /** Draw it many times. Read once, when first drawn. */
  instances?: Placement[];
  /** false: throws no shadow. 'key': only from the key lamp. */
  cast?: boolean | 'key';
  /** Unseen, but it stands in the way of the key lamp: a window bar, a leaf. */
  flag?: boolean;
  pick?: boolean;
}

export interface Film {
  /** Stops. */
  exposure?: number;
  contrast?: number;
  saturation?: number;
  grain?: number;
  vignette?: number;
}

export interface StageOptions {
  studio?: Studio;
  /** The one lamp with a hard direction. `reach` is the half width, cm, of what it lights; `outside` its light beyond that. */
  key?: { at?: Vec3; to?: Vec3; size?: [number, number]; power?: number; color?: Light; reach?: number; round?: boolean; outside?: number };
  /** The table as reflections and bounced light see it. Give the node you draw the same colour. */
  floor?: { y?: number; color?: Light; size?: number };
  camera?: Camera;
  film?: Film;
  background?: Light;
  /** The sphere on which the studio hangs, so that reflections move as you pass. */
  room?: { center?: Vec3; radius?: number };
  /** Frames added up at rest before the loop stops. */
  samples?: number;
  /** Highest device pixel ratio used. */
  dpr?: number;
  /** Most pixels drawn per frame, moving and at rest. */
  movingPixels?: number;
  restPixels?: number;
  /** Milliseconds a frame should take. Slower than this, the moving picture loses pixels. */
  target?: number;
  /** The first frame is on its way. Called again after a lost context comes back. */
  onready?: () => void;
  /** The picture is finished and the loop has stopped. */
  onrest?: () => void;
  /** No float targets, a shader that failed, or a lost context. Show the poster. */
  onlost?: (error: Error) => void;
}

export interface Hit {
  node: StageNode;
  distance: number;
  point: number[];
}

export interface Stage extends Controller {
  readonly ready: Promise<void>;
  /** True when the picture is finished and nothing runs. */
  readonly resting: boolean;
  readonly options: Required<StageOptions>;
  readonly stats: { fps: number; script: number; scale: number; sample: number };
  add<N extends StageNode>(node: N, ...more: StageNode[]): N;
  /** Say that you changed nodes by hand. 'studio' repaints the lights as well. */
  touch(what?: 'studio'): void;
  /** Change the camera. */
  look(camera: Camera): void;
  /** Change parts of a node's material. */
  paint(node: StageNode, material: Material): void;
  /** Call fn(seconds since the last frame, seconds) each frame until it returns false. Returns a stop function. */
  run(fn: (dt: number, now: number) => boolean | void): () => void;
  /** 0 assembled, 1 apart. */
  explode(t: number, overlap?: number): void;
  /** Where a point of a node (or of the set) is on the canvas, in CSS pixels, for a label in the page. */
  project(point: Vec3, node?: StageNode | null, out?: { x?: number; y?: number; distance?: number }): { x: number; y: number; distance: number };
  /** The nearest node under a point of the canvas, in CSS pixels. Instances are not tested. */
  pick(x: number, y: number): Hit | null;
  /** A finished picture. With `pose`, a function of 0 to 1 over the time the shutter is open, it has motion blur. */
  still(options?: {
    width?: number;
    height?: number;
    samples?: number;
    type?: string;
    quality?: number;
    pose?: (t: number) => void;
    /** Moments the shutter time is cut into. */
    parts?: number;
  }): Promise<Blob>;
  destroy(): void;
}

/** Throws when there is no WebGL2. Everything later that goes wrong is told to `onlost`. */
export function createStage(canvas: HTMLCanvasElement, options?: StageOptions): Stage;
