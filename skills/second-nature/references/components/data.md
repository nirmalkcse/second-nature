# Data components: tables, lists, cards and the controls that shape them

*How to build components that show many things: tables and grids, lists, cards, trees, timelines, boards, and the filter, sort and count controls around them.*

[components.md §6](../components.md) chooses between a table, list, grid and card in one row each; this file builds each one. Charts and numeric formatting are in [dataviz.md](../dataviz.md), loading, empty and error states in [feedback.md](feedback.md), menus and buttons in [actions.md](actions.md), checkboxes and comboboxes in [selection.md](selection.md), tabs and breadcrumbs in [navigation.md](navigation.md), dialogs and sheets in [overlays.md](overlays.md), and row and gap numbers in [layout.md §10](../layout.md). Not covered: charts, maps and prose.

**Goes further:** [dates-times](dates-times.md) (calendars and scheduling) · [scrolling](../scrolling.md) (long lists that scroll smoothly).

## Contents

1. How to read an entry
2. Tables and grids
3. Lists and cards
4. Facts and sequences
5. Hierarchy, time and workflow
6. Finding within a collection
7. Long collections
8. Checks

## 1. How to read an entry

Component entries have eight parts in a fixed order: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**. Entries about a practice keep the parts that apply.

- **Sizes** are web px unless marked. A number names its source only when it was read in that source; `(convention)` is common practice with no canonical source, `(estimate)` is this library's working number.
- **Evidence** is graded where a rule rests on a study: **A** measured and replicated, **B** measured but narrow or industry-run, **C** a maxim from practice.
- **Support** claims are as of December 2026 and come with a fallback.
- **Native element first.** Where HTML has the element (`<table>`, `<dl>`, `<ul>`, `<details>`), use it; the ARIA Authoring Practices pattern is the second choice.

## 2. Tables and grids

### Table

**Use for / not for.** Records with several comparable attributes, read across and down. Not for one attribute per item (a list), nor for layout.
**Anatomy.** Caption or heading, a header row (`<thead>` with `<th scope="col">`), body rows, optional row header, optional footer for totals, a toolbar above (filters, count, bulk actions) and pagination below.
**Sizes and spacing.** Carbon's row heights are 24, 32, 40, 48 and 64 px, and its header row always matches the table's row size. Material 3, Fluent 2, Polaris and Atlassian publish other figures that were not read this session; as a rule (convention) use 32 to 40 dense with a pointer and 48 or more on touch. Cell padding 12 to 16 px horizontally (convention); the row separator is a hairline or a tone, never both, with no vertical rules and no outer box. A tone works harder on groups of related rows than on every other row (Lupton, p. 157).
**States.** Row: rest, hover (pointer only), focus, selected, expanded, disabled, loading. Column: sortable, sorted ascending or descending, resizing. Table: loading, empty, filtered-empty, error ([feedback.md §6](feedback.md)).
**Behaviour.**
- **Alignment.** Text and dates left, numbers and money right in tabular figures with one precision per column, so the decimals line up; the header takes its column's alignment ([dataviz.md §8](../dataviz.md)). Short status words and icons may centre (convention). In right-to-left languages the same rules mirror.
- **Header and stickiness.** Keep the header row visible on scroll with `position: sticky; top: 0` on the `<th>` cells (not on `<thead>` in older engines, where it can fail: convention). Pin the first column (the row identity) when the table scrolls sideways, and give pinned parts an opaque background and a hairline so content does not show through. Pinning more than two columns leaves little room to scroll (convention).
- **Sorting.** Click the header; the first click sorts the useful way (numbers descending, text ascending); one column at a time unless multi-sort is a stated need. Carbon shows an arrow only on the sorted column, and on hover for the others. A sort that changes the order must be stable, and the sort state survives refresh and appears in the URL (convention).
- **Column resize.** Offer it only on wide, data-heavy tables. The handle has a 24 px or larger hit area (WCAG 2.2, SC 2.5.8) though the visible line is 1 to 2 px, and the keyboard alternative is a column menu or arrow keys on a focused handle (WCAG 2.2, SC 2.5.7). Persist widths.
- **Row actions.** Visible, or in a trailing menu button; never hover-only, because touch and keyboard never hover. The row's main action is its name as a link, not a row-wide click that fights text selection (convention).
- **Selection and bulk actions.** A leading checkbox column, with a header checkbox that selects the loaded page and offers "Select all N" when more exist. When a row is checked, a bar replaces or joins the toolbar and states the count; Carbon disables single-row actions during batch mode and ends it with a cancel control. Destructive bulk actions are undoable rather than confirmed ([actions.md §6](actions.md)).
- **Pagination or virtualisation.** Paginate when people look for a place or share positions ("page 3"), and when the footer must be reachable; virtualise or load more when people scan without a goal. Section 7 gives the costs. Carbon's pagination sits at the bottom and offers items per page and jump to page in its advanced form.
- **Narrow screens.** Choose by what the table is for.

