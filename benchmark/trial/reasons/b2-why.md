# Why this design is as it is

13 decisions. 10 rest on something a reader can check, 3 on the usual taken as given, 0 on a word alone.

A reason written down is not thereby a good one. This says what each decision rests on, so that it can be checked: `sn job verify`.

## Brief

### It is read as: Poster.

- **Why:** The request names it: "poster".
- **Decided by:** sn start, 2026-12-25 15:07
- **Rests on:** the library: assets/packs/poster.json [f73f53d17c32]; the words of the person who asked: "a poster for the swimming gala"

### The work is to stand out.

- **Why:** The request does not read as a small change to something that is already there.
- **Dropped:** to fit in · to renew
- **Decided by:** sn start, 2026-12-25 15:07
- **Rests on:** the words of the person who asked: "a poster for the swimming gala"

### Size: probably 1189 × 1682 mm, bleed 3 (Poster, 2A0; or Poster, US 18 × 24 in, Poster, US 24 × 36 in).

- **Why:** No size was given. Poster, 2A0 is the nearest format in the table for these words; it is a guess, and one word changes it.
- **Dropped:** Poster, US 18 × 24 in · Poster, US 24 × 36 in · Film poster, US 30 × 40 in
- **Decided by:** sn start, 2026-12-25 15:07
- **Rests on:** the library: assets/formats.json [0235c194076b]; the usual, taken as given

### Asked once: When this works, what does the person do next?

- **Why:** It is the one question put for this kind of work. If nobody answers, the work goes on with: the action the current version leads to; else the one that makes the owner money or time.
- **Decided by:** sn start, 2026-12-25 15:07
- **Rests on:** the usual, taken as given

### How far away is the first look, and for how long? Taken as: across a room, ten seconds.

- **Why:** Nobody said. This is what is taken for this kind of work when nobody says, and it is told with the result so that one word changes it.
- **Decided by:** sn start, 2026-12-25 15:07
- **Rests on:** the usual, taken as given

### How far from the usual may it go? Taken as: clearly ours; familiar for tools used all day.

- **Why:** Nobody said. This is what is taken for this kind of work when nobody says, and it is told with the result so that one word changes it.
- **Decided by:** sn start, 2026-12-25 15:07
- **Rests on:** the usual, taken as given

### Seen first: the word SWIMMING racing up the pool, with GALA under it. Second: the day and time. Last: the place and how to get in. Feel: bracing. True only here: eight lanes, and the fastest swimmers seeded in the middle

- **Why:** Whoever reads only the first line must have the news, so the title is the picture and nothing is put before it. Date, place and entry were not given, so they stand as marked examples the owner fills in
- **Dropped:** a joke or a slogan before the news · a photograph or clip art of a swimmer, a splash, waves, goggles, medals: the usual version
- **Decided by:** the maker, 2026-12-25 15:13
- **Rests on:** the library: assets/packs/poster.json [f73f53d17c32]

### Size: A2, 420 by 594 mm, 3 mm bleed

- **Why:** A gala poster hangs on a school or leisure-centre noticeboard and is read across a corridor; 2A0, the first guess, is a hoarding. A2 is the size the poster card names and scales to A3 and A1 without a change
- **Dropped:** 2A0, 1189 by 1682 mm · US 18 by 24 in
- **Decided by:** the maker, 2026-12-25 15:13
- **Rests on:** the library: assets/packs/poster.json [f73f53d17c32]

## Directions

### The seeded final: eight letters of SWIMMING, one in each of eight lanes, pushed off the wall and stretched as far as each has swum, the fastest in the middle lanes

- **Why:** It is the only one of three roughs that a rival event could not use: a pool has eight lanes, the word has eight letters, and finals are seeded with the fastest in lanes 4 and 5, so the field makes an arrowhead. The words are the picture, so no image is needed
- **Dropped:** A, the waterline: GALA bent where the water starts. Any water poster could do it, and the bend hurt the one word that must be read · B, the black line and its T on the pool floor: the type hid the line, and from far off it was a blue poster with white words
- **Decided by:** the maker, 2026-12-25 15:13
- **Rests on:** a file to open: roughs/roughs.png [dcad6c22f67a]; the library: assets/packs/poster.json [f73f53d17c32]

## Base and rules

### Colour: the swim-lane palette. Pool blue ground, navy letters and deck, white floats and GALA, red only on the floats of the last five metres

- **Why:** Two colours hold the design alone, as the poster colour rule asks: pool blue and navy, with the largest step of lightness at the wall, so the shape survives dusk and a grey copy. Red is where a real lane rope is red, and nowhere else
- **Dropped:** red words on the navy deck: 2.6 to 1, too faint to read · a gradient or a water texture: the usual version
- **Decided by:** the maker, 2026-12-25 15:21
- **Rests on:** a measurement that can be run again: sn look index.html --kind poster (came out clean: "SEEN   index.html   a poster, 900 × 1340"); the library: assets/packs/colour.json [790f7ed7e4d8], assets/packs/poster.json [f73f53d17c32]

### Lettering: both title words drawn as shapes, one line of constant weight with round ends; small words in a stack of faces each machine already has

- **Why:** The library's pairing for swimming is League Spartan, which is not on this machine and may not be fetched. Drawn letters are the same on every machine and can stretch along a lane, which a font cannot do without thickening its cross strokes. No font is embedded, so there is no licence to settle
- **Dropped:** League Spartan 800 from the network · the title set in the machine's own sans and scaled tall
- **Decided by:** the maker, 2026-12-25 15:21
- **Rests on:** a measurement that can be run again: sn type check index.html (came out clean: "0 broken, 0 tired, 1 file read. Each rule is read by itself: inherited fonts and sizes are not followed."); the library: assets/packs/type.json [d55767e77978]

## Build

### Date, time, place, entry and who to ask stand as marked examples, with a bar that asks the owner for them

- **Why:** Nobody gave them and they may not be invented as facts. Each has a dashed line under it; pressing it asks the question; the saved page has no marks. Tried here with long answers: they stay on the sheet and off the title
- **Dropped:** leaving them out: a poster without a date is not a poster · plausible details set as if true
- **Decided by:** the maker, 2026-12-25 15:21
- **Rests on:** a measurement that can be run again: sn words index.html (came out clean: "21 words on the page, 21 of them in the first view.")

- **Measured:** `index.html`, version 5, SHOW: nothing that stops it, 2 small things left (sn next, 2026-12-25 15:21, mark `eb695ef565cf`)

## Review

### Overruled two notes of sn next: 'the largest type is only 2.6 times the usual' and 'at 200 px the largest words cannot be read'

- **Why:** The check measures words set as text. Here the title is drawn: the letters of SWIMMING are 201 to 357 mm tall and GALA is 98 mm on the A2 sheet, against 22 mm for the date. In the 200 px picture on its own sheet both words can be read. Its other checks pass: stop 1 is seen first, in colour and in grey
- **Dropped:** setting the title as text so that the check can count it
- **Decided by:** the maker, 2026-12-25 15:21
- **Rests on:** a measurement that can be run again: sn look index.html --kind poster (came out clean: "SEEN   index.html   a poster, 900 × 1340"); a file to open: .second-nature/next/index-html/seen.png [033c7389325b]
