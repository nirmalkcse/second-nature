# Light and materials

*How to make a drawn object look as if it was photographed: what surfaces do with light, where to put the lamps, what the lens adds, and how to get the result onto a page at little cost.*

Choosing a library is in [stacks.md](stacks.md). Movement is in [animation.md](animation.md). Shadows and layers in ordinary interfaces are in [../materials-depth.md](../materials-depth.md). The tracer this file uses is `assets/trace.js`; the page made with it is `demo/sill.html`.

## Contents

1. What makes a picture read as real
2. What a surface does with light
3. Forty materials in numbers
4. Where to put the lamps
5. Light from an environment, and shadows
6. Which kind of rendering, when
7. Noise and how to remove it
8. The lens: depth of field
9. The shutter: motion blur
10. Exposure and tone
11. Colour and banding
12. A drawn object in a photograph
13. A scene in `trace.js`
14. At build time only
15. Sources
16. Checks

## 1. What makes a picture read as real

In this order (suggestion, from making the demo):

1. **Contact.** The object darkens the table where it touches it. Without that it floats.
2. **One clear light.** A viewer can point to where it comes from. Everything agrees with it.
3. **Reflections of something.** A gloss with nothing to reflect looks like plastic. Give it a window.
4. **Broken edges.** No real edge is sharp. A 0.5 to 1 mm radius catches a line of light.
5. **Uneven surfaces.** Glaze pools, tiles are not level, pears have specks. Vary height more than colour.
6. **A lens.** Some blur behind, a little glare, corners slightly darker.
7. **Right size.** Blur, softness of shadow and depth of colour all give the scale away. Work in metres.

## 2. What a surface does with light

**Energy.** A surface never sends back more than it gets. Base colour stays under about 0.9; white paint is near 0.8. Snow is 0.85. If you need more light, add light.

**Fresnel.** Every surface becomes a mirror at a graze. Seen straight on, clear and painted things reflect 2 to 5 per cent. For index of refraction `n`, that is `F0 = ((n - 1) / (n + 1))²`: water 0.02, glass 0.04 (tested). Reflections of non-metals are not tinted.

**Roughness.** Small facets spread the reflection. Most tools take a roughness from 0 to 1 and square it to get the width `α` (Burley 2012, section 5; Filament does the same). So 0.5 is a quarter as wide as 1, not half. Real things are rarely 0 or uniform: vary it by 0.05 to 0.15 with wear and touch.

The GGX curve has a bright centre and a long soft tail. It fits ground glass better than the older Beckmann curve; on three other samples the two did about as well (Walter and others 2007, section 6). Simple versions lose light between facets, so rough metal comes out too dark (PBRT 4, section 9.6).

**Metal.** No colour from below: all of it is in the reflection. Base colour is F0, 0.5 to 1. There is no half metal. Rust, dust and paint are non-metals on top, with a hard mask.

**Coat.** A clear layer with its own, sharper gloss: glaze, lacquer, car paint, wet stone. Index 1.5, F0 0.04 (Burley 2012; Filament). Wet is a coat plus a darker base.

**Sheen.** Cloth is brighter at its edges, because fibres stand up. Burley adds `sheen × (1 - cos θ)⁵`. Without it velvet looks like clay.

**Anisotropy.** Brushed metal, hair and records stretch the highlight across the grain. Burley 2012: `aspect = √(1 - 0.9 × anisotropic)`, then `αx = α / aspect`, `αy = α × aspect`. `trace.js` has none; fake it with fine bumps in one direction.

**Below the surface.** Skin, wax, milk, marble, fruit and eggshell let light in and out again some way off. Shadows gain a warm soft edge and thin parts glow. Depth is about 1 to 2 mm for fruit and shell in the demo (suggestion). Too much looks like soap.

**Through it.** Glass and water bend light by their index, reflect by Fresnel, and take colour with distance: `left = tint ^ (distance / per)`. A clear tumbler is green only at its edge. Model the wall and the water as separate solids; a hollow drawn as a solid lens looks wrong at once.

**Splitting colours.** Dispersion belongs to diamonds, prisms and cut crystal. On ordinary glass leave it at 0. Colour fringes on everything are one of the marks of the usual look: see [typical.md](typical.md).

## 3. Forty materials in numbers

