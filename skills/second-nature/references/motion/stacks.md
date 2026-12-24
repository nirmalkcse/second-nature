# Which tool moves it

*Pick the tool for a movement, set it up so that it looks right and runs well, and avoid what breaks when old code is copied.*

Versions, licences, sizes and browser support were checked on 22 December 2026. Sizes are minified and gzipped, measured on the published files. How to wire tokens and components into a framework is in [../stacks.md](../stacks.md). Short recipes for each library are in [../motion-recipes.md](../motion-recipes.md). Frame rate, latency and how to test them are in [smoothness.md](smoothness.md). Complete starters are in `templates/motion/`.

## Contents

1. Choose
2. three.js
3. React Three Fiber
4. GSAP
5. Motion
6. CSS scroll timelines and view transitions
7. Breaks when copied from an old tutorial
8. From Blender to the page
9. Sources
10. Checks

## 1. Choose

Go down the list and stop at the first row that does the job. Each step down costs more to load, to maintain and to make accessible.

| What is needed | Start with | Go further when |
|---|---|---|
| Press, hover, menu, notice, a panel arriving | CSS: `css-motion.css` | It must follow a finger: `physics.js` |
| One thing carried from state to state or page to page | View transitions | React, interrupted halfway: Motion `layoutId` |
| Progress bar, a frame that opens, small depth on scroll | CSS scroll timelines | Several parts in a fixed order: `scroll.js` or GSAP |
| A drag, a sheet, a throw | `physics.js` | React lists put in order by hand: Motion `Reorder` |
| Several parts acting together, a short scene | `choreo.js` | An editor, morphing, long timelines: GSAP |
| A character or a mechanism | `rig.js` on SVG | An artist draws it and it has states: Rive |
| One object with studio light, no dependency | `stage.js` | A real model, several materials, a scene: three.js |
| A picture that must look photographed | A render, as an image or video | It is turned by hand: three.js |
| Cloth, rope, stacking, water | `simulate.js` | Many solid bodies in 3D: Rapier |
| A game or a large editor in 3D | three.js | A team wants an editor and physics included: PlayCanvas or Babylon |
| Film that plays the same for everyone | Video | It must react: any of the above |

What each costs, and the reason not to:

| Tool | Licence | Size, kB | Reason not to |
|---|---|---|---|
| CSS and the Web Animations API | None needed | 0 | A CSS transition starts again from rest when its goal changes; the speed is lost |
| `physics.js` 3.8, `choreo.js` 7.7, `rig.js` 9.2, `scroll.js` 6.8 | MIT, in this package | as listed | No editor, and no community answers |
| `stage.js` 20, `trace.js` 22.8, `simulate.js` 18.3 | MIT, in this package | as listed | Not a scene engine: one object or one idea |
| GSAP 3.15.1 | Own terms, free for commercial use, not open source | core 28.5, ScrollTrigger 18 | Must not be used in a no-code animation builder that competes with Webflow |
| Motion 15.0.3 | MIT | `mini` 3.4, `animate` 31, `m` with LazyMotion 40, `motion` 59 | 59 kB to fade a menu. CSS does that |
| three.js 0.188.0 | MIT | 136 typical, 230 for `three/webgpu` | A new release most months, and things are removed |
| React Three Fiber 9.8.2 | MIT | 59 on top of three | Needs React 19 below 19.4. Version 10 is a beta |
| Babylon 9.40.0 | Apache-2.0 | 297 at least | Large for one object |
| PlayCanvas 2.25.0 | MIT | 566 | The same, more so |
| Rive 2.61.0 | MIT runtime | 160 script and 1,029 wasm | Heavy for one icon. Files from the free plan show a splash screen |
| Lottie: dotlottie-web 0.84.0 | MIT | 32 script and 494 wasm | It plays, it does not react. `lottie-web` (76) had its last commit in 2024 |
| Video | None needed | By the second | No answer to a hand, no text for a screen reader, no dark theme |
| Rapier 0.21.0 | Apache-2.0 | 1,200, or 1,650 for the `-compat` build | Load it late, or do not |

