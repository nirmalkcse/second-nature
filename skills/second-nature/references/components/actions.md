# Actions: buttons, menus and commands

*The full specification for every control that makes something happen: anatomy, sizes, states, timing, keyboard, semantics and the details that finish it.*

[components.md](../components.md) chooses the control; this file builds it. States and the anatomy of a press are in [feedback.md](../feedback.md), the web tools in [platforms/web.md](../platforms/web.md), and the sibling encyclopedias are [selection.md](selection.md) and [forms.md](forms.md). Not covered here: dialogs, popovers, tooltips and toasts as surfaces ([overlays.md](overlays.md)), and navigation ([navigation.md](navigation.md)).

## Contents

1. How to read an entry
2. Sizes used throughout
3. Buttons
4. Menus and commands
5. Links, shortcuts and copy
6. Destructive actions
7. Checks

## 1. How to read an entry

Every entry has the same eight parts in the same order, so you can go straight to the one you need: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**. An entry about a practice (shortcuts, destructive actions) keeps the parts that apply.

- **Sizes** are web px unless marked dp (Android) or pt (Apple), and each names the system that publishes it. `(convention)` is common practice with no canonical source; `(estimate)` is this library's working number.
- **The native element comes first.** A pattern from the W3C ARIA Authoring Practices Guide (APG) is given only for what HTML cannot express.
- **Browser support** is as of December 2026 and comes with a fallback.
- **On a native platform** use the platform's control. The entry says what that control does, so a custom one can match it.
- **Where the published systems disagree,** the entry says so and picks a side with its reason.

## 2. Sizes used throughout

One height scale serves every control in this folder. The visible shape may be smaller than the hit area: extend the target with padding or a pseudo-element (`--sn-hit` is 44 px).

| Step | Height | Published anchors |
| --- | --- | --- |
| XS | 24 px | Carbon xs; Fluent 2 small field. Also the floor for any pointer target: 24 × 24 CSS px, or spaced so that 24 px circles do not overlap (WCAG 2.2, SC 2.5.8) |
| S | 32 px | Carbon sm; Fluent 2 medium field; Material 3 extra-small button 32 dp |
| M (pointer default) | 40 px | Carbon md, the size it pairs with its default 40 px field; Fluent 2 large field; Material 3 small button 40 dp; GOV.UK text input 40 px |
| L (touch default) | 44 to 48 px | Apple HIG hit region 44 × 44 pt (60 × 60 pt on visionOS); Android 48 dp with 8 dp between targets; Carbon lg 48 px, which Carbon calls its most common button size in software |
| XL | 56 px | Material 3 medium button and standard FAB 56 dp |
| Hero | 64 px and up | Carbon xl 64 px and 2xl 80 px, for full-bleed buttons; Material 3 large 96 dp and extra-large 136 dp |

Material figures are from the Compose Material 3 token source, Fluent's from the Fluent UI React source. Pick two or three steps for a product and use only those.

## 3. Buttons

### Button

