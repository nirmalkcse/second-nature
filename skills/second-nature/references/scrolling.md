# Scrolling

*How to make scrolling smooth at 60 to 144 Hz and prove it: frame budgets, adaptive refresh, compositor scrolling, snap, long lists, scroll-linked effects, and what never to hijack.*

Scrolling is the gesture people perform most, so it is where jank is noticed first. This file measures smoothness and lists the tools that keep scrolling on the fast path. Momentum, projection and rubber-banding as physics live in [gestures.md §4, §5 and §8](gestures.md); general frame costs and the compositor tiers in [performance.md](performance.md) and [performance-recipes.md](performance-recipes.md); scroll-told pages and sticky scenes in [immersion.md](immersion.md); scroll-driven CSS recipes in [motion-recipes.md §1.4](motion-recipes.md). The reference implementation is `assets/scroll.js` (virtual list, snap carousel, collapsing header, pull to refresh, frame monitor), written alongside this file.

## Contents

1. What smooth means, measured
2. Adaptive refresh displays
3. Keeping scrolling on the compositor
4. Edges, momentum and chaining
5. Scroll snap
6. Long content: skipping, virtualising, anchoring, restoring
7. Scroll-linked effects
8. Smooth-scroll libraries and scroll hijacking
9. Native equivalents
10. Measuring jank
11. Decision table
12. Checks

## 1. What smooth means, measured

| Refresh rate | Frame interval | Where it occurs |
| --- | --- | --- |
| 24 Hz | 41.7 ms | ProMotion's floor for slow content (Apple WWDC21, session 10147) |
| 60 Hz | 16.7 ms | Most desktop monitors; Low Power Mode and "Limit Frame Rate" caps on Apple devices |
| 90 Hz | 11.1 ms | Many Android phones (Android Developers, Frame rate) |
| 120 Hz | 8.3 ms | ProMotion's maximum (WWDC21 10147); many current phones |
| 144 Hz | 6.9 ms | High-refresh monitors; MDN lists it among common rates |

The interval is everything the frame needs: input handling, script, style, layout, paint and composite. On the web, browser overhead takes part of it, so treat about half the interval as yours at 120 Hz (estimate).

Smooth is four measurable properties, not one:

1. **Every frame on time.** No frame takes longer than the interval. Apple counts the late ones as hitch time; under about 5 ms of hitch per second is barely noticeable ([performance.md §8](performance.md)).
2. **Even pacing.** Present at the highest rate that can be held steadily (WWDC21 10147). A locked 60 feels better than 120 that drops to 70 ([performance.md §9](performance.md)).
3. **Motion computed from time, not frames.** MDN warns that animation stepped per frame "will run faster on high refresh-rate screens". Sample position at the frame's timestamp.
4. **Content stays under the finger.** While a finger is down, the content tracks it 1:1 with the lowest latency the platform allows ([gestures.md §3](gestures.md)).

Design for the smallest interval the product will meet: an effect that fits 16.7 ms can miss 8.3 ms.

## 2. Adaptive refresh displays

Modern displays change their refresh rate with the content, to save power. An interface does not choose its rate; it asks, and the system decides.

**Apple ProMotion** (WWDC21 10147):
- The display adapts between 120 Hz and as low as 24 Hz with content. System scrolling and UIKit animations already use the full range.
- Caps apply: Accessibility's "Limit Frame Rate" and Low Power Mode hold 60 Hz, and thermal state can lower it. A request for 40 Hz on a display capped at 60 yields 30: the system picks a rate it can show evenly.
- Read the rate at run time (`maximumFramesPerSecond`, or `1 / (targetTimestamp - timestamp)` on a display link), and compute motion from `targetTimestamp`; sampling at `timestamp` causes a visible hitch when the rate changes from 120 to 60 Hz.
- On iPhone, custom display-link animation above 60 Hz needs an Info.plist opt-in, `CADisableMinimumFrameDurationOnPhone` (reported: Apple's 2021 statement to developers, as covered by the press and Apple's forums; [performance.md §8](performance.md)).

