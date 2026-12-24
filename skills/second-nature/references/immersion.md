# Immersion

*The craft of absorbing, soothing pages: scroll narratives, depth, 3D, sound and page transitions, and the constraints that keep them usable.*

[aesthetics.md](aesthetics.md), section 10, says what calm is and why; [motion.md](motion.md) and [performance.md](performance.md) hold the values and the budgets; [toolkit.md](toolkit.md) says which library and what the platform does natively, and its support table is not repeated here. [sensory.md](sensory.md) covers sound and touch, [imagery.md](imagery.md) the media itself, [video.md](video.md) making the film that a scroll scene plays, and [platforms/emerging.md](platforms/emerging.md) spatial computing. This file is the craft of sustained absorption on a screen. It does not cover game interfaces or full VR. Support statements are as of December 2026 and were taken from [toolkit.md](toolkit.md) unless dated; the code was not run.

**Goes further:** [principles/judging](principles/judging.md) (presence).

## Contents

1. What immersion is
2. What breaks it
3. When it serves the subject
4. How well-known immersive pages are built
5. Ground rules: never take the scroll
6. Scroll-driven animation
7. Sticky scenes and scroll snap
8. Image sequences and video scrubbing
9. Depth, parallax and full-bleed media
10. View Transitions
11. 3D, WebGL and WebGPU
12. Pointer, ambient motion, sound and space
13. Loading strategy and cost
14. Soothing, specifically
15. Skeleton: a scroll-told product page
16. The calm immersion pass
17. Checks

## 1. What immersion is

Three older ideas are usually run together. Keep them apart, because each suggests a different lever.

| Idea | What it says | Lever | Evidence |
| --- | --- | --- | --- |
| Presence | The sense of being in a mediated place; it grows with vividness, interactivity and consistent responses (Slater & Wilbur 1997; Witmer & Singer 1998) | Coherent depth, responses that match the person's input | **B**: mostly questionnaires, mostly VR |
| Flow | Absorption in a task whose challenge matches the person's skill, with clear goals and feedback (Csikszentmihalyi 1990) | Control and feedback, not spectacle | **B**: well replicated, but measured on activities, not on pages |
| Narrative transportation | Being carried into a story, with attention, imagery and feeling engaged together; transported readers hold story-consistent beliefs more strongly (Green & Brock 2000) | A story with a shape: a person, a place, a change | **B**: lab studies with text, not scroll pages |

Nobody has measured these on scroll-told product pages with a replicated design, so treat every claim that "immersive pages convert better" as folklore (**D**) unless it names its test. What the three share is useful: absorption happens when attention is held without effort, and it ends the moment the person is made to notice the medium.

## 2. What breaks it

| Break | Why it ends absorption | Remedy |
| --- | --- | --- |
| Latency | A response later than about 100 ms stops feeling caused by the person ([performance.md](performance.md), section 1) | Scroll-linked effects on the compositor; preload the next scene |
| Inconsistency | A rule that holds for three scenes and fails in the fourth reads as a fault | One depth model, one tempo, one direction of travel for the whole page |
| Interruption | A cookie banner, a chat widget or a pop-up in the middle of a scene | Defer them until the story ends or is left |
| Unreadable text | Text over moving media is a task, and a task replaces the story | Section 9 and the contrast rules there |
| Lost control | The page scrolls at its own speed, or the back button does not work | Section 5 |
| Surprise motion | A sudden sweep or zoom spikes arousal | Slow, predictable, small ([motion.md](motion.md), section 10) |
| A seam in the medium | Visible loading, a jump, a flash of unstyled content | Poster first, reserved space, no layout shift |

## 3. When it serves the subject

Immersion is a cost the person pays in time and attention. Spend it only where the subject repays it.

