/**
 * second-nature · host/stage.mjs
 *
 * Stands in for the host. Opens a panel in a real browser at a given size, with a given host's colours, classes, script objects and
 * computer settings in place before the panel's first line runs, and hands back pictures and facts.
 *
 *   const s = await stage(target)
 *   const page = await s.open(host, 'dark', { width, height, state })
 *   await page.size(w, h);  await page.run(expression);  await page.shoot();  await page.key('Tab');  await page.close()
 *   page.remote      addresses outside the panel's own folder that it asked for (none are answered)
 *   page.errors      script errors, in words
 *   await s.close()
 *
 * eye/camera.mjs takes the pictures elsewhere in this library. It cannot be told that the computer is dark or in forced colours, and
 * that is half of what a panel has to live with, so this small driver exists beside it. The network is shut: names do not resolve.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findBrowser, serve } from '../browser.mjs';
import { decodePNG } from '../eye/raster.mjs';

const fail = (message, code) => Object.assign(new Error(message), { code });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function connect(child) {
  const out = child.stdio[3], back = child.stdio[4], waiting = new Map(), ears = new Set(); let id = 0, rest = '';
  back.setEncoding('utf8');
  back.on('data', (d) => {
    rest += d;
    for (let i; (i = rest.indexOf('\0')) >= 0;) {
      const m = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1);
      if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w?.no(fail(m.error.message, 'EMEASURE')); else w?.yes(m.result); } else for (const e of ears) if (e.session === m.sessionId) e.hear(m.method, m.params);
    }
  });
  const end = () => { for (const w of waiting.values()) w.no(fail('The browser closed while the panel was being looked at.', 'EMEASURE')); waiting.clear(); };
  child.on('exit', end); child.on('error', end); out.on('error', () => {});
  return { ears, send: (method, params = {}, sessionId) => new Promise((yes, no) => { waiting.set(++id, { yes, no }); out.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`); }) };
}

/** Runs before the panel's own code: what this host would have put there. Self-contained, because its source is sent. */
function dress(theme) {
  /* A script object that answers anything with an empty answer, so a panel that asks its host for something does not stop there. */
  const mute = () => new Proxy(function () {}, { get: (_, k) => (k === 'then' || typeof k === 'symbol' ? undefined : mute()), apply: (_, __, args) => { const back = args.at(-1); if (typeof back === 'function') setTimeout(() => { try { back({}); } catch { /* it wanted more than an empty answer */ } }); return Promise.resolve({}); } });
  const give = (name, value) => { try { if (window[name] === undefined || name === 'chrome') Object.defineProperty(window, name, { value, configurable: true, writable: true }); } catch { /* the page got there first */ } };
  if (theme.kind === 'extension') { give('chrome', mute()); give('browser', mute()); }
  if (theme.kind === 'vscode') { let kept; give('acquireVsCodeApi', () => ({ postMessage() {}, getState: () => kept, setState: (v) => { kept = v; return v; } })); }
  if (theme.kind === 'google') give('google', mute());
  if (theme.kind === 'uxp') give('require', () => mute());
  if (theme.office) { const context = { officeTheme: theme.office, mailbox: undefined, document: mute() }; give('Office', { context, onReady: (fn) => { const info = { host: 'Excel', platform: 'PC' }; if (fn) setTimeout(() => fn(info)); return Promise.resolve(info); }, EventType: { OfficeThemeChanged: 'officeThemeChanged' }, initialize: null }); }
  if (theme.teams) { const c = { app: { theme: theme.teams, locale: 'en-gb' }, page: { frameContext: 'sidePanel' } }; give('microsoftTeams', { app: { initialize: () => Promise.resolve(), getContext: () => Promise.resolve(c), registerOnThemeChangeHandler() {}, notifySuccess() {}, notifyAppLoaded() {} } }); }
  const root = () => { for (const [k, v] of Object.entries(theme.vars || {})) document.documentElement.style.setProperty(k, v); if (theme.class && theme.on === 'html') document.documentElement.classList.add(theme.class); };
  const body = () => { if (theme.class && theme.on === 'body') document.body.classList.add(theme.class); };
  if (document.documentElement) root(); let rooted = !!document.documentElement;
  const watch = new MutationObserver(() => { if (!rooted && document.documentElement) { rooted = true; root(); } if (document.body) { body(); watch.disconnect(); } });
  if (document.body) body(); else watch.observe(document, { childList: true, subtree: true });
  window.__snErrors = []; addEventListener('error', (e) => window.__snErrors.push(e.message)); addEventListener('unhandledrejection', (e) => window.__snErrors.push(String(e.reason?.message || e.reason)));
}

