#!/usr/bin/env node
/**
 * second-nature · film.mjs
 *
 * Films a page and measures how it moves. A still cannot show a stutter, a loop that never rests, or
 * forty things fading up in the same way; this can.
 *
 *   node film.mjs <page.html | http://localhost:3000/> [--press "button.play"] [--phone] [--out strip.png] [--json]
 *
 * It opens the page in a browser on this machine and watches it open, rest, scroll, answer the pointer,
 * rest again, and open once more for someone who asked for less motion. --out writes a contact sheet of
 * the moments, for a person or a judge. --press clicks one thing and films the answer.
 *
 * Frame times are honest only on a real graphics card: with software drawing they are printed and not
 * judged. A headless browser on one machine is not a phone in a hand: test there too.
 *
 * Exports: MOTION_MARKS, film(target, options), verdict(facts), frames(intervals). Importing runs nothing.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { findBrowser, serve } from './browser.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (message, code) => Object.assign(new Error(message), { code });

/* ── In the page ────────────────────────────────────────────────────────── */

/** Runs before the page does. Counts what the page asks for each frame, without changing what it gets. */
function recorder(deep) {
  const raf = window.requestAnimationFrame.bind(window), S = window.__sn = { calls: 0, paints: 0, script: 0, draws: 0, triangles: 0, shift: 0, long: [], gl: '', contexts: 0, layout: {}, beats: [], anims: {}, wheel: 0 };
  let last = 0, on = false;
  window.requestAnimationFrame = (fn) => raf((t) => { S.calls++; const a = performance.now(); try { fn(t); } finally { S.script += performance.now() - a; } });
  const beat = (t) => { if (!on) return; if (last) S.beats.push(t - last); last = t; raf(beat); };
  S.start = () => { S.beats = []; S.long = []; S.calls = S.script = S.draws = S.triangles = 0; last = 0; on = true; S.t0 = performance.now(); raf(beat); };
  S.stop = () => { on = false; return { ms: performance.now() - S.t0, beats: S.beats.slice(), calls: S.calls, script: S.script, draws: S.draws, triangles: S.triangles, long: S.long.slice() }; };
  const moving = () => document.getAnimations().filter((a) => a.playState === 'running' && a.timeline === document.timeline);
  S.quiet = async (ms) => { // `changes`: what could be seen to change, not merely a loop that runs
    const before = new Set(moving()); let edits = 0; const o = new MutationObserver((l) => { edits += l.length; }); o.observe(document.documentElement, { attributes: true, childList: true, characterData: true, subtree: true });
    S.calls = S.script = S.draws = S.triangles = S.paints = 0; await new Promise((r) => setTimeout(r, ms)); o.disconnect();
    return { ms, changes: edits + S.paints + S.draws, calls: S.calls, script: S.script, draws: S.draws, triangles: S.triangles, running: moving().filter((a) => before.has(a)).length, video: [...document.querySelectorAll('video')].filter((v) => !v.paused && v.offsetWidth).length }; };
  for (const name of ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData']) { const real = window.CanvasRenderingContext2D?.prototype[name]; if (real) CanvasRenderingContext2D.prototype[name] = function (...a) { S.paints++; return real.apply(this, a); }; }
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue;
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const real = C.prototype[name]; if (!real) continue;
      const count = name.startsWith('drawArrays') ? 2 : 1, many = name === 'drawArraysInstanced' ? 3 : name === 'drawElementsInstanced' ? 4 : -1;
      C.prototype[name] = function (...a) {
        S.draws++; const n = a[count] * (many > 0 ? a[many] : 1); S.triangles += a[0] === 4 ? n / 3 : a[0] === 5 || a[0] === 6 ? Math.max(0, a[count] - 2) * (many > 0 ? a[many] : 1) : 0;
        if (!S.gl) { S.contexts = 1; const e = this.getExtension('WEBGL_debug_renderer_info'); S.gl = String(this.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : this.RENDERER)); }
        return real.apply(this, a);
      };
    }
  }
  const watch = (type, fn) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true }); } catch { /* not in this browser */ } };
  watch('longtask', (e) => S.long.push(Math.round(e.duration)));
  watch('layout-shift', (e) => { if (!e.hadRecentInput) S.shift += e.value; });
  const listen = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, o) { if (type === 'wheel' && (this === window || this === document || this === document.body || this === document.documentElement) && o && typeof o === 'object' && o.passive === false) S.wheel++; return listen.call(this, type, fn, o); };
  if (!deep) return;
  // Only while filming, never while timing: which properties are animated, by what curve, for how long.
  const where = (el) => { const r = el.getBoundingClientRect?.(); return r ? `${el.tagName}:${Math.round(r.width)}x${Math.round(r.height)}` : '?'; };
  setInterval(() => {
    for (const a of document.getAnimations()) {
      const e = a.effect; if (!e?.getKeyframes || !e.target) continue;
      const k = e.getKeyframes(), t = e.getTiming(), props = [...new Set(k.flatMap((f) => Object.keys(f)))].filter((p) => !['offset', 'computedOffset', 'easing', 'composite'].includes(p));
      const first = k[0] || {}, id = `${where(e.target)}|${e.pseudoElement || ''}|${props}|${t.duration}`;
      S.anims[id] ||= { props, ms: Math.round(Number(t.duration)) || 0, ease: t.easing !== 'linear' ? t.easing : first.easing || 'linear', forever: t.iterations === Infinity, scroll: a.timeline !== document.timeline, rise: props.includes('opacity') && Number(first.opacity) === 0 && /translate/.test(`${first.transform || ''}${first.translate ? 'translate' : ''}`), spin: /rotate/.test(JSON.stringify(k)) && t.iterations === Infinity };
    }
  }, 90);
  const LAYOUT = /(?:^|;)\s*(top|left|right|bottom|width|height|margin[\w-]*|padding[\w-]*|font-size|line-height|letter-spacing)\s*:\s*([^;]+)/g;
  const parse = (s) => { const o = {}; for (const m of String(s || '').matchAll(LAYOUT)) o[m[1]] = m[2]; return o; };
  const seen = new WeakMap();
  const begin = () => new MutationObserver((list) => { for (const m of list) { const now = parse(m.target.getAttribute('style')), old = parse(m.oldValue); for (const p in now) if (old[p] !== undefined && old[p] !== now[p]) { const n = (seen.get(m.target) || 0) + 1; seen.set(m.target, n); if (n === 12) S.layout[`${m.target.tagName.toLowerCase()} ${p}`] = 1; } } }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'], attributeOldValue: true, subtree: true });
  if (document.documentElement) begin(); else addEventListener('DOMContentLoaded', begin);
}