Native: stay with the system. The same springs and one shared picture for all three are in `templates/motion/NativeMotion.md`.

| Platform | Use | For 3D | Reason not to |
|---|---|---|---|
| SwiftUI | Springs, `matchedGeometryEffect`, `PhaseAnimator` for stepped states, `KeyframeAnimator` for authored tracks (iOS 17) | RealityKit | SceneKit is deprecated since the 26 systems: start nothing new with it |
| Compose 1.13.1 | `animate*AsState`, `Animatable`, shared elements (stable since 1.10) | Filament, or a web view for one object (suggestion) | A shared element cannot cross into a `Dialog` or an `AndroidView` |
| Flutter | `SpringSimulation`, `Hero` | Little is ready made: use a video or a web view (suggestion) | Flutter on the web still draws with Skia, not Impeller |

**Do not start new work on** Theatre.js (last public commit 2024; its studio is AGPL), curtains.js or cannon-es (both dormant), or CSS Paint and Animation Worklets (Chromium only, or never released). Read the terms of Spline's runtime before shipping it: its package carries no licence file.

## 2. three.js

`templates/motion/three-stage.js` has all of this section in one file that was run (tested with 0.188.0). Read it next to this list.

**Colour.** Colour management is on by itself. Two things are still yours: set `texture.colorSpace = THREE.SRGBColorSpace` on colour and emissive maps that you load by hand, and leave normal, roughness, metalness and occlusion maps alone. `GLTFLoader` does both. Washed-out or muddy colour is nearly always a map with the wrong setting.

**Tone mapping.** The default is none, so bright light clips to flat white. Three choices matter:

| Setting | Looks | Use for |
|---|---|---|
| `NeutralToneMapping` | Colours stay as chosen, highlights roll off | Products, brand colours |
| `AgXToneMapping` | Softer, a little grey, bright colours go pale as film does | Places, mood, strong light |
| `ACESFilmicToneMapping` | High contrast, hues shift (orange to yellow) | Only to match older work. Fiber sets it by default |

With an `EffectComposer`, tone mapping happens in `OutputPass`. Put it last, once.

**Light in real units.** Directional light is in lux, point and spot in candela and they fall off with the square of distance. So one unit must be one metre, or a lamp that is right in one scene is black in the next. Set the light for the scene's size, then leave exposure at 1.

**One key and a room.** Give the scene one directional light that casts the shadow, and an environment for everything else. The environment does most of the work: it is what gloss reflects. A plain grey room gives plain grey plastic. Build a small studio of bright panels with dark gaps and pass it through `PMREMGenerator`, or load an HDR with `HDRLoader`. Since r188 ambient and hemisphere lights also add highlights: with an environment map, leave them out.

**Contact.** An object without a shadow where it touches the ground floats, however good its material. Use a wide soft dark patch for the sky, and a narrow dark one at the contact line. For something that stands still, add up many shadow directions once and keep the result (`groundShadow` in the template: 224 directions in about 11 ms, tested on a GTX 1660). Then `shadowMap.autoUpdate = false`.

**Shadow map.** `PCFShadowMap` is soft now. Fit the shadow camera tightly round the object, 1024 is then enough. Raise `normalBias` until the stripes go, then stop: too much and the shadow comes away from the object.

**Size.** Write the canvas size from a `ResizeObserver`, never from `window`. Cap the pixel ratio at 2 and the whole canvas at about 5 million pixels (convention here). Resizing empties the canvas, so draw again in the same callback.

**The loop.** `renderer.setAnimationLoop(fn)` while something moves, `setAnimationLoop(null)` when it is at rest. Draw once more at full sharpness as it stops. Do not leave a loop running for a still object: it empties a battery for nothing.

**Damping in the controls.** `OrbitControls` takes away a share of the speed on each `update()`, not for each second (read in the source of 0.188.0). At 120 Hz it stops about twice as soon as at 60. Turn `enableDamping` off and smooth the angle yourself with the formula in [smoothness.md](smoothness.md), section 4.

