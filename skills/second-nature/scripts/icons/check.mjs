/**
 * second-nature · icons/check.mjs
 *
 * Is this one family? Finds what most of a set does (its grid, line, ends, corners, colour, weight) and names every
 * icon that does something else, then what fails by itself: a gap that closes at the smallest size, live text, no viewBox.
 *
 *   checkFamily([{ name, source }], { at: 16 })      { count, family, faults: [{ id, level, icons, say, fix }], icons, passes }
 *
 * fault: measured, and worth stopping for. look: a question for your eyes. The limits were set on 22 published sets
 * (tests and notes in references/media/icon-sets.md); those marked estimate in LIMITS are ours.
 *
 * Exports: checkFamily, groups, LIMITS, FAULTS. Importing runs nothing.
 */
import { flatten } from '../../assets/logo.js';
import { compare, signature } from '../logo/measure.mjs';
import { inkOf } from './ink.mjs';
import { readIcon } from './read.mjs';

/** All in parts of the family's own value or of the icon's side. */
export const LIMITS = Object.freeze({
  line: 0.05, lineMeasured: 0.2, //   a live line, or one read from the picture, this far from the family's
  solid: 0.62, open: 0.15, //          share of ink in masses thicker than 1.6 lines: filled above, outlined below
  heavy: 1.75, light: 0.36, //         ink against the middle of the family (estimate; a plain plus is 0.4, a full calendar 1.7)
  little: 0.52, //                     width and height against the usual width: a drawing left in too much air
  off: 0.065, lean: 0.04, //           both the outline and the ink stand this far to one side of the middle; from 0.045 it is worth a look
  over: 0.012, //                      sticks out of its frame
  gap: 0.8, //                         px at the smallest size
  round: 1.03, //                      a circle against a square: the common grids make it 1.10 to 1.11
  corner: 1.6, //                      units on a 24 grid
  same: 0.985, twin: 0.06, //           likeness of outlines; share of ink that differs at the smallest size
});
export const FAULTS = Object.freeze({ file: 'File', grid: 'Grid', line: 'Line', ends: 'Ends', corner: 'Corners', style: 'Style', weight: 'Weight', centre: 'Centre', edge: 'Edge', circle: 'Circles', small: 'Small', twin: 'Twins', colour: 'Colour', soft: 'Soft', unread: 'Unread' });

const mid = (a) => { const s = [...a].sort((p, q) => p - q); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; };
const short = (v, d = 2) => String(+(+v).toFixed(d));
/** The value most of a list agrees on, within a tolerance: { value, count, of, all: [[value, count]] }. */
function most(values, close = (a, b) => a === b) {
  const piles = []; for (const v of values) { const p = piles.find((q) => close(q.value, v)); if (p) p.count++; else piles.push({ value: v, count: 1 }); }
  piles.sort((a, b) => b.count - a.count); return { value: piles[0]?.value, count: piles[0]?.count || 0, of: values.length, piles };
}

/* ── What is drawn ── */