**Android** (Android Developers, Frame rate; Adaptive refresh rate):
- `Surface.setFrameRate()` (API 30) is a vote, not a guarantee: battery saver or a higher-priority surface can override it. Pass the content's real rate (29.97, not 30), and call it once, not every frame.
- Adaptive refresh rate (ARR), on Android 15 QPR1 devices with the HAL support (`Display.hasArrSupport()`), lets Views vote with `setRequestedFrameRate()`: a category (Normal, usually about 60 Hz, or High) or a rate. The highest vote wins.
- Touch boosts the rate to High for a while after release; a fling then lowers the rate gradually as it slows. `RecyclerView` (AndroidX 1.4.0) and `NestedScrollView` (core 1.15.0) do this for you; a custom scroller calls `setFrameContentVelocity()` every frame of the fling.
- Compose 1.9 adds `Modifier.preferredFrameRate()` with a rate or a `FrameRateCategory`.

**The web** (MDN, `requestAnimationFrame`):
- `requestAnimationFrame` callbacks generally run at the display's rate, pause in background tabs and hidden iframes, and all callbacks in one frame receive the same timestamp. Use that argument, not `performance.now()` inside the callback, so concurrent animations agree to the frame.
- Pages cannot request a rate. The browser scrolls at the display's rate when nothing blocks it, which is the subject of the next section.

## 3. Keeping scrolling on the compositor

Browsers scroll on a separate compositor thread, so a busy main thread does not stall the page under the finger, unless the page makes the browser wait for script.

- **Listeners that could cancel scrolling block it.** A `wheel`, `touchstart` or `touchmove` listener without `{ passive: true }` forces the browser to wait for it before scrolling; with it, scrolling starts immediately and `preventDefault()` is ignored (MDN, `addEventListener`). Browsers already default these to passive on `window`, `document`, `documentElement` and `body`; listeners on any other element need the option.
- **Say intent in CSS instead of script.** `touch-action: pan-y` on a horizontal swiper lets vertical scrolling proceed natively; `overscroll-behavior` stops chaining (section 4). Both replace `preventDefault()`.
- **Never read layout in a scroll handler** (`getBoundingClientRect`, `offsetTop`) and write styles in the same frame; it forces synchronous layout every event ([performance.md §4](performance.md)). Use `IntersectionObserver` for "is it visible" and scroll-driven animations for "how far through" (section 7).
- **Animate only `transform` and `opacity` in anything that moves while scrolling.** Sticky headers with `box-shadow` transitions, blurs over scrolling content and large `backdrop-filter` areas are the usual dropped frames on mid-range phones ([performance-recipes.md §3](performance-recipes.md)).
- **`scroll-behavior: smooth` affects only programmatic and anchor scrolling,** never the wheel, touch or the scrollbar, and the browser picks its duration (MDN). Switch it off under `prefers-reduced-motion: reduce` (convention).
- **Images decode off the scroll path**: explicit `width` and `height`, `loading="lazy"` below the fold, `decoding="async"`, and sizes that match the slot ([performance.md §6](performance.md)).

```js
// A horizontal swiper that never blocks vertical page scroll.
row.style.touchAction = 'pan-y';                       // the browser owns vertical panning
row.addEventListener('pointerdown', onDown);           // pointer events need no passive flag
window.addEventListener('scroll', onScroll, { passive: true }); // read-only; schedule work with rAF
```

## 4. Edges, momentum and chaining

- **Momentum and rubber-banding are the platform's.** Native scrolling already projects velocity and rubber-bands at the edges; the physics for custom drag surfaces is in [gestures.md §4 and §5](gestures.md) and `assets/physics.js`. Never re-implement them for a page scroll.
- **Contain chaining in panels.** `overscroll-behavior: contain` stops a sheet, menu or chat panel from scrolling the page behind when it reaches its end; `none` also removes the bounce; `auto` keeps both (MDN). Use `contain` on every overlay that scrolls ([SKILL.md floor](../SKILL.md)).
- **Support, as of December 2026:** `auto`, `contain` and `none` work in all engines on a container that actually overflows (Chrome 63, Firefox 59, Safari 16; MDN browser-compat-data). On a container with no scrollable overflow, such as a short sheet, the property has no effect in Safari (WebKit bug 243452) and did not before Chrome and Edge 144 and Firefox 150, which is why web-features lists it as Limited availability. The newer `chain` value is Chrome 150 and Firefox 157 only. Test short sheets on iOS Safari, where a scroll-lock fallback on `body` may still be needed.
- **Pull to refresh** belongs to the page in browsers; a custom one inside an app view tracks 1:1 with resistance, fires a haptic at the threshold and refreshes on release ([gestures.md §8](gestures.md)); `assets/scroll.js` ships one with a keyboard and button path.

