/**
 * second-nature · form.js
 *
 * Shapes for stage.js, or for any renderer that takes arrays: closed, facing outward, with rounded
 * edges, tangents, texture coordinates and curvature. One unit is one centimetre, Y is up. Nothing
 * here touches the page, so a model can be made in Node, in a worker or in slices between frames.
 *
 *   section(radius, { sides, beak, round })  one ring: a circle, a rounded polygon, a pouring lip
 *   fillet(points)                           a polyline whose corners are true arcs: [x, y, radius]
 *   loft(rings, { caps })                    a skin over rings of equal length; the rest is built on it
 *   lathe(profile, { sides })                a profile turned round Y, or cut into facets
 *   extrude(outline, { depth, bevel })       a flat shape with real rounded edges
 *   roundedBox(w, h, d, r)                   every edge and corner rounded
 *   tube(points, radius) · curve(points)     a pipe with round ends, and a smooth path for it
 *   sphere(r) · disc(r, hole) · thread()     a ball, a washer, a right-handed screw
 *   merge(list) · transform(mesh, node)      several meshes as one, a moved copy
 *   displace(mesh, fn) · finish(mesh)        sculpt by function; rebuild normals and curvature
 *   coarse(mesh, cell)                       fewer triangles over the same vertices, for shadows
 *   hitMesh(mesh, origin, direction)         distance along a ray to the nearest face
 *   compose · multiply · invert              4 × 4 matrices, column major, written into the first argument
 */

const TAU = Math.PI * 2;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const smoother = (t) => ((t = clamp(t)), t * t * t * (t * (t * 6 - 15) + 10));

/* ── Matrices ── */

/** Position, rotation (radians, X then Y then Z), scale. */
export function compose(out, [x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], scale = 1) {
  const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  out[0] = cc * cb * s[0]; out[1] = sc * cb * s[0]; out[2] = -sb * s[0]; out[3] = 0;
  out[4] = (cc * sb * sa - sc * ca) * s[1]; out[5] = (sc * sb * sa + cc * ca) * s[1]; out[6] = cb * sa * s[1]; out[7] = 0;
  out[8] = (cc * sb * ca + sc * sa) * s[2]; out[9] = (sc * sb * ca - cc * sa) * s[2]; out[10] = cb * ca * s[2]; out[11] = 0;
  out[12] = x; out[13] = y; out[14] = z; out[15] = 1;
  return out;
}

/** `out` must not be a or b. */
export function multiply(out, a, b) {
  for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r++) out[c + r] = a[r] * b[c] + a[r + 4] * b[c + 1] + a[r + 8] * b[c + 2] + a[r + 12] * b[c + 3];
  return out;
}

/** For a last row of 0 0 0 1. */
export function invert(out, m) {
  const x = cross([m[4], m[5], m[6]], [m[8], m[9], m[10]]);
  const y = cross([m[8], m[9], m[10]], [m[0], m[1], m[2]]);
  const z = cross([m[0], m[1], m[2]], [m[4], m[5], m[6]]);
  const k = 1 / (m[0] * x[0] + m[1] * x[1] + m[2] * x[2]);
  for (let i = 0; i < 3; i++) { out[i * 4] = x[i] * k; out[i * 4 + 1] = y[i] * k; out[i * 4 + 2] = z[i] * k; out[i * 4 + 3] = 0; }
  const t = [m[12], m[13], m[14]];
  out[12] = -dot(x, t) * k; out[13] = -dot(y, t) * k; out[14] = -dot(z, t) * k; out[15] = 1;
  return out;
}

/** A point through a matrix. */
const spot = (m, p) => [0, 1, 2].map((i) => m[i] * p[0] + m[i + 4] * p[1] + m[i + 8] * p[2] + m[i + 12]);

/* ── Modelling ── */

/**
 * Normals, tangents, curvature and bounds. A triangle counts by its angle and by the area of the whole
 * flat it lies in, so that flats stay flat and the narrow bevel beside them takes all of the turn.
 * Curvature is 1/radius in cm, positive outside.
 */
