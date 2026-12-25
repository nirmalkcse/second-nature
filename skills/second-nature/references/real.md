# Real

*How to make a thing look as if it were there, drawn or modelled; where code stops and a renderer, a scan or a camera has to take over; and how to tell that it worked.*

The numbers are in `assets/materials.json` and `assets/objects.json`, and `sn real` reads them. Light, lamps and the lens are in [motion/light.md](motion/light.md). Modelling and export are in [motion/form.md](motion/form.md). Weight in movement is in [motion/simulation.md](motion/simulation.md).

## Contents

1. What gives a made picture away
2. The order of work
3. Which way to make it
4. In three dimensions
5. In two dimensions
6. Weight, and what a thing does when touched
7. Checking
8. What was read, and how far

## 1. What gives a made picture away

People do not judge realism by detail. In the one controlled study found, soft shadows and surfaces that were not perfectly smooth made pictures be taken for photographs; more objects and more lamps did not (Rademacher and others 2001, read as a summary in a later paper, not in full). Practitioners agree on the rest, and it is practice, not measurement:

| It reads as made when | Because a real one |
|---|---|
| it does not darken the ground where it stands | always does: light cannot get under it |
| every edge is a knife | has no sharp edge: 0.05 mm on paper, 0.2 to 0.5 on machined metal, 1 to 3 on stone (`sn real` gives it per material) |
| it is evenly shiny | has been touched: roughness wanders by 0.05 to 0.15 |
| it is the wrong size | gives its size away by blur, by how soft its shadow is and by how far light goes into it |
| it is brighter than snow or half a metal | cannot be: `sn real check` |
| it is seen through no lens | was photographed: a little blur beyond the sharp zone, a little grain, darker corners |
| it is perfect | is not: each class of material has its own wear, and `sn real` lists it |

## 2. The order of work

1. **Find the real one.** `sn real object "mug"`, or measure it. Without a size nothing else can be right. If a real one can be photographed, photograph it first: that picture is the reference and may be the answer.
2. **Form, in black.** Fill the outline. If nobody can name it, no material will help.
3. **Form, in grey, under one lamp.** Edges rounded as the sheet says. Move the lamp: dents and flat patches show.
4. **Materials from the table**, not by eye, then let roughness vary.
5. **The lamp for this material** (the sheet names the set-up; [motion/light.md](motion/light.md), section 4, explains it).
6. **The lens:** the focal length and distance of the sheet, and blur only beyond the zone it gives.
7. **Wear, last and little.** One mark that tells how it was used is worth ten that are noise.
8. **Check** (section 7), then show it to people who did not see it made.

## 3. Which way to make it

