#!/usr/bin/env node
/**
 * second-nature · tools/build-brand.mjs
 *
 * Builds the brand kit in brand/: the Seedling logo (SVG and PNG), favicons and app icons, and
 * profile images, banners and posts sized for each social platform. Everything is drawn from the
 * same geometry as the terminal mark (src/cli/shell/mark.mjs) and set in the same pixel face
 * (tools/pixel-font.mjs), then scaled by whole numbers so every pixel stays square and sharp.
 *
 *   node tools/build-brand.mjs           write brand/
 *   node tools/build-brand.mjs --check   fail if any file in brand/ is missing or out of date
 *
 * Zero dependencies: PNGs are encoded with node:zlib, ICOs hold PNGs, SVGs are runs of rectangles.
 */
import { deflateSync, inflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedlingAt, bannerPixels, oklch } from '../src/cli/shell/mark.mjs';
import { textGrid } from './pixel-font.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'brand');
const CHECK = process.argv.includes('--check');

/* ── Colours ── */

const round = (c) => c.map((v) => Math.round(Math.max(0, Math.min(255, v))));
export const THEMES = {
  dark: { bg: [16, 16, 16], ink: round(oklch(0.93, 0, 0)), shadow: round(oklch(0.3, 0, 0)), muted: round(oklch(0.7, 0, 0)), accent: round(oklch(0.82, 0.15, 80)), dot: [26, 26, 26] },
  light: { bg: [250, 250, 250], ink: round(oklch(0.28, 0, 0)), shadow: round(oklch(0.84, 0, 0)), muted: round(oklch(0.48, 0, 0)), accent: round(oklch(0.56, 0.12, 70)), dot: [236, 236, 236] },
};
const hex = (c) => `#${round(c).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('')}`;

const TAGLINE = 'Design decisions you can measure.';
const URL = 'github.com/nirmalkcse/second-nature';

/* ── Rasterising the Seedling ── */

/**
 * The Seedling sampled into a grid, 4 × 4 samples a pixel, as the terminal does. `scale` maps pixels
 * to scene units, (ox, oy) is the scene point at pixel (0, 0). With a background, edges blend into it
 * (identical to the terminal); without one, pixels carry alpha so the file sits on any background.
 */
function raster(width, height, { scale = 1, ox = 3, oy = 0.5, bg = null, shadow = true, limit = width } = {}) {
  const n = 4;
  return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => {
    if (x >= limit) return null;
    let sum = [0, 0, 0], weight = 0, cover = 0, opacity = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const s = seedlingAt((x + (i + 0.5) / n) / scale + ox, (y + (j + 0.5) / n) / scale + oy);
      if (!s || (!shadow && s[1] < 1)) continue;
      const [c, a] = s;
      cover += 1;
      if (bg) { const painted = bg.map((v, k) => v + (c[k] - v) * a); sum = sum.map((v, k) => v + painted[k]); weight += 1; }
      else { sum = sum.map((v, k) => v + c[k] * a); weight += a; opacity += a; }
    }
    const f = cover / (n * n);
    if (f < 0.34 || !weight) return null;
    const avg = sum.map((v) => v / weight);
    if (bg) {
      if (avg.every((v, k) => Math.abs(v - bg[k]) < 6)) return null;
      return bg.map((v, k) => v + (avg[k] - v) * Math.min(1, f * 1.15));
    }
    return [...avg, Math.min(1, (opacity / (n * n)) * 1.15)];
  }));
}

/** The fruit alone, 16 × 22 (with its shadow) on the banner's grid. */
const fruit = (bg, shadow = true) => raster(16, 22, { bg, shadow });

/** The banner (fruit and name), 94 × 22, on a theme's background or transparent. */
function banner(theme, transparent = false) {
  const t = THEMES[theme];
  const grid = raster(94, 22, { bg: transparent ? null : t.bg, limit: 17 });
  blitGrid(grid, textGrid('SECOND NATURE', t.ink, { shadow: t.shadow }), 19, 9);
  return grid;
}

/** The name alone, set in the face with its shadow. */
const wordmark = (theme) => textGrid('SECOND NATURE', THEMES[theme].ink, { shadow: THEMES[theme].shadow });

function blitGrid(into, grid, x0, y0) {
  grid.forEach((row, y) => row.forEach((c, x) => { if (c && into[y0 + y] && x0 + x < into[y0 + y].length) into[y0 + y][x0 + x] = c; }));
}

