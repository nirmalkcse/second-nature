# Performance recipes

*Diagnosis tables, measurement code and fixes for web speed and smoothness, with short notes for iOS and Android.*

[performance.md](performance.md) holds the budgets, the frame pipeline and the principles of perceived speed; this file does not repeat them. It is the working side: what to measure, how to read a symptom, what to change. [motion-recipes.md](motion-recipes.md) has the animation code, [imagery.md](imagery.md) and [typography.md](typography.md) the image and font budgets, and [platforms/cross-platform.md](platforms/cross-platform.md) native frameworks. Browser support is as of December 2026. Statements checked against web.dev, MDN and web-features data, Chrome for Developers, Apple's documentation and Android Developers on 3 December 2026 are plain; others carry `(from memory)`.

## Contents

1. Core Web Vitals: thresholds and field measurement
2. Diagnosis tables
3. Rendering costs
4. Animation performance
5. Loading
6. Perceived-speed recipes
7. React in brief
8. Memory and battery
9. Native platforms in brief
10. A performance budget template
11. Measuring honestly
12. Checks

## 1. Core Web Vitals: thresholds and field measurement

| Metric | Good | Poor | What it measures |
| --- | --- | --- | --- |
| LCP, Largest Contentful Paint | 2.5 s or less | over 4 s | When the largest image or text block in the viewport has rendered, counted from the start of loading |
| INP, Interaction to Next Paint | 200 ms or less | over 500 ms | Latency from a click, tap or key press to the next painted frame (hover and scroll do not count). The value is the longest interaction of the visit, ignoring one outlier for every 50 interactions (web.dev) |
| CLS, Cumulative Layout Shift | 0.1 or less | over 0.25 | Unexpected layout movement, scored as the largest burst: a session window of shifts less than 1 s apart, capped at 5 s (web.dev) |

A page passes when the 75th percentile of real page loads meets all three, segmented by mobile and desktop (web.dev). Real-user data comes from the Chrome User Experience Report (CrUX, which feeds PageSpeed Insights and Search Console) or your own collection. Lighthouse measures LCP and CLS in the lab but cannot measure INP, because it performs no interaction; it reports Total Blocking Time as a proxy (web.dev).

**Measure in the field** with the `web-vitals` library (npm 6.2.3; version 6, July 2026, added soft-navigation support and kept these function names; pin the version you test):

```js
import { onLCP, onINP, onCLS } from 'web-vitals/attribution';   /* untested */
function send(metric) {
  const body = JSON.stringify({ name: metric.name, value: metric.value, id: metric.id,
    rating: metric.rating, page: location.pathname, target: metric.attribution?.interactionTarget });
  (navigator.sendBeacon && navigator.sendBeacon('/vitals', body)) || fetch('/vitals', { method: 'POST', body, keepalive: true });
}
onLCP(send); onINP(send); onCLS(send);
```

The `/attribution` build adds an `attribution` object that names the element or phase to blame; the plain import has the same functions without it. `interactionTarget` is an INP field (a selector string in the 6.2.3 type definitions), so it is undefined on the LCP and CLS reports. `sendBeacon` survives page unload (web-vitals README). Compute the 75th percentile server-side per page and per device class; an average hides the people who wait.

## 2. Diagnosis tables

Name the cause before changing code. Each row is a symptom, the likely cause, and the fix.

### 2.1 LCP

