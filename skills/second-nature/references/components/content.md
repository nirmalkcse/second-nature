# Content components: text, media and small parts

*How to build the components that carry content rather than controls: prose, code, disclosure, tags, avatars, images, carousels, media players, messages and print.*

[typography.md](../typography.md) sets the type scale and measure, [imagery.md](../imagery.md) chooses and treats pictures, [disclosure.md](../disclosure.md) decides what to hide, and [ai-interfaces.md](../ai-interfaces.md) covers conversational products. This file builds the parts: markup, sizes, states, keyboard and the details that finish each. Collections are in [data.md](data.md), buttons and links in [actions.md](actions.md), form fields in [forms.md](forms.md), loading and empty states in [feedback.md](feedback.md). Not covered: page layouts ([layout.md](../layout.md)) and charts ([dataviz.md](../dataviz.md)).

## Contents

1. How to read an entry
2. Text
3. Disclosure and labels
4. Images and galleries
5. Audio, video and maps
6. Conversation and rich text
7. Marks and print
8. Checks

## 1. How to read an entry

Component entries have eight parts in a fixed order: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**. Small parts keep only the ones that apply.

- **Sizes** are web px unless marked; `(convention)` is common practice with no canonical source and `(estimate)` is this library's working number.
- **Evidence** is graded: **A** measured and replicated, **B** measured but narrow or industry-run, **C** a maxim from practice, **D** folklore.
- **Support** claims are as of December 2026 and come with a fallback.
- **Native element first:** `<h1>` to `<h6>`, `<ul>`, `<blockquote>`, `<details>`, `<figure>`, `<video>`, `<kbd>`, `<hr>`. Reach for ARIA only where HTML has no element.

## 2. Text

### Headings and prose block

**Use for / not for.** Running text with headings: articles, documentation, descriptions. Not for interface labels, which are short and set by the component.
**Anatomy.** One `<h1>`, nested headings without skipped levels, paragraphs, lists, quotes, figures, tables, code.
**Sizes and spacing.** Measure 45 to 75 characters (`max-width: 30em`; not `65ch`, which runs to 73 to 91); body leading about 1.5 and heading leading 1.1 to 1.25; space above a heading larger than below it, so it binds to what follows ([layout.md §2](../layout.md); scale in [typography.md](../typography.md)).
**States.** Rest, link states, selected text, print.
**Behaviour.** Headings state the content of their section, so a person scanning only the headings gets the outline. Paragraphs run three to five lines on a phone before a break (convention). `text-wrap: balance` on headings is Baseline widely available; `text-wrap: pretty` on paragraphs avoids a one-word last line in Chrome 117 and Safari 26, not Firefox, where it is ignored with no harm (December 2026).
**Keyboard and semantics.** Heading levels follow structure, not size; style a level with a class. Give an anchor `id` to each heading people may link to, with a visible link on focus. A heading is never a bold paragraph.
**Details that finish it.** `scroll-margin-top` equal to a sticky header's height so anchored headings are not covered. `hyphens: auto`, with a correct `lang`, only in narrow or justified columns ([type/setting.md §2](../type/setting.md)). For long reading start from `assets/prose.css`. Links in prose are underlined and distinct from text by more than colour (WCAG 2.2, SC 1.4.1).
**Common mistakes.** A page with three `<h1>`s or none. A skipped level for size. Full-width paragraphs at 1,400 px.

### Lists

**Use for / not for.** Items of one kind. `<ul>` when order does not matter, `<ol>` when it does or when items are referred to by number. Not for a sentence broken into lines.
**Anatomy.** Marker, item text, optional nested list.
**Sizes and spacing.** Item gap 4 to 8 px, more when items are multi-line; marker hangs outside the text so wrapped lines align (`list-style-position: outside`).
**States.** Rest.
**Behaviour.** Parallel wording within a list. Three to seven items before grouping with headings (convention). Nest at most two levels.
**Keyboard and semantics.** Safari's VoiceOver drops list semantics when `list-style: none` is set on `<ul>`; add `role="list"` to a styled-away list that should still announce as one (widely reported; verify in your release).
**Details that finish it.** Custom markers with `::marker` keep the text colour correct. Numbers use tabular figures when the list is long enough for the width of "1." and "10." to differ. A number that hangs outside the text needs no full stop: position sets it apart (Bringhurst §4.4.2).
**Common mistakes.** Bullets for a single item. A `<br>` list. A list of links with no visible separation on touch.