Colours are linear, 0 to 1, not hex (a grey card is 0.18). Colours and indices: physicallybased.info. Metals marked * were worked out for this file from the measured `n` and `k` of refractiveindex.info (Johnson and Christy 1972 and 1974, McPeak 2015, Querry 1985) (tested). Roughness, and an index of 1.4 or 1.5 for something you cannot see through, are starting points to judge by eye (suggestion).

| Material | Base colour, or F0 for metal | Index | Roughness | Also |
|---|---|---|---|---|
| Gold * | 1.00 .73 .36 | metal | .1 to .3 | |
| Silver * | .99 .98 .98 | metal | .05 to .2 | tarnish: a warm mask |
| Copper * | .91 .62 .52 | metal | .15 to .4 | |
| Brass * | .90 .78 .42 | metal | .15 to .4 | |
| Aluminium * | .91 .92 .92 | metal | .25 to .5 | blasted .5 |
| Iron * | .53 .51 .49 | metal | .4 to .7 | rust on top |
| Nickel * | .69 .64 .56 | metal | .1 to .3 | |
| Titanium * | .62 .58 .54 | metal | .3 to .5 | |
| Chromium | .65 .69 .70 | metal | .02 to .1 | |
| Stainless steel | .67 .64 .60 | metal | .2 to .4 | brushed |
| Platinum | .77 .73 .68 | metal | .1 to .3 | |
| Zinc | .81 .84 .87 | metal | .4 to .6 | |
| Rust | .18 .06 .02 | 1.5 | .9 | |
| Window glass | clear | 1.52 | 0 | tint .87 .95 .95 for 10 mm, from Rubin 1985 (tested); low-iron glass is nearer 1 |
| Etched glass | clear | 1.51 | .74 | α .55 measured (Walter 2007) |
| Anti-glare glass | clear | 1.51 | .16 | α .027 measured (Walter 2007) |
| Water | clear | 1.333 | 0 | |
| Ice | clear | 1.31 | .05 to .3 | cracks, bubbles |
| Cooking oil | clear | 1.47 | 0 | yellow with depth |
| Diamond | clear | 2.417 | 0 | dispersion about .04 (estimate) |
| Sapphire | clear | 1.768 | 0 | |
| Quartz | clear | 1.54 | 0 | |
| Amber | .83 .29 .04 | 1.5 | .1 | as tint |
| Porcelain | .75 .75 .72 | 1.5 | coat .05 | shallow scatter |
| Terracotta | .56 .21 .11 | 1.5 | .85 | |
| Brick | .26 .10 .06 | 1.5 | .9 | |
| Concrete | .51 .51 .51 | 1.5 | .85 | |
| Asphalt | .04 .04 .04 | 1.6 | .9 | |
| Sand | .44 .39 .23 | 1.5 | .95 | |
| Marble | .83 .79 .75 | 1.5 | .1 to .4 | scatter |
| Snow | .85 .85 .85 | 1.31 | .9 | scatter |
| Charcoal | .02 .02 .02 | 1.5 | .9 | |
| Tyre rubber | .023 .023 .023 | 1.5 | .7 | |
| Paper | .79 .83 .88 | 1.5 | .9 | blue: brighteners |
| Cardboard | .35 .21 .11 | 1.5 | .9 | |
| Grass | .11 .13 .04 | 1.4 | .6 | light comes through |
| Milk | .82 .81 .68 | 1.348 | 0 | scatter |
| Chocolate | .16 .09 .06 | 1.5 | .3 | |
| Coffee | .45 .13 .03 | 1.34 | 0 | as tint |
| Lemon | .62 .37 .05 | 1.4 | .4 | coat, pores |
| Orange | .62 .21 .01 | 1.4 | .4 | coat, pores |
| Carrot | .71 .17 .03 | 1.4 | .5 | |
| Bone | .79 .79 .66 | 1.5 | .5 | scatter |
| Pearl | .80 .75 .70 | 1.68 | .15 | |
| Skin | by person | 1.4 | .4 to .5 | F0 .028 (Filament); scatter |

Do not take skin from a table. Photograph the person, or work from a wide range of real people, dark skin included. Dark skin shows more of the gloss, so its light needs more care, not more power.

## 4. Where to put the lamps

**The rule that explains most of it.** Matt things show how much light falls on them. Shiny things show the lamp itself. For a shiny thing, ask what lies in the mirror direction and put something worth seeing there. Hunter, Biver and Fuqua call the places a camera can see mirrored in a surface its family of angles.

**Size.** A lamp is soft when it looks big from the object. Twice as far is half as wide and a quarter as bright.

