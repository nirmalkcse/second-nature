# Colour

*How to choose, build and check a palette, from the physiology up.*

[typography-color.md](typography-color.md) covers semantic naming, the single accent and the light/dark table. This file is the theory and the method behind them, and `assets/color.js` with `scripts/palette.mjs` is the working implementation.

**Goes further:** [aesthetics](aesthetics.md) (colour preference and harmony evidence) · [dataviz](dataviz.md) (colour for data) · [accessibility](accessibility.md) (contrast rules exactly) · [systems](systems.md) (colour as tokens across platforms) · [media/print-production](media/print-production.md) (colour on paper: ink, profiles, proofs) · [foundations/meaning](foundations/meaning.md) (what colours mean, with the evidence) · [principles/colour-light](principles/colour-light.md) (more colour and light effects, graded) · [canon/visual-media-brand](canon/visual-media-brand.md) (colour research, verified).

## Contents

1. The short version
2. Why the traditional colour wheel is the wrong tool
3. Lightness first
4. Building a palette, step by step
5. The twelve-step scale
6. Harmony: choosing a second hue
7. Contrast, measured two ways
8. Effects the eye adds
9. Dark is a second design
10. Colour that excludes nobody
11. What colour means
12. CSS you can rely on
13. Checks

## 1. The short version

1. Work in **OKLCH**. Choose lightness first, hue second, chroma last.
2. One **neutral** scale, faintly tinted toward the brand hue. It does about 90% of the surface.
3. One **accent**. It means "you can act here" and nothing else.
4. Three **status** hues (success, warning, danger) at the same lightness as the accent, used only when the status is present.
5. Twelve steps per hue, each with a job. Components pick a step by its job.
6. Check every text pair with numbers. `node scripts/palette.mjs "#yourcolour"` builds and checks all of it.

## 2. Why the traditional colour wheel is the wrong tool

The red–yellow–blue wheel taught in most introductions describes mixing paint. Screens add light (red, green, blue), and the eye is neither: it compares three cone signals as light against dark, red against green, and blue against yellow.

HSL, the model most tools still expose, is a geometric rearrangement of screen values. Its "lightness" is not what the eye sees: yellow and blue at the same HSL lightness differ enormously in brightness. A palette built by rotating HSL hue has steps that look uneven and text that passes contrast in one hue and fails in the next.

**OKLCH** (Ottosson 2020) fixes this. `L` is perceived lightness, `C` is chroma (colourfulness), `H` is hue. Two colours with the same `L` look equally light whatever their hue, so contrast becomes predictable: fix the lightness and any hue can be swapped in.

Two facts to keep in mind:

- **Chroma has a ceiling that depends on hue and lightness.** Yellow is only vivid when light; blue only when dark. Asking for more chroma than the display can show clips the colour and shifts its hue. `fit()` in `color.js` reduces chroma until the colour is displayable, keeping lightness and hue.
- **Wide-gamut displays show more.** Display P3 reaches noticeably higher chroma than sRGB. Write the sRGB value, then a richer one inside `@media (color-gamut: p3)`.

## 3. Lightness first

Fine detail is seen through lightness alone (see [psychology.md](psychology.md), "The eye"). So:

- **Design in grey first.** If the hierarchy does not work in greyscale, colour will not rescue it.
- **Text, icons and edges are separated by lightness.** Hue differences without a lightness difference cannot hold an edge.
- **Hue is for areas and for meaning:** a filled button, a status, a selected row.
- **Emphasis is a lightness step.** Primary, secondary and tertiary text are three lightness levels of one hue, not three hues.

## 4. Building a palette, step by step

1. **Start from the subject.** The colour comes from the product, its material, its place, its audience: not from a category habit (blue for software, green for health, purple for AI).
2. **Pick the accent in OKLCH.** A lightness of 0.5–0.65 lets it carry a white label; chroma 0.12–0.22 is rich without glowing. Check it is displayable.
3. **Tint the neutrals.** Greys with chroma 0.005–0.02 toward the accent's hue. A pure grey beside a colour looks faintly like its opposite (simultaneous contrast); a tinted grey looks neutral and makes the whole surface cohere.
4. **Avoid pure black and pure white** for large surfaces and long text. Near-white (L ≈ 0.98–0.99) and near-black (L ≈ 0.15–0.2) leave room for something lighter or darker, and reduce glare.
5. **Add status hues at matching lightness** (red ≈ 25°, amber ≈ 75°, green ≈ 150° in OKLCH), so none is louder than the accent.
6. **Derive, do not invent.** Hover, pressed, subtle and border colours are steps on the same scale or `color-mix()` of two tokens.
7. **Build dark separately** (section 9).
8. **Check the pairs** (section 7).
9. **Count.** A product surface that uses more than one accent, three status hues and one neutral family has too many colours. Illustration and charts are the place for more.

