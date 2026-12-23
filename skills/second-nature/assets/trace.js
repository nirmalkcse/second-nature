/**
 * second-nature · trace.js
 *
 * A small progressive path tracer. A scene is a few lines of JavaScript: solids sculpted with
 * signed distances, real materials, a sun, a sky, windows, softboxes and a lens. It becomes one
 * WebGL2 shader. Use it live, or at build time only, so that visitors get a picture and no shader.
 *
 *   tracer(canvas, scene, options)       draws, refines, rests. set, camera, focus, pick, render, still, destroy
 *   compile(scene)                       the scene as GLSL, its uniforms, bounds and baked profiles
 *   sphere box cylinder cone capsule torus ellipsoid plane revolve extrude    solids, all with methods:
 *     .at .turn .scale .union .cut .meet .round .shell .displace .twist .bend .repeat .morph
 *   param(name) · timed(glsl, js)        a number that can change without a new shader; one that moves with time
 *   matte glaze metal glass skin glow    materials; METALS holds F0 for common metals
 *   distanceTo(shape, point) · boundOf(shape) · bakeProfile(points)    the same solids, measured on the CPU
 *   sobol · fresnel · f0 · ggx · smithG1 · walkWeight · rectAngle · sampleRect    the integrator's arithmetic
 *   circleOfConfusion · depthOfField · exposureValue · shutterFor     the photographer's arithmetic
 *   kelvin · sunPosition · sunLight · perez                           light from the sky
 *   filmic · neutral · aces · encode                                  scene light to display
 *
 * Units are metres and y is up. Solids that stand (cylinder, cone, capsule, revolve) have their foot at y = 0;
 * the rest are centred.
 *
 * What it does. Each path takes one time in the shutter, one point on a bladed aperture and one
 * place in the pixel, all from an Owen-scrambled Sobol sequence (Burley 2020). At each matte or
 * glossy surface it asks one light directly and combines that with the bounced ray by the balance
 * heuristic. Windows and softboxes are sampled by solid angle (Ureña 2013), glossy lobes by visible normals.
 * Sunlight through glass is traced forwards from the sun and laid on named flat surfaces, because
 * a path from the camera would almost never find it.
 *
 * What is approximate, said plainly.
 *   Scattering (wax, egg, fruit) solves the diffusion equation inside the solid by walking on spheres.
 *   It has no phase function and no single scattering.
 *   Focused sunlight falls only on the surfaces listed in `caustics`. Everything else sees the sun
 *   through glass as if the glass were clear (`clearShadows: false` turns that off).
 *   Fireflies: light that arrives after the first bounce is limited to `clamp` (default 6) times
 *   the level that exposes to white, per path. That loses a little energy. `clamp: 0` removes it.
 *   The denoiser touches only the small first picture; the finished one has none.
 *
 * Performance: under 24 KB gzipped with these comments. The shader compiles off the main thread where the browser
 * can. The GPU gets about `budget` ms a frame, measured, in strips; it starts with a small denoised
 * picture and stops for good at `samples`. Nothing runs at rest, off screen or in a hidden tab.
 */

import { springAt, SPRINGS, prefersReducedMotion } from './physics.js';

const { PI, min, max, abs, sqrt, exp, log, pow, sin, cos, acos, tan, floor, hypot, sign } = Math;
const TAU = PI * 2;
const clamp = (v, lo, hi) => min(hi, max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); };
const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/* ── Sampling ───────────────────────────────────────────────────────────── */

const reverseBits = (x) => {
  x = ((x >>> 1) & 0x55555555) | ((x & 0x55555555) << 1);
  x = ((x >>> 2) & 0x33333333) | ((x & 0x33333333) << 2);
  x = ((x >>> 4) & 0x0f0f0f0f) | ((x & 0x0f0f0f0f) << 4);
  x = ((x >>> 8) & 0x00ff00ff) | ((x & 0x00ff00ff) << 8);
  return ((x >>> 16) | (x << 16)) >>> 0;
};
const owen = (x, seed) => {
  x = (reverseBits(x) + seed) >>> 0;
  for (const k of [0x6c50b47c, 0xb82f1e52, 0xc7afe638, 0x8d22f6e6]) x = (x ^ Math.imul(x, k)) >>> 0;
  return reverseBits(x);
};

/** Point `index` of a two-dimensional Sobol sequence, Owen-scrambled when a seed is given. Both in 0 to 1. */
export function sobol(index, seed = 0) {
  const i = seed ? owen(index, seed) : index >>> 0;
  let y = i;
  y ^= (y & 0xaaaaaaaa) >>> 1; y ^= (y & 0xcccccccc) >>> 2; y ^= (y & 0xf0f0f0f0) >>> 4;
  y ^= (y & 0xff00ff00) >>> 8; y ^= (y & 0xffff0000) >>> 16;
  const a = reverseBits(i), b = reverseBits(y);
  return seed ? [owen(a, seed ^ 0x5bd1e995) / 2 ** 32, owen(b, seed ^ 0x1b873593) / 2 ** 32] : [a / 2 ** 32, b / 2 ** 32];
}

/* ── Surfaces ───────────────────────────────────────────────────────────── */

/** Reflectance at normal incidence from an index of refraction, seen from air (or from `outside`). */
export const f0 = (ior, outside = 1) => ((ior - outside) / (ior + outside)) ** 2;

/** Exact unpolarised Fresnel reflectance for a dielectric. `eta` is transmitted index over incident index. */
export function fresnel(cosI, eta) {
  const c = abs(cosI), g2 = eta * eta - 1 + c * c;
  if (g2 <= 0) return 1;
  const g = sqrt(g2), a = (g - c) / (g + c), b = (c * (g + c) - 1) / (c * (g - c) + 1);
  return 0.5 * a * a * (1 + b * b);
}

/** GGX distribution of normals (Walter 2007). `alpha` is roughness squared. */
export const ggx = (cosH, alpha) => { const a2 = alpha * alpha, d = cosH * cosH * (a2 - 1) + 1; return a2 / (PI * d * d); };

/** Smith masking for one direction under GGX. */
export const smithG1 = (cosV, alpha) => (2 * cosV) / (cosV + sqrt(alpha * alpha + (1 - alpha * alpha) * cosV * cosV));

/**
 * The share of light left after one jump of a walk on spheres with radius `r`, when the medium absorbs so that
 * a flat, thick piece of it looks like `albedo` from a start `depth` under the surface.
 */
export function walkWeight(r, albedo, depth) {
  const x = (-log(clamp(albedo, 1e-4, 0.9999)) / depth) * r;
  return x < 1e-3 ? 1 : (2 * x * exp(-x)) / (1 - exp(-2 * x));
}

/** F0 of clean metals as linear sRGB, worked out here from tabulated n and k (Johnson and Christy; McPeak for aluminium; Querry for brass). */
export const METALS = Object.freeze({
  silver: [0.989, 0.984, 0.977], aluminium: [0.907, 0.916, 0.923], gold: [1, 0.734, 0.359], copper: [0.911, 0.624, 0.518], brass: [0.896, 0.781, 0.415],
  iron: [0.528, 0.513, 0.493], chromium: [0.55, 0.556, 0.554], nickel: [0.692, 0.642, 0.56], titanium: [0.615, 0.58, 0.542],
});

const material = (o) => ({ kind: 'solid', color: [0.8, 0.8, 0.8], rough: 1, metal: 0, coat: 0, coatRough: 0.1, ior: 1.5, scatter: 0, emit: [0, 0, 0], paint: '', bump: '', ...o });
/** Chalk, plaster, paper, unglazed clay. */
export const matte = (color, o) => material({ color, ...o });
/** A coloured body under a clear skin: glazed ceramic, gloss paint, plastic, varnish. */
export const glaze = (color, coatRough = 0.1, o) => material({ color, coat: 1, coatRough, ...o });
/** `color` is F0: a name from METALS or linear sRGB. */
export const metal = (color = 'aluminium', rough = 0.25, o) => material({ color: METALS[color] || color, metal: 1, rough, ...o });
/** Clear solid. `tint` is what is left of white light after `per` metres. `dispersion` is the index difference from red to blue. */
export const glass = ({ ior = 1.5, rough = 0, tint = [1, 1, 1], per = 0.01, dispersion = 0, carve = [] } = {}) => ({ kind: 'glass', ior, rough, tint, per, dispersion, carve });
/** Light enters, wanders and leaves elsewhere: egg, wax, fruit, marble. `depth` in metres. */
export const skin = (color, depth = 0.002, o) => material({ color, scatter: depth, coat: 1, coatRough: 0.4, ior: 1.4, ...o });
/** A surface that emits. It is found by bounced rays only: use a softbox for the main light. */
export const glow = (emit, o) => material({ color: [0, 0, 0], emit, ...o });

/* ── Lights ─────────────────────────────────────────────────────────────── */

const frameRect = (rect) => {
  const [o, u, v] = rect, x = unit(u), y = unit(v);
  return { o, x, y, z: cross(x, y), w: hypot(...u), h: hypot(...v) };
};
function rectTerms(p, rect) {
  const f = frameRect(rect), d = sub(f.o, p);
  let { z } = f, z0 = dot(d, z);
  if (z0 > 0) { z = z.map((v) => -v); z0 = -z0; }
  const x0 = dot(d, f.x), y0 = dot(d, f.y), x1 = x0 + f.w, y1 = y0 + f.h;
  const n = [-y0 / hypot(z0, y0), x1 / hypot(z0, x1), y1 / hypot(z0, y1), -x0 / hypot(z0, x0)];
  const g = n.map((v, i) => acos(clamp(-v * n[(i + 1) % 4], -1, 1)));
  const k = TAU - g[2] - g[3];
  return { f, z, z0, x0, y0, x1, y1, b0: n[0], b1: n[2], k, S: g[0] + g[1] - k };
}

/** Solid angle in steradians of a rectangle [corner, edge, edge] seen from `p`. */
export const rectAngle = (p, rect) => rectTerms(p, rect).S;

/** A point on the rectangle, uniform in solid angle as seen from `p` (after Ureña, Fajardo and King 2013). */
export function sampleRect(p, rect, u, v) {
  const { f, z, z0, x0, y0, x1, y1, b0, b1, k, S } = rectTerms(p, rect);
  const au = u * S + k, fu = (cos(au) * b0 - b1) / sin(au);
  const cu = clamp((fu > 0 ? 1 : -1) / sqrt(fu * fu + b0 * b0), -1, 1);
  const xu = clamp(-(cu * z0) / sqrt(max(1e-12, 1 - cu * cu)), x0, x1);
  const d = hypot(xu, z0), h0 = y0 / hypot(d, y0), h1 = y1 / hypot(d, y1), hv = mix(h0, h1, v);
  const yv = hv * hv < 1 - 1e-6 ? (hv * d) / sqrt(1 - hv * hv) : y1;
  return [0, 1, 2].map((i) => p[i] + xu * f.x[i] + yv * f.y[i] + z0 * z[i]);
}

/** Colour of a black body as linear sRGB with luminance 1. Fit by Kim et al. (2002), 1667 to 25000 K. */
export function kelvin(t) {
  const k = 1000 / clamp(t, 1667, 25000);
  const x = t <= 4000 ? ((-0.2661239 * k - 0.234358) * k + 0.8776956) * k + 0.17991 : ((-3.0258469 * k + 2.1070379) * k + 0.2226347) * k + 0.24039;
  const y = t <= 2222 ? ((-1.1063814 * x - 1.3481102) * x + 2.18555832) * x - 0.20219683
    : t <= 4000 ? ((-0.9549476 * x - 1.37418593) * x + 2.09137015) * x - 0.16748867
      : ((3.081758 * x - 5.8733867) * x + 3.75112997) * x - 0.37001483;
  return xyY(x, y, 1);
}
function xyY(x, y, Y) {
  const X = (x * Y) / y, Z = ((1 - x - y) * Y) / y;
  return [3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z, -0.969266 * X + 1.8760108 * Y + 0.041556 * Z, 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z].map((v) => max(0, v));
}

/** Height and bearing of the sun in degrees (bearing from north through east). `day` 1 to 365, `hour` solar time. */
export function sunPosition({ latitude, day, hour }) {
  const r = PI / 180, dec = 23.44 * r * sin((TAU * (284 + day)) / 365), lat = latitude * r, h = (hour - 12) * 15 * r;
  const s = sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(h);
  const east = -cos(dec) * sin(h), north = sin(dec) * cos(lat) - cos(dec) * sin(lat) * cos(h);
  return { height: Math.asin(clamp(s, -1, 1)) / r, bearing: ((Math.atan2(east, north) / r) + 360) % 360 };
}