| It is | Make it by | Why |
|---|---|---|
| a simple solid: turned, boxed, a few parts | `assets/trace.js` at build time, shipped as a picture | 24 KB of code, real light, glass and scatter; a visitor gets a still |
| a product to turn or configure | a glTF model with physical materials in three.js or the like, lit by an environment, with a still to fall back on | interaction; `sn real material x --as gltf` and `sn mesh` |
| complex or organic form, cloth, hair, many parts | a full renderer outside the browser (Blender with Cycles, or another path tracer), by hand or by script | modelling is the work, and no script here does it. Not run here: there is no such program on this machine |
| something that exists and is hard to model | a scan: photogrammetry for a mesh, Gaussian splats for a view | it carries its own wear. Splats are now part of glTF (`KHR_gaussian_splatting`, ratified by the Khronos registry as read in December 2026; the month is not confirmed, Khronos still called it a release candidate on 21 August 2026) |
| one picture, never to be turned, no exact geometry needed | a photograph, or a picture from an image model | fastest. Image models get a single picture right and a series wrong: reflections have the right colours and the wrong shapes, and the thing changes between pictures (practitioners' reports, 2026). For a catalogue, a 3D source |
| a starting mesh from words or a photograph | a text-to-3D or image-to-3D model, then repair | they give meshes with base colour, metal and roughness maps. We found no independent comparison of their quality, and did not try one. Read the licence |

An agent that writes code can do the first two rows itself. For the others it prepares the facts (the sheet), the materials in the tool's own form, and the checks, and says plainly that the making happens elsewhere.

## 4. In three dimensions

- **Units.** Metres, y up, real sizes. A glTF in millimetres is a house in AR.
- **Materials.** `sn real material porcelain --as trace | three | gltf | openpbr`. The glTF form uses the ratified extensions for index, clear coat, transmission with volume, sheen and dispersion. The OpenPBR names are those of version 1.1 and were not run in any renderer here.
- **Glass and liquid** are solids with walls. A liquid is its own solid that overlaps the wall by a hair. A surface with "transmission" and no thickness does not bend light.
- **The thing itself.** `sn real object` draws ten everyday things in their own shape (a mug with its handle, a pencil with six sides and a cut point, a key with its bow and cuts, an egg that lies on its side) and gives every thing a surface that carries what its class of material carries: speckle and pores, grain, glaze that is not evenly shiny, scratches that run one way. It stands on a board with its grain before a wall, turned a little, not in the middle. That is a starting scene still: the marks are ours, set by eye.
- **Light in kelvin.** `sn real light 3200` gives a lamp's colour. A warm key with a cooler fill reads as a place; two lamps of one colour read as a studio.
- **Light.** One key. An environment for the reflections: a glossy thing shows its room, so give it one. Shadows soft in proportion to the lamp's size as seen from the thing.
- **Tone.** Render in linear light, then one curve that rolls the highlights off. Only small highlights may burn.
- **Samples.** A path tracer is noisy before it is right. `sn real check render.png` measures the grainiest tenth.

## 5. In two dimensions

A drawing reads as solid when it has the tones a lit solid has, in the right places (studio practice, long taught; no study read):

1. the **highlight**, small, where the lamp is mirrored: sharp on a smooth thing, wide on a rough one;
2. the **lit side**;
3. the **turn** from light to dark, soft on a round form, a line on an edge;
4. the **core shadow**, the darkest band of the thing itself, just past the turn;
5. the **light thrown back** from the ground into the shadow side, never as bright as the lit side;
6. the **cast shadow**, sharp near the thing and softer with distance;
7. the **contact shadow**, a thin dark line where it touches. Without it, it floats.

In SVG and CSS: gradients carry tones 2 to 5 (radial for round forms, linear across flat ones); a blurred, flattened shape is the cast shadow, and a second, small and dark one the contact; `feTurbulence` with `feDisplacementMap` or the lighting filters gives grain, pores and weave; a small bright shape with a blur is the highlight. What this cannot do: light that bounces between things, true reflections of a room, refraction, and perspective that stays right when the view changes. Stacked filters are slow on phones.

So for "a photorealistic picture of a thing" in two dimensions, in this order: a photograph; a still rendered from three dimensions (section 4), which is a 2D picture when it arrives; an image model, when exact geometry does not matter; a drawing by hand in code only for simple solids, icons and small scenes, where it can be very good and stays sharp at any size.

## 6. Weight, and what a thing does when touched

A picture shows weight by its contact: how dark and how wide the line under it is, whether a soft ground gives way, whether it could stand as it stands. `sn real object` gives the mass from the density and the shape, where its weight sits, and the angle at which it tips. In movement, weight is acceleration, not speed: heavy things start and stop slowly and do not bounce much ([motion/simulation.md](motion/simulation.md)). The grip and bounce in the table are orders of size, ours, and unmeasured: tune by eye, and say so.

## 7. Checking

- `sn real check model.glb --is mug`: materials that cannot be (brighter than snow, half metal, a dark metal, an index nothing has, glass without thickness) and a size that is not this thing's.
- `sn real check render.png`: burnt whites, drowned blacks, no dark and no light, grain, or none at all.
- `sn look render.png --kind still`: what is seen first.
- `sn mesh model.glb`: weight, seams, scale.
- **People.** Put it among photographs of the same kind and ask which was made. That is the only test of "looks real", and no script here replaces it. Programs that tell renders from photographs by their statistics exist (Lyu and Farid 2005; later work on generated pictures); none is in this library, and a picture can pass them and still look wrong.

## 8. What was read, and how far

- Optics of the materials marked "table": [motion/light.md](motion/light.md), section 15, which names its sources and says which were read. Those marked "estimate" are ours.
- Densities: handbook values, remembered and not read again. Sizes marked "standard": the standard or rule book named with each (ISO 216, ISO/IEC 7810, IEC LR6, ITF, R&A, Laws of the Game), remembered and not read again.
- Rademacher, Lengyel, Cutrell, Whitted, "Measuring the Perception of Visual Realism in Images", 2001: as summarised by a later paper found in a search. Not read.
- The ranges that validators use for base colour (Adobe's PBR guide, Unity's material validator): search summaries. Our limits are anchored on charcoal, snow and iron in our own table instead.
- OpenPBR 1.1, the glTF material extensions, Gaussian splats in glTF, image and 3D generators: search summaries of December 2026. Nothing was run.
- Rendering here: `assets/trace.js` drew the sheet's own scene for a mug in a browser without a graphics card (software rendering). Nobody has judged whether such pictures are taken for photographs.
