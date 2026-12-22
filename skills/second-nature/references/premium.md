# Premium

*Recipes for making an interface look expensive and finished: each with its reason, working CSS on the `--sn-*` tokens, and the browser support to expect.*

[aesthetics.md](aesthetics.md) holds the evidence for why restraint, order and space read as quality, and the dials this file sets. [materials-depth.md](materials-depth.md) covers elevation levels and translucent chrome, [geometry.md](geometry.md) corners and hairlines, [typography-color.md](typography-color.md) the type scale, and [details.md](details.md) the long catalogue of small things. This file is the surface finish on top of those. It does not cover palette building ([color.md](color.md)) or springs ([motion.md](motion.md)). Support statements are as of December 2026 unless dated. Every snippet was parsed in Chromium 156, where `hanging-punctuation` is the one declaration ignored, and the visual recipes were rendered in both appearances; the print rules were not print-tested.

**Goes further:** [aesthetics](aesthetics.md) (the evidence behind it) · [typography](typography.md) (type in depth) · [imagery](imagery.md) (image treatment) · [microinteractions](microinteractions.md) (the moving details) · [media/premium-brands](media/premium-brands.md) (how premium and luxury brands communicate) · [media/presentations](media/presentations.md) (decks that look premium).

## Contents

1. Restraint is the signal
2. One light, layered shadows
3. Edges: highlight, hairline and hue
4. Gradients that stay clean
5. Grain, with restraint
6. Typography signals
7. Images and icons
8. Motion, sound and haptics
9. Density and rhythm
10. The details that signal care
11. What cheapens
12. The premium pass
13. Checks

## 1. Restraint is the signal

A finished surface is read from what was left off it. Low visual complexity raises first-glance appeal, and generous space reads as upscale to audiences who have learned that code ([aesthetics.md](aesthetics.md), sections 2 and 11, both grade B). So set a budget before styling. The numbers are this library's working values (estimate).

| Thing | Budget per view | Why |
| --- | --- | --- |
| Hues | Neutrals and one accent; status hues only while a status is present | An accent signals only while it is rare. For working interfaces; a page or poster with a face may be one colour edge to edge ([combining](color/combining.md)) |
| Type sizes | 3 or 4, with steps that cannot be mistaken | Near-equal sizes read as accidents |
| Weights | 2 | A third weight is rarely a third level of meaning |
| Radii | 2 or 3 from one scale, nested ones concentric | [geometry.md](geometry.md), sections 5 and 6 |
| Elevation levels | 2 visible at once | Depth is information; more levels than layers is noise |
| Separator colours | 1 | Borders are the easiest thing to multiply |
| Ways of separating any two things | 1: space, or tone, or a hairline, or a shadow | Stacking them is how interfaces get heavy ([materials-depth.md](materials-depth.md), section 10) |
| Space | One step more than looks comfortable, given to the primary element first | Cramped is the default failure, and isolation is the cheapest emphasis |

- **Spend what the budget saves on one element:** one very large type size, one image, one material. Richness is depth inside few elements, not more elements.
- **Premium is not sparse by definition.** A dense tool reads as premium when every edge aligns (section 9).

## 2. One light, layered shadows

- **One light source for the whole product, above.** Every shadow falls the same way with the same x-to-y ratio (Comeau 2021); the tokens use x = 0. Mixed directions read as parts pasted from different pictures.
- **Two jobs, so at least two layers** (Ahlin 2019; Vercel guidelines): a tight contact shadow that marks where the object meets the surface, and a wide faint one for ambient light. Doubling offset and blur from layer to layer gives a smooth fall-off.
- **Higher means more offset, more blur and less opacity,** never darker (Comeau 2021).
- **Tint the shadow with the hue of the surface beneath.** Translucent black over a colour desaturates it to grey (Comeau 2021; Vercel: on a non-neutral background, lean borders, shadows and text toward its hue). On a neutral page the shipped `--sn-shadow-*` tokens are right as they are; on a tinted or coloured surface, replace the ink.
- **Never animate a layered shadow:** every layer repaints on every frame. Put the lifted shadow on a pseudo-element and animate its opacity.
- **In the dark appearance shadows barely show.** Section 3 does the lifting there.

