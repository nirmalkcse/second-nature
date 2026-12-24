/**
 * second-nature · game/slice.mjs
 *
 * The nine-slice work of game.mjs: finds the cuts, tests the parts that will be stretched, draws the panel at any size.
 * Everything here takes a raster.mjs image ({ width, height, data }) and gives back plain data or another image.
 *
 *   findInsets(image)                → { insets: { top, right, bottom, left }, tight, how, period, breaks }, or null when nothing in it repeats
 *   judgeSlice(image, insets, found) → { findings, zones, smallest, tile, empty }
 *   grow(image, insets, w, h, tile)  → the panel drawn at w × h
 *   proof(image, insets, tile)       → one sheet: the cuts, and the smallest, a wide and a tall panel, on light and on dark
 *   values(insets, image, tile)      → the same cuts as CSS, Unity, Godot and Unreal write them
 *
 * Colours are compared as they are seen, multiplied by alpha: what lies hidden under a clear pixel is judged on its own.
 * Exports: findInsets, judgeSlice, grow, proof, values, zonesOf. Importing runs nothing.
 */
import { resize, sheet } from '../eye/raster.mjs';

const SAME = 3; // steps of 255 that still count as the same colour
const step = ({ width, data }, x, y, u, v) => { const p = (y * width + x) * 4, q = (v * width + u) * 4, a = data[p + 3], b = data[q + 3]; let m = Math.abs(a - b); for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(data[p + c] * a - data[q + c] * b) / 255); return m; };
/** Largest difference between two lines of a box: columns when axis is x, rows when it is y. */
function apart(image, box, axis, i, j, stopAt = Infinity) {
  let most = 0; const [from, to] = axis === 'x' ? [box.y0, box.y1] : [box.x0, box.x1];
  for (let k = from; k < to; k++) { const d = axis === 'x' ? step(image, i, k, j, k) : step(image, k, i, k, j); if (d > most) { most = d; if (most > stopAt) break; } }
  return most;
}

/** Is there a real change inside one repeat? Without it a slow fade passes for a pattern. */
const varied = (image, box, axis, s, p) => { for (let k = 1; k < p; k++) if (apart(image, box, axis, s, s + k, SAME * 3) > SAME * 3) return true; return false; };

/** Longest stretch of lines that are all alike; one that repeats, or one that fades evenly, wins when it is twice as long. */
function still(image, box, axis) {
  const [from, to] = axis === 'x' ? [box.x0, box.x1] : [box.y0, box.y1], size = to - from, middle = (from + to) / 2; let best = null;
  const keep = (s, e, period) => { const n = e - s, off = Math.abs((s + e) / 2 - middle); if (!best || n > best.e - best.s || (n === best.e - best.s && off < best.off)) best = { s, e, period, off }; };
  for (let s = from; s < to;) { let e = s + 1; while (e < to && apart(image, box, axis, s, e, SAME) <= SAME) e++; keep(s, e, 0); s = e; }
  const flat = best, long = (r) => (r ? r.e - r.s : 0); best = null;
  for (let p = 2; p <= size / 3; p++) { // a pattern: line i is line i + p
    let s = from; for (let i = from; i + p <= to; i++) if (i + p === to || apart(image, box, axis, i, i + p, SAME) > SAME) { const n = i + p - s; if (n >= p * 2 && n >= size * 0.25 && varied(image, box, axis, s, p)) keep(s, s + Math.floor(n / p) * p, p); s = i + 1; }
    if (best) break;
  }
  const pattern = best; best = null;
  for (let s = from, e = from + 1; e <= to; e++) if (e === to || apart(image, box, axis, e - 1, e) > SAME) { keep(s, e, 0); s = e; } // neighbours alike, ends not: a fade
  const fade = best, enough = Math.max(3, size * 0.06);
  if (long(pattern) >= enough && long(pattern) > long(flat) * 2) return pattern;
  if (long(fade) > size * 0.35 && long(fade) > long(flat) * 2) return fade;
  if (long(flat) < enough) return null;
  // The same line again further on means that something stands between two flat parts: an ornament, a rivet, a tail.
  const again = []; for (let i = from; i < to; i++) if ((i < flat.s || i >= flat.e) && apart(image, box, axis, flat.s, i, SAME) <= SAME) again.push(i);
  if (again.length >= 3) { const after = again.filter((i) => i >= flat.e), before = again.filter((i) => i < flat.s); flat.breaks = after.length > before.length ? [flat.e, after[0]] : [before.at(-1) + 1, flat.s]; }
  return flat;
}

