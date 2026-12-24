# Stop motion, cut paper and rotoscoping

*How to make motion that looks handled: frame rates, holds, paper, clay, replacements, line boil and roto, on a real table or in code, and how to deliver it for web and film.*

The acting (timing, weight, overshoot, arcs) is in [animation.md](animation.md). This file is about time that comes in steps, and pictures that a hand has touched. Edits and titles are in [../media/motion-graphics.md](../media/motion-graphics.md), the video pipeline in [../video.md](../video.md), drawn style in [../media/illustration.md](../media/illustration.md). The code is `assets/choreo.js`. The demo is `demo/soup.html`: a 14 second cut-paper film with a switch between twos and ones.

## Contents

1. Is it the right medium?
2. Why it looks handmade
3. Ones, twos, threes
4. Mixing rates, and moving the camera
5. Holds and exposure
6. Cut paper
7. Clay and puppets
8. Replacement animation
9. Pixilation and objects
10. Drawing frame by frame, and line boil
11. Stop motion in code
12. Shooting it for real
13. Rotoscoping: what for, and what you may trace
14. Matte roto by hand
15. Assisted segmentation
16. Paint roto and traced drawing
17. Delivery: files and commands
18. Access, cost and fallback
19. Sources
20. Checks

## 1. Is it the right medium?

| Use it when | Leave it when |
| --- | --- |
| The product is made by hand, or is food, craft, toys, books, a home | The point is precision, speed or live data |
| The idea is abstract and an object can stand for it | People must follow a real interface step by step |
| The film is short: 5 to 30 s, or a loop | It must be updated every week |
| A quiet, warm tone is wanted | The brand system forbids texture and accident |

**The cost of the real thing:** a feature animator is reported to finish about 1.6 to 3 seconds a day (reported, Aardman). For a small table-top film with simple objects, plan 5 to 15 seconds a day for one person, after a day to build and light (estimate). In code the time goes into making the pieces; changes afterwards are cheap.

Never as decoration on an interface: a button on twos looks broken, not charming.

## 2. Why it looks handmade

Four things at once. Take any one away and it becomes a filter.

1. **Time in steps.** Each picture is held for two frames or more, and the change is a jump.
2. **Error that belongs to touch.** A piece slips a little when it is moved, and lies still when it is not. Shaking everything on every frame is the most common mistake: it says *noise*, not *hand*.
3. **Real contact.** Shadows are sharp and dark where a piece touches, wide and faint where it lifts. Edges have a thickness.
4. **No motion blur.** Every picture is sharp, because each was still when it was taken.

The size of the slip matters. In the demo it is 0.4 to 1.5 px and 0.1 to 0.6 degrees on a 1440 px frame. Twice that looks drunk (tested by eye).

## 3. Ones, twos, threes

| Exposure at 24 fps | New pictures a second | Feels | Use |
| --- | --- | --- | --- |
| On ones | 24 | Smooth, expensive, weightless if overused | Camera moves; very fast action; anything following a camera |
| On twos | 12 | Handmade and alive. The default | Nearly everything |
| On threes | 8 | Graphic, choppy, stylised | Line boil, flames, comedy, some limited animation |
| On fours and more | 6 or fewer | A series of poses | Idle texture, held characters |

- **Go to ones when the jump is larger than about half the thing's own size.** Otherwise the eye sees two objects. Or use a smear piece, or a bigger thing, or a slower move.
- **Put important poses on the grid.** On twos at 24 fps the grid is every 1/12 s. If the frame of contact falls between two drawings nobody sees it. In the demo every pose is written as a drawing number.
- **Keep 24 fps in the file** and hold pictures. Do not deliver a 12 fps file: players and platforms convert it in their own ways.
- **On a 60 Hz screen** 12 pictures a second fall evenly, 5 refreshes each. 8 a second falls at 7 or 8, which is not visible at that rate.

## 4. Mixing rates, and moving the camera

- **The camera is a machine, so it moves on ones.** Pieces on twos under a camera on ones look handmade and expensive. A camera on twos looks like a fault.
- **Something the camera follows must not be on plain twos.** Between its two frames the camera moves on, so the thing slips back and jumps forward: a stutter. Aardman's animators call the cure *one and a half*: the action keeps its twos, and the piece is nudged on the frame between to keep up with the camera (reported, Post Magazine 2024).
- **In code:** add half of the camera's in-between travel to the followed piece, and leave the performance on twos:

```js
const held = onTwos(t), cam = onTwos(t, { on: 1 });
const slip = (cameraX(cam) - cameraX(held)) * 0.5;
drawFollowed(pose(held).x + slip);
```

