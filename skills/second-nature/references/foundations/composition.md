# Composition

*How to arrange a field in any medium: the frame, the grid under it, the proportions that relate its parts, the order in which the eye moves through it, and how all of these change with viewing distance and time.*

The elements being arranged (point, line, shape, value, texture, balance, rhythm) are in [form.md](form.md). Screen grids, spacing scales, breakpoints and density are in [../layout.md](../layout.md); corners and optical alignment for interfaces in [../geometry.md](../geometry.md); the graded entries on the golden ratio, the rule of thirds, balance and reading patterns in [../principles/composing.md](../principles/composing.md) and [../principles/seeing.md](../principles/seeing.md). Each medium's own conventions are in its file: [../media/editorial.md](../media/editorial.md) (page sizes, canons and editorial grids in depth), [../media/posters-outdoor.md](../media/posters-outdoor.md), [../media/presentations.md](../media/presentations.md), [../media/packaging.md](../media/packaging.md), [../media/environmental.md](../media/environmental.md). This file is the medium-neutral layer under all of them.

## Contents

1. The frame and the format
2. Grids: which kind for which job
3. Building a grid
4. Canons of page construction
5. Proportion systems, graded
6. Focal point and hierarchy
7. Eye movement and reading paths
8. White space as an active element
9. Alignment and optical adjustment
10. Cropping and framing
11. Layering
12. Distance and time
13. Format and purpose to grid and hierarchy
14. Checks

## 1. The frame and the format

Composition starts with the frame, because its proportion and size decide what arrangements are possible before anything is placed.

- **Choose the format for the reading, then the content.** A tall format suggests sequence and descent (a poster, a phone, a page); a wide one suggests panorama and comparison (a slide, a billboard, a spread). A square is static and has no natural reading direction.
- **Know whether the format is given or chosen.** ISO paper, a 16:9 slide, a platform's post size or a shelf's facing are given: design within them. A book, a brochure, a package or an invitation can be chosen: choose a proportion that serves the content, then keep it.
- **The frame has a structure before anything is in it:** a centre, two axes and two diagonals that pull placed elements towards them (Arnheim 1954; [form.md](form.md), section 13). Placing on or deliberately off that skeleton is the first compositional decision.
- **Find every edge that will cut the design:** trim and bleed in print, folds and panels in packaging and leaflets, the safe area on slides and video, platform overlays on social posts, a phone's notch and home indicator. Draw them first ([../media/print-production.md](../media/print-production.md); `scripts/format.mjs`, planned, draws trim, bleed and safe guides).

## 2. Grids: which kind for which job

A grid is a set of decisions every page or panel in a series shares, made once so they are not made again. [../media/editorial.md](../media/editorial.md), section 4, lists the five kinds with their print uses; the table here maps them across media.

| Grid | Structure | Print | Screen and slide | Signs, packs, objects |
| --- | --- | --- | --- | --- |
| Manuscript | One text block within margins | Books, letters, essays, certificates | Reading views, long articles | Single-panel signs, labels |
| Column | Vertical divisions with gutters | Reports, newsletters, newspapers | Most pages: 12, 8 and 4 columns ([../layout.md](../layout.md)) | Multi-language panels, back of pack |
| Modular | Columns crossed by rows into fields | Magazines, catalogues, poster series | Galleries, dashboards, slide masters | Sign families, exhibition panels |
| Hierarchical | Zones sized by importance, not by repetition | Covers, front pages, posters | Home pages, title slides | Front of pack: brand, product, variant zones |
| Baseline | Every line of text on one vertical increment | Any text-heavy piece, across facing pages | Vertical rhythm in a 4 pt system | Multi-line sign text |

- **The manuscript, column, modular and hierarchical taxonomy** is a teaching convention (Samara, *Making and Breaking the Grid*, 2002; NN/g uses column, modular and hierarchical for interfaces). The names matter less than knowing which decision each fixes.
- **Use a grid when a series must look related** (a magazine, a deck, a sign family, a pack range) or when much information must be ordered. A single expressive poster may need only an axis and two alignments.
- **A grid is a programme, not a cage.** Break it once per page or spread, deliberately, for the element that matters ([../layout.md](../layout.md), section 3).

## 3. Building a grid

Josef Müller-Brockmann's *Grid Systems in Graphic Design* (1981) gives worked systems from 8 to 32 fields. The method, generalised:

1. **Start from the text.** Fix the body type size and leading first; the leading becomes the baseline increment.
2. **Set the margins** from the format and the binding or viewing context (section 4 for books; the safe area for slides and screens).
3. **Divide the type area into columns,** with gutters of at least one line of leading so columns read as separate (convention).
4. **Divide into rows** whose height is a whole number of lines, with the same gutter between rows, so that images and text blocks start and end on baselines (convention).
5. **Test with the real content:** the longest headline, the widest table, the most awkward image. Change the grid, not the content, if it fails.

**Gerstner's programme.** Karl Gerstner's grid for the magazine *Capital* (1962–63), published in *Designing Programmes* (1964), is built on 58 units. The arithmetic shows why: with gutters of 2 units, 58 divides into 1 column of 58, 2 of 28, 3 of 18, 4 of 13, 5 of 10 or 6 of 8 (computed). One grid therefore carries six column structures, which is the point: a grid as a set of rules that generates many layouts, not a single layout. Use the same idea for a design system: choose a unit count that divides several ways.

**Vignelli's Unigrid.** From 1977, Massimo Vignelli's Unigrid for the US National Park Service divided every brochure by folds into panels of 4 × 8¼ in, one or two panels wide and up to six long, with sizes calculated to fit a standard 25 × 38 in press sheet with little waste (NPS, "A Brief History of the Unigrid"). Lesson: let the production constraint (sheet, fold, press) define the module, and a large family of pieces stays coherent for decades. Vignelli's own account of his rules is *The Vignelli Canon* (2010).

```css
/* untested */
/* A modular grid in CSS: 6 columns, rows on the baseline, gutters of one line */
.sheet {
  --line: 1.5rem;                       /* the body leading, the baseline unit */
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  grid-auto-rows: calc(var(--line) * 4); /* each row is four lines tall */
  gap: var(--line);
}
```

## 4. Canons of page construction

For any page read in the hand (book, report, letter, certificate, menu), the margins are the first composition. [../media/editorial.md](../media/editorial.md), section 3, gives the Van de Graaf, Rosarivo and Tschichold constructions in detail; the essentials:

- **The ninths canon** divides the page into ninths: on facing pages, inner margin one-ninth of the page width, outer two-ninths, top one-ninth of the height, bottom two-ninths. The text block keeps the page's proportion.
- **On an A4 page** that gives inner 23.3 mm, outer 46.7 mm, top 33.0 mm and bottom 66.0 mm (computed): generous, right for a fine edition, too wasteful for a working report, where margins of 15–25 mm with the bottom larger than the top are usual (convention).
- **On ISO pages, use the width for all four margins:** inner and top one-ninth of the width, outer and foot two-ninths. A4 then has 23.3 and 46.7 mm margins and a 140 × 227 mm block, near 1 : 1.62, which differs clearly from the 1 : 1.41 page (computed). The same construction in twelfths keeps the look and gives a block of 56% of the page instead of 44%.
- **On a single sheet** with no facing page (a letter, a certificate, a poster), make the side margins equal and the bottom margin larger than the top, so the block sits above the optical centre (convention).
- **Evidence: grade C.** The canons reconstruct historical practice; no reading study shows they help. Their value is a stated relation between block and page instead of an arbitrary inset.

## 5. Proportion systems, graded

| System | What it is | Evidence | Use it for |
| --- | --- | --- | --- |
| √2 (ISO 216) | 1 : 1.414. Halving the sheet keeps the ratio, so A0 (841 × 1189 mm, 1 m²) halves to A1 and on to A4 (210 × 297 mm). Proposed by Lichtenberg in 1786, standardised as DIN 476 (1922) and ISO 216 (1975) | Documented engineering, not aesthetics | Any print series that must scale: A3 poster to A5 flyer is one design. Split layouts that halve into themselves |
| Simple ratios: 1 : 1, 2 : 3, 3 : 4, 9 : 16 | The page, photo and screen proportions most work arrives in. US Letter is 1 : 1.294 (computed) | Convention | Media frames; book pages (2 : 3) |
| Golden section | 1 : 1.618 | **D** as the "most pleasing" proportion: famous examples were measured loosely (Markowsky 1992); the experiments show at most a weak, unstable effect with large individual differences (Green 1995; McManus, Cook and Hunt 2010). Detail in [../principles/composing.md](../principles/composing.md) | One ratio among several for a block, a split or a type scale. Never as a justification, and never drawn over a finished design as proof |
| Rule of thirds | Place the subject or horizon a third in from an edge | **C** at best: in framing experiments people preferred a single object at or near the centre (Palmer, Gardner and Wickens 2008) | A habit that stops reflexive centring of a photograph's subject. No evidence for "power points" |
| Dynamic symmetry | Jay Hambidge's root rectangles (√2, √3, √5, golden) with diagonals and reciprocals, *Dynamic Symmetry: The Greek Vase* (1920), *The Elements of Dynamic Symmetry* (1926) | **D** for the historical claim that Greek art was built on it: critics in 1921 (Blake; Carpenter) showed the method can fit almost any shape. **C** as a construction tool | Construction lines for a mark, a cover or a poster when you want diagonals that relate parts. Disclose it as a tool, not a discovery |
| Modular scale | Sizes from one base and one ratio | **C** ([../principles/composing.md](../principles/composing.md)) | Type and space scales; the consistency matters, not the ratio's name. A series interleaved with its double (13, 16, 21, 26, 34, 42, 55, 68) gives finer steps and still doubles cleanly ([../typography.md](../typography.md), section 5) |

