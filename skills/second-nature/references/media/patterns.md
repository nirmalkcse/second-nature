# Patterns

*How to make a repeat that joins, that suits the thing it is put on, and that does not show its own net: for paper, cloth, walls, floors, packs and screens.*

The tool is `scripts/pattern.mjs`: `kinds` lists what it can draw, `make` draws a tile, `check` finds what is wrong with any tile, `sheet` shows it alone, repeated, far off, in grey and under words. Six of its tiles on real things are in [../../templates/pattern/swatches.html](../../templates/pattern/swatches.html). Ink, bleed and proofs are in [print-production.md](print-production.md); how a surface catches light in [../premium.md](../premium.md).

Grades: **A** settled by research or a standard, **B** good evidence with limits, **C** weak or expert opinion, **D** folklore. (convention) is what the trade does. (estimate) is ours, not measured.

## Contents

1. What a pattern is for
2. The repeat and its join
3. Half-drop and brick
4. Symmetry
5. Scale to the thing
6. Structure: how real ones are built
7. Colour and tone
8. Words on a pattern
9. Printing a repeat
10. On a screen
11. Faults and their causes
12. Sources
13. Checks

## 1. What a pattern is for

Decide its job first. The job sets how strong it may be.

| Job | What it needs | A kind that suits |
| --- | --- | --- |
| Ground for words | Two tones close together, marks far smaller than the letters | `linen --quiet` |
| Skin of a thing: a bag, a book, a lining | One idea, one scale, seen whole at arm's length | `block`, `marble`, `ikat` |
| A wall or a floor | Even weight from across the room, no line or lonely spot | `knot`, `terrazzo` |
| Cloth to wear | Survives folds and seams, no wrong way up unless that is meant | `herringbone`, `houndstooth`, `mark --group turned` |
| Proof that a thing is genuine | Fine lines that copy badly | `engrave` |
| A brand's own ground | The mark itself, set out by a rule | `mark --mark logo.svg --group halfdrop` |

- **Take the idea from the subject, not from a library.** A pattern that would suit any firm says nothing about this one. Look at what the place weaves, prints, lays or stitches.
- **Give credit, and ask.** Many patterns belong to a people, a place, a clan or a rite. Use the method freely; do not lift the sign, and say where the method comes from.

## 2. The repeat and its join

A tile joins when whatever leaves by the right edge comes in by the left at the same height, and the same from foot to top.

1. **Draw the middle first,** away from all four edges.
2. **Move the drawing by half its width and half its height,** so that the edges meet in the middle, and fill the cross that appears.
3. **Move it back.** Every edge now holds what its opposite expects.
4. **Lay out nine or sixteen** before judging anything. Faults of a repeat cannot be seen in one tile.

- **A join has three ways to fail.** The edge does not meet; it meets, but a stripe misses a beat; it meets, but a gap or a line runs along it. The eye finds a line across a field at once, so all three show from further off than the drawing does (B: aligned pieces are grouped into a line, Field, Hayes and Hess 1993).
- **Rhythm must hold a whole number.** Nine and a half stripes to a tile give one wide stripe at every join.
- **Export on whole pixels.** Half a pixel at the edge becomes a pale line between tiles (section 10).

## 3. Half-drop and brick

- **Straight:** tiles in rows and columns. The net shows soonest. Good when the net is the point: checks, tiles, graph paper.
- **Half-drop:** each column starts half a tile lower than its neighbour. It hides the net, makes a small tile look twice as wide, and suits tall things. Most printed flowers and wallpapers use it (convention).
- **Brick:** each row starts half a tile along. The same trick lying down: good for wide things and for borders.
- **Take an even count.** A dropped column must meet itself at the tile's edge, so a tile that holds the drop needs an even number of columns. `pattern.mjs` rounds up for you.
- **Look for the slope.** A half-drop trades rows for diagonals. If the diagonals march, turn or vary every second motif.

## 4. Symmetry

There are exactly seventeen ways a flat pattern can repeat in two directions, by moving, turning, mirroring and gliding (A, proved by Fedorov 1891 and again by Pólya 1924). You need about eight.

| Group in the tool | What it does | Looks | Known as |
| --- | --- | --- | --- |
| `straight` | Moves only | Plain, a grid | p1 |
| `halfdrop`, `brick` | Moves by half | Flowing | p1 on a slanted net |
| `turned` | Upright and upside down | No wrong way up: ties, wrapping, cloth | p2 |
| `quarter` | Four quarter turns | No top at all: floors, scarves, tables | p4 |
| `steps` | A mirrored step | Walking, like footprints | pg |
| `mirror` | Mirrored both ways | Formal, like folded and cut paper | pmm |
| `tossed` | Three sizes, thrown but evenly spaced | Loose: no net to find | p1, one large cell |