/** What the air leaves of the sun at a height in degrees, as linear sRGB with 1 above the atmosphere. Rayleigh and haze by air mass. */
export function sunLight(height, haze = 0.08) {
  if (height < -0.8) return [0, 0, 0];
  const z = 90 - height, mass = 1 / (cos((min(z, 90.5) * PI) / 180) + 0.50572 * pow(max(96.07995 - z, 0.1), -1.6364));
  const fade = clamp((height + 0.8) / 1.2, 0, 1);
  return [0.61, 0.55, 0.465].map((um) => fade * exp(-mass * (0.008735 * pow(um, -4.08) + haze * pow(um, -1.3))));
}

/** Clear sky of Preetham, Shirley and Smits (1999): nine colour-matched uniforms for the shader and a function of direction, in kcd/m². */
export function perez(sunDir, turbidity = 3) {
  const T = turbidity, th = acos(clamp(sunDir[1], 0.01, 1)), t2 = th * th, t3 = t2 * th;
  const chi = (4 / 9 - T / 120) * (PI - 2 * th);
  const zen = [
    T * T * (0.00166 * t3 - 0.00375 * t2 + 0.00209 * th) + T * (-0.02903 * t3 + 0.06377 * t2 - 0.03202 * th + 0.00394) + 0.11693 * t3 - 0.21196 * t2 + 0.06052 * th + 0.25886,
    T * T * (0.00275 * t3 - 0.0061 * t2 + 0.00317 * th) + T * (-0.04214 * t3 + 0.0897 * t2 - 0.04153 * th + 0.00516) + 0.15346 * t3 - 0.26756 * t2 + 0.0667 * th + 0.26688,
    max(0.05, (4.0453 * T - 4.971) * tan(chi) - 0.2155 * T + 2.4192),
  ];
  const c = [
    [-0.0193 * T - 0.2592, -0.0167 * T - 0.2608, 0.1787 * T - 1.463], [-0.0665 * T + 0.0008, -0.095 * T + 0.0092, -0.3554 * T + 0.4275],
    [-0.0004 * T + 0.2125, -0.0079 * T + 0.2102, -0.0227 * T + 5.3251], [-0.0641 * T - 0.8989, -0.0441 * T - 1.6537, 0.1206 * T - 2.5771],
    [-0.0033 * T + 0.0452, -0.0109 * T + 0.0529, -0.067 * T + 0.3703],
  ];
  const f = (i, ct, g, cg) => (1 + c[0][i] * exp(c[1][i] / ct)) * (1 + c[2][i] * exp(c[3][i] * g) + c[4][i] * cg * cg);
  const norm = zen.map((z, i) => z / f(i, 1, th, cos(th)));
  const at = (dir) => { const ct = max(dir[1], 0.02), cg = clamp(dot(dir, sunDir), -1, 1), g = acos(cg), v = norm.map((n, i) => n * f(i, ct, g, cg)); return xyY(v[0], v[1], v[2]); };
  return { coefficients: [...c, norm], at };
}

/* ── The camera ─────────────────────────────────────────────────────────── */

/** Diameter in mm of the blur disc on the sensor. `focal` in mm, distances in metres. */
export const circleOfConfusion = ({ focal, fstop, focus, distance }) => {
  const s = focus * 1000, d = distance * 1000;
  return ((focal * focal) / fstop) * (abs(d - s) / (d * (s - focal)));
};

/** Near and far limits of acceptable sharpness in metres. `coc` 0.03 mm suits a full frame printed at reading size. */
export function depthOfField({ focal, fstop, focus, coc = 0.03 }) {
  const s = focus * 1000, H = (focal * focal) / (fstop * coc) + focal;
  return { near: (s * (H - focal)) / (H + s - 2 * focal) / 1000, far: s >= H ? Infinity : (s * (H - focal)) / (H - s) / 1000, hyperfocal: H / 1000 };
}

/** Exposure value at ISO 100 from the average luminance in cd/m² (K = 12.5). */
export const exposureValue = (luminance) => Math.log2((luminance * 100) / 12.5);
/** Seconds of shutter for an exposure value, an aperture and a film speed. */
export const shutterFor = (ev, fstop, iso = 100) => (fstop * fstop * 100) / (2 ** ev * iso);

/** Scene light to display light, per channel, as a film-like shoulder. 0.18 stays 0.18; `white` maps to 1. */
export function filmic(x, { contrast = 1.22, white = 9 } = {}) {
  const grey = 0.18, w = pow(white, contrast), g = pow(grey, contrast);
  const k = (g * w * (1 - grey)) / (grey * w - g);
  const v = pow(max(0, x), contrast);
  return min(1, (v * (w + k)) / (w * (v + k)));
}

/** Khronos PBR Neutral: keeps base colours as specified, compresses only the highlights. */
export function neutral([r, g, b]) {
  const x = min(r, g, b), off = x < 0.08 ? x - 6.25 * x * x : 0.04, c = [r - off, g - off, b - off], peak = max(...c), s = 0.76;
  if (peak < s) return c;
  const d = 1 - s, p = 1 - (d * d) / (peak + d - s), h = 1 - 1 / (0.15 * (peak - p) + 1);
  return c.map((v) => mix((v * p) / peak, p, h));
}

/** The ACES look as the well-known one-line fit by Narkowicz (2015). High contrast; shifts saturated colours. */
export const aces = (x) => clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1);

/** Linear light to an sRGB code value, 0 to 1. */
export const encode = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * pow(v, 1 / 2.4) - 0.055);

/* ── Solids ─────────────────────────────────────────────────────────────── */

/** A scene parameter by name. Change it later with `set({ name: value })`; no new shader. */
export const param = (name) => ({ glsl: name, js: (_, u) => u[name] });
/** A value that moves with time, written twice: GLSL may use `time` and any parameter; `js(time, params)` gives the same number. */
export const timed = (glsl, js) => ({ glsl, js });

const G = (v) => {
  if (typeof v !== 'number') return `(${v.glsl})`;
  if (!Number.isFinite(v)) throw new Error('trace: a size is not a number');
  const s = String(+v.toPrecision(8));
  const out = /[.e]/.test(s) ? s : `${s}.`;
  return v < 0 ? `(${out})` : out;
};
const V = (a) => `vec3(${a.map(G).join(',')})`;
const N = (v, e) => (typeof v === 'number' ? v : v.js(e.time || 0, e.params || {}));
const fixed = (a) => a.every((v) => typeof v === 'number');

const FORM = 128;
/** A closed outline as a small grid of signed distances. Points are [x, y], or [x, y, 1] for a corner when `smooth`. */
export function bakeProfile(points, { smooth = false, axis = false, size = FORM } = {}) {
  let pts = points;
  if (smooth) {
    pts = [];
    const n = points.length;
    for (let i = 0; i < n - 1; i++) {
      const p1 = points[i], p2 = points[i + 1];
      const p0 = p1[2] || i === 0 ? p1 : points[i - 1], p3 = p2[2] || i === n - 2 ? p2 : points[i + 2];
      for (let k = 0; k < 14; k++) {
        const t = k / 14, a = t * t, b = a * t;
        pts.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * a + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * b)));
      }
    }
    pts.push(points[n - 1]);
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const span = max(max(...xs) - (axis ? 0 : min(...xs)), max(...ys) - min(...ys)), pad = span * 0.06;
  const x0 = axis ? 0 : min(...xs) - pad, y0 = min(...ys) - pad, w = max(...xs) + pad - x0, h = max(...ys) + pad - y0;
  const data = new Float32Array(size * size);
  const dist = (x, y) => {
    let best = Infinity, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[j], [bx, by] = pts[i];
      if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      if (axis && i === 0) continue; // the closing side runs along the axis: it is inside the solid
      const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
      best = min(best, (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2);
    }
    return sqrt(best) * (inside ? -1 : 1);
  };
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) data[j * size + i] = dist(x0 + (max(i, axis ? 0.01 : 0) / (size - 1)) * w, y0 + (j / (size - 1)) * h);
  return { data, size, rect: [x0, y0, w, h], pad, reach: hypot(max(...xs.map(abs)), (max(...ys) - min(...ys)) / 2), middle: (max(...ys) + min(...ys)) / 2 };
}
function readForm(f, x, y) {
  const [x0, y0, w, h] = f.rect, cx = clamp(x, x0, x0 + w), cy = clamp(y, y0, y0 + h), o = hypot(x - cx, y - cy);
  if (o > 0) return o + f.pad;
  const n = f.size - 1, u = ((cx - x0) / w) * n, v = ((cy - y0) / h) * n, i = min(floor(u), n - 1), j = min(floor(v), n - 1);
  const at = (a, b) => f.data[b * f.size + a];
  return mix(mix(at(i, j), at(i + 1, j), u - i), mix(at(i, j + 1), at(i + 1, j + 1), u - i), v - j);
}

const len0 = (v) => hypot(...v.map((x) => max(x, 0)));
const boxJS = (p, h, r) => { const q = p.map((v, i) => abs(v) - h[i] + r); return len0(q) + min(max(...q), 0) - r; };
const coneJS = (p, a, b, h, r) => {
  const x = hypot(p[0], p[2]), y = p[1], A = a - r, B = b - r, l = r, H = h - 2 * r, Y = y - l;
  const cx = max(0, x - (Y < H / 2 ? A : B)), cy = abs(Y - H / 2) - H / 2;
  const ex = B - A, t = clamp(((x - A) * ex + Y * H) / (ex * ex + H * H), 0, 1), dx = x - A - ex * t, dy = Y - H * t;
  return (dx < 0 && cy < 0 ? -1 : 1) * sqrt(min(cx * cx + cy * cy, dx * dx + dy * dy)) - r;
};
const smin = (a, b, k) => { const h = k > 0 ? max(k - abs(a - b), 0) / k : 0; return min(a, b) - h * h * k * 0.25; };
const spin = { x: [1, 2], y: [2, 0], z: [0, 1] };
const XYZ = 'xyz';
const turned = (p, axis, a) => { const [i, j] = spin[axis], c = cos(a), s = sin(a), q = [...p]; q[i] = c * p[i] + s * p[j]; q[j] = c * p[j] - s * p[i]; return q; };
const around = (a, b) => { // one sphere around two
  const d = hypot(...sub(b, a)); if (!Number.isFinite(a[3] + b[3])) return [0, 0, 0, Infinity];
  if (d + b[3] <= a[3]) return a; if (d + a[3] <= b[3]) return b;
  const r = (d + a[3] + b[3]) / 2, t = (r - a[3]) / d; return [...[0, 1, 2].map((i) => mix(a[i], b[i], t)), r];
};
const grown = (b, by) => [b[0], b[1], b[2], b[3] + by];
const NOWHERE = [0, 0, 0, Infinity];

