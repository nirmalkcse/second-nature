# Smooth, and proved

*How to make movement smooth at any refresh rate, keep it sharp when it stops, and show with numbers that it is.*

Budgets, the cost of each CSS property and the common traps are in [../performance.md](../performance.md), sections 1 to 4. Diagnosis tables and field measurement are in [../performance-recipes.md](../performance-recipes.md). This file adds what a moving scene needs on top. Setting up each library is in [stacks.md](stacks.md).

## Contents

1. The frame
2. What the compositor can do alone
3. One clock, one write
4. Following, at any refresh rate
5. Physics: a fixed step, drawn in between
6. The hand
7. Before it moves: warm up
8. While it moves: garbage and memory
9. How many pixels
10. Phones and tablets
11. Rest
12. Sharp when still
13. Reduced motion is its own design
14. Measure with `scripts/film.mjs`
15. Find a stutter, step by step
16. Sources
17. Checks

## 1. The frame

People do not see an average. They see the one frame that came late, because the thing stood still and then jumped. Aim for even frames first, and more of them second.

| Screen | Time for a frame | For your script (estimate) | For the card (estimate) |
|---|---|---|---|
| 60 Hz | 16.7 ms | 6 ms | 10 ms |
| 120 Hz | 8.3 ms | 3 ms | 5 ms |

The rest belongs to the browser: style, layout, paint, putting layers together. Script and card work side by side, so they do not add up, but each must fit.

- An even 60 looks better than 120 that drops to 70.
- Speed decides how much it shows. A late frame in a slow fade is invisible. In something that crosses the screen in 300 ms it is a jump of 80 px (at 60 Hz, on a 1,440 px screen).
- Do not promise 120. By default WebKit prefers to stay near 60 for page script, and Low Power Mode gives 30.

## 2. What the compositor can do alone

A CSS or Web Animations movement of `transform`, `translate`, `scale`, `rotate` and `opacity` goes on while script is busy. So do scroll timelines on those, except that Firefox still runs `view()` timelines on the main thread (Mozilla bug 1818346, open in December 2026). Anything written from `requestAnimationFrame` stops when the page is busy.

| The movement | Run it on |
|---|---|
| Its path is known when it starts | CSS or `element.animate()`, with a spring as `linear()` |
| Tied to the scroll | A scroll timeline |
| It follows a hand, or its goal can change on the way | Script, one write a frame |
| It happens while data loads or a page is being built | CSS only. Script will stutter exactly then |

**What breaks it.** One property that needs layout or paint in the same `@keyframes` can bring the whole animation back to the main thread: put a colour change in an animation of its own. A custom property inside a `transform` does the same: animate `translate` directly.

**Layers cost memory.** A layer is its width by its height by 4 bytes, times the pixel ratio squared. A full phone screen at 390 × 844 and ratio 3 takes 11.8 MB. Ten of those are a problem, two are not. Use `will-change` just before a movement on the element that needs it, and take it away after.

## 3. One clock, one write

**One loop for the page.** Five loops read, write and read again, and each one can force a layout. Make one loop that calls the others in an order: read input, move, write.

**Use the time you are given.** The number passed to the callback is the same for everything in that frame. `performance.now()` inside the frame differs from call to call, and two things that should move together drift.

**Cap the step.** After a hidden tab, the first gap can be minutes. `Math.min(ms / 1000, 0.1)` keeps things from flying off.

**One place writes the camera.** If the scroll, the pointer and a timeline each set the camera, the last one wins and it flickers between them. Let each of them change a goal. One function turns goals into a position, once a frame. The same goes for the `transform` of an element.

**Do not follow the scroll with script if you can avoid it.** Scrolling happens on another thread, so script always answers a frame late, and the thing trembles against the page. Hold it with `position: sticky`, and use a scroll timeline.

## 4. Following, at any refresh rate

*What it feels like:* something with weight on the end of the hand: a lamp being pulled, a camera that turns with you.

The usual line takes a share of the way on each frame:

```js
now += (goal - now) * 0.1;                        // wrong: a share of each frame, not of each second
```

It is wrong because a faster screen takes that share more often. After 0.2 seconds (tested):