- **A mirror turns letters round.** Never mirror a mark that holds letters or a figure. The tool refuses `steps` and `mirror` until `--mirror` is given.
- **Leave air.** As a start, give the mark's own width and about half as much again to each cell (convention); `--air` changes it.
- **Break the rule once a tile, not once a repeat.** One odd motif in a small tile comes back at every step and is counted (section 11).

## 5. Scale to the thing

Work in millimetres on the real thing, then turn that into pixels.

- **Ask from how far.** The eye parts two points about one minute of arc apart (A, normal sight), which is 0.3 mm at each metre: 0.12 mm in the hand, 0.7 mm on a wall seen from 2.5 m. Anything finer closes up into a flat tone.
- **Show the repeat often enough to be a pattern, not so often that it hums.** As a start, three to eight repeats across the thing (convention).
- **Try it on the thing's real shape.** A bag shows one front; a sleeve shows a strip; a wall is cut by doors.
- **Strong stripes have a bad size.** Discomfort peaks near three stripe pairs to a degree of view, at high contrast (B: Wilkins and others 1984; Penacchio and Wilkins 2015). That is a pair every 3 mm in the hand and every 15 mm at 2.5 m (computed). Go well above or below, or bring the two tones together.
- **Test at size.** Print one repeat at 100% and pin it up. A screen shows neither the size nor the distance.

## 6. Structure: how real ones are built

What looks made has a reason for every irregularity. What looks computed has noise added at the end.

- **Woven.** Colour comes from which thread lies on top, and nothing else. Plain weave: over one, under one. Twill 2/2: over two, under two, moved one thread each row. Herringbone: twill that turns back, with a break where over meets under. Houndstooth: four dark and four light threads, both ways, in 2/2 twill (convention, widely documented). Write the draft and let it draw the cloth.
- **Ikat.** The warp is tied and dyed before weaving; threads slip, so edges feather along the warp and never across it.
- **Block printed.** One carved block for each colour, laid by hand: a small slip of the second colour, a little uneven ink, and the same slip across one whole impression.
- **Stitched.** Sashiko is a running stitch, slightly longer in front than behind, about 3 to 2; five to ten to an inch (convention; teachers differ). Leave the centre open where many lines meet, or it knots.
- **Marbled.** Drops spread and push each other aside, then a comb draws all of them the same way.
- **Terrazzo.** Chips in graded sizes, big ones first, small ones filling the rest, each keeping its distance (Poisson-disc spacing, Bridson 2007). Plain chance makes clumps and holes.
- **Engraved.** One family of lines gives all the tone by swelling and thinning. Lines never cross.
- **Tiled.** Give every edge one rule, such as one band at its middle. Then any tile meets any other, and chance can choose.

## 7. Colour and tone

- **Two or three colours, and the ground is one.** More hides a weak structure.
- **Judge it in grey.** Two hues of one lightness make a field, not a figure. `sheet` shows the grey.
- **Small areas look weaker in colour than large ones** (convention). Choose the colours at the size they will be printed, not on a swatch.
- **Colours next to each other mix from afar.** Navy and white houndstooth is a mid-blue across a street.
- **A second colouring is a cheap second pattern.** Keep the drawing and exchange the tones, as the swatch template does at its waterline.

## 8. Words on a pattern

- **A plain panel is the right answer nine times in ten.** Leave a margin round the words of at least the letters' height (convention).
- **If words must stand on it,** the worst place under them must still give 4.5 to 1 (A, WCAG 2.2, 1.4.3, body text).
- **Contrast does most of the work.** Texture hurts reading mainly when the words are already faint (B, Scharff, Hill and Ahumada 2000).
- **Marks the size of the letters are the worst.** Go much finer or much larger.
- `make … --quiet` draws the tones together; `check tile.svg --under 16px` says whether words can stand there.

## 9. Printing a repeat