| Strategy | When | Cost |
| --- | --- | --- |
| Scroll sideways inside a wrapper, first column pinned | Comparison across many columns | The wrapper needs `tabindex="0"`, a name and a visible edge shadow so people know it scrolls |
| Collapse each row to a card or a stacked list | Few columns; each row is an item | Loses column comparison; keep the header labels as inline labels |
| Hide low-priority columns, with a "Columns" control | Mixed-importance columns | People may not know the data is there; show the count hidden |
| Row opens a detail view for the rest | Records with many fields | One more step; fine for most reads |

**Keyboard and semantics.** Use a real `<table>`. Re-styling it as `display: block` or `grid` strips table semantics in some engines, so keep `role="table"`, `role="row"` and `role="cell"` on every element if you must change `display` (convention; test with a screen reader). Add `<caption>`, `scope` on headers, and `aria-sort="ascending" | "descending"` on the one sorted header (`none` elsewhere is optional). The sort control inside the header is a `<button>`. Mark selected rows with `aria-selected` only in a grid; in a table the checkbox carries the state. With a virtualised body set `aria-rowcount` and `aria-rowindex` so the total is known.
**Details that finish it.** Truncate with an ellipsis and give the full value in a tooltip and in the accessible name; wrapping is better for names. Zero is `0`, a missing value is an en dash with a hidden "no data", never blank. Totals sit in `<tfoot>`. A repeated group label shows once, as a `<th scope="rowgroup">`. Note marks hang outside the digits. Row height does not change on hover, selection or load.
**Common mistakes.** Centred numbers. A sort arrow with no `aria-sort`. A hover-only action column. A sticky header with no background. A card list used where people compare rows.

#### Table, grid or neither

The ARIA Authoring Practices say a **table** keeps all its focusable content in the page tab order and suits static information, while a **grid** is a composite widget with one tab stop and arrow-key movement between cells, suited to editable or interactive cells. A table with a link in each row is still a table. Reach for a grid only when cells are edited or navigated like a spreadsheet; the price is that you must build the focus model.

### Data grid

**Use for / not for.** Spreadsheet-like work: editing cells, moving by keyboard, selecting ranges. Not for reading and sorting (a table), and not for forms.
**Anatomy.** As a table, with a focus ring on one cell, optional row and column headers, and an edit state for the focused cell.
**Sizes and spacing.** Rows are dense (24 to 32 px) because the person scans and types, not taps (convention). A touch version needs larger cells or a different pattern.
**States.** Cell: rest, focused, selected, editing, invalid, read-only. Grid: busy, empty.
**Behaviour.** One keystroke on a cell starts editing and replaces its content; Enter or F2 edits in place keeping it; Enter commits and moves down; Tab commits and moves right; Escape cancels (APG grid; spreadsheet convention). Invalid values stay in the cell with the message beside it and are not lost. Paste a block into several cells and undo it as one step.
**Keyboard and semantics.** `role="grid"` with rows and cells, one cell in the tab order and arrows moving focus, using roving `tabindex` or `aria-activedescendant` (APG leaves the technique open). The APG model: arrows move one cell and stop at the edges; Home and End go to the row's first and last cell; Ctrl+Home and Ctrl+End to the grid's corners; Page Up and Page Down move by a chosen number of rows; Enter or F2 turns navigation off and moves focus into the cell's input or widget; Escape restores navigation and may undo the edit. While navigation is off, Tab moves between widgets. If the grid is built on a `<table>`, spans use `rowspan` and `colspan`, not ARIA span attributes (APG).
**Details that finish it.** Show the active cell's address or value in a bar when cells truncate. Keep the header and the first column sticky. Tell screen reader users the edit state changed.
**Common mistakes.** Every cell a tab stop. A grid for read-only data. Losing the edit on a scroll that unmounts the cell.