LCP splits into four parts that sum to the total: time to first byte (about 40% of a good load), resource load delay (under 10%), resource load duration (about 40%) and element render delay (under 10%) (web.dev). Find the largest part first.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Long gap before the LCP image starts downloading | Resource discovery: image set from CSS or JavaScript, or `loading="lazy"` on it | Put the `<img>` in the initial HTML so the preload scanner sees it; never lazy-load the LCP image (web.dev) |
| Image discovered late though in HTML | Low fetch priority | `fetchpriority="high"` on one or two images only; `fetchpriority="low"` on hidden carousel slides (web.dev) |
| Image referenced only from a stylesheet | Not in the preload scanner | `<link rel="preload" as="image" href="hero.avif" fetchpriority="high">` |
| Big download duration | Oversized or wrong-format image | AVIF or WebP, `srcset` and `sizes`, right dimensions ([imagery.md](imagery.md)) |
| Resource done, but text or image paints late | Render delay: render-blocking CSS or a blocking script, hidden by JavaScript, or client-side render | Inline critical CSS, `defer` scripts, render the hero on the server |
| Text LCP waits on the font | Font blocks text | `font-display: swap`, preload the one font above the fold, metric-matched fallback ([typography.md](typography.md)) |
| High TTFB | Slow server, no cache, redirects | CDN and caching, remove redirect hops, stream HTML |

### 2.2 INP

INP has three parts: input delay (the main thread is busy), processing time (your handlers) and presentation delay (rendering after the handler). The fix depends on which is large; the Long Animation Frames entry in section 4.3 splits them.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Tap waits before anything runs | A long task is blocking the main thread (input delay) | Break work up and yield (recipe 2.2a); defer third-party scripts |
| Handler itself takes over 50 ms | Heavy synchronous work in the event handler | Do the visible update first, then yield and do the rest |
| First interactions slow after load | Hydration cost: the page runs its whole component tree before it responds | Partial hydration or islands, smaller bundles, hydrate on visibility or interaction (section 5) |
| Slow only on big pages | Large DOM, style recalculation and layout | `content-visibility: auto` on off-screen sections, fewer nodes, virtualise lists |
| Slow after a state change | Re-rendering too much, or layout thrash | Narrow state, `useTransition`, batch reads then writes (section 7, section 3) |
| Frame is slow after the handler finishes | Presentation delay: expensive paint, blur, shadows | Section 3 |

**2.2a Yield to the main thread.** `scheduler.yield()` returns a promise that resumes the work after the browser has handled pending input, at a raised priority. It is in Chrome and Edge 129 and Firefox 142 but not Safari, so not Baseline (web-features): keep a timer fallback, which loses the priority boost and cancellation:

```js
const yieldToMain = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));
async function importRows(rows) {
  let t = performance.now();
  for (const row of rows) {
    process(row);
    if (performance.now() - t > 40) { await yieldToMain(); t = performance.now(); }   // keep each slice under 50 ms
  }
}
```

### 2.3 CLS

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Content jumps when an image arrives | No dimensions | `width` and `height` attributes, or `aspect-ratio` in CSS |
| Text reflows when the web font loads | Fallback has different metrics | Metric overrides below, or `font-display: optional` for non-essential faces |
| A banner pushes the page down | Content injected above existing content | Reserve the space with `min-height`; insert below the fold or overlay it |
| Ad or embed resizes | Unknown size | Reserve a slot at the largest expected size |
| Buttons move under the finger | Late-loading content | Skeleton at final size; disable interaction until stable |
| Layout shifts during a transition | Animating `width`, `height`, `top` or `margin` | Animate `transform` instead ([motion-recipes.md](motion-recipes.md) 1.8) |

Layout shifts within 500 ms of a tap, click or key press are excluded from CLS (web.dev; scrolls and drags do not count as input), which is not a reason to cause them. Font fallback with matched metrics (the numbers are illustrative; generate real ones with a tool such as Capsize or the font loader of your framework):

```css
@font-face { font-family: "Body Fallback"; src: local("Arial"); size-adjust: 104%; ascent-override: 92%; descent-override: 24%; line-gap-override: 0%; }
body { font-family: "Body", "Body Fallback", system-ui, sans-serif; }
```

`size-adjust` is in all engines (Chrome 92, Firefox 92, Safari 17). The three override descriptors are in Chrome 87 and Firefox 89 but in no released Safari, only its Technology Preview (MDN data, December 2026), so in Safari the fallback matches width but not line height.

## 3. Rendering costs

A change runs up to three stages: layout, paint, composite (performance.md section 2). What starts each:

