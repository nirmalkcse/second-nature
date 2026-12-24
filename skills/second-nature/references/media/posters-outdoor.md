# Posters and outdoor

*How to design posters, flyers, banners, roll-ups, billboards and event systems that are read in the time and at the distance people actually give them.*

This file is about formats seen from a distance or in passing. Prepress, colour conversion, paper and finishes are in [print-production.md](print-production.md); booklets and brochures in [editorial.md](editorial.md); tickets, invitations and postcards in [stationery-occasions.md](stationery-occasions.md); building signs and the full legibility rules for wayfinding in [environmental.md](environmental.md). Type choice and setting are in [../typography.md](../typography.md), contrast arithmetic in [../color.md](../color.md), composition in [../layout.md](../layout.md). Not covered: screen-based display advertising ([advertising-email.md](advertising-email.md)).

**Goes further:** [foundations/composition](../foundations/composition.md) (composition) · [advertising-email](advertising-email.md) (campaigns and ads).

## Contents

1. The one-second read
2. Distance sets the size
3. Poster traditions worth learning from
4. Posters: sizes and production
5. Flyers and leaflets
6. Banners and roll-ups
7. Billboards and out-of-home
8. Event and festival systems
9. Mistakes
10. Checks

## 1. The one-second read

A poster is the purest test of hierarchy because it gets almost no time. A person walking past decides in about a second whether to stop; a driver gets a few seconds and cannot stop. Everything on the sheet must be ranked so that the first glance gets the one thing that matters, and the second glance, if there is one, gets the rest (convention; the timing is the reason, see section 7 for the measured outdoor figure).

Design for two distances on every poster:

| Distance | What it must deliver | Typical content |
| --- | --- | --- |
| Stopping distance (passing, across a street or a hall) | One image or one word-shape, and enough to know what it is | The idea, the title, the brand |
| Reading distance (the person has walked up) | Everything needed to act | Date, time, place, price, how to book, small print |

Rules:

