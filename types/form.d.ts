// Type declarations for skills/second-nature/assets/form.js (import 'second-nature-design/form').
// Written from the source and its JSDoc. One unit is one centimetre, Y is up, angles are radians.

export type Vec3 = [number, number, number] | number[];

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

/** A box with every edge rounded by `radius`. */
export function roundedBox(width?: number, height?: number, depth?: number, radius?: number): Mesh;
/** A ball. */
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
/** Triangles over the same vertices, with all those in one cell of `cell` cm drawn into one. Enough for a shadow. */
export function coarse(mesh: Mesh, cell: number): Uint32Array;
/** Distance to the nearest face, in lengths of `direction`, or Infinity. */
export function hitMesh(mesh: Mesh, origin: Vec3, direction: Vec3): number;

/* ── matrices, column major, written into the first argument ────────────── */

/** Position, rotation (radians, X then Y then Z) and scale as one matrix, written into `out`. */
export function compose<M extends Float32Array | number[]>(out: M, position?: Vec3, rotation?: Vec3, scale?: number | Vec3): M;
/** out = a × b. `out` must not be a or b. */
export function multiply<M extends Float32Array | number[]>(out: M, a: ArrayLike<number>, b: ArrayLike<number>): M;
/** For matrices whose last row is 0 0 0 1. */
export function invert<M extends Float32Array | number[]>(out: M, matrix: ArrayLike<number>): M;
