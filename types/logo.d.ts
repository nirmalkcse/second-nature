// Type declarations for skills/second-nature/assets/logo.js (import 'second-nature-design/logo').
// Written from the source and its JSDoc.

export type XY = [x: number, y: number];
export type Box = [left: number, top: number, right: number, bottom: number];
/** A solid shape: `f` is the distance to its edge, negative inside. */
export interface Shape { f(x: number, y: number): number; box: Box; [field: string]: any }
type Many = (Shape | Shape[])[];

/** A disc. */
export function circle(x: number, y: number, r: number): Shape;
/** A band `width` wide whose middle is a circle of radius `r`. */
export function ring(x: number, y: number, r: number, width: number): Shape;
/** A rectangle from its top left corner. */
export function box(x: number, y: number, w: number, h: number, radius?: number): Shape;
/** A closed shape through points. */
export function poly(points: XY[]): Shape;
/** `sides` corners on a circle of radius r, the first at the top. */
export function ngon(x: number, y: number, r: number, sides: number, rotate?: number): Shape;
/** The filled area of an SVG path. */
export function path(d: string, options?: { rule?: 'nonzero' | 'evenodd' }): Shape;
/** Everything on one side of a line through (x, y) heading `degrees`. For slicing. */
export function half(x: number, y: number, degrees: number): Shape;
/** A line along a path or points. `width` is a number, or widths from start to end, or a function of 0 to 1: then it swells like a pen's. */
export function stroke(d: string | XY[], width: number | number[] | ((t: number) => number), options?: { cap?: 'round' | 'butt' | 'square'; join?: 'round' | 'miter'; closed?: boolean }): Shape;

/** A band across a line, `at` from 0 to 1 along it: cut it out for a gap square to the stroke, or add it as a tick. */
export function across(d: string | XY[], at: number, width: number, options?: { long?: number; tilt?: number }): Shape;
/** Everything in any of them, as one shape. */
export function union(...shapes: Many): Shape;
/** The first without the others. */
export function cut(from: Shape, ...shapes: Many): Shape;
/** Only where all of them overlap. */
export function meet(...shapes: Many): Shape;
/** Where an odd number of the shapes lie: overlaps open into holes. */
export function either(...shapes: Many): Shape;
/** Adds shapes and fills the notch where they meet with a curve about `soft` units across. */
export function join(soft: number, ...shapes: Many): Shape;
/** Takes `over` out of `under` with an even channel of `width` left round it. */
export function gap(under: Shape, over: Shape, width: number): Shape;
/** Two bands crossing: `a` passes over inside the shapes in `over`, and under everywhere else. */
export function weave(a: Shape, b: Shape, width: number, ...over: Many): Shape;

/** Bigger by n on every side, or smaller when n is negative. */
export function grow(shape: Shape, n: number): Shape;
/** Rounds corners with radius r: the points (outer), the notches (inner) or both. */
export function round(shape: Shape, r: number, which?: 'both' | 'outer' | 'inner'): Shape;
/** A line of `width` following the inside of the edge. */
export function shell(shape: Shape, width: number): Shape;
/** The shape turned and scaled about `about` (its middle, unless given), then shifted. */
export function move(shape: Shape, to?: { x?: number; y?: number; rotate?: number; scale?: number; about?: XY; flip?: boolean }): Shape;
/** `count` copies round a point, as a list. */
export function turn(shape: Shape, count: number, x?: number, y?: number, sweep?: number): Shape[];
/** The reflection alone, in a line through (x, y) at `degrees` (90 is upright). */
export function mirror(shape: Shape, x?: number, degrees?: number, y?: number): Shape;

export interface Outline { d: string; anchors: number; loops: any[]; area: number; centre: XY; box: Box }
/** The path of a shape. `detail` is the number of cells across: anything thinner than one cell is lost. */
export function outline(shape: Shape, options?: { detail?: number; decimals?: number; tolerance?: number }): Outline;
export type Part = { shape?: Shape; d?: string; fill?: string };
/** A finished SVG from a shape, a path, or a list of parts with fills. */
export function toSVG(parts: Shape | string | Part[], options?: { size?: number; title?: string; fill?: string; viewBox?: string; detail?: number; decimals?: number; tolerance?: number }): string;

export type Segment = ['L', number, number] | ['C', number, number, number, number, number, number];
/** An SVG path with every command made absolute, as lines and cubics. */
export function parsePath(d: string): { start: XY; segments: Segment[]; closed: boolean }[];
/** A path as lists of points, each within `tolerance` of the true curve. */
export function flatten(d: string, tolerance?: number): XY[][];
export interface Fault { kind: 'spare' | 'twin' | 'slip' | 'kink' | 'sliver' | 'loop'; at: XY; say: string }
/** What a careful designer looks for in outline view. */
export function audit(d: string): { anchors: number; faults: Fault[] };
/** Where the eye finds the middle, and the shift that brings it to (x, y). */
export function balance(mark: Shape | string, x?: number, y?: number): { centre: XY; ink: XY; box: Box; shift: XY };
/** The smallest circle round a mark. */
export function fitCircle(mark: Shape | string): { x: number; y: number; r: number };
/** Scales that make several marks look the same size. */
export function equalize(marks: (Shape | string)[]): number[];
