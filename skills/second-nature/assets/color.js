/**
 * second-nature · color.js
 *
 * Colour as arithmetic. Zero dependencies, runs in a browser or in Node.
 *
 *   parse('#D11F41')                       → { l, c, h }   any hex or oklch() string, as OKLCH
 *   toHex({ l: 0.6, c: 0.2, h: 257 })      → '#…'          gamut-mapped into sRGB by reducing chroma
 *   contrast(fg, bg)                       → 1 … 21        WCAG 2 ratio
 *   apca(text, bg)                         → Lc −108 … 106 perceptual contrast estimate (sign = polarity)
 *   scale({ hue, chroma })                 → 12 steps for light and for dark, each with a job
 *   palette({ accent: '#D11F41' })         → neutral + accent scales, checked, ready to print as CSS
 *   harmony(hue, 'split-complementary')    → hues for a scheme
 *   mix(a, b, t) · gradient(from, to)      → a blend in OKLab · stops that stay colourful in the middle
 *   difference(a, b) · simulate(c, 'deutan') · worstDifference(a, b)
 *                                          → how far apart two colours look, to colour-blind eyes too
 *
 * Why OKLCH: equal steps in L look like equal steps in lightness, and hue does
 * not drift as lightness changes. Neither is true of HSL, where "50% lightness"
 * yellow is far brighter than "50% lightness" blue.
 */

/* ── sRGB ↔ OKLab (Björn Ottosson, 2020) ───────────────────────────────── */

const toLinear = (u) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4);
const toGamma = (u) => (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055);

function linearToOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinear([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const oklchToLinear = ({ l, c, h }) => {
  const r = (h * Math.PI) / 180;
  return oklabToLinear([l, c * Math.cos(r), c * Math.sin(r)]);
};

const inGamut = (rgb, eps = 1e-4) => rgb.every((u) => u >= -eps && u <= 1 + eps);

/** Is this OKLCH colour displayable in sRGB without clipping? */
export function inSRGB(color) {
  return inGamut(oklchToLinear(color));
}

/** Reduce chroma (keeping lightness and hue) until the colour fits sRGB. */
export function fit(color) {
  const l = Math.min(1, Math.max(0, color.l));
  if (inGamut(oklchToLinear({ ...color, l }))) return { ...color, l };
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear({ l, c: mid, h: color.h }))) lo = mid;
    else hi = mid;
  }
  return { l, c: lo, h: color.h };
}

/** The most chroma sRGB can show at this lightness and hue. */
export function maxChroma(l, h) {
  return fit({ l, c: 0.4, h }).c;
}

function toRGB(color) {
  return oklchToLinear(fit(color)).map((u) => Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, u))))));
}

export function toHex(color) {
  return `#${toRGB(color).map((u) => Math.round(u * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** `oklch(62% 0.19 257)` — what to write in CSS. Values are gamut-fitted first. */
export function toCSS(color) {
  const f = fit(color);
  const n = (v, d) => Number(v.toFixed(d));
  return `oklch(${n(f.l * 100, 1)}% ${n(f.c, 3)} ${n(f.c < 0.0005 ? 0 : f.h, 1)})`;
}

/** Accepts `#rgb`, `#rrggbb`, `oklch(L C H)` (L as 0–1 or a percentage), or an { l, c, h } object. */
export function parse(input) {
  if (input && typeof input === 'object') return { l: input.l, c: input.c, h: input.h };
  const text = String(input).trim();
  const ok = text.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/i);
  if (ok) return { l: ok[2] ? Number(ok[1]) / 100 : Number(ok[1]), c: Number(ok[3]), h: Number(ok[4]) };
  let hex = text.replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(hex)) hex = [...hex].map((ch) => ch + ch).join('');
  if (!/^[0-9a-f]{6}$/i.test(hex)) throw new Error(`color.js cannot read "${input}". Use #rrggbb or oklch(L C H).`);
  const rgb = [0, 2, 4].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const [L, a, b] = linearToOklab(rgb);
  const c = Math.hypot(a, b);
  return { l: L, c, h: c < 1e-4 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

/* ── Contrast ──────────────────────────────────────────────────────────── */

// Gamma-encoded sRGB, 0–1. A hex string is read directly, so its contrast is exact.
const srgb8 = (color) => {
  if (typeof color === 'string') {
    let hex = color.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(hex)) hex = [...hex].map((ch) => ch + ch).join('');
    if (/^[0-9a-f]{6}$/i.test(hex)) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  }
  return toRGB(parse(color));
};

