/**
 * The Kestle mark, drawn. Kestle is an invented island ferry line; copy this file wherever its mark is needed.
 *
 *   word({ tide, shift })        the name in hull lettering, cut by the waterline
 *   tile({ tide, shift })        the small form: a K cut out of a square
 *   svg(drawing, { above, below, ground })       either of them as an SVG
 *   TIDES                        low, half, high: the heights the waterline may stand at
 *
 * Each drawing is { width, height, water, above, below }: two path strings, above the waterline and below it.
 * What is under water stands sideways by `shift` (a share of the letter height), because water bends light.
 * The waterline is always level and never above 70 or below 20 per cent of the letter height: outside that,
 * one of the halves is too thin to read. Letters are 1000 high. No imports, no fonts: it runs in a page or in Node.
 */
export const CAP = 1000;
export const TIDES = Object.freeze({ low: 0.26, half: 0.41, high: 0.665 });

/** [advance, outline]. Straight runs are L, curves C; every outline is closed. The half tide meets the foot of the E's middle bar and the high one the end of the S, so no sliver is left over. */
const LETTERS = {
  K: [606, 'M0 0L236 0L236 384L356 0L606 0L436 478L618 1000L362 1000L271 740L236 838L236 1000L0 1000Z'],
  E: [468, 'M0 0L456 0L456 192L236 192L236 404L420 404L420 590L236 590L236 808L462 808L462 1000L0 1000Z'],
  S: [545, 'M545 335L313 335L313 258C313 200 301 172 272.5 172C244 172 232 200 232 258C232 322 256 352 314 388L420 452C505 504 545 580 545 712L545 742C545 914 450 1014 272.5 1014C95 1014 0 914 0 742L0 665L232 665L232 742C232 800 244 828 272.5 828C301 828 313 800 313 742C313 678 289 648 231 612L125 548C40 496 0 420 0 288L0 258C0 86 95 -14 272.5 -14C450 -14 545 86 545 258Z'],
  T: [530, 'M0 0L530 0L530 198L383 198L383 1000L147 1000L147 198L0 198Z'],
  L: [440, 'M0 0L236 0L236 802L446 802L446 1000L0 1000Z'],
};
/** White between letters, and the pairs that need less or more of it. */
const GAP = 66, PAIR = { KE: 2, ES: -8, ST: -14, TL: 6, LE: -2 };