### Blockquote and pull quote

**Use for / not for.** A **blockquote** quotes another source inside prose. A **pull quote** repeats a line from the same article as a visual break. Not for emphasis of your own claim.
**Anatomy.** `<blockquote>` with a `cite` URL, text, then attribution in `<footer>` or a `<figcaption>` wrapped in `<figure>`.
**Sizes and spacing.** A blockquote is the body size or one step smaller, with half a line to a line of space around it and one device to set it off: an inset, or a smaller size, or italic, or a thin rule (Bringhurst §2.3.3); a pull quote is two or three steps larger and sits between sections.
**States.** Rest.
**Behaviour.** Attribute every quote. Quote marks are typographic (“ ”). A set-off quotation needs none, unless it is speech.
**Keyboard and semantics.** A pull quote duplicates text already on the page, so hide it from assistive technology with `aria-hidden="true"` to avoid reading it twice; a blockquote is kept.
**Details that finish it.** `hanging-punctuation` where supported: Safari only as of December 2026; elsewhere a negative `text-indent` of about 0.42em on the first line does it (tune it to the face).
**Common mistakes.** A pull quote nobody wrote in the text. A decorative giant quote mark in the brand colour on every quote.

### Code block and inline code

**Use for / not for.** Source, commands, output, identifiers. Not for emphasis.
**Anatomy.** `<pre><code>` with a language label, optional file name, line numbers, a copy button; inline `<code>`.
**Sizes and spacing.** Monospace at 0.85 to 0.95 of the body size so x-heights match (convention); line height 1.5; padding 12 to 16 px; a distinct but quiet surface tone.
**States.** Rest, copied, wrapped, focused (the scroll container).
**Behaviour.** **Copy button:** top corner, a label and an icon, and after pressing it shows "Copied" for about 1.5 s with `role="status"` (estimate; the full behaviour is in [actions.md](actions.md), Copy-to-clipboard button). Copy returns the code without line numbers or prompt characters. **Wrapping:** commands wrap (`white-space: pre-wrap`); source scrolls sideways, because wrapping breaks indentation; offer a wrap toggle on long blocks. **Syntax colours:** each token colour meets 4.5:1 on the block's background (WCAG 2.2, SC 1.4.3), both light and dark, and no meaning rests on colour alone; five or six hues at most, with comments dimmer but still 4.5:1 ([color.md §7](../color.md)).
**Keyboard and semantics.** A scrollable `<pre>` needs `tabindex="0"` and a name so keyboard users can scroll it (the `scrollable-region-focusable` rule in axe). The copy control is a `<button>`.
**Details that finish it.** `font-variant-ligatures: none` for code unless ligatures are wanted; `tab-size: 2` or `4`; `user-select: all` on a one-line command; highlight on the server so there is no flash.
**Common mistakes.** Syntax themes that fail contrast in light mode. Line numbers included in the copied text. A copy button with no feedback.

### Keyboard key

**Use for / not for.** Showing a key or shortcut people press. Not for any clickable label.
**Anatomy.** `<kbd>` per key, joined by "+" or a thin space; modifiers by name.
**Sizes and spacing.** 0.85 em text, a 1 px border and a bottom edge that hints at a key, 4 to 6 px horizontal padding, a minimum width so single characters look like keys.
**States.** Rest only; it is not interactive.
**Behaviour.** Show the platform's modifier: Command and Option on Apple platforms, Ctrl and Alt elsewhere, detected from `navigator.userAgentData` or the user agent (convention). Use symbols only where the platform's own menus do.
**Keyboard and semantics.** `<kbd>` inside `<kbd>` for a combination is valid HTML; otherwise one per key with the "+" as text. Name the shortcut in `aria-keyshortcuts` on the control that owns it.
**Details that finish it.** A shortcut hint in a menu is right-aligned and quieter than the label. Switchable single-key shortcuts (WCAG 2.2, SC 2.1.4).
**Common mistakes.** Showing Ctrl to Mac users. Letters in a key style that look like buttons and are not.

