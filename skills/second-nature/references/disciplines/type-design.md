# Type design and lettering

*Choosing type for a brand or product, drawing custom lettering, using variable fonts and other scripts, licensing, file formats and proofing: the decisions a working designer makes about letters before and after the CSS.*

[typography.md](../typography.md) covers choosing, pairing, scaling, setting and loading type for screens, and [typography-color.md](../typography-color.md) the system fonts and platform sizes; this file sits one step earlier and one step deeper, at the brand decision, the drawn wordmark, the licence and the font file. Logo construction is in [identity.md](../identity.md) sections 3 to 5, shape language in [shape.md](../shape.md), and script-specific setting rules (line breaking, no tracking in Arabic) in [internationalization.md](../internationalization.md) section 4. Not covered: hinting, interpolation masters and the engineering of a full retail family, which belong in a font editor's own documentation.

## Contents

1. Choosing type for a brand or product
2. Building a family's roles
3. Custom lettering for a logotype
4. Drawing letters as vectors
5. Variable fonts and optical sizes in use
6. Scripts beyond Latin: support checks
7. Licensing in practice
8. File formats and subsetting
9. Testing a typeface: proofs, waterfall, specimen
10. Checks

## 1. Choosing type for a brand or product

Decide the voice, the media and the languages first, then shortlist three to five families, then set real content (typography.md section 1 has the property-by-property test). The voice column is convention: type shifts how a text is read, but no study maps a class to an adjective reliably.

| Voice | Main medium | Start from | Language support to confirm | Watch |
| --- | --- | --- | --- | --- |
| Civic, public service, utility | Screens, forms, signage | Humanist or neo-grotesque sans with open apertures | Every language the service must legally offer | Distinct I, l and 1; tabular figures for amounts |
| Literate, editorial, considered | Long reading in print and screen | Old-style or transitional serif with an `opsz` axis or text and display cuts | Accented Latin at least; Greek and Cyrillic for academic or European titles | Hairlines at small size and on low-density screens |
| Luxury, fashion, culture | Print, large display, high-density screens | High-contrast (Didone) display, with a quiet sans for small text | Usually Latin only: check before promising more | Prefer a family with an optical size axis or separate text cuts: hairlines vanish when a display cut is set small. The display face must never fall below its display range |
| Technical, developer, data | Product interface, docs, code | Grotesque plus a mono drawn with it (a superfamily) | Latin plus whatever the product ships in | Tabular lining figures, slashed zero, distinct quotes and primes |
| Friendly consumer | App, packaging, social | Humanist or soft geometric sans; rounded terminals only if the brand is rounded elsewhere | Markets on the roadmap, not only launch markets | Geometric faces close up at small sizes; test at the smallest label |
| Children and learning | Print and tablet | Open humanist sans with single-storey a and g available (often a stylistic set) | Each school language, including its accented letters | Infant forms must not be the only forms if adults read it too |
| Broadcast and video | Screen at a distance, compressed video | Low-contrast sans with sturdy weights | Subtitle languages | Thin strokes break up after compression; licence is separate (section 7) |
| Wayfinding | Signs read at distance and angle | Open, wide sans with large x-height ([media/environmental.md](../media/environmental.md) section 5) | Every language on the signs, plus pictograms | Test at viewing distance, not on a monitor |

**Shortlist procedure.**

1. Write the three adjectives from the brief ([identity.md](../identity.md) section 3) and the list of every medium the type will live in.
2. Write the language list from the product roadmap, not today's markets. Rejecting a face now is cheaper than re-branding a market later.
3. Pull five candidates. Check each one's licence for every medium on the list (section 7) **before** showing them: a face the client cannot license for app or broadcast use is not a candidate.
4. Set the same real material in each: a headline, a paragraph, an interface screen, a price table, the brand name, and a sentence in each non-Latin script.
5. Cut to two. Show both in context, never as an alphabet on white.

