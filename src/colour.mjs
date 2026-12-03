/**
 * second-nature · src/colour.mjs
 *
 * The colour vocabulary of the API, as thin wrappers over assets/color.js that take any colour the
 * asset reads (#rgb, #rrggbb, "oklch(L C H)", { l, c, h }) and return hex strings people can paste.
 * The arithmetic lives in the asset; nothing here re-derives it.
 */
import * as color from '../skills/second-nature/assets/color.js';
import { usageError } from './core.mjs';

const NAMED = { white: '#ffffff', black: '#000000' };

/** Read a colour or throw a usage error that says which forms are accepted. */
export function readColour(input, what = 'colour') {
  const value = typeof input === 'string' && NAMED[input.trim().toLowerCase()] ? NAMED[input.trim().toLowerCase()] : input;
  try {
    const c = color.parse(value);
    if (![c.l, c.c, c.h].every(Number.isFinite)) throw new Error('not a colour');
    return c;
  } catch {
    throw usageError(`Cannot read ${what} "${typeof input === 'object' ? JSON.stringify(input) : input}".`, 'Colours: #rgb, #rrggbb, "oklch(L C H)", white or black.');
  }
}

export const hex = (c) => color.toHex(readColour(c));

// Validate, then pass the caller's own value on: a hex string is measured exactly, without a round trip.
const arg = (input, what) => {
  readColour(input, what);
  return typeof input === 'string' && NAMED[input.trim().toLowerCase()] ? NAMED[input.trim().toLowerCase()] : input;
};

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrast(text, background) {
  return color.contrast(arg(text, 'text colour'), arg(background, 'background colour'));
}

/** APCA lightness contrast Lc, about -108 to 106; sign says light-on-dark (negative) or dark-on-light. */
export function apca(text, background) {
  return color.apca(arg(text, 'text colour'), arg(background, 'background colour'));
}

/** The WCAG 2 level a ratio reaches for text: 'AAA' (7), 'AA' (4.5), 'AA large' (3), or 'fails'. */
export function level(ratio) {
  return ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : 'fails';
}

/**
 * Everything about one pair: ratio, APCA Lc, the level, and which uses it passes.
 * `passes.text` is 4.5:1 (SC 1.4.3), `largeText` and `ui` are 3:1 (SC 1.4.3 and 1.4.11), `aaa` is 7:1.
 */
export function checkContrast(text, background) {
  const t = arg(text, 'text colour');
  const b = arg(background, 'background colour');
  const ratio = color.contrast(t, b);
  const lc = color.apca(t, b);
  return {
    text: color.toHex(color.parse(t)), background: color.toHex(color.parse(b)),
    ratio: Math.round(ratio * 100) / 100, apca: Math.round(lc),
    level: level(ratio),
    passes: { text: ratio >= 4.5, largeText: ratio >= 3, ui: ratio >= 3, aaa: ratio >= 7 },
  };
}

/** Black or white, whichever reads on `background` (or the given pair). */
export function onColor(background, options) {
  return color.onColor(arg(background, 'background colour'), options);
}

/** `colour` moved in lightness only until it reaches `ratio` against `background`. Returns hex. */
export function ensureContrast(colour, background, ratio = 4.5) {
  return color.toHex(color.ensureContrast(readColour(colour), readColour(background, 'background colour'), ratio));
}

export const SCHEMES = ['monochrome', 'analogous', 'complementary', 'split-complementary', 'triadic', 'tetradic'];

/** The colours of a scheme from one colour: same lightness, chroma fitted to each hue. Hex strings. */
export function harmony(colour, scheme = 'complementary') {
  if (!SCHEMES.includes(scheme)) throw usageError(`Unknown scheme "${scheme}".`, `Schemes: ${SCHEMES.join(', ')}.`);
  const base = readColour(colour);
  return color.harmony(base.h, scheme).map((h) => color.toHex(color.fit({ l: base.l, c: Math.min(base.c, color.maxChroma(base.l, h)), h })));
}

const hexScale = (s) => ({ light: s.light.map(color.toHex), dark: s.dark.map(color.toHex) });

/** Twelve steps for a hue, light and dark, as hex. Give a colour, or { hue, chroma }. */
export function scale(input = {}, options = {}) {
  if (typeof input === 'string' || (input && 'l' in input)) {
    const c = readColour(input);
    return hexScale(color.scale({ hue: c.h, chroma: c.c, ...options }));
  }
  return hexScale(color.scale({ ...input, ...options }));
}

/**
 * A whole palette from one accent: neutral, accent and (unless status: false) success, warning and
 * danger scales, each twelve steps for light and dark, as hex; the label colour for the solid accent;
 * the contrast checks; and the palette as CSS custom properties.
 */
export function palette(accent = '#3b6ff5', { neutralChroma = 0.012, status = true, prefix = 'sn' } = {}) {
  const input = typeof accent === 'object' && accent && 'accent' in accent ? accent.accent : accent;
  const base = readColour(input, 'accent');
  if (!(neutralChroma >= 0 && neutralChroma <= 0.1)) throw usageError('neutralChroma must be between 0 and 0.1.');
  const result = color.palette({ accent: base, neutralChroma, status });
  const scales = Object.fromEntries(Object.entries(result.scales).map(([k, s]) => [k, hexScale(s)]));
  return {
    accent: color.toHex(base),
    onAccent: result.onAccent,
    scales,
    checks: result.checks,
    ok: !result.checks.some((c) => !c.pass && !c.advice),
    css: color.paletteToCSS(result, { prefix }),
  };
}

export { color };