const inPage = () => {
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const label = (e) => `${e.getAttribute('aria-label') || ''} ${e.textContent || ''} ${e.title || ''}`;
  return {
    height: document.documentElement.scrollHeight, title: document.title,
    pause: [...document.querySelectorAll('button,[role="button"],[role="switch"],input[type="checkbox"]')].some((e) => shown(e) && /\b(pause|stop|play|still|motion|freeze)\b/i.test(label(e))),
    canvases: [...document.querySelectorAll('canvas')].filter(shown).map((c) => ({ w: c.width, h: c.height, ratio: Math.round((c.width / c.getBoundingClientRect().width) * 100) / 100, named: !!(c.getAttribute('aria-label') || c.getAttribute('aria-hidden') || c.getAttribute('aria-labelledby') || c.closest('[aria-hidden="true"],[aria-label],[aria-labelledby],figure') || c.textContent.trim()) })),
    smoothLib: !!document.querySelector('html.lenis,.lenis,[data-scroll-container],#smooth-wrapper'),
    marquee: !!document.querySelector('marquee,[class*="marquee" i],[class*="ticker" i]'), typed: !!document.querySelector('.typed-cursor,[class*="typewriter" i],[class*="typing" i]'),
  };
};

/* ── Reading the numbers ────────────────────────────────────────────────── */

