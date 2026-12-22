# Typography in depth

*How to choose, pair, scale, set and load type: the decisions that come before the CSS, then the CSS, then the fallbacks.*

[typography-color.md](typography-color.md) has the system fonts, platform sizes, tracking and leading basics and Dynamic Type; [premium.md](premium.md) section 6 has the finishing signals; [originality.md](originality.md) section 6 sets type as the main voice. This file goes deeper on choosing and setting a typeface, and on loading it without harm. Scripts other than Latin are in [internationalization.md](internationalization.md); text size and spacing as access needs are in [accessibility.md](accessibility.md). Support statements are as of December 2026 and say how they were checked.

**Goes further:** [type/setting](type/setting.md) (paragraphs, notes, figures, dashes and hyphens, set line by line) · [media/editorial](media/editorial.md) (type for long reading in print) · [media/posters-outdoor](media/posters-outdoor.md) (type at a distance) · [disciplines/type-design](disciplines/type-design.md) (lettering, families and licences) · [canon/visual-media-brand](canon/visual-media-brand.md) (type research, verified).

## Contents

1. Choose by the job
2. A classification that predicts behaviour
3. Pairing
4. Twenty-odd typefaces that are free to ship
5. Scales
6. Setting text: measure, leading, spacing, alignment
7. Wrapping, hyphenation and trimming: support
8. Tracking, small caps, all caps
9. OpenType features worth using
10. Variable fonts
11. Micro-typography
12. Legibility research, graded
13. Dark mode
14. Loading, fallbacks and multiple scripts
15. Controls and tables versus prose
16. A complete type system
17. Checks

## 1. Choose by the job

Set the real content at the real size on the real device before deciding. A specimen shows what the designer wanted; your headline shows what you will get (Butterick, *Practical Typography*; Bringhurst, *The Elements of Typographic Style*). Then test the candidate against these properties.

| Property | What to look at | Why it matters |
| --- | --- | --- |
| Surface | What it is read on, how small, how well lit: gloss, newsprint, a cheap label, a phone outdoors | Ask this first. Hairlines and fine tapers fail on rough paper and coarse screens; blunt serifs and open counters survive (Bringhurst §6.1; McNeil 2017) |
| Text or display | Text faces have moderate contrast, open spacing and sturdy hairlines. Display faces have finer detail, tighter fit and more contrast | A display face at 15 px breaks up; a text face at 80 px looks heavy and loose |
| x-height | Tall (about 0.52 em or more) reads larger at the same size and survives small sizes. Low gives elegance and needs more size | Two faces at one `font-size` can differ by a full size step in apparent size |
| Apertures | Open (c, e, a, s with wide mouths) against closed | Open apertures stay distinct at small size and low resolution |
| Stroke contrast | Low (even strokes) for screens and small sizes; high for large display and print | Hairlines vanish on low-density screens and in dark mode |
| Width | Normal, plus condensed and expanded cuts if you need them | A family with a width axis lets one family serve tables and headlines |
| Character set | Every language, symbol and currency you will show; check the real strings, including names | A missing glyph falls back to another font mid-word and looks broken |
| Numerals, small capitals | Tabular, proportional, lining, old-style, slashed zero; `smcp` and `c2sc` in the font file | Data and prices need tabular lining figures; prose can use old-style. Read the file: variable versions often drop features the static ones have |
| Weights and optical sizes | At least regular, medium and semibold; an `opsz` axis for display use | Faces with few weights force faux bold, which distorts (typography-color.md, section 6) |
| Italic | A real italic or a true oblique, not a slanted roman | Synthesised italic is the commonest tell of an unconsidered stack |
| Licence | Web embedding permitted, no per-view fees, self-hosting allowed | A font that cannot be self-hosted costs a third-party request and a privacy review |

- **Decide the jobs first:** body text, interface labels, headlines, numerals, code. Often one family does all of them; a second face needs a job the first cannot do.

## 2. A classification that predicts behaviour

Use the classes as a first guess at tone and fitness (after Lupton, *Thinking with Type*). Bringhurst finds labels such as old style, transitional and modern vague and sorts by period instead. The tones are convention, with no measured effect beyond the general finding that type shifts how a text is read. Names mislead as well: many fonts called Garamond follow a later, different design, so judge the drawing.

