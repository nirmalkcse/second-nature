# Print production

*How to take a design from the screen to a press without surprises: files, colour, resolution, paper, finishes, binding, folding, proofs and the printer.*

This file is the production floor under every printed piece. What goes on the page is in [editorial.md](editorial.md) (books, magazines, reports, brochures) and [stationery-occasions.md](stationery-occasions.md) (cards, letterheads, invitations, menus and the rest); large format is in [posters-outdoor.md](posters-outdoor.md) and dielines in [packaging.md](packaging.md). Screen colour, OKLCH and palettes are in [../color.md](../color.md); keeping one colour the same on paper, cloth, plastic and paint is in [../color/materials.md](../color/materials.md); choosing type is in [../typography.md](../typography.md). Printer requirements differ: every number here marked "varies by printer" yields to the spec sheet of the printer you are using.

## Contents

1. The production path
2. Files: PDF/X and export
3. Colour models: RGB, CMYK, black and spot
4. Ink limits by press and paper
5. Colour management and soft proofing
6. Resolution and effective ppi
7. Bleed, trim and safe areas
8. Paper
9. Finishes
10. Binding
11. Folding
12. Working with a printer
13. Sustainable print
14. Preflight
15. Sizes and specs
16. Checks

## 1. The production path

Decide the physical facts before the layout, because each one constrains the design: size, page count, paper, process, colours, finish, binding, quantity, date. Ask the printer for their spec sheet and output profile at the start, not at hand-off.

| Run and need | Process | Why |
| --- | --- | --- |
| Under about 500 copies, variable names or data, fast | Digital (toner or inkjet) | No plates, so short runs are cheap; colour is CMYK only on most presses (convention) |
| Thousands of copies, exact spot colours, many stocks | Offset litho (sheetfed) | Plates cost up front, then each copy is cheap; spot inks and the widest choice of paper (convention) |
| Very long runs of magazines, catalogues, newspapers | Web offset (heatset or coldset) | Paper from reels at high speed; lower ink limits and coarser screens on newsprint (section 4) |
| Thick cotton stock, a bitten impression | Letterpress | Relief plates press into soft paper; one plate per colour (section 9) |
| Posters, banners, signs | Wide-format inkjet | See [posters-outdoor.md](posters-outdoor.md) |

The break-even run length between digital and offset depends on the printer's equipment: get both quotes (varies by printer).

## 2. Files: PDF/X and export

PDF/X is a family of ISO standards (ISO 15930) for exchanging print-ready files. Every variant requires embedded fonts and a declared output intent (the printing condition), and forbids active content such as forms, sound and video (ISO 15930, as summarised by Wikipedia, read December 2026).

| Variant | Standard | Base | Allows | Use when |
| --- | --- | --- | --- | --- |
| PDF/X-1a | ISO 15930-1:2001; 15930-4:2003 | PDF 1.3 / 1.4 | CMYK and spot only; transparency must be flattened | The printer asks for it, or runs an older RIP; Tradeprint (UK) recommends X-1a:2001 |
| PDF/X-3 | ISO 15930-3:2002; 15930-6:2003 | PDF 1.3 / 1.4 | Adds colour-managed RGB and Lab with an ICC profile | Rarely asked for now |
| PDF/X-4 | ISO 15930-7:2008 (2010 ed.) | PDF 1.6 | Live transparency, optional content (layers), colour-managed CMYK, grey, RGB and spot; X-4p references the output profile externally | Modern Adobe-based RIPs; the default when the printer accepts it |
| PDF/X-6 | ISO 15930-9:2020 | PDF 2.0 | The PDF 2.0 successor | Only when the printer names it |

- **X-4 with CMYK content is the safe modern choice:** transparency stays live, so the RIP flattens it at full resolution, and colour is already in the press space so nobody else converts it (convention).
- **X-4 with RGB images hands the conversion to the printer.** Do this only when the printer's colour management is trusted and the output intent is theirs; otherwise convert yourself.
- **Export with document bleed and crop marks** unless told otherwise; Amazon KDP covers want no crop marks and no colour bars (KDP help).
- **Never edit text in Acrobat after export:** text added with the typewriter tool is not embedded (Tradeprint).
- **One PDF per component:** a perfect-bound book is a cover PDF and a text PDF (Tradeprint; KDP).

## 3. Colour models: RGB, CMYK, black and spot

