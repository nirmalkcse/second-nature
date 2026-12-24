# Large format

*How to size, letter, colour and hand over signs, shop boards, vinyl banners, hoardings, vehicle sides and stands, so that they can be read from the street and come back from the shop right the first time.*

Posters, billboards and the first look are in [posters-outdoor.md](posters-outdoor.md); people finding their way, sign placement, Braille and exhibitions are in [environmental.md](environmental.md); ink, profiles and proofs are in [print-production.md](print-production.md). This guide is about boards people pass, and about the shop that makes them. Numbers marked (computed) come from `sn sign plan`; sizes by country are in `assets/large-format.json`.

## Contents

1. Settle these before drawing
2. Facing the reader, or flat along the road
3. How large must the board be
4. Letters that survive
5. Colour by day, at dusk, at night
6. Material and what it does to a design
7. Edges, eyelets and seams
8. Wind
9. Several languages on one board
10. Vehicles, stages, stands
11. The file
12. What each mistake costs
13. Judging it: check, see, pace it out
14. Sources
15. Checks

## 1. Settle these before drawing

Six facts decide the design. Five of them are found on the street, not on the screen.

| Ask | Because it decides |
| --- | --- |
| How far away is the furthest person who must read it, and do they walk or drive | Letter height, number of words |
| Does the board face them, or do they pass it from the side | Letter height, by a factor of up to six |
| How close can anybody come | Pixels, and whether small print has a place at all |
| What hides part of it: trees, parked vans, a counter, the stand's own base | Where the words go |
| Is it lit, and from the front or from behind | Which side is dark |
| Who makes it, on what roll width, with which finish | Seams, hem, bleed, the file |

```
sn sign plan --size 6x2m --distance 40m --finish hem,eyelets
sn sign plan --size 12x4ft --side on --lanes 2 --setback 3m --speed 50kmh --scripts tamil,english,hindi --place chennai
```

## 2. Facing the reader, or flat along the road

This is the mistake that makes most shop fronts unreadable from a car. The usual rule, 2.8 mm of capital for each metre, was made for a sign that faces the driver. A fascia lies flat along the road and is read at a slant of about 30 degrees, for a moment, by people looking ahead. The sign industry's own guide then uses a third of the reading index, 10 ft per inch instead of 30 (United States Sign Council Foundation, 2018, equation 1; grade **B**):

**inches = (lanes × 10 + setback in feet) ÷ 5.** In metric, mm = 16.7 × (lanes × 3.05 + setback in metres) (computed).

| Road and setback | Flat along the road | If the same metres faced the reader |
| --- | --- | --- |
| 1 lane, board at the pavement edge, 3 m | 101 mm | 17 mm |
| 2 lanes, 3 m | 152 mm | 25 mm |
| 2 lanes, 10 m | 268 mm | 45 mm |
| 4 lanes, 10 m | 370 mm | 62 mm |
| 5 lanes, 30 m of parking | 754 mm | 126 mm |