/** Cuts on multiples of 4, so that half and quarter size stay whole, wherever the flat part leaves room. */
function tidy(found, { width: w, height: h }) {
  const i = { ...found.insets }; if (found.how === 'tile') return found;
  for (const [a, b, full] of [['left', 'right', w], ['top', 'bottom', h]]) for (const by of [4, 2]) { const p = Math.ceil(i[a] / by) * by, q = Math.ceil(i[b] / by) * by; if (full - p - q >= 4 && (full - p - q) * 2 >= full - i[a] - i[b]) { i[a] = p; i[b] = q; break; } }
  return { ...found, insets: i, tight: found.insets };
}

export const findInsets = (image) => { const f = find(image); return f && tidy(f, image); };
function find(image) {
  const { width: w, height: h } = image, all = { x0: 0, x1: w, y0: 0, y1: h }, x = still(image, all, 'x'), y = still(image, all, 'y');
  if (x && y) return { insets: { top: y.s, right: w - x.e, bottom: h - y.e, left: x.s }, how: x.period || y.period ? 'tile' : 'stretch', period: { x: x.period, y: y.period }, breaks: { x: x.breaks || null, y: y.breaks || null } };
  // The middle may be a picture while the frame is flat: look at a band round the edge, as deep as it stays flat.
  for (let part = 7; part >= 1; part--) {
    const b = Math.round((Math.min(w, h) * part) / 20); if (b < 2) break;
    const run = (axis) => { const far = axis === 'x' ? h : w, near = still(image, axis === 'x' ? { ...all, y1: b } : { ...all, x1: b }, axis), away = still(image, axis === 'x' ? { ...all, y0: far - b } : { ...all, x0: far - b }, axis); if (!near || !away) return null; const s = Math.max(near.s, away.s), e = Math.min(near.e, away.e); return e - s >= (axis === 'x' ? w : h) * 0.25 ? { s, e, period: Math.max(near.period, away.period) } : null; };
    const fx = run('x'), fy = run('y'); if (fx && fy) return { insets: { top: Math.max(fy.s, 1), right: Math.max(w - fx.e, 1), bottom: Math.max(h - fy.e, 1), left: Math.max(fx.s, 1) }, how: 'frame', period: { x: fx.period, y: fy.period } };
  }
  return null;
}

/** The five parts that change size, and along which way. */
export const zonesOf = ({ width: w, height: h }, { top: t, right: r, bottom: b, left: l }) => [
  ['the top edge', 'x', { x0: l, x1: w - r, y0: 0, y1: t }], ['the bottom edge', 'x', { x0: l, x1: w - r, y0: h - b, y1: h }],
  ['the left edge', 'y', { x0: 0, x1: l, y0: t, y1: h - b }], ['the right edge', 'y', { x0: w - r, x1: w, y0: t, y1: h - b }],
  ['the middle', 'x', { x0: l, x1: w - r, y0: t, y1: h - b }], ['the middle', 'y', { x0: l, x1: w - r, y0: t, y1: h - b }],
].filter(([, , z]) => z.x1 > z.x0 && z.y1 > z.y0).map(([name, axis, box]) => ({ name, axis, box }));

/** flat, slope (changes evenly), pattern (repeats), or detail (will smear). */
function nature(image, { axis, box }) {
  const [from, to] = axis === 'x' ? [box.x0, box.x1] : [box.y0, box.y1], n = to - from; let far = 0, jump = 0;
  for (let i = from + 1; i < to; i++) { far = Math.max(far, apart(image, box, axis, from, i)); jump = Math.max(jump, apart(image, box, axis, i - 1, i)); }
  if (far <= SAME) return { kind: 'flat' };
  for (let p = 2; p <= n / 2; p++) { let same = varied(image, box, axis, from, p); for (let i = from; i + p < to && same; i++) same = apart(image, box, axis, i, i + p, SAME) <= SAME; if (same) return { kind: 'pattern', period: p, whole: n % p === 0, length: n }; }
  return jump <= Math.max(4, (far / n) * 3) && apart(image, box, axis, from, to - 1) > far * 0.6 ? { kind: 'slope', far: Math.round(far) } : { kind: 'detail', far: Math.round(far) };
}

