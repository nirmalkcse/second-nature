#!/usr/bin/env node
/**
 * second-nature · effort.mjs
 *
 * Put a number on how much a flow asks of a person, so two designs can be compared
 * before either is built.
 *
 *   node effort.mjs "M P B  M H K*12  M P B"       time a sequence of actions (Keystroke-Level Model)
 *   node effort.mjs --fitts 600 44                  time to hit a 44 px target 600 px away
 *   node effort.mjs --fitts 600 44 --touch
 *   node effort.mjs --hick 7                        time to choose among 7 familiar, equally likely options
 *   node effort.mjs --steer 240 28                  time to steer through a 240 px long, 28 px wide tunnel (a submenu)
 *   node effort.mjs --compare "M P B M P B M P B" "M K"   two designs side by side
 *
 * Operators (Card, Moran & Newell 1980, 1983; B from Kieras 2001):
 *   K  keystroke or key press            0.20 s   (average skilled typist; 0.28 for an average one)
 *   P  point at a target with a pointer  1.10 s   (an average; use --fitts for a specific target)
 *   B  press or release a button         0.10 s   (a click is B B; written here as one B = 0.20)
 *   H  move a hand between devices       0.40 s
 *   M  think: decide what to do next     1.35 s
 *   T  tap on a touchscreen              0.45 s   (this skill's working estimate, not from the original model)
 *   S  scroll or swipe one screen        0.70 s   (this skill's working estimate)
 *   W<n>  wait n seconds for the system  n
 * Repeat with *n: K*12 is twelve keystrokes.
 *
 * The Fitts, Hick and steering constants below are mid-range textbook values. Real ones vary by
 * device and person, so trust the comparison between two designs, not the absolute figure.
 *
 * These predict practised, error-free use. Use them to compare designs, not to promise a time.
 */

const OPERATORS = { K: 0.2, P: 1.1, B: 0.2, H: 0.4, M: 1.35, T: 0.45, S: 0.7 };
const NAMES = { K: 'typing', P: 'pointing', B: 'clicking', H: 'reaching', M: 'thinking', T: 'tapping', S: 'scrolling', W: 'waiting' };

export function klm(sequence) {
  const totals = {};
  let seconds = 0;
  let steps = 0;
  for (const token of sequence.trim().split(/[\s,]+/).filter(Boolean)) {
    const m = token.match(/^([KPBHMTS]|W(\d*\.?\d+))(?:\*(\d+))?$/i);
    if (!m) throw new Error(`Cannot read "${token}". Operators: K P B H M T S W<seconds>, optionally *n.`);
    const op = m[1][0].toUpperCase();
    const each = op === 'W' ? Number(m[2]) : OPERATORS[op];
    const count = Number(m[3] || 1);
    totals[op] = (totals[op] || 0) + each * count;
    seconds += each * count;
    steps += op === 'M' || op === 'W' ? 0 : count;
  }
  return { seconds, actions: steps, totals };
}

/** Fitts's law, Shannon form (MacKenzie 1992): MT = a + b·log2(D/W + 1). W is measured along the direction of travel. */
export function fitts(distance, width, { a = 0.1, b = 0.15 } = {}) {
  const bits = Math.log2(distance / width + 1);
  return { seconds: a + b * bits, bits };
}

/** Hick–Hyman: RT = a + b·log2(n + 1). Holds for familiar, ordered, equally likely choices; not for reading a new list. */
export function hick(options, { a = 0.2, b = 0.15 } = {}) {
  return { seconds: a + b * Math.log2(options + 1), bits: Math.log2(options + 1) };
}

/** Steering law (Accot & Zhai 1997): T = a + b·(length / width). Linear, so far harsher than Fitts. */
export function steer(length, width, { a = 0.1, b = 0.08 } = {}) {
  return { seconds: a + b * (length / width), index: length / width };
}

const fmt = (s) => `${s.toFixed(2)} s`;

