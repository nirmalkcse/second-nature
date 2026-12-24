# Game parts: panels, bars, slots and shop pictures

*How to draw the pieces a game interface is built from, so that they grow without smearing, read from the sofa, and sell the game at the size of a postage stamp.*

How play teaches, loops and difficulty are in [../disciplines/games.md](../disciplines/games.md). Focus movement, controller rules and the HUD as a whole are in [../platforms/games-consoles-os.md](../platforms/games-consoles-os.md). This guide is about the pieces themselves.

## Contents

1. Four questions before drawing
2. Panels that grow: the nine-slice
3. The same cuts in four engines
4. Atlas: how pieces share one picture
5. Bars
6. Slots, icons and counts
7. Focus
8. How large is large enough
9. Lying on the scene
10. Shop pictures
11. A worked example: Slack Water
12. What a picture cannot tell
13. Sources
14. Checks

## 1. Four questions before drawing

1. **What is the game made of?** Rope, paper, brass, chalk. One layer of the interface may take that material: the frame, or the bar, or the cursor. Not all three.
2. **What does the player decide next?** Only what changes that decision is on screen in play.
3. **Where is it read, and what is in the hand?** This sets the type before the style does (section 8).
4. **What is the lightest and the darkest place in the game?** Every piece must hold on both. Take a shot of each now, and test on them all along.

## 2. Panels that grow: the nine-slice

Two cuts across and two down make nine parts. The corners never change. The edges grow one way, the middle grows both ways. So the rule is short: **whatever lies between the cuts must be flat, or must repeat a whole number of times.**

- **Detail lives in the corners.** A rivet in the middle of the top edge turns into a smear, or slides to one side when the cut goes round it. Draw it as its own small picture, laid on top.
- **A pattern on an edge** (rope, stitches, teeth) is set to repeat, and the stretch between the cuts is an exact number of repeats. Otherwise there is a seam at the end of every box.
- **No fade in the part that grows.** Two boxes of different height would show two different fades side by side. Let the engine draw the fade, or leave it out.
- **Texture goes under the frame**, as a separate picture that repeats, with the middle of the frame left clear.
- **The smallest box is the sum of its cuts.** With cuts of 24 px on each side, nothing under 48 px. Write the number beside the asset; people will forget it.
- **Cuts on even numbers**, better on multiples of 4, so that half and quarter size still fall on whole pixels (convention).
- **Leave at least 4 px between the cuts** (convention). With one pixel, smoothing pulls the corners into the stretch.
- **Shadow inside the picture, content outside it.** If the panel carries a soft shadow, the outermost pixel must be fully clear, and the place for words is written down separately from the cuts: the shadow counts towards the cut and not towards the padding.
- **Export on nothing.** A panel cut out of a white picture keeps a light line round it for ever. It shows on the first dark scene.

```
sn game slice panel.png                      finds the cuts and tests them
sn game slice panel.png --insets 24,24,24,24 tests yours: top, right, bottom, left
```

It draws a proof: the cuts, then the smallest, a wide and a tall panel, on light and on dark. Look at the smallest first: there, corners that never met before now touch.

**Pixel art**: draw at one pixel per pixel, scale by whole numbers only, smoothing off. The stretch may then be a single pixel.

## 3. The same cuts in four engines

One record beside each panel (`cuts`, `padding`, `stretch or repeat`) saves retyping. The order differs everywhere, which is where most mistakes come from. `sn game slice` prints all four.

| Engine | Where | Order and unit | Watch for |
| --- | --- | --- | --- |
| CSS | `border-image` | top, right, bottom, left in picture pixels, no unit | Without `fill` the middle is thrown away. `round` repeats and fits whole tiles |
| Unity | Sprite Editor, Border; in code `Sprite.border` | in code left, bottom, right, top | Mesh Type must be Full Rect. Image Type Sliced or Tiled |
| Godot | `NinePatchRect`, patch margins | left, top, right, bottom in pixels | Axis stretch: 0 stretch, 1 tile, 2 tile fit. Draw Center off for a clear middle |
| Unreal | Slate brush, Draw As Box, Margin | left, top, right, bottom as a share of the picture, 0 to 1 | 24 px of a 96 px picture is 0.25. Change the picture's size and the shares change too |

CSS and Unity draw the corner at the size of the picture. For a sharp corner on a dense screen, draw at two or three times the size and give the border width in the smaller number: `border: 24px solid transparent; border-image: url(panel@2x.png) 48 fill stretch`. The border must have a style, and `border` comes first, because it resets the picture.