**Use for / not for.** An action in place: save, send, open a dialog. Not for going to a URL, which is a link. One primary per view: Apple HIG allows one or two prominent buttons, Carbon and Atlassian one primary per page or area, and GOV.UK notes that a second main call to action weakens both.
**Anatomy.** Container, label, optional leading icon, optional trailing disclosure, busy indicator, focus ring. The emphasis ladder (primary, secondary, tertiary, destructive) is in [components.md §3](../components.md).
**Sizes and spacing.** Height from the scale. Inline padding 16 px (Carbon); 12 dp on Material's 32 dp button. Icon 16 px (Carbon), 20 dp on a 40 dp button and 24 dp on a 56 dp one (Material 3). At least 8 px between neighbours (Android asks for 8 dp between targets). A label that does not fit wraps to a second line and is never truncated (Carbon).
**States.** Rest, hover, focus-visible, pressed, busy, done, failed, disabled, as specified in [feedback.md §2](../feedback.md). Busy keeps the width: the label changes ("Checkout" becomes "Checking out…", Apple HIG) or a spinner joins it.
**Behaviour.** Answer on pointer-down within 100 ms, fire on release inside, cancel when the pointer drags off and resume if it returns (React Aria `usePress`). A touch that turns into a scroll never activates. Hover is for a real pointer only: `:hover` sticks after a tap on touch screens, and `(hover: hover)` reports the primary input, so a touchscreen laptop gets it wrong. Script-driven hover checks `pointerType === 'mouse'` (React Aria). After a press that submits, ignore a second one: GOV.UK's button can be set to ignore a repeat click for 1 s.
**Keyboard and semantics.** `<button type="button">`. Inside a form the default type is `submit`, so every other button states its type (MDN). Space and Enter activate (APG). Ignore auto-repeated keydown, or a held Enter opens a menu and chooses its first item (React Aria). Safari on macOS does not focus a button on click (MDN), so never depend on `:focus` or `document.activeElement` after a mouse press. Open dialogs and popovers declaratively with `commandfor` plus `command` (`show-modal`, `close`, `request-close`, `toggle-popover`, `show-popover`, `hide-popover`): Baseline newly available since December 2025 (Chrome 135, Firefox 144, Safari 26.2; `request-close` from Chrome 139). Fallback: `popovertarget` for popovers (Baseline since January 2025) or a click handler calling `showModal()`. `<dialog>` itself is Baseline widely available.
**Details that finish it.** A verb that names the outcome, verb plus noun: "Save changes" (Carbon, Atlassian, Apple HIG). Sentence case on the web (Carbon, GOV.UK, Atlassian), title case on Apple platforms (Apple HIG). A trailing ellipsis when the action needs more input before it can finish (Apple HIG). The primary button answers Return, and a destructive button is never the primary (Apple HIG). `user-select: none` and `touch-action: manipulation`, as in `assets/base.css`.
**Common mistakes.** A `div` with a click handler. A missing `type` that submits the form. A button disabled in advance: GOV.UK and Atlassian both say avoid it, because it has poor contrast, leaves the tab order and explains nothing. Apple HIG differs and makes Continue available only once required data is entered; on the web keep it enabled and validate on press, or use `aria-disabled="true"` with a stated reason. "OK" or "Submit" as a label.

### Icon button

**Use for / not for.** Glyphs nearly everyone reads (close, search, more, back), and toolbars with no room for words. Carbon says use them sparingly and never for a danger action. If the glyph needs explaining, add the word.
**Anatomy.** Glyph, container (often invisible until hover or focus), hit area, accessible name, tooltip.
**Sizes and spacing.** Glyph 16 to 24 px in a 32 to 40 px container (convention). The hit area is 44 pt on touch (Apple HIG), 48 dp on Android, and never under 24 px (WCAG 2.2, SC 2.5.8). Apple HIG asks for about 10 px between an image and the edge of a macOS image button.
**States.** As for a button. The container appears on hover, focus and press, so the target is visible when it matters.
**Behaviour.** A tooltip names it for people using a pointer: Carbon requires one on every icon button, and macOS shows one after a hover (Apple HIG). Timing is in [components.md §5](../components.md). Touch has no hover, so the name must reach assistive technology and the glyph must stand on its own.
**Keyboard and semantics.** `<button type="button" aria-label="Close">` with the SVG marked `aria-hidden="true"`. The name is the action ("Close"), never the picture ("X"), and the tooltip uses the same words, so people using speech control can say what they see (WCAG 2.2, SC 2.5.3).
**Details that finish it.** Centre the glyph optically, not by its bounding box. Keep it beside the thing it acts on: icons placed far from their content were missed in testing (NN/g 2025). One "more" glyph across the product, used only for menus.
**Common mistakes.** No name, or a `title` attribute as the only one. A 16 px target. A button that exists only on row hover, which touch and keyboard never see (NN/g 2025).

### Toggle button

**Use for / not for.** A two-state command in a toolbar or beside content: bold, mute, show filters. On iOS a toggle outside a list is a button that behaves like a toggle, not a switch (Apple HIG). Not for a setting in a list or a form: see Switch and Checkbox in [selection.md](selection.md).
**Anatomy.** A button plus an on appearance: a fill or background shape, not a colour swap alone (Apple HIG).
**Sizes and spacing.** As for Button or Icon button.
**States.** Off and on, each with hover, focus-visible, pressed and disabled. On must still read as on when disabled.
**Behaviour.** Flips on release and takes effect at once. Pair the fill with a second cue (shape, weight or a filled icon) so the state survives greyscale.
**Keyboard and semantics.** `<button aria-pressed="false">`, with a label that does not change when the state does: the APG calls that critical, because "Mute, pressed" is how the state is heard. The alternative is a label that changes ("Mute" then "Unmute") with no `aria-pressed`. Use one or the other, never both.
**Details that finish it.** Reserve the width of the wider state so neighbours do not move. An icon that fills when on (outline to solid) is a second cue for free.
**Common mistakes.** State shown by colour only. A changing label and `aria-pressed` together, which reads as "Unmute, pressed". A toggle used for a one-shot action.

