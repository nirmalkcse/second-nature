# Delight

*Controls people enjoy operating, moments worth remembering, and small secrets for the curious.*

Delight is the top layer, not a substitute for the ones under it. An interface must be reliable, then usable, then fast, before charm helps; on a slow or confusing product, charm reads as mockery (Walter, *Designing for Emotion*). Once those hold, this is what separates a product people use from one they like using. `assets/tactile.js` implements the controls described here.

**Goes further:** [engagement](engagement.md) (the science of reward, and the mechanics refused) · [microinteractions](microinteractions.md) (small state changes with code) · [sensory](sensory.md) (sound and haptics) · [shape](shape.md) (geometric signatures).

## Contents

1. Why some interactions feel good
2. The anatomy of a satisfying control
3. A catalogue of tactile patterns
4. Where delight goes, and where it does not
5. Signature moments
6. Easter eggs
7. Sound
8. The honest limits
9. Checks

## 1. Why some interactions feel good

- **Effectance.** People take pleasure in causing an effect (White 1959). The clearer the link between what I did and what happened, the stronger it is. Latency and ambiguity destroy it.
- **Agency.** When an outcome follows an action closely enough, the two are perceived as one event (intentional binding, Haggard 2002). This is why response on the press, within about 100 ms, matters more than any animation that follows.
- **Legible feedback beats abundant feedback.** Game designers call rich feedback "juice". Studies find it helps when it is coherent, direct and tied to the action, and stops helping when piled on: in one, players rated the juicy version higher and performed no better (Juul & Begy 2016; Hicks et al. 2018; Kao et al. 2024).
- **Discrete steps.** A value that clicks into place is easier to control and more pleasant than one that slides. Each detent is a small completed action.
- **Closure.** An ending that is unmistakable: the lid shuts, the tick is drawn, the item lands.
- **Predictable, with a little life.** Exactly the same response every time is mechanical; random responses are unsettling. The good ones vary inside a narrow band (see the three clocks of the home-screen jiggle in [motion.md](motion.md)).

## 2. The anatomy of a satisfying control

Every control people fidget with has the same five parts. Remove one and it goes flat.

| Part | What it is | How to build it |
| --- | --- | --- |
| **Answer on the way down** | It responds to the press, not the release | Pointer-down state within 100 ms: a 2–4% sink, a tone change |
| **1:1 while held** | It moves exactly with the hand, no easing, no lag | Set position directly from the pointer; physics only after release |
| **Detents** | Discrete positions that can be felt and counted | One selection haptic or soft tick per step; a firmer one at each end |
| **Weight** | It resists at the limits and carries momentum | Rubber-band past the ends; springs that keep release velocity |
| **A clean stop** | It settles in one motion and stays | A critically damped or lightly bouncing spring; no trailing wobble |

Bounce belongs only where the person supplied energy (a flick, a release). The same control moved by a keyboard gets none.

## 3. A catalogue of tactile patterns

| Pattern | Good for | The detail that makes it |
| --- | --- | --- |
| **Press that sinks** (`pressable`) | Every button | Springs back on release, faster down than up |
| **Rotary dial** (`dial`) | Volume, timers, any bounded value with character | Ticks per detent, resists past the ends, arrow keys work |
| **Scrubbable number** (`scrubber`) | Dense tools: spacing, opacity, quantities | Drag the value itself; Shift for coarse, Alt for fine; a plain click still edits |
| **Hold to confirm** (`holdToConfirm`) | Irreversible actions | Linear fill (it is time), quickening pulse, springs back if released early |
| **Magnetic target** (`magnetic`) | One primary call to action on a pointer device | Leans toward the pointer; strength under 0.35 or it flees clicks |
| **Tilting surface** (`tilt`) | A single hero object: a card, a ticket, a product shot | A highlight that travels with the tilt sells the material |
| **Picker wheel** | Time, short ordered lists on touch | Inertial scroll that snaps to rows, one tick each |
| **Pull to refresh** | Lists | Resistance, a threshold felt as a haptic, a spring home. The result is plain: it says "nothing new" when there is nothing. An uncertain payoff on a pull is a slot lever ([engagement.md](engagement.md)) |
| **Swipe to act** | List rows | Commits on projected position; the row follows the finger exactly |
| **Draggable sheet** | Secondary content on phones | See [gestures.md](gestures.md) |
| **Toggle with travel** | Settings | The thumb stretches slightly while pressed, then lands |
| **Segmented control with a sliding thumb** | Mode switches | The thumb moves between segments; it does not cross-fade |
| **Reorderable list** | Anything the person arranges | The lifted item rises (shadow, 2–3% scale); neighbours part to make room |
| **Number that rolls** | Totals, counters, prices that change | Digits move in the direction of the change, tabular figures, no layout shift |
| **Checkbox that draws** | Completing a task | The tick is drawn in about 200 ms; the row responds after it |
| **Dock magnification** | A row of tools on a pointer device | Scale falls off with distance from the pointer; neighbours move continuously |
| **Morphing container** | A button that becomes its result (a field, a confirmation, a player) | One shape changes size and radius; content cross-fades inside it. Never cut |

