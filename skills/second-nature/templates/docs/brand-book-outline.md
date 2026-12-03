# [Brand] brand guidelines

<!-- How to use: copy, fill every [bracket], delete these comments. The test of a brand book: hand it to
     an agency, a new hire, a sign maker or a coding agent, ask for a letterhead, a social post and a
     trade-show wall, and count the questions they have to ask. Every question is a missing specification.
     Section list and rules: references/media/brand-guidelines.md. Numbers, not adjectives; every rule
     with a drawn example, a drawn misuse and its reason; every rule marked MUST or SHOULD. -->

Version [1.0] · [date] · Owner: [name, contact] · Approvals: [contact] · Current version lives at: [URL]

## 0. How to use this guide

- **Who it is for:** [internal teams, agencies, partners, suppliers]. Partners have a short subset: [link].
- **MUST** is mandatory. **SHOULD** is advisory: depart from it with a reason.
- **Exceptions:** ask [contact] with the artefact, the rule and the reason. Exceptions are granted with an end date.
- **Is this current?** Check the version against [URL]. Printed copies are out of date the day after printing.

## 1. Strategy

- **Positioning:** [One sentence.]
- **Personality:** [X, not Y] · [X, not Y]
- **What we are not:** [Two wrong readings, one line each.]
- **Our story:** [150 words.]

<!-- Only what a maker needs to choose between two options. The full strategy lives elsewhere: link it. -->

## 2. Voice

| Trait | Sounds like | Does not sound like |
| --- | --- | --- |
| [Plain] | [A sentence for a real situation] | [The same situation, written wrong] |
| [ ] | [ ] | [ ] |

**Tone by context:**

| Situation | How far the tone moves |
| --- | --- |
| Error | [ ] |
| Payment | [ ] |
| Celebration | [ ] |
| Apology | [ ] |
| Legal | [ ] |

- **Words we use / avoid:** [lists]
- **Names and trademarks:** [exact capitalisation, singular or plural, translated or not]
- **Legal lines:** [text, where each is required]

## 3. Logo

- **Lock-ups:** [list, each with when to use it, and a drawing]
- **Clear space:** MUST be at least [n × a dimension of the mark, e.g. the height of the symbol].
- **Minimum size:** [lock-up]: [mm] in print, [px] on screen. [Repeat per lock-up.]
- **Colour versions by background:** [full colour on light; one-colour light on dark; on photographs: rule]
- **Placement by format:** [corner and size as a share of the short edge, per common format]
- **How many:** [once per surface, and its rank]
- **Co-branding:** [order, divider, size match, minimum gap, or "not permitted"]
- **Misuse:** [a drawn gallery: stretched, rotated, recoloured, outlined, on busy ground, rebuilt, in a sentence]
- **Master files:** [library path]. Never redraw, screenshot or retype the mark.

## 4. Colour

| Name | Role | sRGB hex | OKLCH | Display P3 | CMYK coated [profile] | CMYK uncoated [profile] | Spot coated | Spot uncoated | Paint (RAL/NCS, gloss) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [ ] | [primary] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

- **Master reference:** [which value is the master, and the physical swatch it was approved against]
- **Proportions:** [e.g. mostly neutral, one signature colour, accent sparingly]
- **Approved text pairs:**

| Text | Background | Contrast | Use for |
| --- | --- | --- | --- |
| [ ] | [ ] | [n:1] | [body (needs 4.5:1) / large text (3:1) / graphics (3:1)] |

- **Dark mode:** [separate values, not an inversion]
- **Data palette:** [categorical order, sequential ramp, checked for colour-vision deficiency]

<!-- Generate and check scales with scripts/palette.mjs "#hex". Many signature colours fail 4.5:1 for
     body text: specify a darker text shade and keep the signature value for large areas. -->

## 5. Typography

| Role | Family and weight | Print size and leading | Screen size and line height | Tracking | Notes |
| --- | --- | --- | --- | --- | --- |
| Display | [ ] | [ ] | [ ] | [ ] | [ ] |
| Text | [ ] | [ ] | [ ] | [ ] | [old-style or lining figures] |
| Data | [ ] | [ ] | [ ] | [ ] | [tabular figures] |

