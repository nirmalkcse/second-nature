# Micro-interactions: small answers on ordinary controls

*What a control must tell a person in the half second after they touch it, with twenty-eight working recipes that do it.*

A micro-interaction is one small task and its answer: a press, a toggle, a copy, a save. [feedback.md](feedback.md) sets the contract and the states, [motion.md](motion.md) the springs and curves, [sensory.md](sensory.md) the craft of haptics and sound, and [delight.md](delight.md) the playful controls in `assets/fidget.js`. This file is the layer between them: the recipes in `assets/micro.css` and `assets/micro.js`, live in `demo/micro.html`. Whole components are in [components.md](components.md) and `assets/kit.css`, larger animation code in [motion-recipes.md](motion-recipes.md), gestures in [gestures.md](gestures.md).

## Contents

1. The model: trigger, rules, feedback, loops and modes
2. The timing table
3. Rules for small motion
4. The catalogue
5. Six recipes in full
6. Native equivalents
7. Loops and modes: the tenth time and the thousandth
8. Micro-copy
9. Details noticed only when missing
10. Anti-patterns
11. How to test one
12. Checks

## 1. The model: trigger, rules, feedback, loops and modes

Dan Saffer's *Microinteractions* (O'Reilly, 2013) gives every micro-interaction one structure: a trigger, rules, feedback, and loops and modes, with a chapter on each (Saffer 2013). Nielsen Norman Group reduces the idea to "trigger-feedback pairs" and notes that a trigger is either a person's action or a change in the system's state (NN/g 2018). Evidence grade **C**: a practitioner's framework, not a measured result. Its use is as a checklist that stops the invisible half, the rules and the loops, being left to chance.

| Part | The question | Decide explicitly | Seen in |
| --- | --- | --- | --- |
| **Trigger** | What starts it? | The control and how it shows it can be used; the pointer, touch and keyboard paths; or the system condition (a sync, a threshold) | Press, focus ring, tooltip, drop target |
| **Rules** | What may happen, in what order, and what cannot? | One request at a time; busy only after 150 ms; a confirmation that reverts; a limit and what happens past it | `asyncButton()`, `copyButton()`, `countState()` |
| **Feedback** | What is seen, heard and felt, and how little is enough? | One change per rule worth knowing, where the eye already is, and also in words | Tick, roll, bump, tint, toast |
| **Loops and modes** | How long does it last, what if it repeats, what changes with use? | The clock; the behaviour when pressed again mid-flight; the tenth use; whether any state changes what a control means | Toast clock, `replay()`, theme |

- **Decide all four before styling.** Feedback designed without rules gives a button that animates "Saved" and sends two requests.
- **It is a micro-interaction only if it is one task.** A scrollbar, an alarm and a volume control are; a video player is a feature, and several steps are a flow (NN/g 2018). Flows are in [flows.md](flows.md).
- **Four jobs justify one** (NN/g 2018): encouraging engagement, showing system status, preventing errors, communicating the brand. This library ranks them status, then prevention, then engagement, and treats the brand as optional.

## 2. The timing table

What must answer within what. The perceptual limits are in [perception.md](perception.md), section 11; waiting is in [feedback.md](feedback.md), section 9. Rows marked estimate are this library's defaults, set in `micro.js`. Count frames, not impressions: at 60 Hz, 100 ms is six frames, and if the pressed state is not in the first or second frame after the pointer goes down, the fault is in the handler, not the curve.

