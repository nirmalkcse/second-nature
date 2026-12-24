// Writes demo/kestle/app.html, one file with nothing to load. node demo/kestle/app.mjs
import { writeFileSync } from 'node:fs';
import { figures } from './numerals.mjs';
import { tile, word, TIDES } from '../../skills/second-nature/templates/brand/mark.mjs';

const name = word({ tide: TIDES.half }), k = tile({ tide: TIDES.half }), hull = (text, attr = '') => { const f = figures(text); return `<svg viewBox="0 0 ${Math.ceil(f.width)} 1000" ${attr}><path fill-rule="evenodd" d="${f.d}"/></svg>`; };
const digits = Object.fromEntries([...'0123456789'].map((c) => { const f = figures(c); return [c, [Math.ceil(f.width), f.d]]; })), gap = Math.round(figures('00').width - 2 * figures('0').width);
const icon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${k.width} ${k.height}"><path fill="#082542" d="${k.above}"/><path fill="#943320" d="${k.below}"/></svg>`)}`;
const boats = [['05:50', 'Skerra'], ['07:20', 'Holm'], ['09:00', 'Far Ness'], ['10:40', 'Skerra'], ['12:15', 'Holm'], ['14:10', 'Skerra', 'yours'], ['16:30', 'Far Ness', 'doubt'], ['18:00', 'Skerra', 'off'], ['20:15', 'Holm']].filter(([t]) => t > '13:44');
const said = { yours: 'Yours', doubt: 'In doubt: wind', off: 'Does not sail' };