## 4. Atlas: how pieces share one picture

- **Gap of 4 px between pieces, 8 px with mipmaps** (convention). Each halving of the picture halves the gap; at the third level 8 px has become 1.
- **Carry the edge colour outwards** into that gap for pieces that are meant to touch, such as tiles and bar fills. Clear pixels hide a colour, and smoothing finds it: Unity's Alpha Is Transparency and Godot's Fix Alpha Border do this on import.
- **Sides in multiples of 4.** Graphics cards pack pictures in blocks of 4 × 4. The atlas as a whole must obey; pieces inside it need not.
- **Pieces that appear together sit together.** One atlas for play, one for menus: the menu's pictures need not stay in memory while playing.
- **Letters stay out.** Type is drawn by the engine at the true size, or it cannot grow to 200% and cannot be translated.

## 5. Bars

- **A bar answers "how much is left", not "how much exactly".** If the number matters, write the number beside it.
- **The new value is there at once.** The part that was lost stays a moment in a second colour, then drains after about 300 ms (estimate). A bar that slides slowly to its new value lies while it slides.
- **The end is a hard edge.** A soft, glowing end cannot be read to within a tenth.
- **Marks at the points that matter**: where a hit kills, where a charge is ready. Not every tenth.
- **Low is a change of shape or place as well as colour**: the bar breaks, sinks, grows a notch. Many players will not see red against green.
- **Do not stretch a drawn fill.** Cut it off with a mask, or slice it. A stretched fill shows its end cap squeezed at every value but full.
- **Better than a bar is a thing in the world that changes**: a candle, a rope, a hull. Then it needs no label. The worked example uses the ship's own waterline.

## 6. Slots, icons and counts

- **One slot, drawn once**, as a nine-slice. Empty, filled, chosen, locked: four states on the same frame, never four frames.
- **Empty is quiet but there.** The player counts what is missing.
- **An icon fills about two thirds of its slot** (convention). Each has one silhouette that nobody mixes up with its neighbour when filled in black. Try it: fill all of them black, shrink to 24 px, name them.
- **Rarity, team and danger by shape and colour together**: a cut corner, a second rim, a notch. Two of the usual rarity colours, green and orange, are close for the most common kind of colour blindness.
- **Counts sit bottom right on a flat plate**, in figures of equal width, so that 9 to 10 does not shake the slot.

Icons to start from: `sn icons`. Colours that hold over any scene: `sn palettes for game-hud`.

## 7. Focus

A single ring dies on some scene. Draw two, one light and one dark, together 3 to 4 px at 1080p (estimate), and change one more thing: size, or a plate behind. The ring is its own nine-slice with a clear middle, larger than the slot by a constant, so that it fits everything. Look away, look back: whoever needs more than a moment to find the focus has found the fault.

## 8. How large is large enough

| Screen | Never under | Aim for | Contrast is eased from | Edge kept free | Grade |
| --- | --- | --- | --- | --- | --- |
| Television, about 3 m | 26 px at 1080p | 32 (estimate) | 52 px | 5% all round | B |
| Monitor, about 60 cm | 18 px at 1080p | 22 (estimate) | 36 px | none | B |
| Handheld, about 30 cm | 9 px at 1280 × 800 | 12 | 24 (estimate) | none | B |
| Phone | 11 pt | 17 pt | 24 (estimate) | the system's own insets | B |

- The Xbox numbers are measured from the tails of the letters to their tops. A 28 px font measures about 26 that way (estimate). `sn game check` compares the font size itself, which is a little kinder, so leave some room.
- The Apple TV guide asks for 23 pt at least and 29 as the usual size. The two agree well enough: under 26 is asking for trouble.
- **Everything may grow to 200%.** So boxes grow with their words, and no word is baked into a picture.
- Contrast: 4.5 to 1, or 3 to 1 for large type, **at the worst place the words will ever lie on**, and 7 to 1 in a high contrast mode.
- Most sets no longer cut the picture's edge, but some do, and an old one will turn up. Grounds may run off the edge. Words, numbers and focus may not.

```
sn game check shot.png --screen tv --bare shot-without-interface.png
```

## 9. Lying on the scene

Four ways to keep words readable, best first:

1. **Beside the scene.** Give the interface its own ground and let the game have the rest. The surest, and it can look like a decision.
2. **A flat plate** behind the words, opaque or nearly so.
3. **An edge of the opposite lightness** round each letter, at least a tenth of the letter's height (estimate). Good for a few words, tiring for a page.
4. **A soft shadow.** It fails on exactly the scenes where it is needed: pale and busy ones.

