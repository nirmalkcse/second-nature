# Accessibility

*The working guide to building interfaces that anyone can perceive, operate and understand: the criteria that matter, the code that meets them, how to test, and what the law asks.*

This file is the method behind the accessibility floor in `SKILL.md`. [cognition.md §12](cognition.md) gives the argument that accessibility and low cognitive load are one problem, [color.md §10](color.md) the colour-vision rules, [perception.md §13](perception.md) the body numbers, and [components.md](components.md) with the files in `components/` the keyboard and ARIA detail of each control: this file links to those and does not repeat them. Not covered: language and script ([internationalization.md](internationalization.md)), and legal advice.

**Goes further:** [media/documents](media/documents.md) (accessible PDF and documents) · [media/environmental](media/environmental.md) (signs, tactile lettering and Braille) · [responsibility/people-cultures](responsibility/people-cultures.md) (older adults and children).

## Contents

1. Who this is for
2. The standards, and which to build to
3. Perceivable
4. Operable
5. Understandable
6. Robust: semantics and ARIA
7. Keyboard and focus
8. Screen readers
9. Visual: contrast, spacing, zoom, modes
10. Motion, flashing and time
11. Touch and pointer
12. Cognitive accessibility
13. Hearing and voice
14. Native platforms and games
15. The legal landscape, December 2026
16. Testing
17. The twenty most common failures
18. Checks

## 1. Who this is for

| Group | Figure | Source |
| --- | --- | --- |
| People with a significant disability | 1.3 billion, 16% of the world, about 1 in 6 | WHO fact sheet, read December 2026 |
| Near or distance vision impairment | at least 2.2 billion | WHO 2019 |
| Hearing loss | over 1.5 billion, 430 million disabling | WHO 2021 |
| Colour vision deficiency | about 8% of men and 0.4% of women of European descent | Birch 2012 |
| Vestibular dysfunction | 35.4% of US adults over 40 | Agrawal et al. 2009 |
| Essential tremor | 0.9% of people, 4.6% at 65 and over | Louis & Ferreira 2010 |

Figures from [perception.md §13](perception.md), except the WHO disability line, read this session. Ageing is the largest group and the one every reader joins: a 60-year-old retina receives about a third of the light a 20-year-old's does (Weale 1963).

**Permanent, temporary, situational.** Microsoft's Inclusive Design toolkit treats the same mismatch between person and interface as three durations: a person with one arm, a person with a broken arm, a person carrying a child. Design for the permanent case and the other two are served (Microsoft Inclusive Design toolkit, the persona spectrum for touch). It is also the honest answer to "how many people is this for": the whole population, some of the time.

**What fails most, measured.** WebAIM's Million analyses the home pages of the top one million sites by automated testing (WebAIM Million 2026, February 2026): 95.9% had detected WCAG 2 failures, 56.1 errors per page on average. Six failures account for nearly all of them: low contrast text 83.9%, missing image alternative text 53.1%, missing form labels 51%, empty links 46.3%, empty buttons 30.6%, missing document language 13.5%. Pages using ARIA averaged 59.1 errors against 42 without; WebAIM cautions that ARIA may not be the cause, since those pages are also more complex. Evidence **A** for the prevalence (large, annual, same method since 2019), with the caveat that it counts only what machines can detect.

## 2. The standards, and which to build to

WCAG 2.2 (W3C Recommendation, 5 October 2023; current edition 12 December 2024) is the target: it adds nine success criteria to 2.1 and removes 4.1.1 Parsing, and Level AA is the practical baseline. WCAG 2.1 AA, which the US ADA Title II rule names, is a subset. WCAG 3.0 is a Working Draft (10 September 2026) with "several years of work" left, and it does not deprecate WCAG 2: do not build to it or cite it for conformance. ARIA 1.2 and the ARIA Authoring Practices Guide (non-normative keyboard patterns) are the other references, with Understanding WCAG 2.2 for intent and techniques.

Levels: **A** is the floor, **AA** is the usual legal and contractual target, **AAA** is not required as a whole because some criteria cannot be met for all content (WCAG 2.2, conformance). Meet a AAA criterion wherever it costs little; this file marks them.

## 3. Perceivable