### Button group and toolbar

**Use for / not for.** Related actions side by side. Call it a toolbar only when it holds three or more controls (APG).
**Anatomy.** Container, items, separators between sub-groups, an overflow menu for what does not fit.
**Sizes and spacing.** One height for every item: Carbon says not to mix sizes in a group, and Apple HIG says to mark the preferred choice by style, not size. 8 px between separate buttons; joined buttons share a 1 px divider (convention).
**States.** Each item has its own. A toolbar remembers which item last had focus.
**Behaviour.** Order follows the platform ([components.md §3](../components.md)); a consistent order matters more than which order (NN/g 2008). On a page form the primary sits at the left edge under the fields (GOV.UK, Carbon); in a dialog or wizard it sits bottom trailing (Carbon). When space runs out, move the least-used items into a "More" menu, never all of them: an ellipsis says nothing about what is inside (Apple HIG).
**Keyboard and semantics.** A plain group: every button is a tab stop, wrapped in `role="group"` with a label when the grouping means something. A toolbar: `role="toolbar"` with a label, one tab stop, Left and Right move between items, Home and End are optional, and returning focus lands on the item that last had it (APG). Use a roving `tabindex`: 0 on the current item, -1 on the rest. Keep disabled items focusable with `aria-disabled="true"` when people need to discover them, such as Cut, Copy and Paste (APG). A control that needs the same arrow keys (a text field) goes last or stays out (APG). Radios inside a toolbar move focus on arrows and check only on Space or Enter (APG). The `focusgroup` attribute gives the arrow keys declaratively in Chromium 150 and later only, and is still experimental and not yet a standard; script the roving tabindex everywhere else.
**Details that finish it.** `aria-orientation="vertical"` on a vertical toolbar. Tooltips carry the shortcut. Icons in one toolbar share a size and stroke.
**Common mistakes.** Twenty icons, twenty tab stops. Actions and selection state mixed in one joined group (Apple HIG). Every action behind "More".

### Split button

**Use for / not for.** One command people want most of the time plus a few close variants: "Save" with "Save as…" (NN/g 2019). Not for navigation, and not when no option is clearly the usual one: that is a menu button (NN/g 2019).
**Anatomy.** A main part labelled with the default command, a divider, an arrow part that opens the menu.
**Sizes and spacing.** Both parts take the full height. The arrow part is at least 24 px wide for a pointer (WCAG 2.2, SC 2.5.8). On touch each part is at least 1 cm square, or the control is the wrong choice (NN/g 2019).
**States.** Each part has its own hover, focus and pressed states; the arrow part also has open.
**Behaviour.** The divider is always visible, not only on hover (NN/g 2019). The menu holds fewer than about ten to twelve items and no submenus (NN/g 2019), and nothing destructive. Keep the default fixed: a default that follows the last choice helps experts and confuses everyone else (NN/g 2019).
**Keyboard and semantics.** Two `<button>` elements in a `role="group"`. The second has `aria-haspopup="menu"`, `aria-expanded` and its own name ("More save options"). The menu follows the menu pattern in section 4.
**Details that finish it.** The menu aligns to the edge of the whole control and is at least as wide (Radix exposes the trigger width as a custom property for this). Shortcuts sit beside the commands (NN/g 2019).
**Common mistakes.** One element with two click zones, which a keyboard cannot split. An arrow that appears on hover or needs click-and-hold. A label that names a category.

### Floating action button

