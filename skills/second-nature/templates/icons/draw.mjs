#!/usr/bin/env node
/**
 * Twelve icons for Kestle, an invented island ferry line. Copy this file to start a set of your own.
 *
 *   node draw.mjs [folder] [--force]   writes sails.svg (24 grid) and sails-16.svg (16 grid) for every icon
 *   ICONS                           { name: { 24: { water, shape }, 16: { water, shape } } }
 *   cutAt(shape, { … })             the one idea, as two paths: above the water and below it
 *   svg(icon, size)                 one icon as a file
 *
 * One idea runs through all of them, and it is the idea of the mark: a level waterline cuts the drawing, and what is
 * under water stands a little to the right, because water bends light. The line is always at 15 of 24 (10 of 16), and
 * the step is two units of 24 (one of 16). Only the tide icons move the line: that is what they say.
 *
 * The rest follows from the lettering of the ferry: flat ends, hard corners, full shapes, no outline thinner than
 * 1.75 of 24. The 16 px drawings are drawn again: fewer piles, larger windows, edges on whole pixels.
 * Nothing is written over unless you add --force.
 *
 * Both paths take currentColor. To show the part under water in the colour of the hull below the line:
 *   .icon .below { fill: #943320 }
 */
import { box, circle, cut, meet, move, outline, poly, ring, stroke, union } from '../../assets/logo.js';

const bar = (width, ...points) => stroke(`M${points.map((p) => p.join(' ')).join('L')}`, width);
/** The hull that carries a sign: a deck house, a question mark or a cross. */
const hull = { 24: poly([[3, 12], [21, 12], [18, 21], [4.5, 21]]), 16: poly([[1, 8], [14, 8], [12, 14], [2, 14]]) };
const question = (x, y, r, width, end, dot) => union(stroke(`M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r * 0.5} ${y + r * 0.87}L${x} ${y + r * 1.3}V${end}`, width), box(x - width / 2, dot, width, width));
/** An arrow with two heads: how long something is. */
const length = (x0, x1, y, width, head, tall) => union(box(x0 + head - 0.1, y - width / 2, x1 - x0 - 2 * head + 0.2, width), poly([[x0, y], [x0 + head, y - tall / 2], [x0 + head, y + tall / 2]]), poly([[x1, y], [x1 - head, y - tall / 2], [x1 - head, y + tall / 2]]));