**When to commission a custom face.** Consider it when one or more holds: licence fees for a large organisation's seats, page views and apps exceed what a commission would cost over the brand's life; the brand needs a voice no retail face has; the script list is wider than any one family covers; or the product needs technical control (file size, specific glyphs, metrics). A modified retail face is a cheaper middle route, but only with the foundry's written permission (section 7). Costs and timelines vary too widely to give a number here; ask two or three foundries for quotes against the same written brief.

## 2. Building a family's roles

Assign each job to a style before designing pages. Most products need one family; a second needs a job the first cannot do (typography.md section 3).

| Role | Typical style | Features and settings | Why |
| --- | --- | --- | --- |
| Display | Light to bold, tight fit, high `opsz` or display cut | Discretionary ligatures only if the voice allows | Fine detail shows at size; text cuts look heavy and loose there |
| Headline | Medium to bold, text or mid optical size | Negative tracking only at large sizes | Must survive in a narrow column and on a phone |
| Text | Regular and italic, text optical size | Proportional old-style or lining figures by voice | The style read most: judge the family on this one |
| Interface label | Medium or semibold at small sizes | Tabular figures where numbers change | Small text needs weight to hold on screens |
| Caption and legal | Regular, small optical size, slightly looser spacing | No light weights | Light weights at small sizes disappear |
| Data | Text or condensed width | `tnum`, `lnum`, slashed zero if offered | Columns of figures must align |
| Code | Mono from the same superfamily or matched by x-height | Ligatures off by default | Every character must be unambiguous |
| Wordmark | Drawn, not typed (section 3) | Outlined in the master file | A typed name is not ownable and shifts with font updates |

- **Name the styles in the brand guide** with their numbers: "Text: wght 400, opsz auto, 17 px / 1.5". People reproduce what is written, not what they saw in a deck ([media/brand-guidelines.md](../media/brand-guidelines.md)).
- **Office apps group styles in fours.** Word and similar apps show regular, italic, bold and bold italic under one family name (OpenType name IDs 1 and 2); other weights appear as separate family names and need their own entries in the template (OpenType `name` table, IDs 16 and 17 for the full family). Build document templates on this, or staff will pick fake bold.
- **Freeze the version.** Record the font file version used in the brand master; a foundry update can change metrics and re-flow layouts.

## 3. Custom lettering for a logotype

A wordmark is lettering: drawn once, for one word, at one set of sizes. It is not a font and does not need a full character set. Work in this order:

1. **Set the name in twenty or more typefaces** across classes, at display size, black on white. Mark the letters that already carry the voice. Often one letter pair (an ascender, a join, a terminal) becomes the idea.
2. **Thumbnail** variations by hand, fast ([drawing.md](drawing.md) section 2). Explore case, weight, width, join and one distinctive move. One move, not three.
3. **Choose a base**: modify a licensed typeface (check the licence allows modification and logo use: section 7) or draw from scratch on a cap height, x-height and stem width written down first.
4. **Draw as vectors** (section 4), then apply the corrections below at the size the mark is seen most.
5. **Space, then kern** (below), then test small and reversed ([identity.md](../identity.md) section 4).
6. **Deliver outlined artwork** plus a record of the base typeface, its licence and the changes made.

**Optical corrections.** The geometric version always looks wrong; correct by eye, checking at actual size and blurred. Overshoot, optical centre, stroke contrast and ink traps for marks in general are in [identity.md](../identity.md) section 5; letters add these:

