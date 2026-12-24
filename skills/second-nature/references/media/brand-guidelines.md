# Brand guidelines

*How to write a brand book that a stranger can build from without asking: what each section must specify, what the best published manuals teach, and how to govern, roll out and audit a brand.*

The mark itself is in the [logo guides](../logo/process.md), with app icons and icon sets in [identity.md](../identity.md); positioning, platforms, naming and distinctive assets in [brand-strategy.md](../foundations/brand-strategy.md); tokens and the pipeline that carries brand colour and type into products in [systems.md](../systems.md); libraries and variables in [figma.md](../figma.md). How luxury and financial houses apply their rules is in [premium-brands.md](premium-brands.md). Trademark law, clearance and registration are not covered.

## Contents

1. What a brand book is for
2. The canonical contents
3. Strategy, story and voice
4. Logo: clear space, minimum sizes, misuse
5. Colour for every medium
6. Typography and licensing
7. Grid, imagery, icons, motion and sound
8. Applications by medium
9. Accessibility in the brand
10. Templates and asset libraries
11. Lessons from published manuals
12. Governance: owners, councils, reviews, versions
13. Rollout
14. Audits and measuring consistency
15. Sources
16. Checks

## 1. What a brand book is for

A brand book is a decision tool. Its test is simple: hand it to an agency, a new hire, a sign maker or a coding agent, ask them to produce a letterhead, a social post and a trade-show wall, and count the questions they have to ask. Every question is a missing specification.

- **Numbers, not adjectives.** "Clear space equal to half the icon height" can be checked; "generous clear space" cannot (Spotify for Developers, design guidelines).
- **Every rule has a drawn example and a drawn misuse.** People copy pictures more readily than they follow sentences, and a misuse gallery settles arguments faster than prose (convention; Apple and Spotify both publish "don't" lists).
- **Every rule carries its reason.** A rule with a reason survives the case its authors never imagined; a bare rule is either obeyed blindly or ignored.
- **Mark each rule mandatory or advisory.** Without the distinction, readers treat everything as optional.
- **First page: owner, version, date, contact for approvals, and how to request an exception.** A reader must know whether they hold the current rule and whom to ask.
- **Write a separate partner subset.** Partners need a short set of hard rules (logo, attribution, what they may not do), not the whole story. Spotify publishes partner rules; Uber's brand site splits co-marketing guidelines by partner type (merchant, integration partner) (read December 2026).
- **A website for the living guide, a dated PDF for suppliers and contracts.** A site can be corrected and linked, with assets downloadable beside the rule; a printer or sign maker needs a fixed document they can quote against (convention).

## 2. The canonical contents

| Section | Must specify | Usable when |
| --- | --- | --- |
| How to use this guide | Audiences; mandatory versus advisory; owner, version, date; exception process | A reader knows what binds them and whom to ask |
| Strategy and story | Positioning in one sentence; personality as a pair of poles; what the brand is not; a 150-word story | Two designers resolve a dispute by pointing at it |
| Voice and tone | Three or four traits with "this, not that" sentence pairs; tone by context; vocabulary and banned words; naming and trademark style; legal lines | A copywriter can write an error message and a launch headline in the same voice |
| Logo and marks | Every lock-up and when to use it; clear space as a multiple of a mark dimension; minimum sizes in mm and px; colour versions by background; placement; co-branding; misuse gallery; master files | Nobody redraws, recolours or crowds the mark |
| Colour | Values in every medium used; proportions; approved pairings with contrast ratios; dark-mode values; data-visualisation palette | A printer, a painter and a developer produce the same colour |
| Typography | Families, roles, weights, scale, leading, tracking, numerals, scripts, fallbacks, licences | Type can be set on any platform without a guess |
| Grid and layout | Grids per format; margins and spacing as a module; hierarchy rules | A new format can be laid out from the rules alone |
| Photography and illustration | Subject, light, angle, grade, casting, crops, retouching limits, forbidden clichés, rights | A photographer can brief a shoot from it |
| Iconography | One family, grid, stroke, corner, sizes; pictograms separate from interface icons | A new icon matches the set |
| Motion and sound | Duration and easing tokens; logo animation; allowed transitions; sonic logo; loudness; reduced-motion version | An editor cuts a film without asking |
| Data and charts | Chart palette and order; axis, label and number style; source-line format | Charts from different teams look like one author |
| Applications | Drawn, measured examples per touchpoint | Each frequent artefact has a template |
| Accessibility | Contrast, minimum sizes, alt text, captions, reduced motion, the standard targeted | The brand passes WCAG 2.2 AA by construction |
| Regulated content | Disclosures, warnings, performance presentation and their typographic treatment | Compliance signs off without redesign ([premium-brands.md](premium-brands.md) section 10) |
| Templates and assets | Library location, file naming, formats, fonts, who to ask | Nobody screenshots a logo from a website |
| Governance and history | Decision owners, review gates, council, audit cadence, changelog | The guide is still true a year later |

