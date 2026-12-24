/**
 * The pictures in the READMEs of this folder and of demo/: the real files of the Kestle sample hung on one ground, and six of the demo pages.
 *
 *   node demo/kestle/gallery.mjs [name…]      writes docs/gallery/<name>.webp (needs ffmpeg on this computer)
 *
 * Nothing here is drawn for the picture. Each tile names the files it shows; change one and run this again.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { camera } from '../../skills/second-nature/scripts/eye/camera.mjs';
import { encodePNG } from '../../skills/second-nature/scripts/eye/raster.mjs';

const root = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url)), T = 'skills/second-nature/templates/', K = 'demo/kestle/', S = 'skills/second-nature/scripts/', W = 1200, H = 800;
const dir = mkdtempSync(join(tmpdir(), 'gallery-')), at = (f) => join(dir, f), pick = process.argv.slice(2);
const run = (script, ...args) => { const r = spawnSync(process.execPath, [root(S + script), ...args], { encoding: 'utf8' }); if (r.status) throw new Error(`${script}: ${r.stderr || r.stdout}`); };
const place = (n) => `(()=>{at=${n};app.dataset.at=at;y=goal=PLACES[at];paint()})()`, img = (f, css) => `<img src="${f}" style="${css}">`;

/** Ten repeats, each in the colours of a thing it could be made of. */
const REPEATS = [['ikat', '#f3e6d0,#7a1f2b,#1f3b57', 300], ['block', '#f2c14e,#1f3d2b,#c8402f', 300], ['marble', '#efe7da,#26415e,#c7452e,#7fae9c', 300], ['sashiko', '#1c2c4a,#f1ede2', 260], ['terrazzo', '#eceae4,#2f5d50,#e08a4a,#3b3a39', 320],
  ['houndstooth', '#ece4d4,#23201d,#8c2f23', 220], ['engrave', '#f4d9cf,#5c1a33', 300], ['knot', '#dfe9e2,#12333b,#d9772b', 300], ['check', '#e9dfc9,#22402f,#a8322a,#d9a441', 300], ['hitomezashi', '#a23b2a,#f7ead8', 240]];

