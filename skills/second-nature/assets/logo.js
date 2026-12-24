/**
 * second-nature · logo.js
 *
 * Draws marks. Shapes combine as signed distances, so a cut, an even gap, a rounded corner or an offset never
 * fails; `outline` then turns the result into a path with few anchors: real corners, true lines, points at the
 * extremes. Works in Node and in a browser. Units are yours; 1000 a side is the habit here. y points down.
 *
 *   circle ring box poly ngon stroke path half        shapes; a stroke may swell along its length
 *   across                                            a band across a line at a point along it, to cut or to add
 *   union cut meet either join                        two or more shapes: add, take away, keep the overlap, exclusive, melt
 *   gap weave                                         an even channel round a shape; one band passing over and under another
 *   grow round shell move turn mirror                 one shape: offset, round its corners, hollow, place, repeat round a centre, reflect
 *   outline toSVG                                     the path, its anchors, area, centre and box; a finished SVG
 *   parsePath flatten audit                           read a path; as points; its drawing faults
 *   balance fitCircle equalize                        optical centre, smallest circle round it, scale to equal visual size
 *
 * Every shape is { f(x, y), box }: f is negative inside. `import * as Logo` and nothing runs.
 */

const { PI, hypot, min, max, abs, sqrt, cos, sin, atan2, sign, floor, ceil } = Math;
const TAU = PI * 2;
const shape = (f, box, exact = false) => ({ f, box, exact });
const joinBox = (a, b) => [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])];
const list = (a) => a.flat().filter(Boolean);

/* ── Reading paths ───────────────────────────────────────────────────────── */

const ARITY = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** One SVG arc as cubic curves (SVG 2, appendix B.2.4). */
function arc(x0, y0, rx, ry, tilt, large, sweep, x, y) {
  rx = abs(rx); ry = abs(ry);
  if (!rx || !ry) return [['L', x, y]]; if (x0 === x && y0 === y) return [];
  const p = (tilt * PI) / 180, c = cos(p), s = sin(p), dx = (x0 - x) / 2, dy = (y0 - y) / 2, a = c * dx + s * dy, b = c * dy - s * dx;
  const over = (a / rx) ** 2 + (b / ry) ** 2; if (over > 1) { rx *= sqrt(over); ry *= sqrt(over); }
  const k = (large === sweep ? -1 : 1) * sqrt(max(0, (rx * rx * ry * ry - rx * rx * b * b - ry * ry * a * a) / (rx * rx * b * b + ry * ry * a * a)));
  const u = (k * rx * b) / ry, v = (-k * ry * a) / rx, cx = c * u - s * v + (x0 + x) / 2, cy = s * u + c * v + (y0 + y) / 2;
  const from = atan2((b - v) / ry, (a - u) / rx); let turn = atan2((-b - v) / ry, (-a - u) / rx) - from;
  if (sweep && turn < 0) turn += TAU; if (!sweep && turn > 0) turn -= TAU;
  const n = max(1, ceil(abs(turn) / (PI / 2) - 1e-6)), step = turn / n, h = (4 / 3) * Math.tan(step / 4), out = [];
  const at = (px, py) => [cx + c * rx * px - s * ry * py, cy + s * rx * px + c * ry * py];
  for (let i = 0; i < n; i++) {
    const t0 = from + i * step, t1 = t0 + step;
    out.push(['C', ...at(cos(t0) - h * sin(t0), sin(t0) + h * cos(t0)), ...at(cos(t1) + h * sin(t1), sin(t1) - h * cos(t1)), ...(i === n - 1 ? [x, y] : at(cos(t1), sin(t1)))]);
  }
  return out;
}

/** A path as [{ start: [x, y], segments: [['L', x, y] | ['C', …6]], closed }], every command made absolute. */
export function parsePath(d) {
  const out = []; let x = 0, y = 0, sx = 0, sy = 0, cur = null, last = '', cx = 0, cy = 0;
  for (const [, letter, body] of String(d).matchAll(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi)) {
    let cmd = letter.toUpperCase(); const rel = letter !== cmd, n = ARITY[cmd];
    // Optimisers leave out every space they can: a.75.75 0 01.53 1.28 is two radii, a turn, two flags and a point
    const nums = cmd === 'A' ? [...body.matchAll(/\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)[\s,]*([01])[\s,]*([01])[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/gi)].flatMap((m) => m.slice(1).map(Number)) : (body.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);
    if (cmd === 'Z') { if (cur) { cur.closed = true; x = sx; y = sy; cur = null; } last = 'Z'; continue; }
    for (let i = 0; i + n <= nums.length; i += n) {
      const v = nums.slice(i, i + n), ox = rel ? x : 0, oy = rel ? y : 0;
      if (cmd === 'M') { x = v[0] + ox; y = v[1] + oy; sx = x; sy = y; cur = { start: [x, y], segments: [], closed: false }; out.push(cur); cmd = 'L'; last = 'M'; continue; }
      if (!cur) { cur = { start: [x, y], segments: [], closed: false }; out.push(cur); }
      if (cmd === 'L') { x = v[0] + ox; y = v[1] + oy; cur.segments.push(['L', x, y]); }
      else if (cmd === 'H') { x = v[0] + ox; cur.segments.push(['L', x, y]); }
      else if (cmd === 'V') { y = v[0] + oy; cur.segments.push(['L', x, y]); }
      else if (cmd === 'A') { const nx = v[5] + ox, ny = v[6] + oy; cur.segments.push(...arc(x, y, v[0], v[1], v[2], v[3], v[4], nx, ny)); x = nx; y = ny; }
      else {
        const p = v.map((q, k) => q + (k % 2 ? oy : ox));
        if (cmd === 'S') p.unshift(...('CS'.includes(last) && last ? [2 * x - cx, 2 * y - cy] : [x, y]));
        if (cmd === 'T') p.unshift(...('QT'.includes(last) && last ? [2 * x - cx, 2 * y - cy] : [x, y]));
        const nx = p[p.length - 2], ny = p[p.length - 1]; cx = p[p.length - 4]; cy = p[p.length - 3];
        cur.segments.push(p.length === 6 ? ['C', ...p] : ['C', x + (2 / 3) * (cx - x), y + (2 / 3) * (cy - y), nx + (2 / 3) * (cx - nx), ny + (2 / 3) * (cy - ny), nx, ny]);
        x = nx; y = ny;
      }
      last = cmd;
    }
  }
  return out.filter((s) => s.segments.length);
}

