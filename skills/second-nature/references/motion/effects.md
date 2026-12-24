# Picture effects

*What an effect on a photograph or a video says, how to make it behave like a lens, a film or a sheet of paper, and what it costs.*

The effects named in capitals are in `assets/lens.js`; `demo/slides.html` is made with them. Light, tone curves and drawn objects are in [light.md](light.md). Cuts and shots are in [film.md](film.md). Frame budgets are in [smoothness.md](smoothness.md). What everybody else does is in [typical.md](typical.md).

Grades: **A** several good sources agree. **B** one good source. **C** taught by the craft. **D** opinion. Also (convention), (estimate), (suggestion), (tested) here.

## Contents

1. Decide what it says
2. Which effect for which purpose
3. When the browser already has it
4. Changes from one picture to the next
5. Effects on one picture
6. What a real lens and real film do, in numbers
7. Putting two pictures together
8. A made object in a photograph
9. Colour from file to screen
10. Noise, distance and feedback
11. Your own shader in `lens.js`
12. What it costs
13. What looks cheap, and why
14. Access and restraint
15. Sources
16. Checks

## 1. Decide what it says

An effect is a sentence about the picture. If you cannot say the sentence, leave the picture alone.

1. **Name a real thing** that does this: a lens, a tray of developer, a page, a lamp. A real thing has a speed, a weight and an end. "Distortion" has none.
2. **Let the picture decide where it happens.** Its dark parts, its edges, its near things. An effect that would look the same on any picture belongs to none.
3. **One per page**, used where the meaning turns. Six different changes in one gallery are a list of plug-ins (D).
4. **End on the plain picture.** People came to look at it. At rest nothing covers it and nothing runs.

## 2. Which effect for which purpose

| You want to say | Use | Not |
| --- | --- | --- |
| Meanwhile, somewhere else, quickly | WHIP | For calm or grief |
| The same place, later | DISSOLVE by tone, or a plain cross-fade | LIQUID |
| This was remembered | FOCUS, DEVELOP | Sepia over everything |
| This is a document | CURL, SCAN, RELIEF | Any glow |
| The roll of film ends or begins | BURN | More than once |
| It was cold; a window; a wait | FROST | Hot or busy subjects |
| Look closely, it bears it | LOUPE | Pictures under twice their shown size |
| You could walk in | DEPTH, under 2° | Faces close up |
| It was made by hand | RELIEF with one moving lamp | Flat graphics |
| It was printed, cheaply, with joy | PRINT | Small faces, product colour |
| Several pictures from different hands must agree | DUOTONE or LUT | A tint laid on top |
| Hot, far away | HAZE on the lowest third | Over text |
| Below the surface | WATER | As decoration behind a form |
| Somebody is showing you this | PROJECTOR | With added scratches |
| It moves fast | SMEAR by its own speed | A fixed blur |
| Nothing: it is a list of products | No effect, a cut | All of the above |

## 3. When the browser already has it

Try these first. They need no context, no upload and no fallback code. Support is from our notes of December 2026.

| Need | Enough | Limits |
| --- | --- | --- |
| Cross-fade, wipe, a picture growing into place | View transitions | Same document: Chrome 111, Safari 18, Firefox 144. Rendering stops while the new state is made; then the old one is a still and the new one is live |
| Wipe with a soft or torn edge | `mask-image` with a gradient or a picture, move `mask-position` | Repaints. Fine once, poor in a loop |
| Hard shapes: iris, blinds | `clip-path` on the upper picture | No soft edge |
| Grey, warm, brighter | `filter: grayscale() sepia() brightness()` | Works on display values, not on light |
| Two inks | `feColorMatrix` then `feComponentTransfer` in an SVG filter | Set `color-interpolation-filters` on purpose: the default is linearRGB |
| Small displacement | `feTurbulence` with `feDisplacementMap` | Drawn by the processor in some browsers. Keep it under about 400 px square and still (estimate) |
| Frosted panel over content | `backdrop-filter: blur(12px)` | Text on it still needs its own contrast |
| Refraction of what lies behind | `backdrop-filter: url(#f)` | Chromium only; open bugs in Safari and Firefox. Give the others a plain blur |
| Real HTML inside a shader | HTML in canvas | Chrome 157 and later, no other engine. Keep the normal page as the default |

