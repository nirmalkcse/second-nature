/**
 * second-nature · shapes.js
 *
 * Geometry generators that return SVG path data, point lists or CSS values.
 * Zero dependencies, no DOM access: runs in Node and the browser.
 *
 * Conventions
 *   - A point is [x, y]. A point list is an array of points.
 *   - Shapes are centred on the origin (0, 0) unless the function says it builds
 *     a grid, which starts at (0, 0) and runs right and down (SVG's y-down axis).
 *   - Angles in parameters are degrees; angles inside the maths are radians.
 *   - Anything random takes a seed and is deterministic: the same seed gives the
 *     same shape in Node and in every browser, so a generated mark can be rebuilt.
 *   - Output numbers are rounded to 2 decimals, which is well below a pixel.
 *
 * Use: <path d="…">, clip-path: path("…") or polygon(…), SVG masks, canvas,
 * and as the input to morph() so one shape can become another.
 * See references/shape.md for when generative geometry helps and when it harms.
 */

const TAU = Math.PI * 2;
const rad = (deg) => (deg * Math.PI) / 180;
const fmt = (n) => +n.toFixed(2);
const pt = ([x, y]) => `${fmt(x)} ${fmt(y)}`;

/** The golden angle in radians: 2π(1 − 1/φ) = π(3 − √5), about 2.39996 rad or 137.508°. */
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Seeded pseudo-random numbers (Mulberry32, Tommy Ettinger). A 32-bit state is
 * advanced by an odd constant and scrambled with multiply-xorshift steps, so
 * the output is uniform on [0, 1) and identical on every platform.
 * Use: any generator below that must be reproducible (blobs, jitter, tiles).
 * @param {number} seed any integer
 * @returns {() => number} function returning the next number in [0, 1)
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A polyline or polygon from points: M x y L x y … (Z when closed).
 * Use: the plainest way to draw any point list.
 * @param {number[][]} points
 * @param {boolean} [closed=true]
 */
