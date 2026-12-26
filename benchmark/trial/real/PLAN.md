# Things that have to look real: the plan, written before the pictures were looked at

*25 December 2026. The renders had been started when this was written; none had been looked at.*

## 1. Every lamp set-up, and things in different materials

`sn real object` gives a sheet for a thing and a scene to start from: the thing as a plain solid, its material in numbers, and one of seven lamp set-ups. 22 of those scenes are drawn with `assets/trace.js` exactly as the sheet writes them: 19 things across metal, glass, glazed and matt ceramic, plastic, paper, wood, cork, fruit, wax, cloth and leather, and three things under a set-up that is not their own, so that all seven set-ups are seen and a wrong one can be told from a right one.

I look at each picture and write down what is wrong: a lamp that does not do what its line says (the outline of glass drawn in black, the strip of light down the edge of a glossy thing, the weave of cloth raked by a low lamp), a material that reads as another, burnt or sunk exposure. What is wrong in the sheet's own numbers or lamps is repaired and drawn again. What a plain solid cannot show (a handle, a stalk, a seam) is not a fault of the lamp and is listed as a limit.

This is my eye on small software renders (400 by 300, 64 samples). It is a review, not a measurement.

## 2. The numbers against sources that were read

Every density in `assets/materials.json` and every size and mass marked "standard" in `assets/objects.json`, with ten of the "typical" ones, is looked up on a page that is fetched and read. Each gets a mark in the file: read and agrees, read and corrected (with the source), or not read. Reported: how many of each.

## 3. A blind test against photographs: prepared, not run

Prepared for people, since whether a picture passes for a photograph is theirs to say:

- **Photographs** of single everyday things on a plain ground, from collections whose licence allows it (public domain or CC0), each kept with its page, author and licence.
- **Renders** of the same kinds of thing from the sheet's scene.
- A page that shows one picture at a time, at one size, and asks: photograph, or made by a computer? Half are each.

| If, of the renders | Then |
| --- | --- |
| people call at least 40% photographs, with 15 or more people | the renders pass for photographs about as often as not |
| 15% or fewer | they do not pass: the claim stays "a starting scene, not a photograph" |
| between | unclear |

How often people call a real photograph a photograph is reported beside it: without that, the figure for renders means nothing.

**What I expect, said beforehand:** they will not pass. The scene is a plain solid on a table; `references/real.md` already says that the last tenth is modelling and wear. The test is worth preparing because it puts a number on that.

## How parts 1 and 2 came out

*Added on 25 December 2026. Nothing above was changed. Part 3 is still only prepared.*

**The pictures.** 22 scenes drawn; all seven lamp set-ups seen. What I found, looking:

| Fault | Seen on | What was done |
| --- | --- | --- |
| A solid cylinder stood half its height above the table, with its shadow under it | wine cork, pencil, tealight, coin | repaired: the renderer's cylinder already stands on its base, and the sheet lifted it again |
| A flat thing was framed by its width, so the lens stood too near and nothing was sharp | house key | repaired: the lens and the lamps go by the longest side |
| The flat top of a metal thing was dark or greenish: the tent had a roof and one side, and the top reflected the dark room behind | house key, coin | repaired: the tent has a far wall |
| An apple and a banana were made of lemon, an egg of bone | apple, banana, egg | repaired: three materials added, colour guessed and marked so, density read |

Drawn again after the repairs, the six stand on the table, in frame and sharp.

Not repaired, and why:

- **A thing has no colour of its own.** A tennis ball and a football come out the grey-white of undyed wool and leather. The sheet takes colour from the material; the thing's own colour is the user's to give.
- **Plastic comes out matt.** A toy brick and a golf ball are drawn at the middle of the range written for the plastic, under a lamp meant for gloss, and show no strip of light. The range is an estimate; I did not move it on the strength of two small pictures.
- **Glass is speckled** at 64 samples: noise, not the lamp.
- **Every thing is a plain solid.** A wine glass is a tube and an egg stands on its end. The sheet says so; it is a scene to start from.