const light = (d, p) => 0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2];
/** White or black left in the half-clear pixels of the edge, and the colour hidden under the clear ones. */
function edges({ width: w, height: h, data: d }) {
  let clear = 0, solid = 0, semi = 0, off = 0; const miss = { white: 0, black: 0 }, hidden = { n: 0, far: 0, tone: 0 };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (y * w + x) * 4, a = d[p + 3]; if (a < 8) clear++; else if (a > 247) solid++;
    if (a < 8) { for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = (Y * w + X) * 4; if (d[q + 3] > 128) { hidden.n++; if (Math.abs(light(d, p) - light(d, q)) > 48) { hidden.far++; hidden.tone += light(d, p); } break; } } continue; }
    if (a < 40 || a > 235) continue;
    let sum = 0, n = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = (Y * w + X) * 4; if (d[q + 3] > 247) { sum += light(d, q); n++; } }
    if (!n) continue; const want = sum / n, got = light(d, p), k = a / 255; semi++; off += Math.abs(got - want); miss.white += Math.abs(got - (want * k + 255 * (1 - k))); miss.black += Math.abs(got - want * k);
  }
  const matte = semi >= 8 && off / semi > 10 ? ['white', 'black'].find((m) => miss[m] < off * 0.35) : null;
  return { clear, solid, matte: matte || null, hidden: hidden.n >= 8 && hidden.far > hidden.n * 0.5 ? (hidden.tone / hidden.far > 128 ? 'light' : 'dark') : null };
}