| Situation | Use | Why |
| --- | --- | --- |
| Offset or toner print of photographs and full colour | CMYK process | Four inks reproduce images as halftone dots |
| A brand colour outside the CMYK gamut (bright orange, saturated green, many blues) | A spot ink (Pantone or mixed) | CMYK cannot reach it; the spot ink is mixed to the colour (convention) |
| One- or two-colour jobs, stationery reprinted for years | Spot inks | Cheaper plates, and the colour repeats across runs (convention) |
| Metallics, fluorescents, white on dark or clear stock | Spot or special inks | No CMYK build exists for them |
| Apparel, mugs, many print-on-demand products | sRGB files as the vendor asks | Printful asks for sRGB PNG, not CMYK, for its DTG and sublimation printers (Printful) |

**Black.**
- **Text in 100% K only** (C0 M0 Y0 K100), always below 12 pt (Tradeprint). Four-colour black text shows coloured fringes when the plates are slightly out of register.
- **Rich black for large solids only:** C60 K100 for a deep black, or C30 M30 Y30 K100 for a softer, warmer one, at Tradeprint (help page checked 22 December 2026); C60 M40 Y40 K100 at Jukebox (varies by printer: ask yours). A large area of K alone prints as a dark grey.
- **Never registration black** (C100 M100 Y100 K100 = 400%) in artwork: it exceeds every ink limit in section 4.
- **Reversed small type:** white type knocked out of a four-colour area fills in when plates mis-register. Keep it bold, sans or sturdy serif, above about 8 pt, or reverse it out of a single ink (convention).

**Spot colours.** A Pantone ink has one formula; the C (coated) and U (uncoated) swatches show how that same ink looks on each paper, and on uncoated stock it absorbs and looks duller (Pantone help; 4over4). Choose the swatch for the paper you will print on, and name each spot colour once: "PANTONE 186 C" in three spellings makes three plates. What the other suffixes mean, and how to write a tolerance, is in [../color/materials.md](../color/materials.md). Some printers forbid gradients in spot jobs (Tradeprint): ask.

## 4. Ink limits by press and paper

Total area coverage (TAC) is the sum of C+M+Y+K in the darkest area. Over the limit, ink dries slowly, sets off onto the next sheet and shadows go muddy. Convert to the printer's profile and the limit is applied for you; build rich blacks by hand only within it.

| Printing condition | Characterization data | Common profile | TAC |
| --- | --- | --- | --- |
| Offset, premium coated | FOGRA51 | PSO Coated v3 | 300% (ICC registry) |
| Offset, gloss or matt coated (older) | FOGRA39 | ISO Coated v2 (ECI) | 330%, with a 300% variant (reported: DUON, proof.de) |
| Offset, wood-free uncoated | FOGRA52 | PSO Uncoated v3 | 300% (ICC registry) |
| US premium coated, GRACoL | CRPC6 | GRACoL2013_CRPC6 | 320% (ICC registry) |
| US publication coated, SWOP | CRPC5 | SWOP2013C3_CRPC5 | 300% (ICC registry) |
| US premium uncoated | CRPC3 | GRACoL2013UNC_CRPC3 | 280% (ICC registry) |
| Newsprint | CRPC1; SNAP 2007 | CGATS21_CRPC1 | 240% (ICC registry) |
| Japan, premium coated | Japan Color 2011 | JapanColor2011Coated | 350% (ICC registry) |

- **Ask which profile the press runs.** Tradeprint states `ISOcoated_v2_eci.icc` and overwrites other embedded profiles. FOGRA39 is a 115 g/m² gloss or matt coated condition; FOGRA51 and 52 are its successors (ICC characterization registry).
- **SWOP and GRACoL have been defined through G7 calibration since 2006,** and the 2013 CRPC sets assume a slightly bluer, optically brightened paper (Wikipedia on SWOP, secondary).

## 5. Colour management and soft proofing

A profile describes how one device reproduces colour; converting between profiles uses a rendering intent.

| Intent | What it does | Use for |
| --- | --- | --- |
| Relative colorimetric (with black-point compensation) | Keeps in-gamut colours exact, adjusts for paper white, clips out-of-gamut colours to the edge | Graphics, logos, brand colours; most conversions (convention) |
| Perceptual | Compresses the whole gamut so gradations survive; in-gamut colours also shift | Photographs with many saturated, out-of-gamut colours |
| Saturation | Keeps colourfulness over accuracy | Business charts; rarely in design work |
| Absolute colorimetric | No white-point adjustment, so paper colour is simulated | Proofing one paper on another |