const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };

/** A path as lists of points, each within `tolerance` of the true curve. */
export function flatten(d, tolerance = 0.05) {
  return (typeof d === 'string' ? parsePath(d) : d).map(({ start, segments, closed }) => {
    const pts = [start]; let [x, y] = start;
    for (const [type, ...v] of segments) {
      if (type === 'C') {
        const bend = max(hypot(x - 2 * v[0] + v[2], y - 2 * v[1] + v[3]), hypot(v[0] - 2 * v[2] + v[4], v[1] - 2 * v[3] + v[5])), n = max(1, ceil(sqrt((0.75 * bend) / tolerance)));
        for (let i = 1; i <= n; i++) pts.push([bez(x, v[0], v[2], v[4], i / n), bez(y, v[1], v[3], v[5], i / n)]);
      } else pts.push([v[0], v[1]]);
      x = v[v.length - 2]; y = v[v.length - 1];
    }
    const clean = pts.filter((p, i) => !i || hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-7);
    if (closed && clean.length > 1 && hypot(clean[0][0] - clean.at(-1)[0], clean[0][1] - clean.at(-1)[1]) < 1e-7) clean.pop();
    return Object.assign(clean, { closed });
  });
}

/* ── Exact distance to an outline ────────────────────────────────────────── */

/** Distance to many line segments: a tree for the nearest, rows for inside or outside. */
function segmentsField(loops, { fill = true, rule = 'nonzero' } = {}) {
  const S = [];
  for (const p of loops) for (let i = 0, n = p.length; i < (fill || p.closed ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n]; S.push([a[0], a[1], b[0], b[1]]); }
  if (!S.length) return { f: () => 1e9, box: [0, 0, 0, 0] };
  const boxOf = (s) => s.reduce((o, [a, b, c, d]) => [min(o[0], a, c), min(o[1], b, d), max(o[2], a, c), max(o[3], b, d)], [Infinity, Infinity, -Infinity, -Infinity]);
  const build = (s) => { const box = boxOf(s); if (s.length <= 6) return { box, s }; const k = box[2] - box[0] > box[3] - box[1] ? 0 : 1, m = [...s].sort((p, q) => p[k] + p[k + 2] - q[k] - q[k + 2]), h = m.length >> 1; return { box, a: build(m.slice(0, h)), b: build(m.slice(h)) }; };
  const tree = build(S), box = tree.box, rows = 96, step = (box[3] - box[1]) / rows || 1, bins = Array.from({ length: rows }, () => []);
  if (fill) for (const s of S) for (let r = max(0, floor((min(s[1], s[3]) - box[1]) / step)); r <= min(rows - 1, floor((max(s[1], s[3]) - box[1]) / step)); r++) bins[r].push(s);
  const away = (b, x, y) => max(b[0] - x, x - b[2], 0) ** 2 + max(b[1] - y, y - b[3], 0) ** 2;
  let best = 0;
  const visit = (n, x, y) => {
    if (n.s) { for (const [a, b, c, d] of n.s) { const ux = c - a, uy = d - b, t = max(0, min(1, ((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy || 1))), q = (x - a - t * ux) ** 2 + (y - b - t * uy) ** 2; if (q < best) best = q; } return; }
    const p = away(n.a.box, x, y), q = away(n.b.box, x, y), first = p < q ? n.a : n.b, then = p < q ? n.b : n.a;
    if (min(p, q) < best) visit(first, x, y); if (max(p, q) < best) visit(then, x, y);
  };
  const inside = (x, y) => {
    if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) return false;
    let w = 0, c = 0; for (const [a, b, e, d] of bins[min(rows - 1, max(0, floor((y - box[1]) / step)))]) if (b <= y !== d <= y && x < a + ((y - b) / (d - b)) * (e - a)) { w += d > b ? 1 : -1; c++; }
    return rule === 'evenodd' ? c % 2 === 1 : w !== 0;
  };
  return { box, f: (x, y) => { best = Infinity; visit(tree, x, y); const d = sqrt(best); return fill && inside(x, y) ? -d : d; } };
}

/* ── Shapes ──────────────────────────────────────────────────────────────── */

export const circle = (x, y, r) => shape((px, py) => hypot(px - x, py - y) - r, [x - r, y - r, x + r, y + r], true);
/** A band `width` wide whose middle is a circle of radius `r`. */
export const ring = (x, y, r, width) => shape((px, py) => abs(hypot(px - x, py - y) - r) - width / 2, [x - r - width / 2, y - r - width / 2, x + r + width / 2, y + r + width / 2], true);
/** A rectangle from its top left corner. */
export function box(x, y, w, h, radius = 0) {
  const cx = x + w / 2, cy = y + h / 2, r = min(radius, w / 2, h / 2);
  return shape((px, py) => { const a = abs(px - cx) - w / 2 + r, b = abs(py - cy) - h / 2 + r; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r; }, [x, y, x + w, y + h], true);
}
const loops = (pts, options) => { const s = segmentsField(pts, options); return shape(s.f, s.box, true); };
/** A closed shape through points [[x, y], …]. */
export const poly = (points) => loops([points]);
/** A regular polygon: `sides` corners on a circle of radius r, the first at the top. */
export const ngon = (x, y, r, sides, rotate = 0) => poly(Array.from({ length: sides }, (_, i) => { const a = ((rotate - 90) * PI) / 180 + (i / sides) * TAU; return [x + r * cos(a), y + r * sin(a)]; }));
/** The filled area of an SVG path. */
export const path = (d, { rule = 'nonzero' } = {}) => loops(flatten(d, 0.003), { rule });
/** Everything on the left of a line through (x, y) heading `degrees` (0 is right, 90 is down). Use it to slice. */
export function half(x, y, degrees) { const a = (degrees * PI) / 180, nx = -sin(a), ny = cos(a); return shape((px, py) => (px - x) * nx + (py - y) * ny, [-1e5, -1e5, 1e5, 1e5], true); }

