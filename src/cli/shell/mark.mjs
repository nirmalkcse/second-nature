/**
 * second-nature · src/cli/shell/mark.mjs
 *
 * The workspace's mark, drawn from geometry rather than stored as art: a continuous-corner tile
 * (a superellipse, exponent 4) with a damped spring curve cut through it in negative space, the
 * library's two signatures. Pixels are drawn two to a character cell with half blocks (▀ ▄), and
 * coloured with a quiet OKLCH gradient from the accent's lighter step at the top to the accent
 * itself at the bottom.
 */
import { fit as fitColour, toHex } from '../../../skills/second-nature/assets/color.js';
import { springAt, springFromBounce } from '../../../skills/second-nature/assets/physics.js';

const W = 16, H = 10;

/** The mark as a grid of booleans, H rows of W pixels. */
export function markPixels() {
  const grid = Array.from({ length: H }, () => Array(W).fill(false));
  const a = W / 2, b = H / 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x + 0.5 - a) / a, dy = (y + 0.5 - b) / b;
      grid[y][x] = dx ** 4 + dy ** 4 <= 1;
    }
  }
  // A spring with a little bounce, sampled across the tile: it rises, overshoots and settles.
  const spring = springFromBounce(0.5, 0.35);
  for (let x = 2; x < W - 2; x++) {
    const t = ((x - 2) / (W - 5)) * 0.62;
    const v = springAt(t, { spring }).value; // 0 → about 1.1 → 1
    const y = Math.round(H - 3 - v * (H - 6));
    if (grid[y]?.[x]) grid[y][x] = false;
  }
  return grid;
}

/** Colour for a pixel row: a gradient in OKLCH from a lighter tint down to the accent. */
export function rowColour(y, { hue = 18, top = 0.7, bottom = 0.52, chroma = 0.19 } = {}) {
  const t = y / (H - 1);
  return toHex(fitColour({ l: top + (bottom - top) * t, c: chroma, h: hue + 8 * (1 - t) }));
}

/**
 * The mark as terminal lines (H / 2 rows, W columns). `p` is a painter from term.mjs; without colour
 * it draws in plain half blocks, so the shape survives.
 */
export function markLines(p, options) {
  const g = markPixels();
  const lines = [];
  for (let r = 0; r < H; r += 2) {
    let line = '';
    for (let x = 0; x < W; x++) {
      const top = g[r][x], bottom = g[r + 1]?.[x];
      if (!top && !bottom) { line += ' '; continue; }
      if (!p.depth) { line += top && bottom ? '█' : top ? '▀' : '▄'; continue; }
      if (top && bottom) line += p.bg(rowColour(r + 1, options), p.fg(rowColour(r, options), '▀'));
      else if (top) line += p.fg(rowColour(r, options), '▀');
      else line += p.fg(rowColour(r + 1, options), '▄');
    }
    lines.push(line);
  }
  return lines;
}

export const MARK_WIDTH = W;
