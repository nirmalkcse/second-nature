# Motion recipes

*Working code to adapt for animation on the web: native CSS first, then `physics.js`, Motion, GSAP, Lottie, Three.js, and sequencing.*

[motion.md](motion.md) says what should move and why, and holds the durations and springs used below. [toolkit.md](toolkit.md) says which library to choose and what each licence allows. [gestures.md](gestures.md) covers touch behaviour and [performance.md](performance.md) the frame budget. This file is the code. Versions are the npm releases current on 3 December 2026; browser support is as of December 2026. Plain JavaScript was syntax-checked with `node --check` and the `physics.js` recipes were run in Node against stub elements; anything else carries `/* untested */`. One rule runs through every recipe: the finished state is the default, motion is an enhancement gated on `--sn-motion`, a reduced-motion query or `@supports`, and the fallback is that finished state.

## Contents

1. Native CSS and the browser
2. `assets/physics.js`
3. Motion (v15.0.3)
4. GSAP (v3.15.1)
5. Lottie, dotLottie and Rive
6. Three.js and React Three Fiber
7. Choreography
8. Task, recipe, fallback
9. Checks

## 1. Native CSS and the browser

### 1.1 Enter and exit with `@starting-style`
**Use for:** dialogs, popovers, toasts, anything that toggles `display`. **Not for:** motion that must keep velocity when re-triggered (2.1).
```css
dialog {
  opacity: 0; transform: translateY(calc(12px * var(--sn-motion)));
  transition: opacity var(--sn-dur-base) var(--sn-ease-out), transform var(--sn-dur-base) var(--sn-ease-out),
    display var(--sn-dur-base) allow-discrete, overlay var(--sn-dur-base) allow-discrete;
}
dialog[open] { opacity: 1; transform: none; }
@starting-style { dialog[open] { opacity: 0; transform: translateY(calc(12px * var(--sn-motion))); } }
```
Guard rails: the exit is the same transition reversed, so it retargets on reopen; set a shorter exit duration on the closed state ([motion.md](motion.md) section 5). `--sn-motion` is 0 under reduced motion, which leaves the fade. `@starting-style` and `allow-discrete` are in all engines (toolkit.md); `overlay` keeps the top layer during the exit and is Chromium only (Chrome and Edge 117+; web-features), so elsewhere the exit may cut. Fallback: instant show and hide.

### 1.2 A spring in CSS with `linear()`
**Use for:** fixed-start, fixed-end motion that should feel physical and stay off the main thread. **Not for:** anything a finger can grab (2.1, 3.1).

Real output of `node skills/second-nature/scripts/spring.mjs --duration 0.4 --bounce 0.2` (settles in about 542 ms, overshoots 1.5%):

```css
.chip {
  transition: transform var(--sn-dur-base) var(--sn-ease-out);   /* fallback first */
  transition: transform 542ms linear(0, 0.008 1.54%, 0.0298 3.08%, 0.0624 4.62%, 0.1034 6.15%, 0.2017 9.23%, 0.421 15.38%, 0.5257 18.46%, 0.621 21.54%, 0.7048 24.62%, 0.7763 27.69%, 0.8358 30.77%, 0.8841 33.85%, 0.9381 38.46%, 0.9637 41.54%, 0.9898 46.15%, 1.0049 50.77%, 1.0124 55.38%, 1.0147 64.62%, 1);
}
@media (prefers-reduced-motion: reduce) { .chip { transition: transform 150ms var(--sn-ease-out); } }
```
Guard rails: animate `transform` or `opacity` only. Bounce needs earned energy ([motion.md](motion.md) section 3): for a hover use `--bounce 0`. `linear()` is in all engines (Chrome 113, Firefox 112, Safari 17.2; widely available since June 2026). An older browser drops the second declaration and keeps the first, which is why the order matters.