/**
 * A line of even thickness along a path or a list of points. cap: round, butt or square. join: round or miter
 * (miter is for straight lines; a curve has nothing to mitre).
 */
export function stroke(d, width, { cap = 'butt', join: corner = 'miter', closed = false } = {}) {
  if (typeof width !== 'number') return swell(typeof d === 'string' ? flatten(d, 0.02) : [Object.assign(d.map((p) => [...p]), { closed })], width, cap);
  const lines = typeof d === 'string' ? flatten(d, 0.003) : [Object.assign(d.map((p) => [...p]), { closed })], w = width / 2;
  const base = segmentsField(lines, { fill: false }), parts = [shape((x, y) => base.f(x, y) - w, [base.box[0] - w, base.box[1] - w, base.box[2] + w, base.box[3] + w], true)];
  const cuts = [];
  for (const p of lines) {
    const n = p.length, dir = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    if (corner === 'miter') for (let i = p.closed ? 0 : 1; i < (p.closed ? n : n - 1); i++) {
      const o = p[i], u = dir(p[(i - 1 + n) % n], o), v = dir(o, p[(i + 1) % n]), z = u[0] * v[1] - u[1] * v[0], dot = u[0] * v[0] + u[1] * v[1];
      if (abs(z) < 0.1 || dot < -0.94) continue; // nearly straight, or so sharp that the point would run away
      const s = -sign(z) * w, k = s / (1 + dot);
      parts.push(poly([o, [o[0] - u[1] * s, o[1] + u[0] * s], [o[0] + (-u[1] - v[1]) * k, o[1] + (u[0] + v[0]) * k], [o[0] - v[1] * s, o[1] + v[0] * s]]));
    }
    if (!p.closed && cap !== 'round') for (const [e, q] of [[p[0], p[1]], [p[n - 1], p[n - 2]]]) {
      const u = dir(q, e), side = [-u[1] * w, u[0] * w], far = cap === 'square' ? w : 0;
      if (far) parts.push(poly([[e[0] + side[0], e[1] + side[1]], [e[0] + side[0] + u[0] * far, e[1] + side[1] + u[1] * far], [e[0] - side[0] + u[0] * far, e[1] - side[1] + u[1] * far], [e[0] - side[0], e[1] - side[1]]]));
      else cuts.push(poly([[e[0] + side[0] * 1.01, e[1] + side[1] * 1.01], [e[0] + side[0] * 1.01 + u[0] * w * 1.01, e[1] + side[1] * 1.01 + u[1] * w * 1.01], [e[0] - side[0] * 1.01 + u[0] * w * 1.01, e[1] - side[1] * 1.01 + u[1] * w * 1.01], [e[0] - side[0] * 1.01, e[1] - side[1] * 1.01]]));
    }
  }
  const all = union(parts); return cuts.length ? cut(all, cuts) : all;
}

/** A line whose width changes: circles of the right size at every step, joined by their tangents. */
function swell(lines, width, cap) {
  const at = typeof width === 'function' ? width : (t) => { const n = width.length - 1, q = min(max(t, 0), 1) * n, i = min(n - 1, floor(q)), u = q - i, p = (k) => width[min(n, max(0, k))]; if (n < 1) return width[0]; return max(0, 0.5 * (2 * p(i) + (p(i + 1) - p(i - 1)) * u + (2 * p(i - 1) - 5 * p(i) + 4 * p(i + 1) - p(i + 2)) * u * u + (3 * p(i) - p(i - 1) - 3 * p(i + 1) + p(i + 2)) * u ** 3)); };
  const S = [], cuts = [];
  for (const line of lines) {
    const p = line.closed ? [...line, line[0]] : line, long = p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1])), whole = long.reduce((a, v) => a + v, 0) || 1; let gone = 0;
    long.forEach((l, i) => { const n = max(1, ceil((l / whole) * 96)); for (let k = 0; k < n; k++) { const u = k / n, v = (k + 1) / n, [a, b] = [p[i], p[i + 1]], m = (w) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]; if (l) S.push([...m(u), ...m(v), at((gone + l * u) / whole) / 2, at((gone + l * v) / whole) / 2]); } gone += l; });
    if (!line.closed && cap !== 'round') for (const [e, q, r] of [[p[0], p[1], at(0) / 2], [p.at(-1), p.at(-2), at(1) / 2]]) { const l = hypot(e[0] - q[0], e[1] - q[1]) || 1, u = [((e[0] - q[0]) / l) * r * 1.02, ((e[1] - q[1]) / l) * r * 1.02]; if (r > 0) cuts.push(poly([[e[0] - u[1], e[1] + u[0]], [e[0] - u[1] + u[0], e[1] + u[0] + u[1]], [e[0] + u[1] + u[0], e[1] - u[0] + u[1]], [e[0] + u[1], e[1] - u[0]]])); }
  }
  const boxOf = (s) => s.reduce((o, [a, b, c, d, r, q]) => [min(o[0], a - r, c - q), min(o[1], b - r, d - q), max(o[2], a + r, c + q), max(o[3], b + r, d + q)], [Infinity, Infinity, -Infinity, -Infinity]);
  const build = (s) => ({ box: boxOf(s), ...(s.length <= 4 ? { s } : { a: build(s.slice(0, s.length >> 1)), b: build(s.slice(s.length >> 1)) }) }), tree = build(S);
  const cone = ([ax, ay, bx, by, r, q], x, y) => { const ux = bx - ax, uy = by - ay, l = ux * ux + uy * uy, k = r - q, h = l - k * k, px = x - ax, py = y - ay; if (h <= 0) return k > 0 ? hypot(px, py) - r : hypot(x - bx, y - by) - q; const n = px * ux + py * uy, z = n - l, c = (px * uy - py * ux) ** 2 * l, g = sign(k) * k * k * c; if (sign(z) * h * z * z * l > g) return sqrt(c + z * z * l) / l - q; if (sign(n) * h * n * n * l < g) return sqrt(c + n * n * l) / l - r; return (sqrt((c * h) / l) + n * k) / l - r; };
  let best = 0; const visit = (n, x, y) => { const b = n.box, far = hypot(max(b[0] - x, x - b[2], 0), max(b[1] - y, y - b[3], 0)); if (far > 0 && far >= best) return; if (n.s) for (const s of n.s) { const d = cone(s, x, y); if (d < best) best = d; } else { const p = n.a.box, q = n.b.box, near = abs(2 * x - p[0] - p[2]) + abs(2 * y - p[1] - p[3]) <= abs(2 * x - q[0] - q[2]) + abs(2 * y - q[1] - q[3]); visit(near ? n.a : n.b, x, y); visit(near ? n.b : n.a, x, y); } };
  const all = shape((x, y) => { best = Infinity; visit(tree, x, y); return best; }, tree.box, true); return cuts.length ? cut(all, cuts) : all;
}
/**
 * A band across a line, `at` from 0 (its start) to 1, `width` measured along the line and `long` across it.
 * Cut it out for a gap that is square to the stroke; add it for a tick or a crossbar. `tilt` in degrees.
 */