/** Intervals between frames (ms) → { hz, late, share, worst, p95 }. Late: over one and a half refreshes. */
export function frames(intervals) {
  const list = intervals.filter((x) => x > 0); if (!list.length) return { hz: 0, count: 0, late: 0, share: 0, worst: 0, p95: 0 };
  const sorted = [...list].sort((a, b) => a - b), median = sorted[sorted.length >> 1];
  const hz = [30, 60, 75, 90, 120, 144, 165, 240].reduce((a, b) => (Math.abs(1000 / b - median) < Math.abs(1000 / a - median) ? b : a));
  const budget = 1000 / Math.max(hz, 60), late = list.filter((x) => x > budget * 1.5).length; // a page that only ever makes 30 is late, not a 30 Hz screen
  const r = (x) => Math.round(x * 10) / 10;
  return { hz, count: list.length, late, share: Math.round((late / list.length) * 1000) / 1000, worst: r(sorted.at(-1)), p95: r(sorted[Math.floor(list.length * 0.95)]) };
}

/** Motion that arrives by default. Any of them is fine when the subject asks for it; together they are the usual look. */
export const MOTION_MARKS = [
  ['all-rise', 3, 'Everything fades up as it arrives', 'Let most things simply be there. Give the one that matters an entrance of its own.', (f) => f.anims.filter((a) => a.rise).length >= 5],
  ['one-ease', 2, 'Every movement has the same length and curve', 'Heavy things take longer than light ones; leaving is quicker than arriving.', (f) => { const l = f.anims.filter((a) => !a.forever && a.ms > 0); return l.length >= 6 && new Set(l.map((a) => `${a.ms}|${a.ease}`)).size === 1; }],
  ['stock-ease', 1, 'Only stock curves: ease, linear, ease-in-out', 'Choose the curve for the weight of the thing: a spring, or a curve with a long tail.', (f) => { const l = f.anims.filter((a) => !a.forever && !a.scroll); return l.length >= 4 && l.every((a) => /^(ease|linear|ease-in-out|ease-in|ease-out)$/.test(a.ease)); }],
  ['idle-loop', 2, 'Things float, pulse or spin for ever', 'Move when something happens. If it must live, make it breathe, unevenly, and rest.', (f) => f.anims.filter((a) => a.forever).length >= 2],
  ['turntable', 2, 'Something spins on the spot', 'Turn it when someone turns it, or because the story needs its other side.', (f) => f.anims.some((a) => a.spin)],
  ['marquee', 2, 'A strip of names slides past for ever', 'Set the names still, once, where they can be read.', (f) => f.page.marquee],
  ['typewriter', 2, 'Text types itself', 'Say it. People read faster than it types.', (f) => f.page.typed],
  ['scroll-taken', 2, 'The wheel is taken over', 'Leave scrolling to the browser and tie the picture to its position.', (f) => f.wheel > 0 || f.page.smoothLib],
].map(([id, weight, what, ask, test]) => Object.freeze({ id, weight, what, ask, test }));

const soft = (gl) => /swiftshader|llvmpipe|software|basic render/i.test(gl || '');