| Class | Look | Tends to say | Fitness |
| --- | --- | --- | --- |
| Humanist sans | Classical proportions, open apertures, varied widths; strokes often nearly even | Warm, approachable, literate | Long interface text, health, education, public services |
| Early grotesque | Slightly uneven: pinched joins, angled endings | Practical, human, unbranded | News, galleries, trades, civic work |
| Neo-grotesque | Even, compact, level endings, often closed apertures | Neutral, institutional, efficient | Interface, data, transport; the safest voice and the most generic |
| Geometric sans | Circle and square construction, single-storey a in some | Modern, friendly, brand-led | Headlines and short labels; less comfortable for long text |
| Old-style serif | Diagonal stress, bracketed serifs, low contrast | Bookish, human, calm | Long reading, editorial, trust |
| Transitional serif | More vertical stress, sharper serifs | Authoritative, clear | Reading and news; a robust workhorse |
| Modern (Didone) serif | Extreme contrast, hairline serifs | Fashion, luxury, high culture | Large display, or a family with an `opsz` axis, whose small cuts are sturdier. A single display cut fails small and on low-density screens |
| Slab serif | Thick, uniform slab serifs | Sturdy, friendly, industrial | Headings and short text. Humanist slabs with a true italic also carry long text, on poor paper and weak screens |
| Monospace | Fixed advance | Technical, exact | Code, identifiers, aligned data; not prose |
| Display and script | Distinct personality | Whatever it was drawn to say | One headline or a wordmark; never interface text |

**Look at the letters, not the label.** Four features predict behaviour better than a class name (after Bringhurst, chapter 7):

- **Axis:** the thin parts of o and e. Slanted reads as written and moving, vertical as composed and formal.
- **Contrast:** low survives small sizes and bad output; high needs size, smooth paper or a dense screen.
- **Aperture:** the mouths of c, e, a and s. Open stays clear when small.
- **Italic:** redrawn letters speak; a sloped roman only whispers.

## 3. Pairing

Most interfaces need one family. When a second face has a job, pick a pairing rule and run the tests.

