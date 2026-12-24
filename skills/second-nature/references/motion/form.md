# Form

*How to model a real thing, prepare it for a browser and check the file, whether you sculpt it, compute it, get it from CAD or scan it.*

Light and lenses are in [light.md](light.md). Depth without 3D is in [../materials-depth.md](../materials-depth.md). Libraries are in [stacks.md](stacks.md), frame cost in [smoothness.md](smoothness.md). The code is `assets/form.js` (shapes) and `assets/stage.js` (the picture); the demo is `demo/moka.html`, a pot made of nine computed parts. `scripts/mesh.mjs` reads a finished file.

Marks: a letter is how sure the source makes us, A (a standard or a proof) to D (one person's practice). (tested) ran here, (convention) is common practice, (estimate) is arithmetic or judgement, (suggestion) is ours.

## Contents

1. Decide whether to model at all
2. The order of work
3. Meshes, in the words you will meet
4. Normals and hard edges
5. Bevels: why nothing real has a sharp edge
6. Edge flow and subdivision
7. Digital sculpting
8. Retopology
9. Procedural modelling and booleans
10. From CAD to the web
11. UV mapping and seams
12. Texel density, with the arithmetic
13. Baking, trim sheets and tiling detail
14. Scans: photogrammetry and Gaussian splats
15. Blender to glTF, step by step
16. Compression
17. Budgets and levels of detail
18. Checking the file
19. Sources
20. Checks

## 1. Decide whether to model at all

Take the first row that fits.

| The page needs | Use | Cost |
| --- | --- | --- |
| One view of a thing | A photograph or a render, as a still | 50 to 200 KB (estimate) |
| A fixed move round it | Frames or a short film | 1 to 5 MB (estimate) |
| A shape made of turned, bent, cut or extruded parts | Compute it: `form.js` | 7.5 KB of code (tested) |
| A product someone turns, opens or colours | A glTF file | 0.5 to 3 MB |
| A place, a plant, hair, food | A scan as splats, or a photograph | 5 to 50 MB as splats (estimate) |

Do not model because a page feels empty. A viewer who can turn an object expects to learn something by turning it.

## 2. The order of work

**Felt:** a thing that looks right in the first half second, before any material is on it. **Borrowed from** a sculptor, who works from the block to the detail and never the other way.
1. **Measure.** Find five photographs and three real dimensions. Work in real units: glTF distances are metres (glTF 2.0, section 3.4; A).
2. **Silhouette.** Block it with plain shapes. Fill it black. If the outline does not say what it is, detail will not help.
3. **Joins.** Decide where parts meet. Real things are assembled: gaps, laps, screws and seams explain scale. Leave 0.2 to 0.5 mm between parts that come apart (suggestion).
4. **Edges.** Round every one (section 5).
5. **Surface.** Materials, then wear, in the places hands and tables touch.
6. **Reduce.** Only now lower the triangle count, against the closest view.

Look at it in plain grey clay under one lamp after step 4. Materials hide bad form in the 3D program and lose that cover in a browser.

## 3. Meshes, in the words you will meet

- **Vertex, edge, face.** A point, a line between two, a surface between three or more. The graphics card draws triangles only.
- **Quad.** Four corners; an n-gon has more, fine on a flat face and a source of dents on a curve. Work in quads, because loops and subdivision follow them. Make triangles at export, and keep the quad file (Khronos guidelines 2020; B).
- **Pole.** A vertex where three, five or more edges meet. Put poles where the surface is flat. Avoid ten or more edges at one vertex (Khronos guidelines 2020; B).
- **Manifold.** Every edge has exactly two faces, so there is an inside. Booleans, thickness, 3D printing and shadows need it.
- **Winding.** The order of corners says which side is out: anticlockwise seen from outside. A negative scale turns it over (glTF 2.0, section 3.7.4; A). Apply scale before export.

The number the card pays for is the exported vertex count, not the one in the modelling program. A vertex is split wherever its normal or its texture coordinate differs between two faces. A cube has 8 corners and exports 24 vertices.

## 4. Normals and hard edges

**Felt:** whether a surface is one piece of metal or a folded strip of paper. A normal is the direction a point says it faces, and light believes it.
- **Smooth:** neighbours share a normal, so shading flows. **Hard:** they do not, and the edge is a line with no width.
- A shared normal is an average. Weight each face by its corner angle, or a face cut in two pulls harder than its neighbour. Weight also by area and large flat faces stay flat beside a bevel. Blender's Weighted Normal modifier offers corner angle, face area, or both (Blender manual; A).
- `finish()` in `form.js` does the last of these for any positions and triangles (tested).
- **Grey gradients on a flat panel** mean the normals lean. Add a bevel and weight by area. Do not add triangles.
- If a file has no normals, viewers must shade it flat (glTF 2.0, section 3.7.2.1; A). Always export normals.
- Normals cannot repair a silhouette. A round thing needs enough sides:

```js
// Sides so that a circle of r pixels on screen is never more than e pixels wrong.
const sides = (r, e = 0.25) => Math.ceil(Math.PI / Math.acos(1 - e / r));
// 20 px → 20    40 px → 29    100 px → 45    300 px → 77    600 px → 109   (tested)
```

## 5. Bevels: why nothing real has a sharp edge

**Felt:** size, weight and care. **Borrowed from** manufacture: a cast edge is round because metal will not fill a sharp corner of a mould, a cut edge is broken so that it does not cut you, and every other edge is worn round by use. An edge of radius zero cannot catch a highlight. A rounded one holds every direction between its two faces, so somewhere along it a lamp is reflected. That thin bright line is what the eye reads as an object.

| Thing | Radius | Mark |
| --- | --- | --- |
| Machined metal, edge broken | 0.2 to 0.5 mm | (convention) |
| Moulded plastic | 0.5 to 1.5 mm | (convention) |
| Cast aluminium, glazed cups | 1 to 3 mm | (estimate) |
| Furniture, planed timber | 2 to 5 mm | (convention) |

**How:** three segments for a bevel that is seen, one with weighted normals for one that is not. In code, `roundedBox(6, 4, 2, 0.15)` is 496 triangles (tested). `fillet()` turns the corners of a profile into true arcs before it is turned or extruded.

**The width on screen matters more than the truth.** Under one pixel a bevel flickers. Keep it at 1.5 pixels or more in the main view, even if that makes it fatter than life (suggestion). Marmoset's guide says the same for baking: hold a minimum size and exaggerate for distant things (D).

**Cost:** several times the triangles of a sharp box. **When not to:** paper, facets of cut glass, and things under 40 pixels. **Fallback:** bake the bevel into a normal map; the highlight survives, the outline does not.

## 6. Edge flow and subdivision

**Felt:** a highlight that runs along a car door without a wobble. **Borrowed from** a tailor: cloth lies well when the grain follows the body.
- Run loops round openings and along the direction of bending: round eyes and mouths, across the front of a knee.
- Space rows evenly. A sudden change in spacing shows as a crease in the reflection.
- **Subdivision** (Catmull and Clark 1978) splits each face in four and averages. Four times the faces per level: 500 becomes 8,000 after two. The limit surface is smooth in curvature everywhere except at poles, so a pole on a glossy curve shows (A).
- **Holding a corner:** two loops close to the edge, one on each side. The nearer they are, the tighter it is. Or bevel first and subdivide after.
- For the web, subdivide in the 3D program, apply one or two levels, then remove what the silhouette does not need. glTF 2.0 carries no subdivision.

**Test it:** put a striped reflection on it and turn it. Stripes must bend without breaking. A break in a stripe is a break in the normals, a kink is a break in curvature.

## 7. Digital sculpting

**Felt:** a hand was here. **Borrowed from** clay and wax, tools and order included. Use it for bodies, creatures, cloth, bread, stone, worn wood. Do not use it for anything a machine made: flat and round are hard to sculpt and easy to model.
1. Block with separate spheres and cylinders. Do not carve one ball.
2. Join with a **voxel remesh**: even squares, no memory of old edges. Set the voxel to a fifth of the smallest form you want now.
3. Work from large to small: mass, then planes, then folds, then pores. Remesh finer only when the present size is finished. If you can see the voxels, you are a level too early.
4. Squint, or shrink it to a thumbnail, at each level. A good sculpt reads at 64 pixels.
5. Break symmetry before detail: faces and stones are not mirrored. Pores and weave go in the material, not in the mesh.

A finished sculpt has one to twenty million triangles (convention) and cannot be shipped. It is the source for sections 8 and 13. A small sculpt can be a function. This dents a ball the way a thumb does:
```js
import { sphere, displace } from './form.js';
const dented = displace(sphere(2, 64), ([x, y, z]) => [x, y > 0 ? y - 0.4 * Math.exp(-(x * x + z * z)) : y, z]);
// normals, tangents and curvature are rebuilt; the outline really changes   (tested)
```

## 8. Retopology

Retopology lays a light, ordered mesh over a heavy one. It decides how the thing bends, unwraps and shades.
- **It will bend** (face, hand, cloth): by hand, following section 6. Automatic tools place loops by curvature, not by how a joint moves.
- **It is stiff and organic** (stone, bread, a statue): reduce it automatically, by collapsing the edges that change the shape least (Garland and Heckbert 1997, quadric error; A). Triangles are fine when nothing deforms.
- **It must be even** (cloth to simulate, a mesh to displace): isotropic remeshing. Split long edges, collapse short ones, flip, relax, project back, repeat (Botsch and Kobbelt 2004; the method CGAL documents; A).

Keep the outline, spend triangles where it curves, and let flat areas go coarse. Then lay the heavy mesh over the light one: the gap should be under a pixel in the closest view. Shadows can use a rougher skin than the picture. `coarse(mesh, 0.5)` keeps the same vertices and draws the cup in the next section with 1,152 triangles in place of 3,456 (tested).

## 9. Procedural modelling and booleans

**Felt:** precision. **Borrowed from** a workshop: a lathe, a saw, a pipe bender, a press. Most products are a few of these operations.

| Operation | Makes | In `form.js` |
| --- | --- | --- |
| Turn a profile | Cups, knobs, bottles, lamps, screws | `lathe`, `thread` |
| Turn it in facets | Octagonal pots, pencils, nuts | `lathe(profile, { sides: 8 })` |
| Push an outline | Letters, handles, brackets, tags | `extrude` with a bevel |
| Bend a pipe | Handles, frames, cables | `curve`, `tube` |
| Skin a row of sections | Spouts, shoes, hulls | `loft` over `section` rings |

```js
import { lathe } from './form.js';
// x is radius, y is height, the third number rounds the corner. One unit is a centimetre here; a glTF file wants metres.
const cup = lathe([[0, 0], [2.4, 0, 0.3], [3.9, 6, 0.1], [3.7, 6, 0.1], [2.2, 0.3, 0.4], [0, 0.3]], { segments: 72 });
// 1,898 vertices, 3,456 triangles, closed, with an inside wall   (tested)
```

Draw the profile with thickness and close it: a cup of one skin looks like foil. **When not to:** anything soft, alive or carved. **Fallback:** a computed model can render its own still for the page without WebGL; the demo ships two, made by `stage.still()`. Do the work in slices between frames. In the demo each part is one slice, so the first picture never waits for the last part.

**Booleans** cut one solid with another: holes, slots, windows, engraved letters.
- Both solids must be closed and face outward. Most failures are open edges or two faces in exactly the same place. Move one by 0.01 mm, or let the cutter stick out.
- The cut leaves long thin triangles and n-gons. On a flat face, leave them. On a curve, they dent the shading: give the hole a support ring first, or copy normals from the uncut surface.
- Bevel after cutting: a sharp rim is the surest sign of a quick model. For the web, cut offline and ship the result. A black disc with a rim does for any hole nobody looks into.

## 10. From CAD to the web

CAD holds exact surfaces (STEP, IGES). A browser needs triangles, so the conversion decides the quality.
1. Ask for **STEP**, not STL. STL has no parts, colours, units or smooth normals.
2. Remove what nobody sees: threads inside holes, springs, chips, fasteners. This is often most of the file.
3. Convert with two limits. **Chord:** how far a triangle may leave the surface; 0.1 mm for a hand-sized product. **Angle:** how far neighbours may turn; 10 to 15 degrees (suggestion). Angle keeps small rounds round.
4. Keep the exact normals from the surface. Recomputed ones lean at every round.
5. Merge parts of one material that never move apart: each is a draw call. Add bevels. Engineers leave edges sharp and write the radius on the drawing. Scale to metres, Y up, and fix pivots. CAD is usually in millimetres with Z up.

Ask who may see the file. CAD shows tolerances and inner parts that a company may not want in a public download, and anything a browser can draw can be saved.

## 11. UV mapping and seams

UVs say which point of a flat picture lies on which point of the surface. **Borrowed from** dressmaking: you cannot flatten a sphere without cutting or stretching it.
- **Seams go** where the real thing has one, then where nobody looks, then along hard edges, then into creases. Never across a face, a label or a glossy curve.
- **Every hard edge needs a seam** if you will bake (Marmoset; D, and it follows from section 4). The reverse is not needed.
- **Few, large islands:** every cut adds vertices and padding. **Straighten** strips that are straight in life: rims, handles, labels. **Check with a chequerboard.** Squares must be square and equal in size. Up to 10% stretch is hard to see on matter without a pattern (estimate).
- **Overlap** mirrored parts to save texture, but give baked shade a second UV set without overlaps (Khronos guidelines 2020; B).
- **Padding:** 4 texels at 512, 8 at 1024, 16 at 2048 (convention). Smaller copies of the texture mix neighbours, so colour must run past the edge of each island.
- glTF puts 0, 0 at the **top left** of the image (glTF 2.0, section 3.8.3; A). Exporters turn it over. A texture upside down in your own loader is this.

## 12. Texel density, with the arithmetic

Texel density is texture pixels per centimetre. Too low is blur. Uneven is worse, because the eye compares neighbours.

**Work back from the closest view.** A mug 9 cm tall fills 900 CSS pixels at a pixel ratio of 2, so 1,800 device pixels:
- Needed: 1,800 / 9 = **200 texels per cm**.
- Surface, inside and out: about 500 cm². A good unwrap fills 70% of the square.
- Side of the texture: 200 × √(500 / 0.7) = **5,345 px**.

```js
const texture = (pixels, cm, area, fill = 0.7) => Math.round((pixels / cm) * Math.sqrt(area / fill));
texture(1800, 9, 500); // 5345: too large
texture(600, 9, 500);  // 1782: the same mug at 300 CSS px fits a 2048   (tested)
```

No page should carry a 5K texture for a mug. So take one of these, in order: put fine grain in a small tiling texture (section 13); compute it in the material; give the label its own island at full density and the rest a third; or do not go so near.

**What it costs once loaded** is width × height × 4 bytes × 4/3 for the smaller copies. File size does not enter into it:

| Square | Uncompressed | As KTX2 at 1 byte a texel |
| --- | --- | --- |
| 1024 | 5.3 MB | 1.3 MB |
| 2048 | 21.3 MB | 5.3 MB |
| 4096 | 85.3 MB | 21.3 MB |

Three 2K maps on one object are 64 MB of video memory, whatever the JPEG weighs. Colour needs most, normals nearly as much. Roughness and shade can often be half the side of the colour map (Khronos KTX artist guide; B). For a library of assets used at any distance, Poly Haven asks for at least 2,048 px per metre (D).

## 13. Baking, trim sheets and tiling detail

Baking copies what a heavy mesh knows into textures for a light one. **Borrowed from** casting: the detail of the pattern, in a thinner material.

| Map | Holds | Watch for |
| --- | --- | --- |
| Normal | The direction of the fine surface | Must be tangent space, green up, MikkTSpace tangents |
| Ambient occlusion | How much sky each point sees | Darkens skylight only, never the lamp |
| Curvature | Where edges stick out and creases go in | A tool for wear masks; do not ship it |
| Thickness, position | For wax, skin, leaves, dust | Used to make other maps |

**The steps**
1. The light mesh is final, triangulated and unwrapped. Triangulate before the bake, or two programs cut a quad in different ways and an X appears in the shading (Marmoset; D).
2. Smooth normals everywhere, or hard edges only at seams. The heavy mesh has rounded edges. A sharp edge has no width and bakes to nothing.
3. The **cage**, a swollen copy of the light mesh, encloses the heavy one. Start at 1 to 2% of the object's size. Too small cuts off detail, too large catches the neighbours.
4. Pull parts that touch far apart, or bake by matching names. Bake at twice the size and reduce. Store normals in 16 bits while working.
5. Look at it under one moving lamp. Dents that turn the wrong way mean green is upside down: glTF uses the OpenGL direction (Khronos guidelines 2020; B).

Slanted detail on a flat face is **skew**: the rays follow leaning normals. Add an edge loop near the corner.

**Never bake lamps or highlights into the colour.** The object turns, the baked light does not, and it looks printed. **Limits:** a normal map does not change the outline and fails at a low angle. Model anything deeper than about 2% of the object's width (suggestion).

**Trim sheets and tiling detail. Felt:** close-up richness from very little data. **Borrowed from** a builder's merchant: mouldings by the metre.
- A **trim sheet** is one texture of horizontal strips: bevel, seam, stitching, vent, screw row, plain metal. UVs of many models lie along the strips. One 2K sheet can dress a whole range (convention).
- A **tiling detail** is a 256 or 512 square of weave, grain or leather, repeated over the main texture. Give it real size: linen has 10 to 20 threads per cm (estimate).
- **Computed grain** costs no download and never repeats. `stage.js` takes `detail: { grain, … }` for each material.

**When not to:** a single hero object with a story in its surface. Paint that one. **Cost:** one more texture read per pixel.

## 14. Scans: photogrammetry and Gaussian splats

**Photogrammetry** is many photographs, matched and turned into a mesh. **Felt:** truth, because the wear is real. Use it for food, stone, bark, shoes, sculpture. It fails on glass, polished metal, plain white, hair, and anything that moves.
1. **Overlap:** at least 60% between neighbours; 80% is better (Adobe Sampler documentation, 80 Level guide; D). About 36 frames per turn, one every 10 degrees. Do three heights, then turn the object over and repeat.
2. **Fixed camera:** same focal length, exposure, white balance. Small aperture, f/8 to f/11 on a full frame (convention). All of it sharp, or thrown away.
3. **Flat light.** Overcast sky or a tent. Shadows caught in the colour stay for ever. Polarising film on the lamps and a crossed filter on the lens removes shine (convention).
4. **Size:** put a ruler in the frame, since a scan has no scale of its own. **Clean:** cut the table away, close holes, reduce by quadric error, unwrap, bake colour and normals from the full scan.
5. **Take the light out** of the colour: divide by the baked shade, gently. Then paint roughness by hand, since the photographs do not hold it.

Ask before you scan a designed object, a work of art or a person. Owning the cup is not owning the design.

**Gaussian splats:** the scene is a cloud of soft coloured ellipsoids fitted to photographs (Kerbl et al. 2023). **Felt:** a place, with leaves, fur and reflections that meshes cannot hold.
- **Good for** rooms, gardens, food, plants, archives. **Bad for** a product to be recoloured, relit, opened or cut out with a clean edge. The light is in the splats: your lamps do not change them.
- **Weight:** the original file is 62 numbers of 4 bytes, so 248 bytes a splat, or 248 MB for a million. Niantic's SPZ is about ten times smaller (reported by its makers).
- **Budget:** under 500,000 splats on a page that phones will open (suggestion). They are sorted back to front as the camera moves, and overlap is what costs.
- **The standard:** `KHR_gaussian_splatting` is ratified by Khronos, storing splats as glTF points with rotation, scale, opacity and colour. A viewer without it shows a point cloud. It sets no compression of its own (Khronos registry, read December 2026; A). Test your viewer before you rely on it.
- **Give the camera a rail:** outside the places you photographed, a splat scene falls apart. **Fallback:** the best photograph from the shoot.

## 15. Blender to glTF, step by step

Names are those of the exporter's own manual (Khronos glTF-Blender-IO, read December 2026; A).
1. **Units metric.** Check one real length.
2. **Apply rotation and scale** (Ctrl A). Normals, bevels and physics are wrong until you do.
3. **Pivot** where the thing turns: a hinge on its axis, a still object at the centre of its foot. Front towards +Z in the file, which is −Y in Blender.
4. **Recalculate normals outside,** delete doubles and loose parts. **Names** a programmer can use: `lid`, `handle`, `glass`. Not `Cube.014`.
5. **Materials: Principled BSDF only.** Noise, ramps and other nodes do not export; bake them.
6. **Pack:** roughness in green, metallic in blue, through a Separate Color node, set to Non-Color. Baked shade goes in red, into the `Occlusion` input of a node group called `glTF Material Output`. The three can share one image. **Metallic is 0 or 1.** Paint, rust and dirt are not metal. Grey is only for smoothing the border (Khronos guidelines 2.0, 2025; B).
7. **Normal map:** Image Texture set to Non-Color, through a Normal Map node in tangent space.
8. **Backface Culling on,** unless you mean to see both sides. Off writes `doubleSided`, which costs shading and shows faults through openings.
9. **Glass** as its own mesh and material. Use transmission, or alpha blend if the viewer is weak. Transparent parts sort by object, so keep them few.

**Export settings** (glTF Binary, UVs and Normals on)

| Setting | Value | Why |
| --- | --- | --- |
| Include | Selected Objects or Visible Objects | Cutters and heavy meshes stay home |
| Transform, Y Up | On | The standard's axis |
| Apply Modifiers | On, unless you have shape keys | Modifiers that change the vertex count break shape keys |
| Tangents | On only with a baked normal map | Otherwise the viewer makes them by MikkTSpace |
| Images | PNG for the master | Compress once, at the end |
| Draco or Meshopt | Off | Section 16 does it, after checks |
| Loose Edges, Loose Points, Cameras, Punctual Lights | Off | Leftovers; the page lights it |

The same can run as a script: `bpy.ops.export_scene.gltf()`. Its argument names change between versions, so read its help first. Keep `master.glb` in the project's archive. Everything after it can be made again.

## 16. Compression

Two weights, two tools. **Geometry** compression shortens the download. **Texture** compression can also cut video memory, which is what crashes phones.

| Tool | Shrinks | Needs in the page | Take it when |
| --- | --- | --- | --- |
| Quantisation | Vertices, about half (estimate) | Nothing in current viewers | Always |
| Meshopt | Vertices, animation, shape keys | A decoder of about 8 KB | The default |
| Draco | Vertices, often smallest | A decoder of about 63 KB, slower | One large still mesh |
| WebP | Texture download only | Nothing | One to three textures |
| KTX2, ETC1S | Download and memory | A transcoder of about 250 KB | Colour and glow, many textures |
| KTX2, UASTC | Memory; larger file | The same | Normals, roughness and shade |

The Khronos example: a lamp of 13 MB as PNG and JPEG takes 96 MB of video memory. As KTX2 it is 10 MB and 21 MB (KTX artist guide; B). Its advice: start from PNG and never from JPEG, sides in powers of two, and always multiples of four.
```sh
# untested here; options from each tool's manual
gltf-transform inspect master.glb
gltf-transform optimize master.glb model.glb --compress meshopt --texture-compress webp
gltfpack -i master.glb -o model.glb -cc -tc -kn -km   # -kn keeps names, -km keeps materials
```

`gltfpack` merges meshes and drops names unless you tell it `-kn`. If the page moves the lid, keep the lid's name. Serve `-cc` files with gzip or Brotli.
```js
/* untested */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const ktx2 = new KTX2Loader().setTranscoderPath('/basis/').detectSupport(renderer);
const loader = new GLTFLoader().setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
const { scene } = await loader.loadAsync('/model.glb');
await renderer.compileAsync(scene, camera); // before it is shown, or the first frame stalls
```

After compression, look again beside the master. Banding in normals means UASTC or a larger size. Cracks between parts mean more position bits.

## 17. Budgets and levels of detail

Ours, for a page that must also run on a two-year-old phone. `mesh.mjs` uses the same (suggestion):

| Job | Download | Triangles | Draw calls | Video memory |
| --- | --- | --- | --- | --- |
| Hero: the page is about it | 3 MB | 150,000 | 60 | 96 MB |
| Product someone turns | 1.5 MB | 80,000 | 30 | 48 MB |
| A detail beside text | 400 KB | 20,000 | 8 | 12 MB |
| One of many | 200 KB | 5,000 | 2 | 6 MB |

Khronos, for one product in a web catalogue or on a phone in AR: 3 MB, 150,000 triangles, under 20 draw calls, 2K textures; for an advertisement 500 KB, 30,000 triangles, 512 textures (publishing targets of version 1.0, 2020; B. Version 2.0 of 2025 has not published new ones yet).

**Count every pass.** Shadows and depth draw the model again. The demo's scene is 104,826 triangles. With full shadows on every frame it cost about a million. Rough skins for shadows, shadows redrawn only when a part moves, and leaving out what is off screen brought it to about 141,000 (tested).

**Levels of detail** are several versions of one model, chosen by size on screen. **Felt:** nothing, if it is right.
- **Halve or quarter** each time: 40,000, 12,000, 3,000 triangles.
- **Switch by height in pixels,** not by distance, so that a long lens and a large screen are treated properly. When most triangles fall under about 4 pixels in area, take the next (suggestion). Cards shade in blocks of 2 × 2, so tiny triangles pay several times over (*Real-Time Rendering*, 4th edition; B).
- **Give the switch slack** of 10 to 15%, or it flickers at the border.
- **Hide the change** in movement, behind something, or by a dithered fade over 150 to 250 ms.
- One hero object that is always large needs none. A row of forty does, along with instancing. three.js has `LOD` and `InstancedMesh`.

## 18. Checking the file

Run `node scripts/mesh.mjs model.glb --for product`: it gives cost, faults and the fix for each. Then run the Khronos glTF Validator until it gives no errors, and look at the file in **two** viewers. What only looks right in one is a fault in the file.

| You see | Cause | Fix |
| --- | --- | --- |
| Tiny or enormous | Centimetres or unapplied scale | Metres, apply scale |
| Holes from one side | Faces turned in | Recalculate outside |
| Dark or inverted dents | Green channel | Flip it, export again |
| Grey and flat, no metal | No surroundings to reflect | Light it: [light.md](light.md) |
| Everything like plastic | Data maps read as colour | Non-Color on all but colour and glow |
| Lines along seams | Padding too small | More padding, bake again |

A model is content. Give the canvas a text alternative that says what the thing is, and keep a still of the same view under it for browsers without WebGL.

## 19. Sources

Read for this file:
- Khronos: *glTF 2.0 Specification*, sections 3.3 to 3.8, https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html; extension registry and `KHR_gaussian_splatting`, https://github.com/KhronosGroup/glTF/tree/main/extensions; glTF-Blender-IO manual source, https://github.com/KhronosGroup/glTF-Blender-IO
- Khronos: *Real-time Asset Creation Guidelines*, 1.0 (2020, the numbers) and 2.0 (August 2025), https://github.com/KhronosGroup/3DC-Asset-Creation; *KTX Artist Guide*, https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md
- Tools: *gltfpack*, https://github.com/zeux/meshoptimizer/tree/master/gltf; *glTF Transform*, https://gltf-transform.dev/cli; *SPZ*, https://github.com/nianticlabs/spz
- Practice: Marmoset, *Toolbag baking guide*, https://docs.marmoset.co/?p=1383; 80 Level, *Full Photogrammetry Guide for 3D Artists*, https://80.lv/articles/full-photogrammetry-guide-for-3d-artists/; Poly Haven, https://docs.polyhaven.com/technical-standards/models

Summary or search extract only: Blender manual, Weighted Normal modifier; CGAL, *Meshing and Remeshing*; Adobe, *Substance Sampler, 3D capture*; three.js documentation for its loaders.

Known results, not read again for this file: Catmull and Clark, 1978; Garland and Heckbert, "Surface Simplification Using Quadric Error Metrics", 1997; Botsch and Kobbelt, "A Remeshing Approach to Multiresolution Modeling", 2004; Botsch et al., *Polygon Mesh Processing*, 2010; Akenine-Möller et al., *Real-Time Rendering*, 4th edition, 2018; Kerbl et al., "3D Gaussian Splatting for Real-Time Radiance Field Rendering", 2023.

## 20. Checks

- [ ] A model is needed: a photograph would not do. Filled black, the outline says what it is.
- [ ] Every edge that is seen is rounded, and the round is at least 1.5 pixels wide.
- [ ] One unit is one metre in the file, Y is up, and the lid turns on its hinge.
- [ ] Texel density comes from the closest view, and a chequerboard is even all over.
- [ ] Colour maps hold no lamp and no highlight.
- [ ] Metallic is 0 or 1. Green is roughness, blue is metallic, red is shade.
- [ ] Triangles are counted over all passes, and video memory from texture sizes, not file sizes.
- [ ] `mesh.mjs` passes for its job, the Khronos validator shows no errors, and the compressed file matches the master, close up, in two viewers.
- [ ] The right to scan, model or publish it is clear, and the file shows no inner parts it should not.