**Ratios** compare the key side with the shadow side. 2:1 is open and friendly, 4:1 has shape, 8:1 is dramatic (convention). One stop is a factor of 2.

Angles are measured round the object from the camera: 0° in front, 90° to the side, 180° behind. All set-ups are (convention) with (suggestion) for the numbers.

| Subject | Key | Second | Ratio | What to look for |
|---|---|---|---|---|
| Product, matt | Large box, 45° side, 45° up, as wide as the subject is far | White card opposite | 3:1 | Shape turns from light to dark once |
| Product, glossy | Long strip at 100° to 120°, so its reflection runs down one edge | Second strip, thinner, other side | 4:1 | Clean lines with soft ends |
| Clear glass, dark edges | Bright panel behind, only as big as the frame; nothing in front | Black cards just out of frame | none | Outline drawn in black |
| Clear glass, bright edges | Black behind, large light behind that, reaching past it on all sides | None | none | Outline drawn in light |
| Metal, flat | Large white panel in the mirror direction | Black card for one dark line | 2:1 | Panel must fill the surface |
| Metal, round | White tent with one dark strip | None | 2:1 | Dark strip gives the roundness |
| Food | Window from 120° to 150°, low, 20° to 40° up | White card in front | 3:1 | Shine on wet parts, light through leaves |
| Fabric | Hard light at 80° to 90°, 10° to 20° up | Weak fill | 5:1 | Weave casts shadows |
| Face | Box 45° side, 30° up, one arm away | Card or weak box near the lens | 2:1 to 4:1 | Catchlight in both eyes |
| Night | Small warm source at 130°, high | Blue sky at one tenth or less | 8:1 or more | Most of the picture is dark, black in few places |

The demo's window sits behind and to one side, near 135°. That is why a glass, a pear and an egg all work in it: it rims the glass, gives the pear a dark front to shine against, and lets light into the shell.

**Real light to copy** (Filament): sun and sky 120,000 lux at 10 in the morning, sky alone 20,000. A full moon gives 0.05 to 0.2, at most about 0.3 (Kyba and others 2017; Filament says 1). The sun is 0.53° wide, so its shadows blur by 1 cm for each metre. Near the horizon it is orange because its light crossed more air:

```js
// What the air leaves of the sun at a height in degrees: [red, green, blue], 1 above the air. Tested in the demo.
function sunColour(height, haze = 0.08) {
  const z = 90 - height, mass = 1 / (Math.cos((Math.min(z, 90.5) * Math.PI) / 180) + 0.50572 * Math.max(96.07995 - z, 0.1) ** -1.6364);
  return [0.61, 0.55, 0.465].map((um) => Math.exp(-mass * (0.008735 * um ** -4.08 + haze * um ** -1.3)));
}
```

## 5. Light from an environment, and shadows

**Image-based light** lights a scene with a panorama. It gives metal something to reflect in one step.

- Use one made for the job: two or three soft panels on dark grey beat a photograph of a car park. The panels are visible in every reflection.
- It must be high range. An 8-bit panorama gives grey, dead light.
- Turn it until the brightest part agrees with your shadow light. When they disagree people notice, though they cannot say why.
- It gives no contact shadows by itself. Add them.

**Shadows**

| Kind | Feels | Cost | Fallback |
|---|---|---|---|
| Contact: dark, 1 to 5 mm wide, right under the edge | The thing has weight | A blurred picture or a small screen-space pass | A baked texture |
| Soft from a big lamp: sharp at the touch, softer with distance | Real studio | 16 to 32 samples (estimate), or baked | One blurred plane |
| Hard from the sun, blurred 1 cm a metre | Outdoors, time of day | One shadow map | Baked |
| Coloured: light passed through glass or bounced off a wall | Belonging | Traced or baked | A tinted gradient |

One even blur at every distance is the usual mistake. Do not use a black shadow: take the colour of the light that still reaches it.

## 6. Which kind of rendering, when

| Way | What people get | Cost for a visitor | Choose it when |
|---|---|---|---|
| Traced once, shown as a picture | The best light there is | 25 to 90 KB, no script | The view does not change. First choice |
| Traced once, shown as a film or frames | The same, moving along one path | 0.3 to 3 MB | One camera path, or scrubbed by scroll |
| Baked light on real geometry | Free camera, still light | Geometry plus textures, cheap to draw | Rooms, products that turn |
| Raster with an environment and shadow maps | Everything can move | Moderate | Configurators, games, characters |
| Raster plus a few traced rays, denoised | Better reflections and shadows | High; the WebGPU standard has no access to ray hardware yet, only an open proposal (December 2026) | Seldom on the web |
| Traced live, refined at rest | Light itself is what the visitor changes | One fragment shader, 10 to 20 s of graphics work after each change | Changing light is the point, the scene is small, a still sits under it |

