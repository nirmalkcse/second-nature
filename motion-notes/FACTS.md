**All sources were read on 2026-12-22.** No repository files were touched.
- `npm:` means `https://registry.npmjs.org/<name>/latest`.
- **BCD** means https://unpkg.com/@mdn/browser-compat-data/data.json (v8.1.14, 2026-12-17).
- **MG** means https://github.com/mrdoob/three.js/wiki/Migration-Guide.
- Sizes are my own measurements, minified + gzip in kB. I used esbuild or gzip on the published unpkg files, with peers external. They are not vendor claims.

## Most consequential
1. **three 0.188.0 shipped yesterday (12-21) and removes a lot (section B).** `postprocessing` 6.39.6 declares `three <0.188.0`, so pin three 0.187.x if you use that stack.
2. **three no longer ships `.min.js` builds (since r186).** Old CDN links to them 404 on current versions.
3. **The three.js manual still calls WebGPURenderer "experimental".**
4. **WebKit's "prefer updates near 60fps" flag still defaults to on.** Do not promise 120 Hz rAF in Safari.
5. **`backdrop-filter: url()` (liquid-glass refraction) has open bugs in Safari and Firefox.** Treat it as Chromium-only.

## A. Libraries

| Package | Version | Licence | Size | Choose when / caution | Source |
|---|---|---|---|---|---|
| three | 0.188.0 | MIT | 136 typical, 194 all; `three/webgpu` 230 | Default web 3D | npm:three |
| @react-three/fiber | 9.8.2 | MIT | 59 | React scenes; needs React >=19 <19.4; v10 is beta | npm:@react-three/fiber |
| @react-three/drei | 10.7.9 | MIT | per import | R3F helpers; peer three >=0.159 | npm:@react-three/drei |
| @react-three/postprocessing | 3.2.2 | MIT | – | R3F wrapper for the row below | npm:@react-three/postprocessing |
| postprocessing | 6.39.6 | Zlib | 19 (bloom + DoF) | WebGL effects, merged passes; three <0.188 | npm:postprocessing |
| three-mesh-bvh | 0.10.1 | MIT | 19 | Fast raycasts and collision | npm:three-mesh-bvh |
| three-gpu-pathtracer | 0.0.31 | MIT | – | Stills and beauty renders; its WebGPU tracer is "not yet stable" | https://unpkg.com/three-gpu-pathtracer@0.0.31/README.md |
| @pixiv/three-vrm | 3.7.0 | MIT | 38 | VRM avatars | npm:@pixiv/three-vrm |
| gsap | 3.15.1 | Custom, no charge, see below | core 28.5; ScrollTrigger 18; SplitText 3.6; MorphSVG 9.6 | Timelines, scroll scenes, SVG | https://gsap.com/community/standard-license/ |
| motion | 15.0.3 | MIT | mini 3.4; `animate` 31; `m`+LazyMotion 40; `motion.div` 59 | React layout, gesture, springs | npm:motion |
| lenis | 1.3.32 | MIT | 6.9 | Smooth native scroll; honours reduced motion by default | https://unpkg.com/lenis@1.3.32/README.md |
| animejs | 5.1.0 | MIT | 23 `animate`, 48 all | Framework-free timelines | npm:animejs |
| @theatre/core | 0.7.2 (2024-05) | Core Apache-2.0; **studio AGPL-3.0-only** | 35 | Avoid for new work: last public commit 2024; README says development moved to a private repo | https://github.com/theatre-js/theatre |
| @rive-app/canvas, webgl2 | 2.61.0 | MIT runtime | JS 160/168 + wasm 1,029/1,200 | Interactive state-machine art; Rive recommends webgl2. Free-plan exports show a splash screen | https://rive.app/docs/runtimes/web/canvas-vs-webgl, https://rive.app/pricing |
| lottie-web | 5.13.0 (2025-05) | MIT | 76; light 47 | Existing After Effects JSON; last commit 2024-11 | npm:lottie-web |
| @lottiefiles/dotlottie-web | 0.84.0 | MIT | JS 32 + wasm 494 | Actively released Lottie player | npm:@lottiefiles/dotlottie-web |
| @babylonjs/core | 9.40.0 | Apache-2.0 | 297 minimal | Full engine, tooling | npm:@babylonjs/core |
| playcanvas | 2.25.0 | MIT | 566 | Engine preferring WebGPU, WebGL2 fallback | npm:playcanvas |
| ogl | 1.0.11 (2025-01) | Unlicense | 14 typical, 39 all | Shader-only heroes; slow maintenance | npm:ogl |
| curtainsjs | 8.1.6 (2024-05) | MIT | 23 | DOM-synced image planes; dormant | npm:curtainsjs |
| pixi.js | 8.24.0 | MIT | 274 | 2D sprites at scale | npm:pixi.js |
| @dimforge/rapier3d-compat | 0.21.0 | Apache-2.0 | **1,644** (inlined wasm) | Serious 3D physics; lazy-load | npm:@dimforge/rapier3d-compat |
| cannon-es | 0.20.0 (2022) | MIT | 36 | Small and simple; dormant | npm:cannon-es |
| matter-js | 0.20.0 (2024) | MIT | 26 | 2D physics | npm:matter-js |
| @google/model-viewer | 4.4.0 | Apache-2.0 | 291 | One product model + AR; peer three ^0.183 | npm:@google/model-viewer |
| @gltf-transform/core, cli | 4.5.1 | MIT | build tool | Scripted glTF optimisation | npm:@gltf-transform/core |
| meshoptimizer, gltfpack | 1.3.0 | MIT | decoder 7.8 | `-cc` geometry, `-tc` KTX2 | https://raw.githubusercontent.com/zeux/meshoptimizer/master/gltf/README.md |
| draco3d | 1.5.9 | Apache-2.0 | glTF decoder wasm 63 | Smallest-geometry option (my judgement, not benchmarked) | npm:draco3d |
| KTX2 / basis | basis_universal 1.16.4-1 | MIT | transcoder wasm 248 | Many or large textures | npm:basis_universal |
| @splinetool/runtime | 2.0.259 | **No licence field or file in package: terms not confirmed** | 39 + lazy chunks | Designer-authored embeds; free web exports are watermarked | https://spline.design/pricing |
| remotion | 4.0.551 | Free for individuals, for-profits up to 3 employees, non-profits; others need a paid company licence. Remotion 5.0 terms will change | – | React to video | https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md |
| @motion-canvas/core | 3.17.2 (2024-12) | MIT | – | Explainer videos; repo commit 2026-07 but no recent release | npm:@motion-canvas/core |
| swiper | 14.5.0 | MIT | 45 | Only if CSS scroll-snap is insufficient | npm:swiper |

