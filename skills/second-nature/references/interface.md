# Interface: the floor

*What every screen gets, whatever else is asked for; the decisions that come up daily; the numbers; the usual faults. Enough for most work on a screen. The tokens, components and platform of the project outrank it.*

## Contents

[Always](#always) · [Decisions](#decisions) · [Numbers](#numbers) · [Faults seen in a second](#faults-seen-in-a-second) · [Where to look further](#where-to-look-further)

## Always

- **Tokens.** One scale each for space, corner, type, colour, height and movement. Colours are named for their job (`label`, `ground`, `accent`, `line`), so light, dark and high contrast are the same parts with other values.
- **States.** Every control: rest, hover, focus, pressed, busy, done, failed, off. Every view: empty, loading, failed, one item, a thousand, very long words.
- **One main action in a view,** and one colour that means "act here". A colour that works as a fill is often too light for words: give it a text version.
- **Space inside a group is smaller than space around it.** Every gap is a step on the scale. Space separates first, then tone, then a hairline.
- **Settings.** Light and dark, larger text, less movement (keep fades, drop travel), more contrast, solid instead of see-through.
- **Web.** `width=device-width, initial-scale=1, viewport-fit=cover`, and zoom left on. `dvh` or `svh`, not `vh`. `env(safe-area-inset-*)` on bars at the edge. Fields at 16 px or more. Hover inside `@media (hover: hover) and (pointer: fine)`. `:focus-visible`. `touch-action: manipulation` on controls. A real `<button>`, `<a>`, `<dialog>`, `<details>` before any `div`. `text-wrap: balance` on headings, `tabular-nums` on figures that change.
- **Apple.** Standard components, text styles, semantic colours, continuous corners, springs. **Android, Windows, anywhere else:** the host's own controls, type and habits, with the same floor.

## Decisions

**Should it exist?** Can it go · can the system decide · can it wait until asked for · can it join its neighbour. Adding is right when it removes a question.

**Should it move?** Seen all day or started from the keyboard: no. Many times a day: 120 ms at most, colour or opacity. Sometimes (menu, sheet, toast): 150 to 350 ms. Rarely: room for character. Only to show where something came from, to tie cause to effect, to confirm, or to soften a jump.

**Spring or curve?** A finger is or was on it, or it can be interrupted: a spring. Nobody can grab it: a curve that slows down at the end. Time itself (progress, hold to confirm): linear. Never one that starts slowly. Overshoot only after a throw.

**Where does a drag land?** Where it was going, not where the finger lifted: carry the speed forward, then choose.

**Which control?** One of 2 to 5: radios, or a segmented control when it switches a view at once. One of up to 15: a select; more: a field that filters. Several: checkboxes. At once: a switch; on Save: a checkbox. About right: a slider with its number; exact: a field. Over the page, the lowest that works: inline, popover, side panel, sheet, dialog, new page. Undo beats "Are you sure?".

**What comes first in a form?** What they came for: where it hurts, which day, which size. Name and number last. What is about to be sent, and what it costs, stands beside the button.

**And after Send?** One press sends once. The fields hold still until the answer, and the confirmation repeats what the server took, not what the fields say by then. Refused: say why, and what helps; a time that has just gone needs another time, not "try again". No answer after 20 s: say that it may have arrived, and how to find out. After Back, draw the page from the form again. `sn try` does all of this to every form.

**What does it cost?** A decision costs about 1.35 s, a hand moving between keyboard and pointer 0.4 s, a click 0.2 s. Remove a decision before a click.

**Which corner?** Inside another rounded shape: outer less the gap. A lone control on touch: fully round. Otherwise the nearest step.

**See-through or solid?** See-through only for bars and sheets with content moving under them. Never one on another.

**Which answer?** Seen, always, within 100 ms and on the way down. Felt, where a real thing would click. Heard, rarely.

## Numbers

| | |
| --- | --- |
| Press area | 44 × 44 pt touch · 48 dp Android · 28 pt pointer · 66 pt TV |
| Text | 16 to 17 px web · 17 pt iOS · 13 pt macOS · never under 11 pt |
| Contrast | 4.5:1 · 3:1 from 24 px, or from 18.7 px bold, and for control edges |
| Line | 60 to 70 characters: `max-width: 30em` (`65ch` gives 73 to 91) |
| Space | base 4: mostly 8, 12, 16, 24, 32 |
| Waiting | under 0.3 s show nothing · by 1 s show something · by 10 s show progress and let people leave |
| Movement | press 100 to 160 ms · menu 150 to 250 · sheet and page 300 to 500 · press scale 0.96 to 0.98 · enter from 0.9 or more with a fade |
| Spring | duration 0.3 to 0.5 s · bounce 0, or 0.15 to 0.3 after a throw |
| Group | 30 to 80 ms apart, all done in 300 ms, first run only |
| Drag | carry on for 0.3 s of its speed; commit at half the track, 0.85 when it matters |
| Choices | 3 to 5 tabs · 7 before grouping |

## Faults seen in a second

| Fault | Instead |
| --- | --- |
| Answers on release, not on press | A pressed state within 100 ms |
| `transition: all`, `ease-in`, or linear travel | Name the properties, mostly `transform` and `opacity`; slow down at the end |
| Appears from nothing, or cannot be interrupted | From 0.9 and the thing that caused it; never lock input |
| A drag that lags, a hard stop at the edge | One to one under the finger; give way, then return |
| The same corner on parent and child | Outer less the gap |
| Lines around everything | Space, then tone, then a hairline |
| Five things shouting | One main action |
| Equal space everywhere | Less inside a group than around it |
| Hover that sticks on touch, `100vh`, fields under 16 px | See "Web" |
| A spinner where the shape is known | The shape, empty |
| Figures that jitter | Tabular figures, a calmer rate |
| "Sent" when nothing was sent | Say what is true |
| Small spaced capitals over every heading, three equal cards with icons, a gradient behind the headline, one word in italic | The shape its own content asks for |
| Words that fit any company | A line you can picture, that could be false, that only they could say |

## Where to look further

[Subtracting](simplicity.md) · [showing later](disclosure.md) · [gestures](gestures.md) · [movement](motion.md) · [feedback](feedback.md) · [finding things](navigation.md) · [many steps](flows.md) · [long lists](scrolling.md) · [everyone can use it](accessibility.md) · [languages](internationalization.md) · [slow or stuttering](performance.md) · [web](platforms/web.md) · [Apple](platforms/apple.md) · [Android, Flutter, desktop](platforms/cross-platform.md) · components by family in [components/](components/inventory.md).
