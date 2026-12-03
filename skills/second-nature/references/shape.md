# Shape

*A shape language for a product, the mathematics worth borrowing, and how to use generated geometry in an interface without hurting it.*

[geometry.md](geometry.md) covers continuous corners, concentricity and optical alignment, and [layout.md](layout.md) section 6 grades proportion, so neither is repeated. This file is about the next step: deciding which shapes belong to a product, generating them from a few numbers, and putting them where they do a job. The generators are in `assets/shapes.js`; the live specimens are in `demo/shapes.html`. Not covered: illustration, icon drawing ([identity.md](identity.md)) and charts ([dataviz.md](dataviz.md)).

**Goes further:** [principles/perceiving](principles/perceiving.md) (size illusions and optical correction).

## Contents

1. A shape language
2. Continuity grades
3. The CSS and SVG toolbox
4. Mathematics worth knowing
5. Symmetry
6. Functional geometry
7. Shape and meaning, honestly graded
8. Illusions that bend your geometry
9. Morphing
10. Innovation with restraint
11. Performance and accessibility
12. Ten geometric signatures
13. Checks

## 1. A shape language

A shape language is a short, written set of geometric decisions that every drawn thing in a product obeys, so a card, an icon, a loader and an empty-state illustration look like relatives. It is the shape counterpart of a type scale: few members, each with a job. Four decisions are enough.

