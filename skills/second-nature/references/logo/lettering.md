# Setting and drawing a name

*A wordmark from a typeface to finished letters: choosing the voice, spacing by eye, changing one thing, matching a symbol, and the licence.*

`scripts/logo.mjs letters` opens a font file (TTF, OTF, WOFF, variable), sets the name with the font's own kerning, evens the white between the letters, and writes outlines. Faces and how they sound are in [type/voices.md](../type/voices.md) and [type/faces.md](../type/faces.md); drawing a whole alphabet is in [type-design.md](../disciplines/type-design.md).

## Contents

1. Choose the voice
2. Set it
3. Space it
4. Change one thing
5. It has to be read
6. A name beside a symbol
7. Initials and monograms
8. Other scripts
9. Licences
10. Checks

## 1. Choose the voice

Say what the brand would sound like reading its own notice aloud, then look for letters that sound so. Compare the actual name, not an alphabet: a face lives or dies on the six letters you need.

| Look at | It says |
| --- | --- |
| Contrast between thick and thin | High: ceremony, fashion, print. None: signs, machines, software |
| The ends of strokes | Cut square, sheared, flared, round: tool, blade, brush, marker |
| Width | Narrow: posters, urgency. Wide: ease, distance, engines |
| The openings of a, c, e, s | Closed: compact, stern. Open: clear at small sizes |
| Capitals or lowercase | Lowercase was read as friendlier and capitals as stronger in two studies (B, one team) |
| The odd letter | R, g, a, y, Q carry most of the character. Is it in the name? |

What everyone picks this year is the wrong place to start: `node scripts/type.mjs pair` lists faces by what they do and which are worn out.

## 2. Set it

```
node scripts/logo.mjs letters "Halden" --font Face.ttf --out name.svg
node scripts/logo.mjs letters "Halden" --font Variable.ttf --axes wght=620,wdth=88 --out name.svg
```

A variable font lets the weight be chosen to match the symbol exactly rather than nearly. The command prints the axes a font has.

## 3. Space it

A font is spaced for paragraphs. A name of six letters at a metre wide is not a paragraph.

- `--even 0.5` moves the letters halfway towards equal white between them; 1 goes all the way, which is often too far for a face with character. The command prints the white in each gap, so you can see the odd one.
- `--nudge 2:-12` moves the gap after the third letter (the count starts at 0) by thousandths of an em. Use it last, by eye.
- `--track -10` opens or closes the whole word. Large and heavy: closer. Small, light or in capitals: more open.

How to see it: look at three letters at a time and cover the rest; then turn the word upside down; then look at it blurred on the sheet. Trouble comes from the same pairs: LA, LT, TA, AV, RA, KA, TO, and a round letter beside an upright. Set the widest gap that cannot be avoided first, then bring the rest to it.

## 4. Change one thing

This is for a name that stands alone. Beside a symbol that carries the idea, leave the letters plain: one idea at a time. An unchanged typeface can be bought by a competitor. One change makes the name its own; three make it a costume.

- **Join two letters** that want to touch: tt, ft, ct, ry, LA, OO.
- **Cut** all ends at one angle, taken from something in the brief.
- **Take away** what the eye fills in: a crossbar, a stem, a dot. Broken letters were seen as more innovative and less trustworthy (B, one team), so not for a bank or a clinic.
- **Lengthen or drop** one stroke.
- **Redraw one letter** from the subject, with the stroke and corner of the rest.
- **Close or open** the shape of the counters.

Then make the change agree with everything else. If one end is cut at 12 degrees, every end is. If a letter was redrawn, its thick and thin must match its neighbours.

The outlines in the file are ordinary paths: take one letter's `d` into a drawing file with `path('…')`, change it with `cut` and `join`, and put it back.

**For a stencil**, every closed letter needs a bridge, or its middle falls out. `logo.mjs letters "<name>" --font face.ttf --stencil 70` opens them all at one width (70 is about a tenth of the height of a small letter; go wider for small stencils and thick card). A `|` in the name starts a new line, and `--lead` sets the distance between baselines in capital heights (1.5 unless you say; under about 1.3 the lines touch). `logo.mjs test` says what would still fall out.

## 5. It has to be read

A name nobody can read is a picture of a problem. Order of importance: legible, then contrast, then hierarchy, then clever.

- Ask five people who have not seen it to read it aloud. Watch for the second word they say.
- A cut or a colour change through a word must fall between syllables. It will be read as a break wherever it falls.
- Swapped letters are read as the nearest letter: an A without its bar beside a V reads as V. Test the exact name.
- Check for other words inside it, and in the languages where it will be used.

## 6. A name beside a symbol

- **Same weight.** The symbol's thinnest line should be near the letters' stems, or clearly heavier. `logo.mjs lockup` prints the ratio and speaks up outside 0.8 to 1.25.
- **Same corners and ends.** Round ends beside square ones look like two companies.
- **Not the same trick twice.** If the symbol has an idea, the name is plain, and the reverse.
- **Aligned by eye** to the middle of the lowercase letters, or of the capitals in a name set in capitals. `lockup` does this and spaces from the capital height.

## 7. Initials and monograms

Begin with `logo.mjs name "<name>"`: it lists shared stems, turned pairs and letters that can hold something. Two initials that are one shape turned (d and p, M and W, N and Z) can be a single drawing. Try the letters in lowercase, in a different order of size, and as the space between two things.

A monogram says nothing to people who do not know the name. Keep the name beside it until they do.

## 8. Other scripts

Do not stretch Latin shapes over another script. Match the colour of the text (its overall grey), the ends of strokes and the general width, and let each script keep its own proportions and joins. Arabic and Devanagari names need shaping that `letters` does not do: it places separate letters, so set those names in an editor that shapes them, then outline. Have a reader of the script check it, always.

## 9. Licences

The licence that came with the font decides. General information, not legal advice; checked December 2026.

| Font from | Logos |
| --- | --- |
| Under the SIL Open Font License | Allowed without asking, outlines may be changed. A competitor may use the same face |
| Shipped with Windows | Microsoft says it does not restrict company logos, unless the program is licensed for home or student use only |
| Shipped with macOS | Not confirmed. Apple licenses San Francisco only for mock-ups of software on its own systems: do not use it |
| Adobe Fonts | Reported as allowed; the page could not be opened to confirm |
| A foundry | Read it. Some sell a separate logotype licence, some restrict trademarks, and the client may need its own copy |

`letters` prints the licence text stored in the font. Record the face, version, seller and licence in the delivery notes.

## 10. Checks

- [ ] The face was chosen by looking at this name, not at an alphabet
- [ ] The gaps look even upside down and blurred
- [ ] One thing was changed, and everything else agrees with it
- [ ] Five strangers read it correctly, aloud
- [ ] Its weight, corners and ends match the symbol
- [ ] The licence allows use in a logo, and is recorded
