# Grading pictures

*The order of work for colour in photographs, film and video, for people who are not colourists, with each step in CSS or SVG, a photo editor and DaVinci Resolve.*

What to photograph and how to light it is in [../media/photography.md](../media/photography.md). Editing and export are in [../video.md](../video.md). Fill in `templates/color/grade-plan.md` before opening any tool: it asks for the decisions this page needs.

Marks: (convention) agreed practice, (reported) a secondary source, (estimate) a starting figure, (suggestion) this toolkit's own advice. Section 9 lists the sources.

## Contents

1. The order
2. Normalise, balance, match
3. Shape light first
4. Then rank the colours
5. The look: split tones, roll-off, fewer hues
6. Skin and texture
7. Making mixed photos belong together
8. Each step in each tool
9. Sources
10. Checks

## 1. The order

Each step assumes that the one before it is done. Most muddy grades are step 6 applied to a picture that never had step 1.

| Step | Question it answers | Stop when |
| --- | --- | --- |
| 1. Normalise | Is it exposed, with a real dark and a real light? | The histogram uses the range the scene had |
| 2. Balance | Is grey grey? | A known neutral has no tint |
| 3. Match | Do the shots sit together? | Side by side at thumbnail size, none jumps |
| 4. Light | Where should I look? | You look there with your eyes half shut |
| 5. Colour ranking | Which colour matters? | One colour is strongest, and it is the right one |
| 6. Look | How should it feel? | You notice when it is switched off, not when it is on |
| 7. Texture | What is it made of? | It is felt, not seen |
| 8. Delivery | Does it survive the target screen? | You have watched it there |