## 5. Scroll snap

- **Native snap for carousels, pagers and pickers** (`scroll-snap-type`, `scroll-snap-align`), in all engines ([immersion.md §7](immersion.md)). It keeps the platform's momentum and keyboard scrolling, which a drag-driven carousel loses.
- **`proximity` for content, `mandatory` only for single-item pagers** whose items are never taller than the viewport; mandatory snapping can make tall content unreachable ([immersion.md §7](immersion.md)).
- **`scroll-snap-stop: always`** only where skipping an item would lose meaning, such as a step-by-step onboarding pager; never on a long list.
- **Know when scrolling settled.** The `scrollend` event is Baseline newly available since Safari 26.2 (12 December 2025), after Chrome 114 and Firefox 109 (web-features, as of December 2026); fall back to a 100 to 150 ms debounce of `scroll` (convention). `scrollsnapchange` and `scrollsnapchanging` are Chromium 129 and later only; feature-detect them and use `scrollend` plus a position check elsewhere.
- **Carousels need buttons and a position**: previous and next controls, "3 of 8", and a pause for anything that moves on its own ([content.md](components/content.md)). `assets/scroll.js` has the snap carousel.

## 6. Long content: skipping, virtualising, anchoring, restoring

| Situation | Use | Why |
| --- | --- | --- |
| A long page of sections or a few hundred rows | `content-visibility: auto` with `contain-intrinsic-size: auto <height>` | The browser skips rendering off-screen work and find-in-page still works; support in [data.md §7](components/data.md) |
| Thousands of rows | Virtualisation: render the visible window plus overscan | DOM size stays constant; costs find-in-page and needs `aria-setsize` and `aria-posinset` ([data.md §7](components/data.md)) |
| Content loading above the viewport (images, prepended history) | Scroll anchoring, on by default | The browser keeps what is visible in place |
| Returning to a list | Restore the position before first paint | Losing a place in a long list is the commonest complaint ([gestures.md §8](gestures.md)) |

- **Scroll anchoring** (MDN, Baseline 2026) adjusts scroll when content above the viewport changes size. It is suppressed when the anchor or an ancestor changes position properties, margins, padding, sizes or transforms, and when the container changes `position`. Opt out with `overflow-anchor: none`, which descendants cannot undo. Chats that append at the bottom and feeds that prepend history rely on it, so do not switch it off globally.
- **Chat scroll** sticks to the bottom only when the person is already there; otherwise show a "3 new messages" pill and leave the position alone (convention).
- **Virtual lists with variable heights** measure rows as they render and cache the sizes; reserve estimated space so the scrollbar does not jump (convention). Keep the focused row mounted even when it scrolls away. `assets/scroll.js` provides the virtual list.
- **Restoration** on the web: keep list data and offset in the history entry or a store and restore it before painting; `history.scrollRestoration = "manual"` stops the browser fighting a single-page app's own restore (convention).

## 7. Scroll-linked effects

Effects that follow scroll position (a progress bar, a collapsing title, a reveal) run as scroll-driven animations: `animation-timeline: scroll()` or `view()`, in all engines since 27 October 2026 (Firefox 159 joined Chrome 115 and Safari 26; [immersion.md §6](immersion.md)). They run off the main thread for `transform` and `opacity`, where a scroll listener does not (except `view()` in Firefox: bug 1818346, open).

A large title that collapses into the bar, written so the unsupported result is the finished static bar:

```css
.bar-title { opacity: 1; }                                     /* fallback: a plain bar */
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .large-title { animation: shrink linear both; animation-timeline: scroll(root); animation-range: 0px 96px;
                   transform-origin: 0 100%; }
    .bar-title   { animation: appear linear both; animation-timeline: scroll(root); animation-range: 64px 96px; }
  }
}
@keyframes shrink { to { transform: translateY(-8px) scale(0.6); opacity: 0; } }
@keyframes appear { from { opacity: 0; } }
```

