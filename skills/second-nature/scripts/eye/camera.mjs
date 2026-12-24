/**
 * second-nature · eye/camera.mjs
 *
 * Takes the pictures that eye.mjs measures: a page, a poster in HTML, an SVG, a PNG, JPEG, WebP or AVIF,
 * a file or an address. One browser stays open for as many pictures as are asked for.
 *
 *   const cam = await camera()
 *   await cam.take(target, { width, height, scale, full, screen, media, only, dark })
 *       → { target, width, height, scale, image, bare, texts, pictures, stops, live }
 *   await cam.close()
 *
 * image    what is seen                                                (raster.mjs image)
 * bare     the same with the words taken out, to measure what they sit on; null for a picture file
 * texts    lines of live text: { x, y, w, h, size, weight, family, ink: [r, g, b, a], text, block, role }
 * pictures images, drawings, canvases, video: { x, y, w, h, kind, alt }
 * stops    what the maker marked with data-stop="1" (2, 3): { "1": { x, y, w, h, says } }
 * live     false for a picture file, where there is nothing to read but pixels
 *
 * media 'print' draws the page as it prints, without its screen toolbar; only '#poster' keeps one element.
 * A page that follows the reader's theme is seen in light, whatever this computer is set to; dark: true shows the other.
 * alter is a script to run in the page first, to see a change without making it.
 * Boxes are in CSS pixels of the picture; multiply by scale for its pixels. Movement is asked to rest first
 * (prefers-reduced-motion), so what is measured is the settled design. PNG files need no browser at all.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { findBrowser, serve } from '../browser.mjs';
import { decodePNG, fit } from './raster.mjs';

const fail = (message, code) => Object.assign(new Error(message), { code });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const PICTURES = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg']);
/** Measuring needs no more pixels than this along the long side. */
const LONG = 2400;

