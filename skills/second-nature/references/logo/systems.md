# From a mark to a system

*The versions a mark needs, how it changes with space, how it takes colour, how it moves, and how it shapes everything round it.*

A logo is asked to work in more places than it was drawn for. Decide the versions on purpose, or others will invent them. Builds on [identity.md](../identity.md) and feeds [media/brand-guidelines.md](../media/brand-guidelines.md).

## Contents

1. The versions
2. Lockups
3. Which one goes where
4. Drawings for small sizes
5. Marks that change
6. Colour
7. Motion
8. The mark as a source
9. Changing an existing mark
10. Checks

## 1. The versions

| Version | For |
| --- | --- |
| Beside: symbol, then name | Wide places: headers, signs, letterheads. Usually the main one |
| Stacked | Square and tall places |
| Symbol alone | Where the name is already present: app icons, avatars |
| Name alone | Where the symbol would be too small to be seen |
| Small symbol | 32 px and under, if the full one loses parts |

Each in colour, in black and in white. No more versions than that without a real place that needs one: every extra version is one more way to be inconsistent.

## 2. Lockups

`node scripts/logo.mjs lockup symbol.svg name.svg --form beside|stacked`

Everything is measured from the height of a capital letter. The defaults are places to start from: a symbol 1.6 capitals high and half a capital away beside the name; 2.8 high and three quarters away above it. Change them by looking:

- An airy symbol can be larger; a solid one smaller. Match their weight as grey patches.
- The space between is less than the clear space outside, or the two drift apart.
- The symbol aligns with something in the letters: the capital line, the baseline, or the middle of the lowercase.

**Clear space:** one capital height on every side. **Smallest size:** the size at which `test` or your eye says a part goes, plus a little.

## 3. Which one goes where

List the real places, with their real sizes, and put each version in. The one that reads best wins; write that down as a table for the client. It answers the only question they will have: which file do I use?

| Place | Size | Version |
| --- | --- | --- |
| Site header, desktop | 160 × 32 px | Beside |
| Site header, phone | 40 × 40 px | Symbol |
| Shop fascia | 3.2 × 0.5 m | Name |
| Parcel tape | 48 mm high, one ink | Name, black |

## 4. Drawings for small sizes

If something is lost at 16 px, do not thin the rest. Draw a sister: fewer parts, wider gaps, heavier lines, the same outline. Pass it to the kit with `--small`. Google's icon fonts adjust the stroke to the size with an optical size axis; type has done it since metal.

## 5. Marks that change

A system mark is a rule, not a set of pictures. State it in one sentence and list what may never change.

- **Holds what is inside it:** the outline is fixed, the content changes.
- **Grows with its space:** a bar, a frame or a gap stretches; the stroke, corner and letters do not.
- **Has members:** one part for each department, day or place, all drawn from the same few pieces.
- **Answers data:** the tide, the hour, the count. Draw the extremes by hand and check that each works as the logo alone.

Test: shuffle ten results with three made by someone else. Can a stranger find the three? If not, the rule is too loose. It also needs somebody who will run it. If nobody will, choose a fixed mark.

## 6. Colour

- Choose it last, from what the neighbours do not use and what the places allow: `scripts/palettes.mjs find`, [color/combining.md](../color/combining.md).
- One colour and one ground is a system. Two colours need a reason. A gradient needs a flat version, which is then the real logo.
- Every part must stand out from its ground by 3 to 1 or more, on light and dark.
- Give each background a decision: colour version, white version, or not allowed.
- About half of the Pantone range can be matched in four-colour print (C, reported). Print a sample before the colour is fixed.

## 7. Motion

The way it moves should already be in the drawing: a hinge opens, a drop falls, a stack settles. If you must invent a movement, choose stillness. Marks that suggest movement drew more interest when movement suited the brand (B, one team).

- One behaviour, 400 to 900 ms, ending on the exact mark and holding still. Never a loop beside text.
- Order: the largest part first, the detail last. The name arrives with the symbol or just after, never letter by letter at length.
- Draw the parts as separate shapes in the same file, so the still and the moving mark are one drawing.
- The mark at rest is what people get who have asked for less motion.
- Curves and timing: [motion/animation.md](../motion/animation.md); `scripts/motion.mjs find logo`.

## 8. The mark as a source

Take from the mark whatever the rest needs, and the parts will agree without being told to:

| From the mark | Take |
| --- | --- |
| Its corner | The radius of buttons, cards and photographs |
| Its line weight | Icons, rules, borders |
| Its angle | Crops, dividers, the direction things enter from |
| Its gap | The space between tiles |
| Its outline, hugely enlarged | A frame for photographs, a pattern, the side of a van |
| Its letters | The headline face, or the reason to choose a different one |

Do it with restraint: one of these in any single piece. Wallpaper made of small logos is not a system.

## 9. Changing an existing mark

People who know a mark own part of it. Rounding off an angular logo annoyed committed customers and pleased the others (B, one team). So:

1. Find out what people actually remember: ask ten of them to draw it.
2. Keep that part exactly.
3. Repair the drawing: spacing, points, weight, the version for small sizes.
4. Change only what blocks something real.
5. Overlay old and new. If it cannot be said in one sentence what changed and why, leave it.

Trouble after a redesign is seldom proof about the logo alone. The Tropicana case was a carton, and Jaguar had already stopped building most of its cars.

## 10. Checks

- [ ] Each version exists because of a real place, and a table says which goes where
- [ ] Beside and stacked were adjusted by eye, not left at the defaults
- [ ] The small drawing has the same outline as the large one
- [ ] A rule for change can be said in one sentence, and somebody will run it
- [ ] Colour was added last, and each ground has a decision
- [ ] The movement comes from the drawing and ends on the exact mark
- [ ] What people remember of the old mark was found out before it was changed
