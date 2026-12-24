/**
 * second-nature · icons/kit.mjs
 *
 * One mark, and every icon file a product needs. logo/kit.mjs makes the files for the web; this adds what it does not
 * have (Windows, Mac, Android layers, the picture of it in use) and handles marks that bring their own ground.
 *
 *   iconKit({ mark, small, name, ground, dark })     { files: { path: text | Buffer }, kind, warnings, notes }
 *   readable(layers)                                 what goes wrong at 16 px, in words
 *   windowsIcon([{ size, data }]), macIcon({ 16: data, … })     the two containers, from RGBA pixels
 *
 * kind   mark: a shape on nothing. ground: shapes on a coloured square. edge: a full square with the shape cut out.
 *        The last two already are icons: they are carried to the edges for the round and square masks, never put on
 *        a second tile.
 *
 * Exports: iconKit, readable, windowsIcon, macIcon, kindOf, webText. Importing runs nothing.
 */
import { contrast, onColor } from '../../assets/color.js';
import { balance, fitCircle } from '../../assets/logo.js';
import { continuousCornerPath } from '../../assets/squircle.js';
import { encodePNG, resize, sheet } from '../eye/raster.mjs';
import { boxOf, ico, inkOf as inks, paint, png, readSVG, rgb, toD, writeSVG } from '../logo/draw.mjs';
import { kit as logoKit } from '../logo/kit.mjs';
import { inkOf } from './ink.mjs';

const TABS = { light: '#ffffff', dark: '#202124' }; // a chosen tab in Chrome, by day and by night (estimate, read from the screen)
const LINE = 3; // contrast a shape needs against its ground, WCAG 1.4.11

/* ── What kind of drawing it is ── */

/** Shapes that touch as one shape: painted one by one, a hair of the ground shows between them. */
const joined = (layers, fill = layers[0].fill) => ({ subs: layers.flatMap((l) => l.subs), fill, rule: layers.length > 1 ? 'nonzero' : layers[0].rule, opacity: 1 });
/** What is cut out of a full square, as a shape of its own. */
const cutout = (layers) => { const [x0, y0, x1, y1] = boxOf(layers); return [{ subs: [{ start: [x0, y0], closed: true, segments: [['L', x1, y0], ['L', x1, y1], ['L', x0, y1], ['L', x0, y0]] }, ...layers.flatMap((l) => l.subs)], fill: '#000000', rule: 'evenodd', opacity: 1 }]; };
const squareOf = (b) => { const s = Math.max(b[2] - b[0], b[3] - b[1]) / 2, x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; return [x - s, y - s, x + s, y + s]; };
export function kindOf(layers) {
  const box = boxOf(layers), wide = (box[2] - box[0]) / (box[3] - box[1]); if (Math.abs(Math.log(wide)) > 0.05) return 'mark';
  const N = 64, share = (list) => { const v = paint(list, { width: N, frame: box, flat: '#000000' }); let all = 0, rim = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = v[(i * N + j) * 4 + 3] / 255; all += a; if (i === 1 || j === 1 || i === N - 2 || j === N - 2) if (Math.min(i, j, N - 1 - i, N - 1 - j) === 1) rim += a; } return { all: all / N / N, rim: rim / (4 * (N - 3)) }; };
  const first = share([layers[0]]); if (layers.length > 1 && first.all > 0.93 && layers.slice(1).some((l) => l.fill !== layers[0].fill)) return 'ground';
  const every = share(layers.map((l) => ({ ...l, opacity: 1 }))); return every.rim > 0.72 && every.all > 0.45 ? 'edge' : 'mark';
}