| Moment | Answer within | Status |
| --- | --- | --- |
| Pointer or finger down | About 100 ms at most (range 50–200); the next frame in practice | measured (Miller 1968; Card, Moran & Newell 1983, via perception.md) |
| Haptic and sound for that press | The frame the pixels change: touch 5–50 ms, sound 20–70 ms after contact | **B**, one laboratory (Kaaresoja 2016, via perception.md) |
| Result of an action | Under 150 ms: show the result and no busy state | estimate (`busyWindow` delay; feedback.md gives 150–300 ms) |
| Busy state, once shown | Stays at least 400 ms; 600 ms for a save indicator | estimate (feedback.md gives 300–500 ms) |
| Work past 1 s; past 10 s | A progress signal; an estimate and a way to leave | convention (feedback.md, section 9) |
| Keyboard focus | At once. The ring is never faded in or delayed | this library |
| First tooltip under a pointer; the next | 500 ms; 0 ms within 300 ms of the last one closing | convention, 300–500 ms (components.md, section 5) |
| In-place confirmation ("Copied") | Shown for 1.5 s, then reverts | estimate |
| Toast | 5 s, or 8 s with an action; paused on hover, on focus and in a hidden tab | estimate; the pause answers WCAG 2.2, SC 2.2.1 |
| Tint on a row that changed | Fades over 1.2 s | estimate |
| Two channels meant as one event | One frame; about 20 ms apart, their order can be told | measured (Hirsh & Sherrick 1961, via perception.md) |

## 3. Rules for small motion

- **Name the job or do not move.** Confirm, connect, orient or soften ([motion.md](motion.md), section 1). A state can always change without travel.
- **Frequency sets the ceiling.** Focus, typing and hover happen constantly: colour only, in 100 ms. A toggle or a tab happens often: one short spring. A success is rare: it may be drawn. The full table is in motion.md, section 2.
- **Once, never looping.** Every keyframed recipe here runs one time. The only loops are the spinner and the skeleton, which stand for time still passing and stop when it does.
- **Out is quicker and plainer than in.** Exits use `--sn-dur-instant` or `--sn-dur-fast` and no spring: the person has already decided.
- **Interruptible.** Transitions retarget, one-shots restart cleanly (`replay()`), and nothing blocks the next press.
- **Reduced motion keeps the state and the fade.** Distances and pure-travel durations are multiplied by `--sn-motion`, so they fall to zero while colour and opacity still change (WCAG 2.2, SC 2.3.3 is the AAA statement of this).

**Distance by size.** The edge of a thing should travel a few pixels whatever its size, so the percentage shrinks as the element grows: edge travel = scale change × half the dimension. These are the library's working numbers (estimate).

| Element | Press | Enters from | Most it travels | In the recipes |
| --- | --- | --- | --- | --- |
| Up to 24 px: icon, badge, tick | scale 0.92 | scale 0.8 | 1–3 px at the edge | badge 14% of 20 px is 1.4 px; like fill 0.8 to 1 |
| 32–48 px: button, switch, field | scale 0.97 | a 4–8 px offset | 6–8 px | shake ±6 px, tooltip 4 px, back to top 8 px |
| 160–420 px: menu, toast, card, row | scale 0.985 | scale 0.94, or 8–12 px | 12 px | menu 0.94, toast 12 px |
| Full width, or the page | none | opacity only | 0 px | theme cross-fade |

**When bounce is allowed.** All four must hold: the element is small (about 24 px, or the thumb of a control); the person chose the action and it is a positive one; it is occasional; the bounce is 0.3 or less. Here that is the like fill (`--sn-spring-bouncy`), the switch thumb (`--sn-spring-snappy`) and the list released after a pull (`--sn-spring-release`). Never on an error, a payment, a deletion, a large surface, or anything opened from the keyboard.

## 4. The catalogue

Every recipe, numbered as in `micro.css`. Haptic and sound are the names `feedback.play()` takes in `assets/feedback.js`; they play only where the platform has them and the person has not turned them off, and "none" is a decision, not a gap ([sensory.md](sensory.md), section 6 maps the names to each platform). Every row keeps its state change under reduced motion; the last column says what goes.