Go to WebGL when the effect must read the picture (its tones, its depth), when blur follows speed, or when light must be mixed as light.

## 4. Changes from one picture to the next

All are driven by one number from 0 to 1. So a finger can hold them, turn them round, and let go with speed. All need WebGL2; without it `lens.js` fades for 240 ms, and with reduced motion it cuts. Costs are texture reads for each pixel, counted from the shaders.

**WHIP.** *Feels:* thrown across to something urgent. *From:* the whip pan, two shots joined inside the blur. *How:* both pictures lie side by side; the camera passes over them; each pixel averages along the distance covered while the shutter is open. *Values:* about 0.55 s, 0.3% past and back (tested). Go the way the story goes. *Cost:* 36 reads while fast, 1 when slow. *Not:* between things that people compare. *Mistake:* the same blur from start to end. It must be sharp when it stands still.

**FOCUS.** *Feels:* thinking of something else, then arriving. *From:* a focus pull with a cut hidden in the middle. *How:* blur up to 34 px as an even disc, cut at the widest point, back; the frame grows by 2.5% since most lenses breathe. *Values:* 0.95 s. *Cost:* 32 to 64 reads. *Not:* where text must be read during it. *Mistake:* a Gaussian. Lights must open into discs with an edge.

**DEVELOP.** *Feels:* waiting for it to appear. *From:* a print in the tray. *How:* the shadows arrive first, unevenly, and the edges last. Density grows, not opacity: `paper × e^(-density × k)`. *Values:* 1.7 s. *Cost:* 2 reads and one noise. *Not:* for a tenth picture in a row. *Mistake:* a white cover that fades.

**DISSOLVE.** *Feels:* one light going down while another comes up. *From:* two stage dimmers. *How:* each tone has its own moment, dark first or light first, with a soft range of 0.25. *Cost:* 2 reads. *Not:* between pictures of the same subject from slightly different places. They look like a mistake.

**LIQUID.** *Feels:* one picture running out of the other. *From:* ink in water, which follows the wet parts. *How:* the blurred tones of both pictures are the ground; the slope of the tones is the direction of flow. *Cost:* about 12 reads. *Not:* faces. *Mistake:* a noise picture from a tutorial as the map. That is the effect everybody has seen.

**FROST.** *Feels:* cold, shut in, then a thaw. *From:* ice on single glazing. *How:* it grows from the frame inwards; the crystals bend and blur what is behind; it melts to the next picture. *Values:* 1.7 s. *Cost:* the most here, 32 to 64 reads and 45 noise values. *Not:* on a page of many pictures.

**BURN.** *Feels:* the end of the roll. *From:* daylight let into the camera back. *How:* exposure rises by stops from one side; red goes last, so the edge is orange; the cut sits under the brightest moment. *Rule:* one rise, one fall. Never flicker: WCAG 2.2, 2.3.1 allows no more than three flashes in a second. *Cost:* 2 reads and a noise.

**CURL.** *Feels:* a thing you hold. *From:* a sheet rolled over a cylinder. *How:* for a point at distance `d` from the line where the paper leaves the table, the front shows what lies `r × asin(d/r)` further on, and the back what lies `r × (π - asin(d/r))` further on. The back is paper with a faint trace of the print. Shade by the angle and put a shadow on the page below. *Cost:* 3 reads. *Not:* for anything that was never paper.

**BLINDS, IRIS, SHUTTER.** *Feels:* a mechanism; exact, a little formal. *From:* slats, the leaves of a lens, the two curtains of a camera. *How:* an edge 8 to 26 px soft, because a real one is never in focus. The iris opens as a polygon and becomes rounder. *Cost:* 2 reads. *Not:* mixed with each other.

