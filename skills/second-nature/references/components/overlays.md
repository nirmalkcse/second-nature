# Overlays: dialogs, sheets, popovers and floating messages

*The full specification for every surface that appears above the page: when each is right, sizes, timing, dismissal, focus, semantics, and the browser features that now build them.*

[components.md §5](../components.md) is the short ladder; this file builds each rung. Sheet gestures are in [gestures.md §9](../gestures.md), motion values in [motion.md](../motion.md), web recipes in [platforms/web.md §6](../platforms/web.md), the contents of menus and the command palette in [actions.md](actions.md), and live-region mechanics in [feedback.md](feedback.md). Not covered: onboarding strategy ([guidance.md §7](../guidance.md)) and translucent materials ([materials-depth.md](../materials-depth.md)).

## Contents

1. How to read an entry
2. The ladder from inline to page
3. Rules every overlay shares
4. Blocking surfaces
5. Anchored surfaces
6. Messages
7. Checks

## 1. How to read an entry

Every entry has the same eight parts in the same order: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**. An entry that extends one in another file keeps the parts that apply.

- **Sizes** are web px unless marked. A size this library did not read in a published system is marked `(convention)`; `(estimate)` is this library's working number.
- **The native element comes first:** `<dialog>` and the `popover` attribute before any library. A pattern from the W3C ARIA Authoring Practices Guide (APG) is given for what they do not supply.
- **Browser support** is as of December 2026 (MDN browser-compat-data 8.1.11 and web-features) and comes with a fallback. Stable then: Chrome 158, Firefox 161, Safari 27.2.
- **Timing** comes from [motion.md §4](../motion.md): tooltips and small popovers 120 to 200 ms, menus 150 to 250 ms, dialogs, sheets and drawers 250 to 500 ms. Leaving takes about 70% of arriving.

## 2. The ladder from inline to page

Use the lowest rung that works. Each step up covers more of what the person was doing.

| Rung | Use when | Blocks the page | Closes by | Web primitive |
| --- | --- | --- | --- | --- |
| Inline | The extra content belongs in the flow | No | A toggle | `<details>`, a disclosure ([disclosure.md](../disclosure.md)) |
| Tooltip | A control needs a name or one line of help | No | Leaving, blur, Escape | `popover="hint"` |
| Popover, menu | A few controls or commands tied to a trigger | No | A press outside, Escape | `popover` |
| Side panel | People inspect or edit while the page stays in use | No | Its close button | `<aside>` |
| Sheet, drawer | A short, scoped task, then back | Usually | Close, Escape, scrim, swipe | `<dialog>` |
| Modal dialog | A decision must be made before anything else | Yes | A button, Escape | `<dialog>` with `showModal()` |
| New page | Long, multi-step, or worth a link | n/a | Back | A URL |

Three questions pick the rung. Must the person see or use the page while it is open? Then nothing modal. Is the content worth a link or a reload? Then a page. Did the person ask for it? If not, it is not an overlay at all: never open one unrequested, at launch, or only to inform ([components.md §5](../components.md)).

## 3. Rules every overlay shares

**What the platform now supplies**