## 3. Disclosure and labels

### Accordion and disclosure

**Use for / not for.** Secondary content that most people do not need on first look: FAQ answers, settings groups, long specifications. Not for content most people need, and not for steps that must be followed in order ([disclosure.md](../disclosure.md) decides what to hide).
**Anatomy.** A heading containing a button (the trigger), a chevron, a panel.
**Sizes and spacing.** Trigger row at least 44 px tall on touch with the whole row as the target; panel padding as the container's; chevron 16 to 20 px.
**States.** Collapsed, expanded, hover, focus, pressed, disabled (rare).
**Behaviour.** Use `<details>` and `<summary>` first. The `name` attribute groups `<details>` elements so only one is open at once, with no script: Baseline newly available since September 2024 (Chrome 120, Safari 17.2, Firefox 130); an older browser shows plain independent disclosures. Allow several open unless the panels compete. Animate height with `::details-content` (Baseline newly available since September 2025: Chrome 131, Safari 18.4, Firefox 143) and `interpolate-size: allow-keywords` (Chromium 129 and later only, December 2026), else let it open at once ([platforms/web.md §6](../platforms/web.md)).

```html
<!-- untested -->
<details name="faq"><summary>How do refunds work?</summary><p>…</p></details>
<details name="faq"><summary>When do I get my invoice?</summary><p>…</p></details>
```

**Keyboard and semantics.** `<summary>` is focusable, toggles on Enter and Space and exposes expanded state natively. A custom accordion follows the ARIA accordion pattern: a `<button aria-expanded aria-controls>` inside a heading, with arrow, Home and End movement optional. **Find-in-page:** content hidden with `hidden="until-found"` is searchable and opens when found, firing a `beforematch` event; as of December 2026 it is in Chrome 102, Firefox 148 and Safari 26.2, where it reveals the content but does not scroll to the match correctly, so it is not yet Baseline (MDN data). Other browsers keep the content hidden, so it must also be reachable by opening the panel. Find-in-page opens a closed `<details>` in the same versions (Chrome from 97).
**Details that finish it.** The chevron rotates 90 or 180 degrees in 150 ms and is hidden from assistive technology. A summary that names the answer, not "Click here". Deep links open the matching panel.
**Common mistakes.** Hiding the delivery price in an accordion on a product page. A trigger that is a `<div>`. Only the chevron clickable.

### Tag

**Use for / not for.** A non-interactive label that categorises: status, topic, type. Not for an applied filter or a choice (a chip, [selection.md](selection.md)), and not for a count (a badge, [feedback.md](feedback.md)).
**Anatomy.** A short label, optional leading dot or icon, a quiet surface.
**Sizes and spacing.** 20 to 24 px tall, 6 to 8 px horizontal padding, text at 12 to 13 px (convention); text still meets 4.5:1 on its tint.
**States.** Rest only. If it can be removed or selected it is a chip.
**Behaviour.** One or two words, sentence case. Colour for status only where it carries meaning, with the word as the meaning. A list of tags wraps with a consistent gap; show the first few and "+3" when many.
**Keyboard and semantics.** Inline text in a `<span>`; if it links to a topic page it is a link, with the link's target size.
**Details that finish it.** A status dot has a text label. Tag colours come from the token set, not per tag.
**Common mistakes.** A tag that looks like a button. Twelve colours for twelve tags. Pale text on a pale tint.

### Avatar and avatar group

**Use for / not for.** Showing who. Not for decoration where there is no person.
**Anatomy.** A circle or rounded square with an image, else initials, else a generic glyph; optional presence dot; a group overlaps avatars and ends with "+N".
**Sizes and spacing.** 24, 32, 40 and 48 px steps (convention); initials at about 40% of the diameter; overlap about a quarter of the diameter with a 2 px ring in the surface colour.
**States.** Image, fallback (initials), loading (a tone), offline or away (dot with text alternative).
**Behaviour.** Initials colour is derived from the person's id so it is stable, and the text on it meets 4.5:1. A group shows three to five and the count of the rest, and opens the full list on press.
**Keyboard and semantics.** `alt` is the name when the avatar is the only identification and `alt=""` when the name is beside it. A "+3" is a button named "Show 3 more people".
**Details that finish it.** `width` and `height` set so nothing shifts; a face crop with `object-fit: cover` and `object-position` toward the top; presence dots not by colour alone.
**Common mistakes.** Initials in white on a yellow tile. An avatar with `alt="avatar"`. A face cropped at the forehead.