/** WCAG 2 relative luminance, 0–1. */
export function luminance(color) {
  const [r, g, b] = srgb8(color).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio, 1–21. Body text needs 4.5, large text and interface parts 3. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * APCA lightness contrast (the 0.0.98G-4g constants), as Lc. Positive: dark text on light.
 * Negative: light text on dark. Unlike the WCAG 2 ratio it knows that polarity matters and
 * that mid-tone pairs read worse than their ratio suggests. Rough guide: |Lc| 90 preferred
 * and 75 minimum for body text, 60 for large text, 45 for headlines and interface parts,
 * 30 for anything meant to be noticed, 15 for the faintest divider.
 * APCA is not part of WCAG 2: use contrast() for conformance and this for judgement.
 */
export function apca(text, background) {
  const y = (color) => {
    const [r, g, b] = srgb8(color).map((u) => u ** 2.4);
    const v = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    return v < 0.022 ? v + (0.022 - v) ** 1.414 : v;
  };
  const yt = y(text);
  const yb = y(background);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}

/**
 * Black or white for a label on this background. If only one reaches 4.5:1 it wins, because
 * that is the conformance line. If both do (or neither), the one with more perceptual
 * contrast wins. On mid-tone fills the two measures can disagree: white often looks better
 * on a saturated blue or red than its ratio says. When that matters, change the fill's
 * lightness until the label you want passes, instead of shipping a label that fails.
 */
export function onColor(background, { dark = '#000000', light = '#ffffff', ratio = 4.5 } = {}) {
  const lightOK = contrast(light, background) >= ratio;
  const darkOK = contrast(dark, background) >= ratio;
  if (lightOK !== darkOK) return lightOK ? light : dark;
  return Math.abs(apca(light, background)) >= Math.abs(apca(dark, background)) ? light : dark;
}

/** Move a colour's lightness, away from the background, until it reaches the ratio. Hue is kept. */
export function ensureContrast(color, background, ratio = 4.5) {
  let c = parse(color);
  const darker = luminance(background) > 0.18;
  for (let i = 0; i < 200 && contrast(c, background) < ratio; i++) {
    c = { ...c, l: c.l + (darker ? -0.005 : 0.005) };
    if (c.l <= 0 || c.l >= 1) break;
  }
  return fit(c);
}

/* ── Harmony ───────────────────────────────────────────────────────────── */

const SCHEMES = {
  monochrome: [0],
  analogous: [-30, 0, 30],
  complementary: [0, 180],
  'split-complementary': [0, 150, 210],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180, 270],
};

/** Hues for a scheme, in OKLCH degrees. The first is always the one you passed in. */
export function harmony(hue, scheme = 'complementary') {
  const offsets = SCHEMES[scheme];
  if (!offsets) throw new Error(`Unknown scheme "${scheme}". One of: ${Object.keys(SCHEMES).join(', ')}.`);
  const sorted = [0, ...offsets.filter((o) => o !== 0)];
  return sorted.map((o) => (((hue + o) % 360) + 360) % 360);
}

/* ── Scales ────────────────────────────────────────────────────────────── */

/**
 * What each of the twelve steps is for. A component picks a step by its job,
 * so any hue dropped into the same scale gives the same hierarchy.
 */
export const STEP_ROLES = Object.freeze([
  'page background',
  'subtle background (stripes, sidebars, code)',
  'control background at rest',
  'control background, hovered',
  'control background, pressed or selected',
  'subtle border and separators',
  'border of a control',
  'strong border, focus ring',
  'solid fill: the colour itself',
  'solid fill, hovered',
  'coloured text, readable on steps 1–2',
  'high-contrast text',
]);

const LIGHTNESS = {
  light: [0.992, 0.978, 0.951, 0.925, 0.897, 0.866, 0.823, 0.74, null, null, 0.52, 0.27],
  dark: [0.178, 0.205, 0.245, 0.278, 0.31, 0.348, 0.405, 0.5, null, null, 0.78, 0.93],
};
// How much of the peak chroma each step carries. Backgrounds whisper; the solid speaks.
const CHROMA = {
  light: [0.03, 0.07, 0.16, 0.24, 0.32, 0.4, 0.5, 0.64, 1, 1, 0.95, 0.5],
  dark: [0.1, 0.16, 0.3, 0.4, 0.48, 0.54, 0.6, 0.7, 1, 1, 0.8, 0.3],
};

/**
 * Twelve steps for one hue, for light and dark appearances.
 *   hue      OKLCH hue, degrees
 *   chroma   peak chroma (the solid step). 0.01 gives a tinted neutral, 0.12–0.2 a brand colour
 *   solid    lightness of the solid step. Default 0.6 light / 0.66 dark, a level at which most hues
 *            can carry real chroma. Dark mode's solid is lighter and a little less saturated,
 *            because saturated colour on a dark ground appears to glow.
 * Step 11 is adjusted until it reaches 4.5:1 on step 2, and step 12 until it reaches 7:1.
 */