const SIDES = ['top', 'right', 'bottom', 'left'];
export function judgeSlice(image, insets, { breaks = null } = {}) {
  const { width: w, height: h, data: d } = image, { top, right, bottom, left } = insets, findings = [], say = (level, id, says, fix) => findings.push({ level, id, says, fix }), mw = w - left - right, mh = h - top - bottom;
  if (mw < 1 || mh < 1) { say('stop', 'no-middle', `The cuts leave no middle: ${left} + ${right} of ${w} px across, ${top} + ${bottom} of ${h} px down.`, 'Make the cuts smaller or the picture larger.'); return { findings, zones: [], smallest: [left + right, top + bottom] }; }
  const zones = zonesOf(image, insets).map((z) => ({ name: z.name, axis: z.axis, ...nature(image, z) })), named = (kind) => [...new Set(zones.filter((z) => z.kind === kind).map((z) => z.name))], list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), cap = (s) => s[0].toUpperCase() + s.slice(1);
  const smear = named('detail'), frame = smear.filter((n) => n !== 'the middle');
  if (frame.length) say('stop', 'smear', `${cap(list(frame))} ${frame.length > 1 ? 'are' : 'is'} not flat: the detail there will smear when the box grows.`, 'Move the detail into a corner, move the cut past it, or draw it as a separate piece laid on top.');
  if (smear.includes('the middle')) say('fix', 'middle', 'The middle is a picture, not a flat colour: it will smear when the box grows.', 'Leave the middle out, and lay the texture under the frame as its own repeating picture.');
  const patterns = zones.filter((z) => z.kind === 'pattern'), torn = patterns.filter((z) => !z.whole);
  if (torn.length) { const z = torn[0]; say('fix', 'seam', `${cap(z.name)} repeats every ${z.period} px but is ${z.length} px long: the pattern breaks where it starts again.`, `Make that part ${Math.max(1, Math.floor(z.length / z.period)) * z.period} px long, a whole number of repeats.`); }
  for (const [axis, full, a, b] of [['x', w, left, right], ['y', h, top, bottom]]) { const g = breaks?.[axis]; if (!g) continue; const mid = (g[0] + g[1]) / 2 / full, inside = mid > 0.3 && mid < 0.7;
    say(inside ? 'fix' : 'note', 'break', `Something at ${axis} ${g[0]} to ${g[1]} breaks the flat part, so the cuts go round it: ${a} and ${b} px.`, inside ? 'It will not stay in the middle of a wider box. Lay it on top as a separate piece.' : 'Right for a tail or a tab that keeps to its end. Anything else belongs in a separate piece.'); }
  const slope = named('slope'); if (slope.length) say('note', 'slope', `${cap(list(slope))} ${slope.length > 1 ? 'fade' : 'fades'} from one end to the other: on a large box the fade shows bands, and two boxes of different size do not match.`, 'Flat colour there, or let the engine draw the fade.');
  if (Math.min(mw, mh) < 3 && !smear.length) say('note', 'thin', `Only ${Math.min(mw, mh)} px is left to stretch: with smoothing on, the corners bleed into it.`, 'Leave at least 4 px (convention).');
  const e = edges(image);
  if (e.matte) say('fix', 'fringe', `The half-clear pixels of the edge still hold the ${e.matte} they were drawn on: a ${e.matte === 'white' ? 'light' : 'dark'} line shows on ${e.matte === 'white' ? 'dark' : 'light'} scenes.`, `Export again on nothing, not on ${e.matte}. Do not cut it out of a flat picture.`);
  if (e.hidden && !e.matte) say('note', 'hidden', `Under the clear pixels lies a ${e.hidden} colour. Smoothing pulls it in as a thin line.`, 'Unity: Alpha Is Transparency. Godot: Fix Alpha Border. Elsewhere: spread the edge colour outwards, or premultiply.');
  if (!e.clear && e.solid === w * h) { // no alpha at all, and corners that look cut out
    const at = (x, y) => (y * w + x) * 4, k = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)], one = k.every((p) => Math.abs(light(d, p) - light(d, k[0])) < 6), edge = at(w >> 1, 0), tone = light(d, k[0]);
    if (one && (tone > 240 || tone < 14) && [0, 1, 2].some((c) => Math.abs(d[edge + c] - d[k[0] + c]) > 24)) say('fix', 'corners', `The corners are ${tone > 240 ? 'white' : 'black'}, not clear: the file has no transparency, so the box brings its own ground along.`, 'Export as PNG with transparency.');
  }
  const a = (x, y) => d[(y * w + x) * 4 + 3], cx = left + (mw >> 1), cy = top + (mh >> 1), into = { top: (i) => a(cx, i), bottom: (i) => a(cx, h - 1 - i), left: (i) => a(i, cy), right: (i) => a(w - 1 - i, cy) };
  const shorn = SIDES.filter((s) => into[s](0) > 8 && into[s](0) < 248 && into[s](1) > into[s](0) + 1), half = shorn.filter((s) => into[s](1) > 247);
  if (half.length) say('fix', 'half-pixel', `The ${list(half)} edge falls between two pixels: it will look soft on every screen.`, 'Move the shape onto whole pixels.');
  else if (shorn.length) say('fix', 'cut-shadow', `The shadow is cut off at the ${list(shorn)}: a hard line will show round the box.`, 'Give the picture more room, until the outermost pixel is clear.');
  if (w % 4 || h % 4) say('note', 'size', `${w} × ${h} is not a multiple of 4: most graphics cards pack pictures in blocks of 4, so on its own it stays unpacked or blurs.`, `Make it ${Math.ceil(w / 4) * 4} × ${Math.ceil(h / 4) * 4}, or put it in an atlas.`);
  const odd = SIDES.filter((s) => insets[s] % 2); if (odd.length) say('note', 'half-size', `At half size the ${list(odd)} ${odd.length > 1 ? 'cuts fall' : 'cut falls'} between pixels (${odd.map((s) => insets[s]).join(', ')} px).`, 'Even cuts, better still multiples of 4 (convention).');
  const lean = [left + right + 4, top + bottom + 4]; if (!named('pattern').length && !smear.length && !slope.length && w * h > 128 * 128 && lean[0] * lean[1] < (w * h) / 2) say('note', 'waste', `The flat middle could be 4 px: ${lean[0]} × ${lean[1]} instead of ${w} × ${h}, ${Math.round((1 - (lean[0] * lean[1]) / (w * h)) * 100)}% less.`, 'Cut the middle down.');
  const rank = { stop: 0, fix: 1, note: 2 }; findings.sort((p, q) => rank[p.level] - rank[q.level]);
  return { findings, zones, smallest: [left + right, top + bottom], tile: patterns.length > 0, empty: zones.some((z) => z.name === 'the middle') && a(cx, cy) < 8 };
}

/** Draws the panel at w × h: corners as they are, the rest stretched or repeated. */
export function grow(image, { top, right, bottom, left }, w, h, tile = false) {
  const { width: W, height: H, data } = image, out = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
  const back = (i, size, full, a, b) => { if (i < a) return i; if (i >= size - b) return full - (size - i); const from = full - a - b, to = size - a - b; return a + (tile ? (i - a) % from : Math.min(from - 1, Math.floor(((i - a + 0.5) * from) / to))); };
  for (let y = 0; y < h; y++) { const v = Math.min(H - 1, Math.max(0, back(y, h, H, top, bottom))); for (let x = 0; x < w; x++) { const u = Math.min(W - 1, Math.max(0, back(x, w, W, left, right))), p = (v * W + u) * 4; out.data.set(data.subarray(p, p + 4), (y * w + x) * 4); } }
  return out;
}

