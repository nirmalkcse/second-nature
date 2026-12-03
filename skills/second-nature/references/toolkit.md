# Toolkit

*Which tool to reach for, when the platform already does it, and what each library's licence allows.*

Versions and browser support were checked in December 2026. They move: confirm against the library's own documentation before relying on a detail, and check the project's existing dependencies before adding one.

**Goes further:** [motion-recipes](motion-recipes.md) (working code per library) · [performance-recipes](performance-recipes.md) (measuring and fixing) · [immersion](immersion.md) (scroll, 3D and page transitions) · [video](video.md) (product films from code) · [systems](systems.md) (token pipelines).

## Contents

1. The order to reach in
2. What the web platform now does natively
3. Motion libraries
4. Designer-made animation: Lottie and Rive
5. 3D
6. Making video from code
7. Media utilities
8. Choosing, in one table

## 1. The order to reach in

1. **What the project already uses.** A second animation library is almost never worth its weight.
2. **The platform:** CSS and the browser's own APIs (section 2); SwiftUI and UIKit animation on Apple platforms; Compose on Android.
3. **This skill's `assets/`:** `physics.js` for interruptible springs and gestures, `tactile.js` for tactile controls, `color.js` for palettes. Zero dependencies, a few kilobytes.
4. **A library,** when the job is one it is built for: sequenced timelines, shared-layout animation in React, designer-authored vector animation, 3D.

Every added dependency is weight, a licence, and an upgrade to maintain. Name the reason when adding one.

## 2. What the web platform now does natively

| Need | Native tool | Status |
| --- | --- | --- |
| Enter and exit transitions, including from `display: none` | `@starting-style`, `transition-behavior: allow-discrete` | Entry: all engines since August 2024. Exit from `display: none`: Chrome 117 and Safari 18, not Firefox, where the element disappears at once |
| Spring-like easing in CSS | `linear()` (generate with `scripts/spring.mjs`) | Widely available: all engines since December 2023 (Chrome 113, Firefox 112, Safari 17.2) |
| Modal dialogs with focus handling | `<dialog>`, `showModal()` | Widely available |
| Menus, popovers, tooltips without script | Popover API | All engines since early 2025 |
| Animating between two DOM states or pages | View Transitions: `document.startViewTransition()` | Same-document: all engines since October 2025. Cross-document: Chrome 126 and Safari 18.2; MDN's data lists Firefox 162, which was not yet the current release on 3 December 2026. An enhancement elsewhere |
| Scroll-linked animation and reveal | `animation-timeline: scroll()` / `view()` | All engines only since October 2026: use inside `@supports` as an enhancement |
| Stagger without script | `sibling-index()` | All engines since August 2026 (Firefox 154): enhancement |
| Tethering a popover to its trigger | Anchor positioning | Core is in all engines; use with a fallback position |
| Animating to `height: auto` | `interpolate-size: allow-keywords` | Chromium only: the fallback is a snap |
| Continuous corners | `corner-shape: superellipse()` | Chromium only: inside `@supports`, plain `border-radius` elsewhere |
| Imperative, interruptible animation | Web Animations API: `element.animate()` | Widely available |
| Skipping work for off-screen content | `content-visibility: auto` | All engines since 2025 |
| Knowing when a scroll has stopped | `scrollend` event | All engines since late 2025 |
| Instant next-page loads | Speculation Rules | Chromium since 109. MDN's data also lists Safari 27.3 (prefetch, no prerender; not confirmed as released) and a Firefox preview, so treat it as Chromium only. Harmless elsewhere |

The rule of thumb: enter and exit, discrete display changes, popovers, spring-shaped easing, scroll-linked reveals and page transitions no longer need a library. Reach for one for interruptible physics, shared-layout (FLIP) animation in React, complex sequenced timelines, text splitting, SVG morphing and 3D.

## 3. Motion libraries

**Motion** (formerly Framer Motion) · MIT · `motion`

- For: React (and Vue, and plain JavaScript) enter/exit, gestures, springs and shared-layout transitions.
- Entry points: `motion.div` and `AnimatePresence` from `motion/react`; `animate`, `scroll`, `spring`, `stagger` from `motion`; hooks `useScroll`, `useSpring`, `useTransform`, `useMotionValue`; the `layout` and `layoutId` props.
- Springs accept `{ type: "spring", duration, bounce }`, matching this skill's parameters.
- Not for: long multi-scene timelines, or anything CSS already does.
- Watch: client components only in the Next.js App Router. Motion+ (paid) components such as `Cursor`, `Ticker`, `AnimateNumber` and `splitText` are not in the npm package; do not generate them for someone without a licence.

**GSAP** · free under Webflow's "Standard No Charge" licence (not open source) · `gsap`

- For: sequenced timelines, scroll-scrubbed storytelling, SVG morphing, text splitting, any framework.
- Entry points: `gsap.to / from / fromTo / set`, `gsap.timeline()`, `gsap.registerPlugin()`, `ScrollTrigger`, `gsap.matchMedia()` (use it for reduced motion and breakpoints).
- All plugins, including the formerly paid ones, are free since 2025.
- Licence limit: it may not be used in a tool that lets people build animations visually in competition with Webflow. It is not MIT, so projects with licence-compatibility rules must check.
- Watch: in React, scope and clean up (`useGSAP` from `@gsap/react`, or `gsap.context().revert()`).

**This skill's `physics.js`** · MIT · no dependencies

- For: springs that keep velocity when interrupted, drag with rubber-banding and momentum, projection-based snapping, without a framework.

## 4. Designer-made animation: Lottie and Rive

