# Colour and light: what the eye does to colour

*Sixteen principles of colour appearance, light, colour signals and colour harmony, each with its origin, an evidence grade, the decision it supports on screen, in print, in space and on packs, and the way it gets misapplied.*

This volume sits between [seeing.md](seeing.md), which holds simultaneous contrast, isoluminance, irradiation and Mach bands, and [../color.md](../color.md), whose section 8 lists the effects in one table and whose other sections build palettes and measure contrast. Here each effect gets its source, its grade and its use; section 5 turns them into a lookup by viewing situation. Harmony judged by measurement is in [composing.md](composing.md#colour-harmony), colour meaning and culture in [../foundations/meaning.md](../foundations/meaning.md), and lighting a shoot in [../media/photography.md](../media/photography.md). Contrast formulas and palette construction are not repeated here.

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved.

## Contents

1. Colour in context
2. Brightness, colourfulness and hue
3. Light and surface
4. Signals and harmony
5. Where the effects meet: a lookup by situation
6. Checks

## 1. Colour in context

### Colour and lightness constancy

**In one line.** Vision reports the colour and lightness of a surface by discounting the light falling on it, so the same pixels can look like different colours under different implied lighting.
**Origin.** Katz 1911, *Die Erscheinungsweisen der Farben*; the retinex account in Land & McCann 1971, "Lightness and retinex theory", *Journal of the Optical Society of America* 61.
**Evidence.** A, with large individual differences when the lighting is ambiguous: in a survey of 1,401 people, one photograph of a dress was seen as blue and black or as white and gold according to each person's assumption about the light, and adding clear lighting cues flipped the reading (Lafer-Sousa, Hermann & Conway 2015, *Current Biology* 25).
**Use it to.** Keep brand and status colours on surfaces whose lighting is obvious: a solid chip on a neutral ground, not a tint on frosted glass over a photograph. Judge packaging, print and swatches under the light they will meet (a supermarket shelf, a phone at night, a warm restaurant).
**Misuse.** Promising that a status colour reads the same through translucent material, tinted overlays and dark mode; matching a printed brand colour to its screen version by numbers alone.
**See.** [Simultaneous contrast](seeing.md#simultaneous-contrast) · [../materials-depth.md](../materials-depth.md) section 6 · [../media/print-production.md](../media/print-production.md)

### Bezold spreading effect (assimilation)

**In one line.** Thin lines and small marks pull the colour of the area around them toward their own colour, the opposite of simultaneous contrast.
**Origin.** von Bezold 1874, *Die Farbenlehre im Hinblick auf Kunst und Kunstgewerbe*; studied by Helson 1963, "Studies of anomalous contrast and assimilation", *Journal of the Optical Society of America* 53.
**Evidence.** A for the effect, which is easy to demonstrate. B for any single mechanism. The textbook account that fine patterns assimilate and coarse ones contrast is attributed to Helson's work (paper not re-read, unverified).
**Use it to.** Judge a ground colour with its real pattern on it: a tinted card under hairline rules, small type or fine icons looks lighter or darker than its swatch. Adjust the ground in place; test textiles, maps and packaging at the final line weight.
**Misuse.** Picking a background from a flat swatch and then covering it with fine black type, which darkens it; a brand colour behind a dense white pattern that drifts pale.
**See.** [Simultaneous contrast](seeing.md#simultaneous-contrast) · [Isoluminance](seeing.md#isoluminance) · [../color.md](../color.md) section 8

### Itten's seven colour contrasts

**In one line.** Colours can contrast in seven distinct ways: hue, light–dark, cold–warm, complementary, simultaneous, saturation, and extension (relative area).
**Origin.** Itten 1961, *Kunst der Farbe* (*The Art of Color*).
**Evidence.** C. A teaching taxonomy, not a measured model. Of the seven, light–dark is the one vision depends on for edges and shape (see isoluminance).
**Use it to.** Name which contrast carries each job and use one per job: light–dark for legibility and hierarchy, hue or saturation for category, extension for the accent. Contrast of extension is why a single accent works: a small area of a strong colour against a large quiet field.
**Misuse.** Stacking several contrasts on one element to make it louder; relying on cold–warm or complementary contrast for text, where only a light–dark step guarantees an edge.
**See.** [Colour harmony](composing.md#colour-harmony) · [Isoluminance](seeing.md#isoluminance) · [../foundations/form.md](../foundations/form.md) section 8

## 2. Brightness, colourfulness and hue

### Helmholtz–Kohlrausch effect

**In one line.** Saturated colours look brighter than neutral greys of the same luminance.
**Origin.** Helmholtz 1867, *Handbuch der physiologischen Optik*; Kohlrausch 1923; reviewed by Donofrio 2011, *Journal of the Society for Information Display* 19.
**Evidence.** A. The gain depends on hue: at equal luminance, blues and reds gain more apparent brightness than greens and yellows. The WCAG contrast ratio ignores it, because it is computed from luminance alone, and CIECAM02 underestimates it.
**Use it to.** Expect a vivid blue, red or magenta to look lighter and heavier than its numbers say: lower its lightness to sit level with neutrals, and check text on saturated fills by eye as well as by ratio. In a chart, a saturated series draws the eye ahead of muted ones of equal lightness.
**Misuse.** Assuming equal `L` in OKLCH means equal brightness across hues at high chroma; "fixing" a heavy accent by shrinking it instead of lowering its lightness or chroma.
**See.** [Hunt effect](#hunt-effect) · [Irradiation](seeing.md#irradiation) · [../color.md](../color.md) section 7

### Hunt effect

**In one line.** The same colour looks more colourful in bright light and duller in dim light.
**Origin.** Hunt 1952, "Light and dark adaptation and the perception of color", *Journal of the Optical Society of America* 42.
**Evidence.** A. Hunt measured it across seven adapting levels with two observers; it has since been built into colour-appearance models (Fairchild, *Color Appearance Models*).
**Use it to.** Expect a palette to look dull on a phone dimmed at night and vivid outdoors or on a bright HDR display: check accents and chart colours at minimum and maximum brightness, and keep categories apart in lightness as well as chroma so they survive dimming.
**Misuse.** Approving colour only on a calibrated monitor at full brightness; raising chroma for dark viewing, where saturated colour on a dark ground glows instead ([../color.md](../color.md) section 9).
**See.** [Stevens effect](#stevens-effect) · [Purkinje shift](#purkinje-shift) · [../perception.md](../perception.md) section 6

### Stevens effect

**In one line.** Perceived lightness contrast grows with the light level: in bright light darks look darker and lights look lighter.
**Origin.** Stevens & Stevens 1963, "Brightness function: effects of adaptation", *Journal of the Optical Society of America* 53; named as a colour-appearance effect in Fairchild, *Color Appearance Models*.
**Evidence.** A. The brightness function changes systematically with the adapting luminance, most steeply for targets near the background level.
**Use it to.** Expect tonal range to flatten in dim viewing: mid-grey secondary text, subtle elevation steps and faint dividers that read in a bright office merge on a dimmed screen at night. Set those contrasts for the dimmest likely condition, not the brightest.
**Misuse.** Tuning subtle grey steps on a bright, high-contrast display and shipping them unchecked to dim and low-end screens.
**See.** [Hunt effect](#hunt-effect) · [Smallest effective difference](perceiving.md#smallest-effective-difference) · [../color.md](../color.md) section 9

### Abney and Bezold–Brücke hue shifts

**In one line.** Hue is not fixed by wavelength: adding white shifts it (Abney) and so does changing intensity (Bezold–Brücke), so a ramp of tints of "one hue" drifts.
**Origin.** Abney, *Proceedings of the Royal Society* (1909–10; exact paper not re-read); von Bezold 1873 and Brücke 1878.
**Evidence.** A for both shifts. Colour spaces differ in how well they predict hue: in Ottosson's tests CIELAB, CIELUV and HSV all shift blue toward purple when it is blended with white, while Oklab predicts hue better (Ottosson 2020, "A perceptual color space for image processing").
**Use it to.** Build tint and shade ramps in OKLCH (`assets/color.js`, `scripts/palette.mjs`) instead of HSL or by mixing with white, then tune each step by eye; watch blues, which drift toward purple as they lighten.
**Misuse.** Mixing with white in sRGB to make tints and shipping the result unchecked; locking the hue angle in HSL and believing the hue is therefore constant.
**See.** [Helmholtz–Kohlrausch effect](#helmholtzkohlrausch-effect) · [Colour harmony](composing.md#colour-harmony) · [../color.md](../color.md) section 5

### Purkinje shift

**In one line.** As light falls toward night levels, the eye's peak sensitivity moves from about 555 nm to about 507 nm, so reds darken and blue-greens brighten.
**Origin.** Purkinje 1825, *Beobachtungen und Versuche zur Physiologie der Sinne*; the peak values are textbook (Webvision, quoted in [../perception.md](../perception.md) section 3).
**Evidence.** A. It follows from the hand-over from cone to rod vision as light falls.
**Use it to.** Check colour for dark environments (car cabins, cinemas, night-time signs, menus in dim restaurants) at the real light level: red text and red status marks lose brightness first, so give them a lightness margin and a shape or word. Dim red light is used to protect night vision for the same reason, since rods barely respond to it (convention).
**Misuse.** Blaming it for every dark-theme problem. It needs the whole scene to be dim; a dark interface in a lit room is still seen with cones, where the Hunt and Stevens effects are the ones at work.
**See.** [Hunt effect](#hunt-effect) · [../color.md](../color.md) section 8 · [../media/environmental.md](../media/environmental.md) section 8

### Chromostereopsis

**In one line.** Saturated red and blue side by side seem to sit at different depths and can shimmer at their boundary.
**Origin.** Einthoven 1885 explained it by the eye's chromatic aberration; reviewed by Thompson, May & Stone 1993.
**Evidence.** A for the effect. Its direction varies between people (most see red in front, some see blue in front), and current accounts combine optical aberration with cortical factors.
**Use it to.** Keep saturated red text or thin lines off saturated blue and the reverse; separate the two with a lightness step or a neutral border, and in charts avoid adjacent thin red and blue lines on a dark ground.
**Misuse.** Using the depth as a "3D" trick for text people must read.
**See.** [Isoluminance](seeing.md#isoluminance) · [Depth cues](seeing.md#depth-cues) · [../dataviz.md](../dataviz.md)

## 3. Light and surface

### Inverse-square law of light

**In one line.** Light from a small source falls off with the square of distance: twice as far, a quarter of the light.
**Origin.** Kepler 1604, *Ad Vitellionem paralipomena*; standard physics.
**Evidence.** A. Exact for a point source; a large panel or window close to the subject falls off more slowly.
**Use it to.** Draw light the way it behaves so it reads as real: a glow or vignette that drops fast near its source and slowly further out, built as an eased radial gradient with extra stops rather than two linear ones. In photography, bring the light closer to darken the background without another lamp; for externally lit signs and displays, remember that doubling the throw quarters the light on the face.
**Misuse.** Flat two-stop glows that read as paint, not light; applying the square law to a large soft source at close range, where it overstates the fall-off.
**See.** [Light-from-above assumption](seeing.md#light-from-above-assumption) · [Mach bands and lateral inhibition](seeing.md#mach-bands-and-lateral-inhibition) · [../media/photography.md](../media/photography.md) section 1

### Kruithof curve

**In one line.** The claim that warm light is pleasing only at low illuminance and cool light only at high.
**Origin.** Kruithof 1941, "Tubular luminescence lamps for general illumination", *Philips Technical Review* 6.
**Evidence.** D as a rule. Kruithof reported no method, sample, conditions or results; a review of the credible later studies found no support for the curve, only that low illuminance is disliked, with no colour temperature favoured (Fotios 2017, *LEUKOS* 13).
**Use it to.** Set colour temperature in lighting, displays and renders by task and preference, and offer a choice; do not cite the curve to justify a warm night mode or a cool retail white.
**Misuse.** Quoting the curve as a law in lighting, retail-environment or display briefs.
**See.** [Hunt effect](#hunt-effect) · [../perception.md](../perception.md) section 6 · [../media/environmental.md](../media/environmental.md) section 8

### Zone System

**In one line.** Plan tones before exposing: decide which tone must hold detail and place it on a fixed scale of zones, one stop apart, from black to white.
**Origin.** Ansel Adams and Fred Archer, around 1940; set out in Adams 1948, *The Negative*.
**Evidence.** C. A craft method, usually with eleven zones (0 to X) and mid-grey at zone V. Its physical basis, one stop doubling or halving the light, is exact.
**Use it to.** Art-direct photographs that will carry text or sit in a dark interface by zones: keep the area under a headline within two or three adjacent zones so the text contrast holds, and fix the zone of the product's key tone for every shot in a set.
**Misuse.** Treating film-era zone numbers as exact for digital sensors and screens, whose usable range differs; compressing every image into a narrow band so none has any depth.
**See.** [Stevens effect](#stevens-effect) · [../media/photography.md](../media/photography.md) section 2 · [../imagery.md](../imagery.md)

### Gloss bias

**In one line.** People are drawn to glossy surfaces over matte ones, and the pull grows with thirst.
**Origin.** Meert, Pandelaere & Patrick 2014, "Taking a shine to it: how the preference for glossy stems from an innate need for water", *Journal of Consumer Psychology*.
**Evidence.** B. Six studies from one group, including young children; participants made thirsty with salty crackers rated glossy pictures higher. An independent replication with 100 adults found glossy prints rated only slightly, and not significantly, more attractive than matte ones (Silvia, Rodriguez, Cotter & Christensen 2021, *Behavioral Sciences* 11), and the water explanation is the authors' hypothesis.
**Use it to.** Know why gloss reads as fresh and new on packs, food and product renders, and use it where freshness is the message; treat matte as a deliberate choice for calm or serious products, not as a failure of finish.
**Misuse.** Gloss on surfaces people must read: specular glare hides text on glossy packs, menus and screens under shop or office light.
**See.** [Veblen effect and premium signalling](composing.md#veblen-effect-and-premium-signalling) · [../media/packaging.md](../media/packaging.md) · [../materials-depth.md](../materials-depth.md)

## 4. Signals and harmony

### Hazard colour coding (aposematism)

**In one line.** Strong contrasting warning colours, above all yellow with black and red with white, mean danger in animals and in human safety standards.
**Origin.** Poulton 1890, *The Colours of Animals*, named warning coloration; ISO 3864-1 sets the safety colours: red for prohibition and fire equipment, yellow with black for warning, blue for mandatory action, green for safe condition.
**Evidence.** A for warning coloration in animals. In people the meanings are learned and documented in standards, so they hold where those standards are in use.
**Use it to.** Reserve the safety colours, and yellow with black above all, for real hazards and destructive actions in products, signs and packs; keep the brand palette out of those roles, so red never means both "our brand" and "this deletes your data".
**Misuse.** A red or yellow-black brand spread across everyday buttons, which drains the warning; a warning carried by colour alone, which fails people with colour-vision deficiency (WCAG 2.2, SC 1.4.1).
**See.** [Threat-detection advantage](perceiving.md#threat-detection-advantage) · [../color.md](../color.md) section 10 · [../media/environmental.md](../media/environmental.md) section 8

### Red effect and colour priming

**In one line.** The claim that seeing red before a task lowers performance, and that red helps detail work while blue helps creative work.
**Origin.** Elliot et al. 2007, "Color and psychological functioning: the effect of red on performance attainment", *Journal of Experimental Psychology: General* 136; Mehta & Zhu 2009, "Blue or red? Exploring the effect of color on cognitive task performances", *Science* 323.
**Evidence.** D for design use. A direct replication of Mehta & Zhu with more than three times their sample found no colour effect (Steele 2014, *Psychonomic Bulletin & Review* 21), and a meta-analysis found no evidential value for red harming intellectual performance once publication bias was corrected (Gnambs 2020, *Psychonomic Bulletin & Review*).
**Use it to.** Use red for what it reliably does: draw attention, and signal error or warning where that meaning has been taught. Do not colour exam screens, forms or creative tools on the strength of priming claims.
**Misuse.** Citing the red effect in a brief; reading a red-button test win as a property of red, when it measured contrast with the page ([../color.md](../color.md) section 11).
**See.** [Hazard colour coding (aposematism)](#hazard-colour-coding-aposematism) · [../foundations/meaning.md](../foundations/meaning.md) · [../color.md](../color.md) section 11

### Order models of colour harmony

**In one line.** Colours are said to harmonise when the intervals between them in a colour space are unambiguous and orderly: the same, clearly different, or on a regular path.
**Origin.** Moon & Spencer 1944, three papers in the *Journal of the Optical Society of America* 34, with an "aesthetic measure" of order over complexity; Judd's principles of order, familiarity, similarity and unambiguity (Judd & Wyszecki, *Color in Business, Science and Industry*; exact wording not re-read).
**Evidence.** C. The models' predictions were not borne out in later tests, and early tests such as Granger 1955 asked an ambiguous question that mixed harmony with preference for a figure colour on a ground (Schloss & Palmer 2011). Measured data favour similar hues separated by lightness ([Colour harmony](composing.md#colour-harmony)).
**Use it to.** Keep the part that survives, unambiguity: make every colour interval either clearly the same or clearly different in lightness, chroma or hue, and lay a palette's steps on a regular path (equal OKLCH lightness steps). Then judge harmony by eye.
**Misuse.** Scoring palettes with an aesthetic-measure formula; two blues a few degrees apart defended as "analogous" when they read as a mismatch.
**See.** [Colour harmony](composing.md#colour-harmony) · [Levelling and sharpening](perceiving.md#levelling-and-sharpening-the-zone-of-ambiguity) · [Itten's seven colour contrasts](#ittens-seven-colour-contrasts)

## 5. Where the effects meet: a lookup by situation

Each situation brings several effects at once. Check the row before sign-off; the entries above give the reasons.

| Situation | Effects at work | What to do |
| --- | --- | --- |
| Dark theme on a phone dimmed at night | Hunt, Stevens, irradiation | Check accents, charts and secondary text at minimum brightness; separate categories by lightness; step text weight down |
| Outdoors, bright sun, or an HDR display | Hunt, Stevens, glare | Expect harsher contrast and louder accents; check that large saturated areas do not dominate |
| Fine type, rules or icons on a tinted ground | Bezold spreading, simultaneous contrast | Judge the ground with its final pattern on it, at final size |
| One vivid accent among neutrals | Helmholtz–Kohlrausch, contrast of extension | Lower its lightness or chroma until it sits level; keep its area small |
| A tint or shade ramp for one hue | Abney, Bezold–Brücke | Build in OKLCH, tune each step by eye, check blues for purple drift |
| Signs, vehicles, cinemas and menus in the dark | Purkinje, Hunt | Give reds a lightness margin and a shape or word; test at the real light level |
| Brand colour on glass, over photos, or in print | Constancy, simultaneous contrast | Use a solid chip on a neutral ground; check under the real light |
| Red next to blue | Chromostereopsis | Separate by lightness or a neutral border; never text on text |
| Danger and destructive states | Hazard coding, threat detection | Reserve the safety colours; add a shape and a word |
| Text over a photograph | Zone System, constancy | Keep the area under the text within two or three adjacent zones |
| A rendered glow, spotlight or vignette | Inverse-square law, Mach bands | Fall off fast near the source and slowly beyond, with eased stops |
| A brief that cites colour psychology | Red effect, Kruithof | Ask for the replication; design for attention and taught meaning instead |

## 6. Checks

- [ ] Accents, chart colours and secondary text were checked at minimum and maximum screen brightness
- [ ] Secondary text, dividers and elevation steps stay distinct in the dimmest likely viewing condition
- [ ] Every tinted background was judged with its final type, rules and icons on it
- [ ] Saturated fills were adjusted by eye to sit level with neutrals of the same lightness
- [ ] Tint and shade ramps were built in OKLCH and their blue steps checked for drift toward purple
- [ ] No saturated red text or thin line sits on saturated blue, or the reverse
- [ ] Reds used where the surroundings are dark have a lightness margin and a shape or word
- [ ] Safety colours appear only for hazards and destructive actions, and the brand palette does not share them
- [ ] Brand and status colours sit on solid, neutral grounds wherever they must be recognised exactly
- [ ] The area of a photograph under text stays within a narrow tonal band
- [ ] Rendered glows and vignettes fall off non-linearly, with no visible band at their edge
- [ ] Each colour interval in the palette is clearly the same or clearly different, with no near-misses
- [ ] Legibility and hierarchy are carried by light–dark contrast, with hue and saturation kept for category and accent
- [ ] No decision rests on the red effect, colour priming or the Kruithof curve