const bigger = ({ width: w, height: h, data }, k) => { const out = { width: w * k, height: h * k, data: new Uint8ClampedArray(w * h * k * k * 4) }; for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const p = (Math.floor(y / k) * w + Math.floor(x / k)) * 4; out.data.set(data.subarray(p, p + 4), (y * w * k + x) * 4); } return out; };
/** The image on a plain ground with room round it. */
function on(image, ground, pad) {
  const w = image.width + pad * 2, h = image.height + pad * 2, out = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
  for (let i = 0; i < out.data.length; i += 4) { out.data.set(ground, i); out.data[i + 3] = 255; }
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) { const s = (y * image.width + x) * 4, o = ((y + pad) * w + x + pad) * 4, k = image.data[s + 3] / 255; for (let c = 0; c < 3; c++) out.data[o + c] = image.data[s + c] * k + out.data[o + c] * (1 - k); }
  return out;
}
const PALE = [214, 218, 214], DARK = [34, 40, 46], CUT = [226, 0, 116];

export function proof(image, insets, tile = false) {
  const { width: w, height: h } = image, { top, right, bottom, left } = insets, small = [left + right, top + bottom];
  if (Math.max(w, h) > 512) { const k = 512 / Math.max(w, h), less = resize(image, Math.round(w * k), Math.round(h * k)); return proof(less, Object.fromEntries(SIDES.map((s) => [s, Math.max(1, Math.round(insets[s] * k))])), tile); }
  const z = Math.max(1, Math.floor(360 / Math.max(w, h))), pad = 24, plan = on(bigger(image, z), PALE, pad), line = (x, y, horizontal) => { const n = horizontal ? plan.width : plan.height; for (let i = 0; i < n; i++) if (i % 8 < 5) for (let t = 0; t < 2; t++) plan.data.set([...CUT, 255], ((horizontal ? y + t : i) * plan.width + (horizontal ? i : x + t)) * 4); };
  for (const x of [left, w - right]) line(pad + x * z - 1, 0, false); for (const y of [top, h - bottom]) line(0, pad + y * z - 1, true);
  const whole = (n, a, period) => (tile ? a + Math.max(1, Math.round((n - a) / period)) * period : n), mw = w - left - right, mh = h - top - bottom, wide = [whole(Math.max(w * 3, 420), left + right, mw), h], tall = [w, whole(Math.max(h * 2, 300), top + bottom, mh)], draw = ([a, b], ground) => on(grow(image, insets, Math.max(1, a), Math.max(1, b), tile), ground, pad), name = ([a, b]) => `${a}x${b}`;
  return sheet([[{ image: plan, title: `the cuts, ${z} times size` }, { image: draw(tall, PALE), title: `tall ${name(tall)}` }, { image: draw(tall, DARK), title: 'on dark' }], [{ image: draw(small, PALE), title: `least ${name(small)}` }, { image: draw(small, DARK), title: '' }, { image: draw(wide, PALE), title: `wide ${name(wide)}` }], [{ image: draw(wide, DARK), title: 'wide, on dark' }]]);
}

/** One set of cuts, written the way each engine wants it. */
export function values({ top: t, right: r, bottom: b, left: l }, { width: w, height: h }, { name = 'panel.png', tile = false, empty = false } = {}) {
  const f = (n, of) => String(Math.round((n / of) * 1e4) / 1e4), same = t === r && r === b && b === l, px = same ? `${t}px` : `${t}px ${r}px ${b}px ${l}px`;
  return {
    css: `border: solid transparent; border-width: ${px}; border-image: url("${name}") ${same ? t : `${t} ${r} ${b} ${l}`}${empty ? '' : ' fill'} ${tile ? 'round' : 'stretch'};`,
    unity: `Border L ${l}  T ${t}  R ${r}  B ${b}; in code new Vector4(${l}, ${b}, ${r}, ${t}). Mesh Type Full Rect, Image Type ${tile ? 'Tiled' : 'Sliced'}${empty ? ', Fill Center off' : ''}.`,
    godot: `patch_margin_left ${l}, _top ${t}, _right ${r}, _bottom ${b}; axis_stretch ${tile ? '2 (tile fit)' : '0 (stretch)'}${empty ? '; draw_center off' : ''}.`,
    unreal: `Draw As ${tile ? 'Border (it repeats the edges and leaves the middle out)' : 'Box'}, Margin Left ${f(l, w)}, Top ${f(t, h)}, Right ${f(r, w)}, Bottom ${f(b, h)}; Image Size ${w} × ${h}.`,
  };
}
