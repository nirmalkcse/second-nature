# One colour across many materials

*How to keep a colour recognisable from screen to paper, cloth, plastic, paint and light: what changes it, which reference to trust, and how to write a specification a supplier can meet.*

Ink limits, profiles and black are in [../media/print-production.md](../media/print-production.md). A form to fill in is `templates/color/colour-spec.md`.

**Pantone's numbers and colour values are proprietary. This toolkit ships none, and no tool in it converts to or from them.** To choose or check a Pantone colour, use a physical guide or Pantone's own software. Any free table that claims to list the values is a guess about somebody's print of somebody's scan.

Marks: (convention) agreed practice, (reported) a secondary source, (estimate) a starting figure, (suggestion) this toolkit's own advice. Section 11 lists the sources.

## Contents

1. The short version
2. Why a colour changes
3. Matches that break under another light
4. Two systems, and what the suffixes mean
5. Choosing the master reference
6. Tolerance: delta E in plain words
7. Writing the specification
8. Several suppliers, several runs
9. Spot, process and proofs
10. Guides fade
11. Sources
12. Checks

## 1. The short version

1. Choose the colour on the hardest material first. The screen can show nearly anything the others can, so it goes last.
2. Name one physical object as the master. Everything is compared with that object, not with a memory or a screen.
3. Expect a family likeness across materials, and an exact match only within one material.
4. Write down the light, the method, the tolerance and who approves.
5. Approve a sample on the real material before every first run, and keep it in the dark.

## 2. Why a colour changes

Pantone gives four causes of drift: people mean different things by a word such as "navy"; materials differ; suppliers differ; and one production run differs from the next. Each has its own cure: a reference, a material sample, a shared target and a retained standard.

| Material | What it does to the colour | Plan for |
| --- | --- | --- |
| Coated paper | Ink stays on the surface: cleaner and deeper | The strongest version print can give |
| Uncoated paper | Ink sinks in and spreads: duller, and tints get darker | A second reference for uncoated, chosen by eye. One vendor's table has a 50% tint printing near 66% on coated and 73% on uncoated |
| Cotton | Matte and textured, so it looks deeper and softer | A cotton reference, a dyed sample, a wash test |
| Polyester and nylon | A sheen, and different dyes. Very bright colours are possible (convention) | Its own sample. Do not expect it to match cotton in every light |
| Plastic | Colour through the body. Gloss, thickness and the resin's own tint all show | A moulded chip in the real resin, thickness and finish |
| Paint and powder coat | Gloss level changes how dark it looks | The colour and the sheen together, on a panel |
| Metal, foil, metallic ink | Changes with the angle | Viewing angle, or a sample to compare. Never a screen value alone |
| Glass and clear film | What is behind shows through | White under the colour, or a sample filled with the product |
| Screens | Light, not pigment. Settings and brightness vary | An sRGB value, and a P3 one if wanted, chosen by eye against the master |
| LED walls and coloured light | Narrow bands of light: they shift other materials nearby | Test the material under the wall |

(Rows without a source are convention.)

**Some colours do not exist on some materials.** Pantone says so itself, and gives it as one reason for having two systems. Vivid orange, green and blue are the usual losses in four-colour print (reported). When it happens, choose the nearest version that keeps the *character* (its warmth and its depth), rather than the nearest number.

**Surroundings change it too.** The same chip looks lighter on black and duller beside something brighter. Judge samples on a mid-grey card, all at the same size.

## 3. Matches that break under another light

Two samples can match by a window and disagree in the shop. That is **metamerism**: they reflect the spectrum differently, and only one light hides the difference. It is common when the pigments or dyes differ, which is exactly the case across materials.

- **Look under three lights:** daylight, the light where it will be sold or used, and a warm home light.
- **Agree the main light.** Pantone's light booth page recommends D50 (5000 K) for print and its Formula Guides, and D65 (6500 K) for textiles, coatings and hard goods. Its booths also carry TL84, a shop light used in Europe and the Pacific Rim.
- **Ask for the same pigments** across parts that will sit side by side, or accept a match in one named light only. Write down which.
- **A cheap test:** carry both samples from the window to the darkest shop aisle. If one turns red or green, stop.
- Only an instrument that measures the whole spectrum can predict this (reported, Konica Minolta).