| Feature | Gives | Support, December 2026 | Fallback |
| --- | --- | --- | --- |
| `<dialog>` with `showModal()` | Top layer, contained focus, Escape, an inert page, `::backdrop` | Baseline widely available | None needed |
| `closedby="any"` on `<dialog>` | Closing on a press outside | Chrome 134, Firefox 141; in Safari only the 27.3 beta | A click listener that closes when the target is the dialog itself |
| `popover` | Top layer, light dismiss, Escape | Baseline since January 2025 | None needed |
| `popover="hint"` | A tooltip layer that does not close open popovers | Chrome 151, Firefox 153 (Chrome 133 and Firefox 149 shipped an earlier draft that behaves inconsistently); in Safari only the 27.3 beta | `popover="manual"` with your own hover, focus and Escape handling |
| `command` and `commandfor` | Opening and closing with no script | Baseline since December 2025: Chrome 135, Firefox 144, Safari 26.2 | `popovertarget`, or a click handler |
| CSS anchor positioning | Tethering and flipping | The core is in all engines since January 2026: Chrome 125 (`position-area` from 129), Safari 26, Firefox 147. web-features still lists the whole feature as limited, because later additions are not everywhere | Floating UI |
| `@starting-style`, `transition-behavior: allow-discrete` | Entry and exit transitions from `display: none` | Baseline since August 2024 (Chrome 117, Safari 17.5, Firefox 129); the `display` exit transition is Chrome 117 and Safari 18, not Firefox, and `overlay` is Chromium only | The exit is skipped; nothing breaks |
| `CloseWatcher` | One close request for Escape and the Android back gesture | Chrome 126, Firefox 149; in Safari only the 27.3 beta | A `keydown` listener for Escape. `<dialog>` and `popover` handle close requests themselves |
| `inert` | Removes the page behind from focus and assistive technology | Baseline widely available | `showModal()` does it for you |
| `scrollbar-gutter: stable` | No sideways jump when page scroll is locked | Baseline since December 2024 (Safari 18.2) | Pad by the measured scrollbar width |
| `overscroll-behavior: contain` | No scroll chaining out of a scroller that has overflow | All engines: Chrome 63, Firefox 59, Safari 16. On a scroll container with nothing to scroll it works only in Chrome 144 and Firefox 150, not Safari, which is why web-features lists the feature as limited | Keep the root scroll lock below |
| `interpolate-size: allow-keywords` | Animating an inline expansion to `height: auto` | Chromium 129+ only | The grid-rows recipe in [platforms/web.md §6](../platforms/web.md) |
| `dvh` units, `VisualViewport` | Sizing that follows mobile browser chrome and the keyboard | Both Baseline widely available | None needed |

**Focus**

- **In on open.** Usually the first focusable element. For long or structured content, a static element at the top with `tabindex="-1"`, so the start is not scrolled away. For a final, hard-to-reverse step, the least destructive action. For a simple acknowledgement, the button people will press (APG). In a `<dialog>`, put `autofocus` on the element chosen.
- **Contained while modal.** Tab and Shift + Tab wrap inside (APG). `showModal()` does this; a hand-built modal sets `inert` on everything else.
- **Back on close** to the control that opened it. If that control is gone, to a place that continues the task, such as the first of the rows just added (APG).

**Dismissal**

- **Escape closes the top layer only,** one layer per press.
- **A press outside** closes non-modal surfaces and modal ones that hold nothing to lose. A surface with typed input ignores it or asks first.
- **A visible close button** sits in every dialog's tab sequence (APG strongly recommends it). Gestures and Escape are additions.
- **The system back gesture closes it.** Where the browser implements close requests, `<dialog>` and `popover` answer the Android back gesture as they answer Escape; a hand-built layer uses `CloseWatcher`.

```js
/* untested */
const watcher = 'CloseWatcher' in window ? new CloseWatcher() : null;
if (watcher) watcher.onclose = closeLayer;                 // Escape, or the back gesture on Android
else addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLayer(); });
// call watcher.destroy() when the layer closes another way
```

**Background, scrolling and stacking**

- **Inert and marked.** Use `aria-modal="true"` only when the page behind is truly blocked and visibly obscured; a dialog marked modal that is not hides the page from some people using a screen reader (APG).
- **Lock scroll without a jump.** Keep the gutter, then stop the root from scrolling while a modal is open.

```css
/* untested */
html { scrollbar-gutter: stable; }                         /* the gutter stays, so nothing shifts */
html.is-locked { overflow: hidden; }                       /* set while a modal surface is open */
dialog, [popover], .sheet-body { overscroll-behavior: contain; }
```

