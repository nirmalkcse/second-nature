# Improve: upgrading existing work

*The remediation playbook for a product, page or file that already exists: what to fix first and why, which change cures which symptom, the order of a full upgrade, and how to prove that nothing else moved.*

[review.md](review.md) is how to find what is wrong, [critique.md](critique.md) how to score it and [rubrics.md](rubrics.md) how to accept a finished piece; this file is what to do next, with `scripts/improve.mjs` doing the mechanical part. The rules it applies live in their own files, linked from every row below. Designing something new from a brief is in [workflows.md](workflows.md), not here.

## Contents

1. Triage: what to fix first
2. Symptom to fix
3. The order of a full upgrade
4. Running improve.mjs
5. Reading the output
6. What it fixes and what it only suggests
7. Fixing the suggestions by hand
8. Upgrading a UI you did not write
9. Decks, posters and documents
10. What a static pass cannot see
11. Checks

## 1. Triage: what to fix first

Fix in three bands, in this order, and finish a band before starting the next. The bands are the same severities the audit and the critique use, so a report, a ticket and a commit all speak one language.

| Band | What belongs in it | Why it goes first |
| --- | --- | --- |
| **Breaks trust** | Text people cannot read, a keyboard user who cannot see focus, zoom disabled, motion that ignores the system setting, controls with no name, a target too small to hit, a click handler on a `div`, a fake claim | Someone is excluded or misled now. Most items are also legal exposure under WCAG 2.2 AA (see [accessibility.md](accessibility.md) section 15) |
| **Feels cheap** | `transition: all`, animated layout, tight leading, text under 12 px, heading levels that skip, ease-in on responses, hover stuck on touch | The product works but reads as unfinished within a second, and people extend that judgement to everything else |
| **Polish** | Spacing off the scale, a scatter of near-equal radii and greys, literals where tokens exist, `z-index: 99999`, a wall of `!important`, px font sizes | Nothing is broken; the system is leaking. Fixing it makes every later change cheaper |

- **Within a band, fix what the most people meet first:** the shared button before the settings page, the body text style before one caption. A fix to a component pays out on every screen that uses it.
- **Responsiveness before appearance** inside the cheap band: a control that answers late feels worse than one that looks plain ([performance.md](performance.md)).
- **Do not polish what you will delete.** If the screen fails the subtraction test in [simplicity.md](simplicity.md), cut first, then fix what is left.
- **Stop when the next fix costs more than it returns.** A clean machine report is the floor; the last ten per cent of feel needs eyes and hands, not more rules (section 10).

## 2. Symptom to fix

People describe the problem, not the rule. Map the words to a cause, then to a change you can make today.