### 1.3 Staggered entrance with `sibling-index()`
**Use for:** a first-run or marketing list of three to six items. **Not for:** menus or anything reopened ([motion.md](motion.md) section 6).
```css
@keyframes rise { from { opacity: 0; transform: translateY(calc(10px * var(--sn-motion))); } }
.list > li { animation: rise var(--sn-dur-base) var(--sn-ease-out) backwards; }
@supports (animation-delay: calc(1ms * sibling-index())) {
  .list > li { animation-delay: calc((min(sibling-index(), 6) - 1) * 40ms); }
}
```
Guard rails: `min()` caps the stagger at 200 ms; motion.md asks for 30 to 80 ms steps; `backwards` keeps items hidden during their delay. Without support the `@supports` block is skipped and the items rise together. Support: all engines since August 2026 (Chrome 138, Safari 26.2, Firefox 154; Baseline newly available, web-features).

### 1.4 Scroll-driven reveal and progress
**Use for:** a reveal or reading-progress bar tied to scroll position. **Not for:** anything that must run at a fixed time, or content that must be visible without the effect.
```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal { animation: fade-in linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
    .progress { transform-origin: 0 50%; animation: grow linear both; animation-timeline: scroll(root); }
  }
}
@keyframes fade-in { from { opacity: 0; transform: translateY(16px); } }  @keyframes grow { from { transform: scaleX(0); } }
```
Guard rails: both guards wrap the rule, so the default is the final state. Support: all engines only since 27 October 2026, when Firefox 159 joined Chrome 115 and Safari 26 (web-features), so keep it an enhancement. Fallback: static content, no bar.

### 1.5 View Transitions between states and pages
**Use for:** a shared element moving between two states or two pages. **Not for:** high-frequency changes (each one snapshots the page).
```js
const go = (update) => (document.startViewTransition ? document.startViewTransition(update) : update());
// update() flips a data attribute; CSS gives the matching element the name in each state:
// .card[data-active], .detail .hero { view-transition-name: hero; }   (unique at any instant)
```

```css
@view-transition { navigation: auto; }                /* cross-document: both pages, same origin */
::view-transition-group(hero) { animation-duration: 420ms; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```
Guard rails: a duplicated name skips the transition, so name only the live pair. Page navigations over 4 s skip it (Chrome for Developers). `animation: none` is the documented reduced-motion pattern; a short cross-fade is gentler, since the setting means less, not none. Support: same-document in all engines since October 2025 (Firefox 144); cross-document Chrome 126 and Safari 18.2, plus Firefox 162 in MDN's data, which was not yet the current Firefox on 3 December 2026 (caniuse listed 161), so treat Firefox as unsupported. Fallback: the change is instant.

### 1.6 Animating to auto height
**Use for:** accordions and disclosure. **Not for:** long lists (height is a layout property, [performance.md](performance.md)).
```css
:root { interpolate-size: allow-keywords; }
.panel { height: 0; overflow: clip; transition: height var(--sn-dur-base) var(--sn-ease-out); }
.panel[data-open] { height: auto; }
@supports not (interpolate-size: allow-keywords) {      /* grid-rows fallback works everywhere */
  .panel { height: auto; display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--sn-dur-base) var(--sn-ease-out); }
  .panel[data-open] { grid-template-rows: 1fr; } .panel > * { min-height: 0; overflow: clip; }
}
```
Guard rails: the trigger is a `<button aria-expanded>`; mark the closed panel `inert` once collapsed so hidden links cannot take focus. Set the duration to 0 under reduced motion. `interpolate-size` is Chromium only (Chrome and Edge 129+; web-features) and not Baseline, so the grid branch is the cross-browser path.

### 1.7 Web Animations API, interruptible
**Use for:** one-off fixed-path motion the person can reverse. **Not for:** velocity hand-off from a drag (2.1).
```js
let anim;
function slide(el, open) {
  if (anim) { anim.commitStyles(); anim.cancel(); }            // freeze where it is
  const from = getComputedStyle(el).transform;
  const mine = anim = el.animate({ transform: [from, open ? 'none' : 'translateY(100%)'] },
    { duration: 320, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'both' });
  mine.finished.then(() => { mine.commitStyles(); mine.cancel(); }, () => {});
}
```
Guard rails: `commitStyles()` writes the current animated value inline, so cancelling does not snap back. `finished` rejects when cancelled, hence the empty handler. Position stays continuous, speed does not. Use `duration: 0` under reduced motion. Widely available, no fallback needed.

