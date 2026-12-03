import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/shapes.js (import 'second-nature-design/shapes').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/** The golden angle in radians: 2π(1 − 1/φ) = π(3 − √5), about 2.39996 rad or 137.508°. */
export const GOLDEN_ANGLE: number;

/**
 * Seeded pseudo-random numbers (Mulberry32, Tommy Ettinger). A 32-bit state is
 * advanced by an odd constant and scrambled with multiply-xorshift steps, so
 * the output is uniform on [0, 1) and identical on every platform.
 * Use: any generator below that must be reproducible (blobs, jitter, tiles).
 * @param {number} seed any integer
 * @returns {() => number} function returning the next number in [0, 1)
 */
export function mulberry32(seed: number): () => number;

/**
 * A polyline or polygon from points: M x y L x y … (Z when closed).
 * Use: the plainest way to draw any point list.
 * @param {number[][]} points
 * @param {boolean} [closed=true]
 */
export function pointsToPath(points: number[][], closed?: boolean): string;

/**
 * A smooth curve through every point: a uniform Catmull-Rom spline converted to
 * cubic Béziers. For the segment P1→P2 with neighbours P0 and P3 the control
 * points are P1 + t(P2 − P0)/6 and P2 − t(P3 − P1)/6. The curve passes through
 * the points and has a continuous tangent (G1) at each; curvature is not
 * guaranteed continuous.
 * Use: organic outlines, waves and any shape where straight joins look harsh.
 * @param {number[][]} points
 * @param {boolean} [closed=true] wrap round (neighbours of the ends are each other)
 * @param {number} [tension=1] 0 gives straight lines, 1 the standard spline
 */
export function smoothPath(points: number[][], closed?: boolean, tension?: number): string;

/**
 * Gielis's superformula (2003): in polar form
 *   r(φ) = ( |cos(mφ/4)/a|^n2 + |sin(mφ/4)/b|^n3 )^(−1/n1)
 * m sets the number of lobes, n1..n3 sharpen or round them, a and b stretch.
 * With m = 4, n1 = n2 = n3 = 2 and a = b = 1 the bracket is cos² + sin² = 1,
 * so r = 1: a circle. Other n values give squircles, stars, flowers and shells.
 * One sweep of 2π closes the curve for even m; odd m is swept twice (4π).
 * Use: a single parametric family for icons, avatar masks and loaders, with
 * sliders that move between shapes without redrawing anything.
 * @param {{m?:number,n1?:number,n2?:number,n3?:number,a?:number,b?:number,radius?:number,count?:number}} [params]
 * @returns {number[][]} `count` points
 */
export function superformula(options?: { m?: number; n1?: number; n2?: number; n3?: number; a?: number; b?: number; radius?: number; count?: number }): number[][];

/**
 * The vertices of a regular polygon on a circle of the given radius. Vertex k
 * sits at angle −90° + rotation + k·360°/sides, so with rotation 0 one vertex
 * points up. Use: the base for stars, symmetry demos and morph targets.
 * @param {number} sides
 * @param {number} radius circumradius
 * @param {number} [rotation=0] degrees, clockwise on screen
 */
export function polygon(sides: number, radius: number, rotation?: number): any;

/**
 * A regular polygon with every corner rounded by a true tangent arc. At a vertex
 * with interior angle θ = π − 2π/n, an arc of radius c touches both edges at
 * distance c/tan(θ/2) from the vertex, so the arc is tangent to each edge (G1).
 * The corner radius is capped so neighbouring arcs never overlap (half an edge).
 * Use: badges, hexagonal avatar masks, buttons with a deliberate angular character.
 * @param {number} sides
 * @param {number} radius circumradius of the unrounded polygon
 * @param {number} cornerRadius
 * @param {number} [rotation=0] degrees
 * @returns {string} path data
 */
export function roundedPolygon(sides: number, radius: number, cornerRadius: number, rotation?: number): string;

/**
 * A star: 2n vertices alternating between the outer and inner radius.
 * Use: ratings, seals, bursts. An inner/outer ratio near 0.4 reads as a star,
 * near 0.8 as a gently notched polygon.
 * @param {number} points number of tips
 * @param {number} outer
 * @param {number} inner
 * @param {number} [rotation=0] degrees
 */