**Use for / not for.** The primary or most common constructive action on a screen, floating above the content (Material 3). At most one. It is a Material idiom: on Apple platforms the same action lives in a toolbar or tab bar accessory (convention).
**Anatomy.** A raised container with one icon; the extended form adds a label.
**Sizes and spacing.** 56 dp with a 24 dp icon, medium 80 dp with a 28 dp icon, large 96 dp (Material 3). The 40 dp small size is deprecated in Material 3 Expressive, which recommends the medium size for most screens. Material's sample layout keeps it 16 dp from the edges; default elevation is 6 dp (Material Android).
**States.** Rest, hover, focus, pressed, and hidden while a sheet or the keyboard covers its corner.
**Behaviour.** Pinned to the bottom trailing corner inside the safe area. The scroller gets end padding equal to the button plus its margins, so the last row is never trapped underneath (convention).
**Keyboard and semantics.** A `<button>` with a name. Place it in the DOM where a keyboard reaches it early, not after 200 list rows (convention).
**Details that finish it.** It enters with the screen and does not replay on every scroll. If the label of the extended form collapses on scroll, the name stays.
**Common mistakes.** A destructive or minor action. Two of them. Covering content or a toast. Using it on a wide desktop layout where a labelled toolbar button is expected.

## 4. Menus and commands

### Menu button and dropdown menu

**Use for / not for.** Commands that belong to one button: Add, Sort, More (Apple HIG). List at least three, or show the one or two actions directly (Apple HIG; NN/g 2025). Never the home of a view's primary action. For choosing a value use a select ([selection.md](selection.md)).
**Anatomy.** Trigger with a label or glyph and a chevron; a surface in the top layer; items with optional icon, label, shortcut and submenu chevron; separators; checkable items.
**Sizes and spacing.** Rows 32 to 36 px for a pointer and 44 to 48 px for touch (convention). Carbon makes each option the height of its field, starts scrolling at the sixth option and shows half of the next row as the cue that there is more.
**States.** Item: rest, highlighted, pressed, checked, disabled, destructive. Hover and keyboard focus share one highlight, so there is never two.
**Behaviour.** Opens on press, anchored under the trigger, flipping when it would collide with an edge. It grows from the trigger in 150 to 250 ms and leaves faster (estimate; recipe in [platforms/web.md §6](../platforms/web.md)). It closes on choosing, Escape, a press outside, or Tab. Most-used items first (Apple HIG). Submenus one level deep, and a submenu of more than about five items becomes its own menu (Apple HIG). Unavailable items are dimmed, not removed, so positions stay learnable (NN/g 2017). On iOS a destructive item is red and is confirmed in a sheet that appears somewhere else, which guards against a mistaken tap (Apple HIG).
**Keyboard and semantics.** Trigger: `<button aria-haspopup="menu" aria-expanded="false">`. Enter, Space and Down open it with focus on the first item; Up may open on the last (APG). Menu: `role="menu"` holding `menuitem`, `menuitemcheckbox` or `menuitemradio`. Up and Down move, Home and End jump, a typed character moves to the next match, Enter activates and closes, Space toggles a checkable item without closing, Escape closes and returns focus to the trigger, Tab closes and moves on, and disabled items stay focusable (APG). The Popover API supplies the top layer, light dismiss, Escape and focus return, but no roles and no arrow keys: add them, or use Radix, Base UI or React Aria.

```css
/* untested */
[popover][role="menu"] {            /* the popovertarget button is its implicit anchor */
  inset: auto; margin: 4px 0 0;
  position-anchor: auto;            /* stated: the initial value differed between Chrome releases (MDN data) */
  position-area: block-end span-inline-end;
  position-try-fallbacks: flip-block;
}
```

The core of anchor positioning is in all three engines since January 2026: Chrome 125 (`position-area` from 129), Safari 26, Firefox 147. MDN marks the core properties Baseline newly available; web-features still lists the feature as a whole as limited availability, because later additions are not everywhere. Without it, position the menu with Floating UI. A list of site links that opens from a button is a disclosure, not a `role="menu"`.
**Details that finish it.** An ellipsis on items that ask for more input (Apple HIG). Icons on every item in a group or on none (Apple HIG). A checkmark for an attribute that is in effect, or a label that flips ("Show map" then "Hide map"), never both (Apple HIG). Shortcuts right-aligned in a quieter colour.
**Common mistakes.** Opening on hover. `role="menu"` on navigation. Items that are `div`s. Focus left on the page behind. A menu clipped by `overflow: hidden` because it was not in the top layer.

### Context menu

