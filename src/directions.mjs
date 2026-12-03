/**
 * second-nature · src/directions.mjs
 *
 * Aesthetic directions through the exports of scripts/direction.mjs (importing it runs nothing):
 * the catalogue, a reproducible deal of directions that differ in kind, and one direction as CSS.
 */
import * as script from '../skills/second-nature/scripts/direction.mjs';
import { direction, directionData } from './theme.mjs';

/** Every direction, in catalogue order. */
export function directions() {
  return directionData().directions;
}

/** Today's date as a seed (YYYYMMDD), so one day's deal agrees with itself. */
export const dateSeed = script.dateSeed;

/** `count` directions that differ in kind; the same seed always deals the same hand. */
export function deal({ seed = script.dateSeed(), avoid = [], count = 3 } = {}) {
  return script.deal(directions(), { seed, avoid, count });
}

/** One direction as a :root block of token overrides, palette and font stacks (on top of tokens.css). */
export function directionCSS(id) {
  return script.toCSS(direction(id));
}

export { direction };