| Screen | The usual line | The line below |
|---|---|---|
| 30 Hz | 47% of the way | 82% |
| 60 Hz | 72% | 82% |
| 120 Hz | 92% | 82% |

Say how long it takes to go half of what is left, and use the time that passed:

```js
const damp = (from, to, half, dt) => to + (from - to) * 2 ** (-dt / half);   // half and dt in seconds
now = damp(now, goal, 0.08, dt);
```

| Half-life | Feels like |
|---|---|
| 0.03 to 0.05 s | Stuck to the hand, only the tremble gone |
| 0.08 to 0.12 s | A light object, a cursor follower |
| 0.2 to 0.3 s | A camera, something heavy |
| Over 0.4 s | Late. The person waits for it |

To translate an old number: share `k` at 60 frames a second is a half-life of `-Math.LN2 / (60 * Math.log(1 - k))`. So 0.1 is 0.11 s.

**Letting go.** To glide on at the speed `v` of the hand, set the goal once: `goal = now + v * half / Math.LN2`. The first moment then has exactly that speed, and there is no friction to tune.

**It never quite arrives.** Stop when what is left is under half a pixel (or 0.06 degrees), set it to the goal, and end the loop.

**When not to.** Damping has no speed of its own: when the goal jumps, it starts at full speed at once. For a thing that should gather speed, or pass its place a little, use a spring (`assets/physics.js`), which is exact at any frame rate.

## 5. Physics: a fixed step, drawn in between

Solid bodies, cloth and ropes give a different result for each length of step. So always step by the same amount, as often as needed, and draw the position between the last two.

```js
function stepper(step, simulate, draw) {          // tested: a fall lands on the same number at 60 and at 144 Hz
  let bank = 0, last;
  return (now) => {
    bank += Math.min((now - (last ?? now)) / 1000, 0.1); last = now;
    while (bank >= step) { simulate(step); bank -= step; }       // keep the state before each step
    draw(bank / step);                            // 0 to 1: how far between the state before and the state now
  };
}
```

A step of 1/120 s suits most things. Without the last line, a 60 Hz simulation on a 144 Hz screen moves on some frames and stands on others. That looks like a stutter, though no frame is late. If `simulate` takes longer than `step`, it falls behind for ever: the cap of 0.1 s is what lets it slow down instead of freezing.

## 6. The hand

- **Answer on the press, not on the click.** `pointerdown` comes about 100 ms sooner.
- **While dragging, no smoothing.** The thing is under the finger, exactly. Smooth only what follows at a distance, and what happens after letting go.
- **Capture the pointer**, so that a fast hand does not lose it.
- **Keep the last position, write once a frame.** Pointer events can come more often than frames. For drawing, take the points in between with `getCoalescedEvents()` (Safari from 18.2).
- **Speed for a throw** is measured over the last 80 ms, not from the last two events. If the hand rested before letting go, the speed is 0.
- **`touch-action: pan-y`** on something that turns sideways. The page still scrolls and no listener has to block it.
- **Queue nothing.** A new press takes over from where the thing is now.

## 7. Before it moves: warm up

The first run is the one people see, and the one most likely to stutter. Do the slow things before, or do them behind a still picture.

| Slow the first time | Do before |
|---|---|
| Shaders | `await renderer.compileAsync(scene, camera)`, then draw once while hidden. In Firefox this still blocks |
| Environment light | Build it once, away from any scroll: 0.3 to 0.5 s in one piece (tested, Windows) |
| Large textures | `renderer.initTexture(map)` in idle time. Otherwise the upload happens in the frame that first shows it |
| Images | `await img.decode()` before the image is brought in |
| Fonts | `await document.fonts.ready` before measuring or splitting text |
| A module for an effect | `import()` when the pointer comes near, not on the click |

**Cut long work up.** Give the browser a breath between pieces: `scheduler.yield()` where there is one (not in Safari), otherwise `setTimeout(resolve, 0)`. In our stage this took the longest piece of modelling from 332 ms to several short ones (tested).

**Start later.** A scene that begins a second after the text is ready hurts nobody. A scene that begins with it makes the first scroll stick.

