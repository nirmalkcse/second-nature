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