Say no to live tracing for a background, for anything that never rests, and for scenes with more than about 30 parts. A picture is better there.

## 7. Noise and how to remove it

Each pixel is an average of random light paths. Noise falls with the square root: four times the paths, half the noise.

Better than more paths, in this order:

1. **Aim at the lamps.** Send one ray to a lamp at each hit, and weigh it against chance hits (multiple importance sampling; PBRT 4, section 2.2.3).
2. **Spread the samples.** Use a scrambled Sobol sequence, not plain random numbers (Burley 2020).
3. **Bigger lamps.** A tiny bright lamp seen in a rough surface makes sparks.
4. **Cap the sparks and say so.** `clamp: 6` lets one path add at most six times white after its first bounce. It loses a little real light. Caustics seen by chance are the first to go, so `trace.js` follows sunlight forwards instead.
5. **Denoise** what is left. For a final still, use a trained denoiser at build time with the colour and normal pictures as guides. Live, blur along edges only while the picture is young.

A denoiser at low counts makes wax: fine texture melts. Compare a crop at full size with a long render. Some even grain left in is pleasant; blotches are not.

## 8. The lens: depth of field

Blur on the sensor, as the width of a disc:

`c = (f² / N) × |d - s| / (d × (s - f))`

with focal length `f`, f-stop `N`, focus distance `s`, object distance `d`, all in mm. `circleOfConfusion()` gives it. Under 0.03 mm on a 36 mm frame it looks sharp (convention).

| Lens and stop | Focus at | Sharp from, to | A point 1 m behind blurs to |
|---|---|---|---|
| 50 mm f/1.8 | 0.6 m | 0.593 to 0.607 m | 4.4% of the width |
| 50 mm f/8 | 0.6 m | 0.570 to 0.633 m | 1.0% |
| 69 mm f/4 (the demo) | 0.95 m | 0.93 to 0.97 m | 1.9% |
| 85 mm f/2.8 | 1.5 m | 1.476 to 1.525 m | 2.0% |
| 100 mm f/11 | 0.4 m | 0.396 to 0.404 m | 6.0% |
| 35 mm f/8 | 3 m | 1.90 to 7.16 m | 0.04% |

(all tested)

- **How much.** Keep the whole subject sharp. Separate the background. 1 to 4 per cent of the width is a photograph; more says "miniature".
- **Too shallow makes things look tiny.** A car with an f/1.4 macro blur is a toy.
- **Blur is a disc, not a smudge.** Bright points become shapes with the sides of the iris. A Gaussian blur looks like fog.
- **Pulling focus** moves attention without a cut. 0.8 to 1.5 s, ease out, no bounce; it may be interrupted (suggestion). Reduced motion: change at once.
- **Do not** blur text or anything people must read or compare.

## 9. The shutter: motion blur

Film usually exposes for half of each frame: a 180° shutter, 1/48 s at 24 frames (convention). A thing crossing 1,000 px a second then smears over 21 px.

- At 24 or 30 frames, rendered film needs it. Without it movement strobes.
- At 60 frames and up, on a page, the eye does most of it. Add blur only to fast things, over about 25 px a frame (suggestion).
- Stop motion has none. Leave it out on purpose: see [stop-motion.md](stop-motion.md).
- In `trace.js` set `camera.shutter` in seconds and make the part move with `timed()`. Each path has its own moment, so the smear is real.
- Never blur a thing that is under a finger.

## 10. Exposure and tone

**Expose for the subject.** `EV = log2(luminance × 100 / 12.5)`. A factor of `0.18 / luminance` puts a brightness at middle grey. Night should still look like night: leave it one to two stops under. The demo opens by a factor of about 800 from noon to lamp light, as a camera would, and still ends darker.

**Why a curve.** Light in a scene has no top; a screen does. A tone curve rolls off the bright end. It also changes colours, because each channel is bent by itself: a bright saturated red loses its lead and turns pink or orange, blue turns cyan.