export function across(d, at, width, { long = 400, tilt = 0 } = {}) {
  const p = (typeof d === 'string' ? flatten(d, 0.02) : [d])[0], l = p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1])); let go = at * l.reduce((a, v) => a + v, 0), i = 0; while (i < l.length - 1 && go > l[i]) go -= l[i++];
  const u = [(p[i + 1][0] - p[i][0]) / l[i], (p[i + 1][1] - p[i][1]) / l[i]], x = p[i][0] + u[0] * go, y = p[i][1] + u[1] * go; return move(box(x - width / 2, y - long / 2, width, long), { rotate: (atan2(u[1], u[0]) * 180) / PI + tilt, about: [x, y] });
}

/* ── Putting shapes together ─────────────────────────────────────────────── */

export function union(...shapes) { const s = list(shapes); if (s.length === 1) return s[0]; return shape((x, y) => { let d = Infinity; for (const q of s) { const v = q.f(x, y); if (v < d) d = v; } return d; }, s.map((q) => q.box).reduce(joinBox)); }
export function cut(from, ...shapes) { const s = list(shapes); return shape((x, y) => { let d = from.f(x, y); for (const q of s) { const v = -q.f(x, y); if (v > d) d = v; } return d; }, from.box); }
export function meet(...shapes) { const s = list(shapes), b = s.map((q) => q.box); return shape((x, y) => { let d = -Infinity; for (const q of s) { const v = q.f(x, y); if (v > d) d = v; } return d; }, [max(...b.map((q) => q[0])), max(...b.map((q) => q[1])), min(...b.map((q) => q[2])), min(...b.map((q) => q[3]))]); }
/** Where an odd number of the shapes lie: overlaps open into holes. */
export function either(...shapes) { const s = list(shapes); return s.reduce((a, b) => shape((x, y) => { const p = a.f(x, y), q = b.f(x, y); return max(min(p, q), -max(p, q)); }, joinBox(a.box, b.box))); }
/** Add shapes and fill the notch where they meet with a curve about `soft` units across. */
export function join(soft, ...shapes) { const s = list(shapes); return s.reduce((a, b) => shape((x, y) => { const p = a.f(x, y), q = b.f(x, y), h = max(soft - abs(p - q), 0) / soft; return min(p, q) - (h * h * soft) / 4; }, joinBox(a.box, b.box))); }
/** Take `over` out of `under` with an even channel of `width` left round it. This is how one shape passes in front of another in one colour. */
export const gap = (under, over, width) => cut(under, grow(over, width));
/** Two bands crossing: `a` passes over inside the shapes in `over`, and under everywhere else. */
export const weave = (a, b, width, ...over) => { const zone = union(list(over)); return union(cut(a, meet(grow(b, width), cut(everywhere(joinBox(a.box, b.box)), zone))), cut(b, meet(grow(a, width), zone))); };
const everywhere = (b) => box(b[0] - 99, b[1] - 99, b[2] - b[0] + 198, b[3] - b[1] + 198);

/** The same shape with true distances, which offsets and rounding need after a cut or a join. */
const settle = (s) => (s.exact ? s : loops(outline(s).loops));
/** Bigger by n on every side, or smaller when n is negative. Outer corners round as it grows. */
export function grow(s, n) { const e = settle(s); return shape((x, y) => e.f(x, y) - n, [e.box[0] - n, e.box[1] - n, e.box[2] + n, e.box[3] + n], n <= 0 ? false : e.exact); }
/** Round corners with radius r. which: outer (points), inner (notches) or both. */
export function round(s, r, which = 'both') { let e = s; if (which !== 'outer') e = grow(grow(e, r), -r); if (which !== 'inner') e = grow(grow(e, -r), r); return e; }
/** A line of `width` following the inside of the edge. */
export const shell = (s, width) => cut(s, grow(s, -width));
/** Place a shape: turned by `rotate` degrees and scaled about `about`, then shifted. */
export function move(s, { x = 0, y = 0, rotate = 0, scale = 1, about = [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2], flip = false } = {}) {
  const a = (rotate * PI) / 180, c = cos(a), n = sin(a), [ax, ay] = about, m = flip ? -1 : 1;
  const corners = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => { const u = (s.box[i] - ax) * m * scale, v = (s.box[j] - ay) * scale; return [ax + x + u * c - v * n, ay + y + u * n + v * c]; });
  return shape((px, py) => { const u = px - ax - x, v = py - ay - y; return s.f(ax + (m * (u * c + v * n)) / scale, ay + (v * c - u * n) / scale) * scale; }, [min(...corners.map((q) => q[0])), min(...corners.map((q) => q[1])), max(...corners.map((q) => q[0])), max(...corners.map((q) => q[1]))], s.exact);
}
/** `count` copies round a point, as a list, so that you can union, weave or space them. */
export const turn = (s, count, x = 500, y = 500, sweep = 360) => Array.from({ length: count }, (_, i) => move(s, { rotate: (i * sweep) / count, about: [x, y] }));
/** The shape reflected in a line through (x, y) at `degrees` (90 is upright). Add it to the original yourself. */
export const mirror = (s, x = 500, degrees = 90, y = 500) => move(s, { flip: true, rotate: 2 * (degrees - 90), about: [x, y] });