| What people say | Usual causes | Rule in improve.mjs | Read | Concrete change |
| --- | --- | --- | --- | --- |
| "Looks generic", "looks AI-made" | Gradient headline, purple-to-blue wash, stock framework colour, emoji icons, three identical cards, filler copy | `audit/gradient-text`, `audit/purple-gradient`, `audit/stock-palette`, `audit/emoji-icon`, `audit/filler-copy` | [originality.md](originality.md) sections 2 and 10 | Write the point of view, derive one accent from the subject (`node scripts/palette.mjs "<colour>"`), set the headline in a solid colour, rewrite the hero line so it could be false |
| "Feels sluggish", "janky" | `transition: all`, animated `height` or `top`, ease-in on responses, 600 ms and longer, motion on every hover | `transition-all`, `layout-animation`, `audit/ease-in`, `audit/long-duration` | [performance.md](performance.md) section 3, [motion.md](motion.md) section 4 | Name the properties; move with `transform` and `opacity`; 150 to 250 ms ease-out for menus, a spring for anything touched |
| "Cluttered", "busy" | Equal spacing everywhere, borders around every group, five accents, no primary action | `off-scale-spacing`, `scatter` | [simplicity.md](simplicity.md), [layout.md](layout.md) section 2 | Remove before restyling; less space inside a group than around it; one accent, one primary action per view |
| "Hard to read" | Grey text on white, 11 px captions, line-height 1.2, lines of 120 characters, light weights | `contrast`, `small-text`, `tight-leading`, `long-measure`, `audit/thin-weight` | [typography.md](typography.md) section 6, [color.md](color.md) section 7 | Text at 4.5:1 or more, body at 16 px or more, leading 1.5, `max-width: 65ch`, Regular weight or heavier |
| "Inconsistent", "patchy" | Seven radii, nine greys, ad-hoc shadows, literal values beside tokens, z-index arms race | `scatter`, `hardcoded-token`, `z-index-escalation`, `important-density` | [consistency.md](consistency.md) section 2, [systems.md](systems.md) sections 2 and 6 | Cluster the values into one scale each, name them as tokens, replace literals with `var()`; name the layers once |
| "Hard to use with a keyboard" | `outline: none`, clickable `div`s, no labels | `focus-removed`, `clickable-div`, `unlabelled-control` | [accessibility.md](accessibility.md) sections 6 and 7 | A `:focus-visible` ring, real `<button>` and `<a>`, a visible `<label>` per field |
| "Cheap-looking deck" | Template backgrounds, a dozen bullets per slide, topic titles, type too small for the room, clip art | (not code: see section 9) | [media/presentations.md](media/presentations.md) sections 3, 9 and 13 | Action titles that state the finding, one message per slide, the room's minimum type size, one chart treatment |
| "Busy poster" | Everything the same size, four typefaces, no single entry point, text that cannot be read at the viewing distance | (not code: see section 9) | [media/posters-outdoor.md](media/posters-outdoor.md) sections 1, 2 and 9 | One dominant element for the one-second read, size from the viewing distance, cut the copy to what the distance allows |
| "The app ignores my text size", "the icons say nothing to VoiceOver" (native app) | `.font(.system(size:))`, text in dp, `allowFontScaling={false}`, `TextScaler.noScaling`, icon-only buttons with no label, 32 pt targets, colours written in views | `native-text-scaling`, `native-missing-label`, `native-missing-role`, `native-touch-target`, `native-hardcoded-color`, `native-type-scale`, `native-reduced-motion`, `native-off-scale-spacing` | [platforms/apple.md](platforms/apple.md) section 3, [platforms/cross-platform.md](platforms/cross-platform.md) sections 2 to 4 | Text styles (`.body`, `MaterialTheme.typography`, `textTheme`), a spoken label on every icon-only control, 44 pt or 48 dp targets, theme colours. `.swift`, `.kt`, `.dart` and React Native files are read report-only: each finding prints the replacement code and nothing is edited |

## 3. The order of a full upgrade

When the brief is "make the whole thing better" rather than "fix these bugs", work in this order. Each step removes work from the ones after it, the same reasoning as the loop in the skill's entry file.

1. **Tokens.** Inventory every value in use (`improve.mjs` lists the scatter), cluster them, and name one scale each for space, radius, type, colour, elevation and motion ([systems.md](systems.md) section 2; `assets/tokens.css` as a starting set). Everything after this changes one line instead of forty.
2. **Type.** One family or a deliberate pair, a scale of five to seven steps, body at 16 to 17 px with leading near 1.5 and a 65ch measure ([typography.md](typography.md) sections 5 and 6).
3. **Spacing.** Re-space with the scale: less inside groups than between them, one rhythm per page ([layout.md](layout.md) sections 1 and 2).
4. **Colour.** Rebuild from one accent and tinted neutrals, light and dark, every text pair checked ([color.md](color.md); `scripts/palette.mjs`).
5. **Components.** Replace one-off controls with one component per job, each with every state ([components.md](components.md) section 1).
6. **Motion.** Remove motion that explains nothing, then tune what is left: springs for touch, short ease-out for the rest, a reduced-motion path ([motion.md](motion.md)).
7. **Copy.** Labels that say what happens, errors that say how to fix it, no filler ([writing.md](writing.md)).
8. **Accessibility.** A full pass last, as verification of everything above: keyboard, screen reader, zoom to 200 per cent, contrast sweep, reduced motion ([accessibility.md](accessibility.md) section 16).

Trust-breaking accessibility failures do not wait for step 8: they are fixed in triage (section 1). Step 8 is the proof, not the first time anyone looks.

## 4. Running improve.mjs