## 4. Images and galleries

### Image and figure

**Use for / not for.** A picture that carries information or meaning. Not for decorative filler ([imagery.md](../imagery.md) chooses).
**Anatomy.** `<figure>`, `<img>` or `<picture>`, `<figcaption>`.
**Sizes and spacing.** Fix the aspect ratio (`aspect-ratio` or `width` and `height` attributes) so the page does not shift as it loads; caption in a smaller, quieter style at least 4.5:1, spaced 8 to 12 px below.
**States.** Loading (a solid tone or low-quality placeholder in the final shape), loaded, failed (alt text and a retry), zoomed.
**Behaviour.** **Captions** say what the picture shows and why it is there, not a repeat of the alt text. **Zoom** opens the image larger in an overlay on press, with Escape and a close button ([overlays.md](overlays.md)); pinch zoom on the page itself must still work (WCAG 2.2, SC 1.4.4 asks for text resize; never disable viewport zoom). Use `loading="lazy"` below the fold and never on the first screen's main image, which wants `fetchpriority="high"` (convention).
**Keyboard and semantics.** `alt` describes the function or content; `alt=""` for decoration (WCAG 2.2, SC 1.1.1). A complex image gets a long description nearby. `<figcaption>` names the figure.
**Details that finish it.** `object-fit: cover` for avatars and cards, `contain` for product shots and charts. Serve modern formats with `<picture>` and a fallback; `sizes` matches the layout.
**Common mistakes.** Text in an image. Alt text "image of". Missing dimensions that shift layout.

### Gallery and carousel

**Use for / not for.** A set of pictures or cards shown a few at a time in limited space. Not for the primary message of a page, nor for content people must see.
**Anatomy.** A scroll track, items, previous and next buttons, position indicators, and for a gallery a thumbnail strip or lightbox.
**Sizes and spacing.** Items sized so the next one peeks (a 10 to 15% sliver) to show it scrolls; controls 44 px on touch; indicators with a 24 px or larger hit area.
**States.** Item at rest, current, previous or next disabled at the ends, paused, loading.
**Behaviour.**
- **Evidence against auto-rotation.** NN/g's often-cited case is one participant in one UK study who could not find an offer set in 98-point type in a homepage carousel, because the panel rotated away and looked like an advertisement, which people ignore (Nielsen 2013: evidence C, an observation and not a measurement). Baymard's homepage-carousel research is more conditional: rotation only with a pause on hover and a permanent stop after any interaction, and slow enough to read: 5 to 7 s for short slides, up to 10 s for text-heavy ones. It found usability problems in 46% of the homepage carousels it benchmarked (Baymard, read December 2026: evidence B, commercial testing). The safest default is no auto-advance. WCAG 2.2, SC 2.2.2 requires a way to pause, stop or hide moving content that starts automatically and lasts over five seconds.
- **When a manual carousel is right.** A row of comparable items where position is not the message: related products, a media shelf, a photo set on a phone. Make the first screen of items complete without scrolling, and give desktop a grid when space allows.
- **Build it as scroll-snap**, the browser's own scrolling, with the buttons calling `scrollBy`:

```css
/* untested */
.track { display: grid; grid-auto-flow: column; grid-auto-columns: 82%; gap: 12px;
  overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: 16px;
  overscroll-behavior-x: contain; scrollbar-width: none; }
.track > * { scroll-snap-align: start; }
@media (prefers-reduced-motion: no-preference) { .track { scroll-behavior: smooth; } }
```

```js
/* untested */
const next = (track, dir) => track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: 'smooth' });
```