| # | Moment | The person needs to know | Recipe | Duration and curve | Haptic and sound | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | Press | It felt that | `.sn-m-press` | down `--sn-dur-instant`, ease-out; up `--sn-spring-micro` | none; `light` only where a physical key would click | a dip in opacity, no scale |
| 02 | Like or favourite | It is kept, and can be undone | `.sn-m-like` | fill in on `--sn-spring-bouncy`, out in `--sn-dur-instant` | `light` on, none off | fills without the pop |
| 03 | Checkbox | This one is done | `.sn-m-check` | box `--sn-dur-fast`; tick drawn in `--sn-dur-base` | `selection` | tick appears with the fill |
| 04 | Switch | It is on now, with no Save | `.sn-m-switch` | thumb `--sn-spring-snappy`; track `--sn-dur-base` | `light` as it seats | thumb changes side at once |
| 05 | Copy | It is on the clipboard | `copyButton()`, `.sn-m-swap` | swap `--sn-dur-fast`; holds 1.5 s | `light`; `error` if refused | labels cross-fade, no rise |
| 06 | Busy, then result | Working; worked; did not; no answer | `asyncButton()`, `.sn-m-async` | busy after 150 ms for 400 ms or more; result 1.6 s; gives up after 20 s and says that it does not know | `success` or `error` with the result | spinner breathes, not turns |
| 07 | Refused entry | That was not accepted | `.sn-m-shake`, `replay()` | `--sn-dur-slow`, ease-out, ±6 px, once | `error` | no shake: edge and message |
| 08 | Field focus | Typing goes here | `.sn-m-labelled`, `.sn-m-msg` | colour, `--sn-dur-instant` | none | unchanged |
| 09 | Number changes | The total moved, and which way | `rollNumber()` | one line per digit, `--sn-spring-swift` | `selection` on the control that caused it | digits swap at once |
| 10 | Count goes up | One more arrived | `.sn-m-bump`, `replay()` | `--sn-dur-slow`, ease-out, 14% | `light` if the person caused it | number changes, no swell |
| 11 | Row added or removed | It is here; it has gone | `.sn-m-item` | fade `--sn-dur-base`; height `--sn-spring-swift` | `light` on add; none on remove | fade; height at once |
| 12 | Row changed elsewhere | This is the one that changed | `highlightChange()` | `--sn-m-flash-duration`, ease-out | none: nobody touched it | kept: it is colour |
| 13 | Content loading | It is coming, in this shape | `.sn-m-load`, `.sn-m-bone` | cross-fade `--sn-dur-base` | none | no breathing |
| 14 | Accordion | It opened here | `.sn-m-collapse`, `.sn-m-chevron` | `--sn-spring-swift` for both | none | opens at once |
| 15 | Tab change | You are on this one | `.sn-m-tabs` | `--sn-spring-swift` | `selection` | line changes place at once |
| 16 | Tooltip | What this is called | `tooltipGroup()`, `.sn-m-tip` | waits `--sn-m-tip-delay`; in `--sn-dur-instant` | none | no rise |
| 17 | Menu opens | It came from that button | `.sn-m-menu` | in `--sn-spring-swift` from 0.94; out `--sn-dur-instant` | none | fade only |
| 18 | Toast | Done, and it can be taken back | `toast()`, `.sn-m-toast` | in `--sn-spring-swift`, 12 px; out `--sn-dur-fast` | none: the action already answered | fade only |
| 19 | Pull to refresh | Far enough; working; finished | `.sn-m-refresh` | 1:1 while held; home on `--sn-spring-release` | `rigid` at the threshold; `success` when content lands | follows the finger; returns at once |
| 20 | Progress | How far, and that it ended | `.sn-m-progress` | `--sn-dur-slow`, ease-out, per step | `success` at the end of a long task | kept, shortened |
| 21 | Success | It is finished | `.sn-m-success` | circle `--sn-dur-slow`, then tick `--sn-dur-base` | `success` as the tick starts | fades in already drawn |
| 22 | Autosave | Nothing was lost | `autosaveIndicator()`, `.sn-m-save` | busy after 300 ms for 600 ms or more | none; failure is announced | unchanged |
| 23 | Limit approaching | How close, in words | `countState()`, `.sn-m-meter` | `--sn-dur-base`, ease-out | none | kept |
| 24 | Dragging over a target | Letting go here will work | `.sn-m-drop` | `--sn-dur-fast`; 1% scale on `--sn-spring-micro` | `selection` on entering, `light` on drop | no scale |
| 25 | Keyboard focus | The keyboard is here | `.sn-m-focus` | offset 6 px to 2 px in `--sn-dur-fast` | none | ring is simply there |
| 26 | Long page | There is a quick way back | `scrollTopButton()`, `.sn-m-top` | `--sn-spring-swift`, 8 px | none | fade; scroll jumps |
| 27 | Theme change | The whole page changed, on purpose | `easeTheme()` | cross-fade, `--sn-dur-base` | `selection` | kept: opacity only |
| 28 | Row actions | These act on this row | `.sn-m-row`, `.sn-m-row-actions` | opacity, `--sn-dur-instant` | none | unchanged |