/* ── A canvas, and the three file formats ── */

class Canvas {
  constructor(w, h, bg = null) {
    this.w = w; this.h = h;
    this.d = new Uint8ClampedArray(w * h * 4);
    if (bg) for (let i = 0; i < w * h; i++) this.d.set([...bg, 255], i * 4);
  }
  px(x, y, c) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return;
    const i = (y * this.w + x) * 4, a = c[3] ?? 1;
    for (let k = 0; k < 3; k++) this.d[i + k] = this.d[i + k] * (1 - a) * (this.d[i + 3] / 255) / Math.max(1e-6, a + (1 - a) * (this.d[i + 3] / 255)) + c[k] * a / Math.max(1e-6, a + (1 - a) * (this.d[i + 3] / 255));
    this.d[i + 3] = 255 * (a + (1 - a) * (this.d[i + 3] / 255));
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  /** Draw a grid with each cell `s` pixels square. */
  blit(grid, x0, y0, s) { grid.forEach((row, y) => row.forEach((c, x) => { if (c) this.rect(x0 + x * s, y0 + y * s, s, s, c); })); }
  /** A quiet dot grid, like the cells of a terminal. */
  dots(step, size, c) { for (let y = Math.floor(step / 2); y < this.h; y += step) for (let x = Math.floor(step / 2); x < this.w; x += step) this.rect(x, y, size, size, c); }
  png() { return encodePNG(this.w, this.h, this.d); }
}

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/** An ICO holding PNGs (Windows Vista and later, and every current browser). */
function encodeICO(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head[e] = size >= 256 ? 0 : size; head[e + 1] = size >= 256 ? 0 : size;
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.data)]);
}

