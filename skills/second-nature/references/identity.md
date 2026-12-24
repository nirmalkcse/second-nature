# Identity

*Building a logo, an app icon and an icon set from the brief to the delivered files.*

The logo itself has its own package: [logo/process](logo/process.md), [ideas](logo/ideas.md), [drawing](logo/drawing.md), [lettering](logo/lettering.md), [tests](logo/tests.md), [systems](logo/systems.md), [delivery](logo/delivery.md) and `scripts/logo.mjs`. This file is the overview, with app icons, icon sets and the web files.

A mark is the smallest piece of design a product has and the one seen most. It has its own rules, and most of them are about what happens at 16 pixels. `scripts/mark.mjs` draws the construction grids and checks an SVG against the rules here.

**Goes further:** [shape](shape.md) (generated shapes for marks and systems) · [directions](directions.md) (the identity around the mark) · [imagery](imagery.md) (icons, illustration and photography in use) · [media/brand-guidelines](media/brand-guidelines.md) (the brand book around the mark) · [foundations/brand-strategy](foundations/brand-strategy.md) (the strategy a mark serves) · [disciplines/type-design](disciplines/type-design.md) (logotype lettering and type licensing) · [media/illustration](media/illustration.md) (icon sets and pictograms) · [media/print-production](media/print-production.md) (print values for the mark).

## Contents

1. What a mark is for
2. Kinds of mark
3. The process
4. Tests a mark must pass
5. Construction: grids and optical correction
6. App icons
7. Interface icon sets
8. Web icons and the files a site needs
9. Writing the SVG
10. The system around the mark
11. What to deliver
12. Checks

## 1. What a mark is for

A logo identifies; it does not explain. Its meaning comes from what the organisation does over years, not from the shape: a famous mark was an unloved sketch on the day it was drawn. So judge a mark by whether it will hold meaning, not by whether it already tells a story (Rand; Bierut). Bierut's image for this: a new logo is judged like a dive, on the splash it makes on day one, when the organisation is really in a swimming race that lasts decades. A mark is an empty vessel; the work of the company fills it.

The criteria that designers of lasting marks agree on:

| Criterion | Test |
| --- | --- |
| **Appropriate** | Does it feel right for this field and audience? (Not: does it depict the product?) |
| **Distinctive** | Could it be confused with a neighbour? Could someone sketch it from memory after one look? |
| **Simple** | Does it survive at favicon size, in one colour, embroidered, in a corner? |
| **Versatile** | Does it work reversed, tiny, huge, animated, on a photograph? |
| **Durable** | Is anything in it there because of this year's fashion? |

(Rand, *Design, Form, and Chaos*; Chermayeff, Geismar & Haviv, *Identify*.)

Shapes have no fixed meanings. "Circles are friendly, triangles are dynamic" is a loose tendency, useful for a first sketch and useless as a justification.

## 2. Kinds of mark

| Kind | What it is | Choose when |
| --- | --- | --- |
| **Wordmark** | The name, set distinctively | The name is short and unusual. The default for a new company: it teaches the name |
| **Lettermark** | Initials or one letter | The name is long, or an app icon and avatar are the main uses |
| **Pictorial** | A recognisable thing | The name is a thing, or the thing can be owned |
| **Abstract** | A shape that stands for nothing literal | The business spans many things; needs years and money to gain meaning |
| **Emblem** | Name inside a shape | Tradition and badges; weak at small sizes |
| **Combination** | Symbol plus wordmark | Most companies: together at first, apart once known |
| **System** | A framework that changes (colour, content, form) while staying recognisable: a fixed shape filled with changing imagery, a mark redrawn daily, a letter that stretches and bends to fit | Organisations with many parts or much content, and anything that lives mostly on screens |

Digital use now matters most: the avatar, the app icon, the favicon, the tab. Design for those first.

## 3. The process

1. **Brief.** Audience, competitors, the attributes to convey (three adjectives at most), every place it will appear, what must be avoided. Start from context: list where the mark will live (app icon, avatar, tab, packaging, signage) before drawing anything.
2. **Find the voice.** Write the words this brand would never say, and one short post in its voice. A mark is visual language for a particular group of people; this sets its tone before any shape does.
3. **Look at the neighbours.** Collect twenty marks from the field and lay them side by side. The gap between them and the new mark is what makes it ownable; a mark that would sit comfortably among them belongs to nobody.
4. **Word list.** From the brief, list the descriptive words ("experimental", "underdog", "convergence") and write associations outward from each: objects, actions, materials, metaphors, letterforms. One unexpected word from the client is often the whole idea. Combinations of two distant words are where marks come from: a letter that is also a thing, a shape that performs the word.
5. **Many small sketches,** fast, in black. Dozens. In a text medium, describe them in a line each, then draw the promising ones as simple SVG.
6. **Shortlist three** that differ in kind. Black on white only. Make one of them a stretch: a more radical idea than was asked for. It shows where the edge is, and it is sometimes the one chosen.
7. **Test small first** (section 4). Most candidates die here, which is the point.
8. **Construct** on a grid, with optical corrections (section 5).
9. **Add type.** Choose or draw the wordmark; fit its weight and spacing to the symbol.
10. **Add colour** last. One colour must be enough: if the idea dies in black and white, the colour was doing the work.
11. **Build the system:** lockups, clear space, minimum sizes, misuse.
12. **Show it in use:** on the product, a phone's home screen, a browser tab, a dark background, a photograph. Never only centred on white.
13. **Deliver** (section 11).

