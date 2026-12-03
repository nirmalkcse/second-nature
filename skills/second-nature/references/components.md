# Components

*Which element to use, when, and the specifics that make each one feel finished.*

Most interface quality is choosing the right control and then building all of it: every state, the keyboard, the edge cases. Rules here are drawn from the published design systems and their research (Apple HIG, Material, GOV.UK, Carbon, Fluent, the ARIA Authoring Practices, Nielsen Norman Group, Baymard). Where they disagree, that is noted. Sizes are web pixels unless marked; use the platform's own component on native.

**Goes further:** [components/actions](components/actions.md) (buttons, menus, shortcuts) · [components/selection](components/selection.md) (selection controls) · [components/forms](components/forms.md) (fields and validation) · [components/navigation](components/navigation.md) (navigation parts) · [components/overlays](components/overlays.md) (dialogs, sheets, popovers, toasts) · [components/data](components/data.md) (tables, lists, cards) · [components/feedback](components/feedback.md) (progress and status) · [components/content](components/content.md) (content blocks) · [dataviz](dataviz.md) (charts) · [components/inventory](components/inventory.md) (every component a complete library needs) · [components/dates-times](components/dates-times.md) (calendars and pickers in depth).

## Contents

1. Anatomy every component shares
2. Choosing a selection control
3. Actions
4. Navigation
5. Overlays: the ladder
6. Showing collections
7. Text input and forms
8. Feedback and status
9. Small parts
10. A build order for any component
11. Recipes

## 1. Anatomy every component shares

Before a component is done it has:

- **States:** rest, hover (pointer only), focus-visible, pressed, selected, busy, disabled, error, and for inputs read-only and filled. Each is visibly different.
- **Sizes** from one scale. Common heights: 28–32 small, 36–40 default, 44–48 large and touch. The hit area is at least 44 × 44 on touch and 24 × 24 anywhere (WCAG 2.2), even when the visible part is smaller.
- **Padding** in proportion: horizontal about twice vertical on buttons; an icon-only control is square.
- **Radius** from the scale, concentric with its container (inner = outer − gap).
- **A name** assistive technology can read, the right role, and the keyboard behaviour of its pattern.
- **Behaviour with real content:** a label twice as long, text at 200%, right-to-left, no data, 10,000 items.
- **Motion** only between its own states, 100–250 ms, interruptible.

## 2. Choosing a selection control

| Situation | Use | Notes |
| --- | --- | --- |
| One of 2–5, all worth seeing | **Radio group** | No pre-selection unless there is a true default; people cannot un-choose a radio, so offer "None" where that is a real answer (GOV.UK) |
| One of 2–5 views or modes, switching instantly | **Segmented control** | Equal-width segments, short labels, a thumb that slides. Not for navigation between unrelated pages |
| One of 5–15, space is tight, a default exists | **Select** | A last resort in public services: people fail to close it, try to type in it, and miss that it scrolls (GOV.UK research) |
| One of more than about 15, or the person knows the answer | **Combobox** (type to filter) | Tolerate typos and synonyms; keep the choice on blur |
| Any number of several | **Checkboxes**, or a multi-select list with checkboxes | Never a multi-select dropdown |
| A setting that takes effect at once | **Switch** | The label names the on state. Never inside a form with a Save button: that is a checkbox |
| A setting applied on Save | **Checkbox** | |
| A few filters or tokens | **Chips** | Interactive; a non-interactive label is a tag |
| A small whole number | **Stepper** with a field | Always allow typing |
| An approximate value on a range, with live feedback | **Slider** | Wrong when an exact value matters or one pixel is many units. Pair with a number field |
| A date near today | **Calendar picker** plus typed entry | |
| A date the person knows by heart (birth date) | **Three text fields** | Never a scroll-back calendar |
| A time | Typed field with sensible parsing; a picker wheel on touch | |
| A colour, a file, an emoji | The platform's picker | |

Keyboard, in brief: a radio group and a tab list are one tab stop with arrows inside; checkboxes and switches toggle on Space; a slider steps on arrows, jumps on Home and End; a listbox supports type-ahead.

## 3. Actions

