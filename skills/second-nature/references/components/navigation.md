# Navigation: bars, tabs, trails and wayfinding

*The full specification for every component that moves people between places: anatomy, sizes, states, behaviour, keyboard, semantics and the details that finish it.*

[components.md §4](../components.md) chooses the pattern; this file builds it. Drawers, menus and sheets as surfaces are in [overlays.md](overlays.md), the menu button and command palette in [actions.md](actions.md), the search field itself in [forms.md](forms.md), accordions in [disclosure.md](../disclosure.md) and the order of screens in [flows.md §6](../flows.md). Not covered: information architecture and labelling ([navigation.md](../navigation.md) one level up) and tables ([data.md](data.md)).

## Contents

1. How to read an entry
2. Rules and sizes every navigation component shares
3. Global navigation
4. Local navigation
5. Sequence and history
6. Finding and bypassing
7. Checks

## 1. How to read an entry

Every entry has the same eight parts in the same order: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**. An entry about a practice keeps the parts that apply.

- **Sizes** are web px unless marked dp or pt. A size this library did not read in a published system is marked `(convention)`; `(estimate)` is this library's working number.
- **The native element comes first.** A pattern from the W3C ARIA Authoring Practices Guide (APG) is given only for what HTML cannot express.
- **Evidence is graded** where a rule rests on a study: **A** measured and replicated, **B** measured but narrow, **C** a maxim from practice.
- **Browser support** is as of December 2026 (web-features data) and comes with a fallback.

## 2. Rules and sizes every navigation component shares

- **Navigation is links.** A `<nav>` holding a list of `<a href>`, so modifier-click, copy link and the status bar all work ([actions.md](actions.md), Link). The APG's own site-navigation example uses disclosure buttons and links, not `role="menu"`, because a menu promises key handling that site navigation does not need.
- **Mark where the person is** with `aria-current="page"` on the link (APG), and show it with more than colour: weight, an indicator bar or a filled icon (WCAG 2.2, SC 1.4.1).
- **Label each `<nav>`** when a page has more than one, and leave the role out of the label: "Site", not "Site navigation", which is read as "Site navigation navigation" (APG).
- **Same order on every page** (WCAG 2.2, SC 3.2.3), and more than one route to any page: navigation plus search or a sitemap (SC 2.4.5).
- **Position survives.** The open tab, page number, filters and scroll place live in the URL or in history state, so Back, reload and a shared link restore them ([components.md §4](../components.md)).
- **Sticky bars hide things.** Set `scroll-padding-block-start` on the scroller to the bar's height, so a focused element or an anchor target never sits underneath (WCAG 2.2, SC 2.4.11).
- **No motion on the path.** Navigation is used many times a day: colour or opacity only, 120 ms at most ([motion.md §2](../motion.md)). For continuity between views use View Transitions. Same-document transitions are Baseline newly available since October 2025 (Chrome 111, Safari 18, Firefox 144). Cross-document `@view-transition { navigation: auto }` is in Chrome 126 and Safari 18.2 and not in Firefox 161 (it is listed for 162, in beta in December 2026), where the page simply loads.

| Part | Size | Status |
| --- | --- | --- |
| Any navigation target | 44 × 44 pt touch, 48 dp Android, never under 24 × 24 CSS px | Apple HIG, Android and WCAG 2.2 SC 2.5.8, as anchored in [actions.md §2](actions.md) |
| Top bar height | 48 to 64 px | (convention) |
| Sidebar width | 240 to 280 px; rail 56 to 80 px | (convention) |
| Sidebar and tree rows | 28 to 36 px for a pointer; 44 to 48 px for touch | (convention) |
| Bottom tab bar | 3 to 5 items; 49 to 80 px tall plus the bottom safe area | Count from [components.md §4](../components.md); height (convention) |
| Tab height | 40 to 48 px; indicator 2 to 3 px | (convention) |

## 3. Global navigation

### Top navigation bar