(Intents as defined by the ICC and summarised in Wikipedia's colour-management article.)

**Soft proofing** previews the conversion on screen before it happens. Set the proof to the printer's profile, turn on paper-colour simulation, and look on a calibrated display in dim, even light (convention). Expect duller saturated colours and greyer blacks, especially on uncoated paper. A soft proof shows gamut loss; it is not a contract proof (section 12).

- **Convert RGB images once, late, to the printer's profile,** keeping the RGB masters. Converting through an unknown "generic CMYK" throws away gamut you cannot get back.
- **Do not judge print colour from screen OKLCH values.** [../color.md](../color.md) builds palettes for light-emitting displays; a print palette is chosen from printed swatches and proofs on the real stock.
- **Brand colours need a print spec per paper:** a Pantone C and U reference, and a CMYK build per profile. Record them in the guidelines ([../identity.md](../identity.md), section 11).

## 6. Resolution and effective ppi

Effective ppi is the image's pixels divided by the inches it occupies when placed. A 2400 px wide image placed 8 in wide is 300 ppi; enlarged to 12 in it falls to 200 ppi. Preflight checks effective ppi, not the number stored in the file; upsampling a small image adds pixels, not detail.

| Use | Effective resolution at final size | Source |
| --- | --- | --- |
| Offset and digital print viewed at reading distance | 300 ppi | Tradeprint; KDP covers |
| Paper products and mugs on print-on-demand | 300 ppi | Printful |
| DTG apparel, all-over print | 150 ppi; never under 150 or over 600 | Printful |
| Billboards | Built at 1/2 in = 1 ft at 300 ppi (12.5 ppi at full size, computed) | Lamar spec sheet (secondary) |
| Roll-ups and banners read from metres away | 100–150 ppi | (convention, varies by printer) |

- **A working rule for halftones is 1.5 to 2 times the screen ruling** (lpi): 150 lpi coated sheetfed wants 225–300 ppi (convention).
- **Type and logos stay vector.** Rasterised type needs far more resolution than photographs and still loses its edges.
- **Hairlines at least 0.25 pt and type at least 5 pt** at Tradeprint; finishes need more (section 9).

## 7. Bleed, trim and safe areas

| Term | What it is | Value |
| --- | --- | --- |
| Trim | The final cut size | The format size |
| Bleed | Artwork extended past the trim so a slightly drifting cut never shows paper | 3 mm in ISO markets (Tradeprint; University of Bristol Print Services); 0.125 in (3.175 mm) in the US (KDP; US printers) |
| Safe area | Distance inside the trim that text and logos keep clear of | 3 mm minimum, 5 mm preferred (Tradeprint); 0.125–0.25 in in the US (varies by printer) |
| Crop marks | Marks outside the trim showing where to cut | Offset 3 mm from the trim (Tradeprint) |

- **Set bleed in the document,** not by scaling the art. In a book, if any page bleeds, the whole interior is set up with bleed (KDP).
- **Books bleed on three edges only,** never into the spine: KDP page size with bleed is trim width + 0.125 in and trim height + 0.25 in.
- **Borders parallel to the trim exaggerate cutting drift.** Make them at least 3 mm, ideally 5 mm, or leave them out (Tradeprint).
- **Display hardware hides part of the print:** the cassette of a roll-up, the lip of a frame. Read [posters-outdoor.md](posters-outdoor.md).

## 8. Paper

**Weight.** Metric weight is grams per square metre (g/m², gsm). US basis weight is the weight of 500 sheets at the grade's basic size, so "80 lb text" is far lighter than "80 lb cover" (Neenah).

| US weight | g/m² | Typical use (convention unless noted) |
| --- | --- | --- |
| 20 / 24 / 28 lb bond | 75 / 90 / 105 | Copy paper / letterhead / premium letterhead |
| 60 lb text | 89 | Book interiors |
| 70 lb text | 104 | Uncoated leaflets, French folds (Smartpress) |
| 80 lb text | 118 | Flyers, magazine pages |
| 100 lb text | 148 | Tri-fold brochures (Smartpress) |
| 65 / 80 lb cover | 176 / 216 | Light covers / brochure covers, postcards (Smartpress) |
| 100 / 110 lb cover | 270 / 297 | Postcards, invitations, cards |
| 130 lb cover | 352 | Business cards: about 350 g/m², 12 pt thick (Wikipedia, business card) |

Conversions: text lb × 1.4805 = g/m²; cover lb × 2.7048 = g/m² (paper-maker tables, secondary). Thickness (caliper) is given in points in the US: 1 pt = 0.001 in.

**Surface.**

| Surface | Character | Choose for |
| --- | --- | --- |
| Coated gloss | Sharpest images, highest density, glare | Photography-led pieces read in short glances (convention) |
| Coated silk or matt | Good images, text readable without glare | Brochures, reports, magazines (convention) |
| Uncoated | Warm, absorbent; colours flatter and darker; takes pen and pencil | Stationery, books, anything written on; ink absorbs, so judge colour on a proof |
| Cotton and heavy uncoated board | Soft, takes a deep impression | Letterpress and formal stationery |

**Grain.** Paper fibres align in one direction. Fold and bind with the grain parallel to the fold or spine: pages turn and lie flat and folds stay clean; folded across the grain, heavy stock cracks, so score it first (CreativePro; 4over4, secondary). A book's grain runs parallel to the spine. Test an unknown sheet by folding both ways, or by dampening one side and watching how it curls.

**Opacity.** Light or uncoated sheets show print from the other side. For double-sided text and solids, ask for the sheet's opacity value and fold a dummy with the real artwork before committing (convention).

## 9. Finishes

| Finish | What it is | Design rules |
| --- | --- | --- |
| Hot foil | Metallic or pigment foil pressed with a heated die | Lines at least 0.5–1 pt, text at least 8–10 pt, at least 3 mm from folds; supplied as a separate 100% K vector file or layer (4over4; Navitor; MOO) |
| Spot UV | Gloss varnish on chosen areas | Strokes at least 1 pt (4over4) to 1.5 pt (Nextdayflyers), text 7–10 pt; leave about 1/16 in between spot UV and foil (finish suppliers, secondary) |
| Emboss / deboss | Paper raised or pressed in with matched dies | Bold shapes, no fine detail, clear of folds; the reverse side shows the impression (convention) |
| Blind emboss | Emboss with no ink or foil | Relies on light and shadow: test under the lighting where it will be seen (convention) |
| Letterpress | Relief print that bites into soft stock | Heavy cotton board; floods print mottled, so prefer line and type; ink is translucent, one plate per colour (convention) |
| Die-cut | A custom shape or window cut by a steel rule | Supply the cut as a named spot-colour path on its own layer; keep text 3–5 mm inside the cut (dieline practice, secondary) |
| Soft-touch lamination | Velvety matt film | Feels premium, dulls colour slightly, marks less than gloss; stops paper recycling (convention) |
| Edge painting | Colour on the cut edges | Needs thick or duplexed board so the edge is visible (convention) |

- **Every finish is a separate file or layer, in register with the artwork,** with the same trim and bleed. Overlap foil into the print by a hair rather than butting it, unless the printer specifies a trap (convention).
- **One finish, used once, reads as considered;** foil plus spot UV plus emboss on one face reads as a sample book ([../premium.md](../premium.md), section 1, makes the same point for screens).

## 10. Binding

| Method | Pages | Rules |
| --- | --- | --- |
| Saddle stitch (staples through the fold) | Multiples of 4; best for thin booklets (convention: up to about 64–96 pages, varies by stock) | Creep pushes inner pages outward at the fore-edge: approximate creep = (pages ÷ 4) × paper thickness (Kodak workflow help, secondary); barely noticeable under about 40 pages. Supply single pages in reading order |
| Perfect binding (glued square spine) | KDP paperback 24–828 pages | Cover and text as separate PDFs; spine width = pages × paper thickness (KDP white 0.002252 in per page, cream 0.0025 in); spine text only above 79 pages; gutter grows with page count ([editorial.md](editorial.md), section 7) |
| PUR binding | As perfect | Stronger adhesive; opens flatter (convention) |
| Section sewn (Smyth sewn) | Signatures of 8, 16 or 32 pages | The most durable; lies flatter than glued (convention) |
| Case binding (hardcover) | KDP hardcover 75–550 pages | Boards wrapped by the cover; use the binder's template for hinge and turn-in (convention) |
| Wire-o, spiral, comb | Any | Opens fully flat; keep content out of the punch margin, about 10–12 mm (varies by printer) |

Worked example: a 300-page 6 × 9 in paperback on KDP white paper has a spine of 300 × 0.002252 = 0.676 in (17.2 mm), and the cover spread is 6 + 0.676 + 6 in wide plus 0.125 in bleed each side.

## 11. Folding

| Fold | Panels | Rule |
| --- | --- | --- |
| Half (bi-fold) | 2 | Equal halves; score anything heavy (Smartpress) |
| Letter (roll of 3, tri-fold) | 3 | The inside tuck-in panel is 1/16 in (about 1.6 mm) shorter so it closes flat: on 11 in, 3.6875 / 3.6875 / 3.625 in (Smartpress). On A4 (297 mm) a common split is 100 / 100 / 97 mm (convention) |
| Z (concertina of 3) | 3 | Equal panels; panels do not nest (Smartpress) |
| Gate | 3 or 4 | Middle = width ÷ 2, each gate half of that; closed gates 1/16 in shorter (Smartpress) |
| Roll (barrel) | 4–5 | Each inner panel progressively smaller (Smartpress) |
| Accordion | 4–10 | Equal panels; thinner stock above five panels (Smartpress) |
| French (right-angle) | 4 | Folded twice at right angles; light uncoated stock (Smartpress) |

- **Equal panels on a letter fold are a mistake:** the piece will not close flat.
- **Supply folded leaflets as the printer asks,** often reader spreads in panel order: an A4 to A5 leaflet is PDF page 1 = pages 4|1, page 2 = pages 2|3 (Tradeprint). Supply landscape as landscape, or the back prints upside down.
- **Score before folding heavy stock,** and always when folding against the grain; dark solids crack across a fold.
- **Keep type off the folds:** a 1/8 in clear zone each side of a fold is a common template rule (US printer templates, secondary).

## 12. Working with a printer

| Proof | What it shows | Rely on it for |
| --- | --- | --- |
| Soft proof | Gamut and paper simulation on screen | Your own decisions before sending |
| PDF proof from the printer | Their RIP's view of your file: fonts, overprint, imposition | Content, position, missing elements; not colour |
| Contract proof (inkjet to ISO 12647-7 with a measured control strip) | Colour as the press condition should print it | The colour agreement the press matches to |
| Wet or press proof | The real inks on the real paper | Spot colours, special stocks, finishes |
| Press check | Sheets off the running press | Final colour and register on long or critical runs |

- **Brief completely in writing:** quantity, finished size, pages, stocks with weights, colours (process and named spots per side), finishes, binding, packing, delivery, date. Ambiguity becomes the printer's default.
- **At a press check,** compare against the signed contract proof under standard viewing light (D50, ISO 3664), check register at the corners, solids for mottle, skin tones, the brand colour and the finish alignment. Approve one sheet, sign it, and keep it.
- **Order a blank dummy** on the chosen stock for anything bound, folded or mailed: it gives thickness, weight, spine width, how it opens and what it costs to post.
- **Overprint is a setting, not a colour.** Black text set to overprint avoids white halos; white set to overprint disappears. Ask whether the printer applies overprint itself (Tradeprint does so only for large-format vinyl and roll labels).

## 13. Sustainable print

| Lever | Choose | Why |
| --- | --- | --- |
| Fibre | FSC 100% (certified forest), FSC Recycled (100% recycled material) or FSC Mix (FSC) | The label on the piece requires a chain-of-custody certified printer and its licence code (convention) |
| Size | A format that imposes efficiently on the press sheet, such as A sizes on SRA sheets | Trim waste is paper paid for and thrown away (convention) |
| Finish | Uncoated or aqueous-coated; no plastic lamination, glitter or plastic windows where the piece should be recycled | Plastic films and glitter stop paper recycling (convention) |
| Ink coverage | Avoid floods of heavy ink on recycled projects | Heavy coverage is harder to de-ink (convention) |
| Quantity | Print to demand; digital for short runs | Overruns are the largest waste of all (convention) |

Recycled stock is slightly greyer and shifts colour: proof on the actual sheet. Claim only what is certified; "eco-friendly" without a label is the kind of claim regulators challenge (convention).

## 14. Preflight

Before sending, check in the authoring tool's preflight and again in Acrobat's output preview:

1. Trim size right; bleed on every bleeding edge; nothing important inside the safe area.
2. Colour: CMYK and named spots only (or the vendor's stated RGB); no stray RGB or Lab objects in an X-1a file.
3. Black text 100% K; rich black only on large solids; total ink within the printer's limit.
4. Images at least the effective ppi in section 6; no low-resolution screenshots.
5. Fonts embedded; no missing glyphs; no live text added after export.
6. Overprint previewed: no white objects set to overprint, no knocked-out small black text.
7. Finish layers (foil, spot UV, white ink, die line) present, named, 100% K vector, in register.
8. Page count fits the binding (multiples of 4 for saddle stitch); pages in the order asked.
9. QR codes and barcodes scanned from a print at final size (Tradeprint).
10. No security, comments or form fields in the PDF (KDP).
11. Hidden objects, pasteboard items and unused spot colours removed.

## 15. Sizes and specs

| Item | Size or value | Source |
| --- | --- | --- |
| A0 / A1 / A2 / A3 | 841 × 1189 / 594 × 841 / 420 × 594 / 297 × 420 mm | ISO 216 (papersizes.org; Kuhn) |
| A4 / A5 / A6 / A7 | 210 × 297 / 148 × 210 / 105 × 148 / 74 × 105 mm | ISO 216 |
| B1 / B2 / B5 | 707 × 1000 / 500 × 707 / 176 × 250 mm | ISO 216 |
| C4 / C5 / C6 / DL envelopes | 229 × 324 / 162 × 229 / 114 × 162 / 110 × 220 mm | ISO 269 (Kuhn) |
| Press sheets RA0 / SRA0 | 860 × 1220 / 900 × 1280 mm | ISO 217 (Kuhn) |
| SRA3 digital press sheet | 320 × 450 mm | (convention) |
| US Letter / Legal / Tabloid | 8.5 × 11 / 8.5 × 14 / 11 × 17 in (216 × 279 / 216 × 356 / 279 × 432 mm) | ANSI (papersizes.org) |
| Bleed | 3 mm ISO markets; 0.125 in (3.175 mm) US | Tradeprint; KDP |
| Safe area | 3–5 mm; 0.125–0.25 in | Tradeprint; US printers (varies) |
| Minimum type / hairline | 5 pt / 0.25 pt | Tradeprint |
| Foil / spot UV minimum line | 0.5–1 pt / 1–1.5 pt | 4over4; Navitor; Nextdayflyers |
| TAC | 240% newsprint to 350% Japan Color coated | ICC registry (section 4) |
| Effective resolution | 300 ppi offset; 150 ppi DTG | Tradeprint; Printful |
| KDP spine per page | 0.002252 in white; 0.0025 in cream | KDP |
| An 80 g/m² A4 sheet | 5 g | Kuhn (A4 is 1/16 m²) |

**Sources.** ISO 15930 (PDF/X) via Wikipedia; ICC characterization data and profile registries (registry.color.org); ECI downloads; Tradeprint, "How to design for print"; University of Bristol Print Services; Amazon KDP help on trim, bleed, margins and covers; Neenah Paper, basis weights; Smartpress, brochure folding; Printful file and embroidery guides; Markus Kuhn, "International standard paper sizes"; FSC, labels; Wikipedia on colour management and SWOP. Secondary (search summaries): 4over4, Navitor, MOO, Nextdayflyers on finishes; CreativePro and 4over4 on grain; Kodak workflow help on creep; DUON and proof.de on ISO Coated v2.

## 16. Checks

- [ ] The printer's spec sheet, output profile and ink limit were obtained before artwork started.
- [ ] The PDF is the PDF/X variant the printer asked for, with bleed, and fonts embedded.
- [ ] Every bleeding edge has 3 mm (or 0.125 in) of bleed; no text or logo sits inside the safe area.
- [ ] All text below 12 pt is 100% K; rich black appears only on large solids.
- [ ] Total ink in the darkest area is within the printer's TAC (checked in output preview).
- [ ] Every image is at least 300 effective ppi at placed size (or the vendor's stated value).
- [ ] Spot colours are named once each and chosen from the C or U swatch matching the paper.
- [ ] Foil, spot UV, emboss and die-cut art are separate 100% K vector layers meeting the minimum line and type sizes.
- [ ] Folded pieces have shorter tuck-in panels and are scored where heavy or cross-grain.
- [ ] Page count suits the binding; spine width computed from the real paper thickness.
- [ ] Grain runs parallel to the spine or main fold.
- [ ] A contract proof (or wet proof for spots and special stocks) was signed before the run.
- [ ] Barcodes and QR codes scan from a print at final size.