export const ICONS = {
  'tide-high': {
    24: { water: 8, sea: true, shape: union(poly([[12, 1.5], [19, 11.5], [5, 11.5]]), box(9.75, 11.4, 4.5, 7.1)) },
    16: { water: 5, sea: true, shape: union(poly([[7.5, 0.5], [12.5, 8], [2.5, 8]]), box(6, 7.9, 3, 5.1)) },
  },
  'tide-low': {
    24: { water: 15, sea: true, shape: union(poly([[12, 20], [5, 10], [19, 10]]), box(9.75, 2, 4.5, 8.1)) },
    16: { water: 10, sea: true, shape: union(poly([[7.5, 13.5], [2.5, 6], [12.5, 6]]), box(6, 1, 3, 5.1)) },
  },
  wind: {
    24: { shape: union(stroke('M3 7H12.5A2.25 2.25 0 0 0 12.5 2.5H10.5', 2.5), stroke('M3 12H16.5A4 4 0 0 1 16.5 20H12.5', 2.5)) },
    16: { shape: union(stroke('M1 5H9A1.5 1.5 0 0 0 9 2H7', 2), stroke('M1 9H11.5A2.5 2.5 0 0 1 11.5 14H8', 2)) },
  },
  sails: {
    24: { shape: union(hull[24], cut(box(6, 6, 10, 6.1), box(8, 8, 2, 2), box(12, 8, 2, 2)), box(7.5, 2, 3.5, 4.1)) },
    16: { shape: union(hull[16], cut(box(3, 4, 7, 4.1), box(4, 5, 2, 2), box(7, 5, 2, 2)), box(4, 1, 3, 3.1)) },
  },
  'in-doubt': {
    24: { shape: union(hull[24], question(12, 4.3, 2.1, 2.1, 7.8, 8.85)) },
    16: { shape: union(hull[16], question(7.5, 2.2, 1.6, 1.6, 4.4, 5.4)) },
  },
  'does-not-sail': {
    24: { shape: union(hull[24], bar(2.8, [8.2, 2], [15.8, 9.6]), bar(2.8, [15.8, 2], [8.2, 9.6])) },
    16: { shape: union(hull[16], bar(2.1, [4.8, 0.9], [10.2, 6.3]), bar(2.1, [10.2, 0.9], [4.8, 6.3])) },
  },
  'long-pier': {
    24: { shape: union(box(3, 10, 18, 3), [3, 8.25, 13.5, 18.75].map((x) => box(x, 12.9, 2.25, 9.1)), length(3, 21, 5, 2.25, 4, 6.5)) },
    16: { shape: union(box(1, 7, 12, 2), [1, 6, 11].map((x) => box(x, 8.9, 2, 6.1)), length(1, 13, 3.5, 1, 3.5, 5)) },
  },
  'on-foot': {
    24: { shape: union(circle(12.8, 3.8, 2.3), poly([[11, 7.4], [14.07, 7.4], [13.8, 15], [16.2, 17.2], [16.6, 22], [13.8, 22], [13.6, 18.4], [11.9, 16.3], [11.4, 18.8], [8.2, 22.6], [6.2, 20.8], [8.8, 17.8], [9.5, 13]]), bar(2.2, [13.15, 8], [15.4, 11.6], [18.4, 12.4]), bar(2.2, [11.4, 8.4], [7.4, 9.9], [6.5, 13.4])) },
    16: { shape: union(circle(8.5, 2.5, 1.75), poly([[6.5, 5], [9.5, 5], [9.2, 9], [11, 11], [11, 15], [9, 15], [9, 12.2], [7.9, 10.8], [7.4, 12.6], [5, 15.4], [3.7, 14], [5.6, 11.6], [6, 8.6]]), bar(1.6, [8.8, 5.8], [10.2, 7.8], [12.4, 8.2]), bar(1.6, [7.2, 5.8], [4.2, 6.9], [3.6, 9.2])) },
  },
  bicycle: { // under water only the wheels go on: the frame would leave splinters
    24: { shape: union(ring(6.75, 15.5, 3.75, 2), ring(17.25, 15.5, 3.75, 2), meet(box(0, 0, 24, 15.5), union(bar(1.75, [6.75, 15.5], [9.6, 9.2], [15.5, 9.2]), bar(1.75, [15.2, 9.9], [12.2, 15.5]), bar(1.75, [9.8, 9.6], [8.9, 6]), bar(1.75, [17.25, 15.5], [14.5, 5.25], [18, 5.25]), box(6.75, 5, 4.25, 1.75)))) },
    16: { shape: union(ring(4, 11, 2.25, 1.5), ring(11, 11, 2.25, 1.5), meet(box(0, 0, 16, 10.5), union(bar(1.4, [4, 11], [6, 5.75], [9.8, 5.75], [7.6, 11]), bar(1.4, [11, 11], [9.2, 2.6]), box(8.5, 2, 3.5, 1.25), box(4, 3, 3, 1.25), box(5.1, 4, 1.4, 2)))) },
  },
  car: {
    24: { shape: union(cut(union(poly([[6.6, 5], [14, 5], [17.6, 10.6], [4.6, 10.6]]), poly([[3, 10.5], [19, 10.5], [21, 12.5], [21, 19], [3, 19]])), poly([[8, 6.9], [9.9, 6.9], [9.9, 10.4], [6.9, 10.4]]), poly([[11.7, 6.9], [13, 6.9], [15.3, 10.4], [11.7, 10.4]]), circle(7.6, 18.8, 3.4), circle(16.4, 18.8, 3.4)), circle(7.6, 18.8, 2.3), circle(16.4, 18.8, 2.3)) },
    16: { shape: union(cut(union(poly([[4, 2], [9, 2], [11.5, 7.1], [3, 7.1]]), poly([[1, 7], [12.5, 7], [14, 8.5], [14, 10], [1, 10]])), box(5, 4, 2, 3), poly([[8, 4], [8.8, 4], [10.3, 7], [8, 7]])), box(6, 9.9, 3, 3.1), circle(3.5, 12.75, 1.75), circle(11.5, 12.75, 1.75)) },
  },
  dog: {
    24: { shape: union(box(6, 9.5, 10.5, 5.5), box(6, 9.5, 2.75, 12.5), box(13.75, 9.5, 2.75, 12.5), poly([[13.75, 4], [16.4, 4], [17.4, 5.2], [22, 6.4], [22, 9], [17, 10], [16.5, 12], [13.75, 12]]), bar(2, [7.1, 10.8], [4.6, 5])) },
    16: { shape: union(box(3, 6, 7, 4), box(3, 6, 2, 9), box(8, 6, 2, 9), poly([[8, 2], [10, 2], [11, 3], [14, 4], [14, 6], [10.6, 6.6], [10, 8], [8, 8]]), bar(1.7, [3.9, 7], [2, 3])) },
  },
  ticket: { // the waterline is where it tears
    24: { shape: cut(box(3, 4, 18, 17), circle(3, 15, 2.2), circle(21, 15, 2.2), box(6, 7, 12, 1.75), box(6, 10.5, 7, 1.75)) },
    16: { shape: cut(box(1, 2, 13, 12), circle(1, 10.5, 1.8), circle(14, 10.5, 1.8), box(3, 4, 9, 1), box(3, 6, 5, 1)) },
  },
};