/** What a tab at 16 px does to it. Each line says what to change. */
export function readable(layers, kind = 'mark') {
  const box = boxOf(layers), w = box[2] - box[0], h = box[3] - box[1], list = kind === 'ground' ? layers.slice(1) : kind === 'edge' ? cutout(layers) : layers, sq = squareOf(box), k = inkOf({ view: [sq[0], sq[1], sq[2] - sq[0], sq[3] - sq[1]], layers: list }, { at: 16 }), px = (v) => +(v * 16).toFixed(1), out = [];
  if (Math.max(w / h, h / w) > 2.2) out.push(`It is ${(w / h).toFixed(1)} times as wide as it is high: ${px(Math.min(w, h) / Math.max(w, h))} px are left for its height. Use one letter or the symbol alone.`);
  else { if (k.line * 16 < 0.95) out.push(`Its usual line is ${px(k.line)} px thick: pale grey, not a line. Make it at least a twelfth of the width.`); if (k.gap && k.gap.width * 16 < 0.8) out.push(`A gap of ${px(k.gap.width)} px closes, near ${k.gap.at.map((v, i) => +(sq[i] + v * (sq[2] - sq[0])).toFixed(1)).join(', ')}. Open it to a twelfth of the width, or join the two parts.`); if (k.holes > k.kept) out.push(`${k.holes - k.kept} of its ${k.holes} holes fill up. Take one away, or make it larger.`); if (k.holes > 5) out.push(`It has ${k.holes} separate openings. Three are as many as a tab can show (estimate).`); }
  return out;
}

/* ── Two containers ── */

/** Pixels as Windows keeps them inside an icon: rows from the bottom, blue first, and a mask of one bit. */
function bitmap(data, n) {
  const row = Math.ceil(n / 32) * 4, out = Buffer.alloc(40 + n * n * 4 + row * n); out.writeUInt32LE(40, 0); out.writeInt32LE(n, 4); out.writeInt32LE(n * 2, 8); out.writeUInt16LE(1, 12); out.writeUInt16LE(32, 14); out.writeUInt32LE(n * n * 4 + row * n, 20);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = ((n - 1 - y) * n + x) * 4, o = 40 + (y * n + x) * 4; out[o] = data[s + 2]; out[o + 1] = data[s + 1]; out[o + 2] = data[s]; out[o + 3] = data[s + 3]; if (data[s + 3] < 128) out[40 + n * n * 4 + y * row + (x >> 3)] |= 128 >> (x & 7); } return out;
}
/** Plain pixels up to 96 px and a PNG above, because older programs read no other kind of small icon. */
export const windowsIcon = (list) => ico(list.map(({ size, data }) => ({ size, data: size > 96 ? png(data, size) : bitmap(data, size) })));

/** Runs of a byte: 3 to 130 of the same, or up to 128 that differ. */
function runs(plane) { const out = []; let i = 0; while (i < plane.length) { let n = 1; while (n < 130 && plane[i + n] === plane[i]) n++; if (n >= 3) { out.push(n + 125, plane[i]); i += n; continue; } let j = i; while (j < plane.length && j - i < 128 && !(plane[j] === plane[j + 1] && plane[j] === plane[j + 2])) j++; if (j === i) j++; out.push(j - i - 1, ...plane.subarray(i, j)); i = j; } return Buffer.from(out); }
/** An .icns from RGBA pixels by size. 16 and 32 px are stored in the old packed form: as PNG they come out scrambled inside a program on some versions of macOS. */
export function macIcon(pixels) {
  const part = (type, data) => { const h = Buffer.alloc(8); h.write(type, 0, 'latin1'); h.writeUInt32BE(data.length + 8, 4); return Buffer.concat([h, data]); }, channel = (d, c) => { const p = Buffer.alloc(d.length / 4); for (let i = 0; i < p.length; i++) p[i] = d[i * 4 + c]; return p; }, list = [];
  for (const [n, a, b] of [[16, 'is32', 's8mk'], [32, 'il32', 'l8mk']]) if (pixels[n]) list.push(part(a, Buffer.concat([0, 1, 2].map((c) => runs(channel(pixels[n], c))))), part(b, channel(pixels[n], 3)));
  for (const [type, n] of [['ic11', 32], ['ic12', 64], ['ic07', 128], ['ic13', 256], ['ic08', 256], ['ic14', 512], ['ic09', 512], ['ic10', 1024]]) if (pixels[n]) list.push(part(type, png(pixels[n], n)));
  const body = Buffer.concat(list), head = Buffer.alloc(8); head.write('icns', 0, 'latin1'); head.writeUInt32BE(body.length + 8, 4); return Buffer.concat([head, body]);
}