**SCAN.** *Feels:* being recorded. *From:* a flatbed scanner. *How:* a narrow lamp passes; it lights what it is over; the new picture is behind it and wobbles only just after the lamp. *Values:* 1.5 s at an even speed. `to()` uses a spring, which rushes; for an even lamp drive `scrub()` yourself. *Cost:* 1 read. *Not:* as a "technology" sign on an ordinary page.

## 5. Effects on one picture

**LOUPE.** Real enlargement needs real pixels: a glass of 3 times on a picture shown at 800 px wants a file 2400 px wide. Bend the image only in the outer third, and part the colours only at the rim. On touch, put the glass above the finger. Arrow keys move it, plus and minus change it, Escape removes it. *Cost:* 4 reads. *Fallback:* the picture, linked to its large version.

**DEPTH.** A photograph and a grey map where white is near. *How:* march along the line of sight through the map until it hits. Where a near thing has moved aside there is a hole. Fill it from the far side, never by stretching the near edge. *Values:* 1.8% of the width at most, the middle depth held still. More shows the holes. *Cost:* up to 36 reads. *Not:* hair, fences, glass. *Fallback:* the still.

**RELIEF.** One lamp, moved by the visitor, across paint, a coin or cloth. Conservators call this raking light: a lamp 5° to 10° above the surface shows what front light hides (B, Canadian Conservation Institute; wider angles not confirmed). *How:* height map to slope to brightness. *Cost:* 5 reads. *Not:* a height map made from the photograph's own brightness. Dark paint is not deep paint.

**PRINT.** Four inks at 15°, 75°, 0° and 45° (convention: the strong ones 30° apart, yellow where it shows least). Multiply inks on paper, never add. Move three of the plates by about 1 px. *Values:* cells 4 to 6 px. *Cost:* 4 reads. *Not:* animated; the dots crawl. For one ink use the halftone in `craft.js`.

**DUOTONE.** Map tone between two inks by density, `e^(mix(log a, log b, t))`. It keeps the middle rich; a straight mix goes grey. Check that skin still looks alive.

**LUT.** See section 9. **GRAIN**, **PROJECTOR** and **SMEAR** are in section 6.

**HAZE.** Hot air bends light most near the ground. Shift by 2 to 3 px at the bottom, nothing at half height. Upward speed near a slow walk. *Cost:* 1 read and ten noise values. *Not:* over words.

**WATER.** Slopes of moving noise shift the picture by up to 7 px and catch some sky. The shallower the water, the smaller the shift. Offer pause: it does not end by itself.

## 6. What a real lens and real film do, in numbers

Use these to stay believable. Then halve what you had in mind.