- **Consistency beats the choice of ratio.** A layout built on any one ratio looks related to itself; one that mixes four looks accidental.
- **Do not claim a ratio for someone else's work** without their own statement: no on-record source says Apple's products or logo are built on the golden ratio.

## 6. Focal point and hierarchy

Hierarchy is the order in which things are seen and the confidence with which the eye knows what to look at next.

- **Rank before you place.** Write the ranking: first (one thing), second (two or three), third (everything else). Three levels carry almost any piece; a fourth is usually a sign that something should be cut.
- **Levers, in rough order of power:** isolation (space around it), value contrast, size, position, colour, weight, and in pictures a face or a word ([form.md](form.md), section 11). Use the fewest levers that make the ranking unmistakable: in type, three cues per level at most and one inside a sentence (Lupton, p. 94).
- **The first element is often a picture.** In 1,363 magazine ads tracked with eye-tracking across more than 3,600 people, the picture drew attention whatever its size, attention to text grew with its area, and the brand element passed attention on to the rest (Pieters and Wedel 2004). Grade **B**: one large commercial data set of print ads.
- **The centre is strong.** People preferred a single object at or near the centre of a frame, and when it faced one way they preferred it placed so it faced into the frame (the inward bias, Palmer, Gardner and Wickens 2008; grade **B**, replicated by the same group). Off-centre placement is for creating direction and tension, not because the centre is weak.
- **Test it.** Squint, blur or shrink to thumbnail size. If the first-ranked element is not seen first, raise its contrast or isolation before its size.

## 7. Eye movement and reading paths

| Claim | What the evidence shows | Grade |
| --- | --- | --- |
| People look at pictures along a fixed path | Gaze goes to informative regions (faces, text, edges of objects); the path depends on the person and the task. Buswell 1935; Yarbus 1967 showed that a question changes where people look | **A** that task shapes gaze; **B** for how much: classifiers could not recover the task from scanpaths in one replication (Greene, Liu and Wolfe 2012) |
| Viewers fixate the centre | A strong central bias in scene viewing, present whatever the content (Tatler 2007) | **A** |
| F-pattern on text-heavy pages | Seen in NN/g eye-tracking when a page gives no better structure; the layer-cake scan when headings are informative (Nielsen 2006; Pernice 2017, 2019) | **B**: one firm's repeated observation, descriptive |
| Z-pattern and the Gutenberg diagram | Layout lore with no eye-tracking support | **D** |
| Saliency predicts the first fixation | Computed saliency maps (Itti, Koch and Niebur 1998) predict early fixations in free viewing; meaning and task take over within seconds | **B** |

- **Do not arrange content along an F or a Z.** Give the eye something to find instead: one focal point, then informative headings and short blocks that make the layer-cake scan possible.
- **Put the entry point where the eye will land:** near the optical centre on a poster or slide, top left (top right in right-to-left scripts) on a dense document page, at the top of the first screen on a phone.
- **Use gaze and implied lines** to carry the eye from the first element to the second ([form.md](form.md), section 10).

## 8. White space as an active element

Empty space is the ground that makes figures; it groups, isolates, directs and sets tone.