**Use for / not for.** A shortcut to the commands for the thing under the pointer. Every item is also reachable in the main interface (Apple HIG). Not for advanced or rare commands (Apple HIG).
**Anatomy.** A menu at the pointer: a few items, at most about three groups, at most one level of submenu (Apple HIG). iOS may show a preview of the target beside it.
**Sizes and spacing.** As for a dropdown menu.
**States.** As for a dropdown menu. The target stays highlighted while its menu is open.
**Behaviour.** Opens on secondary click, Control-click on a Mac, and touch and hold (Apple HIG). A long press is 500 ms by default in React Aria. The `contextmenu` event is not Baseline (MDN); Radix adds its own long press for touch. Put the most-used items nearest the pointer, reversing the order when the menu opens upward (Apple HIG). Hide items that do not apply, except Cut, Copy and Paste on a Mac (Apple HIG): the opposite of the rule for a menu bar. Destructive items go last (Apple HIG). No shortcut hints here; they belong in the main menus (Apple HIG).
**Keyboard and semantics.** Shift + F10 or the Menu key opens it at the focused item (APG; MDN). Same `role="menu"` pattern; Escape returns focus to the item. Give each row a visible "more" button that opens the same menu, which covers touch, keyboard and anyone who never tries a right click (NN/g 2025).
**Details that finish it.** Leave the browser's own menu alone on text, links and images: people need Copy and "Open in new tab" (convention).
**Common mistakes.** The only path to a command. A custom menu on every element. Twenty items.

### Command palette

**Use for / not for.** A fast path for people who know the product: every command findable from one field (Superhuman 2021). Never the only path ([components.md §3](../components.md)).
**Anatomy.** A dialog with a text field, a grouped list of results (icon, title, matching alias, shortcut), an empty state, and optional key hints in a footer.
**Sizes and spacing.** About 560 to 640 px wide, rows 40 to 44 px, eight to ten rows visible before scrolling (convention).
**States.** Empty (recent and contextual commands), typing, no results, running a slow command.
**Behaviour.** One shortcut opens it everywhere and the same one closes it (Superhuman 2021); Cmd or Ctrl + K is the common choice (convention). No entrance animation: it is opened from the keyboard, and motion there is latency. The first result is preselected and Enter runs it. Matching is forgiving, with aliases shown beside the title ("Mark done (archive)") so people learn the product's word (Superhuman 2021). Commands that apply to the current context rank higher (Superhuman 2021). A command that needs a second choice swaps the list in place, and Backspace in an empty field steps back (convention).
**Keyboard and semantics.** A modal `<dialog>` containing the APG combobox with a listbox popup: `role="combobox"`, `aria-expanded="true"`, `aria-controls`, `aria-activedescendant`. DOM focus never leaves the field; Up and Down move the active option, Enter accepts, Escape closes (APG). In a text editor Cmd + K usually means "insert link": Superhuman opens the link field on the first press and the palette on the second.
**Details that finish it.** Each row shows its shortcut, so the palette teaches people to stop needing it (Superhuman 2021). Rows do not reorder under the highlight while results stream in.
**Common mistakes.** The only path. Dropping the first keystrokes while it opens. Moving focus into the list. Results that depend on exact spelling.

## 5. Links, shortcuts and copy

### Link

**Use for / not for.** Going to a URL. An action in place is a button (Atlassian; MDN).
**Anatomy.** Text, and a glyph only when it says something: an external site, a download.
**Sizes and spacing.** A link in a sentence is exempt from the target minimum (WCAG 2.2, SC 2.5.8). A standalone link gets a 44 × 44 CSS px target and space from its neighbours (MDN).
**States.** Rest, hover, focus-visible, active, visited, and current (`aria-current="page"`).
**Behaviour.** A real `<a href>` works with modifier-click, middle-click, drag, copy link and bookmarking; a fake one breaks all of them (MDN). Open a new tab only when leaving would lose work, and say so in the link text, as in "(opens in new tab)" (MDN). `target="_blank"` now implies `rel="noopener"`, though older browsers need it written (MDN).
**Keyboard and semantics.** `<a href>`. Enter follows it (APG); Space does not (React Aria). `role="link"` on another element adds none of the browser's link behaviour (APG).
**Details that finish it.** Text that names the destination out of context, never "click here" (MDN). Underlined in running text, because colour alone fails (WCAG 2.2, SC 1.4.1); tune it with `text-underline-offset` and `text-decoration-thickness`. A download link states the type and size.
**Common mistakes.** `href="#"` or `javascript:` (MDN). A link styled as a button that submits. A button styled as a link that navigates. GOV.UK's start "button" is correctly a link, because it only navigates.

### Keyboard shortcuts