When stuck: deliberately draw the wrong thing, the mark you would never propose. It loosens the hand and sometimes shows the way. And follow whatever makes you smile; that reaction is information.

Present few options, each in context, with the reasoning. A logo judged in isolation on the day it is shown is judged on the wrong thing.

## 4. Tests a mark must pass

- **16 pixels.** Render it at favicon size. Is it still itself? If not, simplify, or draw a separate small version.
- **One colour.** Black on white, then white on black. No gradients, no shadows, no transparency.
- **Blur.** Squint or blur it. The silhouette alone should be recognisable.
- **Memory.** Show it for five seconds, then ask someone to draw it.
- **No name.** Take the name away. Is the symbol still this brand?
- **Neighbour.** Put it in a row with competitors and with the other icons on a home screen.
- **Mirror and rotate.** Awkward shapes and accidental images show up.
- **Reverse.** White on dark looks heavier: a reversed version may need thinner strokes.
- **Context.** On a photograph, in a corner, as an avatar in a circle and in a rounded square.
- **Time.** Would anything in it have looked dated five years ago, or look dated in five?
- **Search.** Check it is not already someone's mark. An agent cannot clear a trademark; say that this needs doing.

## 5. Construction: grids and optical correction

Grids give consistency; the eye gives the final answer. Where they disagree, the eye wins.

- **Build from few elements:** one stroke weight, one or two radii, a small set of angles (45°, 60°, 90°). Repetition of the same curve is what makes a mark feel inevitable.
- **Keylines.** A square, a circle and two rectangles of equal visual weight inside the canvas. A square mark fills the square; a round one fills the larger circle; a wide one the wide rectangle. That way a set of different shapes looks one size. `node scripts/mark.mjs grid` draws them.
- **Overshoot.** Round and pointed shapes extend past the lines flat shapes sit on, commonly about 1–3% of the height (convention; type designers often cite up to about 2%), or they look small.
- **Optical centre.** Centre by visual mass, not by bounding box. A triangle sits toward its point; a lone shape sits slightly above centre.
- **Stroke contrast.** Horizontal strokes look heavier than vertical ones of the same width: thin them slightly. Curves look thinner than straights: thicken slightly.
- **Joins.** Where strokes meet at a sharp angle, ink gathers visually. Open the join a little (an ink trap) for small sizes.
- **Continuous corners.** A corner that eases into its curve looks softer and more deliberate than a straight line meeting an arc. `assets/squircle.js` generates the paths.
- **Counter space.** The holes and gaps are shapes too. Keep them open enough to survive reduction.
- **Geometry as a starting point.** Circles and construction lines help draw consistent curves. The published diagrams that explain famous logos with golden-ratio circles were drawn afterwards; the apple with the bite was drawn by hand (see [studio.md](studio.md)). Use geometry to build, and never as the reason.

## 6. App icons

Apple platforms, per the current guidelines:

- **Master size 1024 × 1024** for iOS, iPadOS and macOS; the system applies the rounded shape. Supply square, full-bleed, opaque artwork and **do not mask or round it yourself.**
- **Layers.** A background and one or more foreground layers, assembled in Icon Composer. The system adds highlights, shadow and depth. Do not paint your own.
- **Appearances:** default, dark, clear and tinted. Provide them or let the system derive them; keep the same elements in each.
- **Simple, filled, overlapping shapes** with crisp edges read best under the glass treatment. Avoid thin lines and fine detail.
- **No text** unless it is the mark. No photographs, no screenshots of the interface, no pictures of Apple hardware.
- **Centre the subject** on the template grid, leaving the corners free.
- watchOS and visionOS icons are circular; tvOS icons are layered and wide, with a safe zone for the parallax effect.

Android: adaptive icons are a 108 dp canvas with the subject inside the central 66 dp; the launcher applies the mask. Provide a monochrome layer for themed icons.

For any platform: one idea, one focal shape, a silhouette that differs from the neighbours on a home screen, and a background that is a colour or a quiet gradient, not a scene.

## 7. Interface icon sets