**Hierarchy.** One primary per view. Emphasis is a ladder:

| Level | Looks like | For |
| --- | --- | --- |
| Primary | Filled with the accent | The one thing this view is for |
| Secondary | Tinted or outlined | Real alternatives |
| Tertiary | Text only | Low-stakes, frequent, or many |
| Destructive | Distinct (red), never the default | Only when the action destroys and was not the thing the person came to do |

- **Labels are verbs that name the outcome:** "Save changes", "Delete file". Never "OK" for an action, never "Yes / No".
- **Keep submit enabled** until it is pressed, then show progress in place and block a second press. A button disabled in advance explains nothing. This is the web convention (GOV.UK, Vercel); on native platforms follow the platform's own pattern.
- **Loading keeps the button's width;** the label changes or a spinner joins it after about 400 ms.
- **Icon-only** only for universally known glyphs (close, search, more, back), with an accessible name and a tooltip. Otherwise add the word.
- **Link or button:** a link goes somewhere (and must open in a new tab on modifier-click); a button does something.
- **Dialog button order** differs by platform: Apple and most of the web put the confirming action on the trailing side and Cancel before it; Windows puts the confirming action first. Follow the platform, and be consistent within the product.
- **Split button:** one dominant action plus a few close variants. Nothing destructive in its menu.
- **Floating action button:** at most one, for the screen's single most important constructive action.
- **Menus** hold commands; **popovers** hold richer content; a **context menu** is a shortcut, and everything in it must also be reachable another way.
- **Command palette** (Cmd/Ctrl + K): a supplement for people who know the product. Show shortcuts beside results. Never the only path.

## 4. Navigation

| Pattern | Use when | Evidence and limits |
| --- | --- | --- |
| **Tab bar** (bottom, mobile) | 3–5 top-level destinations | Always visible, every tab labelled, never an action or a modal trigger (HIG) |
| **Sidebar** | More than about 5 destinations, hierarchy, or user-made items, on wide screens | Collapsing to icons needs labels on hover and focus |
| **Top navigation** | A few flat sections on a content site | Open menus on click or after a delay, never on bare hover |
| **Hidden menu** (hamburger) | Overflow only | Hiding navigation cut its use roughly in half on desktop and made tasks slower (NN/g, 179 participants). Show the top destinations |
| **Breadcrumbs** | Three or more levels of hierarchy | Location, not history. The current page is last and not a link |
| **Tabs** | A few parallel views of one thing, one at a time | Not for steps, and not when people must compare across them |
| **Accordion** | Many sections read in sequence, or several open at once | |
| **Pagination** | Finding, comparing, returning to a place | Keeps landmarks and the footer |
| **Load more** | Browsing a product list | Keeps the footer reachable |
| **Infinite scroll** | A feed with no goal and no end | Breaks refinding, position on Back, and the footer. Avoid for goal-directed lists |
| **Search** | Always, in content-heavy products | A visible field, not an icon. State the scope. At most 10 suggestions on a desktop and 4–8 on a phone (Baymard) |
| **Stepper / wizard** | Infrequent, dependent, multi-step tasks for newcomers | Label steps, allow Back without loss, save as you go |

Whatever is chosen, the position must survive: scroll place, open tab and filters belong in the URL so Back and a shared link restore them.

## 5. Overlays: the ladder

From least to most interrupting. Use the lowest rung that works.

1. **Inline:** expand in place. Nothing is covered.
2. **Popover:** small, anchored, dismissed by clicking away. For a few controls or a detail.
3. **Side panel / drawer:** inspect or edit while the page stays visible.
4. **Sheet:** a short, scoped task, then back. On phones, a bottom sheet with detents and a grabber; it needs a visible close control as well as the drag.
5. **Modal dialog:** a decision that must be made before anything else can happen.
6. **New page:** anything long, complex, multi-step or worth a link.

For every overlay: focus moves in and is contained; Escape closes; focus returns to what opened it; the page behind is inert; scrolling does not leak (`overscroll-behavior: contain`); it enters from where it was summoned. Prefer `<dialog>` and the Popover API.

