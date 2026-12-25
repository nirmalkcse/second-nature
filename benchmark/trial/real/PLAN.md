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