/* ── From distance to a clean path ───────────────────────────────────────── */

/**
 * The outline of a shape. Returns { d, anchors, loops, area, centre, box }: `loops` are fine points along the
 * edge. `detail` is the number of cells across; anything thinner than one cell is lost.
 */
export function outline(s, { detail = 256, decimals = 2, tolerance } = {}) {
  const f = s.f, b = s.box, span = max(b[2] - b[0], b[3] - b[1]) || 1, cell = (span * 1.04) / detail, size = 2 ** ceil(Math.log2(detail + 2)), tol = tolerance ?? span * 3e-4;
  const ox = (b[0] + b[2]) / 2 - (size * cell) / 2 + cell * 0.317, oy = (b[1] + b[3]) / 2 - (size * cell) / 2 + cell * 0.173, e = span * 1e-6; // off the round numbers, so that edges do not lie on cell sides
  const seen = new Map(), value = (i, j) => { const k = i * 8192 + j; let v = seen.get(k); if (v === undefined) { v = f(ox + i * cell, oy + j * cell); seen.set(k, v); } return v; };
  const normal = (x, y) => { const gx = f(x + e, y) - f(x - e, y), gy = f(x, y + e) - f(x, y - e), l = hypot(gx, gy) || 1; return [gx / l, gy / l]; };
  const sample = (x, y) => { let n; for (let i = 0; i < 4; i++) { n = normal(x, y); const d = f(x, y); if (abs(d) < e * 0.1) break; x -= d * n[0]; y -= d * n[1]; } return [x, y, ...normal(x, y)]; };
  const next = new Map(), pos = new Map();
  const cross = (i, j, k, l) => { // a point on the side between two grid corners
    const key = `${min(i, k)},${min(j, l)},${i === k ? 1 : 0}`; if (pos.has(key)) return key;
    let a = 0, c = 1, va = value(i, j), vc = value(k, l), m = 0.5, side = 0;
    for (let n = 0; n < 40; n++) { // false position: distances are nearly straight, so three or four steps do
      m = n < 12 ? (a * vc - c * va) / (vc - va) : (a + c) / 2; const v = f(ox + (i + (k - i) * m) * cell, oy + (j + (l - j) * m) * cell); if (abs(v) < e * 0.01 || c - a < 1e-10) break;
      if (v < 0 === va < 0) { a = m; va = v; if (side === 1) vc /= 2; side = 1; } else { c = m; vc = v; if (side === 2) va /= 2; side = 2; }
    }
    const x = ox + (i + (k - i) * m) * cell, y = oy + (j + (l - j) * m) * cell; pos.set(key, [x, y, ...normal(x, y)]); return key;
  };
  const march = (i, j) => {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([p, q]) => value(p, q) < 0), into = [], out = [];
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; if (v[k] !== v[n]) (v[k] ? out : into).push([cross(...c[k], ...c[n]), k]); }
    if (!out.length) return;
    if (out.length === 1) next.set(out[0][0], into[0][0]);
    else { const mid = f(ox + (i + 0.5) * cell, oy + (j + 0.5) * cell) < 0; for (const [key, k] of out) next.set(key, into.find(([, m]) => m === (mid ? (k + 1) % 4 : (k + 3) % 4))[0]); }
  };
  const visit = (i, j, n) => { if (n > 1) { if (abs(f(ox + (i + n / 2) * cell, oy + (j + n / 2) * cell)) > n * cell * 0.7072) return; const h = n / 2; visit(i, j, h); visit(i + h, j, h); visit(i, j + h, h); visit(i + h, j + h, h); } else march(i, j); };
  visit(0, 0, size);

  // Between two samples whose edges face different ways there is a corner, or a tight curve that needs more samples.
  const angle = (p, q) => abs(atan2(p[2] * q[3] - p[3] * q[2], p[2] * q[2] + p[3] * q[3]));
  const between = (p, q, out, depth = 0) => {
    const swing = angle(p, q); if (swing < 0.14 || depth > 7) return;
    let a = p, c = q, apart = hypot(a[0] - c[0], a[1] - c[1]); const first = apart, as = [p], cs = [q], clear = (l, x, y) => l.findLast((s) => hypot(s[0] - x, s[1] - y) > 4 * e) || l[0]; // a slope read any closer straddles the corner
    for (let i = 0; i < 14; i++) {
      const z = a[2] * c[3] - a[3] * c[2]; if (abs(z) < 0.05) break;
      const da = a[0] * a[2] + a[1] * a[3], dc = c[0] * c[2] + c[1] * c[3], x = (da * c[3] - dc * a[3]) / z, y = (dc * a[2] - da * c[2]) / z;
      if (hypot(x - a[0], y - a[1]) > 2.5 * apart || hypot(x - c[0], y - c[1]) > 2.5 * apart) break;
      if (apart < span * 2e-5) { out.push([x, y, clear(as, x, y), clear(cs, x, y)]); return; } // still turning at this distance: a true corner
      const na = sample(x + (a[0] - x) * 0.3, y + (a[1] - y) * 0.3), nc = sample(x + (c[0] - x) * 0.3, y + (c[1] - y) * 0.3), now = hypot(na[0] - nc[0], na[1] - nc[1]);
      if (now > apart * 0.9 || angle(na, nc) < swing * 0.6) break;
      a = na; c = nc; apart = now; as.push(a); cs.push(c);
    }
    if (first < span * 2e-5) return;
    const m = sample((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); if (hypot(m[0] - p[0], m[1] - p[1]) > first || hypot(m[0] - q[0], m[1] - q[1]) > first) return;
    between(p, m, out, depth + 1); out.push(m); between(m, q, out, depth + 1);
  };
  const paths = [], fine = [];
  for (const start of [...next.keys()]) {
    if (!next.has(start)) continue;
    const ring = []; let k = start; while (next.has(k)) { ring.push(pos.get(k)); const n = next.get(k); next.delete(k); k = n; }
    const pts = []; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; if (hypot(p[0] - q[0], p[1] - q[1]) > cell * 1e-3) pts.push(p); between(p, q, pts); });
    if (pts.length < 3) continue;
    fine.push(pts.map((p) => [p[0], p[1]])); paths.push(fitLoop(pts, sample, { span, cell, tol }));
  }
  const r = (v) => { const n = +v.toFixed(decimals); return Object.is(n, -0) ? 0 : n; };
  let anchors = 0;
  const d = paths.map(({ start, segments }) => { anchors += segments.length; let [x, y] = start.map(r); let o = `M${x} ${y}`; segments.forEach(([t, ...v], i) => { const q = v.map(r); if (t === 'C') o += `C${q.join(' ')}`; else if (i < segments.length - 1) o += q[1] === y ? `H${q[0]}` : q[0] === x ? `V${q[1]}` : `L${q[0]} ${q[1]}`; [x, y] = q.slice(-2); }); return `${o}Z`; }).join('');
  return { d, anchors, loops: fine, ...measure(fine) };
}