**Use for / not for.** The most frequent commands only: many custom shortcuts make a product seem hard to learn (Apple HIG). They add to navigation and never replace it (APG).
**Anatomy.** One main modifier plus a mnemonic letter, or a function key. A second modifier marks a variant of the same command.

| | Apple platforms (Apple HIG) | Windows (Microsoft) |
| --- | --- | --- |
| Main modifier | Command | Ctrl |
| Second modifier | Shift for the complement of a related shortcut; Option sparingly; avoid Control, which the system uses | Shift; Alt belongs to access keys |
| Undo, redo | Command-Z, Shift-Command-Z | Ctrl+Z, Ctrl+Y |
| Find, save, close | Command-F, Command-S, Command-W | Ctrl+F, Ctrl+S, Ctrl+W |
| Settings, rename, refresh | Command-Comma for settings | F2 to rename, F5 or Ctrl+R to refresh |
| Written as | Modifiers in the order Control, Option, Shift, Command, then the key | Words joined by plus signs: Ctrl+Shift+N |

**Behaviour.** Never repurpose a standard shortcut, and never build a new one by adding a modifier to an unrelated standard one (Apple HIG). Avoid any modifier with Tab, Enter, Space or Escape; the Meta or Windows key with a single key; Alt with a function key; and the screen-reader keys: Caps Lock, Insert, Scroll Lock, and Control + Option on a Mac (APG). Leave the browser's address bar, refresh, bookmark, history and find shortcuts alone unless the function is central and has another path (APG). A single-character shortcut ("c" to compose) can be turned off, remapped, or works only while its component has focus (WCAG 2.2, SC 2.1.4), and never fires while a field has focus.
**Keyboard and semantics.** On the web, match `event.key` for a letter that should follow the keyboard layout and `event.code` for a physical position; test `metaKey` on Apple platforms and `ctrlKey` elsewhere; skip `event.repeat` and `isComposing` (convention). `aria-keyshortcuts` on the control exposes the shortcut to assistive technology: the web counterpart of the accelerator text Narrator reads in Windows apps (Microsoft).
**Details that finish it.** Show the shortcut where the command is: beside the menu item, and in the tooltip as "Copy (Ctrl+C)" (Microsoft), each key in a `<kbd>`. Some layouts need a modifier just to type a character (Option-5 gives "{" on a French keyboard), so pair non-Command modifiers with letters only (Apple HIG), and localise: Ctrl+N is bold in Spanish Windows (Microsoft). A "?" sheet lists them all (convention).
**Common mistakes.** Shortcuts documented only on a help page (APG). Mac glyphs shown on Windows. A letter shortcut that fires while typing.

### Copy-to-clipboard button

**Use for / not for.** A value that will be pasted somewhere else: a key, a link, a command, a reference number. Not for text meant to be read.
**Anatomy.** The value (selectable, monospaced when it is code), a copy button, a confirmation in place.
**Sizes and spacing.** An icon button from the scale, inside or beside the value's box.
**States.** Rest, hover, pressed, copied, failed.
**Behaviour.** Call `navigator.clipboard.writeText()` directly in the click handler. It needs a secure context; Firefox and Safari require a user gesture, and Chromium requires a gesture or a granted permission (MDN). It is Baseline widely available (MDN). The confirmation is the button itself: the glyph becomes a check for about 1.5 s (estimate, from [feedback.md §4](../feedback.md)). No toast.

```js
/* untested */
button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(field.dataset.value);   // the full value, not the displayed one
    button.dataset.state = 'copied';
    status.textContent = 'Copied';                               // status is a role="status" element
    setTimeout(() => { delete button.dataset.state; status.textContent = ''; }, 1500);
  } catch {
    getSelection().selectAllChildren(field);                     // leave it selected for a manual copy
    status.textContent = 'Could not copy. The value is selected: press Ctrl+C';
  }
});
```

**Keyboard and semantics.** `<button aria-label="Copy API key">`. The word "Copied" goes into a `role="status"` region, which is announced without moving focus (WCAG 2.2, SC 4.1.3).
**Details that finish it.** Copy the whole value even when the display is truncated or masked, without the spaces added for reading. "Copy" and "Copied" occupy the same width. With several on a page, each name says what it copies.
**Common mistakes.** A toast far from the pointer. Copying the formatted string. Failing silently on an insecure origin. Blocking manual selection.

## 6. Destructive actions