| Correction | Rule | Why |
| --- | --- | --- |
| Overshoot | Round letters (O, C, S, o, e) pass the baseline and cap height or x-height; pointed apexes (A, V, W) pass further than rounds. Typically up to about 2% of the height in modern fonts, less for small curves and display faces (convention, type designers' practice) | Without it rounds and points look short beside flat letters |
| Horizontal versus vertical | Draw horizontal strokes thinner than vertical stems, even in a "monoline" wordmark | Equal widths make horizontals look heavier |
| Crossbars and waists | Place crossbars of E, F, H and the waist of B, S slightly above the geometric middle; make the upper bowl or counter smaller | At the centre they look low and the letter looks top-heavy |
| Curve to stem joins | Thin the stroke where a bowl meets a stem (n, h, b, d, p) | Ink gathers at the join and the letter darkens there |
| Round widths | Draw O wider than H, and o wider than n | Rounds of equal width look narrower |
| Diagonals | Thin diagonal strokes slightly relative to stems; open acute joins (V, W, M, N) | Diagonals look heavier and acute joins fill in at small sizes |
| Reverse | Make a reversed (light on dark) master slightly lighter | Light on dark spreads and looks bolder |

**Spacing.** Space by area, not by distance: the white between each pair should look equal. A working method (Glyphs, "Spacing" tutorial): set the round letter's side spaces equal, starting near a third of its counter width, then give the straight letter about 1.5 times the round letter's side space, and test in a repeating string such as `noononno` at reading size, never zoomed in. For capitals use H and O the same way. Tracy's method (*Letters of Credit*, 1986) is the classic statement of this straight-and-round procedure.

**Kerning.** Kern only what spacing cannot fix: spacing changes after kerning force the kerning to be redone (Glyphs). In a wordmark every pair is visible, so check each one. The pairs that need attention most often (convention):

- Diagonal and overhang pairs: AV, AW, AY, AT, LT, LV, LY, TA, VA, WA, YA.
- Capital then lower case: To, Te, Ta, Ty, Va, Ve, Wa, Yo, Fa, Pa.
- Lower case: r followed by a, e, o or a full stop; f followed by a quote, bracket or ascender; y and v followed by a full stop or comma.
- Figures in dates and prices: 1 next to anything, 7 then 4.

All-caps wordmarks need extra overall tracking ([typography.md](../typography.md) section 8) before any pair kerning.

## 4. Drawing letters as vectors

Clean outlines scale, interpolate, hint and edit well. The rules below are from the Glyphs tutorial "Drawing good paths" and are standard in font editors.

- **Nodes at extremes.** Put an on-curve point at each horizontal and vertical extreme of a curve; it gives clean rendering and allows hinting.
- **Handles horizontal or vertical** at those extremes, where the design allows.
- **The triangle rule.** Each curve segment fits inside the triangle formed by its two handles and the line joining its ends; handles must not cross.
- **Handle length.** A circle's handles are about 55 to 56% of the radius; type curves usually sit between just under 60% and above 70%, which gives the fuller "squarish" curves of letters (Glyphs).
- **Few nodes.** Remove points that are not extremes, corners or inflections. Fewer points mean smoother curves and smaller files.
- **Avoid inflections inside a segment** where you can; split the curve at the inflection instead.
- **Path direction.** Outer contours one way and counters the other (Glyphs uses counter-clockwise outside, clockwise counters). Mixed directions fill counters solid.
- **Overlaps.** Keep overlapping stems while drawing; remove overlap on export. Close every path: open paths are dropped on export.

Trace from a scan only as a guide layer, then redraw with these rules ([drawing.md](drawing.md) section 7). Automatic tracing gives too many points and uneven curves for lettering.

## 5. Variable fonts and optical sizes in use

The CSS for axes, ranges and animation cost is in [typography.md](../typography.md) section 10. The decisions:

| Situation | Choose | Why |
| --- | --- | --- |
| Website using three or more styles of one family | One variable WOFF2 | One request covers every weight, often smaller than the static files combined (check the actual bytes) |
| Website using one or two styles | Static WOFF2 files | A variable file carries the whole design space you will not use |
| Native app | Variable file if the platform text engine supports the axes you need; otherwise static instances | Test the axes on the oldest supported OS version |
| Office documents, email, print workflows | Static instances | Many desktop and email tools ignore or mishandle axes (convention: test the actual tools) |
| Brand guide | Named instances with numbers (wght 450 "Book") | People cannot reproduce "slightly heavier than regular" |

**Optical size.** The `opsz` axis adapts proportions, stem weight and detail to text size. Its scale is text size in typographic points, values must be above zero, and 10 to 16 is the recommended default range for text (OpenType 1.9.1, `opsz` axis registration). Designers judge optical sizes at a reading distance of about 35 to 40 cm, so the right choice depends on **perceived** size: 12 pt text read at 15 inches matches 24 pt read at 30 inches (same source).

- **Leave automatic optical sizing on** in browsers: `font-optical-sizing: auto` is the default and has worked across engines since March 2020 (MDN, Baseline widely available).
- **Override for distance.** A television, a kiosk or a sign is read far away: its text needs the optical size of what the reader perceives, not its physical size, and the specification recommends allowing that override. Set `font-variation-settings: "opsz" 12` (for example) on that surface and test at the viewing distance.
- **Use opsz for one-family brands.** A family with an optical-size axis gives display and text cuts in one file, which is the cheapest way to have a refined headline and a sturdy caption in one voice.
- **Grade before weight in dark mode.** Where a `GRAD` axis exists, thin the text on dark backgrounds with grade so line lengths stay put (typography.md section 10).

## 6. Scripts beyond Latin: support checks

A font "supports" a language only when it has every character, composes accents and marks correctly, and shapes the script (joining, reordering, conjuncts). A glyph count proves nothing.

1. **List the languages**, not the scripts: Vietnamese, Romanian and Turkish are all Latin and each needs letters others do not.
2. **Run Hyperglot** (Rosetta, Apache-2.0), a database of how 783 languages are written plus a checker for TTF, OTF, WOFF and WOFF2 files. It checks characters, precomposed and decomposed mark handling, and shaping where applicable: mark positioning, Arabic joining forms and, so far, Devanagari conjuncts for Hindi only. It does not judge design.

```bash
pip install hyperglot
hyperglot path/to/Brand-Regular.otf            # languages supported at the default level
hyperglot -c all -m path/to/Brand-Regular.otf  # also auxiliary, punctuation, numerals, currency; require all marks
```

3. **Check against a glyph set standard** when commissioning: Google Fonts publishes glyph sets (GF Latin Kernel, Core, Plus and others) and a `glyphsets` tool; `glyphsets find ß` lists which sets and languages include a character.
4. **Set native text, reviewed by a native reader.** Automated checks miss wrong letter shapes, wrong regional forms and bad mark placement. Pay for the review; it is cheaper than a reprint.
5. **Match the companion script** to the Latin by weight, x-height or its equivalent, and colour of the text block, not by name ([internationalization.md](../internationalization.md) section 4).

| Script or language | Check | Why |
| --- | --- | --- |
| Arabic, Persian, Urdu | Joining forms in every position, marks, Arabic-Indic and Eastern Arabic-Indic digits, right-to-left punctuation | Persian and Urdu use letters and digit forms Arabic does not |
| Devanagari and other Indic | Conjuncts, vowel signs before and after the consonant, the headline join between letters | Missing conjuncts produce broken stacks with visible halant marks |
| Chinese, Japanese, Korean | Regional glyph forms for the right `lang` (Han characters share code points but differ by region); file size after subsetting | A Japanese reader sees Chinese forms as wrong |
| Cyrillic | Bulgarian and Serbian or Macedonian local forms (`locl`), including italic forms | Shared code points, different expected shapes |
| Greek | Accents in lower case; all-caps settings drop most accents | A capitalised heading with accents reads as an error |
| Vietnamese | Stacked diacritics (a circumflex plus a tone mark) with room above capitals | Marks collide with the line above or each other |
| Thai | Marks above and below, no word spaces | Marks clip with tight line heights |

## 7. Licensing in practice

A font is software under a licence; buying it buys permission for named uses. Each foundry's terms differ, so read the licence (often called an EULA) for every medium on the list. One foundry's current scheme as an example of how uses split (Klim Type Foundry licences page, December 2026):

| Use | What it usually covers | How it is usually priced | Typical limits |
| --- | --- | --- | --- |
| Desktop | Installing on computers for print, marketing, logos, presentations, non-broadcast video, ePub | Number of users | Modification allowed only with restrictions |
| Web | Styling text on sites you own; often web ads and email | Page views, unique users or email subscribers | WOFF2 only; no modification |
| App | Embedding in mobile, desktop or exhibition apps people cannot use to make new output | Monthly active users or downloads | Embedded font files; no modification |
| Advertising | Paid video and social ads | Impressions per media buy | Needs a desktop licence too |
| Broadcast | Television, film and their promotion | Production budget or audience | Separate from desktop |
| Device (OEM) | Fonts built into hardware | Number of devices | No sharing |
| Enterprise or unlimited | Large organisations, many uses | Quoted | Modification sometimes included |

**Ask the foundry, in writing, before choosing:**

- Does the desktop licence cover a logo, and registering that logo as a trademark?
- Who is the licensee: the agency or the client? Agency licences usually do not pass to the client at handover (convention: confirm).
- May we modify glyphs for a wordmark, subset the web files, or convert formats?
- How are page views, users and app installs counted, and what happens when we exceed the tier?
- Are social video, paid ads, broadcast, ePub, PDF forms, signage and merchandise covered?
- May contractors and printers receive the files, and on what terms?
- Is the licence perpetual or a subscription, and does it cover future versions?
- What are the terms for server-side rendering (generated images, PDFs, OG cards)?

**The SIL Open Font License (OFL)**, from the OFL FAQ:

- Logos, posters and other artwork made with an OFL font need no extra permission, and the artwork is not covered by the OFL (FAQ 1.1).
- Fonts may be embedded, whole or subset, in documents (1.12) and bundled in commercial apps and games; mobile apps include the copyright notice and licence text (1.20).
- Web use with `@font-face` is fine (2.1). Converting to WOFF or WOFF2 keeps the original name only if the font data is unchanged apart from compression (2.2). Subsetting is a modification: allowed, but a font with a Reserved Font Name must then be renamed (2.6).
- An OFL font cannot be sold on its own (1.6). Keep the copyright and licence with distributed files (1.7).
- Not every free font is OFL: read the licence file in each download (Apache 2.0 and other licences also occur among free fonts).

## 8. File formats and subsetting

| Format | Use | Note |
| --- | --- | --- |
| OTF (CFF outlines) or TTF (TrueType outlines) | Desktop install, app bundles, print | App licences often specify TTF |
| Variable TTF | Desktop, apps and the source for web files | One file for the whole design space |
| WOFF2 | Web | Brotli compression with table preprocessing; W3C Recommendation 8 August 2024. The only web format to ship ([typography.md](../typography.md) section 14) |
| WOFF | Legacy web | Flate compression; only for browsers that predate WOFF2 |
| EOT, SVG fonts | Nothing current | Obsolete; do not produce them |

**Subset** to the characters and features used. fontTools (`fonttools subset`, also `pyftsubset`) is the standard tool; WOFF2 output needs the Brotli module.

```bash
pip install fonttools brotli
fonttools subset Brand-Regular.ttf \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2116,U+2122,U+2212" \
  --layout-features='*' --flavor=woff2 --output-file=brand-latin.woff2
```

- **Keep the features you use.** Without `--layout-features`, fontTools keeps a default set (including `kern`, `liga`, `calt`, `ccmp`, `locl`, `mark`, `mkmk`, `frac`) plus what script shaping needs; `'*'` keeps everything. Drop `tnum` or `ss01` and the interface that relies on them breaks silently.
- **Hinting.** `--no-hinting` can make fonts up to about 30% smaller and mainly suits high-resolution displays (fontTools documentation). Test on a low-density Windows screen before dropping it.
- **Check the licence first.** OFL subsetting is allowed with renaming rules (section 7); commercial web licences may forbid it.
- **Split by `unicode-range`** so each page loads only the scripts it shows ([typography.md](../typography.md) section 14; [performance-recipes.md](../performance-recipes.md)).

## 9. Testing a typeface: proofs, waterfall, specimen

Test the face as it will be used, in every medium, before the brand is signed off.

| Proof | What it shows | How |
| --- | --- | --- |
| Waterfall | Where the face breaks down as it shrinks, and where display detail appears | One line at descending sizes, for example 96, 64, 48, 32, 24, 18, 16, 14, 12, 10 px, in every weight used |
| Paragraph at size | Texture, colour, rhythm | Real copy at the real measure and leading, each role from section 2 |
| Spacing strings | Even rhythm | `noononno`, `HHOHHOHH`, then real words in all caps and lower case |
| Kerning strings | Collisions and holes | The pair list in section 3, plus the brand name and product names, each letter before a word space, brackets round f and j, and 1 beside other digits. Kerning against the space stays small, about 25 units in 1,000 at most (after Bringhurst) |
| Figures | Alignment and ambiguity | A price table with tabular figures; 0, O, 1, l, I side by side |
| Language strings | Coverage and shaping | Native text for every language on the list (section 6) |
| Interface strings | Labels, buttons, errors | The product's real strings at the smallest size, in light and dark |
| Output proofs | The real renderer | Windows at standard density, a phone, a printer, a compressed video frame |

Paste this into a page to make a waterfall for any web font:

```html
<!-- untested -->
<style>
  .wf p { font-family: "Brand", system-ui, sans-serif; margin: 0 0 .3em; white-space: nowrap; }
  .wf span { font: 12px/1 system-ui; color: var(--sn-text-secondary); display: inline-block; width: 4em; }
</style>
<div class="wf">
  <p style="font-size:96px"><span>96</span>Handgloves 0123</p>
  <p style="font-size:48px"><span>48</span>Handgloves 0123</p>
  <p style="font-size:24px"><span>24</span>Handgloves 0123</p>
  <p style="font-size:16px"><span>16</span>Handgloves 0123</p>
  <p style="font-size:12px"><span>12</span>Handgloves 0123</p>
</div>
```

**A specimen for the brand** shows each role at size with its numbers, the full character set for each script, figures and their variants, the OpenType features the brand uses, the wordmark beside the typeface, and the licence summary per medium. It is the page a printer, a developer and an agency all work from.

**Automated quality checks.** Font Bakery (Apache-2.0; developed with Google Fonts funding, not an official Google product) checks OpenType files and project metadata. Run it on any custom or modified font before release, and Hyperglot for languages (section 6).

**Sources.** OpenType 1.9.1, `opsz` axis registration (Microsoft); MDN, `font-optical-sizing`; SIL OFL FAQ; W3C WOFF File Format 2.0 (2024); fontTools subset documentation; Hyperglot (Rosetta); Google Fonts glyphsets repository; Font Bakery repository; Klim Type Foundry licences page; Glyphs tutorials "Spacing" and "Drawing good paths"; Tracy, *Letters of Credit* (1986).

## 10. Checks

- [ ] The type choice is recorded with its voice, media and full language list, and each candidate's licence covered every medium before it was shown.
- [ ] Every role in section 2 is assigned to a named style with numbers (weight, optical size, size, leading).
- [ ] Document templates use the four linked styles per family name, with other weights listed separately.
- [ ] The wordmark is outlined, and the base typeface, its licence and the modifications are on file.
- [ ] Round and pointed letters in the wordmark overshoot; horizontals are thinner than verticals; crossbars sit above centre.
- [ ] Every letter pair in the wordmark has been checked at actual size and blurred, and kerning was done after spacing.
- [ ] Letter outlines have nodes at extremes, no crossed handles, no open paths and correct path direction.
- [ ] Variable or static files were chosen per medium, and tools that ignore axes get static instances.
- [ ] Text on distant screens and signs uses an optical size set for perceived size, tested at the viewing distance.
- [ ] Hyperglot (or an equivalent) reports every listed language supported, and a native reader has reviewed set text.
- [ ] Web files are WOFF2, subset by `unicode-range`, with the OpenType features the product uses still present.
- [ ] Written answers from the foundry cover logo use, licensee, modification, subsetting and every paid channel.
- [ ] A waterfall, paragraph, kerning, figure, language and output proof exists for each role.