- **CSS `::scroll-button()` and `::scroll-marker`.** Chrome 135 shipped `::scroll-button()` and `::scroll-marker` (the buttons and dots, with `scroll-marker-group`; Chrome for Developers, March 2025). As of December 2026 they are still Chromium only, in neither Firefox nor Safari (MDN data). Treat them as progressive enhancement: build the buttons and dots in HTML first and let the pseudo-elements replace them only inside `@supports`.
**Keyboard and semantics.** A region with `role="region"`, `aria-roledescription="carousel"` and a name (ARIA carousel pattern), each slide a group with its position ("3 of 8"); previous and next are `<button>`s with names; the track is focusable if it scrolls and nothing inside is focusable (`tabindex="0"`). Off-screen slides with focusable content are `inert` so Tab does not land on hidden controls. Snapping does not trap keyboard focus.
**Details that finish it.** Indicators as buttons only when the count is small (up to about 8); a lightbox for photo sets with arrows, Escape and swipe; a visible position ("3 / 12"); preload the next image.
**Common mistakes.** Auto-advance with no pause. Dots only, no arrows, on desktop. Slides whose controls are focusable while off-screen. Hijacking vertical scroll.

## 5. Audio, video and maps

### Video and audio player

**Use for / not for.** Time-based media people play on purpose. Not for decoration: autoplaying looped video is background media with its own rules.
**Anatomy.** A poster, a play control, a scrub bar with time, volume, captions, speed, fullscreen, and a transcript link.
**Sizes and spacing.** The play control is at least 44 px; the scrub bar's hit area is at least 24 px tall though the line is 4 px; controls auto-hide only while playing and return on focus or movement.
**States.** Idle, loading, playing, paused, buffering, ended, error, captions on or off, muted.
**Behaviour.** **Controls:** use the native `controls` unless there is a reason, because it brings keyboard, captions and platform behaviour; a custom player must reproduce all of them. **Captions:** pre-recorded video with sound has synchronised captions (WCAG 2.2, SC 1.2.2) and audio has a transcript; `<track kind="captions" srclang="en" label="English" src="…">`. **Autoplay rules (MDN, read December 2026):** browsers block audible autoplay unless the media is muted, the person has interacted with the site, the site is on an engagement allowlist, or a Permissions Policy permits it; `muted` plus `playsinline` is the pattern that autoplays, and Safari needs `playsinline`. Catch the `NotAllowedError` from `play()` and show a play button; `navigator.getAutoplayPolicy()` answers in advance in Firefox 112 and later only. Anything that plays automatically for over five seconds can be paused (WCAG 2.2, SC 2.2.2). Never autoplay with sound. Respect `prefers-reduced-motion` by not autoplaying decorative loops.
**Keyboard and semantics.** Space toggles play, arrows seek and change volume, `M` mutes, `C` toggles captions, `F` fullscreen (the common convention). Each control has a name; the time has a text value; the scrub bar is a slider with `aria-valuetext` ("1 minute 20 of 4 minutes").
**Details that finish it.** Remember volume and caption choice. A poster in the final aspect ratio. Resume position for long media. `preload="metadata"` saves bandwidth.
**Common mistakes.** Unmuted autoplay. A custom player with no keyboard. Captions burned into the picture.

### Map embed

**Use for / not for.** Where something is, relative to the person or to other places. Not for an address alone; text is faster.
**Anatomy.** Map canvas, markers, zoom controls, attribution, a text alternative with the address, an "Open in Maps" link.
**Sizes and spacing.** A fixed height (240 to 400 px) so the page does not shift; zoom buttons 44 px on touch.
**States.** Loading (a static tile), interactive, error (the address as text), locating.
**Behaviour.** Show a static image first and load the interactive map on press, which saves weight and avoids scroll capture. On touch, one finger scrolls the page and two move the map. Cluster dense markers. Ask for location only when the person taps "Near me".
**Keyboard and semantics.** The map region has a name; zoom and pan are buttons and arrow keys; every marker's information also exists as a list beside it. A map is never the only place an address appears (WCAG 2.2, SC 1.1.1).
**Details that finish it.** Keep the provider's attribution visible. Do not let the page scroll trap inside the map ([platforms/web.md](../platforms/web.md)).
**Common mistakes.** A map that eats the scroll on mobile. Location asked on load. No address in text.