**Proportion.** The interior designer's 60–30–10 (dominant, secondary, accent) has no research behind it, but it is a fair description of interfaces that feel calm: mostly neutral surface, some secondary tone, and an accent kept under about a tenth of the view. When the accent passes that, it stops signalling.

## 5. The twelve-step scale

One scale per hue, each step with a fixed job (the model is Radix Colors; Material's tonal palettes and Tailwind's 50–950 follow the same idea).

| Step | Job |
| --- | --- |
| 1 | Page background |
| 2 | Subtle background: stripes, sidebars, code blocks |
| 3 | Control background at rest |
| 4 | Control background, hovered |
| 5 | Control background, pressed or selected |
| 6 | Subtle borders and separators |
| 7 | Border of a control |
| 8 | Strong border, focus ring |
| 9 | Solid fill: the colour itself |
| 10 | Solid fill, hovered |
| 11 | Coloured text, readable on steps 1–2 |
| 12 | High-contrast text |

- Step 11 reaches 4.5:1 on step 2 and step 12 reaches 7:1, in both appearances. `scale()` adjusts them until they do.
- Because every hue shares the same lightness at each step, a component styled with "step 3 background, step 11 text" works in any colour.
- Light yellows, limes and sky blues are the exception: their solid step is light, takes a dark label, and needs a border to stand out from a light page.

## 6. Harmony: choosing a second hue

Compute hue angles in OKLCH, where equal angles are closer to equal perceived differences. Treat the schemes as a vocabulary, not as rules of harmony (grade C): measured preference for colour pairs rises with similarity of hue, while complements are judged the least harmonious even when liked as figure on ground (Schloss & Palmer 2011). See [aesthetics.md](aesthetics.md) and the colour harmony entry in [principles/composing.md](principles/composing.md).

| Scheme | Hues | Suits |
| --- | --- | --- |
| Monochrome | One, plus neutrals | Most product interfaces. The default |
| Analogous | Neighbours within about 30° | Calm brand surfaces, gradients that do not turn muddy |
| Complementary | Opposite | One accent against its opposite, used sparingly. At equal lightness the pair vibrates: separate them in lightness |
| Split-complementary | One, plus the two beside its opposite | An accent with two quieter supports; easier to balance than a straight complement |
| Triadic, tetradic | Three or four evenly spaced | Illustration and chart categories. Rarely chrome |

Why great interfaces are nearly monochrome: hue is needed for meaning (error, success, selection, links). Every extra brand hue weakens those signals and multiplies the contrast pairs that must be checked. An accent pops out only while it is rare (the Von Restorff effect).

For chart categories, choose hues that also differ in lightness, so the series survive greyscale and colour-vision deficiency.

## 7. Contrast, measured two ways

**WCAG 2** is the conformance standard. Ratio = (L₁ + 0.05) ÷ (L₂ + 0.05), from 1 to 21.

| Content | Minimum |
| --- | --- |
| Body text | 4.5 : 1 (7 : 1 for the stricter level) |
| Large text: 24 px, or 18.66 px bold, and up | 3 : 1 |
| Interface parts and meaningful graphics | 3 : 1 against their surroundings |

Its known blind spots: it ignores which of the two is the text, overstates contrast between dark colours (so dark-mode greys can pass and still read poorly), and misjudges mid-tones (on a saturated blue or orange button, black often "passes" where white reads better).

**APCA** is a newer perceptual measure that accounts for polarity. It reports `Lc` from about −108 to 106. Working guide: 90 preferred and 75 minimum for body text, 60 for large text, 45 for headlines and interface parts, 30 for anything that must be noticed, 15 for the faintest divider. It is not part of WCAG 2, and WCAG 3 is still a draft.

**Use both:** conform to WCAG 2, and use APCA to catch the pairs that pass and still read badly. When they disagree about a button label, change the fill's lightness until the label you want passes both. `node scripts/palette.mjs --check <text> <background>` reports both.

Also: contrast needs rise as type gets smaller and thinner. A hairline font at 13 px needs far more than its ratio suggests.

## 8. Effects the eye adds

| Effect | What happens | What to do |
| --- | --- | --- |
| Simultaneous contrast | A colour shifts away from its surroundings: the same grey looks lighter on dark, and tinted on a coloured ground | Judge every token in place, never on a white artboard |
| Helmholtz–Kohlrausch | Saturated colours look brighter than their measured lightness, most for blue and magenta | A saturated chip is visually heavier than its `L` says: reduce it slightly |
| Bezold–Brücke, Abney | Hue appears to shift as brightness changes or white is added | Tune each step of a scale by eye after generating it |
| Chromatic adaptation | The eye normalises to the surrounding white | Night modes and warm displays shift everything; tinted neutrals still read as neutral |
| Purkinje shift | When the whole scene is dim (night driving, a dark cabin, a sign at night), reds darken and blue-greens brighten | Where the surroundings are dark, do not rely on red for brightness; a dark theme in a lit room does not trigger it |
| Halation | Bright text on pure black blooms, worse with astigmatism | Off-white on near-black for long reading |
| Chromostereopsis | Saturated red and blue appear at different depths and shimmer | Never place them against each other |
| Vibration | Two saturated hues of equal lightness flicker at their boundary | Separate them in lightness, or put a neutral between |