**Copyable skeleton.** Paste this as the brand book's outline and fill every bracket; a bracket left empty is a question someone will have to ask.

```markdown
# [Brand] brand guidelines · v[1.0] · [date] · owner: [name, contact]
0. How to use: audiences [internal, agencies, partners, suppliers]; MUST = mandatory, SHOULD = advisory; exceptions: [process]
1. Strategy: positioning [one sentence]; poles [X, not Y] × 2; not: [two wrong readings]; story [150 words]
2. Voice: traits [3–4, each with a fits / does-not-fit sentence pair]; tone by context [error, payment, celebration, apology, legal]; banned words; name and trademark style; legal lines
3. Logo: lock-ups [list, when to use]; clear space [= n × mark dimension]; minimum size [mm, px per lock-up]; colour versions by background; placement per format; co-branding; misuse gallery; master files [paths]
4. Colour: per colour: sRGB hex, OKLCH, Display P3, CMYK coated [profile], CMYK uncoated [profile], spot coated, spot uncoated, RAL or NCS [gloss]; master reference; proportions; text pairs with contrast ratios; dark-mode values; data palette
5. Typography: families and roles; weights; scale [pt, px]; leading; tracking for capitals; numerals; scripts; fallbacks per platform; licences [desktop, web, app, e-pub, video, logo, server]
6. Grid and layout: grid per format family; module; margins; hierarchy
7. Imagery: photography [subject, light, angle, grade, casting, crops, retouching limits, forbidden, rights]; illustration; iconography [grid, stroke, corner, sizes]; pictograms
8. Motion and sound: duration and easing tokens; logo entrance; transitions allowed; reduced-motion still; sonic logo; loudness per channel
9. Data and charts: palette order; axes, labels, number format; source line
10. Applications: [stationery, signage, digital, social, presentations, documents, packaging, merchandise, advertising, film], each drawn with measurements and a template
11. Accessibility: contrast pairs; minimum sizes per medium; alt text; captions; reduced motion; standard [WCAG 2.2 AA / EN 301 549]
12. Regulated content: disclosures, warnings, performance presentation, typographic class
13. Assets: library [URL]; file naming; formats; fonts; contact
14. Governance: decision table [driver, approver]; gates; council [members, cadence]; audit cadence; changelog; deprecation period
```

## 3. Strategy, story and voice

Strategy belongs in its own document ([brand-strategy.md](../foundations/brand-strategy.md)); the book carries only what a maker needs to choose between two options.

- **Personality as two poles, not one adjective.** Mercedes-Benz frames its "Sensual Purity" philosophy, developed under Gorden Wagener (head of design from 2008), as a balance of emotion and intelligence, with "hot" and "cool" as poles (Mercedes-Benz Group; Car Design News interview). A pair lets a reviewer say "this is too cool"; "minimal" settles nothing.
- **Say what the brand is not.** One line each against the two nearest wrong readings (for example "confident, not loud").
- **Voice traits with sentence pairs.** For each trait, one sentence that fits and one that does not, written for the same situation. Traits without examples are interpreted differently by every writer ([writing.md](../writing.md)).
- **Tone by context:** a small table of situations (error, payment, celebration, apology, legal) and how far the tone moves in each.
- **Names and trademarks:** exact capitalisation, singular or plural, whether names are translated. Apple's marketing guidelines are the model: product names never set in all capitals, never translated, used in singular form, and "works with iPhone" rather than "iPhone app" (Apple, App Store Marketing Guidelines, read December 2026).

