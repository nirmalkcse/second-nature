/**
 * second-nature · game/check.mjs
 *
 * Reads a screenshot of a game the way a player meets it: from the sofa, at a desk, in two hands, on a phone.
 *
 *   checkShot(image, screen, { bare, others, sizes, contrast }) → { findings, facts, unknown }
 *   findLines(image, mask)      → lines of lettering, small ones too: { x, y, w, h, ratio }
 *   stand(image, line, bare)    → what a line stands on: { ink, light, usual, worst, tall, even, flat, edged, open }; open is the share of its ground that is plain scene
 *   interfaceOf(image, { bare, others }) → { mask, share, middle, parts }, or null when one picture is all there is
 *
 * screen   a row of "screens" in assets/game-screens.json
 * bare     the same moment with the interface off: then the interface is known to the pixel
 * others   shots of other places in the game: what stays the same in all of them is the interface
 * sizes    type sizes in picture pixels, when the shot came from a page that can be asked
 *
 * It finds what is shaped like a line of type; it does not read. So sizes are given as a range, and only a line
 * that is too small even if it were all capitals is called too small.
 * Exports: checkShot, findLines, stand, interfaceOf. Importing runs nothing.
 */
import { lettering } from '../eye/lettering.mjs';
import { crop, linear, resize } from '../eye/raster.mjs';

const CAPS = 0.72; // height of capitals as a share of the type size, for common faces (estimate)
const luma = (d, p) => 0.2126 * linear(d[p]) + 0.7152 * linear(d[p + 1]) + 0.0722 * linear(d[p + 2]);
const versus = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d, overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/**
 * The whole picture first, then six overlapping parts of it, which bring out lines the first look is too coarse for.
 * With a mask, the interface alone as well: letters that lie on a busy scene stand out once the scene is gone.
 */
export function findLines(image, mask = null) {
  const { width: w, height: h } = image, lines = lettering(image).lines.map((l) => ({ ...l })), tw = Math.round(w * 0.54), th = Math.round(h * 0.54), k = Math.max(w, h) > 1400 ? 1 : Math.min(2.5, 1400 / Math.max(tw, th));
  for (const [x, y] of [0, h - th].flatMap((v) => [0, (w - tw) >> 1, w - tw].map((u) => [u, v]))) {
    const part = crop(image, x, y, tw, th);
    for (const l of lettering(k > 1.05 ? resize(part, tw * k, th * k) : part).lines) {
      const s = k > 1.05 ? k : 1, o = { x: Math.round(l.x / s) + x, y: Math.round(l.y / s) + y, w: Math.round(l.w / s), h: Math.max(1, Math.round(l.h / s)), ratio: l.ratio };
      if ((x > 0 && o.x <= x + 2) || (y > 0 && o.y <= y + 2) || (x + tw < w && o.x + o.w >= x + tw - 2) || (y + th < h && o.y + o.h >= y + th - 2)) continue; // cut by the quarter, not by the picture
      if (!lines.some((q) => overlap(q, o) > Math.min(q.w * q.h, o.w * o.h) * 0.4)) lines.push(o);
    }
  }
  if (mask) { const flat = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(255) }; for (let i = 0; i < w * h; i++) if (mask[i]) flat.data.fill(0, i * 4, i * 4 + 3); for (const l of lettering(flat).lines) if (!lines.some((q) => overlap(q, l) > Math.min(q.w * q.h, l.w * l.h) * 0.4)) lines.push(l); }
  // Words of one line, set wide apart, are one line again.
  const whole = []; for (const l of lines.sort((a, b) => a.x - b.x)) { const q = whole.find((o) => l.x - (o.x + o.w) < Math.max(o.h, l.h) * 1.5 && l.x > o.x && Math.min(o.h, l.h) > Math.max(o.h, l.h) * 0.75 && Math.min(o.y + o.h, l.y + l.h) - Math.max(o.y, l.y) > Math.min(o.h, l.h) * 0.7); if (!q) { whole.push(l); continue; } const b = Math.max(q.y + q.h, l.y + l.h); q.w = Math.max(q.x + q.w, l.x + l.w) - q.x; q.y = Math.min(q.y, l.y); q.h = b - q.y; q.ratio = Math.min(q.ratio, l.ratio); }
  return whole.sort((a, b) => a.y - b.y || a.x - b.x);
}