| Thing | What happens | Start with |
| --- | --- | --- |
| **Depth of field** | One stop makes the opening 0.71 times as wide, two stops half. Blur follows it. Depth of field grows in step with the f-number (B, Nasse 2010) | Two stops down: half the blur |
| **Sharp enough** | The usual limit is a blur of 0.03 mm on a 36 × 24 mm frame, close to the diagonal divided by 1500 (B, Nasse 2010) | 1 px in a picture 1250 px wide |
| **Blur shape** | A disc in the middle. Towards the corners the barrel cuts it to a lens shape, less so when stopped down (B, Nasse 2010) | Disc; squeeze by up to 40% at corners |
| **Dark corners** | Light falls with the fourth power of the cosine of the angle: at 20° off the axis 78% is left, at 30° 56%. The barrel adds more when wide open | 15 to 25% at the corners |
| **Colour at edges** | Red and blue are slightly different sizes, so fringes grow from nothing in the middle and lie along the radius | Under 1 px at the corner of a 1500 px picture |
| **Bloom** | Light scattered in the lens or eye. Several blurs of different width added: one narrow, one very wide and weak. Unreal uses five, from 1/2 size for the narrow to 1/32 for the widest (B, Unreal documentation) | 2 to 5% of the light, no threshold |
| **Halation** | Very bright light passes through the film, comes back from its base and reaches the red layer first. So the halo is red to orange and only round lights that are far too bright | 3 to 6% of what is above white, 0.5% of the width |
| **Shutter** | 180° at 24 frames is 1/48 s (convention). A thing at 1000 px a second leaves 21 px. 90° looks nervous, 360° smooth like video | `smearLength(speed)` |
| **Grain** | Changes in density, so it scales with the light. None in clear film, most in the darker middle. Colour film has clouds of dye, partly independent in three layers | 1 to 1.5 px; barely seen at arm's length |
| **Gate weave** | Jumps up and down, slower drift sideways. SMPTE's practical limit for 35 mm: jump 0.12% and weave 0.20% of the picture height on large screens, 0.30% on small ones (B, RP 105) | 0.7 to 1.8 px in a picture 600 px high; use the lower half |
| **Dispersion** | Blue bends more than red. In common optical glass (N-BK7: n 1.522 for blue-green, 1.514 for red) the difference is under 1% | Hardly ever visible. Leave it out unless there is a prism |
| **Projected picture** | One lamp: brighter in the middle, warm, edges of the gate slightly soft. Dirt goes out of focus together with the picture | PROJECTOR |

**Order matters.** Scene light, then motion blur and depth blur, then bloom and halation, then dark corners, then the tone curve, then grain, then rounding to 8 bits with dither. Blur after the tone curve and lights turn into grey stains.

**Motion blur** in games takes the speed of each pixel from the present and the last camera, and averages along it. With only the camera's movement, moving things are missed; they need their own speed (B, GPU Gems 3, chapter 27). On a page you usually know the speed: it is the spring's.

## 7. Putting two pictures together

1. **Premultiply.** Store colour times alpha. Then a filtered edge is right. Without it an edge that fades to clear mixes in whatever colour the clear part had, and you get a dark or white line (A). The formula becomes `front + back × (1 - alpha)`.
2. **In light, not in display values.** Half black and half white is 188 on screen, not 128 (tested). Blurs, fades, mipmaps and soft edges are all sums, so all of them go dark and dirty in display values (A, GPU Gems 3, chapter 24). CSS opacity works in display values. So do gradients between ordinary sRGB colours, unless you write `in srgb-linear`.
3. **Edges.** Shrink a matte by half a pixel and soften it by as much as the photograph is soft. A sharp cut-out in a soft picture is the first thing people see.
4. **Hair and mist** need partial alpha and clean colour. Take the colour from inside, not from the old background.
5. **Light wrap.** A bright background creeps round an edge. Blur the background by 1 to 2% of the width, show it only inside the matte's rim, at 10 to 20% (C, Brinkmann).
6. **Match blacks first**, then whites, then colour in the middle. Air lifts black: the farther a thing, the lighter and bluer its darkest tone (C).
7. **Match focus and grain last.** Grain goes over everything together.

## 8. A made object in a photograph

Lens, height and light first: [light.md](light.md), section 12, has the steps. For an effect these are the ones that give it away, in the order people notice (suggestion):

1. No contact shadow, or one with an even edge. It is dark and thin at the touch and wide and pale further off.
2. Black that is blacker than any black in the photograph.
3. Sharper than the photograph at the same distance.
4. No colour from the surroundings on the lower half.
5. No grain, or grain that stands still while the picture's moves.

## 9. Colour from file to screen