**GSAP terms:** Every plugin is free, including SplitText and MorphSVG, and commercial use is allowed. It is not open source. It may not be used in no-code visual animation builders that compete with Webflow. AI-generated GSAP code is explicitly allowed. https://gsap.com/community/standard-license/

**TSL / WebGPURenderer** (https://threejs.org/manual/pages/webgpurenderer.html)
- It falls back to WebGL 2 automatically; `forceWebGL: true` tests that path.
- `ShaderMaterial`, `RawShaderMaterial`, `onBeforeCompile` and `EffectComposer` do not work with it.
- WebGLRenderer is maintained and "recommended" for pure WebGL 2 apps, but gets no large new features.

**Native**

| Tech | Fact | Source |
|---|---|---|
| RealityKit | Current; iOS 13+, tvOS 26+, visionOS | https://developer.apple.com/documentation/realitykit |
| SceneKit | **Deprecated at OS 26**; Apple says use RealityKit | https://developer.apple.com/documentation/scenekit |
| SwiftUI KeyframeAnimator / PhaseAnimator | iOS 17, macOS 14, watchOS 10+. Keyframes for authored tracks, phases for stepped states | https://developer.apple.com/documentation/swiftui/keyframeanimator, https://developer.apple.com/documentation/swiftui/phaseanimator |
| Compose animation | 1.13.1 stable (2026-12-16) | https://developer.android.com/jetpack/androidx/releases/compose-animation |
| Flutter Impeller | Only engine on iOS; default on Android API 29+; default on macOS/Linux since 3.47; web still Skia | https://docs.flutter.dev/perf/impeller |

## B. three.js changes that break tutorials
Source is MG unless noted.

| Release | Change |
|---|---|
| r148 | `examples/js` removed; use `three/addons/...` |
| r152 | `outputEncoding` → `outputColorSpace` (sRGB default); `texture.encoding` → `texture.colorSpace`; `sRGBEncoding` → `SRGBColorSpace`; ColorManagement on. Colour maps need `SRGBColorSpace`; data maps do not |
| r155 | Legacy lights off. Multiply old ambient, hemisphere and directional intensities by π; point and spot are in candela (https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733). Tone mapping applies only when rendering to screen, so composers need `OutputPass` |
| r160 / r162 | AgX, then Khronos Neutral tone mapping added (https://github.com/mrdoob/three.js/releases/tag/r160, /r162). Default is still `NoToneMapping`; R3F defaults to ACES |
| r160 | `build/three.js` and `three.min.js` removed; ES modules only |
| r163 | WebGL 1 dropped; `stencil` false by default |
| r169 | `scene.add(transformControls.getHelper())`, not the controls |
| r171 | Import from `three/webgpu` and `three/tsl` |
| r180 | `RGBELoader` → `HDRLoader` |
| r181 | `renderAsync()` deprecated; use `setAnimationLoop` or `await renderer.init()`. Rough PBR materials look brighter |
| r182 / r186 | `PCFSoftShadowMap` deprecated (WebGL), then removed (WebGPU); `PCFShadowMap` is now soft |
| r183 | `PostProcessing` → `RenderPipeline`; `Clock` → `Timer`; retune WebGPU shadow bias |
| r185 | Premultiplied alpha changed in WebGPURenderer; set an opaque background if blending breaks |
| r186 | Minified builds removed; CommonJS deprecated (https://github.com/mrdoob/three.js/releases/tag/r186). `Object3D.dispose()` exists: call `super.dispose()`. `SimplifyModifier.modify()` is async |
| r187 | PMREM rewritten, `CubeUVReflectionMapping` removed; reflections shift slightly |
| r188 | **Removed:** GTAOPass, SAOPass, SSAOPass, SSRPass, TAARenderPass, SavePass, Refractor, Water2, GammaCorrectionShader, WebGL ProgressiveLightMap. `LightProbe` no longer lights. Ambient and hemisphere lights now add specular, so lower fill intensity when also using an environment map. AO looks weaker on bright and metal surfaces |

- **Still present in 0.188.0:** EffectComposer, RenderPass, UnrealBloomPass, BokehPass, OutlinePass, SMAAPass, FXAAPass, OutputPass (https://unpkg.com/three@0.188.0/?meta).
- **`WebGLRenderer.setEffects()`** exists and needs a half-float or float `outputBufferType` (https://unpkg.com/three@0.188.0/src/renderers/WebGLRenderer.js).
- **drei, fiber, three-vrm, pathtracer:** a static scan found no broken named imports against 0.188.0. I did not run them.

## C. Browser support
All rows from BCD unless noted. Edge matches Chrome in every row except where noted. Current stable: Chrome 159, Firefox 162, Safari 27.3.

| Feature | Chrome | Firefox | Safari / iOS |
|---|---|---|---|
| `animation-timeline`, `scroll()`, `view()`, `animation-range` | 115 | **159** | 26 |
| Scroll-triggered (`timeline-trigger`, `animation-trigger`) | 146 | no | no |
| View transitions, same document | 111 | 144 | 18 |
| View transitions, cross document | 126 | **162** | 18.2 |
| `view-transition-class` | 125 | 144 | 18.2 |
| Nested groups (`view-transition-group`) | 140 | no | no |
| Element-scoped transitions | 147 | no | no |
| `linear()` | 113 | 112 | 17.2 |
| `@starting-style` | 117 | 129 | 17.5 |
| `transition-behavior: allow-discrete` | 117 | 129, **not for `display`** | 17.4 |
| `interpolate-size` | 129 | no | preview only |
| `calc-size()` | 129 | no | no |
| `offset-path` | 55 | 72 | 15.4 |
| `offset-path` with basic shapes | 116 | 122 | 18 |
| `shape()` | 135 | 148 | 18.4 |
| `corner-shape` | 139 | preview only | **27.3** |
| WebGPU | 113; Linux 144 (Intel Gen12+ only); Android 121 | 141 Windows; 145–147 Apple-silicon Mac; no Linux, Intel Mac or Android | 26 |
| OffscreenCanvas (incl. `getContext`) | 69 (Edge 79) | 105 | 16.4 |
| `requestVideoFrameCallback` | 83 | 132 | 15.4 |
| VideoDecoder | 94 | 130 | 16.4 |
| ImageDecoder | 94 | 133 | 27.3 |
| CSS Paint worklet | 65 (Edge 79) | no | no |
| HTML-in-canvas (`drawElementImage`) | 157 | no | no |
| `prefers-reduced-motion` | 74 (Edge 79) | 63 | 10.1 / 10.3 |
| `scheduler.yield()` | 129 | 142 | no |
| Long Animation Frames | 123 | no | no |
| `backdrop-filter` | 76 (Edge 79) | 103 | 18 unprefixed, 9 `-webkit-` |

- **Animation Worklet:** no BCD entry. Chrome Status shows "Origin trial", last updated 2022. Do not use. https://chromestatus.com/api/v0/features?q=AnimationWorklet
- **HTML-in-canvas:** current markup is `<canvas content="drawable">` with `drawable` children. https://developer.chrome.com/blog/html-in-canvas
- **`backdrop-filter: url()`:** open bugs at https://bugs.webkit.org/show_bug.cgi?id=245510 and https://bugzilla.mozilla.org/show_bug.cgi?id=1961378. BCD has no separate entry for SVG references in `filter`: not confirmed.

## D. Performance

| Fact | Source |
|---|---|
| 60 Hz = 16.7 ms per frame, including browser work. 120 Hz = 8.3 ms (my arithmetic) | https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate |
| INP at p75: good ≤200 ms, poor >500 ms | https://web.dev/articles/inp |
| iOS Low Power Mode caps rAF at 30 fps, intentionally | https://bugs.webkit.org/show_bug.cgi?id=215745 |
| WebKit also halves rAF for un-interacted cross-origin iframes and aggressive thermal mitigation | https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/platform/graphics/AnimationFrameRate.cpp |
| "Prefer near 60fps" defaults to true, except visionOS (main branch) | https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml |
| iOS max canvas area 8192 × 8192 px | https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/html/CanvasBase.cpp |
| Total iOS canvas memory: reports cite 384 MB and just over 200 MB (iPhone SE). Current limit not confirmed | https://bugs.webkit.org/show_bug.cgi?id=195325 |
| WebKit allows 16 live WebGL contexts per page, 4 in workers | https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/html/canvas/WebGLRenderingContextBase.cpp |
| Draw calls: 1,000 "very maximum", ideally a few hundred (R3F docs) | https://raw.githubusercontent.com/pmndrs/react-three-fiber/master/docs/advanced/scaling-performance.mdx |
| Per commerce model (Khronos auditor defaults): ≤100,000 triangles, ≤5 MB, ≤5 materials. Not a whole-scene budget | https://raw.githubusercontent.com/KhronosGroup/gltf-asset-auditor/main/README.md |
| Mipmaps add about 33% memory | https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices |
| ASTC 4x4 = 16 bytes per 4×4 block; ETC1 RGB = 8 | https://raw.githubusercontent.com/KhronosGroup/3D-Formats-Guidelines/main/KTXDeveloperGuide.md |
| KTX2 example: 13 MB JPG+PNG file uses 96 MB on GPU; as KTX2, 10 MB and 21 MB | https://raw.githubusercontent.com/KhronosGroup/3D-Formats-Guidelines/main/KTXArtistGuide.md |
| Checking compile status blocks. `compileAsync()` uses `KHR_parallel_shader_compile` (Chrome 76, Safari 14.1; **not Firefox**) | https://unpkg.com/three@0.188.0/src/renderers/WebGLRenderer.js, BCD |
| DPR 3 = 9× the pixels; the three manual suggests capping total pixels (example 3840×2160) | https://threejs.org/manual/pages/responsive.html |
| R3F defaults to `dpr={[1, 2]}`; use PerformanceMonitor to step down | https://raw.githubusercontent.com/pmndrs/react-three-fiber/master/docs/API/canvas.mdx |

**Texture arithmetic (mine), 2048² with mips:** RGBA8 22.4 MB; ASTC/BC7 5.6 MB; ETC1 RGB 2.8 MB. Formula: width × height × bytes per pixel × 1.33.

A published triangle budget for whole web scenes: not confirmed.

## E. Accessibility
Criteria text: https://www.w3.org/TR/WCAG22/

| SC | Level | Threshold |
|---|---|---|
| 1.4.2 Audio Control | A | Autoplay audio over 3 s needs pause/stop or its own volume control |
| 2.2.2 Pause, Stop, Hide | A | Motion that starts automatically, lasts **over 5 s** and sits beside other content needs pause, stop or hide. Auto-updating content has no 5 s allowance |
| 2.3.1 Three Flashes | A | ≤3 flashes in any 1 s, or below threshold. General flash: ≥10% relative-luminance change with the darker state below 0.80. Area limit: 25% of a 10° field, i.e. 25% of 341×256 px = 21,824 px |
| 2.3.3 Animation from Interactions | AAA | Interaction-triggered motion can be disabled unless essential |
| 2.5.1 Pointer Gestures | A | Multipoint or path gestures need a single-pointer, non-path alternative |
| 2.5.4 Motion Actuation | A | Tilt/shake needs a UI alternative and an off switch |
| 2.5.7 Dragging | AA | Dragging needs a single-pointer, non-drag alternative |

**Vestibular evidence**
- 35.4% of US adults 40+ (69 million) showed vestibular dysfunction, measured by a balance test, not by reaction to animation. https://pubmed.ncbi.nlm.nih.gov/19468085 (search extract only)
- W3C names parallax and scroll-moved elements as triggers; reactions include nausea, migraine and needing bed rest. https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- WebKit lists scaling/zooming (including dolly zoom with blur), spinning/vortex, and multi-speed or multi-directional movement. https://webkit.org/blog/7551/responsive-design-for-motion/
- In an 86-person parallax study, 2 participants had motion sickness, and parallax did not significantly improve overall experience. https://uxpajournal.org/wp-content/uploads/sites/7/pdf/JUS_Frederick_Feb2015.pdf (search extract only)
- A numeric "safe" speed or distance for motion: not confirmed in any source I read.
