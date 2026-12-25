/**
 * second-nature · eye/checks.mjs
 *
 * From one picture (camera.mjs) to facts and checks. Pure: no browser, no files.
 *
 *   look(shot, { kind, stops })  → { facts, checks, seen }
 *   checks                       { id, ok, stop, said, value? }   in the order a designer would act on them
 *   KINDS                        what each kind of work asks for: its limits, and which checks make sense there
 *
 * Two sorts of check. A `stop` is a fault that can be shown to anybody: words too faint for what they sit on,
 * or something else being louder than the thing the maker said must come first. Everything else is a note, because
 * its limit is our judgement and good work sometimes breaks it on purpose. A note is a question, not a verdict.
 */
import { lettering } from './lettering.mjs';
import { planes, resize, fit, linear } from './raster.mjs';
import { squint, pullOf } from './squint.mjs';

/**
 * jump    largest size of type over the usual size        margin  smallest distance of words from the frame, as a share of the short side
 * thumb   the long side, in pixels, at which the first read must survive; none for what is only ever held in the hand
 * levels  most combinations of size and weight
 */
export const KINDS = Object.freeze({
  page: { name: 'a web page', width: 1440, height: 900, jump: 2.2, margin: 0.012, levels: 0, thumb: 360 },
  app: { name: 'a phone screen', width: 390, height: 844, jump: 1.4, margin: 0.03, levels: 0, thumb: 320 },
  tool: { name: 'a working screen', width: 1440, height: 900, jump: 1.2, margin: 0.004, levels: 0, thumb: 480, dense: true },
  poster: { name: 'a poster', width: 900, height: 1273, full: true, jump: 4, margin: 0.03, levels: 5, thumb: 200 },
  banner: { name: 'a large banner', width: 1600, height: 800, full: true, jump: 2.5, margin: 0.03, levels: 4, thumb: 160 },
  social: { name: 'a post or thumbnail', width: 1080, height: 1080, full: true, jump: 2, margin: 0.03, levels: 4, thumb: 168 },
  slide: { name: 'a slide', width: 1920, height: 1080, jump: 1.8, margin: 0.03, levels: 5, thumb: 320 },
  document: { name: 'a document page', width: 794, height: 1123, jump: 1.3, margin: 0.05, levels: 0 },
  card: { name: 'a card, menu or certificate', width: 900, height: 1273, full: true, jump: 1.6, margin: 0.03, levels: 8 },
  pack: { name: 'a pack or label', width: 1000, height: 1000, full: true, jump: 2.5, margin: 0.02, levels: 6, thumb: 160 },
  game: { name: 'a game screen', width: 1920, height: 1080, jump: 1.2, margin: 0.03, levels: 0, thumb: 480, dense: true },
  mark: { name: 'a logo or icon', width: 1200, height: 1200, thumb: 32, plain: true },
  still: { name: 'a picture or render', width: 1600, height: 1000, thumb: 200, plain: true },
});

const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
const lum = (r, g, b) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
export const ratio = (p, q) => (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05);
const quote = (t) => `"${t.length > 34 ? `${t.slice(0, 32).trim()}…` : t}"`;

/** Contrast of one line of text with the pixels it really sits on. The worst tenth decides, because that is where reading stops. */
export function onGround(text, bare, scale) {
  const [r, g, b, a] = text.ink; if (a < 0.02) return null; // drawn some other way, for example as a gradient
  const x0 = Math.max(0, Math.round(text.x * scale)), x1 = Math.min(bare.width - 1, Math.round((text.x + text.w) * scale)), y0 = Math.max(0, Math.round((text.y + text.h * 0.18) * scale)), y1 = Math.min(bare.height - 1, Math.round((text.y + text.h * 0.86) * scale)); // the letters, not the leading
  if (x1 - x0 < 2 || y1 - y0 < 2) return null;
  const stepX = Math.max(1, Math.floor((x1 - x0) / 90)), stepY = Math.max(1, Math.floor((y1 - y0) / 14)), found = []; let lo = 1, hi = 0;
  for (let y = y0; y <= y1; y += stepY) for (let x = x0; x <= x1; x += stepX) {
    const o = (y * bare.width + x) * 4, R = bare.data[o], G = bare.data[o + 1], B = bare.data[o + 2], under = lum(R, G, B), over = lum(Math.round(r * a + R * (1 - a)), Math.round(g * a + G * (1 - a)), Math.round(b * a + B * (1 - a)));
    found.push(ratio(over, under)); if (under < lo) lo = under; if (under > hi) hi = under;
  }
  found.sort((p, q) => p - q); return { worst: found[Math.floor(found.length * 0.1)], usual: found[found.length >> 1], best: found[Math.floor(found.length * 0.9)], uneven: ratio(hi, lo) > 1.35 };
}