## 9. Dark is a second design

- **Elevation gets lighter**, because shadows barely show on dark. A raised surface is a lighter step with a thin light edge.
- **Lower the chroma and raise the lightness of accents.** A saturated colour on a dark ground appears to glow.
- **Narrow the range.** Text at L ≈ 0.93 on a background at L ≈ 0.17 is comfortable; pure white on pure black is harsh and smears on OLED when scrolled.
- **Keep the solid accent step recognisably the same colour** in both appearances; change what surrounds it.
- **Re-check every pair.** Passing in light says nothing about dark.
- **Images and illustrations** need a dark variant or a slight dim; a white-backed image in a dark interface is a flashbulb.

## 10. Colour that excludes nobody

- About 8% of men and 0.4% of women of European descent have a colour-vision deficiency (Birch 2012), mostly reduced red–green discrimination. Rates are lower in other populations.
- Pairs that collapse: red/green, green/brown, green/orange, blue/purple, pink/grey. With a protan deficiency red also looks dark, so red on black disappears.
- **Never colour alone** (WCAG 1.4.1). Add an icon, a label, a shape, a pattern, an underline or a position.
- **Separate states by lightness** as well as hue: success and danger at different lightness survive any deficiency.
- Check with the vision emulation in browser developer tools, Sim Daltonism or Color Oracle.
- Honour `prefers-contrast: more` (firmer text and visible edges) and `forced-colors: active` (use system colour keywords such as `CanvasText` and `ButtonFace`; do not fight it).

## 11. What colour means

Stated honestly: less than the folklore claims.

- **Reasonably supported:** saturation and brightness drive arousal and pleasantness more than hue does (Valdez & Mehrabian 1994). Red draws attention and reads as warning in many contexts (Elliot & Maier). Blue is the most widely preferred hue across cultures (Palmer & Schloss 2010). A distinct colour gets noticed.
- **Folklore:** fixed colour-to-emotion tables; "blue builds trust"; "red buttons convert better" (those tests measure contrast with the page, not redness).
- **Cultural variation is real.** White is for mourning in parts of East Asia. Red means a rising price on Chinese stock tickers and a falling one on Western ones. Check the conventions of the people the product is for.

The reliable meanings are the ones a product teaches: this colour is interactive, this one is an error. Teach few, and never break them.

## 12. CSS you can rely on

| Feature | Use | Status (late 2026) |
| --- | --- | --- |
| `oklch()` | Every colour value | Widely available |
| `color-mix(in oklch, a 20%, b)` | Derived tints, hovers, translucent variants | Widely available |
| `light-dark(a, b)` with `color-scheme: light dark` | One declaration for both appearances | Widely available |
| `oklch(from var(--accent) calc(l - 0.06) c h)` | Derive a darker or lighter step from a token | Available in all engines since 2024 |
| `@property` with `syntax: '<color>'` | Animate a colour custom property or a gradient | Available since 2024 |
| `@media (color-gamut: p3)` | Richer accents on capable displays | Widely available |
| `prefers-contrast`, `forced-colors` | Accessibility modes | Widely available |
| `contrast-color()` | Black or white label for any fill | New in 2026: use behind a fallback, and note it only returns black or white |

```css
:root {
  color-scheme: light dark;
  --accent: light-dark(oklch(55.6% 0.207 18.5), oklch(60% 0.19 18.5));
  --accent-hover: oklch(from var(--accent) calc(l - 0.035) c h);
  --accent-soft: color-mix(in oklch, var(--accent) 14%, transparent);
  --page: light-dark(oklch(99.2% 0.004 18.5), oklch(17.8% 0.011 18.5));
}
@media (color-gamut: p3) { :root { --accent: light-dark(oklch(55.6% 0.24 18.5), oklch(62% 0.21 18.5)); } }
```

## 13. Checks

- [ ] The hierarchy works in greyscale
- [ ] One accent; it appears only on things that act or are selected
- [ ] Neutrals are tinted; no large pure black or pure white
- [ ] Every text pair meets 4.5:1 (3:1 if large) in both appearances; interface edges meet 3:1
- [ ] Nothing is communicated by colour alone
- [ ] Dark was designed, not inverted: lighter elevation, quieter accents
- [ ] Status colours share a lightness and appear only with a status
- [ ] No saturated pair of equal lightness touching; no red against blue
- [ ] Derived colours come from tokens with `color-mix()` or relative colour, not new hex values
- [ ] Checked under a colour-vision simulation and with increased contrast