export function pointsToPath(points, closed = true) {
  if (!points.length) return '';
  return `M${pt(points[0])}${points.slice(1).map((p) => `L${pt(p)}`).join('')}${closed ? 'Z' : ''}`;
}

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
export function smoothPath(points, closed = true, tension = 1) {
  const n = points.length;
  if (n < 3) return pointsToPath(points, closed);
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const k = tension / 6;
  let d = `M${pt(points[0])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return closed ? `${d}Z` : d;
}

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
export function superformula({ m = 4, n1 = 2, n2 = 2, n3 = 2, a = 1, b = 1, radius = 1, count = 180 } = {}) {
  const sweep = Number.isInteger(m) && m % 2 !== 0 ? TAU * 2 : TAU;
  const out = [];
  for (let i = 0; i < count; i++) {
    const phi = (i / count) * sweep;
    const r = (Math.abs(Math.cos((m * phi) / 4) / a) ** n2 + Math.abs(Math.sin((m * phi) / 4) / b) ** n3) ** (-1 / n1);
    out.push([radius * r * Math.cos(phi), radius * r * Math.sin(phi)]);
  }
  return out;
}

/**
 * The vertices of a regular polygon on a circle of the given radius. Vertex k
 * sits at angle −90° + rotation + k·360°/sides, so with rotation 0 one vertex
 * points up. Use: the base for stars, symmetry demos and morph targets.
 * @param {number} sides
 * @param {number} radius circumradius
 * @param {number} [rotation=0] degrees, clockwise on screen
 */
export function polygon(sides, radius, rotation = 0) {
  return Array.from({ length: sides }, (_, k) => {
    const t = rad(-90 + rotation) + (k * TAU) / sides;
    return [radius * Math.cos(t), radius * Math.sin(t)];
  });
}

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
export function roundedPolygon(sides, radius, cornerRadius, rotation = 0) {
  const v = polygon(sides, radius, rotation);
  const theta = Math.PI - TAU / sides;
  const half = Math.tan(theta / 2);
  const edge = 2 * radius * Math.sin(Math.PI / sides);
  const c = Math.max(0, Math.min(cornerRadius, (edge / 2) * half));
  const t = c / half; // tangent length along each edge
  const toward = (from, to, d) => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return [from[0] + ((to[0] - from[0]) / len) * d, from[1] + ((to[1] - from[1]) / len) * d];
  };
  let d = '';
  for (let i = 0; i < sides; i++) {
    const prev = v[(i - 1 + sides) % sides];
    const next = v[(i + 1) % sides];
    const a = toward(v[i], prev, t);
    const b = toward(v[i], next, t);
    d += `${i === 0 ? 'M' : 'L'}${pt(a)}${c > 0 ? `A${fmt(c)} ${fmt(c)} 0 0 1 ${pt(b)}` : `L${pt(b)}`}`;
  }
  return `${d}Z`;
}

/**
 * A star: 2n vertices alternating between the outer and inner radius.
 * Use: ratings, seals, bursts. An inner/outer ratio near 0.4 reads as a star,
 * near 0.8 as a gently notched polygon.
 * @param {number} points number of tips
 * @param {number} outer
 * @param {number} inner
 * @param {number} [rotation=0] degrees
 */
export function star(points, outer, inner, rotation = 0) {
  return Array.from({ length: points * 2 }, (_, k) => {
    const r = k % 2 === 0 ? outer : inner;
    const t = rad(-90 + rotation) + (k * Math.PI) / points;
    return [r * Math.cos(t), r * Math.sin(t)];
  });
}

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
export function blob(seed, complexity = 7, contrast = 0.4, radius = 1) {
  const rnd = mulberry32(seed);
  const n = Math.max(3, Math.round(complexity));
  const phase = rnd() * TAU;
  const pts = Array.from({ length: n }, (_, k) => {
    const r = radius * (1 + contrast * (rnd() - 0.5));
    const t = phase + (k * TAU) / n;
    return [r * Math.cos(t), r * Math.sin(t)];
  });
  return smoothPath(pts, true);
}

/**
 * Vogel's sunflower packing (1979): point i sits at angle i·g and radius
 * spacing·√(i + ½), where g is the golden angle. Equal area per point, because
 * area grows linearly with i, and the golden angle is the rotation that avoids
 * rational repeats, so no spokes form. Use: dot fields, progress displays,
 * seed heads, anything that must fill a disc evenly without a visible grid.
 * @param {number} count
 * @param {number} spacing about the distance between neighbours
 */
export function phyllotaxis(count, spacing) {
  return Array.from({ length: count }, (_, i) => {
    const r = spacing * Math.sqrt(i + 0.5);
    const t = i * GOLDEN_ANGLE;
    return [r * Math.cos(t), r * Math.sin(t)];
  });
}

/**
 * Cell centres of a pointy-top hexagonal grid with circumradius `size`.
 * Columns are √3·size apart, rows 1.5·size apart, and odd rows shift by half a
 * column, so every centre has six neighbours at distance √3·size.
 * Use: tile maps, honeycomb layouts, the centres for latticeHoles.
 * @returns {number[][]} cols × rows centres, row by row
 */
export function hexGrid(cols, rows, size) {
  const w = Math.sqrt(3) * size;
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push([w * (c + 0.5 * (r % 2)), 1.5 * size * r]);
  return out;
}

/**
 * Centroids of a triangular grid of equilateral triangles with side `size`.
 * Row height is size·√3/2; triangles alternate pointing up and down, so each
 * row has `cols` triangles half a side apart. The third value is 1 for up.
 * Use: triangular tessellations and low-poly backgrounds.
 * @returns {number[][]} [x, y, up] triples
 */
export function triGrid(cols, rows, size) {
  const h = (size * Math.sqrt(3)) / 2;
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const up = (r + c) % 2 === 0;
      out.push([((c + 1) * size) / 2, r * h + (up ? (2 * h) / 3 : h / 3), up ? 1 : 0]);
    }
  }
  return out;
}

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
export function latticeHoles(cols, rows, size, fill = 0.7) {
  const pitch = size / Math.sqrt(3); // circumradius whose neighbour distance is `size`
  return hexGrid(cols, rows, pitch).map(([cx, cy]) => ({ cx: fmt(cx), cy: fmt(cy), r: fmt((size * fill) / 2) }));
}

/**
 * A polar grid: `rings` concentric radii (evenly spaced up to `radius`),
 * `spokes` rays at equal angles from the top, and the nodes where they cross.
 * Use: radar charts, dials, radial menus, targets.
 * @returns {{rings:number[], spokes:number[][], nodes:number[][]}} spokes are outer end points
 */
export function polarGrid(rings, spokes, radius) {
  const radii = Array.from({ length: rings }, (_, i) => fmt((radius * (i + 1)) / rings));
  const dir = (k) => [Math.cos(rad(-90) + (k * TAU) / spokes), Math.sin(rad(-90) + (k * TAU) / spokes)];
  const ends = Array.from({ length: spokes }, (_, k) => dir(k).map((v) => fmt(v * radius)));
  const nodes = [];
  for (const r of radii) for (let k = 0; k < spokes; k++) nodes.push(dir(k).map((v) => fmt(v * r)));
  return { rings: radii, spokes: ends, nodes };
}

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
export function truchet(cols, rows, seed, size = 1) {
  const rnd = mulberry32(seed);
  const h = size / 2;
  // Arc from p to q around centre c; sweep 1 when the angle increases (clockwise, y down).
  const arc = (c, p, q) => {
    const cross = (p[0] - c[0]) * (q[1] - c[1]) - (p[1] - c[1]) * (q[0] - c[0]);
    return `M${pt(p)}A${fmt(h)} ${fmt(h)} 0 0 ${cross > 0 ? 1 : 0} ${pt(q)}`;
  };
  let d = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * size;
      const y = r * size;
      const [top, left, right, bottom] = [[x + h, y], [x, y + h], [x + size, y + h], [x + h, y + size]];
      d += rnd() < 0.5
        ? arc([x, y], left, top) + arc([x + size, y + size], bottom, right)
        : arc([x + size, y], top, right) + arc([x, y + size], left, bottom);
    }
  }
  return d;
}

/**
 * A sine wave across `width`: y = height/2 + amplitude·sin(2π·frequency·x/width + phase).
 * `frequency` is the number of full cycles across the width; phase is in radians,
 * so animating phase from 0 to 2π moves the wave one wavelength.
 * Use: dividers, audio and loading indicators, water.
 * @returns {string} open smooth path
 */
export function wave(width, height, amplitude, frequency, phase = 0) {
  const n = Math.max(8, Math.ceil(frequency * 12));
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const x = (i / n) * width;
    return [x, height / 2 + amplitude * Math.sin((TAU * frequency * x) / width + phase)];
  });
  return smoothPath(pts, false);
}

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
export function spiral(turns, spacing, type = 'archimedean', growth = 0.2) {
  const steps = Math.max(2, Math.ceil(turns * 64));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * turns * TAU;
    const r = type === 'logarithmic' ? spacing * Math.exp(growth * t) : (spacing * t) / TAU;
    return [r * Math.cos(t), r * Math.sin(t)];
  });
}

/**
 * Grid points each moved by a seeded random offset of up to ±jitter·size/2 on
 * each axis. At 0 it is a plain grid; near 1 it breaks the regularity while
 * keeping an even spread, which reads as natural without clumping.
 * Use: stipple textures, star fields, non-grid backgrounds.
 * @returns {number[][]} cols × rows points at cell centres, plus offset
 */
export function jitteredGrid(cols, rows, size, seed, jitter = 0.5) {
  const rnd = mulberry32(seed);
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push([(c + 0.5) * size + (rnd() - 0.5) * jitter * size, (r + 0.5) * size + (rnd() - 0.5) * jitter * size]);
    }
  }
  return out;
}

/**
 * Resample a point list to exactly n points spaced evenly by arc length. The
 * first point is kept. Open lists also keep the last point; closed lists treat
 * the list as a loop and return n points without repeating the start.
 * Use: before morph(), so two shapes with different vertex counts correspond.
 * @param {number[][]} points
 * @param {number} n
 * @param {boolean} [closed=false]
 */
export function resample(points, n, closed = false) {
  const src = closed ? [...points, points[0]] : points;
  const cum = [0];
  for (let i = 1; i < src.length; i++) cum.push(cum[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const total = cum[cum.length - 1];
  const out = [];
  let seg = 1;
  for (let i = 0; i < n; i++) {
    if (total === 0 || n === 1) { out.push([...src[0]]); continue; }
    const s = closed ? (i / n) * total : (i / (n - 1)) * total;
    while (seg < cum.length - 1 && cum[seg] < s) seg++;
    const len = cum[seg] - cum[seg - 1] || 1;
    const u = Math.max(0, Math.min(1, (s - cum[seg - 1]) / len));
    out.push([src[seg - 1][0] + (src[seg][0] - src[seg - 1][0]) * u, src[seg - 1][1] + (src[seg][1] - src[seg - 1][1]) * u]);
  }
  return out;
}

/**
 * Rotate the start of closed list `b` so its points line up with `a`: picks the
 * shift that minimises the summed squared distance. Without this a morph can
 * twist through itself, because point 0 of one shape heads for the wrong place.
 * Both lists must have the same length (resample first).
 */
export function alignStart(a, b) {
  const n = b.length;
  let best = 0;
  let bestCost = Infinity;
  for (let s = 0; s < n; s++) {
    let cost = 0;
    for (let i = 0; i < n; i++) cost += (a[i][0] - b[(i + s) % n][0]) ** 2 + (a[i][1] - b[(i + s) % n][1]) ** 2;
    if (cost < bestCost) { bestCost = cost; best = s; }
  }
  return Array.from({ length: n }, (_, i) => b[(i + best) % n]);
}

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
export function morph(a, b, t) {
  if (a.length !== b.length) {
    const n = Math.max(a.length, b.length);
    a = resample(a, n, true);
    b = resample(b, n, true);
  }
  return a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
}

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
export function symmetry(points, order = 3, mirror = false) {
  const copies = [];
  for (let k = 0; k < order; k++) {
    const t = (k * TAU) / order;
    const [cos, sin] = [Math.cos(t), Math.sin(t)];
    const turn = (ps) => ps.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
    copies.push(turn(points));
    if (mirror) copies.push(turn(points.map(([x, y]) => [-x, y])));
  }
  return copies;
}

/**
 * Scale a point list uniformly to fit inside width × height (minus padding) and
 * centre it there. Use: before cssPolygon, or to give morph targets one size.
 */
export function fit(points, width, height, padding = 0) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((width - 2 * padding) / (x1 - x0 || 1), (height - 2 * padding) / (y1 - y0 || 1));
  const [ox, oy] = [width / 2 - ((x0 + x1) / 2) * s, height / 2 - ((y0 + y1) / 2) * s];
  return points.map(([x, y]) => [x * s + ox, y * s + oy]);
}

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
export function cssPolygon(points, width, height) {
  return `polygon(${points.map(([x, y]) => `${fmt((x / width) * 100)}% ${fmt((y / height) * 100)}%`).join(', ')})`;
}
