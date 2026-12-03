# Selection: choosing, toggling and setting values

*The full specification for every control that picks an option or sets a value: anatomy, sizes, states, timing, keyboard, semantics and the details that finish it.*

[components.md §2](../components.md) says which selection control fits a situation; this file builds the one chosen. Press and drag behaviour come from [feedback.md](../feedback.md) and [gestures.md](../gestures.md), and the sibling encyclopedias are [actions.md](actions.md) and [forms.md](forms.md), which holds labels, hints, errors and validation for every control here. Not covered: the popover and dialog surfaces these controls open in ([overlays.md](overlays.md)).

**Goes further:** [dates-times](dates-times.md) (date, range and time pickers in depth).

## Contents

1. How to read an entry
2. Sizes used throughout
3. Two states and small sets
4. Lists of options
5. Values on a scale
6. Dates, times and colours
7. Checks

## 1. How to read an entry

Every entry has the same eight parts in the same order: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**.

- **Sizes** are web px unless marked dp (Android) or pt (Apple), and each names the system that publishes it. `(convention)` is common practice with no canonical source; `(estimate)` is this library's working number.
- **The native element comes first.** A pattern from the W3C ARIA Authoring Practices Guide (APG) is given only for what HTML cannot express.
- **Browser support** is as of December 2026 and comes with a fallback.
- **On a native platform** use the platform's control. The entry says what that control does, so a custom one can match it.
- **Every control here also needs** the label, hint and error wiring in [forms.md](forms.md).

## 2. Sizes used throughout

Field-shaped controls (select, combobox, stepper, date field) use the shared height scale. Small marks sit inside a larger target.

| Step or part | Size | Published anchors |
| --- | --- | --- |
| XS | 24 px | Carbon xs; Fluent 2 small field. The floor for any pointer target is 24 × 24 CSS px (WCAG 2.2, SC 2.5.8) |
| S | 32 px | Carbon sm; Fluent 2 medium field; Material 3 chip 32 dp |
| M (pointer default) | 40 px | Carbon md, its default; Fluent 2 large field; Material 3 segmented button 40 dp |
| L (touch default) | 44 to 48 px | Apple HIG hit region 44 × 44 pt; Android 48 dp with 8 dp between targets; Carbon lg 48 px |
| Checkbox, radio | 18 to 20 dp mark | Material 3: 18 dp box or 20 dp radio inside a 40 dp state layer. GOV.UK: a 40 px box in a 44 px target, 24 px for its small variant |
| Switch | 52 × 32 dp | Material 3 track; thumb 16 dp off, 24 dp on, 28 dp while pressed |
| Slider | 16 dp track | Material 3: handle 4 dp wide and 44 dp tall, 4 dp stop marks, 48 dp target |
| Calendar day | 40 dp | Material 3 date cell; its modal picker is 360 × 568 dp |

Material figures are from the Compose Material 3 token source and Material Android docs, Fluent's from the Fluent UI React source, GOV.UK's from the `govuk-frontend` source.

## 3. Two states and small sets

### Checkbox

**Use for / not for.** Any number of options from a list, or one option applied on Save (GOV.UK). Not for exactly one of several (radios), and not for a setting that takes effect at once (switch).
**Anatomy.** Box, mark, label after the box (GOV.UK keeps the box on the leading side, where people using a screen magnifier find it), optional hint per option, group legend, error.
**Sizes and spacing.** The row in section 2. The label is part of the target, and the gap between box and label is too.
**States.** Unchecked, checked and mixed, each with rest, hover, focus-visible, pressed, disabled and error.
**Behaviour.** Nothing is pre-ticked: people miss the question or submit an answer they did not give (GOV.UK). Alphabetical order by default (GOV.UK). When "none" is a real answer it comes last, after an "or" divider, and ticking it clears the others (GOV.UK). Add a hint saying that several may be chosen when that is not obvious (GOV.UK). Reveal a follow-up under a ticked box only when it is one simple question; GOV.UK records that not every screen reader announces the reveal. **Mixed:** a parent box shows checked when all children are, mixed when some are, unchecked when none are. Activating it checks all, then unchecks all (APG). From mixed, Carbon clears all; many tables check all (convention). Pick one for the product.