// Each entry: gl(node, p, emit) returns the distance as GLSL, js(node, p, env) as a number, ball(node) a sphere around it.
const OPS = {
  sphere: { gl: ({ a }, p) => `length(${p})-${G(a[0])}`, js: ({ a }, p, e) => hypot(...p) - N(a[0], e), ball: ({ a }) => [0, 0, 0, a[0]] },
  box: { gl: ({ a }, p) => `sdBox(${p},${V(a.slice(0, 3))},${G(a[3])})`, js: ({ a }, p, e) => boxJS(p, a.slice(0, 3).map((v) => N(v, e)), N(a[3], e)), ball: ({ a }) => [0, 0, 0, hypot(a[0], a[1], a[2])] },
  cone: { gl: ({ a }, p) => `sdCone(${p},${a.map(G).join(',')})`, js: ({ a }, p, e) => coneJS(p, ...a.map((v) => N(v, e))), ball: ({ a }) => [0, a[2] / 2, 0, hypot(max(a[0], a[1]), a[2] / 2)] },
  capsule: { gl: ({ a: [r, h] }, p) => `length(${p}-vec3(0,clamp(${p}.y,${G(r)},${G(h)}-${G(r)}),0))-${G(r)}`, js: ({ a }, p, e) => { const r = N(a[0], e), h = N(a[1], e); return hypot(p[0], p[1] - clamp(p[1], r, h - r), p[2]) - r; }, ball: ({ a }) => [0, a[1] / 2, 0, a[1] / 2] },
  torus: { gl: ({ a: [R, r] }, p) => `length(vec2(length(${p}.xz)-${G(R)},${p}.y))-${G(r)}`, js: ({ a }, p, e) => hypot(hypot(p[0], p[2]) - N(a[0], e), p[1]) - N(a[1], e), ball: ({ a }) => [0, 0, 0, a[0] + a[1]] },
  ellipsoid: { gl: ({ a }, p) => `(length(${p}/${V(a)})-1.)*min(${G(a[0])},min(${G(a[1])},${G(a[2])}))`, js: ({ a }, p, e) => { const r = a.map((v) => N(v, e)); return (hypot(...p.map((v, i) => v / r[i])) - 1) * min(...r); }, ball: ({ a }) => [0, 0, 0, max(...a)] },
  plane: { gl: ({ a }, p) => `dot(${p},${V(a)})`, js: ({ a }, p) => dot(p, a), ball: () => NOWHERE },
  revolve: { gl: ({ form }, p, em) => `form(vec2(length(${p}.xz),${p}.y),${em.form(form)})`, js: ({ form }, p) => readForm(form, hypot(p[0], p[2]), p[1]), ball: ({ form }) => [0, form.middle, 0, form.reach] },
  extrude: {
    gl: ({ form, a }, p, em) => `prism(form(${p}.xy,${em.form(form)}),abs(${p}.z)-${G(a[0])})`,
    js: ({ form, a }, p, e) => { const d = readForm(form, p[0], p[1]), z = abs(p[2]) - N(a[0], e); return min(max(d, z), 0) + hypot(max(d, 0), max(z, 0)); },
    ball: ({ form, a }) => [0, form.middle, 0, hypot(form.reach, a[0])],
  },
  at: { gl: (n, p, em) => em.kid(n, em.move(`${p}-${V(n.a)}`)), js: (n, p, e) => D(n.k[0], p.map((v, i) => v - N(n.a[i], e)), e), ball: (n) => { const b = boundOf(n.k[0]); return fixed(n.a) ? [b[0] + n.a[0], b[1] + n.a[1], b[2] + n.a[2], b[3]] : NOWHERE; } },
  turn: {
    gl: (n, p, em) => { const q = em.move(p), [i, j] = spin[n.axis]; const s = `${q}.${XYZ[i]}${XYZ[j]}`; em.line(`${s}=spin(radians(${G(n.a[0])}))*${s};`); return em.kid(n, q); },
    js: (n, p, e) => D(n.k[0], turned(p, n.axis, (N(n.a[0], e) * PI) / 180), e),
    ball: (n) => { const b = boundOf(n.k[0]); return fixed(n.a) ? [...turned(b, n.axis, (-n.a[0] * PI) / 180).slice(0, 3), b[3]] : [0, 0, 0, hypot(b[0], b[1], b[2]) + b[3]]; },
  },
  scale: { gl: (n, p, em) => `(${em.kid(n, em.move(`${p}/${G(n.a[0])}`))})*${G(n.a[0])}`, js: (n, p, e) => { const s = N(n.a[0], e); return D(n.k[0], p.map((v) => v / s), e) * s; }, ball: (n) => boundOf(n.k[0]).map((v) => v * n.a[0]) },
  union: { gl: (n, p, em) => `joined(${em.kid(n, p)},${em.kid(n, p, 1)},${G(n.a[0])})`, js: (n, p, e) => smin(D(n.k[0], p, e), D(n.k[1], p, e), N(n.a[0], e)), ball: (n) => grown(around(boundOf(n.k[0]), boundOf(n.k[1])), fixed(n.a) ? n.a[0] / 4 : 0) },
  cut: { gl: (n, p, em) => `-joined(-(${em.kid(n, p)}),${em.kid(n, p, 1)},${G(n.a[0])})`, js: (n, p, e) => -smin(-D(n.k[0], p, e), D(n.k[1], p, e), N(n.a[0], e)), ball: (n) => boundOf(n.k[0]) },
  meet: { gl: (n, p, em) => `-joined(-(${em.kid(n, p)}),-(${em.kid(n, p, 1)}),${G(n.a[0])})`, js: (n, p, e) => -smin(-D(n.k[0], p, e), -D(n.k[1], p, e), N(n.a[0], e)), ball: (n) => { const a = boundOf(n.k[0]), b = boundOf(n.k[1]); return a[3] < b[3] ? a : b; } },
  round: { gl: (n, p, em) => `${em.kid(n, p)}-${G(n.a[0])}`, js: (n, p, e) => D(n.k[0], p, e) - N(n.a[0], e), ball: (n) => grown(boundOf(n.k[0]), fixed(n.a) ? n.a[0] : 0) },
  shell: { gl: (n, p, em) => `abs(${em.kid(n, p)})-${G(n.a[0])}*.5`, js: (n, p, e) => abs(D(n.k[0], p, e)) - N(n.a[0], e) / 2, ball: (n) => grown(boundOf(n.k[0]), fixed(n.a) ? n.a[0] / 2 : 0) },
  displace: { gl: (n, p, em) => `(${em.kid(n, p)}+${G(n.a[0])}*(${n.fn.glsl.replace(/\bp\b/g, p)}))*${G(n.a[1])}`, js: (n, p, e) => (D(n.k[0], p, e) + N(n.a[0], e) * n.fn.js(p)) * n.a[1], ball: (n) => grown(boundOf(n.k[0]), abs(n.a[0])) },
  twist: { gl: (n, p, em) => { const q = em.move(p); em.line(`${q}.zx=spin(radians(${G(n.a[0])})*${q}.y)*${q}.zx;`); return `(${em.kid(n, q)})*${G(n.a[1])}`; }, js: (n, p, e) => D(n.k[0], turned(p, 'y', (N(n.a[0], e) * PI * p[1]) / 180), e) * n.a[1], ball: (n) => { const b = boundOf(n.k[0]); return [0, b[1], 0, hypot(b[0], b[2]) + b[3]]; } },
  bend: { gl: (n, p, em) => { const q = em.move(p); em.line(`${q}.xy=spin(radians(${G(n.a[0])})*${q}.y)*${q}.xy;`); return `(${em.kid(n, q)})*${G(n.a[1])}`; }, js: (n, p, e) => D(n.k[0], turned(p, 'z', (N(n.a[0], e) * PI * p[1]) / 180), e) * n.a[1], ball: (n) => { const b = boundOf(n.k[0]); return [0, 0, 0, hypot(b[0], b[1], b[2]) + b[3]]; } },
  repeat: {
    gl: (n, p, em) => { const s = V(n.a.map((v) => v || 1)), c = V(n.count); return em.kid(n, em.move(`${p}-${V(n.a)}*clamp(round(${p}/${s}),-${c},${c})`)); },
    js: (n, p, e) => D(n.k[0], p.map((v, i) => (n.a[i] ? v - n.a[i] * clamp(Math.round(v / n.a[i]), -n.count[i], n.count[i]) : v)), e),
    ball: (n) => grown(boundOf(n.k[0]), hypot(...n.a.map((v, i) => v * n.count[i]))),
  },
  morph: { gl: (n, p, em) => `mix(${em.kid(n, p)},${em.kid(n, p, 1)},${G(n.a[0])})`, js: (n, p, e) => mix(D(n.k[0], p, e), D(n.k[1], p, e), N(n.a[0], e)), ball: (n) => around(boundOf(n.k[0]), boundOf(n.k[1])) },
};
const D = (n, p, e) => OPS[n.op].js(n, p, e);

class Shape {
  constructor(op, a = [], k = [], more) { this.op = op; this.a = a; this.k = k; Object.assign(this, more); }
  /** Move. */ at(x, y, z) { return new Shape('at', [x, y, z], [this]); }
  /** Turn about 'x', 'y' or 'z', in degrees. */ turn(axis, deg) { return new Shape('turn', [deg], [this], { axis }); }
  scale(s) { return new Shape('scale', [s], [this]); }
  /** Join. `soft` metres of blend. */ union(b, soft = 0) { return new Shape('union', [soft], [this, b]); }
  /** Take b away. */ cut(b, soft = 0) { return new Shape('cut', [soft], [this, b]); }
  /** Keep what both share. */ meet(b, soft = 0) { return new Shape('meet', [soft], [this, b]); }
  /** Grow by r with round corners. */ round(r) { return new Shape('round', [r], [this]); }
  /** Hollow, with a wall this thick centred on the old surface. */ shell(t) { return new Shape('shell', [t], [this]); }
  /** Push the surface in by `amount` × f(p). `safe` below 1 keeps steep displacement from being stepped over. */
  displace(glsl, js, amount, safe = 0.8) { return new Shape('displace', [amount, safe], [this], { fn: { glsl, js } }); }
  /** Degrees per metre of height. */ twist(deg, safe = 0.8) { return new Shape('twist', [deg, safe], [this]); }
  /** Lean more the higher it goes: degrees per metre of height, towards x. */ bend(deg, safe = 0.8) { return new Shape('bend', [deg, safe], [this]); }
  /** Copies at `step`, `count` to each side. */ repeat(step, count) { return new Shape('repeat', step, [this], { count }); }
  /** A blend shape between two solids: 0 is this one, 1 is `b`. */ morph(b, amount) { return new Shape('morph', [amount], [this, b]); }
}

export const sphere = (r) => new Shape('sphere', [r]);
/** Full width, height and depth; `r` rounds the edges inside that size. */
export const box = (w, h, d, r = 0) => new Shape('box', [w / 2, h / 2, d / 2, r]);
export const cylinder = (r, h, round = 0) => new Shape('cone', [r, r, h, round]);
/** Radius at the foot, radius at the top, height, rounding. */
export const cone = (r1, r2, h, round = 0) => new Shape('cone', [r1, r2, h, round]);
export const capsule = (r, h) => new Shape('capsule', [r, h]);
export const torus = (R, r) => new Shape('torus', [R, r]);
export const ellipsoid = (x, y, z) => new Shape('ellipsoid', [x, y, z]);
/** An endless flat surface through the origin facing `normal`. */
export const plane = (x, y, z) => new Shape('plane', unit([x, y, z]));
/** Turn an outline [radius, height] on the lathe: start and end on the axis. `smooth` runs a curve through the points. */
export const revolve = (points, o) => new Shape('revolve', [], [], { form: bakeProfile(points, { ...o, axis: true }) });
/** Give a closed outline [x, y] a thickness. */
export const extrude = (points, depth, o) => new Shape('extrude', [depth / 2], [], { form: bakeProfile(points, o) });

/** Signed distance from a point to a solid, on the CPU. */
export const distanceTo = (shape, p, { time = 0, params = {} } = {}) => D(shape, p, { time, params });
/** A sphere [x, y, z, r] that holds the solid; r is Infinity when that cannot be known. */
export const boundOf = (shape) => { const b = OPS[shape.op].ball(shape); return b.every((v) => typeof v === 'number' && !Number.isNaN(v)) ? b : NOWHERE; };

/* ── From a scene to GLSL ───────────────────────────────────────────────── */

const NAME = /^[A-Za-z]\w*$/;
const EXACT = { plane: 1, box: 1, sphere: 1 };
/** Plain planes, boxes and spheres are met by exact arithmetic instead of by marching. */
function exactForm(o) {
  let s = o.shape, at = [0, 0, 0];
  if (o.material.kind === 'glass' || o.material.scatter) return null;
  while (s.op === 'at') { if (!fixed(s.a)) return null; at = at.map((v, i) => v + s.a[i]); s = s.k[0]; }
  return EXACT[s.op] && fixed(s.a) && !(s.op === 'box' && s.a[3]) ? { op: s.op, a: s.a, at } : null;
}
const body = (code) => `${/\breturn\b/.test(code) ? "" : "return "}${code};`;