## 4. Two systems, and what the suffixes mean

Pantone keeps two systems, for two reasons it states: markets need different colours (fashion wants more whites, blacks and neutrals; packaging wants colours that stand out on a shelf), and materials can reach different colours.

| System | Made for | Codes you will see |
| --- | --- | --- |
| Pantone Matching System (graphics) | Print, packaging, digital, screen printing | A number or name plus **C** (coated paper) or **U** (uncoated paper) |
| Fashion, Home + Interiors | Textiles; also coatings and pigments, such as cosmetics, paint, leather, accessories | Six digits plus **TCX** (cotton), **TPG** (paper guide of the same colours) or **TPM** (metallics on paper) |

- **C and U are one ink on two papers.** They look different because the paper is different. If the uncoated version disappoints, pick another number for uncoated work, and write both down.
- **TCX and TPG share numbers but not chemistry:** one is cotton, the other lacquered paper. Check them against each other before a factory swaps one for the other (reported).
- **TPX** is the older paper version, replaced by TPG (reported).
- **The two systems do not line up.** A graphics colour has no automatic twin in the fashion one. Choose the pair by eye, under the agreed light, and record it as your decision.

## 5. Choosing the master reference

| If the brand lives mostly on | Make the master | Then derive |
| --- | --- | --- |
| Packs and print | A printed swatch on the main paper | Uncoated, four-colour, screen, then cloth and paint |
| Clothing and soft goods | A dyed cotton swatch | Other fibres, trims, labels, screen |
| Products and spaces | A painted or moulded panel with its finish | Print, screen |
| Screens only | The sRGB value | A printed swatch *now*, before the first box or T-shirt needs one |

- Keep three copies: one to use, one for the main supplier, one unopened in the dark.
- **A picture of a swatch is not a swatch.** Nor is the colour in a PDF.
- **Test before you commit.** Ask for the candidate colour in the two hardest materials. If one cannot be made, change the colour, not the material (suggestion).

## 6. Tolerance: delta E in plain words

Delta E is the measured distance between two colours. Several formulas exist and their numbers are not interchangeable. Ask for **delta E 2000** (written ΔE00), which follows the eye better than the oldest one. Always write the formula beside the number.

| ΔE00 to the approved standard | What it means |
| --- | --- |
| Under 1 | Hard to see, even side by side |
| 1 to 2 | Just visible on close inspection |
| 2 to 3 | Visible when parts touch. Usually fine for things seen apart (estimate) |
| 3 and over | Clearly visible, and often refused |

The bands are Konica Minolta's, apart from the third. What others ask for: one instrument maker gives 1.0 for luxury cosmetics and 2.0 for hidden car parts, as examples. A large manufacturer's print specification asks for 2.0 or less on ink samples, 2.5 on main brand colours in production and 3.0 on secondary colours (reported, 3M).

- **Tight where parts touch, loose where they never meet.** A lid and its jar need under 1.5. A tote bag and a website do not (suggestion).
- **A number is not approval.** Greys and skin-like tones can fail to the eye at a value that a strong red would pass. Look as well.
- **Measure like with like.** ΔE between cotton and gloss plastic says little, because the surface changes the reading. Set a standard for each material, and hold each to its own.
- `difference()` in `assets/color.js` is a distance in OKLab for screen work. It is **not** ΔE00. Do not put its number in a specification.

## 7. Writing the specification

One row per material. `templates/color/colour-spec.md` has the whole form.

| Field | Good | Not enough |
| --- | --- | --- |
| Reference | "Approved cotton swatch no. 3, signed and dated" | "Brand blue" |
| Material and finish | "Polypropylene, 1.2 mm, fine matte texture" | "Plastic" |
| Light | "D65 booth, then TL84" | "Daylight" |
| Tolerance | "ΔE00 2.0 or less to the approved sample, average of 5 readings" | "Must match" |
| Direction | "If in doubt, darker and redder. Never greener" | Nothing |
| Check | "First piece, then every 1,000. Record kept" | "We will look at it" |
| Approval | "One named person, in writing, on a physical sample" | "Marketing" |