Four strong colours under plain white light, then at four times that light (tested; ACES is Narkowicz's fit, film is `trace.js`):

| Colour | ACES | Film | Neutral | ACES ×4 | Film ×4 | Neutral ×4 |
|---|---|---|---|---|---|---|
| `#e4002b` | `#e0001f` | `#ca0129` | `#e4002b` | `#fa0061` | `#fa3a6a` | `#fc858b` |
| `#0047bb` | `#0047ce` | `#0044b2` | `#0047bb` | `#00a5f5` | `#0d8bef` | `#6485fb` |
| `#ffcd00` | `#e8d700` | `#d4bc21` | `#f1c321` | `#fcf800` | `#f8f091` | `#fddd96` |
| `#00843d` | `#009f38` | `#008439` | `#00843d` | `#00e590` | `#27d17e` | `#17ee76` |

- **Neutral** (Khronos) for a shop or a brand. Made so that a base colour up to 0.8 comes out as itself in even white light. Only the brightest part is squeezed.
- **AgX** for scenes with strong coloured lamps. Bright colours lose colour smoothly and do not collapse into six (reported, from its own documentation). It is flatter: add contrast after.
- **ACES** looks like a film trailer. Khronos says it can leave products washed out, with bright yellow, green and cyan out of reach.
- **None** clips. Yellow and cyan patches with hard edges are the sign.

If a logo or a swatch must match, do not put it through a curve. Lay it over in HTML.

## 11. Colour and banding

- Do all light sums in linear values. Convert once, at the end. Textures of colour are sRGB; roughness, height and normals are plain data. A mixed-up pair looks washed out or too contrasty.
- Tag every picture. Without a profile, wide colours shift between screens.
- A smooth wall or a night sky shows steps in 8 bits. Add noise of one step before rounding (`trace.js` does). Keep it out of compression's way: AVIF at 10 bits holds gradients better than JPEG (convention).
- Check on a phone, in daylight, at half brightness. Dark scenes vanish.

## 12. A drawn object in a photograph

Match in this order. Each step is judged by covering the rest with a hand.

1. **Camera.** Same height, same focal length. Find the horizon in the photograph; the lens goes there.
2. **Direction of light.** Read it from a shadow in the picture. Sharp edge: small lamp.
3. **Colour of light.** Match a white thing in the light and one in shade. They differ.
4. **Contact and cast shadow** onto the photograph, multiplied, in the shade's own colour.
5. **Reflection of the place** in the object, even a blurred copy of the picture.
6. **Black and white points.** Nothing in the object is darker than the darkest thing in the photograph.
7. **Softness.** Blur the object slightly: renders are sharper than lenses. Same depth of field.
8. **Grain** of the same size and amount, last, over both.

## 13. A scene in `trace.js`

Metres, y up. Solids are values with methods. Every option is described in the types, `types/trace.d.ts`.

```js
import { tracer, box, cylinder, revolve, glaze, glass, metal } from './trace.js';

const cup = revolve([[0, 0], [.03, 0], [.038, .08], [.035, .08], [.027, .006], [0, .006]]);
const scene = {
  camera: { from: [.25, .22, .5], at: [0, .035, 0], focal: 70, fstop: 5.6, exposure: .5 },
  objects: [
    { name: 'table', shape: box(2, .1, 2).at(0, -.05, 0), material: glaze([.6, .58, .55], .4) },
    { name: 'cup', shape: cup, material: glaze([.05, .12, .3], .12, { bump: '.0002*noise(p*260.)' }) },
    { name: 'straw', shape: cylinder(.003, .13, .002).turn('z', 90).turn('y', 20).at(.09, .0032, .07), material: metal('silver', .15) },
  ],
  softboxes: [{ rect: [[-.9, .1, .3], [.35, 0, -.6], [0, .7, 0]], light: [9, 8.6, 8] }],
  sky: { zenith: [.25, .27, .3], horizon: [.3, .3, .3], ground: [.1, .1, .1] },
};
const picture = tracer(canvas, scene, { onfail: () => {}, onweak: () => {} }); // the still under the canvas stays
picture.ready.then(() => canvas.classList.add('up'), () => {});
```

- **Lamps** shine to the side that `cross(first edge, second edge)` points to. Dark? Swap the edges.
- **Shapes.** `union(b, .01)` blends over 1 cm. `cut` hollows. `revolve` turns an outline, bottom to top. Lower `safe` if a twisted or displaced thing tears.
- **Water in a glass.** Let the water overlap the wall by a fraction of a millimetre and give it `carve: ['tumbler']`. The glass comes first in the list.
- **Rest things on the table.** Use `distanceTo` to find the lowest point. A gap of 0.2 mm is right; sunk by 1 mm leaks light.
- **A room.** `window` lights it through an opening. Without it, most paths miss the sky and the picture is grainy.
- **Focused light.** List the flat patches in `caustics`. It falls nowhere else.
- **Speed.** Reuse one material object for things that share it. A new material adds compile time, which is the weak spot on Windows: 10 to 17 s for the demo's 15 parts on a busy machine (tested), in the background. So build the tracer when someone reaches for it, with the still already up.
- **Writing your own long shader?** Give it one output. With three, Chrome on Windows compiled it a second time at the first draw and the page froze for 8 to 12 s; with one it did not (tested).
- **Rest.** It stops at `samples` or `seconds` and then draws nothing. It also stops off screen and in a hidden tab.
- **Weak machines.** It measures itself. It first gives a smaller picture; if even the sketch is too slow it stops and calls `onweak`. Keep the still.
- **People.** Name the canvas. Put real buttons over things people can choose, placed with `project()`.

## 14. At build time only

Best for most pages: visitors get a picture and no shader.

1. Open a local page with the scene and run:

```js
const t = tracer(canvas, scene, { width: 1600, height: 1000, auto: false, budget: 30 });
await t.render({ samples: 600 });
const png = await t.still(); // a Blob: save it, or hand it to the script that opened the page
```

2. For a film, one frame at a time: `for (let i = 0; i < 96; i++) { await t.render({ time: i / 24, samples: 300 }); save(await t.still(), i); }` `/* untested */`
3. Compress: `ffmpeg -i still.png -c:v libaom-av1 -crf 30 -still-picture 1 -pix_fmt yuv420p10le still.avif`. Films: `ffmpeg -framerate 24 -i f%03d.png -vf "scale=out_color_matrix=bt709:out_range=tv,setparams=color_primaries=bt709:color_trc=bt709" -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart film.mp4` (both tested, ffmpeg 9). Without the `-vf` part the file has no colour tags, players guess, and reds can shift.
4. Use it as any picture, with width, height and a real description. Films need a poster, a pause and a still for reduced motion.

The demo's stills took about two minutes each at 1,600 by 1,000 and 600 samples, on a GTX 1660 shared with other work (tested).

## 15. Sources

- Pharr, Jakob, Humphreys, *Physically Based Rendering*, 4th edition, sections 2.2.3 and 9.6, https://pbr-book.org/4ed/ (9.6 read).
- Burley, "Physically Based Shading at Disney", 2012, section 5 and its later notes (read). Burley, "Extending the Disney BRDF to a BSDF", 2015, on scattering (not read for this file).
- Walter, Marschner, Li, Torrance, "Microfacet Models for Refraction through Rough Surfaces", 2007, figure 12 (read).
- Burley, "Practical Hash-based Owen Scrambling", JCGT 9(4), 2020.
- Ureña, Fajardo, King, "An Area-Preserving Parametrization for Spherical Rectangles", 2013.
- Akenine-Möller and others, *Real-Time Rendering*, 4th edition, 2018 (not read for this file).
- Filament, "Physically Based Rendering in Filament", https://google.github.io/filament/Filament.html (read).
- Khronos PBR Neutral, https://github.com/KhronosGroup/ToneMapping (read), and its announcement on khronos.org (read).
- AgX as configured for Blender, https://github.com/EaryChow/AgX (read).
- https://physicallybased.info (read) and https://refractiveindex.info (read; Rubin 1985 is its clear soda-lime glass). Kyba, Mohar, Posch, "How bright is moonlight?", *Astronomy & Geophysics* 58(1), 2017.
- Hunter, Biver, Fuqua, *Light: Science and Magic* (its publisher's extracts only).

## 16. Checks

- [ ] Someone can say where the light comes from, and every shadow agrees.
- [ ] Things touch the ground: a dark line where they meet it.
- [ ] Every glossy surface reflects something chosen.
- [ ] No base colour over 0.9, and metal is all metal or none.
- [ ] Lengths are in metres, and depth of field fits the size.
- [ ] The whole subject is sharp where people need to look.
- [ ] Brand colours were compared with their swatch after the tone curve.
- [ ] Gradients were checked for steps on a phone.
- [ ] A finished still is on the page before any script runs.
- [ ] Nothing is drawn at rest, off screen or in a hidden tab.
- [ ] Reduced motion gives the finished picture. Weak machines keep the still.
- [ ] If the view never changes, visitors get a picture and no shader.