## 6. Conversation and rich text

### Chat message and thread

**Use for / not for.** A conversation between people or with an assistant. Not for a log of system events (a feed, [data.md](data.md)). Product patterns for AI are in [ai-interfaces.md](../ai-interfaces.md).
**Anatomy.** A scrolling thread, messages (avatar, name, time, body, status), a composer, grouped runs from the same sender, date separators.
**Sizes and spacing.** Bubbles at most about 75% of the width on a phone (convention); 4 px between messages in a run, 12 to 16 px between runs; timestamps on the run, not on each message.
**States.** Sending, sent, delivered, read, failed (with retry), edited, deleted, typing.
**Behaviour.** The thread keeps the newest message at the bottom and stays pinned there only while the person is at the bottom; if they scrolled up, new messages show a "New messages" button rather than jumping. Status text is real text ("Sent", "Not sent. Retry"), not an icon only. A failed message stays in place with a retry.
**Keyboard and semantics.** The thread container has `aria-live="polite"`, so new messages are announced with their sender and text; `role="log"` implies the same but is supported unevenly, so set the attribute too ([feedback.md §8](feedback.md)); the composer is a labelled `<textarea>`, Enter sends and Shift+Enter adds a line, and says so ([forms.md](forms.md)).
**Details that finish it.** Group by sender with the avatar once per run; relative time with exact time on focus; preserve the draft per thread. Distinguish own and other messages by alignment and tone, not colour alone.
**Common mistakes.** A thread that yanks the scroll while reading history. "Read" receipts with no way to turn them off. Timestamps on every message.

### Rich text and markdown rendering

**Use for / not for.** Showing formatted text that people or a model wrote: comments, documents, assistant replies. Not for trusted layout.
**Anatomy.** Headings, paragraphs, lists, quotes, code, tables, links, images.
**Sizes and spacing.** The prose block's rules (section 2) apply inside a smaller container; a table in prose scrolls sideways in a named wrapper.
**States.** Streaming (text arriving), complete, failed.
**Behaviour.** **Sanitise before rendering:** convert markdown to HTML, then pass the result through an allowlist sanitiser (such as DOMPurify) because rendering untrusted markup is a script-injection route; links to others' content get `rel="noopener noreferrer"` and often `ugc`. While text streams, render what has arrived without re-flowing earlier lines, and do not let half a code fence turn the whole message into code. Images from untrusted markdown can leak the viewer's address; proxy or block them.
**Keyboard and semantics.** Output real elements, not styled divs. Heading levels inside a message start below the page's own. External links are marked and open in the same tab unless there is a reason.
**Details that finish it.** Copy buttons on code blocks (section 2). Soft line breaks follow the product's convention and the composer's. Tables get `<th scope>`.
**Common mistakes.** `innerHTML` with unsanitised markdown. Streaming text that jumps. A heading level 1 inside a comment.

## 7. Marks and print

### Divider

**Use for / not for.** Separating unrelated groups when space alone is not enough. Not between every row or card; space and grouping come first ([layout.md §2](../layout.md)).
**Anatomy.** A hairline, optionally with a centred label ("or").
**Sizes and spacing.** 1 px (a physical hairline on dense screens), a quiet tone that still meets 3:1 where it carries meaning (WCAG 2.2, SC 1.4.11), inset to the content, with equal space above and below.
**States.** Rest.
**Behaviour.** A divider inside a list is inset to the text. Vertical dividers separate toolbar groups.
**Keyboard and semantics.** `<hr>` for a thematic break between sections, which assistive technology announces as a separator; a purely visual line is a CSS border with no semantics.
**Details that finish it.** A divider with a label centres the label with lines either side, and the label is real text.
**Common mistakes.** A line between every list row. A full-bleed line cutting a padded card.

### Icon in text