- **Never an alert only to inform,** never one at launch, never for a validation error.
- **One sheet at a time.** No modal on a modal.
- **Tooltips** label; they never carry information a task needs. Show after a short delay on hover (roughly 300–700 ms; libraries differ) and at once on focus; the first in a group is delayed, the next ones are not. Touch has no hover: use visible text.
- **Toasts** confirm something the person just did and can see elsewhere. About 5 seconds, longer with an action, few at once and never covering each other, never for errors, never the only route to Undo. Announce politely without taking focus.
- **Banners** are for page-level or system status that persists.

## 6. Showing collections

| Content | Use | Details |
| --- | --- | --- |
| Records with several comparable attributes | **Table** | Text left, numbers right in tabular figures, headers aligned with their column; sticky header; row height 32–40 dense, 44–56 comfortable; row actions visible or in a trailing menu, never hover-only; sort state announced |
| Items scanned on one dimension | **List** | One primary line, at most two secondary; a clear tap target per row |
| Image-led items | **Grid** | Fixed aspect ratio so nothing jumps; `repeat(auto-fill, minmax(…))` |
| Mixed, self-contained items that lead to detail | **Cards** | Not for uniform records (use a table or list). Never a card in a card. A card is one target or contains targets, not both |
| A few highlighted facts | **Stat row** | One figure dominant. Avoid the repeated big-number-small-label strip |
| Features of unequal weight | **Bento** | Mixed spans on one grid and gap. Weak for anything sequential |
| A long list | **Virtualised** | Keep scroll position; keep find-in-page working where possible |

Every collection designs four states: loading (a skeleton in the final shape), empty (what belongs here, why it is empty, one action), partial, and error (what happened, retry). Distinguish "nothing yet" from "nothing matches".

## 7. Text input and forms

- **Label above the field,** always visible, sentence case. Top labels are read in one fixation and suit every width.
- **Placeholder is not a label** and not a hint: it vanishes on typing and is usually too faint. If used at all, it is an example beside a real label.
- **Hint** between label and field, one short sentence.
- **Width signals the answer:** a postcode field is short, an address line long.
- **Height** 40–48; **font 16 px or more** so phones do not zoom.
- **One column.** Multi-column forms cause skipped fields.
- **Mark optional fields** with "(optional)". If most are optional, question the form.
- **Validate on blur,** not on focus and not while typing (GOV.UK validates on submit only, a defensible choice where robustness matters most). Once a field is in error, re-check on every keystroke and clear the error the moment it is fixed. In one study this cut errors by 22% and completion time by 42% against validating on submit (Wroblewski & Etre 2009, a small sample).
- **Error text** sits with the field, says what happened and how to fix it in the label's words, and never clears what was typed. Long forms repeat errors in a summary at the top that links to each.
- **Accept anything reasonable:** spaces in card numbers, any phone format, pasted text. Normalise it and show the result. Never block keystrokes; never disable paste.
- **Help the keyboard:** `autocomplete` tokens, `inputmode`, `enterkeyhint`, the right `type`; `spellcheck="false"` on names, emails and codes.
- **Passwords:** show/hide, no confirm field, allow paste and managers, state the rules up front. Current guidance (NIST 800-63B-4): length over composition rules, no forced rotation, no security questions.
- **One-time codes:** a single field with `autocomplete="one-time-code"`, numeric keypad, paste-safe.
- **File upload:** a button and a drop zone, limits stated first, progress per file, remove and retry.
- **Text areas** grow with their content to a maximum; a count warns near the limit instead of cutting off.
- **Save automatically** where it is safe, and say so. Warn before losing unsaved work.

## 8. Feedback and status

| Wait | Show |
| --- | --- |
| Under about 300 ms | Nothing |
| 0.3–1 s | A subtle busy state on the thing pressed |
| 1–10 s | A skeleton for content, a spinner for an action |
| Over 10 s | A progress bar with an estimate; let the person leave and come back |