const away = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** Corners, ends and straight edges of one part, on a 24 grid. */
function drawn(part, k) {
  const out = { sharp: 0, round: 0, radii: [], edges: [] }, line = part.kind === 'line', w = line ? part.width : 0, flat = line ? [] : part.subs.map((s) => flatten([s], 0.4 / k)[0] || []);
  const hole = (i) => flat.filter((q, j) => { if (j === i || !flat[i]?.length) return false; const [x, y] = flat[i][0]; let into = false; for (let a = 0, b = q.length - 1; a < q.length; b = a++) if (q[a][1] > y !== q[b][1] > y && x < ((q[b][0] - q[a][0]) * (y - q[a][1])) / (q[b][1] - q[a][1]) + q[a][0]) into = !into; return into; }).length % 2 === 1; // the inside of a bent line is sharp even where its outside is round
  for (const [index, s] of part.subs.entries()) {
    const g = []; let at = s.start; for (const [t, ...v] of s.segments) { const to = v.slice(-2); if (Math.hypot(to[0] - at[0], to[1] - at[1]) > 1e-4) g.push({ t, from: at, to, a: t === 'C' ? away(at, Math.hypot(v[0] - at[0], v[1] - at[1]) > 1e-4 ? v.slice(0, 2) : v.slice(2, 4)) : away(at, to), b: t === 'C' ? away(Math.hypot(to[0] - v[2], to[1] - v[3]) > 1e-4 ? v.slice(2, 4) : v.slice(0, 2), to) : away(at, to), long: Math.hypot(to[0] - at[0], to[1] - at[1]) * k }); at = to; }
    if (s.closed && Math.hypot(at[0] - s.start[0], at[1] - s.start[1]) > 1e-4) g.push({ t: 'L', from: at, to: s.start, a: away(at, s.start), b: away(at, s.start), long: Math.hypot(at[0] - s.start[0], at[1] - s.start[1]) * k });
    if (!g.length) continue; const p = flatten([s], 0.05 / k)[0] || [], xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), wide = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * k, turn = Math.sign(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0));
    if (line && !s.closed) out[part.cap === 'round' ? 'round' : 'sharp'] += 2;
    g.forEach((e, i) => { const next = g[i + 1] || (s.closed ? g[0] : null); if (!next) return; const cross = e.b[0] * next.a[1] - e.b[1] * next.a[0], dot = e.b[0] * next.a[0] + e.b[1] * next.a[1], bend = Math.abs(Math.atan2(cross, dot)); if (bend < 0.7) return; if (line) out[part.join === 'round' ? 'round' : 'sharp']++; else if (Math.sign(cross) === turn && Math.min(e.long, next.long) > 0.45 && !hole(index)) out.sharp++; if (line && s.closed && wide >= 8 && Math.abs(bend - Math.PI / 2) < 0.2 && Math.min(e.long, next.long) > 3) out.radii.push(0); });
    g.forEach((e, i) => { if (e.t !== 'C' || !s.closed || wide < 8 || !line) return; const p0 = g[(i - 1 + g.length) % g.length], n0 = g[(i + 1) % g.length], bend = Math.acos(Math.max(-1, Math.min(1, e.a[0] * e.b[0] + e.a[1] * e.b[1]))); if (Math.abs(bend - Math.PI / 2) < 0.12 && p0.t === 'L' && n0.t === 'L') out.radii.push(e.long / Math.SQRT2); });
    for (const e of g) if (e.t === 'L' && e.long >= 3 && (Math.abs(e.a[0]) < 1e-3 || Math.abs(e.a[1]) < 1e-3)) { const c = Math.abs(e.a[0]) < 1e-3 ? e.from[0] : e.from[1]; out.edges.push([c - w / 2, c + w / 2]); }
  }
  return out;
}

/** Everything about one icon that a family can disagree about. */
function facts({ name, source }, at) {
  const read = readIcon(source), solid = read.layers.filter((l) => l.opacity >= 0.5), icon = solid.length ? { ...read, layers: solid } : read, k = 24 / Math.max(icon.view[2], icon.view[3]), out = { name, icon, broken: icon.broken, k, grid: `${short(icon.view[2])} × ${short(icon.view[3])}` }; if (!icon.layers.length) return out;
  const ink = inkOf(icon, { at }), lines = icon.parts.filter((p) => p.kind === 'line'), parts = icon.parts.map((p) => drawn(p, k)), sum = (key) => parts.reduce((n, p) => n + p[key], 0), widths = [...new Set(lines.map((p) => +(p.width * k).toFixed(3)))];
  const edges = parts.flatMap((p) => p.edges), [ox, oy] = icon.view, crisp = edges.filter(([a, b]) => [a - ox, b - ox, a - oy, b - oy].some((v) => Math.abs(v - Math.round(v)) < 0.07)).length;
  return { ...out, ink, live: lines.length > 0 && !icon.parts.some((p) => p.kind === 'fill' && p.opacity > 0.5), widths, line: widths.length ? widths : [ink.line * 24], measured: !widths.length, sharp: sum('sharp'), round: sum('round'), radii: parts.flatMap((p) => p.radii), edges: edges.length, crisp, colours: icon.colours };
}

/* ── What the family says ── */