- **Different rates within one figure** are a style. For Hobie in *Across the Spider-Verse* the jacket was on fours, the body on threes, some parts on twos (befores & afters, 2023). Rule: the calmest rate on the largest shape, and keep each part to its own rate for the whole shot.
- **Hair, cloth and water simulated in 3D** must be solved on ones, and then sampled. Solved on twos, they explode or lag (reported).
- **Give layers different phases.** `onTwos(t, { on: 3, phase: 1 })` stops every flame and curl of steam from changing on the same frame.

## 5. Holds and exposure

- **An exposure sheet is a list of numbers:** `[2, 2, 4, 1, 3]` says how many frames each picture is held. Write it before moving anything.
- **Uneven holds are the acting.** A hit: `2, 2, 1, 1, 6`. A thought: `2, 2, 10, 2, 2`.
- **Dead still is allowed.** Unlike smooth animation, a held stop-motion picture stays alive for 1 to 2 seconds because it has texture and light. After that change something small: steam, an eye, a flame.
- **Slow in with fewer pictures, not smaller steps.** Steps under about 0.5 mm on the table cannot be repeated by hand and look like trembling. Hold instead.

```js
const sheet = exposure([2, 2, 4, 1, 3], 24);   // duration 0.5 s
draw(pictures[sheet.at(t)]);                   // 0, 1, 2, 3, 4
```

## 6. Cut paper

**What the viewer feels:** small, close, made on a table. **Borrowed from:** jointed silhouettes and collage under a camera that looks straight down.

What makes a flat shape into paper, in order of effect:

1. **A contact shadow** that changes with height: near, 2 px away and tight; lifted, further, wider and paler. This does more than all texture.
2. **A cut edge.** A light line on the side towards the lamp, a dark one opposite, each under 1 px. Coloured paper has a white core.
3. **Corners made by scissors:** long slightly bent cuts that overshoot or miss at corners. Straight sides that are not quite parallel. No perfect circles.
4. **Fibres and tooth** that belong to each sheet: another angle and place on every piece, fixed to the piece when it moves.
5. **Misregistration.** Layers that should line up are out by 0.5 to 1.5 px.
6. **A slight curl:** a gradient across the sheet of 5 to 10%.

- **One lamp for everything,** upper left or upper right, and all shadows obey it.
- **Limited colours.** Six to nine papers, because a real maker owns that many. Shade by choosing another paper, not by a gradient.
- **Transparent things in paper language:** steam is torn tissue, water is cellophane, light is a hole with a lamp behind.
- **Joints:** overlap two pieces and turn them about one point. A visible pin is honest.
- **Turning over:** squeeze one axis to zero in 2 to 4 pictures, swap the piece, open again.

## 7. Clay and puppets

- **Keep the volume.** If it gets longer it gets thinner ([animation.md](animation.md), section 9).
- **Fingerprints that change** between pictures are the signature. In 3D: two or three bump maps, swapped on the same grid as the pose.
- **Heavier timing than paper:** little overshoot, long starts, soft landings with a squash of 10 to 20%.
- **In 3D,** set keys to stepped, or sample the finished curve every second frame. Turn off motion blur. Light it as a table: one large soft source, one small hard one, a shallow lens. See [../materials-depth.md](../materials-depth.md).
- **Go motion** is the hybrid: the puppet is moved while the shutter is open, so that it has real blur. In code: `shutter()` on the fast parts only.

## 8. Replacement animation

Instead of bending one thing, swap it for another. It suits mouths, faces, flames, splashes, things being cut or eaten, type.

- **Few and different beats many and similar.** A mouth set of 6 to 10 shapes covers speech in a short film (convention). A chopped carrot in the demo is six pictures.
- **Hold each for 2 or 3 frames.** One frame flickers.
- **Register them.** All pieces of a set share one pivot and one ground line. This is where replacements usually fail.
- **Cycle three, not two.** Two drawings swapping is a blinker. Three, in an order that never repeats at once, is a flame.

In `keys()`, any channel that is not a number is a replacement: `{ at: 1, cel: 'carrot2' }` swaps on that drawing.

## 9. Pixilation and objects

People or ordinary objects photographed one picture at a time.

- **A person holds still, then moves between pictures.** Keep to twos or threes; nobody can hold for longer runs. Mark the feet with tape.
- **Clothes and hair boil by themselves.** Pin loose cloth if the boil hides the action.
- **Sliding, flying, objects that act:** jump at the top and take one picture per jump. Always have help and a soft floor.
- **Objects act through timing only.** A cup cannot pull a face, so its pause, its turn and its hurry are everything.