- **Ask for the repeat before you draw.** A roller or a rotary screen prints its own circumference, so the tile's height must divide it. 640 mm is the common rotary screen; 725, 819, 914 and 1018 mm also exist (makers' brochures). Heights that divide 640: 320, 213.3, 160, 128, 80 and 64 mm.
- **Wallpaper** in Europe is commonly 0.53 m wide and about 10 m long (convention). The label gives the match: 64/32 means a 64 cm repeat with each strip dropped by 32. A tile must divide the roll's width, or its cut must be planned.
- **Digital printing has no roller:** any repeat will do. Send one tile, its exact size, and the word "straight" or "half-drop".
- **Separate inks slip.** Where two colours meet, overlap them, or leave a gap that looks meant. A block print's slip is part of its look; the same slip in a fine houndstooth is a fault.
- **At a seam or a spine the pattern stops.** Choose where: through the middle of a motif, or at the edge of a repeat, never a sliver.
- **Large tiles hide the net and cost waste.** Every strip is cut to the next repeat.

## 10. On a screen

- **SVG for few shapes, PNG for many.** A tile above about 100 KB is heavy for a ground (estimate). Everything `make` draws is under 70 KB.
- **Set `background-size` in whole pixels** that divide the tile evenly. A width of 33.3% puts edges between pixels, and some browsers draw a hairline there.
- **Keep it still behind words,** and let it scroll with its surface.
- **Leave it out where contrast is asked for:** `@media (prefers-contrast: more)` and `(forced-colors: active)` get a plain ground.

## 11. Faults and their causes

| What you see, repeated | Cause | Cure |
| --- | --- | --- |
| A line at every tile | An edge that does not meet, or see-through pixels at the edge | Move by half and redraw the join; export opaque |
| One wide stripe at each join | A tile that holds no whole number of stripes | Change the count or the tile |
| Pale rows or columns | Room left along an edge "for safety" | Let motifs cross the edges |
| One spot, counted from across the room | A motif darker, larger or odder than the rest | Quieten it, or give it three equals, unevenly placed |
| A row of holes | One gap larger than the others | Fill it, and look at nine tiles again |
| Marching diagonals | A half-drop with one motif, one way | Turn every second one |
| It shimmers | Strong stripes near three to a degree | Section 5 |
| Everything looks the same size | Even spacing and one scale | Three sizes, big ones few |
| It looks like stock | Blobs, squiggles, faceted triangles, random confetti | Start from a making in section 6 |

`check` finds the first five and the shimmer. It does not know a dull pattern from a good one.

## 12. Sources

- Seventeen groups: Fedorov 1891; Pólya, *Zeitschrift für Kristallographie* 60, 1924, through [Wikipedia, Wallpaper group](https://en.wikipedia.org/wiki/Wallpaper_group). A.
- Stripes: Wilkins and others, *Brain* 107, 1984; Penacchio and Wilkins, *Vision Research* 2015 ([PMC4621622](https://pmc.ncbi.nlm.nih.gov/articles/PMC4621622)): the model explains about a quarter of the differences between pictures. B.
- Words on texture: Scharff, Hill and Ahumada, *Optics Express* 6(4), 2000 ([NASA](https://ntrs.nasa.gov/citations/20040088111)). B.
- Lines made of pieces: Field, Hayes and Hess, *Vision Research* 33, 1993, 173 to 193, as later papers report it; the paper itself was not read. B.
- Spacing: Bridson, *Fast Poisson disk sampling in arbitrary dimensions*, SIGGRAPH 2007 ([PDF](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf)). A method, not a finding.
- Houndstooth: [Wikipedia](https://en.wikipedia.org/wiki/Houndstooth) and a trade glossary agree on four and four in 2/2 twill. Convention.
- Rotary repeats: SPGPrints and ATE brochures. Wallpaper labels: [meinewand](https://support.meinewand.com/en/what-is-a-match), a retailer; the standard behind the symbols, EN 235, was not read.
- Sashiko stitch lengths: teaching sites, which differ from each other. Convention.

## 13. Checks

- [ ] Its job is named, and its strength suits the job.
- [ ] The idea comes from the subject, and its source is credited where it belongs to somebody.
- [ ] `pattern.mjs check` passes with `--for` and the real width of one tile.
- [ ] Sixteen tiles were looked at from across the room: no line, no gap, no spot, no marching slope.
- [ ] It was looked at in grey.
- [ ] No mark with letters is mirrored.
- [ ] One repeat was printed at full size and seen from where people will stand.
- [ ] Words stand on a plain panel, or `--under` passes.
- [ ] The printer confirmed the repeat, the width, straight or half-drop, and the seam.
- [ ] On a screen the tile sits on whole pixels, and gives way to a plain ground when more contrast is asked for.