## 5. Six recipes in full

Taken verbatim from the two assets. A test in `tests/micro.test.mjs` fails if they drift.

**Press.** Faster down than up, a smaller sink for a larger surface, and an opacity dip in place of scale under reduced motion.

```css
.sn-m-press {
  transition:
    scale var(--sn-spring-micro-duration) var(--sn-spring-micro),
    opacity var(--sn-dur-fast) var(--sn-ease-out);
}
.sn-m-press[data-size='large'] {
  --sn-m-press: 0.015;
}
.sn-m-press:active,
.sn-m-press[data-pressed] {
  scale: calc(1 - var(--sn-m-press) * var(--sn-motion));
  opacity: calc(0.86 + 0.14 * var(--sn-motion));
  transition-duration: var(--sn-dur-instant);
  transition-timing-function: var(--sn-ease-out);
}
```

**Focus ring.** Full strength on the first frame; only its distance eases. CSS transitions do not add up, so the list repeats the press pair and the two recipes can share an element.

```css
.sn-m-focus {
  outline: 2px solid transparent;
  outline-offset: 6px;
  transition:
    outline-offset calc(var(--sn-dur-fast) * var(--sn-motion)) var(--sn-ease-out),
    scale var(--sn-spring-micro-duration) var(--sn-spring-micro),
    opacity var(--sn-dur-fast) var(--sn-ease-out);
}
.sn-m-focus:focus-visible {
  outline-color: var(--sn-accent);
  outline-offset: 2px;
}
```

**Row actions.** Hidden only where a pointer can hover, always in the tab order, simply visible on touch.

```css
@media (hover: hover) and (pointer: fine) {
  .sn-m-row .sn-m-row-actions {
    opacity: 0;
    transition: opacity var(--sn-dur-instant) var(--sn-ease-out);
  }
  .sn-m-row:hover .sn-m-row-actions,
  .sn-m-row:focus-within .sn-m-row-actions {
    opacity: 1;
  }
  .sn-m-row .sn-m-row-actions:has([aria-expanded='true']) {
    opacity: 1;
  }
}
```

**Badge that bumps.** Two identical keyframe sets under two names: flipping the attribute restarts the animation with no forced layout, however fast the count rises.

```css
.sn-m-bump[data-bump='a'] {
  animation: sn-m-bump-a var(--sn-dur-slow) var(--sn-ease-out);
}
.sn-m-bump[data-bump='b'] {
  animation: sn-m-bump-b var(--sn-dur-slow) var(--sn-ease-out);
}
@keyframes sn-m-bump-a {
  35% {
    scale: calc(1 + 0.14 * var(--sn-motion));
  }
}
@keyframes sn-m-bump-b {
  35% {
    scale: calc(1 + 0.14 * var(--sn-motion));
  }
}
```

```js
export function alternate(current) {
  return current === 'a' ? 'b' : 'a';
}
export function replay(el, attribute) {
  el.setAttribute(attribute, alternate(el.getAttribute(attribute)));
  return el;
}
```

**Busy without a flash.** The whole rule behind `asyncButton()` and `autosaveIndicator()` (both longer, in `micro.js`): quick work never shows busy, and busy once shown is held long enough to read. The result is never delayed for work that was quick.

```js
export function busyWindow(elapsedMs, { delay = 150, minimum = 400 } = {}) {
  if (elapsedMs <= delay) return { busyFrom: null, resultAt: elapsedMs };
  return { busyFrom: delay, resultAt: Math.max(elapsedMs, delay + minimum) };
}
```