**Use for / not for.** A few flat sections on a site or product, with search and account controls. Not when the destinations outgrow the width (use a sidebar), and not as the main navigation on a phone (use a bottom tab bar).
**Anatomy.** Skip link, then a `<header>` holding the home link, primary links, search, and utilities at the trailing end. Dropdown panels for sections with children.
**Sizes and spacing.** Section 2. Links are padded to the full bar height so the target is the bar, not the word.
**States.** Link: rest, hover, focus-visible, pressed, current. Bar: at the top, scrolled (gains a hairline or a material), and optionally tucked away.
**Behaviour.** Make it sticky only when people need navigation mid-page, and keep it slim: a sticky bar spends height on every screenful. A bar that tucks away on scroll down and returns on scroll up ([platforms/web.md §7](../platforms/web.md)) should wait for a deliberate upward scroll of 30 px or so, not one pixel (estimate). Dropdowns open on click, or on hover only after a delay ([components.md §4](../components.md)); the diagonal-travel problem and its fix are in [overlays.md](overlays.md), Menu. On a desktop never fold the bar into a hidden menu: in NN/g's study people used hidden navigation in 27% of cases on a desktop, against 48% for visible links (NN/g 2016, graded under Mobile menu).
**Keyboard and semantics.** `<header>` at body level is the banner landmark (APG). Inside it `<nav aria-label="Main">`, a list, links, `aria-current="page"`. A section with children is a `<button aria-expanded aria-controls>` followed by its list of links: Enter or Space toggles, Escape closes and returns focus to the button, arrow keys are optional and add to Tab, never replace it (APG disclosure navigation).
**Details that finish it.** The hairline under the bar appears only once content has scrolled beneath it: a scroll-driven animation (Baseline newly available since October 2026: Chrome 115, Safari 26, Firefox 159) or an `IntersectionObserver` on a sentinel as the fallback. A parent section stays marked while a child page is open. The logo links home.
**Common mistakes.** A dropdown that closes when the pointer cuts the corner. Two rows of navigation. A sticky bar a fifth of a phone screen tall. `role="menubar"` on site links.

### Sidebar and navigation rail

**Use for / not for.** More than about five destinations, real hierarchy, or items people create themselves, on wide screens ([components.md §4](../components.md)). A rail is the same list reduced to icons with short labels for medium widths. Not for two or three destinations.
**Anatomy.** Optional workspace switcher and search at the top, grouped sections with headings, items (icon, label, count, disclosure chevron), account and settings at the foot, a collapse control.
**Sizes and spacing.** Section 2. Indent 12 to 16 px per level (convention). Counts sit at the trailing edge in tabular figures.
**States.** Item: rest, hover, focus-visible, pressed, current, expanded. Sidebar: expanded, rail, or hidden behind a drawer on narrow screens.
**Behaviour.** Remember the collapsed state and each group's open state for the person. A rail shows each label on hover and on focus ([components.md §4](../components.md)); it does not expand over the content when the pointer merely passes. The list scrolls on its own with `overscroll-behavior: contain`. On a phone the same list moves into a drawer ([overlays.md](overlays.md), Drawer and side panel). Toggling from a keyboard shortcut gets no animation; a pointer toggle may take 200 to 250 ms (estimate).
**Keyboard and semantics.** `<nav aria-label="…">` with nested lists. Groups are disclosure buttons with `aria-expanded`. When the sidebar is hidden set `inert` on it (Baseline widely available), so its links leave the tab order and the accessibility tree. Use the tree pattern in section 4 only for a true tree such as a file explorer.
**Details that finish it.** The current item is scrolled into view on load. A truncated label gets a tooltip with the full text; a label that fits gets none. The scroll position of the list survives navigation.
**Common mistakes.** An icon-only rail of unfamiliar glyphs. Collapse state lost on reload. Two nested scrollbars. Hidden links still reachable by Tab.

### Bottom tab bar

