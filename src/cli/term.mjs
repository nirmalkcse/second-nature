/**
 * second-nature · src/cli/term.mjs
 *
 * Terminal output that stays honest about where it is going.
 *
 *   Colour depth   NO_COLOR (any value) turns colour off; FORCE_COLOR=0|1|2|3 forces a depth;
 *                  --no-color / --color win over both. Otherwise colour only on a TTY, true colour
 *                  when COLORTERM says so (or Windows Terminal, iTerm, VS Code), else 256 colours.
 *                  TERM=dumb means none.
 *   Swatches       a block of the real colour with its label in black or white, whichever reads;
 *                  without colour, the hex in brackets, so a pipe still carries the information.
 *   Badges         AAA, AA, AA large, fails: colour plus the word, never colour alone.
 *   Plots          braille cells (2 × 4 dots each), so a curve gets eight times the resolution of
 *                  a character grid; ASCII with SN_ASCII=1 or a terminal that cannot show Unicode.
 *   Tables         aligned by visible width (escape codes are not counted).
 *   Progress       nothing for the first 400 ms; after that a quiet line on stderr, only on a TTY.
 */
import { release as osRelease } from 'node:os';
import { contrast } from '../../skills/second-nature/assets/color.js';

const ESC = '\x1b[';

/** Decide the colour depth: 0 none, 1 basic, 2 256 colours, 3 true colour. */
export function colorDepth({ flag, env = process.env, stream = process.stdout } = {}) {
  if (flag === false) return 0;
  if ('NO_COLOR' in env && env.NO_COLOR !== '' && flag !== true) return 0;
  if (env.FORCE_COLOR !== undefined && env.FORCE_COLOR !== '') {
    const n = env.FORCE_COLOR === 'true' ? 1 : env.FORCE_COLOR === 'false' ? 0 : Number(env.FORCE_COLOR);
    if (Number.isFinite(n)) return Math.max(0, Math.min(3, n));
  }
  if (flag !== true && (!stream.isTTY || env.TERM === 'dumb')) return 0;
  if (/^(truecolor|24bit)$/i.test(env.COLORTERM || '') || env.WT_SESSION || env.TERM_PROGRAM === 'iTerm.app' || env.TERM_PROGRAM === 'vscode' || /-direct$/.test(env.TERM || '')) return 3;
  if (/256/.test(env.TERM || '') || process.platform === 'win32') return 3; // Windows 10+ consoles render 24-bit
  return 2;
}

/**
 * Whether the terminal can show braille, box-drawing and block characters. On Windows: a terminal
 * that says what it is (Windows Terminal, VS Code, ConEmu, JetBrains), or Windows 11 (build 22000
 * or later), which opens console programs in Windows Terminal by default. When it hands over a
 * program started outside it (the Run box, Start, Explorer), WT_SESSION is not set, so the build is
 * the only sign. SN_UNICODE=1 forces Unicode; SN_ASCII=1 forces ASCII, for the old console host.
 */
export function unicodeOK(env = process.env, { platform = process.platform, release = osRelease() } = {}) {
  if (env.SN_ASCII === '1') return false;
  if (env.SN_UNICODE === '1') return true;
  if (platform !== 'win32') return env.TERM !== 'linux';
  if (env.WT_SESSION || env.TERM_PROGRAM || env.ConEmuTask || env.TERMINAL_EMULATOR) return true;
  return Number(String(release).split('.')[2]) >= 22000;
}

