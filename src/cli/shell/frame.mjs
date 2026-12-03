/**
 * second-nature · src/cli/shell/frame.mjs
 *
 * Text that knows its visible width: fit a line containing escape codes to a column count, wrap
 * prose, draw framed boxes, and the screen writer that redraws the live area at the bottom of the
 * terminal as one write per frame (cursor hidden while drawing), so nothing flickers.
 */

const ANSI = /\x1b\[[0-9;?]*[A-Za-z]/g;
export const strip = (s) => String(s).replace(ANSI, '');
export const visible = (s) => [...strip(s)].length;

/** Cut a line to `cols` visible characters, keeping escape codes, closing styles if it cut. */
export function fit(s, cols) {
  s = String(s);
  if (visible(s) <= cols) return s;
  let out = '', n = 0, i = 0, styled = false;
  const room = cols - 1; // one cell for the ellipsis that says the line goes on
  while (i < s.length && n < room) {
    if (s[i] === '\x1b') {
      const m = s.slice(i).match(/^\x1b\[[0-9;?]*[A-Za-z]/);
      if (m) { out += m[0]; i += m[0].length; styled = true; continue; }
    }
    const ch = String.fromCodePoint(s.codePointAt(i));
    out += ch; i += ch.length; n++;
  }
  return styled ? `${out}\x1b[0m…` : `${out}…`;
}

/** Pad (or cut) to exactly `cols` visible characters. */
export const padTo = (s, cols) => { const f = fit(s, cols); return f + ' '.repeat(Math.max(0, cols - visible(f))); };

/** Wrap plain prose to `cols`, with an indent on every line. */
export function wrap(text, cols, indent = '') {
  const width = Math.max(10, cols - indent.length);
  const lines = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      if (line && visible(line) + 1 + visible(word) > width) { lines.push(indent + line); line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    lines.push(indent + line);
  }
  return lines;
}

/** Box-drawing sets: rounded (Unicode) and plain ASCII. */
export const BOX = {
  round: { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│' },
  square: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│' },
  dash: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '┄', v: '┆' },
  ascii: { tl: '+', tr: '+', bl: '+', br: '+', h: '-', v: '|' },
};

/** A framed block `cols` wide around `lines` (each fitted inside). `paint` colours the frame. */
export function box(lines, cols, { style = BOX.round, paint = (s) => s } = {}) {
  const inner = cols - 4;
  return [
    paint(style.tl + style.h.repeat(cols - 2) + style.tr),
    ...lines.map((l) => `${paint(style.v)} ${padTo(l, inner)} ${paint(style.v)}`),
    paint(style.bl + style.h.repeat(cols - 2) + style.br),
  ];
}

const CSI = '\x1b[';
export const CURSOR = { hide: `${CSI}?25l`, show: `${CSI}?25h`, clearBelow: `${CSI}J`, clearScreen: `${CSI}2J${CSI}3J${CSI}H` };

/**
 * The live area: a block of lines kept at the bottom of the terminal and redrawn in place.
 * Text printed with print() scrolls above it, like a log. Every update is one write.
 */
export class Screen {
  constructor(output) {
    this.output = output;
    this.row = 0; // the cursor's row inside the live area, counted from its top
    this.drawn = false;
  }
  get cols() { return Math.max(40, this.output.columns || 80); }
  get rows() { return Math.max(10, this.output.rows || 24); }
  /** Move to the top of the live area and clear it (as an escape string). */
  #erase() {
    if (!this.drawn) return '';
    return `${this.row ? `${CSI}${this.row}A` : ''}\r${CURSOR.clearBelow}`;
  }
  /** Draw the live area; `cursor` is { row, col } inside it for the text cursor, or null to hide it. */
  draw(lines, cursor) {
    const cols = this.cols - 1;
    const body = lines.map((l) => fit(l, cols)).join('\n');
    let s = CURSOR.hide + this.#erase() + body;
    const last = lines.length - 1;
    if (cursor) {
      const up = last - cursor.row;
      s += `${up > 0 ? `${CSI}${up}A` : ''}\r${cursor.col > 0 ? `${CSI}${cursor.col}C` : ''}${CURSOR.show}`;
      this.row = cursor.row;
    } else this.row = last;
    this.drawn = true;
    this.output.write(s);
  }
  /** Print lines above the live area (they scroll into history); the live area is drawn again after. */
  print(lines) {
    const text = (Array.isArray(lines) ? lines : [lines]).join('\n');
    this.output.write(CURSOR.hide + this.#erase() + text + '\n');
    this.drawn = false;
    this.row = 0;
  }
  /** Clear the whole terminal and forget the live area. */
  clear() {
    this.output.write(CURSOR.clearScreen);
    this.drawn = false;
    this.row = 0;
  }
  /** Remove the live area, print a last line if given, and leave the cursor visible below it. */
  release(lines = []) {
    const text = (Array.isArray(lines) ? lines : [lines]).join('\n');
    this.output.write(this.#erase() + (text ? `${text}\n` : '') + CURSOR.show);
    this.drawn = false;
    this.row = 0;
  }
}