/** What script objects a host brings. */
export const kindOf = (host) => (/^(chrome|firefox)/.test(host.id) ? 'extension' : host.id === 'vscode-view' ? 'vscode' : host.id === 'google-sidebar' ? 'google' : host.id === 'adobe-uxp' ? 'uxp' : 'page');

export async function stage(target, { timeoutMs = 20_000 } = {}) {
  const browser = findBrowser(); if (!browser) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser.', 'ENOBROWSER');
  const { base, path, close: shut } = await serve(target), profile = mkdtempSync(join(tmpdir(), 'sn-host-'));
  const child = spawn(browser.path, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars', '--disable-background-networking', '--force-color-profile=srgb', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const cdp = connect(child);

  const open = async (host, themeName, { width, height, state = null, scale = 1 } = {}) => {
    const theme = { ...(host.themes?.[themeName] || {}), kind: kindOf(host) };
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => cdp.send(m, p, sessionId), remote = [], loaded = {}; loaded.done = new Promise((r) => { loaded.yes = r; });
    const ear = { session: sessionId, hear(method, p) {
      if (method === 'Page.loadEventFired') loaded.yes();
      if (method === 'Network.requestWillBeSent' && /^(https?|wss?):/.test(p.request.url) && !p.request.url.startsWith(base)) remote.push({ url: p.request.url, type: p.type || 'Other' });
      if (method === 'Page.javascriptDialogOpening') s('Page.handleJavaScriptDialog', { accept: false }).catch(() => {});
    } }; cdp.ears.add(ear);
    const run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw fail(`The panel could not be read: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`, 'EMEASURE'); return r.result.value; };
    const size = async (w, h) => { await s('Emulation.setDeviceMetricsOverride', { width: Math.round(w), height: Math.round(h), deviceScaleFactor: scale, mobile: false }); await run('new Promise((r)=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))'); };
    const close = async () => { cdp.ears.delete(ear); await cdp.send('Target.closeTarget', { targetId }).catch(() => {}); };
    try {
      await s('Page.enable'); await s('Network.enable'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
      await s('Emulation.setDeviceMetricsOverride', { width: Math.round(width), height: Math.round(height), deviceScaleFactor: scale, mobile: false });
      await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: theme.scheme || 'light' }, { name: 'forced-colors', value: theme.forced ? 'active' : 'none' }, { name: 'prefers-contrast', value: theme.more || theme.forced ? 'more' : 'no-preference' }] });
      await s('Page.addScriptToEvaluateOnNewDocument', { source: `(${dress})(${JSON.stringify(theme)})` });
      const query = state ? `${path.includes('?') ? '&' : '?'}state=${encodeURIComponent(state)}` : '', went = await s('Page.navigate', { url: base + path + query });
      if (went.errorText) throw fail(`Could not open ${target}: ${went.errorText}`, 'ENOTARGET');
      let late; try { await Promise.race([loaded.done, new Promise((_, no) => { late = setTimeout(() => no(fail(`${target} did not load in ${timeoutMs / 1000} s.`, 'EMEASURE')), timeoutMs); })]); } finally { clearTimeout(late); }
      if (state) await run(`document.documentElement.hasAttribute('data-state')&&document.documentElement.setAttribute('data-state',${JSON.stringify(state)})`); // for a panel that marks its states and has no script for the address
      await run('Promise.race([document.fonts.ready.then(()=>1),new Promise((r)=>setTimeout(r,2000))])'); await sleep(180);
      await run("(()=>{const c=new CSSStyleSheet();c.replaceSync('*,*::before,*::after{transition:none!important;animation-play-state:paused!important;caret-color:transparent!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,c]})()");
    } catch (e) { await close(); throw e; }
    const shoot = async () => decodePNG(Buffer.from((await s('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64'));
    const KEYS = { Tab: 9, Escape: 27, Enter: 13 };
    const key = async (name) => { for (const type of ['rawKeyDown', 'keyUp']) await s('Input.dispatchKeyEvent', { type, key: name, code: name, windowsVirtualKeyCode: KEYS[name] || 0 }); };
    return { run, size, shoot, key, close, remote, theme, scale, errors: await run('window.__snErrors||[]') };
  };

  const close = async () => {
    if (child.exitCode === null) { const gone = new Promise((r) => child.once('exit', r)); cdp.send('Browser.close').catch(() => {}); let late; await Promise.race([gone, new Promise((r) => { late = setTimeout(r, 3000); })]); clearTimeout(late); child.kill(); }
    shut(); for (let i = 0; i < 8; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); } }
  };
  return { open, close, browser: browser.name };
}