export function finish(mesh) {
  const { position: p, uv, index } = mesh;
  const count = p.length / 3;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i++) { const k = i % 3; if (p[i] < lo[k]) lo[k] = p[i]; if (p[i] > hi[k]) hi[k] = p[i]; }
  const q = 60000 / (Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1);
  const seen = new Map(), id = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const key = (Math.round((p[i * 3] - lo[0]) * q) * 65536 + Math.round((p[i * 3 + 1] - lo[1]) * q)) * 65536 + Math.round((p[i * 3 + 2] - lo[2]) * q);
    let at = seen.get(key);
    if (at === undefined) seen.set(key, (at = seen.size));
    id[i] = at;
  }
  const n = new Float64Array(seen.size * 3), t = new Float64Array(count * 3), bend = new Float64Array(seen.size), links = new Float64Array(seen.size);
  const at = (i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
  const planes = new Map(), keys = new Float64Array(index.length / 3), corner = new Float64Array(index.length), face = new Float64Array(index.length), gap = new Float64Array(9), long = [0, 0, 0];
  for (let f = 0; f < index.length; f += 3) {
    // the three sides, each running away from its corner
    for (let s = 0; s < 3; s++) { const i = index[f + s] * 3, j = index[f + ((s + 1) % 3)] * 3; long[s] = Math.hypot(gap[s * 3] = p[j] - p[i], gap[s * 3 + 1] = p[j + 1] - p[i + 1], gap[s * 3 + 2] = p[j + 2] - p[i + 2]) || 1; }
    const x = gap[5] * gap[1] - gap[4] * gap[2], y = gap[3] * gap[2] - gap[5] * gap[0], z = gap[4] * gap[0] - gap[3] * gap[1], l = Math.hypot(x, y, z) || 1, k = f / 3, i = index[f] * 3;
    const nx = x / l, ny = y / l, nz = z / l, off = (p[i] - lo[0]) * nx + (p[i + 1] - lo[1]) * ny + (p[i + 2] - lo[2]) * nz;
    face[f] = nx; face[f + 1] = ny; face[f + 2] = nz;
    keys[k] = ((Math.round(nx * 500 + 500) * 1100 + Math.round(ny * 500 + 500)) * 1100 + Math.round(nz * 500 + 500)) * 2200 + Math.round(off * q * 0.01 + 1100);
    planes.set(keys[k], (planes.get(keys[k]) || 0) + l);
    const c = [index[f] * 2, index[f + 1] * 2, index[f + 2] * 2], v1 = uv[c[1] + 1] - uv[c[0] + 1], v2 = uv[c[2] + 1] - uv[c[0] + 1], s = Math.sign((uv[c[1]] - uv[c[0]]) * v2 - (uv[c[2]] - uv[c[0]]) * v1);
    for (let a = 0; a < 3; a++) {
      const b = ((a + 2) % 3) * 3, d = gap[a * 3] * gap[b] + gap[a * 3 + 1] * gap[b + 1] + gap[a * 3 + 2] * gap[b + 2];
      corner[f + a] = Math.acos(clamp(-d / (long[a] * long[(a + 2) % 3]), -1, 1));
      for (let x = 0; x < 3; x++) t[index[f + a] * 3 + x] += (gap[x] * v2 + gap[6 + x] * v1) * s;
    }
  }
  for (let f = 0; f < index.length; f++) {
    const w = corner[f] * planes.get(keys[Math.floor(f / 3)]), g = f - (f % 3);
    for (let x = 0; x < 3; x++) n[id[index[f]] * 3 + x] += face[g + x] * w;
  }
  const normal = new Float32Array(p.length), tangent = new Float32Array(p.length), curvature = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const m = unit([n[id[i] * 3], n[id[i] * 3 + 1], n[id[i] * 3 + 2]]);
    let g = [t[i * 3], t[i * 3 + 1], t[i * 3 + 2]];
    const d = dot(g, m);
    g = g.map((v, x) => v - m[x] * d);
    if (Math.hypot(...g) < 1e-12) g = cross(m, Math.abs(m[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
    normal.set(m, i * 3);
    tangent.set(unit(g), i * 3);
  }
  for (let f = 0; f < index.length; f++) {
    const i = index[f], j = index[f % 3 === 2 ? f - 2 : f + 1];
    const e = sub(at(i), at(j)), l = dot(e, e);
    if (l < 1e-9) continue;
    for (const [v, s] of [[i, 2], [j, -2]]) { bend[id[v]] += (s * (e[0] * normal[v * 3] + e[1] * normal[v * 3 + 1] + e[2] * normal[v * 3 + 2])) / l; links[id[v]]++; }
  }
  for (let i = 0; i < count; i++) curvature[i] = bend[id[i]] / (links[id[i]] || 1);
  const center = lo.map((v, i) => (v + hi[i]) / 2);
  return Object.assign(mesh, { normal, tangent, curvature, center, radius: Math.hypot(...sub(hi, center)) });
}

const mesh = (position, uv, index) => finish({ position: Float32Array.from(position), uv: Float32Array.from(uv), index: Uint32Array.from(index) });

/**
 * Rings are closed lists of [x, y, z], all the same length. Rising rings that turn from +x to +z face
 * outward. UV is 0 to 1 by measured length, on `caps` 0 to 1 across the face.
 */
export function loft(list, { caps = false } = {}) {
  const n = list[0].length, position = [], uv = [], index = [];
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const along = [0];
  for (let r = 1; r < list.length; r++) { let s = 0; for (let i = 0; i < n; i++) s += far(list[r][i], list[r - 1][i]); along.push(along[r - 1] + s / n); }
  const widest = list.reduce((best, ring) => { const l = ring.reduce((s, p, i) => s + far(p, ring[(i + 1) % n]), 0); return l > best.l ? { l, ring } : best; }, { l: 0, ring: list[0] });
  const round = [0];
  for (let i = 1; i <= n; i++) round.push(round[i - 1] + far(widest.ring[i % n], widest.ring[i - 1]));
  list.forEach((ring, r) => { for (let i = 0; i <= n; i++) { position.push(...ring[i % n]); uv.push(round[i] / round[n], along[r] / (along.at(-1) || 1)); } });
  for (let r = 0; r < list.length - 1; r++) for (let i = 0; i < n; i++) {
    const a = r * (n + 1) + i, b = a + n + 1;
    if (far(list[r][i], list[r][(i + 1) % n]) > 1e-7) index.push(a, b, a + 1);
    if (far(list[r + 1][i], list[r + 1][(i + 1) % n]) > 1e-7) index.push(a + 1, b, b + 1);
  }
  if (caps) for (const [ring, next] of [[list[0], list[1]], [list.at(-1), list.at(-2)]]) {
    // the area vector gives the plane; away from the next ring is outside
    const c = unit(ring.reduce((sum, p, i) => cross(sub(p, ring[0]), sub(ring[(i + 1) % n], ring[0])).map((v, x) => v + sum[x]), [0, 0, 0]));
    const out = ring.reduce((sum, p, i) => sum + dot(sub(p, next[i]), c), 0) >= 0;
    const x = Math.abs(c[2]) > 0.9 ? [1, 0, 0] : unit(cross([0, 0, 1], c)), y = cross(c, x);
    const flat = ring.map((p) => [dot(p, x), dot(p, y)]), start = position.length / 3;
    const [left, low] = [0, 1].map((k) => Math.min(...flat.map((q) => q[k]))), [wide, tall] = [0, 1].map((k) => Math.max(...flat.map((q) => q[k])));
    ring.forEach((p, i) => { position.push(...p); uv.push((flat[i][0] - left) / (wide - left), (flat[i][1] - low) / (tall - low)); });
    const t = ears(flat);
    for (let i = 0; i < t.length; i += 3) index.push(start + t[i], start + t[i + (out ? 1 : 2)], start + t[i + (out ? 2 : 1)]);
  }
  return mesh(position, uv, index);
}

/** Triangles of a polygon, by clipping ears. */
function ears(p) {
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const sign = Math.sign(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) || 1;
  const left = p.map((_, i) => i), out = [];
  let guard = p.length * p.length;
  for (let i = 0; left.length > 3 && guard--;) {
    const n = left.length, [a, b, c] = [left[i % n], left[(i + 1) % n], left[(i + 2) % n]];
    const turn = area(p[a], p[b], p[c]) * sign;
    const inside = turn > 1e-10 && left.some((k) => k !== a && k !== b && k !== c && area(p[a], p[b], p[k]) * sign > 0 && area(p[b], p[c], p[k]) * sign > 0 && area(p[c], p[a], p[k]) * sign > 0);
    if (turn >= -1e-10 && !inside) { if (turn > 1e-10) out.push(a, b, c); left.splice((i + 1) % n, 1); i = (i + 1) % left.length; } else i = (i + 1) % n;
  }
  return [...out, ...left];
}

/**
 * [x, z] points. A polygon has a flat facing +x; `beak` pulls it out into a lip, and `round` 0 to 1
 * eases the whole into a circle. The number of points depends only on sides and steps.
 */
export function section(radius, { sides = 0, corner = 0.1, beak = 0, round = 0, steps = 6, segments = 64, beakCorner = corner } = {}) {
  if (!sides) return Array.from({ length: segments }, (_, i) => [Math.cos((i / segments) * TAU) * radius, Math.sin((i / segments) * TAU) * radius]);
  const flat = radius * Math.cos(Math.PI / sides);
  const at = [[flat + beak, 0]];
  for (let i = 0; i < sides; i++) at.push([Math.cos(((i + 0.5) / sides) * TAU) * radius, Math.sin(((i + 0.5) / sides) * TAU) * radius]);
  const out = [];
  at.forEach((p, i) => {
    const a = at[(i + at.length - 1) % at.length], b = at[(i + 1) % at.length], cut = i ? corner : beakCorner;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
    const ka = Math.min(cut / la, 0.48), kb = Math.min(cut / lb, 0.48);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, [x, z] = p.map((v, k) => v + (1 - t) ** 2 * ka * (a[k] - v) + t * t * kb * (b[k] - v)), l = Math.hypot(x, z) || 1;
      out.push([mix(x, (x / l) * radius, round), mix(z, (z / l) * radius, round)]);
    }
  });
  return out;
}

export function fillet(points, steps = 5) {
  const out = [];
  points.forEach((p, i) => {
    const r = p[2] || 0, a = points[i - 1], b = points[i + 1];
    if (!r || !a || !b) return out.push([p[0], p[1]]);
    const u = unit([a[0] - p[0], a[1] - p[1]]), v = unit([b[0] - p[0], b[1] - p[1]]);
    const half = Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) / 2;
    if (half > 1.5698) return out.push([p[0], p[1]]);
    const reach = Math.min(r / Math.tan(half), Math.hypot(a[0] - p[0], a[1] - p[1]) * 0.49, Math.hypot(b[0] - p[0], b[1] - p[1]) * 0.49);
    const rr = reach * Math.tan(half), m = unit([u[0] + v[0], u[1] + v[1]]), d = rr / Math.sin(half);
    const c = [p[0] + m[0] * d, p[1] + m[1] * d];
    const from = Math.atan2(p[1] + u[1] * reach - c[1], p[0] + u[0] * reach - c[0]);
    let turn = Math.atan2(p[1] + v[1] * reach - c[1], p[0] + v[0] * reach - c[0]) - from;
    if (turn > Math.PI) turn -= TAU; else if (turn < -Math.PI) turn += TAU;
    for (let s = 0; s <= steps; s++) out.push([c[0] + Math.cos(from + (turn * s) / steps) * rr, c[1] + Math.sin(from + (turn * s) / steps) * rr]);
  });
  return out;
}