- **The top layer beats z-index.** A modal `<dialog>` and every shown popover render above the whole page in the order they opened, so they need no z-index. Hand-built layers use the tokens: `--sn-z-sticky` 100, `--sn-z-overlay` 1000, `--sn-z-modal` 1100, `--sn-z-toast` 1200. One consequence: a toast drawn with z-index sits under a modal dialog and is inert. Render the toast region as a `popover="manual"`, or inside the dialog.
- **One at a time.** No modal on a modal. If one sheet leads to another, close the first before showing the second (Apple HIG).

**Motion**

- **From where it was summoned** ([motion.md §5](../motion.md)): a popover or menu grows from its trigger (`transform-origin` on the trigger side), a sheet or drawer comes from the edge it lives on, and a centred dialog stays centred, from scale 0.96 with opacity 0.
- **Opened from the keyboard, no animation.** A tap-opened surface gets no bounce; one released from a drag settles with the `release` spring.
- **Reduced motion** keeps the fade and drops the travel: multiply distances by `--sn-motion`.
- **The scrim** is `--sn-scrim`, and during a drag its opacity derives from progress ([gestures.md §7](../gestures.md)).

**Phones: the keyboard and the viewport**

- Size with `dvh`, never `vh`: `max-block-size: calc(100dvh - 32px)`. Pad edge-attached surfaces with `env(safe-area-inset-bottom)`.
- Where the page does not resize for the keyboard, read the visual viewport and lift the surface by the covered height, so the focused field and the primary action stay visible ([platforms/web.md §10](../platforms/web.md)).

```js
/* untested */
const vv = window.visualViewport;
const fit = () => sheet.style.setProperty('--kb', `${Math.max(0, innerHeight - vv.height - vv.offsetTop)}px`);
vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit);
// CSS: .sheet { padding-block-end: max(env(safe-area-inset-bottom), var(--kb, 0px)); }
```

## 4. Blocking surfaces

### Modal dialog

**Use for / not for.** A decision or a short task that must finish before anything else. Not for a message that only informs, a validation error, a long form, or anything shown at launch ([components.md §5](../components.md)).
**Anatomy.** Scrim, surface, title, body, a footer with Cancel and one primary action, optionally a close button in the header.
**Sizes and spacing.** 400 to 560 px wide, never wider than the viewport less 32 px; 24 px padding (convention). Height is capped with `dvh`: the body scrolls, the title and footer stay. Below about 480 px of width it becomes a sheet (convention).
**States.** Opening, open, busy (stays open, actions blocked), failed (the error appears inside), closing.
**Behaviour.** Centred. Fades and scales from 0.96 in about 200 ms and leaves faster; the CSS is in [components.md §11](../components.md). Cancel and Escape always close it. A press on the scrim closes it only when nothing typed can be lost. It does not close on submit until the server has answered. Button order follows the platform ([components.md §3](../components.md)).
**Keyboard and semantics.** `<dialog aria-labelledby="…">` opened with `showModal()` or `command="show-modal"`. Tab wraps and Escape closes (APG). Add `aria-describedby` only when the body is a sentence or two; leave it off when the body has lists, tables or several paragraphs, which read badly as one string (APG). A `<form method="dialog">` closes the dialog and reports which button was pressed.
**Details that finish it.** The title names the task ("Invite a teammate"), not the product. A hairline appears above the footer only while the body is scrolled. Enter submits from any field.
**Common mistakes.** A `div` with no focus containment. A scrim press that throws away a half-written form. A dialog on a dialog. A dialog to say "Saved". Height set in `vh`, cut off by the phone's browser bar.

### Alert dialog