/* ── Painting ── */

const image = (data, n) => ({ width: n, height: n, data }), dAll = (layers) => layers.map((l) => toD(l.subs, { decimals: 3 })).join('');
/** The frame that puts a mark inside a circle of `share` of the side, centred between its circle and its weight. That moves it a little, so `always` is the circle it may never leave. */
function frameFor(layers, share, always = 1) { const c = fitCircle(dAll(layers)), eye = balance(dAll(layers), 0, 0).centre, x = c.x * 0.6 + eye[0] * 0.4, y = c.y * 0.6 + eye[1] * 0.4, r = Math.max(c.r / share, (c.r + Math.hypot(x - c.x, y - c.y)) / always); return [x - r, y - r, x + r, y + r]; }
/** Puts a picture on a larger square and carries its edge outwards, so that any mask finds colour. */
function carry({ width: n, data }, side) { const o = Math.round((side - n) / 2), out = new Uint8ClampedArray(side * side * 4); for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const s = (Math.max(0, Math.min(n - 1, y - o)) * n + Math.max(0, Math.min(n - 1, x - o))) * 4; out.set(data.subarray(s, s + 4), (y * side + x) * 4); } return image(out, side); }
const shapeOf = (d, side) => paint(readSVG(`<svg viewBox="0 0 ${side} ${side}"><path d="${d}"/></svg>`).layers, { width: side, frame: [0, 0, side, side], ink: true, fine: 8 });
const masked = (im, mask) => { const data = new Uint8ClampedArray(im.data); for (let i = 0; i < mask.length; i++) data[i * 4 + 3] *= mask[i]; return { ...im, data }; };
const plate = (w, h, r) => continuousCornerPath(w, h, r);
/** One picture laid on another. */
function lay(under, over, x0, y0) { for (let y = 0; y < over.height; y++) for (let x = 0; x < over.width; x++) { const s = (y * over.width + x) * 4, o = ((y + y0) * under.width + x + x0) * 4, a = over.data[s + 3] / 255, b = under.data[o + 3] / 255, t = a + b * (1 - a); if (!t) continue; for (let q = 0; q < 3; q++) under.data[o + q] = (over.data[s + q] * a + under.data[o + q] * b * (1 - a)) / t; under.data[o + 3] = t * 255; } return under; }

/* ── The kit ── */

/** The same two texts as the logo kit writes; a test compares them. */
export const webText = {
  head: '<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n',
  manifest: (name) => `${JSON.stringify({ name, short_name: name.slice(0, 12), icons: [['192', '192'], ['512', '512'], ['maskable-512', '512', 'maskable']].map(([f, n, purpose]) => ({ src: `/icon-${f}.png`, sizes: `${n}x${n}`, type: 'image/png', ...(purpose ? { purpose } : {}) })) }, null, 2)}\n`,
};
const WINDOWS = [16, 20, 24, 30, 32, 36, 40, 48, 60, 64, 72, 80, 96, 256];