/** Profile points are [radius, y, fillet]. Going up the outside faces out. */
export const lathe = (profile, options = {}) => loft(fillet(profile, options.fillet).map(([r, y]) => section(Math.max(r, 0), options).map(([x, z]) => [x, y, z])));

export const sphere = (radius = 1, segments = 48) => lathe(Array.from({ length: segments / 2 + 1 }, (_, i) => [Math.sin((i / segments) * TAU) * radius, -Math.cos((i / segments) * TAU) * radius]), { segments });

export const disc = (radius = 1, hole = 0, segments = 64) => lathe([[radius, 0], [mix(radius, hole, 0.5), 0], [hole, 0]], { segments });

/** An outline of [x, y, fillet], extruded along Z. A fillet must be wider than the bevel, or none. */
export function extrude(outline, { depth = 1, bevel = 0.1, steps = 4, fillet: arc = 5 } = {}) {
  // start half way along an edge, so that every corner can be rounded
  const [a, b] = [outline[0], outline[1]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let ring = fillet([mid, ...outline.slice(1), a, mid], arc).slice(0, -1);
  if (ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) ring.reverse();
  ring = ring.filter((p, i) => { const q = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
  const n = ring.length;
  const inward = ring.map((p, i) => {
    const e = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
    const u = e(ring[(i + n - 1) % n], p), v = e(p, ring[(i + 1) % n]), k = 1 / Math.max(0.3, 1 + u[0] * v[0] + u[1] * v[1]);
    return [(u[0] + v[0]) * k, (u[1] + v[1]) * k];
  });
  const at = (inset, z) => ring.map((p, i) => [p[0] + inward[i][0] * inset, p[1] + inward[i][1] * inset, z]);
  const rings = [], size = Math.min(bevel, depth / 2);
  for (const side of [1, -1]) for (let s = 0; s <= steps; s++) { const w = ((side > 0 ? s : steps - s) / steps) * (Math.PI / 2); rings.push(at(size * (1 - Math.sin(w)), side * (depth / 2 - size * (1 - Math.cos(w))))); }
  return loft(rings, { caps: true });
}

export function roundedBox(w = 1, h = 1, d = 1, r = 0.1) {
  const x = w / 2, y = h / 2, q = Math.min(r, x * 0.98, y * 0.98, d / 2);
  return extrude([[x, -y, q], [x, y, q], [-x, y, q], [-x, -y, q]], { depth: d, bevel: q * 0.97 });
}

/** Catmull-Rom through points. */
export function curve(points, count = 48) {
  const n = points.length - 1, at = (i) => points[clamp(i, 0, n)];
  return Array.from({ length: count }, (_, k) => {
    const s = (k / (count - 1)) * n, i = Math.min(Math.floor(s), n - 1), t = s - i;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return b.map((v, x) => v + 0.5 * t * (c[x] - a[x] + t * (2 * a[x] - 5 * v + 4 * c[x] - d[x] + t * (3 * (v - c[x]) + d[x] - a[x]))));
  });
}

/** `radius` is a number or a function of 0 to 1. `flat` squashes it. Ends are round. */
export function tube(points, radius = 0.1, { segments = 20, flat = 1, caps = 5 } = {}) {
  const n = points.length, size = typeof radius === 'function' ? radius : () => radius;
  const way = points.map((_, i) => unit(sub(points[Math.min(i + 1, n - 1)], points[Math.max(i - 1, 0)])));
  // one frame carried along, turned only as much as the path turns
  let side = unit(cross(way[0], Math.abs(way[0][1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]));
  const rings = [];
  const ring = (c, w, r) => { const up = cross(w, side); rings.push(Array.from({ length: segments }, (_, k) => { const a = (k / segments) * TAU, x = Math.cos(a) * r, y = -Math.sin(a) * r * flat; return c.map((v, i) => v + side[i] * x + up[i] * y); })); };
  points.forEach((p, i) => {
    const w = way[i], d = dot(side, w);
    side = unit(side.map((v, x) => v - w[x] * d));
    const r = size(i / (n - 1));
    if (i === 0) for (let s = 0; s < caps; s++) { const a = (s / caps) * (Math.PI / 2); ring(p.map((v, x) => v - w[x] * r * Math.cos(a)), w, r * Math.sin(a)); }
    ring(p, w, r);
    if (i === n - 1) for (let s = caps - 1; s >= 0; s--) { const a = (s / caps) * (Math.PI / 2); ring(p.map((v, x) => v + w[x] * r * Math.cos(a)), w, r * Math.sin(a)); }
  });
  return loft(rings);
}

/** Right-handed, like nearly every screw, running out at both ends. Negative depth cuts inward. */
export function thread({ radius = 1, pitch = 0.3, turns = 3, depth = 0.12, segments = 72 } = {}) {
  const total = Math.round(turns * segments), w = pitch * 0.46;
  const shape = [[-0.06, w], [0.45, w * 0.62], [0.92, w * 0.26], [1, 0], [0.92, -w * 0.26], [0.45, -w * 0.62], [-0.06, -w]];
  return loft(Array.from({ length: total + 1 }, (_, i) => {
    const a = (i / segments) * TAU, fade = smoother(Math.min(i, total - i) / (segments * 0.4));
    return (depth > 0 ? [...shape].reverse() : shape).map(([out, up]) => { const r = radius + depth * out * fade; return [Math.cos(a) * r, (i / segments) * pitch + up * mix(0.2, 1, fade), -Math.sin(a) * r]; });
  }));
}

export function merge(list) {
  let base = 0;
  const all = (key) => list.flatMap((m) => [...m[key]]);
  return mesh(all('position'), all('uv'), list.flatMap((m) => { const at = base; base += m.position.length / 3; return [...m.index].map((i) => i + at); }));
}

export function transform(source, { position, rotation, scale } = {}) {
  const m = compose(new Float32Array(16), position, rotation, scale);
  return displace(source, (p) => spot(m, p));
}

/** `fn` takes (point, normal) and returns the new point. */
export function displace(source, fn) {
  const position = new Float32Array(source.position.length);
  for (let i = 0; i < position.length; i += 3) position.set(fn(source.position.slice(i, i + 3), source.normal.slice(i, i + 3)), i);
  return finish({ position, uv: source.uv, index: source.index });
}

/** Triangles over the same vertices with all those in one cell drawn into one: enough for a shadow. */
export function coarse({ position: p, normal: n, index }, cell) {
  const seen = new Map(), to = new Uint32Array(p.length / 3), out = [], side = (v) => (v > 0.4 ? 2 : v < -0.4 ? 0 : 1);
  for (let i = 0; i < to.length; i++) {
    // the two faces of a thin wall share a cell and not a direction, so they stay apart
    let key = 0;
    for (let x = i * 3; x < i * 3 + 3; x++) key = (key * 4096 + Math.round(p[x] / cell) + 2048) * 3 + side(n[x]);
    if (!seen.has(key)) seen.set(key, i);
    to[i] = seen.get(key);
  }
  for (let f = 0; f < index.length; f += 3) { const a = to[index[f]], b = to[index[f + 1]], c = to[index[f + 2]]; if (a !== b && b !== c && c !== a) out.push(a, b, c); }
  return Uint32Array.from(out);
}

export function hitMesh({ position: p, index, center, radius }, o, d) {
  const c = sub(center, o), along = dot(c, d) / dot(d, d);
  if (dot(c, c) - along * along * dot(d, d) > radius * radius) return Infinity;
  let best = Infinity;
  for (let f = 0; f < index.length; f += 3) {
    const a = index[f] * 3, b = index[f + 1] * 3, e = index[f + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[e] - p[a], vy = p[e + 1] - p[a + 1], vz = p[e + 2] - p[a + 2];
    const hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx;
    const k = ux * hx + uy * hy + uz * hz;
    if (Math.abs(k) < 1e-12) continue;
    const sx = o[0] - p[a], sy = o[1] - p[a + 1], sz = o[2] - p[a + 2], u = (sx * hx + sy * hy + sz * hz) / k;
    if (u < 0 || u > 1) continue;
    const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) / k;
    if (v < 0 || u + v > 1) continue;
    const t = (vx * qx + vy * qy + vz * qz) / k;
    if (t > 1e-5 && t < best) best = t;
  }
  return best;
}