- **Allocate space by rank:** the first element gets the most empty space around it. Isolation is the cheapest emphasis there is.
- **Space inside a group is smaller than space between groups** in every medium, on a menu as on a screen ([../layout.md](../layout.md), section 2).
- **Keep empty space in large, shaped areas** at the edges or across a band, not scattered as leftovers between elements, and never trapped as a hole in the middle ([form.md](form.md), section 6).
- **Space reads as premium to audiences who have learned that code,** not universally (Pracejus, Olsen and O'Guinn 2006; grade **B**). Past the point where content becomes hard to find, it costs usability ([../aesthetics.md](../aesthetics.md), section 11).
- **The Japanese idea of *ma*,** the interval as content, applies to time as well as space: the pause before a slide's reveal, the blank page before a chapter (tradition, grade **C**).

## 9. Alignment and optical adjustment

- **Every element sits on a line shared with something else:** a column edge, a baseline, a centre axis. Count the distinct left edges; fewer is calmer.
- **Align to what the eye sees, not to the bounding box.** Round letters and shapes overshoot, a play triangle centres on its mass, a lone block sits slightly above the geometric centre ([../geometry.md](../geometry.md), section 8).
- **Hang punctuation and bullets** outside the text edge in display type and pull quotes so the edge of the letters stays straight. InDesign's optical margin alignment does this for print; on screen, adjust by hand or with negative indents.
- **Align type by its cap height or x-height** to the top of an image or rule, not by the text box, which carries invisible space above the capitals.
- **Centre only short, symmetrical material:** titles, invitations, certificates, a single statement. Long centred text has no edge to return to.

## 10. Cropping and framing

- **Crop decisively.** A tight crop raises intensity and intimacy; a loose crop gives context and calm. A crop halfway between reads as indecision.
- **Leave space in the direction of gaze or travel:** the subject faces into the frame (the inward bias, section 6).
- **Face-ism:** tighter face crops raised ratings of intelligence and ambition, body crops shifted attention to physique (Archer et al. 1983; grade **B**). Crop portraits with the same ratio across a team or a series so no one is framed as lesser.
- **Avoid cropping limbs exactly at a joint** and cutting a subject's edge by a sliver; both look accidental (convention from photography).
- **Design the master to survive its crops.** One image may appear at 16:9, 4:5, 1:1 and 9:16; keep the subject and any text inside a central zone common to all of them (convention; [../media/photography.md](../media/photography.md), [../imagery.md](../imagery.md)).

## 11. Layering

- **Separate layers by value, colour and weight** so the primary layer reads first and the secondary layers recede: quiet grid lines, light rules, muted secondary text (Tufte 1990, "layering and separation").
- **Overlap means order:** what is in front is read as nearer and more important ([form.md](form.md), section 5). Keep to about three layers: ground, content, one overlay (convention).
- **Type over image needs its own ground:** an even area of the image, a scrim or a band. Measure contrast on the busiest part the text crosses, not the average ([../color.md](../color.md)).
- **Transparency is a layer that admits it is one.** Use it where content moves beneath (screen chrome) or where two meanings must be seen at once; never stack transparent on transparent.

## 12. Distance and time

The same composition fails at the wrong distance or the wrong speed. Size every element from the farthest real viewer and the time they actually give it.

| Medium | Typical distance | Time given | What must read at once |
| --- | --- | --- | --- |
| Phone | 32–36 cm mean (Bababekova et al. 2011; 129 and 100 people) | A glance to minutes | The first screen's one message and action |
| Book, report, menu | About 40 cm (optometric near distance) | Minutes to hours | The page structure; the type sets everything else |
| Slide | The back row: size the smallest element from distance divided by the display height ([../media/presentations.md](../media/presentations.md), section 9) | Seconds, while someone talks | The action title and one chart or image |
| Poster | 2 to 20 m; about 2.8 mm of cap height per metre of distance ([../media/posters-outdoor.md](../media/posters-outdoor.md), section 2) | Passing: the stopping distance first | One image or word-shape, then details at reading distance |
| Sign | Set by the far end of the approach ([../media/environmental.md](../media/environmental.md)) | While walking | The destination and the arrow |
| Package on shelf | 1 to 2 m, then in the hand ([../media/packaging.md](../media/packaging.md)) | Seconds at the shelf | Brand, product, variant |

- **Scale by visual angle:** an element that reads at distance d₁ needs its size multiplied by d₂ ÷ d₁ to read at d₂. Type that is right at 40 cm needs ten times the size at 4 m (computed).

```js
// Keep the visual angle constant: the size an element needs at a new viewing distance
export const sizeAt = (size, fromDistance, toDistance) => size * (toDistance / fromDistance);
sizeAt(2, 40, 400); // a 2 mm x-height read at 40 cm needs 20 mm at 4 m
```

- **Two distances, two compositions in one.** Posters, packs and signs carry a stopping layer (big, few elements) and a reading layer (small, complete). Design and test each separately.
- **Test at scale:** print at 100%, view a poster at about 5% of its size, stand at the back of the room, hold the phone at arm's length.

## 13. Format and purpose to grid and hierarchy

| Format and purpose | Grid | Hierarchy | Focal strategy |
| --- | --- | --- | --- |
| Book for long reading | Manuscript, ninths canon or stated margins, baseline | Two levels in the text; chapter openings as the anomaly | The text block itself; ornament minimal |
| Magazine or catalogue | Modular, 6–12 columns, baseline across the spread | Three levels per spread | One dominant image or headline per spread |
| Report, white paper, proposal | Column: 2–3 text columns or one wide plus a side column for notes | Action headings, then text, then notes and sources | A chart or key figure per page |
| Poster | Hierarchical, or modular for a series | One dominant, two supporting, small print | Picture or word-shape at the optical centre or on a strong axis |
| Billboard, banner | No grid beyond the safe area | One image, a few words, the brand | One element only |
| Slide | 12- or 6-column master with a fixed title zone | Action title, one exhibit, source line | The exhibit, not the template |
| Phone screen | 4-column fluid ([../layout.md](../layout.md)) | One primary action per view | Top of the first screen |
| Front of pack | Hierarchical zones by panel | Brand, product, variant, claims | Brand block or product image, one of them |
| Sign family | Strict modular, one panel module | Destination, direction, secondary | Type and arrow, nothing decorative |
| Certificate, invitation | Symmetrical axis, manuscript | Name or occasion first | The centre axis |
| Social post | Central safe zone common to all crops | One message | Subject centred or facing into the frame |

**Sources.** Archer, Iritani, Kimes and Barrios, *Journal of Personality and Social Psychology* (1983) · Arnheim, *Art and Visual Perception* (1954) · Bababekova, Rosenfield, Hue and Huang, *Optometry and Vision Science* 88 (2011) · Buswell, *How People Look at Pictures* (1935) · Gerstner, *Designing Programmes* (1964) · Green, *Perception* 24 (1995) · Greene, Liu and Wolfe, *Vision Research* (2012) · Hambidge (1920, 1926) and the 1921 critiques by Blake (*Art Bulletin*) and Carpenter (*American Journal of Archaeology*) · ISO 216 · Itti, Koch and Niebur, *IEEE TPAMI* (1998) · Markowsky, *College Mathematics Journal* 23 (1992) · McManus, Cook and Hunt (2010) · Müller-Brockmann, *Grid Systems in Graphic Design* (1981) · NN/g: Nielsen (2006), Pernice (2017, 2019) · NPS, "A Brief History of the Unigrid" · Palmer, Gardner and Wickens, *Spatial Vision* 21 (2008) · Pieters and Wedel, *Journal of Marketing* 68 (2004) · Pracejus, Olsen and O'Guinn, *Journal of Consumer Research* 33 (2006) · Samara, *Making and Breaking the Grid* (2002) · Tatler, *Journal of Vision* (2007) · Tufte, *Envisioning Information* (1990) · Vignelli, *The Vignelli Canon* (2010) · Yarbus, *Eye Movements and Vision* (1967).

## 14. Checks

- [ ] Trim, bleed, folds, safe areas and platform overlays were drawn before anything was placed
- [ ] The grid's gutters and row heights are whole multiples of the baseline, and the grid was tested with the hardest real content
- [ ] Every element shares an edge, baseline or axis with at least one other
- [ ] The ranking is written down, has no more than three levels, and the first-ranked element is seen first in a blurred or thumbnail view
- [ ] Margins relate to the page by a stated rule, with the bottom larger than the top
- [ ] Any ratio used is used consistently, and none is offered as the reason the design works
- [ ] No content is arranged "along an F or a Z"; headings and the focal point give the eye its path
- [ ] Empty space is concentrated in shaped areas, not scattered or trapped
- [ ] Faces and subjects face into the frame, and portrait crops in a series share one ratio
- [ ] Text over images passes contrast on the busiest area it crosses
- [ ] The smallest text was sized from the farthest real viewer, and checked at that distance or its scaled equivalent
- [ ] The master image survives every crop it will be published at