```bash
node scripts/improve.mjs src                          # report: grouped by severity, with a score
node scripts/improve.mjs src --diff > improve.patch   # the automatic fixes as a unified diff
git apply --check improve.patch && git apply improve.patch
node scripts/improve.mjs src --write --yes            # or apply in place; keeps <file>.bak
node scripts/improve.mjs src --json                   # schemaVersion 1, for CI and agents
node scripts/improve.mjs --rules                      # every rule, its severity and its source file
node scripts/improve.mjs src --only contrast,focus-removed
node scripts/improve.mjs src --skip scatter,audit     # --no-audit also leaves out the merged audit
```

**What it reads.** CSS, SCSS and Less (nesting, variables and mixins are read and left alone); HTML; Vue single-file components; Svelte; Angular templates and component `styles`; JS and TS with JSX (`className` strings, also inside `cn()` and `clsx()`, `style={{ }}` objects, styled-components and emotion templates); and Tailwind class lists anywhere they appear, mapped to the same rules (`text-gray-400` on `bg-white` is a contrast check, `p-[13px]` is spacing off the scale). Each language has a reader that produces one intermediate form, so a rule is written once (`scripts/improve/ir.mjs` documents the interface for adding a reader).

**Exit status:** 0 nothing found, 1 findings, 2 a usage error (an unknown flag or rule, a missing path, `--write` without `--yes`). In CI, run `--json` and fail the build on findings whose `severity` is `trust`.

**Project context.** Run it on the whole project rather than one file when you can: custom properties defined in one file are known in the others, so a literal that equals a token becomes `var()`. It only writes a token into a file that already reads that token family, because a self-contained page that never loads the tokens would lose the value.

## 5. Reading the output

Each finding has a rule id, a severity, the file and line, what it measured, and either **fix** (applied by `--diff` and `--write`) or **try** (a suggestion a person must judge), plus the library section that explains it.

| Field (`--json`) | Meaning |
| --- | --- |
| `schemaVersion` | 1. A breaking change to this shape raises it |
| `score` | 100 minus, for each rule, its weight times its count capped at three: 10 for breaks trust, 4 for feels cheap, 1 for polish (estimate: a summary for tracking one product over time, not a measurement to compare products) |
| `summary` | Counts by severity, how many are auto-fixable, how many remain after `--write` |
| `findings[].fix` | `{ auto: true, description }` when an edit exists, else `null` |
| `findings[].suggestion` | The change to make by hand, with numbers where they can be computed |
| `findings[].source` | `improve`, or `audit` for tells merged from `scripts/audit.mjs` (those marked `generic: true` are prompts to decide, not errors) |
| `notes` | Regions it could not parse and left untouched, and fixes it withheld |

A contrast finding that says "(the page background; this text may sit on another surface)" measured against the page because the rule sets no background of its own. Check where the text really sits before accepting the suggested colour: that is why it is not applied automatically.

## 6. What it fixes and what it only suggests

An edit is automatic only when it is an in-place substitution or insertion whose effect is the fix and nothing else. After editing, the file is read again; if any element, class list or stylesheet changed shape, every edit in that file is withdrawn and reported. A second run on the output finds nothing more to change.

| Rule | Automatic when | Otherwise suggests |
| --- | --- | --- |
| `contrast` | Text and background are set in the same block, list or style attribute: moves the lightness of one along its own hue in OKLCH (`ensureContrast` in `assets/color.js`), whichever needs the smaller change; a white or black label on a fill that would have to change a lot flips to the other label colour instead | A colour for text measured against the page, a translucent colour or a variable |
| `focus-removed` | Adds a `:focus-visible` rule after the reset (2 px outline, 2 px offset, black or white by the page background, or `--sn-accent`); in Tailwind adds `focus-visible:outline` classes | Inline styles, styled-component roots |
| `reduced-motion` | Appends a `prefers-reduced-motion: reduce` block to the last stylesheet; Tailwind `animate-bounce` and `animate-ping` become `motion-safe:` | Spinners and hover transforms, which need judgement |
| `transition-all` | Names the properties that the element's own `:hover`, `:focus` and state rules change; Tailwind `transition-all` becomes `transition` | When no state rule shows what changes |
| `tight-leading`, `long-measure` | Body-text selectors and `<p>` elements: 1.5, and `65ch` (or `--sn-measure`) | Containers, px leading, display text |
| `off-scale-spacing` | Within 6 per cent (at least 1 px) of a 4-point step or a spacing token | Values between steps, negative nudges, rem values |
| `hardcoded-token` | A literal exactly equal to a scale token the file can read | Never needed: equal values only |
| `zoom-disabled` | Removes `user-scalable=no` and `maximum-scale` below 2 | None |
| `layout-animation`, `small-text`, `px-font-size`, `scatter`, `tap-target-min`, `tap-target`, `img-alt`, `unlabelled-control`, `clickable-div`, `heading-skip`, `missing-lang`, `z-index-escalation`, `important-density` | Never: each needs a decision only the author can make (what the image says, which language, which element) | The concrete change, with the computed value where there is one |