**Use for / not for.** Interrupting to give an important message and get an answer (APG): confirming something irreversible, or an error that blocks everything. When a confirmation is warranted at all is decided in [actions.md §6](actions.md).
**Anatomy.** A title that names the object and the consequence, one or two sentences, two buttons. No close glyph.
**Sizes and spacing.** Narrower than a task dialog: 280 to 400 px (convention). Centred on every screen size, including phones.
**States.** Open, busy.
**Behaviour.** No light dismiss: a press outside does nothing. Escape means Cancel. Initial focus goes to the least destructive button (APG), and the destructive button is never the default ([actions.md §6](actions.md)).
**Keyboard and semantics.** `<dialog role="alertdialog" aria-labelledby="…" aria-describedby="…">` with `showModal()`. Unlike a plain dialog, the description is part of the pattern and points at the message (APG). The role lets assistive technology treat it specially, for example with the system alert sound (APG).
**Details that finish it.** Buttons are outcomes ("Delete 3 files", "Cancel"). Calm wording, no exclamation marks.
**Common mistakes.** Used to inform. "Are you sure?" as the title. Yes and No. Shown for something Undo could have covered.

### Sheet and bottom sheet

**Use for / not for.** A scoped task closely tied to the current context that people finish and then return: attach a file, pick a destination (Apple HIG). A complex or lengthy flow belongs in a full-screen view or a page (Apple HIG). A non-modal sheet suits supplementary items that affect the main view behind it (Apple HIG, iOS and iPadOS).
**Anatomy.** Scrim (modal only), a surface with rounded top corners, a grabber, a header with Cancel at the leading edge and Done at the trailing edge (Apple HIG, iOS), a scrolling body, optionally a pinned footer action.
**Sizes and spacing.** Detents are the heights where a sheet rests: **large** is fully expanded, **medium** is about half of that, and custom ones are allowed (Apple HIG). Grabber about 36 × 5 px inside a 44 px target; on wide screens the sheet is capped near 640 px and centred (convention). On iPadOS prefer the centred page and form sheet styles (Apple HIG).
**States.** Closed, resting at each detent, dragging, keyboard open, busy.
**Behaviour.** Rises from the bottom with `--sn-ease-sheet` over about 500 ms, or the `smooth` spring ([motion.md §4](../motion.md)). A released drag lands on the detent nearest its projected position, not its release position ([gestures.md §5](../gestures.md)). Content scroll hands off to sheet drag at the top ([gestures.md §9](../gestures.md)). **Dismissal** (Apple HIG): support swiping down; if there are unsaved changes when the swipe begins, ask before discarding. Cancel leaves without saving, Done saves, and Back moves between steps and never dismisses. Pair Done with Cancel or with Back, and never show all three. Offer the medium detent for progressive disclosure, and skip it when the content needs the full height, as a compose view does (Apple HIG).
**Keyboard and semantics.** On the web a modal sheet is a `<dialog>` with `showModal()` and follows section 3. The grabber is a `<button>` that steps through the detents, which is also how it works with VoiceOver on iOS (Apple HIG) and what gives the drag its single-pointer alternative (WCAG 2.2, SC 2.5.7). Escape closes.
**Details that finish it.** The surface extends past the bottom edge by its overshoot, so a bounce never shows a gap. The page behind scales back slightly, driven by the same progress value. Use the platform's sheet on native and Vaul on the web ([platforms/web.md §1](../platforms/web.md)).
**Common mistakes.** Drag as the only way out. A detent chosen from where the finger lifted. A sheet on a sheet. A full-height sheet for a two-button choice. A field hidden under the keyboard.

### Drawer and side panel