/** The colour of the letters, and the light right beside them, window by window along the line. */
export function stand({ width: W, height: H, data }, { x, y, w, h }, bare = null) {
  const pad = Math.max(3, Math.round(h * 0.4)), rim = Math.max(1, Math.round(h * 0.15)), X = Math.max(0, x - pad), Y = Math.max(0, y - pad), bw = Math.min(W, x + w + pad) - X, bh = Math.min(H, y + h + pad) - Y;
  const added = (p) => !bare || Math.abs(data[p] - bare.data[p]) + Math.abs(data[p + 1] - bare.data[p + 1]) + Math.abs(data[p + 2] - bare.data[p + 2]) > 18, tally = (m, key, p) => { const e = m.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += data[p]; e[2] += data[p + 1]; e[3] += data[p + 2]; m.set(key, e); };
  const inside = new Map(), outside = new Map(), laid = new Map(); let ni = 0, no = 0;
  for (let v = Math.max(0, y - rim); v < Math.min(H, y + h + rim); v++) for (let u = Math.max(0, x - rim); u < Math.min(W, x + w + rim); u++) {
    const p = (v * W + u) * 4, key = ((data[p] >> 4) << 8) | ((data[p + 1] >> 4) << 4) | (data[p + 2] >> 4), at = u >= x && u < x + w && v >= y && v < y + h; tally(at ? inside : outside, key, p); if (at) { ni++; if (bare && added(p)) tally(laid, key, p); } else no++;
  }
  const own = [...inside].map(([key, e]) => ({ share: e[0] / ni, more: e[0] / ni - (outside.get(key)?.[0] || 0) / Math.max(1, no), rgb: [e[1] / e[0], e[2] / e[0], e[3] / e[0]] })).filter((c) => c.share > 0.03).sort((a, b) => b.more - a.more), glow = (c) => luma(c.map(Math.round), 0);
  if (!own.length) return null; const ink = own[0].rgb, more = [...laid.values()].map((e) => ({ more: e[0] / ni, rgb: [e[1] / e[0], e[2] / e[0], e[3] / e[0]] })), second = [...own.slice(1), ...more].find((c) => c.more > 0.08 && versus(glow(c.rgb), glow(ink)) >= 3); // two colours of its own: letters with an edge round them, safe on any scene
  const along = (rgb) => { const hit = new Set(); for (let v = y; v < Math.min(H, y + h); v++) for (let u = x; u < Math.min(W, x + w); u++) { const p = (v * W + u) * 4; if (Math.hypot(data[p] - rgb[0], data[p + 1] - rgb[1], data[p + 2] - rgb[2]) < 30) hit.add(Math.floor(((u - x) * 8) / w)); } return hit.size >= 7; };
  const inks = [ink, ...own.slice(1).filter((c) => c.more > 0.1 && Math.hypot(...c.rgb.map((v, i) => v - ink[i])) > 60 && along(c.rgb)).slice(0, 1).map((c) => c.rgb)];
  const n = bw * bh, is = new Uint8Array(n), hue = new Uint8Array(n), near = new Uint8Array(n), wide = new Uint8Array(n), lum = new Float32Array(n), gap = Math.max(1, Math.round(h * 0.06)), reach = gap + Math.max(2, Math.round(h * 0.14)); let letters = 0;
  for (let v = 0; v < bh; v++) for (let u = 0; u < bw; u++) { const p = ((v + Y) * W + u + X) * 4, i = v * bw + u; lum[i] = luma(data, p); if (u + X < x - 1 || u + X > x + w || v + Y < y - 1 || v + Y > y + h) continue; const c = inks.findIndex((k) => Math.hypot(data[p] - k[0], data[p + 1] - k[1], data[p + 2] - k[2]) < 42); if (c >= 0 && added(p)) { is[i] = 1; hue[i] = c; letters++; } }
  const spread = (r, out) => { const row = new Uint8Array(n); for (let v = 0; v < bh; v++) for (let u = 0; u < bw; u++) if (is[v * bw + u]) row.fill(1, v * bw + Math.max(0, u - r), v * bw + Math.min(bw - 1, u + r) + 1); for (let v = 0; v < bh; v++) for (let u = 0; u < bw; u++) if (row[v * bw + u]) for (let q = Math.max(0, v - r); q <= Math.min(bh - 1, v + r); q++) out[q * bw + u] = 1; };
  let first = bh, last = -1; for (let v = Math.max(0, y - Y - 1); v < Math.min(bh, y - Y + h + 1); v++) { let row = 0; for (let u = 0; u < bw; u++) row += is[v * bw + u]; if (row > w * 0.012) { first = Math.min(first, v); last = v; } } // rows that truly hold letters
  const tall = last < first ? h : last - first + 1;
  const even = inks.some((_, c) => [0.35, 0.5, 0.65].every((part) => { const v = Math.round(first + (tall - 1) * part), runs = []; for (let u = 0; u < bw; u++) if (is[v * bw + u] && hue[v * bw + u] === c) { const s = u; while (u < bw && is[v * bw + u] && hue[v * bw + u] === c) u++; runs.push([s, u - s]); } const same = (a) => Math.max(...a) - Math.min(...a) <= 1; return runs.length > 1 && same(runs.map((r) => r[1])) && same(runs.slice(1).map((r, i) => r[0] - runs[i][0])); })); // a row of windows or dashes, not letters
  spread(gap, near); spread(reach, wide);
  const I = glow(ink); if (second) { const r = round(versus(I, glow(second.rgb))); return { ink: ink.map(Math.round), light: I, usual: r, worst: r, tall, even, flat: true, edged: true, open: 0, cover: letters / (w * h) }; }
  const Is = inks.map(glow), span = Math.max(16, h * 2), got = [], all = []; let open = 0;
  for (let from = 0; from < bw; from += span / 2) {
    const ground = [], mine = inks.map(() => 0); let own = 0; for (let v = 0; v < bh; v++) for (let u = Math.floor(from); u < Math.min(bw, from + span); u++) { const i = v * bw + u; if (is[i]) { own++; mine[hue[i]]++; } else if (wide[i] && !near[i]) { ground.push(lum[i]); all.push(lum[i]); if (bare && !added(((v + Y) * W + u + X) * 4)) open++; } }
    if (own < h * 0.8 || ground.length < h * 0.8) continue; ground.sort((a, b) => a - b); got.push(Math.min(...Is.filter((_, c) => mine[c] > own * 0.15).map((L) => versus(L, ground[Math.floor((ground.length - 1) * (ground[ground.length >> 1] < L ? 0.85 : 0.15))]))));
  }
  if (!got.length) return null; got.sort((a, b) => a - b); all.sort((a, b) => a - b);
  return { ink: ink.map(Math.round), light: I, usual: round(got[got.length >> 1]), worst: round(got[0]), tall, even, edged: false, flat: versus(all[Math.floor(all.length * 0.92)], all[Math.floor(all.length * 0.08)]) < 1.35, open: bare ? open / all.length : null, cover: letters / (w * h) };
}

