/**
 * second-nature · improve/values.mjs
 *
 * CSS values as data: colours in any common notation (read, measured, written back in the
 * notation they came in), lengths, and the contrast repair. Pure, so it runs in a browser too.
 *
 *   readColor('#999')                  → { hex: '#999999', alpha: 1, format: 'hex3', upper: false }
 *   writeColor('#767676', like)        → '#767676', 'rgb(118 118 118)', 'hsl(0 0% 46%)' … in like's notation
 *   repairContrast(fg, bg, 4.5)        → { which: 'text' | 'background', value, ratio } or null
 *   readLength('15px')                 → { n: 15, unit: 'px' }
 */
import { contrast, ensureContrast, parse, toHex, toCSS } from '../../assets/color.js';

/** The named colours that turn up in real stylesheets. A name not listed is left alone, never guessed. */
export const NAMED = Object.freeze({
  black: '#000000', white: '#ffffff', gray: '#808080', grey: '#808080', silver: '#c0c0c0',
  lightgray: '#d3d3d3', lightgrey: '#d3d3d3', darkgray: '#a9a9a9', darkgrey: '#a9a9a9', dimgray: '#696969', dimgrey: '#696969',
  gainsboro: '#dcdcdc', whitesmoke: '#f5f5f5', slategray: '#708090', slategrey: '#708090', lightslategray: '#778899',
  lightslategrey: '#778899', darkslategray: '#2f4f4f', darkslategrey: '#2f4f4f',
  red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00', orange: '#ffa500', purple: '#800080',
  navy: '#000080', teal: '#008080', maroon: '#800000', olive: '#808000', lime: '#00ff00', aqua: '#00ffff', cyan: '#00ffff',
  fuchsia: '#ff00ff', magenta: '#ff00ff', crimson: '#dc143c', tomato: '#ff6347', coral: '#ff7f50', orangered: '#ff4500',
  gold: '#ffd700', pink: '#ffc0cb', hotpink: '#ff69b4', deeppink: '#ff1493', indigo: '#4b0082', violet: '#ee82ee',
  rebeccapurple: '#663399', blueviolet: '#8a2be2', mediumpurple: '#9370db', steelblue: '#4682b4', royalblue: '#4169e1',
  dodgerblue: '#1e90ff', skyblue: '#87ceeb', lightblue: '#add8e6', darkblue: '#00008b', darkgreen: '#006400', darkred: '#8b0000',
  firebrick: '#b22222', seagreen: '#2e8b57', forestgreen: '#228b22', beige: '#f5f5dc', ivory: '#fffff0', snow: '#fffafa',
  linen: '#faf0e6', aliceblue: '#f0f8ff', ghostwhite: '#f8f8ff', honeydew: '#f0fff0', mintcream: '#f5fffa', azure: '#f0ffff',
});

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const hex2 = (v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0');
const num = (s) => Number(String(s).trim());

/** A channel or alpha written as a number or a percentage. */
function unit(text, scale) {
  const t = String(text).trim();
  if (/^-?\d*\.?\d+%$/.test(t)) return Number(t.slice(0, -1)) / 100;
  if (/^-?\d*\.?\d+$/.test(t)) return Number(t) / scale;
  return NaN;
}

/** Split the arguments of a colour function: commas, or spaces with an optional "/ alpha". */
function args(inner) {
  const commas = inner.includes(',');
  let parts = commas ? inner.split(',') : inner.replace('/', ' / ').trim().split(/\s+/);
  let alpha = null;
  if (!commas) {
    const slash = parts.indexOf('/');
    if (slash !== -1) { alpha = parts[slash + 1]; parts = parts.slice(0, slash); }
  } else if (parts.length === 4) {
    alpha = parts[3];
    parts = parts.slice(0, 3);
  }
  return { parts: parts.map((p) => p.trim()), alpha, commas };
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

function rgbToHsl([r, g, b]) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

/**
 * Read one colour. Returns null for anything that is not a plain colour (var(), light-dark(),
 * color-mix(), currentColor, gradients, a name not in NAMED): those are left alone.
 * @param {string} text
 * @returns {{ hex: string, alpha: number, format: string, upper: boolean, commas?: boolean, fn?: string, alphaText?: string|null } | null}
 */
export function readColor(text) {
  const t = String(text).trim();
  let m = t.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (m) {
    let h = m[1];
    const upper = /[A-F]/.test(h) && !/[a-f]/.test(h);
    const short = h.length <= 4;
    if (short) h = [...h].map((c) => c + c).join('');
    const alpha = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
    return { hex: `#${h.slice(0, 6).toLowerCase()}`, alpha, format: short ? 'hex3' : 'hex', upper };
  }
  m = t.match(/^(rgba?)\(\s*([^)]*)\)$/i);
  if (m) {
    const { parts, alpha, commas } = args(m[2]);
    if (parts.length !== 3) return null;
    const rgb = parts.map((p) => unit(p, 255));
    const a = alpha === null ? 1 : unit(alpha, 1);
    if (rgb.some(Number.isNaN) || Number.isNaN(a)) return null;
    return { hex: `#${rgb.map(hex2).join('')}`, alpha: a, format: 'rgb', upper: false, commas, fn: m[1], alphaText: alpha && alpha.trim() };
  }
  m = t.match(/^(hsla?)\(\s*([^)]*)\)$/i);
  if (m) {
    const { parts, alpha, commas } = args(m[2]);
    if (parts.length !== 3) return null;
    const h = num(parts[0].replace(/deg$/, ''));
    const s = unit(parts[1].endsWith('%') ? parts[1] : `${parts[1]}%`, 1);
    const l = unit(parts[2].endsWith('%') ? parts[2] : `${parts[2]}%`, 1);
    const a = alpha === null ? 1 : unit(alpha, 1);
    if ([h, s, l, a].some(Number.isNaN)) return null;
    return { hex: `#${hslToRgb(((h % 360) + 360) % 360, s, l).map(hex2).join('')}`, alpha: a, format: 'hsl', upper: false, commas, fn: m[1], alphaText: alpha && alpha.trim() };
  }
  m = t.match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?))?\s*\)$/i);
  if (m) {
    const a = m[4] === undefined ? 1 : unit(m[4], 1);
    try {
      return { hex: toHex(parse(`oklch(${m[1]} ${m[2]} ${m[3]})`)), alpha: a, format: 'oklch', upper: false, alphaText: m[4] ?? null };
    } catch {
      return null;
    }
  }
  const named = NAMED[t.toLowerCase()];
  if (named) return { hex: named, alpha: 1, format: 'named', upper: false };
  return null;
}