**Use for / not for.** A **drawer** is modal and slides from an edge: navigation or filters on a narrow screen. A **side panel** is not modal: people inspect or edit one thing while the page beside it stays in use. Not for a decision that blocks, which is a dialog.
**Anatomy.** A surface on the leading edge (navigation) or trailing edge (detail), a header with a title and a close button, a scrolling body, an optional footer. A drawer adds a scrim; a panel may add a resize handle.
**Sizes and spacing.** A drawer leaves a strip of page visible to press: no wider than the viewport less 56 px, and about 320 px at most. A panel is 320 to 480 px (convention).
**States.** Closed, open; a panel may be pinned or resizing.
**Behaviour.** Slides in from its edge in 250 to 350 ms on a decelerating curve and leaves the way it came (estimate, from [motion.md §4](../motion.md)). A drawer closes on Escape, the scrim, its button and a swipe toward its edge. A panel stays open while the selection behind it changes and swaps its content without replaying its entrance. It remembers its width and whether it was open.
**Keyboard and semantics.** A drawer is a `<dialog>` with `showModal()`. A panel is an `<aside>` with a label: the complementary landmark (APG). Opened by an explicit action, a panel takes focus; when it only follows the selection in a list, focus stays in the list so the arrow keys keep working. Escape closes a panel only while focus is inside it.
**Details that finish it.** A panel never covers the row it describes. Its close button stays in one place whatever the content.
**Common mistakes.** A non-modal panel that traps focus. A modal drawer for something people need beside the page. A panel that re-animates on every selection.

### Lightbox

**Use for / not for.** Looking closely at an image or video, and stepping through a set. Not for content with forms or many links, which is a page.
**Anatomy.** A near-opaque dark scrim, the media, Close, Previous and Next, a counter ("3 of 12"), a caption.
**Sizes and spacing.** The media fits inside the dynamic viewport with room for the controls; controls keep 44 px targets.
**States.** Loading (a small version first, then the sharp one), shown, zoomed, failed.
**Behaviour.** The image grows from its thumbnail and shrinks back into it ([motion.md §7](../motion.md)): give both the same `view-transition-name` (same-document View Transitions, Baseline since October 2025), with a fade as the fallback. Left and Right step through; on touch the strip is a native scroller with `scroll-snap-type: x mandatory`. Pinch and double tap zoom. Closes on Escape, the button, the scrim, the back gesture, and a downward drag that fades the scrim with progress. Stepping replaces the history entry instead of adding one.
**Keyboard and semantics.** A modal `<dialog aria-label="…">`. Real `alt` text. Buttons named "Previous image", "Next image" and "Close". The counter sits in `role="status"`, so a step is announced.
**Details that finish it.** Neighbouring images are preloaded. Controls may fade when idle but return on any movement and on keyboard focus.
**Common mistakes.** No keyboard path. Zoom disabled. Twelve history entries. Controls visible only on hover.

### Command palette: overlay behaviour

**Use for / not for.** Content, ranking and roles are in [actions.md](actions.md), Command palette. This is the surface.
**Sizes and spacing.** Placed in the upper third of the viewport, so the list grows downward and the field never moves (convention). The list area has a fixed height, so results changing do not resize the surface. On a phone it is full screen with the field at the top.
**Behaviour.** No entrance animation: it is opened from the keyboard ([motion.md §2](../motion.md)). Render it in the same frame as the shortcut, so the first keystrokes are not lost. A light scrim or none; a press outside, Escape and the opening shortcut all close it. On close, focus returns to where it was.
**Keyboard and semantics.** A modal `<dialog>` with focus in its field.
**Common mistakes.** A 300 ms scale-in. A surface that changes height on every keystroke. Opening over another modal.

## 5. Anchored surfaces

### Popover

**Use for / not for.** A few controls or some detail tied to a trigger, without blocking the page. If it needs an answer before anything else can happen it is a dialog; if it is only a name it is a tooltip.
**Anatomy.** Trigger, surface, optional arrow, optional title. No scrim.
**Sizes and spacing.** 280 to 360 px wide at most, 4 to 8 px from its anchor, 8 px clear of the viewport edge (convention).
**States.** Closed, open.
**Behaviour.** Opens on press, never on hover when it holds controls. Grows from the trigger side and leaves in about 120 ms ([platforms/web.md §6](../platforms/web.md)). Closes on a press outside and on Escape; opening another popover closes it unless that one is nested inside (MDN). At a viewport edge it flips to the other side, then shifts along the edge, then scrolls inside. On a phone, more than a few controls move to a bottom sheet (convention).
**Keyboard and semantics.** `<button popovertarget="id">` and `<div id="id" popover>`: the browser handles toggling, Escape and light dismiss. A popover with controls takes `role="dialog"` and a label and moves focus inside; the APG says the same of any hover card that holds focusable content. It is not modal, so Tab can leave it. The invoking button is its implicit anchor for CSS anchor positioning.
**Details that finish it.** The arrow points at the centre of the trigger. The surface never covers its own trigger.
**Common mistakes.** Controls inside something that opens on hover. A popover clipped by `overflow: hidden` because it is not in the top layer. Focus left on the page. Modal behaviour without modal semantics.