**Before the first picture.** Wait until the canvas is nearly in view and the page is idle. Build the light, then `await renderer.compileAsync(scene, camera)`, draw, and only then fade the canvas over the poster. Two limits: Firefox has no parallel compile, so it still blocks there, and since r186 compiling ahead does not draw the shadow maps. The first environment takes 0.3 to 0.5 s in one piece (tested, Windows, ANGLE), so never build it during a scroll.

**When the graphics card is taken away.** It happens on phones when the page is in the background. Listen for `webglcontextlost`: show the poster, stop the loop. On `webglcontextrestored`, three rebuilds its own buffers. What you drew into textures (environment, baked shadow) is yours to draw again.

**Leaving.** Dispose geometry, materials, every texture in them, render targets and the environment, then `renderer.dispose()` and `renderer.forceContextLoss()`. `dispose()` alone keeps the context alive, and WebKit allows 16 on a page.

**WebGL or WebGPU.** The three.js manual still calls `WebGPURenderer` experimental, and recommends `WebGLRenderer` for work that needs only WebGL 2.

| Choose | When |
|---|---|
| `WebGLRenderer` | By default. Everything in this file |
| `WebGPURenderer` from `three/webgpu`, shaders in TSL from `three/tsl` | Compute: very many particles, simulation on the card. It falls back to WebGL 2 by itself: test that with `forceWebGL: true` |

`ShaderMaterial`, `RawShaderMaterial`, `onBeforeCompile` and `EffectComposer` do not work with it, so it is a decision for the start of a project. Call `await renderer.init()` before the first `render()`.

**When not to use three.js.** If nobody can turn, open or change the object, ship a picture or a film of it. It looks better, starts at once and needs no fallback.

## 3. React Three Fiber

`templates/motion/R3FStage.tsx` is the same stage as a component (tested with fiber 9.8.2, React 19.3.1, in StrictMode). It needs `three-stage.js` and `three-stage.d.ts` beside it.

```tsx
/* the settings, as in the template */
<Canvas frameloop="demand" dpr={[1, 2]} shadows={{ type: THREE.PCFShadowMap }}
  gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}>
```

- **`frameloop="demand"`** draws when a prop changes or `invalidate()` is called. In `useFrame`, call `invalidate()` again while something still moves, and not when it has arrived.
- **`shadows` alone** (or `"soft"`) asks for a shadow type that three has retired and prints a warning. Name the type, as above.
- **Tone mapping** is ACES unless you say otherwise.
- **Never set state in `useFrame`.** Write to refs. State renders React on every frame.
- **Never make objects in `useFrame`.** A `new Vector3()` on each frame is garbage. Make it once outside.
- **What React created, it disposes.** What you created with `new`, or put in with `<primitive>`, you dispose in the effect's cleanup. StrictMode mounts twice in development: if the second mount is black, the cleanup is wrong.
- **`useGLTF`** keeps files by address. It reads Meshopt by itself. For Draco it fetches a decoder from a Google server unless you give a path: host it yourself.
- **Loading** goes in `Suspense` with the poster as fallback, and the poster has the same size as the canvas.
- One deprecation warning about `Clock` comes from fiber itself with three 0.188 (tested). It is harmless.
- `postprocessing` 6.39.6, and the React wrapper built on it, ask for three below 0.188. With those, stay on 0.187.

## 4. GSAP

`templates/motion/gsap-scene.js` is one held scroll scene with all of this (tested with 3.15.1).

**Put everything in `gsap.matchMedia()`.** What is made inside is undone when a condition stops being true: a phone is rotated, reduced motion is switched on while the page is open. Give it both versions in one place:

```js
const media = gsap.matchMedia();
media.add({ any: 'all', calm: '(prefers-reduced-motion: reduce)' }, ({ conditions: { calm } }) => {
  // build it here; return what undoes the things that are not tweens
});
// leaving the page: media.revert()
```

In React, `useGSAP` from `@gsap/react` does the cleanup, with `scope` set to a ref. Wrap handlers in its `contextSafe`, or what they make is never undone.

**ScrollTrigger, what goes wrong:**