- **One focal element.** One image, or one typographic block, takes most of the area and most of the contrast. Two equal focal points split the one second between them, so neither is read (Arnheim's visual weight; [../layout.md](../layout.md) section 5).
- **Rank the words before drawing.** Write the copy as a numbered list: 1 is seen from across the street, 2 from a few metres, 3 at arm's length. If there are more than three levels, cut words, not type size.
- **Answer in the reader's order:** what, when, where, how to get in. A poster that hides the date below the sponsors fails its job however it looks (convention).
- **Test small.** Print or view the design at about 5% of its final size, or at thumbnail size on screen. If the focal element and the title still read, the hierarchy holds at distance (convention). Lamar's brevity test is the outdoor version: print the design on a Letter sheet, hold it up 6 ft (1.8 m) from someone for 5 seconds, cover it, and ask what they remember (Lamar design tips).
- **Squint and greyscale.** The hierarchy must survive with colour removed, because outdoors light, distance and dirt flatten colour first ([../color.md](../color.md) section 3).

Evidence: the "one second" is a maxim from practice (grade **C**). The outdoor viewing time in section 7 is an industry figure, not a peer-reviewed measurement (grade **C**). The letter-height rules in section 2 come from road-sign research (grade **A** for the basic relation between letter height and legibility distance).

## 2. Distance sets the size

Letter height is set by the viewing distance, not by the sheet. The US road-sign manual's working rule is a legibility index of 30 ft of legibility distance per inch of letter height, chosen to cover drivers with 20/40 acuity; drivers with better vision read at 40 ft per inch or more (FHWA research report 15-027, applying the MUTCD criterion). In metric that is **about 2.8 mm of cap height per metre** of distance (computed).

| Viewing distance | Minimum cap height at 30 ft/in (computed) | About this point size, sans with cap height 0.7 em (estimate) |
| --- | --- | --- |
| 1 m | 2.8 mm | 11 pt |
| 2 m | 5.6 mm | 22 pt |
| 3 m | 8.3 mm | 34 pt |
| 5 m | 14 mm | 56 pt |
| 10 m | 28 mm | 112 pt |
| 20 m | 56 mm | 225 pt |
| 50 m | 139 mm | 562 pt |
| 100 m | 278 mm | 1,125 pt |

```js
// Minimum cap height (mm) for a viewing distance (m): legibility index of 30 ft/in = 360 in/in
export const capHeightMm = (distanceM, index = 360) => (distanceM * 1000) / index;
// Point size for that cap height; capRatio is the face's cap height in em (0.65–0.75 for most sans)
export const ptFromCapMm = (capMm, capRatio = 0.7) => capMm / capRatio / (25.4 / 72);
// capHeightMm(5) → 13.9; ptFromCapMm(13.9) → 56
```

**The table is for a sign that faces the reader.** A shop fascia lies flat to the road and is read from the side, at about 30 degrees, by people going past. The sign industry's own standard then uses an index of 10, not 30: letter height in inches is (lanes × 10 + setback in feet) ÷ 5. In metric, **mm = 16.7 × (lanes × 3.05 + setback in metres)** (USSC Foundation 2018; metric form computed). Two lanes and a 3 m setback need capitals of 152 mm. The table above would give 25 to 51 mm, three to six times too small. `sn sign plan` does both sums, and adds the time a driver has.

How to use the table:

- **It is a floor, not a target.** It is the size at which a person with modest acuity can just read a short word in good conditions. Headlines on a poster should be two to four times the floor so they read at a glance, not with effort (estimate).
- **Add for difficulty.** The US Sign Council index adds about 15% height for all-capital text and up to 1.5 times the height in visually complex surroundings (reported, via an annotated bibliography of sign legibility research). A poster on a cluttered street or a crowded hall wall is a complex surrounding.
- **Low vision needs much more.** The Smithsonian's accessible exhibition guidelines give 9 mm x-height at 1 m, 19 mm at 2 m and 28 mm at 3 m (Smithsonian Guidelines for Accessible Exhibition Design, Fig. 12): roughly three times the road-sign floor. Use these where older or low-vision people are a main audience. Details in [environmental.md](environmental.md).
- **Weight and width matter as much as height.** Thin strokes, hairline serifs, condensed widths and scripts lose legibility first at distance (Lamar design tips; [../typography.md](../typography.md) section 1 on stroke contrast).
- **Measure the real distance.** A corridor poster is read from 2 to 5 m; a poster across a station concourse from 10 to 20 m; a roadside bulletin from 100 to 180 m (estimate). Size from the far end of the range for the title and the near end for the details.

## 3. Poster traditions worth learning from

Each tradition is a different answer to the one-second problem. Use them as methods, not as styles to copy.

| Tradition or designer | What it did | What to take from it |
| --- | --- | --- |
| Swiss, or International Typographic Style (1950s–1960s) | Grids, sans-serif type, objective photography, asymmetric layout. Josef Müller-Brockmann's concert posters for the Zurich Tonhalle; his *Grid Systems in Graphic Design* (1981) | Hierarchy made by position, size and space on a grid; information that reads in order. The model for timetables, programmes and information-heavy posters |
| Polish School of Posters (about 1950s–1980s) | Painted, hand-lettered film and theatre posters built on a visual metaphor rather than a still from the work. Henryk Tomaszewski, often called its father, taught at the Warsaw Academy of Fine Arts; the term is credited to Jan Lenica. The Poster Museum at Wilanów opened in 1968 | One unexpected image that carries the whole idea; lettering drawn as part of the picture |
| Saul Bass (film posters and titles, 1950s–1990s) | Reduction to a single cut-paper symbol and a few words: *Anatomy of a Murder* (1959) | Find the one shape that stands for the subject; a symbol survives distance and reproduction where a photograph does not |
| Milton Glaser | *Dylan* (1966), a poster inserted in Columbia's *Bob Dylan's Greatest Hits*: the profile silhouette with coloured hair and a typeface drawn for it (MoMA collection record) | A silhouette plus one burst of colour; the name in a single word |
| Paula Scher | Posters for the Public Theater in New York since 1994 (Pentagram), with wood type at very large size as the image: *Bring in 'da Noise, Bring in 'da Funk* (1995, Cooper Hewitt) | Type as the picture; a family of posters that is recognisable from across the street before any word is read |

Sources for dates: Cooper Hewitt and Poster House records give the Scher poster as 1995 (Google Arts and Culture says 1996); MoMA for Glaser; culture.pl and the museum for the Polish school. Bass and Müller-Brockmann dates are standard references, not fetched this session.

What the five share: one dominant element, very few words at the stopping distance, and a decision about what to leave out. None of them relies on a stock photograph with a headline on top.

## 4. Posters: sizes and production

| Market | Size | mm | in |
| --- | --- | --- | --- |
| ISO 216 | A3 | 297 × 420 | 11.7 × 16.5 |
| ISO 216 | A2 | 420 × 594 | 16.5 × 23.4 |
| ISO 216 | A1 | 594 × 841 | 23.4 × 33.1 |
| ISO 216 | A0 | 841 × 1189 | 33.1 × 46.8 |
| ISO 216 B series | B2, B1, B0 | 500 × 707; 707 × 1000; 1000 × 1414 | |
| US | Common poster sizes | 457 × 610; 610 × 914 | 18 × 24; 24 × 36 |
| US film | One sheet | 686 × 1016 | 27 × 40 |
| UK film | Quad (landscape) | 1016 × 762 | 40 × 30 |

A-series sizes share the 1:√2 ratio, so one layout scales from A3 to A0 with only a change of size ([../layout.md](../layout.md) section 6). US poster sizes do not share a ratio: 18 × 24 is 3:4 and 24 × 36 is 2:3, so a series that must run at both needs two layouts. Film sizes are trade conventions (papersizes.org).

Production, in brief (detail in [print-production.md](print-production.md)):

- **Bleed** 3 mm in ISO markets, 0.125 in (3.2 mm) in the US; keep text 5 mm or more inside the trim on large sheets (convention, varies by printer).
- **Resolution** 300 ppi effective at final size for anything read at arm's length; large posters read from metres away are commonly accepted at 150 ppi at final size (convention: ask the printer). Type and logos stay vector at every size.
- **Frames hide the edges.** Snap frames, lightboxes and bus-shelter cases cover part of the sheet: a UK 6-sheet of 1.20 × 1.80 m shows only about 1.14 × 1.71 m (papersizes.org). Get the visible area from the site owner and keep everything that matters inside it.
- **Stock and finish.** Indoor posters on 130 to 170 g/m² silk or gloss are common (convention). Outdoor paste-up uses blueback paper, which stops the old poster showing through (convention). Gloss lamination glares under spotlights and sun; matt reads from more angles.
- **Wide-format printers** often run RGB workflows: send what the printer's spec sheet asks for, not a default CMYK PDF.

## 5. Flyers and leaflets

A flyer is a poster that is handed over, so it is read at arm's length, often one side only, often for a few seconds.

| Size | mm | Use |
| --- | --- | --- |
| A6 | 105 × 148 | Handouts, counter stacks |
| A5 | 148 × 210 | The default handout |
| A4 | 210 × 297 | Notices, menus, information sheets |
| DL | 99 × 210 | Racks and envelope inserts: one third of A4, fits a DL envelope (ISO 269) |
| US Letter, Half Letter | 8.5 × 11 in; 5.5 × 8.5 in | US equivalents of A4 and A5 |

- **The front works alone.** Many flyers are seen one side up on a table or a mat, so the front carries the what, when and where; the back carries detail (convention).
- **One message, one action.** A flyer with three offers is read as none. The action (a date, a URL, a code) is the second-largest thing on the page.
- **Type at reading distance:** body 9 to 11 pt; headline sized for across a table, about 1 m (section 2), so at least 24 pt in practice (estimate).
- **QR codes** printed at a size that scans from the expected distance and tested on the final proof; put the URL in words beside it for people who will not scan.
- **Stock:** 130 to 170 g/m² for handouts (convention); folded leaflets follow the panel rules in [editorial.md](editorial.md).
- **Thin borders** near the trim show every millimetre of cutting drift; make a frame at least 3 to 5 mm wide or leave it out (Tradeprint design guide).

## 6. Banners and roll-ups

| Format | Common sizes | Notes |
| --- | --- | --- |
| Roll-up (pull-up) banner | 850 × 2000 mm in metric markets; 33 × 81 in (838 × 2057 mm) in the US; also 24, 47 in wide | The base cassette hides the bottom of the print: suppliers specify 3 to 6 in (75 to 150 mm) bottom safe area (supplier templates, reported) |
| Hemmed banner with grommets | Made to order | Keep text 25 to 50 mm clear of hems and eyelets (convention, varies by maker) |
| Mesh banner | Made to order | Coarse: fine type breaks up across the holes, so keep type large and bold. It eases the wind less than sellers say (below) |
| Fabric (tension) banner | Made to frame | Dye-sublimated; check the frame's template for the hidden edge |

- **The top half does the work.** At an event the lower third of a roll-up is hidden by tables, chairs and people. Logo, one line of proposition and the image belong above about 1.2 m from the floor (convention).
- **Read from 3 to 5 m:** the floor in section 2 gives 8 to 14 mm cap height; in practice the headline is several times that.
- **One banner, one sentence.** Bullet lists and paragraphs on a roll-up are not read; put them in a leaflet beside it.
- **Use the supplier's template** for the exact stand model: cassette heights and top rails differ between stands (supplier templates, reported).
- **Resolution follows the distance, not the size.** The eye stops seeing single dots at about 87 ÷ metres ppi (computed, 1 arc-minute). Send roughly twice that and never under 50 at full size: 180 ppi for a stand read at 1 m, 90 at 2 m, 50 from 3.5 m (proposal; the printer's sheet wins; `sn sign plan` works it out). A 6 × 3 m banner at 300 ppi is a 10 GB file that looks no different. Type stays vector.
- **Wind is an engineer's question.** A 6 × 3 m banner takes about 375 kgf at 60 km/h and 1,040 at 100 (computed, drag 1.2). Slits do almost nothing: in a wind tunnel, vents over 3% of the area cut the load by about 2% (Mason and Roberts 2016). Make it smaller, add fixing points, take it down in a storm.

## 7. Billboards and out-of-home

Sizes (out-of-home sizes are set by the media owner; always use their spec sheet):

| Market | Format | Size |
| --- | --- | --- |
| US | Bulletin | 14 × 48 ft (4.27 × 14.63 m) (Lamar) |
| US | 30-sheet poster | 10 ft 6 in × 22 ft 9 in (Lamar) |
| US | 8-sheet (junior) poster | 6 × 12 ft (AdQuick, reported) |
| UK | 48-sheet | 6.10 × 3.05 m (papersizes.org) |
| UK | 96-sheet | 12.19 × 3.05 m (papersizes.org) |
| UK | 6-sheet (bus shelter, street furniture) | 1.20 × 1.80 m, visible about 1.14 × 1.71 m (papersizes.org) |

What the outdoor industry says, and how much to trust it:

- **Viewing time about 7 seconds** for a bulletin, and many drivers cannot look for all of it; **copy of 9 words or fewer** (Lamar design tips sheet). Lamar's current web page is stricter: seven words or fewer, and four to five seconds of exposure. Grade **C**: industry rules of thumb, consistent with the road-sign research, not a published study.
- **Letter height by distance** (Lamar design tips): 100 to 200 ft, 4 to 8 in; 200 to 300 ft, 8 to 10 in; 300 to 350 ft, 10 to 15 in; 350 to 500 ft, 15 to 20 in; 500 to 600 ft, 20 to 24 in. These work out at about 25 ft per inch, slightly more generous than the 30 ft/in road-sign floor (computed).
- **Three parts:** an image that stops the eye, a copy line, and the advertiser's name (Lamar design tips). The name is the part that must survive if nothing else does.

Rules:

- **Seven to nine words, total,** including the brand. A phone number or a long URL cannot be noted by a driver; give a name people can search for later (Lamar design tips).
- **Contrast by lightness.** Dark on light or light on dark; complicated backgrounds behind text reduce legibility (Lamar design tips). Hue contrast without lightness contrast disappears at distance and at dusk ([../color.md](../color.md) section 3).
- **Bold, open letterforms.** No thin strokes, no scripts, no tight tracking at display size, because spacing that looks tight up close fills in at distance (Lamar design tips; convention for the tracking).
- **Build at scale.** Bulletins are often built at 1/2 in to 1 ft at 300 ppi, the equivalent of 12.5 ppi at full size (Lamar spec sheet, reported). Digital panels each have their own pixel dimensions: build to the panel's spec.
- **Digital roadside screens** are regulated locally (minimum time a message stays up, brightness at night, whether motion is allowed): get the rules for the site before designing a sequence (reported; varies by jurisdiction).
- **Night.** Illuminated faces flatten mid-tones and make white areas glow; check the design at low brightness on a dark ground.
- **Ethics.** A billboard is seen by people who did not choose to see it, including drivers. No imagery designed to startle or distract at the moment of driving, and no fake urgency.

## 8. Event and festival systems

An event is not one poster but a family of pieces that must be recognisable as one before anyone reads them: poster series, programme, tickets, wristbands, stage screens, signage, social posts, merchandise, sponsor boards. Build it as a system ([../identity.md](../identity.md) section 10).

| Fixed (never changes) | Flexible (changes per piece, day or stage) |
| --- | --- |
| Name and wordmark, one or two typefaces, the grid, the date block, the sponsor band | Image, colour per day or venue, the artist or speaker shown, the format |

- **One date block, designed once.** Name, dates, place and URL set as a single unit that appears in the same corner on every piece. People learn where to look.
- **Line-up hierarchy.** Billing order and relative type size are often agreed in performers' contracts (reported, convention in music promotion). Set tiers by size steps that cannot be mistaken (at least 1.5 times between tiers), not by squeezing names to fit.
- **The sponsor band** sits at the bottom, on a quiet ground, with each logo given equal optical size and clear space ([../identity.md](../identity.md) section 10). Agree the order and sizes in writing before design.
- **Series, not repeats.** A poster series of four to six variants keeps a street campaign visible longer than one design repeated; vary the image, keep the grid (convention).
- **Design for the wayfinding too.** Venue signs, stage names and toilets on a festival site follow the sign hierarchy in [environmental.md](environmental.md); the festival's colour can code areas only if every sign also carries a word.
- **Tickets and wristbands** need the event name, date, entry type and a scannable code in a quiet zone; formats in [stationery-occasions.md](stationery-occasions.md).
- **Accessibility information** (step-free routes, quiet areas, captioned sessions) belongs on the main poster's reading level and on the website, not only in small print.

## 9. Mistakes

| Mistake | Why it fails | Instead |
| --- | --- | --- |
| Document-size body copy on a poster | Unreadable beyond 1 m | Size from the reading distance (section 2), or move the text to a leaflet or a URL |
| Three competing focal points | The one second is split three ways | One dominant element; demote the rest by size and contrast |
| Text over a busy photograph | Contrast varies across the letters | A quiet area of the image, a solid panel, or a different image |
| Thin borders near the trim | Cutting drift makes them uneven | No border, or at least 3 to 5 mm |
| Key message in the bottom third of a roll-up | Hidden by the table and the crowd | Message above about 1.2 m |
| A phone number on a billboard | Nobody driving can note it | A name to search for |
| Colour-only contrast outdoors | Disappears in sun, at dusk and for people with colour-vision deficiency | Lightness contrast first |
| Designing to the full sheet in a frame | The frame lip hides the edges | Use the site's visible area |
| A different layout logic on every event piece | The system is not recognised | Fixed date block, grid and type; vary only the image and colour |

Sources: FHWA research report 15-027 (legibility index, citing the MUTCD); Lamar Advertising, billboard design tips sheet (viewing time, word count, letter height, brevity test); Smithsonian Guidelines for Accessible Exhibition Design; papersizes.org (poster, film and billboard sizes); ISO 216 and ISO 269; Tradeprint design-for-print guide; MoMA, Cooper Hewitt, Poster House and culture.pl collection and history pages; supplier templates for roll-ups (Helloprint, Vistaprint and others).

## 10. Checks

- [ ] The copy was ranked into at most three levels before layout, and the top level is one image or one short phrase.
- [ ] At 5% scale or thumbnail size the focal element and the title still read.
- [ ] The design passes in greyscale: the hierarchy holds by lightness alone.
- [ ] Every text level's cap height meets at least 2.8 mm per metre of its viewing distance (more for low-vision audiences).
- [ ] What, when, where and how to act appear in that order of reading.
- [ ] Nothing important sits in the frame lip, cassette area, hem or the site's hidden margin.
- [ ] Billboard copy is nine words or fewer, with no phone number or long URL.
- [ ] Text and background differ strongly in lightness, not only in hue.
- [ ] No thin strokes, scripts or hairline serifs at the stopping distance.
- [ ] The printer's or media owner's template, bleed and resolution spec were used.
- [ ] QR codes were scanned from the final proof at the expected distance, with the URL in words beside them.
- [ ] Event pieces share one date block, grid and type system, and sponsor sizes were agreed in writing.