## 10. Drawing frame by frame, and line boil

- **Line boil** is the small life of a line that was drawn again. Trace the same drawing three times and cycle: 1, 2, 3 on twos or threes. More than four is wasted (suggestion).
- **The line moves by under its own width.** 0.5 to 1 times the thickness is alive; more is nervous.
- **Move the line, not the points.** Slow waves along the outline look like a hand. Independent jitter on each point looks like static. `boil(points, drawing, { amount, drawings: 3 })` does the first.
- **Stop it for reading.** No boil on text that has to be read, except headings of a few words, and under 0.5 px.
- **Boil the held thing, not the moving one.** What moves already changes.

```js
const picture = Math.floor(t * 8);                       // on threes at 24 fps
path.setAttribute('d', toPath(boil(outline, picture, { seed: 7, amount: 1.2 })));
```

A cheap version for one CSS shape: three paths in one SVG, shown in turn with `steps(1)`. Avoid an animated `feTurbulence` displacement over a large area: it is drawn again in full for every picture.

## 11. Stop motion in code

The recipe of the demo.

1. **Write the film in drawings.** 14 s on twos is 168 pictures. Every pose has a whole number.
2. **Cut each piece once** into an off-screen canvas: colour, fibres, edge, layers. After that a frame is only pictures being placed.
3. **Three soft shadows for each piece,** blurred once at three widths and mixed by height. Blurring in the frame costs far more.
4. **Slip on touch.** `wobble(seed, picture)` is added when the piece was moved. `restSince`, which `keys()` returns, holds the slip still while the piece lies.
5. **Camera on ones,** and one and a half for what it follows.
6. **One light over everything** at the end, as a soft overlay. No grain that moves on every refresh.
7. **Draw only when the picture changes.** On twos with a still camera most refreshes need no work.

```js
const film = timeline({ loop: true, duration: 14, on: 2, still: 12.6, view: stage, onUpdate: draw });
film.add(spoon, [{ at: 0, x: -200 }, { at: 9 / 12, x: 300, arc: 0.2, in: 0.7 }]);
film.on = 0;      // the same film on ones: every curve is still there underneath
```

**First visit.** The first use of each blend, clip and blur makes the browser prepare graphics code, up to 0.7 s at a time on a cold cache (tested: Chrome, D3D11, GTX 1660). Three things removed it from inside the film: do one small batch for each *presented* frame, not for each timer; show the title first; and draw a frame from every few drawings under the title before it rolls, reading one pixel back each time so that the browser cannot skip the hidden drawing. The price is a title that holds for 1 to 2 s, and 3.4 s from load to the first move on a cold cache. Test with a new browser profile, or you will never see the problem.

**In a page without canvas:** `transition-timing-function: steps(6)` for one move, or `timeline({ on: 2 })` writing transforms. In 3D, call `mixer.setTime(onTwos(t))` and leave the camera free. /* untested */

## 12. Shooting it for real

| Lock | Setting |
| --- | --- |
| Exposure, ISO, white balance, focus | All manual, one setting for the shot |
| Aperture | f/8 to f/11 for a table; the lens must not re-close for each picture, or the brightness flickers. Use a manual lens, or a body and software that can hold it |
| Light | Constant lamps, no daylight, mains power. Black clothes; stand in the same place |
| Table and camera | Taped, weighted, not touched. Remote release |
| Shutter speed | Long is fine (1/4 to 1 s), since nothing moves. It averages out lamp flicker |

- **Capture software** with live view and onion skin; Dragonframe is the common choice on sets and can drive lights and a motion-control head. Phone apps do the same for small work.
- **Shoot singles, hold in the edit.** Take one picture for each pose and set it to two frames in the timeline. Take two exposures only when something else (camera, light) changes on ones.
- **Rigs are removed afterwards.** Take a clean plate with nothing on the table, at the start and after every change of light. Hold the rig so that it never crosses the shadow you need.
- **Test the light first:** 24 pictures of nothing. If they flicker, fix the lens or the lamp, not the file.
- **Remaining flicker:** a deflicker filter over 5 frames. It cannot repair a shadow that moved.

## 13. Rotoscoping: what for, and what you may trace

Rotoscoping is following filmed movement by hand, frame by frame. There are two kinds, with different goals.

| | Matte roto | Drawn roto |
| --- | --- | --- |
| Result | A moving mask | A drawing |
| Used for | Putting things behind or in front of a person, cutting out, grading one area | Lifelike movement in a drawn style |
| Judged by | The edge cannot be seen | It has been drawn, not filtered |
| Rate | Every frame of the footage | Twos usually: 12 a second |