**Drop target.** The edge goes from dashed to solid as well as tinted, and a script changes the words to "Drop to add", so the state does not rest on colour.

```css
.sn-m-drop {
  border: 1.5px dashed var(--sn-label-3);
  border-radius: var(--sn-radius-lg);
  background-color: transparent;
  transition:
    background-color var(--sn-dur-fast) var(--sn-ease-out),
    border-color var(--sn-dur-fast) var(--sn-ease-out),
    scale var(--sn-spring-micro-duration) var(--sn-spring-micro);
}
.sn-m-drop[data-drag-over] {
  border-style: solid;
  border-color: var(--sn-accent);
  background-color: var(--sn-accent-soft);
  scale: calc(1 + 0.01 * var(--sn-motion));
}
```

## 6. Native equivalents

On native platforms the standard control already does most of section 4: use it first ([platforms/apple.md](platforms/apple.md), [platforms/cross-platform.md](platforms/cross-platform.md)). For custom work, these are the documented tools (API names read from Apple and Android documentation in December 2026).

| The moment | SwiftUI | Android, Jetpack Compose |
| --- | --- | --- |
| A cue on a state change | `.sensoryFeedback(.selection, trigger: value)`; also `.success`, `.error`, `.impact(weight:intensity:)` (iOS 17) | `view.performHapticFeedback(HapticFeedbackConstants.CONFIRM)`; `REJECT` (API 30); `TOGGLE_ON`, `SEGMENT_TICK`, `GESTURE_THRESHOLD_ACTIVATE` (API 34) |
| An icon that answers once (like, copied) | `.symbolEffect(.bounce, value: count)` (iOS 17); `.contentTransition(.symbolEffect)` to replace a symbol | `animateFloatAsState` on scale with a `spring` spec; `AnimatedContent` to swap the icon |
| A number that rolls | `.contentTransition(.numericText(value: total))` on a `Text`, changed inside `withAnimation` | `AnimatedContent(total, transitionSpec = { … })` with a vertical slide |
| A one-shot in several steps (shake, bump) | `.phaseAnimator(_:trigger:content:animation:)`; `keyframeAnimator(initialValue:trigger:content:keyframes:)` | `Animatable` with `animateTo` calls in sequence; a `keyframes` spec |
| An indicator that slides between items | `matchedGeometryEffect(id:in:properties:anchor:isSource:)` | `animateDpAsState` or `animateIntOffsetAsState` on its offset; `updateTransition` when several values move as one |
| A label that changes in place | `.contentTransition(.opacity)` or `.interpolate` | `AnimatedContent`; `Crossfade` for a plain fade |
| A row entering or leaving; a height change | `.transition(_:)` inside `withAnimation` | `AnimatedVisibility`; `Modifier.animateContentSize()` |
| A colour or value easing to its new state | `withAnimation(_:_:)` with a spring animation | `animateColorAsState`, `animateFloatAsState`; springs are the default spec |
| Reduced motion | `@Environment(\.accessibilityReduceMotion)` | the system setting that removes animations; test with it on |

Content transitions take effect only inside an animation (Apple, `ContentTransition`). `SensoryFeedback` also has `.increase`, `.decrease`, `.start`, `.stop`, `.alignment` and `.levelChange`; use each for its documented meaning only.

## 7. Loops and modes: the tenth time and the thousandth

**Loops** decide how long a micro-interaction lives and what happens when it repeats. Each recipe closes itself (1.5 s, 5 s, 1.2 s) and each has a stated answer to "again, mid-flight": transitions retarget, `replay()` restarts, `rollNumber()` waits and goes to the latest value, `asyncButton()` ignores the press, a new toast replaces the old, and `feedback.js` drops cues closer than 28 ms.

| Use | What the person wants | So |
| --- | --- | --- |
| First | To learn what it does | Full words ("Copy link"), a tooltip, the label on screen |
| Tenth | To trust it without watching | The identical answer every time, so the answer becomes a signal. No variation, no escalation |
| Thousandth | Not to notice it | No added latency, no sound, no celebration; a shortcut exists; the confirmation has never once been wrong |