```css
.sn-raised {
  --shadow-ink: oklch(0.25 0.04 257); /* dark, faintly tinted with the hue of the surface beneath */
  box-shadow:
    0 1px 1px color-mix(in oklch, var(--shadow-ink) 10%, transparent),   /* contact: tight, marks the edge */
    0 2px 4px color-mix(in oklch, var(--shadow-ink) 7%, transparent),
    0 8px 16px color-mix(in oklch, var(--shadow-ink) 6%, transparent),
    0 24px 48px color-mix(in oklch, var(--shadow-ink) 5%, transparent);  /* ambient: wide and faint */
}
.sn-card { position: relative; border-radius: var(--sn-radius-lg); box-shadow: var(--sn-edge), var(--sn-shadow-1); }
.sn-card::after {                       /* the lifted shadow waits here; only its opacity animates */
  content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: var(--sn-shadow-3); opacity: 0; transition: opacity var(--sn-dur-fast) var(--sn-ease-out);
}
@media (hover: hover) and (pointer: fine) { .sn-card:hover::after { opacity: 1; } }
```

## 3. Edges: highlight, hairline and hue

| Recipe | What it is | Why |
| --- | --- | --- |
| Inner top highlight | `--sn-edge-top`: one inset pixel of white at low alpha | Light from above catches the top edge. Invisible on a white surface; it is the detail on fills, tints and dark panels |
| Hairline ring | `--sn-edge`: a 0.5 px inset ring in a translucent neutral | Adds no size, follows the radius, and merges with the shadow where a border would double the edge (Vercel: combine borders with shadows; Krehel draws the ring at 6% black in light and 8% white in dark) |
| Real border | `--sn-separator`, with the fill clipped to `padding-box` | An opaque grey border is right on exactly one background. A translucent one adapts, but the fill shows through it unless clipped |
| Light against dark | Light: ring plus shadow. Dark: a lighter surface plus a light edge | Shadows cannot be seen against a dark page ([color.md](color.md), section 9) |
| Hue consistency | On a coloured surface, text, ring and shadow all take that surface's hue | Grey text on colour looks washed out (Wathan & Schoger, *Refactoring UI*) |
| Concentric radii | Inner radius = outer radius minus the gap | [geometry.md](geometry.md), section 5 |

```css
/* --sn-bg-3 is a lighter step than the page in the dark appearance; the edge tokens do the rest */
.sn-panel { background: var(--sn-bg-3); border-radius: var(--sn-radius-lg); box-shadow: var(--sn-edge-top), var(--sn-edge), var(--sn-shadow-2); }
.sn-well {
  border: 1px solid var(--sn-separator);      /* a translucent neutral is right on any surface */
  background: var(--sn-fill-3) padding-box;   /* keeps the fill from showing through the border */
  border-radius: var(--sn-radius-md);
}
.sn-solid {
  --fill: oklch(from var(--sn-accent) min(l, 0.55) c h);   /* dark enough for a white label in both appearances */
  color: var(--sn-on-accent);
  background: linear-gradient(in oklab, var(--fill), oklch(from var(--fill) calc(l - 0.04) c h));
  border-radius: var(--sn-radius-full);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.24),                             /* light caught by the top edge */
    inset 0 0 0 1px oklch(from var(--fill) calc(l - 0.08) c h / 0.6),  /* a darker rim of its own hue */
    0 1px 2px color-mix(in oklch, var(--fill) 30%, transparent);       /* a shadow tinted by the fill */
}
.sn-tinted {
  --tone: var(--sn-accent);
  background: color-mix(in oklch, var(--tone) 12%, var(--sn-bg-2));
  color: light-dark(oklch(from var(--tone) 0.32 calc(c * 0.6) h), oklch(from var(--tone) 0.9 calc(c * 0.5) h));
  box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--tone) 24%, transparent);
}
```

Measured with the shipped tokens: the white label on `.sn-solid` is 4.9:1 or better in both appearances, and the text on `.sn-tinted` is 10:1 or better. The `min(l, 0.55)` clamp is doing real work: white on the unclamped dark-appearance accent measures 2.7:1. Relative colour, `color-mix()` and `light-dark()` are in all engines ([color.md](color.md), section 12).

## 4. Gradients that stay clean