**Rights.** Trace only footage you shot, commissioned, licensed for derivative work, or that is in the public domain where you publish. A tracing is an adaptation of the film, and a recognisable performance also belongs to the performer. Drawing over it does not clear it. Get a release from the person, and keep it with the project. Filming yourself on a phone solves most cases. This is a rule of practice, not legal advice.

## 14. Matte roto by hand

The order used by professionals, after Boris FX's guide to roto and the Apple Motion manual, in our words:

1. **Watch the whole shot** several times. Note where edges blur, cross or leave.
2. **Stabilise or track first,** and attach the shapes to the track. Then you only correct.
3. **Many simple shapes, not one outline.** One for each part that moves as a unit: head, upper arm, forearm, hand. Overlap them at joints.
4. **Few points,** on corners and changes of curve. The same point stays on the same feature for the whole shot.
5. **Keys at the extremes** and at changes of direction. Then half way between, then half way again, only where it has drifted.
6. **Move the whole shape first,** then groups, then single points. Moving points one at a time is what makes edges chatter.
7. **Put the line just inside the solid edge,** about 1 px, and soften outwards. Give the matte the same motion blur as the footage.
8. **Hair and fur** are not roto. Use a key, a luminance matte or a matting model inside a rough mask.
9. **Check** over mid grey at full speed with blur off, then over the real background.

**Time:** one person with a clean edge, 1 to 3 seconds of film a day by hand; crossing limbs and loose hair, less (estimate).

## 15. Assisted segmentation

Models now do most of the first pass. They do not do the last one.

- **How they work:** mark the subject on one frame (points, a box or a mask), the model carries it through the shot, and you correct where it slips. Then it runs again from there.
- **What to use:** the roto tool in your compositor, or an open model. SAM 2 code and weights are Apache 2.0 (Meta, 2024). SAM 3 (2025) adds prompts in words, under Meta's own licence: read its terms before commercial use.
- **Expect:** clean results on a whole person against a different background. Trouble with fingers, thin straps, motion blur, reflections, two people in the same clothes, anything that leaves and returns.
- **The mask is hard.** It says inside or outside. For a soft edge, grow and shrink it by 5 to 10 px to make a band, and run a matting step or a feather in the band.
- **Edges crawl.** Smooth over 3 to 5 frames, or take the model's mask every fourth frame as keys for hand shapes. The second is steadier.
- **Client footage:** run it locally, unless the contract allows upload.

## 16. Paint roto and traced drawing

- **Shoot for the drawing.** Plain clothes in contrast, side or three-quarter view, a strong silhouette, action bigger than life by a third.
- **Bring it to twos:** export every second frame. Choose the extremes by eye first; a fixed step misses the contact.
- **Do not trace everything.** Trace the skeleton, the contacts and the silhouette. Draw the face and hands from what you know. A full trace swims, and looks like a filter.
- **Push it.** Lengthen the line of action, hold the extremes one picture longer, drop pictures from the fast parts.
- **Keep the line count constant:** decide which folds exist and keep those through the shot.
- **Anchor the feet.** Feet that slide after tracing are seen at once.
- **Paint over live footage** (fire from a bottle, a scribble around a runner): 8 to 12 pictures a second over 24 fps film, attached to the motion with a track, and 2 to 3 frames of overlap at each end.
- **For the web:** trace to vector with the same number of points in each drawing. Then drawings can also be blended on ones when wanted ([../media/motion-graphics.md](../media/motion-graphics.md) covers Lottie).

## 17. Delivery: files and commands

| For | File |
| --- | --- |
| Master | PNG or 16-bit TIFF sequence, numbered from 0001, and ProRes 4444 when there is alpha |
| Film, opaque, on a page | H.264 MP4, 24 fps, `yuv420p`, faststart |
| Cut-out over a page | HEVC with alpha for Safari first, then VP9 WebM. Or one opaque file with colour above and alpha below, joined in WebGL: about half the size or less in Jake Archibald's tests (2024) |
| Short loop with few pictures | Sprite sheet (WebP or AVIF) and `steps()`; under about 24 pictures |
| Drawn in code | The page itself; export as below for social |

Run here with FFmpeg 9 on 48 frames of the demo (tested):