### 1.8 FLIP by hand
**Use for:** reordering or resizing without a library. **Not for:** nested content that would stretch (use a layout library).
```js
function flip(els, change) {
  const first = els.map((e) => e.getBoundingClientRect());     // read all
  change();                                                    // write
  els.forEach((e, i) => {
    const l = e.getBoundingClientRect(), dx = first[i].left - l.left, dy = first[i].top - l.top;   // read again
    if (dx || dy) e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration: 280, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' });
  });
}
```
Guard rails: batch reads, then writes, to avoid layout thrash. Skip when `matchMedia('(prefers-reduced-motion: reduce)').matches`. Fallback: the layout change alone.

## 2. `assets/physics.js`

Exports used: `animate`, `draggable`, `SPRINGS`, `projectedProgress`. `animate` returns `{ retarget, stop, value, velocity, done, finished }` and drops bounce under reduced motion on its own.

### 2.1 An interruptible toggle
**Use for:** switches and controls pressed twice quickly. **Not for:** one-way fades (CSS is lighter).
```js
import { animate, SPRINGS } from './assets/physics.js';
let pos = 0, a = null;
const render = (v) => { pos = v; thumb.style.transform = `translateX(${v * 20}px)`; };
export function setOn(on) {
  if (a && !a.done) a.retarget(on ? 1 : 0);                    // keeps its velocity
  else a = animate({ from: pos, to: on ? 1 : 0, spring: SPRINGS.micro, onUpdate: render });
  track.setAttribute('aria-checked', String(on));              // state first, motion second
}
```
Guard rails: update `aria-checked` and the model at once. One `transform` write per frame. Under reduced motion it still reaches the end state. Fallback: `render(on ? 1 : 0)`.

### 2.2 A draggable sheet with snap points
**Use for:** bottom sheets with closed, half and full positions. **Not for:** scrolling content inside the sheet (attach `handle` to the grabber).
```js
import { draggable } from './assets/physics.js';
const h = () => sheet.offsetHeight;
const d = draggable(sheet, {
  axis: 'y', handle: grabber, initial: h(),
  bounds: () => [0, h()],
  snap: () => [0, h() * 0.5, h()],                             // full, half, closed
  onStart: () => { sheet.inert = false; },
  onSettle: (t) => { if (t === h()) sheet.inert = true; },
});
openBtn.onclick = () => { sheet.inert = false; d.animateTo(h() * 0.5); };   // no velocity, no bounce
sheet.onkeydown = (e) => e.key === 'Escape' && d.animateTo(h());
```
Guard rails: the finger drives it 1:1 and release hands velocity to a spring that snaps on the projected position ([gestures.md](gestures.md)). A button and Escape mean the gesture is never the only way. `bounds` is a function so resizing cannot strand it. Under reduced motion the drag still follows the finger; the settle loses its bounce. Fallback: toggle a class that sets `transform`.

### 2.3 Swipe to dismiss
**Use for:** a row, toast or card that leaves sideways. **Not for:** destructive actions without an undo.
```js
import { draggable, projectedProgress } from './assets/physics.js';
const w = () => card.offsetWidth;
draggable(card, {
  axis: 'x', bounds: () => [0, w()],
  onRelease: ({ value, velocity }) => (projectedProgress(value, velocity, w()) > 0.5 ? w() : 0),
  onSettle: (t) => { if (t === w()) card.remove(); },
});
```
Guard rails: deciding on projected position lets a flick dismiss and makes a slow drag travel; use about 0.5 for harmless actions and 0.85 for consequential ones (`physics.js`). Keep a dismiss button and an undo. Fallback: the button.

## 3. Motion (v15.0.3)

Package `motion`; React imports from `motion/react`, vanilla from `motion`. `MotionConfig reducedMotion`, `LazyMotion`, `useSpring` and `stagger` were checked against Motion's documentation (3 December 2026); other names are from memory. Every import below exists in 15.0.3 (tested); a kit that was run is in `templates/motion/motion-kit.tsx`.