function describe(result) {
  const parts = Object.entries(result.totals)
    .sort((x, y) => y[1] - x[1])
    .map(([op, s]) => `${NAMES[op]} ${fmt(s)}`);
  return `${fmt(result.seconds)} · ${result.actions} physical action${result.actions === 1 ? '' : 's'} · ${parts.join(', ')}`;
}

function main(args) {
  const num = (i) => {
    const v = Number(args[i]);
    if (!Number.isFinite(v) || v <= 0) throw new Error('Expected positive numbers.');
    return v;
  };
  if (args.length === 0 || args.includes('--help')) {
    console.log(`Usage:
  node effort.mjs "<sequence>"                 e.g. "M P B  M H K*12  M P B"
  node effort.mjs --compare "<a>" "<b>"
  node effort.mjs --fitts <distance> <width> [--touch]
  node effort.mjs --hick <options>
  node effort.mjs --steer <length> <width>
Operators: K key 0.20 · P point 1.10 · B click 0.20 · H reach 0.40 · M think 1.35 · T tap 0.45 · S scroll 0.70 · W<n> wait n s. Repeat with *n.`);
    return;
  }
  if (args[0] === '--fitts') {
    const touch = args.includes('--touch');
    const r = fitts(num(1), num(2), touch ? { a: 0.05, b: 0.12 } : undefined);
    console.log(`${fmt(r.seconds)} to hit it (difficulty ${r.bits.toFixed(2)} bits, ${touch ? 'touch' : 'pointer'} constants)`);
    const twice = fitts(num(1), num(2) * 2, touch ? { a: 0.05, b: 0.12 } : undefined);
    const half = fitts(num(1) / 2, num(2), touch ? { a: 0.05, b: 0.12 } : undefined);
    console.log(`  twice as wide: ${fmt(twice.seconds)} · half as far: ${fmt(half.seconds)}`);
    console.log('  The gain is logarithmic: the first increase in size buys the most, and moving the target closer is worth as much as enlarging it.');
    return;
  }
  if (args[0] === '--hick') {
    const r = hick(num(1));
    console.log(`${fmt(r.seconds)} to choose among ${args[1]} familiar options`);
    console.log('  Applies to practised, ordered, equally likely choices. An unfamiliar list is read item by item (linear), and a considered choice such as a price plan is not a reaction at all.');
    return;
  }
  if (args[0] === '--steer') {
    const r = steer(num(1), num(2));
    console.log(`${fmt(r.seconds)} to steer through it (index ${r.index.toFixed(1)})`);
    console.log('  Linear in length ÷ width: halve the length or double the width to halve the time. Give submenus a forgiving corridor (a safe triangle or a short close delay).');
    return;
  }
  if (args[0] === '--compare') {
    const a = klm(args[1] || '');
    const b = klm(args[2] || '');
    console.log(`A  ${describe(a)}`);
    console.log(`B  ${describe(b)}`);
    const faster = a.seconds <= b.seconds ? 'A' : 'B';
    const diff = Math.abs(a.seconds - b.seconds);
    const base = Math.max(a.seconds, b.seconds);
    console.log(`${faster} is ${fmt(diff)} faster (${Math.round((diff / base) * 100)}%). Repeated 20 times a day for a year, that is ${((diff * 20 * 250) / 3600).toFixed(1)} hours per person.`);
    return;
  }
  const r = klm(args.join(' '));
  console.log(describe(r));
  const thinking = (r.totals.M || 0) / r.seconds;
  if (thinking > 0.5) console.log('  More than half of this is deciding, not doing. Remove a decision (a default, a remembered choice) before removing a click.');
  if ((r.totals.H || 0) > 0.8) console.log('  The hand moves between keyboard and pointer more than twice. Let the whole task be done from one of them.');
  if ((r.totals.W || 0) > 1) console.log('  The wait is over a second: show progress, or let the person carry on while it finishes.');
}

// Run the command line only when this file is the entry script, not when it is imported.
if (typeof process !== 'undefined' && process.argv?.[1] && (await import('node:url')).pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