| What you see | Why | Do |
|---|---|---|
| Starts and ends are off after a while | A font or an image arrived and moved the page | `ScrollTrigger.refresh()` after `document.fonts.ready`; sizes on every image |
| The page jumps as the scene catches | `pin` moves the element into a wrapper and fixes it | Hold it with `position: sticky` and use ScrollTrigger only as the clock. In our scene that took layout shift from 1.48 to 0 (tested) |
| Nothing sticks | An ancestor has `overflow: hidden` | `overflow: clip` |
| Pinned things tremble on a phone | The address bar changes the height | `svh` units, not `vh` |
| Second scene starts in the wrong place | Triggers were made out of order | Make them from top to bottom, or set `refreshPriority` |
| A link reached by Tab is in a step that is not shown | Focus does not scroll a held scene | On `focusin`, scroll to that step (in the template) |
| It feels late | `scrub: 2` | 0.2 to 0.5, or `true` under a trackpad (suggestion) |

**One number, then derive.** In a scene with parts that touch (a boat on water, a rope on a boat), tween one value and work out the rest in `onUpdate`. Parts tweened separately drift apart in the middle of the move.

**SVG.** GSAP keeps its own record of an SVG element's origin. If you set a rotation yourself on every frame, write the `transform` attribute, `rotate(angle x y)`, and leave GSAP out of that element (we got a boat hanging in the air otherwise).

**`quickTo`** for a follower: make it once, call it in `pointermove`. A new `gsap.to` on each event leaves hundreds of tweens fighting.

**It never quite sleeps.** A page with ScrollTrigger asks for a frame on every refresh even when nothing moves (104 a second here, 0.02 ms of script each). It draws nothing, but it is one reason to use CSS for one small effect.

## 5. Motion

`templates/motion/motion-kit.tsx` has the tokens, a card that opens, a list that closes up and a list put in order by hand (tested with 15.0.3 and React 19.3.1).

- **Wrap the app once:** `<MotionConfig reducedMotion="user">`. Transforms and layout then stop moving for people who asked for that; opacity stays. It does not design the reduced version for you: look at it.
- **Springs.** `duration` with `bounce` makes the spring finish at that moment, so it feels shorter than the same two numbers in SwiftUI. `visualDuration` is nearer. To share numbers with a native app exactly, give `stiffness` and `damping`; the kit has the line that works them out.
- **`layoutId` scales the box.** If the box changes shape, what is inside is stretched on the way. Keep one aspect ratio at both ends, and put `layout="position"` on text.
- **`mode="popLayout"`** in `AnimatePresence` lets neighbours close the gap while the old item fades. The child must accept a ref, or have a `motion` element at its root. Leaving things are made `inert` for you since 15.
- **`initial={false}`** on what is already there when the page opens. Otherwise the whole list performs on each visit.
- **Focus.** Motion moves pictures, not focus. When a card opens, send focus into it; when it closes, send it back after the list is live again.
- **`Reorder` has a keyboard** since 14.6: Space to lift, arrows, Space to drop, Escape to undo. Tell people so, in a hidden description. Someone who can only tap still needs buttons (WCAG 2.5.7).
- **Bundle.** `m` with `LazyMotion` where the first load matters. The vanilla `mini` animate for one-off moves.

## 6. CSS scroll timelines and view transitions

`templates/motion/css-motion.css` has both with their fallbacks (1.8 kB, tested in Chrome).

| | Chrome | Firefox | Safari | Without it |
|---|---|---|---|---|
| `scroll()`, `view()` timelines | 115 | 159 | 26 | The finished state, standing still |
| View transition in a page | 111 | 144 | 18 | The change is instant |
| Between pages | 126 | 162 | 18.2 | An ordinary page load |
| `linear()` springs | 113 | 112 | 17.2 | A plain curve |

**Scroll timelines**
- Write the finished state first and add the movement inside `@supports (animation-timeline: view())`. A browser without it, and a person with reduced motion, then get the whole page.
- `animation-timeline` must come after the `animation` shorthand, which resets it. This is the usual reason why nothing happens.
- Use `linear` easing. The scroll is the clock.
- Use `overflow: clip`, not `hidden`, on ancestors. `hidden` makes a new scroller and the timeline listens to that one.
- Move only `transform`, `translate`, `scale`, `opacity` and `clip-path`.
- Firefox 159 is a month or two old: many readers will have the fallback. Do not put meaning only in the movement. (estimate)