**Use for / not for.** Three to five top-level destinations on a phone, always visible, every tab labelled, never an action and never a trigger for a modal (Apple HIG, in [components.md §4](../components.md)). At wider widths the same destinations in the same order become a rail or a sidebar.
**Anatomy.** A bar pinned to the bottom edge, equal-width items of icon plus label, a selected treatment, optional badges ([feedback.md](feedback.md), Badge and counter).
**Sizes and spacing.** Section 2. Labels never below 11 pt. Pad the bar with `env(safe-area-inset-bottom)` and give the page the same bottom padding, so the last row of content clears it.
**States.** Unselected, selected (a filled icon and a colour change, so it survives greyscale), pressed, badged.
**Behaviour.** Switching is instant: no slide and no crossfade. Each tab keeps its own stack and scroll position. Pressing the selected tab again returns to that tab's root, then scrolls it to the top (convention). The bar stays visible as people go deeper and hides only for full-screen media or while the keyboard is open.
**Keyboard and semantics.** On the web this is navigation: `<nav aria-label="Main">` with links and `aria-current="page"`. It is not a `role="tablist"`, which is for panels inside one page. On native use the platform's tab bar.
**Details that finish it.** On phones people used hidden navigation in 57% of cases and partly visible navigation in 86% (NN/g 2016): the bar is the visible part. Keep it out of the way of the home indicator and of toasts.
**Common mistakes.** A centre "+" that is an action dressed as a tab. Six items. Icons without labels. A "More" tab that hides the things people came for.

### Mobile menu

**Use for / not for.** Overflow only. With four or fewer top-level links, show them; with more, hiding some is acceptable, with the main ones still visible and important content also linked from the page (NN/g 2016).
**Evidence.** B. Pernice and Budiu tested six live sites with 179 people, remotely, on phones and desktops. Hidden navigation was used in 27% of cases on desktops against 48% for visible and 50% for a mix; on phones 57% against 86% for a mix. People rated tasks 21% harder with hidden than with visible navigation, and were at least 39% slower on desktop and 15% slower on phones. One study, one vendor's panel, and the time-to-first-use difference was only marginally significant (p < 0.1).
**Anatomy.** A trigger that says "Menu" (a glyph alone is weaker), a panel, grouped links, a close button, optionally search.
**Sizes and spacing.** A 44 pt trigger; rows 44 to 48 px (convention); the panel is a drawer or full screen.
**States.** Closed, open; nested groups collapsed or expanded.
**Behaviour.** Opens from the edge its trigger sits on and leaves the same way. Up to two levels expand in place; deeper structures push a new level with a back row (convention). Closes on choosing a link, the close button, Escape, a press on the scrim and the system back gesture.
**Keyboard and semantics.** `<button aria-expanded aria-controls>` named "Menu". When the panel covers the page it is a `<dialog>` opened with `showModal()`: focus is contained, the page is inert, and focus returns to the trigger on close ([overlays.md §3](overlays.md)). When it pushes content down it is a plain disclosure.
**Details that finish it.** The current page is marked inside the menu. The scroller has `overscroll-behavior: contain`.
**Common mistakes.** A hidden menu on desktop. The only route to search. No close button. The page scrolling behind it.

### Footer

**Use for / not for.** Where people look last: contact, legal, privacy, the accessibility statement, and a second route to the main sections. Not a link farm.
**Anatomy.** Grouped link lists with headings, a utility row (language, theme), a legal line.
**Sizes and spacing.** Columns on the page grid, stacked on phones. Standalone links get 44 px targets on touch. Text at 4.5:1 or better: a faded footer fails the people who most need it.
**Behaviour.** It must be reachable, which is one more reason to avoid infinite scroll above it ([components.md §4](../components.md)).
**Keyboard and semantics.** `<footer>` at body level is the `contentinfo` landmark: one per page, top level, never inside `<main>` or an `<article>` (APG). Link groups worth jumping to are `<nav>` elements with unique labels. Help and contact links keep the same relative position on every page (WCAG 2.2, SC 3.2.6).
**Details that finish it.** A language switcher names each language in that language (convention). The year updates itself.
**Common mistakes.** Low contrast. Sixty links. No footer on app screens that still owe people legal links.

## 4. Local navigation

### Tabs