| Decision | Question | Example answer |
| --- | --- | --- |
| Primitives | Which two or three base shapes? | Circle, rounded square, hexagon |
| Corner treatment | How do corners resolve? | One continuous corner, radii from the scale, concentric when nested |
| Angle set | Which directions are allowed? | 0° and 90°, plus multiples of 30° (the hexagon's own angles) |
| Stroke logic | How are lines drawn? | One weight per size step, round caps, optically matched to type weight |

**Derive it, do not decorate with it.** Take the primitives from the logo or from something true of the subject: a honeycomb for a hive-management tool gives the hexagon, the 30° angle set and a tessellation for backgrounds; a recording tool gives the circle and the wave. Hypothetical, for illustration: a beekeeping marketplace could write "hexagons and circles, 30° steps, continuous corners at the standard scale, 2 px round strokes", and every new shape is checked against that line. If a product has no subject with a shape (a ledger, an inbox), choose the corner treatment and angle set and leave primitives to the standard controls.

- **Keep the set small.** Three primitives and one corner rule give variety through scale and arrangement; ten primitives read as unplanned, for the same reason a screen with eight radii does ([geometry.md](geometry.md) section 6).
- **Write the angle set down.** Mixing 30° diagonals with 45° ones is the commonest way a custom shape set goes quietly wrong; designers feel it before they can name it.
- **Tie it to tokens.** A shape language that exists only in a mood board decays. Put the radius scale, stroke widths and chosen exponent in tokens (`--sn-radius-*`, `--sn-corner-shape`), and keep generator parameters (the `n` of a superellipse, the sides of a polygon) in one config.
- **Spend it where people look.** Prominent, rarely repeated shapes carry the language; controls keep platform shapes ([originality.md](originality.md): conventional navigation and forms, original surfaces).

## 2. Continuity grades

Where two curves meet, designers grade the join. **G0**: the ends touch, with a visible corner. **G1**: the tangent direction is continuous, so there is no angle, but curvature can jump. **G2**: curvature is continuous too. **G3**: the rate of change of curvature is continuous. A `border-radius` corner is G1: a line meets an arc and curvature leaps from 0 to 1/r. Apple's continuous corner and a superellipse are G2 in the corner region, which is why they read as milled rather than stamped ([geometry.md](geometry.md) sections 1 and 2). Spline curves from `smoothPath` are G1 (a Catmull-Rom spline is tangent-continuous through its points) and often look fine; for a large, prominent edge, where light or a stroke runs along it, move up to G2. Using the grades beyond G2 for screens is a convention borrowed from surface modelling in industrial design, and no interface study ties G3 to preference (grade C).

## 3. The CSS and SVG toolbox

Support is as of December 2026. Test with `@supports` and always give a plain fallback.

| Tool | What it does | Support, December 2026 | Fallback |
| --- | --- | --- | --- |
| `corner-shape` | Sets each corner's curve: `round` (the initial value), `squircle`, `square`, `bevel`, `scoop`, `notch`, or `superellipse(k)` | Chromium only (Chrome and Edge 139+, August 2025). Not in Safari or Firefox (web-features, 3 December 2026) | Plain `border-radius` (it is the base for `corner-shape`) |
| `clip-path: polygon()` | Straight-edged clip with percentage or length points | All engines | None needed |
| `clip-path: path()` | Clip with SVG path data, in pixels (it does not scale with the box) | All engines (convention; resize needs a script, see `squircle.js`) | `polygon()` or a radius |
| `clip-path: shape()` | Responsive path with `line`, `curve`, `arc` and `close` commands, and percentages | Baseline 2026, newly available: all engines since February 2026 (Chrome 135, Safari 18.4, Firefox 148; web-features) | `path()` or `polygon()` inside `@supports not` |
| `mask-image` / `mask` | Alpha or luminance mask from an SVG, gradient or image; keeps shadows if on a wrapper | All engines unprefixed since Chrome 120, December 2023 (web-features) | `clip-path` |
| `offset-path` | Moves an element along a path; accepts `path()` and `shape()` | In all engines since Safari 16, September 2022 (web-features); `shape()` with the function above | Animate transform steps |
| SVG `<clipPath>` and `<mask>` | Clip or mask with any SVG shape; the only route for a morphing mask | All engines | None needed |
| Gooey filter | Gaussian blur then a contrast threshold on alpha, so touching shapes merge like liquid (Bebber 2015, reported) | All engines (SVG filter); costly to repaint | Skip the merge, keep the shapes |
| `feTurbulence` + `feDisplacementMap` | Noise-driven wobble of edges and textures | All engines (SVG 1.1 filters) | Static shape |
| `shape-outside` | Wraps text around a float's shape | All engines since January 2020 (web-features) | Rectangular float |
| `border-shape` | A shape for the border box itself | Chromium only (Chrome and Edge 147+, April 2026; web-features) | `clip-path` plus a wrapper for the border |

```css
/* A badge: a continuous corner where it exists, a plain radius where not. */
.badge { border-radius: 14px; }
@supports (corner-shape: squircle) {
  .badge { border-radius: 24px; corner-shape: squircle; } /* needs more edge: see geometry.md */
}

/* A generated outline as a responsive clip: shape() first, polygon() behind it. */
.avatar { clip-path: polygon(50% 0%, 100% 100%, 0% 100%); }
@supports (clip-path: shape(from 0% 0%, line to 100% 0%, close)) {
  .avatar { clip-path: shape(from 0% 0%, line to 100% 0%, line to 50% 100%, close); }
}
```

- **Clip paths clip everything,** including shadows and borders. Put the shadow on a wrapper with `filter: drop-shadow()`, or draw the outline as an SVG stroke.
- **`polygon()` has no curves.** `cssPolygon(points, w, h)` outputs percentages, so a 96-point sampled curve is smooth to the eye and scales with the element; the cost is string length.
- **The gooey filter blurs,** so on text or fine detail it ruins legibility. Use it only on blobs that carry no text.

```js
import { cssPolygon, fit, star } from './shapes.js';
cssPolygon(fit(star(5, 1, 0.5), 100, 100, 2), 100, 100);
// polygon(50% 4.35%, 64.83% 34.4%, 98% 39.22%, 74% 62.62%, 79.67% 95.65%, 50% 80.05%, ...)
```

## 4. Mathematics worth knowing

Each entry says what it is good for and how firm the claim is. "Grade" here rates the claim about interface use, not the mathematics, which is exact.

| Idea | Source | Good for in an interface | Claim strength |
| --- | --- | --- | --- |
| Superellipse `\|x/a\|ⁿ + \|y/b\|ⁿ = 1` | Lamé 1818 (reported); Piet Hein popularised n = 2.5 in Stockholm's Sergels torg, 1960s (reported) | One dial from circle (n = 2) to squircle (4) to rectangle; tiles, avatars, button outlines | Maths certain. Preference for n = 2.5 or 4: folklore (D); Apple's icon is not one ([studio.md](studio.md)) |
| Superformula | Gielis 2003 | One formula for flowers, stars, shells and rounded polygons; sliders move between them | Maths certain. Chiefly a convenient family; biological claims are debated |
| Golden angle, phyllotaxis | Vogel 1979 | Even filling of a disc with no visible rows: dot fields, seed-head progress, scatter | Maths certain; packing is genuinely even. "Golden" proportions in layout: no special power ([layout.md](layout.md) section 6) |
| Wallpaper groups (17) and frieze groups (7) | Fedorov 1891 and Pólya 1924 (reported) | A complete list of ways to repeat a motif; a source of pattern systems, so a pattern is chosen, not stumbled on | Classification is a theorem |
| Truchet tiles | Truchet 1704; Smith and Boucher 1987 | Never-repeating patterns whose lines always connect: borders, empty states | Maths and look certain; effect on people: untested |
| Voronoi and Delaunay | Voronoi 1908; Delaunay 1934 (reported) | Cell textures, nearest-region maps, low-poly meshes; Delaunay is the Voronoi diagram's dual | Maths certain |
| Signed distance fields, metaballs | Blinn 1982 (blobby surfaces, reported) | Shapes that merge, soften, outline and glow from one function; shader-drawn UI | Maths certain; cost is per pixel |
| Bézier and splines | de Casteljau and Bézier, 1950s to 60s (reported) | The basis of every path; Catmull-Rom (`smoothPath`) passes through points, Béziers do not | Maths certain |
| Noise (Perlin, simplex) | Perlin 1985; simplex 2001 | Natural-looking wobble, grain, organic outlines | Maths certain; keep amplitude small |
| Moiré and halftone | Optics (convention) | Value as dot size; overlapping fine patterns produce unwanted beats on screens | Moiré is a real hazard on scaling |

- **A formula is a tool, not a justification.** "It is built on the golden angle" does not make a field better; "it fills evenly with no rows" does, and can be checked by looking.
- **Choose the family to match the job.** Evenly spread things (dots, avatars as a cloud): phyllotaxis or `jitteredGrid`. Edge-to-edge tiling: hex or triangular grid. Rounded shapes that must stay related: one superformula. Organic, one-off: `blob` with a stored seed.
- **Store the seed, not the path.** `blob(7, 6, 0.4, 30)` rebuilds the same outline anywhere, which makes a generated avatar stable per person and testable.

Real output from the module (a hexagon with 2-unit corner arcs, then the first anchor of a seeded blob):

```text
roundedPolygon(6, 10, 2)
M-1 -9.42A2 2 0 0 1 1 -9.42L7.66 -5.58A2 2 0 0 1 8.66 -3.85L8.66 3.85A2 2 0 0 1 7.66 5.58 ... Z
blob(7, 6, 0.4, 30)
M24.68 1.82C24.49 11.26 22.69 28 15.54 32.17C8.39 36.33 -10.59 32.51 ...
```

## 5. Symmetry

| Type | Operation | What it tends to communicate | Typical use |
| --- | --- | --- | --- |
| Reflection (bilateral) | Mirror across a line | Order, stability, formality; vertical mirror is the symmetry the eye finds fastest | Marks, badges, formal layouts |
| Rotation | Turn about a point | Focus on the centre, cycles, energy | Loaders, dials, rosettes |
| Translation | Shift along a line | Rhythm, repetition, "more of the same" | Lists, borders, friezes |
| Glide | Mirror plus shift | Movement along a path, walking | Direction cues, footsteps, flow |

`symmetry(points, order, mirror)` makes rotational (order n) or dihedral (2n copies) arrangements from one motif; a pattern is a symmetry group applied to a motif, which is why the 17 plane groups are a catalogue of what is possible.

**The evidence, graded.** People detect mirror symmetry quickly and preferentially in abstract patterns and faces, and vertical mirror symmetry is picked up faster than horizontal (Wagemans 1997, from memory; **B**: measured in many labs, mostly with simple patterns). Preference for symmetry is real but varies with context and expertise: art experts and familiar designs show weaker preference (Tinio and Leder 2009, from memory; **B**). The step from "symmetry is noticed" to "symmetric interfaces are better" is **C**. Practical reading: use symmetry where calm and formality suit (a seal, a dialog's mark), and break it deliberately where you want attention or life, since the broken element is what gets looked at.

## 6. Functional geometry

The most useful lesson from Apple's lattice is not the look. Apple describes the Mac Pro housing's lattice as a spherical array machined into both faces, serving airflow and rigidity (on record: Apple's product description, 2019; [studio.md](studio.md)). The pattern is the structure. In an interface the equivalent question is: what job could this pattern do besides decorate? Two patterns of answer.

**Pattern that is also structure.** The same perforations that texture a background can be the loading indicator (`latticeHoles`: holes light in order as work completes), the density of holes can show a value, a Truchet field can be a route map, a hex grid can aggregate counts (hexagonal binning). The specimen page does the first. Rules:

- The pattern must not be the only carrier of the information. Print the number beside it; a pattern is an imprecise ruler.
- A decorative field that changes state needs a real semantic element (`role="progressbar"` with a value, or a native `<progress>`) and the dots hidden from assistive technology.
- Open area of a hex perforation is about 0.907 × (hole diameter / pitch)², so doubling the hole diameter quadruples the open area. Use that when the holes must pass light, air or touch.

**Shape that encodes state.** A progress ring is an arc whose length is the value (`stroke-dasharray` on a circle). A play/pause icon morphs between two shapes so the change reads as one object transforming rather than two icons swapping (see section 9). A checkbox draws its tick, a toggle's thumb stretches under the finger ([delight.md](delight.md)). Each works because the geometry changes in proportion to the state, and each degrades to a static pair of shapes under reduced motion.

## 7. Shape and meaning, honestly graded

| Claim | Evidence | Grade |
| --- | --- | --- |
| People like curved objects more than angular ones | Bar and Neta 2006: curved versions of everyday objects were preferred, with an amygdala response to angular ones in their later fMRI work. A later meta-analysis of 61 studies (reported) found the preference reliable but not universal and shaped by familiarity and meaning; a "threat" explanation is contested | **B** |
| Round shapes read as friendly, sharp ones as energetic or durable | Jiang, Gorn, Galli and Chattopadhyay 2016 on logo shapes (from memory) | **B** (narrow: logos, lab) |
| "Circles are friendly" as a rule for UI | Loose tendency; meaning and context override it | **C** |
| Bouba-kiki: rounded shapes match "bouba", spiky ones "kiki" | Köhler 1929 and 1947; Ramachandran and Hubbard 2001; Ćwiek et al. 2022 tested 917 speakers of 25 languages from nine families and ten writing systems and found the majority matched as predicted | **A** for the sound-shape pairing; it is not evidence about product preference |

- **Use the tendency for tone, not for decisions.** A soft consumer product and a rounded mark agree; a trading terminal with all-round shapes may feel wrong. Test the pairing with the people who use it, and do not cite Bar and Neta to win an argument about a button.
- **Semantics override geometry.** A curved bomb is still a bomb; a pointed star still means "favourite". If the meaning is conventional, keep the convention and change the geometry's finish.
- **Bouba-kiki is for names and voice.** It can inform how a brand name sounds next to its mark; it does not say which button is clearer.

## 8. Illusions that bend your geometry

The eye does not measure, so equal numbers can look unequal. Correct by eye after the numbers are right ([geometry.md](geometry.md) section 8 for text and icons).

| Illusion | Effect | Where it bites | Correction |
| --- | --- | --- | --- |
| Irradiation | Light shapes on dark look larger and bolder than the same shape dark on light | Dark mode text, icons, hairlines | Lighten weight or use a lower grade (the `GRAD` axis in variable fonts) in dark mode; check both modes side by side |
| Müller-Lyer (1889) | A line with outward-pointing fins looks longer than one with inward fins | Arrowheads and brackets on connectors, bars with caps | Compare by measure, not by eye; keep terminals identical when lengths must read as equal |
| Ebbinghaus (c. 1900) | A circle ringed by larger circles looks smaller than one ringed by smaller | Dots next to badges, bubble sizes in groups | Do not make comparisons depend on size alone among varied neighbours; add a number |
| Hermann grid (1870) | Grey ghost dots appear at the crossings of light lines between dark squares | Tight tile grids, table gridlines, image mosaics | Widen or round the gutters, use faint or interrupted lines, avoid crossings at full contrast |
| Poggendorff (1860) | A diagonal line interrupted by a bar looks misaligned | Connector lines passing behind panels or tooltips | Use horizontal and vertical segments, or keep the occluder narrow |
| Horizontal-vertical | A vertical line looks longer than an equal horizontal one | Square-ish icons, progress bars next to meters | Check square shapes by eye; trim vertical extents slightly |
| Round overshoot | A circle the size of a square looks smaller | Icon sets, avatar beside thumbnail | Draw circles larger than squares, as in Material's keyline shapes (a 24 dp icon: 18 dp square, 20 dp circle; convention) |

The illusions are old, replicated findings (**A** for their existence). The magnitudes in a screen setting vary with size and contrast; the corrections are conventions, so apply a little and judge by eye.

## 9. Morphing

A morph interpolates point by point, so it looks right only if point *i* of one shape corresponds to point *i* of the other. Most ugly morphs are correspondence errors.

1. **Same count.** `resample(points, n, true)` gives each shape exactly `n` points evenly spaced along the outline; `morph` does it for you at the larger count if the lengths differ.
2. **Same start.** If the first points sit in different places, the shape twists through itself. `alignStart(a, b)` rotates `b`'s start to minimise total travel. The specimen page has a checkbox that switches this off to show the twist.
3. **Same direction.** A clockwise outline morphing into an anticlockwise one turns inside out. Reverse one list (`points.slice().reverse()`).
4. **Same topology.** A shape with a hole or several parts needs matching contours; for a ring turning into a disc, fade the hole.
5. **Mind the middle.** Linear interpolation shrinks a rotating shape through the midpoint (the chord is shorter than the arc). If that is visible, interpolate in polar form (angle and radius) or add a small scale term.
6. **Timing.** Use the library's motion curves ([motion.md](motion.md)); a morph a person causes is interruptible, so stop from the current points, not the end. An `t` outside 0 to 1 extrapolates, which is a cheap overshoot for a spring. Under `prefers-reduced-motion`, swap the end state directly.

```js
import { superformula, star, fit, resample, alignStart, morph, pointsToPath } from './shapes.js';
const a = resample(fit(superformula({ count: 180 }), 100, 100, 4), 96, true); // circle
let b = resample(fit(star(5, 1, 0.5), 100, 100, 4), 96, true);               // star
b = alignStart(a, b);
path.setAttribute('d', pointsToPath(morph(a, b, 0.5)));
```

## 10. Innovation with restraint

Original geometry earns its place where people look at a thing and do not have to operate it. It costs where they must recognise, read or hit it.

| Welcome | Why | Avoid | Why |
| --- | --- | --- | --- |
| Avatar and image masks | Decorative frame, large target kept rectangular | Controls people must recognise (checkboxes, switches, back arrows) | Recognition depends on the standard shape ([consistency.md](consistency.md)) |
| Backgrounds and textures | Non-interactive, can be low contrast | Text containers with clipped or curved edges | Clipping eats text and breaks reflow at large type sizes |
| Loaders and progress fields | Time to be interesting, state shown anyway | Anything that shrinks a hit target below 24 CSS px (WCAG 2.2, SC 2.5.8) or the library's 44 pt | Shaped hit areas are harder to hit |
| Charts and data art | Geometry is the content | Shapes that carry state with no label or number | A pattern is not a precise ruler |
| Empty states, signature moments | Rare, so novelty does not wear | Novel geometry on a frequent action | Repetition turns novelty into cost |
| A logo system and brand marks | The shape language lives here | Animating decoration continuously | Constant motion competes with the task |

**The test.** Remove the shape and substitute a plain rounded rectangle. If the person would lose information, or find the control harder to use, the geometry was doing a job; keep it and protect it. If they would lose nothing but atmosphere, it is decoration: keep it if it is cheap and quiet, drop it if it moves or costs.

## 11. Performance and accessibility

- **Generate once.** Path strings are cheap to compute and cheap to paint when static. Build them at load or build time; recompute only on a change in state or size.
- **Budgets (estimate).** Keep a path animated every frame to a few hundred points, and a decorative field to a few hundred DOM elements; beyond that, draw to canvas. Measure on the slowest device you target ([performance.md](performance.md)).
- **Animate transform and opacity.** Animating a path's `d`, a clip path or an SVG filter repaints each frame. Morph on interaction for a few hundred milliseconds; do not loop it.
- **Filters are the expensive tool.** A blur-and-threshold or turbulence filter repaints its whole region; keep the region small and static.
- **Decoration is hidden.** `aria-hidden="true"` on decorative SVG; `role="img"` with a name on meaningful art; a real `role="progressbar"` with `aria-valuenow` for a pattern that reports progress.
- **Contrast.** Graphics that convey state need 3:1 against their background (WCAG 2.2, SC 1.4.11). Text on a solid accent uses `var(--sn-on-accent)`; text over a pattern sits on a solid plate.
- **Reduced motion.** Provide a static or stepped equivalent: a progress pattern that updates in tens instead of sweeping, a morph that jumps ([accessibility.md](accessibility.md)).
- **Keyboard and forced colours.** A custom outline needs a visible focus ring drawn on the shape (the specimen strokes the path), and an outline that survives forced-colours mode.

## 12. Ten geometric signatures

| # | Signature | Built with | Job it does | Watch for |
| --- | --- | --- | --- | --- |
| 1 | A flower mask for the chosen avatar that morphs from a circle | `superformula`, `morph`, `alignStart` | Shows selection by form, not only colour | Keep the target round-rectangular |
| 2 | A perforated lattice background that lights as work completes | `latticeHoles` | Texture and progress in one | Print the percentage too |
| 3 | A sunflower dot field as progress | `phyllotaxis` | Even fill at any value | Imprecise reading |
| 4 | A button outline from one exponent | `superformula` with `n` | A signature silhouette tied to the logo | Never shrink the pressable area |
| 5 | A stable generated avatar per person | `blob` with a stored seed | Identity with no image | Same seed, same shape: store it |
| 6 | A badge family by tier | `roundedPolygon` | Tiers read by side count | Do not rely on shape alone; label it |
| 7 | A rosette mark from one motif | `symmetry` | A logo system with provable order | Calm, formal tone only |
| 8 | A radial menu, dial or radar | `polarGrid` | Direction and magnitude | Labels, not geometry, name the items |
| 9 | A never-repeating border or empty state | `truchet` | Pattern without a visible tile | Stroke it; keep contrast low |
| 10 | A stipple texture or wave divider | `jitteredGrid`, `wave` | Warmth without an image | Keep it quiet behind text |

Spirals (`spiral`) fit loaders and section marks; `cssPolygon` crops images to angular shapes with no script.

**Sources.** Bar and Neta 2006 (*Psychological Science*); Ćwiek et al. 2022 (*Philosophical Transactions of the Royal Society B*, 377); Gielis 2003 (*American Journal of Botany*, 90); Vogel 1979 (*Mathematical Biosciences*, 44); Smith and Boucher 1987 (*Leonardo*, 20); Wagemans 1997 (*Trends in Cognitive Sciences*); Tinio and Leder 2009 (*Acta Psychologica*); Jiang et al. 2016 (*Journal of Consumer Research*); MDN on `corner-shape` and `shape()`; WCAG 2.2; Apple product description of the Mac Pro, 2019; Google Material Design icon keylines.

## 13. Checks

- [ ] The product's shape language is written in four lines: primitives, corner treatment, angle set, stroke logic
- [ ] Every primitive traces to the logo or the subject, and the set has three or fewer
- [ ] Prominent edges use a G2 corner where the platform allows, with a `border-radius` fallback inside `@supports`
- [ ] `corner-shape` is never the only way a corner is drawn (Chromium only as of December 2026)
- [ ] Clipped elements keep their shadow on a wrapper, and text containers are not clipped by curves
- [ ] A shaped control's pressable area stays at least 44 pt (24 CSS px is the WCAG floor) and its focus ring follows the shape
- [ ] Generated shapes are rebuilt from a stored seed and parameters, not stored as pasted paths
- [ ] Any pattern that reports state has a numeric or text equivalent and a real progress or status role
- [ ] A morph's shapes have equal point counts, a matching start and the same winding, and the result is checked at 25, 50 and 75 per cent
- [ ] Round shapes next to square ones are drawn slightly larger, and light-on-dark weight is checked against dark-on-light
- [ ] Decorative SVG is `aria-hidden`, and graphics that convey state reach 3:1 contrast
- [ ] Reduced motion gives a stepped or static result with the same information
- [ ] No filter or path animates every frame outside an interaction, and the target device keeps frame time