export function iconKit({ mark, small = null, name = 'Icon', ground = null, dark = null }) {
  const read = readSVG(mark), layers = read.layers, tiny = small ? readSVG(small).layers : layers, kind = kindOf(layers), warnings = [], notes = [], own = kind === 'mark' ? null : layers[0].fill, back = ground || (kind === 'ground' ? own : '#ffffff');
  for (const v of [ground, dark]) if (v && !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) throw new Error(`${v} is not a colour like "#082542".`);
  if (kind === 'mark' && inks(layers).includes(0)) throw new Error('The mark has light shapes lying on dark ones, so it cannot be shown in one colour. Cut real holes, or give it a ground of its own: a square behind everything.');
  const subject = kind === 'ground' ? layers.slice(1) : layers, box = squareOf(boxOf(layers)), at16 = readable(tiny, kindOf(tiny)); for (const w of at16) warnings.push(`At 16 px: ${w}`); if (at16.length && !small) notes.push('Draw a simpler version for 32 px and under, and pass it with --small.');
  const holds = (list, on) => list.every((l) => contrast(l.fill, on) >= LINE), flat = holds(layers, back) ? null : onColor(back);
  const files = {}, add = (path, data) => { files[path] = data; }, shot = (path, im) => add(path, encodePNG(im));

  // How it stands on a full square, at any size and margin.
  const full = (list, n, share) => { if (kind === 'mark') return image(paint(list, { width: n, frame: frameFor(list, share), background: back, flat, fine: n > 512 ? 4 : undefined }), n); const inner = Math.round(n * Math.min(1, share)), all = kindOf(list) === 'edge' ? [joined(list), ...list] : list, im = image(paint(all, { width: inner, frame: squareOf(boxOf(list)), background: back, fine: inner > 512 ? 4 : undefined }), inner); return inner === n ? im : carry(im, n); };
  // How far the drawing reaches from the middle, in sides: what a round mask must not cut.
  const reach = kind === 'mark' ? 0 : (() => { const n = 128, v = paint(kind === 'edge' ? layers : subject, { width: n, frame: box, flat: '#000000' }); let far = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = v[(y * n + x) * 4 + 3] / 255; if ((kind === 'edge' ? 1 - a : a) > 0.5) far = Math.max(far, Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / n); } return far; })();
  const inside = (radius) => Math.min(1, radius / (reach || radius)), usual = kind === 'mark' ? 0.72 : 1;

  // Web. A plain mark goes through the logo kit, which cannot take one that brings its own ground.
  const plainLight = kind === 'mark' && holds(tiny, TABS.light);
  if (kind === 'mark') { const web = logoKit({ symbol: mark, small, title: name, back, dark: TABS.dark, favicon: plainLight ? 'plain' : 'tile' }); for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'icon-96.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'site.webmanifest', 'head.html']) add(`web/${f}`, web[`icons/${f}`]); add('ios/app-icon-1024.png', web['icons/app-icon-1024.png']); }
  else { add('web/site.webmanifest', webText.manifest(name)); add('web/head.html', webText.head); }
  let turns = false; // does the tab icon change by night?
  if (kind === 'mark' && plainLight) { turns = !!dark || !holds(tiny, TABS.dark); if (dark) add('web/favicon.svg', writeSVG(tiny, { square: true, pad: 0, style: `@media (prefers-color-scheme:dark){path{fill:${dark}}}` })); if (dark && contrast(dark, TABS.dark) < LINE) warnings.push(`${dark} on a dark tab has a contrast of ${contrast(dark, TABS.dark).toFixed(1)}: too little. Take a lighter colour.`); if (turns) notes.push('Safari does not follow the dark rule in favicon.svg (WebKit bug 309949, open in December 2026): there the mark stays dark on a dark tab. If that matters, give the mark a ground.'); }
  if (kind !== 'mark') {
    const list = tiny, b = squareOf(boxOf(list)), s = b[2] - b[0]; add('web/favicon.svg', writeSVG(list, { square: true, pad: 0, before: kind === 'edge' ? `<rect x="${+(s * 0.01).toFixed(2)}" y="${+(s * 0.01).toFixed(2)}" width="${+(s * 0.98).toFixed(2)}" height="${+(s * 0.98).toFixed(2)}" fill="${back}"/>` : '' }));
    add('web/favicon.ico', ico([16, 32, 48].map((n) => ({ size: n, data: png(kind === 'ground' ? paint(list, { width: n, frame: b }) : full(list, n, 1).data, n) })))); shot('web/icon-96.png', full(layers, 96, 1)); shot('web/apple-touch-icon.png', full(layers, 180, 1)); for (const n of [192, 512]) shot(`web/icon-${n}.png`, full(layers, n, 1)); shot('web/icon-maskable-512.png', full(layers, 512, inside(0.4))); shot('ios/app-icon-1024.png', full(layers, 1024, 1)); if (dark) notes.push('--dark was not used: the mark brings its own ground, so it looks the same on a dark tab.');
  }

  // Windows. The bare mark where it can be seen on a light and a dark taskbar, and a tile where it cannot.
  const bare = kind === 'mark' && holds(tiny, TABS.light) && holds(tiny, TABS.dark), tile = (list, n, share = kind === 'mark' ? 0.78 : 1) => masked(full(list, n, share), shapeOf(plate(n, n, n * 0.2), n)), window = (n) => { const list = n <= 32 ? tiny : layers; return bare ? image(paint(list, { width: n, frame: frameFor(list, 1) }), n) : tile(list, n); };
  add('windows/app.ico', windowsIcon(WINDOWS.map((n) => ({ size: n, data: window(n).data })))); if (kind === 'mark' && !bare) notes.push('The Windows icon stands on a tile: the bare mark would be lost on a light or a dark taskbar.');

  // Mac. A rounded square of 824 in 1024, which the maker draws: the system does not round it on older versions.
  const mac = (list) => { const im = image(new Uint8ClampedArray(1024 * 1024 * 4), 1024); return lay(im, masked(full(list, 824, usual), shapeOf(plate(824, 824, 185.4), 824)), 100, 100); }, large = mac(layers), little = small ? mac(tiny) : large;
  const sizes = Object.fromEntries([16, 32, 64, 128, 256, 512, 1024].map((n) => [n, resize(n <= 32 ? little : large, n, n).data])); add('mac/app.icns', macIcon(sizes));

  // Android. Three layers of 108 units, of which a circle of 66 is always seen. The system draws the mask.
  const R = 'android/res/', colour = kind === 'edge' ? own : back, clear = (list, share, f) => image(paint(list, { width: 432, frame: frameFor(list, share, 0.6), flat: f }), 432);
  const letter = () => { const f = squareOf(boxOf(layers)), m = [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2], r = (f[2] - f[0]) / 2 / inside(0.29); return image(paint(cutout(layers), { width: 432, frame: [m[0] - r, m[1] - r, m[0] + r, m[1] + r], flat: '#000000' }), 432); }; // people know the shape that was cut out, not the square
  shot(`${R}drawable-nodpi/ic_launcher_foreground.png`, kind === 'edge' ? full(layers, 432, inside(0.29)) : clear(subject, 0.56, kind === 'mark' ? flat : null)); shot(`${R}drawable-nodpi/ic_launcher_monochrome.png`, kind === 'edge' ? letter() : clear(subject, 0.56, '#000000'));
  add(`${R}values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${colour}</color>\n</resources>\n`);
  add(`${R}mipmap-anydpi-v26/ic_launcher.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background" />\n    <foreground android:drawable="@drawable/ic_launcher_foreground" />\n    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />\n</adaptive-icon>\n');

  const tab = (n, night) => (kind === 'mark' && plainLight ? image(paint(tiny, { width: n, frame: squareOf(boxOf(tiny)), flat: night && turns ? dark || '#ffffff' : null }), n) : kind === 'mark' ? tile(tiny, n, 0.86) : kind === 'ground' ? image(paint(tiny, { width: n, frame: squareOf(boxOf(tiny)) }), n) : full(tiny, n, 1));
  shot('preview.png', preview({ tab, turns, touch: full(layers, 240, kind === 'mark' ? 0.72 : 1), masks: full(layers, 240, kind === 'mark' ? 0.62 : inside(0.4)), mono: kind === 'edge' ? letter() : clear(subject, 0.56, '#1f3a5f'), dock: resize(large, 128, 128), tray: (n) => window(n), back }));
  return { files, kind, warnings, notes };
}

/* ── In use ── */

/** The icon where people meet it, twice the real size so that it can be judged on an ordinary screen. */
function preview({ tab, turns, touch, masks, mono, dock, tray, back }) {
  const scene = (w, h, body) => ({ width: w, height: h, data: paint(readSVG(`<svg viewBox="0 0 ${w} ${h}">${body}</svg>`).layers, { width: w, height: h, frame: [0, 0, w, h], fine: 4 }) }), box = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const tabs = (night, icon) => { const [bar, on, off, text] = night ? ['#3c4043', '#202124', '#5f6368', '#9aa0a6'] : ['#dee1e6', '#ffffff', '#b9bdc4', '#5f6368'], im = scene(420, 104, box(0, 0, 420, 104, 0, bar) + box(16, 20, 260, 100, 16, on) + box(76, 44, 120, 10, 5, text) + box(250, 44, 10, 10, 5, off) + box(300, 34, 32, 32, 8, off) + box(344, 44, 60, 10, 5, off)); return lay(im, icon, 32, 34); };
  const round = (im, n, shape) => masked(resize(im, n, n), shapeOf(shape === 'round' ? `M${n / 2} 0A${n / 2} ${n / 2} 0 1 1 ${n / 2} ${n}A${n / 2} ${n / 2} 0 1 1 ${n / 2} 0Z` : plate(n, n, n * 0.2237), n));
  const home = (shape, icon, wall) => { const n = 120, g = 32, r = shape === 'round' ? 60 : 27, w = g + 4 * (n + g), im = scene(w, 368, box(0, 0, w, 368, 40, wall) + Array.from({ length: 8 }, (_, i) => (i === 5 ? '' : box(g + (i % 4) * (n + g), 32 + Math.floor(i / 4) * 164, n, n, r, i % 3 ? '#ffffff' : '#c9d3df') + box(g + (i % 4) * (n + g) + 30, 32 + Math.floor(i / 4) * 164 + n + 12, 60, 8, 4, '#e8edf3'))).join('') + box(g + n + g + 30, 196 + n + 12, 60, 8, 4, '#ffffff')); return lay(im, round(icon, n, shape), g + n + g, 196); };
  const themed = () => { const n = 120, im = scene(n, n, `<circle cx="60" cy="60" r="60" fill="#d3e3fd"/>`), cut = Math.round((432 - 432 / 1.5) / 2), inner = Math.round(432 / 1.5), d = new Uint8ClampedArray(inner * inner * 4); for (let y = 0; y < inner; y++) for (let x = 0; x < inner; x++) d.set([31, 58, 95, mono.data[((y + cut) * 432 + x + cut) * 4 + 3]], (y * inner + x) * 4); return lay(im, resize(image(d, inner), n, n), 0, 0); };
  const strip = (night) => { const list = [16, 20, 24, 32, 48, 64], w = list.reduce((a, n) => a + n + 28, 28), im = scene(w, 104, box(0, 0, w, 104, 0, night ? '#1c1c1c' : '#f3f3f3')); let x = 28; for (const n of list) { lay(im, tray(n), x, Math.round((104 - n) / 2)); x += n + 28; } return im; };
  const shelf = () => { const n = 128, w = 5 * (n + 8) + 40, im = scene(w, 176, box(0, 0, w, 176, 0, '#7f93a8') + box(12, 12, w - 24, 152, 40, '#b7c3cf') + [0, 1, 3, 4].map((i) => box(20 + 13 + i * (n + 8), 24 + 13, 103, 103, 23, i % 2 ? '#8b9aab' : '#eef1f4')).join('')); return lay(im, dock, 20 + 2 * (n + 8), 24); };
  return sheet([[{ image: tabs(false, tab(32, false)), title: 'tab, light' }, { image: tabs(true, tab(32, true)), title: 'tab, dark' }, ...(turns ? [{ image: tabs(true, tab(32, false)), title: 'tab, dark, Safari' }] : [])], [{ image: home('square', touch, '#5d7f9c'), title: 'iPhone' }, { image: home('round', masks, '#46505c'), title: 'Android, round mask' }], [{ image: shelf(), title: 'Mac dock' }, { image: themed(), title: 'themed' }], [{ image: strip(false), title: 'Windows, 16 to 64 px' }, { image: strip(true), title: 'the same on dark' }]], { gap: 32, type: 2 });
}