**Use for / not for.** A few parallel views of one thing, one at a time ([components.md §4](../components.md)). Not for steps, not for moving between pages (those are links with `aria-current`), and not when people must compare the views.
**Anatomy.** A tab list, tabs (label, optional icon, count or close button), a selected indicator, one panel per tab.
**Sizes and spacing.** Section 2. Reserve the width of the bold label, or mark selection with colour and the indicator instead of weight, so tabs do not shift.
**States.** Tab: rest, hover, focus-visible, pressed, selected, disabled. Panel: loading, loaded, failed.
**Behaviour.** The panel swaps on the next frame; the indicator may slide in 120 ms or less. Activate on focus when panels appear with no noticeable delay, which usually needs their content preloaded; otherwise move focus with the arrows and activate with Enter or Space, or arrowing stalls on every tab (APG). **When they overflow:** keep one row and scroll it horizontally, with a clipped tab or a fade at the edge as the cue, the selected tab scrolled into view, and optional chevron buttons for a pointer. Never wrap to a second row; past about seven tabs change the pattern (estimate). The selected tab belongs in the URL.
**Keyboard and semantics.** `role="tablist"` with a label, `role="tab"` with `aria-selected` and `aria-controls`, `role="tabpanel"` with `aria-labelledby` (APG). The list is one tab stop that lands on the active tab; the next Tab goes to the panel, which needs `tabindex="0"` when its first content is not focusable. Left and Right move and wrap, Home and End are optional, Delete closes a closable tab and moves focus to the next one. A vertical list uses Up and Down and sets `aria-orientation="vertical"`. A horizontal list leaves Up and Down alone, so the page still scrolls (APG).
**Details that finish it.** Hide inactive panels with `hidden`. `hidden="until-found"` lets find-in-page reach them: Chrome 102, Firefox 148, and Safari 26.2 with a known fault (the panel is revealed but the page does not scroll to the match), so it is not yet Baseline. Where it is missing the panel is simply hidden.
**Common mistakes.** A tab list that navigates to other pages. Tabs for a sequence. Tabs inside tabs. Automatic activation over slow panels. The selected tab lost on reload.

### Breadcrumbs

**Use for / not for.** Three or more levels of hierarchy ([components.md §4](../components.md)). They show location, not history, and they supplement the main navigation, never replace it.
**Anatomy.** A labelled `<nav>`, an ordered list of links to each ancestor, separators drawn in CSS, the current page last.
**Sizes and spacing.** One text step below body. Each link is at least 24 px tall with space between (WCAG 2.2, SC 2.5.8).
**States.** Link states; a collapsed middle; the current page.
**Behaviour.** On a narrow screen show only the parent as a back link, or the first item, an ellipsis button and the last two (convention). The ellipsis opens a menu of the hidden levels. Where a page can be reached by several routes, show its one canonical path.
**Keyboard and semantics.** `<nav aria-label="Breadcrumb">` around an `<ol>`. Show the current page as plain text, where `aria-current="page"` is optional; if it stays a link, as in the APG's own example, that link must carry the attribute (APG). Separators are pseudo-elements or `aria-hidden`, so they are not read out.
**Details that finish it.** The chevron mirrors in right-to-left layouts. Long names truncate in the middle of the trail, never at the current page.
**Common mistakes.** A trail of the pages visited. The current page linking to itself. Breadcrumbs as the only way up on a phone.

### Tree navigation

**Use for / not for.** Deep hierarchies people build or browse level by level: files, nested documentation, an organisation. For two levels a sidebar with disclosure groups is simpler and asks less of people using a screen reader.
**Anatomy.** A tree, nodes (chevron, icon, label, trailing detail), child groups, indent guides.
**Sizes and spacing.** Section 2. Indent 16 to 24 px per level (convention). The chevron has its own target of at least 24 px.
**States.** Collapsed, expanded, focused, selected, loading children. Focus and selection are different things and look different (APG).
**Behaviour.** The chevron only opens and closes; the label selects or navigates. Children load lazily with a spinner on the node. The set of open nodes is remembered.
**Keyboard and semantics.** `role="tree"` with a label, `role="treeitem"`, children in `role="group"`, `aria-expanded` on parents only (APG). One tab stop, by roving `tabindex` or `aria-activedescendant`. Right opens a closed node, then moves to its first child; Left closes an open node, then moves to the parent; Up and Down move without opening anything; Home and End jump; Enter activates; typing moves to the next match, recommended above all when there are more than seven root nodes; `*` opens every sibling (APG). When nodes are virtualised or loaded on demand, each needs `aria-level`, `aria-setsize` and `aria-posinset` (APG). Mark selection with `aria-selected` or with `aria-checked`, never both in one tree (APG).
**Details that finish it.** The whole row is the target. Indent guides appear on hover. Arrow directions mirror in right-to-left layouts.
**Common mistakes.** Every node a tab stop. A 12 px chevron. Focus styled as selection. `role="tree"` on a two-level menu.