- Delay a spinner by 150–300 ms and, once shown, keep it at least 300–500 ms, so it never flickers.
- **Undo before confirm.** Confirmation dialogs become habit and stop protecting anyone. Confirm only what is serious and irreversible, name the object and consequence in the title, and label the confirming button with the outcome ("Delete 3 files"). The other button is "Cancel" on Apple platforms, whose guidance is that it is always called that; elsewhere naming the safe outcome ("Keep files") is also used.
- **For the gravest actions,** a hold-to-confirm or typing the name.
- **Success** is quiet and close to the action. **Errors** stay until dealt with.
- **Optimistic updates** show the result at once and roll back visibly, with an explanation, if the server refuses.

## 9. Small parts

- **Badge:** a count or status on something else. Cap at 99+. Reserve for what matters.
- **Tag:** non-interactive metadata. If it can be clicked or removed it is a chip.
- **Avatar:** image, then initials, then a generic glyph; "+N" for overflow; a name for assistive technology.
- **Divider:** a hairline at low contrast, used after space and tone have been tried.
- **Skeleton:** the real layout's shapes, a slow shimmer or none, never just a header and footer.
- **Progress:** determinate when the total is known; text beside it for long tasks.
- **Empty state:** see section 6. It is the first screen many people see.
- **Keyboard shortcut hint:** shown beside the command, in the platform's notation.
- **Scroll affordance:** a clipped item at the edge says there is more.

## 10. A build order for any component

1. **Semantics:** the native element or the ARIA pattern. This decides the keyboard for free.
2. **Structure and content,** with worst-case text.
3. **Layout:** tokens for size, padding, gap, radius.
4. **States,** all of them.
5. **Keyboard and focus,** including where focus goes when it opens, closes or is removed.
6. **Motion** between states.
7. **Feedback:** haptic or sound if the platform has it and a physical thing would make it.
8. **Adaptation:** dark, increased contrast, reduced motion and transparency, large text, right-to-left, touch and pointer.
9. **Verify:** operate it by keyboard alone, at 320 px, at 200% text, with a screen reader's rotor or tree.

## 11. Recipes

`assets/base.css` holds working primitives (button, switch, segmented control, grouped list, field, skeleton) and `assets/tactile.js` the tactile ones (dial, scrubber, hold-to-confirm, magnetic, tilt). Copy from those. Two patterns that are often built wrong:

**A dialog that behaves**

```html
<button type="button" commandfor="invite" command="show-modal">Invite</button>
<dialog id="invite" aria-labelledby="invite-title">
  <form method="dialog">
    <h2 id="invite-title">Invite a teammate</h2>
    <label for="email">Email</label>
    <input id="email" type="email" autocomplete="email" required>
    <button value="cancel" formnovalidate>Cancel</button>
    <button value="send">Send invite</button>
  </form>
</dialog>
```

```css
dialog { opacity: 0; scale: 0.96; transition: opacity 0.2s, scale var(--sn-spring-swift-duration) var(--sn-spring-swift), overlay 0.25s allow-discrete, display 0.25s allow-discrete; }
dialog[open] { opacity: 1; scale: 1; }
@starting-style { dialog[open] { opacity: 0; scale: 0.96; } }
dialog::backdrop { background: rgb(0 0 0 / 0.35); transition: opacity 0.2s; }
```

The element gives focus containment, Escape, an inert page and focus return. Support as of December 2026: `command` and `commandfor` are Baseline newly available (Chrome 135, Firefox 144, Safari 26.2); fall back to `dialog.showModal()` from a click handler. The entry transition works in all engines. The exit needs `display` to transition (Chrome 117, Safari 18, not Firefox, where the dialog closes at once) and `overlay` (Chromium only).

**A segmented control whose thumb slides**

```css
.segmented { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; position: relative; padding: 2px; }
.segmented::before { /* the thumb */
  content: ""; position: absolute; inset: 2px; width: calc((100% - 4px) / var(--count));
  translate: calc(var(--index) * 100%) 0; transition: translate var(--sn-spring-swift-duration) var(--sn-spring-swift);
  border-radius: calc(var(--sn-radius-md) - 2px); background: var(--sn-bg); box-shadow: var(--sn-shadow-1);
}
```

Built on radio inputs, so the arrow keys and the single tab stop come free; a line of script sets `--index` on change.
