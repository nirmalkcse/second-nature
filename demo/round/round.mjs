/**
 * One round thing, twelve kinds of design: the pages in this folder, photographed and joined.
 *
 *   node demo/round/round.mjs stills [name…]     docs/gallery/round/<name>.webp, and a square cut for the wall
 *   node demo/round/round.mjs film               docs/gallery/round.webp: a cut a second, and the circle never moves
 *   node demo/round/round.mjs bands              docs/gallery/bands/: the strip at the top of each document, cut from the stills
 *   node demo/round/round.mjs parts              docs/gallery/parts.webp: demo/parts, every element on one moulded frame
 *
 * Every page is 1600 by 800 with its circle at 800, 400 and 352 across. A page says when it is ready by setting
 * window.ready, and one that moves gives window.at(t), t from 0 to 1. Needs Chrome or Edge, and ffmpeg.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from '../../skills/second-nature/scripts/browser.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.css': 'text/css' };

/** The order of the film, with the title first and last. A number is how long it stays, in seconds. */
export const ORDER = [['fruit', 2], ['record', 1.2], ['eclipse', 1], ['soap', 1], ['app', 1.2], ['well', 1], ['map', 1.2], ['stamp', 1], ['daylight', 1], ['game', 1.4], ['camera', 1], ['banner', 1], ['cloth', 1], ['fruit', 2]];
/** Which picture stands at the head of which document. */
const BANDS = { tour: 'cloth', standard: 'camera', verified: 'eclipse', architecture: 'map', sources: 'well', contributing: 'soap', changelog: 'record', results: 'daylight', templates: 'stamp', twelve: 'game' };
const MOVES = new Set(['record', 'app', 'map', 'game']), FPS = 12.5;

/** Open the pages one after another and hand each to `use(name, { run, shoot })`. */
export async function open(names, use, { width = 1600, height = 800, patience = 90, draft = false } = {}) {
  const browser = findBrowser(); if (!browser) { console.error('No Chrome or Edge was found.'); process.exit(3); }
  const server = createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); try { if (p.includes('..')) throw new Error(p); const file = readFileSync(join(root, p)); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }).end(file); } catch { r.writeHead(404).end(); } });
  await new Promise((ok) => { server.listen(0, '127.0.0.1', ok); });
  const profile = mkdtempSync(join(tmpdir(), 'round-')), child = spawn(browser.path, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  let id = 0, rest = Buffer.alloc(0); const waiting = new Map();
  child.stdio[4].on('data', (d) => { rest = Buffer.concat([rest, d]); for (let n; (n = rest.indexOf(0)) >= 0; rest = rest.subarray(n + 1)) { const m = JSON.parse(rest.subarray(0, n)); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); } else if (m.method === 'Runtime.exceptionThrown') console.error(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); } });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); child.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId })}\0`); });
  try {
    for (const name of names) {
      const [short, w = width] = name.split('@'), page = short.includes('/') ? short : `round/${short}`, { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }), s = (m, p) => send(m, p, sessionId);
      const run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); return r.result.value; };
      await s('Runtime.enable'); await s('Emulation.setDeviceMetricsOverride', { width: +w, height, deviceScaleFactor: 1, mobile: false }); await s('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/demo/${page}.html${draft ? `?draft` : ''}` });
      for (let i = 0; !(await run('window.ready===true&&document.fonts.status==="loaded"')); i++) { if (i > patience * 5) throw new Error(`${name} was not ready in ${patience} s: ${await run('document.title')}`); await sleep(200); }
      await sleep(250);
      await use(name, { run, shoot: async () => Buffer.from((await s('Page.captureScreenshot', { format: 'png' })).data, 'base64') });
      await send('Target.closeTarget', { targetId });
    }
  } finally { child.kill(); server.close(); await sleep(400); rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

const encode = (input, out, more = [], q = 90) => { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...input, ...more, '-q:v', `${q}`, out], { encoding: 'utf8' }); if (r.status !== 0) throw new Error((r.stderr || 'ffmpeg was not found.').slice(0, 600)); console.log(`${out.slice(root.length).replaceAll('\\', '/')}, ${statSync(out).size >> 10} KB`); };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [what, ...pick] = process.argv.slice(2), folder = join(root, 'docs/gallery/round'), dir = mkdtempSync(join(tmpdir(), 'round-film-')), at = (f) => join(dir, f);
  const known = [...new Set(ORDER.map(([n]) => n))], odd = pick.find((n) => !known.includes(n)); mkdirSync(folder, { recursive: true });
  if (!['stills', 'film', 'bands', 'parts'].includes(what) || odd) { console.error(odd ? `There is no page called ${odd}. There are: ${known.join(', ')}.` : 'Say stills, film, bands or parts.'); process.exit(2); }
  try {
    if (what === 'stills') await open((pick.length ? pick : known).flatMap((n) => [n, ...(n === 'fruit' ? [] : [`${n}@800`])]), async (name, { shoot }) => {
      const [n, square] = name.split('@'); writeFileSync(at('a.png'), await shoot());
      if (n === 'fruit') encode(['-i', at('a.png')], join(root, 'docs/gallery/social.png'), ['-vf', 'scale=1280:-1:flags=lanczos']); // what GitHub shows when the page is shared; it takes PNG
      encode(['-i', at('a.png')], join(folder, `${n}${square ? '-square' : ''}.webp`), [...(square ? ['-vf', 'scale=560:-1:flags=lanczos'] : []), '-c:v', 'libwebp'], square ? 86 : 90);
    });
    else if (what === 'parts') await open(['parts/parts'], async (_, { shoot }) => { writeFileSync(at('p.png'), await shoot()); encode(['-i', at('p.png')], join(root, 'docs/gallery/parts.webp'), ['-c:v', 'libwebp'], 88); });
    else if (what === 'bands') { const to = join(root, 'docs/gallery/bands'); mkdirSync(to, { recursive: true }); for (const [name, from] of Object.entries(BANDS)) encode(['-i', join(folder, `${from}.webp`)], join(to, `${name}.webp`), ['-vf', 'crop=1600:400:0:200', '-c:v', 'libwebp'], 82); } else {
      const frames = {}; await open([...MOVES], async (n, { run, shoot }) => { const count = Math.round(ORDER.find(([m]) => m === n)[1] * FPS); frames[n] = []; for (let i = 0; i < count; i++) { await run(`at(${i / count})`); const f = at(`${n}-${i}.png`); writeFileSync(f, await shoot()); frames[n].push(f); } });
      for (const n of known) if (!frames[n]) { const f = at(`${n}.png`), r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(folder, `${n}.webp`), f], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr || 'ffmpeg was not found.'); frames[n] = [f]; }
      const put = (f) => `file '${f.replaceAll('\\', '/')}'`, list = ORDER.flatMap(([n, seconds]) => frames[n].map((f) => `${put(f)}\nduration ${(seconds / frames[n].length).toFixed(3)}`));
      writeFileSync(at('list.txt'), `${list.join('\n')}\n${put(frames.fruit[0])}\n`);
      encode(['-f', 'concat', '-safe', '0', '-i', at('list.txt')], join(root, 'docs/gallery/round.webp'), ['-fps_mode', 'vfr', '-pix_fmt', 'yuv420p', '-c:v', 'libwebp_anim', '-loop', '2', '-compression_level', '5'], 78);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