/** Icons drawn for one size belong together: one folder, and inside it bell-16.svg apart from bell-24.svg. */
export function groups(files) {
  const out = new Map(); for (const f of files) { const size = f.name.match(/[-_@.](1[2-9]|2[0-9]|3[0-9]|4[0-9]|64)(?:px)?$/)?.[1], box = String(f.source).match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)/)?.[1], key = `${f.folder || ''}${size && +size === +box ? ` at ${size}` : ''}`; if (!out.has(key)) out.set(key, []); out.get(key).push(f); }
  return [...out].map(([name, icons]) => ({ name, icons }));
}

export function checkFamily(files, { at = 16 } = {}) {
  const all = files.map((f) => facts(f, at)), good = all.filter((f) => f.ink), faults = [], say = (id, level, icons, text, fix) => { if (icons.length) faults.push({ id, level, icons: icons.map((f) => f.name), say: text, fix }); };
  const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`, family = {}, enough = good.length >= 3;
  for (const what of [...new Set(all.flatMap((f) => f.broken))]) say('file', 'fault', all.filter((f) => f.broken.includes(what)), { 'live text': 'Text is still text: on another machine it is another typeface.', 'a picture inside it': 'It holds a picture made of pixels, which cannot take a colour or a size.', 'no viewBox': 'It has no viewBox, so it is cut or lost at any size but its own.', 'nothing in it that prints': 'It has no shape and no line that prints.' }[what] || `It has ${what}.`, { 'live text': 'Turn the letters into outlines.', 'a picture inside it': 'Draw it, or leave it out.', 'no viewBox': 'Add viewBox="0 0 24 24", with the size it was drawn at.' }[what] || 'Export it again.');

  const grid = most(good.map((f) => f.grid)); family.grid = grid.value;
  if (grid.piles.length > 1) { const odd = good.filter((f) => f.grid !== grid.value); say('grid', 'fault', odd, `Drawn on ${[...new Set(odd.map((f) => f.grid))].join(', ')} where most are on ${grid.value}. At one size their lines come out different.`, `Redraw on ${grid.value}. Scaling the drawing changes its line and puts it between pixels.`); }

  if (enough) {
    // Line. A live width is exact; one read from the picture is not, and says nothing about a filled icon.
    const first = most(good.flatMap((f) => (f.measured ? [] : f.widths.length === 1 ? f.widths : [])), (a, b) => Math.abs(a / b - 1) <= LIMITS.line), guess = mid(good.map((f) => f.ink.line * 24)), live = first.count >= good.length * 0.4, base = live ? first.value : guess;
    const mass = good.map((f) => { f.solid = f.ink.thick((base * 1.6) / 24); return f.solid; }), usual = mid(mass), filled = usual > 0.55, solids = good.filter((f) => !f.live && f.solid > LIMITS.solid && f.ink.share * 576 > base * base * 2.2), opens = good.filter((f) => f.solid < LIMITS.open);
    family.style = filled ? 'filled' : usual < 0.3 ? 'outlined' : 'solid with lines'; family.line = filled || (usual >= 0.3 && !live) ? null : +short(base); const px = (v) => short((v * at) / 24);
    if (!filled) { // among solid shapes a width read from the picture is the width of the shapes, so only written ones count there
      const outlined = good.filter((f) => !solids.includes(f)), odd = outlined.filter((f) => (f.measured && usual >= 0.3 ? false : f.measured ? Math.abs(f.ink.line * 24 / base - 1) > LIMITS.lineMeasured : f.widths.some((w) => Math.abs(w / base - 1) > LIMITS.line))), rate = odd.length / (outlined.length || 1), named = (f) => (f.measured ? [short(f.ink.line * 24, 1)] : f.widths.map((w) => short(w)));
      const kinds = most(outlined.flatMap(named)); // a set that mixes widths inside every icon does it on purpose
      if (rate > 0 && rate <= 0.5) say('line', 'fault', odd, `Line ${[...new Set(odd.flatMap(named))].filter((v) => Math.abs(v / base - 1) > LIMITS.line).slice(0, 4).join(', ')} where the family has ${short(base)}${grid.piles.length > 1 ? ' (all counted on a 24 grid)' : ''}.`, odd.every((f) => !f.measured) ? `Set stroke-width to give ${short(base)}. If a part then closes up, take the part away.` : 'Redraw at the family’s line.');
      else if (rate > 0.5) say('line', 'fault', outlined, `No common line: ${kinds.piles.slice(0, 5).map((p) => `${p.value} (${p.count})`).join(', ')}.`, 'Choose one, from the typeface beside them: icons.mjs match.');
      if (family.line && base * at / 24 < 0.85) say('soft', 'look', [{ name: 'all' }], `At ${at} px the line is ${px(base)} px thick: pale grey, not black.`, `Use a line of ${short((1.25 * 24) / at)} on a 24 grid, or draw a version for ${at} px.`);
    }
    const middling = mid(good.map((f) => f.ink.share)); // a dot or a small triangle is solid in any set
    if (usual < 0.3) say('style', 'fault', solids.filter((f) => f.ink.share > middling * 1.15), 'Filled, among outlined icons. Beside them it reads as chosen, or as a warning.', 'Outline it, or keep filled drawings for the chosen state only.');
    else if (filled && mid(good.map((f) => f.solid)) > 0.6) say('style', 'fault', opens.filter((f) => f.ink.hollow > 0.45), 'Outlined, among filled icons: it looks switched off.', 'Fill it.');

    // Ends and corners.
    const cornered = good.filter((f) => f.sharp + f.round > 1 || f.sharp), softies = cornered.filter((f) => f.sharp <= 1), hard = cornered.filter((f) => f.sharp >= 3); family.ends = softies.length >= cornered.length * 0.75 ? 'round' : hard.length >= cornered.length * 0.75 ? 'square' : 'mixed';
    if (family.ends === 'round') say('ends', 'fault', hard, 'Square ends or sharp corners where the family is round.', 'stroke-linecap="round" stroke-linejoin="round", or round the outline by half a line.');
    else if (family.ends === 'square') say('ends', 'fault', cornered.filter((f) => !f.sharp && f.round >= 2), 'Round ends where the family is square.', 'stroke-linecap="butt" stroke-linejoin="miter".');
    else { const declared = cornered.filter((f) => f.live), r = declared.filter((f) => f.round > f.sharp), q = declared.filter((f) => f.sharp > f.round), few = r.length < q.length ? r : q; if (declared.length >= cornered.length * 0.8 && few.length && few.length <= declared.length * 0.45) say('ends', 'fault', few, `${few === r ? 'Round' : 'Square'} ends where most are ${few === r ? 'square' : 'round'}.`, 'Give the whole set one stroke-linecap and one stroke-linejoin.'); }
    const boxes = good.filter((f) => f.radii.length >= 3), radius = most(boxes.map((f) => mid(f.radii)), (a, b) => Math.abs(a - b) <= 0.55); if (boxes.length >= 3 && radius.count >= boxes.length * 0.6) { family.corner = +short(radius.value, 1); const odd = boxes.filter((f) => Math.abs(mid(f.radii) - radius.value) > LIMITS.corner); say('corner', 'fault', odd, `The big corner has a radius of ${[...new Set(odd.map((f) => short(mid(f.radii), 1)))].join(', ')} where the family has ${short(radius.value, 1)} (on a 24 grid).`, `Give it ${short(radius.value, 1)}.`); }

    // Weight. Only what the line and the style have not said already.
    const told = new Set(faults.filter((f) => ['line', 'style'].includes(f.id)).flatMap((f) => f.icons)), ink = mid(good.map((f) => f.ink.share)), big = (f) => f.ink.box[2] - f.ink.box[0] > 0.55 && f.ink.box[3] - f.ink.box[1] > 0.55; family.ink = +short(ink, 3);
    const heavy = good.filter((f) => !told.has(f.name) && f.ink.share > ink * LIMITS.heavy), light = filled ? [] : good.filter((f) => !told.has(f.name) && f.ink.share < ink * LIMITS.light && big(f)), times = (l) => l.map((f) => short(f.ink.share / ink, 1)).join(', ');
    say('weight', 'fault', heavy, `${times(heavy)} times the ink of a usual one here: it is the first thing seen in a row.`, 'Take a part away. Thinning the line would break the family.'); say('weight', 'fault', light, `${times(light)} times the ink of a usual one here: it fades beside the others.`, 'Draw it larger, or give it a second part.');

    const wideAs = mid(good.map((f) => Math.max(f.ink.box[2] - f.ink.box[0], f.ink.box[3] - f.ink.box[1]))), little = good.filter((f) => !told.has(f.name) && Math.max(f.ink.box[2] - f.ink.box[0], f.ink.box[3] - f.ink.box[1]) < wideAs * LIMITS.little); say('weight', 'look', little, `Less than ${Math.round(LIMITS.little * 100)}% as large as a usual one here.`, 'Right for a dot or a chevron. For anything else, draw it to the edge of the grid.');

    // Circles have to stand out past squares to look as large.
    const whole = (f) => [f.ink.box[2] - f.ink.box[0], f.ink.box[3] - f.ink.box[1]], even = good.filter((f) => { const [w, h] = whole(f); return Math.abs(w / h - 1) < 0.03 && w > 0.55; }), circles = even.filter((f) => f.ink.round && f.ink.silhouette > 0.755 && f.ink.silhouette < 0.81), squares = even.filter((f) => f.ink.silhouette > 0.925);
    if (circles.length && squares.length) { const side = mid(squares.map((f) => whole(f)[0])), small = circles.filter((f) => whole(f)[0] < side * LIMITS.round), n = Math.max(icon24(grid.value), 1); if (small.length > circles.length / 2) say('circle', 'fault', small, `The circle is ${short(mid(small.map((f) => whole(f)[0])) * n, 1)} across and the squares are ${short(side * n, 1)}, so it looks smaller.`, `Draw circles about a tenth larger: ${short(side * n * 1.1, 1)}.`); }

    // Colour.
    const inks = most(good.map((f) => f.colours.join(' + '))), odd = good.filter((f) => f.colours.join(' + ') !== inks.value); family.colour = inks.value;
    if (inks.count > good.length / 2) say('colour', 'fault', odd, `Painted ${[...new Set(odd.flatMap((f) => f.colours).filter((c) => !inks.value.split(' + ').includes(c)))].slice(0, 5).join(', ') || odd[0]?.colours.join(' + ')} where the family is ${inks.value}.`, inks.value === 'currentColor' ? 'Write currentColor, so that it follows the text and every state.' : `Use ${inks.value}, or currentColor for the whole set.`); else say('colour', 'fault', good, `No common colour: ${inks.piles.slice(0, 4).map((p) => `${p.value} (${p.count})`).join(', ')}.`, 'Write currentColor in all of them.');
    if (!odd.length && inks.value && !/currentColor/.test(inks.value) && !inks.value.includes(' + ')) say('colour', 'look', [{ name: 'all' }], `All of them are fixed at ${inks.value}: they will not follow the text or a dark ground.`, 'fill="currentColor" or stroke="currentColor" on the svg element.');

    // Soft edges, where the family keeps to the pixels.
    const lined = good.filter((f) => f.edges >= 2), tidy = lined.filter((f) => f.crisp / f.edges >= 0.75); if (lined.length >= 3 && tidy.length >= lined.length * 0.7) say('soft', 'look', lined.filter((f) => f.crisp / f.edges < 0.35), 'Its straight edges fall between pixels at the size it was drawn for, so they come out grey.', 'Move it by half a unit, so that one side of each line lies on a whole number.');
    const near = twins(good, at); for (const [a, b, how] of near) say('twin', 'fault', [a, b], how, 'Keep one, or change the outline and not a detail inside it.');
  }

  for (const f of good) { // each one by itself
    const [x0, y0, x1, y1] = f.ink.box, off = [(x0 + x1) / 2 - 0.5, (y0 + y1) / 2 - 0.5], lean = [f.ink.centre[0] - 0.5, f.ink.centre[1] - 0.5], n = Math.max(f.icon.view[2], f.icon.view[3]), ways = [['left', 'right'], ['up', 'down']], stands = (a, b) => [0, 1].filter((i) => Math.abs(off[i]) > a && Math.abs(lean[i]) > b && Math.sign(off[i]) === Math.sign(lean[i])), far = stands(LIMITS.off, LIMITS.lean), out = far.length ? far : stands(0.045, 0.035);
    if (f.ink.over > LIMITS.over) say('edge', 'fault', [f], `It sticks out of its frame by ${short(f.ink.over * n, 1)}: that part is cut off.`, 'Bring it in, line and all.');
    else if (out.length) say('centre', far.length ? 'fault' : 'look', [f], `It stands ${out.map((i) => `${short(Math.abs(off[i]) * n, 1)} too far ${ways[i][off[i] < 0 ? 0 : 1]}`).join(' and ')}, outline and weight alike.`, `Move it ${out.map((i) => `${short(Math.abs(off[i]) * n, 1)} ${ways[i][off[i] < 0 ? 1 : 0]}`).join(' and ')}.`);
  }
  const shut = good.filter((f) => f.ink.gap && f.ink.gap.width * at < LIMITS.gap), lost = good.filter((f) => !shut.includes(f) && f.ink.kept < f.ink.holes), tight = shut.map((f) => f.ink.gap.width * at);
  say('small', 'fault', shut, `At ${at} px a gap of ${short(Math.min(...tight), 1)}${tight.length > 1 && Math.max(...tight) - Math.min(...tight) > 0.06 ? ` to ${short(Math.max(...tight), 1)}` : ''} px closes up, near ${shut.slice(0, 3).map((f) => f.ink.gap.at.map((v, i) => short(v * f.icon.view[2 + i] + f.icon.view[i], 0)).join(' ')).join('; ')}.`, `Leave ${short((1.25 * 24) / at, 1)} on a 24 grid, take a part away, or draw a version for ${at} px.`);
  say('small', 'fault', lost, `At ${at} px a hole in it fills up.`, `Open it, or close it on purpose. Or draw a version for ${at} px.`);
  const skipped = all.filter((f) => f.icon.unread.length); say('unread', 'look', skipped, `Not measured: ${[...new Set(skipped.flatMap((f) => f.icon.unread))].join(', ')}.`, 'Cut the shape itself, and look at this one yourself.');

  const order = Object.keys(FAULTS); faults.sort((a, b) => (a.level === b.level ? order.indexOf(a.id) - order.indexOf(b.id) : a.level === 'fault' ? -1 : 1));
  return { count: all.length, at, family, faults, icons: all.map((f) => ({ name: f.name, grid: f.grid, line: f.line?.map((v) => +short(v)), ink: f.ink && +short(f.ink.share, 3), solid: f.solid === undefined ? null : +short(f.solid) })), passes: !faults.some((f) => f.level === 'fault') };
}
const icon24 = (grid) => parseFloat(grid) || 24;

/** Pairs that a hurried person would take for each other. Mirrored and turned pairs are meant, so they are left alone. */
function twins(good, at) {
  const out = [], n = at * at, flat = good.map((f) => { const v = f.ink.small; let m = 0; for (const q of v) m += q; m /= n; let s = 0; for (const q of v) s += (q - m) ** 2; return { v, m, s: Math.sqrt(s) || 1 }; }), marks = new Map(), mark = (f) => { if (!marks.has(f)) marks.set(f, signature(f.icon.layers)); return marks.get(f); };
  for (let i = 0; i < good.length; i++) for (let j = 0; j < i; j++) {
    const a = flat[i], b = flat[j]; let c = 0, d = 0; for (let k = 0; k < n; k++) { c += (a.v[k] - a.m) * (b.v[k] - b.m); d += Math.abs(a.v[k] - b.v[k]); } const like = c / (a.s * b.s), differs = d / (Math.max(a.m, b.m) * n || 1);
    if (differs < LIMITS.twin) { out.push([good[j], good[i], differs < 0.005 ? 'The same drawing twice.' : `At ${at} px only ${Math.max(1, Math.round(differs * 100))}% of the ink differs.`]); continue; }
    if (like < 0.55) continue; const s = compare(mark(good[i]), mark(good[j])); if (s.how === 'as it stands' && s.score >= LIMITS.same) out.push([good[j], good[i], `The outlines are ${Math.round(s.score * 100)}% alike.`]);
  }
  return out;
}