function measure(rings) {
  let a = 0, cx = 0, cy = 0, b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of rings) p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length], z = x * v - u * y; a += z; cx += (x + u) * z; cy += (y + v) * z; b = [min(b[0], x), min(b[1], y), max(b[2], x), max(b[3], y)]; });
  return { area: abs(a / 2), centre: a ? [cx / (3 * a), cy / (3 * a)] : [0, 0], box: b };
}

/** Anchors only where a careful hand puts them: corners, ends of lines, extremes, and where the bend changes. */
function fitLoop(pts, sample, { span, cell, tol }) {
  const n = pts.length, at = (i) => pts[((i % n) + n) % n], corner = (p) => Array.isArray(p[2]), flat = span * 3e-7, least = cell * 3;
  const off = (p, a, c) => { const l = hypot(c[0] - a[0], c[1] - a[1]) || 1; return abs((p[0] - a[0]) * (c[1] - a[1]) - (p[1] - a[1]) * (c[0] - a[0])) / l; };
  // 1. True straight runs.
  const begin = max(0, pts.findIndex(corner)), marks = new Map(), runs = []; // index → the exact place of an anchor
  for (let i = begin; i < begin + n;) {
    let j = i + 1; const ok = (k) => { for (let m = i + 1; m < k; m += max(1, (k - i) >> 5)) if (off(at(m), at(i), at(k)) > flat) return false; return true; };
    while (j < begin + n && !corner(at(j)) && ok(j + 1)) j++;
    if (hypot(at(j)[0] - at(i)[0], at(j)[1] - at(i)[1]) >= least) { runs.push([i, j]); i = j; } else i++;
  }
  if (!runs.length && !pts.some(corner)) { let k = 0; for (let i = 1; i < n; i++) if (at(i)[1] < at(k)[1]) k = i; pts = pts.slice(k).concat(pts.slice(0, k)); let u = pts.at(-1), v = pts[1]; for (let t = 0; t < 30; t++) { const m = sample((u[0] + v[0]) / 2, (u[1] + v[1]) / 2); if (m[2] * u[2] > 0) u = m; else v = m; } pts[0] = [v[0], v[1], 0, sign(v[3])]; return smooth(pts, sample, tol, true); }
  // A line that began in the middle of itself is one line.
  if (runs.length > 1 && !corner(at(begin)) && runs[0][0] === begin && runs.at(-1)[1] === begin + n && off(at(runs[0][1]), at(runs.at(-1)[0]), at(begin)) < flat) { const l = runs.pop(); runs[0] = [l[0] - n, runs[0][1]]; }
  runs.forEach(([i, j]) => { for (const [k, way] of [[i, -1], [j, 1]]) { const m = ((k % n) + n) % n; if (corner(at(k)) || marks.has(m)) continue; // creep to where the line really ends
    const p = at(i), q = at(j), l = hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, ny = (p[0] - q[0]) / l, creep = (limit) => { let a = at(k), c = at(k + way); for (let t = 0; t < 24; t++) { const s = sample((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); if (off(s, p, q) < limit) a = s; else c = s; } return a; };
    // A curve leaves its line as a square, so twice the distance is four times as far off: go back to where it was none.
    const a = creep(flat), c = creep(flat * 4), s = nx * a[2] + ny * a[3] < 0 ? -1 : 1, x = 2 * a[0] - c[0], y = 2 * a[1] - c[1], o = (x - p[0]) * nx + (y - p[1]) * ny; marks.set(m, [x - o * nx, y - o * ny, nx * s, ny * s]); } });
  // 2. Everything else, from anchor to anchor.
  const stops = [...new Set([...pts.keys()].filter((i) => corner(pts[i])).concat(...runs.map(([i, j]) => [((i % n) + n) % n, ((j % n) + n) % n])))].sort((a, b) => a - b), straight = new Set(runs.map(([i, j]) => `${((i % n) + n) % n}-${((j % n) + n) % n}`));
  const place = (i) => marks.get(i) || at(i), first = place(stops[0]), segments = [];
  stops.forEach((i, k) => {
    const j = stops[(k + 1) % stops.length], p = place(i), q = place(j); if (straight.has(`${i}-${j}`)) { segments.push(['L', q[0], q[1]]); return; }
    const inner = []; for (let m = i + 1; m !== j + (j <= i ? n : 0); m++) inner.push(at(m));
    const lead = corner(p) ? [p[0], p[1], p[3][2], p[3][3]] : p, tail = corner(q) ? [q[0], q[1], q[2][2], q[2][3]] : q;
    segments.push(...smooth([lead, ...inner, tail], sample, tol).segments);
  });
  return { start: [first[0], first[1]], segments: tidy(segments, [first[0], first[1]], span) };
}

/** Joins straight pieces that continue each other. */
function tidy(segments, start, span) {
  const out = []; let from = start;
  for (const s of segments) { const p = out.at(-1), end = s.slice(-2); if (p && p[0] === 'L' && s[0] === 'L') { const a = out.length > 1 ? out.at(-2).slice(-2) : start, z = (p[1] - a[0]) * (end[1] - p[2]) - (p[2] - a[1]) * (end[0] - p[1]); if (abs(z) < span * span * 1e-9) { out[out.length - 1] = s; from = end; continue; } } if (hypot(end[0] - from[0], end[1] - from[1]) > span * 1e-5 || s[0] === 'C') out.push(s); from = end; }
  return out;
}

/** Cubic curves through samples [x, y, nx, ny], split at the extremes, at turns of the bend, then where the fit is worst. */
function smooth(p, sample, tol, closed = false) {
  if (closed) p = [...p, p[0]];
  const n = p.length, cuts = new Set([0, n - 1]);
  for (let i = 1; i < n - 1; i++) for (const k of [2, 3]) { const a = p[i - 1][k], c = p[i][k]; if (a * c < 0 && i > 1 && i < n - 2) { // walk to the exact extreme
    let u = p[i - 1], v = p[i]; for (let t = 0; t < 30; t++) { const m = sample((u[0] + v[0]) / 2, (u[1] + v[1]) / 2); if (m[k] * a > 0) u = m; else v = m; } p[i] = [v[0], v[1], k === 2 ? 0 : sign(v[2]), k === 3 ? 0 : sign(v[3])]; cuts.add(i); } }
  const bend = (i) => { const a = p[max(0, i - 2)], c = p[min(n - 1, i + 2)]; return atan2(a[2] * c[3] - a[3] * c[2], a[2] * c[2] + a[3] * c[3]) / (hypot(c[0] - a[0], c[1] - a[1]) || 1); };
  const segments = [], order = [...cuts].sort((a, b) => a - b);
  // An extreme next to an end is noise, not an anchor.
  for (let i = order.length - 2; i > 0; i--) { const [a, c, e] = [order[i - 1], order[i], order[i + 1]].map((k) => p[k]), whole = hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) + tol; if (min(hypot(a[0] - c[0], a[1] - c[1]), hypot(e[0] - c[0], e[1] - c[1])) < min(tol * 12, whole)) order.splice(i, 1); }
  const span = (a, c, depth) => {
    const fit = cubic(p, a, c, tol); if (fit.error <= tol || c - a < 4 || depth > 9) { segments.push(['C', ...fit.c]); return; }
    let m = (a + c) >> 1, best = -1; const lo = a + max(2, (c - a) >> 3), hi = c - max(2, (c - a) >> 3);
    for (let i = lo; i <= hi; i++) { const u = bend(i - 2), v = bend(i + 2), jump = abs(u - v) / (abs(u) + abs(v) + 1e-9) * (u * v < 0 ? 2 : 1); if (jump > best) { best = jump; m = i; } }
    if (best < 0.25) m = (a + c) >> 1; span(a, m, depth + 1); span(m, c, depth + 1);
  };
  for (let i = 1; i < order.length; i++) span(order[i - 1], order[i], 0);
  return { start: [p[0][0], p[0][1]], segments };
}