## 8. While it moves: garbage and memory

**Make nothing inside the loop.** No `new Vector3()`, no `{ x, y }`, no `map()`, no template strings except the one that is written. Each is small, and together they bring a pause of a few milliseconds every few seconds. That is the stutter that seems to have no cause. Make the objects once, outside, and write into them.

**Memory on the card** is width × height × 4 bytes × 1.33 for each map, whatever the file weighed.

| Map | Unpacked | KTX2 (ASTC or BC7) |
|---|---|---|
| 1024 px | 5.3 MB | 1.3 MB |
| 2048 px | 21.3 MB | 5.3 MB |
| 4096 px | 85.3 MB | 21.3 MB |

When a phone runs short, it does not slow down: it takes the graphics card away, or reloads the page. `scripts/mesh.mjs` prints the sum for a model.

**Draw calls.** Some hundreds are fine, and 1,000 is the most that React Three Fiber's own guide suggests. Join what shares a material and never moves. Use `InstancedMesh` for many of the same.

## 9. How many pixels

Most slow scenes are slow because of pixels, not triangles. To test: make the window a quarter of the size. If it is smooth now, it is pixels.

1. **Cap the ratio at 2.** At 3 there are 2.25 times as many pixels, and few people can see it in something that moves.
2. **Cap the total** at about 5 million, for large screens.
3. **Fewer while it moves, all when it rests.** The eye cannot check sharpness in motion. Draw once at full size at the end.
4. **Decide by time, never by name.** Do not look at the model of phone, the user agent, the number of cores or `deviceMemory`: they do not know about heat, battery or the other tabs.

How `pace()` in `templates/motion/three-stage.js` does it: it takes the middle one of the last 20 frame times. If that is over 21 ms, it goes one step down (1, 0.8, 0.65, 0.5 of the ratio) and measures again. If fewer pixels did not help, the page is limited to 30 or busy elsewhere, so it goes back to sharp and stays there. After a rest it tries one step up, twice at most, so that it does not swing to and fro.

| Simulated case (tested) | Steps taken |
|---|---|
| 10 ms a frame | stays at 1 |
| 40 ms, all of it pixels | 1, 0.8, 0.65 |
| 33 ms whatever the size (Low Power Mode) | 1, 0.8, back to 1 |

After pixels, give up in this order: blur and other passes over the whole picture, live shadows (bake them), transparent layers, then detail in the model. Never the contact shadow or the light: without them it looks cheap, not fast.

## 10. Phones and tablets

| On iOS | So |
|---|---|
| Low Power Mode gives 30 frames a second, on purpose | Everything must look right at 30: sections 4 and 5 |
| Page script stays near 60 unless the setting is changed | Movements in CSS may be smoother than yours |
| A frame from another site runs at half rate until it is touched | Do not judge an embed before touching it |
| Heat lowers the rate further | Test for five minutes, not for ten seconds |
| 16 WebGL contexts on a page, 4 in a worker | One canvas with several views, not one canvas for each card |
| A canvas may have 8192 × 8192 pixels. The fixed limit for all canvases together was removed in 2023: now too much memory can close the page | Set `canvas.width = 0` on what you drop |
| The address bar changes the height during a scroll | `svh`, and ignore changes of height alone |

These are from WebKit's source and bug reports. We have no iPhone here, so none of it was measured by us.

## 11. Rest

- **Nothing moves, nothing draws.** End the loop when the last thing has arrived. Start it from the event that changes something.
- **Off screen:** `IntersectionObserver`, with a small margin so that it is awake when it comes in.
- **Hidden tab:** listen to `visibilitychange`, stop, and forget the last time, or the first step after it is huge.
- **Longer than five seconds by itself**, next to other content: it needs a way to pause, stop or hide it (WCAG 2.2.2, level A). Most of the time the better answer is that it ends.

## 12. Sharp when still

A movement that ends blurred looks unfinished, and people cannot say why.