| | Lottie / dotLottie | Rive |
| --- | --- | --- |
| For | Linear animation exported from After Effects | Interactive, state-driven assets: toggles, characters, icons that respond |
| Player | `@lottiefiles/dotlottie-web` (canvas, WebAssembly) for new work; `lottie-web` is mature and slow-moving | `@rive-app/canvas` and the React wrapper |
| Licence | MIT | Runtime MIT; the editor is proprietary and its free tier marks exports |
| Entry points | `new DotLottie({ canvas, src, autoplay, loop })`; `lottie.loadAnimation({ container, path, renderer, loop, autoplay })` | `new Rive({ src, canvas, stateMachine, autoplay })` (the plural `stateMachines` is deprecated in 2.57) |

Use neither for what a CSS or SVG transition can express. Both render to canvas: give them a static fallback, pause them off-screen, and stop them under reduced motion. An animation file can outweigh the page; check its size.

## 5. 3D

**Three.js** · MIT · `three`

- For: real 3D in the browser. Not for decoration CSS or a 2D canvas can do.
- Entry points: `Scene`, `PerspectiveCamera`, `WebGLRenderer`, `Mesh` with `MeshStandardMaterial`, `renderer.setAnimationLoop()`, `GLTFLoader` from `three/addons`.
- WebGPU: `WebGPURenderer` from `three/webgpu` (asynchronous: `await renderer.init()`), with shaders in TSL from `three/tsl`. Under active development.
- Watch: dispose geometries, materials and textures yourself.

**React Three Fiber** · MIT · `@react-three/fiber` with `@react-three/drei`

- For: Three.js inside a React app. Version 9 pairs with React 19.
- Entry points: `<Canvas>`, `useFrame`, `useThree`; from drei, `OrbitControls`, `Environment`, `useGLTF`.
- Watch: never set React state inside `useFrame`; mutate refs.

Design rules for 3D in an interface: it serves the subject (the product, a place, a dataset) or it goes. Cap the device pixel ratio at 2; pause when off-screen or the tab is hidden; offer a still image under reduced motion and on weak devices; keep the page usable before the scene loads. See [performance.md](performance.md).

## 6. Making video from code

Useful for product launch films, animated explainers, changelog clips and polished demos, built from the same components and tokens as the product.

| Tool | What it is | Licence | Choose when |
| --- | --- | --- | --- |
| **Hyperframes** | HTML, CSS and JavaScript rendered to MP4 by headless Chrome and FFmpeg | Apache-2.0 | Reusing real interface markup in a video, with a permissive licence. Animations must be seekable (paused timelines), not driven by the clock |
| **Remotion** | React components rendered to video | Source-available. Free for individuals, non-profits and for-profit organisations with up to 3 employees; anyone else needs a paid company licence (Remotion LICENSE.md, December 2026) | Data-driven or templated video in a React codebase. Drive everything from `useCurrentFrame()`; CSS animations and timers break rendering |
| **Motion Canvas** | TypeScript generator functions with an editor | MIT | Diagram and code explainers synchronised to a voice-over |
| **Manim** | Python mathematical animation (use the Community edition) | MIT | Mathematics, algorithms, diagrams. Poor for reproducing a real interface |

Tell the person about Remotion's licence before choosing it for a company.

## 7. Media utilities

| Tool | Does | Licence | Typical use |
| --- | --- | --- | --- |
| **FFmpeg** | Converts, trims and encodes anything | LGPL or GPL depending on the build | `ffmpeg -i in.mov -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart out.mp4` |
| **auto-editor** | Cuts silence from recordings | Public domain | `auto-editor demo.mp4 --margin 0.2sec` |
| **LosslessCut** | Trims without re-encoding, in a GUI | GPL-2.0 | For scripts use `ffmpeg -ss A -to B -i in.mp4 -c copy out.mp4` |
| **Whisper** | Speech to text | MIT | `whisper demo.mp4 --model turbo --output_format srt` |
| **WhisperX** | Faster, with word-level timing and speakers | BSD-2-Clause | Captions that follow the words |
| **rembg** | Removes image backgrounds | Code MIT. Models carry their own licences: the default, `bria-rmbg`, needs a paid BRIA agreement for commercial use (its README) | `rembg i -m <model> in.png out.png`, naming a model whose licence you have read; plain `rembg i in.png out.png` uses the default |
| **video-use** | An agent skill that edits footage into a cut | MIT; needs FFmpeg and an ElevenLabs API key, because it transcribes with ElevenLabs Scribe, so the audio is uploaded to that service | Turning raw screen recordings into a launch video |

Video on a page: caption it, do not autoplay sound, provide a poster image, serve a sensible size (`<video preload="metadata" playsinline>`), and honour reduced motion for anything that autoplays.

## 8. Choosing, in one table

| The job | Reach for |
| --- | --- |
| A hover, a press, a fade, a slide | CSS transitions |
| Something appearing or leaving | `@starting-style` and discrete transitions |
| A spring in CSS | `linear()` from `scripts/spring.mjs` |
| A drag, a sheet, a flick, a snap | `assets/physics.js` |
| A knob, a scrubber, hold-to-confirm | `assets/tactile.js` |
| Shared element between two states, in React | Motion's `layoutId` |
| Shared element between two pages | View Transitions |
| Reveal or progress tied to scroll | `animation-timeline`, with a static fallback |
| A choreographed sequence with many parts | GSAP timeline |
| An illustrated animation a designer made | dotLottie |
| An illustration that reacts to input | Rive |
| A product you can turn around | Three.js, or React Three Fiber in React |
| A launch video from the real interface | Hyperframes, or Remotion if licensed |
| A palette | `scripts/palette.mjs` |