- **The heading level never changes**; only its appearance does, so the document outline stays stable.
- **Settle, do not stop halfway** (convention, matching native large titles): when scrolling ends between the two states, scroll to the nearer one, for example with a snap point on a spacer or on `scrollend`.
- **Parallax and scroll-triggered motion are optional.** WCAG 2.2 SC 2.3.3 (Level AAA) asks that motion triggered by interaction can be turned off, and names parallax as often non-essential; under reduced motion drop travel and keep fades ([motion.md §10](motion.md)).
- `assets/scroll.js` has the collapsing header for engines where the CSS path is not enough.

## 8. Smooth-scroll libraries and scroll hijacking

"Smooth scroll" libraries interpolate the page's position toward the wheel's target, so a wheel notch glides instead of stepping. Lenis is the best-documented; its README (version 1.3.30, read December 2026) states that it wraps the browser's own scroll, which keeps sticky positioning and native features working, and lists its limits:

| Lenis limit (README) | Consequence |
| --- | --- |
| "capped to 60fps on Safari", 30 in Low Power Mode | On a 120 Hz Mac or iPad the smoothed scroll runs at half the display's rate, below native scrolling |
| No smoothing over iframes | Embedded maps and video stutter between modes |
| Nested scroll containers need configuration | Sheets, menus and code blocks can trap or double-scroll |
| No CSS scroll snap (a separate package) | Native snap is lost |
| `syncTouch` off by default, unstable below iOS 16 | Touch scrolling is native anyway; the effect is mostly for wheels |
| `respectReducedMotion` on by default | Smoothing is disabled under reduced motion: keep it on |

Hijacking goes further: changing the speed or direction of scroll, or locking it to scenes. NN/g's study of scrolljacking found most participants disoriented, goal-driven people slowed and frustrated, and worse results on small screens (NN/g 2023, grade **B**; detail in [immersion.md §5](immersion.md)).

- **In products and apps: never.** Native scrolling is faster to respond, keeps every input method (wheel, trackpad, keyboard, scrollbar drag, find-in-page, screen-reader navigation) and follows each person's own settings.
- **On a marketing page, only with the limits accepted:** no nested scrollers, `respectReducedMotion` left on, no change of direction, and a test on a 120 Hz Safari device beside the native version. If the native version feels as good, ship native.
- **Smooth wheel scrolling is the operating system's job.** macOS trackpads and most Windows precision touchpads already deliver smooth, momentum scrolling to the browser (convention).

## 9. Native equivalents

| Platform | Scroller | What to know |
| --- | --- | --- |
| iOS, iPadOS | `UIScrollView`, SwiftUI `ScrollView` | `decelerationRate` has `.normal` and `.fast`; the values usually quoted, 0.998 and 0.99 per millisecond, are reported, not published by Apple: read `rawValue` at run time. Paging, snapping (`scrollTargetBehavior` in SwiftUI) and rubber-banding come built in. Lazy stacks and `List` render on demand |
| Android Views | `OverScroller` under `RecyclerView` and `ScrollView` | `fling()` takes overscroll ranges (`overX`, `overY`) and springs back into bounds; friction defaults to `ViewConfiguration.getScrollFriction()`; successive flings add speed ("flywheel"). Bounce coefficients are deprecated and ignored (Android reference) |
| Jetpack Compose | `LazyColumn`, `LazyRow`, lazy grids | Give items stable `key`s so state and position survive data changes; add `contentType` so layouts are reused; avoid nesting scrollables in the same direction without a fixed size. Prefetch uses a cache window that by default reaches 10 to 50% of the viewport ahead (Compose lists docs, Compose 1.13) |
| Flutter, React Native | Platform-matched physics | React Native renders the platform's own scroll views; Flutter chooses iOS-style bouncing or Android-style clamping physics by platform. Keep those defaults ([platforms/cross-platform.md](platforms/cross-platform.md)) |

On every platform: keep row views cheap, recycle them, decode images to display size off the main thread, and never animate layout inside a scrolling list ([performance.md §7 and §8](performance.md)).

## 10. Measuring jank

