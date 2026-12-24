// Type declarations for skills/second-nature/assets/trace.js (import 'second-nature-design/trace').
// Written from the source. Lengths are metres, y is up, light is in kcd/m² and klx, colours are linear RGB from 0 to 1.

export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];

/** A number the shader reads each time: from param() or timed(). */
export interface Live {
  glsl: string;
  js(time: number, params: Record<string, number>): number;
}
/** A size that may be fixed or live. A solid with a live size needs `bound` on its object, or it is searched for everywhere. */
export type Size = number | Live;

/** A solid. Every method returns a new one and leaves this one as it was. */
export interface Shape {
  at(x: Size, y: Size, z: Size): Shape;
  /** Turn by degrees round an axis. */
  turn(axis: 'x' | 'y' | 'z', degrees: Size): Shape;
  scale(by: number): Shape;
  /** Join. `soft` is the width of the blend, in metres. */
  union(other: Shape, soft?: Size): Shape;
  /** Take `other` away. */
  cut(other: Shape, soft?: Size): Shape;
  /** Keep what both share. */
  meet(other: Shape, soft?: Size): Shape;
  /** Grow outwards by a radius, which rounds the edges. */
  round(radius: Size): Shape;
  /** Hollow it into a wall of this thickness, centred on the old surface. */
  shell(thickness: Size): Shape;
  /**
   * Push the surface in and out. The same function is written twice: as GLSL of `p`, and as JavaScript.
   * `safe` below 1 shortens each step: lower it when the surface tears.
   */
  displace(glsl: string, js: (p: Vec3) => number, amount: Size, safe?: number): Shape;
  /** Degrees for each metre of height. */
  twist(degrees: Size, safe?: number): Shape;
  bend(degrees: Size, safe?: number): Shape;
  /** Copies at `step` along each axis, `count` to each side. */
  repeat(step: Vec3, count: Vec3): Shape;
  /** Part way to another solid, 0 to 1. */
  morph(other: Shape, amount: Size): Shape;
}

/** A ball around the origin. */
export function sphere(radius: Size): Shape;
/** Width, height, depth, and the radius of its edges. Centred. */
export function box(width: number, height: number, depth: number, radius?: number): Shape;
/** Stands on y = 0, as do cone, capsule and revolve. */
export function cylinder(radius: number, height: number, round?: number): Shape;
/** Radius at the bottom, radius at the top, height. */
export function cone(bottom: number, top: number, height: number, round?: number): Shape;
/** A cylinder with round ends, standing on y = 0. `height` is the whole length. */
export function capsule(radius: number, height: number): Shape;
/** A ring lying flat: the radius to the middle of the tube, and the tube's own radius. */
export function torus(radius: number, tube: number): Shape;
/** A ball stretched to three half-lengths. */
export function ellipsoid(x: number, y: number, z: number): Shape;
/** Everything behind the plane through the origin that faces (x, y, z). */
export function plane(x: number, y: number, z: number): Shape;

/** A point of an outline. A third value of 1 makes a corner when `smooth` is on. */
export type ProfilePoint = [number, number, (0 | 1)?];
/** Turn an outline of [radius, height] points round the upright axis, from the bottom of the axis to the top. */
export function revolve(points: ProfilePoint[], options?: { smooth?: boolean }): Shape;
/** Push a closed outline of [x, y] points through a depth. */
export function extrude(points: ProfilePoint[], depth: number, options?: { smooth?: boolean }): Shape;

/** A number changed later with `set({ name: value })`. Declare its first value in `scene.params`. */
export function param(name: string): Live;
/** A number that moves with `time` (also inside the shutter): the same function as GLSL and as JavaScript. */
export function timed(glsl: string, js: (time: number, params: Record<string, number>) => number): Live;

export interface Profile {
  data: Float32Array;
  size: number;
  rect: Vec4;
  pad: number;
  reach: number;
  middle: number;
}
/** An outline as a square map of signed distances. */
export function bakeProfile(points: ProfilePoint[], options?: { smooth?: boolean; axis?: boolean; size?: number }): Profile;
/** Signed distance from a point to a solid, worked out on the CPU: negative inside. For placing things so that they touch. */
export function distanceTo(shape: Shape, point: Vec3, options?: { time?: number; params?: Record<string, number> }): number;
/** A sphere around a solid as [x, y, z, radius]; the radius is Infinity when it has no bound or a live size. */
export function boundOf(shape: Shape): Vec4;

export interface Opaque {
  kind: 'solid';
  color: Vec3;
  rough: number;
  metal: number;
  coat: number;
  coatRough: number;
  ior: number;
  scatter: number;
  emit: Vec3;
  paint: string;
  bump: string;
}
/**
 * `paint` is GLSL that changes `m` (base, rough, metal, coat, coatRough, f0, scatter, emit) at `p` on the solid or `P` in the room.
 * `bump` is GLSL that returns a height in metres. Both may call noise(p), fbm(p) and chance(p).
 */