- **Scripts covered:** [Latin, Cyrillic, Greek, Arabic, Devanagari, CJK: which, and the family for each]
- **Fallbacks:** [named substitute per platform: email, Office files sent outside, web before fonts load]
- **Licences:**

| Use | Licensed? | Licence holder | Limits |
| --- | --- | --- | --- |
| Desktop seats | [ ] | [ ] | [seats] |
| Web | [ ] | [ ] | [domains, page views] |
| App embedding | [ ] | [ ] | [ ] |
| E-books and PDFs for sale | [ ] | [ ] | [ ] |
| Video and broadcast | [ ] | [ ] | [ ] |
| Logo or wordmark built from the font | [ ] | [ ] | [ ] |
| Server (generated documents and images) | [ ] | [ ] | [ ] |

## 6. Grid and layout

- **Module:** [n px / mm]. Margins and gutters are multiples of it.
- **Grids per format family:** [print sizes, 16:9 slides, web breakpoints, social canvases]
- **Hierarchy rules:** [how many levels, and how they differ]

## 7. Imagery

- **Photography:** subject [ ], light [ ], angle [ ], colour grade [ ], casting [ ], crops and ratios [ ],
  retouching limits [ ], forbidden clichés [ ], rights and consent record [where kept]
- **Illustration:** [style, line weight, palette subset, when it replaces photography]
- **Icons:** [one family, grid, stroke, corner radius, sizes]. Interface icons, app icons and pictograms
  are separate sets with separate rules.

## 8. Motion and sound

- **Durations and easing:** [tokens]
- **Logo entrance:** [the one animation: origin, duration, easing], and its reduced-motion still
- **Transitions allowed:** [list]
- **Sonic logo:** [length]; loudness per channel: [e.g. -23 LUFS for European broadcast, EBU R 128]

## 9. Data and charts

[Palette order, axis and label style, number format, source-line format, with one drawn example.]

## 10. Applications

<!-- Draw each with measurements; a described letterhead produces ten letterheads. Ship each template
     with filled examples: people copy examples, not empty layouts. -->

| Application | Drawn spec | Template | Owner |
| --- | --- | --- | --- |
| Stationery | [page] | [file] | [ ] |
| Signage | [page] | [file] | [ ] |
| Digital product | [link to the design system] | [ ] | [ ] |
| Social | [page] | [file] | [ ] |
| Presentations | [page] | [file] | [ ] |
| Documents | [page] | [file] | [ ] |
| Packaging | [page] | [file] | [ ] |
| Advertising and email | [page] | [file] | [ ] |
| Motion and film | [page] | [file] | [ ] |

## 11. Accessibility

- **Standard targeted:** [WCAG 2.2 AA; EN 301 549 where it applies]
- **Contrast:** pairs in section 4. Colour is never the only signal.
- **Minimum text size per medium:** print [pt], screen [px], slides [pt], signage [mm cap height at distance]
- **Alt text, captions, reduced motion:** [rules]

## 12. Regulated content

[Disclosures, warnings, performance figures: their text, position and type size. Signed off by: [role].]

## 13. Assets

- **Library:** [URL]. One library, one location.
- **File naming:** `[brand]_[asset]_[variant]_[colour]_[size].[ext]`, e.g. `acme_logo_horizontal_mono-dark_rgb.svg`
- **Formats:** SVG and PDF masters, PNG for raster use, [legacy formats suppliers ask for]
- **Contact:** [name]

## 14. Governance

| Work | Gate | Approver |
| --- | --- | --- |
| Templated artefact | Self-check against the audit sheet | None |
| New layout or application | Peer design review | [Brand designer] |
| Campaign, new device, colour or lock-up | Brand council | [Brand owner] |
| Performance figure, risk claim, regulated statement | Compliance sign-off | [Legal or compliance] |
| Change to the mark | Executive decision with written reasons | [Chief executive] |

- **Brand council:** [members], meets [cadence], decisions written to [where]
- **Audit:** a sample of [n] artefacts scored rule by rule every [6 or 12] months
- **Deprecation:** withdrawn assets get [n weeks] notice, then are removed from the library

## Changelog

| Version | Date | What changed | Why |
| --- | --- | --- | --- |
| [1.0] | [ ] | First issue | [ ] |