/** The drawing in two paths. `step` is how far the lower part stands to the right; half of it moves the upper part left, so the whole stays in the middle. */
export function cutAt(shape, { size = 24, water = size === 16 ? 10 : 15, step = size === 16 ? 1 : 2, line = 1, sea = false } = {}) {
  const wide = 4 * size, up = move(meet(shape, box(-size, -size, wide, size + water)), { x: -Math.floor(step / 2) }), under = move(meet(shape, box(-size, water + line, wide, wide)), { x: Math.ceil(step / 2) });
  const edge = size === 16 ? 1 : 2, sheet = box(edge, water + line, size - 2 * edge, size - edge - water - line), fine = { detail: 128, decimals: 2 };
  return { above: outline(up, fine).d, below: outline(sea ? cut(sheet, under) : under, fine).d };
}
export function svg(name, size = 24) { const { above, below } = cutAt(ICONS[name][size].shape, { size, ...ICONS[name][size] }); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" fill="currentColor"><path d="${above}"/><path class="below" d="${below}"/></svg>\n`; }

const { pathToFileURL } = await import('node:url');
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { existsSync, mkdirSync, writeFileSync } = await import('node:fs'), { join } = await import('node:path'), args = process.argv.slice(2), force = args.includes('--force'), to = args.find((a) => !a.startsWith('--')) || '.'; mkdirSync(to, { recursive: true });
  const file = (name, size) => join(to, `${name}${size === 24 ? '' : `-${size}`}.svg`), there = Object.keys(ICONS).flatMap((n) => [24, 16].map((s) => file(n, s))).filter(existsSync);
  if (there.length && !force) { console.error(`${there[0]} is already there. Give another folder, or add --force.`); process.exit(2); }
  for (const name of Object.keys(ICONS)) for (const size of [24, 16]) writeFileSync(file(name, size), svg(name, size)); console.log(`Wrote ${Object.keys(ICONS).length * 2} icons to ${to}`);
}