/** Where the interface is. Needs a second picture: one shot alone cannot say what is interface and what is game. */
export function interfaceOf(image, { bare = null, others = [] } = {}) {
  const { width: w, height: h, data: d } = image, rest = bare ? [bare] : others; if (!rest.length) return null;
  if (rest.some((o) => o.width !== w || o.height !== h)) throw Object.assign(new Error(`The pictures differ in size: ${[image, ...rest].map((o) => `${o.width} × ${o.height}`).join(', ')}. Take them all at one size.`), { code: 'EUSAGE' });
  const mask = new Uint8Array(w * h); let share = 0, middle = 0, room = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = i * 4; let differs = false; for (const o of rest) if (Math.abs(d[p] - o.data[p]) + Math.abs(d[p + 1] - o.data[p + 1]) + Math.abs(d[p + 2] - o.data[p + 2]) > 18) { differs = true; break; }
    const on = bare ? differs : !differs, centre = x > w * 0.3 && x < w * 0.7 && y > h * 0.3 && y < h * 0.7; if (centre) room++; if (on) { mask[i] = 1; share++; if (centre) middle++; }
  }
  // Parts: a coarse grid, joined where cells touch.
  const c = Math.max(4, Math.round(Math.max(w, h) / 240)), gw = Math.ceil(w / c), gh = Math.ceil(h / c), cell = new Uint16Array(gw * gh), seen = new Uint8Array(gw * gh), parts = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) cell[Math.floor(y / c) * gw + Math.floor(x / c)]++;
  for (let s = 0; s < gw * gh; s++) {
    if (seen[s] || cell[s] < 3) continue; const todo = [s]; seen[s] = 1; let x0 = gw, x1 = 0, y0 = gh, y1 = 0, area = 0;
    while (todo.length) { const i = todo.pop(), u = i % gw, v = (i - u) / gw; area += cell[i]; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) { const U = u + r, V = v + q, j = V * gw + U; if (U >= 0 && V >= 0 && U < gw && V < gh && !seen[j] && cell[j] >= 3) { seen[j] = 1; todo.push(j); } } }
    if (area < c * c * 2) continue; let l = w, r = 0, t = h, b = 0; for (let y = y0 * c; y < Math.min(h, (y1 + 1) * c); y++) for (let x = x0 * c; x < Math.min(w, (x1 + 1) * c); x++) if (mask[y * w + x]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    parts.push({ x: l, y: t, w: r - l + 1, h: b - t + 1, area });
  }
  return { mask, share: share / (w * h), middle: middle / room, parts };
}