### In-page table of contents and anchor links

**Use for / not for.** Long pages with four or more sections (estimate). Not for a page that fits two screens.
**Anatomy.** A `<nav>` titled "On this page", a list of links two levels deep at most, a marker for the section in view, and a link glyph beside each heading.
**Sizes and spacing.** A side column 200 to 260 px wide (convention), `position: sticky` below the top bar, with its own scroll when taller than the viewport.
**States.** Link states; the active section.
**Behaviour.** A jump is instant, or smooth only inside `@media (prefers-reduced-motion: no-preference)`. Give headings `scroll-margin-block-start` so they land below a sticky bar. A click adds a history entry, so Back returns to where the person was; scroll-spy updates must not (`history.replaceState`). Mark the section in view with an `IntersectionObserver`. `scroll-target-group: auto` with `:target-current` does it in CSS in Chromium 140 and later only. On a phone the list folds into a `<details>` above the content.
**Keyboard and semantics.** `<nav aria-label="On this page">` with links to heading `id`s. Mark the active link with `aria-current="location"`. A scripted jump also moves focus to the heading (`tabindex="-1"`), so the next Tab continues from there.
**Details that finish it.** Heading `id`s are stable slugs that survive edits. The link glyph shows on hover and on focus and copies the URL ([actions.md](actions.md), Copy-to-clipboard button). Very long pages add a "Back to top" link.
**Common mistakes.** Smooth scrolling that ignores reduced motion. Twenty history entries from scrolling. Headings hidden under the bar. Every heading down to the fifth level listed.

## 5. Sequence and history

### Pagination, load more and infinite scroll

| Pattern | Use for | Why |
| --- | --- | --- |
| Pagination | Finding, comparing, returning: search results, tables, anything with a known order | A page is a landmark with a URL; the footer stays reachable |
| Load more | Browsing a catalogue | The person sets the pace; what is loaded stays; the footer stays reachable |
| Infinite scroll | A feed with no goal and no end | Removes a decision, at the price of refinding, position on Back and the footer |

**Evidence.** C. The guidance in [components.md §4](../components.md) reflects qualitative testing by NN/g and Baymard, whose e-commerce work favours a Load more button for product lists. Baymard's figures are behind a paywall this library could not read in December 2026, so no number is printed here.
**Anatomy.** Pagination: Previous, page numbers with an ellipsis, Next, and optionally the range ("21 to 40 of 312") and a page-size select. Load more: a button under the list with the count remaining.
**Sizes and spacing.** Page controls come from the height scale in [actions.md §2](actions.md): never under 24 × 24 px, 44 px on touch.
**States.** Current page; Previous and Next absent at the ends; loading.
**Behaviour.** Show the first, last and current page with one or two neighbours (convention). After a page change, scroll to the top of the list and move focus to its heading; keep the list's height with skeleton rows while it loads. Load more appends, moves focus to the first new item, and writes the page into the URL so Back restores the same length and position. Infinite scroll loads from an `IntersectionObserver` on a sentinel and, after a few batches, stops and shows a Load more button so the footer can be reached (convention).
**Keyboard and semantics.** `<nav aria-label="Pagination">` with real links, `aria-current="page"`, and names such as "Page 3" and "Next page". Two identical pagination controls around one list may share a label (APG). An infinite list is `role="feed"` holding `role="article"` items with `aria-posinset` and `aria-setsize` (`-1` when the total is unknown), and `aria-busy="true"` while items are added (APG). In a feed Page Down and Page Up move between articles and Control + End moves focus past it (APG).
**Details that finish it.** Tabular figures. Announce "20 more loaded" through `role="status"` ([feedback.md](feedback.md), Live regions).
**Common mistakes.** Infinite scroll on a goal-directed list. The place lost on Back. Number targets 20 px wide. Previous and Next as bare arrows with no name.