| SC | Level | What it asks | Build |
| --- | --- | --- | --- |
| 1.1.1 Non-text content | A | A text alternative that serves the same purpose | `alt` says what the image is for, not what it is; `alt=""` for decoration; a chart gets a table or summary ([dataviz.md](dataviz.md)) |
| 1.3.1 Info and relationships | A | Structure carried in markup, not only in looks | Headings, lists, tables with `<th>`, `<label>`, `<fieldset>` |
| 1.3.5 Identify input purpose | AA | `autocomplete` tokens on personal-data fields | [components/forms.md §4](components/forms.md) |
| 1.4.1 Use of colour | A | Colour is not the only carrier | [color.md §10](color.md) |
| 1.4.3, 1.4.6, 1.4.11 | AA, AAA, AA | Contrast | Section 9 |
| 1.4.4, 1.4.10, 1.4.12, 1.4.13 | AA | Resize, reflow, spacing, hover content | Section 9 |

## 4. Operable

| SC | Level | What it asks |
| --- | --- | --- |
| 2.1.1 Keyboard | A | Everything works from a keyboard, with no timing on keystrokes |
| 2.1.2 No keyboard trap | A | Focus can always leave; say how if it cannot be plain Tab |
| 2.1.4 Character key shortcuts | A | A single-key shortcut can be turned off, remapped, or is active only while its component has focus |
| 2.2.1 Timing adjustable | A | A time limit can be turned off, adjusted to at least 10 times the default, or extended: warn before it expires, give at least 20 seconds to extend with a simple action, and allow at least 10 extensions. Real-time events, essential limits and limits over 20 hours are excepted |
| 2.2.2 Pause, stop, hide | A | Anything that starts by itself, moves, blinks or scrolls for more than 5 seconds beside other content, or auto-updates, can be paused, stopped or hidden |
| 2.3.1 Three flashes or below threshold | A | No more than 3 flashes in any one second, or the flashes stay below the general and red flash thresholds |
| 2.4.3 Focus order | A | Focus order preserves meaning |
| 2.4.7 Focus visible | AA | A visible keyboard focus indicator |
| 2.5.1 Pointer gestures | A | Multi-point or path-based gestures have a single-pointer alternative |
| 2.5.2 Pointer cancellation | A | Not on the down event alone: allow abort or undo |
| 2.5.3 Label in name | A | The accessible name contains the visible label text |

### New in WCAG 2.2

| SC | Level | Exact requirement | Build |
| --- | --- | --- | --- |
| 2.4.11 Focus not obscured (minimum) | AA | A focused component is not entirely hidden by author-created content. 2.4.12 (enhanced, AAA) asks that no part of it is hidden | Sticky headers and cookie bars: `scroll-padding-block` at least their height |
| 2.4.13 Focus appearance | AAA | The indicator's area is at least that of a 2 CSS px thick perimeter of the unfocused component, with 3:1 contrast between the same pixels in the focused and unfocused states | Section 7 ring meets it |
| 2.5.7 Dragging movements | AA | Every drag has a single-pointer alternative, unless essential | Reorder with move buttons; sliders with a number field ([gestures.md](gestures.md)) |
| 2.5.8 Target size (minimum) | AA | Targets at least 24 by 24 CSS px, unless: a 24 px circle centred on each undersized target touches no other target or circle (spacing), an equivalent control on the page meets the size, the target is inline in a sentence, the browser draws it unmodified, or the presentation is essential or legally required | Section 11 |
| 3.2.6 Consistent help | A | Help repeated across pages (contact details, a contact mechanism, self-help, an automated assistant) sits in the same order relative to other page content | Same footer or header slot everywhere |
| 3.3.7 Redundant entry | A | Information already entered in the same process is filled in or offered for selection, unless re-entry is essential, needed for security, or the earlier entry is no longer valid | Reuse or prefill; "same as billing" |
| 3.3.8 Accessible authentication (minimum) | AA | No step needs a cognitive function test (remembering a password, solving a puzzle) unless there is another method, a mechanism that helps (paste, password managers), or the test is recognising objects or content the person supplied | No CAPTCHA puzzle as the only route; never block paste |
| 3.3.9 Accessible authentication (enhanced) | AAA | The same, without the object-recognition and personal-content exceptions | Passkeys, email link, device prompt |