/** The colours that cover the picture, commonest first: { lab, hex, share, chroma, hue }. Close colours are joined. */
export function colours(image, most = 8) {
  const small = fit(image, 260), { L, a, b } = planes(small), n = L.length, bins = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(L[i] / 6)},${Math.round(a[i] / 8)},${Math.round(b[i] / 8)}`, v = bins.get(k) || { n: 0, L: 0, a: 0, b: 0, r: 0, g: 0, B: 0 }; v.n++; v.L += L[i]; v.a += a[i]; v.b += b[i]; v.r += small.data[i * 4]; v.g += small.data[i * 4 + 1]; v.B += small.data[i * 4 + 2]; bins.set(k, v); }
  const groups = [];
  for (const v of [...bins.values()].sort((p, q) => q.n - p.n)) {
    const lab = [v.L / v.n, v.a / v.n, v.b / v.n], near = groups.find((g) => Math.hypot(g.lab[0] - lab[0], g.lab[1] - lab[1], g.lab[2] - lab[2]) < 13);
    if (near) near.n += v.n; else groups.push({ lab, n: v.n, rgb: [v.r / v.n, v.g / v.n, v.B / v.n] });
  }
  return groups.sort((p, q) => q.n - p.n).slice(0, most).map((g) => ({ lab: g.lab.map((x) => round(x, 1)), hex: `#${g.rgb.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`, share: round(g.n / n, 3), chroma: round(Math.hypot(g.lab[1], g.lab[2]), 1), hue: Math.round((Math.atan2(g.lab[2], g.lab[1]) * 180 / Math.PI + 360) % 360) }));
}

/** Share of the picture that is an edge, at one common size: a plain measure of how much there is to look at. */
export function busyness(image) {
  const { L, width: w, height: h } = planes(resizeTo(image, 480)); let n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (Math.hypot(L[i + 1] - L[i - 1], L[i + w] - L[i - w]) > 16) n++; }
  return n / ((w - 2) * (h - 2));
}
const resizeTo = (im, side) => { const k = side / Math.max(im.width, im.height); return resize(im, im.width * k, im.height * k); };

/** Two lengths that are almost the same: near enough to look like a mistake, too far apart to look equal. */
function nearly(values, low, high) { const s = [...values].sort((a, b) => a - b), out = []; for (let i = 1; i < s.length; i++) { const d = s[i] - s[i - 1]; if (d >= low && d <= high) out.push([s[i - 1], s[i]]); } return out; }

/**
 * Lines that nearly share an edge, a middle or a right end, and do not. Only lines that have to do with each other are measured: neighbours in a column, with nothing between them.
 * A line that agrees with another on one of the three keeps that order and is not measured on the others. Large letters set a little outward of small ones are in line to the eye.
 * Measured on 26 finished designs and the same with their blocks nudged by 3 to 5 px: benchmark/trial/eye.
 */