The two glass set-ups did what their lines say (the outline dark against a bright panel, light against a dark ground), the hard low lamp for cloth gave a sharp line between light and dark, the window for food a soft one, and the strips showed on the can.

**The numbers.** Every density in the file (59) was held against a table or a data sheet that was opened and read: 58 agreed within the allowance, one was corrected (wall paint, 1300 to 1400: three makers give 1.41 to 1.46 kg a litre). Three were added from what was read (apple 860, banana 960, eggshell 2530). Of the things, the 7 whose size is laid down by a rule and 10 typical ones were held against the rule book, a maker or a seller: all 17 agreed. 25 typical things were not checked. Each figure that was read names its source in the file (`density_read`, `read`).

Close to the line and left as they are: orange (ours 950, one study gives 999 to 1046), skin (1050 against 1100). Not in any source read: the mass of a bank card, the thickness of a sheet of paper, the mass of one cork and one tealight (worked out from packs).

## Part 3 as prepared

*Added on 25 December 2026. Not run: no person has seen it.*

Ten photographs and ten renders of the same ten kinds of thing: a mug, a tumbler, an apple, an egg, a lemon, a brick, a coin, a key, a tennis ball, a pencil. The photographs are from Wikimedia Commons, each dedicated to the public domain under CC0 1.0 as its own page says; page, author and licence of each are in `phototest/key.json`. The licence was read from the text of each file's page, since the Commons interface for programs refused the requests that day. Two that had been found were left out because they show a maker's label (a drinks can, a stamped cork). The renders are the sheet's own starting scene from `sn real object`, drawn by `assets/trace.js` at 640 by 480 with 160 samples, after the repairs above.

All twenty were cut to 800 by 600 the same way and saved alike, under names that say nothing. A private page shows them one at a time in an order drawn by lot and asks: a photograph, or made by a computer? It gives a code at the end; `phototest/count.mjs` reads the codes against the key.

**What I expect, as before: they will not pass.** Seen side by side on my own sheet, the photographs are a red mug with a handle against a wall, a cut-glass tumbler, a dented egg; the renders are a white tube, a clear tube and a smooth ball on one brown table. The lamp and the material hold; the thing is a plain solid. The test will say how far that is from a photograph in the eyes of people, which is the number `references/real.md` lacks.

## Part 3 as people answered it so far, and a second set of renders: the plan, written before they are made

*Added on 25 December 2026.*

**So far:** two people have done the page. Renders called photographs: 0 of 20. Photographs called photographs: 19 of 20. By the rule above that is "they do not pass", on two people where the rule asks for fifteen. It is what was expected and it is fair: the ten renders are plain solids on one table.

The owner then named what a picture needs to pass. Held against what the renderer (`assets/trace.js`) and the starting scene of `sn real object` do today:

| What the owner named | In the renderer | In the starting scene today |
| --- | --- | --- |
| Shadow softness from the size of the lamp; light that falls off with distance | yes: lamps are surfaces with a size, and the tracer follows the light | yes |
| Colour of light in kelvin | no: a lamp is three numbers | no |
| A rim or back light; a little haze behind | a second lamp can be set; haze only inside clear solids | no |
| Roughness that wanders, glints, worn edges, dirt in hollows | a material can carry its own colour change and its own relief | **no: one colour, one roughness** |
| Metal against non-metal | yes | yes |
| Real scale; edges a little round | yes: every solid can be rounded, and `sn real` gives the radius for each material | partly: the radius is used, the shape is a plain solid (a mug without a handle, a key that is a slab) |
| Focal length, depth of field | yes | yes, from the lens line |
| Bloom, grain, darker corners | glare, grain and darker corners, each a number | left at their defaults |
| Colour fringes at the edges of the frame | no | no |
| Nothing repeated, nothing dead centre, small faults | nothing stops it | **no: every thing stands upright in the middle, alone** |