/** A grid as SVG: one rectangle per run of equal pixels in a row, edges kept crisp. */
function encodeSVG(grid, { title, bg = null } = {}) {
  const h = grid.length, w = grid[0].length;
  const rects = [];
  grid.forEach((row, y) => {
    for (let x = 0; x < w;) {
      const c = row[x];
      if (!c) { x++; continue; }
      const key = `${hex(c)}${(c[3] ?? 1).toFixed(2)}`;
      let run = 1;
      while (x + run < w && row[x + run] && `${hex(row[x + run])}${(row[x + run][3] ?? 1).toFixed(2)}` === key) run++;
      const a = c[3] ?? 1;
      rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${hex(c)}"${a < 0.995 ? ` fill-opacity="${a.toFixed(2)}"` : ''}/>`);
      x += run;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 8}" height="${h * 8}" shape-rendering="crispEdges" role="img" aria-label="${title}">\n<title>${title}</title>\n${bg ? `<rect width="${w}" height="${h}" fill="${hex(bg)}"/>\n` : ''}${rects.join('\n')}\n</svg>\n`;
}

/* ── Layouts ── */

/** A profile image: the fruit centred, inside the circle most platforms crop to. */
function avatar(size, theme = 'dark') {
  const t = THEMES[theme];
  const c = new Canvas(size, size, t.bg);
  const s = Math.max(1, Math.floor((size * 0.6) / 22));
  c.blit(fruit(t.bg), Math.round((size - 16 * s) / 2), Math.round((size - 22 * s) / 2), s);
  return c;
}

/** An app icon or favicon: the fruit without its shadow, drawn at the icon's own resolution when small. */
function icon(size, { theme = 'dark', bg = true, fill = 0.92 } = {}) {
  const t = THEMES[theme];
  const c = new Canvas(size, size, bg ? t.bg : null);
  if (size <= 48) {
    // Sample the scene straight at this size: the fruit spans scene y 1.2 to 19.8 and x 4.2 to 17.8.
    const k = (size * fill) / 18.8;
    c.blit(raster(size, size, { scale: k, ox: 11 - size / 2 / k, oy: 10.5 - size / 2 / k, bg: bg ? t.bg : null, shadow: false }), 0, 0, 1);
    return c;
  }
  const grid = fruit(bg ? t.bg : null, false).slice(0, 20); // the shadow rows dropped
  const s = Math.max(1, Math.floor((size * fill) / 20));
  c.blit(grid, Math.round((size - 16 * s) / 2), Math.round((size - 20 * s) / 2), s);
  return c;
}

/** Text lines set beneath the name, each scaled to fit `maxW` and no larger than `ts`. */
function lines(theme, ts, maxW, which = ['tagline', 'url']) {
  const t = THEMES[theme];
  const all = { tagline: textGrid(TAGLINE, t.muted), url: textGrid(URL, t.accent) };
  return which.map((k) => { const g = all[k]; const s = Math.max(1, Math.min(ts, Math.floor(maxW / g[0].length))); return { g, s }; });
}

/**
 * A wide banner: the fruit at the left of the name, with the tagline and address set under the
 * name and aligned to it. Everything sits inside `safe`, the area no platform covers or crops.
 */
function wide(W, H, safe, { theme = 'dark', extra = ['tagline', 'url'] } = {}) {
  const t = THEMES[theme];
  const c = new Canvas(W, H, t.bg);
  let u = Math.max(1, Math.floor(Math.min((safe.w * 0.86) / 94, (safe.h * 0.62) / 22)));
  let text = [];
  for (; u >= 1; u--) {
    const ts = Math.max(1, Math.floor(u * 0.4));
    text = ts >= 2 ? lines(theme, ts, 75 * u, extra) : [];
    // Lines start under the name (row 17 of the banner) with a gap, one line-height apart.
    const textH = text.reduce((h, l, i) => h + (i ? 4 * l.s : 0) + l.g.length * l.s, 0);
    const total = Math.max(22 * u, text.length ? 17 * u + 3 * u + textH : 22 * u);
    if (total <= safe.h && 94 * u <= safe.w) {
      c.dots(Math.max(8, u * 2), Math.max(1, Math.round(u / 6)), t.dot);
      const x0 = safe.x + Math.round((safe.w - 94 * u) / 2), y0 = safe.y + Math.round((safe.h - total) / 2);
      c.blit(banner(theme), x0, y0, u);
      let y = y0 + 20 * u;
      for (const l of text) { c.blit(l.g, x0 + 19 * u, y, l.s); y += l.g.length * l.s + 4 * l.s; }
      return c;
    }
    if (text.length && extra.length) { extra = extra.slice(0, -1); u++; } // drop a line before shrinking
  }
  throw new Error(`No layout fits ${W} × ${H}.`);
}

/** A post or story: the fruit above the name, then the tagline and address, centred. */
function stacked(W, H, safe, { theme = 'dark' } = {}) {
  const t = THEMES[theme];
  const c = new Canvas(W, H, t.bg);
  const name = wordmark(theme);
  for (let ws = Math.floor((safe.w * 0.86) / name[0].length); ws >= 1; ws--) {
    const fs = Math.round(ws * 1.5);
    const text = lines(theme, Math.max(2, Math.floor(ws * 0.42)), safe.w * 0.9);
    const parts = [[fruit(t.bg), fs, 2 * ws], [name, ws, 5 * ws], ...text.map((l, i) => [l.g, l.s, i === text.length - 1 ? 0 : 4 * l.s])];
    const total = parts.reduce((h, [g, s, gap]) => h + g.length * s + gap, 0);
    if (total > safe.h) continue;
    c.dots(Math.max(8, ws * 2), Math.max(1, Math.round(ws / 6)), t.dot);
    let y = safe.y + Math.round((safe.h - total) / 2);
    for (const [g, s, gap] of parts) { c.blit(g, Math.round(W / 2 - (g[0].length * s) / 2), y, s); y += g.length * s + gap; }
    return c;
  }
  throw new Error(`No layout fits ${W} × ${H}.`);
}

const inset = (W, H, m) => ({ x: m, y: m, w: W - 2 * m, h: H - 2 * m });

/* ── The kit: every file, where it goes, and what it shows ── */

export const KIT = [
  // Logo
  ['logo/seedling-mark.svg', () => encodeSVG(fruit(null, false).slice(0, 20), { title: 'Second Nature' })],
  ['logo/seedling-mark-512.png', () => icon(512, { bg: false, fill: 0.9 }).png()],
  ['logo/seedling-mark-1024.png', () => icon(1024, { bg: false, fill: 0.9 }).png()],
  ['logo/second-nature-banner-dark.svg', () => encodeSVG(banner('dark', true), { title: 'Second Nature' })],
  ['logo/second-nature-banner-light.svg', () => encodeSVG(banner('light', true), { title: 'Second Nature' })],
  ['logo/second-nature-banner-dark.png', () => { const c = new Canvas(94 * 8, 22 * 8); c.blit(banner('dark', true), 0, 0, 8); return c.png(); }],
  ['logo/second-nature-banner-light.png', () => { const c = new Canvas(94 * 8, 22 * 8); c.blit(banner('light', true), 0, 0, 8); return c.png(); }],
  ['logo/second-nature-banner-on-dark.png', () => { const c = new Canvas(94 * 8 + 128, 22 * 8 + 128, THEMES.dark.bg); c.blit(banner('dark'), 64, 64, 8); return c.png(); }],
  ['logo/second-nature-banner-on-light.png', () => { const c = new Canvas(94 * 8 + 128, 22 * 8 + 128, THEMES.light.bg); c.blit(banner('light'), 64, 64, 8); return c.png(); }],
  // Favicons and app icons
  ['favicon/favicon.svg', () => encodeSVG(fruit(null, false).slice(0, 20), { title: 'Second Nature' })],
  ['favicon/favicon.ico', () => encodeICO([16, 32, 48].map((size) => ({ size, data: icon(size, { bg: false, fill: 1 }).png() })))],
  ['favicon/favicon-16.png', () => icon(16, { bg: false, fill: 1 }).png()],
  ['favicon/favicon-32.png', () => icon(32, { bg: false, fill: 1 }).png()],
  ['favicon/apple-touch-icon.png', () => icon(180, { fill: 0.72 }).png()],
  ['favicon/icon-192.png', () => icon(192, { fill: 0.72 }).png()],
  ['favicon/icon-512.png', () => icon(512, { fill: 0.72 }).png()],
  ['favicon/icon-maskable-512.png', () => icon(512, { fill: 0.6 }).png()],
  ['../.claude-plugin/icon.png', () => icon(1024, { fill: 0.72 }).png()], // what a plugin directory shows: square, 512 to 2048 px
  ['favicon/site.webmanifest', () => `${JSON.stringify({ name: 'Second Nature', short_name: 'Second Nature', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], theme_color: hex(THEMES.dark.bg), background_color: hex(THEMES.dark.bg), display: 'standalone' }, null, 2)}\n`],
  // GitHub
  ['social/github/social-preview-1280x640.png', () => wide(1280, 640, inset(1280, 640, 80)).png()],
  ['social/github/avatar-500.png', () => avatar(500).png()],
  ['social/github/readme-banner-dark.png', () => { const c = new Canvas(94 * 8, 22 * 8); c.blit(banner('dark', true), 0, 0, 8); return c.png(); }],
  ['social/github/readme-banner-light.png', () => { const c = new Canvas(94 * 8, 22 * 8); c.blit(banner('light', true), 0, 0, 8); return c.png(); }],
  // Instagram (and Threads, which uses the Instagram profile)
  ['social/instagram/profile-1080.png', () => avatar(1080).png()],
  ['social/instagram/post-square-1080x1080.png', () => stacked(1080, 1080, inset(1080, 1080, 110)).png()],
  ['social/instagram/post-portrait-1080x1350.png', () => stacked(1080, 1350, inset(1080, 1350, 110)).png()],
  ['social/instagram/story-1080x1920.png', () => stacked(1080, 1920, { x: 100, y: 290, w: 880, h: 1300 }).png()],
  // X
  ['social/x/profile-400.png', () => avatar(400).png()],
  ['social/x/header-1500x500.png', () => wide(1500, 500, { x: 380, y: 70, w: 1060, h: 330 }).png()],
  ['social/x/post-1600x900.png', () => wide(1600, 900, inset(1600, 900, 120)).png()],
  // LinkedIn
  ['social/linkedin/logo-400.png', () => avatar(400).png()],
  ['social/linkedin/banner-1584x396.png', () => wide(1584, 396, { x: 460, y: 50, w: 1064, h: 296 }).png()],
  ['social/linkedin/company-cover-1128x191.png', () => wide(1128, 191, { x: 40, y: 18, w: 1048, h: 155 }, { extra: [] }).png()],
  ['social/linkedin/post-1200x627.png', () => wide(1200, 627, inset(1200, 627, 80)).png()],
  // YouTube: the banner's safe area is the middle 1546 × 423
  ['social/youtube/profile-800.png', () => avatar(800).png()],
  ['social/youtube/banner-2560x1440.png', () => wide(2560, 1440, { x: 507, y: 508, w: 1546, h: 423 }).png()],
  // Facebook
  ['social/facebook/profile-720.png', () => avatar(720).png()],
  ['social/facebook/cover-1640x624.png', () => wide(1640, 624, { x: 280, y: 110, w: 1080, h: 360 }).png()],
  ['social/facebook/post-1200x630.png', () => wide(1200, 630, inset(1200, 630, 80)).png()],
  // Bluesky and Mastodon
  ['social/bluesky/avatar-1000.png', () => avatar(1000).png()],
  ['social/bluesky/banner-3000x1000.png', () => wide(3000, 1000, { x: 560, y: 140, w: 2200, h: 700 }).png()],
  ['social/mastodon/avatar-400.png', () => avatar(400).png()],
  ['social/mastodon/header-1500x500.png', () => wide(1500, 500, { x: 320, y: 70, w: 1100, h: 340 }).png()],
  // Product Hunt, and the Open Graph image for links anywhere
  ['social/product-hunt/thumbnail-240.png', () => avatar(240).png()],
  ['social/product-hunt/gallery-1270x760.png', () => wide(1270, 760, inset(1270, 760, 90)).png()],
  ['social/open-graph-1200x630.png', () => wide(1200, 630, inset(1200, 630, 80)).png()],
];

/* ── Write or check ── */

/** The pixels of a PNG this tool wrote (8-bit RGBA, filter 0 on every row), or null if it is not one. */
function pngPixels(buf) {
  try {
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    const idat = [];
    for (let i = 8; i < buf.length;) { const len = buf.readUInt32BE(i), type = buf.toString('ascii', i + 4, i + 8); if (type === 'IDAT') idat.push(buf.subarray(i + 8, i + 8 + len)); i += 12 + len; }
    const raw = inflateSync(Buffer.concat(idat));
    const px = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) { if (raw[y * (w * 4 + 1)] !== 0) return null; raw.copy(px, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1)); }
    return { w, h, px };
  } catch { return null; }
}