function astray(words, W) {
  const level = (o, t) => Math.abs(o.y + o.h / 2 - t.y - t.h / 2) < Math.max(o.h, t.h) * 0.5, follows = (t) => words.some((o) => o !== t && level(o, t) && o.x < t.x && t.x - o.x - o.w < t.size * 1.6);
  // a row is its first word and what follows on its line: the row's middle and right end are what a reader sees
  const end = (t) => { let e = t.x + t.w; for (let more = true; more;) { more = false; for (const o of words) if (o !== t && level(o, t) && o.x > t.x && o.x + o.w > e + 0.5 && o.x - e < Math.max(t.size, o.size) * 1.6) { e = o.x + o.w; more = true; } } return e; };
  const rows = words.filter((t) => t.line === 0 && t.role !== 'control' && !follows(t)).map((t) => ({ ...t, w: end(t) - t.x })), AX = { left: (t) => t.x, centre: (t) => t.x + t.w / 2, right: (t) => t.x + t.w }, same = 1.25, low = Math.max(2, W * 0.0015), out = [];
  const twin = (o, t) => Math.abs(o.x - t.x) < same && Math.abs(o.w - t.w) < same && Math.abs(o.y - t.y) < same;
  const between = (a, b) => { const [u, v] = a.y < b.y ? [a, b] : [b, a], n = a.w < b.w ? a : b; return words.some((o) => o.block !== a.block && o.block !== b.block && o.y > u.y + u.h * 0.5 && o.y + o.h < v.y + v.h * 0.5 && Math.min(o.x + o.w, n.x + n.w) - Math.max(o.x, n.x) > 0); };
  const beside = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0 && !between(a, b);
  // the left edge is shared with any line; the middle and the right end only with a neighbour, since far lines agree there by chance
  const shares = (t, f, close) => rows.some((o) => o !== t && !twin(o, t) && Math.abs(f(o) - f(t)) < same && (!close || (Math.abs(o.x - t.x) >= same && beside(o, t))));
  const own = new Map(rows.map((t) => [t, shares(t, AX.left) ? 'left' : shares(t, AX.centre, true) ? 'centre' : shares(t, AX.right, true) ? 'right' : null]));
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    const a = rows[i], b = rows[j], [s, g] = a.size <= b.size ? [a, b] : [b, a]; if (twin(a, b) || level(a, b) || !beside(a, b)) continue;
    const d = { left: Math.abs(a.x - b.x), centre: Math.abs(AX.centre(a) - AX.centre(b)), right: Math.abs(AX.right(a) - AX.right(b)) }; if (Math.min(d.left, d.centre, d.right) < same) continue;
    // an indent or a box's padding can explain a left edge a little off; nothing explains a middle that is
    const wide = Math.max(W * 0.006, s.size * 0.7), mid = Math.max(W * 0.012, wide);
    for (const k of ['left', 'centre', 'right']) {
      if (d[k] < low || d[k] > (k === 'centre' ? mid : wide) || (own.get(a) && own.get(a) !== k) || (own.get(b) && own.get(b) !== k)) continue;
      if (k === 'centre' && !(d.left > mid && d.right > mid && (a.x - b.x) * (AX.right(a) - AX.right(b)) < 0)) continue;
      if (g.size >= s.size * 1.8 && d[k] <= g.size * 0.07 && (k === 'left' ? g.x < s.x : k === 'right' && AX.right(g) > AX.right(s))) continue;
      out.push({ k, at: [Math.round(AX[k](a)), Math.round(AX[k](b))].sort((p, q) => p - q), a, b }); break;
    }
  }
  return { rows: rows.length, out };
}