export function scale({ hue = 257, chroma = 0.16, solid } = {}) {
  const build = (mode) => {
    const solidL = solid?.[mode] ?? (mode === 'light' ? 0.6 : 0.66);
    const peak = mode === 'dark' ? chroma * 0.9 : chroma;
    const steps = LIGHTNESS[mode].map((l, i) => {
      if (i === 8) return fit({ l: solidL, c: peak, h: hue });
      if (i === 9) return fit({ l: solidL + (mode === 'light' ? -0.035 : 0.04), c: peak, h: hue });
      // A tinted neutral (chroma 0.03 or less) carries its whisper of hue evenly through every step.
      return fit({ l, c: chroma <= 0.03 ? peak : peak * CHROMA[mode][i], h: hue });
    });
    steps[10] = ensureContrast(steps[10], steps[1], 4.5);
    steps[11] = ensureContrast(steps[11], steps[1], 7);
    return steps;
  };
  return { light: build('light'), dark: build('dark') };
}

/**
 * A whole palette from one colour: a neutral scale faintly tinted with the accent's hue
 * (a pure grey beside a colour reads as slightly the opposite colour), the accent scale
 * with the solid step set to the colour you gave, and the checks that matter.
 */
export function palette({ accent = '#3b6ff5', neutralChroma = 0.012, status = true } = {}) {
  const a = parse(accent);
  const neutral = scale({ hue: a.h, chroma: Math.min(neutralChroma, a.c) });
  const accentScale = scale({
    hue: a.h,
    chroma: a.c,
    // The solid step is the brand colour in both appearances, kept inside a band where it can
    // hold a label. Everything around it is what changes between light and dark.
    solid: { light: a.l, dark: Math.min(0.8, Math.max(a.l, 0.55)) },
  });
  const scales = { neutral, accent: accentScale };
  if (status) {
    // Status hues differ in lightness as well as hue, so red and green stay apart without colour
    // vision: danger darkest, warning lightest. Chroma stays near the accent's, so none shouts louder.
    const c = Math.max(0.12, Math.min(0.18, a.c));
    scales.success = scale({ hue: 150, chroma: Math.min(c, 0.15), solid: { light: 0.63, dark: 0.71 } });
    scales.warning = scale({ hue: 80, chroma: Math.min(c, 0.16), solid: { light: 0.82, dark: 0.88 } });
    scales.danger = scale({ hue: 27, chroma: c, solid: { light: 0.5, dark: 0.57 } });
  }
  const checks = [];
  for (const mode of ['light', 'dark']) {
    const n = neutral[mode];
    const ac = accentScale[mode];
    const on = onColor(ac[8]);
    const add = (what, fg, bg, need, advice) => {
      const ratio = contrast(fg, bg);
      const check = { mode, what, ratio: Number(ratio.toFixed(2)), lc: Math.round(apca(fg, bg)), need, pass: ratio >= need };
      if (advice) check.advice = advice; // a miss here is a design note, not a failure
      checks.push(check);
    };
    add('text (neutral 12) on page (neutral 1)', n[11], n[0], 7);
    add('secondary text (neutral 11) on subtle background (neutral 2)', n[10], n[1], 4.5);
    add('accent text (accent 11) on page (neutral 1)', ac[10], n[0], 4.5);
    add(`${on === '#ffffff' ? 'white' : 'black'} label on solid accent (accent 9)`, on, ac[8], 4.5);
    add('solid accent (accent 9) against page, as a shape', ac[8], n[0], 3,
      'A light accent (yellow, lime, sky) cannot stand out from a light page by itself: give it a border from step 7 or 8, or keep it for dark surfaces.');
    add('control border (neutral 7) against page', n[6], n[0], 1.3,
      'Decorative edge. A control identified only by its border needs 3:1: use step 8.');
  }
  return { scales, checks, onAccent: { light: onColor(accentScale.light[8]), dark: onColor(accentScale.dark[8]) } };
}

/** The palette as custom properties using light-dark(), ready to paste into :root. */
export function paletteToCSS(result, { prefix = 'sn' } = {}) {
  const lines = [':root {', '  color-scheme: light dark;'];
  for (const [name, s] of Object.entries(result.scales)) {
    lines.push(`  /* ${name} */`);
    s.light.forEach((step, i) => {
      lines.push(`  --${prefix}-${name}-${i + 1}: light-dark(${toCSS(step)}, ${toCSS(s.dark[i])}); /* ${STEP_ROLES[i]} */`);
    });
  }
  lines.push(`  --${prefix}-on-accent: light-dark(${result.onAccent.light}, ${result.onAccent.dark});`, '}');
  return lines.join('\n');
}