### Menu

**Use for / not for.** Items, roles and keys are in [actions.md §4](actions.md). This entry covers the menu as a surface: placing, flipping and submenus.
**Sizes and spacing.** At least as wide as its trigger when attached to a split button. Its height is capped by the space available less 8 px, and it scrolls inside (convention).
**Behaviour.** **Placement:** below the trigger, aligned to its leading edge. **Flipping:** above when there is no room below, shifted along the edge to stay in view. The CSS is `position-area` with `position-try-fallbacks: flip-block`, as in [actions.md §4](actions.md). A context menu opens at the pointer. **Submenus** open on the trailing side, flip to the leading side at the edge, mirror in right-to-left layouts, and line their first item up with the parent item. They open on Right arrow, Enter or a press at once, and on hover after a short delay of 100 to 200 ms (estimate). **The safe triangle:** when the pointer leaves a parent item heading for its submenu, it crosses the items in between. Keep the submenu open while the pointer stays inside the triangle formed by its last position and the submenu's two near corners. Without it people must steer along an L-shaped tunnel, and a narrower tunnel is slower (`scripts/effort.mjs --steer`). The technique is associated with classic desktop menus and Amazon's category menu (reported); Floating UI ships it as `safePolygon`.
**Keyboard and semantics.** Right opens a submenu and focuses its first item; Left closes it and returns to the parent item; Escape closes one level and returns focus to what opened it; Tab closes every level (APG).
**Details that finish it.** Hover-opened submenus do not animate. The whole menu closes when the window loses focus or the page scrolls (convention).
**Common mistakes.** A submenu that closes on a diagonal move. Submenus more than one level deep. A root menu that opens on hover. A menu opening off screen.

### Tooltip and toggletip

**Use for / not for.** A **tooltip** names or briefly describes a control on hover and on keyboard focus. It never carries what a task needs ([components.md §5](../components.md)) and never holds anything focusable (APG). A **toggletip** shows the same kind of text when an "i" button is pressed, so it works on touch.
**Anatomy.** Trigger, bubble, optional arrow, optional shortcut.
**Sizes and spacing.** One line where possible, about 240 to 300 px wide at most, 6 to 8 px from the trigger (convention). Text at 4.5:1.
**States.** Hidden, waiting, shown.
**Behaviour.** **Delays:** it appears after a short delay on hover (APG) and at once on keyboard focus. Radix defaults to 700 ms, then skips the delay for 300 ms after one tooltip closes, so sweeping along a toolbar shows each at once; this library's working range for the first delay is 300 to 700 ms ([components.md §5](../components.md), estimate), and `assets/kit.css` uses 400 ms. **It must be** (WCAG 2.2, SC 1.4.13) **dismissible** with Escape without moving the pointer or focus, **hoverable**, so the pointer can move onto the bubble without it vanishing, and **persistent** until hover or focus leaves or the person dismisses it. That rules out auto-hide timers. It also closes when the trigger is pressed. Touch has no hover: use visible text or a toggletip.
**Keyboard and semantics.** The bubble is `role="tooltip"`, referenced from the trigger by `aria-describedby`; focus stays on the trigger and Escape dismisses (APG, which marks this pattern as work in progress). When the tooltip is the control's only name, as on an icon button, the same words must also be its accessible name ([actions.md](actions.md), Icon button). `popover="hint"` is made for this: showing one does not close an open menu or popover, and it closes other hints (MDN). A toggletip is a `<button>` plus a `role="status"` element that receives the text on press, so it is announced.
**Details that finish it.** One tooltip at a time. The shortcut sits in the tooltip. Fade only, with no more than 2 to 4 px of travel (estimate).
**Common mistakes.** Essential information in a tooltip. A bubble that vanishes as the pointer approaches it. A link inside. A `title` attribute as the only name.