## 4. Logo: clear space, minimum sizes, misuse

[identity.md](../identity.md) section 10 defines lock-ups, responsive marks and colour versions; the book's job is to state them as checkable numbers and pictures.

| Specification | How to state it | Published example |
| --- | --- | --- |
| Clear space | A multiple of a dimension of the mark itself, so it scales | Spotify: half the icon height; Apple badge: one quarter of badge height, one tenth in very constrained layouts |
| Minimum size | Print in mm and screen in px, per lock-up | Spotify full logo 70 px or 20 mm, icon 21 px or 6 mm; Apple badge 10 mm or 40 px high |
| Colour by background | Which version on which ground, including photographs | Spotify green only on black or white (or black, white or non-duotoned photography); otherwise a one-colour logo |
| Count and rank | How many marks per surface, and in what position | Apple: one badge per layout, subordinate to the main artwork |
| Misuse | A drawn gallery | Spotify: no rotating, stretching, recolouring, using in a sentence, building shapes from it, or placing on busy or low-contrast ground |
| Co-branding | Order, divider, optical size match, minimum gap | Spotify forbids co-branded materials outright; decide your own rule before a partner asks |

Sources for the numbers: Spotify for Developers, design guidelines; Apple, App Store Marketing Guidelines (both read December 2026).

- **Supply reproduction art; never let anyone redraw the mark.** NASA's 1976 manual included reproduction art for exactly this reason (NASA NHB 1430.2). Redrawn marks drift a little with each copy.
- **Placement rules by format.** Name the corner and the size as a share of the format's short edge for each common format (convention). Consistent placement is what makes a mark recognisable at a glance across many surfaces.
- **Restrict where, not only how.** Rolls-Royce's 2020 identity keeps its double-R badge for the car and the metal badge only, using the monogram on collateral (Pentagram). Scarcity of the mark is part of its value ([premium-brands.md](premium-brands.md)).

## 5. Colour for every medium

A brand colour is a family of values, one per medium, approved against physical samples. No formula converts a screen colour to ink or paint exactly; every conversion is a starting point for a proof.

| Medium | Specify | Note |
| --- | --- | --- |
| Screen, standard | sRGB hex, and OKLCH in the token source | Tokens carry it into code ([systems.md](../systems.md), [color.md](../color.md)) |
| Screen, wide gamut | `color(display-p3 …)` with an sRGB declaration first as fallback | Supported in all current engines as of December 2026; an sRGB screen shows the fallback |
| Process print | CMYK per paper class and named profile (for example PSO Coated v3 for coated, PSO Uncoated v3 for uncoated in Europe) | The same CMYK prints differently on each stock ([print-production.md](print-production.md)) |
| Spot ink | A spot reference for coated and for uncoated paper, listed separately | The same ink reads darker and duller on uncoated stock |
| Paint and coatings | RAL or NCS reference, with gloss level | Walls, vehicles and sign trays are painted, not printed ([environmental.md](environmental.md)) |
| Vinyl, textiles, thread, anodised metal | The manufacturer's reference, approved from a physical sample | Each material has its own limited range |

- **Name the master.** Decide which value is the reference (often the spot ink swatch for a print-led brand, the screen value for a digital one) and match the others to it visually under standard viewing light (ISO 3664, D50). Without a master, each supplier converts from a different starting point.
- **Proportions:** how much of each colour a layout carries (for example mostly neutral, one signature colour, accent sparingly). A palette without proportions produces layouts in which every colour competes.
- **Pairings with measured contrast:** list approved text and background pairs with their ratios. Many signature colours fail 4.5:1 for body text; specify an accessible darker or lighter shade for text and keep the signature value for large areas (section 9).
- **Dark mode** is a separate set of values, not an inversion ([color.md](../color.md)).
- **Data palette:** a categorical order and a sequential ramp, checked for colour-vision deficiency ([dataviz.md](../dataviz.md)). Generate and check with `scripts/palette.mjs`.