```bash
# picture sequence to a web film
ffmpeg -framerate 24 -i f_%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv,setparams=color_primaries=bt709:color_trc=bt709" -c:v libx264 -crf 18 -tune animation -pix_fmt yuv420p -movflags +faststart film.mp4
# smooth render to twos, in a 24 fps file
ffmpeg -i film.mp4 -vf "fps=12,fps=24" -c:v libx264 -crf 18 twos.mp4
# reference frames for tracing on twos
ffmpeg -i footage.mp4 -vf fps=12 ref_%04d.png
# light flicker
ffmpeg -framerate 24 -i f_%04d.png -vf "deflicker=mode=pm:size=5,scale=out_color_matrix=bt709:out_range=tv,setparams=color_primaries=bt709:color_trc=bt709" -c:v libx264 -pix_fmt yuv420p steady.mp4
# master and web cut-out, both with alpha
ffmpeg -framerate 24 -i f_%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv,setparams=color_primaries=bt709:color_trc=bt709" -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le master.mov
ffmpeg -framerate 24 -i f_%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv,setparams=color_primaries=bt709:color_trc=bt709" -c:v libvpx-vp9 -pix_fmt yuva420p -crf 30 -b:v 0 cutout.webm
```

- **HEVC with alpha** is usually made with Apple's encoder: `-c:v hevc_videotoolbox -alpha_quality 0.75 -tag:v hvc1` on a Mac. /* untested */ Since FFmpeg 8, `libx265` can do it too, but only if it was built with alpha: our Windows build was not (tested).
- **Paper grain is expensive to compress.** Keep it fixed to the pieces. Grain that changes on each frame can double the file.
- **Export a film made in code** by seeking, not by recording: `film.seek(f / 24)`, draw, save the canvas, next frame. No frame can be dropped.
- **A sequence that must loop** ends one frame before the first picture repeats.

## 18. Access, cost and fallback

- **Reduced motion:** show the best single frame, with the play button available. Steps do not make motion safer; large jumps can be worse than smooth travel.
- **Flashing:** a full-frame change on twos is 12 a second. Never let a large area alternate between light and dark more than three times in any second (WCAG 2.3.1).
- **Pause** for anything longer than 5 s, and a scrubber if it tells a story. Describe the film in words on the canvas or video element.
- **Cost of the demo:** script 0.1 to 0.2 ms a frame at the median on twos and 0.7 to 1.0 ms on ones, 45 KB gzipped with the engine (tested in Chrome, D3D11, GTX 1660, 1440 by 900). A video of the same length would be larger and could not change rate.
- **When code fails:** the title or the still as an image with the same crop.

## 19. Sources

- Post Magazine, "Animation: Wallace & Gromit: Vengeance Most Fowl", November/December 2024: one and a half (read as a search extract; the page itself refused us). https://www.postmagazine.com/Publications/Post-Magazine/2024/November-December-2024/Animation-I-Wallace-Gromit-Vengeance-Most-Fowl-I.aspx
- American Cinematographer on the same film: camera moves, programmed flicker, and why smoothing would spoil it. https://theasc.com/article/wallace-gromit-vengeance-most-fowl/
- befores & afters, 17 June 2023: Hobie's mixed rates. https://beforesandafters.com/2023/06/17/the-across-the-spider-verse-spider-punk-character-hobie-was-animated-with-different-frame-rates-for-different-parts-of-his-own-body-and-accessories/
- Stop Motion Studio manual, "Shooting on Twos". https://stopmotionstudio.com/en/manual/Shooting_on_Twos
- Boris FX, "The Invisible Art of Roto" (Steve Wright). https://borisfx.com/news/the-invisible-art-of-roto/
- Meta, SAM 2 and SAM 3. https://ai.meta.com/blog/segment-anything-2/ and https://github.com/facebookresearch/sam3
- Jake Archibald, "Video with alpha transparency on the web", 2024. https://jakearchibald.com/2024/video-with-transparency/
- Chang and Ungar, UIST 1993, for the half-size rule: see [animation.md](animation.md), section 19.

## 20. Checks

- [ ] The medium was chosen for a reason that the subject gives.
- [ ] Poses fall on the grid, and the frame of contact is one of the pictures.
- [ ] Pieces slip only when they are moved, by less than 2 px.
- [ ] Shadows change with height and agree on one lamp.
- [ ] The camera is on ones; what it follows does not stutter.
- [ ] Replacements share a pivot, and no cycle has only two pictures.
- [ ] No text boils while it must be read.
- [ ] Any single frame could be printed.
- [ ] Roto: rights and releases are on file; the edge was checked over grey at full speed.
- [ ] The master is a sequence or ProRes; web files are 24 fps, even when the pictures are 12.
- [ ] It was watched once in a new browser profile, from the first frame.
- [ ] There is a pause, a description, and a still for reduced motion.