/** Find the colours inside a value (a shorthand such as `background: #fff url(x)` or `border: 1px solid #ddd`). */
export function colorsIn(value) {
  const out = [];
  const re = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\([^()]*\)|\b[a-z]+\b/gi;
  for (const m of String(value).matchAll(re)) {
    const c = readColor(m[0]);
    if (c) out.push({ ...c, index: m.index, text: m[0] });
  }
  return out;
}

/**
 * Write a colour (given as #rrggbb, or as an OKLCH object for exactness) in the notation of `like`.
 * @param {string} hex
 * @param {ReturnType<typeof readColor>} like
 * @param {{ l: number, c: number, h: number }} [oklch]
 */
export function writeColor(hex, like, oklch) {
  const h = hex.toLowerCase();
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  switch (like?.format) {
    case 'rgb': {
      const sep = like.commas ? ', ' : ' ';
      const alpha = like.alphaText ? (like.commas ? `, ${like.alphaText}` : ` / ${like.alphaText}`) : '';
      return `${like.fn}(${[r, g, b].join(sep)}${alpha})`;
    }
    case 'hsl': {
      const [hh, s, l] = rgbToHsl([r / 255, g / 255, b / 255]);
      const parts = [`${Math.round(hh)}`, `${(s * 100).toFixed(1).replace(/\.0$/, '')}%`, `${(l * 100).toFixed(1).replace(/\.0$/, '')}%`];
      const sep = like.commas ? ', ' : ' ';
      const alpha = like.alphaText ? (like.commas ? `, ${like.alphaText}` : ` / ${like.alphaText}`) : '';
      return `${like.fn}(${parts.join(sep)}${alpha})`;
    }
    case 'oklch': {
      const css = toCSS(oklch ?? parse(h));
      return like.alphaText ? css.replace(/\)$/, ` / ${like.alphaText})`) : css;
    }
    default:
      return like?.upper ? h.toUpperCase() : h;
  }
}