So the lamp and the lens are there, and what is missing is the thing itself: its shape, its surface, how it lies.

**What is to be made:** the same ten things again, each with its real shape (the mug has a handle, the pencil has six sides and a point and lies down, the coin has a rim and a face, the key has a bow and cuts), a surface that carries the wear its material is known for, a pose that is not upright and centred, a ground that is not one flat colour, a lamp given in kelvin, and the lens faults a camera leaves. Whatever is learned goes into `sn real object`, so that its starting scene carries it: a second set made by hand that the engine cannot make again would prove nothing about the engine.

**The measure and the rule are the ones above**, on a new page with the same ten photographs and the ten new renders: at least 40 in 100 of the renders called photographs, with fifteen or more people, passes; 15 or fewer does not; between is unclear. Until fifteen people have done it, the figures are given with the number of people and nothing is claimed.

**Before any person sees them** I look at each new render beside its photograph and say what still gives it away. That is my eye and proves nothing; it decides only whether the set is worth people's time.

**Known beforehand:** the renderer runs here without a graphics card, so each picture takes minutes and the set cannot be large. Its scattering is an approximation. Fur, felt and cloth are beyond it: the tennis ball will be the weakest.

## The second set, as made: what my eye says, before any person has seen it

*Added on 25 December 2026.*

The ten were drawn again from the same one line each (`sn real object "<thing>"`), by the engine's own starting scene after it was changed, at 640 by 480 with 72 samples and the lens faults the scene names. Nothing was mended by hand in any picture.

What changed in the engine: the real shape of these ten things; for every class of material a surface that varies in colour, in shine and in relief; the thing lying where it would lie, turned, off centre; a board with its grain and a wall behind in place of one flat colour; a wider lens opening; a lamp's colour from kelvin (`sn real light`).

Held beside the photographs, by me:

| Thing | What still gives it away |
| --- | --- |
| Apple, egg, lemon, tennis ball | least: at a glance they could be taken for photographs. The ball has no fuzz at its edge |
| Mug, tumbler | a white mug with nothing on it; the glass stands before a band of plain white |
| Brick | its edges are clean and its faces even: no chipped arris, no frog, no mortar |
| Coin | the face is a texture, not a figure and a number |
| Key | pale and even, like a toy: no stamped maker's name, no worn plating |
| Pencil | plain: no printed grade, no ferrule, no bite marks |
| All ten | the same board, the same wall, the same lamp from the same side, and no grain in the picture: seen one after another they read as one set made in one place, which ten photographs by ten people do not |

So the surface and the shape are no longer what gives them away first; what is printed, stamped and written on real things is, and the sameness of the set.

**The page for people is made** (the same ten photographs, these ten renders, an order drawn by lot, codes that begin `P2-`). Its key and its counter are in `phototest2/`. The rule is the one above. No person has done it yet.

## The second set, the first person

*Added on 25 December 2026.*

One person has done the second page: renders called photographs 0 of 10, photographs called photographs 10 of 10. That is one person where the rule asks for fifteen, and it may be somebody who had seen the ten renders named as renders on another page beforehand.

It is still a plain answer to what my eye said above: I wrote that four of the ten could pass at a glance, and none did. A perfect score both ways also says that the tell is an easy one. The likeliest is the one already named: all ten stand on the same board before the same wall under the same lamp, so whoever spots one has spotted ten.

## Measured, since my eye was wrong: the photographs against the renders, and a third set

*Added on 25 December 2026.*

The owner said what the second set lacks: the right colours, surfaces that are not glossy, believable texture, the background, and the angle it is seen from. Rather than judge by eye again, the twenty pictures of each page were measured alike (`measure.cjs`: every picture at 400 by 300, in CIE Lab):

