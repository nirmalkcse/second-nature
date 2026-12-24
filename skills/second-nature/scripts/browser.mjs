/**
 * second-nature · browser.mjs
 *
 * Runs a page in a Chromium-family browser already on this machine and measures it: what is really
 * drawn, not what the code says. Used by distinct.mjs and proof.mjs. Nothing is downloaded.
 *
 *   findBrowser()                        → { path, name } or null
 *   await measure('page.html')           → { target, views: [{ name, width, height, facts }], page }
 *   await measure('http://localhost:3000/', { shots: 'dir', screens: 4 })   also writes PNGs, screen by screen
 *
 * The page is served through a small local proxy, so a folder of files, a dev server and a live site
 * all work the same way. Forms are never submitted and nothing on the page is clicked.
 */
import { createServer } from 'node:http';
import { existsSync, statSync, readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import zlib from 'node:zlib'; // the whole module: crc32 is missing before Node 20.15, and a named import of it would not load there
import { spawn, execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, relative, dirname, basename, extname, delimiter, sep } from 'node:path';
import { filesOf } from './eye/cache.mjs';
import { probe } from './probe.mjs';

function candidates() {
  const env = process.env;
  const list = [];
  if (process.platform === 'win32') {
    for (const r of [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean)) {
      list.push(['Chrome', join(r, 'Google', 'Chrome', 'Application', 'chrome.exe')]);
      list.push(['Edge', join(r, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]);
      list.push(['Chromium', join(r, 'Chromium', 'Application', 'chrome.exe')]);
      list.push(['Brave', join(r, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe')]);
    }
  } else if (process.platform === 'darwin') {
    for (const base of ['/Applications', join(env.HOME || '', 'Applications')]) {
      list.push(['Chrome', join(base, 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome')]);
      list.push(['Edge', join(base, 'Microsoft Edge.app', 'Contents', 'MacOS', 'Microsoft Edge')]);
      list.push(['Chromium', join(base, 'Chromium.app', 'Contents', 'MacOS', 'Chromium')]);
      list.push(['Brave', join(base, 'Brave Browser.app', 'Contents', 'MacOS', 'Brave Browser')]);
    }
  }
  const names = [['Chrome', 'google-chrome'], ['Chrome', 'google-chrome-stable'], ['Chromium', 'chromium'], ['Chromium', 'chromium-browser'], ['Edge', 'microsoft-edge'], ['Edge', 'microsoft-edge-stable'], ['Brave', 'brave-browser']];
  for (const dir of (env.PATH || '').split(delimiter).filter(Boolean)) for (const [name, bin] of names) list.push([name, join(dir, bin)]);
  return list;
}

/** Where a browser is looked for, in order. */
export const browserSearchPaths = () => candidates().map(([, p]) => p);

/** The first installed Chromium-family browser, or null. SN_BROWSER or CHROME_PATH wins when set. */
export function findBrowser() {
  const explicit = process.env.SN_BROWSER || process.env.CHROME_PATH;
  if (explicit) return existsSync(explicit) ? { name: basename(explicit), path: explicit, from: 'SN_BROWSER' } : null;
  for (const [name, path] of candidates()) {
    try { if (existsSync(path) && statSync(path).isFile()) return { name, path, from: 'search' }; } catch { /* unreadable: skip */ }
  }
  return null;
}

const TYPES = { '.html': 'text/html', '.htm': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json' };
export const VIEWS = Object.freeze([{ name: 'desk', width: 1440, height: 900 }, { name: 'phone', width: 390, height: 844 }]);
const FLAGS = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--mute-audio', '--disable-background-networking'];

const harness = (path, views) => `<!doctype html><html><head><meta charset="utf-8"><title>measuring</title><style>body{margin:0}iframe{border:0;display:block;background:#fff}</style></head><body><script>
const fault=(m)=>fetch('/__sn/done',{method:'POST',body:JSON.stringify([{width:0,error:String(m)}])});addEventListener('error',(e)=>fault(e.message+' '+e.lineno+':'+e.colno));addEventListener('unhandledrejection',(e)=>fault(e.reason));
</script><script>
const probe=${probe.toString()};
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
(async()=>{const out=[];let page='';
for(const v of ${JSON.stringify(views)}){const f=document.createElement('iframe');f.width=v.width;f.height=v.height;f.sandbox='allow-scripts allow-same-origin';
const loaded=new Promise(r=>{f.onload=r;setTimeout(r,15000)});f.src=${JSON.stringify(path)};document.body.append(f);await loaded;
try{await Promise.race([f.contentDocument.fonts.ready,wait(4000)])}catch{}await wait(1400);
let shift=0,busy=0;try{const W=f.contentWindow;const P=W.PerformanceObserver;const see=(type,fn)=>{try{new P(l=>l.getEntries().forEach(fn)).observe({type,buffered:true})}catch{}};see('layout-shift',e=>{if(!e.hadRecentInput)shift+=e.value});see('longtask',e=>{busy+=Math.max(0,e.duration-50)});await wait(120)}catch{}
try{out.push({...v,facts:{...probe(f.contentWindow),shift:Math.round(shift*1000)/1000,busy:Math.round(busy)}})}catch(e){out.push({...v,error:String(e&&e.stack||e)})}f.remove()}
await fetch('/__sn/done',{method:'POST',body:JSON.stringify(out)});document.title='done'})();
</script>`;
const frame = (path, w, h, y) => `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff}iframe{border:0;display:block}</style><iframe sandbox="allow-scripts allow-same-origin" width="${w}" height="${h}" src="${path.replace(/"/g, '%22')}"${y ? ` onload="this.contentWindow.scrollTo({top:${y},behavior:'instant'})"` : ''}></iframe>`;

/** Headless windows cannot be narrower than this, so a phone is a frame inside a wider window, cropped afterwards. */
export const NARROWEST = 500;

/** Cut a PNG screenshot down to its first `width` pixels, in place. Browser screenshots are 8-bit RGB or RGBA, never interlaced; anything else is left as it is. */
export function cropPNG(file, width) {
  const b = readFileSync(file), full = b.readUInt32BE(16), height = b.readUInt32BE(20), bpp = { 2: 3, 6: 4 }[b[25]];
  if (full <= width || !bpp || b[24] !== 8 || b[28] || !zlib.crc32) return false;
  const { inflateSync, deflateSync, crc32 } = zlib;
  const data = []; for (let p = 8; p < b.length;) { const n = b.readUInt32BE(p); if (b.toString('latin1', p + 4, p + 8) === 'IDAT') data.push(b.subarray(p + 8, p + 8 + n)); p += n + 12; }
  const raw = inflateSync(Buffer.concat(data)), line = full * bpp, keep = width * bpp, out = Buffer.alloc((keep + 1) * height); let above = Buffer.alloc(line);
  for (let y = 0; y < height; y++) {
    const kind = raw[y * (line + 1)], row = raw.subarray(y * (line + 1) + 1, (y + 1) * (line + 1));
    for (let i = 0; i < keep; i++) { // a pixel depends only on those to its left and above, so the rest can be skipped
      const a = i >= bpp ? row[i - bpp] : 0, u = above[i], c = i >= bpp ? above[i - bpp] : 0;
      let add = 0; if (kind === 1) add = a; else if (kind === 2) add = u; else if (kind === 3) add = (a + u) >> 1;
      else if (kind === 4) { const p = a + u - c, x = Math.abs(p - a), v = Math.abs(p - u), w = Math.abs(p - c); add = x <= v && x <= w ? a : v <= w ? u : c; }
      row[i] = (row[i] + add) & 255;
    }
    row.copy(out, y * (keep + 1) + 1, 0, keep); above = row;
  }
  const chunk = (type, body) => { const t = Buffer.concat([Buffer.from(type, 'latin1'), body]), o = Buffer.alloc(t.length + 8); o.writeUInt32BE(body.length); t.copy(o, 4); o.writeUInt32BE(crc32(t), t.length + 4); return o; };
  const head = Buffer.from(b.subarray(16, 29)); head.writeUInt32BE(width);
  writeFileSync(file, Buffer.concat([b.subarray(0, 8), chunk('IHDR', head), chunk('IDAT', deflateSync(out)), chunk('IEND', Buffer.alloc(0))]));
  return true;
}

const fail = (message, code) => Object.assign(new Error(message), { code });

/**
 * Serve a file's folder, or pass an http(s) address through, on a local port. `extra(req, res, path)` may answer first.
 * Returns { base, path, remote, close() }.
 */
/** The folder to serve a page from, and the files above the page's own folder that it names (../shared.css). Nothing else up there is handed out. */
function reach(file) {
  const dir = dirname(file), inside = (d, f) => f.startsWith(d.endsWith(sep) ? d : d + sep); let above;
  try { above = filesOf(file).list.filter((f) => !f.folder && !inside(dir, f.path)).map((f) => f.path); } catch { above = []; }
  let root = dir; for (const f of above) { let up = root; while (!inside(up, f) && dirname(up) !== up) up = dirname(up); if (inside(up, f)) root = up; } // never reached: another drive
  return { root, above: new Set(above) };
}

export async function serve(target, extra = async () => false) {
  const remote = /^https?:\/\//i.test(target);
  let origin = null, dir = null, path, root, above;
  if (remote) { const u = new URL(target); origin = u.origin; path = u.pathname + u.search + u.hash; } else {
    const hash = !existsSync(resolve(target)) && /#[^/\\]*$/.exec(target)?.[0], file = resolve(hash ? target.slice(0, -hash.length) : target); // page.html#settings
    if (!existsSync(file) || !statSync(file).isFile()) throw fail(`No such file: ${target}`, 'ENOTARGET');
    dir = dirname(file); ({ root, above } = reach(file)); path = `/${relative(root, file).split(sep).map(encodeURIComponent).join('/')}${hash || ''}`;
  }
  const server = createServer(async (req, res) => {
    try {
      if (await extra(req, res, path)) return;
      if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
      if (origin) {
        const r = await fetch(origin + req.url, { headers: { accept: req.headers.accept || '*/*', 'user-agent': req.headers['user-agent'] || '' }, redirect: 'follow' });
        return res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/octet-stream' }).end(Buffer.from(await r.arrayBuffer()));
      }
      const asked = `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`, may = (f) => (f.startsWith(dir.endsWith(sep) ? dir : dir + sep) || above.has(f)) && existsSync(f) && statSync(f).isFile();
      const file = [resolve(root, asked), resolve(dir, asked)].find(may); if (!file) return res.writeHead(404).end(); // the second: an address that starts with / means the page's own folder
      res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' }).end(readFileSync(file));
    } catch (e) { if (!res.headersSent) res.writeHead(502); res.end(String(e.message)); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${server.address().port}`, path, remote, close() { server.closeAllConnections?.(); server.close(); } };
}

/** Measure a file or an http(s) address at each view. With `heights` ({ desk: px, phone: px }) from an earlier measure, only takes the pictures. Rejects with code ENOBROWSER, ENOTARGET or EMEASURE. */
export async function measure(target, { views = VIEWS, shots = null, screens = 1, heights = null, timeoutMs = 60_000 } = {}) {
  const browser = findBrowser();
  if (!browser) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser.', 'ENOBROWSER');
  let finish; const done = new Promise((r) => { finish = r; });
  const { base, path, remote, close } = await serve(target, async (req, res, at) => {
    if (req.url === '/__sn/run') { res.writeHead(200, { 'content-type': 'text/html' }).end(harness(at, views)); return true; }
    if (req.url.startsWith('/__sn/frame')) { const q = new URL(req.url, 'http://x').searchParams; res.writeHead(200, { 'content-type': 'text/html' }).end(frame(at, Number(q.get('w')), Number(q.get('h')), Number(q.get('y')) || 0)); return true; }
    if (req.url === '/__sn/done') { let body = ''; for await (const c of req) body += c; res.end('ok'); finish(JSON.parse(body)); return true; }
    return false;
  });
  const profile = mkdtempSync(join(tmpdir(), 'sn-measure-'));
  let child; let timer;
  try {
    if (remote) { const r = await fetch(target).catch((e) => { throw fail(`Could not open ${target}: ${e.cause?.code || e.message}`, 'ENOTARGET'); }); if (!r.ok) throw fail(`${target} answered ${r.status}.`, 'ENOTARGET'); }
    let results = views.map((v) => ({ ...v, facts: { height: heights?.[v.name] } }));
    if (!heights) {
    child = spawn(browser.path, [...FLAGS, `--user-data-dir=${join(profile, 'run')}`, '--window-size=1500,1000', '--remote-debugging-port=0', `${base}/__sn/run`], { stdio: 'ignore', windowsHide: true });
    const gone = new Promise((_, no) => child.once('error', (e) => no(fail(`Could not start ${browser.name}: ${e.message}`, 'EMEASURE'))));
    const late = new Promise((_, no) => { timer = setTimeout(() => no(fail(`${browser.name} did not finish measuring in ${timeoutMs / 1000} s.`, 'EMEASURE')), timeoutMs); });
    results = await Promise.race([done, gone, late]);
    const bad = results.find((r) => r.error);
    if (bad) throw fail(`The page could not be measured at ${bad.width} px: ${bad.error}`, 'EMEASURE');
    }
    const files = {};
    if (shots) {
      mkdirSync(shots, { recursive: true });
      const jobs = views.flatMap((v) => {
        const tall = results.find((r) => r.name === v.name)?.facts?.height || v.height;
        const n = Math.max(1, Math.min(screens, Math.ceil(tall / v.height - 0.1)));
        return Array.from({ length: n }, (_, i) => ({ v, i, y: Math.min(i * v.height, Math.max(0, tall - v.height)), out: resolve(shots, `${v.name}${i ? `-${i + 1}` : ''}.png`) }));
      });
      const shoot = async ({ v, i, y, out }, budget = 6000) => {
        const args = [...FLAGS, `--user-data-dir=${join(profile, `${v.name}${i}`)}`, `--window-size=${Math.max(NARROWEST, v.width)},${v.height}`, `--virtual-time-budget=${budget}`, `--screenshot=${out}`, `${base}/__sn/frame?w=${v.width}&h=${v.height}&y=${y}`];
        await new Promise((r) => execFile(browser.path, args, { timeout: 45_000, windowsHide: true }, () => r()));
        if (existsSync(out)) { cropPNG(out, v.width); files[basename(out, '.png')] = out; }
      };
      const all = [...jobs]; while (jobs.length) await Promise.all(jobs.splice(0, 6).map((j) => shoot(j)));
      for (const j of all) if (!existsSync(j.out)) await shoot(j, 1500); // a heavy page can run out of time when six are photographed at once
    }
    return { target, browser: browser.name, views: results, shots: files };
  } finally {
    clearTimeout(timer);
    child?.kill();
    close();
    for (let i = 0; i < 5; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  }
}
