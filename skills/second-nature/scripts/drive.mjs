/**
 * second-nature · drive.mjs
 *
 * Opens a page in the browser on this machine and works it like a person: real presses, real keys, any width, any setting.
 * Used by try.mjs. Chrome's protocol goes over a pipe, so nothing is installed and no port is opened.
 *
 *   await browse('page.html', async (b) => {
 *     const p = await b.tab({ width: 390, height: 844, phone: true });
 *     await p.load(); await p.press(x, y); await p.key('Tab'); await p.type('hello'); const png = await p.shot();
 *   });
 *
 * What a page sends elsewhere while it is worked: reading is let through, anything that could change something (POST, PUT, PATCH, DELETE to
 * another address) is stopped and written down. `cut(true)` makes every request fail. `server({ status, wait })` plays the server for whatever
 * would change something: nothing leaves, and the page gets that answer after so many milliseconds, or with `never` none at all. `others(true)`
 * leaves every other address without an answer, `leave()` goes to an empty page and comes Back.
 *
 * Exports: browse, contact, KEYS.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findBrowser, serve } from './browser.mjs';

const fail = (message, code) => Object.assign(new Error(message), { code }), sleep = (ms) => new Promise((r) => { setTimeout(r, ms); }),
  limit = (ms) => new Promise((r) => { setTimeout(r, ms).unref(); }); // the most that is waited: it does not keep the program running once the rest is done
/** What a page is told when nobody has asked for anything else. Said every time: left unsaid, the browser passes on this machine's own settings, and a
 * page is then tried in the dark, or standing still, without anybody knowing. Windows servers have animations switched off. */
const USUAL = { 'prefers-reduced-motion': 'no-preference', 'prefers-color-scheme': 'light', 'prefers-contrast': 'no-preference' };
export const KEYS = Object.freeze({ Tab: [9, ''], Enter: [13, '\r'], Escape: [27, ''], Space: [32, ' '], ArrowRight: [39, ''], ArrowLeft: [37, ''], ArrowDown: [40, ''], ArrowUp: [38, ''] });