- **One grid:** 24 × 24 with a 20 × 20 live area and 2 of padding is the common standard; 20 and 16 for dense interfaces.
- **One stroke weight**, one corner radius, one cap and join style, one perspective. The weight comes from the type beside it: **stroke on a 24 grid = 24 ÷ icon size × stem of the letter l, in em × text size.** With 16 px Segoe UI and a 20 px icon that is 1.5 beside regular text and 2.2 beside semibold (measured stems 0.080 and 0.114 em), so a family drawn at 2 is about a third too heavy beside regular text. `sn icons match` measures it.
- **Keyline shapes** equalise visual size across square, round, tall and wide icons.
- **Match the type.** Icon stroke should look like the weight of the text beside it; a set needs heavier and lighter variants if the type has them (this is what SF Symbols' nine weights and three scales are for).
- **Align to the pixel grid** at the sizes that ship: whole-pixel positions, with odd stroke widths centred on half pixels.
- **Draw small sizes separately.** A 16-pixel icon is a simplification, not a reduction.
- **Filled for selected, outlined for unselected** is a common and readable convention.
- **Metaphors people already know.** Test recognition without labels; if it needs explaining, it needs a label.
- **Use `currentColor`** so icons take the text colour and every state for free.
- On Apple platforms, use SF Symbols or export custom symbols in its template so they scale and weight with text.

## 8. Web icons and the files a site needs

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">   <!-- 180 × 180, opaque -->
<link rel="manifest" href="/site.webmanifest">
```

```json
{ "icons": [
  { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
  { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
  { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
] }
```

- **The SVG favicon can follow the colour scheme:** put a `<style>` with `@media (prefers-color-scheme: dark)` inside it. Safari ignores that (WebKit bug 309949, open in December 2026), so the default colours must show on a dark tab too.
- **Maskable icons** are cropped to whatever shape the device uses. Keep everything important inside a centred circle 80% of the width; the outer tenth on each side may be cut. Ship it as a separate file from the ordinary icon.
- **The touch icon is opaque** with its own padding; transparency becomes black.
- **Social preview image:** 1200 × 630, the mark and one line, legible at thumbnail size.

`node scripts/mark.mjs kit` prints this markup and the manifest entries; `node scripts/logo.mjs kit` writes the files.

## 9. Writing the SVG

- **Always a `viewBox`;** no fixed `width` and `height` on the root, so it scales.
- **Whole numbers and few points.** Clean paths render sharply and are small.
- **`fill="currentColor"`** for single-colour marks and all interface icons.
- **Outline strokes in a final logo** (strokes scale unpredictably and are centre-aligned only). Keep live strokes in an icon set, with `vector-effect="non-scaling-stroke"` if the weight must hold.
- **Convert text to paths** in a logo. Fonts will not be there.
- **A name:** `<title>` inside, or `role="img"` with `aria-label`. Decorative icons get `aria-hidden="true"`.
- **Nothing embedded:** no raster images, no filters that fail at small sizes, no editor metadata.
- **Optimise** (SVGO) and keep the `viewBox`.

`node scripts/mark.mjs check logo.svg` reports on each of these; `node scripts/logo.mjs test logo.svg` measures the drawing itself.

## 10. The system around the mark

- **Lockups:** horizontal, stacked, symbol alone, wordmark alone. Fix the spacing between symbol and wordmark as a multiple of a module from the mark.
- **Clear space:** a margin on all sides, usually the height of a letter or half the symbol's height, that nothing enters.
- **Minimum sizes** for screen and print, per lockup. Below them, switch to the simpler one.
- **Responsive marks:** a ladder from full lockup to symbol to simplest glyph, chosen by available space.
- **Elastic marks:** a mark may change shape with its space if its relationships stay fixed: the same stroke, corner and spacing while a bar, frame or gap grows. Write down which parts may stretch and the limits. The letters never do.
- **Colour versions:** full colour, one-colour dark, one-colour light, and which backgrounds each may sit on.
- **Misuse:** the few things not to do (stretch, recolour, add effects, crowd).
- **Motion:** one signature behaviour for how the mark appears, with a duration, an easing and an origin; a still version under reduced motion.
- **The rest of the identity** follows from the mark: its curves set the radius scale, its weight sets the icon stroke, its colour seeds the palette (`scripts/palette.mjs`), its letterforms suggest the typeface.

## 11. What to deliver

`node scripts/logo.mjs kit symbol.svg name.svg --out logo/` writes most of this.

- Vector masters (SVG and PDF) of each lockup, in full colour, one-colour dark and one-colour light
- PNGs at 1×, 2× and 3× with transparency
- App icon sources: layered files and the 1024 master
- The favicon set, touch icon, maskable icon, manifest and social image
- Colour values in OKLCH and hex (and print values if print is in scope)
- The typeface names and where they are licensed
- One page of rules: clear space, minimum size, backgrounds, misuse, motion
- A short README: what each file is for, which to use where, and the rules in ten lines. It is the part of the package people actually read
- A plain statement of what was not done: trademark clearance, testing with the audience, print proofing

## 12. Checks

- [ ] It works at 16 pixels, or has a small version that does
- [ ] It works in one colour, dark on light and light on dark
- [ ] Its silhouette is recognisable blurred, and distinct from its neighbours
- [ ] Built from few elements, with optical corrections made by eye
- [ ] App icon artwork is square, opaque and unmasked, with the subject centred
- [ ] Interface icons share a grid, a stroke weight and a corner, and use `currentColor`
- [ ] The maskable icon keeps its subject inside the central 80%
- [ ] The SVG has a `viewBox`, no fixed size, no live text, no embedded raster, and a name
- [ ] Lockups, clear space and minimum sizes are defined
- [ ] It was shown in real contexts, and the person was told that trademark clearance is still needed