### Coach mark and spotlight

**Use for / not for.** Pointing at one new or overlooked control, in context, once. When to teach at all is in [guidance.md §7](../guidance.md). Not a tour of everything at first launch, and not a patch for a poor label.
**Anatomy.** A highlight on the target (a ring, or a scrim with a cut-out), a bubble with a title and one sentence, a primary button, a way to skip, and "2 of 3" in a sequence.
**Sizes and spacing.** Bubble up to about 300 px wide. The cut-out clears the target by 4 to 8 px with a concentric radius (convention).
**States.** Waiting for its target to be visible, shown, dismissed for good.
**Behaviour.** It appears when the feature becomes relevant, after the screen has settled, one at a time. The target stays usable through the cut-out, and using it counts as done. It closes on Escape, its button and a press outside; the dismissal is remembered across sessions and devices. Three steps at most (estimate). A pulsing ring is slow, stops on interaction, and is still under reduced motion ([motion.md §9](../motion.md)).
**Keyboard and semantics.** Non-modal: a labelled `role="dialog"` placed in the DOM right after its target. It does not take focus on appearing; a `role="status"` message announces it. Only a tour the person started themselves moves focus.
**Details that finish it.** It follows its target on resize and hides when the target scrolls away. Help offers a way to see it again.
**Common mistakes.** Seven steps. Covering the thing it points at. Blocking input until "Next". Returning every session.

## 6. Messages

### Toast and snackbar

**Use for / not for.** Confirming something the person just did and can see elsewhere, with at most one action such as Undo. Not for errors, which stay until dealt with, and never the only route to anything ([components.md §5](../components.md)).
**Anatomy.** Surface, message, optional status icon, one action, a close button.
**Sizes and spacing.** No more than two lines of text and an action label of one or two words (Carbon). 288 to 400 px wide on a desktop; the full width less margins on a phone, above the tab bar and the safe area (convention). Pick one corner and keep it: Carbon slides them in at the top right.
**States.** Entering, shown, paused, leaving.
**Behaviour.** **Duration:** about 5 s. Carbon's optional auto-dismiss is five seconds, and [components.md §5](../components.md) gives the same figure, longer with an action. The timer pauses on hover, while focus is inside, and while the window is hidden. **Stacking:** few at once and never covering each other ([components.md §5](../components.md)); one at a time is the calm default. Where several can arrive together, stack them as Carbon does, with a small gap, newest nearest the edge, about three visible and repeats merged into one with a count (convention). Slides 8 to 16 px with a fade and leaves faster; on touch it can be swiped away. **Timing and access:** WCAG 2.2, SC 2.2.1 (Level A) requires that a time limit can be turned off, adjusted to at least ten times its default length, or extended, with a warning before it expires, at least 20 seconds to respond and at least ten extensions, unless the limit is essential, part of a real-time event, or longer than 20 hours. A toast that repeats what is visible elsewhere loses nothing when it goes. A toast holding the only Undo or the only copy of a message is a time limit. So keep a lasting route (a history, a notification centre, Cmd or Ctrl + Z), offer a setting that lengthens or stops auto-dismiss, give a toast that carries an action longer, and never let a timed toast be the only place its action exists. The APG also advises against alerts that disappear on their own and against frequent interruptions.
**Keyboard and semantics.** A `role="status"` region that exists from page load and receives the text (WCAG 2.2, SC 4.1.3). Never move focus to a toast (APG). Carbon notes that actionable notifications take focus when triggered and can disrupt people using a screen reader or a keyboard, which is one more reason to keep the action reachable elsewhere. Put the action into the words ("Message archived. Undo with Ctrl + Z"), because the announcement is text only.
**Details that finish it.** Past tense and specific: "3 files moved to Archive". It never covers the tab bar or a primary action. Over a modal dialog, see the top-layer rule in section 3.
**Common mistakes.** An error in a toast. The only Undo in a toast. Eight stacked. Two seconds on screen. A toast in the far corner of a large display, away from where the person is looking.