**View transitions**
- `const go = (change) => document.startViewTransition ? document.startViewTransition(change) : change();`
- A name may be used once at a time. Two elements with one name cancel the whole transition. Add the name just before, take it away after `transition.finished`.
- Name the picture, not the rounded frame round it. The browser moves a snapshot, so rounded corners in the snapshot swell and shrink. Put `border-radius` and `overflow: clip` on `::view-transition-group()`.
- Give old and new `object-fit: cover`, `width: 100%` and `height: 100%`, so that neither is stretched between two shapes.
- The page takes no clicks while it runs. Keep it under 400 ms for something people do often (convention).
- It starts from a picture, so it cannot be turned back halfway. For a gesture, use `physics.js` or Motion.

## 7. Breaks when copied from an old tutorial

Most three.js examples on the web are older than r152. In order of how often it bites (our judgement):

| In the old code | Now | Since |
|---|---|---|
| `<script src=".../three.min.js">`, `examples/js/...` | `import * as THREE from 'three'` and `three/addons/...`, with an import map or a bundler | r148, r161; minified builds went in r186 |
| `renderer.outputEncoding = sRGBEncoding`, `texture.encoding` | Delete the first (it is the default). `texture.colorSpace = SRGBColorSpace` | r152 |
| Scene is far too dark | Lights are physical now. Multiply old directional and ambient intensities by 3.14; points and spots need new values | r155 |
| `physicallyCorrectLights`, `useLegacyLights` | Delete | r155 |
| Colours wrong after adding a composer | Add `OutputPass` as the last pass | r155 |
| `RGBELoader` | `HDRLoader` | r180 |
| `PCFSoftShadowMap` | `PCFShadowMap`, which is soft | r182 |
| `new THREE.Clock()` | `new THREE.Timer()`, with `timer.update(time)` in the loop | r183 |
| `scene.add(transformControls)` | `scene.add(transformControls.getHelper())` | r169 |
| `PostProcessing` (WebGPU) | `RenderPipeline` | r183 |
| `renderAsync()` | `await renderer.init()`, then `render()` in `setAnimationLoop` | r181 |
| `GTAOPass`, `SSAOPass`, `SAOPass`, `SSRPass`, `TAARenderPass`, `Refractor`, `Water2` | Gone, with no import that works. Bake the occlusion, or stay on 0.187 | r188 |
| Fill light became shiny, or a `LightProbe` does nothing | Ambient and hemisphere light add highlights; use an environment map alone | r188 |
| `new THREE.Geometry()`, `Face3` | `BufferGeometry` | older than all of these: look for another tutorial |

Pin the exact version (`"three": "0.188.0"`), and read the migration guide for each number you pass.

Elsewhere: `framer-motion` is now `motion`, imported from `motion/react`. GSAP's paid plugins are free since 3.13, so ignore copies on file-sharing sites. `react-spring` and `react-three-fiber` without the `@` are old packages.

## 8. From Blender to the page

**In Blender.** One unit is one metre. Apply scale and rotation (Ctrl+A). Put the origin where the object turns: a lid at its hinge. Name what will move. Bake procedural materials to images, because glTF cannot carry them. Export glTF Binary (`.glb`) with modifiers applied, tangents on if there is a normal map, and no compression: that comes last.

**Then look, shrink, look again.** These ran on a 50 MB test file, with `@gltf-transform/cli` 4.5.1 and `gltfpack` 1.3.0:

```bash
node scripts/mesh.mjs raw.glb --for product          # what is wrong with it
npx gltf-transform optimize raw.glb web.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify-error 0.0005
npx gltfpack -i raw.glb -o geo.glb -cc -si 0.4 -kn -km   # shapes only: 40% of the triangles, names and materials kept
```