**Say which way it may err.** It is the most useful line and the one most often missing. Every brand colour has one direction in which it stops being itself.

## 8. Several suppliers, several runs

- **One target for all.** Send every supplier a cutting from the same approved sample. A copy matched to a copy drifts.
- **Compare suppliers with each other,** as well as with the standard. Two that are each 2 away in opposite directions are 4 apart.
- **Keep the first good piece** of every run, dated, flat, in the dark. The next run is matched to the master, then checked against this piece.
- **Order joined parts together.** Dye lots, coil batches and resin batches differ. Buy enough for the job and some spare.
- **Ask before substitutions.** A new pigment, paper or dye house is a new approval.
- **Re-measure the master each year** and replace it before it moves.

## 9. Spot, process and proofs

| Choose | When | Cost |
| --- | --- | --- |
| Spot ink | The colour is the brand, covers large areas, falls outside CMYK, or must repeat for years | A plate or station for each ink |
| Process (CMYK) | Photographs, many colours, short digital runs | Some colours dull, and the result varies more between presses |
| Extended process (adds orange, green, violet) | Ranges with many brand colours on one press | Needs a printer set up for it |

A paper maker puts the share of Pantone colours that CMYK can approach at about 55%, and about 90% with the three extra inks (reported). No official figure from Pantone was found.

**Proofs, from weakest to strongest:** screen preview, desktop print, contract proof made to a named profile, drawdown of the real ink on the real stock, press proof. Approve colour from the last two. A contract proof imitates a spot ink with other inks, so it shows position better than colour (convention).

**For cloth, ask for a lab dip;** for plastic, a moulded chip; for paint, a sprayed panel. Allow for two or three rounds (estimate).

## 10. Guides fade

Pantone says handling, light, humidity and skin oil all make its guides less accurate, that colours fade and paper yellows over 12 to 18 months, and that guides should be replaced about that often. It says yellows and oranges usually go first, that reds are also prone, and that light blues and greens fade faster than darker shades.

- Write the purchase date on the cover. Keep guides shut, dry and in the dark.
- Hold swatches by the edge.
- Before a costly decision, compare your page with a newer guide.
- A supplier with an old guide and you with a new one are using two standards. Ask for the edition.

Pantone sells guides, so it has an interest in the interval. The causes are real; the exact timing depends on use.

**A figure to leave alone.** The same page says that colour raises brand recognition by up to 87% and sells products 50 to 85% more effectively. No study is named there, and searches for this toolkit found none behind such figures. Do not put them in a pitch.

## 11. Sources

- **Pantone, read 22 December 2026:** "Pantone Color Systems" (two systems, why, codes, four challenges, why guides need updating); "Here's How Often You Should Be Replacing Your Pantone Guides"; the Pantone Light Booth page. Facts are restated in our own words. PANTONE is a trademark of Pantone LLC, which has no part in this toolkit.
- **Codes TCX, TPG, TPM, TPX (reported):** Colour Confidence, "How to read your colour references".
- **Metamerism:** Datacolor, "What is metamerism?"; Konica Minolta Sensing, on the same subject.
- **Delta E:** Konica Minolta Sensing, "What is Delta E" (bands under 2, and the two examples); 3M's print quality specification CRD-1200 (reported, excerpt).
- **Dot gain:** Esko's table of printing standards. The ISO standard itself was not read.
- **CMYK share:** Mohawk Connects (reported). **LED light on materials:** American Cinematographer (reported).

## 12. Checks

- [ ] The master is a physical object with a date and a signature
- [ ] The colour was tried on the two hardest materials before it was announced
- [ ] Each material has its own row: finish, light, tolerance, direction of error
- [ ] The delta E formula is named beside every number
- [ ] Parts that touch were compared under daylight, shop light and warm light
- [ ] Every supplier holds a cutting of the same sample
- [ ] No Pantone value was taken from a free table or a screen
- [ ] The guide in use is dated and not faded