## 6. Typography and licensing

- **Families and roles:** which family for display, text, data and interface; which weights are allowed (fewer is stronger). Porsche states one corporate typeface, Porsche Next, across vehicles, print and online (Porsche Newsroom, 2017 interview, reported).
- **Scale and setting:** sizes in pt for print and px for screen, line heights, tracking for capitals, casing rules, and tabular figures for tables ([typography.md](../typography.md)).
- **Scripts:** list every script the brand must set (Latin, Cyrillic, Greek, Arabic, Devanagari, CJK). A family without the script forces a fallback that nobody chose ([internationalization.md](../internationalization.md)).
- **Fallbacks per platform:** a named system substitute for email, Office files sent outside the company and environments where the brand font cannot load. Specify it so the substitution is designed, not accidental.

| Use | Licence to check | Why |
| --- | --- | --- |
| Designers' machines | Desktop seats | Usually counted per user or per device |
| Websites | Web licence: page views, domains or a subscription | Self-hosting may be restricted to named domains |
| Apps | App embedding licence | Bundling a font file in an app is distribution |
| E-books and PDFs for sale | Embedding or e-publication terms | Some licences forbid embedding in documents for sale |
| Video and broadcast | Broadcast or digital-ads terms | Some licences restrict paid media |
| Logos and wordmarks | Whether the licence allows a mark built from the font | Some licences restrict it, which matters before trademark registration |
| Automated output | Server licence | Generating personalised PDFs or images on a server is often a separate right |

- Licences belong to the licensee: an agency working on your brand needs its own seats or a written arrangement (convention; read the licence).
- Open-licensed families under the SIL Open Font License, such as IBM Plex (IBM), allow embedding and modification, but a modified version may not keep the reserved font name.

## 7. Grid, imagery, icons, motion and sound

- **Grid:** one per format family (print sizes, 16:9 slides, web breakpoints, social canvases), with margins and gutters as multiples of one module ([layout.md](../layout.md), [composition.md](../foundations/composition.md)). A module lets new formats be derived rather than designed from nothing.
- **Photography direction:** subject, light, angle, colour grade, casting, crops and ratios, what retouching may and may not change, the clichés that are forbidden, and the rights and consent record required ([photography.md](photography.md)). Apple's third-party rules show the level of precision: straight-on shots preferred, no extreme angles, never alter a product's colour, shape or form (Apple, App Store Marketing Guidelines).
- **Illustration:** style, line weight, palette subset, and when illustration is used instead of photography ([illustration.md](illustration.md)).
- **Iconography:** one family with its grid, stroke, corner radius and sizes. Keep interface icons, app icons and pictograms as separate sets with separate rules; IBM's design language publishes them separately (IBM Design Language, read December 2026).
- **Motion:** duration and easing tokens, the logo's one entrance (origin, duration, easing), allowed transitions, and a still version for reduced motion ([motion-graphics.md](motion-graphics.md), [motion.md](../motion.md)).
- **Sound:** sonic logo length and the loudness target per channel; European broadcast normalises to -23 LUFS (EBU R 128). Sound left unspecified is mixed differently by every editor ([sensory.md](../sensory.md)).

## 8. Applications by medium

Draw each application with measurements. A described letterhead produces ten letterheads.

