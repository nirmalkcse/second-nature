# Effort

*Reducing what an interface asks of hands, eyes and attention, and counting it before and after.*

[psychology.md](psychology.md) section 7 introduces the four models and `scripts/effort.mjs` implements them; [cognition.md](cognition.md) names the four costs. This file is the technique catalogue and the audit method that sit on top of both. Sequence is in [flows.md](flows.md), waiting in [performance.md](performance.md), thumb zones in [layout.md](layout.md) section 8 and control choice in [components.md](components.md). Not covered: assistive input, which belongs to [accessibility.md](accessibility.md).

## Contents

1. The unit: interaction cost
2. The models, their constants and their limits
3. Less pointer travel
4. Keyboard first
5. Less typing
6. Fewer decisions
7. Less scrolling and hunting
8. Less waiting
9. Less to remember, less eye travel
10. Touch reach and one-handed use
11. Across devices, and repeated work
12. Errors prevented are effort saved
13. The effort audit
14. Twenty reductions, by typical saving
15. Checks

## 1. The unit: interaction cost

Interaction cost is the sum of the mental and physical effort a person spends to reach a goal (Budiu, NN/g 2013). People choose between paths by expected benefit minus expected cost, so a path that looks expensive is avoided before it is tried. Count all of it, not clicks:

| Component | Operator in `effort.mjs` | Size | First remedy |
| --- | --- | --- | --- |
| Thinking, deciding | `M` | 1.35 s (documented) | A default, a remembered choice, a clearer label |
| Remembering | `M` now, or an error later | About four chunks, for seconds ([psychology.md](psychology.md) section 5) | Show it again; carry it forward |
| Reading, looking around | Not modelled | 200 to 300 ms per fixation, one per place to look | Fewer words, answer first, result beside the trigger |
| Switching window, app or device | `H` for the hands, `M` to re-orient | 0.4 s per hand move (documented) | Finish where it started |
| Waiting | `W<n>` | Measured | Optimistic update, prefetch |
| Typing | `K`, or `T` on touch | 0.2 s per key for a skilled typist (documented) | Autofill, defaults, pickers |
| Pointing, clicking, tapping | `P`, `B`, `T` | 1.1 s, 0.2 s per click (documented); `T` 0.45 s (estimate) | Fewer, nearer, larger targets |
| Scrolling | `S` | 0.7 s per screen (estimate) | Summary first, in-page navigation |

- **Count `M` first.** It is the largest operator and the only one a click count cannot see.
- **One flow, one person, one device.** A cost paid on every use outranks a cost paid once.
- **Perceived cost counts.** A form that looks long is abandoned at the top; say how long it is and show the end.

## 2. The models, their constants and their limits