/** The scene as GLSL. `objects` is a list of { name, shape, material, bound? }. See references/motion/light.md section 12. */
export function compile(scene) {
  const objects = scene.objects, forms = [], map = [], hits = [], glassy = [], groups = [], places = [];
  if (objects.length > 30) throw new Error('trace: at most 30 objects; join some with union()');
  const index = Object.fromEntries(objects.map((o, i) => [o.name, i]));
  const params = scene.params || {};
  for (const k of Object.keys(params)) if (!NAME.test(k)) throw new Error(`trace: "${k}" cannot be a parameter name`);
  let bounds = null, mask = 0, unique = 0, glassBall = null;
  const scale = scene.scale || 0.1;

  const emitter = (lines) => {
    const em = {
      line: (s) => lines.push(s),
      move: (s) => { const q = `q${unique++}`; lines.push(`vec3 ${q}=${s};`); return q; },
      kid: (n, p, i = 0) => { const s = OPS[n.k[i].op].gl(n.k[i], p, em), d = `d${unique++}`; lines.push(`float ${d}=${s};`); return d; },
      form: (f) => { let i = forms.indexOf(f); if (i < 0) i = forms.push(f) - 1; return `${i},vec4(${f.rect.map(G).join(',')}),${G(f.pad)}`; },
    };
    return em;
  };
  const needs = (i) => objects.map((o, j) => ((o.material.carve || []).includes(objects[i].name) ? j : -1)).filter((j) => j >= 0);

  objects.forEach((o, i) => {
    const m = o.material, e = exactForm(o), isGlass = m.kind === 'glass';
    if (isGlass) { mask |= 1 << i; glassy.push(i); }
    // where the material's own coordinates are; objects that share a material share its code
    const loc = []; let s = o.shape, em = emitter(loc), q = 'P';
    while (s.op === 'at' || s.op === 'turn') {
      if (s.op === 'at') q = em.move(`${q}-${V(s.a)}`);
      else { q = em.move(q); const [a, b] = spin[s.axis], w = `${q}.${XYZ[a]}${XYZ[b]}`; em.line(`${w}=spin(radians(${G(s.a[0])}))*${w};`); }
      s = s.k[0];
    }
    if (!isGlass) {
      let g = groups.find((x) => x.m === m); if (!g) groups.push(g = { m, bits: 0 });
      g.bits |= 1 << i; places.push(`if(id==${i}){${loc.join('')}return ${q};}`);
    }
    if (e) {
      const n = `n`, c = V(e.at);
      hits.push(e.op === 'plane' ? `{float k=dot(${V(e.a)},rd),d=dot(${c}-ro,${V(e.a)})/k;if(abs(k)>1e-6&&d>0.&&d<t){t=d;id=${i};${n}=${V(e.a)}*-sign(k);}}`
        : e.op === 'sphere' ? `{vec3 o=ro-${c};float b=dot(o,rd);vec3 h=o-b*rd;float d=${G(e.a[0])}*${G(e.a[0])}-dot(h,h);if(d>0.){d=-b-sqrt(d);if(d>0.&&d<t){t=d;id=${i};${n}=(o+rd*d)/${G(e.a[0])};}}}`
          : `{vec3 a=(${c}-ro)*iv,b=abs(iv)*${V(e.a.slice(0, 3))},x=a-b,y=a+b;float d=max(x.x,max(x.y,x.z));if(d>0.&&d<t&&d<min(y.x,min(y.y,y.z))){t=d;id=${i};${n}=-sign(rd)*step(x.yzx,x)*step(x.zxy,x);}}`);
      return;
    }
    const lines = []; em = emitter(lines);
    const d = OPS[o.shape.op].gl(o.shape, 'p', em);
    const ball = o.bound || boundOf(o.shape), known = Number.isFinite(ball[3]);
    if (!known) bounds = Infinity;
    else if (bounds !== Infinity) { const pad = ball[3] * 1.02; bounds = bounds || [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]; for (let j = 0; j < 3; j++) { bounds[0][j] = min(bounds[0][j], ball[j] - pad); bounds[1][j] = max(bounds[1][j], ball[j] + pad); } }
    if (isGlass && known) glassBall = glassBall ? around(glassBall, ball) : ball;
    const when = ['only<0', `only==${i}`, ...needs(i).map((j) => `only==${j}`)].join('||');
    const carve = (m.carve || []).map((c) => { if (!(index[c] < i)) throw new Error(`trace: "${o.name}" is carved by "${c}", which must come earlier in the list`); return `s${i}=max(s${i},-s${index[c]});`; }).join('');
    map.push(`float s${i}=1e9;if(${when}){${known ? `float b=length(p-${V(ball.slice(0, 3))})-${G(ball[3])};if(b>${G(ball[3] * 0.08)})s${i}=b;else` : ''}{${lines.join('')}s${i}=${d};}${carve}if(only<0||only==${i}){float d=s${i};${isGlass ? `if(only<0){if(d<0.)within=${i};d=clearGlass?1e9:abs(d);}` : ''}if(d<r.x)r=vec2(d,${i});}}`);
  });

  const rects = [...(scene.window ? [{ rect: scene.window.rect, portal: true, level: scene.window.level || 1 }] : []), ...(scene.softboxes || [])];
  const caustics = (scene.caustics || []).map((c) => { if (!(c.on in index)) throw new Error(`trace: caustics fall on "${c.on}", which is not an object`); return { ...c, id: index[c.on] }; });
  const sky = scene.sky || {}, has = !!map.length;
  const switchOn = (list, fn) => list.map((i) => `if(id==${i})return ${fn(objects[i].material)};`).join('');
  const glsl = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
#define PI 3.14159265
#define EPS ${G(scale * 3e-4)}
#define SEGS ${scene.segments || 18}
#define STEPS ${scene.steps || 96}
#define BOUNCES ${scene.bounces || 4}
#define NR ${max(1, rects.length)}
const int GLASS=${mask};
uniform vec4 uView,uLens,uGlassBall;uniform int uMode,uIndex,uZero;uniform vec2 uShift;uniform float uTime,uShutter,uClamp,uSunCos,uExposure;
uniform vec3 uFrom,uRight,uUp,uFwd,uSunDir,uSunE;uniform sampler2DArray uForms;uniform sampler2D uGlow;uniform highp sampler3D uNoise;
uniform vec3 uRect[${3 * max(1, rects.length)}],uRectL[NR],uPerez[6];
${Object.entries(params).map(([k, v]) => `uniform ${Array.isArray(v) ? `vec${v.length}` : 'float'} ${k};`).join('')}
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
float time;int only=-1,within=-1;bool fine=false,clearGlass=false;uint seed,dims=0u;
uint rev(uint x){x=((x>>1)&0x55555555u)|((x&0x55555555u)<<1);x=((x>>2)&0x33333333u)|((x&0x33333333u)<<2);x=((x>>4)&0x0f0f0f0fu)|((x&0x0f0f0f0fu)<<4);x=((x>>8)&0x00ff00ffu)|((x&0x00ff00ffu)<<8);return(x>>16)|(x<<16);}
uint owen(uint x,uint s){x=rev(x)+s;x^=x*0x6c50b47cu;x^=x*0xb82f1e52u;x^=x*0xc7afe638u;x^=x*0x8d22f6e6u;return rev(x);}
uint hash(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;return x^(x>>16);}
float unit(uint x){return float(x>>8)/16777216.;}
vec2 rnd(){uint s=hash(seed+0x9e3779b9u*++dims),i=owen(uint(uIndex),s),y=i;y^=(y&0xaaaaaaaau)>>1;y^=(y&0xccccccccu)>>2;y^=(y&0xf0f0f0f0u)>>4;y^=(y&0xff00ff00u)>>8;y^=y>>16;return vec2(unit(owen(rev(i),s^0x5bd1e995u)),unit(owen(rev(y),s^0x1b873593u)));}
uint loose;float rough1(){loose=loose*747796405u+2891336453u;return unit(hash(loose));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float chance(vec3 p){uvec3 q=uvec3(ivec3(floor(p)));return unit(hash(q.x*73856093u^hash(q.y*19349663u^hash(q.z*83492791u))));}
vec2 grain(vec3 p){vec3 i=floor(p),f=p-i;return textureLod(uNoise,(i+f*f*(3.-2.*f)+.5)/64.,0.).rg;}
float noise(vec3 p){return grain(p).x;}float fbm(vec3 p){return grain(p*8.).y;}
float sdBox(vec3 p,vec3 h,float r){vec3 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdCone(vec3 p,float a,float b,float h,float r){vec2 q=vec2(length(p.xz),p.y-r);a-=r;b-=r;h-=2.*r;vec2 c=vec2(max(0.,q.x-(q.y<h*.5?a:b)),abs(q.y-h*.5)-h*.5),e=vec2(b-a,h),k=q-vec2(a,0);k-=e*clamp(dot(k,e)/dot(e,e),0.,1.);return(k.x<0.&&c.y<0.?-1.:1.)*sqrt(min(dot(c,c),dot(k,k)))-r;}
float joined(float a,float b,float k){float h=max(k-abs(a-b),0.)/max(k,1e-9);return min(a,b)-h*h*k*.25;}
float prism(float d,float z){return min(max(d,z),0.)+length(max(vec2(d,z),0.));}
float form(vec2 q,int layer,vec4 r,float pad){vec2 c=clamp(q,r.xy,r.xy+r.zw);float o=length(q-c);if(o>0.)return o+pad;vec2 u=(c-r.xy)/r.zw*${FORM - 1}.;
if(!fine)return textureLod(uForms,vec3((u+.5)/${FORM}.,layer),0.).r;
vec2 i=floor(u),f=u-i,g=1.-f,a=g*g*g/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,k=(4.-6.*g*g+3.*g*g*g)/6.,w=a+b,x=1.-w;vec4 s=vec4(i-.5+b/w,i+1.5+(f*f*f/6.)/x)/${FORM}.;
return mix(mix(textureLod(uForms,vec3(s.zw,layer),0.).r,textureLod(uForms,vec3(s.xw,layer),0.).r,w.x),mix(textureLod(uForms,vec3(s.zy,layer),0.).r,textureLod(uForms,vec3(s.xy,layer),0.).r,w.x),w.y);}
${scene.glsl || ''}
vec2 map(vec3 p){vec2 r=vec2(1e9,-1);if(only<0)within=-1;${map.join('\n')}return r;}
void solid(vec3 ro,vec3 rd,inout float t,inout int id,inout vec3 n){vec3 iv=1./rd;${hits.join('\n')}}
struct Mat{vec3 base;float rough,metal,coat,coatRough,f0,scatter;vec3 emit;};
vec3 locate(int id,vec3 P){${places.join('\n')}return P;}
float relief(int id,vec3 P){vec3 p=locate(id,P);${groups.map(({ m, bits }) => (m.bump ? `if(((${bits}>>id)&1)==1){${body(m.bump)}}` : '')).join('\n')}return 0.;}
Mat surface(int id,vec3 P,vec3 n){Mat m=Mat(vec3(.8),1.,0.,0.,.1,.04,0.,vec3(0));vec3 p=locate(id,P);
${groups.map(({ m, bits }) => `if(((${bits}>>id)&1)==1){m=Mat(${V(m.color)},${G(max(m.rough, 0.03))},${G(m.metal)},${G(m.coat)},${G(max(m.coatRough, 0.03))},${G(f0(m.ior))},${G(m.scatter)},${V(m.emit)});${m.paint}}`).join('\n')}
return m;}
float iorOf(int id){${switchOn(glassy, (m) => G(m.ior))}return 1.;}
float frost(int id){${switchOn(glassy, (m) => G(m.rough * m.rough))}return 0.;}
float spread(int id){${switchOn(glassy, (m) => G(m.dispersion))}return 0.;}
vec3 fog(int id){${switchOn(glassy, (m) => V(m.tint.map((v) => -log(clamp(v, 1e-4, 1)) / m.per)))}return vec3(0);}
vec3 perez(vec3 d){float c=max(d.y,.02),k=clamp(dot(d,uSunDir),-1.,1.),g=acos(k);vec3 v=uPerez[5]*(1.+uPerez[0]*exp(uPerez[1]/c))*(1.+uPerez[2]*exp(uPerez[3]*g)+uPerez[4]*k*k);float s=v.z/v.y;return max(mat3(3.2404542,-.969266,.0556434,-1.5371385,1.8760108,-.2040259,-.4985314,.041556,1.0572252)*vec3(v.x*s,v.z,(1.-v.x-v.y)*s),0.);}
vec3 dome(vec3 d,vec3 up,vec3 rim,vec3 down){return d.y<0.?mix(rim,down,smoothstep(0.,.12,-d.y)):mix(rim,up,pow(d.y,.45));}
vec3 env(vec3 d){${sky.glsl ? body(sky.glsl) : sky.turbidity ? `return d.y>0.?perez(d)*${G(sky.level ?? 0.1)}:${V(sky.ground || [0.1, 0.1, 0.1])};` : `return dome(d,${V(sky.zenith || [0.5, 0.6, 0.8])},${V(sky.horizon || [0.9, 0.9, 0.9])},${V(sky.ground || [0.2, 0.19, 0.18])});`}}
float fres(float c,float e){float g=e*e-1.+c*c;if(g<=0.)return 1.;g=sqrt(g);float a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.);return .5*a*a*(1.+b*b);}
float schlick(float c){float x=clamp(1.-c,0.,1.),y=x*x;return y*y*x;}
float dggx(float h,float a){a*=a;float d=h*h*(a-1.)+1.;return a/(PI*d*d);}
float g1(float v,float a){return 2.*v/(v+sqrt(a*a+(1.-a*a)*v*v));}
void basis(vec3 n,out vec3 a,out vec3 b){float s=n.z<0.?-1.:1.,k=-1./(s+n.z),m=n.x*n.y*k;a=vec3(1.+s*n.x*n.x*k,s*m,-s*n.x);b=vec3(m,s+n.y*n.y*k,-n.y);}
vec3 facet(vec3 n,vec3 v,float a,vec2 u){vec3 x,y;basis(n,x,y);vec3 w=normalize(vec3(a*dot(v,x),a*dot(v,y),dot(v,n)));float z=1.-u.y*(1.+w.z),r=sqrt(max(0.,1.-z*z)),p=2.*PI*u.x;vec3 h=vec3(r*cos(p),r*sin(p),z)+w;return normalize(x*h.x*a+y*h.y*a+n*max(h.z,1e-5));}
vec3 lambert(vec3 n,vec2 u){vec3 x,y;basis(n,x,y);float r=sqrt(u.x),p=2.*PI*u.y;return normalize(x*r*cos(p)+y*r*sin(p)+n*sqrt(max(1e-5,1.-u.x)));}
vec3 onBall(){float z=1.-2.*rough1(),p=2.*PI*rough1(),r=sqrt(max(0.,1.-z*z));return vec3(r*cos(p),r*sin(p),z);}
struct Quad{vec3 x,y,z;float x0,y0,x1,y1,z0,b0,b1,k,S;};
Quad quad(int i,vec3 p){Quad q;vec3 u=uRect[i*3+1],v=uRect[i*3+2],d=uRect[i*3]-p;float w=length(u),h=length(v);q.x=u/w;q.y=v/h;q.z=cross(q.x,q.y);q.z0=dot(d,q.z);if(q.z0>0.){q.z=-q.z;q.z0=-q.z0;}
q.x0=dot(d,q.x);q.y0=dot(d,q.y);q.x1=q.x0+w;q.y1=q.y0+h;vec4 n=vec4(-q.y0,q.x1,q.y1,-q.x0);n/=sqrt(q.z0*q.z0+n*n);vec4 g=acos(clamp(-n*n.yzwx,-1.,1.));q.b0=n.x;q.b1=n.z;q.k=2.*PI-g.z-g.w;q.S=max(g.x+g.y-q.k,1e-6);return q;}
vec3 toQuad(Quad q,vec2 r){float a=r.x*q.S+q.k,f=(cos(a)*q.b0-q.b1)/sin(a),c=clamp((f>0.?1.:-1.)/sqrt(f*f+q.b0*q.b0),-1.,1.),x=clamp(-(c*q.z0)/sqrt(max(1e-9,1.-c*c)),q.x0,q.x1),d=sqrt(x*x+q.z0*q.z0),h0=q.y0/sqrt(d*d+q.y0*q.y0),h1=q.y1/sqrt(d*d+q.y1*q.y1),h=mix(h0,h1,r.y),y=h*h<1.-1e-6?h*d/sqrt(1.-h*h):q.y1;return x*q.x+y*q.y+q.z0*q.z;}
float onRect(int i,vec3 ro,vec3 rd){vec3 u=uRect[i*3+1],v=uRect[i*3+2],n=cross(u,v),o=uRect[i*3]-ro;float t=dot(o,n)/dot(rd,n);vec3 h=ro+rd*t-uRect[i*3];float a=dot(h,u)/dot(u,u),b=dot(h,v)/dot(v,v);return t>0.&&a>=0.&&a<=1.&&b>=0.&&b<=1.?t:-1.;}
// 0 follows a ray, 1 asks whether a light is visible, 2 wanders inside a scattering solid. Normals and relief
// are taken in the same loop: one call of map() and one of relief() keep the Windows compiler to seconds.
void trace(int mode,vec3 ro,vec3 rd,inout float t,inout int id,inout vec3 n,inout vec3 ns,inout vec3 P,inout int next,vec3 kappa,inout vec3 W){
float s=0.,e=t;vec3 g=vec3(0),b=g,o=g,q;int k=-1;
if(mode<2){solid(ro,rd,t,id,n);e=t;${has && bounds !== Infinity ? `vec3 iv=1./rd,a=(${V(bounds[0])}-ro)*iv,c=(${V(bounds[1])}-ro)*iv,x=min(a,c),y=max(a,c);s=max(0.,max(x.x,max(x.y,x.z)));e=min(t,min(y.x,min(y.y,y.z)));` : ''}}
bool flat_=${has ? 'mode<2&&s>=e' : 'true'};if(flat_&&id<0)return;P=q=ro+rd*(flat_?t:s);
for(int i=uZero;i<STEPS;i++){
if(flat_&&k<0){if(mode==1||id<0)break;k=0;}
else{vec2 h=flat_?vec2(dot(n,q-P),id):map(q);
if(k>=0){if(k==4){next=within;break;}g+=o*h.x;b+=o*(h.x+relief(id,q));k++;if(k==4){only=-1;fine=false;n=normalize(g);ns=normalize(b);if(flat_)break;q=P+n*(mode==0&&dot(n,rd)>0.?EPS:-EPS)*6.;}}
else{if(mode==2)h.x=-h.x;if(h.x<EPS){if(mode<2)t=s;id=int(h.y);if(mode==1)break;k=0;only=id;fine=true;i=min(i,STEPS-7);}
else if(mode==2){vec3 a=kappa*h.x,b=exp(-a);W*=mix(vec3(1),2.*a*b/max(1.-b*b,1e-6),step(1e-3,a));P+=onBall()*h.x;q=P;}else{s+=h.x;if(s>e){if(id<0||mode==1)break;flat_=true;s=t;i=min(i,STEPS-7);}q=P=ro+rd*s;}}}
if(k>=0&&k<4){o=vec3(((k+3)>>1)&1,(k>>1)&1,k&1)*2.-1.;q=P+o*EPS*4.;}}
if(mode==2&&id<0)W=vec3(0);only=-1;fine=false;}
vec3 limited(vec3 c,bool soft){if(uClamp>0.&&soft){float l=lum(c);if(l>uClamp)c*=uClamp/l;}return c;}
vec3 albedo,firstN;float firstT;int firstId;
vec3 path(vec3 ro,vec3 rd){
vec3 L=vec3(0),T=vec3(1),Ls,no,nd,W=vec3(1),kappa=vec3(0);float pdf=-1.,far=1e4,lam=-1.,${rects.map((_, i) => `lp${i}=0.,`).join('')}along=0.;int med=-1,mode=0,then=0,wander=-1,bounces=0,bent=0;bool soft=false,alive=true,seen=false,viaSky=false;
albedo=vec3(1);firstN=-rd;firstT=1e3;firstId=-1;
for(int s=uZero;s<SEGS;s++){
vec4 Ra=vec4(0),Rb=vec4(0);for(int i=uZero;i<2;i++){Ra=Rb;vec2 a=vec2(0),b=a;for(int j=uZero;j<2;j++){a=b;b=rnd();}Rb=vec4(a,b);}float t=far;int id=-1,next=-1;vec3 n=vec3(0),ns=n,P=ro;only=mode==2?wander:-1;W=vec3(1);
trace(mode,ro,rd,t,id,n,ns,P,next,kappa,W);clearGlass=false;
vec3 out_=id<0&&(mode==0||viaSky)?env(rd):vec3(1);
if(mode==1){if(id<0)L+=limited(Ls*out_,soft);if(!alive)break;ro=no;rd=nd;mode=then;far=1e4;continue;}
if(mode==0&&med>=0)T*=exp(-fog(med)*t);
${rects.map((r, i) => (r.portal ? '' : `{float d=mode==0?onRect(${i},ro,rd):-1.;if(d>0.&&d<t&&dot(rd,cross(uRect[${i * 3 + 1}],uRect[${i * 3 + 2}]))<0.){${r.hidden ? 'if(soft||bent>0)' : ''}L+=limited(T*uRectL[${i}]*(pdf<0.?1.:pdf/(pdf+lp${i})),soft);break;}}`)).join('')}
if(id<0){if(mode==2)break;float w=1.;${rects[0]?.portal ? 'if(pdf>=0.&&onRect(0,ro,rd)>0.)w=pdf/(pdf+lp0);' : ''}vec3 sky=out_*w;if(!soft&&uMode!=2&&dot(rd,uSunDir)>uSunCos)sky+=uSunE/(2.*PI*(1.-uSunCos));L+=limited(T*sky,soft);break;}
if(firstId<0&&uMode==1){firstId=id;firstT=t;}
if(mode==0&&((GLASS>>id)&1)==1){
if(uMode==2&&s==0)bent=0;bent++;along+=t;
bool leaving=med==id;int to=leaving?next:id;if(leaving&&next==id){ro=P+rd*EPS*4.;continue;}
float ia=iorOf(med),ib=iorOf(to),sp=max(spread(med),spread(to));
if(sp>0.){if(lam<0.){lam=rough1();vec3 w=max(vec3(0),1.-abs(lam*4.-vec3(3,2,1)));T*=w*4.;}float k=lam-.5;ia-=spread(med)*k;ib-=spread(to)*k;}
vec3 N=dot(n,rd)<0.?n:-n,H=N;float a=max(frost(med),frost(to));if(a>1e-5)H=facet(N,-rd,a,Ra.xy);
float c=max(0.,-dot(rd,H)),eta=ib/ia,F=fres(c,eta);
if(Ra.z<F){rd=reflect(rd,H);ro=P+N*EPS*4.;if(dot(rd,N)<=0.)break;}else{rd=refract(rd,H,1./eta);ro=P-N*EPS*4.;med=to;if(dot(rd,N)>=0.)break;}
if(a>1e-5){T*=g1(abs(dot(rd,N)),a);if(a>.002)soft=true;}pdf=-1.;continue;}
${caustics.length ? `if(uMode==2){if(bent>0){${caustics.map((c, i) => `if(id==${c.id}){vec3 d=P-${V(c.from)};vec2 g=vec2(dot(d,${V(c.u)})/${G(dot(c.u, c.u))},dot(d,${V(c.v)})/${G(dot(c.v, c.v))});if(g.x>0.&&g.y>0.&&g.x<1.&&g.y<1.){o0=vec4((g.x+${i}.)/${caustics.length}.,g.y,1,1);o1=vec4(T*uSunE*uExposure/${G(hypot(...cross(c.u, c.v)))},1);}}`).join('')}}return vec3(0);}` : ''}
vec3 V=-rd,ng=n;Mat m=surface(id,P,n);if(mode==0)n=ns;if(mode==2){T*=W;m.base=vec3(1);m.coat=0.;m.metal=0.;m.scatter=0.;m.emit=vec3(0);mode=0;if(lum(T)<1e-5)break;}
else if(dot(n,V)<=.02)n=normalize(n+V*(.03-dot(n,V)));
if(!seen){seen=true;albedo=mix(m.base,vec3(.6),m.metal*(1.-m.rough));firstN=n;firstT=along+t;}
L+=T*m.emit;
float nv=max(dot(n,V),.01),ca=m.coatRough*m.coatRough,ra=m.rough*m.rough,Fc=m.coat*(m.f0+(1.-m.f0)*schlick(nv));
bool inner=m.scatter>0.;vec3 under=(1.-Fc)*m.base;bool aimed=false;clearGlass=false;
${caustics.length ? `bool lit=false;${caustics.map((c, i) => `if(id==${c.id}){lit=true;vec3 d=P-${V(c.from)};vec2 g=vec2(dot(d,${V(c.u)})/${G(dot(c.u, c.u))},dot(d,${V(c.v)})/${G(dot(c.v, c.v))});if(g.x>0.&&g.y>0.&&g.x<1.&&g.y<1.&&m.metal<.5&&abs(dot(d,ng))<EPS*4.)L+=limited(T*under/PI*textureLod(uGlow,vec2((g.x+${i}.)/${caustics.length}.,g.y),0.).rgb/uExposure,soft);}`).join('')}` : 'const bool lit=false;'}
{ // one light, chosen by how much it could give
${rects.length ? `Quad ${rects.map((_, i) => `q${i}`).join(',')};` : ''}float ws=max(dot(n,uSunDir),0.)*lum(uSunE),all=ws${rects.map((_, i) => `,w${i}`).join('')};${rects[0]?.portal ? 'if(onRect(0,P,uSunDir)<0.)ws=all=0.;' : ''}
${rects.map((r, i) => `q${i}=quad(${i},P);w${i}=q${i}.S*lum(uRectL[${i}])*.32${r.portal ? '' : `*step(0.,dot(P-uRect[${i * 3}],cross(uRect[${i * 3 + 1}],uRect[${i * 3 + 2}])))`};all+=w${i};`).join('')}
vec2 u=Ra.xy;float r=Ra.z*all;vec3 l=uSunDir,Le=vec3(0);float lpdf=0.;far=1e4;viaSky=false;
if(all>0.){if(r<ws){vec3 x,y;basis(uSunDir,x,y);float c=1.-u.x*(1.-uSunCos),z=sqrt(max(0.,1.-c*c)),p=2.*PI*u.y;l=normalize(x*z*cos(p)+y*z*sin(p)+uSunDir*c);Le=uSunE*all/ws;clearGlass=${scene.clearShadows === false ? 'false' : '!lit'};}
${rects.map((x, i) => `else ${i < rects.length - 1 ? `if((r-=${i ? `w${i - 1}` : 'ws'})<w${i})` : ''}{vec3 d=toQuad(q${i},u);far=length(d);l=d/far;lpdf=w${i}/(all*q${i}.S);Le=${x.portal ? 'vec3(1)/lpdf;viaSky=true' : `uRectL[${i}]/lpdf`};far=${x.portal ? '1e4' : 'far-EPS*8.'};}`).join('')}
${rects.map((_, i) => `lp${i}=w${i}/(all*q${i}.S);`).join('')}}
float nl=dot(n,l);if(nl>0.&&dot(ng,l)>0.&&Le.g+Le.r>0.){vec3 h=normalize(l+V);float nh=max(dot(n,h),0.),vh=max(dot(V,h),0.);
float fs=m.coat*(m.f0+(1.-m.f0)*schlick(vh))*dggx(nh,ca)*g1(nv,ca)*g1(nl,ca)/(4.*nv),bp=Fc*dggx(nh,ca)*g1(nv,ca)/(4.*nv);
vec3 f=vec3(fs);if(!inner){if(m.metal>.5){vec3 F=m.base+(1.-m.base)*schlick(vh);float b=dggx(nh,ra)*g1(nv,ra)/(4.*nv);f+=(1.-Fc)*F*b*g1(nl,ra);bp+=(1.-Fc)*b;}else{f+=under*nl/PI;bp+=(1.-Fc)*nl/PI;}}
Ls=T*f*Le*(lpdf>0.?lpdf/(lpdf+bp):1.);aimed=lum(Ls)>1e-7;}
no=P+ng*EPS*4.;nd=l;}
vec3 sho=no,shd=nd;vec2 u=Rb.xy;float pick=Ra.w;then=0;
float hue=max(m.base.r,max(m.base.g,m.base.b)),pc=Fc>0.?clamp(Fc/(Fc+(1.-Fc)*hue+1e-6),.08,.95):0.;if(m.coat<=0.)pc=0.;
bool coated=pick<pc;
if(coated||m.metal>.5){float a=coated?ca:ra;vec3 h=facet(n,V,a,u);nd=reflect(rd,h);float nl=dot(n,nd),vh=max(dot(V,h),0.);if(nl<=0.||dot(ng,nd)<=0.)alive=false;else{
vec3 F=coated?vec3(m.coat*(m.f0+(1.-m.f0)*schlick(vh)))/pc:(1.-Fc)*(m.base+(1.-m.base)*schlick(vh))/(1.-pc);T*=F*g1(nl,a);pdf=dggx(max(dot(n,h),0.),a)*g1(nv,a)/(4.*nv)*(coated?Fc:1.-Fc);soft=true;}}
else if(inner){T*=(1.-Fc)/(1.-pc);kappa=-log(clamp(m.base,1e-4,.999))/m.scatter;loose=hash(seed^uint(uIndex)*0x9e3779b9u^uint(s));no=P-ng*m.scatter;then=2;wander=id;}
else{nd=lambert(n,u);T*=under/(1.-pc);pdf=max(dot(n,nd),0.)/PI*(1.-Fc);if(m.coat>0.){vec3 h=normalize(nd+V);pdf+=Fc*dggx(max(dot(n,h),0.),ca)*g1(nv,ca)/(4.*nv);}soft=true;if(dot(ng,nd)<=0.)alive=false;}
if(then==0&&++bounces>BOUNCES)alive=false;
if(alive&&bounces>2){float k=clamp(max(T.r,max(T.g,T.b)),.05,1.);if(Rb.z>k)alive=false;T/=k;}
if(aimed){ro=sho;rd=shd;mode=1;}else{if(!alive)break;clearGlass=false;ro=no;rd=nd;mode=then;far=1e4;}
}return L;}
void main(){
o0=o1=o2=vec4(0);uvec2 px=uvec2(gl_FragCoord.xy);seed=hash(px.x+hash(px.y+uint(uMode)*7919u));time=uTime+uShutter*(rnd().x-.5);
vec3 ro,rd;
if(uMode==2){vec3 x,y;basis(uSunDir,x,y);seed=0x51f15eedu;dims=9u;vec2 a=(gl_FragCoord.xy-.5+rnd())/uView.xy,b=vec2(unit(hash(px.x+hash(px.y^uint(uIndex)*0x9e3779b9u))),unit(hash(px.y+hash(px.x^uint(uIndex)*0x7feb352du))));seed=hash(px.x+hash(px.y+7u));
float r=sqrt(a.x)*uGlassBall.w,p=2.*PI*a.y,c=1.-b.x*(1.-uSunCos),z=sqrt(max(0.,1.-c*c)),q=2.*PI*b.y;vec3 d=normalize(x*z*cos(q)+y*z*sin(q)+uSunDir*c);ro=uGlassBall.xyz+(x*cos(p)+y*sin(p))*r+d*uView.z;rd=-d;}
else{vec2 j=rnd(),u=rnd(),f=mix(sqrt(2.*j)-1.,1.-sqrt(max(vec2(0),2.-2.*j)),step(.5,j));
vec2 c=((gl_FragCoord.xy+f*.75)/uView.xy*2.-1.)*uView.zw;if(uMode==1)c=uView.zw;c+=uShift;
vec3 d=normalize(uFwd+uRight*c.x+uUp*c.y),focus=uFrom+d*uLens.y/dot(d,uFwd);vec2 a;
if(uLens.z>2.5){float n=uLens.z,k=floor(u.x*n),q=sqrt(fract(u.x*n)),w=2.*PI/n,p=uLens.w+k*w;a=q*mix(vec2(cos(p),sin(p)),vec2(cos(p+w),sin(p+w)),u.y);}else a=sqrt(u.x)*vec2(cos(2.*PI*u.y),sin(2.*PI*u.y));
ro=uFrom;if(uMode==0)ro+=(uRight*a.x+uUp*a.y)*uLens.x;rd=normalize(focus-ro);}
vec3 L=path(ro,rd);if(uMode==2)return;
if(any(isnan(L))||any(isinf(L)))L=vec3(0);
if(uMode==1){o0=vec4(firstId,firstT,0,1);return;}
o0=vec4(L*uExposure,1);o1=vec4(albedo,1);o2=vec4(firstN,min(firstT,1e3));}`;
  return { glsl, forms, index, params, rects, caustics, glassBall, bounds, sun: scene.sun || null, sky, scale };
}

/* ── The other passes ───────────────────────────────────────────────────── */

const QUAD = '#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}';
const HEAD = '#version 300 es\nprecision highp float;precision highp int;out vec4 o;';
// Edge-aware blur of light with the surface colour divided out (Dammertz 2010, with the variance guide of SVGF 2017)
const SMOOTH = `${HEAD}uniform sampler2D uA,uB,uC;uniform int uStep;
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 light(ivec2 p){vec4 a=texelFetch(uB,p,0);return uStep==1?texelFetch(uA,p,0).rgb/(a.rgb+.03):texelFetch(uA,p,0).rgb;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(uA,0)-1;vec3 c=light(p);vec4 g=texelFetch(uC,p,0);float l=lum(c),v=0.;
if(uStep==1){float a=0.,b=0.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){float k=lum(light(clamp(p+ivec2(x,y),ivec2(0),m)));a+=k;b+=k*k;}v=max(0.,b/25.-a*a/625.);}else v=texelFetch(uA,p,0).a;
float sd=2.2*sqrt(v)+1e-3+l*.02,w=0.,wv=0.;vec3 t=vec3(0);
for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){ivec2 q=clamp(p+ivec2(x,y)*uStep,ivec2(0),m);vec3 k=light(q);vec4 h=texelFetch(uC,q,0);float r=float(x*x+y*y);
float e=exp(-r*.33-abs(lum(k)-l)/sd-abs(h.w-g.w)/(.01+g.w*.012*float(uStep)))*pow(max(0.,dot(normalize(h.xyz+1e-6),normalize(g.xyz+1e-6))),24.);if(r==0.)e=1.;t+=k*e;w+=e;wv+=e*e*(uStep==1?v:texelFetch(uA,q,0).a);}
o=vec4(t/w,wv/(w*w));}`;
const SHOW = (tone) => `${HEAD}uniform sampler2D uA,uB,uC,uD,uGlare;uniform vec2 uSize;uniform float uBlend,uGlareAmount,uVignette;uniform int uStage;
vec4 soft(sampler2D s,vec2 uv,float lod){vec2 z=vec2(textureSize(s,int(lod))),u=uv*z-.5,i=floor(u),f=u-i,g=1.-f,a=g*g*g/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,w=a+b,x=1.-w;vec4 t=vec4(i-.5+b/w,i+1.5+(f*f*f/6.)/x)/z.xyxy;return mix(mix(textureLod(s,t.zw,lod),textureLod(s,t.xw,lod),w.x),mix(textureLod(s,t.zy,lod),textureLod(s,t.xy,lod),w.x),w.y);}
vec3 scene(vec2 uv){vec4 f=texelFetch(uA,ivec2(uv*vec2(textureSize(uA,0))),0);float w=uBlend<0.?1.:f.a/(f.a+uBlend);vec3 d=vec3(0);if(w<.995){vec4 k=texelFetch(uD,ivec2(uv*vec2(textureSize(uD,0))),0);d=soft(uB,uv,0.).rgb*(mix(soft(uC,uv,0.).rgb,k.rgb/max(k.a,1.),min(1.,k.a*.25))+.03);}return mix(d,f.rgb/max(f.a,1.),w);}
float enc(float v){return v<=.0031308?12.92*v:1.055*pow(v,1./2.4)-.055;}
${tone}
void main(){vec2 uv=gl_FragCoord.xy/uSize;vec3 c=scene(uv);if(uStage==0){o=vec4(min(c,vec3(200)),1);return;}
if(uGlareAmount>0.){vec3 g=soft(uGlare,uv,1.).rgb*.34+soft(uGlare,uv,2.).rgb*.26+soft(uGlare,uv,3.).rgb*.2+soft(uGlare,uv,4.).rgb*.12+soft(uGlare,uv,5.).rgb*.08;c=mix(c,g,uGlareAmount);}
vec2 q=(uv-.5)*vec2(uSize.x/uSize.y,1.);float k=1.+dot(q,q)*uVignette;c/=k*k;c=tone(c);
uvec2 p=uvec2(gl_FragCoord.xy);uint h=p.x*1664525u+p.y*214013u;h^=h>>15;h*=0x2c1b3c6du;h^=h>>12;h*=0x297a2d39u;h^=h>>15;float n=float(h&65535u)/65536.+float(h>>16)/65536.-1.;
o=vec4(vec3(enc(c.r),enc(c.g),enc(c.b))+n/255.,1);}`;
const TONES = {
  film: ({ contrast = 1.22, white = 9 } = {}) => { const w = pow(white, contrast), g = pow(0.18, contrast), k = (g * w * 0.82) / (0.18 * w - g); return `vec3 tone(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(l),.1+.35*smoothstep(1.,${G(white)},l));vec3 v=pow(max(c,0.),vec3(${G(contrast)}));v=min(vec3(1),v*${G((w + k) / w)}/(v+${G(k)}));l=dot(v,vec3(.2126,.7152,.0722));return clamp(l+(v-l)*1.1,0.,1.);}`; },
  neutral: () => 'vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04;c-=f;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float q=1.-.0576/(p-.52),h=1.-1./(.15*(p-q)+1.);return mix(c*q/p,vec3(q),h);}',
  aces: () => 'vec3 tone(vec3 c){return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);}',
  none: () => 'vec3 tone(vec3 c){return clamp(c,0.,1.);}',
};
const SPLAT = `#version 300 es
precision highp float;uniform highp sampler2D uA,uB;uniform float uGain;out vec3 v;void main(){int n=textureSize(uA,0).x;ivec2 p=ivec2(gl_VertexID%n,gl_VertexID/n);vec4 a=texelFetch(uA,p,0);v=texelFetch(uB,p,0).rgb*uGain;gl_Position=a.w>.5?vec4(a.xy*2.-1.,0,1):vec4(9,9,9,1);gl_PointSize=1.;}`;
const PUT = `${HEAD}in vec3 v;void main(){o=vec4(v,1);}`;
const NIL = `${HEAD}void main(){o=vec4(0);}`;

/* ── The tracer ─────────────────────────────────────────────────────────── */

/**
 * Trace a scene into a canvas. Returns at once; `ready` resolves when the first picture is up and
 * rejects when the scene cannot be drawn here, so the page can keep its still.
 */
export function tracer(canvas, scene, options = {}) {
  const o = { samples: 512, budget: 9, maxPixels: 1.5e6, dpr: 2, clamp: 6, tone: 'film', film: {}, glare: 0.03, vignette: 0.12, settle: 28, auto: true, onstate: null, ...options };
  const code = compile(scene);
  const params = { ...code.params };
  const lens = { from: [0, 0.3, 1], at: [0, 0, 0], focal: 50, fstop: 2.8, focus: null, blades: 7, turn: 0.2, shutter: 0, exposure: 1, ...scene.camera };
  const sun = { dir: [0.4, 0.7, 0.5], light: [0, 0, 0], size: 0.53, ...scene.sun };
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  let resolveReady, rejectReady, dead = false, live = false, raf = 0, visible = true, paused = false, time = 0;
  const ready = new Promise((a, b) => { resolveReady = a; rejectReady = b; });
  ready.catch(() => {});
  let W = 0, H = 0, dw = 0, dh = 0, full, draft, swap, glare, photons, glowMap, programs, formTex, noiseTex, vao, timer, wide, parts;
  let settled = 0, tick = 0, passes = 0, row = 0, cost = 0, goal = o.samples, blend = 12, job = null, photonRuns = 0, lastShow = 0;
  let pull = null;
  const flights = [], eye = { right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, -1], shift: [0, 0] };
  const state = { phase: 'compiling', samples: 0, target: goal, ms: 0, scale: 0, width: 0, height: 0, gpu: '' };
  const say = (phase) => { if (phase) state.phase = phase; state.samples = passes; state.target = goal; o.onstate?.(state); };

  const fail = (why) => { state.phase = 'failed'; stop(); rejectReady(new Error(`trace: ${why}`)); o.onfail?.(why); };
  if (!gl) { queueMicrotask(() => fail('WebGL2 is not available')); }

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s); }
    gl.linkProgram(p);
    return { p, u: {} };
  }
  const texture = (w, h, format, filter, levels = 1) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_NEAREST : filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  function target(w, h, formats, filter = gl.LINEAR, levels = 1) {
    const f = gl.createFramebuffer(), t = formats.map((x) => texture(w, h, x, filter, levels));
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0));
    gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    gl.clearColor(0, 0, 0, 0); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT);
    return { f, t, w, h };
  }
  const free = (x) => { if (Array.isArray(x)) x.forEach(free); else if (x) { gl.deleteFramebuffer(x.f); x.t.forEach((t) => gl.deleteTexture(t)); } };
  const at = (prog, name) => (name in prog.u ? prog.u[name] : (prog.u[name] = gl.getUniformLocation(prog.p, name)));
  const f1 = (g, n, v) => gl.uniform1f(at(g, n), v);
  const i1 = (g, n, v) => gl.uniform1i(at(g, n), v);
  const f3 = (g, n, v) => gl.uniform3f(at(g, n), v[0], v[1], v[2]);
  const bind = (g, name, slot, tex, kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(kind, tex); i1(g, name, slot); };
  const into = (x, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, x ? x.f : null); gl.viewport(0, 0, w, h); };
  const fill = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  async function build() {
    const float = gl.getExtension('EXT_color_buffer_float'), half = float || gl.getExtension('EXT_color_buffer_half_float');
    if (!half) return fail('this GPU cannot draw to float textures');
    wide = !!(float && gl.getExtension('EXT_float_blend'));
    timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const info = gl.getExtension('WEBGL_debug_renderer_info'), par = gl.getExtension('KHR_parallel_shader_compile');
    state.gpu = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const tone = (TONES[o.tone] || TONES.film)(o.film);
    programs = { main: program(QUAD, code.glsl), smooth: program(QUAD, SMOOTH), show: program(QUAD, SHOW(tone)), splat: program(SPLAT, PUT), nil: program(QUAD, NIL) };
    const began = performance.now();
    for (const g of Object.values(programs)) {
      while (par && !dead && !gl.isContextLost() && !gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR)) await new Promise((r) => { setTimeout(r, 24); });
      if (dead || gl.isContextLost()) return undefined;
      if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) return fail(gl.getAttachedShaders(g.p).map((s) => gl.getShaderInfoLog(s)).join('') || gl.getProgramInfoLog(g.p) || 'the shader did not link');
    }
    state.compileMs = Math.round(performance.now() - began);
    formTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, formTex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R16F, FORM, FORM, max(1, code.forms.length));
    code.forms.forEach((f, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, FORM, FORM, 1, gl.RED, gl.FLOAT, f.data));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
    noiseTex = grain();
    const deep = float ? gl.RGBA32F : gl.RGBA16F;
    parts = max(1, code.caustics.length);
    glowMap = target(640 * parts, 640, [gl.RGBA16F]);
    if (code.caustics.length && code.glassBall) photons = target(256, 256, [deep, deep, gl.RGBA8], gl.NEAREST);
    live = true; size(); restart();
    if (o.auto) run();
    return undefined;
  }

  /* A tile of noise for paint and relief: plain in red, four octaves in green. */
  function grain() {
    const n = 64, v = new Uint8Array(n ** 3), d = new Uint8Array(2 * n ** 3), ease = (t) => t * t * (3 - 2 * t); let s = 7, i = 0;
    for (; i < v.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; v[i] = s >>> 24; }
    i = 0;
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
      let sum = 0;
      for (let o = 0; o < 4; o++) {
        const c = 3 - o, m = (n >> c) - 1, X = x >> c, Y = y >> c, Z = z >> c, a = ease(x / (1 << c) - X), b = ease(y / (1 << c) - Y), e = ease(z / (1 << c) - Z);
        const h = (p, q, r) => v[((X + p) & m) + o * 5 + ((((Y + q) & m) + o * 3) << 6) + (((Z + r) & m) << 12)];
        sum += 0.5 ** (o + 1) * mix(mix(mix(h(0, 0, 0), h(1, 0, 0), a), mix(h(0, 1, 0), h(1, 1, 0), a), b), mix(mix(h(0, 0, 1), h(1, 0, 1), a), mix(h(0, 1, 1), h(1, 1, 1), a), b), e);
      }
      d[i * 2] = v[i]; d[i * 2 + 1] = sum;
    }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RG8, n, n, n); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, n, n, n, gl.RG, gl.UNSIGNED_BYTE, d);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  }

  /* Sizes: read once per resize, never in a frame. */
  let box0 = null;
  function size() {
    if (!live) return;
    const w = o.width || box0?.width || canvas.clientWidth || 300, h = o.height || box0?.height || canvas.clientHeight || 150;
    let r = o.width ? 1 : min(o.dpr, globalThis.devicePixelRatio || 1); r = min(r, sqrt(o.maxPixels / (w * h)));
    const nw = max(2, Math.round(w * r)), nh = max(2, Math.round(h * r));
    if (nw === W && nh === H) return;
    W = nw; H = nh; state.width = W; state.height = H;
    const old = full; canvas.width = W; canvas.height = H;
    full = target(W, H, [wide ? gl.RGBA32F : gl.RGBA16F, gl.RGBA16F, gl.RGBA8], gl.NEAREST); free(old);
    free(glare); const gw = max(1, W >> 2), gh = max(1, H >> 2); glare = target(gw, gh, [gl.RGBA16F], gl.LINEAR, 1 + floor(Math.log2(max(gw, gh))));
    free(draft); free(swap); draft = swap = null; dw = 0; sketchSize();
    settled = 0; clearFull();
  }
  /* The small picture is as large as one pass within the budget allows, and is only rebuilt when that is far off. */
  function sketchSize() {
    let k = 0.25;
    if (cost) k = clamp(sqrt((o.budget * 0.6) / (cost * W * H)), 0.16, 0.5);
    const w = max(2, Math.round(W * k)), h = max(2, Math.round(H * k));
    if (dw && w / dw < 1.3 && w / dw > 0.77) return;
    const old = draft; dw = w; dh = h; state.scale = k;
    draft = target(dw, dh, [gl.RGBA16F, gl.RGBA16F, gl.RGBA16F]); free(swap); swap = null;
    if (old) { // carry the picture over, so nothing flashes
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, draft.f);
      for (let i = 0; i < 3; i++) { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.drawBuffers([0, 1, 2].map((j) => (j === i ? gl.COLOR_ATTACHMENT0 + i : gl.NONE))); gl.blitFramebuffer(0, 0, old.w, old.h, 0, 0, dw, dh, gl.COLOR_BUFFER_BIT, gl.LINEAR); }
      gl.drawBuffers([0, 1, 2].map((j) => gl.COLOR_ATTACHMENT0 + j)); free(old);
    }
    swap = [target(dw, dh, [gl.RGBA16F]), target(dw, dh, [gl.RGBA16F])];
  }
  const clearFull = () => { passes = row = 0; gl.bindFramebuffer(gl.FRAMEBUFFER, full.f); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };

  function aim() {
    const to = sub(lens.at, lens.from); eye.fwd = unit(lens.facing || to); eye.right = unit(cross(eye.fwd, lens.up || [0, 1, 0])); eye.up = cross(eye.right, eye.fwd);
    eye.shift = [dot(to, eye.right) / dot(to, eye.fwd), dot(to, eye.up) / dot(to, eye.fwd)];
    if (lens.focus == null) lens.focus = dot(to, eye.fwd);
  }
  const reach = (where) => { // distance along the axis to a name, a point or a number
    if (typeof where === 'number') return where;
    const p = typeof where === 'string' ? boundOf(scene.objects[code.index[where]].shape) : where;
    return max(0.01, dot(sub(p, lens.from), eye.fwd));
  };

  function lightUp(g, mode, w, h, index) {
    gl.useProgram(g.p);
    gl.uniform2f(at(g, 'uShift'), eye.shift[0], eye.shift[1]);
    const a = W / H, tall = lens.focal, ty = a > 1.5 ? 18 / tall / a : 12 / tall;
    gl.uniform4f(at(g, 'uView'), w, h, mode === 2 ? o.reach || 3 : ty * a, ty);
    gl.uniform4f(at(g, 'uLens'), mode === 1 ? 0 : lens.focal / 2000 / lens.fstop, lens.focus, lens.blades, lens.turn);
    const b = code.glassBall || [0, 0, 0, 0]; gl.uniform4f(at(g, 'uGlassBall'), b[0], b[1], b[2], b[3]);
    i1(g, 'uMode', mode); i1(g, 'uIndex', index); i1(g, 'uZero', 0);
    f1(g, 'uTime', time); f1(g, 'uShutter', lens.shutter); f1(g, 'uClamp', o.clamp / lens.exposure); f1(g, 'uExposure', lens.exposure); f1(g, 'uSunCos', cos((sun.size * PI) / 360));
    f3(g, 'uFrom', lens.from); f3(g, 'uRight', eye.right); f3(g, 'uUp', eye.up); f3(g, 'uFwd', eye.fwd); f3(g, 'uSunDir', sun.dir); f3(g, 'uSunE', sun.light);
    if (rectData) { gl.uniform3fv(at(g, 'uRect'), rectData); gl.uniform3fv(at(g, 'uRectL'), rectLight); }
    if (sky) gl.uniform3fv(at(g, 'uPerez'), sky);
    for (const k in params) { const v = params[k]; if (typeof v === 'number') f1(g, k, v); else if (v.length === 3) f3(g, k, v); else gl[`uniform${v.length}fv`](at(g, k), v); }
    bind(g, 'uForms', 0, formTex, gl.TEXTURE_2D_ARRAY); bind(g, 'uGlow', 1, glowMap.t[0]); bind(g, 'uNoise', 2, noiseTex, gl.TEXTURE_3D);
  }
  let skyLevel = scene.window?.level || 1, rectData = null, rectLight = null, sky = null;
  function lights() {
    sun.dir = unit(sun.dir);
    if (code.rects.length) {
      rectData = new Float32Array(code.rects.flatMap((r) => r.rect.flat()));
      rectLight = new Float32Array(code.rects.flatMap((r) => (r.portal ? [skyLevel, skyLevel, skyLevel] : r.light)));
    }
    if (code.sky.turbidity) sky = new Float32Array(perez(sun.dir, code.sky.turbidity).coefficients.flat());
  }

  /* GPU time per traced pixel, from a timer query where there is one and from a fence where there is not. */
  function measured(pixels, draw) {
    const q = timer && gl.createQuery(); if (q) gl.beginQuery(timer.TIME_ELAPSED_EXT, q);
    draw();
    if (q) gl.endQuery(timer.TIME_ELAPSED_EXT);
    flights.push({ q, pixels, s: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t: performance.now() });
  }
  function land() {
    while (flights.length) {
      const f = flights[0];
      if (f.q ? !gl.getQueryParameter(f.q, gl.QUERY_RESULT_AVAILABLE) : gl.getSyncParameter(f.s, gl.SYNC_STATUS) !== gl.SIGNALED) break;
      const ms = f.q ? gl.getQueryParameter(f.q, gl.QUERY_RESULT) / 1e6 : performance.now() - f.t;
      if (f.q) gl.deleteQuery(f.q); gl.deleteSync(f.s); flights.shift();
      if (ms > 0 && !(timer && gl.getParameter(timer.GPU_DISJOINT_EXT))) { const c = ms / f.pixels; cost = cost ? mix(cost, c, c > cost ? 0.5 : 0.12) : c; state.ms = ms; }
    }
  }

  function sketch() {
    const alpha = min(1, 2 / (settled + 2));
    gl.enable(gl.BLEND);
    if (photons && luma(sun.light) > 0) scatter(settled < 12 ? max(alpha, 0.12) : alpha);
    into(draft, dw, dh); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, alpha); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    measured(dw * dh, () => { lightUp(programs.main, 0, dw, dh, tick); fill(); });
    gl.disable(gl.BLEND); tick++; settled++;
    smooth();
  }
  function smooth() {
    const g = programs.smooth; gl.useProgram(g.p); let src = draft.t[0];
    for (let i = 0; i < 4; i++) { const d = swap[i & 1]; into(d, dw, dh); bind(g, 'uA', 0, src); bind(g, 'uB', 1, draft.t[1]); bind(g, 'uC', 2, draft.t[2]); i1(g, 'uStep', 1 << i); fill(); src = d.t[0]; }
  }
  /* Sunlight followed forwards through the glass, laid down as points, mixed into a running mean. */
  let glowLevel = 0;
  function scatter(alpha) {
    const n = photons.w, b = code.glassBall[3];
    gl.disable(gl.BLEND); into(photons, n, n);
    lightUp(programs.main, 2, n, n, photonRuns++); fill();
    into(glowMap, glowMap.w, glowMap.h); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, alpha);
    const level = luma(sun.light) * lens.exposure, dim = glowLevel ? min(1, level / glowLevel) : 0; glowLevel = level;
    gl.blendColor(0, 0, 0, 1 - (1 - alpha) * dim); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_CONSTANT_ALPHA); gl.useProgram(programs.nil.p); fill();
    gl.blendColor(0, 0, 0, alpha); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE);
    const g = programs.splat; gl.useProgram(g.p); bind(g, 'uA', 0, photons.t[0]); bind(g, 'uB', 1, photons.t[1]);
    f1(g, 'uGain', (PI * b * b * glowMap.h * glowMap.h) / (n * n)); gl.drawArrays(gl.POINTS, 0, n * n);
  }
  function refine(ms) {
    if (photons && passes < 96 && row === 0 && luma(sun.light) > 0) { scatter(max(0.004, 1 / (40 + photonRuns - glowFrom))); }
    let left = max(W, floor(ms / (cost || 1e-4)));
    for (let k = 0; k < 8 && left >= W && passes < goal; k++) {
      const rows = min(H - row, max(1, floor(left / W)));
      into(full, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, row, W, rows);
      measured(rows * W, () => { lightUp(programs.main, 0, W, H, passes); fill(); });
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
      left -= rows * W; row += rows; if (row >= H) { row = 0; passes++; }
    }
  }
  let glowFrom = 0;
  function show() {
    const g = programs.show; gl.useProgram(g.p); gl.disable(gl.BLEND);
    bind(g, 'uA', 0, full.t[0]); bind(g, 'uB', 1, swap[1].t[0]); bind(g, 'uC', 2, draft.t[1]); bind(g, 'uD', 4, full.t[1]);
    f1(g, 'uVignette', o.vignette);
    f1(g, 'uBlend', !settled ? -1 : passes || row ? blend * (1 - min(1, passes / (goal * 0.6))) : 1e6);
    if (o.glare) { i1(g, 'uStage', 0); bind(g, 'uGlare', 3, null); f1(g, 'uGlareAmount', 0); gl.uniform2f(at(g, 'uSize'), glare.w, glare.h); into(glare, glare.w, glare.h); fill(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, glare.t[0]); gl.generateMipmap(gl.TEXTURE_2D); }
    i1(g, 'uStage', 1); f1(g, 'uGlareAmount', o.glare); if (o.glare) bind(g, 'uGlare', 3, glare.t[0]); gl.uniform2f(at(g, 'uSize'), W, H); into(null, W, H); fill();
    lastShow = performance.now();
  }

  function frame(now) {
    raf = 0;
    if (dead || !live || gl.isContextLost()) return;
    land();
    if (flights.length > 3) { ask(); return; } // the GPU is behind: let it catch up
    if (pull) {
      const s = springAt((now - pull.t) / 1000, pull); lens.focus = s.value ?? s.x ?? s[0]; pull.v = s.velocity ?? s.v ?? s[1];
      if (abs(lens.focus - pull.to) < 2e-4 && abs(pull.v) < 1e-3) { lens.focus = pull.to; pull = null; }
      disturb();
    }
    if (settled < o.settle) {
      if (settled === 4 || settled === 12) sketchSize();
      sketch(); show();
      if (settled === 1) { resolveReady(state); say('sketch'); }
    } else {
      refine(o.budget);
      if (now - lastShow > (passes < 24 ? 60 : 250) || passes >= goal) show();
      say('refining');
    }
    if (passes >= goal && !pull) { say('rest'); return; }
    ask();
  }
  const ask = () => { if (!raf && live && visible && !paused && !job && !document.hidden) raf = requestAnimationFrame(frame); };
  const run = () => ask();
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  /* Something changed: old light fades out of the small picture instead of being cut. */
  function disturb() { settled = min(settled, 7); glowFrom = photonRuns; if (passes || row) clearFull(); }
  function restart() { lights(); aim(); settled = 0; glowFrom = photonRuns; if (live) clearFull(); }

  const seen = typeof IntersectionObserver === 'function' ? new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) ask(); else stop(); }) : null;
  const sized = typeof ResizeObserver === 'function' ? new ResizeObserver((e) => { box0 = e[0].contentRect; size(); ask(); }) : null;
  const onHide = () => { if (document.hidden) stop(); else ask(); };
  const onLost = (e) => { e.preventDefault(); live = false; stop(); flights.length = 0; o.onlost?.(); };
  const onBack = () => { full = draft = swap = glare = photons = null; W = 0; build().catch((e) => fail(e.message)); };
  if (gl) {
    seen?.observe(canvas); if (!o.width) sized?.observe(canvas);
    document.addEventListener('visibilitychange', onHide); canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onBack);
    lights(); aim(); build().catch((e) => fail(e.message));
  }

  const api = {
    ready, state,
    /** Change named parameters, the sun, the exposure, the time, or `level` (roughly how bright the window is, for sampling only). The picture resolves again from where it is. */
    set({ sun: s, exposure, time: t, level, ...rest } = {}) {
      if (level != null) skyLevel = level;
      for (const k in rest) { if (!(k in params)) throw new Error(`trace: "${k}" is not a parameter of this scene`); params[k] = rest[k]; }
      if (s) Object.assign(sun, s);
      lights();
      if (exposure) lens.exposure = exposure;
      if (t != null) time = t;
      if (live) { disturb(); ask(); }
      return api;
    },
    /** Move the camera or change the lens. */
    camera(c) { Object.assign(lens, c); if (c.at || c.from) { if (c.focus == null) lens.focus = null; } aim(); if (live) { disturb(); ask(); } return api; },
    /** Pull focus to an object, a point or a distance. It can be redirected while it moves. */
    focus(where, { duration = 1.1, instant = false } = {}) {
      const to = reach(where);
      if (instant || prefersReducedMotion()) { pull = null; lens.focus = to; } else pull = { from: lens.focus, to, velocity: pull?.v || 0, spring: { ...SPRINGS.smooth, stiffness: (TAU / duration) ** 2, damping: (2 * TAU) / duration }, t: performance.now(), v: pull?.v || 0 };
      if (live) { disturb(); ask(); }
      return api;
    },
    /** What lies under a point of the canvas, 0 to 1 from the top left: { name, distance, point } or null. Waits for the GPU once, so use it on a click. */
    pick(x, y) {
      if (!live) return null;
      const deep = wide || gl.getExtension('EXT_color_buffer_float'), one = target(1, 1, [deep ? gl.RGBA32F : gl.RGBA16F, gl.RGBA16F, gl.RGBA8], gl.NEAREST), a = W / H, ty = a > 1.5 ? 18 / lens.focal / a : 12 / lens.focal, v = new Float32Array(4);
      const cx = (x * 2 - 1) * ty * a, cy = (1 - y * 2) * ty;
      gl.disable(gl.BLEND); into(one, 1, 1); lightUp(programs.main, 1, 1, 1, 0); gl.uniform4f(at(programs.main, 'uView'), 1, 1, cx, cy); fill();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, v); free(one);
      if (v[0] < 0) return null;
      const d = unit([0, 1, 2].map((i) => eye.fwd[i] + eye.right[i] * (cx + eye.shift[0]) + eye.up[i] * (cy + eye.shift[1])));
      return { name: scene.objects[Math.round(v[0])].name, distance: v[1], point: d.map((k, i) => lens.from[i] + k * v[1]) };
    },
    /** One finished frame of a sequence, as fast as the GPU goes. Then call still(). */
    render({ time: t = time, samples = o.samples, onprogress } = {}) {
      return ready.then(() => new Promise((done) => {
        stop(); time = t; goal = samples; clearFull(); settled = 0; glowFrom = photonRuns; job = true;
        if (photons && luma(sun.light) > 0) for (let i = 0; i < 48; i++) scatter(1 / (i + 1));
        const step = () => {
          if (dead) return;
          land(); if (flights.length < 3) refine(60);
          onprogress?.(passes / goal);
          if (passes < goal) setTimeout(step); else { show(); job = null; say('rest'); done(api); }
        };
        step();
      }));
    },
    /** The picture as it stands, as a Blob. */
    still({ type = 'image/png', quality = 0.92 } = {}) { show(); return new Promise((done) => { canvas.toBlob(done, type, quality); }); },
    pause() { paused = true; stop(); },
    resume() { paused = false; ask(); },
    destroy() {
      if (dead) return; dead = true; stop(); seen?.disconnect(); sized?.disconnect();
      document.removeEventListener('visibilitychange', onHide); canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onBack);
      if (!gl || gl.isContextLost()) return;
      flights.forEach((f) => { if (f.q) gl.deleteQuery(f.q); gl.deleteSync(f.s); }); flights.length = 0;
      [full, draft, glare, photons, glowMap, swap].forEach(free); gl.deleteTexture(formTex || null); gl.deleteTexture(noiseTex || null); gl.deleteVertexArray(vao || null);
      Object.values(programs || {}).forEach((g) => gl.deleteProgram(g.p));
    },
  };
  return api;
}