const n = (v) => String(Math.round(v * 10) / 10);
const read = (d) => [...d.matchAll(/([MLCZ])([^MLCZ]*)/g)].map(([, t, v]) => [t, (v.match(/-?[\d.]+/g) || []).map(Number)]);
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
/** One closed outline as segments, each a list of points: two for a line, four for a curve. */
function segments(d, x, y = 0) {
  const out = []; let at, first;
  for (const [t, v] of read(d)) {
    const p = []; for (let i = 0; i < v.length; i += 2) p.push([v[i] + x, v[i + 1] + y]);
    if (t === 'M') at = first = p[0]; else if (t === 'Z') { if (!near(at, first)) out.push([at, first]); } else { out.push([at, ...p]); at = p.at(-1); }
  }
  return out;
}
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A segment in two at t: exact for lines and curves alike (de Casteljau). */
function split(s, t) { const left = [s[0]], right = [s.at(-1)]; let p = s; while (p.length > 1) { p = p.slice(1).map((q, i) => mid(p[i], q, t)); left.push(p[0]); right.unshift(p.at(-1)); } return [left, right]; }
const heightAt = (s, t) => { let p = s; while (p.length > 1) p = p.slice(1).map((q, i) => mid(p[i], q, t)); return p[0][1]; };
/** Where a segment crosses the line y, as values of t. */
function crossings(s, y) {
  const steps = s.length === 2 ? 1 : 24, found = [];
  for (let i = 0; i < steps; i++) { let a = i / steps, b = (i + 1) / steps; const up = heightAt(s, a) < y; if (up === (heightAt(s, b) < y)) continue; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if ((heightAt(s, m) < y) === up) a = m; else b = m; } found.push((a + b) / 2); }
  return found;
}
/** The part of an outline on one side of the line y, closed along the line, as outlines again. */
function side(outline, y, above) {
  const parts = outline.flatMap((s) => { const out = []; let rest = s, done = 0; for (const t of crossings(s, y)) { const [a, b] = split(rest, (t - done) / (1 - done)); out.push(a); rest = b; done = t; } return [...out, rest]; }).filter((s) => (heightAt(s, 0.5) < y) === above);
  const runs = []; for (const s of parts) { const was = runs.at(-1); if (was && near(was.at(-1).at(-1), s[0])) was.push(s); else runs.push([s]); }
  if (runs.length > 1 && near(runs[0][0][0], runs.at(-1).at(-1).at(-1))) runs[0] = [...runs.pop(), ...runs[0]];
  // Along the line, ink runs from the 1st crossing to the 2nd, from the 3rd to the 4th: join the ends in those pairs.
  const ends = runs.flatMap((r, i) => [{ i, last: false, x: r[0][0][0] }, { i, last: true, x: r.at(-1).at(-1)[0] }]).sort((p, q) => p.x - q.x), next = new Map(), loops = [], seen = new Set();
  for (let i = 0; i + 1 < ends.length; i += 2) { const [p, q] = ends[i].last ? [ends[i], ends[i + 1]] : [ends[i + 1], ends[i]]; next.set(p.i, q.i); }
  for (let i = 0; i < runs.length; i++) { if (seen.has(i)) continue; const loop = []; for (let k = i; k !== undefined && !seen.has(k); k = next.get(k)) { seen.add(k); loop.push(...runs[k]); } loops.push(loop); }
  return loops;
}
const write = (loops, x) => loops.map((l) => { let at = null; return `${l.map((s) => { const go = at && Math.hypot(at[0] - s[0][0], at[1] - s[0][1]) < 0.05 ? '' : `${at ? 'L' : 'M'}${n(s[0][0] + x)} ${n(s[0][1])}`; at = s.at(-1); return `${go}${s.length === 2 ? 'L' : 'C'}${s.slice(1).map((p) => `${n(p[0] + x)} ${n(p[1])}`).join(' ')}`; }).join('')}Z`; }).join('');
const level = (tide) => { const t = typeof tide === 'string' ? TIDES[tide] : tide; if (!(t >= 0.2 && t <= 0.7)) throw new Error(`The waterline stands between 0.2 and 0.7 of the letter height, not ${tide}.`); return Math.round((1 - t) * CAP); };

/** The name, or any word in the letters K E S T L. */
export function word({ tide = 'half', shift = 0.08, text = 'KESTLE' } = {}) {
  const water = level(tide), by = shift * CAP; let x = 0;
  const shapes = [...text].map((c, i) => { const [wide, d] = LETTERS[c], at = x; x += wide + GAP + (PAIR[c + (text[i + 1] || '')] || 0); return segments(d, at); });
  return { width: Math.max(...shapes.at(-1).flat().map((p) => p[0])) + by, height: CAP, water, above: shapes.map((s) => write(side(s, water, true), 0)).join(''), below: shapes.map((s) => write(side(s, water, false), by)).join('') };
}

/** A K cut out of a square. The square does not move: only what is seen through the water does. */
export function tile({ tide = 'half', shift = 0.09, size = 1420 } = {}) {
  const by = shift * CAP, top = (size - CAP) / 2, water = level(tide) + top, k = segments(LETTERS.K[1], (size - 618 - by) / 2, top), box = (a, b) => `M0 ${n(a)}L0 ${n(b)}L${size} ${n(b)}L${size} ${n(a)}Z`; // drawn the other way round from the K, so the K is a hole
  return { width: size, height: size, water, above: box(0, water) + write(side(k, water, true), 0), below: box(water, size) + write(side(k, water, false), by) };
}

/** As an SVG. `above` and `below` are the two paints; `ground` paints what is behind. */
export function svg({ width, height, above, below }, { above: a = 'currentColor', below: b = a, ground = null, title = 'Kestle', pad = 0 } = {}) {
  const over = height === CAP ? 14 : 0, y = -over - pad, w = width + 2 * pad, h = height + 2 * over + 2 * pad; // the S stands a little over the line at both ends
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(-pad)} ${n(y)} ${n(w)} ${n(h)}" role="img"><title>${title}</title>${ground ? `<path fill="${ground}" d="M${n(-pad)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z"/>` : ''}${a === b ? `<path fill="${a}" d="${above}${below}"/>` : `<path fill="${a}" d="${above}"/><path fill="${b}" d="${below}"/>`}</svg>\n`;
}