/** The PNGs inside an ICO. */
const icoImages = (buf) => Array.from({ length: buf.readUInt16LE(4) }, (_, i) => buf.subarray(buf.readUInt32LE(6 + 16 * i + 12), buf.readUInt32LE(6 + 16 * i + 12) + buf.readUInt32LE(6 + 16 * i + 8)));

/**
 * Whether a file on disk matches what the generator makes now. Images are compared by their pixels,
 * within 2 levels a channel, because zlib's compressed bytes and the last bit of floating-point maths
 * can differ between Node versions and operating systems without changing the picture.
 */
function matches(path, made, onDisk) {
  if (path.endsWith('.png') || path.endsWith('.ico')) {
    const a = path.endsWith('.ico') ? icoImages(made) : [made], b = path.endsWith('.ico') ? icoImages(onDisk) : [onDisk];
    return a.length === b.length && a.every((img, i) => {
      const p = pngPixels(img), q = pngPixels(b[i]);
      return p && q && p.w === q.w && p.h === q.h && p.px.every((v, k) => Math.abs(v - q.px[k]) <= 2);
    });
  }
  return made.equals(onDisk);
}

// The banner here must match the terminal's pixel for pixel.
const same = banner('dark').every((row, y) => row.every((c, x) => { const d = bannerPixels({ theme: 'dark' })[y][x]; return (!c && !d) || (c && d && c.every((v, k) => Math.abs(v - d[k]) < 1)); }));
if (!same) { console.error('The brand banner no longer matches the terminal mark (src/cli/shell/mark.mjs).'); process.exit(1); }

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let stale = 0;
  for (const [path, make] of KIT) {
    const data = make();
    const file = join(OUT, path);
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
    if (CHECK) { if (!existsSync(file) || !matches(path, buf, readFileSync(file))) { console.error(`out of date: brand/${path}`); stale++; } continue; }
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, buf);
  }
  if (CHECK) { if (stale) { console.error(`${stale} file(s) out of date: run node tools/build-brand.mjs`); process.exit(1); } console.log(`${KIT.length} brand files are up to date.`); }
  else console.log(`${KIT.length} brand files written to brand/.`);
}