/** The best single cubic with its end directions fixed (least squares, then Newton on the parameters). */
function cubic(p, a, c, tol) {
  const P = p[a], Q = p[c], n = c - a, chord = hypot(Q[0] - P[0], Q[1] - P[1]);
  const ahead = (i, k) => { const t = [-p[i][3], p[i][2]], d = [p[k][0] - p[i][0], p[k][1] - p[i][1]]; return t[0] * d[0] + t[1] * d[1] < 0 ? [-t[0], -t[1]] : t; };
  const u = ahead(a, min(a + 1, c)), v = ahead(c, max(c - 1, a)), T = [0]; for (let i = 1; i <= n; i++) T[i] = T[i - 1] + hypot(p[a + i][0] - p[a + i - 1][0], p[a + i][1] - p[a + i - 1][1]);
  const total = T[n] || 1; for (let i = 0; i <= n; i++) T[i] /= total;
  let C, error = Infinity, best;
  for (let turnNo = 0; turnNo < 8; turnNo++) {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    for (let i = 1; i < n; i++) { const t = T[i], s = 1 - t, b0 = s * s * s, b1 = 3 * s * s * t, b2 = 3 * s * t * t, b3 = t * t * t, rx = p[a + i][0] - P[0] * (b0 + b1) - Q[0] * (b2 + b3), ry = p[a + i][1] - P[1] * (b0 + b1) - Q[1] * (b2 + b3), k = u[0] * v[0] + u[1] * v[1]; c00 += b1 * b1; c01 += b1 * b2 * k; c11 += b2 * b2; x0 += b1 * (u[0] * rx + u[1] * ry); x1 += b2 * (v[0] * rx + v[1] * ry); }
    const det = c00 * c11 - c01 * c01; let l = det > 1e-12 ? (x0 * c11 - x1 * c01) / det : chord / 3, r = det > 1e-12 ? (x1 * c00 - x0 * c01) / det : chord / 3;
    if (!(l > chord * 0.01 && r > chord * 0.01 && l < total * 1.5 && r < total * 1.5)) { l = r = total / 3; }
    C = [P[0] + u[0] * l, P[1] + u[1] * l, Q[0] + v[0] * r, Q[1] + v[1] * r, Q[0], Q[1]];
    let worst = 0;
    for (let i = 1; i < n; i++) {
      const t = T[i], s = 1 - t, dx = bez(P[0], C[0], C[2], C[4], t) - p[a + i][0], dy = bez(P[1], C[1], C[3], C[5], t) - p[a + i][1]; worst = max(worst, abs(dx * p[a + i][2] + dy * p[a + i][3]));
      const d1 = (k) => 3 * (s * s * (C[k] - P[k]) + 2 * s * t * (C[k + 2] - C[k]) + t * t * (C[k + 4] - C[k + 2])), d2 = (k) => 6 * (s * (C[k + 2] - 2 * C[k] + P[k]) + t * (C[k + 4] - 2 * C[k + 2] + C[k])), g = dx * d1(0) + dy * d1(1), h = d1(0) ** 2 + d1(1) ** 2 + dx * d2(0) + dy * d2(1); if (h > 0) T[i] = min(1, max(0, t - g / h));
    }
    if (worst < error) { error = worst; best = C; } if (worst < tol * 0.3) break;
  }
  return { c: best, error: n < 2 ? 0 : error };
}