- **Read as light.** In WebGL2 upload pictures as `SRGB8_ALPHA8`: the card turns them into light before it filters, so mipmaps are right too. Depth, height and normal maps are data. Upload them as `RGBA8`, or their values will be bent.
- **Write as sRGB** in the last line, with noise of one step of 1/255 before rounding. Triangular noise, from two random numbers, hides the steps evenly. Dark gradients need it most.
- **ACEScg** is a linear working space with wide primaries, made for rendering and compositing (B, ACES documentation). On the web it helps when a film team hands you frames. For sRGB pictures shown on sRGB screens, linear sRGB is enough.
- **A LUT** is a table from one colour to another. Ask which input it expects. Most `.cube` files for photographs expect display values; many from film expect a camera's log curve and look absurd on anything else.
- **Size:** 33 steps a side are the norm; 17 are enough for a gentle grade (convention). Check a grey ramp: steps or a colour cast show there first.
- **Between points** `lens.js` mixes eight neighbours. A strong grade can tint greys slightly; tetrahedral reading avoids it and costs more code.
- **The order:** exposure and white balance in light, then the table, then grain.

## 10. Noise, distance and feedback

**Noise.** One layer looks like clouds from a filter menu. Four or five layers, each twice as fine and half as strong, look natural; turn each layer so the grid does not show. **Domain warping** reads noise at a place already moved by noise, `f(p + k × g(p))`. It gives folds, marble, smoke (B, Quilez, "warp"). Use the slope of noise to push a picture, not its value: the push then has direction.

**Blue noise** has no clumps, so few samples look clean. Use it to shift the start of each blur. A cheap hash is a little rougher; `lens.js` uses one to stay without files.

**Distance fields.** A function that gives the distance to a shape's edge, negative inside. One value gives a clean edge at any size: `smoothstep(-w, w, d)` with `w` one pixel. Subtract a number to round it, take `abs(d) - w` for a ring (B, Quilez, "2D distance functions"). Good for masks, frames, soft shadows.

**Feedback.** Draw the last frame slightly darker, then the new one: trails. Work in half-float, or the trail stops at a grey ghost, since 8 bits cannot get below one step. Fade by time, `e^(-dt/τ)`, not by a fixed amount a frame, or fast screens fade faster.

**Edges of a push.** A displaced read may leave the picture. Clamp for small pushes, mirror for large ones, or enlarge the picture by twice the push.

## 11. Your own shader in `lens.js`

```js
import { shader, effect, change, prewarm } from './lens.js';

// a venetian shadow that slides over the picture: p is 0 to 1 from the top left, result is light
const SHADE = shader({
  name: 'shade',
  values: { angle: 0.35, soft: 0.2, by: 0 },
  still: (v) => v.by === 0,           // the plain picture is shown then
  glsl: `vec4 effect(vec2 p){
    vec4 c = A(p);
    float s = sin((p.y + p.x * angle) * 60. + uT);
    c.rgb *= mix(1., .35, by * smoothstep(-soft, soft, s));
    return c;
  }`,
});
const shade = effect(document.querySelector('.room img'), SHADE);
shade.set({ by: 1 });
```

- You have `A(p)` and `B(p)`, `discA(p, px)` for blur, `luma`, `tone`, `noise`, `fbm`, `uSize`, `uP`, `uV`, `uT`, `uDir`, `uMap`.
- For a change, return A at `uP` 0 and B at 1, exactly, or the end will jump.
- Speed `uV` is progress a second. Multiply by the shutter time for blur.
- `prewarm([SHADE], images)` before the first use. Compiling can take 20 to 300 ms (estimate), and the browser waits if you draw at once.

## 12. What it costs

- **Reads for each pixel** are the unit. A full window at 1440 × 900 and ratio 2 has 5.2 million pixels. At 36 reads that is 187 million a frame. A desktop card does it; a cheap phone does not.
- **Mipmaps.** Blur with 32 reads at a coarser level instead of 200 at the full one. They cost a third more memory and also stop small pictures from glittering.
- **Half size for soft things.** A blur of 20 px drawn at half size cannot be told apart, and costs a quarter.
- **One context.** Browsers drop the oldest after about 16, on phones fewer. Share one and copy the result to each place.
- **Uploads** stop the page: about 1 ms for each million pixels on a desktop, more on a phone (estimate). Decode first, then upload between interactions.
- **Memory.** 4 bytes a pixel and a third for mipmaps: a 2400 × 1600 picture is 20 MB on the card whatever the file weighed. Free what is not near.
- **Let quality give way, then come back.** Fewer pixels while it moves, all of them for the last frame.