export function star(points: number, outer: number, inner: number, rotation?: number): any;

/**
 * A smooth closed organic path. `complexity` anchor points sit at equal angles
 * around a circle, each pushed in or out by a seeded random amount
 * (radius × (1 ± contrast/2)), and a closed Catmull-Rom spline joins them.
 * Same seed, same blob. Use: avatar placeholders, empty-state art, backgrounds.
 * @param {number} seed
 * @param {number} [complexity=7] anchors, 3 or more
 * @param {number} [contrast=0.4] 0 is a circle, 1 is very lumpy
 * @param {number} [radius=1]
 * @returns {string} path data
 */
export function blob(seed: number, complexity?: number, contrast?: number, radius?: number): string;

/**
 * Vogel's sunflower packing (1979): point i sits at angle i·g and radius
 * spacing·√(i + ½), where g is the golden angle. Equal area per point, because
 * area grows linearly with i, and the golden angle is the rotation that avoids
 * rational repeats, so no spokes form. Use: dot fields, progress displays,
 * seed heads, anything that must fill a disc evenly without a visible grid.
 * @param {number} count
 * @param {number} spacing about the distance between neighbours
 */
export function phyllotaxis(count: number, spacing: number): any;

/**
 * Cell centres of a pointy-top hexagonal grid with circumradius `size`.
 * Columns are √3·size apart, rows 1.5·size apart, and odd rows shift by half a
 * column, so every centre has six neighbours at distance √3·size.
 * Use: tile maps, honeycomb layouts, the centres for latticeHoles.
 * @returns {number[][]} cols × rows centres, row by row
 */
export function hexGrid(cols: number, rows: number, size: number): number[][];

/**
 * Centroids of a triangular grid of equilateral triangles with side `size`.
 * Row height is size·√3/2; triangles alternate pointing up and down, so each
 * row has `cols` triangles half a side apart. The third value is 1 for up.
 * Use: triangular tessellations and low-poly backgrounds.
 * @returns {number[][]} [x, y, up] triples
 */
export function triGrid(cols: number, rows: number, size: number): number[][];

/**
 * An offset array of circles, like a perforated grille: hexagonal packing with
 * nearest-neighbour distance `size` and hole diameter size × fill. The open
 * area fraction of a hex-packed perforation is (π/(2√3))·fill², about 0.907·fill²,
 * so `fill` directly sets how much air or light passes through.
 * Use: grille and speaker textures, masks that double as loaders, background fields.
 * @param {number} cols
 * @param {number} rows
 * @param {number} size pitch: distance between neighbouring hole centres
 * @param {number} [fill=0.7] hole diameter as a fraction of the pitch, below 1
 * @returns {{cx:number,cy:number,r:number}[]}
 */
export function latticeHoles(cols: number, rows: number, size: number, fill?: number): {cx:number,cy:number,r:number}[];

/**
 * A polar grid: `rings` concentric radii (evenly spaced up to `radius`),
 * `spokes` rays at equal angles from the top, and the nodes where they cross.
 * Use: radar charts, dials, radial menus, targets.
 * @returns {{rings:number[], spokes:number[][], nodes:number[][]}} spokes are outer end points
 */
export function polarGrid(rings: any, spokes: any, radius: number): {rings:number[], spokes:number[][], nodes:number[][]};

/**
 * Truchet tiles (Sébastien Truchet 1704; Smith and Boucher 1987): each square
 * tile holds two quarter-circle arcs joining the midpoints of its edges, in one
 * of two orientations chosen by a seeded coin. Arcs always meet at edge midpoints,
 * so they form continuous curves whatever the choices are.
 * Use: patterns, borders and backgrounds that never repeat but always connect.
 * @param {number} cols
 * @param {number} rows
 * @param {number} seed
 * @param {number} [size=1] tile side
 * @returns {string} one path of 2·cols·rows arcs (stroke it, do not fill it)
 */
export function truchet(cols: number, rows: number, seed: number, size?: number): string;