writeFileSync(new URL('./app.html', import.meta.url), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#b9e4d5">
<title>Kestle: your boat</title>
<link rel="icon" href="${icon}">
<style>
  :root { --topsides: #b9e4d5; --oxide: #943320; --ink: #082542; --soft: #295269; --buoy: #f6c919; --line: 57; --side: 24px; color-scheme: light }
  * { box-sizing: border-box; margin: 0 }
  html, body { height: 100%; overflow: hidden; overscroll-behavior: none; background: var(--topsides) }
  body { font: 600 17px/1.4 "Barlow", Bahnschrift, "DIN Alternate", "Franklin Gothic Medium", sans-serif; color: var(--ink); -webkit-text-size-adjust: 100% }
  svg { display: block; fill: currentColor; overflow: visible } h1, h2, .cut, li b { font-family: "Barlow Condensed", Bahnschrift, "DIN Alternate", "Franklin Gothic Medium Cond", sans-serif; font-stretch: 75%; font-weight: 700; line-height: 1; letter-spacing: -.005em }
  button { font: inherit; color: inherit; background: none; border: 0; padding: 0; touch-action: manipulation; -webkit-tap-highlight-color: transparent } :focus-visible { outline: 3px solid currentColor; outline-offset: 4px }

  .app { position: relative; height: 100dvh; min-height: 560px; overflow: hidden } .col { position: absolute; inset: 0; max-width: 430px; margin: auto; padding: max(18px, env(safe-area-inset-top)) var(--side) max(22px, env(safe-area-inset-bottom)) }
  .dry, .wet { position: absolute; inset: 0 } .wet { background: var(--oxide); color: var(--topsides); clip-path: inset(calc(var(--line) * 1% + 7px) 0 0) }
  header { display: flex; justify-content: space-between; align-items: baseline } header svg { height: 26px; align-self: center } header p { font-size: 17px }

  /* Minutes left, as tall as the hull they are painted on. Drawn twice: the wet copy stands a little to the side. */
  .left { position: absolute; left: var(--side); right: var(--side); top: 13%; height: 53%; transform-origin: 0 0 } .left svg { height: 100%; width: calc(100% - 14px) } .wet .left { translate: 14px 0 }
  .dry .left { transform: scale(var(--shrink, 1)) } .dry .min { position: absolute; right: var(--side); top: calc(13% + 4px); opacity: var(--list, 0); font-size: 17px }

  .list { position: absolute; left: var(--side); right: var(--side); top: 35%; opacity: var(--list, 0); visibility: hidden } .list h2 { font-size: 34px; margin-bottom: 14px } ol { list-style: none; padding: 0 }
  li { display: grid; grid-template-columns: 82px 1fr auto; align-items: baseline; min-height: 58px; padding: 14px 0; border-top: 2px solid var(--ink) } li b { font-size: 28px; font-variant-numeric: tabular-nums } li[data-is="off"] b { text-decoration: line-through 2px } li[data-is="yours"] span:last-child { background: var(--ink); color: #fff; padding: 2px 10px }

  .now, .ticket { position: absolute; left: var(--side); right: var(--side); color: #fff } .now { top: calc(var(--now, 0) * 1px + 70%); opacity: var(--say, 1) } .now h1 { font-size: 62px } .now p { margin-top: 10px; max-width: 17em }
  .ticket { top: 23%; bottom: max(26px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; opacity: var(--shown, 0); visibility: hidden } .ticket h2 { font-size: 34px } .ticket svg { flex: 1 1 0; min-height: 0; width: 100%; margin: 20px 0 22px; color: var(--topsides) } .ticket p + p { margin-top: 4px } .ticket .who { font-size: 34px; margin-bottom: 8px }

  .stripe { position: absolute; inset: 0; translate: 0 calc(var(--line) * 1% - 7px); pointer-events: none } .stripe::before { content: ""; position: absolute; inset: 0 0 auto; height: 14px; background: #fff }
  .rail { position: relative; max-width: 430px; margin: auto } #buoy { position: absolute; right: var(--side); top: -26px; width: 66px; height: 66px; border-radius: 50%; background: var(--buoy); color: var(--ink); pointer-events: auto; cursor: grab; touch-action: none; display: grid; place-items: center } #buoy:active { cursor: grabbing; scale: .96 } #buoy:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; box-shadow: 0 0 0 3px #fff }
  #buoy svg { width: 26px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: square } #buoy path { transition: opacity .15s } [data-at="0"] #buoy .down, [data-at="2"] #buoy .up { opacity: 0 }
  [data-at="0"] .list, [data-moving] .list, [data-at="2"] .ticket, [data-moving] .ticket { visibility: visible }
  .hint { position: absolute; left: var(--side); right: var(--side); bottom: max(26px, env(safe-area-inset-bottom)); color: var(--topsides); opacity: var(--say, 1) } .low { position: absolute; left: var(--side); top: 91.5%; font-size: 34px; color: #fff; opacity: var(--list, 0) }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
  @media (max-height: 700px) { .now h1 { font-size: 48px } .left { height: 50% } }
</style>
<body>
<main class="app" data-at="1">
  <div class="dry"><div class="col">
    <header><svg viewBox="0 0 ${Math.ceil(name.width)} 1000" role="img" aria-label="Kestle"><path d="${name.above}"/><path d="${name.below}"/></svg><p>To Skerra, long pier</p></header>
    <div class="left" data-stop="1" aria-hidden="true"></div><p class="min" aria-hidden="true">minutes to your boat</p>
    <section class="list" aria-label="Boats still to come"><h2>Still to sail today</h2><ol>${boats.map(([t, to, is]) => `<li${is ? ` data-is="${is}"` : ''}><b>${t}</b><span>${to}</span><span>${said[is] || 'Sails'}</span></li>`).join('')}</ol></section>
  </div></div>
  <div class="wet"><div class="col">
    <div class="left" aria-hidden="true" style="opacity:var(--say,1)"></div>
    <div class="now"><h1 data-stop="2">minutes to go.</h1><p>14:10 sails. Be at the gate by 14:05.</p></div><p class="hint">Pull the buoy up for your ticket, down for the other boats.</p><p class="cut low" aria-hidden="true">14:10 sails.</p>
    <section class="ticket" aria-label="Your ticket"><h2>Show this at the gate.</h2>${hull('417', 'role="img" aria-label="Ticket 417" preserveAspectRatio="none"')}<p class="cut who">2 people, 1 bicycle</p><p>14:10 to Skerra. It works without a signal.</p></section>
  </div></div>
  <div class="stripe"><div class="rail">
    <button id="buoy" data-stop="3" role="slider" aria-label="Waterline" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="2" aria-valuenow="1" aria-valuetext="Minutes to go"><svg viewBox="0 0 26 26" aria-hidden="true"><path class="up" d="M6 10l7-7 7 7"/><path class="down" d="M6 16l7 7 7-7"/></svg></button></div></div>
  <p class="sr" aria-live="polite" id="tell"></p>
</main>
<script>
const DIGITS = ${JSON.stringify(digits)}, GAP = ${gap}, $ = (q) => document.querySelector(q), app = $('.app'), buoy = $('#buoy'), root = document.documentElement.style;
const draw = (n) => { let x = 0, out = ''; for (const c of String(n)) { out += '<path fill-rule="evenodd" transform="translate(' + x + ')" d="' + DIGITS[c][1] + '"/>'; x += DIGITS[c][0] + GAP } for (const e of document.querySelectorAll('.left')) e.innerHTML = '<svg viewBox="0 0 ' + (x - GAP) + ' 1000" preserveAspectRatio="none">' + out + '</svg>' };
const from = Date.now(), START = 26; let shown; const clock = () => { const n = Math.max(0, START - Math.floor((Date.now() - from) / 60000)); if (n !== shown) { draw(shown = n); if (at === 1) say() } };

// The line has three places. Low water: the timetable stands dry. Half tide: the minutes. High water: the ticket.
const PLACES = [88, 57, 17], NAMES = ['Timetable', 'Minutes to go', 'Ticket 417, 2 people, 1 bicycle'], still = matchMedia('(prefers-reduced-motion: reduce)');
let at = 1, y = PLACES[1], v = 0, goal = y, frame = 0, last = 0;
const part = (a, b) => Math.min(1, Math.max(0, (y - a) / (b - a)));
function paint() { const low = part(64, 84), high = part(44, 24); root.setProperty('--line', y.toFixed(3)); root.setProperty('--list', part(74, 86).toFixed(3)); root.setProperty('--shrink', (1 - .7 * low).toFixed(4)); root.setProperty('--shown', high.toFixed(3)); root.setProperty('--say', Math.min(1 - part(50, 38), 1 - part(62, 72)).toFixed(3)) }
function say() { buoy.setAttribute('aria-valuenow', at); const t = at === 1 ? shown + ' minutes to go. 14:10 sails.' : NAMES[at]; buoy.setAttribute('aria-valuetext', t); $('#tell').textContent = t }
function step(now) { const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; for (let i = 0; i < 4; i++) { v += (-260 * (y - goal) - 29 * v) * dt / 4; y += v * dt / 4 } if (Math.abs(y - goal) < .02 && Math.abs(v) < .2) { y = goal; v = 0; frame = 0; delete app.dataset.moving; paint(); return } paint(); frame = requestAnimationFrame(step) }
function go(n) { at = Math.min(2, Math.max(0, n)); app.dataset.at = at; goal = PLACES[at]; say(); if (still.matches) { cancelAnimationFrame(frame); frame = 0; y = goal; v = 0; delete app.dataset.moving; paint(); return } app.dataset.moving = ''; if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
let held = null;
buoy.addEventListener('pointerdown', (e) => { buoy.setPointerCapture(e.pointerId); cancelAnimationFrame(frame); frame = 0; v = 0; held = { from: e.clientY, y, seen: [[e.timeStamp, e.clientY]], moved: false }; app.dataset.moving = '' });
buoy.addEventListener('pointermove', (e) => { if (!held) return; held.seen = held.seen.filter(([t]) => e.timeStamp - t < 90).concat([[e.timeStamp, e.clientY]]); const h = app.clientHeight; if (Math.abs(e.clientY - held.from) > 4) held.moved = true; let to = held.y + (e.clientY - held.from) / h * 100; if (to < 17) to = 17 - (17 - to) * .25; if (to > 88) to = 88 + (to - 88) * .25; y = to; paint() });
const let_go = (e) => { if (!held) return; const h = app.clientHeight, s = held.seen, a = s[0], b = s[s.length - 1], dt = Math.max(8, b[0] - a[0]); v = held.moved ? (b[1] - a[1]) / dt * 1000 / h * 100 : 0; const lands = y + v * .18, moved = held.moved; held = null; if (!moved) { go(at === 1 ? 2 : 1); return } go(PLACES.map((p, i) => [Math.abs(p - lands), i]).sort((p, q) => p[0] - q[0])[0][1]) };
buoy.addEventListener('pointerup', let_go); buoy.addEventListener('pointercancel', let_go);
buoy.addEventListener('keydown', (e) => { const d = { ArrowUp: 1, ArrowRight: 1, PageUp: 1, ArrowDown: -1, ArrowLeft: -1, PageDown: -1 }[e.key]; if (d || e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : e.key === 'End' ? 2 : at + d) } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(at === 1 ? 2 : 1) } });
const asked = { '#boats': 0, '#ticket': 2 }[location.hash]; if (asked !== undefined) { at = asked; app.dataset.at = at; y = goal = PLACES[at] }
clock(); say(); paint(); setInterval(clock, 1000);
</script>
</html>
`);
console.log('wrote demo/kestle/app.html');