### Stepper and progress steps

**Use for / not for.** Showing where someone is in an infrequent, multi-step task ([components.md §4](../components.md)). The flow itself is in [forms.md](forms.md), Multi-step forms, and [guidance.md §6](../guidance.md). Not for parallel sections, which are tabs.
**Anatomy.** An ordered list of steps: marker (number, or a check when complete), label, connector. On a phone it reduces to "Step 2 of 4: Payment".
**Sizes and spacing.** Markers 24 to 32 px, connectors 1 to 2 px (convention).
**States.** Upcoming, current, complete, error, optional, locked: each with an icon or word, never colour alone.
**Behaviour.** Completed steps are links back, and going back loses nothing. Later steps are not links unless the task truly allows any order. When branching changes the number of steps, name the steps and drop the count, because the indicator must never move backwards ([feedback.md §9](../feedback.md)).
**Keyboard and semantics.** `<nav aria-label="Progress">` around an `<ol>`; the current step has `aria-current="step"`; visually hidden text carries "Completed" and "Not completed". It is not a tab list. On each new step focus moves to that step's heading, and the page title names the step.
**Details that finish it.** Labels are nouns that name the content: "Delivery", "Payment". The step heading repeats the label exactly.
**Common mistakes.** Numbers without labels. Later steps that can be clicked past validation. Steps built as tabs.

### Back and up navigation

**Use for / not for.** Two different promises. **Back** follows history: where I just was. **Up** follows hierarchy: the parent of this screen.

| Control | Goes to | Where |
| --- | --- | --- |
| Browser Back, Android system back | The previous history entry; may leave the app | Web, Android |
| Back button in a navigation bar | The previous screen in the stack, named by its title | iOS, with a swipe from the leading edge ([gestures.md §10](../gestures.md)) |
| Up | The parent screen; never leaves the app | Android (convention) |
| Back link, breadcrumb | The parent page | Web |

**Behaviour.** Anything a person sees as a new place earns a history entry: a page, a full-screen overlay, a detail opened from a list. Filters, sort order and tab changes replace the current entry, so Back does not walk through every adjustment. On a phone Back closes an open sheet, drawer or lightbox before it leaves the page ([overlays.md §3](overlays.md)). Returning restores scroll position and typed input. The Navigation API gives one `navigate` event to intercept for all of this: Baseline newly available since January 2026 (Chrome 102, Safari 26.2, Firefox 147); fall back to the History API.
**Keyboard and semantics.** An "up" control is an `<a href>` to the parent. A control that calls `history.back()` is a button, and it falls back to the parent link when there is no history, as after opening a shared link.
**Details that finish it.** Name the destination where there is room: "Orders", not "Back". Keep horizontal swipes away from the leading screen edge on iOS, where the system's back gesture lives.
**Common mistakes.** An in-page arrow that disagrees with the browser's Back. A wizard that pushes five entries and traps people in it. Scroll reset on return. A redirect that makes Back bounce forward again.

## 6. Finding and bypassing

### Search as navigation