/* ── Difference, colour vision and mixing ──────────────────────────────── */

const toLab = (color) => {
  const { l, c, h } = parse(color);
  const r = (h * Math.PI) / 180;
  return [l, c * Math.cos(r), c * Math.sin(r)];
};
const fromLab = ([l, a, b]) => {
  const c = Math.hypot(a, b);
  return { l, c, h: c < 1e-4 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
};

/**
 * How different two colours look: straight-line distance in OKLab, times 100. About 2 is just
 * noticeable side by side; under 10 two chart series are easy to confuse; 20 and over is clearly
 * another colour.
 */
export function difference(a, b) {
  const [x, y] = [toLab(a), toLab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100;
}

// Machado, Oliveira & Fernandes 2009, full severity, applied to linear sRGB.
const VISION = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};

/** The colour as seen with a full colour-vision deficiency: 'protan', 'deutan', 'tritan', or 'grey' for none at all. */
export function simulate(color, type = 'deutan') {
  if (type === 'grey') return { l: parse(color).l, c: 0, h: 0 };
  const m = VISION[type];
  if (!m) throw new Error(`Unknown vision type "${type}". One of: ${Object.keys(VISION).join(', ')}, grey.`);
  const [r, g, b] = srgb8(color).map(toLinear);
  const out = [0, 3, 6].map((i) => Math.min(1, Math.max(0, m[i] * r + m[i + 1] * g + m[i + 2] * b)));
  return fromLab(linearToOklab(out));
}

/** The smallest difference between two colours across normal, protan, deutan and tritan vision. */
export function worstDifference(a, b) {
  return Math.min(difference(a, b), ...Object.keys(VISION).map((v) => difference(simulate(a, v), simulate(b, v))));
}

/** Mix two colours in OKLab. `t` 0 gives the first, 1 the second. */
export function mix(a, b, t = 0.5) {
  const [x, y] = [toLab(a), toLab(b)];
  return fit(fromLab(x.map((v, i) => v + (y[i] - v) * t)));
}

/**
 * A gradient that stays colourful in the middle. Two saturated colours far apart in hue go grey
 * halfway when mixed as RGB; walking round the hue circle in OKLCH does not.
 *   steps   how many stops (default 7)
 *   path    'shorter' (default) or 'longer' way round the hue circle
 *   via     an optional colour to pass through halfway
 * Returns { stops, css, muddy }: hex stops, a CSS gradient with a fallback in hex, and how much
 * chroma a plain RGB mix would lose at its worst point (0 to 1; over 0.4 looks grey).
 */
export function gradient(from, to, { steps = 7, path = 'shorter', via } = {}) {
  if (!(Number.isInteger(steps) && steps >= 2 && steps <= 64)) throw new Error('gradient steps must be a whole number from 2 to 64.');
  const walk = (a, b, t) => {
    const [p, q] = [parse(a), parse(b)];
    const hp = p.c < 0.02 ? q.h : p.h;
    const hq = q.c < 0.02 ? hp : q.h;
    let d = ((hq - hp + 540) % 360) - 180;
    if (path === 'longer') d = d > 0 ? d - 360 : d + 360;
    return fit({ l: p.l + (q.l - p.l) * t, c: p.c + (q.c - p.c) * t, h: (hp + d * t + 720) % 360 });
  };
  const at = (t) => (via ? (t < 0.5 ? walk(from, via, t * 2) : walk(via, to, t * 2 - 1)) : walk(from, to, t));
  const stops = Array.from({ length: steps }, (_, i) => toHex(at(i / (steps - 1))));
  const [a, b] = [srgb8(from), srgb8(to)];
  let muddy = 0;
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    const plain = parse(`#${a.map((v, k) => Math.round((v + (b[k] - v) * t) * 255).toString(16).padStart(2, '0')).join('')}`).c;
    const wanted = parse(from).c + (parse(to).c - parse(from).c) * t;
    if (wanted > 0.03) muddy = Math.max(muddy, 1 - plain / wanted);
  }
  const mid = via ? `, ${toCSS(parse(via))}` : '';
  const hue = path === 'longer' ? ' longer hue' : '';
  return {
    stops,
    muddy: Number(Math.max(0, muddy).toFixed(2)),
    css: `background: linear-gradient(90deg, ${stops.join(', ')});\nbackground: linear-gradient(90deg in oklch${hue}, ${toCSS(parse(from))}${mid}, ${toCSS(parse(to))});`,
  };
}