| Medium | The book must show | Detail in |
| --- | --- | --- |
| Stationery | Letterhead with measured positions for mark, address block and fold marks; business card front and back; envelopes; an HTML email signature with live text, not an image | [stationery-occasions.md](stationery-occasions.md) |
| Signage and environments | Sign family by viewing distance; materials, illumination, paint and vinyl references; mounting heights | [environmental.md](environmental.md) |
| Digital product | A link to the design system rather than a copy of it; favicon, app icon and social image set | [systems.md](../systems.md), [identity.md](../identity.md) |
| Social | Profile images inside the circular crop, cover safe areas, post and story templates, caption style | [social.md](social.md) |
| Presentations | Master layouts by job, theme fonts and colours, three filled example slides | [presentations.md](presentations.md) |
| Documents | Named styles, cover and colophon, chart and table styles | [documents.md](documents.md) |
| Packaging | Dieline templates, the barcode and regulatory zones, finishes, colour on each substrate | [packaging.md](packaging.md) |
| Merchandise | One-colour and embroidery versions, minimum sizes per process, thread references | [packaging.md](packaging.md) |
| Advertising and email | Ad templates by size, end card, legal line position | [advertising-email.md](advertising-email.md) |
| Motion and film | Title cards, lower thirds, end cards, captions | [motion-graphics.md](motion-graphics.md) |

## 9. Accessibility in the brand

Build accessibility into the brand so that every application inherits it, rather than auditing each artefact.

- **Contrast:** body text at least 4.5:1, large text at least 3:1, and meaningful graphics and interface components at least 3:1 against adjacent colours (WCAG 2.2, SC 1.4.3 and 1.4.11). List the passing pairs in the colour section.
- **Colour is never the only signal** (WCAG 2.2, SC 1.4.1): charts and status colours need a second cue.
- **Minimum text sizes per medium:** print, screen, slides and signage each get a floor ([accessibility.md](../accessibility.md), [presentations.md](presentations.md) section 9).
- **Alt text rules for brand imagery:** describe what the image contributes, not the brand's adjectives.
- **Captions for all video, and a still logo for reduced motion.**
- **State the standard targeted** (WCAG 2.2 AA; EN 301 549 for EU public sector and for services in scope of the European Accessibility Act, which applies from 28 June 2025).

## 10. Templates and asset libraries

- **One library, one location.** A portal or digital-asset library with every master file beside the rule it serves; Mozilla's brand portal holds separate guidelines for Mozilla, the Mozilla Foundation and Firefox in one place (read December 2026). A single source stops people screenshotting the mark from a website.
- **File names that say what the file is:** brand, asset, variant, colour, size, format (for example `acme_logo_horizontal_mono-dark_rgb.svg`). People choose files by name in a download folder.
- **Formats:** SVG and PDF for vector masters, PNG for raster use, and whatever legacy format your sign makers and printers request (convention). Identity deliverables are listed in [identity.md](../identity.md) section 11.
- **Templates for every frequent artefact,** each shipped with filled examples, because people copy examples, not empty layouts ([presentations.md](presentations.md) section 10).
- **Figma libraries and tokens** published from the same source as code ([figma.md](../figma.md), [systems.md](../systems.md)).
- **Fonts distributed only as the licence allows** (section 6).
- **Remove deprecated assets, do not hide them.** An old logo left in a folder is used for years.

## 11. Lessons from published manuals

| Manual | What it does well | Take from it |
| --- | --- | --- |
| NASA Graphics Standards Manual (Danne & Blackburn; designed 1974–75, issued January 1976 as NHB 1430.2) | Covers the logotype, publications, vehicle markings and signboards as one system; supplies reproduction art; draws every application (NASA). The logotype was adopted in 1975, retired in 1992 and brought back as a secondary mark in 2020 (NASA; one NASA page gives 1976); Standards Manual reissued the book in 2015 from Richard Danne's copy | Draw every application; ship master art |
| NYC Transit Authority Graphics Standards Manual (Unimark: Massimo Vignelli and Bob Noorda, 1970) | Sign construction specified as modules that combine into any sign, with fixed spacing rules (reported); set in Standard Medium, with Helvetica made the official signage face only in 1989 (Untapped Cities, reported) | Specify the module and the combination rules, not every instance |
| GOV.UK (design system, Service Manual, Service Standard) | A 14-point Service Standard tied to service assessments, with shared components and patterns as point 13 (GOV.UK, read December 2026) | Tie guidance to a gate |
| IBM Design Language | Separate published sections for logos, colour, typography (IBM Plex), the 2x Grid and iconography; permission needed to use the 8-bar logo, which Paul Rand designed in 1972 (IBM) | Publish the foundations openly, guard the mark |
| Mozilla | One public portal for a family of brands, each with its own guidelines, plus its own typefaces (Mozilla brand portal) | Organise the guide by brand architecture |
| Spotify | Partner rules as hard numbers: exclusion zone, minimum sizes, artwork corner radii (4 px small, 8 px large), metadata never altered (Spotify for Developers) | Protect content integrity as well as the logo |
| Uber | Brand site organised around creative assets and co-marketing guidelines per partner type (read December 2026) | Write for each audience separately |
| Airbnb | Karri Saarinen's "Building a Visual Language" (2016) argues that one-off solutions pile up design and technical debt as teams grow | Make brand and product one language |
| Atlassian | Foundations include tokens, described as the single source of truth for interface decisions, alongside accessibility, content, logos and colour (Atlassian Design, read December 2026) | Put brand and product rules on one site, joined by tokens |
| Shopify Polaris | The old Polaris React site now redirects to Shopify's web-components framework documentation (December 2026) | Guidelines move with the platform: version them and redirect |
| Apple (marketing and identity guidelines for third parties) | Exact numbers, drawn misuses and wording rules for others' use of its marks (Apple) | The "don't" pages matter as much as the specification |