### 3.1 Presence, layout, shared layout and gestures
**Use for:** React enter and exit, a tab indicator or card moving between positions, tap and drag. **Not for:** what CSS does, or long timelines (GSAP).
```jsx
import { motion, AnimatePresence, MotionConfig } from 'motion/react';   /* untested */
const spring = { type: 'spring', duration: 0.4, bounce: 0 };
<MotionConfig reducedMotion="user" transition={spring}>
  <AnimatePresence initial={false}>
    {open && <motion.div key="p" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }} />}
  </AnimatePresence>
  {tabs.map((t) => <button key={t}>{t}{t === sel && <motion.i layoutId="ink" className="ink" />}</button>)}
  <motion.button whileTap={{ scale: 0.97 }} />
  <motion.div drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.2} />
</MotionConfig>
```
Guard rails: `reducedMotion="user"` disables transform and layout animation and keeps opacity and colour (Motion docs). A `layoutId` must be unique on screen. Children of `AnimatePresence` need stable keys. Client components only in the Next.js App Router. Do not generate Motion+ components without a licence (toolkit.md). Fallback: render the end state without `motion`.

### 3.2 Scroll-linked values and springs
**Use for:** a progress bar, a value that follows a target. **Not for:** what `animation-timeline` (1.4) can do.
```jsx
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'motion/react';   /* untested */
function Progress() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const o = useTransform(scrollYProgress, [0, 0.05], [0, 1]), reduce = useReducedMotion();
  return <motion.div style={{ scaleX: reduce ? scrollYProgress : smooth, opacity: o, transformOrigin: '0 50%' }} />;
}
```
Guard rails: motion values bypass React state, so nothing re-renders per frame. Progress is information and stays under reduced motion, without the spring lag. `useSpring` takes a number or another motion value, then "the usual spring transition option" (Motion docs, whose one example is `stiffness`), so stiffness and damping are the safe form (convert with `spring.mjs`); add `skipInitialAnimation: true` so the bar does not spring up from 0 on load. Fallback: a static bar.

### 3.3 `LazyMotion` and the vanilla functions
**Use for:** cutting bundle size; animation outside React. **Not for:** `drag` or `layout` without loading `domMax`.
```jsx
// features.js:  import { domMax } from 'motion/react'; export default domMax
import { LazyMotion } from 'motion/react'; import * as m from 'motion/react-m';   /* untested */
<LazyMotion features={() => import('./features.js').then((r) => r.default)} strict><m.div animate={{ opacity: 1 }} /></LazyMotion>
```

