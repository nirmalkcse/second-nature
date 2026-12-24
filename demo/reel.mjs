/**
 * The moving picture in the README: four demo pages, filmed one frame at a time.
 *
 *   node demo/reel.mjs [name…] [--out docs/gallery/motion.webp]      needs Chrome or Edge, and ffmpeg
 *
 * Each page is given a clock that only moves when a frame has been taken, so a slow computer makes the same film as a
 * fast one. It plays twice and stops.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser, serve } from '../skills/second-nature/scripts/browser.mjs';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url)), W = 1120, H = 630, FPS = 15, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const argv = process.argv.slice(2), o = argv.indexOf('--out'), out = o < 0 ? root('docs/gallery/motion.webp') : argv[o + 1], pick = argv.filter((a, i) => o < 0 || (i !== o && i !== o + 1));

/** page: seconds, a wait before the clock is taken over, and what happens at each moment t from 0 to 1. */
const SCENES = {
  moka: { seconds: 3.4, wait: 7000, at: 'const e=t<.12?0:t>.86?1:(t-.12)/.74,k=e*e*(3-2*e);scrollTo({top:k*(document.querySelector("#parts").getBoundingClientRect().top+scrollY),behavior:"instant"})' },
  heron: { seconds: 3.2, wait: 5000, at: 'if(!window.__hit&&t>.22){window.__hit=1;document.querySelector("#strike").click()}' },
  line: { seconds: 2.4, wait: 5000 },
  letter: { seconds: 3.6, wait: 6000, at: '__at(2.12+t*1.3)' }, // the last van for Cork becomes the night mail
};
const CLOCK = `(()=>{let now=performance.now();const day=Date.now()-now,queue=new Map();let id=1e6;performance.now=()=>now;Date.now=()=>day+now;window.requestAnimationFrame=(f)=>{queue.set(++id,f);return id};window.cancelAnimationFrame=(i)=>{queue.delete(i)};const real=(f)=>new Promise((r)=>{const c=new MessageChannel();c.port1.onmessage=()=>{f();r()};c.port2.postMessage(0)});window.__tick=async(ms)=>{now+=ms;const due=[...queue.values()];queue.clear();await real(()=>{for(const f of due)try{f(now)}catch(e){console.warn(e.message)}});return due.length}})()`;

function connect(child) { // JSON messages over two pipes, ended by a zero byte
  let id = 0, rest = Buffer.alloc(0); const waiting = new Map(), heard = new Map();
  child.stdio[4].on('data', (d) => { rest = Buffer.concat([rest, d]); for (let n; (n = rest.indexOf(0)) >= 0; rest = rest.subarray(n + 1)) { const m = JSON.parse(rest.subarray(0, n)); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } else heard.get(m.method)?.(m.params); } });
  return { on: (m, f) => heard.set(m, f), send: (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); child.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId })}\0`); }) };
}

const browser = findBrowser(); if (!browser) { console.error('No Chrome or Edge was found.'); process.exit(3); }
const dir = mkdtempSync(join(tmpdir(), 'reel-')), child = spawn(browser.path, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), `--user-data-dir=${join(dir, 'profile')}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] }), cdp = connect(child);
let n = 0;
try {
  for (const [name, scene] of Object.entries(SCENES)) {
    if (pick.length && !pick.includes(name)) continue;
    const { base, path, close } = await serve(root(`demo/${name}.html`)), { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true }), { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true }), s = (m, p) => cdp.send(m, p, sessionId);
    const run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); return r.result.value; };
    await s('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); await s('Page.navigate', { url: base + path }); await sleep(scene.wait); await run(CLOCK); await sleep(120);
    const frames = Math.round(scene.seconds * FPS), from = n;
    for (let i = 0; i < frames; i++) {
      if (scene.at) await run(`(()=>{const t=${i / (frames - 1)};${scene.at}})()`);
      for (let k = 0; k < 4; k++) await run(`__tick(${1000 / FPS / 4})`); // four small steps, as the page would take them at 60
      await sleep(24); writeFileSync(join(dir, `f${String(n++).padStart(4, '0')}.png`), Buffer.from((await s('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    }
    await cdp.send('Target.closeTarget', { targetId }); close(); console.log(`${name}: ${n - from} frames`);
  }
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', `${FPS}`, '-i', join(dir, 'f%04d.png'), '-vf', 'scale=800:-1:flags=lanczos', '-c:v', 'libwebp_anim', '-q:v', '50', '-loop', '2', out], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr || 'ffmpeg was not found.');
  console.log(`${out}, ${n} frames, ${statSync(out).size >> 10} KB`);
} finally { child.kill(); await sleep(400); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
