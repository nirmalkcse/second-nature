# Testing a mark

*What to measure, what to look at and what to ask people, with the limits of each.*

Three kinds of test, in this order: the drawing (a program can do it), the picture (you must look), and people (nobody else will do). A mark can pass the first and be worthless.

## Contents

1. Measured
2. Looked at
3. Asked
4. Against its neighbours
5. Sizes that matter
6. In thread, vinyl, metal and ink
7. What is known about memory and colour
8. Checks

## 1. Measured

`node scripts/logo.mjs test mark.svg --rivals rivals/` leaves 1 if something must be fixed.

| It checks | It stops when | Limit |
| --- | --- | --- |
| The thinnest line and gap at 16 px (24 px high for a name) | Under 0.75 px: it will be lost; warns under 1.2 px | Craft practice; no tested minimum exists |
| Parts and holes lost at 16 px | Warns when one disappears | It counts parts; it cannot tell which one mattered |
| One colour | White lies on top of black instead of being cut out; warns when only colour keeps shapes apart | |
| Likeness to 47 shapes that belong to nobody | 0.90 or closer; warns from 0.80 | Outlines only. It does not know meaning |
| Likeness to your rivals | The same | Only those in the folder |
| A shape in a plain disc or tile | Warns: remove the holder and look again | A holder can be right: a badge, a door, a coin |
| Points, balance, near symmetry | Warns | The eye overrules it |

The likeness score is ours: 0.4 for where the ink lies and 0.6 for the edges. It has not been compared with what people confuse. A low score does not clear a mark, and a trademark office does not use it.

## 2. Looked at

`logo.mjs sheet a.svg b.svg --word "Name" --out sheet.html` puts marks side by side. Look for:

- **16 and 24 px:** is it still that thing, or only a dark patch?
- **Blurred:** what is left when nobody is looking? The outline should survive.
- **White on dark:** heavier than its sister? Draw a thinner one.
- **In a tab, a header, a round crop, a home screen:** which one is its worst place? Fix that one.
- **Mirrored and upside down:** leaning, uneven gaps and accidents show up. So do rude ones.
- **A line-up of steps:** each three quarters of the last, from large to 16. Note the size at which it stops being itself; that is its smallest size.

## 3. Asked

Five people each; more if it is cheap. They should be like the people it is for, and must not have seen it. Small numbers find problems, not percentages.

| Test | Do | Learn |
| --- | --- | --- |
| **Five seconds** | `logo.mjs recall mark.svg --rivals rivals/ --out recall.html`: they see it, describe it, then find it in a line-up | What is kept. If two people pick the same wrong mark, look at those two together |
| **Draw it** | After a break, on paper | Which part is the mark. Detail is not kept: 1 in 85 people drew the Apple logo without error (B) |
| **Read it** | The name, aloud, at once | Misreadings |
| **What is it for?** | No explanation. "What might this be the sign of?" | Whether it points the wrong way. It need not point the right way |
| **How does it feel?** | Three words, before any reason | Compare with the brief's words |
| **From across the room** | Stick it on a door | Whether it holds |

Do not ask whether they like it, and do not explain it first. Do not let anyone vote a mark into existence.

## 4. Against its neighbours

Put it in a row with its rivals, all black, all one size, names removed. Ask someone from the field to put the names back. If the new mark can be given to another, it is not finished.

Then look further: an image search, the app stores, and the free trademark tools in [delivery.md](delivery.md). Airbnb's 2014 symbol was close to another company's new mark; an image search first costs ten minutes.

## 5. Sizes that matter

| Place | Size | Note |
| --- | --- | --- |
| Browser tab | 16 px, 32 on dense screens | Light and dark tabs |
| Windows title bar, taskbar, Start | 16, 24, 32 px | Official, August 2026 |
| Google results | At least 8 px, over 48 recommended | The old "multiple of 48" rule is gone. SVG is not in its list of formats, so provide a bitmap |
| Avatar in a list | about 24 to 40 px, round | |
| Android icon | The mark inside 66 of 108 dp | The rest may be cut |
| Web app icon, maskable | Inside a circle 80% across | A square mark: at most 57% of the width |
| A sign facing people | About 3 mm of letter height for each metre of distance; three times that at an angle | B for letters. Nothing was found for symbols |

At any distance, the finest detail a person with good eyes can see is about 0.3 mm for each metre. Draw several times thicker than that.

## 6. In thread, vinyl, metal and ink

Suppliers differ by up to ten times for the same process, so ask the one who will make it. To start from, at the final size:

| Process | Lines and gaps | Letters |
| --- | --- | --- |
| Embroidery, cut vinyl | 1.5 mm | 6 mm high; more for vinyl |
| Rubber stamp, engraving | 0.5 mm | 1.5 to 3 mm |

These are our reading of a few suppliers' pages (D). `test` prints how wide the mark must be for 1.5 mm lines. Often the answer is a simpler drawing for thread.

## 7. What is known about memory and colour

- One look at a new mark teaches little, and design explains only a small part of what is remembered (B). Seeing it often, always the same, does the work.
- People recognise more than they can describe. In the Apple study only 47% picked the right one from eight small variations (B), though nearly all would know the brand (our assumption). So details that only the designer notices do not carry the mark.
- Of the things a brand owns, logos, characters and pack shapes are more often linked to one brand than colours or slogans (B and C, one journal study and one industry survey). Colour helps; it seldom identifies alone.
- One small study recognised marks better in grey than in colour (C). Not a reason to avoid colour. A reason not to depend on it.

## 8. Checks

- [ ] `logo.mjs test` passes, and each warning was looked at and answered
- [ ] The sheet was looked at, and the worst place was fixed
- [ ] It was seen in a row with real rivals, without names
- [ ] At least five people described it from memory, or it is stated that this was not done
- [ ] The smallest size was found by stepping down, and written into the guide
- [ ] The likeness score was not presented as clearance