- **Land on whole pixels of the screen**, not of the page: `Math.round(x * devicePixelRatio) / devicePixelRatio`. At a ratio of 1.5, 10.4 becomes 10.67 (tested). Only at rest: rounding on the way makes slow movements tick.
- **Half-pixel text.** `translate(-50%, -50%)` on a box with an odd height puts text between pixels. Centre with grid, or take the transform off when the movement is over.
- **Text that grows.** Text on its own layer may be drawn at the first size and stretched. Take `will-change` away at the end, so that it is drawn afresh.
- **Hairlines.** At a ratio of 1.25 or 1.5, common on Windows, a border keeps an even width because the browser rounds it. A line drawn as a 1 px box, or in SVG, does not: it is thicker in one place than in another. Use a border.
- **Canvas.** Its size must be the size on the page times the ratio, to the pixel. `devicePixelContentBoxSize` from a `ResizeObserver` gives it exactly. Safari does not have it, and in Chrome's phone emulation it ignores the emulated ratio (tested): use it only if it agrees with your own sum to within 2 px.
- **Scaled pictures.** Bring them in at `scale: 0.98` and end at exactly 1.

## 13. Reduced motion is its own design

It is a setting for people who become ill from movement: dizziness, nausea, migraine. They still want to know what happened. Decide for each movement:

| Instead of | Do |
|---|---|
| Sliding, growing, turning to a new place | Cross-fade in place, 120 to 200 ms |
| A scroll scene with a held picture | The same pictures, each beside its text, cut from one to the next |
| Depth on scroll, camera moves, zoom | The best single view, still |
| Something that turns by itself | Still, and it can be turned by hand |
| A spring after a drag | It stays where it is let go, or is there at once |
| A progress bar | Keep it. It is information |

What makes people ill most: large areas that move, zoom, turning, and layers at different speeds. A small thing that moves a little is rarely the problem. No source we read gives a safe speed or distance.

Read the setting when something is about to move, not once at the start: people switch it on because of what they have just seen. `transition: none` on everything is not a design; it also takes away the fades that tell people what changed.

| WCAG 2.2 | Level | Asks |
|---|---|---|
| 2.2.2 Pause, Stop, Hide | A | Moves by itself for over 5 s beside other content: a way to stop it |
| 2.3.1 Three Flashes | A | No more than three flashes in any second |
| 2.5.1 Pointer Gestures | A | Another way than two fingers or a drawn path |
| 2.5.4 Motion Actuation | A | Another way than tilting or shaking, and a switch for it |
| 2.5.7 Dragging | AA | Another way than dragging, with a single press |
| 2.3.3 Animation from Interactions | AAA | Movement set off by an action can be turned off |

## 14. Measure with `scripts/film.mjs`

```bash
node scripts/film.mjs page.html --out strip.png        # also: --press ".menu"  --phone  --json
```

It opens the page in the browser on this machine, lets it open and rest, scrolls, moves the pointer, rests again, then opens it once more for someone who asked for less motion. It ends with exit code 1 if something must be fixed. Look at the strip as well: numbers do not see a jump that was drawn on time.

A run on `demo/craft.html` (tested, Chrome, a screen of about 100 Hz, GTX 1660):

```text
MOVES WELL   craft.html   Chrome
  scroll     229 frames     6 late   worst 190.1 ms   p95 10.1 ms   script 0.1 ms
  pointer    159 frames     0 late   worst 10.4 ms   p95 10.1 ms   script 0.8 ms
  look  scroll: scrolling: 6 of 229 frames late, worst 190.1 ms
```

Read it like this: almost every frame is on time (p95 is one refresh), script has nothing to do with it, and there is one long gap while scrolling. Another run an hour earlier gave 9 late and a worst of 100 ms. So run it three times, and believe what comes back each time. `late` is more than one and a half refreshes.

