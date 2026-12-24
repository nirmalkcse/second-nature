// Writes demo/kestle/site.html, one file with nothing to load. node demo/kestle/site.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { tile, word, TIDES } from '../../skills/second-nature/templates/brand/mark.mjs';

const name = word({ tide: TIDES.half }), k = tile({ tide: TIDES.half }), numerals = readFileSync(new URL('./numerals.mjs', import.meta.url), 'utf8').replace(/^\/\*\*[\s\S]*?\*\/\n/, '').replace(/export /g, '');
const mark = `<svg viewBox="0 0 ${Math.ceil(name.width)} 1000" aria-hidden="true"><path d="${name.above}"/><path d="${name.below}"/></svg>`;
const icon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${k.width} ${k.height}"><path fill="#082542" d="${k.above}"/><path fill="#943320" d="${k.below}"/></svg>`)}`;
writeFileSync(new URL('./site.html', import.meta.url), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Kestle: ferries to the three islands</title>
<meta name="description" content="Today's sailings to Skerra, Holm and Far Ness, and the ones in doubt, named by 05:30.">
<link rel="icon" href="${icon}">
<style>
  :root { --topsides: #b9e4d5; --boot: #fff; --oxide: #943320; --ink: #082542; --soft: #295269; --buoy: #f6c919; --side: clamp(20px, 4.5vw, 64px); --tide: .1; --low: 60; --rise: 22; --slip: clamp(10px, 1.6vw, 24px); color-scheme: light }
  * { box-sizing: border-box; margin: 0 }
  html { background: var(--topsides); -webkit-text-size-adjust: 100%; scroll-behavior: smooth }
  body { font: 600 18px/1.45 "Barlow", Bahnschrift, "DIN Alternate", "Franklin Gothic Medium", sans-serif; color: var(--ink) }
  h1, h2, .big, .cut { font-family: "Barlow Condensed", Bahnschrift, "DIN Alternate", "Franklin Gothic Medium Cond", sans-serif; font-stretch: 75%; font-weight: 700; letter-spacing: -.008em; line-height: .96 }
  a { color: inherit; text-underline-offset: .2em; text-decoration-thickness: 2px }
  :focus-visible { outline: 3px solid currentColor; outline-offset: 4px }

  header { position: absolute; inset: 0 0 auto; z-index: 3; display: flex; align-items: center; gap: 32px; padding: 26px var(--side) }
  header > a:first-child { display: block; padding: 8px 0; margin-right: auto } header svg { display: block; height: 34px; fill: var(--ink) }
  nav { display: flex; gap: 30px } nav a { text-decoration: none; padding: 10px 0 } @media (hover: hover) and (pointer: fine) { nav a:hover { text-decoration: underline } .go:hover { background: var(--topsides) } }

  /* The first view is one drawing seen twice: dry above the waterline, wet and a little to the side below it. */
  .stage { --water: calc((var(--low) - var(--tide) * var(--rise)) * 1%); position: relative; height: 100svh; min-height: 640px; max-height: 1100px; overflow: hidden }
  .layer { position: absolute; inset: 0 }
  .wet { color: var(--topsides); background: var(--oxide); clip-path: inset(calc(var(--water) + 7px) 0 0 0); transition: clip-path .5s cubic-bezier(.2, .8, .2, 1) }
  .wet .say { translate: var(--slip) 0 }
  .line { position: absolute; inset: 0; pointer-events: none; translate: 0 calc(var(--water) - 7px); transition: translate .5s cubic-bezier(.2, .8, .2, 1) } .line::before { content: ""; display: block; height: 14px; background: var(--boot) }
  .dragging .wet, .dragging .line { transition: none }
  .say { position: absolute; left: var(--side); right: var(--side); top: 17%; bottom: 27%; display: grid; grid-template-columns: auto 1fr; gap: 3.4vw; align-items: stretch }
  .say svg { height: 100%; width: auto; max-width: 62vw; fill: currentColor; overflow: visible }
  .words { display: flex; flex-direction: column; justify-content: space-between; font-size: clamp(48px, 9.4vw, 146px) } .words span { display: block; white-space: nowrap } .stage:not([data-state="on"]) .words { font-size: clamp(32px, 5.1vw, 82px) } .stage[data-state="on"] .two { translate: 0 1.2vw }

  .day { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; height: 24%; color: #fff }
  .day svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible }
  .day path { fill: none; stroke: var(--topsides); stroke-width: 2; vector-effect: non-scaling-stroke }
  .day ol { list-style: none; padding: 0; position: absolute; inset: 0 } .day li { position: absolute; translate: -50% -50%; font: 700 21px/1 "Barlow Condensed", Bahnschrift, "DIN Alternate", sans-serif; font-variant-numeric: tabular-nums; padding: 7px 8px; background: var(--oxide); white-space: nowrap }
  .day b { font-weight: 700 } .day i { position: absolute; left: 50%; top: 100%; translate: -50% 0; font-style: normal; font-size: 21px; padding: 4px 6px 0; color: #fff } .day li[data-state="off"] b { text-decoration: line-through 2px }
  .day li[data-state="doubt"]:not([aria-current]) { outline: 2px solid var(--buoy); outline-offset: -2px }
  .day li[aria-current] { background: var(--buoy); color: var(--ink) }
  .day input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; appearance: none; background: none; cursor: ew-resize; touch-action: pan-y } .day input:focus-visible { outline: 3px solid #fff; outline-offset: -6px }
  .day input::-webkit-slider-thumb { appearance: none; width: 88px; height: 120px; background: none } .day input::-moz-range-thumb { width: 88px; height: 120px; background: none; border: 0 }

  .buy { display: grid; grid-template-columns: 1.05fr 1fr; gap: 24px 6vw; align-items: end; padding: 56px var(--side) 64px; background: var(--oxide); color: #fff }
  .buy p { max-width: 34em } .buy .big { font-size: clamp(34px, 4.4vw, 62px); margin-bottom: 14px }
  .go { display: inline-flex; align-items: center; min-height: 60px; padding: 0 28px; background: #fff; color: var(--ink); text-decoration: none; font-size: 21px; justify-self: end } .go:active { translate: 0 1px }

  main section { padding: clamp(64px, 9vw, 128px) var(--side) }
  h2 { font-size: clamp(44px, 7.4vw, 104px); max-width: 11em }
  table { width: 100%; border-collapse: collapse; margin-top: 48px; font-variant-numeric: tabular-nums }
  th, td { text-align: left; padding: 15px 20px 15px 0; border-top: 2px solid var(--ink); font-weight: 600; vertical-align: baseline } thead th { border: 0; padding-bottom: 8px; color: var(--soft) }
  td:first-child, tbody th { font: 700 34px/1 "Barlow Condensed", Bahnschrift, "DIN Alternate", sans-serif; width: 5.2em } tr[data-state="off"] th { text-decoration: line-through 3px } tr[aria-current] th span { background: var(--buoy); padding: 4px 8px; margin-left: -8px }
  .how { background: #fff; display: grid; grid-template-columns: 1.1fr 1fr; gap: 40px 8vw } .how p + p { margin-top: 1em } .how p { max-width: 32em }
  form { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px } label { flex: 1 0 100% } form input { font: inherit; min-height: 56px; padding: 0 16px; border: 2px solid var(--ink); background: #fff; color: var(--ink); flex: 1 1 220px; min-width: 0; border-radius: 0 } form button { font: inherit; min-height: 56px; padding: 0 26px; background: var(--ink); color: #fff; border: 0; cursor: pointer } form button:active { translate: 0 1px } form output { flex: 1 0 100% }
  footer { background: var(--ink); color: var(--topsides); padding: 48px var(--side); display: flex; flex-wrap: wrap; gap: 16px 48px } footer p:first-child { margin-right: auto; color: #fff }
  footer a { display: inline-block; padding: 4px 0 }
  .off { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }

  @media (max-width: 760px) {
    nav { display: none } header { padding-block: 18px } header .menu { display: inline-block } .stage { min-height: 560px; --low: 54; --rise: 20 }
    .say { grid-template-columns: 1fr; grid-template-rows: 1fr auto; top: 13%; bottom: 29%; gap: 18px } .say svg { width: calc(100% - var(--slip)); max-width: none; min-height: 0 } .words { font-size: 15.4vw; flex-direction: row; justify-content: flex-start; gap: .24em; flex-wrap: wrap }
    .day li { font-size: 18px; padding: 6px 5px } .day i { font-size: 18px; left: 0; padding: 5px 0 0; translate: 2px 0 } .stage:not([data-state="on"]) .words { font-size: 15.4vw } .stage[data-state="on"] .two { translate: 0 } .day li[data-state="off"] i { display: none } .day li:not([aria-current]):not([data-state="doubt"]):nth-child(even) { display: none }
    .buy, .how { grid-template-columns: 1fr } .go { justify-self: stretch; justify-content: center } td:last-child, th:last-child { padding-right: 0 } td:nth-child(3), thead th:nth-child(3) { display: none } tbody th { font-size: 28px; width: 4.2em }
  }
  @media (min-width: 761px) { header .menu { display: none } }
  @media (prefers-reduced-motion: reduce) { .wet, .line { transition: none } html { scroll-behavior: auto } }
</style>
<header><a href="#top" aria-label="Kestle, home">${mark}</a><nav aria-label="Main"><a href="#today">Today</a><a href="#early">Tell me early</a><a href="tel:+000">Call the pier</a></nav><a class="menu" href="#today">Today</a></header>
<main id="top">
  <h1 class="off">Kestle: ferries to Skerra, Holm and Far Ness</h1>
  <div class="stage" id="stage">
    <div class="layer dry"><div class="say" data-stop="1"><svg role="img" aria-label="14:10" preserveAspectRatio="none"></svg><div class="words cut" data-stop="2"><span class="one">sails to</span><span class="two">Skerra.</span></div></div></div>
    <div class="line"></div>
    <div class="day"><svg preserveAspectRatio="none" viewBox="0 0 1000 100" aria-hidden="true"><path></path></svg><ol aria-hidden="true"></ol><input type="range" min="0" max="8" value="5" step="1" aria-label="Sailings today" aria-valuetext="14:10 to Skerra sails"></div>
  </div>
  <div class="buy" aria-live="polite"><div><p class="big" id="line">14:10 sails.</p><p id="why">The tide is nearly out, so she leaves from the long pier. Allow five more minutes for the walk.</p></div><a class="go" data-stop="3" id="go" href="#early">Buy for 14:10, 9.40</a></div>
  <section id="today"><h2>Nine boats today. Seven sail.</h2><table><thead><tr><th scope="col">Leaves</th><th scope="col">For</th><th scope="col">Takes</th><th scope="col">Will it sail?</th></tr></thead><tbody></tbody></table></section>
  <section class="how" id="early"><h2>By 05:30 you know.</h2><div><p>The skipper looks at the wind, the swell and the depth at the pier at five in the morning. Any sailing in doubt is named by half past, before you have left the house.</p><p>In doubt means: do not set out yet. We say yes or no two hours before it leaves, and a ticket for a boat that does not sail is paid back the same day.</p>
    <form><label for="n">Your mobile number. We write only when a boat you chose is in doubt.</label><input id="n" name="n" inputmode="tel" autocomplete="tel" required><button>Tell me early</button><output></output></form></div></section>
</main>
<footer><p>The tide decides. We tell you early.</p><a href="#today">Today’s sailings</a><a href="#early">Tell me early</a><p>Kestle is an invented ferry line, made to show Second Nature.</p></footer>
<script>
${numerals}
const DAY = [
  { t: '05:50', to: 'Skerra', takes: 45, state: 'on', why: 'High water, light wind. The first boat, and the quiet one.' },
  { t: '07:20', to: 'Holm', takes: 25, state: 'on', why: 'High water. She leaves from the short pier, by the ice house.' },
  { t: '09:00', to: 'Far Ness', takes: 80, state: 'on', why: 'High water. Room for twelve cars; seven are taken.' },
  { t: '10:40', to: 'Skerra', takes: 45, state: 'on', why: 'The tide has turned. Nothing else to say about it.' },
  { t: '12:15', to: 'Holm', takes: 25, state: 'on', why: 'Falling water. No cars on this one: the ramp is too steep by noon.' },
  { t: '14:10', to: 'Skerra', takes: 45, state: 'on', why: 'The tide is nearly out, so she leaves from the long pier. Allow five more minutes for the walk.' },
  { t: '16:30', to: 'Far Ness', takes: 80, state: 'doubt', why: 'Wind, force 7 from the west by four. We say yes or no at 14:30. Do not set out yet.' },
  { t: '18:00', to: 'Skerra', takes: 45, state: 'off', why: 'Wind. Tickets are paid back today. The 10:40 tomorrow has room for everybody.' },
  { t: '20:15', to: 'Holm', takes: 25, state: 'on', why: 'The wind drops after seven, and there is water again at the short pier.' },
];
const $ = (s, r = document) => r.querySelector(s), hour = (t) => { const [h, m] = t.split(':').map(Number); return h + m / 60; };
const FROM = 5, TO = 21.2, tide = (h) => 0.5 + 0.5 * Math.cos(((h - 8.6) / 12.42) * 2 * Math.PI), x = (h) => 4 + ((h - FROM) / (TO - FROM)) * 92, y = (h) => 72 - tide(h) * 44;
const says = { on: 'sails.', doubt: 'is in doubt.', off: 'does not sail.' }, fare = { Skerra: '9.40', Holm: '6.20', 'Far Ness': '14.80' };
const stage = $('#stage'), dry = $('.dry'), wet = dry.cloneNode(true); wet.className = 'layer wet'; wet.setAttribute('aria-hidden', 'true'); wet.querySelectorAll('[data-stop]').forEach((e) => e.removeAttribute('data-stop')); $('svg', wet).removeAttribute('role'); dry.after(wet);
$('.day path').setAttribute('d', 'M' + Array.from({ length: 121 }, (_, i) => { const h = FROM - 1 + (i / 120) * (TO - FROM + 2); return (x(h) * 10).toFixed(1) + ' ' + y(h).toFixed(2); }).join('L'));
$('.day ol').innerHTML = DAY.map((s) => '<li data-state="' + s.state + '" style="left:' + x(hour(s.t)).toFixed(2) + '%;top:' + y(hour(s.t)).toFixed(2) + '%">' + '<b>' + s.t + '</b>' + ({ doubt: '<i>in doubt: wind</i>', off: '<i>not today</i>' }[s.state] || '') + '</li>').join('');
$('tbody').innerHTML = DAY.map((s) => '<tr data-state="' + s.state + '"><th scope="row"><span>' + s.t + '</span></th><td>' + s.to + '</td><td>' + s.takes + ' minutes</td><td>' + { on: 'Sails', doubt: 'In doubt: wind', off: 'Does not sail: wind' }[s.state] + '</td></tr>').join('');
function show(i) {
  const s = DAY[i], f = figures(s.t), high = tide(hour(s.t));
  stage.style.setProperty('--tide', high.toFixed(3));
  for (const layer of [dry, wet]) { const g = $('svg', layer); g.setAttribute('viewBox', '0 -14 ' + f.width + ' 1028'); g.style.aspectRatio = f.width + ' / ' + 1028 * 1.32; g.innerHTML = '<path fill-rule="evenodd" d="' + f.d + '"/>'; stage.dataset.state = s.state; [$('.one', layer).textContent, $('.two', layer).textContent] = s.state === 'on' ? ['sails to', s.to + '.'] : ['to ' + s.to, says[s.state]]; }
  $('svg', dry).setAttribute('aria-label', s.t);
  for (const list of [document.querySelectorAll('.day li'), document.querySelectorAll('tbody tr')]) list.forEach((e, n) => (n === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current')));
  $('.day input').setAttribute('aria-valuetext', s.t + ' to ' + s.to + ' ' + says[s.state]); 
  $('#line').textContent = s.t + ' ' + says[s.state]; $('#why').textContent = s.why; $('#go').textContent = s.state === 'on' ? 'Buy for ' + s.t + ', ' + fare[s.to] : s.state === 'doubt' ? 'Tell me at 14:30' : 'Buy for tomorrow, 10:40';
}
// The strip is a day, not a ruler: a press goes to the sailing that is nearest in time, wherever it stands on the curve.
const range = $('.day input'); let held = false;
const nearest = (e) => { const b = range.getBoundingClientRect(), p = ((e.clientX - b.left) / b.width) * 100; return DAY.reduce((a, s, i) => (Math.abs(x(hour(s.t)) - p) < Math.abs(x(hour(DAY[a].t)) - p) ? i : a), 0); };
const pick = (e) => { const i = nearest(e); if (String(i) !== range.value) { range.value = i; show(i); } };
range.addEventListener('pointerdown', (e) => { held = true; range.setPointerCapture(e.pointerId); range.focus({ preventScroll: true }); pick(e); e.preventDefault(); });
range.addEventListener('pointermove', (e) => held && pick(e)); for (const n of ['pointerup', 'pointercancel']) range.addEventListener(n, () => { held = false; });
range.addEventListener('input', () => show(Number(range.value)));
$('form').addEventListener('submit', (e) => { e.preventDefault(); $('output').textContent = 'This is an example, so nothing was sent and no number was kept.'; });
show(5);
</script>
</html>
`);