/** name: { shots: [file name, page, window, options], make, html, ground } */
const TILES = {
  app: { shots: [['app-a.png', `${K}app.html`, [390, 844], { alter: place(0) }], ['app-b.png', `${K}app.html`, [390, 844]], ['app-c.png', `${K}app.html`, [390, 844], { alter: place(2) }]],
    html: img('app-a.png', 'left:62px;top:47px;width:326px') + img('app-b.png', 'left:437px;top:47px;width:326px') + img('app-c.png', 'left:812px;top:47px;width:326px') },
  paper: { shots: [['cover.png', `${T}pdf/long-report.html`, [900, 1200], { only: '.cover' }], ['inside.png', `${T}pdf/long-report.html`, [900, 1200], { only: '.found' }]],
    html: img('cover.png', 'left:48px;top:48px;width:498px') + `<div style="left:594px;top:48px;width:558px;height:704px;overflow:hidden;background:#fff">${img('inside.png', 'left:-18px;top:-22px;width:600px')}</div>` },
  mail: { shots: [['mail-a.png', `${T}email/ferry-in-doubt.html`, [640, 900]], ['mail-b.png', `${T}email/ferry-in-doubt.html`, [640, 900], { dark: true }]],
    html: img('mail-a.png', 'left:60px;top:70px;width:520px') + img('mail-b.png', 'left:620px;top:70px;width:520px') },
  sign: { shots: [['board.png', `${T}sign/board-multilingual.html`, [1600, 900], { only: '#art' }]], html: img('board.png', 'left:40px;top:166px;width:1120px') },
  game: { shots: [['hud.png', `${T}game/hud.html`, [1280, 720]]], html: img('hud.png', 'left:0;top:62px;width:1200px') },
  panel: { make: () => { run('host.mjs', 'start', 'vscode-view', at('panel'), '--name', 'Kestle'); run('host.mjs', 'sheet', at('panel'), '--out', at('panel.png')); },
    html: [[-740, 52], [-1435, 422], [-2130, 792]].map(([, x], i) => `<div style="left:${x}px;top:31px;width:356px;height:737px;overflow:hidden">${img('panel.png', `left:${-229 * 1.187}px;top:${-(74 + 695 * i) * 1.187}px;width:${1228 * 1.187}px`)}</div>`).join('') },
  icons: { make: () => { for (const f of readdirSync(root(`${T}icons`)).filter((n) => /^[a-z-]+[a-z]\.svg$/.test(n))) copyFileSync(root(`${T}icons/${f}`), at(f)); }, ground: '#b9e4d5',
    html: ['sails', 'in-doubt', 'does-not-sail', 'wind', 'tide-high', 'tide-low', 'ticket', 'long-pier', 'on-foot', 'bicycle', 'car', 'dog'].map((n, i) => img(`${n}.svg`, `left:${76 + (i % 4) * 276}px;top:${62 + Math.floor(i / 4) * 240}px;width:220px;filter:brightness(0) saturate(100%) invert(12%) sepia(30%) saturate(2900%) hue-rotate(180deg) brightness(92%) contrast(102%)`)).join('') },
  brand: { make: () => run('brand.mjs', 'build', root(`${T}brand/brand.json`), '--out', at('kit')), shots: [['guide.png', 'kit/guide.html', [1000, 980]]], html: img('guide.png', 'left:0;top:-372px;width:1200px') },
  rebrand: { shots: [['old.png', `${T}brand/old/home.html`, [1280, 900]], ['new.png', `${K}site.html`, [1280, 900], { wait: 1500 }]],
    html: img('old.png', 'left:0;top:0;width:592px') + img('new.png', 'left:608px;top:0;width:592px'), high: 416 },
  patterns: { make: () => { for (const [k, colours, size, ...more] of REPEATS) run('pattern.mjs', 'make', k, '--colours', colours, '--size', `${size}`, '--out', at(`${k}.svg`), ...more); }, high: 480,
    html: () => REPEATS.map(([k], i) => `<div style="left:${(i % 5) * 240}px;top:${Math.floor(i / 5) * 240}px;width:240px;height:240px;background:url(${k}.svg)"></div>`).join('') },
  levels: { page: `${K}levels.html`, size: [2300, 1090], wide: 1660 },
  desk: { page: `${K}desk.html`, size: [1440, 960], wide: 1200 },
  things: { shots: [['things.png', `${T}pattern/swatches.html`, [1400, 1640]]], html: [[467, 155, '#fff'], [934, 155, '#082542'], [934, 876, '#943320']].map(([x, y, ground], i) => `<div style="left:${i * 400}px;top:0;width:400px;height:800px;background:${ground}"><div style="left:0;top:${i < 2 ? 27 : 0}px;width:400px;height:746px;overflow:hidden">${img('things.png', `left:${-(x + 233) * 1.25 + 200}px;top:${-y * 1.25}px;width:${1400 * 1.25}px`)}</div></div>`).join('') },
  moka: { page: 'demo/moka.html', size: [1200, 900], wait: 7000, wide: 800, gpu: true, alter: '(async()=>{scrollTo({top:document.querySelector("#parts").getBoundingClientRect().top+scrollY,behavior:"instant"});await new Promise((r)=>setTimeout(r,4000))})()' },
  trial: { ground: '#cdcdca', make: () => { for (const f of readdirSync(root('benchmark/trial'))) copyFileSync(root(`benchmark/trial/${f}`), at(f)); }, html: (() => { const say = (x, y, t, w = 700, z = 24) => `<div style="left:${x}px;top:${y}px;font:${w} ${z}px/1.2 Bahnschrift,sans-serif;color:#1c1d20;white-space:nowrap">${t}</div>`, art = (f, x, y) => img(`${f}.webp`, `left:${x}px;top:${y}px;width:558px`);
    return say(28, 32, 'Without') + say(614, 32, 'With Second Nature') + art('borewell-without', 28, 78) + art('borewell-with', 614, 78) + say(614, 312, 'Chosen by 4 judges of 4', 400, 20) + art('kitchen-without', 28, 368) + art('kitchen-with', 614, 368) + say(28, 728, 'Chosen by 4 judges of 4', 400, 20); })() },
  repair: { page: `${T}repair/before-after.html`, size: [1660, 1230], alter: `(()=>{const defs=document.querySelector('symbol').closest('svg'),names=['As made','1 Cut','2 Group','3 Line up','4 Rank','5 Ground','6 Idea'],W=370,X=(n)=>36+(n%4)*406,Y=(n)=>36+(n>>2)*600,font='Bahnschrift,sans-serif;color:#1c1d20';document.body.innerHTML='<main style="position:fixed;inset:0;background:#cdcdca">'+names.map((t,n)=>'<svg viewBox="0 0 1000 1414" style="position:absolute;left:'+X(n)+'px;top:'+Y(n)+'px;width:'+W+'px;height:523px"><use href="#p'+n+'"/></svg><p style="position:absolute;margin:0;left:'+X(n)+'px;top:'+(Y(n)+535)+'px;font:600 32px/1 '+font+'">'+t+'</p>').join('')+'<p style="position:absolute;margin:0;left:'+X(7)+'px;top:'+Y(7)+'px;width:350px;font:600 38px/1.22 '+font+'">Moves 1 to 5 are craft. The list names them.<br><br>Move 6 is an idea. That one is still yours.</p></main>';document.body.prepend(defs)})()` },
  ...Object.fromEntries([['heron', 5000], ['letter', 4000], ['sill', 3000], ['line', 4000], ['street', 3000]].map(([n, wait]) => [n, { page: `demo/${n}.html`, size: [1200, 900], wait, wide: 800, gpu: true }])),
};
const odd = pick.find((n) => !TILES[n]); if (odd) { console.error(`There is no picture called ${odd}. There are: ${Object.keys(TILES).join(', ')}.`); process.exit(2); }
const flat = await camera(), deep = await camera({ gpu: true }); // 3D pages are drawn by the graphics card
try {
  for (const [name, t] of Object.entries(TILES)) {
    if (pick.length && !pick.includes(name)) continue; t.make?.(); const eye = t.gpu ? deep : flat;
    if (t.page) { const { image } = await eye.take(root(t.page), { width: t.size[0], height: t.size[1], alter: t.alter || null, wait: t.wait || 700 }); writeFileSync(at(`${name}-tile.png`), encodePNG(image)); } else {
    await Promise.all((t.shots || []).map(async ([f, page, [width, height], o = {}]) => { const r = await eye.take(page.startsWith('kit/') ? at(page) : root(page), { width, height, scale: 2, phone: width < 600, ...o }); writeFileSync(at(f), encodePNG(r.image)); }));
    writeFileSync(at(`${name}.html`), `<!doctype html><title>${name}</title><style>body{margin:0;width:${W}px;height:${t.high || H}px;position:relative;overflow:hidden;background:${t.ground || '#082542'}}img,div{position:absolute;display:block}</style>${typeof t.html === 'function' ? t.html() : t.html}`);
    const { image } = await eye.take(at(`${name}.html`), { width: W, height: t.high || H }); writeFileSync(at(`${name}-tile.png`), encodePNG(image)); }
    const out = root(`docs/gallery/${name}.webp`), r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', at(`${name}-tile.png`), ...(t.wide ? ['-vf', `scale=${t.wide}:-1:flags=lanczos`] : []), '-c:v', 'libwebp', '-q:v', '84', out], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr || 'ffmpeg was not found.');
    console.log(`docs/gallery/${name}.webp, ${statSync(out).size >> 10} KB`);
  }
} finally { await flat.close(); await deep.close(); rmSync(dir, { recursive: true, force: true }); }