Professional training guides give the same spine: normalise and balance, match, fix parts of the frame, then the creative look (reported, Blackmagic Design's Colorist Guides). Putting light ahead of colour is a working colourist's advice (reported, KC ian).

**Keep the steps apart.** One layer, node or filter per step, named. You can then change the look without redoing the balance.

## 2. Normalise, balance, match

- **Set the levels.** Find the darkest thing that should be black and the brightest that should be white. A foggy scene has neither: leave it soft.
- **Middle grey is not half.** A card that reflects 18% of the light sits near 46% on an sRGB scale, about 118 of 255 (computed). Judge exposure around that value, not 128.
- **Find a neutral.** Road, concrete, a white shirt, the white of an eye. Remove the tint there. If two neutrals disagree, two lights were mixed: balance for the one on the subject.
- **Match brightness and contrast before colour.** Two shots with the same contrast and slightly different tints look closer than the reverse (convention).
- **Pick one reference frame** and match everything to it. Matching each shot to the last one drifts.

## 3. Shape light first

Do this in brightness only. Colour comes later.

1. **Subject up, surroundings down.** Lift the subject by a third of a stop and lower the rest by the same amount before trying anything stronger (suggestion).
2. **Follow the light that is there.** Darken the side that is already darker. A round vignette over a window looks like a mistake.
3. **Add contrast around a pivot.** The pivot is the tone that stays where it is. Put it at middle grey, or at the subject's own brightness, so that contrast does not make the subject lighter or darker.
4. **Change brightness, not every channel.** Contrast applied to red, green and blue together also makes colours stronger. Applied to brightness alone, it leaves them as they were.
5. **Check in black and white.** If the subject does not lead there, colour will not save it.

| Scene | Pivot | Contrast |
| --- | --- | --- |
| Bright, open, friendly | Below middle grey, so more of the picture gets lighter | Low |
| Ordinary daylight | Middle grey | Moderate |
| Night, tension | Above middle grey, so more of the picture gets darker | High, with blacks that keep some detail |

(suggestion)

## 4. Then rank the colours

- **Name the colour that matters.** One. A coat, a sign, the food, a face.
- **Quiet the ones that do not.** Take 20 to 50% of the saturation out of grass, sky, signs and clothes behind the subject (estimate). This does more than raising the subject.
- **Lift the one that does** by 5 to 15% (estimate). If it needs more, the others are still too loud.
- **Strong colour should cost light.** In film dyes, more colour also means darker. Digital saturation can make a colour glow instead. Lower the lightness a little as you raise the colour.
- **Less colour at both ends.** Let saturation fall away in the deepest shadows and the brightest highlights. Coloured noise in blacks and coloured whites both look electronic (convention).

## 5. The look: split tones, roll-off, fewer hues

- **Split warm and cool.** A little of one hue in the shadows, its rough opposite in the highlights. Cool shadows and warm highlights suit skin, which mostly sits in the middle and upper tones. The reverse suits sickness, neon and some nights.
- **Protect the middle.** If a grey object has turned, the split is too strong or its crossing point is in the wrong place.
- **Roll the highlights off.** Bend the top of the curve so that bright areas approach white gently and never quite reach it: a top value of 94 to 97% is a start (estimate). Hard clipping is one of the clearest signs of video.
- **Lift the blacks only on purpose.** A black at 3 to 5% reads as faded film. Used on everything, it reads as a filter.
- **Compress stray hues.** Push the yellow-greens and blue-greens toward one green, the oranges and reds toward one warm. Two or three hue families in a scene are easier to remember than seven (suggestion).
- **Plan it across the piece.** Lay one thumbnail per scene in a row, and decide where the strip turns warm, dark or empty of colour. Animation studios call this a colour script (reported).

## 6. Skin and texture

**Skin**

- Protect it: after every step, look at a face with the step on and off.
- On a vectorscope, evenly lit skin of every complexion tends to fall close to one line. Use it to find a mistake, not as a target. Coloured light and make-up move skin off it on purpose. Whether the line was drawn for skin at all is disputed.
- Correct with the broad tools first. Isolate skin only if they fail.
- Make people look like themselves. Do not lighten, and do not push every complexion to the same value.

**Texture comes last,** after any resizing, because scaling destroys it.

- **Grain:** heavier in close-ups and lighter in wide shots (reported, KC ian). A wide shot is full of fine detail that grain eats.
- Grain is most visible in the midtones. Keep it out of clean whites.
- **Halation** is a soft reddish glow around bright edges. **Bloom** is a wider glow around highlights. One of them, faintly.
- Video compression removes fine grain and may turn it into blocks. Look at the exported file, not the timeline.

## 7. Making mixed photos belong together

For a page, a deck or a brand set built from pictures by different hands. The shared curve, the faint gradient map and the shared shadow hue come from notes on a Satori Graphics video (reported). The strengths and the order are suggestions.

1. **Balance each one** on its own first. A filter over mixed white balance keeps the mix.
2. **One shared curve.** The same soft top and the same black level on every picture.
3. **One gradient map, faint.** It repaints brightness with your colours: the darkest tone becomes your dark, the lightest your pale. At 100% it is a duotone. At 12 to 25% it is a family resemblance.
4. **One shared hue in the shadows.** If the gradient map feels like too much, tint only the darkest third.
5. **Crop to the same head size and horizon.** Half of what looks like a colour problem is a framing problem.

```html
<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <!-- Gradient map at 20%. Table values run dark, middle, light, for red, green and blue. -->
  <filter id="family" color-interpolation-filters="sRGB">
    <feColorMatrix result="grey" values=".2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  0 0 0 1 0"/>
    <feComponentTransfer in="grey" result="map">
      <feFuncR type="table" tableValues=".07 .55 1"/>
      <feFuncG type="table" tableValues=".12 .48 .95"/>
      <feFuncB type="table" tableValues=".20 .44 .85"/>
    </feComponentTransfer>
    <feComposite in="map" in2="SourceGraphic" operator="arithmetic" k2=".20" k3=".80"/>
  </filter>
</svg>
<style>.set img { filter: url(#family); }</style>
```

`k2` is the strength, and `k2` and `k3` must add to 1. To use a palette, divide each colour's red, green and blue by 255: ink for the first value, main or support for the middle, ground for the last. If the middle is much lighter or darker than mid grey, the pictures will change exposure.

**When not to.** Product colours people buy by, food, artworks, evidence, medical pictures and news. There, stop after step 2.

## 8. Each step in each tool

| Step | CSS or SVG | Photo editor | DaVinci Resolve |
| --- | --- | --- | --- |
| Normalise | `brightness()`; better, fix the file | Exposure, whites, blacks | Lift, gamma, gain, or the HDR wheels, after setting colour management |
| Balance | SVG `feColorMatrix`, one scale per channel | White balance picker on a neutral | Offset wheel, or temperature and tint, with the parade scope |
| Match | Not practical | Copy settings from one reference, then exposure per picture | Gallery still and split screen, or shot match as a first pass |
| Light | A radial gradient over the picture with `mix-blend-mode: multiply` | Masks: subject, sky, radial | A window with a soft edge |
| Contrast on brightness only | The luminosity stack below | Curves layer in Luminosity blend mode | Luma curve with the channels unlinked, or HDR palette contrast (reported) |
| Rank colours | Whole picture only: `saturate()` | Colour mixer by hue, or a masked saturation layer | Hue vs saturation curve, or ColorSlice |
| Strong colour darker | Not available as one control | Lower luminance in the colour mixer as saturation rises | ColorSlice Density, Subtractive Saturation |
| Split tones | SVG `feComponentTransfer`, one table per channel | Colour grading wheels; Balance moves the crossing, Blending the overlap | Log wheels, or Split Tone in the Film Look Creator, with its own pivot |
| Roll-off | The last table value below 1 | Point curve, top point lowered | Custom curve, soft clip |
| Fewer hues | Gradient map, faint | Hue sliders of neighbours moved together | Hue vs hue curve, colour warper |
| Texture | `feTurbulence` over the picture | Grain | Film Grain, Halation; the Film Look Creator joins them (Studio version) |

**Contrast without extra colour, in CSS.** Plain `contrast()` works on each channel and turns oranges and greens harsh. This keeps them:

```html
<div class="grade"><img src="scene.jpg" alt="…"><img src="scene.jpg" alt="" aria-hidden="true"></div>
<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <!-- slope s, pivot p: intercept = p × (1 − s). Here s 1.25 and p .46, middle grey. -->
  <filter id="pivot" color-interpolation-filters="sRGB"><feComponentTransfer>
    <feFuncR type="linear" slope="1.25" intercept="-.115"/><feFuncG type="linear" slope="1.25" intercept="-.115"/><feFuncB type="linear" slope="1.25" intercept="-.115"/>
  </feComponentTransfer></filter>
</svg>
<style>
  .grade { display: grid; isolation: isolate; }
  .grade > * { grid-area: 1 / 1; inline-size: 100%; }
  .grade > * + * { filter: url(#pivot); mix-blend-mode: luminosity; }
</style>
```

**Softer top, slightly open blacks, and a warm to cool split, in one table:**

```html
<filter id="look" color-interpolation-filters="sRGB">
  <feColorMatrix type="saturate" values=".85"/>
  <feComponentTransfer>
    <feFuncR type="table" tableValues=".03 .22 .48 .75 .96"/>
    <feFuncG type="table" tableValues=".035 .23 .48 .74 .95"/>
    <feFuncB type="table" tableValues=".05 .25 .48 .72 .91"/>
  </feComponentTransfer>
</filter>
```

The three middle values are equal, so mid grey stays grey.

- **Live filters are for deciding.** They run on every repaint. For a finished site, apply the look to the files and ship plain images (suggestion).
- **Put the picture's text above the filter,** never inside it, and check contrast on the filtered result.
- **Resolve's pivot number depends on the working colour space.** Forum users give 0.336 as middle grey in DaVinci Intermediate, and others quote 0.435 as a default (reported). Set it by looking at a grey card, not from a list.

**Delivery for video.** Standard range: Rec.709 colour, watched at gamma 2.4 and 100 nits in a dim room (reported, Netflix calibration targets). YouTube recommends BT.709 for standard range and assumes it if the tag is missing. QuickTime on a Mac may show the same file lighter (reported). Do not regrade for one player: tag correctly, then look on a phone, a laptop and a television.

## 9. Sources

- **Read in full or in part:** DaVinci Resolve 19 New Features Guide (ColorSlice, Film Look Creator); Frame.io, "Skin tones in DaVinci Resolve" (2020) and "How professional colorists look at image contrast" (2023); Adobe on Colour Grading in Lightroom (2020); YouTube Help 1722171; ACES 2 tone curve source code (18% grey at about a tenth of a 100-nit peak).
- **Excerpts only (reported):** Blackmagic Design's Colorist Guides; Netflix display calibration guidelines; Blackmagic forum on pivot values and Mac gamma; Mixing Light on the two contrast tools.
- **Practitioners' videos (reported, from notes; the videos were not re-checked for this page):** KC ian on grading order, light before colour, and grain by shot size; Satori Graphics on making photos look like one set.
- **Tested for this page:** the three filters above were drawn in Chrome over flat test scenes. Channel contrast made the colours harsher; the luminosity stack did not.

## 10. Checks

- [ ] A known grey is grey before any look is added
- [ ] In black and white, the subject still leads
- [ ] One colour is the strongest, and it is the one that matters
- [ ] Every face was compared with the look on and off
- [ ] The set was seen at thumbnail size, all at once
- [ ] The exported file was watched on the kind of screen the audience has
- [ ] Nothing people buy, eat or rely on by colour was shifted