## 12. Governance: owners, councils, reviews, versions

A guideline with no owner and no gate drifts within a year (convention; [systems.md](../systems.md) section 12 covers design-system contribution, [leadership.md](../leadership.md) design operations).

- **Name a driver, an approver, contributors and those informed for each decision type** (Atlassian Team Playbook, DACI). Undefined approval is where most delay and drift start.
- **Gate by risk, not by habit:**

| Work | Gate | Approver |
| --- | --- | --- |
| Templated artefact made from the library | Self-check against the checklist | None |
| New layout or new application | Peer design review | Brand designer |
| Campaign, new graphic device, new colour, new lock-up | Brand council | Brand owner |
| Any performance figure, risk claim or regulated statement | Compliance sign-off | Legal or compliance |
| Change to the mark | Executive decision with written reasons | Chief executive or equivalent |

- **Keep the brand council small, on a fixed cadence, with written decisions.** Société Générale's design-system council rotated four designers, each giving half a day to a day a week (Société Générale design team, reported). A large council slows work; no council lets exceptions multiply.
- **Separate critique from approval.** A crit improves work in progress; an approval decides. Mixing them makes people defend instead of improve ([critique.md](../critique.md)).
- **Exceptions expire.** Grant each with a reason and an end date, and review the list at each council; repeated exceptions mean the rule is wrong.
- **Version history:** a version number and date on every page, a changelog stating what changed and why, and a deprecation notice period before an asset is withdrawn. A major version for a change to mark, colour or type; a minor one for a new application; a patch for corrections (convention, borrowed from software versioning).

## 13. Rollout

- **Inventory first:** every touchpoint, its owner, its quantity, and its replacement cost. Rollouts fail on the touchpoints nobody listed (convention).
- **Order by visibility and cost to change:** digital surfaces first because they are cheap to change; print on reorder; signage, vehicles and uniforms on their replacement cycle, unless the old mark creates confusion or legal risk (convention).
- **Launch inside before outside.** Staff use the brand first and answer customers' questions about it; give them the guide, the templates and the reason.
- **Declare the coexistence period and its end date.** Old and new will appear side by side; a stated end stops it lasting for years.
- **Withdraw old assets from every library on the end date,** and redirect old download links to the new ones.

## 14. Audits and measuring consistency

- **Audit a sample, by rule.** Collect a fixed sample of artefacts across channels each 6 or 12 months; score each against the checklist (mark, colour, type, imagery, voice, accessibility) as pass or fail per rule (convention). Per-rule scores show which rule is unclear; a single overall score hides it.
- **Count what the system makes measurable:** share of artefacts made from templates, number of open exceptions, time to approval, accessibility defects found after release, and downloads of deprecated files ([systems.md](../systems.md) section 13 for products).
- **Audit distinctive assets before a redesign.** Romaniuk's method surveys category buyers on whether each asset (colour, shape, character, sound) is famous (many link it to the brand) and unique (few link it to competitors), then invests in, develops or drops each one (Romaniuk 2018; evidence B: a measurement method with published norms, its link to sales less settled). It stops a redesign discarding the one asset people recognise ([brand-strategy.md](../foundations/brand-strategy.md) covers the dispute with differentiation).
- **Treat failures as feedback on the guide.** If most teams break one rule the same way, rewrite the rule or add a template before retraining the teams.