/** Runs in the page: every drawn line of text, every picture, and the marked stops. Self-contained, because its source is sent. */
function collect() {
  const X = scrollX, Y = scrollY, seen = new Map(), memo = new Map(), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); pen.canvas.width = pen.canvas.height = 1;
  const bytes = (css) => { if (!memo.has(css)) { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#000'; pen.fillStyle = css; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; memo.set(css, [d[0], d[1], d[2], d[3] / 255]); } return memo.get(css); }; // any CSS colour → [r, g, b, a]
  const veil = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const shown = (el) => {
    if (seen.has(el)) return seen.get(el);
    const cs = getComputedStyle(el); let ok = cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05;
    if (ok && (cs.clipPath === 'inset(50%)' || (cs.position === 'absolute' && /^rect\(0px,? 0px,? 0px,? 0px\)$|^rect\(1px/.test(cs.clip)))) ok = false;
    if (ok && el.parentElement) ok = shown(el.parentElement);
    seen.set(el, ok); return ok;
  };
  /** Words that lie under a bar which stays put are covered by it now and free a moment later: they are not in the picture. */
  const barred = (el, q) => { const x = q.x + q.width / 2, y = q.y + q.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false; const top = document.elementFromPoint(x, y); if (!top || top === el || el.contains(top) || top.contains(el)) return false; let solid = false; for (let n = top; n && n !== document.body; n = n.parentElement) { const k = getComputedStyle(n); if (bytes(k.backgroundColor)[3] > 0.9 || /^(img|video|canvas)$/i.test(n.tagName)) solid = true; if (/fixed|sticky/.test(k.position)) return solid && !n.contains(el); } return false; }; // a line without a ground of its own hides nothing: that is a pile
  const texts = [], walk = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
  let block = 0; const blocks = new Map();
  for (let n; (n = walk.nextNode()) && texts.length < 3000;) {
    const el = n.parentElement; if (!el || !n.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|OPTION)$/i.test(el.tagName) || !shown(el)) continue;
    const cs = getComputedStyle(el), r = document.createRange(); r.selectNodeContents(n);
    const svg = el.ownerSVGElement, m = svg && el.getScreenCTM && el.getScreenCTM(), grow = m ? Math.hypot(m.c, m.d) : 1, lines = [];
    for (const q of r.getClientRects()) { // the fragments of one line are joined
      if (q.width < 1 || q.height < 1 || barred(el, q)) continue; const was = lines.at(-1);
      if (was && Math.abs(was.y - q.y) < q.height * 0.4) { const right = Math.max(was.x + was.w, q.right); was.x = Math.min(was.x, q.x); was.w = right - was.x; } else lines.push({ x: q.x, y: q.y, w: q.width, h: q.height });
    }
    const home = el.closest('h1,h2,h3,h4,h5,h6,p,li,dt,dd,button,a,figcaption,td,th,label,blockquote,text') || el;
    if (!blocks.has(home)) blocks.set(home, ++block);
    const raw = bytes(svg ? cs.fill : (cs.webkitTextFillColor || cs.color)), ink = [raw[0], raw[1], raw[2], Math.round(raw[3] * veil(el) * 1000) / 1000];
    const words = n.data.replace(/\s+/g, ' ').trim(), control = !!el.closest('button,a,[role=button],input,select,label,nav');
    for (const [i, l] of lines.entries()) texts.push({ x: l.x + X, y: l.y + Y, w: l.w, h: l.h, size: parseFloat(cs.fontSize) * grow, weight: Number(cs.fontWeight) || 400, family: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), ink, off: !!el.closest('[disabled],[aria-disabled=true],[aria-hidden=true]') || !!el.closest('label')?.control?.disabled, leading: parseFloat(cs.lineHeight) || 0, caps: cs.textTransform === 'uppercase' || (/[A-Z]/.test(words) && !/[a-z]/.test(words)), block: blocks.get(home), line: i, lines: lines.length, chars: Math.round(words.length / lines.length), text: lines.length === 1 ? words.slice(0, 120) : words.slice(Math.floor((i * words.length) / lines.length), Math.floor(((i + 1) * words.length) / lines.length)).slice(0, 80), role: /^H[1-6]$/.test(home.tagName) ? home.tagName.toLowerCase() : control ? 'control' : 'text' });
  }
  const pictures = [];
  for (const el of document.querySelectorAll('img,svg,canvas,video,picture > img')) {
    if (pictures.length >= 400 || !shown(el) || (el.tagName === 'svg' && el.parentElement?.closest('svg'))) continue;
    const q = el.getBoundingClientRect(); if (q.width < 4 || q.height < 4) continue;
    pictures.push({ x: q.x + X, y: q.y + Y, w: q.width, h: q.height, kind: el.tagName.toLowerCase(), alt: (el.getAttribute('alt') || el.getAttribute('aria-label') || '').slice(0, 80), stretched: el.naturalWidth && getComputedStyle(el).objectFit === 'fill' ? Math.abs((q.width / q.height) / (el.naturalWidth / el.naturalHeight) - 1) : 0 });
  }
  const stops = {};
  for (const el of document.querySelectorAll('[data-stop]')) { const q = el.getBoundingClientRect(); if (q.width) stops[el.dataset.stop] = { x: q.x + X, y: q.y + Y, w: q.width, h: q.height, says: (el.innerText || el.getAttribute('aria-label') || el.querySelector?.(':scope > title')?.textContent || el.textContent || el.getAttribute('alt') || 'the drawing').replace(/\s+/g, ' ').trim().slice(0, 60) }; }
  return { texts, pictures, stops, page: { width: document.documentElement.scrollWidth, height: Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0) } };
}

/** Takes the words out and leaves everything they sit on. */
const WORDLESS = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important;transition:none!important}svg text,svg tspan{fill:transparent!important;stroke:transparent!important}';
const REST = '*,*::before,*::after{transition:none!important;animation-play-state:paused!important;caret-color:transparent!important}';

