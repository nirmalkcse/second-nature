/**
 * second-nature · templates/motion/gsap-scene.js
 *
 * One held scene that the scroll plays: things arrive, hold still while they are read, and leave.
 * Made for gsap 3.15.1 with ScrollTrigger, tested with it. GSAP is free for commercial use under its own
 * licence (not open source): gsap.com/community/standard-license
 *
 *   <section class="scene">
 *     <div class="scene-picture"><svg …><g data-part="water">…</g><g data-part="boat">…</g></svg></div>
 *     <div class="scene-steps">
 *       <article data-step="low"><h2>Low water</h2><p>…</p></article>
 *       <article data-step="half">…</article>
 *       <article data-step="high">…</article>
 *     </div>
 *   </section>
 *
 *   import { gsapScene } from './gsap-scene.js';
 *   const scene = gsapScene(document.querySelector('.scene'));      // React: in useGSAP or useEffect, return scene.destroy
 *
 * The page works without this file: the picture stays in view (sticky) while the steps pass beside it. This CSS
 * is that page. When the script plays the scene the words stay too, and the section gets taller instead. The browser
 * does the holding, so nothing is moved in the DOM and nothing jumps as it catches (GSAP's own `pin` gave a layout
 * shift of 1.5 here; this gives none).
 *
 *   .scene          { display: grid; grid-template-columns: 1.2fr 1fr; gap: 5vw; }
 *   .scene-picture  { position: sticky; top: 0; height: 100svh; }
 *   .scene-steps    { display: grid; }
 *   [data-step]     { min-height: 100svh; align-content: center; display: grid; }
 *   .scene.is-played              { height: calc(100svh + var(--scene-run) * 100svh); }
 *   .scene.is-played .scene-steps { position: sticky; top: 0; height: 100svh; }
 *   .scene.is-played [data-step]  { grid-area: 1 / 1; min-height: 0; }
 *   @media (max-width: 700px) {
 *     .scene { grid-template-columns: 1fr; gap: 0; } .scene-picture { height: 56svh; z-index: 1; } [data-step] { min-height: 60svh; }
 *     .scene.is-played > * { grid-area: 1 / 1; } .scene.is-played .scene-steps { top: 56svh; margin-top: 56svh; height: 44svh; }
 *   }
 *
 * EDIT HERE: `parts`, below. It moves the pictures; the words are handed over for you.
 *
 * Exports: gsapScene, parts. Importing registers ScrollTrigger and nothing else.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * The sample: a tide comes in and lifts a boat off the mud. Only the water is animated; the boat and its rope are
 * worked out from it, so they can never disagree. `at(step)` is the time when a step starts to arrive, and MOVE how
 * long the picture takes to get there. Between them everything holds still, so there is time to read.
 */
const MOVE = 1.1, HOLD = 1;
export function parts(play, part, at) {
  const [rope] = part('rope'), [boat] = part('boat'), [water] = part('water'), tide = { level: 0 };
  const float = () => {
    const up = tide.level, y = -Math.max(0, up - 185), lean = -7 * (1 - gsap.utils.clamp(0, 1, (up - 70) / 115)), r = lean * Math.PI / 180; // upright first, then afloat
    water.setAttribute('transform', `translate(0 ${-up})`); boat.setAttribute('transform', `translate(0 ${y}) rotate(${lean} 330 440)`); // SVG turns about a point by itself
    const x = 330 + 128 * Math.cos(r) + 44 * Math.sin(r), top = 440 + y + 128 * Math.sin(r) - 44 * Math.cos(r); // where the bow is now
    rope?.setAttribute('d', `M560 158 Q${(560 + x) / 2 - 8} ${(158 + top) / 2 + 30 - y * 0.16} ${x} ${top}`);
  };
  play.eventCallback('onUpdate', float); float();
  play.to(tide, { level: 228, duration: MOVE, ease: 'sine.inOut' }, at('half')).to(tide, { level: 418, duration: MOVE, ease: 'sine.inOut' }, at('high'));
  return () => { for (const el of [water, boat]) el.removeAttribute('transform'); }; // whatever is not a tween is undone by hand
}

/** `build` moves the pictures, and may return what undoes it. `length`: screens of scrolling for each step (0.8 to 1.4 reads well). */
export function gsapScene(root, { build = parts, length = 1.1, scrub = 0.35 } = {}) {
  const steps = [...root.querySelectorAll('[data-step]')], names = steps.map((s) => s.dataset.step), stop = new AbortController();
  const part = (name) => [...root.querySelectorAll(`[data-part="${name}"]`)], at = (name) => names.indexOf(name) * (MOVE + HOLD) - MOVE;
  const media = gsap.matchMedia();
  let play;

  // Everything made in here is undone when a condition changes: a rotated phone, a setting switched while the page is open.
  media.add({ any: 'all', calm: '(prefers-reduced-motion: reduce)', low: '(max-height: 440px)' }, ({ conditions: { calm, low } }) => {
    play = gsap.timeline({ paused: calm || low, defaults: { ease: 'power2.out' } });
    const undo = build(play, part, at, { calm });
    play.set({}, {}, (names.length - 1) * (MOVE + HOLD) + HOLD); // the last step holds as well
    names.forEach((n, i) => play.addLabel(n, i * (MOVE + HOLD) + HOLD * 0.5));

    if (calm || low) { // no hold and no travel: the page scrolls as pages do, and the picture cuts to the state being read
      steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (t) => { if (t.isActive) play.seek(names[i], false); } }));
      play.seek(names[0], false); return undo;
    }

    root.style.setProperty('--scene-run', length * (steps.length - 1) + 0.4); root.classList.add('is-played');
    steps.forEach((s, i) => { // words leave quickly and arrive a little later. Opacity only: a screen reader still finds every step
      const start = i * (MOVE + HOLD) - MOVE;
      if (i) play.fromTo(s, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.5 }, start + MOVE * 0.38);
      if (i < steps.length - 1) play.to(s, { opacity: 0, y: -18, duration: 0.3, ease: 'power1.in' }, start + MOVE + HOLD);
    });
    const hold = ScrollTrigger.create({ animation: play, trigger: root, start: 'top top', end: 'bottom bottom', scrub }); // scrub: seconds to catch up, so a wheel's jumps are smoothed
    // A link reached with Tab in a step that is not showing brings its step with it.
    const seen = (e) => { const s = e.target.closest('[data-step]'); if (s) hold.scroll(hold.start + (hold.end - hold.start) * (play.labels[s.dataset.step] / play.duration())); };
    root.addEventListener('focusin', seen);
    return () => { undo?.(); root.removeEventListener('focusin', seen); root.classList.remove('is-played'); root.style.removeProperty('--scene-run'); };
  });
  document.fonts?.ready.then(() => { if (!stop.signal.aborted) ScrollTrigger.refresh(); }); // a late font moves every start and end

  return {
    get timeline() { return play; },
    destroy() { stop.abort(); media.revert(); },
  };
}
