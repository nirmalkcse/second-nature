/**
 * second-nature · src/cli/shell/mark.mjs
 *
 * The workspace's mark, the Seedling: a glossy gold fruit with a lime sprout, beside the name set in
 * a 5 × 7 pixel face. What is planted and tended becomes second nature.
 *
 * It is drawn from geometry rather than stored as art: a lit sphere (diffuse light from the upper
 * left, a rim light, a specular highlight), two leaves with a midrib on a curved stem, and a soft
 * shadow beneath. Each pixel is sampled 4 × 4 and averaged, so edges are smooth. Pixels go two to a
 * character cell with half blocks (▀ ▄): the top pixel is the foreground, the bottom the background.
 *
 * Two sizes: the banner (fruit and name, BANNER_WIDTH × 11 cells) and the compact mark (the fruit
 * alone, MARK_WIDTH × 6 cells) for terminals too narrow for the banner.
 */

const LIGHT = [-0.55, -0.6, 0.58];
const FRUIT_HUE = 80; // gold
const LEAF = { hue: 125, chroma: 0.18 }; // lime
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);

/** OKLCH to sRGB (0 to 255), clipped per channel: the same conversion the mark was chosen in. */
export function oklch(l, c, h) {
  const hr = (h * Math.PI) / 180, a = c * Math.cos(hr), b = c * Math.sin(hr);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  return lin.map((v) => { v = Math.max(0, Math.min(1, v)); return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); });
}

const hex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;

/** The accent for text drawn with the mark: the fruit's gold, darker on a light terminal for contrast. */
export function accentHex(theme = 'dark') {
  return hex(theme === 'light' ? oklch(0.56, 0.12, 70) : oklch(0.82, 0.15, FRUIT_HUE));
}

/* ── The fruit and sprout, in scene units (the fruit is centred at 11, 13 with radius 6.8) ── */

function sphere(px, py, cx, cy, R, h) {
  const dx = (px - cx) / R, dy = (py - cy) / R, r2 = dx * dx + dy * dy;
  if (r2 > 1) return null;
  const nz = Math.sqrt(1 - r2);
  const diffuse = Math.max(0, dx * LIGHT[0] + dy * LIGHT[1] + nz * LIGHT[2]);
  const rim = Math.pow(1 - nz, 2.2);
  let c = oklch(lerp(0.36, 0.86, diffuse), lerp(0.15, 0.19, 1 - diffuse), h - (1 - diffuse) * 6);
  c = mix(c, oklch(0.8, 0.09, h + 15), rim * 0.6);
  let spec = Math.max(0, 1 - Math.hypot(-0.5 - dx, -0.55 - dy) * 3.2);
  spec *= spec;
  return c.map((v) => Math.min(255, v + spec * 210));
}

const LEAF_TONES = (() => {
  const { hue: g, chroma: c } = LEAF;
  return { light: oklch(0.76, c, g), dark: oklch(0.6, c * 0.95, g + 8), rib: oklch(0.5, c * 0.8, g + 4), tip: oklch(0.86, c * 0.8, g - 10), stem: oklch(0.58, c * 0.85, g + 6) };
})();

/** A leaf from its base (ox, oy) along angle a: pointed, with a darker midrib and a lit side. */
function leaf(px, py, ox, oy, a, len, wid) {
  const dx = px - ox, dy = py - oy, ca = Math.cos(a), sa = Math.sin(a);
  const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
  if (u < 0 || u > len) return null;
  const t = u / len, w = wid * Math.pow(Math.sin(Math.PI * t), 0.7) * (1 - 0.3 * t);
  if (Math.abs(v) > w) return null;
  if (Math.abs(v) < 0.17 && t > 0.08 && t < 0.8) return LEAF_TONES.rib;
  return mix(v < 0 ? LEAF_TONES.light : LEAF_TONES.dark, LEAF_TONES.tip, t * 0.35);
}

function sprout(px, py) {
  const c = leaf(px, py, 11.7, 3.6, -0.55, 4.4, 1.4) || leaf(px, py, 11.5, 4, -2.55, 5, 1.6);
  if (c) return c;
  if (py <= 6.6 && py >= 3.2) {
    const t = (6.6 - py) / 3.4, x = 11 + 0.6 * t - 0.3 * Math.sin(Math.PI * t);
    if (Math.abs(px - x) < 0.42) return LEAF_TONES.stem;
  }
  return null;
}

/**
 * The scene at a point: a colour and how opaque it is, or null where the terminal shows through.
 * Exported as seedlingAt for tools/build-brand.mjs, which draws the logo files from the same geometry.
 */
export function seedlingAt(px, py) {
  const c = sprout(px, py) || sphere(px, py, 11, 13, 6.8, FRUIT_HUE);
  if (c) return [c, 1];
  const k = 1 - ((px - 11) / 6) ** 2 - (py - 20.7) ** 2; // the shadow beneath
  return k > 0 ? [[0, 0, 0], 0.55 * k] : null;
}