export type Finish = Partial<Omit<Opaque, 'kind' | 'color'>>;

/** Reflectance at normal incidence in linear RGB, worked out from measured n and k. */
export const METALS: Readonly<Record<'silver' | 'aluminium' | 'gold' | 'copper' | 'brass' | 'iron' | 'chromium' | 'nickel' | 'titanium', Vec3>>;
/** A surface with no gloss. */
export function matte(color: Vec3, options?: Finish): Opaque;
/** Colour under a clear coat: glazed clay, paint, plastic, lacquer. */
export function glaze(color: Vec3, coatRough?: number, options?: Finish): Opaque;
/** A metal by name or by its reflectance. `rough` 0 is a mirror. */
export function metal(color?: keyof typeof METALS | Vec3, rough?: number, options?: Finish): Opaque;
export interface Clear {
  kind: 'glass';
  ior: number;
  rough: number;
  tint: Vec3;
  per: number;
  dispersion: number;
  carve: string[];
}
/**
 * Glass, water, clear plastic. `tint` is what is left of white after `per` metres. `dispersion` is the change of index from red to blue.
 * `carve` names solids earlier in the list that keep their own space: water in a tumbler overlaps the wall a little and is carved by it.
 */
export function glass(options?: Partial<Omit<Clear, 'kind'>>): Clear;
/** Light that goes in, wanders about `depth` metres and comes out elsewhere: skin, wax, fruit, eggshell, marble, milk. */
export function skin(color: Vec3, depth?: number, options?: Finish): Opaque;
/** A surface that shines, in kcd/m². It lights others only by chance: use a softbox for anything that has to light the scene. */
export function glow(emit: Vec3, options?: Finish): Opaque;

export interface SceneObject {
  name: string;
  shape: Shape;
  material: Opaque | Clear;
  /** A sphere around it, when it has a live size. */
  bound?: Vec4;
}
/** One corner and the two edges that leave it. */
export type Rectangle = [Vec3, Vec3, Vec3];
export interface Softbox {
  /** It shines to the side that cross(first edge, second edge) points to: swap the edges if it is dark. */
  rect: Rectangle;
  /** kcd/m². */
  light: Vec3;
  /** Light the scene without being seen by the lens. */
  hidden?: boolean;
}
export interface Sun {
  /** Towards the light. */
  dir: Vec3;
  /** klx on a surface facing it. */
  light: Vec3;
  /** Degrees across: 0.53 for the sun. Larger is softer. */
  size?: number;
}
export interface Lens {
  from: Vec3;
  at: Vec3;
  /** Millimetres on a 36 by 24 frame. */
  focal: number;
  fstop: number;
  /** Metres along the axis. Left out: the distance to `at`. */
  focus: number | null;
  /** Sides of the iris; under 3 is round. */
  blades: number;
  turn: number;
  /** Seconds. Things made with timed() blur over it. */
  shutter: number;
  /** Multiplies the light. 0.18 / luminance puts that luminance at middle grey. */
  exposure: number;
  /** Look this way while `at` stays in the middle: the shift of a view camera, which keeps uprights upright. */
  facing?: Vec3;
  up?: Vec3;
  /** Width over height the picture was composed for. Other shapes crop it, as object-fit: cover does. */
  frame?: number;
  /** Which part a crop keeps, 0 to 1 from the top left. */
  anchor?: [number, number];
}
export interface Scene {
  /** At most 30. */
  objects: SceneObject[];
  camera?: Partial<Lens>;
  sun?: Sun;
  /** A plain dome, or `glsl` that returns the light arriving from direction `d`. */
  sky?: { zenith?: Vec3; horizon?: Vec3; ground?: Vec3; glsl?: string };
  softboxes?: Softbox[];
  /** An opening through which the sky lights a room. `level` is the sky's mean brightness, for choosing between lights. */
  window?: { rect: Rectangle; level?: number };
  /** Flat patches where sunlight focused by glass is to fall. */
  caustics?: { on: string; from: Vec3; u: Vec3; v: Vec3 }[];
  params?: Record<string, number | Vec3>;
  /** Extra GLSL functions for paint, bump and sky. */
  glsl?: string;
  /** Size of a typical object, for the smallest step. Default 0.1. */
  scale?: number;
  bounces?: number;
  /** Rays in one path, shadow rays included. */
  segments?: number;
  steps?: number;
  /** false: glass casts a full shadow, for scenes with no caustics. */
  clearShadows?: boolean;
}
export interface Compiled {
  glsl: string;
  forms: Profile[];
  index: Record<string, number>;
  params: Record<string, number | Vec3>;
  rects: any[];
  caustics: any[];
  glassBall: Vec4 | null;
  bounds: any;
}
/** A scene as one fragment shader. Throws, in words, when the scene cannot be built. */
export function compile(scene: Scene): Compiled;