/**
 * A sine wave across `width`: y = height/2 + amplitude·sin(2π·frequency·x/width + phase).
 * `frequency` is the number of full cycles across the width; phase is in radians,
 * so animating phase from 0 to 2π moves the wave one wavelength.
 * Use: dividers, audio and loading indicators, water.
 * @returns {string} open smooth path
 */
export function wave(width: number, height: number, amplitude: number, frequency: number, phase?: number): string;

/**
 * A spiral from the origin outward, 64 points per turn.
 *   archimedean: r = spacing·θ/2π, so turns are `spacing` apart (a record groove).
 *   logarithmic: r = spacing·e^(growth·θ), so every turn multiplies the radius
 *                by the same factor e^(2π·growth) and the shape is self-similar
 *                (a nautilus; growth ≈ 0.306 makes each quarter turn grow by φ).
 * Use: loaders, vortices, section marks.
 * @param {number} turns
 * @param {number} spacing turn gap (archimedean) or starting radius (logarithmic)
 * @param {'archimedean'|'logarithmic'} [type='archimedean']
 * @param {number} [growth=0.2] logarithmic only
 */
export function spiral(turns: number, spacing: number, type?: string, growth?: number): any;

/**
 * Grid points each moved by a seeded random offset of up to ±jitter·size/2 on
 * each axis. At 0 it is a plain grid; near 1 it breaks the regularity while
 * keeping an even spread, which reads as natural without clumping.
 * Use: stipple textures, star fields, non-grid backgrounds.
 * @returns {number[][]} cols × rows points at cell centres, plus offset
 */
export function jitteredGrid(cols: number, rows: number, size: number, seed: number, jitter?: number): number[][];

/**
 * Resample a point list to exactly n points spaced evenly by arc length. The
 * first point is kept. Open lists also keep the last point; closed lists treat
 * the list as a loop and return n points without repeating the start.
 * Use: before morph(), so two shapes with different vertex counts correspond.
 * @param {number[][]} points
 * @param {number} n
 * @param {boolean} [closed=false]
 */
export function resample(points: number[][], n: number, closed?: boolean): any;

/**
 * Rotate the start of closed list `b` so its points line up with `a`: picks the
 * shift that minimises the summed squared distance. Without this a morph can
 * twist through itself, because point 0 of one shape heads for the wrong place.
 * Both lists must have the same length (resample first).
 */
export function alignStart(a: any, b: any): any;

/**
 * Linear morph between two point lists: p = a + (b − a)·t, per point. At t = 0
 * and t = 1 equal-length inputs are returned unchanged. If the lengths differ
 * both are resampled (as closed loops) to the larger count first. Quality
 * depends on correspondence: call alignStart(a, b) beforehand for closed shapes.
 * Use: avatar masks that change shape, play/pause icons, state shapes.
 * @param {number[][]} a
 * @param {number[][]} b
 * @param {number} t 0 to 1 (values outside extrapolate, which gives overshoot)
 */
export function morph(a: number[][], b: number[][], t: number): any;

/**
 * Apply rotational (cyclic, order n) or dihedral (rotations plus mirror, order
 * 2n) symmetry about the origin. Copy k is the motif rotated by k·360°/n; with
 * mirror each copy is also reflected across the y axis.
 * Use: kaleidoscopes, rosettes, marks built from one repeated motif.
 * @param {number[][]} points the motif
 * @param {number} [order=3]
 * @param {boolean} [mirror=false]
 * @returns {number[][][]} one point list per copy (n, or 2n with mirror)
 */
export function symmetry(points: number[][], order?: number, mirror?: boolean): number[][][];

/**
 * Scale a point list uniformly to fit inside width × height (minus padding) and
 * centre it there. Use: before cssPolygon, or to give morph targets one size.
 */
export function fit(points: any, width: number, height: number, padding?: number): any;

/**
 * A CSS polygon() for clip-path, with each point as a percentage of the box so
 * it scales with the element: x/width·100%, y/height·100%.
 * Use: clip-path on any element; polygon() works in all engines (as of
 * December 2026), though it cannot draw curves: use many points or path().
 * @param {number[][]} points in a box of the given size
 * @param {number} width
 * @param {number} height
 * @returns {string} e.g. "polygon(50% 0%, 100% 100%, 0% 100%)"
 */
export function cssPolygon(points: number[][], width: number, height: number): string;