## 5. Understandable

| SC | Level | What it asks |
| --- | --- | --- |
| 3.1.1 Language of page | A | `<html lang="en-GB">`: it picks the screen-reader voice |
| 3.3.1, 3.3.3 Errors | A, AA | Found and described in text; fix suggested when known |
| 3.3.4 Error prevention (legal, financial, data) | AA | Reversible, checked or confirmed |

Wiring for errors, summaries and `aria-describedby` is in [components/forms.md §6](components/forms.md).

## 6. Robust: semantics and ARIA

**Native HTML first.** A `<button>` brings focus, Enter and Space, a role, a name from its content, and `disabled`. A `div` with `onclick` brings none of them, and rebuilding them is slower and breaks more (the first rule of ARIA use).

**The rules of ARIA use** (W3C, Using ARIA):

1. If a native element does the job, use it.
2. Do not change native semantics unless you must (`<h2 role="tab">` is a mistake).
3. Every interactive ARIA control works from the keyboard.
4. Never `role="presentation"` or `aria-hidden="true"` on a focusable element: it leaves a control that is focusable and silent.
5. Every interactive element has an accessible name.

ARIA changes what assistive technology is told, never how the element behaves.

**Landmarks and headings.** `<header>` and `<footer>` directly under `<body>` are banner and contentinfo, one each; exactly one `<main>`; `<nav aria-label="Main">`, labelled when there are two or more; `<search>` (Baseline widely available); `<aside>`, `<section aria-labelledby>` and `<form aria-label>` only when named and useful.