/** A finished SVG. `parts` is a shape, a path string, or [{ shape | d, fill }, …]. */
export function toSVG(parts, { size = 1000, title = '', fill = 'currentColor', viewBox = `0 0 ${size} ${size}`, ...options } = {}) {
  const all = (Array.isArray(parts) ? parts : [parts]).map((p) => (typeof p === 'string' ? { d: p } : p.f ? { shape: p } : p)), safe = (s) => String(s).replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const same = all.every((p) => !p.fill || p.fill === (all[0].fill || fill));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="${safe(same ? all[0].fill || fill : fill)}"${title ? ` role="img"><title>${safe(title)}</title>` : ' aria-hidden="true">'}${all.map((p) => `<path${!same && p.fill && p.fill !== fill ? ` fill="${safe(p.fill)}"` : ''} d="${p.d || outline(p.shape, options).d}"/>`).join('')}</svg>\n`;
}

/* ── Judging a drawing ───────────────────────────────────────────────────── */

/**
 * The faults a careful designer looks for in outline view. Returns { anchors, faults: [{ kind, at: [x, y], say }] }.
 * kind: spare (a point on a straight line), twin (two points in one place), slip (a line almost level or upright),
 * kink (a join almost smooth), sliver (a segment too short to see), loop (handles that cross or overshoot).
 */
export function audit(d) {
  const subs = parsePath(d), all = subs.flatMap((s) => [s.start, ...s.segments.map((g) => g.slice(-2))]), span = max(...[0, 1].map((k) => max(...all.map((p) => p[k])) - min(...all.map((p) => p[k])))) || 1, faults = [], degrees = (r) => +((r * 180) / PI).toFixed(1); let anchors = 0;
  const add = (kind, at, say) => faults.push({ kind, at: at.map((v) => +v.toFixed(2)), say });
  for (const s of subs) {
    const g = [...s.segments]; let from = s.start; const end = g.at(-1).slice(-2); if (s.closed && hypot(end[0] - s.start[0], end[1] - s.start[1]) > span * 1e-6) g.push(['L', ...s.start]);
    const q = g.map((seg) => { const a = from; from = seg.slice(-2); const v = seg.slice(1), c = seg[0] === 'C', dir = (x, y, u, w) => (hypot(u - x, w - y) > span * 1e-6 ? atan2(w - y, u - x) : null); return { a, z: from, c, v, len: hypot(from[0] - a[0], from[1] - a[1]), out: (c && (dir(...a, v[0], v[1]) ?? dir(...a, v[2], v[3]))) || dir(...a, ...from), in: (c && (dir(v[2], v[3], ...from) ?? dir(v[0], v[1], ...from))) || dir(...a, ...from) }; });
    anchors += q.length;
    q.forEach((e, i) => {
      if (e.len < span * 2e-4) { add('twin', e.a, 'two anchors in one place'); return; } if (e.len < span * 4e-3) add('sliver', e.a, `a segment ${(e.len / span * 100).toFixed(2)}% of the size`);
      if (!e.c && e.len > span * 0.03) { const t = abs(((e.out * 180) / PI) % 90), o = min(t, 90 - t); if (o > 0.02 && o < 1.5) add('slip', e.a, `a line ${o.toFixed(2)}° off level or upright`); }
      if (e.c) { const l = hypot(e.v[0] - e.a[0], e.v[1] - e.a[1]), r = hypot(e.v[2] - e.z[0], e.v[3] - e.z[1]); if (max(l, r) > e.len * 1.6 && e.len > span * 0.01) add('loop', e.a, 'a handle longer than its curve'); }
      const next = i + 1 < q.length ? q[i + 1] : s.closed ? q[0] : null; if (!next || e.in === null || next.out === null || next.len < span * 2e-4) return;
      const turnBy = abs(atan2(sin(next.out - e.in), cos(next.out - e.in)));
      if (!e.c && !next.c && turnBy < 0.002) add('spare', e.z, 'an anchor on a straight line'); else if (turnBy > 0.012 && turnBy < 0.14) add('kink', e.z, `a join ${degrees(turnBy)}° from smooth`);
    });
  }
  return { anchors, faults };
}

const measured = (s) => (typeof s === 'string' ? (() => { const l = flatten(s, 0.05); return { loops: l, ...measure(l) }; })() : s.loops ? s : outline(s));
/**
 * Where the eye finds the middle: 60% ink, 40% box, which suits most marks (an estimate; look).
 * Returns { centre, ink, box, shift }: move the mark by `shift` to centre it at (x, y).
 */
export function balance(s, x = 500, y = 500) { const m = measured(s), mid = [(m.box[0] + m.box[2]) / 2, (m.box[1] + m.box[3]) / 2], centre = mid.map((v, i) => v * 0.4 + m.centre[i] * 0.6); return { centre, ink: m.centre, box: m.box, shift: [x - centre[0], y - centre[1]] }; }
/** The smallest circle round a mark, { x, y, r }: what an avatar crop or a maskable icon must hold. */
export function fitCircle(s) { const p = measured(s).loops.flat(); let [x, y] = [(min(...p.map((q) => q[0])) + max(...p.map((q) => q[0]))) / 2, (min(...p.map((q) => q[1])) + max(...p.map((q) => q[1]))) / 2], r = 0; for (let i = 1; i <= 4000; i++) { let far = p[0], d = -1; for (const q of p) { const k = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (k > d) { d = k; far = q; } } r = sqrt(d); x += (far[0] - x) / (i + 1); y += (far[1] - y) / (i + 1); } return { x, y, r }; }
/** Scales that make several marks look the same size: half by area of ink, half by the longer side. */
export function equalize(marks) { const m = marks.map(measured), look = m.map((q) => sqrt(sqrt(q.area) * max(q.box[2] - q.box[0], q.box[3] - q.box[1]))), mean = Math.exp(look.reduce((a, v) => a + Math.log(v), 0) / look.length); return look.map((v) => mean / v); }