A quick test needs no tool. Paste the interface over your snow level, your cave and your busiest fight. A blur behind glass is not on this list: over a bright scene it is a bright blur.

## 10. Shop pictures

The shop window is seen before the game, and mostly at its smallest: Steam shows the small capsule at 120 × 45. So design the smallest first and grow it.

- **The name nearly fills the small capsule.** Capitals need 7 rows of pixels to keep their shape (convention), so the letters must be at least 27 px high on the 462 × 174 original. Twice that is better.
- **One figure or one shape beside it.** Not the scene: a scene at 120 px is noise.
- **Art, name, official subtitle. Nothing else** on Steam's capsules: no scores, awards, sale words. Play and the App Store refuse the same kinds of words.
- **The library hero carries no words.** The name lies over it as a separate clear picture.
- **Redraw, do not crop.** Wide, tall and square are three compositions with the same parts.
- **Screenshots show play.** Search on the App Store shows only the first one to three. Let the first explain the game, the second show its best moment, the third its range (convention).

```
sn game store steam                          every picture, its size, what must not be on it
sn game store steam --check art/ --out strip.png    what is missing or unreadable, and the small ones to look at
```

Nintendo and PlayStation show their sizes to partners only, so the tool gives none. The Epic sizes are unverified.

## 11. A worked example: Slack Water

[`templates/game/hud.html`](../../templates/game/hud.html) is a small game for Kestle, an invented ferry line, in one file. Worth taking apart:

- **The life bar is the ship's own waterline.** As the tide falls the red of the hull comes up out of the water, and the red banks grow in the strait. One colour, one meaning, twice.
- **The interface stands beside the scene**, on the two quays. On the water lie only the names of the banks and the time of the next sailing, the only yellow on the screen.
- **The slots** are `panel.png`, 364 bytes, a nine-slice with a clear middle.
- **The words change with the device** in the hand: keys, finger, or stick.
- **It stops when hidden**, moves nothing that is not play for people who ask for less movement, and its first still picture is a finished poster.
- Its rules are plain functions without a screen, so a test can sail it: a steady hand must win, and no hand at all must lose.

To make it yours, change `SAILINGS` and `TEXT`, then the five colours at the top.

## 12. What a picture cannot tell

`sn game check` finds what is shaped like a line of type. It does not read, and a row of small drawn parts, such as the keys of a piano, can pass for type: look at the place it names. From one shot it cannot know what is interface and what is game, so it asks for the same moment without the interface, or for a shot of another place. It cannot see whether focus is plain, whether prompts match the controller, whether something fades, or whether a word is wrong. A person with a controller finds that quickly.

## 13. Sources

Read on 24 December 2026. Xbox Accessibility Guidelines 101 (text display) and 102 (contrast): sizes, measuring from tails to tops, 200%, contrast at the worst place. Steam Deck compatibility page: 9 and 12 px, 30 cm. Android TV layouts and Apple Human Interface Guidelines (layout, typography): edges and tvOS sizes. Steamworks store, library and community asset pages, and the rules for graphics in force since 1 September 2022. App Store Connect screenshot specifications. Google Play preview assets. itch.io creator guide. Microsoft Store screenshots and images. Meta Horizon asset guidelines. Engine terms: Unity, Godot, Unreal and the CSS Backgrounds specification. Rows with sizes, status and page addresses: `assets/game-screens.json`.

Without a source, and marked so: 300 ms for the lost part of a bar, the width of the focus ring, the edge of a tenth, two thirds for an icon, 7 rows for a capital.

## 14. Checks

- [ ] Nothing between the cuts but flat colour or a whole number of repeats; ornaments are separate pieces.
- [ ] The smallest box is written down, and nobody draws one smaller.
- [ ] The panel was seen on a light and on a dark scene, with no line round it.
- [ ] The smallest lettering was measured on a shot at the real screen size, not read off the design file.
- [ ] Words, numbers and focus were tried over the lightest, the darkest and the busiest place in the game.
- [ ] On a television nothing that matters lies in the outer 5%.
- [ ] A bar shows its new value at once.
- [ ] Every state that has a colour has a shape too.
- [ ] The name can be read on the small capsule at 120 × 45 by somebody who does not know it.
- [ ] `sn game slice`, `sn game check` and `sn game store --check` are clean, and the proofs were looked at.
- [ ] Somebody played with a controller only, and never lost the focus.