One `<h1>` per page by convention. Never skip a level for size: style with CSS. Headings are how screen-reader users scan: 67.8% start a long page by moving through its headings, and 3.4% by landmarks (WebAIM screen reader survey #11, 2026).

**The accessible name, in brief.** Computed in this order: `aria-labelledby`, `aria-label`, native label (`<label>`, `alt`, `<legend>`, `<caption>`), content (for buttons, links), `title` last. An icon button needs `aria-label` or visually hidden text; a name that is only an icon glyph is empty (the "empty button" failure, 30.6% of pages).

**Common ARIA mistakes.**

| Mistake | Effect | Fix |
| --- | --- | --- |
| `role="button"` on a `div` with no key handler or `tabindex` | Announced as a button, unreachable | `<button>` |
| `aria-label` on a `div` or `span` with no role | Ignored by most screen readers | Put it on an element with a role |
| `aria-hidden="true"` on a container that holds a focus target | Focus lands in silence | `inert`, or remove from the tab order too |
| `aria-expanded` not updated | Reports stale state | Toggle with the open state |
| `aria-label` that differs from the visible text | Fails SC 2.5.3; voice control cannot say it | Start the name with the visible words |

## 7. Keyboard and focus

**Order.** Tab follows the DOM; the DOM follows reading order. Do not use positive `tabindex`. `inert` takes a region out of focus and the accessibility tree together, which is the correct tool for the page behind a modal: in all engines since April 2023 and Baseline widely available (as of December 2026; fallback: `aria-hidden` plus a focus trap).

**A focus ring that meets WCAG and looks deliberate.** Two contrasting lines survive any background (the pattern is a convention; the 3:1 threshold is WCAG 2.2, SC 1.4.11 and 2.4.13):

```css
/* untested */
:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
  outline: 2px solid var(--sn-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px Canvas;          /* halo so the ring reads on any fill */
}
@media (forced-colors: active) {
  :focus-visible { outline: 2px solid Highlight; }
}
html { scroll-padding-block: 5rem; }      /* SC 2.4.11: sticky bars must not hide focus */
```

Never `outline: none` without a replacement. `:focus-visible` shows the ring for keyboard use and for text fields, and not for a mouse click on a button (all engines).

**Focus management.**

| Event | Where focus goes | Why |
| --- | --- | --- |
| Client-side route change | The new page's `<h1>` (`tabindex="-1"`), or a `role="status"` announcement of the new title | A single-page app does not reload, so nothing tells a screen reader the page changed |
| Dialog opens | Inside it: the first field, or the dialog's heading if the content is long | Otherwise focus stays behind the overlay |
| Dialog closes | The control that opened it | Keeps the place in the task |
| Error summary appears | The summary | [components/forms.md §6](components/forms.md) |

Native `<dialog>` with `showModal()` traps focus, makes the rest inert and restores focus on close. Prefer it ([components/overlays.md](components/overlays.md)).

**Roving tabindex versus `aria-activedescendant`.**

Roving tabindex moves real focus to each item (script sets `tabindex` and calls `.focus()`): use it for toolbars, tabs, radio groups, trees and grids, and make it the default. `aria-activedescendant` leaves focus on the container or input and points at the active item: use it only for comboboxes and listboxes where typing continues in the input; the item must be scrolled into view by script and some mobile screen readers lag.

Either way one Tab stop per widget, arrows inside it (APG). Details per widget: [components/selection.md](components/selection.md), [components/navigation.md](components/navigation.md).

**Skip link.** First focusable element: `<a href="#main">Skip to content</a>`, visible on focus, target `<main id="main" tabindex="-1">`. It serves keyboard users who would otherwise tab through the whole header on every page (SC 2.4.1).

**Single-key shortcuts (SC 2.1.4).** A shortcut made of one printable character ("/", "j", "?") collides with speech input, which can type letters as commands, and with typing generally. Meet the criterion with a modifier, a settings switch, or by activating only while the widget has focus. Command palettes opened with Ctrl or Cmd plus a key comply.

## 8. Screen readers

**What they announce.** Role, name, state and value for the focused control; headings and landmarks when navigated by them; and live-region changes. A button reads "Save, button"; a checked box "Subscribe, checkbox, checked". Browse mode reads content linearly; focus mode passes keys to a widget. Role changes that mode, which is why `role="application"` should be avoided.

**Live regions.** Create the region at load and change its text later; a region inserted with its content in one step is often missed (convention, from Deque and Sara Soueidan's testing write-ups).

| Need | Markup | Politeness |
| --- | --- | --- |
| Result of an action, count, "Saved" | `role="status"` (implicit `aria-live="polite"`) | Waits for a pause |
| Failed submit, session ending | `role="alert"` | Interrupts: rarely |
| Chat or log | `role="log"` | Polite, appends |

SC 4.1.3 (AA) requires status messages to be announced without a focus move. Do not announce every keystroke, every tick of progress, or what the person just did themselves.

**A realistic testing matrix.** WebAIM's survey #11 (July to August 2026, 1,780 responses) found, on desktop: JAWS 69.2%, NVDA 59.3%, VoiceOver 42.0%, Narrator 36.1% (multiple answers allowed); as the primary reader, JAWS 55.0%, NVDA 32.9%, VoiceOver 6.5%. Most common pairs: JAWS with Chrome 31.2%, NVDA with Chrome 17.3%, JAWS with Edge 17.0%, NVDA with Firefox 9.1%, VoiceOver with Safari 4.3%. On mobile: VoiceOver 72.2%, TalkBack 29.5%. Survey #10 (December 2023 to January 2024, 1,539 responses) had NVDA ahead of JAWS in common use, 65.6% to 60.5%, so the order moves with the sample. The respondents are an uncontrolled sample recruited by WebAIM, so they skew experienced and English-speaking: evidence **B** for market share.

| Priority | Pair | Why |
| --- | --- | --- |
| 1 | NVDA with Chrome (free, Windows) | Free, widely used, close to the standards |
| 2 | VoiceOver with Safari, macOS | Safari is the only supported pairing; Apple users |
| 3 | VoiceOver with Safari, iOS | The most used mobile reader by a wide margin |
| 4 | TalkBack with Chrome, Android | The Android majority |
| 5 | JAWS with Chrome or Edge; NVDA with Firefox | JAWS is the most used desktop reader in the 2026 survey but is licensed: move it up for workplace products. Firefox adds cross-engine coverage |

## 9. Visual: contrast, spacing, zoom, modes

**Contrast, exactly.**

| Item | Ratio | SC, level |
| --- | --- | --- |
| Body text | 4.5:1 | 1.4.3, AA |
| Large text: at least 18 pt (24 CSS px), or 14 pt (about 18.66 px) bold | 3:1 | 1.4.3, AA |
| Enhanced text, large text | 7:1, 4.5:1 | 1.4.6, AAA |
| Interface component boundaries and states, meaningful graphics | 3:1 against adjacent colours | 1.4.11, AA |
| Focus indicator | 3:1 between focused and unfocused | 2.4.13, AAA; 1.4.11 |
| Inactive (disabled) components, logos | exempt | 1.4.3, 1.4.11 |

Ratios are computed from relative luminance and are not rounded: 4.499 fails. Measure with `node skills/second-nature/scripts/palette.mjs --check <text> <background>`. WCAG's formula ignores which colour is the text and how heavy it is, and overstates contrast between two dark colours, so a grey on near-black can pass and still read poorly; APCA (in `assets/color.js`) is a better guide to legibility and is not a conformance method (WCAG 3 draft). Text on images and gradients must pass at the worst pixel behind it.

**Text spacing (SC 1.4.12, AA).** Nothing may be lost when a person sets: line height 1.5 times the font size, paragraph spacing 2 times, letter spacing 0.12 em, word spacing 0.16 em. So no fixed heights on text containers, no `overflow: hidden` on labels, and use `min-block-size` so buttons grow.

**Resize and reflow.** SC 1.4.4 (AA): text resizes to 200% without loss. SC 1.4.10 (AA): at 320 CSS px wide (a 1280 px window at 400% zoom), or 256 px high for horizontal-scrolling content, no two-dimensional scrolling and no loss of content; data tables, maps and diagrams are excepted. Use `rem` and fluid layouts, never `user-scalable=no` or `maximum-scale=1` ([platforms/web.md](platforms/web.md)). Resizing is how low-vision users read: zoom is the most common accommodation.

**Hover and focus content (SC 1.4.13, AA).** Dismissible without moving the pointer or focus (Escape), hoverable, and persistent until dismissed or no longer valid. Colour independence: [color.md §10](color.md).

**Dark mode and forced colours.** Dark mode is a preference, not an accessibility feature in itself: some people with low vision or light sensitivity prefer it and some (astigmatism) read it worse ([perception.md §6](perception.md)). Offer both and respect the system. Windows contrast themes set `forced-colors: active`, which replaces your colours with a system palette: use system keywords, keep borders on controls (the browser does not draw a border you removed), and avoid background-image as the only carrier of meaning.

## 10. Motion, flashing and time

- **Flashing (SC 2.3.1, A).** No more than 3 flashes in any one second, unless below the general flash and red flash thresholds. Flashing can trigger photosensitive seizures; the limit is a hard line, not a preference. Nothing blinks.
- **Animation from interaction (SC 2.3.3, AAA).** Motion triggered by a gesture can be turned off unless essential. Meet it by honouring `prefers-reduced-motion`.
- **Reduced motion.** Keep fades and colour changes; remove travel, zoom, parallax and bounce. Use `--sn-motion` as in `SKILL.md`. Vestibular dysfunction affects 35.4% of US adults over 40 (Agrawal et al. 2009), so it is not a niche.

Keep a single rule for it: `@media (prefers-reduced-motion: reduce)` sets `animation-duration` and `transition-duration` to near zero and `scroll-behavior: auto`.

- **Parallax, scroll-jacking and large background motion** are the common triggers: tie them to the same query, and give any scroll-driven effect a static equivalent ([motion.md](motion.md)).
- **Autoplay (SC 1.4.2, A; SC 2.2.2, A).** Audio that plays by itself for more than 3 seconds can be paused or stopped, or has its own volume control independent of the system volume; moving content over 5 seconds has a pause control. Default to no autoplay with sound.
- **Time limits (SC 2.2.1, A).** Warn before expiry, give at least 20 seconds to respond, and allow at least 10 extensions. A short session timeout on a long form is the usual failure ([components/forms.md §7](components/forms.md)).

## 11. Touch and pointer

| System | Minimum | Source |
| --- | --- | --- |
| WCAG 2.2 AA | 24 by 24 CSS px, with the spacing exception | SC 2.5.8 |
| WCAG 2.2 AAA | 44 by 44 CSS px | SC 2.5.5 |
| Apple | 44 by 44 pt | HIG |
| Android and Material | 48 by 48 dp, with at least 8 dp between targets | Material, Android accessibility |
| Library floor | 44 pt touch, 28 pt pointer, 24 px absolute | [SKILL.md](../SKILL.md) |

A target counts by its clickable area, not its icon: a 16 px icon in a 44 px button passes. The 24 px AA floor is a minimum under which nothing ships, not a design target ([perception.md §10](perception.md)).

- **Pointer gestures (SC 2.5.1, A).** Pinch, two-finger swipe and path-drawn gestures need a single-pointer alternative (buttons for zoom). A one-finger swipe along a straight line is fine if the same action is a tap away.
- **Cancellation (SC 2.5.2, A).** Act on the up event, or allow abort: finger drifts off the target, the action is cancelled. Never fire on pointer-down except where a real-time action needs it (a piano key).
- **Dragging (SC 2.5.7, AA).** Every drag has a click, tap or key alternative: move up and move down buttons, a "move to" menu, a number field next to a slider.

## 12. Cognitive accessibility

W3C's "Making Content Usable for People with Cognitive and Learning Disabilities" sets eight objectives: help people understand what things are and how to use them; help them find what they need; use clear and understandable content; help them avoid mistakes and make correction easy; help them maintain focus; ensure processes do not rely on memory; provide help and support; and support adaptation and personalisation. It is a W3C Working Group Note (guidance, not a requirement).

| Objective | Build |
| --- | --- |
| Understand | Plain language, short sentences, one idea per paragraph, define jargon where it first appears ([writing.md](writing.md)); GOV.UK writes for a reading age of about 9 (GOV.UK content design guidance) |
| Find | Familiar patterns, labelled icons, search ([navigation.md](navigation.md)) |
| Avoid mistakes | Prevent, then permit undo; confirm only the irreversible; keep what was typed ([components/forms.md §6](components/forms.md)) |
| Focus | One primary action; no auto-advancing carousels; no interruptions; quiet motion |
| Memory | Do not ask twice (SC 3.3.7); no cognitive test to log in (SC 3.3.8); let paste and password managers work; show the answers already given |
| Help | Same place on every page (SC 3.2.6); contextual hints; a human route |
| Adapt | Respect text size, contrast, reduced motion; allow turning off non-essential animation and sound |

## 13. Hearing and voice

**Captions and transcripts.**

| Content | Requirement | Level |
| --- | --- | --- |
| Prerecorded audio only | Transcript | A (1.2.1) |
| Prerecorded video | Captions; audio description or text alternative | A (1.2.2, 1.2.3) |
| Live video with audio | Live captions | AA (1.2.4) |
| Prerecorded video | Audio description | AA (1.2.5) |

Captions carry speech and meaningful sound ("[door slams]"); subtitles carry speech only. Transcripts also serve search, slow connections and quiet rooms. `<track kind="captions" srclang="en" src="…">` on a native `<video>`. Auto-generated captions are a draft: correct names and terms before publishing.

**No information only in sound.** Every alert sound has a visual and, where relevant, a haptic equivalent ([feedback.md](feedback.md), [sensory.md](sensory.md)). A "message received" tone is a convenience; "your payment failed" must be visible.

**Voice control.** Dragon, Voice Control (Apple) and Voice Access (Android) activate controls by saying their visible label. So the accessible name must contain the visible text (SC 2.5.3, A), starting with it where possible: a button reading "Search" and named "Find products" cannot be spoken as "click Search". Icon-only buttons need a name a person would guess; "show numbers" overlays exist as a fallback, not an excuse.

## 14. Native platforms and games

**iOS.** UIKit: `isAccessibilityElement`, `accessibilityLabel`, `accessibilityTraits` (button, header, selected), `accessibilityHint` for the result of an action only when not obvious. SwiftUI: `.accessibilityLabel`, `.accessibilityAddTraits`, `.accessibilityElement(children:)`. Use Dynamic Type text styles so type follows the person's size setting, which reaches larger sizes than most layouts survive: test at the largest accessibility size and reflow. Honour Reduce Motion, Reduce Transparency, Increase Contrast, Bold Text. Group related views so VoiceOver reads one item, not five (Apple Accessibility documentation). Details: [platforms/apple.md](platforms/apple.md).

**Android.** `contentDescription` on images and icon buttons; `importantForAccessibility` to hide decoration; Compose `Modifier.semantics { }` with `contentDescription`, `stateDescription`, `role`; `heading()` for headings. Size text in `sp` so system font scale applies, and test at 200%. Minimum 48 dp targets. TalkBack gestures differ from VoiceOver: test on a device (Android accessibility documentation). Details: [platforms/cross-platform.md](platforms/cross-platform.md).

**Games.** The Game Accessibility Guidelines (gameaccessibilityguidelines.com) group advice as basic, intermediate and advanced. The basics most games can meet: remappable controls, adjustable text size and contrast, no information by colour alone, subtitles on by default with speaker names, difficulty options, and no timed inputs that cannot be extended. Do not make accessibility a separate mode; see [platforms/games-consoles-os.md](platforms/games-consoles-os.md).

## 15. The legal landscape, December 2026

Stated as information, not legal advice. Check the current text and your counsel before relying on any date.

| Instrument | Status | Reach |
| --- | --- | --- |
| European Accessibility Act (Directive 2019/882) | Applies from 28 June 2025 to products and services including e-commerce, banking, e-books, transport and electronic communications. Services microenterprises (fewer than 10 staff and turnover or balance sheet at most 2 million euros) are exempt | EU member states, via national laws |
| EN 301 549 | The European standard that gives presumption of conformity once cited in the Official Journal. v3.2.1 (WCAG 2.1 AA) is the cited version. v4.1.1 (WCAG 2.2 AA, written to support the Act) was published on 2 September 2026; no Official Journal citation was found in early December 2026, and one vendor expects it in January 2027 (reported): check | EU |
| ADA Title II web rule (US DOJ) | Requires WCAG 2.1 AA for state and local governments. An interim final rule of 20 April 2026 moved the dates by one year: 26 April 2027 for entities of 50,000 or more people, 26 April 2028 for smaller ones and special districts (Federal Register, 20 April 2026) | US public bodies |
| HHS Section 504 web rule | WCAG 2.1 AA. An interim final rule of 11 May 2026 moved the dates by one year: 11 May 2027 for recipients with 15 or more employees, 10 May 2028 for smaller ones (Federal Register, 11 May 2026) | US recipients of HHS funding |
| ADA Title III | No web regulation; courts apply it to private businesses case by case, and WCAG 2.x AA is the usual yardstick (convention) | US private sector |
| Section 508 | Federal agencies and the ICT they buy, build or use; the 2017 refresh (in force January 2018) incorporates WCAG 2.0 A and AA by reference | US federal |

Practical reading: build to WCAG 2.2 AA. It satisfies 2.1 AA and the WCAG 2.0 level of Section 508, and it is the direction EN 301 549 is moving.

## 16. Testing

**What automation catches.** Deque's 2021 study of over 2,000 audits and about 13,000 pages found automated axe rules identified 57.38% of issues by volume of issues, not by share of criteria (Deque 2021). It is a vendor's analysis of its own audits and has no independent replication: evidence **B**. Counting by criteria, automation covers far fewer (commonly quoted as 20 to 30%, which Deque disputes), and ten free tools together missed 29% of the 143 barriers planted on a deliberately inaccessible test page (GDS 2017). Automation cannot judge whether alt text is apt, whether focus order makes sense, or whether an error is understandable. Run axe or Lighthouse in CI to stop regressions, and treat a pass as the start of testing.

**A 20-minute manual script.** On the most important flow:

1. **Zoom (2 min).** 200% zoom, then 400% at 1280 px wide: no horizontal scroll, nothing cut off.
2. **Text spacing (2 min).** Apply the 1.4.12 values with a bookmarklet: nothing clipped.
3. **Keyboard only (6 min).** Tab through everything: reachable, sensible order, focus visible and not under a sticky bar, no trap, Escape closes overlays, focus returns.
4. **Screen reader (6 min).** NVDA with Chrome or VoiceOver with Safari, eyes off the screen: navigate by headings, landmarks and form controls; names, roles, errors and status announced.
5. **Modes (2 min).** Reduced motion, forced colours or increased contrast, dark mode.
6. **Small screen (2 min).** Largest system text size on a phone, both orientations.

**With disabled people.** A script finds defects; only people who use assistive technology daily find the ones that matter. Recruit them, pay them as for any research, give realistic tasks and let them use their own setup ([research.md](research.md)). Five sessions find most structural problems; a single audit does not replace them (convention). Publish an accessibility statement with a way to report a barrier and a response time.

## 17. The twenty most common failures

| # | Failure | Fix |
| --- | --- | --- |
| 1 | Text contrast below 4.5:1 (83.9% of pages) | Check every text-and-background pair; `palette.mjs --check` |
| 2 | Images with no `alt` (53.1%) | `alt` by purpose; `alt=""` for decoration |
| 3 | Inputs with no label (51%) | `<label for>`; placeholder is not a label |
| 4 | Links with no text (46.3%) | Visible text or `aria-label`; icon links named for their destination |
| 5 | Buttons with no name (30.6%) | Text or `aria-label` |
| 6 | No `lang` (13.5%) | `<html lang>` |
| 7 | `outline: none` and no replacement | The section 7 ring |
| 8 | `div` and `span` as buttons | `<button>` |
| 9 | Focus lost on route change or dialog close | Section 7 table |
| 10 | Modal that does not trap or restore focus | `<dialog>` and `showModal()` |
| 11 | Tooltip only on hover | Also on focus; dismissible; hoverable |
| 12 | Colour as the only signal | Add icon, text or shape |
| 13 | Targets under 24 px | 44 px touch; padding or pseudo-element hit area |
| 14 | Drag as the only way | Move buttons or number field |
| 15 | Errors unlinked or colour-only | `aria-describedby`; text plus icon; linked summary |
| 16 | Zoom disabled; fixed-height text boxes | Remove `maximum-scale`; `min-block-size` |
| 17 | Autoplay or moving content with no pause | Default off; pause control |
| 18 | Headings chosen for size; skipped levels | Real levels; style with CSS |
| 19 | Captions missing on video | Captions and transcript |
| 20 | Link text "click here" and "read more" | Text that makes sense out of context |

**Sources.** W3C: WCAG 2.2 and Understanding WCAG 2.2; ARIA 1.2; ARIA Authoring Practices Guide; WCAG 3.0 Working Draft (10 September 2026); "Making Content Usable for People with Cognitive and Learning Disabilities". WebAIM: Million 2026, Screen Reader User Surveys #11 (2026) and #10 (2024). WHO disability fact sheet (December 2026), vision (2019) and hearing (2021) reports. Deque (2021). US Federal Register, 20 April 2026 (DOJ) and 11 May 2026 (HHS). ETSI EN 301 549 V4.1.1 (2 September 2026). Apple and Android accessibility documentation; Microsoft Inclusive Design toolkit; GOV.UK Design System; Game Accessibility Guidelines.

## 18. Checks

- [ ] Every interactive element is a native element or has a role, a name, a state and keyboard behaviour
- [ ] Text meets 4.5:1 (3:1 for 18 pt or 14 pt bold), and component edges and focus indicators 3:1, measured
- [ ] A visible focus ring (2 px or more, 3:1) on every control, and no focused control hidden under a sticky element
- [ ] The page works at 200% zoom and at 320 CSS px wide with no two-dimensional scrolling, and with the 1.4.12 text spacing applied
- [ ] `<html lang>`, one `<main>`, a skip link, a unique `<title>`, and a logical heading outline
- [ ] Focus moves to the new content on route change and into and out of overlays
- [ ] Every image has an `alt` by purpose; every field a visible `<label>`; every icon button a name that contains its visible text
- [ ] Touch targets are at least 44 pt and never under 24 px; every drag has a non-drag alternative
- [ ] Single-character shortcuts can be turned off or remapped
- [ ] `prefers-reduced-motion`, `prefers-contrast` and `forced-colors` are handled; nothing flashes more than 3 times a second
- [ ] No time limit without warning and extension; no autoplaying motion without a pause control
- [ ] Video has captions and audio description where needed; no alert exists only as sound
- [ ] Login works with paste and a password manager and needs no cognitive test
- [ ] The 20-minute script was run with NVDA or VoiceOver, and automated checks run in CI