- **Design for the thousandth use, then check the first still works.** What pleases once and delays ever after gets removed ([delight.md](delight.md), section 8).
- **Batch what repeats.** Three archives in a row are one toast ("3 invoices archived"), not three. A milestone may be marked once; the line against manufacturing them is in [engagement.md](engagement.md).

**Modes** change what the same control means: selection mode, edit mode, a held modifier. Avoid them where a second control would do. Where one is needed, it is visible for as long as it is on (a changed bar or title, not one tinted icon), it has one obvious exit, and Escape leaves it. A mode held by a key or a finger and ended by letting go cannot be forgotten, so prefer it (convention).

**Long press** is invisible, so it is an accelerator and never the only path ([details.md](details.md)). Give it progressive states: the ordinary press at 0 ms; a hint that a hold is being read from about 150 ms (a lift, a ring that fills); recognition at the platform's own threshold, about 0.4 to 0.5 s (convention), with one `medium` cue; then release to commit or move to drag. For an irreversible action, `holdToConfirm()` in `assets/tactile.js` fills linearly, because it shows time, and springs back if released early.

## 8. Micro-copy

The words are part of the micro-interaction: often the only part a screen reader gets. Patterns for every kind of interface text are in [writing.md](writing.md), sections 3 and 5.

| Moment | Write | Not | Why |
| --- | --- | --- | --- |
| Copy confirmed | Copied | Copied to clipboard successfully! | One word is read inside 1.5 s and fits the button |
| Working | Saving | Please wait | Names what is happening, with the button's own verb |
| Done | Saved, then "Saved 2 min ago" | All your changes have been saved | A fact; the time makes it checkable |
| Failed | Not saved. Retry | Error 500 | What is true, then the action |
| After removing | Invoice archived, with Undo | Are you sure? | Undo beats a question that becomes habit |
| A count | 22 characters left; 5 over the limit | 138/160 | Says what the number means |
| Tooltip | Archive | Click here to archive this item | It is a name, not an instruction |

- **One verb through the states:** Save, Saving, Saved. Past tense means it happened.
- **Never ahead of the truth.** "Saved" appears when the save has settled. An optimistic update that fails rolls back in sight, with the reason.
- **The same cell.** Labels for every state sit in one grid cell (`.sn-m-swap`), so the widest sets the width and nothing moves.
- **Said as well as shown.** The visible label is the accessible name, or the outcome goes to a polite live region with `announce()` (WCAG 2.2, SC 4.1.3). Announce outcomes, not every keystroke.

## 9. Details noticed only when missing

| Detail | Do | Where |
| --- | --- | --- |
| Caret colour | `caret-color: var(--sn-accent)` on fields | `.sn-m-labelled` |
| Selection colour | `::selection` tinted from the accent, text still readable | `assets/base.css` |
| Scroll position | Leave `history.scrollRestoration` on `auto`; keep filters and the open tab in the URL; restore panels yourself | [components.md](components.md), section 4 |
| Focus return | When a toast closes, a row is removed or an overlay shuts, focus goes to the trigger or the nearest neighbour, never to the top of the page | `toast()`; the list in `demo/micro.html` |
| Disabled cursor | `not-allowed` when disabled, `progress` when busy, never `pointer` on what will not act | `.sn-m-async`, `.sn-m-switch` |
| Double submit | Lock on the first press with `aria-disabled` (it keeps focus; `disabled` throws it away) and ignore the rest | `asyncButton()` |
| A wait without an end, or silence called "not saved" | Stop waiting after a limit, say that it may have worked, and offer a way to find out | `asyncButton()`, state `unknown` |
| Width that holds | State labels share a cell; changing figures are tabular | `.sn-m-swap`, `.sn-m-roll` |
| First paint | Nothing performs on load: `@starting-style` runs then too, so rows already present carry `data-settled` | `.sn-m-item` |
| Small visual, full target | A 22 px box under a 44 px input; a 31 px switch with a wider hit area | `.sn-m-check`, `.sn-m-switch` |

## 10. Anti-patterns