const strip = (s) => String(s).replace(/\x1b\[[0-9;]*m/g, '');
/** Visible width of a string: escape codes removed, wide characters not special-cased. */
export const width = (s) => [...strip(s)].length;
export const pad = (s, n, align = 'left') => {
  const gap = Math.max(0, n - width(s));
  return align === 'right' ? ' '.repeat(gap) + s : s + ' '.repeat(gap);
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}
function to256([r, g, b]) {
  if (r === g && g === b) return r < 8 ? 16 : r > 248 ? 231 : Math.round(((r - 8) / 247) * 24) + 232;
  const q = (v) => Math.round((v / 255) * 5);
  return 16 + 36 * q(r) + 6 * q(g) + q(b);
}

/** A painter bound to one colour depth. */
export function painter(depth) {
  const sgr = (open, close) => (s) => (depth ? `${ESC}${open}m${s}${ESC}${close}m` : String(s));
  const rgb = (hex, bg) => {
    if (!depth) return '';
    const c = hexToRgb(hex);
    if (depth >= 3) return `${ESC}${bg ? 48 : 38};2;${c.join(';')}m`;
    return `${ESC}${bg ? 48 : 38};5;${to256(c)}m`;
  };
  const p = {
    depth,
    bold: sgr(1, 22),
    dim: sgr(2, 22),
    italic: sgr(3, 23),
    underline: sgr(4, 24),
    red: sgr(31, 39),
    green: sgr(32, 39),
    yellow: sgr(33, 39),
    cyan: sgr(36, 39),
    fg: (hex, s) => (depth ? `${rgb(hex)}${s}${ESC}39m` : String(s)),
    bg: (hex, s) => (depth ? `${rgb(hex, true)}${s}${ESC}49m` : String(s)),
    /** A block of the colour with a label that reads on it. Without colour: [label]. */
    swatch(hex, label = hex, cells = 0) {
      const text = cells ? pad(` ${label}`, cells) : ` ${label} `;
      if (!depth) return `[${label}]`;
      const ink = contrast('#000000', hex) >= contrast('#ffffff', hex) ? '#000000' : '#ffffff';
      return `${rgb(hex, true)}${rgb(ink)}${text}${ESC}39m${ESC}49m`;
    },
    /** A small solid chip, for rows of colours. Without colour: the hex. */
    chip(hex, cells = 2) {
      return depth ? `${rgb(hex, true)}${' '.repeat(cells)}${ESC}49m` : hex;
    },
    /** A contrast verdict as a badge: the word always, colour as a second signal. */
    badge(level) {
      const words = { AAA: ' AAA ', AA: ' AA ', 'AA large': ' AA large ', fails: ' fails ', pass: ' pass ', note: ' note ', fail: ' FAIL ' };
      const text = words[level] ?? ` ${level} `;
      if (!depth) return `[${text.trim()}]`;
      const tone = { AAA: '#1f7a3a', AA: '#1f7a3a', pass: '#1f7a3a', A: '#1f7a3a', B: '#2f6f4f', 'AA large': '#8a5a00', note: '#8a5a00', C: '#8a5a00', fails: '#b3261e', fail: '#b3261e', D: '#b3261e' }[level] || '#555555';
      return `${rgb(tone, true)}${rgb('#ffffff')}${p.bold(text)}${ESC}39m${ESC}49m`;
    },
  };
  return p;
}

/** Align rows into columns. `align` is an array of 'left' | 'right' per column. */
export function table(rows, { align = [], gap = 2, indent = 0 } = {}) {
  const widths = [];
  for (const row of rows) row.forEach((cell, i) => { widths[i] = Math.max(widths[i] || 0, width(cell)); });
  return rows.map((row) => ' '.repeat(indent) + row.map((cell, i) => (i === row.length - 1 && align[i] !== 'right' ? String(cell) : pad(String(cell), widths[i], align[i]))).join(' '.repeat(gap))).join('\n');
}

const BRAILLE = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];

/**
 * Plot y = f(x) samples into a braille (or ASCII) grid. `values` are numbers in any range;
 * `lines` are horizontal reference values (drawn dotted). Returns an array of strings, top row first.
 */
export function plot(values, { cols = 56, rows = 10, min, max, lines = [], unicode = true } = {}) {
  const lo = min ?? Math.min(...values, ...lines);
  const hi = max ?? Math.max(...values, ...lines);
  const span = hi - lo || 1;
  const W = cols * (unicode ? 2 : 1), H = rows * (unicode ? 4 : 1);
  const grid = Array.from({ length: H }, () => new Uint8Array(W));
  const yOf = (v) => Math.round((1 - (v - lo) / span) * (H - 1));
  for (const ref of lines) {
    const y = yOf(ref);
    if (y >= 0 && y < H) for (let x = 0; x < W; x += unicode ? 3 : 2) grid[y][x] = 2;
  }
  let prev = null;
  for (let x = 0; x < W; x++) {
    const v = values[Math.min(values.length - 1, Math.round((x / (W - 1)) * (values.length - 1)))];
    const y = Math.max(0, Math.min(H - 1, yOf(v)));
    // Join to the previous column so steep parts stay continuous.
    const from = prev === null ? y : prev;
    for (let yy = Math.min(from, y); yy <= Math.max(from, y); yy++) grid[yy][x] = 1;
    prev = y;
  }
  const out = [];
  if (!unicode) {
    for (const row of grid) out.push([...row].map((c) => (c === 1 ? '*' : c === 2 ? '.' : ' ')).join(''));
    return out;
  }
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) {
      let bits = 0;
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 2; dx++) if (grid[r * 4 + dy][c * 2 + dx]) bits |= BRAILLE[dy][dx];
      line += String.fromCharCode(0x2800 + bits);
    }
    out.push(line);
  }
  return out;
}

/**
 * Run `work` and, only if it takes longer than 400 ms and stderr is a colour-capable TTY,
 * show a quiet working line on stderr until it ends. Returns what `work` resolves to.
 */
export async function withProgress(label, work, { stream = process.stderr, depth = 0 } = {}) {
  if (!stream.isTTY || !depth) return work();
  const frames = ['·  ', '·· ', '···', ' ··', '  ·', '   '];
  let i = 0, timer = null;
  const start = setTimeout(() => {
    timer = setInterval(() => { stream.write(`\r${frames[i++ % frames.length]} ${label}`); }, 120);
  }, 400);
  try {
    return await work();
  } finally {
    clearTimeout(start);
    if (timer) { clearInterval(timer); stream.write(`\r${' '.repeat(label.length + 4)}\r`); }
  }
}