| Fault | Cause | Fix |
| --- | --- | --- |
| A grey, muddy middle | sRGB interpolation averages the channels, and between two saturated hues they meet near grey (the "grey dead zone", Erik Kennedy's term, in Comeau 2022) | State the space. `in oklch` travels round the hue wheel and stays vivid; `in oklab` blends straight across. All engines: Chrome 111, Safari 16.2, Firefox 127 |
| A hard edge inside the gradient | An end or a midpoint lies outside the display's gamut and is clipped | Keep both ends inside sRGB (`maxChroma(l, h)` in `assets/color.js`) and lower chroma as lightness rises |
| A visible line where a fade starts or stops | A linear ramp changes slope abruptly at each end | Ease it with many stops along a curve. Five stops still band, and Larsen's own example uses thirteen (Larsen 2017). CSS has no gradient easing: the CSS Working Group resolved to add it in 2021 and a Firefox prototype was announced in December 2025 (reported) |
| Bands in a long, dark or low-contrast gradient | Eight bits per channel leave too few steps | Shorten the range or add grain (section 5). Fades built from masks or blurred rectangles band more; use a gradient image (Vercel; Freiberg) |
| The modern gradient vanishes in an older browser | A declaration containing `var()` always parses, so the fallback line above it is discarded and the new one then fails | Put the modern form inside `@supports` |

```css
.sn-wash {
  --from: var(--sn-accent);
  --to: oklch(from var(--sn-accent) calc(l + 0.06) calc(c * 0.6) calc(h - 25));   /* a neighbouring hue, kept inside sRGB */
  background: linear-gradient(135deg, var(--from), var(--to));
}
@supports (background: linear-gradient(in oklch, red, blue)) {
  .sn-wash { background: linear-gradient(135deg in oklch, var(--from), var(--to)); }
}
.sn-scrim {            /* a sine ease-in-out, so no line where it begins or ends; regenerate the stops for another curve */
  --ink: var(--sn-bg);
  background: linear-gradient(to top in oklab, var(--ink),
    color-mix(in oklab, var(--ink) 97.6%, transparent) 10%, color-mix(in oklab, var(--ink) 90.5%, transparent) 20%,
    color-mix(in oklab, var(--ink) 79.4%, transparent) 30%, color-mix(in oklab, var(--ink) 65.5%, transparent) 40%,
    color-mix(in oklab, var(--ink) 50%, transparent) 50%, color-mix(in oklab, var(--ink) 34.5%, transparent) 60%,
    color-mix(in oklab, var(--ink) 20.6%, transparent) 70%, color-mix(in oklab, var(--ink) 9.5%, transparent) 80%,
    color-mix(in oklab, var(--ink) 2.4%, transparent) 90%, transparent);
}
```

## 5. Grain, with restraint

- **Two legitimate jobs:** dithering a gradient that bands, and giving a surface the feel of paper or material when the direction calls for it ([originality.md](originality.md), section 8). Anywhere else it is added complexity.
- **3 to 6% opacity** (estimate). If it can be seen at arm's length, it is too strong.
- **Static, one layer per surface, beneath the content,** with `pointer-events: none` (Freiberg), and off under `prefers-contrast: more`. Moving grain raises motion energy and costs every frame.
- **A small tile, rasterised once.** A live SVG filter over a large area is heavy on the processor (reported).

```css
.sn-grain { position: relative; isolation: isolate; }
.sn-grain::before {
  content: ''; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  opacity: 0.06;
}
@media (prefers-contrast: more) { .sn-grain::before { display: none; } }
```

## 6. Typography signals

[typography-color.md](typography-color.md), sections 3 and 6, has the tracking table and the base rules. These are the signals that separate set type from default type:

| Signal | CSS | Why | Support |
| --- | --- | --- | --- |
| Tight display tracking and leading | `--sn-tracking-display`, `--sn-leading-tight` | Letters and lines drift apart as they grow | All engines |
| Optical sizes | `font-optical-sizing: auto` (the default: never switch it off), or the family's display cut for headings | Stroke contrast and spacing are drawn for a size. Linear set its headings in the display cut of its text face (Linear 2024) | All engines, given a font with an `opsz` axis |
| Real small caps | `font-variant-caps: all-small-caps` with `font-synthesis: none` | Faked small caps are shrunken capitals, lighter than the text around them. With synthesis off, a face that lacks them shows normal letters: the honest result | All engines |
| Figures | `tabular-nums` where digits change or align (Vercel; Freiberg) | Proportional digits make columns and counters shimmer | All engines |
| Balanced wraps | `text-wrap: balance` on headings, `pretty` on paragraphs | No stranded last word | `balance`: all engines, up to six lines in Chromium and ten in Firefox (MDN). `pretty`: Chromium 117 and Safari 26; not in Firefox (web-features, 3 December 2026) |
| Optically centred labels | `text-box: trim-both cap alphabetic` | Removes the font's built-in space above the capitals and below the baseline, so padding is what it says | Chrome 133, Safari 18.2, Firefox 154 (August 2026; MDN data). Harmless where missing |
| Hanging punctuation | `hanging-punctuation: first last` | An opening quotation mark in the margin keeps the text edge straight | Safari only, partial. Fallback: a negative `text-indent` tuned to the face (estimate) |
| Font smoothing | `-webkit-font-smoothing: antialiased` thins text on macOS, does nothing elsewhere and is non-standard (MDN) | A taste decision made once at the root, not a quality upgrade (convention) | macOS only |

```css
.sn-display {
  font: 600 var(--sn-text-display) / var(--sn-leading-tight) var(--sn-font-display);
  letter-spacing: var(--sn-tracking-display); font-optical-sizing: auto; font-kerning: normal; text-wrap: balance;
}
.sn-smallcaps { font-variant-caps: all-small-caps; font-synthesis: none; letter-spacing: 0.06em; }
.sn-figures { font-variant-numeric: tabular-nums lining-nums; }
.sn-quote { hanging-punctuation: first last; }
@supports not (hanging-punctuation: first) { .sn-quote { text-indent: -0.42em; } }
.sn-label { text-box: trim-both cap alphabetic; }
```

## 7. Images and icons

- **One aspect ratio per collection,** cropped with `object-fit: cover`, with the space reserved before the image loads and a radius concentric with the container.
- **An inner edge at 10%** (Krehel): it stops a pale image dissolving into a pale page, and `outline` draws it without moving anything.
- **One treatment per set:** the same crop logic, the same light, the same ground for product shots (convention). A grid of mismatched photographs reads as collected, not commissioned.
- **Real before drawn** ([originality.md](originality.md), section 8), and slightly dimmed in the dark appearance ([color.md](color.md), section 9).
- **Icons:** one family, one stroke weight matched to the text weight, sized in `em` so they scale with their label, drawn in `currentColor`. Do not scale an icon far from the size it was drawn for: the stroke scales with it and stops matching the type.

```css
.sn-media {
  inline-size: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: var(--sn-radius-md);
  background: var(--sn-fill-2);                                            /* holds the space while loading */
  outline: 1px solid light-dark(rgb(0 0 0 / 0.1), rgb(255 255 255 / 0.1));
  outline-offset: -1px;                                                    /* an inner edge, no layout change */
}
.sn-icon {
  inline-size: 1.25em; block-size: 1.25em; flex: none; vertical-align: -0.25em;
  fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round;
}
```

## 8. Motion, sound and haptics

[motion.md](motion.md) has the values; this is the character that reads as premium.

| Aspect | Setting | Why | After |
| --- | --- | --- | --- |
| Distance | 4 to 8 px of travel, or about 3% of scale | Enough to show where a thing came from. More reads as a performance | Krehel (8 px); Kowalski (scale 0.97) |
| Duration | Small things under 200 ms. Larger surfaces longer and softer: 300 to 400 ms | Duration should grow with distance and size | Carbon (70 to 400 ms by size); Material 1 (about 200 ms for small elements, up to 375 ms full-screen); Freiberg; Kowalski |
| Curve | Decelerating, and stronger than the built-in `ease-out` | The built-in curves are too mild to register | Kowalski |
| Bounce | None on anything the system initiated | Nothing pushed it (SKILL.md) | This library |
| Exits | Quicker and quieter than entrances | The person has already moved on | Krehel |
| Origin | From the trigger | It connects cause and effect | Kowalski; Vercel |
| Theme change | Fade the page as one image; do not let every element run its own transition | A hundred elements easing at once is a flash in slow motion | Freiberg |

```css
.sn-pop {
  transform-origin: var(--origin, top center);   /* set it to where the trigger is */
  transition: opacity var(--sn-dur-fast) var(--sn-ease-out), transform var(--sn-dur-base) var(--sn-ease-out);
}
@starting-style {
  .sn-pop { opacity: 0; transform: translateY(calc(-6px * var(--sn-motion))) scale(calc(1 - 0.03 * var(--sn-motion))); }
}
.sn-sheet { transition: transform var(--sn-dur-slow) var(--sn-ease-sheet); }   /* a large surface: longer and softer */
```

`--sn-motion` becomes 0 under reduced motion, so the travel and the scale disappear and the fade stays. `@starting-style` is in all engines since 2024.

- **Sound: none by default.** If the product has earned one, it is under 100 ms, quiet and behind a setting ([delight.md](delight.md), section 7).
- **Haptics: only on the frame where a physical thing would click** ([feedback.md](feedback.md), section 6), through `feedback.play('selection')` in `assets/feedback.js`. If nobody would notice it missing, leave it out.

## 9. Density and rhythm

- **Premium is consistent density, not low density.** Linear's 2024 redesign set out to cut visual noise and keep alignment while *raising* the hierarchy and density of its navigation (Linear 2024). Dense and strictly aligned reads faster than sparse and loose ([layout.md](layout.md), section 9).
- **One interval inside a group, a clearly larger one between groups, and more above a heading than below it** ([layout.md](layout.md), section 2).
- **Vary the rhythm between sections on purpose,** and only with steps from the scale.

```css
.sn-flow > * + * { margin-block-start: var(--sn-space-4); }
.sn-flow > :is(h2, h3) { margin-block-start: var(--sn-space-12); }
.sn-flow > :is(h2, h3) + * { margin-block-start: var(--sn-space-3); }
.sn-section { padding-block: clamp(var(--sn-space-16), 10vw, var(--sn-space-32)); }
```

## 10. The details that signal care

| Detail | Do | Why | Support |
| --- | --- | --- | --- |
| Selection | `::selection` in a tint of the accent | The default blue on a custom palette shows nobody selected any text | All engines |
| Caret and native controls | `caret-color`, `accent-color` | The blinking line and the checkbox belong to the product too | All engines |
| Scrollbars | `scrollbar-color`: thumb, then track. Never hide them | A light scrollbar on a dark page is the commonest leftover | All engines since Safari 26.2, December 2025 |
| Native surfaces | `color-scheme` set on the root, and an explicit `background-color` and `color` on `select` (Vercel) | Form controls and scrollbars otherwise keep the other appearance | All engines |
| Focus ring | `--sn-focus-ring` on `:focus-visible`, following the element's radius | It is the pointer for people on a keyboard | `assets/base.css` |
| Anchored headings | `scroll-margin` on `:target` (Vercel) | A linked heading should not land under the sticky bar | All engines |
| Browser chrome | `theme-color` per appearance, a real background colour on `body`, and a `background-color` on any bar fixed to a screen edge | Safari 26 is reported to ignore the tag and tint its bars from the page instead (reported) | Varies |
| Icon and print | `node scripts/mark.mjs kit` for the icon set ([identity.md](identity.md), section 8); a print stylesheet | The tab strip and the printed page are surfaces too | All engines |
| Empty states | The same type and spacing as the full state: one sentence, one action ([details.md](details.md)) | Often the first screen a new person sees | Not applicable |
| Text rendering | `text-rendering: optimizeLegibility` on headings only | It forces kerning and ligatures, and is reported to slow long pages on phones (reported) | All engines |

```css
:root {
  accent-color: var(--sn-accent);                   /* native checkboxes, radios, ranges, progress */
  caret-color: var(--sn-accent);
  scrollbar-color: var(--sn-label-4) transparent;   /* thumb, then track */
}
::selection { background: color-mix(in oklch, var(--sn-accent) 28%, transparent); }
:target { scroll-margin-block-start: var(--sn-space-20); }
select { background-color: var(--sn-bg-3); color: var(--sn-label); }
@media print {
  :root { color-scheme: light; }
  @page { margin: 18mm; }
  body { background: none; font-size: 11pt; }
  nav, .sn-screen-only { display: none; }
  a[href^='http']::after { content: ' (' attr(href) ')'; font-size: 0.9em; }
  h2, h3 { break-after: avoid; }
  figure, table, pre { break-inside: avoid; }
}
```

## 11. What cheapens

These are not in the tells in SKILL.md or in [originality.md](originality.md), section 10.

| What | Why it cheapens | Instead |
| --- | --- | --- |
| Shadows falling in different directions | The parts look pasted from different pictures | One light, one x-to-y ratio |
| Black shadow or grey text on a coloured surface | A grey smudge; washed-out words | Shadow ink and text in the surface's hue |
| Shadow as the only separation in the dark appearance | It cannot be seen, so surfaces merge | A lighter surface and a light edge |
| One opaque grey border reused on every background | It is right on one of them | A translucent separator |
| A gradient with a grey middle, a band or a clipped edge | It reads as a rendering fault | Section 4 |
| Grain that is visible, moving or repeated on every card | Texture as garnish, paid for every frame | One static layer at 3 to 6% |
| Faked small caps, bold or italic | Thin or smeared letterforms | `font-synthesis: none` and the real cut |
| Weight that changes on hover or selection (Freiberg) | The label changes width and its neighbours move | Colour, underline or a fill |
| Mixed icon families, or photographs of mixed ratio and treatment | It reads as two products, or as stock | One family; one treatment |
| Default selection blue, a light scrollbar on a dark page | Nobody looked | Section 10 |
| 24 px of travel, or bounce, on a menu or dialog | Motion performing for itself | Section 8 |

## 12. The premium pass

Ten minutes on a finished screen, one minute a step, in both appearances.

1. **Count.** Hues, type sizes, weights, radii and elevation levels against section 1. Remove the extras.
2. **Light.** Every shadow falls the same way, has a contact and an ambient layer, and is tinted wherever the surface is.
3. **Edges.** Zoom to 400%. Nested corners are concentric, rings and borders are translucent, fills carry a top highlight, and dark surfaces rise by lightness.
4. **Gradients.** Look for a grey middle, a clipped edge, a line where a fade ends, and bands on the dimmest display to hand.
5. **Type.** Display tracking is tight, headings are balanced, digits that change are tabular, quotation marks are curly, nothing is faked.
6. **Images and icons.** One ratio and one treatment per set, an inner edge on every image, one icon family at one weight.
7. **Motion.** Slow animation to 10% in the developer tools. Travel is short, nothing bounces unprompted, exits are quicker, and one thing moves at a time ([aesthetics.md](aesthetics.md), section 10).
8. **Details.** Select text, press Tab, scroll, switch appearance, open print preview.
9. **States.** Empty, loading and error exist, in the same type and spacing as the full state.
10. **Subtract and report.** Remove one more thing, run `node scripts/audit.mjs`, and say what still needs a human eye: grain strength, shadow weight, banding on real displays.

**Sources.** Ahlin, "Smoother and sharper shadows with layered box-shadows" (2019) · Carbon Design System, motion · Comeau, "Designing beautiful shadows in CSS" (2021) and "Make beautiful gradients" (2022) · Freiberg, "Web Interface Guidelines" · Kowalski, "7 practical animation tips" · Krehel, "Details that make interfaces feel better" · Larsen, "Easing linear gradients", CSS-Tricks (2017) · Linear, "How we redesigned the Linear UI, part II" (2024) · Material Design 1, "Duration and easing" · MDN, `text-wrap-style` and `-webkit-font-smoothing` · Vercel, "Web Interface Guidelines" · Wathan & Schoger, *Refactoring UI*.

## 13. Checks

- [ ] Per view: one accent, at most four type sizes, two weights, three radii and two elevation levels
- [ ] Every shadow has the same direction and at least two layers; none is animated directly
- [ ] On any tinted or coloured surface, the shadow ink, ring and text carry that surface's hue
- [ ] Raised surfaces have a translucent ring or border, and filled ones a one-pixel top highlight
- [ ] In the dark appearance, raised surfaces are lighter than the page and no separation depends on a shadow
- [ ] Every gradient names its interpolation space inside `@supports`, with both ends inside sRGB
- [ ] Every fade to transparent has about ten eased stops or more; no band is visible on a dim display
- [ ] Grain, if present, is static, one layer, at 6% or less, and off under `prefers-contrast: more`
- [ ] Display type is tracked tight and balanced; changing digits are tabular; no small caps, bold or italic is synthesised
- [ ] Images in a set share a ratio and a treatment and carry an inner edge; icons share a family and a stroke weight
- [ ] System-initiated motion travels 8 px or less with no bounce; larger surfaces take longer than small ones
- [ ] Selection, caret, scrollbar and native controls match the palette in both appearances
- [ ] A print preview is legible, and empty, loading and error states are designed
- [ ] White on every solid fill measures 4.5:1 or better in both appearances