| Average of ten | Photographs | Second set | Third set |
| --- | --- | --- | --- |
| Brightness (L, 0 to 100) | 64.5 | 40.4 | 59.6 |
| How much colour (chroma) | 17.4 | 18.9 | 7.2 |
| Cast toward yellow (b) | 12.4, from 0.2 to 27.8 | 17.8, all between 13 and 21 | 5.5, varied |
| Burnt highlights, share of the picture | 7.9% | 0 | 0 |
| Fine detail (mean change against the four neighbours) | 5.6 | 1.0 | 2.1 |

The second set was far too dark, carried one warm brown cast in all ten pictures (one board, one wall, one lamp), and had a fifth of the fine detail of a photograph. Its "colour" was that cast, not the things.

**The third set** is again the engine's own starting scene for each thing, changed in the engine: one of five grounds for each thing (white paper, linen, pale wood, concrete, slate), chosen from its name and its lightness; a lamp that is neutral, a little warm or a little cool; each thing seen from its own angle (looked down on when it lies flat, met near its own height when it stands); surfaces duller and rougher, with finer relief; worn metal darker; and, in the cut for the page, the grain a camera leaves.

**What the numbers say about the third set:** it is as bright as the photographs and no longer of one cast. It has less than half their colour and less than half their fine detail, and nothing in it burns out. So I expect it to fail again, and say so before anyone has seen it. The metals are the weakest: seen from above they reflect an empty sky and read as cream plastic.

**What this renderer cannot give,** and the guide already says so (`references/real.md`, section 3): a surface built from noise is not the surface of a lemon, and a shape built from a few solids is not a key. For a thing that exists and is hard to model the guide names a scan. That route has not been tried here.

The third page (codes begin `P3-`), its key and its counter are in `phototest3/`.

## The scan route: the plan, written before anything is fetched or drawn

*Added on 26 December 2026. The owner said to try it.*

`references/real.md` says that a thing which exists and is hard to model should come from a scan. That has never been tried here. This tries it, as a route and not yet as a part of the engine: if it passes, the engine learns to prepare it; if it fails, the guide's sentence is corrected.

**What is made.** Eight to ten everyday things for which a scanned model with its own measured surface exists under CC0 (Poly Haven: fruit, bread, a ball, a tool). Each is drawn in a browser by a common open renderer for such models (three.js), lit by a photographed surrounding (an HDRI, CC0, from the same library), standing on a scanned ground (CC0), with a shadow and a lens blur built up from many passes. No picture is mended by hand. Which model, which surrounding and which ground each picture uses is written down with its licence.

**What it is held against.** Photographs of the same kinds of thing, public domain or CC0, each kept with its page, author and licence as before. Kinds must match one for one, so that nobody can tell the two apart by what is shown.

**Measure and rule:** a new page (codes begin `P4-`), the same question, the same rule as above: at least 40 in 100 of the renders called photographs with fifteen or more people passes; 15 or fewer does not; between is unclear. With fewer people the figures are given with their number and nothing is claimed. The pictures are also measured with `measure.cjs` beside the photographs before any person sees them, and I say then what I expect.

**What this can and cannot show.** It can show whether the guide's advice holds: a scan in an ordinary renderer passes or does not. It cannot show that Second Nature makes such pictures: the shape and the surface are somebody's scan, and the engine's part is the light, the ground, the lens and the checking. That is said with the result either way.

**Known beforehand.** No graphics card here: the renderer runs in software, so the pictures are small and the passes few. The renderer does not follow light that bounces between things; the shadow is built from many lamps, which is an approximation.

## The scan route: what was made, and what the numbers say before anyone has seen it

*Added on 26 December 2026.*

**Made.** Ten scanned things from Poly Haven (an apple, a lemon, a bunch of bananas, a croissant, an avocado, a pomegranate, an onion, a sweet potato, a baseball and an old adjustable wrench), each in one of four photographed rooms and on one of seven scanned grounds, 800 by 600, 192 passes, between 54 and 97 seconds a picture in software. Every model, room and ground is CC0 and is listed with its page and authors in `scan/used.json` (which also lists one ground that the final ten do not use); the settings of each picture are in `scan/set/set.json`; the page, its key and its counter are in `phototest4/`. The scripts are in `scan/` (`fetch.mjs`, `render.html`, `render.cjs`, `batch.mjs`); the 160 MB of assets and three.js 0.160.0 are fetched beside them and are not kept here.