Rules for all of them:

- **A click or a tap also works.** No gesture is the only way (WCAG 2.5.7, dragging alternatives).
- **The keyboard works**, with the roles and keys in the ARIA Authoring Practices.
- **Under reduced motion**, they still operate: travel and overshoot go, state changes and fades stay.
- **Pointer-only effects are gated** to `(hover: hover) and (pointer: fine)`.
- **Haptics on the causal frame**, and never more than a few per second.

## 4. Where delight goes, and where it does not

Frequency decides (see "Should this animate?" in SKILL.md).

| Moment | Treatment |
| --- | --- |
| Done hundreds of times a day (typing, navigating, shortcuts) | None. Speed is the delight |
| Done often (toggling, selecting, dragging) | Tactile quality: sections 2 and 3 |
| Done occasionally (completing, sending, saving) | A small confirming moment |
| Done once or rarely (first run, a milestone, an upgrade, year-end) | Room for a signature |
| Errors, payments, destructive actions, grief, health | Calm and clear. Nothing playful |

Also: never celebrate something the person can already see happened; never delay the person to show an animation; never repeat a celebration until it becomes wallpaper.

## 5. Signature moments

A product needs one or two, not twenty. A signature is a moment that people would describe to someone else.

How to find it:

1. Name the product's most meaningful moment: the thing the person came to get done.
2. Ask what physical event it resembles (a seal closing, a page turning, a coin dropping, a stamp).
3. Build that one transition with full care: the shape that morphs, the haptic on the frame it lands, a sound if the product has earned sound.
4. Keep everything around it quiet, so it reads.

Known examples and what they are made of: a payment confirmed (a glyph that becomes a tick, a success haptic and a chime on the same frame); a completed to-do (the tick is drawn, the row waits a beat, then leaves); a pulled-to-refresh list (resistance, threshold, release); a status that lives in one shape and changes size and form with springs, never cutting.

## 6. Easter eggs

A hidden reward for the curious. Software has carried them since 1979, and has also banned them (Microsoft, 2002) when undocumented code became a trust problem. Both lessons apply.

A good one is:

- **Discoverable, never required.** Nothing depends on finding it.
- **Harmless.** It changes no data and cannot be triggered into a bad state.
- **Out of the way.** Never in payment, destructive, medical or legal flows.
- **Free until found.** Load it on trigger (`secret(KONAMI, () => import('./egg.js'))`), so it costs nothing in startup.
- **Documented internally** and reviewed like any other code.
- **Respectful of settings:** nothing moves under reduced motion; no sound uninvited.
- **In character** with the product, and short.

Places to hide one:

| Where | Example |
| --- | --- |
| A key sequence | The Konami code; typing the product's name |
| Something that reflects reality | A clock icon showing the real time; a calendar icon showing today's date; a theme that follows the sun |
| A long press or many clicks on the logo | A credits screen, an alternative icon |
| Empty and error states | A 404 page that is worth landing on; an empty list with a drawing that rewards a second look |
| The console and the source | A greeting and a hiring link for the people who look there |
| A date | A quiet change on the product's birthday or a holiday |
| Completing something | Zero inbox, a long streak, the hundredth item: once, not every time |
| Physical play | An element that can be flicked, spun or stacked for no reason at all |

The best ones are the reflective kind: the detail someone notices on the hundredth use and realises was always true.

## 7. Sound

Rare, short and quiet, and never uninvited on the web (see [feedback.md](feedback.md)). When a product has earned it:

- Sounds under about 100 ms read as part of the action; longer ones read as music.
- One family: related pitches and a shared timbre, so they belong to one object.
- Synchronise to the visual and haptic event on the same frame. A late sound is worse than none.
- Pitch carries meaning: rising for success and opening, falling for closing and removal.
- Always behind a setting, and silent by default in a browser.

## 8. The honest limits

- **Fidgeting is not attention.** Studies of fidget toys mostly find they distract (spinners reduced lecture recall). A fidgetable control is pleasant; do not claim it makes people more focused or productive.
- **Juice does not improve performance.** It improves how the product is rated.
- **Novelty wears off.** What still pleases on the thousandth use is speed and precision, not spectacle.
- **You cannot feel it from the code.** Tactile quality has to be tried by hand, on a real device, by the person who asked for it. Say which parts need that.
- **Satisfying is not compulsive.** These patterns reward an action someone chose. The line is in [psychology.md](psychology.md), section 9.

## 9. Checks

- [ ] The product is fast and clear before any of this was added
- [ ] Each tactile control answers on press, tracks 1:1, has detents or a clear end, and stops cleanly
- [ ] Every gesture has a click and a keyboard path
- [ ] Reduced motion keeps function and drops travel
- [ ] One or two signature moments, on rare and meaningful events
- [ ] Nothing playful near errors, money or destructive actions
- [ ] Easter eggs are lazy-loaded, harmless, documented and skippable
- [ ] Sound is off by default and behind a setting
- [ ] The parts that need a real device to judge are named in the report