function connect(child) {
  const out = child.stdio[3], inn = child.stdio[4]; let id = 0, rest = ''; const waiting = new Map(), ears = new Map();
  inn.setEncoding('utf8');
  inn.on('data', (d) => {
    rest += d;
    for (let i; (i = rest.indexOf('\0')) >= 0;) {
      const m = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1);
      if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w?.no(new Error(m.error.message)); else w?.yes(m.result); } else ears.get(`${m.sessionId}|${m.method}`)?.(m.params);
    }
  });
  const end = () => { for (const w of waiting.values()) w.no(fail('The browser closed while the picture was being taken.', 'EMEASURE')); waiting.clear(); };
  child.on('exit', end); child.on('error', end); out.on('error', () => {});
  return { send: (method, params = {}, sessionId) => new Promise((yes, no) => { waiting.set(++id, { yes, no }); out.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`); }), on: (session, e, fn) => ears.set(`${session}|${e}`, fn) };
}

const wrap = (src) => `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}img{display:block}</style><img src="${src.replace(/"/g, '%22')}">`;

export async function camera({ gpu = false, timeoutMs = 45_000 } = {}) {
  let child = null, cdp = null, profile = null;
  const start = async () => {
    if (cdp) return;
    const browser = findBrowser(); if (!browser) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser. PNG files can be measured without one.', 'ENOBROWSER');
    profile = mkdtempSync(join(tmpdir(), 'sn-eye-'));
    child = spawn(browser.path, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars', '--disable-background-networking', '--force-color-profile=srgb', ...(gpu ? ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] : []), `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
    cdp = connect(child);
  };

  const take = async (target, { width = 1440, height = 900, scale = 1, full = false, screen = 0, phone = width < 600, wait = 700, media = null, only = null, alter = null, dark = false } = {}) => {
    const remote = /^https?:\/\//i.test(target), kind = remote ? '' : extname(target).toLowerCase(), picture = PICTURES.has(kind);
    if (!remote && (!existsSync(target) || !statSync(target).isFile())) throw fail(`No such file: ${target}`, 'ENOTARGET');
    if (kind === '.pdf') throw fail('A PDF is read, not photographed: use pdf.mjs for its facts, and export its pages as PNG to look at them.', 'ENOTARGET');
    if (kind === '.png') { const image = fit(decodePNG(readFileSync(target)), LONG); return { target, width: image.width, height: image.height, scale: 1, image, bare: null, texts: [], pictures: [], stops: {}, live: false }; }
    await start();
    const { base, path, close } = await serve(target, async (req, res, at) => { if (req.url !== '/__sn/picture') return false; res.writeHead(200, { 'content-type': 'text/html' }).end(wrap(at)); return true; });
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true }), { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => cdp.send(m, p, sessionId), run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw fail(`The page could not be read: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`, 'EMEASURE'); return r.result.value; };
    const size = (w, h, k) => s('Emulation.setDeviceMetricsOverride', { width: Math.round(w), height: Math.round(h), deviceScaleFactor: k, mobile: phone && !picture });
    let timer; const late = new Promise((_, no) => { timer = setTimeout(() => no(fail(`${target} did not settle in ${timeoutMs / 1000} s.`, 'EMEASURE')), timeoutMs); });
    const work = (async () => {
      await s('Page.enable'); await size(width, height, scale); await s('Emulation.setEmulatedMedia', { ...(media ? { media } : {}), features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
      const loaded = new Promise((r) => cdp.on(sessionId, 'Page.loadEventFired', r)), went = await s('Page.navigate', { url: base + (picture ? '/__sn/picture' : path) });
      if (went.errorText) throw fail(`Could not open ${target}: ${went.errorText}`, 'ENOTARGET');
      let most; await Promise.race([loaded, new Promise((r) => { most = setTimeout(r, 15_000); })]); clearTimeout(most); await run('Promise.race([document.fonts.ready.then(()=>1),new Promise((r)=>setTimeout(r,4000))])');
      const shoot = async (w, h, y = 0, x = 0) => decodePNG(Buffer.from((await s('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { x, y, width: w, height: h, scale: 1 } })).data, 'base64'));
      if (picture) {
        const [w, h] = await run('(()=>{const i=document.images[0];return[i.naturalWidth||i.width,i.naturalHeight||i.height]})()'); if (!w || !h) throw fail(`${target} is not a picture this browser can open.`, 'ENOTARGET');
        const k = kind === '.svg' ? Math.min(LONG, Math.max(1200, Math.max(w, h))) / Math.max(w, h) : Math.min(1, LONG / Math.max(w, h)); // a drawing has no size of its own
        await s('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
        if (k !== 1) await run(`(()=>{const i=document.images[0];i.style.width='${w * k}px';i.style.height='${h * k}px'})()`);
        await size(w * k, h * k, 1); await sleep(120); const image = await shoot(Math.round(w * k), Math.round(h * k));
        return { target, width: image.width, height: image.height, scale: 1, image, bare: null, texts: [], pictures: [], stops: {}, live: false };
      }
      await sleep(wait);
      if (alter) { await run(alter); await sleep(200); } // a change to try before the picture is taken
      let tall = height, cut = null;
      if (only) { // one element, wherever it is on the page
        cut = await run(`(()=>{const e=document.querySelector(${JSON.stringify(only)});if(!e)return null;const h=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);return{h}})()`); if (!cut) throw fail(`Nothing on the page matches ${only}.`, 'ENOTARGET');
        await size(width, Math.min(12_000, Math.max(height, cut.h)), scale); await sleep(250);
        const place = `(()=>{const r=document.querySelector(${JSON.stringify(only)}).getBoundingClientRect();return{x:Math.round(r.x+scrollX),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height)}})()`; cut = await run(place);
        if (cut.x + cut.w > width || cut.y + cut.h > Math.max(height, 0)) { await size(Math.max(width, cut.x + cut.w), Math.min(16_000, Math.max(height, cut.y + cut.h)), scale); await sleep(250); cut = await run(place); }
        if (cut.w < 8 || cut.h < 8) throw fail(`${only} is on the page but has no size.`, 'ENOTARGET');
      } else if (full) { const p = await run('({h:Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0)})'); tall = Math.max(height, Math.min(p.h, 12_000)); if (tall !== height) { await size(width, tall, scale); await sleep(250); } } else if (screen) { await run(`scrollTo({top:${screen * height},behavior:'instant'})`); await sleep(350); }
      await run(`(()=>{const e=document.createElement('style');e.textContent=${JSON.stringify(REST)};document.head.append(e)})()`);
      const found = await run(`(${collect})()`), y = cut ? cut.y : await run('Math.round(scrollY)'), x = cut ? cut.x : 0, w = cut ? cut.w : width; if (cut) tall = cut.h;
      const image = await shoot(w, tall, y, x);
      await run(`(()=>{for(const e of document.querySelectorAll('*')){const c=getComputedStyle(e);if((c.webkitBackgroundClip||c.backgroundClip)==='text')e.style.setProperty('background','none','important')}const e=document.createElement('style');e.textContent=${JSON.stringify(WORDLESS)};document.head.append(e)})()`);
      await sleep(80); const bare = await shoot(w, tall, y, x), shift = (b) => ({ ...b, x: b.x - x, y: b.y - y }), inside = (b) => b.x < w && b.x + b.w > 0 && b.y < tall && b.y + b.h > 0;
      return { target, width: w, height: tall, scale, image, bare, texts: found.texts.map(shift).filter(inside), pictures: found.pictures.map(shift).filter(inside), stops: Object.fromEntries(Object.entries(found.stops).map(([k, b]) => [k, shift(b)])), live: true, page: found.page };
    })();
    try { return await Promise.race([work, late]); } finally { clearTimeout(timer); work.catch(() => {}); await cdp.send('Target.closeTarget', { targetId }).catch(() => {}); close(); }
  };

  const close = async () => {
    if (child && child.exitCode === null) { const gone = new Promise((r) => child.once('exit', r)); cdp.send('Browser.close').catch(() => {}); await Promise.race([gone, sleep(3000)]); child.kill(); }
    if (profile) for (let i = 0; i < 8; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); } }
    child = cdp = profile = null;
  };
  return { take, close };
}