**Held against** ten photographs of the same kinds: eight CC0 and two released into the public domain by their authors, each with its page and author in the key. Three are weaker matches and are kept all the same: the onions are three and the scan is one, the photographed avocado is ripe and brown, and the photographed wrench is a modern steel one. The baseball's CC0 rests on Wikimedia Commons' statement about pictures taken over from Unsplash before June 2017, and its maker's name can be read on it. Four of the photographs are cut out on white (apple, lemon, avocado, sweet potato); no render is.

**The first ten were not good enough, and I changed the drawing before any person saw them.** That is allowed by the plan (the pictures are measured beside the photographs first) and it is said here so that nobody takes the final ten for a first try. What looking and measuring found:

- The things stood small in the middle of the frame: their size was taken from a loose box. Now it is taken from their points, and each fills most of the frame.
- There was no shadow on the ground. The version of the renderer used here ignores the setting that dims the room's own light, so that light, which casts no shadow, drowned the lamps. Now every pass has one lamp, drawn from the photographed room in proportion to its brightness there and with its colour, so all of the light casts shadows.
- The lamp stood on the wrong side: my formula for where the room is brightest was mirrored. A mirror ball showed it (the lamp's glint has to sit on the lamp's reflection).
- Long things balanced on an end. They are now laid on their broad side, found from where their points are.
- Three grounds were too coarse for a close view (one tile of the concrete is three metres wide, under a fruit of eight centimetres). Four finer grounds were added, each drawn at its real size.
- Undersides were black, because the renderer follows no light that bounces. The ground now sends up about half of what a lit ground of its colour would.
- The colour was weak after the renderer's tone curve. It is raised by a fifth, which is the kind of thing a camera does.

No picture was touched by hand, and the same script draws all ten.

| Average of ten | The photographs of this page | Scans, first try | Scans, as shown | Third set (the engine's own, for comparison) |
| --- | --- | --- | --- | --- |
| Brightness (L, 0 to 100) | 53.8 | 60.7 | 46.1 | 59.6 |
| How much colour (chroma) | 24.3 | 15.5 | 21.6 | 7.2 |
| Cast toward yellow (b) | 18.4 | 14.0 | 16.2 | 5.5 |
| Burnt highlights, share of the picture | 12.7% | 0 | 0 | 0 |
| Black, share of the picture | 4.7% | 0.3% | 2.7% | not measured then |
| Fine detail | 5.7 | 3.4 | 3.3 | 2.1 |

**What I expect, written before anyone has seen the page.** This is the nearest set so far: the colour is close to the photographs', the things have real shapes and real skin, and they stand on the ground with a shadow. I expect some of the renders to be taken for photographs, which happened in none of the thirty judgements so far. I do not expect forty in a hundred. What still tells: every render shows one thing alone and whole on a clean table, where the photographs have a plate, a napkin, three onions, grass and a maker's mark; the renders are softer (fine detail 3.3 against 5.7); nothing in them burns out; and the sweet potato's skin is smeared. My eye said four of ten once and the answer was none, so this is a guess and is marked as one.

**What this is not.** These pictures were not made by `sn real` or by `assets/trace.js`, and Second Nature gets no credit for the shapes or the surfaces: they are other people's scans. What was added here is the staging (light from the room with its shadows, a ground at its real size, a lens, the camera's grain) and the measuring. `sn real` is unchanged. If the page passes, the next step is for the engine to prepare such a scene; if it fails, the guide's sentence on scans is corrected.

**Not checked.** No person has done the page. The pictures were looked at by me only. The renderer is not a path tracer: light between things is not followed, and the ground's bounce is a stand-in.
