# Seeing: how vision organises a screen

*Thirty-four principles of visual perception, each with its origin, an evidence grade, the interface decision it supports and the way it gets misapplied.*

This is the perception volume of the principles encyclopedia. [attending-remembering.md](attending-remembering.md) takes over where looking becomes noticing and remembering; [../psychology.md](../psychology.md) and [../color.md](../color.md) hold the working summaries that these entries deepen, and [../layout.md](../layout.md) turns grouping into spacing rules. Decision biases, motivation, motor laws, aesthetics and engineering maxims are not covered here: see [deciding.md](deciding.md), [wanting.md](wanting.md), [acting.md](acting.md), [composing.md](composing.md) and [building.md](building.md).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the popular claim built on it deserve different marks.

**Goes further:** [perceiving](perceiving.md) (more perception entries) · [informing](informing.md) (data display).

## Contents

1. Grouping: what belongs with what
2. Salience and structure: what is seen first
3. The eye and its limits
4. Brightness, magnitude and depth
5. Motion, faces and reading
6. Checks

## 1. Grouping: what belongs with what

### Proximity

**In one line.** Elements closer to each other than to anything else are seen as one group.
**Origin.** Wertheimer 1923, "Untersuchungen zur Lehre von der Gestalt II", *Psychologische Forschung* 4.
**Evidence.** A. Measured in dot lattices, grouping strength decays exponentially with relative distance (Kubovy, Holcombe & Wagemans 1998), and proximity acts as fast as any grouping cue (Han, Humphreys & Chen 1999).
**Use it to.** Set the gap inside a group to about half the gap around it or less (estimate): a label 6 px above its field and 24 px below the previous field needs no box.
**Misuse.** Uniform spacing, which deletes the one grouping cue that costs no ink; or a caption midway between two images, belonging to neither.
**See.** [Common region](#common-region) · [../layout.md](../layout.md)

### Similarity

**In one line.** Elements that share colour, size, shape or orientation are seen as the same kind of thing.
**Origin.** Wertheimer 1923.
**Evidence.** A. Reliable, but slower than proximity: when the two conflict, proximity wins at a brief glance and similarity can take over with longer viewing (Ben-Av & Sagi 1995).
**Use it to.** Give every element with one role one look, and nothing else that look: all links the accent colour, every destructive action the danger colour.
**Misuse.** A heading styled like a link, or similarity carried by hue alone, which fails in greyscale and for colour-vision deficiency.
**See.** [Pop-out and preattentive features](#pop-out-and-preattentive-features) · [../consistency.md](../consistency.md)

### Common region

**In one line.** Elements inside one bounded area are grouped, even when their spacing says otherwise.
**Origin.** Palmer 1992, "Common region: a new principle of perceptual grouping", *Cognitive Psychology* 24.
**Evidence.** A. An enclosing contour overrides proximity in Palmer's demonstrations, and the effect holds in an objective task (Palmer & Beck 2007).
**Use it to.** Draw one card, tinted band or fieldset around items that must be read together when spacing alone cannot separate them, as on a dense settings page.
**Misuse.** Boxes inside boxes. Each border is also a new object to look at, so reach for space first and a region second.
**See.** [Proximity](#proximity) · [../materials-depth.md](../materials-depth.md)

### Uniform connectedness

**In one line.** Elements joined by a line, or forming one continuous region of the same colour, are seen as a single unit.
**Origin.** Palmer & Rock 1994, "Rethinking perceptual organization: the role of uniform connectedness", *Psychonomic Bulletin & Review* 1.
**Evidence.** A for the grouping, B for its claimed primacy. A connecting line overrides proximity and similarity in demonstrations, but it is not always processed first: proximity can group as quickly (Han, Humphreys & Chen 1999).
**Use it to.** Join things whose relation spacing cannot show: steps in a stepper, nodes in a flow, a thread line from a reply to its parent, a slider's filled track to its thumb.
**Misuse.** Connector clutter in diagrams, and stray lines (a full-width divider touching two unrelated controls) that join what they were meant to separate.
**See.** [Good continuation](#good-continuation) · [../psychology.md](../psychology.md)

### Good continuation

**In one line.** Elements along a smooth line or curve are seen as belonging together, and lines are seen to continue through a crossing instead of turning.
**Origin.** Wertheimer 1923; the mechanism mapped as an "association field" by Field, Hayes & Hess 1993, *Vision Research* 33.
**Evidence.** A. Contour integration is measured psychophysically: it tolerates gaps but not sharp changes of direction.
**Use it to.** Align items on one shared edge so the eye runs down a column with no drawn rule, and clip a row of cards at the viewport edge so the line visibly continues off-screen.
**Misuse.** Breaking the line by accident: one indented item, or a centred row in a left-aligned list, reads as a different group.
**See.** [Alignment](#alignment) · [Closure](#closure)

### Closure

**In one line.** Vision completes an interrupted outline into a whole shape, and closed shapes are found faster than open ones.
**Origin.** Wertheimer 1923; illusory contours in Kanizsa 1955; the search advantage for closed contours in Elder & Zucker 1993.
**Evidence.** A. Completion is measurable, and weakens as the gaps grow relative to the visible contour (Shipley & Kellman 1992).
**Use it to.** Reduce icons and marks to the fewest strokes that still close, and show a partly hidden card or a progress ring knowing it will be read as a whole.
**Misuse.** Counting on completion at small sizes: a 16 px icon with gaps of one or two pixels reads as fragments, so close the outline there.
**See.** [Prägnanz (good form)](#prägnanz-good-form) · [../identity.md](../identity.md)

### Common fate

**In one line.** Elements that move or change together are grouped; elements that move differently are separated.
**Origin.** Wertheimer 1923; extended to shared changes of brightness by Sekuler & Bennett 2001, *Psychological Science* 12.
**Evidence.** A. It can bind elements that share no static feature, as in point-light walkers (Johansson 1973).
**Use it to.** Move a dragged item's shadow, badge and label as one rigid body, expand a parent and its children on one curve, and give unrelated elements different timing.
**Misuse.** One staggered entrance applied to everything, which groups the whole page as a single object; unrelated toasts sliding in sync.
**See.** [Motion capture in the periphery](#motion-capture-in-the-periphery) · [../motion.md](../motion.md)

### Figure and ground

**In one line.** Vision assigns each edge to one side: the figure has shape and seems nearer, the ground seems to continue behind it.
**Origin.** Rubin 1915, *Synsoplevede Figurer* (German edition 1921).
**Evidence.** A. Regions that are smaller, enclosed, convex, symmetric or lower in the field tend to become figure (Wagemans et al. 2012; lower region added by Vecera, Vogel & Woodman 2002).
**Use it to.** Make an overlay unambiguous figure: smaller than the viewport, fully enclosed, separated by a scrim or shadow, with the page behind it visibly continuous.
**Misuse.** A sheet in the same tone as the page with no edge, or a full-bleed modal, where nobody can tell what is in front or how to get back.
**See.** [Depth cues](#depth-cues) · [../materials-depth.md](../materials-depth.md)

### Prägnanz (good form)

**In one line.** An ambiguous image is seen as the simplest, most regular organisation the stimulus allows.
**Origin.** Wertheimer 1923; Koffka 1935, *Principles of Gestalt Psychology*.
**Evidence.** B. The demonstrations are reliable, but "simplest" had no definition until later formal work (Hochberg & McAlister 1953), and whether vision prefers the simplest or the most likely reading is still argued (Chater 1996).
**Use it to.** Predict the misreading: where two components touch or overlap, check which larger shape they form by accident, and build icons from a few regular parts.
**Misuse.** Citing it as a law of minimalism. It describes how ambiguity resolves and says nothing about how much a screen should hold.
**See.** [Closure](#closure) · [../simplicity.md](../simplicity.md) · [composing.md](composing.md)

### Symmetry as grouping

**In one line.** Mirror-symmetric elements are seen as one object, and symmetric regions tend to become figure.
**Origin.** Mach 1886 noted that mirror symmetry about a vertical axis is the most salient; reviewed by Wagemans 1995 and Treder 2010.
**Evidence.** A for detection, B as a grouping cue. Vertical mirror symmetry is detected fast, but as a cue for figure it loses to convexity (Kanizsa & Gerbino 1976).
**Use it to.** Centre and mirror what should read as one formal object (a dialog, a logo lockup, a hero), and let asymmetry mark the one thing that differs.
**Misuse.** Centring everything for "balance". Centred body text and forms lose the shared left edge that scanning depends on.
**See.** [Alignment](#alignment) · [composing.md](composing.md)

## 2. Salience and structure: what is seen first

### Pop-out and preattentive features

**In one line.** A target that differs from everything around it in one basic feature is found at once, however many items surround it; a target defined by a combination is not.
**Origin.** Treisman & Gelade 1980, "A feature-integration theory of attention", *Cognitive Psychology* 12.
**Evidence.** A. The undoubted guiding features are colour, motion, orientation and size (Wolfe & Horowitz 2004, 2017). The strict split into parallel and serial search has given way to a continuum that depends on how alike target and distractors are (Duncan & Humphreys 1989; Wolfe 1998).
**Use it to.** Encode the one status that must be found with one feature against a uniform field: a single red row in a grey table, not red-and-bold-with-icon among other coloured rows.
**Misuse.** Five "pop-out" colours at once. Pop-out needs a homogeneous background, and every extra highlighted item lowers the salience of the rest.
**See.** [Von Restorff (isolation) effect](attending-remembering.md#von-restorff-isolation-effect) · [../psychology.md](../psychology.md)

### Visual hierarchy

**In one line.** The order in which elements are noticed can be shaped by their relative size, contrast, position and surrounding space.
**Origin.** A practice of typography and editorial design, not a single finding; its mechanism is modelled as a salience map (Itti, Koch & Niebur 1998).
**Evidence.** C, built on A-grade parts. Salience predicts early fixations better than chance, but task and expectation soon dominate where people look (Tatler et al. 2011), so no styling guarantees a viewing order.
**Use it to.** Fix three levels per view (one primary, a few secondary, the rest) and verify by blurring or squinting: the title and the primary action should survive, in that order.
**Misuse.** Emphasising everything; or hierarchy set by colour alone, which vanishes in greyscale.
**See.** [Contrast](#contrast) · [Global precedence](#global-precedence) · [../cognition.md](../cognition.md)

### Contrast

**In one line.** Things are seen, and seen as different, in proportion to how much they differ from their surroundings in luminance, size, weight or colour.
**Origin.** As a layout maxim, Williams 1994, *The Non-Designer's Design Book*; as a measurement, the contrast sensitivity function (Campbell & Robson 1968).
**Evidence.** A for the psychophysics: sensitivity peaks at a few cycles per degree and falls for finer detail, so thin strokes and small text need more luminance contrast than large shapes. C for the maxim.
**Use it to.** Make differences decisive: when two text levels differ, change size or weight by a clear step (not 14 against 15 px), and hold body text to at least 4.5:1 (WCAG 2.2, SC 1.4.3).
**Misuse.** Maximum contrast everywhere. Pure white on pure black glares, and when every element is high-contrast none of them leads.
**See.** [Weber's law and the just-noticeable difference](#webers-law-and-the-just-noticeable-difference) · [../color.md](../color.md)

### Alignment

**In one line.** Elements placed on a shared line are read as related and ordered, and small departures from the line are highly visible.
**Origin.** A maxim of grid typography (Müller-Brockmann 1981, *Grid Systems in Graphic Design*; Williams 1994). The sensitivity behind it is vernier acuity (Westheimer 1975).
**Evidence.** C for the maxim, A for the sensitivity: people detect an offset between two line segments of a few seconds of arc, finer than the spacing of foveal cones, which is why a one-pixel misalignment gets noticed.
**Use it to.** Put every left edge in a view on as few vertical lines as possible, and align numbers on the decimal point or right edge so magnitudes compare by position.
**Misuse.** Aligning bounding boxes when the shapes inside differ: a triangle or round icon centred by its box looks off and needs optical correction.
**See.** [Good continuation](#good-continuation) · [../geometry.md](../geometry.md) · [../layout.md](../layout.md)

### Signal-to-noise ratio

**In one line.** A display communicates in proportion to how much of what is on it carries the message instead of competing with it.
**Origin.** The term comes from communication engineering (Shannon 1948); applied to graphics as the data-ink ratio by Tufte 1983, *The Visual Display of Quantitative Information*.
**Evidence.** C. Strict data-ink minimalism is contested: in a 20-person study, embellished charts were read as accurately and recalled better two to three weeks later (Bateman et al. 2010), while measured clutter does predict slower search (Rosenholtz, Li & Nakano 2007).
**Use it to.** Remove or lighten every mark that encodes nothing: gridlines to a faint tint, borders to spacing, repeated units into the column header, so the data are the darkest thing in a table.
**Misuse.** Deleting labels, axes and affordances as "noise". Whatever a person needs in order to interpret or act is signal.
**See.** [Visual crowding](#visual-crowding) · [../simplicity.md](../simplicity.md) · [../dataviz.md](../dataviz.md)

### Global precedence

**In one line.** The overall shape of a display is registered before its parts, and a conflicting whole slows reading of the parts more than the reverse.
**Origin.** Navon 1977, "Forest before trees: the precedence of global features in visual perception", *Cognitive Psychology* 9.
**Evidence.** A, with a limit: the advantage shrinks or reverses when the whole is very large in the visual field (Kinchla & Wolfe 1979).
**Use it to.** Judge a layout as a thumbnail first: the blocks, their sizes and the primary action should read at quarter scale before any text does.
**Misuse.** Polishing details on a screen whose large-scale structure says the wrong thing. A block shaped like an advert is skipped whatever its words say.
**See.** [Visual hierarchy](#visual-hierarchy) · [Banner blindness](attending-remembering.md#banner-blindness)

### Subitizing

**In one line.** Up to about four items are enumerated at a glance; beyond that, people count one by one or estimate.
**Origin.** Named by Kaufman, Lord, Reese & Volkmann 1949, *American Journal of Psychology* 62; an earlier report is Jevons 1871.
**Evidence.** A. Enumeration costs about 40–100 ms per item up to four and 250–350 ms per item beyond (Trick & Pylyshyn 1994).
**Use it to.** Show small counts as marks (one to four dots, filled stars, steps) and anything larger as a numeral: "Step 3 of 9", not nine dots.
**Misuse.** Pagination dots for twelve slides, or a seven-bar strength meter, which must be counted to be read.
**See.** [Working memory limits (Miller, Cowan)](attending-remembering.md#working-memory-limits-miller-cowan)

### Ensemble perception

**In one line.** People extract the average and spread of a set (size, colour, orientation, even expression) at a glance, without registering its individual members.
**Origin.** Ariely 2001, "Seeing sets: representation by statistical properties", *Psychological Science* 12; reviewed by Whitney & Yamanashi Leib 2018.
**Evidence.** A. Replicated across many features, though how much of the set is actually sampled is argued (Myczek & Simons 2008).
**Use it to.** Trust a heat map, a sparkline grid or a column of status dots to say "mostly fine, a few bad" in one look, and keep the marks uniform so only the data vary.
**Misuse.** Relying on the gist for single values. If one cell matters, it needs its own label or highlight.
**See.** [Pop-out and preattentive features](#pop-out-and-preattentive-features) · [../dataviz.md](../dataviz.md)

## 3. The eye and its limits

### Visual angle and acuity

**In one line.** What matters to the eye is the angle a thing subtends, not its size in pixels: size on the retina is physical size divided by distance.
**Origin.** Normal acuity is defined as resolving one minute of arc (Snellen 1862). CSS defines its reference pixel as a visual angle, about 0.0213°: one pixel of a 96 dpi display at a 28-inch arm's length (W3C, CSS Values and Units Level 3).
**Evidence.** A. Geometry, plus clinical acuity measurement since the 1860s.
**Use it to.** Convert before choosing sizes: one degree is about 47 CSS px (derived from the definition), so the 2° fovea spans roughly 94 px, and a screen read from three times the distance needs three times the physical size.
**Misuse.** Reusing desktop pixel sizes on a watch, a car display or a wall screen; or treating one arcminute as the limit of vision, when misalignment is detected far below it.
**See.** [Foveal and peripheral vision](#foveal-and-peripheral-vision) · [Legibility and readability](#legibility-and-readability) · [../platforms/games-consoles-os.md](../platforms/games-consoles-os.md)

### Foveal and peripheral vision

**In one line.** Only the central couple of degrees of the visual field is sharp, so a screen is sampled by jumps of the eye and never seen whole.
**Origin.** Retinal anatomy (Østerberg 1935; Curcio et al. 1990: peak cone density averages 199,000 per mm² over eight retinas, from 100,000 to 324,000; Webvision quotes 161,900 from the same group's 1987 paper); acuity against eccentricity charted by Anstis 1974; reading measures in Rayner 1998.
**Evidence.** A. Acuity falls to roughly half by 2° from fixation (unverified; it varies with the task, Strasburger, Rentschler & Jüttner 2011). In reading, fixations last 200–250 ms, saccades span 7–9 letters, and useful text extends 3–4 letters left and 14–15 right of fixation in English (Rayner 1998).
**Use it to.** Put the consequence of an action within a few degrees of where the person is looking: validate beside the field, show "Saved" on the button that saved.
**Misuse.** Status text in a far corner of a wide screen, assumed seen because it is on screen.
**See.** [Visual crowding](#visual-crowding) · [Change blindness](attending-remembering.md#change-blindness) · [../psychology.md](../psychology.md)

### Visual crowding

**In one line.** Away from fixation, an object that is clear on its own becomes unidentifiable when others sit too close to it.
**Origin.** Bouma 1970, "Interaction effects in parafoveal letter recognition", *Nature* 226: flankers interfere within roughly half the target's eccentricity.
**Evidence.** A. The spacing rule holds for letters, faces and objects, and crowding, not acuity, sets the limit on peripheral recognition and reading rate (Pelli & Tillman 2008; Whitney & Levi 2011).
**Use it to.** Space out anything meant to be found from the corner of the eye: toolbar icons, tab labels and map markers need clear gaps, and an isolated icon is identified where a packed row is not.
**Misuse.** Repairing a hard-to-scan toolbar by enlarging icons inside the same footprint. When spacing is the limit, bigger and tighter does not help.
**See.** [Foveal and peripheral vision](#foveal-and-peripheral-vision) · [Signal-to-noise ratio](#signal-to-noise-ratio)

### Isoluminance

**In one line.** When two colours differ in hue but not in luminance, the boundary between them is weak: fine shape, depth and motion are all seen poorly.
**Origin.** Livingstone & Hubel 1987, *Journal of Neuroscience* 7, and 1988, *Science* 240; slowed motion at equal luminance in Cavanagh, Tyler & Favreau 1984.
**Evidence.** A for the losses: colour-only contrast sensitivity is low-pass, with acuity near 11–12 cycles per degree, several times coarser than for luminance (Mullen 1985). B for the original account of fully separate pathways, which was overstated (Merigan & Maunsell 1993).
**Use it to.** Give every text, icon and control edge a luminance step whatever the hues: test the palette in greyscale, and never mark the selected tab only by a hue of the same lightness.
**Misuse.** Reading it as "colour does not matter". Colour remains the fastest label for areas and categories; it cannot carry fine detail.
**See.** [Contrast](#contrast) · [../color.md](../color.md)

### Irradiation

**In one line.** A light shape on a dark ground looks larger than a dark shape of the same size on a light ground.
**Origin.** Noted by Galileo in the apparent size of planets and analysed by Helmholtz (1867, *Handbuch der physiologischen Optik*); a neural account in Kremkow et al. 2014, *PNAS* 111.
**Evidence.** A for the effect. Its size on a given display depends on luminance, pixel density and the viewer's optics, so judge it by eye.
**Use it to.** Compensate in dark themes, where light text and icons look heavier: step the weight or grade down. Google documents a grade of −25 for light symbols on dark (Material Symbols guide).
**Misuse.** Inverting a light theme and keeping every weight and stroke, which leaves the dark one looking bold and soft; or thinning hairline type until it breaks up.
**See.** [Legibility and readability](#legibility-and-readability) · [../color.md](../color.md) · [../typography-color.md](../typography-color.md)

## 4. Brightness, magnitude and depth

### Simultaneous contrast

**In one line.** A colour is seen relative to its surround: the same grey looks lighter on dark and darker on light, and a neutral takes a tint opposite to the colour beside it.
**Origin.** Chevreul 1839, *De la loi du contraste simultané des couleurs*.
**Evidence.** A. It is more than edge contrast: in White's illusion the shift runs the other way (White 1979), so vision is judging surfaces and lighting, not only neighbours (Adelson 1993).
**Use it to.** Check every token on each background it will meet: a secondary-text grey that works on white can look washed out on a tinted card.
**Misuse.** Choosing colours on a white artboard, or "matching" two swatches by value when they sit on different grounds and so cannot look the same.
**See.** [Mach bands and lateral inhibition](#mach-bands-and-lateral-inhibition) · [../color.md](../color.md)

### Mach bands and lateral inhibition

**In one line.** Where a gradient meets a flat area, the eye adds a thin light band on the light side and a dark band on the dark side that are not in the image.
**Origin.** Mach 1865; lateral inhibition measured in the horseshoe crab eye by Hartline, Wagner & Ratliff 1956; Ratliff 1965, *Mach Bands*.
**Evidence.** A for the bands, B for the textbook mechanism. Retinal lateral inhibition alone does not explain why bands are missing at a sharp step (Ratliff 1984); later accounts add cortical filtering and normalisation (Kingdom 2014).
**Use it to.** Expect phantom stripes where a gradient ends abruptly or changes slope, as on scrims, and remove them by easing the gradient with extra stops, not by changing its colours (convention).
**Misuse.** Treating the scalloped look of adjacent flat grey steps as a rendering fault, or adding hairline borders, which strengthens the edge effect.
**See.** [Simultaneous contrast](#simultaneous-contrast) · [../materials-depth.md](../materials-depth.md)

### Weber's law and the just-noticeable difference

**In one line.** The smallest change a person can detect is a roughly constant fraction of the starting magnitude, not a constant amount.
**Origin.** Weber 1834, *De pulsu, resorptione, auditu et tactu*; formalised by Fechner 1860, *Elemente der Psychophysik*.
**Evidence.** A as an approximation over the middle range; it fails near threshold. Reported fractions are about 3% for visual length and about 8% for brightness (Teghtsoonian 1971; table not re-read, unverified).
**Use it to.** Build scales as ratios: spacing, type and lightness steps that multiply (8, 12, 16, 24, 32) stay distinguishable, while 28 against 30 px is a step nobody sees.
**Misuse.** Taking the just-noticeable difference as the right step. A design step should be several times the threshold, so it reads as intended without a side-by-side comparison.
**See.** [Stevens' power law](#stevens-power-law) · [../layout.md](../layout.md) · [../consistency.md](../consistency.md)

### Stevens' power law

**In one line.** Perceived magnitude grows as a power of physical magnitude, and the exponent differs by dimension: length is judged almost linearly, area and brightness are compressed.
**Origin.** Stevens 1957, "On the psychophysical law", *Psychological Review* 64; exponents collected in Stevens 1975, *Psychophysics*.
**Evidence.** B. Typical exponents are about 1.0 for length, 0.7 for area and 0.33 for brightness, but they shift with method and range (Poulton 1968). What replicates is the ordering: position and length are read more accurately than angle, area or colour (Cleveland & McGill 1984; Heer & Bostock 2010).
**Use it to.** Encode quantities people must compare as position or length (bars, aligned dots) and keep area and colour intensity for rough impressions; build lightness ramps in a perceptual space such as OKLCH.
**Misuse.** Scaling bubbles by radius, which exaggerates; or "correcting" them with a textbook exponent as if it were a constant.
**See.** [Weber's law and the just-noticeable difference](#webers-law-and-the-just-noticeable-difference) · [../dataviz.md](../dataviz.md) · [../color.md](../color.md)

### Light-from-above assumption

**In one line.** With no other information, vision assumes one light source overhead, so a shape lighter on top reads as raised and one lighter underneath reads as sunk.
**Origin.** Reported by Rittenhouse 1786 and Brewster 1826; modern form in Ramachandran 1988, "Perception of shape from shading", *Nature* 331.
**Evidence.** A. The assumed light sits above and somewhat to the left, about 26° in one estimate (Mamassian & Goutcher 2001), and the prior shifts with experience (Adams, Graf & Ernst 2004).
**Use it to.** Keep one light direction across a product: highlights on top edges, shadows falling below, raised controls lighter at the top, wells and inputs shaded at the top.
**Misuse.** Mixing directions between components in one view, or lighting the lower edge of a raised button, which flips it to pressed.
**See.** [Depth cues](#depth-cues) · [../materials-depth.md](../materials-depth.md)

### Depth cues

**In one line.** On a flat screen, depth is read from pictorial cues: occlusion, cast shadow, relative size, blur and contrast loss with distance, and relative motion.
**Origin.** Catalogued since Wheatstone 1838 (stereopsis) and Gibson 1950 (gradients); ranked by Cutting & Vishton 1995.
**Evidence.** A. Occlusion is the most dependable ordering cue at every distance (Cutting & Vishton 1995), and a shadow's offset from its object sets perceived height above the surface (Kersten, Mamassian & Knill 1997).
**Use it to.** State layer order with occlusion first, then let shadow offset and blur grow with elevation, and dim or blur what sits behind a modal layer.
**Misuse.** Conflicting cues: a large soft shadow on something its neighbour overlaps, or parallax on layers the layout says are coplanar.
**See.** [Figure and ground](#figure-and-ground) · [Light-from-above assumption](#light-from-above-assumption) · [../materials-depth.md](../materials-depth.md)

## 5. Motion, faces and reading

### Motion capture in the periphery

**In one line.** The periphery is poor at detail but good at detecting movement and sudden appearance, and such events pull attention and usually the eyes.
**Origin.** Peripheral motion sensitivity in McKee & Nakayama 1984; capture by motion onset in Abrams & Christ 2003; by looming and abrupt movement in Franconeri & Simons 2003.
**Evidence.** A. The start of motion captures, not steady motion. In interface tests, moving icons were detected in the periphery better than colour or shape changes, and travelling motion distracted more than motion anchored in place (Bartram, Ware & Calvert 2003).
**Use it to.** Announce what deserves an interruption with one brief, anchored movement (a badge that scales in once), and keep everything else outside the focus still.
**Misuse.** Looping animation, carousels and auto-playing media beside text being read: each onset costs a glance. Motion lasting over five seconds needs a pause control (WCAG 2.2, SC 2.2.2).
**See.** [Attentional capture and the orienting response](attending-remembering.md#attentional-capture-and-the-orienting-response) · [../motion.md](../motion.md)

### Apparent motion and flicker

**In one line.** A rapid series of still images is seen as continuous movement, and a light flashing fast enough is seen as steady; displays can fall short of both limits.
**Origin.** Wertheimer 1912, "Experimentelle Studien über das Sehen von Bewegung", *Zeitschrift für Psychologie* 61; flicker fusion from Ferry 1892 and Porter 1902.
**Evidence.** A. Fusion frequency rises with brightness (the Ferry–Porter law); earlier studies put its ceiling at 50–90 Hz, but with eye movements over sharp edges flicker artefacts stay visible to about 500 Hz (Davis, Hsieh & Lee 2015).
**Use it to.** Keep per-frame travel small: a panel crossing 400 px in 150 ms at 60 Hz jumps about 44 px a frame and strobes (estimate), so shorten the distance, add time or cross-fade the middle.
**Misuse.** Flashing for emphasis. More than three flashes in any second can trigger seizures in photosensitive people and fails WCAG 2.2, SC 2.3.1 unless the flashes fall below its size and brightness thresholds.
**See.** [Common fate](#common-fate) · [../motion.md](../motion.md) · [../performance.md](../performance.md)

### Gaze cueing and faces

**In one line.** Faces draw the eyes early, and a face looking somewhere shifts the viewer's attention that way within a fraction of a second, even when the cue is known to be uninformative.
**Origin.** Friesen & Kingstone 1998, "The eyes have it!", *Psychonomic Bulletin & Review* 5; Driver et al. 1999.
**Evidence.** A in the laboratory (reviewed by Frischen, Bayliss & Tipper 2007), though arrows cue almost as reflexively (Tipples 2002). B for commercial claims: the well-known "baby looks at the headline" heat map is an industry demonstration, not a peer-reviewed study (reported).
**Use it to.** Turn a portrait's gaze or body toward the headline or form it accompanies, and crop so the face does not sit beside text it would compete with.
**Misuse.** Stock faces staring out beside the call to action: they collect fixations and send them nowhere, and purely decorative photos are skipped as filler (NN/g 2010).
**See.** [Banner blindness](attending-remembering.md#banner-blindness) · [../imagery.md](../imagery.md)

### Reading patterns (F-shape, layer-cake, Gutenberg diagram)

**In one line.** On text-heavy pages people scan instead of reading, and the path they take depends on how the page is formatted.
**Origin.** F-shape: Nielsen 2006 (NN/g eye tracking, 232 people), revisited by Pernice 2017. Layer-cake, spotted and commitment patterns: Pernice 2019 (NN/g). Gutenberg diagram: attributed to the newspaper designer Edmund Arnold.
**Evidence.** B for the F-shape and layer-cake: repeated eye-tracking observation by one firm, descriptive, not experimental. D for the Gutenberg diagram and the Z-pattern, which have no eye-tracking support.
**Use it to.** Produce the layer-cake scan on purpose: an informative heading every few paragraphs, the key words first in each heading, link and paragraph, the essentials in the first two paragraphs.
**Misuse.** Arranging content along an F or a Z as if the pattern were a target. The F-shape is what a wall of text produces when it gives the eye nothing better.
**See.** [Legibility and readability](#legibility-and-readability) · [../psychology.md](../psychology.md) · [../writing.md](../writing.md)

### Legibility and readability

**In one line.** Legibility is whether letters and words can be made out (size, contrast, spacing, typeface); readability is whether the text can be understood with little effort (words, sentences, structure).
**Origin.** Legibility: Tinker 1963, *Legibility of Print*; the vision-science account in Legge & Bigelow 2011, *Journal of Vision* 11. Readability formulas: Flesch 1948.
**Evidence.** A for thresholds: reading is fluent for x-heights from about 0.2° to 2° of visual angle (Legge & Bigelow 2011). B for typeface lore: serifs make no reliable difference (Arditi & Cho 2005), the fastest font differs from person to person (Wallace et al. 2022), and the word-shape account of slow capitals is not supported (Larson 2004).
**Use it to.** Keep body text at 16 px or more at desk distance, where its x-height of about 2 mm subtends roughly 0.2° at 60 cm (estimate), and cap the measure: about 55 characters per line read best on screen in Dyson & Haselgrove 2001.
**Misuse.** Treating a readability score as proof of clarity. Formulas count syllables and sentence length; they cannot tell whether the text answers the question.
**See.** [Visual angle and acuity](#visual-angle-and-acuity) · [../typography.md](../typography.md) · [../typography-color.md](../typography-color.md)

## 6. Checks

- [ ] On every screen, gaps inside a group measure half or less of the gaps between groups
- [ ] Each role has one look, and nothing non-interactive shares the look of a link or button
- [ ] No bounded region is nested more than one level deep where spacing could have done the grouping
- [ ] At quarter scale or under a blur, the title and the primary action are still identifiable, in that order
- [ ] The one status that must be found differs from its neighbours in a single feature, and highlighted items are a small minority of the view
- [ ] Left edges fall on a few shared vertical lines, with no stray one-pixel offsets
- [ ] Hierarchy, selection and every text or icon edge survive conversion to greyscale
- [ ] Counts above four are shown as numerals, not as marks to be counted
- [ ] Feedback appears within about 100–150 CSS px of the control that caused it, a few degrees at desk distance (estimate)
- [ ] Quantities meant to be compared are encoded as position or length, not area or colour intensity
- [ ] Dark-theme text and icons were compared with light at the same size, and reduced in weight or grade where they looked heavier
- [ ] Light comes from one direction on every component: highlights above, shadows below
- [ ] Nothing moves, loops or auto-plays beside text being read; motion over five seconds can be paused; nothing flashes more than three times a second
- [ ] Body text x-height subtends at least 0.2° at the intended viewing distance, and the measure is capped