/* ── The name, in a 5 × 7 pixel face ── */

const FACE = {
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
};

/** Pixels of a word set in the face from (x, y): six-pixel advance, three-pixel word space. */
export function wordPixels(text = 'SECOND NATURE', x0 = 0, y0 = 0) {
  const on = new Set();
  let x = x0;
  for (const ch of text) {
    if (ch === ' ') { x += 3; continue; }
    FACE[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') on.add(`${x + i},${y0 + j}`); }));
    x += 6;
  }
  return on;
}

/* ── Rasterising ── */

const BG = { dark: [16, 16, 16], light: [250, 250, 250] };
const TX = 19, TY = 9; // where the name starts in the banner

/** Banner size in pixels: the fruit, a gap, the name and its shadow. Two pixel rows per cell row. */
export const BANNER = { width: 94, height: 22 };
export const BANNER_WIDTH = BANNER.width;
/** The compact mark (the fruit alone) at a coarser scale. */
const COMPACT = { scale: 0.55, width: 9, height: 12 };
export const MARK_WIDTH = COMPACT.width;

/**
 * Sample the scene into a grid of colours (null where the terminal shows through). `scale` maps
 * pixels to scene units; edge pixels are blended toward the terminal's likely background, and those
 * less than a third covered are left empty, so the fruit sits cleanly on light or dark terminals.
 */
function raster({ width, height, scale = 1, theme = 'dark', limit = width }) {
  const bg = BG[theme] ?? BG.dark, n = 4;
  return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => {
    if (x >= limit) return null;
    const sum = [0, 0, 0];
    let cover = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const s = seedlingAt((x + (i + 0.5) / n) / scale + 3, (y + (j + 0.5) / n) / scale + 0.5);
      if (!s) continue;
      const [c, a] = s;
      const painted = mix(bg, c, a);
      sum[0] += painted[0]; sum[1] += painted[1]; sum[2] += painted[2];
      cover += 1;
    }
    const f = cover / (n * n);
    if (f < 0.34) return null;
    const avg = sum.map((v) => v / cover);
    if (avg.every((v, i) => Math.abs(v - bg[i]) < 6)) return null; // a shadow too faint to see
    return mix(bg, avg, Math.min(1, f * 1.15));
  }));
}

/** The banner as a grid of [r, g, b] or null, BANNER.height rows of BANNER.width. */
export function bannerPixels({ theme = 'dark' } = {}) {
  const grid = raster({ width: BANNER.width, height: BANNER.height, theme, limit: TX - 2 });
  const ink = theme === 'light' ? oklch(0.28, 0, 0) : oklch(0.93, 0, 0);
  const shade = theme === 'light' ? oklch(0.84, 0, 0) : oklch(0.3, 0, 0);
  const on = wordPixels('SECOND NATURE', TX, TY);
  for (const key of on) {
    const [x, y] = key.split(',').map(Number);
    if (!on.has(`${x + 1},${y + 1}`) && grid[y + 1]) grid[y + 1][x + 1] = shade;
  }
  for (const key of on) { const [x, y] = key.split(',').map(Number); grid[y][x] = ink; }
  return grid;
}

/** The compact mark as a grid, COMPACT.height rows of COMPACT.width. */
export function markPixels({ theme = 'dark' } = {}) {
  return raster({ width: COMPACT.width, height: COMPACT.height, scale: COMPACT.scale, theme });
}

/**
 * A pixel grid as terminal lines, two pixel rows to a line. `p` is a painter from term.mjs; without
 * colour the silhouette is drawn in plain half blocks, so the shape survives.
 */
export function halfBlocks(p, grid) {
  const lines = [];
  for (let r = 0; r < grid.length; r += 2) {
    let line = '';
    for (let x = 0; x < grid[r].length; x++) {
      const top = grid[r][x], bottom = grid[r + 1]?.[x] ?? null;
      if (!top && !bottom) { line += ' '; continue; }
      if (!p.depth) { line += top && bottom ? '█' : top ? '▀' : '▄'; continue; }
      if (top && bottom) line += p.bg(hex(bottom), p.fg(hex(top), '▀'));
      else if (top) line += p.fg(hex(top), '▀');
      else line += p.fg(hex(bottom), '▄');
    }
    lines.push(line.replace(/ +$/, ''));
  }
  return lines;
}

/** The banner (fruit and name) as BANNER.height / 2 terminal lines. */
export const bannerLines = (p, { theme = 'dark' } = {}) => halfBlocks(p, bannerPixels({ theme }));

/** The compact mark (the fruit alone) as COMPACT.height / 2 terminal lines, each padded to MARK_WIDTH. */
export const markLines = (p, { theme = 'dark' } = {}) => halfBlocks(p, markPixels({ theme })).map((l) => l + ' '.repeat(Math.max(0, MARK_WIDTH - [...l.replace(/\x1b\[[0-9;]*m/g, '')].length)));