| Trigger | Stage that runs | Examples |
| --- | --- | --- |
| Changing geometry | Layout, then paint and composite | `width`, `height`, `margin`, `top`, `font-size`, adding or removing nodes |
| Changing appearance | Paint, then composite | `color`, `background`, `box-shadow`, `border-radius`, `filter` on some engines |
| Compositor-only change | Composite | `transform`, `opacity` |
| Reading layout after a write | Forced synchronous layout | `offsetHeight`, `getBoundingClientRect()`, `scrollTop` after a style write |

- **Promote layers sparingly.** A promoted layer is a texture in GPU memory. Animate a container, not hundreds of children.
- **`will-change` rules.** Set it on the one element about to animate, just before, and remove it afterwards; never on a whole list or in a global rule. It makes no property cheaper; it only creates a layer early (MDN).
- **`contain`.** `contain: layout paint` or `content-visibility: auto` stops a subtree from invalidating the rest of the page. With `auto`, add `contain-intrinsic-size: auto 600px` so the scrollbar does not jump as sections render.
- **`backdrop-filter`.** The browser must read, blur and composite everything behind the element every frame it changes; cost grows with area and radius. Keep it to chrome-sized surfaces, avoid stacking several, avoid animating the radius, and give a solid fallback under `@supports not (backdrop-filter: blur(1px))` and for low-power devices ([materials-depth.md](materials-depth.md)).
- **Large blurs, shadows and filters.** `filter: blur(40px)` on a full-screen layer and large soft `box-shadow` values are the usual causes of a dropped frame on mid-range phones. Pre-render the blur as an image, use a smaller radius, or fade a pre-rendered shadow layer's opacity instead of animating the shadow.
- **Masks and group opacity** on scrolling content force offscreen passes; apply them to static layers.

```css
.card { content-visibility: auto; contain-intrinsic-size: auto 320px; }
.sheet.is-animating { will-change: transform; }   /* added by script on pointerdown, removed on settle */
```

## 4. Animation performance

### 4.1 Compositor-only properties

`transform` and `opacity` can be animated without layout or paint, and, in CSS and the Web Animations API, off the main thread. JavaScript-driven animation runs on the main thread and stalls when it is busy (performance.md section 3). A fixed-path animation survives a hydration spike if it runs on the compositor; a gesture follower does not, so keep the main thread free while a drag is live.

### 4.2 Measure dropped frames

Frame budget: 16.7 ms at 60 Hz, 8.3 ms at 120 Hz. Many current phones and laptops run 120 Hz, so a frame that passes at 60 Hz can miss at 120 Hz (performance.md section 1). Count frames in the lab:

```js
function watchFrames(ms = 3000) {                      /* untested */
  let last = performance.now(), dropped = 0, frames = 0;
  const base = []; const end = last + ms;
  (function tick(t) {
    base.push(t - last); last = t; frames++;
    if (t < end) return requestAnimationFrame(tick);
    const interval = base.sort((a, b) => a - b)[Math.floor(base.length / 2)];   // median = display interval
    dropped = base.filter((d) => d > interval * 1.5).length;
    console.log({ frames, interval: +interval.toFixed(1), dropped });
  })(last);
}
```

The median frame time stands in for the refresh interval, so the check adapts to 60, 90 or 120 Hz. `requestAnimationFrame` sees when the main thread was late, not compositor-side jank; confirm with the browser's Performance panel.

### 4.3 Long Animation Frames (LoAF)

A long animation frame is a rendering update delayed beyond 50 ms (MDN). It is the field tool for INP: each entry lists the scripts that ran, their `invoker` (for example `DOMWindow.onclick`), `forcedStyleAndLayoutDuration` (layout thrash) and `blockingDuration`. It is Chromium only (Chrome and Edge 123+; web-features, December 2026), so feature-detect. The buffer holds 200 entries, so observe rather than poll (MDN).