- **Busy streets take more away.** The same guide keeps 83% of the reading distance in a moderately busy street and 67% in a crowded one. `sn sign plan` prints all three heights.
- **The time is worse than the size.** A board 9 m across at 50 km/h can be read for about 1.1 seconds (computed from the guide's table 6). That is one word. So a fascia carries the name, large, and what the shop sells as a picture or a second word. The rest is for people on foot.
- **A small sign at right angles to the wall beats a larger flat one.** It faces both directions of the road, so letters a third as high are read from as far (index 30 against 10). Suggest it before enlarging the fascia, and check whether the street allows it.
- **Drivers who must turn in** need to see it earlier: add 4 to 6 seconds to slow down and turn (the same guide, table 2). `--turn` does the sum.

## 3. How large must the board be

Work from the letter to the board, not the other way round.

1. Take the letter height from section 2, twice over for the main line if there is room (estimate).
2. Set the words at that height. Their block may fill **at most 40% of the face**; the rest is the white that makes the block visible (USSC 2018; grade **C**).
3. If the board is fixed and the words do not fit, cut words. Never squeeze the letters.

A 6 × 2 m banner holds one line of 16 heavy condensed capitals 700 mm high, enough for more than 200 m (computed): see `templates/sign/banner.html`.

## 4. Letters that survive

- **Height is the plain letter,** measured on the finished board in millimetres: a capital H, a Tamil ட, a Devanagari न. Not the type size, which includes air.
- **Strokes.** The eye loses a stroke thinner than one minute of arc: 0.29 mm for each metre, so 12 mm at 40 m (computed). On woven banner nothing under 2 mm is safe at any distance (working value). A stem of a sixth to a quarter of the height reads well (convention); fashionable thin weights fail here first.
- **Condensed faces** buy height, and height is what distance asks for. The price is paid at a slant, where the letters are squeezed again to half their width. On a board flat along the road use a normal width; on one that faces people a sturdy condensed face is right.
- **Capitals or both cases.** A line all in capitals needs about 15% more height to be read as far (USSC 2018), because the words lose their outline. One to three words may be capitals; a sentence should not be.
- **Space the letters a little more** than on a page, never less: gaps close at distance (convention; [../typography.md](../typography.md)).
- **No outline, glow or soft shadow.** From far away they are a blur round the letter. They are always a repair for missing contrast: mend the contrast.
- **Pictures:** one, cropped hard, readable as a black shape. Five photographs read as none.

## 5. Colour by day, at dusk, at night

| Light | What happens | What to do |
| --- | --- | --- |
| Sun on gloss | A white veil lies over everything; dark colours turn grey | Matt laminate; a lightness difference of at least 40 of 100, better 50 (our line; [../color.md](../color.md)) |
| Overcast | Kind to everything | Do not judge the design in this light only |
| Dusk, unlit | Reds go nearly black, blues hold; hue differences vanish | Letters must differ in lightness: red on green or red on black is gone |
| Night, lit from the front | The middle is bright, the corners are not | Keep the name off the corners |
| Night, lit from behind | White ground glares and thins the letters | Dark ground, light letters. Let the board be dimmed; the sign guide's ceiling is 750 cd/m² (USSC 2018) |

- **Which pairs carry furthest.** In the guide's table black on white reads at 29 ft per inch, white on black at 26, yellow on green at 26 (Helvetica, lit from outside). The differences are small beside size: any pair with strong lightness contrast will do, so take the brand's.
- **Vinyl fades,** reds and yellows usually first (trade experience, unverified). Nothing that must be understood in two years may hang on a pale tint.
- **One colour for one thing.** On a street everything shouts. A single yellow plate that always means the same thing does more than four bright colours.

## 6. Material and what it does to a design

| Material | Use | It means |
| --- | --- | --- |
| Frontlit flex, about 440 g/m² | Most banners | The weave eats hairlines and small serifs |
| Backlit flex | Light boxes | Section 5, last row |
| Blockout | Two-sided banners | Without it the back shows through against the sky |
| Mesh | Scaffolding, fences | Letters over 100 mm, no faces near by (working value). Helps less against wind than sellers say |
| Printed textile | Stands, stages | No glare, softer blacks, folds small. The usual way out of PVC |
| Aluminium composite panel | Shop boards, site hoardings | Flat for years; joints every 1.2 or 1.5 m, so no letter across a joint |
| Perforated film | Shop and bus windows | About half is holes: name only; never over an emergency exit |

Weights and uses are makers' figures (reported, grade **C**). Some cities restrict PVC and thin plastic banners: ask. Put the date on a strip of its own and the banner can hang twice.

## 7. Edges, eyelets and seams

- **What disappears:** a hem 30 to 50 mm, eyelets about 50 mm, a pole pocket 100 mm top and bottom, a frame's lip about 45 mm, the base of a stand 75 to 150 mm. Shops differ; their sheet wins.
- **What stays clear:** words and logos keep 75 mm from the edge, or 5% of the short side if that is more (working value between three printers' sheets).
- **Bleed:** run the ground 50 mm past every side of a hemmed banner. On panels and stands 5 to 10 mm will do.
- **No thin frame near the edge.** Vinyl stretches as it is printed and pulled tight; one maker allows 1/2 inch for each foot (reported). A frame shows every millimetre. A border must be broad, or go.
- **Eyelets** at the corners and every 500 mm. More fixings, not thicker rope, spread the wind.
- **Seams.** Rolls are 3.2 m wide, some about 5 m (reported). If both sides of the board are longer, pieces are welded. Ask the width first, let the seam run between lines, and keep faces and small words off it.

## 8. Wind

A banner is a sail. The load is about 0.74 × v² newtons for each square metre, with v in metres per second (computed, drag 1.2). A 6 × 2 m banner carries about 250 kgf at 60 km/h and 700 at 100. That is a question for somebody who may sign for the wall and the ropes, not for a designer.

Slits hardly help: vents over 3% of a banner cut the load by about 2% in a wind tunnel (Mason and Roberts, 2016; grade **B**). What helps is a smaller banner, more fixing points, and taking it down before a storm.

## 9. Several languages on one board

- **The law may set the layout.** Tamil Nadu asks for Tamil, English and other languages at 5 : 3 : 2; Karnataka for 60% Kannada in the upper half; Maharashtra for Marathi no smaller than the rest; Quebec for French at twice the space; Dubai for Arabic above English. Each row in `assets/large-format.json` has its date and how sure we are. Laws change and are applied street by street: **ask the local authority, and write down who answered.**
- **Measure letters, not type sizes.** At one type size a plain Tamil letter is about a sixth lower than a Latin capital, a Kannada one an eighth taller (measured in the faces of Windows). Set in equal points, 5 : 3 comes out as 4 : 3.
- **Start with the longest line in the script the law puts first.** At 5 : 3 a Tamil name can be three times as long as the English (measured on six shop phrases). It decides the height of everything else.
- **Give every script a real weight of its own.** A bold Latin logo over a thin default Tamil says who matters.
- **Do not cut, slant or space out** a script that joins or stacks: Arabic, Devanagari, Kannada, Tamil. An effect drawn for Latin stays with the Latin.
- **A native reader checks the finished artwork,** not the text file: old fonts and drawing programs still break conjuncts and vowel signs. No machine translation goes on a wall unread.

The template `templates/sign/board-multilingual.html` does the sums for 5 : 3 : 2 and for 60 : 40.

## 10. Vehicles, stages, stands

- **Vehicles:** draw on the template of the exact model, at a tenth or a twentieth. No word across a handle, a door gap, a wheel arch or a sliding door. The back is read longest, at a few metres, in a queue: a sentence can live there. The side is read like a board flat along the road.
- **Bus sides** are one long line. London's superside shows 6,056 × 601 mm in four sections (Global, December 2025).
- **Stage backdrops:** speakers hide everything from about 1.2 to 1.9 m above the stage. Title above that, small marks repeated so that one stands beside every head, matt surface, no fine lines, which flicker on camera (convention).
- **LED walls:** draw at the wall's own pixels, millimetres ÷ pitch. A 6 × 3 m wall of 3.9 mm cabinets is 1,536 × 768 (computed).
- **Stands:** everything needed above 900 mm from the floor, name at eye height. `templates/sign/rollup.html`.

## 11. The file

- **Pixels follow the nearest eye:** 87 ÷ metres is the most anybody sees; send twice that, never under 50 (proposal; Germany's large posters ask for 50, American billboards accept 18 to 25). `sn sign plan` prints the number and the width in pixels.
- **Scale:** at full size up to 5 m, at a tenth above it, because PDF pages end at 5,080 mm. At a tenth, 50 ppi becomes 500. Say the scale in the file name.
- **PDF, type in outlines, pictures inside,** in the shop's CMYK profile. Keep the live file.
- **A name nobody has to ask about:** `kestle_quay_W6000xH2000mm_10pct_front_v3.pdf`.
- **A one-page proof beside it** with the size, the scale, the side that is up, the finish and the hidden edges in writing.

## 12. What each mistake costs

A web page is mended in a minute. A board is found wrong when it hangs. In order of what is lost:

| Mistake | Lost | Caught by |
| --- | --- | --- |
| Wrong proportion or scale | The whole print | `sn sign check`, the proof with sizes |
| A misspelt or broken word in a script nobody in the room reads | The print, and the welcome | A native reader on the finished artwork |
| Letters sized for the screen | The print works and the board does not: nobody tells you | `sn sign see`, pacing it out |
| Letters against the law of the place | A fine, a new board | A question to the authority before the quote |
| Live type sent without its face | Print again | Outlines; `sn sign check` on the PDF |
| A word in the hem, under the base, across a door | Print again, or live with it | Hidden edges on a guide layer |
| A picture too small | A soft board | `sn sign check` |
| Too much sail | Ropes, wall, people | Somebody who signs for the fixing |

## 13. Judging it: check, see, pace it out

```
sn sign check banner.html --size 6x2m --distance 40m --finish hem,eyelets
sn sign see   banner.html --size 6x2m --distance 40m --light glare
```

`check` measures the artwork: letters, words, contrast, strokes, hem, seam, pixels, type, frame, law. `see` draws the board at the size it has from there on a screen 60 cm away, then closer with only the detail that reaches the eye, for normal sight and for the weakest sight a driver may have. **It is a model of size and blur.** Glare, dusk and night in it are estimates; it knows nothing of traffic, dirt, trees or the shop next door.

So do the last test on the street. Print the name at full size on taped sheets, hang it, walk to the far distance, and ask somebody who has not seen it. If it is a board for drivers, look from a moving car, as a passenger.

Finished examples: `templates/sign/banner.html`, `rollup.html`, `board-multilingual.html`.

## 14. Sources

United States Sign Council Foundation, sign legibility guide, 2018 (read in full: equations, index and time tables, street factors, 40% rule, night ceiling). Mason and Roberts, wind-tunnel study of vented banners, 2016. Ellerhold data sheet for the 18/1 poster; Global superside sheet, December 2025; OAAA print sheet, 2016. Laws: rows and dates in `assets/large-format.json`, most of them from newspapers, not from the gazette (reported). Not found: any study of the best size ratio between scripts, and prices, which differ too much between towns to print here.

## 15. Checks

- [ ] The furthest reader, the nearest reader and the side they come from are written down.
- [ ] A board flat along the road was sized with the side-on equation, not with 2.8 mm for each metre.
- [ ] Drivers can read all the words meant for them in the time they have.
- [ ] The words fill at most about 40% of the face.
- [ ] Every line differs from its ground by at least 40 steps of lightness, in one tone, without glow or outline.
- [ ] No stroke is thinner than 0.3 mm for each metre, or 2 mm on banner.
- [ ] Nothing needed lies in the hem, the frame, the base, on a seam or on a joint; there is no thin frame.
- [ ] The local rule on languages was asked for, not looked up; a native reader saw the finished artwork.
- [ ] The file is in the board's proportion, at a stated scale, with outlined type and enough pixels for the nearest eye.
- [ ] Somebody who may sign for it looked at the fixings of anything over about 3.5 m² (200 kgf at 100 km/h, our line).
- [ ] `sn sign check` is clean, `sn sign see` was looked at, and the name was paced out at full size.
