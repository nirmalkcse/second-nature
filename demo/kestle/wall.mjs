/**
 * The wall: every Kestle piece hung so that their waterlines are one line, still or rising and falling.
 *
 *   node demo/kestle/wall.mjs <out.png>             a still, 2300 px wide
 *   node demo/kestle/wall.mjs <out.webp> --seconds 6    the tide, as a loop (needs ffmpeg on this computer)
 *
 * Each piece is photographed twice, with its line a little lower and a little higher. Any level between is a cut between the two.
 */
import { mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { camera } from '../../skills/second-nature/scripts/eye/camera.mjs';
import * as R from '../../skills/second-nature/scripts/eye/raster.mjs';
import { tile } from '../../skills/second-nature/templates/brand/mark.mjs';

const argv = process.argv.slice(2), at = argv.indexOf('--seconds'), secs = at >= 0 ? Number(argv.splice(at, 2)[1]) : 0, out = argv[0];
if (!out) { console.log('node demo/kestle/wall.mjs <out.png> | <out.webp> --seconds 6'); process.exit(2); }
const file = (p) => fileURLToPath(new URL(p, import.meta.url)), T = '../../skills/second-nature/templates/', K = './';
const W = 2300, GAP = 34, LINE = 12, REACH = 16, SWAY = 13, INK = [8, 37, 66], WHITE = [255, 255, 255];

// How each piece moves its own line, in its own units
const board = (u) => `(()=>{const q=(s)=>document.querySelector(s),a=q('#air rect'),s=q('#sea rect'),b=q('#board')||document,r=[...b.querySelectorAll(':scope > rect')].slice(0,3),add=(e,k,d)=>e.setAttribute(k,Number(e.getAttribute(k))+d);add(a,'height',${u});add(s,'y',${u});add(s,'height',-(${u}));add(r[0],'height',${u});add(r[1],'y',${u});add(r[2],'y',${u});add(r[2],'height',-(${u}))})()`;
const poster = (u) => `(()=>{const e=(s,d)=>document.querySelector(s).setAttribute('d',d);e('#dry path','M0 0H1188V${884 + u}H0Z');e('#wet path','M0 ${918 + u}H1188V1682H0Z');const p=[...document.querySelectorAll('#poster > path')];p[0].setAttribute('d','M0 0H1188V${884 + u}H0Z');p[1].setAttribute('d','M0 ${884 + u}H1188V${918 + u}H0Z');p[2].setAttribute('d','M0 ${918 + u}H1188V1682H0Z')})()`;
const site = (u) => `(()=>{const s=document.querySelector('.stage');s.classList.add('dragging');s.style.setProperty('--water','calc(' + (60 - .1*22) + '% + ${u}px)')})()`;
const app = (u) => `(()=>{const r=[...document.querySelectorAll('*')].find((e)=>e.style.getPropertyValue('--line'))||document.documentElement;const v=parseFloat(getComputedStyle(r).getPropertyValue('--line'));r.style.setProperty('--line',v+${u}/8.44)})()`;
// name, page, window, wanted width in the hero, units per page pixel, the change
const LIST = [['banner', T + 'sign/banner.html', 1600, 900, 780, '#art', (px, w) => board((px * 6100) / w)], ['poster', K + 'poster.html', 900, 1273, 484, '#poster', (px, w) => poster((px * 1188) / w)], ['app', K + 'app.html', 390, 844, 222, null, (px, w) => app((px * 390) / w)], ['site', K + 'site.html', 1440, 900, 660, null, (px, w) => site((px * 1440) / w)], ['rollup', T + 'sign/rollup.html', 1000, 1400, 290, '#art', (px, w) => board((px * 860) / w)]];

const eye = await camera(), shots = {};
const temp = mkdtempSync(join(tmpdir(), 'kestle-')), icon = async (tide, size) => { const m = tile({ tide }), f = join(temp, `${tide}.svg`); writeFileSync(f, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m.width} ${m.height}"><rect width="${m.width}" height="${m.height}" fill="#b9e4d5"/><path fill="#082542" d="${m.above}"/><path fill="#943320" d="${m.below}"/></svg>`); return R.resize((await eye.take(f, { width: 800, height: 800 })).image, size, size); };
await Promise.all(LIST.map(async ([n, page, w, h, wide, only, change]) => { shots[n] = {}; for (const [k, px] of [['dry', REACH], ['mid', 0], ['wet', -REACH]]) shots[n][k] = (await eye.take(file(page), { width: w, height: h, scale: 1.5, only, phone: n === 'app', alter: px ? change(px, wide) : null })).image; }));

// name, width, where its line is from its top (share of its height), left edge or null for "next"
const ROW = [['rollup', 290, (5 + 748 + 8) / 2010, 40], ['mark', 92, null], ['site', 660, null], ['app', 222, null], ['poster', 484, 901 / 1682], ['banner', 780, (50 + 1062 + 23) / 2100]];
const near = (d, i, c, t = 40) => Math.abs(d[i] - c[0]) + Math.abs(d[i + 1] - c[1]) + Math.abs(d[i + 2] - c[2]) < t;
/** Where green turns to white and white to red in a picture, as a share of its height. */
const lineOf = (im) => { const votes = []; for (let x = 4; x < im.width; x += 7) for (let y = 4; y < im.height - 30; y++) if (near(im.data, (y * im.width + x) * 4, [185, 228, 213])) { let k = y + 1; while (k < im.height && near(im.data, (k * im.width + x) * 4, WHITE, 90)) k++; if (k - y > 4 && k < im.height && near(im.data, (k * im.width + x) * 4, [148, 51, 32], 90)) votes.push((y + k) / 2 / im.height); } votes.sort((a, b) => a - b); return votes[votes.length >> 1]; };
const pieces = []; let x = null;
for (const [n, wide, at, left = null] of ROW) {
  if (left !== null) x = left; const p = { n, x: Math.round(x), w: wide };
  if (n === 'mark') { p.h = wide; p.at = 0.56; for (const [k, tide] of [['dry', 0.26], ['wet', 0.6]]) p[k] = await icon(tide, wide); }
  else { const { dry, mid, wet } = shots[n]; p.h = Math.round((mid.height * wide) / mid.width); p.at = at ?? lineOf(mid); for (const [k, im] of Object.entries({ dry, mid, wet })) p[k] = R.resize(im, wide, p.h); }
  pieces.push(p); x = p.x + wide + GAP;
}
const up = Math.max(...pieces.map((p) => p.at * p.h)), down = Math.max(...pieces.map((p) => (1 - p.at) * p.h)), H = Math.ceil((up + down + 68) / 2) * 2, Y = 34 + up;
for (const p of pieces) p.y = Math.round(Y - p.at * p.h); await eye.close(); rmSync(temp, { recursive: true, force: true });
const frame = (sway) => {
  const data = new Uint8ClampedArray(W * H * 4), a = Y + sway - LINE / 2, b = a + LINE;
  for (let y = 0; y < H; y++) for (let i = y * W * 4, e = i + W * 4; i < e; i += 4) { data[i] = INK[0]; data[i + 1] = INK[1]; data[i + 2] = INK[2]; data[i + 3] = 255; }
  for (const p of pieces) for (let y = 1; y < p.h - 1; y++) { const Yy = p.y + y, wet = Math.min(1, Math.max(0, Yy + 1 - (a + b) / 2)); if (Yy < 0 || Yy >= H) continue; for (let k = Math.max(0, -p.x); k < p.w && p.x + k < W; k++) { const s = (y * p.w + k) * 4, o = (Yy * W + p.x + k) * 4; for (let c = 0; c < 3; c++) data[o + c] = p.dry.data[s + c] * (1 - wet) + p.wet.data[s + c] * wet; } }
  for (let y = Math.floor(a); y < Math.ceil(b); y++) { const cover = Math.min(y + 1, b) - Math.max(y, a); for (let i = y * W * 4, e = i + W * 4; i < e; i += 4) for (let c = 0; c < 3; c++) data[i + c] = data[i + c] * (1 - cover) + 255 * cover; }
  const p = pieces.find((q) => q.n === 'app'), r = 0.087 * p.w, cx = 0.8527 * p.w, cy = p.at * p.h, to = Y + sway; // the buoy floats on the line, so it is drawn after it
  for (let y = -Math.ceil(r); y <= r; y++) for (let k = -Math.ceil(r); k <= r; k++) { const Yy = Math.round(to) + y, d = Math.hypot(k, Yy - to), on = Math.min(1, Math.max(0, r - d)); if (!on) continue; const s = (Math.round(cy + Yy - to) * p.w + Math.round(cx) + k) * 4, o = (Yy * W + p.x + Math.round(cx) + k) * 4; for (let c = 0; c < 3; c++) data[o + c] = p.mid.data[s + c] * on + data[o + c] * (1 - on); }
  return { width: W, height: H, data };
};
if (!secs) { writeFileSync(out, R.encodePNG(frame(0))); process.exit(0); }
const FPS = 20, N = Math.round(secs * FPS), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-vf', 'scale=1660:-2:flags=lanczos', '-c:v', 'libwebp_anim', '-lossless', '0', '-q:v', '72', '-compression_level', '6', '-loop', '0', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let f = 0; f < N; f++) { const im = frame(SWAY * Math.sin((f / N) * 2 * Math.PI)); if (!ff.stdin.write(Buffer.from(im.data.buffer))) await new Promise((r) => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log(`${out}, ${statSync(out).size >> 10} KB`);