Match the friction to what can be lost. Too little loses data; too much trains people to click through.

| Situation | Use | Why |
| --- | --- | --- |
| Common and reversible: archive, move to trash, remove a row | Do it at once and offer Undo | Apple HIG: no alert for common, undoable actions even when destructive. Confirmations asked too often stop being read (NN/g 2018) |
| Uncommon and cannot be undone | A dialog that names the object and the outcome | Apple HIG; NN/g 2018; GOV.UK asks for a confirmation step behind its warning button |
| Irreversible, and one deliberate motion is enough | Hold to confirm | `holdToConfirm()` in `assets/tactile.js`: a linear fill over 900 ms (estimate) that springs back when released early |
| Rare and catastrophic: delete a workspace or an account | Type the name to confirm | A non-standard action defeats the reflex click (NN/g 2018) |
| A legal, financial or data-deleting submission | A review step, or make it reversible | WCAG 2.2, SC 3.3.4 |

- **Undo first.** It respects the person and costs them nothing when they meant it. Keep it reachable after the toast is gone (a trash, a history), make Cmd or Ctrl + Z work, and show what an undo restored, scrolling to it if needed (Apple HIG).
- **The dialog is specific.** The title names the object and the consequence ("Delete 3 files?"). The buttons are outcomes ("Delete 3 files", "Cancel"), never Yes and No (NN/g 2018), and "Cancel" is always called Cancel (Apple HIG).
- **Cancel is always present, never the default, and Escape triggers it** (Apple HIG). A button styled as destructive is not the default either, so Return cannot trigger it by reflex (Apple HIG; NN/g 2008).
- **Red marks a destruction the person did not ask for.** If they chose "Empty trash" themselves, the confirming button matches their intent and needs no warning style (Apple HIG). Never rely on red alone (GOV.UK).
- **Keep it away from frequent actions:** last in a menu (Apple HIG), apart in a toolbar, at the end of a settings page.
- **Hold to confirm needs a hint and a fallback.** A quick press explains itself ("Hold to delete"); the keyboard holds Space or Enter (`assets/tactile.js`); offer the dialog to people who cannot hold (convention).
- **Type to confirm** compares after trimming and ignoring case, allows paste, and lists above the field exactly what will be lost (convention).
- **Afterwards,** say plainly what happened and what can still be recovered. Never playful.

**Sources.** W3C ARIA Authoring Practices Guide (button, menu button, menu and menubar, toolbar, link, combobox, keyboard interface); WCAG 2.2; Apple Human Interface Guidelines (buttons, toggles, pull-down buttons, menus, context menus, keyboards, alerts, undo and redo); Material 3 through the Compose token source and the Material Android component docs; Carbon (button usage and style); Atlassian (button); GOV.UK Design System (button) and the `govuk-frontend` source; Fluent UI React source; Microsoft Learn (keyboard accelerators); React Aria (Building a Button parts 1 to 3, `useLongPress`); Radix (dropdown menu, context menu); MDN and web-features data, read December 2026; NN/g (Nielsen 2008 and 2018, Li 2017, Laubheimer 2019, Kaplan 2025); Superhuman (Boucher 2021). Polaris could not be read this session and is not cited.

## 7. Checks

- [ ] Every action is a `<button>` with an explicit `type`, and every destination is an `<a href>`
- [ ] One primary button per view, labelled with a verb that names the outcome
- [ ] Every pointer target measures at least 24 × 24 CSS px, and at least 44 pt on touch layouts
- [ ] Pressing shows a state on pointer-down; dragging off cancels; a second press during submission does nothing
- [ ] No button is disabled without a visible reason; busy buttons keep their width
- [ ] Each icon button has an accessible name that matches its tooltip
- [ ] A toggle button has either `aria-pressed` or a changing label, not both
- [ ] A toolbar is one tab stop with arrow-key movement; a menu supports arrows, Home, End, type-ahead, Escape and returns focus to its trigger
- [ ] Every context-menu command is also reachable without a right click or a long press
- [ ] The command palette keeps DOM focus in its field and shows each command's shortcut
- [ ] Shortcuts do not collide with the list in section 5, and single-key shortcuts can be turned off or remapped
- [ ] Copy confirms in place, announces through `role="status"`, and copies the full unformatted value
- [ ] Reversible deletions offer Undo; irreversible ones name the object in the dialog and never default to the destructive button