Vanilla (no React): `animate('.card', { opacity: [0, 1] }, { delay: stagger(0.04), type: 'spring', duration: 0.4, bounce: 0 })` and `scroll(animate('.bar', { scaleX: [0, 1] }))` link an animation to page scroll (all three import from `motion`; `stagger` and its `startDelay`, `from` and `ease` options are in Motion's docs, `scroll(animate(…))` is from memory; untested).

Guard rails: `domAnimation` (+24 kB) covers animation, variants, exit and tap, hover and focus; `domMax` (+38 kB) adds drag, pan and layout; the full `motion` component cannot shake below about 43 kB and `m` with `LazyMotion` starts near 5 kB (Motion's own figures). Motion's docs import `m` from `motion/react-m`, not `motion/react`. `strict` throws if a full `motion` component slips in. The lazy-import path is untested: confirm it in the installed version. Gate vanilla calls on the reduced-motion query as in 7.1.

## 4. GSAP (v3.15.1, `@gsap/react` 2.1.2)

Free under Webflow's licence, plugins included (toolkit.md). Every GSAP name used below was checked against GSAP's documentation on 3 December 2026: `gsap.matchMedia()`, `SplitText`, `Flip` (`getState`, `from`, `absolute`), `ScrollTrigger.create` (`trigger`, `pin`, `scrub`, `end`, `animation`), `quickTo` and `useGSAP` (`scope`, `contextSafe`). None of it was run.

### 4.1 Timeline, ScrollTrigger and `matchMedia`
**Use for:** a labelled sequence, a pinned scrubbed story. **Not for:** a hover or a toggle.
```js
import { gsap } from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; gsap.registerPlugin(ScrollTrigger);
gsap.matchMedia().add({ ok: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 800px)' }, (ctx) => {
  const { ok, wide } = ctx.conditions;
  if (!ok) return;                                             // content stays in its final state
  gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.4 } })
    .addLabel('in').from('.title', { y: 16, opacity: 0 }, 'in')
    .from('.lede', { y: 12, opacity: 0 }, 'in+=0.08').addLabel('out', '+=0.6').to('.hero', { opacity: 0.4 }, 'out');
  if (wide) ScrollTrigger.create({ trigger: '.story', pin: true, scrub: 0.5, end: '+=1200',
    animation: gsap.timeline().to('.frame', { xPercent: -100 }) });
});
```
Guard rails: everything made inside the handler is reverted when a condition changes, so toggling reduced motion mid-session works (GSAP docs). Design the unpinned layout as the default. Check pinning on a real phone (address-bar resizing). Fallback: a normally scrolling page.

### 4.2 `Flip`
**Use for:** reorder, filter and layout-state changes in any framework. **Not for:** React shared transitions (Motion `layoutId`).
```js
import { Flip } from 'gsap/Flip'; gsap.registerPlugin(Flip);
const state = Flip.getState('.card');                          // record
grid.classList.toggle('compact');                              // change layout
Flip.from(state, { duration: 0.4, ease: 'power2.inOut', absolute: true });
```
Guard rails: run it inside the `matchMedia` handler of 4.1 or skip `Flip.from` under reduced motion. Fallback: the class toggle alone.

### 4.3 `SplitText` with accessibility
**Use for:** a headline reveal by line, word or character. **Not for:** body text, or text that must stay selectable mid-animation.
```js
import { SplitText } from 'gsap/SplitText'; gsap.registerPlugin(SplitText);
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  SplitText.create('.headline', { type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, { yPercent: 100, duration: 0.5, stagger: 0.06, ease: 'power3.out' }) });
});
```
Guard rails: the default `aria: "auto"` puts an `aria-label` on the split element and `aria-hidden` on the pieces, but nested links lose their semantics; for those use `aria: "none"` plus a visually hidden copy (GSAP docs). `autoSplit` re-splits on font load and width change; `autoSplit` and `onSplit` need v3.13 or later. Call `revert()` after the animation to shed DOM nodes. Fallback: plain text.

### 4.4 `quickTo` and `useGSAP`
**Use for:** a pointer follower; GSAP inside React. **Not for:** touch screens (no hover pointer).
```jsx
const xTo = gsap.quickTo('.dot', 'x', { duration: 0.4, ease: 'power3' }), yTo = gsap.quickTo('.dot', 'y', { duration: 0.4, ease: 'power3' });
if (matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches)
  addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });

import { useGSAP } from '@gsap/react'; gsap.registerPlugin(useGSAP);          /* untested */
function Hero() {
  const root = useRef(null);
  useGSAP(() => { gsap.from('.title', { y: 16, opacity: 0 }); }, { scope: root });   // reverts on unmount
  return <section ref={root}><h1 className="title">Title</h1></section>;
}
```
Guard rails: `quickTo` reuses one tween instead of creating one per event. The follower never replaces the real cursor cue. `scope` confines selectors; the hook reverts tweens and ScrollTriggers on unmount, which keeps React strict mode from doubling them. Animations started in event handlers need `contextSafe`. Fallback: nothing.

## 5. Lottie, dotLottie and Rive

Versions: `@lottiefiles/dotlottie-web` 0.83.2, `lottie-web` 5.13.0 (last release May 2025), `@rive-app/canvas` 2.57.1. The dotLottie names used below (`canvas`, `src`, `loop`, `autoplay`, `setFrame`, `totalFrames`, the `load` event, `DotLottie.preload()`) were checked against the type definitions shipped in 0.83.2, the `lottie-web` calls against its README and the Rive names against the 2.57.1 type definitions.

### 5.1 dotLottie and Rive: load, play in view, pause off-screen, still frame
**Use for:** a designer-made illustration or icon. **Not for:** what CSS or SVG can express, or a file larger than the page.
```js
import { DotLottie } from '@lottiefiles/dotlottie-web';           /* untested */
const canvas = document.querySelector('#anim'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lot = new DotLottie({ canvas, src: '/a/check.lottie', loop: !reduce, autoplay: false });
lot.addEventListener('load', () => { if (reduce) lot.setFrame(lot.totalFrames - 1); });
new IntersectionObserver(([e]) => { if (!reduce) e.isIntersecting ? lot.play() : lot.pause(); }).observe(canvas);
```
Guard rails: show a poster image until `load` so nothing shifts. Pause off-screen and when `document.hidden`. Under reduced motion show the final frame, since the end state carries the meaning. Give the canvas `role="img"` and a label, or `aria-hidden` if decorative. Motion that auto-plays over 5 seconds needs a pause control (WCAG 2.2, SC 2.2.2). `DotLottie.preload()` fetches the WASM early. Fallback: a static SVG or PNG. With `lottie-web`: `lottie.loadAnimation({ container, path, renderer: 'svg', loop: false, autoplay: false })` then `goToAndPlay(0, true)` on interaction (the second argument means the value is a frame). For an asset that must react to input, `new Rive({ src, canvas, stateMachine: 'Main', autoplay: true })` loads a state machine. The older `stateMachines` option and `rive.stateMachineInputs('Main')`, which returns inputs with `value` and `fire()`, still exist in 2.57.1 but are marked deprecated, so read Rive's current documentation before building on inputs. The still-frame, pause and label rules of 5.1 apply. `lottie-web` is mature and slow-moving; choose dotLottie for new work (toolkit.md). Fallback for both: the still.

## 6. Three.js (v0.188.0) and React Three Fiber (v9.8.2, drei 10.7.9)

R3F's `frameloop="demand"`, `invalidate`, `dpr` and `PerformanceMonitor` were checked against its documentation this session. The `OrbitControls` import path, constructor, `enableDamping`, `dampingFactor` (default 0.05), `change` event and `dispose()` were checked against the Three.js source; the rest of the Three.js code is from memory.

### 6.1 Turntable with damping, on-demand rendering, pause and dispose
**Use for:** a product people turn around. **Not for:** decoration CSS or a 2D canvas can do.
```js
import * as THREE from 'three'; import { OrbitControls } from 'three/addons/controls/OrbitControls.js';   /* untested */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const controls = Object.assign(new OrbitControls(camera, canvas), { enableDamping: true });
let on = true, raf = 0, last = '', then = 0; const frame = (now) => {
  controls.dampingFactor = 1 - 0.92 ** (Math.min(now - then, 50) * 0.06); then = now;   // by time, not by frame: the same at 60 and 120 Hz
  raf = 0; controls.update(); renderer.render(scene, camera);
  const p = camera.position.toArray().join();                      // keep drawing until damping settles
  if (p !== last) { last = p; wake(); }
};
const wake = () => { if (!raf && on && !document.hidden) raf = requestAnimationFrame(frame); };
controls.addEventListener('change', wake);
document.addEventListener('visibilitychange', wake);
new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(canvas);
```
Dispose on unmount: `controls.dispose()`, then `scene.traverse` calling `geometry.dispose()`, each material's `dispose()` and every texture's `dispose()`, then `renderer.dispose()` (Three.js does not free GPU memory for you). Guard rails: the loop draws only while the camera moves, never while hidden or off-screen. Cap pixel ratio at 2 (toolkit.md). Give the canvas `tabindex="0"`, arrow-key orbit and a label. Show a still first and keep the page usable before the scene loads. Do not auto-rotate under reduced motion; dragging stays, since the person makes that motion. Fallback: a same-size poster `<img>`, also used if `WebGLRenderer` fails.

### 6.2 React Three Fiber
```jsx
import { Canvas } from '@react-three/fiber';                       /* untested */
import { OrbitControls, useGLTF } from '@react-three/drei';
const Model = () => <primitive object={useGLTF('/p.glb').scene} />;
export function Viewer() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches)
    return <img src="/p.jpg" width="800" height="600" alt="Product, front view" />;
  return <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 4], fov: 35 }}>
    <Model /><OrbitControls makeDefault enableDamping enablePan={false} /></Canvas>;
}
```
Guard rails: `frameloop="demand"` draws only when props change; call `invalidate()` for changes outside React, such as controls mutating the camera (R3F's documentation says drei's controls do this for you; that damping runs to rest under `demand` was not tested here, so check it). Never set React state in `useFrame`; mutate refs. `dpr={[1, 2]}` clamps the ratio between 1 and 2; drei's `PerformanceMonitor` can lower it on slow devices. `useGLTF` caches by URL; objects you create still need `dispose()`. The reduced-motion branch treats 3D as optional; if 3D is the point of the page, stay interactive and only drop auto-rotation. Fallback: the still image.

## 7. Choreography

### 7.1 Several elements, one container
**Use for:** a first-run or hero entrance with a lead, support and decoration. **Not for:** anything reopened repeatedly.
Numbers from [motion.md](motion.md): the lead starts at 0 ms; support follows after 40 to 80 ms in 30 to 80 ms steps, the group inside about 300 ms; exit at about 70% of the enter duration with no stagger and no bounce; the container itself does not also animate.

```js
import { animate, stagger } from 'motion';                          /* untested */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const enter = { duration: reduce ? 0.15 : 0.4, ease: [0.22, 1, 0.36, 1] };
animate('.lead', { opacity: [0, 1], y: reduce ? 0 : [12, 0] }, enter);
animate('.support > *', { opacity: [0, 1], y: reduce ? 0 : [8, 0] }, { ...enter, delay: reduce ? 0 : stagger(0.05, { startDelay: 0.06 }) });
export const leave = (el) => animate(el, { opacity: 0 }, { duration: 0.28, ease: [0.22, 1, 0.36, 1] });   // 70% of 0.4
```
Guard rails: the content is already in the DOM, so a failure leaves a complete page. Nothing blocks input. Decoration only fades. Fallback: the final state.

## 8. Task, recipe, fallback

| Task | Recipe | Fallback |
| --- | --- | --- |
| Dialog or toast | 1.1 | Instant show and hide |
| Spring-feel hover or press; list arrives | 1.2; 1.3 | `cubic-bezier`; all items together |
| Reveal or progress on scroll | 1.4, else 3.2 | Static, final state |
| Shared element; accordion | 1.5 (React: 3.1); 1.6 | Instant change; grid rows, then a snap |
| Reversible one-off; reorder | 1.7; 1.8 or 4.2 | Class swap; no motion |
| Toggle, sheet, swipe | 2.1 to 2.3 | Class toggle or button |
| React enter, exit, shared layout | 3.1 | End state |
| Pinned story; headline reveal | 4.1; 4.3 | Normal scroll; plain text |
| Illustration; turnable product | 5.1; 6.1 or 6.2 | Still image; poster |
| First-run entrance | 7.1 | Final state |

## 9. Checks

- [ ] Every enhancement sits in `@supports` or a media query and leaves the final state as the default.
- [ ] Reduced motion removes travel, scale and looping and keeps fades, in CSS, WAAPI, Motion, GSAP and canvas code alike.
- [ ] Reversing any animation mid-flight does not jump.
- [ ] Only `transform` and `opacity` animate per frame, except the labelled auto-height recipe.
- [ ] Drag has a non-gesture alternative (button or key), and state updates before the animation ends.
- [ ] Each `view-transition-name` is unique at any instant and cleaned up.
- [ ] No React state is set per frame; motion values or refs carry the values.
- [ ] GSAP and Motion work is created in a scope that reverts on unmount.
- [ ] Canvas, Lottie and 3D pause when off-screen or hidden and have a still-image fallback.
- [ ] Auto-playing motion longer than 5 seconds has a pause control.
- [ ] Pixel ratio is capped at 2 and WebGL objects are disposed.
- [ ] The library choice follows [toolkit.md](toolkit.md); nothing was added that CSS or `physics.js` already covers.