export function look(shot, { kind = 'page', stops = null } = {}) {
  const K = KINDS[kind]; if (!K) throw Object.assign(new Error(`--kind is one of ${Object.keys(KINDS).join(', ')}.`), { code: 'EUSAGE' });
  const { image, bare, width: W, height: H, texts = [], pictures = [], scale = 1 } = shot, short = Math.min(W, H), checks = [], facts = {};
  const add = (id, ok, said, { stop = false, value } = {}) => checks.push({ id, ok, stop: stop && !ok, said, ...(value === undefined ? {} : { value }) });
  const seen = squint(image), grey = squint(image, { grey: true }), first = seen.regions[0]; let second = seen.regions[1];
  const marked = Object.entries(stops || shot.stops || {}).sort(([a], [b]) => a - b).map(([n, b]) => ({ n: Number(n), says: b.says || '', box: b.w <= 1.001 && b.x <= 1 && b.y <= 1 && b.h <= 1.001 ? b : { x: b.x / W, y: b.y / H, w: b.w / W, h: b.h / H } })).filter((m) => m.box.y < 1 && m.box.y + m.box.h > 0 && m.box.x < 1 && m.box.x + m.box.w > 0); // a stop on another screen is not judged here
  const named = (r) => { // what stands where the strongest mass is: the largest words there, or a picture, or a place
    if (!r) return 'nothing'; if (r.w >= 0.6 && r.h <= 0.14 && (r.cy < 0.16 || r.cy > 0.86)) return `the bar across the ${r.cy < 0.5 ? 'top' : 'bottom'}`; const mine = marked.filter((m) => m.says && r.cx >= m.box.x && r.cx <= m.box.x + m.box.w && r.cy >= m.box.y && r.cy <= m.box.y + m.box.h).sort((p, q) => p.box.w * p.box.h - q.box.w * q.box.h)[0]; if (mine) return `stop ${mine.n}, ${quote(mine.says)}`; const at = (b) => { const x = b.x / W, y = b.y / H; return r.cx >= x - 0.02 && r.cx <= x + b.w / W + 0.02 && r.cy >= y - 0.02 && r.cy <= y + b.h / H + 0.02; };
    const word = texts.filter((t) => { const x = (t.x + t.w / 2) / W, y = (t.y + t.h / 2) / H; return x >= r.x - 0.01 && x <= r.x + r.w + 0.01 && y >= r.y - 0.01 && y <= r.y + r.h + 0.01; }).sort((a, b) => b.size - a.size)[0], pic = pictures.filter(at).sort((a, b) => a.w * a.h - b.w * b.h)[0];
    const place = `${r.cy < 0.36 ? 'top' : r.cy > 0.64 ? 'bottom' : 'middle'} ${r.cx < 0.36 ? 'left' : r.cx > 0.64 ? 'right' : 'centre'}`;
    return word && (!pic || word.size > short * 0.04) ? `${quote(word.text)} (${place})` : pic ? `${pic.alt ? quote(pic.alt) : `the ${pic.kind === 'img' ? 'picture' : pic.kind === 'svg' ? 'drawing' : pic.kind}`} (${place})` : word ? `${quote(word.text)} (${place})` : `the ${place}`;
  };
  if (second) second = seen.regions.slice(1).find((r) => !marked.length || named(r) !== named(first)); // a thing in two halves is no rival to itself
  facts.first = first ? named(first) : null; facts.second = second ? named(second) : null; facts.regions = seen.regions.length;

  // 1. What comes first
  if (!first) add('first-read', K.plain === true && false, 'Nothing stands out from the ground at all.', { value: 0 });
  else { const lead = second ? round(1 / Math.max(0.01, second.pull)) : 99; facts.lead = lead; add('first-read', lead >= 1.15, second ? (lead >= 1.15 ? `${facts.first} comes first, ${Math.min(lead, 99)} times as strong as ${facts.second}` : `Two things pull equally: ${facts.first} and ${facts.second}. Decide which comes first and quiet the other.`) : `${facts.first} comes first, alone`, { value: lead }); }
  if (marked.length) {
    const pulls = marked.map((m) => ({ ...m, box_: m.box, ...pullOf(seen, m.box) })), one = pulls[0], rank = pulls.map((p) => p.box);
    // A piece of the stop, or the ground it stands on, is no rival to it: a lit window does not compete with the words painted on it.
    const b1 = one.box_, own = (r) => { if (!r) return false; const w = Math.min(r.x + r.w, b1.x + b1.w) - Math.max(r.x, b1.x), h = Math.min(r.y + r.h, b1.y + b1.h) - Math.max(r.y, b1.y); return w > 0 && h > 0 && ((w * h) / (r.w * r.h) > 0.4 || (w * h) / (b1.w * b1.h) > 0.6); }, beaten = one.ratio < 0.8 && !own(one.where), late = pulls.findIndex((p, i) => i && rank[i] > rank[i - 1] * 1.15);
    facts.stops = pulls.map(({ n, says, box, rival, ratio: q }) => ({ n, says, pull: round(box, 3), rival: round(rival, 3), ratio: round(q) }));
    add('stop-order', !beaten && late < 0, beaten ? `Stop 1${one.says ? ` ${quote(one.says)}` : ''} has ${Math.round(one.ratio * 100)}% of the pull of ${named(one.where)}, which nobody asked for.` : late > 0 ? `Stop ${pulls[late].n} is louder than stop ${pulls[late - 1].n}.` : 'The declared order is the order of strength.', { stop: beaten && !K.dense, value: round(one.ratio) }); // on working and game screens it only speaks: it was never tried on sound ones, and it rates a small solid shape above large letters
    const inGrey = pullOf(grey, marked[0].box); const holds = inGrey.ratio >= 0.75 || own(inGrey.where); add('grey-first', holds, holds ? 'Stop 1 still leads without colour.' : `Without colour, stop 1 falls to ${Math.round(inGrey.ratio * 100)}% of ${named(inGrey.where)}. Give it a difference in lightness.`, { value: round(inGrey.ratio) });
  }

  // 2. Words on what they sit on
  // The same words drawn twice in one place are one line to a reader: a label under its highlighted copy. The clearer one counts.
  const clear = new Map(), of = (t) => { if (!clear.has(t)) clear.set(t, bare ? onGround(t, bare, scale)?.usual || 0 : 0); return clear.get(t); }, twice = (t, o) => o !== t && o.text === t.text && Math.abs(o.x - t.x) < t.w * 0.2 && Math.abs(o.y - t.y) < t.h * 0.3 && (of(o) > of(t) || (of(o) === of(t) && texts.indexOf(o) < texts.indexOf(t)));
  const led = !marked.length && pictures.some((p) => p.w * p.h >= W * H * 0.3 && p.w < W * 1.6); // a picture carries this view, so its type may be small
  const words = texts.filter((t) => t.text.length && t.size > 0 && !texts.some((o) => twice(t, o)));
  if (bare && words.length) {
    const faint = [], unknown = [];
    for (const t of words) {
      if (t.off || !/[\p{L}\p{N}]/u.test(t.text)) continue; const c = onGround(t, bare, scale); if (!c) { unknown.push(t); continue; }
      const need = t.size >= 24 || (t.size >= 18.66 && t.weight >= 700) ? 3 : 4.5; if (c.worst < need - 0.05) faint.push({ t, need, ...c });
    }
    faint.sort((p, q) => p.worst / p.need - q.worst / q.need); const sinks = (f) => f.uneven && f.best >= f.need, over = faint.filter(sinks), flat = faint.filter((f) => !sinks(f)), tell = (f) => `${quote(f.t.text)} at ${round(f.worst, 1)}:1 where ${f.need}:1 is needed`;
    add('contrast', !flat.length, flat.length ? `${flat.length} ${flat.length === 1 ? 'line is' : 'lines are'} too faint: ${tell(flat[0])}.` : 'Every line stands clear of its ground.', { stop: true, value: flat.length });
    if (over.length || words.some((t) => onGround(t, bare, scale)?.uneven)) add('text-on-picture', !over.length, over.length ? `${over.length} ${over.length === 1 ? 'line sits' : 'lines sit'} on an uneven ground and sink into part of it: ${tell(over[0])}. Calm the ground there, or give the words their own.` : 'Words over pictures hold everywhere they sit.', { stop: true, value: over.length });
    if (unknown.length) facts.unmeasured = unknown.length;
  }

  if (!bare && !K.plain) { // a flat picture has no words to ask for: find what is shaped like a line of type
    const { lines, faint } = lettering(image), weak = lines.filter((l) => l.ratio < 3), at = (l) => `${l.y / H < 0.34 ? 'top' : l.y / H > 0.66 ? 'bottom' : 'middle'} ${(l.x + l.w / 2) / W < 0.36 ? 'left' : (l.x + l.w / 2) / W > 0.64 ? 'right' : 'centre'}`; facts.lettering = lines.length; facts.faint = faint;
    if (lines.length) { const most = lines.length >= 3 && weak.length / lines.length >= 0.5; add('faint-lettering', !weak.length, weak.length ? `${weak.length} of ${lines.length} lines of lettering ${weak.length === 1 ? 'stands' : 'stand'} at less than 3:1 on ${weak.length === 1 ? 'its' : 'their'} ground: the ${at(weak[0])}, ${weak[0].ratio}:1.${most ? '' : ' Fine only if it is a texture or a ghost on purpose.'}` : `${lines.length} lines of lettering, all clear of their ground.`, { stop: most, value: Math.round((weak.length / lines.length) * 100) / 100 }); }
  }

  // 3. Type
  if (words.length) {
    const bySize = new Map(); for (const t of words) { const s = round(t.size, 0); bySize.set(s, (bySize.get(s) || 0) + t.chars); }
    const sizes = [...bySize.keys()].sort((a, b) => b - a), usual = [...bySize].sort((a, b) => b[1] - a[1])[0][0], drawn = marked[0] && !words.some((t) => { const x = (t.x + t.w / 2) / W, y = (t.y + t.h / 2) / H, b = marked[0].box; return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; }) ? marked[0].box.h * H * 0.7 : 0, jump = round(Math.max(sizes[0], drawn) / usual, 1); // a first stop that is drawn, not set, counts at its height
    facts.sizes = sizes; facts.usual = usual; facts.jump = jump;
    if (K.jump && !led) add('size-steps', jump >= K.jump, jump >= K.jump ? `The largest type is ${jump} times the usual.` : `The largest type is only ${jump} times the usual ${usual} px. ${K.name[0].toUpperCase()}${K.name.slice(1)} usually needs ${K.jump} or more.`, { value: jump });
    else if (K.jump && !drawn && words.length >= 4 && new Set(words.map((t) => `${round(t.size, 0)}|${t.weight >= 600}`)).size === 1) add('size-steps', false, `A picture carries this, so its words may be small. But all ${words.length} lines are ${usual} px in one weight, and nothing says which to read first.`, { value: jump });
    const twins = nearly(sizes.filter((s) => s >= 12), 0.5, 1e9).filter(([a, b]) => b / a < 1.12 && b >= 20); if (twins.length) add('levels', false, `${twins.map(([a, b]) => `${a} and ${b} px`).join(', ')}: too close to look chosen. Make them one size, or clearly two.`);
    else if (K.levels) { const n = new Set(words.map((t) => `${round(t.size, 0)}|${t.weight >= 600}`)).size; facts.levels = n; add('levels', n <= K.levels, n <= K.levels ? `${n} levels of type.` : `${n} combinations of size and weight. ${K.levels} are plenty for ${K.name}.`, { value: n }); }
    const faces = [...new Set(words.filter((t) => /[\p{L}\p{N}]/u.test(t.text)).map((t) => t.family.toLowerCase()))].filter((f) => !/icon|symbol|emoji/.test(f)), mono = faces.filter((f) => /mono|code|courier|consol/.test(f)); facts.faces = faces;
    add('faces', faces.length - Math.min(1, mono.length) <= 2, faces.length - Math.min(1, mono.length) <= 2 ? `${faces.length} ${faces.length === 1 ? 'typeface' : 'typefaces'}.` : `${faces.length} typefaces: ${faces.join(', ')}. Each one needs a job.`, { value: faces.length });
    const run = words.filter((t) => t.line === 0 && t.lines >= 2 && t.leading), tight = run.filter((t) => t.size < 28 && t.lines >= 3 && t.leading / t.size < 1.25), loose = run.filter((t) => t.size >= 40 && t.leading / t.size > 1.3);
    if (run.length) add('leading', !tight.length && !loose.length, tight.length ? `${quote(tight[0].text)} is set at ${round(tight[0].leading / tight[0].size)} line height. Reading text wants 1.35 to 1.6.` : loose.length ? `Large type at ${round(loose[0].leading / loose[0].size)} line height falls apart into lines. Try 0.95 to 1.15.` : 'Line height suits the sizes.');
    const long = words.filter((t) => t.lines >= 3 && t.chars > 85); if (words.some((t) => t.lines >= 3)) add('measure', !long.length, long.length ? `Lines run to about ${Math.max(...long.map((t) => t.chars))} letters. 45 to 75 reads well.` : 'Line length is comfortable.');
  }

  // 4. Edges and gaps
  if (words.length && K.margin) {
    const frame = W * 0.9 < Math.max(...words.map((t) => t.x + t.w)) || Math.min(...words.map((t) => t.x)) < W * 0.1, need = K.margin * short;
    const top = (t) => t.y + Math.max(0, t.h / 2 - t.size * 0.42); // where the letters begin, not their line
    const close = words.map((t) => ({ t, d: Math.min(t.x, W - t.x - t.w, ...(K.full || kind === 'slide' ? [top(t), H - t.y - t.h + top(t) - t.y] : [top(t)])) })).filter((e) => e.d < need && e.d > -t0(e.t)).sort((a, b) => a.d - b.d);
    // Words that lie on other words. A small line over a letter many times its size can be meant, so that is only a note; so is a slight touch.
    const band = (t) => ({ x: t.x, y: t.y + t.h / 2 - t.size * 0.36, w: t.w, h: t.size * 0.72 }), over = [];
    for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) {
      const [a, b] = [words[i], words[j]], p = band(a), q = band(b), w = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), h = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y); if (w <= 0 || h <= 0 || a.text === b.text) continue;
      const share = (w * h) / Math.min(p.w * p.h, q.w * q.h); if (share > 0.12 && of(a) > 1.2 && of(b) > 1.2) over.push({ a, b, share, stop: share > 0.3 && Math.max(a.size, b.size) < Math.min(a.size, b.size) * 4 });
    }
    over.sort((p, q) => q.stop - p.stop || q.share - p.share);
    if (words.length > 1) add('collide', !over.length, over.length ? `${quote(over[0].a.text)} and ${quote(over[0].b.text)} lie on top of each other${over.length > 1 ? `, and so do ${over.length - 1} more` : ''}. Move one of them${over[0].stop ? '' : ', or overlap them so far that nobody can take it for a mistake'}.` : 'No words lie on other words.', { stop: !!over[0]?.stop, value: over.length });
    if (frame) add('crowded-edge', !close.length, close.length ? `${quote(close[0].t.text)} is ${Math.max(0, Math.round(close[0].d))} px from the edge. Keep ${Math.ceil(need)} px, or run it off the edge on purpose.` : 'Words keep clear of the edge.', { value: close.length ? round(close[0].d / short, 3) : undefined });
    const miss = astray(words, W), m0 = miss.out[0], WHAT = { left: 'Left edges', centre: 'The middles of two centred lines', right: 'Right ends' };
    if (miss.rows > 1) add('near-miss', !m0, m0 ? `${WHAT[m0.k]} at ${m0.at[0]} and ${m0.at[1]} px (${quote(m0.a.text)} and ${quote(m0.b.text)}): line them up, or move them well apart.` : 'Lines that stand together either agree or clearly differ.', { value: miss.out.length });
    const heads = words.filter((t) => /^h[2-6]$/.test(t.role) && t.line === 0), floating = heads.filter((h) => { const mine = words.filter((t) => t.block === h.block), bottom = Math.max(...mine.map((t) => t.y + t.h)), meet = (t) => t.block !== h.block && t.x < h.x + h.w && t.x + t.w > h.x, up = Math.min(...words.filter((t) => meet(t) && t.y + t.h <= h.y + 1).map((t) => h.y - t.y - t.h)), down = Math.min(...words.filter((t) => meet(t) && t.y >= bottom - 1).map((t) => t.y - bottom)); return Number.isFinite(up) && Number.isFinite(down) && down > up * 1.05 + 1; });
    if (heads.length) add('grouping', !floating.length, floating.length ? `${quote(floating[0].text)} sits nearer to what came before than to what it names.` : 'Headings sit with what they name.', { value: floating.length });
  }

  // 5. The whole surface
  const small = fit(image, 480), { L } = planes(small), sorted = Float32Array.from(L).sort(); let span = sorted[Math.floor(sorted.length * 0.985)] - sorted[Math.floor(sorted.length * 0.015)]; facts.lightness = Math.round(span);
  if (span < 45) { // thin black type on white covers too little to count, so look where the largest words are
    const k = small.width / W, here = [...(words.length ? words : facts.lettering ? lettering(image).lines : [])].sort((p, q) => q.h * q.w - p.h * p.w).slice(0, 6), full = fit(image, 1600), P = planes(full).L, q = full.width / W;
    for (const t of here) { const v = []; for (let y = Math.max(0, Math.floor(t.y * q)); y < Math.min(full.height, (t.y + t.h) * q); y++) for (let x = Math.max(0, Math.floor(t.x * q)); x < Math.min(full.width, (t.x + t.w) * q); x++) v.push(P[y * full.width + x]); if (v.length > 40 && k) { v.sort((m, n) => m - n); span = Math.max(span, v[Math.floor(v.length * 0.98)] - v[Math.floor(v.length * 0.02)]); } }
    facts.lightness = Math.round(span);
  }
  add('flat-values', span >= 45, span >= 45 ? `Lightness runs over ${Math.round(span)} of 100.` : `Everything lies within ${Math.round(span)} of 100 steps of lightness, so nothing can lead in poor light or in grey.`, { value: Math.round(span) });
  const palette = colours(image), loud = palette.filter((c) => c.chroma > 38 && c.share > 0.025), hues = []; for (const c of loud) if (!hues.some((h) => Math.min(Math.abs(h - c.hue), 360 - Math.abs(h - c.hue)) < 28)) hues.push(c.hue);
  facts.colours = palette; add('loud-colours', hues.length <= 3, hues.length <= 3 ? `${hues.length || 'No'} strong ${hues.length === 1 ? 'hue' : 'hues'} over large areas.` : `${hues.length} strong hues compete over large areas. Let one own the piece and give the rest small jobs.`, { value: hues.length });
  facts.busy = round(busyness(image), 3); facts.ground = palette[0]?.share;
  let mass = 0, mx = 0, my = 0; for (let i = 0; i < seen.map.length; i++) { const v = seen.map[i]; if (v < 0.12) continue; mass += v; mx += v * (i % seen.width); my += v * ((i / seen.width) | 0); }
  if (mass) facts.balance = { x: round(mx / mass / seen.width - 0.5), y: round(my / mass / seen.height - 0.5) };

  // 6. Small
  const lead = marked[0] ? words.filter((t) => { const b = marked[0].box, x = (t.x + t.w / 2) / W, y = (t.y + t.h / 2) / H; return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }) : words, big = Math.max(0, ...lead.map((t) => t.size)), at = (big * 0.7 * K.thumb) / Math.max(W, H);
  if (big && K.thumb && !K.plain && !K.dense && !led) add('small-first', at >= 6, at >= 6 ? `At ${K.thumb} px the largest words are still ${round(at, 0)} px tall.` : `At ${K.thumb} px, the size it will often be met at, the largest words are ${round(at, 1)} px tall and cannot be read.`, { value: round(at, 1) });
  return { facts, checks, seen };
}
/** Words that run off the edge are meant to. */
const t0 = (t) => t.h * 0.2;