```js
if (PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) {
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (e.duration > 150 && e.firstUIEventTimestamp > 0)
        send({ name: 'loaf', value: e.duration, scripts: e.scripts.map((s) => [s.invoker, s.sourceURL, s.forcedStyleAndLayoutDuration]) });
  }).observe({ type: 'long-animation-frame', buffered: true });
}
```

Script attribution does not cover cross-origin iframes or workers (MDN). Reuse `send` from section 1.

## 5. Loading

- **Code splitting.** Split by route and by interaction: `const Chart = lazy(() => import('./Chart'))` loads a chart when its tab opens. Preload the chunk on hover or focus so the click finds it ready. Check the result with a bundle analyser, not by feel.
- **Islands and partial hydration.** Ship static HTML for most of the page and run JavaScript only for the interactive parts (islands), hydrating each on load, when visible, or on first interaction. It cuts the main-thread work that blocks INP and the bytes that delay LCP. The cost is complexity at the boundary between server and client state; use it for content-heavy pages and keep a fully client app for tools where nearly everything is interactive. Frameworks differ in how they do this; check yours.
- **Speculation rules.** Tell the browser to prefetch or prerender likely next pages on intent. Chrome and Edge have supported it since 109 and `eagerness` since 121. MDN's data also lists Safari 27.3 (prefetch and `where`, no prerender; not confirmed as released) and a Firefox preview limited to prefetching URL lists; web-features still records it as Chromium only (December 2026), so plan for Chromium. It is a hint, so it degrades to a normal load. Chrome skips speculation under Save-Data, Energy Saver on low battery and memory pressure, and caps concurrent speculations: for moderate eagerness 2 prefetches on desktop, 6 on mobile, and 2 prerenders (Chrome for Developers).

```html
<script type="speculationrules">
{ "prerender": [{ "where": { "href_matches": "/products/*" }, "eagerness": "moderate" }],
  "prefetch":  [{ "where": { "and": [{ "href_matches": "/*" }, { "not": { "selector_matches": ".no-prefetch" } }] }, "eagerness": "conservative" }] }
</script>
```

On desktop `moderate` acts after 200 ms of hover or on pointer-down, and on mobile from viewport heuristics; `conservative` acts on pointer or touch down (Chrome for Developers). Prerender only pages that are safe to run unseen: no analytics counting a view, no state change on load.
- **Back/forward cache (bfcache).** Back and forward then restore the page instantly. It is blocked by `unload` listeners, `Cache-Control: no-store` on the document, open connections or in-flight requests, and `window.opener` references; single-page soft navigations are not eligible (web.dev). Use `pagehide`, not `unload`; close connections in `pagehide` and reopen in `pageshow`; check `event.persisted` to refresh stale state; test in DevTools, Application, Back/forward cache.
- **Image and font budgets.** See [imagery.md](imagery.md) and [typography.md](typography.md). In short: one LCP image at high priority, everything else lazy, one or two preloaded font files, subset and compressed.

## 6. Perceived-speed recipes

### 6.1 Optimistic UI with rollback

**Use for:** actions that almost always succeed (like, rename, reorder, check off). **Not for:** payments or anything irreversible, where the person needs the real result.

```js
async function rename(id, next) {                      /* untested */
  const prev = store.get(id).name;
  store.set(id, { name: next });                       // show the result now
  try { await api.rename(id, next); }
  catch (err) { store.set(id, { name: prev }); toast('Could not rename. Restored the old name.', { action: 'Retry' }); }
}
```

Guard rails: keep the previous value so rollback is exact; say what happened and offer a retry; mark pending state subtly (a muted tone) if the server may be slow; handle out-of-order responses by ignoring a reply older than the latest request. Fallback: disable the control and show progress.

### 6.2 Skeletons that match the layout

Render the real layout with blocks where content will go, at the final heights, so arrival moves nothing (CLS stays 0 for that region). Do not shimmer by default: a still, low-contrast block is calmer, and a loop is motion under reduced motion. Show a skeleton only after about 150 ms (estimate), so fast responses never flash one; keep previous content visible during a refresh instead of resetting to a skeleton.