| The subject or job | Immersive? | Why |
| --- | --- | --- |
| A physical product that can be turned, opened, compared | Yes | The detail is spatial; scroll or drag can show it |
| A story with a sequence: a place, a journey, a case study, a launch | Yes | Scroll is a natural timeline, and order carries meaning |
| A place or a collection: a venue, a trail, an exhibition | Yes | Depth and atmosphere are the product |
| A tool that is itself spatial: maps, 3D, music, design | Yes, in the tool | The immersion is the work, and the person controls it |
| A brand film or a calm landing page | Moderate | Fine if it is short, skippable and the content is readable without it |
| Documentation, reference, pricing | No | People scan and search; motion is latency |
| Checkout, sign-up, forms | No | Every added second costs completion ([flows.md](flows.md)) |
| Dashboards and daily tools | No | Seen hundreds of times; [motion.md](motion.md), section 2 |

Test: if a person who wants one fact can get it in a few seconds without watching, the immersion may stay. If the fact is behind the scene, remove the scene.

## 4. How well-known immersive pages are built

Primary sources do not exist: these pages are closed code. What follows is what developers who inspected and rebuilt them have written. Marks: documented (in a specification or official docs), reported (an outside account), observed (anyone can see it in the browser's network panel and element inspector).

| Technique | Status | What it is |
| --- | --- | --- |
| Scroll position mapped to a frame number, the frame drawn onto a `<canvas>` | Reported: tutorials and a GSAP forum thread rebuild a well-known earbud product page this way, and the frames are visible in the network panel as numbered JPEG files (observed) | A tall page, a fixed canvas, one image per scroll step; no video decoder involved |
| Sticky sections that hold a scene while the person scrolls through it | Documented: `position: sticky` is standard | A tall wrapper, a sticky child at `top: 0` |
| Text and buttons layered over the canvas and changed on scroll | Reported: a developer forum thread says the overlay is synchronised by hand to the background | A separate layer, so the media can be compressed freely |
| Video scrubbing: setting `video.currentTime` from the scroll position | Reported by tutorials; the cost is in section 8 | Works only with video encoded for seeking |
| Frames loaded lazily, nearest first | Reported in rebuilds, not confirmed for the original | Avoids downloading every frame before first paint |

What no source confirms is how the original pages preload or decode frames, or what fallbacks they have. Do not copy numbers (frame counts, scroll distances) from a rebuild as if they were Apple's. Reproduce the idea, then budget it yourself (section 13).

## 5. Ground rules: never take the scroll

Scrolljacking changes how fast a page scrolls and sometimes in which direction. Nielsen Norman Group tested it (NN/g 2023, Sara Paul): most participants were at least mildly disoriented, goal-driven people lost time and grew frustrated, the worst case was altered scroll speed or direction combined with text that had to be read, problems grew on small screens, and some people thought a page had ended when new content stopped appearing. The article concludes it does more harm than good and, where it is kept, advises using it only to reveal valuable information or support storytelling, testing the scroll rate with people, keeping normal-scrolling sections, never changing direction, keeping important text out of it, and generally avoiding it on mobile. Grade **B**: a qualitative study, consistent with years of practitioner reports.

So:

- **The browser owns the scroll.** Never call `preventDefault()` on `wheel` or `touchmove` to drive the page. Scroll-linked effects read the scroll position; they do not set it. Native scroll physics (momentum, rubber-banding, the scrollbar, find-in-page, anchor links) are part of the interface people already know.
- **Distance is the pacing tool.** A scene that needs more time gets more height, not a lock. The person can then go faster or slower and the scene follows.
- **Everything is reachable without the effect.** Content must read in a plain, static order with no script and no animation support (section 15).
- **Keyboard and screen-reader paths are the same page.** Pinned scenes keep a logical focus order: the DOM order is the reading order, and visual re-ordering by CSS must not contradict it (WCAG 2.2, SC 1.3.2 and 2.4.3). Focus must never land on an element hidden inside a scene that has scrolled away.
- **Sticky navigation stays.** NN/g found people recover from a confusing scene through a persistent header. Keep a way out and a way back to the top.
- **Reduced motion removes the scene's travel, not its content** (section 6).

## 6. Scroll-driven animation

Native in all engines since 27 October 2026, when Firefox 159 joined Chrome 115 and Safari 26 (web-features; [toolkit.md](toolkit.md), section 2): `animation-timeline: scroll()` ties an animation to a scroller's progress, `view()` to an element's travel through the viewport, and `animation-range` chooses the part of that travel. It runs off the main thread for `transform` and `opacity` (not for `view()` in Firefox: bug 1818346, open), so it does not jank when the page is busy, which a scroll listener does.

Use it as an enhancement behind `@supports`, written so the unsupported result is the finished, static state. Support is recent, so some people's browsers will not have it.

```css
.reveal { opacity: 1; transform: none; }            /* the fallback is the final state */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: reveal linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 30%;           /* done by the time 30% of it has crossed */
    }
    @keyframes reveal { from { opacity: 0; transform: translateY(24px); } }
  }
}
```

- **A reveal is not a requirement.** If the content is invisible until its animation runs, a failure hides it. Default to visible and animate from a start state that the keyframes define.
- **Animate `transform` and `opacity`.** The scroll timeline gives no escape from the cost of layout ([performance.md](performance.md), section 2).
- **Under reduced motion keep the fade, drop the travel,** and give the progress effects (a bar, a counter) a static value ([motion.md](motion.md), section 10).
- **Fallback for older engines** (reported by developers, not tested here): an `IntersectionObserver` that adds a class once, with a CSS transition. Do not write a scroll listener that computes progress on every event.

## 7. Sticky scenes and scroll snap

A scene is a tall wrapper with a sticky child. The wrapper's height is the scene's duration; the child holds still while the page moves through it.

```css
.scene { block-size: 300svh; }                          /* three screens of "time" */
.scene > .stage { position: sticky; inset-block-start: 0; block-size: 100svh; overflow: clip; }
```

- **`svh`, not `vh`,** so the mobile address bar does not resize the stage ([SKILL.md](../SKILL.md) floor).
- **Never `overflow: hidden` on an ancestor of a sticky element:** it becomes the element's scroll container and `position: sticky` stops working. Use `overflow: clip`, and check every ancestor.
- **Keep scenes short:** about one to three screens of height each (convention). A scene several thousand pixels long is a scrolljack in practice, because the person cannot tell whether anything is happening.
- **Scroll snap** (`scroll-snap-type: y proximity`, `scroll-snap-align: start`) is native and all engines. Prefer `proximity` to `mandatory`: mandatory snapping makes tall content unreachable and takes the position away from the person. Do not set `scroll-snap-stop: always` on a long run of sections, which stops a fast flick at each one.
- **Do not pin text.** A caption that is sticky over a scene must be short and never taller than the viewport at 200% zoom (WCAG 2.2, SC 1.4.4 and 1.4.10); otherwise it is cut off.

## 8. Image sequences and video scrubbing

Both turn scroll position into a frame. They differ in cost.

| | Image sequence on canvas | Video scrub (`currentTime`) |
| --- | --- | --- |
| Smooth backwards and forwards | Yes: any frame is one image | Only if the video is encoded for seeking |
| Download | Large: every frame is a separate image | One file, far smaller for the same length |
| Decoder cost | None, but each image is decoded when drawn | Seeking decodes from the last keyframe forward |
| Memory | Width × height × 4 bytes per decoded frame: a 1920 × 1080 frame is about 8 MB | One decoded frame at a time, plus the decoder |
| Fallback | A single still | The poster |

- **Seeking cost.** A compressed video stores a full frame (a keyframe) every so often and the frames between as differences. To show an arbitrary frame the decoder starts at the previous keyframe and decodes forward. With a keyframe every few seconds, a scrub stutters. For a scrub-targeted file, encode every frame as a keyframe or with a short interval: `ffmpeg -i in.mp4 -c:v libx264 -g 1 -crf 22 -an out.mp4`, or `-g 12` for a smaller file with some latency (the `-g` flag sets the keyframe interval, the group-of-pictures size, in FFmpeg; the values are this library's working numbers, estimate; the command was not run). The file is larger, which is the price.
- **Ease the scrub.** Do not set `currentTime` directly from every scroll event: smooth the target with a spring ([motion.md](motion.md), section 3) or a lerp in one `requestAnimationFrame` loop, and skip a write if the new time is within a frame of the last.
- **Sequences:** keep them short (dozens of frames, not hundreds), resize to the canvas's real pixel size at a device pixel ratio no higher than 2, and draw with `drawImage` only when the frame index changes. Decode ahead with `createImageBitmap` or `img.decode()`, and release the bitmaps you no longer need: the memory table above is why long sequences crash phones. There is no number to quote for a canvas limit; browsers and devices differ, so test on a real mid-range phone.
- **Prefer neither** when a short looping, muted `<video>` inside the page (not scrubbed) tells the story. It is cheaper, it can be paused, and it is accessible by the rules in [video.md](video.md).

## 9. Depth, parallax and full-bleed media

- **Depth comes from layers that agree:** one light and layered shadows ([premium.md](premium.md), section 2), blur that grows with distance (a few pixels, never animated at large area, [performance.md](performance.md), section 4), scale that agrees with position. Layers that disagree read as a collage.
- **Parallax with restraint.** Moving a background at a different rate to the foreground creates depth, and a large difference in rates is a known trigger for vestibular discomfort, which is why browsers expose `prefers-reduced-motion`. Keep the rate difference small (background at about 80 to 90% of the foreground's speed, convention) and remove it under reduced motion. Never parallax text people are reading.
- **Full-bleed media** fills the width and is art-directed per breakpoint, not just cropped: use `<picture>` with different crops, or `object-position` set to the subject, so a landscape photograph's subject is not cut out on a phone ([imagery.md](imagery.md)).
- **Text over media must pass 4.5:1 for body text and 3:1 at large size** (WCAG 2.2, SC 1.4.3) at every point where the media changes, not at the average. Use an eased scrim ([premium.md](premium.md), section 4, `.sn-scrim`) behind the text, or put the text on a solid panel. A video's brightest frame is the test frame. Measure with `scripts/palette.mjs --check` against the worst frame.
- **Reserve space** with `aspect-ratio` and a background colour from the image, so the media arriving shifts nothing.

## 10. View Transitions

Same-document View Transitions (`document.startViewTransition()`) are in all engines since October 2025, and cross-document ones (`@view-transition { navigation: auto; }`) in Chrome 126 and Safari 18.2; MDN's data lists Firefox 162, which was not yet the current release on 3 December 2026, so they are an enhancement elsewhere ([toolkit.md](toolkit.md), section 2). They are the right tool for continuity: a card growing into its page, a persistent header that does not flash.

```css
@view-transition { navigation: auto; }                 /* cross-document; ignored where unsupported */
.card-media { view-transition-name: hero; }            /* one element per name per page */
::view-transition-group(root) { animation-duration: var(--sn-dur-slow); }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 0.01ms; }
}
```

- **Names must be unique on the page,** or the transition is skipped. Assign them at the moment of use for lists.
- **Keep the transition under about 400 ms** (section 14), so the next page is not held back by the show.
- **The page must be usable at the old state's end:** while a same-document transition runs, the page is shown as snapshots and does not take pointer input (reported by developers, unverified here), so a long one is a lock.
- **The fallback is no transition,** which is already a correct page.

## 11. 3D, WebGL and WebGPU

Real 3D belongs where the subject is spatial ([toolkit.md](toolkit.md), section 5, for Three.js and React Three Fiber and their rules). The format and delivery choices:

| Need | Use | Status and cost |
| --- | --- | --- |
| A model people can turn, on the web | glTF 2.0 (Khronos) via Three.js, or Google's `<model-viewer>` web component | `<model-viewer>` is Apache-2.0 (from memory, unverified this session). Compress meshes and textures (Draco or meshopt, KTX2); a 20 MB model is a failed page |
| A model on an Apple device, in the room | USDZ with AR Quick Look: `<a rel="ar" href="chair.usdz"><img src="chair.jpg" alt="..."></a>` | Documented by Apple, Safari on iOS and iPadOS (from memory, markup unverified this session) |
| A native `<model>` element | Safari only: MDN's data lists Safari 27 on macOS and iOS, marked experimental, and no support in Chrome or Firefox, where it is an unknown element (December 2026). It reached visionOS earlier, in Safari 26 (reported) | Feature-detect (`'HTMLModelElement' in window`, from memory, unverified) and keep a poster inside as the fallback. A custom tag named `model` can now break in Safari (a WebKit bug report, October 2026, reported) |
| A shader, a particle field, a soft gradient that moves | WebGL, or WebGPU in Three.js (`three/webgpu`) | WebGPU is not in every browser and device (web-features still lists it as limited, with no Firefox release counted, December 2026): detect and fall back to WebGL, then to a still |

- **A 3D scene is a poster first.** Render the poster at build time, show it at once, and load the scene on intersection (section 13).
- **Give the scene an accessible name and a text equivalent** (what it shows and what the controls do); a `<canvas>` is invisible to a screen reader.
- **Controls have a keyboard path:** arrow keys rotate, plus and minus zoom, Escape leaves the focus.
- **Never capture the scroll wheel inside a 3D view** unless the person has clicked into it. A page that stops scrolling when the pointer crosses a model is a trap.
- **Cap the device pixel ratio at 2, pause when hidden or off-screen,** and offer a stop control ([performance.md](performance.md), section 10).

## 12. Pointer, ambient motion, sound and space

- **Pointer effects follow, they do not take over.** A subtle tilt or a light that follows the pointer is fine ([delight.md](delight.md)). Never hide the system cursor, add lag to it, or replace it on an interface that people must click precisely. Gate on `(hover: hover) and (pointer: fine)`; touch has no pointer to follow.
- **Ambient motion** (drifting light, slow gradient, particles, a looping background video) is the commonest cause of "calm" turning into "busy". Make it slow (a cycle of 20 s or more, convention), low-contrast, small in area, and off by default under reduced motion. WCAG 2.2, SC 2.2.2 requires a way to pause, stop or hide moving content that starts automatically, lasts more than 5 seconds and sits alongside other content (Level A). Put the control on the page, reachable by keyboard, and pause off-screen and in a hidden tab. Use different clocks and phases, not one loop, so it does not read as a machine ([motion.md](motion.md), section 9).
- **Sound is opt-in.** Never start sound on load; a browser will usually block it anyway, and WCAG 2.2, SC 1.4.2 requires a control for audio that plays more than 3 seconds. A visible, labelled toggle, off by default, remembered, with a first sound that is quiet ([sensory.md](sensory.md), [delight.md](delight.md), section 7). Everything that sound conveys is also in text.
- **Spatial computing** changes the rules: depth is real, comfort limits are physical, and the person's gaze and hands are the pointer. Take the guidance in [platforms/emerging.md](platforms/emerging.md); do not port a scroll narrative to a headset.

## 13. Loading strategy and cost

- **Poster first.** The first paint is a still that carries the page's meaning; the effect enhances it. A failed script then leaves a finished page, not a blank one.
- **Progressive enhancement in order:** HTML and CSS, then the scroll-driven CSS, then JavaScript effects, then 3D and sequences. Each layer is optional.
- **Start on intersection.** Create the canvas, decode the frames or load the model when the scene is about to enter (`IntersectionObserver` with a `rootMargin` of about one screen). Pause the loop and stop the video when it leaves.
- **Mark media for the browser:** `loading="lazy"` and `decoding="async"` on images, `preload="none"` with a `poster` on video until it is needed, `fetchpriority="high"` on the one image that is the Largest Contentful Paint.
- **Memory:** budget decoded pixels (width × height × 4 bytes), release bitmaps and textures, and dispose Three.js geometries, materials and textures.
- **Data and battery:** a hero that costs several megabytes is a decision made for people on mobile data. Honour `Save-Data` where available (Chromium, reported) and drop to the still. The `prefers-reduced-data` media query is in no browser as of December 2026 (web-features), so do not rely on it. Pause everything in Low Power Mode where the browser tells you.
- **Budget:** the page must meet the Core Web Vitals in [performance.md](performance.md), section 1, with the effects on, on a mid-range phone. If it cannot, cut frames, shorten scenes or drop the effect.

## 14. Soothing, specifically

Soothing is low arousal with pleasure kept high ([aesthetics.md](aesthetics.md), section 10). On a moving page that means:

| Dial | Setting | Why |
| --- | --- | --- |
| Pace | Slow, even, and set by the person's scroll speed | Arousal follows rate of change; a page that waits is restful |
| Predictability | The same easing, direction and distance for every scene | Surprise raises arousal; a learned rule lowers it |
| Timing | Generous: entrances of 400 to 700 ms and ambient cycles of 20 s or more (convention); never a time limit on reading | Calm needs room; hurry is the opposite |
| Contrast | Low in the ambient layer, full for text | The background recedes; the content does not |
| Colour | A narrow range, low chroma, a gentle shift between scenes ([color.md](color.md)) | Large sudden colour changes are a flash |
| Scale of movement | Small: a few pixels, a few percent | Large sweeps cause discomfort even without the setting ([motion.md](motion.md), section 10) |
| Sound | Absent, or a quiet bed the person turned on | Uninvited sound breaks calm at once |
| One thing at a time | One lead, the rest still ([motion.md](motion.md), section 6) | Divided attention is effort |
| End | A clear end, and a plain way to act | An endless scroll with no resolution is not rest |

Calm is not blank: keep one point of interest per scene so a quiet page still has somewhere for the eye to go. Real nature imagery has stronger evidence for restoration than pictures do, and the evidence for a screen is weak (grade **C**, [aesthetics.md](aesthetics.md)); do not promise the person an effect on their body.

## 15. Skeleton: a scroll-told product page

Valid, minimal and untested. Three scenes, each a sticky stage. The page reads in order without any effect; with support, the media fades and eases in as it is reached.

```html
<!-- untested -->
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Kettle: a product page</title>
<style>
  :root { color-scheme: light dark; --ink: light-dark(#1b1a19, #f2efe9); --paper: light-dark(#f7f4ee, #141311); }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 1.0625rem/1.55 system-ui, sans-serif; }
  .scene { block-size: 220svh; }                                  /* the scene's "time" */
  .stage { position: sticky; inset-block-start: 0; block-size: 100svh; display: grid; place-items: center; overflow: clip; }
  .stage img { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; }
  .stage::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top in oklab, var(--paper), transparent 60%); }
  .copy { position: relative; z-index: 1; max-inline-size: 36ch; padding: 1.5rem; text-wrap: balance; }
  .copy h2 { font-size: clamp(1.75rem, 5vw, 3rem); line-height: 1.1; margin: 0 0 .5rem; }

  /* Enhancement only. Unsupported: the final state above stays. */
  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      .copy { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% cover 35%; }
      .stage img { animation: settle linear both; animation-timeline: view(); animation-range: entry 0% cover 50%; }
      @keyframes rise { from { opacity: 0; transform: translateY(24px); } }
      @keyframes settle { from { transform: scale(1.06); } }
    }
  }
</style>
<header><a href="#main">Skip to the story</a></header>
<main id="main">
  <section class="scene" aria-labelledby="s1">
    <div class="stage">
      <img src="kettle-1.jpg" width="1600" height="1000" alt="" fetchpriority="high">
      <div class="copy"><h2 id="s1">Water, held at the exact boil.</h2><p>One sentence that could be false and only this product could say.</p></div>
    </div>
  </section>
  <section class="scene" aria-labelledby="s2">
    <div class="stage">
      <img src="kettle-2.jpg" width="1600" height="1000" alt="The kettle's handle, in the hand" loading="lazy">
      <div class="copy"><h2 id="s2">The handle stays cool.</h2><p>Proof, a number, a unit.</p></div>
    </div>
  </section>
  <section>
    <h2>Order one</h2>
    <p><a href="/buy">Buy the kettle</a></p>
  </section>
</main>
</html>
```

Notes on the skeleton:

- The text sits at the same position and is the same reading order in the DOM as on screen, so the keyboard and screen-reader paths match.
- Decorative images have `alt=""`; informative ones carry a description.
- To add a video scrub or a canvas, load it into `.stage` only on intersection and keep the `<img>` as the poster (sections 8 and 13).
- The last section is ordinary content with the action: the story ends.

## 16. The calm immersion pass

Ten minutes on a finished page, on a phone and a desktop.

1. **Turn scripting off.** The page must read in order and every action must work.
2. **Turn reduced motion on.** Travel and parallax are gone; fades remain; nothing loops.
3. **Scroll with the keyboard** (space, page down, tab). Focus order matches reading order and focus never lands on hidden content.
4. **Scroll fast, scroll backwards, stop mid-scene.** The scene follows without lag or a jump.
5. **Zoom to 200%** and narrow to 320 px: no pinned text is cut off.
6. **Check text over media** on the worst frame, light and dark.
7. **Throttle the network and the processor** and reload: poster, then enhancement.
8. **Watch the battery and the fan,** or the performance panel: an idle page does no work.
9. **Close the effects one at a time** and ask whether the page lost anything. Remove what it did not.
10. **Say what you could not feel:** pace and calm need a person on a real device.

**Sources.** Csikszentmihalyi, *Flow* (1990) · Green & Brock, *Journal of Personality and Social Psychology* 79(5) (2000) · NN/g, "Scrolljacking 101", Paul (2023) · Slater & Wilbur, *Presence* 6(6) (1997) · W3C, WCAG 2.2 (SC 1.3.2, 1.4.2, 1.4.3, 1.4.4, 1.4.10, 2.2.2, 2.4.3) · Witmer & Singer, *Presence* 7(3) (1998) · MDN browser-compat-data and web-features for support (read 3 December 2026) · Apple WWDC26 and WebKit notes on the `<model>` element (reported by a search summary; the pages were not read in full).

## 17. Checks

- [ ] No `preventDefault()` on `wheel` or `touchmove` to drive the page; native scroll, scrollbar and find-in-page work
- [ ] With scripting off and with `animation-timeline` unsupported, every scene shows its final state and the page reads in order
- [ ] With `prefers-reduced-motion: reduce`, no travel, parallax or loop remains; fades and content do
- [ ] Scene heights are one to three screens; text in a pinned scene fits at 200% zoom and 320 px
- [ ] DOM order equals reading order; focus never lands in a hidden scene; a skip link and sticky navigation exist
- [ ] Text over media passes 4.5:1 at the worst frame, in light and dark
- [ ] Anything that moves for more than 5 seconds on its own has a keyboard-reachable pause control (WCAG 2.2, SC 2.2.2)
- [ ] No sound starts on load; a labelled toggle is off by default and its content has a text equivalent
- [ ] A video used for scrubbing is encoded with short keyframe intervals; scrubbing is smoothed, not written from each scroll event
- [ ] Canvases and 3D scenes start on intersection, pause off-screen, cap pixel ratio at 2 and release memory
- [ ] The first paint is a poster or still; space is reserved and nothing shifts
- [ ] View Transition names are unique, the transition is under about 400 ms, and the fallback is a plain page load
- [ ] The page meets the Core Web Vitals on a mid-range phone with every effect on
- [ ] Each immersive scene is justified by the subject in section 3, and the person can reach the one fact they came for without it