```js
/* logic run in Node against stub objects; not run in a browser */
function sync(parent, children) {
  const on = children.filter((c) => c.checked).length;
  parent.checked = on === children.length;
  parent.indeterminate = on > 0 && on < children.length;   // a property only: there is no HTML attribute
}
```

**Keyboard and semantics.** `<input type="checkbox">` with a `<label>`; Space toggles (APG). Wrap a set in `<fieldset>` with a `<legend>` that asks the question (GOV.UK). `:indeterminate` styles the mixed state in all engines (Baseline widely available). A custom one needs `role="checkbox"` and `aria-checked="mixed"` (APG).
**Details that finish it.** Align the box with the first line of a wrapping label, not its middle. The error reads as an instruction: "Select at least one topic" (after GOV.UK's pattern).
**Common mistakes.** A checkbox for an instant setting. A negative label ("Do not email me") that makes ticking mean no. The browser's 13 px box as the whole target. A mixed state with no children to explain it.

### Radio group

**Use for / not for.** Exactly one of a few options, all visible: Apple HIG says two to five, and more than about five becomes a pop-up button or select.
**Anatomy.** Legend, options (dot plus label), optional hints, error.
**Sizes and spacing.** The row in section 2. Stack vertically; put two short options side by side only (GOV.UK). In a row, give each option the width of the longest label (Apple HIG).
**States.** Unselected and selected, each with rest, hover, focus-visible, pressed, disabled and error.
**Behaviour.** A question starts with nothing selected, because a default is an answer the person did not give (GOV.UK). A setting starts on its current value. A radio cannot be unselected, so offer "None of these" or "I do not know" where that is true (GOV.UK). Ordering by popularity can reinforce bias: GOV.UK asks for extreme caution.
**Keyboard and semantics.** `<input type="radio">` sharing a `name`, inside a `<fieldset>`. The group is one tab stop: Tab lands on the checked option or the first; arrows move and check, wrapping at the ends; Space checks the focused one (APG). A custom group is `role="radiogroup"` holding `role="radio"` with `aria-checked` and a roving `tabindex`.
**Details that finish it.** Arrow keys change the value at once, so a change never navigates or submits on its own (WCAG 2.2, SC 3.2.2).
**Common mistakes.** A consequential option preselected. Radios for an on/off setting. A dozen options.

### Switch

**Use for / not for.** A setting that takes effect the moment it flips, with no Save button (NN/g 2018). If it cannot apply at once or needs confirming, it is a checkbox plus a button (NN/g 2018; Carbon). Apple HIG keeps switches inside list rows on iOS, and on macOS says not to replace an existing checkbox with one.
**Anatomy.** Track, thumb, a label that names what is on, optional state text of three words or fewer (Carbon).
**Sizes and spacing.** The row in section 2; a 48 dp target on Android. In a settings list the whole row is the target.
**States.** Off and on, each with rest, hover, focus-visible, pressed (the thumb grows), disabled, and pending while a server confirms.
**Behaviour.** A tap flips it on release. A dragged thumb follows the finger 1:1 and settles by projected position ([gestures.md](../gestures.md)). Track colour and thumb change on the same frame. If the server refuses, it returns visibly with the reason.
**Keyboard and semantics.** `<input type="checkbox" role="switch">` with a label. Space toggles and Enter may (APG). The label does not change with the state (APG). Safari's `switch` attribute, which draws a native switch, is Safari 17.4 and later only: treat it as an enhancement over the role.
**Details that finish it.** Test the label by reading it with "on" or "off" appended (NN/g 2018); no questions as labels. State must not rest on colour alone (Apple HIG): thumb position carries it, and Carbon's small toggle adds a check.
**Common mistakes.** A switch in a form that has a Save button. A label that describes the off state. A switch that opens a confirmation.

### Segmented control

**Use for / not for.** Closely related choices that change an object, a state or a view at once (Apple HIG). About five segments at most on a phone and five to seven on a wide screen (Apple HIG). Not for moving between sections of an app.
**Anatomy.** Track, equal-width segments, one thumb that slides, labels that are all text or all icons (Apple HIG).
**Sizes and spacing.** 40 dp tall with 18 dp icons (Material 3). The thumb sits 2 px inside the track with a radius of the track's minus 2 (recipe in [components.md §11](../components.md)).
**States.** Selected, and per segment rest, hover, focus-visible, pressed, disabled.
**Behaviour.** The thumb slides with a short spring; the selection is an object that moves, not a highlight that jumps. Labels are nouns (Apple HIG). Never mix segments that select with segments that act (Apple HIG).
**Keyboard and semantics.** Build it on radio inputs when it sets a value: one tab stop and arrow keys come free. When it swaps panels it is a tab list. When several can be on, each segment is a toggle button.
**Details that finish it.** Reserve the width of the bold label so nothing shifts when selection changes weight (convention). Icon segments get tooltips (Apple HIG).
**Common mistakes.** Six long labels truncated. Mixed icons and text. Using it as navigation.

### Chips and filter chips

**Use for / not for.** Material 3 names four jobs: assist (a smart action), filter (tags that narrow content), input (a discrete piece of entered information), suggestion (a generated shortcut). A label that cannot be pressed is a tag, not a chip.
**Anatomy.** Container, label, optional leading icon or avatar, a selected mark on filter chips, a remove button on input chips.
**Sizes and spacing.** 32 dp tall inside a 48 dp target, 18 dp icons, 8 dp corners, 8 dp between chips (Material 3).
**States.** Rest, hover, focus-visible, pressed, selected, disabled; dragged where chips reorder.
**Behaviour.** A filter chip applies at once and the results update in place. A set can be single-choice, and can require that one stays selected (Material 3). Selection shows as a fill plus a check, not a colour change alone.
**Keyboard and semantics.** A filter set is a group of toggle buttons (`aria-pressed`) or of checkboxes; a single-choice set is a radio group. A removable set is a focusable list with keyboard navigation, selection and removal (React Aria `TagGroup`): arrows move between chips and Delete or Backspace removes the focused one (convention). After a removal, focus goes to the neighbouring chip or back to the field, never to the page.
**Details that finish it.** The remove button has its own 24 px target and a name ("Remove Design"). The number of results is announced through a `role="status"` region.
**Common mistakes.** Decorative tags that look pressable. Removal that drops keyboard focus. A row of twenty filters with no grouping.

## 4. Lists of options

### Select

**Use for / not for.** One of roughly five to fifteen options when space is tight ([components.md §2](../components.md)). GOV.UK calls it a last resort in public services: in research people could not close it, tried to type into it, confused the focused item with the selected one, and did not see that it scrolled. Not for data people can type faster, such as a birth year (NN/g 2017), and not for two options (Carbon).
**Anatomy.** Label, a button showing the value, a chevron, a list of options, optional groups.
**Sizes and spacing.** Heights from the scale. Each option is as tall as the field; scrolling starts at the sixth option, with half a row showing as the cue (Carbon).
**States.** Closed, open, focus-visible, disabled, error; options have highlighted, selected, disabled.
**Behaviour.** The native `<select>` opens the system picker on phones, which is the reason to keep it native there. A question has no preselected answer; a setting shows its current value (GOV.UK). Typing a letter jumps to the match (NN/g 2017). Unavailable options are greyed, not removed (NN/g 2017). Alphabetical order unless another is obvious (Carbon).
**Keyboard and semantics.** The native element provides all of it. **Customisable select** styles the real element: `appearance: base-select` on the select and on `::picker(select)`, a `<button>` with `<selectedcontent>` as the first child, rich content in options, and the parts `::picker-icon`, `::checkmark` and `select:open`. Support as of December 2026: Chromium 135 and Safari 27; in Firefox only behind a preference, from 149 (MDN compatibility data). Elsewhere it falls back to a classic select: the button is ignored and option content is reduced to its text (MDN). Pseudo-element content is not exposed to assistive technology, and MDN warns that some frameworks block the markup or fail hydration.

```css
/* untested */
@supports (appearance: base-select) {
  select, ::picker(select) { appearance: base-select; }
  select:open::picker-icon { rotate: 180deg; }
  option::checkmark { order: 1; margin-inline-start: auto; }
}
```

A fully custom one follows the APG select-only combobox: `role="combobox"` on the button, a listbox popup, `aria-activedescendant`.
**Details that finish it.** `field-sizing: content` sizes the control to the chosen option instead of the longest one: Baseline newly available since June 2026 (Chrome 123, Safari 26.2, Firefox 152), and a fixed width without it.
**Common mistakes.** `<select multiple>`, which has a history of poor usability and assistive-technology support (GOV.UK). A scripted replacement on phones. Two hundred countries with no way to type.

### Combobox and autocomplete

**Use for / not for.** One of many, or an answer the person already knows. The value is either restricted to the list or free text with suggestions (the APG's "editable" combobox; Apple HIG's combo box).
**Anatomy.** Label, text field, optional open button, a listbox popup with the match marked in each option, loading and no-results rows, a clear button.
**Sizes and spacing.** Field from the scale. At most ten suggestions on a desktop and four to eight on a phone, with no scrollbar inside the list (Baymard 2022, on search suggestions). Options no wider than the field (Apple HIG).
**States.** Collapsed, expanded, loading, no results, error.
**Behaviour.** The APG defines four modes: no filtering, list with manual selection, list with automatic selection (the first match is highlighted and becomes the value on blur), and list with inline completion. Use manual selection for free text and automatic for a restricted list (convention). Filter on every keystroke for local data; for remote data wait 150 to 300 ms after typing stops and keep the old results on screen meanwhile (convention). Embolden the part the system adds, not the part the person typed (Baymard 2022). Blur keeps the choice and never clears the field. Escape closes the list; a second Escape may clear the field (APG).
**Keyboard and semantics.** `<input role="combobox" aria-expanded aria-controls aria-autocomplete>` plus a `role="listbox"` of `role="option"`. DOM focus stays in the field and `aria-activedescendant` names the active option (APG). Down moves into the list, Enter accepts, Alt + Down opens without moving, Alt + Up closes; Home and End move the caret, not the option, when the field is editable (APG). Announce the result count in a `role="status"` region (WCAG 2.2, SC 4.1.3). `<datalist>` gives suggestions with no script but has limited availability and cannot be styled: an enhancement at most.
**Details that finish it.** Open on focus only when there is something useful to show before typing, such as recent choices (convention). On a phone give it the whole screen so the keyboard does not cover the results (convention).
**Common mistakes.** Moving real focus into the list, which breaks typing. Selecting on hover. No "no results" row. A combobox for five options.

### Multi-select and tag input

**Use for / not for.** Several of many. With a short list, checkboxes are almost always better (GOV.UK). A tag input takes free text and turns it into tokens, such as recipients (Apple HIG token field).
**Anatomy.** A field holding chips and a text cursor, a popup list with a checkbox per option, a count with clear-all.
**Sizes and spacing.** The field grows in height, not width; chips wrap. Chip sizes as above.
**States.** As a combobox, plus per-chip focus and invalid.
**Behaviour.** The list stays open while options are chosen (Carbon). Selected options move to the top the next time it opens, and a count chip clears everything (Carbon). Text becomes a token on a comma, and optionally on Return (Apple HIG); also on pasting a delimited list and on blur (convention). Backspace in an empty field focuses the last chip and a second one removes it (convention). An invalid token stays, marked and editable.
**Keyboard and semantics.** A combobox whose listbox has `aria-multiselectable="true"`. Space toggles the focused option without any modifier, Shift + arrows extend, Ctrl + A selects all (APG's recommended model). Selection is carried by `aria-selected` or by `aria-checked`, never both in one list; the APG notes that some design systems use `aria-checked` for multi-select and `aria-selected` for single. Each chip's remove button is named, and additions and removals are announced in a `role="status"` region.
**Details that finish it.** Collapsed, show the first few chips and "+3 more" (convention). A duplicate is refused with a reason, not silently.
**Common mistakes.** A list that closes after every pick. Selection that needs Ctrl-click. Chips a keyboard cannot remove.

### Listbox

**Use for / not for.** Options that stay visible in a panel, single or multiple choice. Not when an option contains its own buttons or links: that is a grid (APG).
**Anatomy.** Label, scrolling list, options, optional group headings.
**Sizes and spacing.** Rows 32 to 40 px for a pointer, 44 to 48 px for touch (convention).
**States.** Per option: rest, hover, focused, selected, disabled. Focused and selected must look different: people confuse the two (GOV.UK).
**Behaviour.** In a single-choice list, selection may follow focus when that is cheap; it harms when each move triggers work (APG). Keep option names short and avoid starting them all with the same word (APG).
**Keyboard and semantics.** `role="listbox"` holding `role="option"`; one tab stop, landing on the selected option or the first (APG). Up and Down move; Home and End are strongly recommended past five options and type-ahead past seven (APG). Multiple choice sets `aria-multiselectable` and uses the keys under Multi-select. A virtualised list sets `aria-setsize` and `aria-posinset` (APG). Disabled options stay focusable (APG).
**Details that finish it.** Scroll the focused option into view. Type-ahead accepts several characters typed quickly (APG).
**Common mistakes.** Interactive content inside options. One style for focus and selection. No type-ahead on a long list.

## 5. Values on a scale

### Slider and range slider

**Use for / not for.** An approximate value with live feedback (NN/g 2015; Apple HIG). Not for an exact one such as age or weight (NN/g 2015), nor for a range as wide as 1 to 1000 or as narrow as 1 to 3 (Carbon).
**Anatomy.** Label above the track, track, fill from the minimum to the thumb, thumb, minimum and maximum labels or icons, optional ticks, a number field (Apple HIG; Carbon).
**Sizes and spacing.** The row in section 2. The thumb's target is 44 pt on touch even when the thumb is narrow.
**States.** Rest, hover, focus-visible, dragging (Material's handle narrows from 4 dp to 2 dp), disabled.
**Behaviour.** The thumb tracks the pointer 1:1. A press on the track moves the thumb there, or the nearer thumb of a range (Carbon), which also makes it usable without dragging (WCAG 2.2, SC 2.5.7). Show the value above or beside the thumb, never below, where a finger covers it (NN/g 2015). Commit the last value seen while moving, so lifting the finger cannot nudge it (NN/g 2015 describes exactly that). Minimum at the leading end, or at the bottom when vertical (Apple HIG). Pair a wide range with a field and stepper (Apple HIG). **Range:** two thumbs that do not pass each other; each thumb's limit is the other's current value; tab order never changes (APG).
**Keyboard and semantics.** `<input type="range">`, or two of them for a range. A custom thumb is `role="slider"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, a label, and `aria-valuetext` when the number alone means little (APG). Right and Up add a step, Left and Down subtract, Home and End go to the limits, Page Up and Page Down take bigger steps (APG); Carbon's Shift + arrow moves ten steps. The APG warns that touch screen readers do not all operate custom sliders: test, and keep the number field.
**Details that finish it.** Tabular figures in the readout. Detents at meaningful values ([feedback.md §7](../feedback.md)). `touch-action: pan-y` on a horizontal slider so the page still scrolls vertically (convention).
**Common mistakes.** A slider for an exact value. Labels under the thumb. One pixel worth many units. A default that hides "no preference".

### Number stepper

**Use for / not for.** A small whole number nudged from a likely default: passengers, copies (NN/g 2018; Apple HIG). Not for values that range widely, where one to fifty is forty-nine presses (NN/g 2018).
**Anatomy.** Minus button, an editable value, plus button, a unit.
**Sizes and spacing.** Buttons at least 1 cm square on touch (NN/g 2018). Horizontal, minus on the left and plus on the right, mirrored in right-to-left layouts (NN/g 2018).
**States.** Rest, focus, pressed; a button is dimmed at its limit (NN/g 2018).
**Behaviour.** Typing is always allowed (NN/g 2018; Apple HIG). Holding a button repeats (NN/g 2018). Start on the most common value. On a Mac, Shift-click can step by ten times the increment (Apple HIG).
**Keyboard and semantics.** `role="spinbutton"` on the field with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`: Up and Down step, Home and End go to the limits, Page Up and Page Down take bigger steps, and focus stays in the field (APG). `<input type="number">` suits a true quantity only. GOV.UK moved away from it after finding that scrolling changes the value, Chrome silently drops letters, large numbers are rounded, and Dragon and NVDA handle it badly; identifiers use `type="text" inputmode="numeric"`.
**Details that finish it.** Tabular figures and a width fixed for the largest value. An out-of-range entry is corrected on blur with a message, not silently (convention).
**Common mistakes.** No typing. A stepper for age. `type="number"` for a card number or a PIN.

### Rating

**Use for / not for.** Capturing a judgement on a short scale. Showing an average is a different, read-only element.
**Anatomy.** A row of symbols, a text label for the current value, a way to clear it. Stars read as a scale without help; other symbols may not (Apple HIG).
**Sizes and spacing.** Glyphs 24 to 32 px in 44 pt targets on touch (convention).
**States.** Empty, hover preview, selected, focus-visible, read-only.
**Behaviour.** Hovering fills up to the pointer, on pointer devices only; a press commits. Input moves in whole symbols: Apple's rating indicator shows no partial ones. Changing a rating happens in place, with no edit screen (Apple HIG). The APG example cannot return to "no rating", so add a "No rating" choice or let a second press clear it (convention).
**Keyboard and semantics.** A radio group labelled "Rating" with options named "one star" to "five stars": arrows move and select (APG rating radio group). The APG also offers a slider form. A read-only average is `role="img"` with a name such as "4.3 out of 5 stars".
**Details that finish it.** A focus ring with 2 px of clearance around the star (APG). Choosing does not submit (WCAG 2.2, SC 3.2.2).
**Common mistakes.** Hover as the only feedback. Half-star targets 10 px wide. No way to clear.

## 6. Dates, times and colours

### Date picker

**Use for / not for.** A date near today, where the weekday or the distance from now matters (Carbon; NN/g 2017 puts the limit at under a year away). A date known by heart, such as a birth date, is typed: see the field table in [forms.md](forms.md).
**Anatomy.** A text field that accepts typing, a calendar button, and a popup with a month and year heading, previous and next, weekday headings, a day grid and a today mark.
**Sizes and spacing.** The row in section 2; 44 pt cells on touch give a grid about 308 pt wide.
**States.** Per day: rest, hover, focused, today (outlined), selected (filled), disabled, outside the month.
**Behaviour.** Typing is always possible (NN/g 2017). Accept slashes, dashes, dots and spaces, with or without leading zeros (NN/g 2017), and month names (GOV.UK saw errors drop sharply when a service accepted them). Show the format beside the label, not only as a placeholder (Carbon). Disable dates that cannot be chosen (NN/g 2017). The calendar opens on the field's date, or today (APG). The native `<input type="date">` is Baseline widely available; its value is always `yyyy-mm-dd` whatever is displayed, and its picker looks different in every browser (MDN). Prefer it on phones. `type="month"` is missing from desktop Firefox and Safari.
**Keyboard and semantics.** The APG date picker dialog: the button opens a `role="dialog"` with `aria-modal="true"`; days are a `role="grid"` with one cell in the tab order. Arrows move by day and week, Home and End go to the ends of the week, Page Up and Page Down change month, Shift with those changes year, Enter or Space chooses and closes, Escape closes and returns focus to the button. The heading is `aria-live="polite"`, and the button's name grows to include the chosen date.
**Details that finish it.** Always six rows, so the height never jumps between months (convention). Short weekday headings carry full names for assistive technology (APG).
**Common mistakes.** A read-only field that forces the calendar. Paging back decades. Three dropdowns (NN/g 2017). Closing when the month changes.

### Date range picker

**Use for / not for.** A start and an end chosen together: travel, bookings, report periods.
**Anatomy.** Two labelled fields, start and end (Carbon); one calendar, two months side by side on wide screens (NN/g 2017); a band joining the two dates; optional presets such as "Last 7 days" (convention).
**Sizes and spacing.** Day cells as above; Material's range band is 40 dp tall.
**States.** As a date picker, plus range start, range end, in range, and hover preview.
**Behaviour.** The first press sets the start, the second sets the end, and the calendar closes after the end (Carbon). A second press before the start becomes the new start (convention). The visible months do not shift after the first press (NN/g 2017). Dates that would make an impossible range are disabled (NN/g 2017). A one-day range does not ask for the same date twice (NN/g 2017). An error marks only the field at fault (Carbon).
**Keyboard and semantics.** The date picker's grid keys. After the first choice a `role="status"` region says "Start date chosen. Choose an end date" (convention). Both fields can be typed independently.
**Details that finish it.** Reports state whether the end date is included and in which time zone (convention). On phones, one month per row in a vertical scroll (convention).
**Common mistakes.** Two unconnected pickers that allow an end before the start. Presets that hide the dates they produce.

### Time picker

**Use for / not for.** A specific time of day. A duration is a different input.
**Anatomy.** Typed hours and minutes, an AM/PM choice in 12-hour locales, and a time zone when it matters (Carbon). Material 3 adds a 256 dp dial with a 48 dp handle.
**Sizes and spacing.** Field from the scale. Material's hour and minute boxes are 96 × 80 dp.
**States.** As a text field; the active segment is highlighted.
**Behaviour.** Offer coarser minutes when that is all the task needs; the interval must divide 60, such as 15 (Apple HIG). Parse loose input such as "9", "930" or "9p" (convention). The 12- or 24-hour form follows the locale. The native `<input type="time">` covers the simple case.
**Keyboard and semantics.** A single parsed field is simplest. Separate hour and minute fields are spinbuttons (section 5) and never move focus on their own: GOV.UK forbids auto-tabbing between the parts of a date for the same reason, it fights the keyboard.
**Details that finish it.** Default to a sensible time, such as the next half hour, never 00:00 (convention). Tabular figures.
**Common mistakes.** A dial as the only input. A sixty-item minute menu. An unlabelled time zone.

### Colour picker

**Use for / not for.** Choosing a colour. Prefer the system picker: it is familiar and remembers people's saved colours across apps (Apple HIG).
**Anatomy.** A swatch button (a colour well); then presets, a two-dimensional area with a hue slider, an opacity slider, a typed value and an eyedropper.
**Sizes and spacing.** Swatches from the scale, each with a border so white shows on white.
**States.** The well is highlighted while its picker is open (Apple HIG, macOS).
**Behaviour.** `<input type="color">` opens the browser's or system's picker. Its `alpha` and `colorspace` attributes work in Safari 18.4 and later only, and the EyeDropper API in desktop Chromium only (Chrome 95; not Android, Firefox or Safari): offer both as enhancements. A custom picker works in OKLCH so equal steps look equal ([color.md](../color.md), `assets/color.js`). The object previews live while dragging and Escape restores the old colour (convention).
**Keyboard and semantics.** Each slider follows the slider pattern with a label. The two-dimensional area takes arrow keys on both axes and reports both values in `aria-valuetext` (convention). The typed field accepts a pasted value with or without "#". Swatches form a radio group whose options have colour names, not only codes.
**Details that finish it.** A checkerboard behind transparent colours. A contrast figure against the text the colour will sit behind (`contrast()` in `assets/color.js`).
**Common mistakes.** No typed entry. An area a keyboard cannot move. Colour as the only name for a choice.

**Sources.** W3C ARIA Authoring Practices Guide (checkbox, radio group and its rating example, switch, listbox, combobox, slider, multi-thumb slider, spinbutton, date picker dialog); WCAG 2.2; Apple Human Interface Guidelines (toggles, segmented controls, pop-up buttons, pickers, sliders, steppers, combo boxes, token fields, color wells, rating indicators); Material 3 through the Compose token source and Material Android docs; Carbon (dropdown, toggle, slider, date picker); GOV.UK Design System (checkboxes, radios, select, date input) and the GDS post on number inputs (2020); React Aria (`TagGroup`); MDN and web-features data, read December 2026; NN/g (Harley 2015, Li 2017 twice, Kendrick 2018, Zhou 2018); Baymard (2022).

## 7. Checks

- [ ] Each control matches the situation table in components.md: no switch beside a Save button, no select for two options, no slider for an exact value
- [ ] Every mark, thumb and chip sits in a target of at least 24 × 24 CSS px, and 44 pt on touch layouts
- [ ] Questions start with nothing selected; settings show their current value
- [ ] A radio group and a segmented control are one tab stop with arrow keys; a checkbox and a switch toggle on Space
- [ ] A switch takes effect at once and its label reads correctly with "on" appended
- [ ] A parent checkbox shows the mixed state from its children and exposes it (`indeterminate` or `aria-checked="mixed"`)
- [ ] A combobox keeps DOM focus in its field, has a no-results row, and never clears typed text on blur
- [ ] Focused and selected options look different in every list
- [ ] A slider works by keyboard and by pressing the track, shows its value above the thumb, and has a typed alternative
- [ ] A stepper accepts typing and dims a button at its limit
- [ ] Every date and time can be typed; the calendar grid supports arrows, Page Up and Page Down, and Escape returns focus to its button
- [ ] A date range cannot end before it starts, and the calendar does not shift between the two presses
- [ ] Selection never relies on colour alone, and choosing an option never navigates or submits by itself