**Use for / not for.** An icon beside a word that clarifies it or aids scanning. Not as the only label for an action people do not already know.
**Anatomy.** An inline SVG at the text's size beside the text.
**Sizes and spacing.** The icon is 1 to 1.2 em, aligned to the cap height, with a 0.25 to 0.5 em gap; size in `em` so it follows the text; stroke weight matches the text weight ([layout.md §10](../layout.md) lists 16, 20 and 24 px).
**States.** Inherits the text's colour with `currentColor`.
**Behaviour.** Icons that carry meaning have a text label beside them or a name. A leading icon marks the kind (file, external); a trailing icon marks an action (an arrow, an external-link glyph).
**Keyboard and semantics.** Decorative: `aria-hidden="true"` and `focusable="false"`. Meaningful on its own: `role="img"` with `aria-label`, or visually hidden text.
**Details that finish it.** Align with `vertical-align: -0.125em` or flex with `align-items: center`. An external-link icon has a hidden "(opens in a new tab)".
**Common mistakes.** A pixel-misaligned icon. Icon-only buttons with no name. Different icon weights in one sentence.

### Print presentation

**Use for / not for.** Pages people print or save as PDF: receipts, tickets, articles, itineraries. Not every page; do it for those that are printed.
**Anatomy.** A print stylesheet or `@media print` block, a page margin, a header and footer, a printed link list.
**Sizes and spacing.** Black on white, body 10 to 12 pt, margins 15 to 20 mm (convention); use `@page { margin: 18mm }`.
**States.** Screen and print.
**Behaviour.** Remove navigation, controls, backgrounds and ads; expand collapsed panels by setting `open` on every `<details>` in a `beforeprint` handler and restoring it on `afterprint` (convention); show URLs after links when they carry information (`a[href^="http"]::after { content: " (" attr(href) ")"; }`). Avoid breaking inside figures, rows and headings (`break-inside: avoid`, `break-after: avoid` on headings). Make QR codes and reference numbers large enough to scan.
**Keyboard and semantics.** A "Print" button calls `window.print()`; the screen version works without it. Test in print preview in two browsers.
**Details that finish it.** `print-color-adjust: exact` only where a coloured background carries meaning. Repeat table headers across pages (`thead { display: table-header-group }`). Set the page title to something a PDF file name should be.
**Common mistakes.** Printing the cookie banner. A dark theme printed as ink. A table split mid-row.

**Sources.** MDN: `<details>`, Autoplay guide; MDN browser-compat-data 8.1.11 and web-features data for every support claim (read 3 December 2026); Chrome for Developers, "Carousels with CSS" (March 2025); NN/g (Nielsen 2013, auto-forwarding carousels) and Baymard (homepage carousels), both read December 2026; WCAG 2.2 (SC 1.1.1, 1.2.2, 1.4.1, 1.4.3, 1.4.4, 1.4.11, 2.1.4, 2.2.2); WAI-ARIA Authoring Practices (accordion, read December 2026; carousel and log, from memory).

## 8. Checks

- [ ] A page has one `<h1>` and no skipped heading levels, and body text is at most about 75 characters wide
- [ ] Every blockquote names its source and a repeated pull quote is hidden from assistive technology
- [ ] Code blocks scroll with `tabindex="0"` and a name, copy without line numbers and confirm the copy in a status region
- [ ] Each syntax colour meets 4.5:1 on the block's background in light and dark
- [ ] Accordions use `<details>` or a button with `aria-expanded`, and content people need is not inside one
- [ ] Tags are not interactive; anything removable or selectable is a chip, and a status tag carries its word
- [ ] Every image has fixed dimensions or an aspect ratio, correct `alt` (empty when decorative) and no text baked in
- [ ] A carousel does not auto-advance, or it pauses on hover and focus and has a stop control (WCAG 2.2, SC 2.2.2), and off-screen slides are `inert`
- [ ] Carousel buttons and dots work without the CSS `::scroll-button` and `::scroll-marker` features
- [ ] Video with sound has captions, never autoplays audibly, and a blocked `play()` shows a play button
- [ ] A map has a text address and a list alternative, and does not capture page scroll on touch
- [ ] A chat thread does not jump while the person reads history, and message status is stated in text
- [ ] Markdown from untrusted sources is sanitised before it is rendered
- [ ] Decorative icons are `aria-hidden`, meaningful ones are named, and the print view hides chrome and keeps tables from splitting mid-row