## 3. Lists and cards

### List and list row

**Use for / not for.** Items scanned on one dimension, each leading somewhere. Not for records to compare (a table).
**Anatomy.** Leading media or icon (avatar, thumbnail, checkbox), a primary line, up to two secondary lines, trailing meta (time, count, status) and trailing action.
**Sizes and spacing.** Layout.md §10 gives 44 pt minimum on iOS and 56, 72 and 88 dp for one, two and three lines in Material. On the web a 48 px single-line row meets the 44 pt touch target (convention). Keep leading media at one size across the list.
**States.** Rest, hover, pressed, focus, selected, dragging, swiped, loading (skeleton in the row's shape), disabled.
**Behaviour.** The row has one primary action; the whole row is the target and secondary actions sit at the trailing end with their own targets, which is allowed because the row's own action is a link on the title (section below on cards). Dividers inset to the text, not the screen edge, on touch (convention). Swipe actions on touch need a visible alternative, such as a menu button (WCAG 2.2, SC 2.5.1 for path-based gestures).
**Keyboard and semantics.** `<ul>` and `<li>`; a link or button per row. A list that people arrow through (a mailbox) is a listbox or a grid, with the roving model in [selection.md](selection.md); a list of links is only Tab.
**Details that finish it.** Truncate the secondary line, never the primary one first. Unread or new is shown by weight and a dot with a text label for assistive technology, not by colour alone ([color.md §10](../color.md)).
**Common mistakes.** Three lines of equal weight. A trailing chevron on rows that do not navigate. A whole row clickable with a second clickable inside it.

### Card and card grid

**Use for / not for.** Mixed, self-contained items that lead to detail (articles, products, projects). Not for uniform records, and never a card in a card ([components.md §6](../components.md)).
**Anatomy.** Media with a fixed aspect ratio, title, one or two lines of meta, optional description (clamped), one action.
**Sizes and spacing.** Padding 16 to 24 px, 12 dense; the gap between cards is at least the padding ([layout.md §10](../layout.md)). Grid: `repeat(auto-fill, minmax(min(100%, 16rem), 1fr))` so columns follow the width without breakpoints (convention).
**States.** Rest, hover (a small lift or tone only), focus-visible on the card, pressed, selected, loading, unavailable.
**Behaviour.** **One target or several.** A card is either one target (the whole card links) or a container of separate targets, not both overlapping. For one target, make the title the link and extend its hit area with a pseudo-element; for several, no stretch.
**Keyboard and semantics.** Accessible link wrapping:

```html
<!-- untested -->
<article class="card">
  <img src="a.jpg" alt="" width="640" height="400">
  <h3><a href="/p/42" class="card-link">Harbour lights</a></h3>
  <p>12 photographs</p>
</article>
```

```css
/* untested */
.card { position: relative; }
.card-link::after { content: ""; position: absolute; inset: 0; }
.card-link:focus-visible { outline: 2px solid var(--sn-accent); outline-offset: 2px; }
```

The link text is the title, so the accessible name is short and the screen reader's list of links is meaningful; wrapping the entire card in `<a>` makes the name the whole card text. The decorative image has `alt=""`. Text inside a stretched card can no longer be selected with a pointer, so keep long body text out of single-target cards (convention).
**Details that finish it.** **Subgrid alignment.** When cards have different amounts of text, the media, title and meta rows misalign across a row. `grid-template-rows: subgrid` on each card with `grid-row: span 3` lines them up; subgrid is Baseline widely available (in all engines since September 2023: Chrome 117, Firefox 71, Safari 16). Fallback: a fixed line clamp and a fixed media ratio.
**Common mistakes.** Three identical cards with an icon on top as a layout default. Hover lift on touch. A card with a link, a button and the whole card clickable.

## 4. Facts and sequences

### Description list

**Use for / not for.** Label and value pairs about one thing: a record's details, a receipt, a spec. Not for a comparison across many things (a table).
**Anatomy.** Term (label, quieter), description (value, stronger), optional action per row.
**Sizes and spacing.** Two columns when the container is at least about 30 rem wide, stacked on a phone (convention). Labels share one column, as wide as the longest label (`max-content`), with a gap of about 1 em, so values align and sit next to their labels. Never push the two to opposite edges of a wide container.
**States.** Value present, empty (an en dash and "Not provided", not blank), editable (see inline editing in [forms.md](forms.md)).
**Behaviour.** Order by what the person needs first. Long values wrap; identifiers use a monospace face and a copy button. Money and quantities right-align only in a table, not here.
**Keyboard and semantics.** `<dl>` with `<dt>` and `<dd>`, optionally each pair in a `<div>`. GOV.UK's summary list is this pattern with a change link per row; the link's accessible name includes the term ("Change name").
**Details that finish it.** Units sit with the value. Do not set labels in a lighter grey that fails 4.5:1 ([color.md §7](../color.md)).
**Common mistakes.** Rows built from divs. A table for two columns of facts. Blank values.

### Stat and metric tile

**Use for / not for.** One to a few figures that answer a question the person asked of this page. Not as a decorative row of big numbers ([components.md §6](../components.md)).
**Anatomy.** Label, the value with its unit, a delta with direction and the period it compares with, optional sparkline, optional link to the detail.
**Sizes and spacing.** One dominant figure, label above or below at a small size, delta at the label's size. The figure uses tabular numerals.
**States.** Loading (skeleton the size of the figure), stale (time of the data), no data (a dash and why), error.
**Behaviour.** A number alone has no meaning: add the comparison (against last week, target, or the same month last year) and say which. The delta shows sign and percentage or absolute change, with an arrow and text, and uses colour for good or bad only where direction maps to good or bad (costs falling is good). A sparkline is a trend without axes, 7 to 30 points, the last point marked ([dataviz.md §9](../dataviz.md)). Values update calmly ([feedback.md §10](../feedback.md)).
**Keyboard and semantics.** A `<dl>` or a group with a heading; the delta's text reads "up 12 percent from last week" for screen readers, not an arrow glyph.
**Details that finish it.** Compact notation (1.2M) only with the full value reachable; the unit stays small beside the figure; the period is always stated ([internationalization.md](../internationalization.md)).
**Common mistakes.** A green arrow on a number that is bad. A percentage with no base. Four tiles of equal weight.

### Timeline and activity feed

**Use for / not for.** Events in time order: history, audit trail, progress through stages. Not for a list people filter by attribute (a table).
**Anatomy.** A time marker, a node, the event (actor, verb, object), optional detail that expands, grouped by day.
**Sizes and spacing.** Node 8 to 12 px on a 1 to 2 px rail (convention); group headers by day ("Today", "Yesterday", then dates).
**States.** Past, current, future (progress timelines), expanded, new since last visit, loading older.
**Behaviour.** Newest first for a feed, oldest first for a process. Relative times ("5 min ago") for the first day, absolute after, with the exact time on focus and hover and in a `<time datetime>`. New items arriving while someone reads do not shift the content: show "3 new" and let them pull ([feedback.md §10](../feedback.md)). Collapse noisy repeats ("12 comments").
**Keyboard and semantics.** `<ol>` (the order has meaning), `<time datetime="2026-12-03T09:30">`. The rail and nodes are decoration. Status is in text.
**Details that finish it.** Say who did it, including "System". Link the object. Load older events on a button as well as on scroll (section 7).
**Common mistakes.** A rail made of colour only for state. Timestamps in the viewer's wrong zone. Infinite scroll with a footer nobody can reach.

## 5. Hierarchy, time and workflow

### Tree view

**Use for / not for.** Nested data of unknown depth: files, folders, an organisation, a permission set. Not for two levels (an accordion or grouped list) and not for site navigation ([navigation.md](navigation.md)).
**Anatomy.** Rows with an indent per level, a disclosure chevron on branches, an icon, a label, optional checkbox and trailing meta.
**Sizes and spacing.** Indent 16 to 24 px per level (convention); row height as a dense list; chevron target at least 24 px (WCAG 2.2, SC 2.5.8).
**States.** Collapsed, expanded, selected, focused, loading children, disabled, partially checked (a parent whose children are mixed).
**Behaviour.** Expand state persists across reloads. Children load on first expand with a row-level skeleton. A checkbox tree: checking a parent checks all descendants, and a mixed state shows on the parent.
**Keyboard and semantics.** APG tree view: `role="tree"`, `role="treeitem"`, `role="group"` around children, `aria-expanded` on branches, `aria-level`, `aria-setsize`, `aria-posinset` where children are lazy. One tab stop; Up and Down move between visible items; Right expands or moves to the first child; Left collapses or moves to the parent; Home and End; typing a letter jumps; Enter activates (APG). The full key list is in [navigation.md](navigation.md), Tree navigation.
**Details that finish it.** Drag to move needs a menu alternative (WCAG 2.2, SC 2.5.7). A filter that keeps the path to matches visible.
**Common mistakes.** Chevron and label as one target with different meanings. A tree for a flat list. Losing expand state on refetch.

### Calendar and schedule views

**Use for / not for.** Things with dates and durations where the pattern across time matters. Not for a single date choice (a date picker, [selection.md](selection.md)).
**Anatomy.** A toolbar (today, previous, next, range title, view switch), a grid of time, events as blocks, an agenda alternative.
**Sizes and spacing.** Month cells at least 44 px tall on touch (convention). Day and week views give 48 to 64 px per hour so a 30-minute event is readable (estimate).
**States.** Today, selected, other-month, has events, busy, all-day, conflicting, loading.
**Behaviour.** Month for overview, week for planning, agenda (a list grouped by day) for phones, where a grid of tiny cells fails. Overlapping events share width side by side; when more than fit, "+3 more" opens the day. Show the current time as a line. Time zones: show the event in the viewer's zone with the source zone on request. Drag to move or resize needs a form alternative (WCAG 2.2, SC 2.5.7).
**Keyboard and semantics.** A month grid is a grid pattern: arrows move by day, Page Up and Page Down by month, Home and End by week (APG date picker dialog's model). Each event is a button with a full name ("Review, Tuesday 14:00 to 15:00"). Week start follows the locale ([internationalization.md](../internationalization.md)).
**Details that finish it.** Colour per calendar plus a text or icon cue ([color.md §10](../color.md)). A "Today" button always present.
**Common mistakes.** A month grid on a phone with events as dots only. Events as colour blocks with no text. Assuming Monday or Sunday.

### Kanban board

**Use for / not for.** Items that move through a few named stages. Not for sorting by many attributes (a table) nor for hundreds of items per stage.
**Anatomy.** Columns (stage name, count, optional limit), cards, an add control, optional swimlanes.
**Sizes and spacing.** Columns 272 to 320 px wide, scroll sideways as a set on narrow screens (estimate). Cards are compact: title, assignee, one or two tags.
**States.** Card: rest, hover, focus, dragging (lifted with a placeholder left behind), grabbed by keyboard, dropped, blocked. Column: normal, over limit, drop target.
**Behaviour.** Drag with a pointer moves 1:1 and drops with a short spring ([gestures.md](../gestures.md)); the destination column highlights and a gap opens where the card will land. Every drag has a non-drag path: WCAG 2.2, SC 2.5.7 (Dragging Movements, Level AA) requires a single-pointer alternative, so give each card a "Move to" menu or a status field. Auto-scroll the board near the edges while dragging.
**Keyboard and semantics.** The card is a button or link; a menu button (or `M` shortcut, switchable) opens "Move to column" and "Move up or down". A pickup, arrow and drop model (Space to lift, arrows to move, Space to drop, Escape to cancel) is the common keyboard drag pattern (convention); announce each step ("Moved to In review, position 2 of 5") in a `role="status"` region ([feedback.md §8](feedback.md)).
**Details that finish it.** Persist the order optimistically and roll back visibly. A column count and limit. Collapse empty columns on phones.
**Common mistakes.** Drag as the only way. Cards that jump columns on a failed save. Colour alone for priority.

## 6. Finding within a collection

### Filter bar and faceted search

**Use for / not for.** Narrowing a large collection by attributes. Not for a short list (a search field or nothing).
**Anatomy.** A filter control per facet (a chip with a menu, a checkbox group, a range), a search field, a "Filters" button on phones that opens a sheet, a clear-all.
**Sizes and spacing.** Chips 32 px tall with a 44 px hit area on touch (convention). Facet panels list the most used values first and show counts beside each value.
**States.** Facet: untouched, applied, unavailable (a count of zero; disabled but visible), loading.
**Behaviour.**
- Show which filters are applied, with the means to remove each one and all of them, above the results. Baymard reports that an overview of applied filters speeds orientation and removal, and that 28% of the sites in its benchmarks show none (Baymard, read December 2026: evidence B, commercial testing and benchmarking).
- Keep the Filter and Sort entry visible while scrolling results on a phone, because people adjust filters mid-scroll; on a phone use a separate filter view with a sticky "Show N results" button (Baymard, reported).
- Allow several values within one facet (OR) and combine facets with AND (convention); say so with the count.
- Apply immediately on desktop and update the count, but batch on a phone sheet with one Apply, so each tap does not reload the list (convention).
- Prefer facets that match how people describe the items; hide a facet with one value.
**Keyboard and semantics.** Native controls: a group of checkboxes in a `<fieldset>`, `<input type="range">` pairs for ranges. A facet header that collapses is a disclosure button with `aria-expanded`. Announce the new result count in `role="status"` ([feedback.md §8](feedback.md)). Wrap the bar in a `<form role="search">` or `<search>` (convention).
**Details that finish it.** Put filters in the URL so results can be shared and Back works. Keep focus where it was after applying.
**Common mistakes.** Filters that reset on Back. A result list that reloads and scrolls to the top on each tap. A filter that returns zero results without saying which one to relax.

### Sort controls

**Use for / not for.** Changing the order of a list. Not for a one-column table (use its header).
**Anatomy.** A labelled select or menu button showing the current order ("Sort by: Newest"), and for a table the header controls.
**Sizes and spacing.** As a button; the current choice is visible without opening.
**States.** Default order, user-set order, direction.
**Behaviour.** The default order is the most useful, not alphabetical by habit. Name the direction in words ("Price: low to high"), not an arrow. The choice persists per list and shows in the URL.
**Keyboard and semantics.** A native `<select>` for up to about 8 options, a menu button after that ([selection.md](selection.md)). For tables use `aria-sort` on the header (section 2).
**Details that finish it.** Announce the change ("Sorted by price, low to high") in `role="status"`. Keep the previous scroll position at the top of the results.
**Common mistakes.** An arrow icon alone. "Relevance" with no sense of what it means. A sort that resets filters.

### Result count and applied-filter chips

**Use for / not for.** Telling people how big the set is and what is in effect. Always with filtered or searched lists.
**Anatomy.** A count ("124 results" or "1 to 24 of 124"), chips for each applied filter with a remove control, a "Clear all" link.
**Sizes and spacing.** Chips as in the filter bar; the remove control has its own 24 px or larger target (WCAG 2.2, SC 2.5.8).
**States.** Loading count (keep the old one dimmed), exact, approximate ("about 10,000"), zero.
**Behaviour.** The count updates with the results, not before. Zero results says which filters are active and offers to remove the most restrictive ([feedback.md §6](feedback.md)). Chips wrap, they do not scroll sideways, and read "Brand: Acme" rather than "Acme" alone.
**Keyboard and semantics.** The count is in the heading or a `role="status"` region. A chip's remove button is named "Remove filter: Brand Acme". After removal, focus moves to the next chip or to the clear-all control, never to the page top.
**Details that finish it.** Numbers use locale separators ([internationalization.md](../internationalization.md)). An approximate total is marked as such.
**Common mistakes.** Chips with no label for the facet. A count that flickers while typing. Removing a chip and losing focus.

## 7. Long collections

### Virtualised and infinite lists

**Use for / not for.** Thousands of rows where rendering all of them makes the page slow. Not for fewer than a few hundred simple rows, which a browser handles natively; `content-visibility: auto` with `contain-intrinsic-size` skips off-screen rendering with no library and keeps find-in-page: Baseline newly available since September 2025 (Chrome 85, Firefox 125, Safari 26; Safari 18 to 25 had it without find-in-page). An older browser renders every row.
**Anatomy.** A scroll container, a window of rendered rows with spacers for the rest, a loading row at the end or a "Load more" button, a count.
**Sizes and spacing.** Rows of a known height make windowing simple; variable heights need measurement and cached sizes (convention). Render a few rows beyond the viewport as overscan.
**States.** Initial loading, loading more, end of list, error mid-list with retry.
**Behaviour.** Compare the options by what the person is doing.

| Pattern | Good for | Costs |
| --- | --- | --- |
| Pagination | Looking for a place, sharing positions, reaching the footer | A step per page; fine for tasks, poor for browsing |
| "Load more" button | Browsing with a footer that stays reachable | One extra click; keeps position and focus |
| Infinite scroll | Feeds scanned without a goal | Loses the footer, the sense of position and Back state unless restored |
| Virtualisation | Very large sets in one scroll | Breaks find-in-page and breaks assistive technology's sense of total unless `aria-rowcount` and `aria-setsize` are set |

Restore **scroll position** on Back: keep the list state, the page loaded and the offset in the history entry or a store, and rebuild before painting (convention); a list that returns to the top is the commonest complaint. **Find-in-page** searches only what is in the DOM, so a virtualised list hides rows from it: offer a search field in the list, or use `content-visibility: auto` instead of removing rows. For **accessibility**, set the total count, give each row its index (`aria-setsize`, `aria-posinset`, or `aria-rowindex` in a table), keep the focused row mounted, and announce "Loaded 25 more" in `role="status"`. Infinite scroll needs another route to what sits below it, such as a "Load more" button and a skip link to the footer (convention).
**Keyboard and semantics.** A list is `role="list"` or `<ul>`; a loading row has `aria-busy` on the container while it loads. Keep Tab order identical to visual order.
**Details that finish it.** Show the count ("Showing 1 to 50 of 12,400"). Place the "back to top" control away from the primary action. Prefetch the next page before the end.
**Common mistakes.** Infinite scroll in front of a footer. Virtualised rows that lose focus on scroll. A scroll position lost on Back.

### Comparison table

**Use for / not for.** Choosing between a few items by their attributes (plans, products). Not for more than about five to seven items, where a filter works better (convention).
**Anatomy.** Items as columns, attributes as rows grouped by theme, the item header (image, name, price, action) sticky, optional "show differences only".
**Sizes and spacing.** Columns of equal width, 160 to 240 px (estimate); the attribute column is pinned.
**States.** Same, different (highlighted), unavailable, loading.
**Behaviour.** A "differences only" switch removes identical rows. Values are short and the same type per row. Use words or a mark plus a word ("Included"), not a tick alone. On a phone, show two items at a time with a selector, because horizontal scroll across five columns loses the row label.
**Keyboard and semantics.** A real `<table>` with `scope="col"` on items and `scope="row"` on attributes. Differences are marked in text, not colour alone.
**Details that finish it.** The primary action sits in each item's sticky header so it stays in reach. Highlight the recommended plan once, if there is a reason.
**Common mistakes.** Ticks and crosses with no text. Twelve columns. A recommended badge on every column.

**Sources.** Carbon Design System data table usage and style (read December 2026); WAI-ARIA Authoring Practices, grid and tree view patterns (read December 2026); Baymard Institute, applied filters (read December 2026) and product-list research through its free articles; MDN browser-compat-data 8.1.11 and web-features data for support claims (read 3 December 2026); WCAG 2.2 (SC 2.5.1, 2.5.7, 2.5.8); GOV.UK summary list (from memory, not re-read).

## 8. Checks

- [ ] A data table is a real `<table>` with a caption, `scope` on headers and `aria-sort` on the sorted column
- [ ] Numbers are right-aligned in tabular figures with one precision per column; headers share their column's alignment
- [ ] The header row stays visible on scroll and pinned parts have an opaque background
- [ ] No row action appears only on hover; each has a 24 px or larger target
- [ ] Selecting rows shows a count and the available bulk actions, and a destructive bulk action can be undone
- [ ] On a 375 px screen the table scrolls inside a named, focusable wrapper or reshapes by one of the listed strategies
- [ ] A card has one primary link on its title with a stretched target, and no nested interactive element overlaps it
- [ ] Every drag in a board, tree or calendar has a menu or form alternative that works by keyboard (WCAG 2.2, SC 2.5.7)
- [ ] Each stat tile states its unit, its comparison and its period, and the delta is written in words for assistive technology
- [ ] Applied filters appear as removable chips above the results with a count, and a zero-result view names the filters in effect
- [ ] Filters, sort and page are in the URL, and Back restores the list and scroll position
- [ ] A virtualised or infinite list exposes the total count and row positions, keeps the focused row mounted and has a route to the footer
- [ ] Time shows in the viewer's zone with `<time datetime>`, and the week starts per locale