## 13. What looks cheap, and why

| Seen | Why it looks cheap | Instead |
| --- | --- | --- |
| Red and blue split on hover | No lens does it in the middle of a picture | Nothing, or 1 px at corners |
| Picture wobbles under the pointer | Paper and glass do not | DEPTH, or move the lamp |
| The same cloud map in every change | It ignores the picture | Use the picture's tones |
| Strong grain that boils over white | Film is clear there | Grain by tone, still at rest |
| Scratches, countdown, added jumps | A costume of age | One hair, a small weave |
| Glow round everything | Blur added after the tone curve | Little, in light, before it |
| Dark corners at 60% | A telescope | 15 to 25% |
| Edges stretch into streaks | Clamped reads far outside | Enlarge the picture first |
| Constant slow drift | Never lets the eye rest | One move, then stop |

## 14. Access and restraint

- The picture is an `<img>` with a real `alt`. The canvas over it is `aria-hidden`.
- Everything a pointer can do, keys can do. A held change has buttons as well.
- **Reduced motion:** cut. Keep what informs (the glass, the grade) and drop travel, zoom and blur in and out.
- Anything that moves for more than 5 s beside other content needs a way to pause (WCAG 2.2, 2.2.2).
- No more than three flashes in a second, and none that fill the window.
- Do not alter documentary or product pictures so that they claim something else. A grade can.

## 15. Sources

- Nasse, "Depth of Field and Bokeh", Carl Zeiss Camera Lens Division, March 2010 (read in part).
- SMPTE RP 105:2003, method for measuring image jump and weave, section 3 and table A.1 (read).
- *GPU Gems 3*, 2007: chapter 24, Gritz and d'Eon, "The Importance of Being Linear"; chapter 27, Rosado, "Motion Blur as a Post-Processing Effect", https://developer.nvidia.com/gpugems/gpugems3/ (read).
- Unreal Engine documentation, "Bloom", https://dev.epicgames.com/documentation/en-us/unreal-engine/bloom-in-unreal-engine (read).
- ACES documentation, "ACEScg", https://docs.acescentral.com/encodings/acescg/ (read).
- Quilez, "Domain warping", "Premultiplied alpha", "2D distance functions", https://iquilezles.org/articles/ (read).
- MDN, "WebGL best practices" (read). Khronos, `KHR_parallel_shader_compile` (through MDN).
- Newson, Faraj, Galerne, Delon, "Realistic Film Grain Rendering", IPOL 7, 2017 (summary only).
- *American Cinematographer*, "Kodak Enhances Vision3", on the layer against halation (summary only).
- Brinkmann, *The Art and Science of Digital Compositing*, 2nd edition, 2008; Akenine-Möller and others, *Real-Time Rendering*, 4th edition, 2018; Gonzalez Vivo and Lowe, *The Book of Shaders* (not read for this file).
- W3C, WCAG 2.2, 2.2.2 and 2.3.1.

## 16. Checks

- [ ] I can say in one sentence what the effect tells people about this picture.
- [ ] It would look different on another picture.
- [ ] At rest the real picture is shown, sharp, and nothing runs.
- [ ] Stopped half way, reversed, and pressed twice quickly, it never jumps.
- [ ] Held still half way, a moving effect is sharp.
- [ ] Blur, fades and edges are mixed as light. A white light stays white when it blurs.
- [ ] No dark or white line round cut-outs.
- [ ] Dark gradients were checked for steps on a phone.
- [ ] Greys are still grey after the table.
- [ ] Without WebGL2 and with reduced motion the page loses nothing it needs.
- [ ] Keys reach everything. The glass has a name and can be put away.
- [ ] Nothing flashes more than three times in a second.
- [ ] I tried half the strength, and kept it if nobody missed the rest.