function connect(child) {
  const out = child.stdio[3], inn = child.stdio[4]; let id = 0, rest = ''; const waiting = new Map(), ears = new Map(); inn.setEncoding('utf8');
  inn.on('data', (d) => { rest += d; for (let i; (i = rest.indexOf('\0')) >= 0;) { const m = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w?.no(new Error(m.error.message)); else w?.yes(m.result); } else ears.get(`${m.sessionId}|${m.method}`)?.(m.params); } });
  const end = () => { for (const w of waiting.values()) w.no(new Error('The browser closed.')); waiting.clear(); }; child.on('exit', end); child.on('error', end); out.on('error', () => {});
  return { send: (method, params = {}, sessionId) => new Promise((yes, no) => { waiting.set(++id, { yes, no }); out.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`); }), on: (session, e, fn) => ears.set(`${session}|${e}`, fn) };
}

/** Opens a browser on `target` for as long as `use` runs. inject: source text that runs in the page before its own scripts. */
export async function browse(target, use, { inject = '', timeoutMs = 180_000 } = {}) {
  const browser = findBrowser(); if (!browser) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser.', 'ENOBROWSER');
  const { base, path, close } = await serve(target), profile = mkdtempSync(join(tmpdir(), 'sn-drive-')); let ended = false;
  const child = spawn(browser.path, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars', '--disable-background-networking', '--disable-features=BackForwardCache', '--disable-gpu', `--user-data-dir=${profile}`, ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const late = setTimeout(() => { ended = true; child.kill(); }, timeoutMs);
  try {
    const cdp = connect(child);
    const tab = async ({ width = 1280, height = 900, phone = false, media = {} } = {}) => {
      const { browserContextId } = await cdp.send('Target.createBrowserContext'), { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true, browserContextId }), { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
      const s = (m, p) => cdp.send(m, p, sessionId), on = (e, f) => cdp.on(sessionId, e, f), log = { errors: [], requests: [], stopped: [], missing: [], downloads: 0, dialogs: [], moved: [], writes: [], hosts: new Set() }; let offline = false, plays = null, mute = false, pace = Infinity, loadedOnce = null, going = false;
      const run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
      const size = (w, h = height, touch = phone) => s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: touch });
      const settings = (features) => s('Emulation.setEmulatedMedia', { features: Object.entries({ ...USUAL, ...features }).map(([name, value]) => ({ name, value })) });
      await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable'); await s('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {}); await size(width); await settings(media); if (phone) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
      if (inject) await s('Page.addScriptToEvaluateOnNewDocument', { source: inject });
      on('Runtime.exceptionThrown', (p) => log.errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)));
      on('Page.javascriptDialogOpening', (p) => { log.dialogs.push(p.message); s('Page.handleJavaScriptDialog', { accept: p.type !== 'beforeunload' ? true : true }).catch(() => {}); });
      on('Page.loadEventFired', () => loadedOnce?.()); on('Network.responseReceived', (p) => { if (!plays && p.response.status >= 400 && !/favicon\.ico$/.test(p.response.url)) log.missing.push(p.response.url.replace(base, '')); });
      on('Page.downloadWillBegin', () => { log.downloads++; });
      await s('Page.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
      await s('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
      on('Fetch.requestPaused', ({ requestId, request, resourceType, frameId }) => {
        const own = request.url.startsWith(base) || /^(data|blob|about):/.test(request.url), nav = resourceType === 'Document', answer = (m, p = {}) => s(m, { requestId, ...p }).catch(() => {});
        if (nav && !going) { log.moved.push(request.url.startsWith(base) ? request.url.slice(base.length) : request.url); return answer('Fetch.failRequest', { errorReason: 'Aborted' }); } // a press that leaves the page: written down, not followed
        if (!nav && ['XHR', 'Fetch', 'EventSource', 'Ping'].includes(resourceType)) log.requests.push(`${request.method} ${request.url.replace(base, '')}`);
        const writes = !nav && !['GET', 'HEAD', 'OPTIONS'].includes(request.method); if (writes) log.writes.push({ to: `${request.method} ${request.url.replace(base, '')}`, key: Object.entries(request.headers).find(([k]) => /^idempotency-key$/i.test(k))?.[1] || null });
        if (!own && !nav && !writes && /^https?:/.test(request.url)) { log.hosts.add(new URL(request.url).host); if (mute) return undefined; }
        if (offline && !nav) return answer('Fetch.failRequest', { errorReason: 'InternetDisconnected' });
        if (plays && (writes || (request.method === 'OPTIONS' && !own))) { const { status = 200, wait = 0 } = plays, full = writes ? status : 204; if (plays.never && writes) return undefined; setTimeout(() => answer('Fetch.fulfillRequest', { responseCode: full, responseHeaders: [['content-type', 'application/json'], ['access-control-allow-origin', '*'], ['access-control-allow-headers', '*'], ['access-control-allow-methods', '*']].map(([name, value]) => ({ name, value })), body: Buffer.from(full === 204 ? '' : JSON.stringify({ ok: full < 400, id: '1' })).toString('base64') }), wait); return undefined; }
        if (!own && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) { log.stopped.push(`${request.method} ${request.url}`); return answer('Fetch.failRequest', { errorReason: 'BlockedByClient' }); }
        return answer('Fetch.continueRequest');
      });
      const settle = async (most = 900) => run(`__sn.settle(${Math.min(most, pace)})`).catch(async () => { await sleep(150); });
      const load = async ({ fresh = true, patience = 15_000, fonts = 2500 } = {}) => {
        if (fresh) await s('Storage.clearDataForOrigin', { origin: base, storageTypes: 'all' }).catch(() => {}); going = true; const loaded = new Promise((r) => { loadedOnce = r; }), went = await s('Page.navigate', { url: base + path }); if (went.errorText) throw fail(`Could not open ${target}: ${went.errorText}`, 'ENOTARGET');
        await Promise.race([loaded, limit(patience)]); loadedOnce = null; await run('Promise.race([document.fonts.ready.then(()=>1),new Promise(r=>setTimeout(r,' + fonts + '))])').catch(() => {}); going = false; await settle(1500);
      };
      const leave = async () => {
        going = true; const { currentIndex, entries } = await s('Page.getNavigationHistory'), back = entries[currentIndex].id; await s('Page.navigate', { url: 'about:blank' }); await sleep(150); const loaded = new Promise((r) => { loadedOnce = r; }); await s('Page.navigateToHistoryEntry', { entryId: back }); await Promise.race([loaded, limit(6000)]); loadedOnce = null; await sleep(60); going = false; await settle(1500);
      };
      const mouse = (type, x, y, more) => s('Input.dispatchMouseEvent', { type, x, y, ...more });
      return {
        s, run, log, size, settings, load, leave, settle, base, path, pace: (ms) => { pace = ms; }, others: async (v) => { mute = v; await s('Network.setCacheDisabled', { cacheDisabled: v }); },
        hover: (x, y) => mouse('mouseMoved', x, y),
        press: async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y, { button: 'left', buttons: 1, clickCount: 1 }); await mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 }); },
        key: async (name, modifiers = 0) => { const [code, text] = KEYS[name], what = { key: name === 'Space' ? ' ' : name, code: name, windowsVirtualKeyCode: code, modifiers }; await s('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...what, ...(text ? { text } : {}) }); await s('Input.dispatchKeyEvent', { type: 'keyUp', ...what }); },
        type: (text) => s('Input.insertText', { text }),
        cut: (v) => { offline = v; }, server: (v) => { plays = v; },
        shot: async (clip = null, format = 'png') => Buffer.from((await s('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality: 78 } : {}), ...(clip ? { clip: { ...clip, scale: 1 } } : {}) })).data, 'base64'),
        write: async (html) => { const { frameTree } = await s('Page.getFrameTree'); await s('Page.setDocumentContent', { frameId: frameTree.frame.id, html }); await sleep(250); },
        shut: () => cdp.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {}),
      };
    };
    return await use({ tab, name: browser.name, base });
  } catch (e) { throw ended ? fail(`It did not finish in ${timeoutMs / 1000} s.`, 'EMEASURE') : e.code ? e : fail(`The page could not be worked: ${e.message}`, 'EMEASURE'); } finally {
    clearTimeout(late); child.kill(); close(); for (let i = 0; i < 6; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); } }
  }
}

/** The first screens of several files side by side in one PNG, lettered, to choose from by looking. */
export async function contact(files, { phone = false, out, labels = [] } = {}) {
  const W = phone ? 390 : 1280, H = phone ? 844 : 900, cell = phone ? 390 : 640, tall = Math.round((cell * H) / W), shots = [];
  for (const f of files) shots.push(await browse(f, async (b) => { const p = await b.tab({ width: W, height: H, phone }); await p.load(); return (await p.shot(null, 'jpeg')).toString('base64'); }, { inject: 'window.__sn={settle:(m)=>new Promise((r)=>setTimeout(r,Math.min(m,900)))}' }));
  const cols = phone ? Math.min(4, files.length) : Math.min(2, files.length), wide = cols * (cell + 24) + 24, esc = (t) => String(t).replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x]);
  return browse(files[0], async (b) => { const t = await b.tab({ width: wide, height: 900 }); await t.write(`<!doctype html><style>body{margin:24px 0 24px 24px;font:20px/1.3 system-ui;background:#fff;color:#1c1c1c;display:grid;grid-template-columns:repeat(${cols},${cell}px);gap:24px}figure{margin:0}img{width:${cell}px;height:${tall}px;display:block;outline:1px solid #bbb}figcaption{padding-top:8px}</style>${shots.map((s, i) => `<figure><img src="data:image/jpeg;base64,${s}"><figcaption>${'ABCD'[i]} ${esc(labels[i] || '')}</figcaption></figure>`).join('')}`); const h = await t.run('Math.ceil(document.documentElement.scrollHeight)'); await t.size(wide, h, false); writeFileSync(out, await t.shot({ x: 0, y: 0, width: wide, height: h })); return out; });
}