| Pattern | Why it fails | Instead |
| --- | --- | --- |
| Celebrating what is already visible | A toast for a row the person just watched appear is noise, and teaches them to ignore toasts | Let the change be the confirmation |
| Motion on every hover | Hover is constant; a page that lifts under the pointer is tiring and stuck on touch | Colour in 100 ms, gated to hover devices |
| Confetti or bounce near errors, payments or deletion | Play beside risk reads as carelessness | Calm, exact, one drawn tick at most |
| Fake delay | A spinner held to seem thorough spends the person's time to flatter the product | Hold busy only to stop a flash, and never when busy was not shown |
| "Saved" before it is | The first failure discredits every later confirmation | Say it when it is true; roll back in sight |
| A looping attention-seeker, or a shake for a typing slip | A pulsing badge takes attention for ever; a refusal gesture for ordinary validation scolds | One bump when the count changes; shake for refused credentials only |
| Easing every element on a theme change | Inherited colours lag their parents, so the page ripples | Cross-fade the page as one picture, or cut |
| A state that changes the control's width | Everything beside it jumps | Labels in one cell |

## 11. How to test one

| Test | How | Looking for |
| --- | --- | --- |
| Slow it ten times | Browser animation tools at 10% speed, or the platform's slow-animations switch | Two states overlapping, a wrong origin, properties ending at different times |
| Step frame by frame | Record the screen, scrub by hand | The pressed state in the first frames after contact; no frame showing nothing |
| Interrupt it | Press twice fast; reverse half-way; change the value mid-roll; remove a row while it enters | A jump, a restart from rest, a second request, a stuck state |
| Keyboard only | Tab, Space, Enter, arrows, Escape | A ring on the first frame; focus somewhere sensible after a removal; no keyboard-opened motion |
| Reduced motion | Emulate `prefers-reduced-motion: reduce`, then repeat every test | The state still changes and can still be read; nothing travels |
| Every speed | The same action at 80 ms, 600 ms, 2 s and failing | No flash, no dead wait, a failure that says what to do |
| The twentieth time | Do it twenty times in a row | Anything you begin to wish away |

Also run it with a screen reader (is the outcome spoken once?), in forced colours, at 320 px wide and on a real touch device ([accessibility.md](accessibility.md)). The files here were built and audited but not viewed in a browser by their author: feel is still to be judged by hand.

**Sources.** Saffer, *Microinteractions*, O'Reilly, May 2013 (structure and date from the publisher's listing; the text itself was not read this session). Kendrick, "Microinteractions in User Experience", NN/g, 2018. Apple Developer Documentation: SwiftUI Animations, `SensoryFeedback`, `ContentTransition`, `symbolEffect(_:options:value:)`, `accessibilityReduceMotion`. Android Developers: the Compose animation quick guide and the `HapticFeedbackConstants` reference. WCAG 2.2: SC 2.2.1 Timing Adjustable, 2.3.3 Animation from Interactions, 4.1.3 Status Messages. Timing sources are cited through [perception.md](perception.md).

## 12. Checks

- [ ] Trigger, rules, feedback and loop are each written down for the micro-interaction, not only its animation
- [ ] The pressed state appears within 100 ms of pointer-down, measured in frames
- [ ] Work that returns in under 150 ms shows no busy state; a busy state once shown lasts at least 400 ms
- [ ] A second press during busy sends no second request, and focus stays on the control
- [ ] No state change alters the control's width, and changing figures are tabular
- [ ] Every transition names its properties; none is `all`, none eases in; durations and springs are tokens
- [ ] Bounce appears only on a small element after a chosen, positive action, at 0.3 or less
- [ ] Hover effects sit inside `(hover: hover) and (pointer: fine)`; hover-revealed actions also show on focus and on touch
- [ ] With reduced motion the state still changes and nothing travels
- [ ] Each outcome is in words: a visible label, or one polite announcement
- [ ] Toasts pause on hover and focus, and Undo has another route
- [ ] Nothing loops except an indicator of work still in progress
- [ ] Triggered twice quickly and interrupted half-way, nothing jumps or sticks