const where = (l, { width: w, height: h }) => { const x = (l.x + l.w / 2) / w, y = (l.y + l.h / 2) / h, v = y < 0.34 ? 'top' : y > 0.66 ? 'bottom' : '', u = x < 0.34 ? 'left' : x > 0.66 ? 'right' : ''; return `${[v, u].filter(Boolean).join(' ') || 'middle'} (${l.x}, ${l.y})`; };
const places = (lines, image, n = 3) => `${lines.slice(0, n).map((l) => where(l, image)).join('; ')}${lines.length > n ? `; ${lines.length - n} more` : ''}`;

export function checkShot(image, screen, { bare = null, others = [], sizes = null, contrast = { text: 4.5, large: 3 } } = {}) {
  const { width: w, height: h, data } = image, findings = [], unknown = [], say = (level, id, says, fix) => findings.push({ level, id, says, fix });
  const k = screen.base / (screen.by === 'short' ? Math.min(w, h) : h), unit = screen.unit.split(' ')[0], hud = interfaceOf(image, { bare, others });
  if (k > 1.02 && screen.by !== 'short') say('note', 'small-shot', `The picture is ${w} × ${h}, smaller than the screen: small type may already be lost in it.`, `Take it at ${screen.size.join(' × ')}.`);
  let mask = hud; if (hud && !bare && (hud.share > 0.6 || hud.share < 0.001)) { mask = null; unknown.push(hud.share > 0.6 ? 'what is interface: the shots are too much alike. Take them in different places' : 'what is interface: nothing stays the same in all the shots'); }
  const own = (l) => { if (!mask) return true; let n = 0, all = 0; for (let y = l.y; y < l.y + l.h; y += 2) for (let x = l.x; x < l.x + l.w; x += 2) { all++; n += mask.mask[Math.min(h - 1, y) * w + Math.min(w - 1, x)]; } return n > all * 0.12; };
  const lines = findLines(image, mask?.mask).filter(own).map((l) => ({ ...l, on: stand(image, l, bare) })).filter((l) => l.on && !l.on.even && l.on.tall > 4 && (mask || l.on.usual >= 1.25) && l.on.cover > 0.06 && l.on.cover < 0.75);

  // 1. Size, at this distance. A line is as high as its capitals, or as capitals and tails together.
  const low = (l) => l.on.tall * k, high = (l) => low(l) / CAPS;
  if (sizes?.length) { const small = sizes.map((s) => s * k).filter((s) => s < screen.floor - 0.05).sort((a, b) => a - b); if (small.length) say('fix', 'small-type', `${small.length} ${small.length === 1 ? 'line is' : 'lines are'} under ${screen.floor} ${screen.unit}: the smallest is ${round(small[0])}.`, `At least ${screen.floor}, better ${screen.aim}, for a ${screen.name} (${screen.away}).`); }
  else { const small = lines.filter((l) => high(l) < screen.floor * 0.97 && l.w > l.h * 4).sort((a, b) => low(a) - low(b)); if (small.length) say('fix', 'small-type', `${small.length} ${small.length === 1 ? 'line is' : 'lines are'} under ${screen.floor} ${screen.unit}: the smallest is ${Math.round(low(small[0]))} high, type of about ${Math.round(high(small[0]))} at most. ${places(small, image)}.`, `At least ${screen.floor}, better ${screen.aim}, for a ${screen.name} (${screen.away}).`); }

  // 2. The edge that a set may cut or hide.
  if (screen.safe) {
    const [mx, my] = [screen.safe[0] * w, screen.safe[1] * h], slack = w / 400, over = (b) => b.x < mx - slack || b.y < my - slack || b.x + b.w > w - mx + slack || b.y + b.h > h - my + slack, bleeds = (b) => b.x <= 1 || b.y <= 1 || b.x + b.w >= w - 1 || b.y + b.h >= h - 1;
    const text = lines.filter(over), parts = mask ? mask.parts.filter((b) => over(b) && !bleeds(b) && !text.some((l) => overlap(l, b) > 0)) : [], both = [...text, ...parts];
    if (both.length) say('fix', 'safe-area', `${text.length ? `${text.length} ${text.length === 1 ? 'line' : 'lines'} of lettering` : ''}${text.length && parts.length ? ' and ' : ''}${parts.length ? `${parts.length} other ${parts.length === 1 ? 'part' : 'parts'}` : ''} inside the outer ${Math.round(screen.safe[0] * 100)}%: ${places(both, image)}.`, `Keep what matters ${Math.round(mx)} px from the sides and ${Math.round(my)} px from top and bottom. Grounds may run off the edge.`);
  }
  const cut = lines.filter((l) => l.x <= 0 || l.y <= 0 || l.x + l.w >= w - 1 || l.y + l.h >= h - 1); if (cut.length && !screen.safe) say('fix', 'cut', `${cut.length} ${cut.length === 1 ? 'line touches' : 'lines touch'} the edge of the picture: ${places(cut, image)}.`, 'Move it inwards.');

  // 3. Contrast where it stands, at the worst place along the line.
  const need = (l) => (low(l) / CAPS >= screen.large ? contrast.large : contrast.text), weak = lines.filter((l) => l.on.worst < need(l) - 0.05).sort((a, b) => a.on.worst - b.on.worst);
  if (weak.length) { const l = weak[0]; say('fix', 'contrast', `${weak.length} ${weak.length === 1 ? 'line falls' : 'lines fall'} short of contrast: the worst drops to ${l.on.worst}:1${l.on.usual > l.on.worst + 0.5 ? ` where the scene is against it (${l.on.usual}:1 elsewhere)` : ''}, and ${need(l)}:1 is needed. ${places(weak, image)}.`, 'A flat plate behind it, or an edge of the opposite lightness all round.'); }

  // 4. The same lettering over the lightest and darkest part of this very picture.
  const free = lines.filter((l) => !weak.includes(l) && (bare ? l.on.open > 0.5 : !l.on.flat));
  if (free.length) {
    const tone = []; for (let i = 0; i < w * h; i += Math.max(1, Math.floor((w * h) / 40000))) if (!mask?.mask[i]) tone.push(luma(data, i * 4)); tone.sort((a, b) => a - b);
    const ends = [tone[Math.floor(tone.length * 0.03)], tone[Math.floor(tone.length * 0.97)]], fall = free.map((l) => ({ ...l, there: Math.min(...ends.map((e) => versus(l.on.light, e))) })).filter((l) => l.there < 3).sort((a, b) => a.there - b.there);
    if (fall.length) say('fix', 'no-plate', `${fall.length} ${fall.length === 1 ? 'line has' : 'lines have'} nothing between it and the scene: ${fall[0].on.usual}:1 here, ${round(fall[0].there)}:1 over the ${versus(fall[0].on.light, ends[1]) < versus(fall[0].on.light, ends[0]) ? 'lightest' : 'darkest'} part of this same picture. ${places(fall, image)}.`, 'A flat plate behind it, or an edge of the opposite lightness all round.');
  }

  // 5. How much of the view it takes.
  if (mask) { if (mask.middle > 0.1) say('note', 'middle', `The interface covers ${Math.round(mask.middle * 100)}% of the middle of the view, where play happens.`, 'Leave the middle to the game: a tenth of it is plenty (estimate).'); if (mask.share > 0.25) say('note', 'cover', `The interface covers ${Math.round(mask.share * 100)}% of the view.`, 'A quarter is a lot while playing (estimate). Show what has changed, then let it fade.'); }
  else if (!unknown.length) unknown.push('how much of the view the interface covers, and which lines belong to it: add --bare with the interface off, or a second shot from another place. Lettering that has already sunk into the scene is not seen in one shot');
  if (!lines.length) unknown.push('the size and contrast of the lettering: none was found. Very large type and type over a photograph can be missed');
  unknown.push('whether focus is plain, prompts match the device in the hand, or anything fades: play it');
  const smallest = sizes?.length ? Math.min(...sizes) * k : lines.length ? Math.min(...lines.map(low)) : null, rank = { stop: 0, fix: 1, note: 2 };
  return { findings: findings.sort((a, b) => rank[a.level] - rank[b.level]), facts: { size: [w, h], lines: lines.length, smallest: smallest && (sizes?.length ? [round(smallest), round(smallest)] : [Math.round(smallest), Math.round(smallest / CAPS)]), unit, worst: lines.length ? Math.min(...lines.map((l) => l.on.worst)) : null, share: mask ? round(mask.share * 100) : null, middle: mask ? round(mask.middle * 100) : null }, unknown };
}