Thresholds and their status: 4.5:1 and 3:1 (WCAG 2.2, SC 1.4.3); 24 by 24 CSS px (WCAG 2.2, SC 2.5.8, AA, with its spacing and inline exceptions) and 44 pt recommended (Apple HIG; Material uses 48 dp); 12 px floor for any text and 16 px for body (convention); leading 1.5 (the figure WCAG 2.2, SC 1.4.12 tests with); 45 to 75 characters (Bringhurst; grade C, a maxim: the reading-speed studies disagree, while preference for moderate lines is consistent); 4-point spacing (convention). Large text is 24 px, or 18.66 px bold, as in WCAG's definition.

Tailwind contrast uses the default palette of Tailwind CSS v3.4. Version 4 defines the same steps in OKLCH with slightly different values, and a project can override any of them, so a named class is a close estimate; arbitrary values such as `text-[#999]` are exact.

## 7. Fixing the suggestions by hand

The suggestions are the changes a tool must not guess. Each has a standard answer; the judgement is in choosing the content, not the code.

| Rule | Decide | Then write |
| --- | --- | --- |
| `img-alt` | What the image does here: informs, decorates, acts as a link or button, holds text, or carries data (the W3C WAI alt decision tree) | Informative: the information, not "image of". Decorative: `alt=""`. Functional: where it goes or what it does. Text: the text. A chart: a one-line summary in `alt` and the data in a table or caption beside it |
| `unlabelled-control` | The words a person would use for the field | A visible `<label for>`; `autocomplete` for personal data; keep the placeholder only as an example of the format |
| `clickable-div` | Does it go somewhere (`<a href>`) or do something (`<button type="button">`)? | The element, with its old look kept by the reset below |
| `heading-skip` | Where the section sits in the outline | The right level, styled by class so the look does not change |
| `missing-lang` | The language of the page's main text | `<html lang="en-GB">`; mark passages in another language with their own `lang` |
| `tap-target-min`, `tap-target` | Can the visible shape grow, or only the hit area? | `min-block-size` and `min-inline-size`, or the pseudo-element below |
| `px-font-size`, `small-text` | Which step of the type scale the text belongs to | The scale token (`--sn-text-*`), or the rem value the suggestion printed |
| `scatter`, `z-index-escalation` | How many steps the product really needs | One token per step, then replace each literal with its nearest token in a separate commit |

```css
/* A real button that looks exactly like the div it replaces. */
.card-button {
  appearance: none;
  font: inherit;
  color: inherit;
  text-align: inherit;
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
}

/* A 44 px hit area around a 20 px icon, without moving the layout. */
.icon-btn { position: relative; }
.icon-btn::after {
  content: "";
  position: absolute;
  inset: 50% auto auto 50%;
  inline-size: 44px;
  block-size: 44px;
  translate: -50% -50%;
}

/* Named layers instead of an arms race (convention). */
:root { --z-dropdown: 10; --z-sticky: 20; --z-overlay: 30; --z-modal: 40; --z-toast: 50; }
```

Keep neighbouring enlarged hit areas from overlapping: two 44 px areas on icons 32 px apart steal each other's taps. Where they would, space the targets instead, which WCAG 2.2, SC 2.5.8 also accepts.

## 8. Upgrading a UI you did not write

An agent improving someone else's interface is judged on two things: the result looks and works better, and nothing that worked before stopped working.

