# Handoff: [project] to [recipient]

<!-- How to use: copy, fill every [bracket], tick each box only after checking it on the delivered files,
     not the working files. Delete lines that do not apply rather than ticking them. Sources for the
     specs: references/media/print-production.md (PDF/X, profiles, ppi), references/identity.md section 11
     (mark deliverables), references/media/brand-guidelines.md sections 6 and 10 (fonts, libraries),
     references/media/documents.md section 11 (accessible PDF). -->

| | |
| --- | --- |
| Delivered by | [name, contact] |
| Delivered to | [name, organisation] |
| Date | [ ] |
| Version | [ ] |
| Location | [link to the folder or library] |

## 1. Inventory

| File | What it is | For | Format | Size or spec | Colour |
| --- | --- | --- | --- | --- | --- |
| [ ] | [ ] | [print / web / social / app / video] | [ ] | [ ] | [sRGB / CMYK profile / spot] |

- [ ] Every deliverable promised in the brief or proposal is listed, or its absence is explained.
- [ ] A short read-me in the folder says what each file is for and which to use first.

## 2. Naming and structure

Pattern: `[client]_[project]_[asset]_[variant]_[size-or-format]_[v01].[ext]`
<!-- e.g. harbourline_electric_social-portrait_ink_1080x1350_v03.png. Lower case, hyphens inside a field,
     underscores between fields, no spaces, a zero-padded version. People choose files by name in a
     download folder. -->

- [ ] Every file follows the pattern; no "final", "final2" or "new" in any name.
- [ ] Folders by destination: `print/`, `web/`, `social/`, `source/`, `fonts/` (if licensed to pass on), `docs/`.
- [ ] Superseded versions are removed from the delivery, not left beside the current one.

## 3. Formats by destination

**Print**

- [ ] PDF/X as the printer asked: PDF/X-4 where accepted, PDF/X-1a when the printer requires it.
- [ ] Bleed as specified ([3 mm] or [0.125 in]), crop marks only if the printer wants them.
- [ ] Fonts embedded; no RGB or Lab left in an X-1a file.
- [ ] Images at least [300] effective ppi at placed size (150 ppi for direct-to-garment).
- [ ] Small black text set as 100% K, not four-colour black.
- [ ] A proof (hard or soft) approved by [name] on [date].

**Screen**

- [ ] Raster images as sRGB, at 1x and 2x where they are placed in HTML, with width and height known.
- [ ] Social images at the exact platform size (templates/social/), exported at device scale factor 1, sRGB.
- [ ] Vector marks as SVG with a `viewBox`, no fixed size, no embedded raster, optimised.
- [ ] Favicon set, touch icon and manifest icons, if in scope (`scripts/mark.mjs kit` prints the markup).

**Documents and decks**

- [ ] The editable source (DOCX, PPTX, Keynote, Google file) as well as the PDF.
- [ ] The shared PDF is tagged: title, language, headings, reading order, alt text, table headers.
- [ ] Email: HTML under about 100 KB, plus its plain-text part.

**Design source and tokens**

- [ ] Design file link with edit rights transferred, or a duplicated copy, at a named version.
- [ ] Tokens exported (for example `node scripts/tokens.mjs "#hex" --format dtcg`), matching the shipped values.

## 4. Colour

- [ ] Each colour stated per medium: sRGB hex for screen, CMYK for the named printing condition, spot references for coated and uncoated, paint references where needed.
- [ ] The CMYK profile is named, not assumed: [PSO Coated v3 (FOGRA51) / PSO Uncoated v3 (FOGRA52) / GRACoL2013_CRPC6 / the printer's own].
- [ ] Screen exports are converted to sRGB with the profile embedded, not exported in Display P3.
- [ ] Text and background pairs meet 4.5:1 (3:1 for large text and graphics), with the ratios listed.

## 5. Fonts and licences

| Family | Weights | Foundry or source | Licence type | Covers | Licence holder | Can we pass the files on? |
| --- | --- | --- | --- | --- | --- | --- |
| [ ] | [ ] | [ ] | [desktop / web / app / server / open] | [the uses in this delivery] | [ ] | [yes / no] |

- [ ] Every font in every delivered file is listed above.
- [ ] Each use in the delivery (print PDF, website, app, video, generated documents) is covered by a licence the client holds or will buy.
- [ ] Font files are included only where the licence allows it; otherwise the purchase link is given.
- [ ] No San Francisco or New York font files outside Apple-platform work: their licence does not allow it.

## 6. Sources, rights and credits

| Asset | Source | Licence or permission | Credit line required | Expires |
| --- | --- | --- | --- | --- |
| [Photograph] | [photographer, library and ID] | [licence type, territory, media] | [ ] | [ ] |
| [Quote] | [person, date] | [written permission on file] | [ ] | [ ] |
| [Data] | [publisher, table, date] | [terms] | [source line text] | [ ] |

- [ ] Every image, illustration, icon set, typeface, quote and data set has a recorded source.
- [ ] Model and property releases are on file for recognisable people and private places.
- [ ] Generated or materially altered images are labelled as such where the law or the platform requires it.
- [ ] Every number in the work traces to a source in this table.

## 7. Accessibility

- [ ] Alt text written for every informative image, and empty for decorative ones.
- [ ] Captions supplied and checked by hand for video with speech.
- [ ] Contrast measured, not judged by eye (`node scripts/palette.mjs --check <text> <background>`).

## 8. Sign-off

| Check | Who | Date |
| --- | --- | --- |
| Files opened on a clean machine and render as expected | [ ] | [ ] |
| Recipient confirms receipt and access | [ ] | [ ] |
| Archive copy stored at [location] | [ ] | [ ] |