/** Facts → { ok, checks: [{ id, ok, stop, said }], found: marks }. `stop` ones block; the rest are for a person to look at. */
export function verdict(f) {
  const c = (id, ok, said, stop = true) => ({ id, ok, stop, said }), real = !soft(f.gl), checks = [];
  const lively = (r) => r.running > 0 || r.video > 0 || r.changes / r.ms > 0.006;
  const run = (id, name, m) => { if (!m) return; const s = frames(m.beats); checks.push(c(id, s.share <= 0.05 && s.worst < 120, `${name}: ${s.late} of ${s.count} frames late, worst ${s.worst} ms${real ? '' : ' (software drawing: not judged)'}`, real && (s.share > 0.15 || s.worst > 250))); };
  run('scroll', 'scrolling', f.scroll); run('pointer', 'pointer', f.pointer); run('press', 'after the press', f.press);
  const busy = Math.max(...[f.scroll, f.pointer, f.press].filter(Boolean).map((m) => (m.calls ? m.script / Math.max(1, m.beats.length) : 0)), 0);
  checks.push(c('script', busy <= 6, `${busy.toFixed(1)} ms of script a frame while moving`, busy > 12));
  const alive = lively(f.after); // some ten seconds in and left alone: an opening is over by then, an endless loop is not
  checks.push(c('pause', !alive || f.page.pause, alive ? 'moves by itself and nothing pauses it' : 'rests when left alone'));
  checks.push(c('idle', alive || !(f.after.calls / f.after.ms > 0.02), `asks for ${Math.round((f.after.calls / f.after.ms) * 1000)} frames a second while nothing changes`, false));
  const calm = f.reduced; checks.push(c('reduced', !(calm.running > 0 || calm.video > 0 || calm.changes / calm.ms > 0.02), calm.running || calm.video ? `${calm.running + calm.video} things still move for people who asked for less motion` : `${Math.round((calm.changes / calm.ms) * 1000)} changes a second for people who asked for less motion`));
  const layout = [...new Set([...Object.keys(f.layout), ...f.anims.filter((a) => a.props.some((p) => /^(top|left|right|bottom|width|height|margin|padding|fontSize|blockSize|inlineSize|inset)/.test(p))).map((a) => a.props.join(' '))])];
  checks.push(c('layout', !layout.length, layout.length ? `animates layout: ${layout.slice(0, 4).join(', ')}. Use transform, opacity or clip-path` : 'moves without layout', false));
  checks.push(c('ratio', f.page.canvases.every((x) => x.ratio <= 2.05), 'a canvas draws more than two pixels for each one shown', false));
  checks.push(c('named', f.page.canvases.every((x) => x.named), 'a canvas says nothing to a screen reader'));
  checks.push(c('shift', f.shift <= 0.1, `layout shift ${Math.round(f.shift * 1000) / 1000}`));
  const found = MOTION_MARKS.filter((m) => m.test(f)).map(({ id, weight, what, ask }) => ({ id, weight, what, ask }));
  return { ok: checks.every((x) => x.ok || !x.stop), checks, found, typical: found.reduce((n, m) => n + m.weight, 0) };
}

/* ── The camera ─────────────────────────────────────────────────────────── */