| Model | Form | Constants on record | Holds for | Breaks when |
| --- | --- | --- | --- | --- |
| **Keystroke-Level Model** (Card, Moran & Newell 1980) | Sum of operators | `K` 0.08 s (best typist, 135 wpm), 0.12, **0.20** (average skilled, 55 wpm), 0.28 (average non-secretary, 40 wpm), 0.50 (random letters), 1.20 (unfamiliar with keys); `P` 1.1 s; `H` 0.4 s; `M` 1.35 s. All of these are in the 1980 paper and the 1983 book. `B`, 0.1 s per press or release, was added later (Kieras 2001), whose tutorial also uses 1.2 s for `M`; the original counted a mouse button as a `K`. Root-mean-square error about 21% | Practised, error-free, routine tasks at a desk | The person is new, errs, reads or problem-solves; on touch (no agreed constants) |
| **GOMS family** (Card, Moran & Newell 1983; John's CPM-GOMS) | Goals, operators, methods, selection rules; CPM-GOMS allows parallel perception and action | Project Ernestine: the model predicted that a new telephone operators' workstation would be slower, a field trial agreed, and the difference of under a second per call was priced at almost $2 million a year (Gray, John & Atwood 1993) | Expert work with a known method. Grade A for that case | The method is not known in advance |
| **Fitts's law**, Shannon form (MacKenzie 1992) | MT = a + b·log₂(D/W + 1) | a and b belong to a device and a person. Mouse throughput is 3.7 to 4.9 bits per second across the studies that follow the ISO 9241-9 method (Soukoreff & MacKenzie 2004) | One aimed movement to a visible target | Small touch targets; targets found by search |
| **FFitts law** (Bi, Li & Zhai 2013) | Fitts with effective width √(2πe(σ² − σₐ²)): touch scatter is a speed-accuracy part plus a fixed finger imprecision σₐ | σₐ is fitted per study; replications are mixed (Yamanaka & Usuba 2021) | Explaining why small touch targets fail however near they are. Grade B | As a calculator: use a size floor instead |
| **Steering law** (Accot & Zhai 1997) | T = a + b·(A/W) | Fitted per device | Tunnels: cascading menus, sliders, drag tracks | The path has slack (a safe triangle, a close delay) |
| **Crossing** (Accot & Zhai 2002) | A Fitts-form law for passing through a goal line | Crossing took the same time as pointing or less at equal difficulty | Hover-to-open, swipe-through selection, pen strokes | Goals are crowded and crossed by accident |
| **Hick–Hyman** | RT = a + b·log₂(n + 1) | About 0.15 s per bit (convention) | Practised choice among known, ordered options | Unfamiliar lists (read one by one) and considered choices |

- **Placing `M`** (Card, Moran & Newell's rules, condensed): one before each command chosen by pointing or by key; none before a step fully anticipated by the one before (the click that follows a point); one for a whole typed word or known string, not per letter.
- **Measured typing is slower than the textbook `K`.** The mean was 51.56 wpm (SD 20.2) across 168,000 volunteers at keyboards (Dhakal et al. 2018), about 0.23 s per character, and 36.2 wpm with 2.3% uncorrected errors across 37,370 on phones (Palin et al. 2019), about 0.33 s (both derived from the reported means).
- **Touch needs its own operators.** Extensions add tap, swipe, pinch and distraction (Holleis et al. 2007; the Touch-Level Model, Rice & Lartigue 2014) without settled values. `T` and `S` in `effort.mjs` are this library's estimates.
- **A touch target has a floor.** One-thumb accuracy held at 9.2 mm for single taps and 9.6 mm for runs of taps (Parhi, Karlson & Bederson 2006); below that, errors rise whatever the distance. Use `var(--sn-hit)`; 24 CSS px is the conformance minimum (WCAG 2.2, SC 2.5.8).
- **Trust the difference between two designs, not the absolute seconds.**

## 3. Less pointer travel

| Technique | Finding | Shipped as | Use it when |
| --- | --- | --- | --- |
| Edge and corner targets | The pointer stops at the screen edge, so the target is as deep as the throw (Fitts 1954; Tognazzini 1999) | Menu bars and taskbars on the edge, hot corners | A pointer product owns the window or screen edge. No gain on touch |
| Menus that open at the pointer | Distance near zero each way | Context menus on every desktop platform | Actions on the thing under the pointer. Always offer a visible route too |
| Pie menus | With eight items, seek time and errors were lower than in a linear menu (Callahan et al. 1988) | Radial menus in games; pie menus in Blender | Up to about eight stable commands. Direction is remembered when position never changes |
| Marking menus | A case study of two people at real work: a mark was on average 3.5 times faster than using the menu; after a lay-off they went back to the menu to relearn (Kurtenbach & Buxton 1994; grade B) | Marking menus in Maya | Experts on a pointer or pen. The menu is the tutorial for the mark |
| Bubble cursor | An activation area that always holds the nearest target beat a point cursor and object pointing, and fits Fitts with the larger effective width (Grossman & Balakrishnan 2005) | Its nearest relative is pointer magnetism in iPadOS, where the pointer is drawn to a control in its path (Apple HIG) | Sparse targets. Give each the empty space around it as hit area |
| Expanding targets | People gain from a target that grows only in the last 10% of the movement; the final size governs the time (McGuffin & Balakrishnan 2002) | Dock magnification | Dense rows. Grow in place: a target whose centre moves undoes the gain |
| Semantic pointing | Slowing the pointer over a target makes it larger in motor space than on screen (Blanch, Guiard & Beaudouin-Lafon 2004) | Sticky targets and aim assist in console games (convention) | Rarely on the web, where pointer speed is not yours. Hit areas larger than the drawn control give most of it |
| Split menus | Putting the few most-used items in a fixed top section cut selection time by 17 to 58% at field sites (Sears & Shneiderman 1994) | Recents and favourites sections | Use is uneven and the frequent set is stable |
| Adaptive reordering | A static split menu was faster than one that reordered itself, and most people preferred to pin items themselves (Findlater & McGrenere 2004) | Automatically reordered lists | Do not reorder. Add a recents section and leave the main list where memory expects it |

Travel is paid twice, there and back: put the result and the next action where the pointer already is. For a cascading menu, give the diagonal a corridor (`node scripts/effort.mjs --steer 240 28` prices the tunnel).

## 4. Keyboard first

- **A keyboard path for every task, in a designed order.** Focus order is a route through the task, not the accident of the markup (WCAG 2.2, SC 2.4.3). Enter commits the obvious action; Escape backs out one level.
- **Shortcuts help the few who adopt them.** Of 251 people experienced with Microsoft Word, most rarely used shortcuts and favoured the toolbar, although a second test confirmed shortcuts were the fastest method (Lane et al. 2005; grade B). Never make a shortcut the only fast path.
- **Teach in place.** Show the shortcut beside the command in menus and tooltips, where the slow path is being used.
- **A command palette turns recall into recognition plus typing**: one shortcut to remember, then type-ahead over every command, with recents first when empty (convention; no controlled comparison found).
- **Type-ahead everywhere a list is long**: typing letters moves to the match in selects, listboxes and menus.
- **Modes cost errors** (Raskin 2000). A modal tool needs the mode always visible and one key that always returns to the base mode.
- **Single-character shortcuts can be turned off or remapped** (WCAG 2.2, SC 2.1.4), or speech input fires them by accident.
- **No animation on keyboard-triggered surfaces**: at this frequency motion is latency (SKILL.md).

## 5. Less typing

| Technique | What it removes | Evidence | Build note |
| --- | --- | --- | --- |
| Autofill | Whole fields | Where autofill was used, form time was about 35% lower and abandonment 75% lower (Chrome 2024; correlational, US only, the vendor's own data) | Correct `autocomplete` tokens on every field (WCAG 2.2, SC 1.3.5); never block it |
| Passkeys and platform sign-in | Recalling and typing a password, then a code | Sign-in success 93% against 78% (n = 12) and 2.8 times faster, about 27 s saved (n = 9) (FIDO Alliance Passkey Index, October 2026; self-reported by member companies) | Offer in the username field with `autocomplete="username webauthn"`; detect support and fall back to a passkey button, then a password. See WCAG 2.2, SC 3.3.8 |
| One-time codes | Switching apps, holding six digits, typing them | (estimate) 4.5 s, section 14 | `autocomplete="one-time-code"` lets the keyboard offer the code. The WebOTP API is Chromium only as of December 2026; the plain field is the fallback |
| The right keyboard | Keyboard switches and wrong characters | (convention) | `type` and `inputmode` per field; 16 px or larger |
| Smart defaults | Fields most people answer the same way | Most people keep defaults ([psychology.md](psychology.md) section 6) | Prefill from locale, account and last use; make the prefilled value visible and editable |
| Typing or picking | The slower of the two | Of six date-entry designs (n = 172) one text field with the format shown was fastest and best liked; drop-downs prevented format errors best (Bargas-Avila et al. 2011) | Type a value the person knows (a birth date). Pick one they must find (next free Tuesday) |
| Type-to-filter | Scrolling a long select | (estimate) 3.5 s, section 14 | A combobox past about 15 options (SKILL.md) |
| Paste and forgiving formats | Retyping | Postel ([psychology.md](psychology.md) section 2) | Accept spaces, dashes and pasted codes across split fields; tidy the value yourself |
| Formatting as typed | Format errors | (convention; evidence thin) | Insert the spaces, never reject a keystroke, never move the caret |
| Voice | Long free text | 153 against 52 wpm in English and 123 against 43 in Mandarin for short messages (Ruan et al. 2017; laboratory) | Offer it for long text. Useless in public and for secrets |
| Camera | Card numbers, codes, documents | (estimate) 7 s for a card, section 14 | `autocomplete="cc-number"` invites the platform's card scanner where it exists; `capture` on a file input opens the camera on phones and a file picker elsewhere |

```html
<input name="email" type="email" inputmode="email" autocomplete="username webauthn">
<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6">
<input name="postcode" autocomplete="postal-code">
<input name="card" inputmode="numeric" autocomplete="cc-number">
```

On phones, people who used autocorrect were faster and people who used word prediction were slower (a correlation): choosing a suggestion can cost more than the taps it saves (Palin et al. 2019). Do not count suggestion chips as an effort reduction.

## 6. Fewer decisions

- **A default is the cheapest decision.** It removes an `M` and usually a `P B` (2.65 s). Choose what serves the person; a default they must undo is a cost, and one that serves only the business is a deceptive pattern ([flows.md](flows.md) section 9).
- **Recents and frequents** above the full list, never in place of it and never reordering it (section 3).
- **Templates and "duplicate"** for anything made repeatedly: the person edits the difference, not the whole.
- **Undo instead of confirm** ([cognition.md](cognition.md) section 8): the confirmation is an `M P B` paid by everyone, every time.
- **Remembered choices**: last-used view, sort, filter, account, recipient. Scope them to where they were made, and show them so they can be changed.
- **Anticipatory design** (acting before being asked) pays only when the guess is nearly always right, visible and reversed in one step. A working rule (estimate): automate when chance right × time saved exceeds chance wrong × the time to notice and undo. Never automate money, messages to other people or anything irreversible.
- **A recommended option** in place of a neutral list when the person has no prior preference; say why it is recommended.

## 7. Less scrolling and hunting

Scrolling is cheap to do and costly to motivate. In eye tracking of 120 people (over 130,000 fixations), 57% of viewing time went to the first screenful, 17% to the second and 26% to everything after it; in 2010 the first screenful took 80% (Fessenden, NN/g 2018). People scroll when the first screen gives them a reason, and they leave when the scent fades (Pirolli & Card 1999).

- **Summary first.** The answer, the total or the status goes at the top; detail follows for those who want it.
- **Headings that name contents**, so a scan finds the section without reading it.
- **In-page navigation on long pages only**: a contents list with the current section highlighted. In NN/g's testing many people did not notice a sticky contents list, and on short pages it only pushes content down.
- **Sticky context, kept small.** The row header, the selected item, the running total and the primary action stay in view; every pixel of fixed chrome is taken from content.
- **No false floors.** A full-width band or a neat fold reads as the end. Let content cross the fold.
- **Search for anything past a few screens**, tolerant of typos, with the query and filters kept visible.
- **Return to the same place.** Back restores scroll position, open panels and filters.

In operator terms one screen of scrolling (`S`, 0.7 s) costs half a decision (`M`, 1.35 s). The expensive part is deciding where to scroll to.

## 8. Less waiting

`W` enters the count directly, so every wait removed is visible in the audit. The techniques are in [performance.md](performance.md) section 5 and [feedback.md](feedback.md) section 9; the effort view adds an order of preference:

1. **Remove the wait from the path**: act optimistically and reconcile behind (a failed update rolls back visibly, with the person's input kept).
2. **Move it earlier**: prefetch on intent (hover, pointer-down, focus), keep the last data on screen while fresh data loads.
3. **Move it out of the way**: long work continues in the background while the person carries on, and reports when done.
4. **Only then explain it**: progress, an estimate, a way to cancel.

Speculative prerendering through the Speculation Rules API is Chromium only as of December 2026 (Firefox has announced a prototype and Safari an implementation of same-origin prefetch; neither had shipped when checked). Other engines ignore the rules, so the fallback is your own fetch on pointer-down, which works everywhere.

## 9. Less to remember, less eye travel

- **Never ask twice.** Information already entered in a process is filled in or offered for selection (WCAG 2.2, SC 3.3.7). (estimate) 3.75 s a field.
- **State is visible, not inferred**: what is selected, which filters apply, which account is active, what happens on Enter.
- **Compare side by side.** Flipping between two screens holds one of them in working memory, which keeps about four chunks.
- **Results beside triggers.** Each new place to look costs a fixation of 200 to 300 ms before any thought, and a change away from the eye may not be seen at all (change blindness, [psychology.md](psychology.md) section 4).
- **Labels above fields.** In one eye-tracking test the eye moved from label to field in about 50 ms when the label was above, about 170 to 240 ms when it was right-aligned beside the field, and about 500 ms when left-aligned beside it (Penzo 2006; an informal set-up with no participant count reported, grade C).
- **One scan line.** Shared left edges, one column for forms, numbers right-aligned in tabular figures, so the eye travels down and not across.
- **Group by task**, so that what is used together is seen together ([layout.md](layout.md) section 2).
- **Validation where the eye is.** Inline validation cut eye fixations by 47% against validating on submit (Wroblewski 2009; 22 people).

## 10. Touch reach and one-handed use

- **Grips vary and change mid-task.** Of 1,333 people observed, 49% held the phone in one hand, 36% cradled it in one and touched with the other, and 15% used two thumbs (Hoober 2013).
- **The centre is the accurate zone, the edges the worst.** In Hoober's account, about 7 mm is enough at the centre of the screen and 11 to 12 mm is needed at the top and bottom edges (Hoober 2017; reported). Content and the main action sit in the middle half to two thirds, secondary actions and tabs along the bottom and top edges, the rarely needed behind a corner control.
- **Persistent primary actions go low, destructive ones out of the resting arc** ([layout.md](layout.md) section 8). Nothing needed often lives in a top corner.
- **Bottom sheets, not centred dialogs**, for choices on phones: the options arrive where the thumb is ([gestures.md](gestures.md) section 9).
- **Do not lean on the system's reach aids.** iOS can lower the top of the screen on request (Reachability, an accessibility setting); a layout should not depend on it.
- **Edge gestures belong to the system.** Keep controls clear of the bottom home area and the back-swipe edges.

## 11. Across devices, and repeated work

A product used on several devices can relate them in three ways: consistent (the same thing on each), continuous (a task moves from one to the next) and complementary (devices work together) (Levin 2014).

- **State lives on the server**, including drafts and position, so a task resumes at the same step elsewhere ([flows.md](flows.md) section 7).
- **Hand over with a link or a code**, never by retyping: deep links that restore state, a QR code from desktop to phone, synced passkeys.
- **Give each device its cheap input**: scan and dictate on the phone, type and compare on the desktop.

Repeated work is where totals grow. Ten items handled one at a time cost ten `M P B` (26.5 s); select all and act once costs two (5.3 s).

- **A selection model people know**: click, Shift-click for a range, a select-all that says how many ("all 1,240 matching").
- **Batch edit, multi-row paste and import** for anything entered more than a few times.
- **"Apply and next"** for a queue: one key commits and loads the next item with focus in place.
- **Saved filters and views** for the question asked every morning.
- **Undo covers the whole batch.**

## 12. Errors prevented are effort saved

One rejected field costs about 9 s (estimate): notice and read the message, scroll to it, click in, retype, submit again (`M S M P B K*10 M P B`). So prevention is among the larger reductions.

- **Constrain to valid values**: a picker of available dates, a stepper with limits, a disabled impossible option that says why.
- **Accept the formats people type** and normalise them yourself; show what was understood.
- **Validate when the field is left, not while typing.** In the same test, validating on blur was 7 to 10 s quicker to complete than validating on each keystroke, and inline validation overall gave 22% more successes, 22% fewer errors and 42% less time than validating on submit (Wroblewski 2009; 22 people, grade B).
- **Correct in place**: the message beside the field, focus moved to it, everything else kept.
- **Slips need undo; mistakes need clearer models** (Norman 2013). No validation rule fixes a label that was misread.

## 13. The effort audit

1. **Choose the flow by frequency × people.** Instrument or ask; take the top three paths.
2. **Fix the frame**: who, on what device, practised or new. The model describes the practised case; test the new one with people.
3. **Walk it and write one row per step**: what the person does, the operators, what they have to know or remember.
4. **Place each `M` honestly** (section 2).
5. **Run the script** and read the split: thinking, pointing, typing, reaching, waiting.
6. **Attack in this order**: whole steps (remember, default, merge), then `M`, then `H`, then typing, then `W`, then travel, then target size.
7. **Rewrite, rerun, report both sequences.** Then check the prediction against time on task with real people ([flows.md](flows.md) section 10).
8. **Ask what the removed steps were for.** Keep a step that gave confidence (seeing the total before paying).

**Worked example.** A returning customer reorders the same item on a desktop site.

| Step, before | Operators |
| --- | --- |
| Click the search field | `M P B` |
| Type "oat milk", press Enter | `H K*8 K` |
| Read the results, click the product | `M H P B` |
| Add to basket, open basket, go to checkout | `M P B M P B M P B` |
| Open the address select, choose an address | `M P B P B` |
| Choose the saved card, type its security code | `M P B M H K*3` |
| Place order, wait for the confirmation page | `M H P B W2` |

```text
$ node skills/second-nature/scripts/effort.mjs "M P B  H K*8 K  M H P B  M P B  M P B  M P B  M P B P B  M P B  M H K*3  M H P B  W2"
29.85 s · 34 physical actions · thinking 12.15 s, pointing 9.90 s, typing 2.40 s, waiting 2.00 s, clicking 1.80 s, reaching 1.60 s
  The hand moves between keyboard and pointer more than twice. Let the whole task be done from one of them.
  The wait is over a second: show progress, or let the person carry on while it finishes.
```

| Change | Sequence after it | Script total |
| --- | --- | --- |
| A "Buy again" row on the home page that opens checkout | `M P B  M P B P B  M P B  M H K*3  M H P B  W2` | 16.65 s |
| Last address and payment method preselected, shown as one summary line | `M P B  M P B  W2` | 7.30 s |
| For people who switched on one-step reorder: order on the first click, confirmed optimistically, with undo | `M P B  W0.3` | 2.95 s |

```text
$ node skills/second-nature/scripts/effort.mjs --compare "M P B  H K*8 K  M H P B  M P B  M P B  M P B  M P B P B  M P B  M H K*3  M H P B  W2" "M P B  W0.3"
A  29.85 s · 34 physical actions · thinking 12.15 s, pointing 9.90 s, typing 2.40 s, waiting 2.00 s, clicking 1.80 s, reaching 1.60 s
B  2.95 s · 2 physical actions · thinking 1.35 s, pointing 1.10 s, waiting 0.30 s, clicking 0.20 s
B is 26.90 s faster (90%). Repeated 20 times a day for a year, that is 37.4 hours per person.
```

Reading it: nine decisions became one, and that, not the click count, is most of the saving (12.15 s of thinking to 1.35 s). The closing line assumes 20 uses a day for 250 days; a weekly reorder saves about 23 minutes a year, so quote the real frequency. The same flow written for a phone with `T` and `S` gives 25.65 s against 2.10 s. The second row is the right stopping point for most shops: the summary line keeps the total and the address in view before money moves, and the third row is offered only as the person's own setting.

## 14. Twenty reductions, by typical saving

Per occurrence, for a practised person. Figures marked (estimate) are operator sums from section 2, useful for ranking and not as promises.

| # | Reduction | What goes | Saving |
| --- | --- | --- | --- |
| 1 | Passkey or platform sign-in in place of password and code | Recall, typing, app switch | About 27 s (reported, FIDO 2026) |
| 2 | Dictation for a 30-word message | Typing at 52 wpm against speaking at 153 | About 23 s (derived from Ruan et al. 2017; re-reading the result is extra) |
| 3 | "Again" or resume for a repeated task | Search, navigation, re-entry | 22.5 s in section 13 (estimate) |
| 4 | One bulk action on ten items | Nine repeats of `M P B` | 21 s (estimate) |
| 5 | Autofill for a five-field address | 5 × (`M` + 12 `K`) and the tabs between | About 17 s (estimate); about 35% of form time where measured (Chrome 2024) |
| 6 | Duplicate or template, four fields kept | 4 × (`M` + 12 `K`) | 15 s (estimate) |
| 7 | One validation error prevented | `M S M P B K*10 M P B` | 9.35 s (estimate) |
| 8 | Scanning a payment card on a phone | 23 taps and three recalls, less the scan | About 7 s (estimate) |
| 9 | Search or a command palette in place of three menu levels | 3 × `M P B` against `M H K*6 K` | 4.8 s (estimate) |
| 10 | One-time code offered by the keyboard | App switch, holding six digits, six taps | 4.5 s (estimate) |
| 11 | A value carried forward | `M` + 12 `K` | 3.75 s a field (estimate) |
| 12 | Type-to-filter in place of scrolling a long select | Three scrolls and a search | 3.55 s (estimate) |
| 13 | Result and next action where the pointer already is | `P` out and back, and an `M` when the result had to be found | 2.2 to 3.55 s (estimate) |
| 14 | Undo in place of a confirmation dialog | `M P B` | 2.65 s on every use (estimate) |
| 15 | A default most people keep | `M P B` | 2.65 s a field (estimate) |
| 16 | No forced move to the pointer in a keyboard flow | `H P B H` against one key | 1.9 s a switch (estimate) |
| 17 | A shortcut for a frequent command | `P B`, and both `H` if the hands were typing | 0.9 to 1.7 s, for those who adopt it (estimate) |
| 18 | Prefetch and optimistic update | `W` | 0.3 to 2 s a step (measure it) |
| 19 | The right keyboard on a phone field | Two keyboard-switch taps | 0.9 s a field (estimate) |
| 20 | Doubling the width of a 44 px target 600 px away | Part of one `P` | 0.13 s (`--fitts 600 44`: 0.68 s to 0.55 s) |

The order is the lesson: whole steps, then typing and decisions, then travel. Target size comes last.

**Sources.** Budiu, "Interaction Cost", NN/g (2013); Card, Moran & Newell, *CACM* 23 (1980) and *The Psychology of Human-Computer Interaction* (1983); Gray, John & Atwood, *Human-Computer Interaction* 8 (1993); MacKenzie, *Human-Computer Interaction* 7 (1992); Soukoreff & MacKenzie, *IJHCS* 61 (2004); Bi, Li & Zhai, CHI 2013; Accot & Zhai, CHI 1997 and CHI 2002; Parhi, Karlson & Bederson, MobileHCI 2006; Callahan et al., CHI 1988; Kurtenbach & Buxton, CHI 1994; Grossman & Balakrishnan, CHI 2005; McGuffin & Balakrishnan, CHI 2002; Blanch, Guiard & Beaudouin-Lafon, CHI 2004; Sears & Shneiderman, *TOCHI* 1 (1994); Findlater & McGrenere, CHI 2004; Lane et al., *IJHCI* 18 (2005); Dhakal et al., CHI 2018; Palin et al., MobileHCI 2019; Ruan et al., *IMWUT* 1 (2017); Bargas-Avila et al., *Advances in Human-Computer Interaction* (2011); Chrome for Developers, "Autofill in action" (2024); FIDO Alliance, *Passkey Index* (October 2026); Fessenden, "Scrolling and Attention", NN/g (2018); Penzo, "Label Placement in Forms", UXmatters (2006); Wroblewski, "Inline Validation in Web Forms", A List Apart (2009); Hoober, UXmatters (2013, 2017); Levin, *Designing Multi-Device Experiences* (2014); WCAG 2.2 (2023).

## 15. Checks

- [ ] The three most frequent flows are written as operator sequences, with before and after totals from `scripts/effort.mjs`
- [ ] Each flow's count of `M` went down, or the report says why it could not
- [ ] No step asks for something already entered or already known (WCAG 2.2, SC 3.3.7)
- [ ] Every field has the correct `autocomplete` token, `type` and `inputmode`, and paste works everywhere
- [ ] Sign-in offers a passkey or platform sign-in with a tested fallback
- [ ] Every task can be finished from the keyboard in a sensible focus order, and shortcuts are shown beside their commands
- [ ] Lists that people return to keep their order; recents sit in a separate section
- [ ] The result of each action appears beside its trigger, and the next action is within reach of the pointer or thumb
- [ ] Destructive actions use undo; confirmation dialogs are kept for the irreversible
- [ ] Long pages open with the summary, and Back restores position
- [ ] Anything done to many items can be done to all of them at once, with undo for the batch
- [ ] On a phone, frequent actions are out of the top corners; targets are at least 44 pt or 48 dp (about 7 mm), and 9 mm for the primary action
- [ ] Fields validate on blur, accept the formats people type, and keep input on error
- [ ] Predicted savings are labelled as estimates, and time on task was measured with people