### 6.3 View transitions for instant-feeling navigation

`document.startViewTransition()` snapshots the old state, applies the update, and animates to the new one, which hides a short load behind continuity. It needs the update to be quick: start the transition when the data is ready or cached, not before a slow fetch, or the page freezes on the snapshot. Same-document support is in all engines (since October 2025); cross-document in Chrome 126 and Safari 18.2, with Firefox 162 in MDN's data but not yet the current release on 3 December 2026. Reduced-motion handling and the shared-element recipe are in [motion-recipes.md](motion-recipes.md) 1.5.

## 7. React in brief

- **No state updates per frame.** Pointer-move and scroll handlers write to refs or motion values and mutate `style.transform`; set state once at the end (performance.md section 4).
- **Transitions.** Wrap a non-urgent update in `startTransition` or `useTransition` so typing stays responsive while a heavy list re-renders; show `isPending` as a subtle state.
- **Deferred values.** `useDeferredValue(query)` lets the input update at once while the filtered list renders from the older value.
- **Virtualise long lists.** Render the visible rows plus a buffer (TanStack Virtual and react-window are common choices; from memory). Keep row height predictable.
- **Keep renders narrow.** Colocate state, select the slice a component needs from a store, memoise only where a profiler shows a cost. The React DevTools Profiler shows what re-rendered and why.

```jsx
const [q, setQ] = useState('');
const deferred = useDeferredValue(q);                  /* untested */
<input value={q} onChange={(e) => setQ(e.target.value)} />
<Results query={deferred} />                           {/* memoised; renders at lower priority */}
```

## 8. Memory and battery

An idle interface does no work (performance.md section 10). Mechanisms:

```js
const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '100px' });
io.observe(el);                                        // off-screen: stop loops, videos, canvases
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));   // hidden tab
const saver = navigator.connection?.saveData === true;  // Save-Data (Chromium; from memory)
```

- Pause or never start: shimmer, particles, video backgrounds, Lottie, WebGL, polling.
- Under Save-Data, skip autoplay video, high-resolution heroes and prefetching; Chrome's speculation rules already skip it.
- Release what you hold: remove listeners and observers on unmount, `dispose()` GPU resources, revoke object URLs, and close sockets in `pagehide`.
- Prefer push or observation over timers; a 1-second poll on a hidden tab is battery for nothing.

## 9. Native platforms in brief

**iOS.** A *hitch* is a frame shown later than expected; the hitch rate is milliseconds of that lateness per second of animation. Apple's documentation grades the Hitches metric in Xcode Organizer: at or below 10 ms/s good, up to 25 ms/s a warning, up to 50 ms/s critical, above that needing immediate attention ("Understanding hitches in your app", read 3 December 2026; Apple's 2020 talks used tighter bands of 5 and 10 ms/s, from memory). A *hang* is an unresponsive main run loop: a delay under 100 ms is rarely noticed, and most of Apple's tools start reporting at 250 ms ("Understanding hangs in your app"). Profile with Instruments (Animation Hitches, Hangs, Time Profiler, SwiftUI) on a release build on an older device.

SwiftUI pitfalls (from memory):

| Pitfall | Effect | Fix |
| --- | --- | --- |
| Heavy work in `body` | Recomputed on every state change | Move work to a model or `.task`; keep `body` pure and cheap |
| Wide state dependency | Whole tree re-evaluates | Pass narrow values; split into small views; observe only what a view reads |
| Unstable identity (`.id(UUID())`, index-based `ForEach` of mutable data) | View destroyed and rebuilt, state and animation lost | Stable, unique `Identifiable` ids |
| Animating layout of big trees | Slow frames | Animate `opacity` and `offset`/transform; `drawingGroup()` only when measured |

