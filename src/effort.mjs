/**
 * second-nature · src/effort.mjs
 *
 * The pure functions of scripts/effort.mjs and scripts/mark.mjs, imported safely.
 *
 * Those two scripts decide whether to run their command line by comparing the end of their own URL
 * with the file name of the entry script (process.argv[1]). An entry script whose name is a suffix of
 * theirs (a file called t.mjs, rt.mjs or k.mjs) would make them run on import. Clearing argv[1] for
 * the duration of the import removes that chance without changing the scripts.
 */
const entry = process.argv[1];
process.argv[1] = undefined;
let effortModule, markModule;
try {
  effortModule = await import('../skills/second-nature/scripts/effort.mjs');
  markModule = await import('../skills/second-nature/scripts/mark.mjs');
} finally {
  process.argv[1] = entry;
}

/** Keystroke-Level Model, Fitts, Hick–Hyman and steering law, from scripts/effort.mjs. */
export const effort = Object.freeze({
  klm: effortModule.klm,
  fitts: effortModule.fitts,
  hick: effortModule.hick,
  steer: effortModule.steer,
});

/** Logo and icon helpers from scripts/mark.mjs. */
export const mark = Object.freeze({
  KEYLINES: markModule.KEYLINES,
  gridSVG: markModule.gridSVG,
  checkSVG: markModule.checkSVG,
  KIT: markModule.KIT,
});