**Copyable audit sheet.** Score each sampled artefact once per line: pass, fail or not applicable. Record the artefact, channel, date and who made it.

```markdown
Artefact: [name] · Channel: [web/print/social/signage/...] · Date: [ ] · Made by: [team/agency] · Template used: [yes/no]
- [ ] Mark: approved lock-up, current master file, clear space and minimum size met, correct colour version for the background
- [ ] Mark count and placement: once, in the specified position and size for this format
- [ ] Colour: only palette values for this medium, proportions respected, no unapproved tints
- [ ] Contrast: text pairs at least 4.5:1 (3:1 large), graphics at least 3:1; colour never the only signal
- [ ] Type: approved families and weights only, scale and leading as specified, tabular figures in tables
- [ ] Grid: margins and spacing on the module for this format
- [ ] Imagery: matches photography or illustration direction; product unaltered; rights and consent recorded
- [ ] Icons: one family, specified stroke and size
- [ ] Voice: traits and tone for this context, names and trademarks styled correctly, no banned words
- [ ] Motion and sound: approved transitions, logo entrance as specified, captions present, loudness on target
- [ ] Regulated content: required disclosures present, in the body type class, signed off
- [ ] Accessibility: alt text, document tags or captions as the medium requires
Result: [n pass / n fail] · Rules failed: [ ] · Cause: [rule unclear / no template / ignored] · Action: [ ]
```

## 15. Sources

Apple, App Store Marketing Guidelines (read December 2026) · Spotify for Developers, design and branding guidelines (read December 2026) · NASA, Graphics Standards Manual NHB 1430.2 (January 1976) and NASA brand centre · Standards Manual reissues of the NASA (2015) and NYCTA manuals · Untapped Cities on the NYCTA manual's typeface (reported) · GOV.UK Service Manual, Service Standard and service assessments · IBM Design Language, resources and 8-bar logo pages · Mozilla brand portal · Uber brand site · Atlassian Design, foundations · Shopify, Polaris documentation · Saarinen, "Building a Visual Language", Airbnb Design 2016 · Atlassian Team Playbook, DACI · Société Générale design team, "Taming design system chaos" · Pentagram, Rolls-Royce case study (2020) · Mercedes-Benz Group, design pages; Car Design News, Wagener interview · Romaniuk, *Building Distinctive Brand Assets*, OUP 2018 · WCAG 2.2 · ISO 3664 · EBU R 128 · SIL Open Font License 1.1.

## 16. Checks

- [ ] Page one gives the owner, version, date, approval contact and exception process.
- [ ] Every rule is marked mandatory or advisory and carries its reason.
- [ ] Clear space is stated as a multiple of a mark dimension, and minimum sizes are given in mm and px for every lock-up.
- [ ] A drawn misuse gallery sits beside the logo rules.
- [ ] Each brand colour has values for every medium used (sRGB, P3 where relevant, CMYK per stock, spot coated and uncoated, RAL or NCS for paint), with a named master reference.
- [ ] Approved text and background pairs are listed with measured contrast ratios of at least 4.5:1 for body text.
- [ ] Every typeface lists its licences for desktop, web, app, video and server use, and a named fallback for each platform.
- [ ] Each frequent application is drawn with measurements and has a template with filled examples.
- [ ] Master files are downloadable from one library with descriptive file names, and no deprecated asset remains in it.
- [ ] Each decision type has a named driver and approver, and regulated content routes to compliance.
- [ ] The changelog records what changed, why and when, with a deprecation period for withdrawn assets.
- [ ] A dated audit scores a sample of real artefacts rule by rule, at least once a year.