/**
 * Bring a text/background pair up to a contrast ratio by moving lightness in OKLCH (hue kept), using
 * color.js ensureContrast. Tries moving the text, then the background, and keeps whichever needs the
 * smaller lightness change (text wins ties: changing a surface affects everything on it).
 * The result is checked after rounding to the written notation, so it really reaches the ratio.
 * @param {ReturnType<typeof readColor>} fg
 * @param {ReturnType<typeof readColor>} bg
 * @param {number} ratio
 * @param {{ textOnly?: boolean, backgroundOnly?: boolean }} [options]
 * @returns {{ which: 'text'|'background', value: string, hex: string, ratio: number } | null}
 */
export function repairContrast(fg, bg, ratio, { textOnly = false, backgroundOnly = false } = {}) {
  const tries = [];
  if (!backgroundOnly) tries.push(['text', fg, bg]);
  if (!textOnly) tries.push(['background', bg, fg]);
  const found = [];
  for (const [which, move, against] of tries) {
    const start = parse(move.hex);
    for (let k = 0; k < 24; k++) {
      const target = ratio + 0.02 + k * 0.05;
      const moved = ensureContrast(move.hex, against.hex, target);
      const value = writeColor(toHex(moved), move, moved);
      const written = readColor(value);
      if (!written) break;
      const r = which === 'text' ? contrast(written.hex, against.hex) : contrast(against.hex, written.hex);
      if (r >= ratio) {
        found.push({ which, value, hex: written.hex, ratio: r, dl: Math.abs(moved.l - start.l) });
        break;
      }
      if (moved.l <= 0.001 || moved.l >= 0.999) break;
    }
  }
  let text = found.find((f) => f.which === 'text');
  const back = found.find((f) => f.which === 'background');
  // A white or black label on a fill that would have to change a lot (white on amber): the usual
  // answer is the other label colour, which keeps the fill exactly as the brand chose it.
  const neutral = parse(fg.hex).c < 0.02 && (fg.hex === '#ffffff' || fg.hex === '#000000');
  if (!backgroundOnly && neutral && (!back || back.dl > 0.1)) {
    const flip = fg.hex === '#ffffff' ? '#000000' : '#ffffff';
    const r = contrast(flip, bg.hex);
    if (r >= ratio) text = { which: 'text', value: writeColor(flip, fg), hex: flip, ratio: r, dl: 0, flipped: true };
  }
  const pick = text && (!back || text.dl <= back.dl + 0.02) ? text : back;
  if (!pick) return null;
  const { dl, ...best } = pick;
  return best;
}

/** `15px` → { n: 15, unit: 'px' }; `0` → { n: 0, unit: '' }. Anything else → null. */
export function readLength(text) {
  const m = String(text).trim().match(/^(-?\d*\.?\d+)(px|rem|em|%|ch|pt)?$/i);
  return m ? { n: Number(m[1]), unit: (m[2] || '').toLowerCase() } : null;
}

/** A font size in px if it can be known statically (px, pt, rem/em at the 16px default). */
export function fontPx(value) {
  const named = { 'xx-small': 9, 'x-small': 10, small: 13, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32 };
  const v = String(value).trim().toLowerCase();
  if (named[v]) return named[v];
  const len = readLength(v);
  if (!len) return null;
  if (len.unit === 'px') return len.n;
  if (len.unit === 'pt') return (len.n * 4) / 3;
  if (len.unit === 'rem' || len.unit === 'em') return len.n * 16;
  return null;
}

export { contrast };