export interface TracerState {
  phase: 'compiling' | 'ready' | 'sketch' | 'refining' | 'rest' | 'failed';
  samples: number;
  /** 0 to 1 towards rest. */
  done: number;
  /** Milliseconds of GPU time in the last strip. */
  ms: number;
  scale: number;
  width: number;
  height: number;
  gpu: string;
  compileMs?: number;
}
export interface TracerOptions {
  /** Paths for each pixel before it stops. Default 512. */
  samples?: number;
  /** Seconds of refining before it stops anyway. Default 12. */
  seconds?: number;
  /** Milliseconds of GPU work a frame. Default 9. */
  budget?: number;
  maxPixels?: number;
  /** At most this many pixels for each CSS pixel. Default 2. */
  dpr?: number;
  /** The most one path may add after its first bounce, as a multiple of white. 0 is off. Default 6. */
  clamp?: number;
  /** `film`, `neutral` (keeps brand colours), `none`, or GLSL that defines vec3 tone(vec3 c). */
  tone?: 'film' | 'neutral' | 'none' | (string & {});
  film?: { contrast?: number; white?: number };
  /** Share of the light scattered in the lens. */
  glare?: number;
  vignette?: number;
  /** Frames of the small picture before the full one starts. */
  settle?: number;
  /** false: draw nothing until the first change. */
  auto?: boolean;
  /** A fixed size in pixels, for work without a page. */
  width?: number;
  height?: number;
  /** How far away sunlight starts when it is followed through glass. */
  reach?: number;
  onstate?: (state: TracerState) => void;
  /** The scene cannot be drawn here: keep the still. */
  onfail?: (why: string) => void;
  /** This GPU is too slow even for the small picture; drawing has stopped. */
  onweak?: (state: TracerState) => void;
  onlost?: () => void;
}
export interface TracerChange {
  sun?: Partial<Sun>;
  exposure?: number;
  time?: number;
  /** The window's mean brightness. */
  level?: number;
  [param: string]: any;
}
export interface Tracer {
  /** Resolves when it can draw, rejects when it never will. */
  readonly ready: Promise<TracerState>;
  readonly state: TracerState;
  /** Change light, exposure, time or parameters. The picture goes on from where it is. */
  set(change?: TracerChange): Tracer;
  camera(change: Partial<Lens>): Tracer;
  /** Pull focus to an object, a point or a distance. It can be interrupted and keeps its speed. */
  focus(where: string | Vec3 | number, options?: { duration?: number; instant?: boolean }): Tracer;
  /** What is at a place on the canvas, 0 to 1 from the top left. */
  pick(x: number, y: number): { name: string; distance: number; point: Vec3 } | null;
  /** Where an object is on the canvas, 0 to 1 from the top left; `r` is a share of the height. For real buttons over the picture. */
  project(name: string): { x: number; y: number; r: number };
  /** One finished frame, as fast as the machine allows. For build scripts, not for pages. */
  render(options?: { time?: number; samples?: number; onprogress?: (done: number) => void }): Promise<Tracer>;
  still(options?: { type?: string; quality?: number }): Promise<Blob>;
  /** Stop where it is until resume(). */
  pause(): void;
  resume(): void;
  destroy(): void;
}
/** Trace a scene into a canvas. Returns at once. Keep a finished still under the canvas until `ready`. */
export function tracer(canvas: HTMLCanvasElement, scene: Scene, options?: TracerOptions): Tracer;

/** Point `index` of a two-dimensional Sobol sequence, Owen-scrambled when `seed` is not 0. */
export function sobol(index: number, seed?: number): [number, number];
/** Reflectance at normal incidence between two clear materials. */
export function f0(ior: number, outside?: number): number;
/** Exact reflectance of a clear surface for unpolarised light; `eta` is the index ahead over the index behind. */
export function fresnel(cosine: number, eta: number): number;
/** The GGX distribution of facets. `alpha` is roughness squared. */
export function ggx(cosine: number, alpha: number): number;
/** Share of facets not hidden from one direction. */
export function smithG1(cosine: number, alpha: number): number;
/** What is left of light after one step of `radius` through a solid that keeps `albedo` of it over a depth. */
export function walkWeight(radius: number, albedo: number, depth: number): number;
/** Blur on the sensor in millimetres. Focal length in millimetres, distances in metres. */
export function circleOfConfusion(lens: { focal: number; fstop: number; focus: number; distance: number }): number;
/** Exposure value at ISO 100 for a luminance in cd/m². */
export function exposureValue(luminance: number): number;
/** Seconds for an exposure value at an f-stop. */
export function shutterFor(ev: number, fstop: number, iso?: number): number;
/** The film curve: 0.18 stays 0.18, and `white` reaches 1. */
export function filmic(x: number, options?: { contrast?: number; white?: number }): number;
/** Linear light to sRGB, both 0 to 1. */
export function encode(value: number): number;