### Banner

**Use for / not for.** Page-level or system status that persists: an outage, working offline, a trial ending. Not for the result of one action (a toast or an inline message) and not for promotion.
**Anatomy.** A full-width strip under the top bar or at the top of the content area: status icon, a short message, one action, optionally a dismiss button.
**Sizes and spacing.** At least 40 to 48 px tall; text wraps instead of truncating (convention). One at a time, the most severe first.
**States.** Information, warning, error; dismissible or fixed.
**Behaviour.** It pushes content down and covers nothing, so focus is never hidden beneath it. Present from page load, it does not animate; arriving mid-session, it expands in about 200 ms (estimate). It stays while the condition lasts. A dismissal is remembered until the condition changes. Carbon's names for the same family: an inline notification reports an action or system status near what it concerns, and a callout loads with the page and cannot be dismissed.
**Keyboard and semantics.** Present at load: ordinary content in a labelled `<section>`, not a live region. Appearing later: `role="status"`, or `role="alert"` when it needs attention now ([feedback.md](feedback.md), Live regions). Focus stays where it was. Status is carried by an icon and a word, never by colour alone (WCAG 2.2, SC 1.4.1).
**Details that finish it.** The message says what is wrong, what it affects and what to do. Times are in the person's zone.
**Common mistakes.** Three stacked banners. A banner for a click that worked. A dismissal that resets on every page. A consent wall called a banner while it blocks the page: that is a modal and needs a modal's rules.

**Sources.** W3C ARIA Authoring Practices Guide (modal dialog, alert dialog, menu and menubar, tooltip, alert); WCAG 2.2; Apple Human Interface Guidelines (sheets); Carbon (notification usage); Radix (tooltip); MDN (`popover`); MDN browser-compat-data 8.1.11 and web-features data, read 3 December 2026. Material 3, Fluent 2, Polaris, Atlassian and GOV.UK overlay specifications were not read for this file, which is why its sizes are marked as convention.

## 7. Checks

- [ ] Each overlay sits on the lowest rung of the ladder that does its job, and none opens unrequested
- [ ] Every modal surface is a `<dialog>` opened with `showModal()`, or sets `inert` on the page and contains focus itself
- [ ] On open, focus is inside the surface; on close, it is back on the control that opened it
- [ ] Escape closes exactly one layer, and the Android back gesture closes it too
- [ ] A press outside never discards typed input
- [ ] Opening a modal does not shift the page sideways, and scrolling inside it never scrolls the page
- [ ] No surface is sized in `vh`; on a phone the focused field and the primary action stay above the keyboard
- [ ] A sheet can be closed and resized without dragging, and lands on the detent its release was heading for
- [ ] An alert dialog has `role="alertdialog"`, a description, no light dismiss, and initial focus on the least destructive button
- [ ] A tooltip can be dismissed with Escape, can be hovered, has no timer, and holds nothing focusable
- [ ] A submenu survives a diagonal pointer move from its parent item
- [ ] Toasts announce through a `role="status"` region, never take focus, pause on hover and focus, and are not the only route to Undo
- [ ] A toast shown while a modal dialog is open is visible and operable
- [ ] Under reduced motion every overlay still fades, and nothing travels