- **One family, many roles.** Use weight, size, width and optical size for contrast. It cannot clash and it loads once. A family with an `opsz` axis gives a display cut and a text cut in one file (section 10).
- **For text beside text, share the skeleton.** Pair a serif and a sans with the same axis, aperture and proportions, then match x-height, weight and width (Bringhurst §6.5.5). Old-style serif with humanist sans; transitional serif with neo-grotesque; high-contrast vertical serif with geometric sans (the parallel classes are Lupton's, p. 42).
- **For a display line, contrast is allowed.** One loud face for a title or a flag may differ strongly from the text, in small amounts. It should push the text face's character further, not contradict it (Bringhurst §6.5.3, §6.5.4). What fails is the near miss: two faces almost alike in one role.
- **Superfamilies.** A serif, a sans and a mono drawn together (IBM Plex, Source) share proportions and metrics by design. This is the lowest-risk pairing for harmony. If you want contrast, check that people can tell the two apart.

**Tests for a pairing.** Set a real heading above two paragraphs, then:

1. Squint: the levels should separate by structure, not only by size.
2. Match x-height: set both faces at one size; adjust the second with `size-adjust` or `font-size-adjust` until the lowercase heights agree.
3. Match colour: the text blocks should have the same grey at arm's length. Adjust weight before size.
4. Swap roles: if nobody notices, the second face is not earning its place. Use one family.
5. Dark mode and 200% zoom: re-run 1 to 3.

## 4. Twenty-odd typefaces that are free to ship

Licence evidence from this session: the families below are directories under `ofl/` in the `google/fonts` repository (directory listing fetched December 2026), which is where that repository keeps SIL Open Font License fonts. For Inter, Fraunces, Recursive, Atkinson Hyperlegible Next and Roboto Flex the family's `METADATA.pb` also states `license: "OFL"`, and the directories for Instrument Sans, Bricolage Grotesque, Source Serif 4, Newsreader and JetBrains Mono each hold an `OFL.txt` (GitHub listing, 3 December 2026). Axes marked verified come from those font file names or metadata. The OFL permits use, embedding, self-hosting and redistribution with the licence; it does not allow selling the font alone and reserved font names restrict renamed derivatives. Read the licence file in each download. Fontshare's free licence could not be fetched this session, so no Fontshare face is listed: verify it on the foundry's page before use (unverified).

| Typeface | Class | Good for | Note |
| --- | --- | --- | --- |
| Inter | Neo-grotesque | Interface text, data; `opsz` and `wght` axes (verified in metadata) | So common it reads as a default: choose it for a tool, not for a brand |
| Source Sans 3 | Humanist sans | Long interface text, forms, documentation | Part of the Source superfamily with Source Serif and Source Code |
| IBM Plex Sans | Grotesque with character | Enterprise and technical products | Pairs with Plex Serif and Plex Mono, drawn together |
| Public Sans | Neo-grotesque | Government and civic interfaces | Neutral and clear; a good Inter alternative |
| Atkinson Hyperlegible Next | Grotesque, altered for legibility | Reading by low-vision people; distinct letterforms | Designed for legibility by the Braille Institute; `wght` axis (verified) |
| Instrument Sans | Grotesque | Interface and marketing text with a modern edge | `wdth` and `wght` axes, roman and italic (verified) |
| Manrope | Geometric sans | Short UI text, numerals, headings | Very widespread in templates |
| Bricolage Grotesque | Display grotesque | Headlines with warmth and irregularity | `opsz`, `wdth` and `wght` axes (verified) |
| Space Grotesk | Display grotesque | Technical headlines | Now so common on tech pages that it reads as a default |
| Source Serif 4 | Transitional serif | Long reading; `opsz` and `wght` axes (verified) | Robust at small sizes |
| Newsreader | Old-style serif | Editorial text and headlines; `opsz` and `wght` axes (verified) | Made for on-screen reading |
| Literata | Sturdy serif, old-style and Scotch mixed | Long-form text on screens | Made for e-reading |
| EB Garamond | Old-style serif | Book-like text at large and medium sizes | Fine strokes: avoid below about 16 px |
| Fraunces | Soft old-style, display | Display and brand; axes `opsz`, `wght`, `SOFT`, `WONK` (verified) | Strong personality: for headings, not body |
| Instrument Serif | Condensed display serif | One large headline | Single weight: use only large |
| Playfair Display | Transitional serif, high contrast | Large editorial headings | Over-used for "elegant": choose with a reason |
| JetBrains Mono | Mono | Code and identifiers; tall x-height; `wght` axis (verified) | Has ligatures you can switch off |
| Roboto Flex | Neo-grotesque, variable | One variable family with width, weight, optical size and grade | Thirteen axes in its metadata (verified): `wght`, `wdth`, `opsz`, `slnt`, `GRAD` and eight parametric ones |
| Recursive | Variable, sans to mono | Interface that mixes prose and code; axes `MONO`, `CASL`, `CRSV`, `slnt`, `wght` (verified) | One file covers sans, mono and casual forms |

- **Check for a complete kit before approving a face:** true italic, a drawn bold, small capitals, old-style and tabular figures. List what the job needs, then read the font file; the table above does not record it.
- **Prefer range and quality over fashion:** a face with a real italic, tabular figures and several weights beats a fashionable one with a single weight.
- **A fallback is part of the choice** (section 14): pick the face and its system fallback together.
- **Do not ship Apple's San Francisco or New York on a website**; use the generic `system-ui` (typography-color.md, section 1).

## 5. Scales

A scale is a short list of sizes with steps that cannot be mistaken for accident (Brown 2011; Bringhurst on scales). Near-equal sizes read as errors.

| Context | Ratio | Why |
| --- | --- | --- |
| Dense interface, tools | 1.125 to 1.2 | Small steps keep many levels in a small space |
| Content and documentation | 1.25 to 1.333 | Clear levels without large jumps |
| Editorial and marketing | 1.5 | Strong, quick hierarchy |
| One hero line | 2 or more, on one element only | Contrast of extremes is the signal (originality.md, section 6) |

Ratios are conventions (estimate). Pick 4 to 6 sizes for a product and name them by role. The shipped tokens run from `--sn-text-caption` (12 px) to `--sn-text-hero`.

**Two strands give finer steps.** Interleave a series with its double: 10, 12, 16, 20, 26, 32, 42, 52 px. Steps alternate near 1.24 and 1.31, and every second one is about 1.618 (after Bringhurst §8.2). Take column widths and gaps from the same list.

**Fluid type.** Interpolate between two sizes with `clamp()`, and always include a `rem` term so that the browser font-size setting and zoom still change the result. A pure `vw` value does not scale under zoom (WCAG 2.2, SC 1.4.4: text must resize to 200% without loss; Smashing Magazine and Utopia discuss the method).

```css
/* 2.5rem up to a 25rem viewport, 4.5rem from about 81rem: slope and intercept from the two points */
--sn-text-display: clamp(2.5rem, 1.6rem + 3.6vw, 4.5rem);
```

- **Fluid for display sizes, fixed for body and controls.** Body that changes with the window is rarely needed and makes tests harder.
- **Test at 200% zoom and at a 32 px browser default:** the maximum must be at most about 2.5 times the minimum so that zooming still enlarges the text (the guideline commonly given for WCAG 1.4.4 and `clamp()`; convention).

## 6. Setting text: measure, leading, spacing, alignment

| Property | Value | Why |
| --- | --- | --- |
| Measure | 45 to 75 characters, about 66 ideal: `max-inline-size: 30em` on the element with the text size | Bringhurst §2.1.2: about 30 times the type size. 40 to 50 in multiple columns, never over 80 |
| Line height, body | 1.4 to 1.6 | Longer lines need more; large x-height needs more |
| Line height, headings | 1.05 to 1.25 | Tighten as size grows; descender collisions are the limit |
| Line height, captions and labels | 1.3 to 1.4 | Small text needs air, but single lines need less |
| Paragraph spacing | 0.5 to 1 line, with no first-line indent; or an indent with no gap, never both | Butterick: use one signal for a new paragraph |
| Alignment | Left-aligned (start-aligned) with a ragged right | Even word spaces; justified text without hyphenation makes rivers |
| Text spacing resilience | Nothing breaks when line height is 1.5, paragraph spacing 2 times, letter spacing 0.12 em, word spacing 0.16 em | WCAG 2.2, SC 1.4.12 |

- **`ch` misleads.** It is the width of the zero, and a zero is wider than an average letter. `65ch` gave 73 characters a line in Segoe UI and 86 in Georgia; `30em` gave 62 in both, 70 at most (tested in Chrome; `65ch` held 73 to 91 across thirteen faces). This is why `--sn-measure` is `30em`.
- **Good rag:** avoid a very short line followed by a long one, and avoid stacked hyphens; `text-wrap: pretty` helps where supported (section 7).
- **Justify only with hyphenation, a set language and at least 40 characters a line,** better 60 (Bringhurst §2.1.2). Otherwise leave it ragged; ragged text works down to about 30.
- **Flush right** suits short captions and side notes tied to an object on their right. **Centred** suits a few lines broken by meaning; over three lines it turns stiff (Lupton, p. 85).
- **Three cues per level at most, one inside a sentence** (Lupton, p. 94): size, weight, style, case, colour, indent and space all count.

## 7. Wrapping, hyphenation and trimming: support

Checked this session against the caniuse data and MDN browser-compat data (December 2026), except where marked.

| Feature | Use | Support | Fallback |
| --- | --- | --- | --- |
| `text-wrap: balance` | Headings, captions, short blocks | Chrome 114, Firefox 121, Safari 17.5. Limited to six lines in Chromium and ten in Firefox (MDN) | A narrower `max-inline-size` |
| `text-wrap: pretty` | Paragraphs: avoids a short last line | Chrome 117, Safari 26; not in Firefox (web-features, 3 December 2026) | Harmless where missing |
| `hanging-punctuation: first last` | Quotes in the margin | Safari only: `force-end` from 16.4, straight quotes too from 26.5 (MDN data) | A negative `text-indent` tuned to the face (estimate) |
| `text-box: trim-both cap alphabetic` | Centre a label by its capitals; remove built-in space | Chrome 133, Safari 18.2, Firefox 154, August 2026 (MDN data; web-features had not yet marked it Baseline) | Harmless where missing; the box stays taller |
| `hyphens: auto` | Narrow and justified columns | All engines unprefixed since Safari 17, September 2023 (web-features), with the language set on the element; which languages have a dictionary varies by browser (from memory) | Manual `&shy;` in rare long words |
| `hyphenate-limit-chars: 6 2 3` | Shortest word, letters kept, letters carried | Chrome 109, Firefox 137, Safari 27.3 (MDN data). `hyphenate-limit-lines` is Safari only, without a prefix from 27.3 | The browser's own limits |

- **Hyphenate justified or narrow text, not ordinary ragged text** ([type/setting.md](type/setting.md) section 2).
- **`text-wrap: balance` is for lines, not columns:** do not apply it to long prose; use `pretty` there. `pretty` costs more layout time on long text, so do not apply it to a huge list (MDN notes the speed cost).
- **Set `lang` on `<html>`** and on foreign-language spans: it drives hyphenation, quote forms and font selection.

## 8. Tracking, small caps, all caps

- **Tracking depends on size.** Tighter as size grows, looser as it shrinks (typography-color.md, section 3 has the table). Use `em`, so it follows the size.
- **All caps need tracking.** Add +0.05 to +0.1 em in text (Bringhurst §2.1.6; Butterick gives 5 to 12%), up to +0.2 em for a few display words with more line space. Capitals are designed to sit next to lower-case letters; in a row they are cramped (Butterick).
- **Do not letter-space lower-case body text.** Exceptions: very small sizes, codes read one character at a time, and up to +0.01 em as a deliberate open texture (suggestion). Never italics.
- **Use real small caps** (`font-variant-caps: all-small-caps`, `font-synthesis: none`) for abbreviations and run-in labels; faked ones are too light (premium.md, section 6).
- **Short all-caps labels only.** Long runs of capitals are slower to read (Tinker 1963, grade B; section 12).

## 9. OpenType features worth using

Use the dedicated CSS properties. `font-feature-settings` is a last resort: it overrides rather than merges, so setting one feature there can switch off others set by other properties, and it cannot be inherited cleanly (MDN).

| Need | CSS | Notes |
| --- | --- | --- |
| Aligned digits in tables, counters, prices | `font-variant-numeric: tabular-nums lining-nums` | Fixed-width digits stop columns shimmering |
| Digits in running prose | `font-variant-numeric: oldstyle-nums proportional-nums` | Lower-case-height figures blend with text; only if the face has them |
| Slashed or dotted zero | `font-variant-numeric: slashed-zero` | Separates 0 from O in codes and IDs. In Danish, Norwegian and mathematics it can pass for ø or φ |
| True fractions | `font-variant-numeric: diagonal-fractions` | Restyles any figures around a slash, dates too: put it on a `<span>` around the fraction |
| Raised note numbers | `font-variant-position: super` | Drawn figures. Chrome and Safari do nothing when the font lacks them, so keep a fallback ([type/setting.md](type/setting.md) section 7) |
| Ligatures | `font-variant-ligatures: common-ligatures` (default). `no-common-ligatures` in code | Turn off where fi or `->` would mislead |
| Kerning | `font-kerning: normal` | On by default in current engines; state it for clarity |
| Stylistic sets, swashes | `font-variant-alternates: styleset(alt) swash(fancy)`, with the names defined first (below), or `font-feature-settings: "ss01"` | It takes a name, never a number: a bare 1 is invalid and ignored. Set numbers vary per font |
| Decorative joins (ct, st) | `font-variant-ligatures: discretionary-ligatures` | Titles and quotations only |
| Case-sensitive forms | `font-feature-settings: "case" 1` | No dedicated CSS property: this is a legitimate use of the fallback |
| Small caps | `font-variant-caps: small-caps` or `all-small-caps` | Needs a font with `smcp` and `c2sc` |

```css
@font-feature-values "Bona Nova" { @swash { fancy: 1; } @styleset { alt: 1; } }  /* family name as in font-family */
.name { font-style: italic; font-variant-alternates: swash(fancy); }  /* its swashes are in the italic file */
.table-num { font-variant-numeric: tabular-nums lining-nums slashed-zero; }
.code      { font-variant-ligatures: no-common-ligatures; }
.caps-label{ font-feature-settings: "case" 1; text-transform: uppercase; letter-spacing: 0.06em; }
```

Check that the font has the feature before relying on it: a feature the face lacks does nothing. Inspect with the browser's font panel or a font tool.

## 10. Variable fonts

One file holds a design space. Registered axes are `wght`, `wdth`, `opsz`, `ital` and `slnt`; fonts add custom axes in capitals, such as `GRAD` (grade) and `SOFT` (MDN, OpenType specification).

| Axis | CSS | Use |
| --- | --- | --- |
| `wght` | `font-weight: 300 800` in `@font-face`, then any value | Any weight, including 450; a fine-tuning range for dark mode |
| `wdth` | `font-stretch: 75% 125%` | A narrow cut in tables, a wide one in headlines |
| `opsz` | `font-optical-sizing: auto` (default) | The browser sets the optical size from the font size. Never turn it off; you lose the display cut |
| `slnt`, `ital` | `font-style: oblique 0deg 10deg`, or `italic` | Slant is continuous; italics usually come as a separate axis or file |
| `GRAD` | `font-variation-settings: "GRAD" -25` | Changes stroke weight without changing width, so text does not reflow |
| Custom axes | `font-variation-settings: "SOFT" 50` | Last resort: there is no CSS property for them |

- **Declare ranges** in `@font-face` (`font-weight: 100 900`) or the browser clamps requests to the default.
- **Use `font-variation-settings` only for custom axes.** For the registered ones use the property: `font-variation-settings` overrides cascading properties and is not inherited well.
- **Animating an axis repaints and re-lays-out text** on every frame. Animate `wght` or `wdth` only on short single-line labels, for a very short time, or not at all; animate `opacity` or `transform` instead (cost reasoning: each frame needs new glyph outlines and, for width and weight, new line breaks; estimate, not measured here).

## 11. Micro-typography

| Detail | Do | Why |
| --- | --- | --- |
| Quotes | Curly: “ ” and ‘ ’. The apostrophe is ’ | Straight quotes are typewriter marks (Butterick) |
| Dashes | Hyphen for compounds, en dash for ranges and relationships (2020–2026). For an aside, a spaced en dash or a closed em dash: both are correct, so follow the house style and use one | Each has a meaning. This library's own prose uses no em dashes |
| Ellipsis | One character … or three dots with hair spaces | Consistent spacing |
| Signs | × not x, − not a hyphen, ′ and ″ for feet and minutes, ° not º, ’90s not ‘90s | The full table is in [type/setting.md](type/setting.md) section 14 |
| Non-breaking space | Between a number and its unit (`16&nbsp;px`), after a short word at the line end, inside names and dates | A split unit reads as a mistake |
| Short last line | `text-wrap: pretty`; never half a word or one word under four letters | It breaks the shape. This is not a widow or an orphan: those are single lines stranded at the top or foot of a printed page |
| Numerals in text | Words for one to nine, digits from 10 (a style convention) | Choose one rule and keep it. Always digits for data and UI counts |
| Dates | Unambiguous: 3 Dec 2026, or the locale format through `Intl.DateTimeFormat` | `03/12/2026` means two dates |

Do not fix punctuation by hand in dynamic strings: format with `Intl` and keep typographic punctuation in the string resources ([writing.md](writing.md)).

## 12. Legibility research, graded

| Claim | Grade | What is true |
| --- | --- | --- |
| Serif or sans is more readable on screen | **D** as a general claim | Reviews find no reliable difference once size, spacing and resolution are controlled. Choose by the job and the screen. Convention: a text face with open shapes and generous spacing |
| Size and spacing matter more than family | **B** | Reading speed holds across a wide range of sizes and falls off below a critical print size; for people with low vision, larger sizes and more spacing help (Legge & Bigelow 2011) |
| Lower-case reads faster than all caps | **B** | Tinker (1963) measured slower reading of all-capital text. The studies are old and used print; the direction has held in later work. Short capital labels are fine |
| Word shape (the "bouma") drives reading | **D** | Readers identify letters in parallel and use them to recognise words; the outline-shape account is not supported (Larson 2004) |
| Special fonts for dyslexia help | **B**, mostly no | Studies of OpenDyslexic and similar fonts show no reliable reading gain; larger letter and word spacing does help some readers (Wery & Diliberto 2017; Marinus et al. 2016, both from memory) |
| Line length of 45 to 75 characters is best | **C** | A maxim from print (Bringhurst). Screen studies show speed rises with longer lines while comprehension can fall, and one found about 55 best ([perception.md](perception.md) section 5); keep the range as the default |

These grades come from memory except where cited; treat the citations as pointers and read the source before quoting a number. The practical conclusion: spend effort on size, spacing, contrast and measure, not on a "readable" family.

## 13. Dark mode

Light text on a dark ground looks bolder and blurs slightly, a halation effect from bright strokes on dark: the eye spreads the light (convention; the cause is optical). Compensate in small steps.

- **Lower weight a little:** 400 to 380 on a variable face, or reduce `GRAD` (grade) where the family has it. Not below 300 for small text.
- **Raise size or line height** by 2 to 5 percent for long reading (estimate).
- **Off-white text, not pure white,** and keep contrast at 4.5:1 or more for body ([typography-color.md](typography-color.md), section 9).
- **Avoid thin hairlines and thin weights** at small sizes; they vanish.
- **Test on a real device, at night.** Screens differ.

## 14. Loading, fallbacks and multiple scripts

**Formats.** Ship WOFF2 only: all current engines support it, and it compresses better than WOFF (convention; check the support table for your audience if you must support very old browsers).

**Self-host.** Serve the files from your own origin or CDN. A third-party font host adds a connection, may expose visitors' addresses to another party, and no longer buys shared caching, because browser caches are partitioned by site (web.dev). Self-hosting is allowed under the OFL.

**Subset.** Include only the scripts and features used. Split by script with `unicode-range` so a browser downloads only what a page needs:

```css
@font-face {
  font-family: "Body"; font-weight: 100 900; font-style: normal; font-display: swap;
  src: url("/fonts/body-latin.woff2") format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0300-036F, U+2000-206F, U+20AC, U+2116, U+2122, U+2212;
}
@font-face {
  font-family: "Body"; font-weight: 100 900; font-style: normal; font-display: swap;
  src: url("/fonts/body-latin-ext.woff2") format("woff2");
  unicode-range: U+0100-02BA, U+1E00-1EFF;
}
```

**Match the fallback to stop layout shift.** A web font that loads late replaces a system font with different metrics, and the text moves (Cumulative Layout Shift). Declare a local fallback scaled to match:

```css
@font-face {
  font-family: "Body Fallback"; src: local("Arial");
  size-adjust: 104%; ascent-override: 92%; descent-override: 24%; line-gap-override: 0%;  /* values are measured per font pair: use a tool */
}
:root { --sn-font: "Body", "Body Fallback", system-ui, sans-serif; }
```

`size-adjust` is in all engines: Chrome 92, Firefox 92 and Safari 17, September 2023 (MDN data). `ascent-override`, `descent-override` and `line-gap-override` are in Chrome 87, Firefox 89 and Safari 27.3, released 14 December 2026 (MDN data). In older Safari only `size-adjust` works: the width of the text matches and the line height can still move. Frameworks (Next.js `next/font`, Fontaine and similar) compute the numbers from the font files.

| `font-display` | Behaviour | Use |
| --- | --- | --- |
| `swap` | Extremely small block period, then swap whenever the font loads | Body text with a matched fallback: the default |
| `optional` | Extremely small block period and no swap: the font is used only if it was ready | Best for avoiding shift; the first visit may show the fallback. Good with preload |
| `fallback` | Extremely small block period, then a short swap period | A compromise |
| `block` | A short block period of invisible text, then swap whenever the font loads | Icon fonts only; never for text |

The period names are MDN's. The lengths are from memory: about 100 ms for "extremely small" and about 3 s for "short", as the specification recommends.

- **Preload only the one or two files used above the fold:** `<link rel="preload" href="/fonts/body-latin.woff2" as="font" type="font/woff2" crossorigin>`. The `crossorigin` attribute is required even for same-origin fonts, or the file downloads twice (web.dev).
- **Per script stacks:** list a face for each script you support, then a generic: `font-family: "Body", "Noto Sans JP", "Noto Sans Arabic", system-ui, sans-serif`. Match `lang` and set line height larger for scripts with tall marks.
- **Fallback is real design:** `system-ui` or a close system face, tested, not left to chance.

## 15. Controls and tables versus prose

| Where | Rule | Why |
| --- | --- | --- |
| Buttons, tabs, labels | Medium or semibold, one line, sentence case, no letter-spacing on lower case, `text-box: trim-both cap alphabetic` where supported | Short labels need weight and exact centring |
| Form fields | Input text at 16 px or more on mobile; `font: inherit` for inputs | Below 16 px iOS Safari zooms the page on focus; inputs do not inherit the font by default |
| Tables and data | `tabular-nums`, right-align numbers, a smaller size, medium header weight | Digits line up and compare ([components/data.md](components/data.md)) |
| Prose | Measure, leading and rag of section 6 | Long reading is a different job from scanning |

## 16. A complete type system

```css
:root {
  --sn-font: "Body", "Body Fallback", system-ui, -apple-system, "Segoe UI Variable Text", sans-serif;
  --sn-font-display: "Display", "Display Fallback", var(--sn-font);
  --sn-font-mono: ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace;
}
html { font-family: var(--sn-font); font-size: 100%; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body {
  font-size: var(--sn-text-body); line-height: var(--sn-leading-body);
  letter-spacing: var(--sn-tracking-body); font-optical-sizing: auto; font-kerning: normal;
  font-synthesis: none;
}
h1, h2, h3 { font-family: var(--sn-font-display); text-wrap: balance; line-height: var(--sn-leading-tight); }
h1 { font-size: var(--sn-text-display); letter-spacing: var(--sn-tracking-display); font-weight: 560; }   /* weight falls as size rises */
h2 { font-size: var(--sn-text-title-1); letter-spacing: var(--sn-tracking-title); font-weight: 600; }
h3 { font-size: var(--sn-text-title-3); letter-spacing: var(--sn-tracking-title); font-weight: 640; }
p, li { max-inline-size: var(--sn-measure); text-wrap: pretty; hyphens: manual; }
small, .sn-caption { font-size: var(--sn-text-caption); letter-spacing: var(--sn-tracking-caption); line-height: 1.35; }
table, .sn-num { font-variant-numeric: tabular-nums lining-nums; }
code, kbd, samp { font-family: var(--sn-font-mono); font-size: 0.92em; font-variant-ligatures: none; }
input, button, select, textarea { font: inherit; }
button, .sn-label { text-box: trim-both cap alphabetic; font-weight: 560; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) body { font-weight: 380; } }
:root[data-theme="dark"] body { font-weight: 380; }
```

- **Long reading** has its own optional layer, `assets/prose.css` (class `sn-prose`): rhythm, indents, side notes, initials, figures and print.
- **Weight against size:** a brand may want a heavy headline. Then keep one weight for all levels rather than raising it step by step.
- **Names, not numbers:** components ask for `--sn-text-*` tokens; sizes change in one place.
- **Why `font-synthesis: none`:** a missing weight or italic then shows honestly instead of a distorted fake.

**Sources.** Bringhurst, *The Elements of Typographic Style*; Lupton, *Thinking with Type*; McNeil, *The Visual History of Type* (2017); Butterick, *Practical Typography*; Hochuli, *Detail in Typography*; Rutter, *Web Typography*; Brown, "More Meaningful Typography" (A List Apart 2011); Legge and Bigelow, "Does print size matter for reading?" (Journal of Vision 2011); Tinker, *Legibility of Print* (1963); Larson, "The Science of Word Recognition" (Microsoft, 2004); MDN; web.dev; WCAG 2.2; caniuse and MDN compat data (fetched December 2026); the `google/fonts` repository.

## 17. Checks

- [ ] No more than two families on the page, each with a stated job, and a real italic and bold where used (no synthesis).
- [ ] The real headline and a long label were set in the chosen face at the real size before the face was approved.
- [ ] Body text is 16 px or more, line height 1.4 to 1.6, and lines counted on the page hold 45 to 75 characters.
- [ ] Display sizes use `clamp()` with a `rem` term, and the page still enlarges at 200% zoom with no clipped or overlapping text.
- [ ] Digits in tables, prices and counters use `tabular-nums lining-nums`.
- [ ] All-caps text is short, tracked +0.05 to +0.1 em; lower-case body text is not letter-spaced.
- [ ] `lang` is set; quotes, dashes, ellipses and unit spaces are typographic; no one-word last lines in headings or paragraphs.
- [ ] Each used OpenType feature exists in the font; `font-feature-settings` appears only for features with no dedicated property.
- [ ] Web fonts are self-hosted WOFF2, subset, with `font-display` set, a size-matched local fallback, and at most two preloaded files.
- [ ] Layout shift from the font swap is measured and near zero; checked with throttled network.
- [ ] Dark mode type was viewed on a real screen: weight and size adjusted, no vanishing hairlines.
- [ ] Every typeface has a licence file in the repository that allows web embedding.
- [ ] Support-dependent properties (`text-box`, `hanging-punctuation`, `text-wrap: pretty`) have a harmless fallback.