| It says | It means | Do |
|---|---|---|
| `scroll` or `pointer`, look | Over 5% late, or one gap of 120 ms or more | One gap: something starts then, section 7. Many: section 15 |
| The same, fix | Over 15% late, or a gap over 250 ms, on a real card | The same, before anything else |
| `script` | Over 6 ms of your script in a frame (over 12: fix) | Reads after writes, work that can be done before, allocation |
| `pause` | Some ten seconds after opening, untouched, something still changes, and there is no button to stop it | Let it end, or add a button whose name says pause or stop |
| `idle` | A loop asks for frames though nothing changes. ScrollTrigger always does; your own should stop | Section 11 |
| `reduced` | Something still moves for people who asked for less | Section 13 |
| `layout` | It animates `top`, `width` or the like | `transform`, or `clip-path` |
| `ratio` | A canvas has more than two pixels for each on the page, in each direction | Section 9 |
| `named` | A canvas says nothing to a screen reader | `role="img"` and a label, or hide it if it is decoration |
| `shift` | The page jumps as it opens | Sizes on images and embeds; hold with `sticky`, not with a pin |
| `software drawing` | There is no graphics card here | Do not judge speed from this machine |

It also marks movements that everybody uses: all things rise, one curve for all, only stock curves, loops, turntables, strips of logos, text that types, a taken wheel. One is a question. Several together are the usual look.

## 15. Find a stutter, step by step

1. **Make it happen on purpose.** Write down what you do and on which device. If it is only the first time, go to section 7.
2. **Rule out the tools.** A private window without extensions, the built version and not the development one, a charged battery.
3. **Record** in the Performance panel: two seconds, no more. Look at the row of frames and find the late one.
4. **Look under it, on the main thread:**

| Under the late frame | It is | Do |
|---|---|---|
| A long yellow block | Script | Open it, find your widest function |
| Purple, with a red corner | Layout forced by script | Reads first, then writes |
| Green, or a large area in "Paint flashing" | Paint | A shadow, a blur or a gradient that moves. Fade a ready-made one |
| "Minor GC" or "Major GC" | Garbage | Section 8 |
| Almost nothing, and the frame is still late | The card, or decoding | Step 5 |
| Nothing, and no frame is late, but it looks rough | Uneven steps | Sections 4 and 5; or two things that write to one place |

5. **Is it pixels?** Make the window small. Smooth now: section 9. Still rough: too many layers or draw calls. Turn half of the things off, then half of what is left.
6. **Slow the script down** four times in the panel. It shows what a cheaper phone will do with script. It says nothing about its graphics card.
7. **Change one thing, and measure again** in the same way. If the number did not move, take the change out.
8. **On the phone itself:** remote debugging over a cable, with Chrome for Android and Safari for iOS. Film the screen in slow motion if you cannot connect it.

## 16. Sources

- Frame time: MDN, Animation performance and frame rate. INP: web.dev.
- iOS: WebKit bugs 215745 (Low Power Mode) and 195325 (canvas memory, fixed 2023); Mozilla bug 1818346; WebKit source, `AnimationFrameRate.cpp`, `CanvasBase.cpp`, `WebGLRenderingContextBase.cpp`, `UnifiedWebPreferences.yaml`, December 2026.
- Pixels: three.js manual, Responsive design. Draw calls: React Three Fiber, Scaling performance. Memory: MDN, WebGL best practices; Khronos KTX developer guide.
- Movement and illness: W3C, Understanding 2.3.3; WebKit blog, Responsive Design for Motion, 2017. Criteria: WCAG 2.2.
- Browser support: MDN browser-compat-data 8.1.14.
- Lines marked (tested): our own runs, December 2026. The formulas are ordinary mathematics, written out here. Half-life values are what we use (convention).

## 17. Checks

- [ ] `scripts/film.mjs` ran three times on the page, and the strip was looked at
- [ ] No line in a loop takes a share of the way without the time that passed
- [ ] One loop, one clock, one place that writes the camera or the transform
- [ ] A drag is under the finger, with no smoothing
- [ ] The first run is as smooth as the second
- [ ] Nothing is made with `new`, `{}` or `map()` inside the loop
- [ ] The pixel ratio is capped, and lowered by measured time only
- [ ] Nothing draws at rest, off screen or in a hidden tab
- [ ] At rest, text, lines and canvas are sharp at a ratio of 1, 1.5 and 2
- [ ] It looks right at 30 frames a second
- [ ] The reduced version was designed, and someone looked at it
- [ ] What was not tried on a real phone is said to be untried