1. **Record, do not feel.** Browser Performance panel while scrolling, with 4× CPU throttling on desktop (convention) to approximate a mid-range phone's processor (it does not model a weak GPU; [performance.md §11](performance.md)). Look for frames longer than the interval and for main-thread tasks during scroll.
2. **Count frames in the page** with a frame monitor: median frame time stands in for the refresh interval, and frames over 1.5 times the median count as dropped (`watchFrames` in [performance-recipes.md §4.2](performance-recipes.md); `assets/scroll.js` ships the frame monitor). It sees main-thread lateness only, not compositor-side drops.
3. **Field data.** Interaction to Next Paint excludes scrolling, hovering and zooming (web.dev, INP), so a page can pass INP and still scroll badly. Long Animation Frames (Chromium 123+) attribute slow frames to scripts, including those during scroll ([performance-recipes.md §4.3](performance-recipes.md)).
4. **Native.** Instruments' Animation Hitches on a real, older device, with Low Power Mode and "Limit Frame Rate" both tried, since many people run at 60 Hz. On Android, profile a release build on a 90 or 120 Hz device and check that flings lower the rate smoothly under ARR.
5. **Film it.** A high-frame-rate recording stepped frame by frame shows stutter that a trace explains.

Report measured and inferred separately; "feels smooth" on the development machine is not evidence ([SKILL.md](../SKILL.md), Reporting back).

## 11. Decision table

| Situation | Use | Never |
| --- | --- | --- |
| Long page, normal content | Native scroll; `content-visibility: auto` on heavy sections | A smooth-scroll library |
| Thousands of rows | Virtual list with `aria-setsize` and kept focus | Rendering all rows, or infinite scroll in front of a footer |
| Carousel or pager | Native scroll snap, buttons, position text | A drag-driven transform carousel |
| Sheet or panel that scrolls | `overscroll-behavior: contain`; sheet drag hands off at the top ([gestures.md §9](gestures.md)) | Scroll chaining to the page |
| Collapsing title, progress, reveal | Scroll-driven animation behind `@supports`, static fallback | A `scroll` listener writing styles |
| Chat or feed loading above | Scroll anchoring left on; "new messages" pill | Jumping to the bottom while someone reads |
| A horizontal swiper inside a vertical page | `touch-action: pan-y`, pointer events | Non-passive `touchmove` with `preventDefault()` |
| Marketing story page | Height as pacing, sticky scenes ([immersion.md §7](immersion.md)) | Locking, reversing or re-speeding the scroll |
| Return to a list | Restore position before paint | Starting at the top |
| Animation tied to frames | Time-based sampling from the frame timestamp | Fixed increments per frame |

**Sources.** Apple WWDC21 session 10147, "Optimize for variable refresh rate displays"; Apple, `UIScrollView.DecelerationRate` (no values published); Android Developers, Frame rate, Adaptive refresh rate, `OverScroller` reference, Compose lists and grids (read 3 December 2026); MDN, `requestAnimationFrame`, `addEventListener` (passive), `overscroll-behavior`, `scroll-behavior`, Guide to scroll anchoring; web-features explorer, `overscroll-behavior`, `scrollend`, scroll snap events (December 2026); web.dev, Interaction to Next Paint; W3C, Understanding WCAG 2.2 SC 2.3.3; Lenis README 1.3.30; NN/g, Scrolljacking (2023).

## 12. Checks

- [ ] No `wheel`, `touchstart` or `touchmove` listener on a scrolling element lacks `{ passive: true }` unless it must cancel, and none calls `preventDefault()` to drive the page
- [ ] Nothing that moves during scroll animates a property other than `transform` or `opacity`
- [ ] Scroll-linked effects use `animation-timeline` behind `@supports`, with the static result as the fallback
- [ ] Every scrolling overlay has `overscroll-behavior: contain` and has been tried on iOS Safari
- [ ] Carousels use native scroll snap with previous and next buttons and a position label
- [ ] Lists over a few thousand rows are virtualised, expose their total, and keep the focused row mounted
- [ ] Returning to a list restores its position; a chat does not jump while someone reads history
- [ ] No smooth-scroll or scroll-hijacking library in product surfaces; any on a marketing page keeps reduced-motion handling on
- [ ] Motion is sampled from the frame timestamp, and runs at the same speed at 60 and 120 Hz
- [ ] A Performance recording of scrolling with 4× CPU throttling shows no frame over the interval during steady scroll
- [ ] Native builds were checked with Low Power Mode and "Limit Frame Rate" on, and on a 90 or 120 Hz Android device
- [ ] Under reduced motion, parallax and scroll travel are gone and `scroll-behavior` is `auto`