**Android.** Frame deadline: 16 ms at 60 fps, 11 ms at 90 and 8 ms at 120; overrunning drops the frame (Android Developers). Frames of 16 to 700 ms are slow, over 700 ms frozen, and an input unanswered for 5 s is an ANR. Animate drawing properties (translation, rotation, alpha), not layout. Ship a Baseline Profile: ART compiles the listed code ahead of time, and Android's documentation reports about 30% faster execution from first launch; generate it with Macrobenchmark covering startup and the main scrolls, from a non-obfuscated build. Prefer Compose stable parameters and lazy lists (from memory). Cross-platform frameworks and their trade-offs: [platforms/cross-platform.md](platforms/cross-platform.md).

## 10. A performance budget template

Copy into the project, set real numbers from field data, enforce in CI. Values are starting points (estimate); a mid-range phone on a slow network is the target.

```yaml
# perf-budget.yml
device: "mid-range Android, 4x CPU slowdown, Slow 4G (150 ms RTT, 1.6 Mbps)"   # Lighthouse mobile defaults
field_p75:   { LCP_s: 2.5, INP_ms: 200, CLS: 0.1 }          # web.dev good thresholds
lab:         { TBT_ms: 200, long_task_ms: 50, frame_ms: 16.7 }   # frame 8.3 on 120 Hz
bytes_kb_compressed: { html: 30, css: 60, js_initial: 170, hero_image: 150, fonts: 80 }   # estimate
counts:      { requests_initial: 40, third_party_scripts: 3, dom_nodes: 1500 }            # estimate
rules:
  - LCP image is in HTML, high priority, never lazy
  - every image and embed has dimensions
  - animation uses transform and opacity only
  - interactive handlers yield before 50 ms
  - no unload listeners (bfcache)
report: median of 5 runs, field and lab separate, device named
```

Fail the build on a regression against the last release, not only on an absolute number, so slow creep is caught.

## 11. Measuring honestly

- **Lab versus field.** The lab (Lighthouse, DevTools) is repeatable and finds causes; the field (CrUX, `web-vitals`) shows what people experienced. They disagree because real devices, networks and interactions vary. Decide on field data, debug with the lab, and say which you used.
- **Target device.** Lighthouse's default mobile run simulates a 150 ms round trip and 1,638 Kbps (Slow 4G, roughly the bottom quarter of 4G and top quarter of 3G connections) with a 4x CPU slowdown that approximates a mid-tier phone from a high-end desktop (Lighthouse documentation). Calibrate the multiplier to your machine with its `benchmarkIndex` (mid-tier mobile is about 125 to 800; high-end desktop 1500 to 2000). Throttling models a slow CPU, not a weak GPU or low memory, so confirm on a physical mid-range phone.
- **Repeat.** Run at least five times and report the median and the spread; one run is an anecdote.
- **Under load and cold.** Test with a cold cache, during hydration and with a long list on screen, not only on an idle warm page.
- **Report.** State: what was measured and where (lab or field), device and throttling, the metric and percentile, the cause found, the change, and the result. Separate measured from inferred from reading code, and name claims that still need a device.

## 12. Checks

- [ ] LCP, INP and CLS are collected in the field at the 75th percentile, per page and per device class.
- [ ] The LCP element is in the initial HTML, not lazy, with the right `fetchpriority`.
- [ ] No task in an interaction path exceeds 50 ms; long loops yield with a fallback.
- [ ] Every image, embed and ad slot reserves its size; font fallbacks use matched metrics.
- [ ] Animations use `transform` and `opacity`; `will-change` is set only around an animation.
- [ ] `backdrop-filter` and large blurs are limited in area, not animated, and have a solid fallback.
- [ ] Off-screen and hidden work stops (IntersectionObserver and `visibilitychange`); GPU resources are disposed.
- [ ] The page is bfcache-eligible: no `unload`, no `no-store`, connections closed on `pagehide`.
- [ ] Optimistic updates roll back visibly; skeletons match the final layout.
- [ ] Speculation rules cover only safe pages and tolerate being unused.
- [ ] A budget file exists with a named device and runs in CI against the previous release.
- [ ] Reports separate lab from field, give the device and throttling, and mark what was inferred.