- **Preserve behaviour.** Change presentation, not logic. Keep element types, class names, ids, `data-*` attributes and component props that scripts, tests or analytics may depend on. Replacing a clickable `div` with a `button` is right, and is a behaviour change: do it as its own step, then run the tests.
- **Read before writing.** Find the existing tokens, components and motion values first; they outrank this library's defaults ([SKILL.md](../SKILL.md), "Match the effort to the request").
- **Small reviewable steps.** One rule or one component per commit: the automatic fixes as one commit, then each manual fix with its own message naming the rule. A reviewer can accept or revert each without untangling the rest.
- **Screenshots before and after,** at a phone width and a desktop width, in light and dark, of every screen touched. Compare them side by side; a fix that changed something you did not intend shows up here first.
- **Verify, in this order:** the project's own tests and type-check; `node scripts/improve.mjs <path>` again (the fixed findings are gone, nothing new appeared); `node scripts/audit.mjs <path>`; then the contrast sweep in the running page, once per appearance, because a static pass cannot see `color-mix()`, `light-dark()` or text over images:

```js
const { sweep } = await import('/contrast-sweep.js'); // tools/contrast-sweep.js, served beside the page
sweep(); // { checked, failing, groups: [{ text, ratio, need, where, count }] }
```

- **Report honestly.** List what was fixed automatically, what by hand, what was suggested and left, and what could not be verified (feel on a device, screen-reader output, real content lengths). Never call it accessible on the strength of a clean report.

**Do not** reformat files, reorder declarations, rename classes for taste, upgrade dependencies, or "while I am here" refactor. Each makes the diff harder to review and the regression harder to find.

## 9. Decks, posters and documents

The engine reads code. For slides, print and documents the same triage applies, done by eye against the rubric for the medium ([rubrics.md](rubrics.md) sections 4 to 9).

| Medium | Breaks trust | Feels cheap | Polish |
| --- | --- | --- | --- |
| Deck | Numbers without sources, unreadable charts, text below the room's minimum size | Topic titles instead of findings, bullet walls, template backgrounds, mixed chart styles | Alignment to the grid, one type scale, consistent source lines ([media/presentations.md](media/presentations.md)) |
| Poster, flyer | The essential fact (date, place, action) unreadable at the viewing distance | No single entry point, four typefaces, everything the same size | Margins, optical alignment, print bleed ([media/posters-outdoor.md](media/posters-outdoor.md)) |
| Document, report | Wrong or unsourced figures, inaccessible PDF (no tags, no reading order) | Long lines, cramped leading, inconsistent headings | Widows, numbering, table rules ([media/documents.md](media/documents.md)) |

When the deck or document is built from HTML (the templates under `templates/` are), run `improve.mjs` on the source as well: contrast, measure, leading and spacing rules apply to a slide exactly as to a page.

## 10. What a static pass cannot see

- **Feel.** Whether a spring settles well, whether a press answers fast enough, whether a gesture lands where it was going. Run it, record it, step through frames ([motion.md](motion.md) section 11).
- **Hierarchy and taste.** Whether the right thing is loudest, whether the page has a point of view. Use the eight questions in [review.md](review.md) and the scorecard in [critique.md](critique.md).
- **Computed colour.** Translucent text, `color-mix()`, `light-dark()`, text over images and gradients: the contrast sweep measures these in the browser.
- **Real content.** Long names, empty states, translations that run longer than the source language ([details.md](details.md) section 3).
- **Assistive technology.** Screen-reader output and switch access need a person with the tool ([accessibility.md](accessibility.md) section 16).

## 11. Checks

- [ ] Findings were fixed band by band: every breaks-trust item before any polish
- [ ] `node scripts/improve.mjs <path>` reports no breaks-trust finding, or each remaining one is listed with the reason it stays
- [ ] The automatic fixes were reviewed as a diff (`--diff`) before being applied
- [ ] The project's own tests and type-check pass after the change
- [ ] Before and after screenshots exist for each screen touched, at phone and desktop widths, light and dark
- [ ] The contrast sweep reports no failing text in either appearance
- [ ] Every interactive element shows a visible focus ring when reached by keyboard
- [ ] Motion stops or reduces with the system's reduced-motion setting on
- [ ] No element type, id, class or prop that code depends on changed without its own reviewed step
- [ ] Values that were scattered now come from one scale each, named as tokens
- [ ] The report back lists what was fixed, what was suggested and left, and what was not verified