/** Chrome's protocol over a pipe, so Node 20 needs no WebSocket and no port is opened. */
function connect(child) {
  const out = child.stdio[3], inn = child.stdio[4]; let id = 0, rest = ''; const waiting = new Map(), ears = new Map();
  inn.setEncoding('utf8');
  inn.on('data', (d) => { rest += d; for (let i; (i = rest.indexOf('\0')) >= 0;) { const m = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w?.no(new Error(m.error.message)); else w?.yes(m.result); } else ears.get(`${m.sessionId}|${m.method}`)?.(m.params); } });
  const end = () => { for (const w of waiting.values()) w.no(new Error('The browser closed.')); waiting.clear(); };
  child.on('exit', end); child.on('error', end); out.on('error', () => {});
  const send = (method, params = {}, sessionId) => new Promise((yes, no) => { waiting.set(++id, { yes, no }); out.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`); });
  return { send, on: (session, e, fn) => ears.set(`${session}|${e}`, fn) };
}

/** Films `target`. Options: press (a selector), phone, out (a PNG path), seconds of scrolling at most. */
export async function film(target, { press = null, phone = false, out = null, seconds = 4, timeoutMs = 90_000 } = {}) {
  const browser = findBrowser(); if (!browser) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser.', 'ENOBROWSER');
  const W = phone ? 390 : 1440, H = phone ? 844 : 900, { base, path, close } = await serve(target), profile = mkdtempSync(join(tmpdir(), 'sn-film-'));
  const args = ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars', '--disable-background-networking', '--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), `--user-data-dir=${profile}`, `--window-size=${Math.max(500, W)},${H}`, 'about:blank'];
  const child = spawn(browser.path, args, { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const late = setTimeout(() => child.kill(), timeoutMs);
  try {
    const cdp = connect(child);
    const open = async ({ reduced = false, deep = false, onFrame = null } = {}) => {
      const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true }), { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
      const s = (m, p) => cdp.send(m, p, sessionId), run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
      await s('Page.enable'); await s('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: phone }); if (phone) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] }); // said either way: this machine may have movement switched off
      await s('Page.addScriptToEvaluateOnNewDocument', { source: `(${recorder})(${deep})` });
      if (onFrame) { cdp.on(sessionId, 'Page.screencastFrame', (p) => { onFrame(p); s('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {}); }); await s('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: W, maxHeight: H, everyNthFrame: 1 }); }
      const loaded = new Promise((r) => cdp.on(sessionId, 'Page.loadEventFired', r));
      const went = await s('Page.navigate', { url: base + path }); if (went.errorText) throw fail(`Could not open ${target}: ${went.errorText}`, 'ENOTARGET');
      await Promise.race([loaded, sleep(15_000)]);
      return { s, run, shut: () => cdp.send('Target.closeTarget', { targetId }) };
    };
    const mouse = (p, type, x, y, more) => p.s('Input.dispatchMouseEvent', { type, x, y, ...more });
    const wander = async (p, ms) => { const t0 = Date.now(); for (let t = 0; (t = Date.now() - t0) < ms;) { await mouse(p, 'mouseMoved', W * (0.5 + 0.36 * Math.sin(t / 420)), H * (0.5 + 0.3 * Math.sin(t / 290))); await sleep(12); } };
    /* Swipes, as a thumb makes them: the synthetic touch gesture moves nothing in a headless window. */
    const swipe = async (p, far) => { const touch = (type, y) => p.s('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: W * 0.6, y }] }), end = Date.now() + (far / 1300) * 2000 + 600; let was = -1; while (Date.now() < end) { const here = await p.run('scrollY'); if (here >= far - 2 || here === was) break; was = here; const t0 = Date.now(), from = H * 0.8, by = Math.min(H * 0.6, far - here + 16); await touch('touchStart', from); for (let k = 0; k < 1;) { k = Math.min(1, (Date.now() - t0) / 260); await touch('touchMove', from - by * k); await sleep(7); } await touch('touchEnd'); await sleep(420); } return (await p.run('scrollY')) > 4; };
    const scroll = async (p, height) => { const far = Math.max(0, Math.min(height - H, seconds * 1300)); if (far < 40) return false; if (phone && (await swipe(p, far))) return true; await p.s('Input.synthesizeScrollGesture', { x: W / 2, y: H / 2, yDistance: -far, speed: 1300, gestureSourceType: 'mouse' }).catch(() => p.run(`new Promise((r)=>{const a=performance.now(),d=${far},m=d/1.3,s=scrollY;const f=(t)=>{const k=Math.min(1,(performance.now()-a)/m);scrollTo({top:s+d*k,behavior:'instant'});k<1?setTimeout(f,8):r()};f()})`)); return true; };
    const centre = press && `(()=>{const e=document.querySelector(${JSON.stringify(press)});if(!e)return null;e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`;
    const click = async (p) => { const at = await p.run(centre); if (!at) throw fail(`Nothing matches ${press}.`, 'ENOTARGET'); await mouse(p, 'mouseMoved', at.x, at.y); await sleep(200); await mouse(p, 'mousePressed', at.x, at.y, { button: 'left', clickCount: 1 }); await sleep(70); await mouse(p, 'mouseReleased', at.x, at.y, { button: 'left', clickCount: 1 }); };

    // 1. Timing: nothing is captured, so nothing slows it.
    const p = await open(), f = { target, browser: browser.name, width: W };
    await sleep(2400); f.page = await p.run(`(${inPage})()`); f.rest = await p.run('__sn.quiet(1800)');
    const again = (m) => { const s = frames(m.beats); return s.share > 0.15 || s.worst > 250; }; // another program can only make frames late, never early: a bad take gets a second one
    const kept = (a, b) => (!a || frames(b.beats).share + frames(b.beats).worst / 1000 < frames(a.beats).share + frames(a.beats).worst / 1000 ? b : a);
    for (let take = 0; take < 2 && (!f.scroll || again(f.scroll)); take++) {
      await p.run("scrollTo({ top: 0, behavior: 'instant' })"); await sleep(take * 500);
      await p.run('__sn.start()'); const did = await scroll(p, f.page.height), m = await p.run('__sn.stop()'); if (!did) break; m.moved = Math.round(await p.run('scrollY')); f.scroll = kept(f.scroll, m);
    }
    await p.run("scrollTo({ top: 0, behavior: 'instant' })"); await sleep(500);
    for (let take = 0; take < 2 && (!f.pointer || again(f.pointer)); take++) { await p.run('__sn.start()'); await wander(p, 1600); f.pointer = kept(f.pointer, await p.run('__sn.stop()')); }
    if (press) { await p.run('__sn.start()'); await click(p); await sleep(1600); f.press = await p.run('__sn.stop()'); }
    await mouse(p, 'mouseMoved', 1, 1); await sleep(2000); f.after = await p.run('__sn.quiet(1500)');
    Object.assign(f, await p.run('({ gl: __sn.gl, shift: __sn.shift, wheel: __sn.wheel })')); await p.shut();
    // 2. For someone who asked for less.
    const calm = (async () => { const q = await open({ reduced: true }); await sleep(2500); for (let i = 0; i < 5; i++) { f.reduced = await q.run('__sn.quiet(1500)'); if (!(f.reduced.running || f.reduced.video || f.reduced.changes / f.reduced.ms > 0.02)) break; } /* a slow machine may still be building the page: only what never settles is a fault */ await q.shut(); })();
    calm.catch(() => {}); // reported below, once the pictures are done
    // 3. Pictures, and what is being animated. Neither of these is timed, so they share the machine.
    const reel = [], marks = {}; let clock = 0;
    const r = await open({ deep: true, onFrame: (x) => reel.push({ t: x.metadata.timestamp, data: x.data }) }); const loadedAt = reel.length;
    const now = () => reel.at(-1)?.t ?? 0; await sleep(2600); clock = (reel[loadedAt - 1] || reel[loadedAt])?.t ?? 0; marks.open = [clock, now()]; // from the moment it has loaded
    const from = now(); if (await scroll(r, f.page.height)) { await sleep(300); marks.scroll = [from, now()]; }
    await r.run("scrollTo({ top: 0, behavior: 'instant' })"); await sleep(400);
    if (press) { await r.run(centre); await sleep(400); const a = now(); await click(r); await sleep(1500); marks.press = [a, now()]; }
    Object.assign(f, await r.run('({ anims: Object.values(__sn.anims), layout: __sn.layout })'));
    await calm;
    if (out) f.strip = await sheet(r, reel, marks, { out, W, H });
    await r.shut();
    return { ...f, ...verdict(f) };
  } catch (e) { throw e.code ? e : fail(`The page could not be filmed: ${e.message}`, 'EMEASURE'); } finally {
    clearTimeout(late); child.kill(); close();
    for (let i = 0; i < 6; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); } }
  }
}

/** A contact sheet: one row for each moment, eight frames evenly spread, each with its time. */
async function sheet(page, reel, marks, { out, W, H }) {
  const cell = W > 600 ? 340 : 170, tall = Math.round((cell * H) / W), rows = Object.entries(marks).filter(([name, [a, b]]) => reel.length && (b > a || name === 'open')).map(([name, [a, b]]) => {
    const cells = Array.from({ length: b > a ? 8 : 1 }, // a page that holds still from the start is one picture
      (_, i) => { const want = a + ((b - a) * (name === 'open' ? (i / 7) ** 1.7 : i / 7)); return reel.reduce((x, y) => (Math.abs(y.t - want) < Math.abs(x.t - want) ? y : x)); });
    return `<h2>${name}</h2><div>${cells.map((x) => `<figure><img src="data:image/jpeg;base64,${x.data}"><figcaption>${Math.max(0, x.t - a).toFixed(2)} s</figcaption></figure>`).join('')}</div>`;
  }).join('');
  const html = `<!doctype html><style>body{margin:16px;font:13px system-ui;background:#fff;color:#222;width:${cell * 4 + 36}px}h2{font-size:14px;margin:14px 0 6px}div{display:grid;grid-template-columns:repeat(4,${cell}px);gap:12px}figure{margin:0}img{width:${cell}px;height:${tall}px;object-fit:cover;object-position:top;display:block;outline:1px solid #ddd}figcaption{padding:3px 0}</style>${rows}`;
  await page.s('Page.stopScreencast'); await page.s('Page.navigate', { url: 'about:blank' }); await sleep(200);
  const { frameTree } = await page.s('Page.getFrameTree'); await page.s('Page.setDocumentContent', { frameId: frameTree.frame.id, html }); await sleep(300);
  const height = await page.run('Math.ceil(document.body.getBoundingClientRect().height) + 32'), width = cell * 4 + 68;
  await page.s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const { data } = await page.s('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height, scale: 1 } });
  writeFileSync(resolve(out), Buffer.from(data, 'base64')); return resolve(out);
}

export function report(f) {
  const say = (m, name) => { if (!m) return null; const s = frames(m.beats); return `  ${name.padEnd(9)} ${String(s.count).padStart(4)} frames   ${String(s.late).padStart(3)} late   worst ${s.worst} ms   p95 ${s.p95} ms   script ${(m.script / Math.max(1, m.beats.length)).toFixed(1)} ms${m.draws ? `   ${Math.round(m.draws / Math.max(1, m.beats.length))} draws, ${Math.round(m.triangles / Math.max(1, m.beats.length)).toLocaleString('en')} triangles a frame` : ''}`; };
  return [`${f.ok ? 'MOVES WELL' : 'STOPPED'}   ${basename(f.target)}   ${f.browser}${f.gl ? `, ${f.gl.replace(/ANGLE \(|\)$/g, '').slice(0, 60)}` : ''}`,
    say(f.scroll, 'scroll'), say(f.pointer, 'pointer'), say(f.press, 'press'),
    ...f.checks.filter((c) => !c.ok).map((c) => `  ${c.stop ? 'fix ' : 'look'}  ${c.id}: ${c.said}`), ...f.found.map((m) => `  usual ${m.what}. ${m.ask}`), f.strip ? `  strip ${f.strip}` : null].filter(Boolean).join('\n');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const argv = process.argv.slice(2), take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : null; }, has = (n) => { const i = argv.indexOf(`--${n}`); if (i < 0) return false; argv.splice(i, 1); return true; };
  const json = has('json'), phone = has('phone'), press = take('press'), out = take('out');
  if (!argv.length) { console.log('node film.mjs <page.html | http://localhost:3000/> [--press "button.play"] [--phone] [--out strip.png] [--json]'); process.exitCode = 2; } else {
    try { const f = await film(argv[0], { phone, press, out }); console.log(json ? JSON.stringify(f, (k, v) => (k === 'beats' ? undefined : v), 2) : report(f)); process.exitCode = f.ok ? 0 : 1; } catch (e) { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; }
  }
}