| File | Download | Triangles | Memory on the card |
|---|---|---|---|
| `raw.glb`, three 4096 px PNG maps | 49,593 KB | 172,800 | 256 MB |
| The first command, but with `--texture-size 2048` | 1,286 KB | 15,716 | 64 MB |
| The first command as printed | 335 KB | 15,716 | 16 MB |

At 2048 px the download fell 39 times and the memory only 4 times, because a WebP is unpacked on the card. That is the reason for KTX2, which stays compressed there: a 2048 px map with its smaller copies takes 22.4 MB unpacked and 5.6 MB as KTX2 on most phones.

```bash
gltfpack -i raw.glb -o gpu.glb -cc -tc -tl 2048      # untested here: the npm build has no KTX2, take the native one
gltf-transform uastc raw.glb gpu.glb --slots "normalTexture"   # untested here: needs the KTX-Software tools installed
```

| Choose | When |
|---|---|
| WebP, 1024 px | One object, up to three maps. No decoder to ship |
| KTX2 | Many or large maps, or phones. Adds a 248 kB decoder. Use UASTC for normal maps and ETC1S for colour |
| Meshopt | By default: unpacks fast, and compresses animation too. Decoder 7.8 kB |
| Draco | Still shapes where every kilobyte counts. Slower to open, decoder 63 kB |

Compress last, in one command. A second `gltf-transform` command on a compressed file wrote it out uncompressed (tested). Simplify until the outline changes, then go back one step: people see the outline, not the count.

**Load it:**

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)          // tested
  .setKTX2Loader(new KTX2Loader().setTranscoderPath('/basis/').detectSupport(renderer));   // copy that folder from three; no KTX2 file was loaded here
const { scene: model } = await loader.loadAsync('/web.glb');
```

**What `scripts/mesh.mjs` checks.** It opens the file with no dependencies and ends with exit code 1 if something must be fixed.

| `--for` | Download KB | Triangles | Draw calls | Memory MB |
|---|---|---|---|---|
| `hero` | 3,000 | 150,000 | 60 | 96 |
| `product` | 1,500 | 80,000 | 30 | 48 |
| `small` | 400 | 20,000 | 8 | 12 |
| `many` | 200 | 5,000 | 2 | 6 |

It stops on those four, on a missing file, and on missing normals or texture coordinates. It asks you to look at tangents, uneven texture, maps over 2048 px or not in multiples of 4, geometry that is not indexed or not compressed, size in metres, more than three layers of see-through surfaces, and more than 60 joints. For comparison, Khronos's checker for shop models allows 100,000 triangles, 5 MB and 5 materials.

## 9. Sources

- three.js: Migration Guide (github.com/mrdoob/three.js/wiki/Migration-Guide), release notes r160 to r188, the manual on WebGPURenderer and on responsive design, source of 0.188.0.
- React Three Fiber documentation: canvas, scaling performance. drei source 10.7.9.
- GSAP standard licence (gsap.com/community/standard-license). Rive pricing and runtime pages.
- Browser support: MDN browser-compat-data 8.1.14, December 2026.
- Android developers: shared elements, Compose Animation release notes, 2025 and 2026. Apple: SceneKit, RealityKit, SwiftUI documentation. Flutter: Impeller.
- Khronos: glTF asset auditor, KTX artist and developer guides. meshoptimizer: gltfpack README.
- Sizes and lines marked (tested): our own runs, December 2026, Chrome on Windows, GTX 1660.

## 10. Checks

- [ ] The first row of section 1 that does the job was taken, and the reason for going further is written down
- [ ] Versions are pinned, and the licence of each library was read
- [ ] There is a picture before the scene is ready, and the same picture if it never is
- [ ] Tone mapping and the colour space of each map were chosen, not left to chance
- [ ] The object has a contact shadow, and gloss has something to reflect
- [ ] The loop stops when nothing moves, and off screen
- [ ] The scene was removed and put back ten times: no warning about too many contexts, memory is level
- [ ] Everything made in GSAP or an effect is undone on leaving and on a change of condition
- [ ] The page was read once without scroll timelines and view transitions
- [ ] `node scripts/mesh.mjs` says READY for each model
- [ ] The reduced version was looked at, not only switched on