**Use for / not for.** The fastest route for anyone who knows the name of the thing. The field's states and attributes are in [forms.md](forms.md), Search field; this entry covers placement, suggestions and scope.
**Anatomy.** A visible field, a suggestion list, a scope control, and a results page that keeps the query.
**Sizes and spacing.** At most ten suggestions on a desktop and four to eight on a phone (Baymard 2022, in [forms.md](forms.md)).
**Behaviour.** **Placement:** in the top bar on wide screens, as a field and not an icon ([components.md §4](../components.md)); on a phone, at the top of a search destination. **Suggestions** mix three labelled kinds: completed queries, direct destinations ("Settings, Billing") and recent searches. **Scope:** start with the broadest (Apple HIG, in [forms.md](forms.md)), say what is being searched ("in Projects"), and offer one press to widen it. A scope that is silent is the most common reason a search "finds nothing".
**Keyboard and semantics.** Wrap the form in `<search>` (Baseline widely available). With suggestions the input is a combobox: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, and `aria-activedescendant` pointing at the highlighted option while DOM focus stays in the field. Down moves into the list, Enter accepts the highlighted option or submits what was typed, Escape closes the list and may clear the field on a second press (APG).
**Details that finish it.** Query and scope are in the URL. A no-results page names the query and offers the wider scope ([feedback.md](feedback.md), Empty state).
**Common mistakes.** An icon in place of a field on a desktop. A scoped search that does not say so. A suggestion taking Enter from the typed query. The query cleared on the results page.

### Skip link and landmarks

**Use for / not for.** Every page that repeats blocks before its main content (WCAG 2.2, SC 2.4.1).
**Anatomy.** The first focusable element is `<a href="#main">Skip to main content</a>`. The page is then divided into landmarks.
**Behaviour.** The link is visually hidden until focused, then shown at the top leading corner at full contrast. Never `display: none`, which removes it from the tab order. It targets `<main id="main" tabindex="-1">`. A single-page app does the same job on every route change: move focus to the new view's heading and update `document.title`.

| Landmark | Element | Rule (APG) |
| --- | --- | --- |
| banner | `<header>` in `<body>` | One per page, top level |
| navigation | `<nav>` | Label each when there are several |
| main | `<main>` | Exactly one, top level |
| complementary | `<aside>` | Top level; still meaningful apart from the main content |
| contentinfo | `<footer>` in `<body>` | One per page, top level |
| search | `<search>` | Use in place of `form` for search |
| region | `<section>` with a name | Only for content worth jumping to; it must be labelled |
| form | `<form>` with a name | A landmark only when named |

**Keyboard and semantics.** All perceivable content sits inside a landmark. A role used more than once gets unique labels. A modal dialog is not wrapped in a landmark: it already has a name and boundaries (APG).
**Details that finish it.** A long block inside the page, such as two hundred filter options, gets its own skip link.
**Common mistakes.** A skip link that never becomes visible. Several unlabelled `<nav>` elements. Every `<div>` a region.

**Sources.** W3C ARIA Authoring Practices Guide (tabs, tree view, breadcrumb, feed, combobox, landmark regions, disclosure navigation example); WCAG 2.2; NN/g (Pernice and Budiu 2016); web-features data through webstatus.dev, read December 2026; the sibling files for the sizes and Apple HIG points they anchor. Material 3, Fluent 2, Carbon, Polaris, Atlassian and GOV.UK navigation specifications were not read for this file, which is why its sizes are marked as convention.

## 7. Checks

- [ ] Every navigation block is a labelled `<nav>` of real links, and the current one carries `aria-current`
- [ ] The current location is visible without colour: weight, an indicator or a filled icon
- [ ] On a desktop width the top-level destinations are visible, not behind a menu button
- [ ] A phone layout with four or fewer destinations shows them all; a hidden menu holds overflow only
- [ ] Every navigation target measures at least 24 × 24 CSS px, and 44 pt in touch layouts
- [ ] The tab list is one tab stop; arrows move between tabs; the panel is reachable with the next Tab
- [ ] Overflowing tabs scroll in one row with a visible cue; nothing wraps to a second row
- [ ] Breadcrumbs sit in `<nav aria-label="Breadcrumb">` with an ordered list and unspoken separators
- [ ] After Back, the list shows the same page, length and scroll position as before
- [ ] An anchor jump lands the heading below any sticky bar, and scrolling adds no history entries
- [ ] The first Tab on every page reveals a skip link that moves focus into `<main>`
- [ ] There is exactly one `<main>`, one banner and one `contentinfo`, and repeated landmark roles have unique labels
- [ ] A hidden sidebar or closed menu cannot be reached with Tab
