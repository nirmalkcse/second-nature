# Icon sets: choose, match, check, draw, deliver

*How to pick an open icon set and make it look as if it came with the typeface, how to draw what it lacks so that nobody can tell, and which files an app or a site needs. Facts about sets, licences and platforms were read on 24 December 2026.*

The rules for icons in a layout are in [../imagery.md](../imagery.md), section 6. Grids and keylines are in [../identity.md](../identity.md), section 7, and signs for buildings in [environmental.md](environmental.md). This file is about the set. Its tool is `scripts/icons.mjs`; what the tool knows by heart is in [../../assets/icons.json](../../assets/icons.json).

**Grades:** A, tested by somebody and read at the source. B, stated by the maker of the platform or measured by us. C, reported by others. D, our judgement, marked (convention) or (estimate).

## Contents

1. A word, a set, or your own
2. The line comes from the letters
3. Which open set
4. Licences
5. One family: what the check looks for
6. Draw what is missing
7. Give the set an idea
8. What people take a picture to mean
9. Right to left
10. Icons for a tab, a phone and a desk
11. In the page
12. Checks

## 1. A word, a set, or your own

Ask in this order.

| Question | If yes |
| --- | --- |
| Would a word do? | Use the word. Most pictures are guesses (section 8) |
| Is it one of the few pictures nearly everyone reads: home, print, search? | A picture may stand alone. Still name it for screen readers |
| Does the picture help people find the same thing again in a list or a toolbar? | Picture and word together |
| Is it there because the row looked empty? | Leave it out |

Then take **one** set for the whole product. Before you choose, write down the ten hardest ideas you need, find them in each candidate, and judge the set by those (convention). The odd icon always creeps in where the set had a hole.

Draw your own when the product has subjects no set has, when the brand has a strong shape of its own, or when the same free set would make you look like your neighbour. Twelve good icons beat two hundred borrowed ones: most products use few (convention).

## 2. The line comes from the letters

An icon beside a word is read together with the word. It looks right when its line is as thick as the upright of the letters.

```text
upright in px   =  share of the text size × text size
stroke-width    =  upright in px × 24 ÷ icon size in px      (for a viewBox of 24)
```

Segoe UI at 16 px has uprights of 0.080 × 16 = 1.28 px. An icon of 20 px then needs a stroke of 1.54. A set drawn with a line of 2 is 30% too heavy there. Semibold needs 2.19. So "always 1.5" and "always 2" are both wrong half the time (B: measured from the font files).

```bash
node scripts/icons.mjs match "Segoe UI" 16 --weight 600
node scripts/icons.mjs match "Your Typeface" 15 --file fonts/yours.woff2
```

The tool knows 52 typefaces by measurement, looks for any other on your machine, and reads a `.ttf`, `.otf`, `.woff` or `.woff2` you give it. If it has neither, it takes the middle of the table and says how far off that can be. Uprights of regular sans faces run from about 0.075 to 0.11 of the size, so a guess is a real risk.

- **Size:** 1.2 to 1.35 times the text, at a size the set was drawn for: 16 px beside 12 to 14 px text, 20 beside 15 to 17, 24 beside 18 to 20 (convention).
- **Place:** the middle of the icon on the middle of the capitals, not of the line box. The tool prints the `vertical-align` for it.
- **Gap:** about 0.4 of the text size, and always less than the space round the pair (convention).
- **Heavy text:** above a line of 2.6 on 24 the small gaps close. Use filled icons beside bold headings.
- **Serif text:** thin strokes make the whole paler than its uprights. Try 10 to 15% less line, and look (estimate).
- **Plain screens:** a line of 1.28 px has soft edges at 100% scaling. If the product lives on such screens, choose a size where the line comes to 1 or 2 px, or a set drawn for that size.

## 3. Which open set

`node scripts/icons.mjs sets` prints all sixteen with counts, line, licence and date. The first choice by need:

| You need | Take | Because |
| --- | --- | --- |
| The line set to your typeface | Lucide, Tabler, Iconoir or Heroicons | The line is a live stroke: one CSS rule changes it |
| Text in several weights | Phosphor or Material Symbols | Six and seven weights, each with a filled partner |
| A dense tool at 16 px | Fluent, Octicons or Bootstrap Icons | Drawn, not shrunk, for 16 px |
| Square, technical letters | Carbon | Square ends and plain shapes |
| An odd subject | Tabler or Hugeicons | The most drawings |
| Company marks | Simple Icons | Lucide removed its own in version 1.0.0, March 2026. The mark still belongs to the company |

All of these are seen everywhere. A set matched to the typeface looks less borrowed; it does not become yours. For that see section 7.

## 4. Licences

| Licence | You must | Sets |
| --- | --- | --- |
| MIT, ISC, Apache-2.0 | Keep the licence text with the files you pass on. No credit on the page | Most of them |
| CC BY 4.0 | Give credit. Font Awesome says the comment inside each file is enough, so check that your build does not strip it | Font Awesome Free icons |
| Remix Icon License 1.0 | Not use an icon as a logo, app icon or trademark, and not sell an icon set made from it | Remix Icon since January 2026. It was Apache-2.0 before, and its npm page still says so. Icons taken earlier may stay under the terms they came with |
| CC0 with trademarks | Follow the brand rules of the company whose mark you show | Simple Icons |

Write down the set, its version and its licence on the day you take it. `sn rights icons/` keeps the list. An icon anybody can download makes a poor logo even where the licence allows it. This is not legal advice.

## 5. One family: what the check looks for

```bash
node scripts/icons.mjs check icons/ --sheet icons.png
```

It works out what most of the set does and names what differs. It paints every icon, so it judges what is seen and not only what is written.

| Fault | How it is found |
| --- | --- |
| Grid | A viewBox unlike the rest |
| Line | Stroke width after transforms, on a common grid. For outlined shapes, the thickness of the painted line |
| Ends, corners | Caps and joins, or sharp corners in an outline. The radius of big right-angled corners |
| Style | Masses thicker than 1.6 lines: filled among outlined, and the reverse |
| Weight | Ink against the middle of the set: above 1.75 times or below 0.36 (estimate) |
| Centre, edge | Outline and weight both to one side by more than 6.5% of the grid; parts outside the frame |
| Circles | A circle less than 3% wider than the squares of the same set |
| Small | A gap under 0.8 px, or a hole that fills, at the smallest size used |
| Twins | Two drawings that differ in less than 6% of their ink |
| Colour | A colour the others do not have |
| File | Live text, pictures inside, no viewBox, nothing that prints |

The limits were set by running it over samples of 90 icons from 22 published styles until it named only things we could see. In Phosphor's regular weight it finds 8 icons with a fault, all but two of them gaps at 16 px; in Tabler, whose line of 2 is thick for 16 px, 30 (B: our runs on 24 December 2026, with older copies of the sets).

- Drawings for 16 and 24 px in one folder are told apart by their names, `bell-16.svg` and `bell-24.svg`, or `bell.svg` for the larger. Each is checked at the smallest size it is used at.
- If the product never shows icons at 16 px, say so: `--at 20`.
- It cannot see whether an icon is well drawn, or whether anyone understands it. The sheet is for the first, five people are for the second.

## 6. Draw what is missing

- Open three neighbours from the set: one round, one square, one tall. Trace nothing. Take their line, ends, big radius, gap and margin.
- **Same outer sizes, by shape.** On 24: circle 20, square 18, tall 16 × 20, wide 20 × 16 (convention; Material and most sets agree to half a unit).
- **Gap between parts:** at least one line; at 16 px at least 1 px.
- **Few parts:** three are plenty at 16 px (convention). A second drawing with fewer parts beats a smaller copy.
- **Straight edges on whole units.** With a line of 2 the middle of the line lies on whole units, with a line of 1 on halves.
- **Look at it between its neighbours,** in black, at its real size. If you find it at once, it is not finished. Then run the check on the whole folder.

## 7. Give the set an idea

A set becomes somebody's own through one rule that every icon obeys. Take the rule from the mark or the letters, not from a trend. It must be small enough to survive at 16 px and strong enough to be seen with the name covered.

The example in [../../templates/icons](../../templates/icons/draw.mjs) belongs to Kestle, an invented ferry line. Its mark is cut by a level waterline, and what lies under water stands a little to the right. Its twelve icons follow the same rule:

- the line lies at 15 of 24 in every icon, and the lower part moves two units;
- the tide icons alone move the line, because the height of the water is what they say;
- three icons share one hull, and only the sign above it changes: sails, in doubt, does not sail;
- at 16 px the step is one pixel, the pier loses a pile and the car loses its wheel arches;
- ends are flat and corners hard, as in the lettering.

Other rules that work: a corner cut at the angle of the logo, one open joint in every outline, one part always solid. Rules that fail: a second colour in every icon, a tilt, a texture. They take over at small sizes (convention).

## 8. What people take a picture to mean

```bash
node scripts/icons.mjs meaning "save for later"
node scripts/icons.mjs meaning heart
```

It holds 155 ideas: the usual picture, the second choice, what it is mistaken for, and whether to use a word. Each entry says whether somebody tested it or whether it is only habit.

| Tested (A) | Result |
| --- | --- |
| Floppy disk | 83% said save; 13% only named the object ([NN/g, 2025](https://www.nngroup.com/articles/floppy-disk-icon-understandability/)) |
| Arrow into a tray | 78% said download or save (same study) |
| Circular arrows | 73% said sync or refresh (same study) |
| Star | 73% said save or favourite ([NN/g, 2024](https://www.nngroup.com/articles/ai-sparkles-icon-problem/)) |
| Sparkles | Of 107 people nobody said AI (same study). Write what it does |
| Clock for history | Nobody found their history with it ([NN/g, 2014](https://www.nngroup.com/articles/icon-usability/)) |
| 39 desktop icons | 30 people aged 18 to 22 named 31 correctly. They missed paste, new folder and notifications ([Ali and others, 2021](https://doi.org/10.1016/j.ijhcs.2021.102599)) |

- **One picture, one meaning.** Heart, star, bookmark and bell overlap. Choose one for "keep this" and never use the others near it.
- **Share** differs by device: an arrow out of a box on iPhone, three joined dots on Android. On the web write the word, or follow the device.
- **A cross** is read as close and as cancel. Where work can be lost, write what happens ([NN/g, 2019](https://www.nngroup.com/articles/cancel-vs-close/)).
- **Delete, pay and send** never stand alone.
- **Test in ten minutes.** Show five people the icon without its word. Ask what would happen if they pressed it, not what it is. Two wrong answers, and it needs the word (convention).

## 9. Right to left

From the guides of Google and Apple (B). See also [../internationalization.md](../internationalization.md).

| Turns round | Stays | Decide or draw again |
| --- | --- | --- |
| Back, forward, next, send | Clocks, refresh, history | Undo and redo: choose, and keep to it |
| Lists, text lines, speech bubbles | Play, pause and the tape symbols | Question mark: Arabic has its own |
| Things that move: bicycle, van, walker | Tick, the slope of a crossing-out | Letters, numbers, currency |
| Loudspeaker with waves, sliders, progress | Cup, camera, keyboard, logos | A real direction keeps its direction |

## 10. Icons for a tab, a phone and a desk

```bash
node scripts/icons.mjs kit mark.svg --name "Kestle" --ground "#082542" --dark "#b9e4d5" --out icons
```

| Where | File | What goes wrong |
| --- | --- | --- |
| Browser tab | `favicon.svg` with a rule for dark, `favicon.ico` with 16, 32 and 48 | Safari ignores the dark rule (WebKit bug 309949, open in December 2026). A mark on its own ground works everywhere |
| iPhone home screen | `apple-touch-icon.png`, 180, no transparency | A clear ground turns black |
| Installed web app | 192, 512 and a maskable 512 | The maskable one keeps everything inside a circle of 80% |
| Android | Background, foreground and one-colour layer, 108 units | Only a circle of 66 units is always shown |
| Windows | `app.ico`, 16 to 256 | 20, 24, 40 and 48 are used at 125% and 150% scaling: without them it is blurred |
| Mac | `app.icns`, 16 to 1024, the shape drawn at 824 of 1024 | Without its own rounded square it sits larger than its neighbours on versions before macOS 26 (C: Apple's developer forum, not its guide) |

- A mark that is a square with a shape cut out, or that brings its own ground, is carried to the edges. It is not put on a second tile.
- For 32 px and under give a simpler drawing with `--small`. The tool says what closes at 16 px and what to take away.
- Open `preview.png` before you hand anything over. The kit does not make layered icons for Apple's Icon Composer or pictures for a shop page.

## 11. In the page

- Put the SVG in the page or in a sprite, and let it take `currentColor`. An `<img>` cannot follow the text colour.
- Size it in `em`, so that it grows with the text.
- With a word beside it: `aria-hidden="true"` on the SVG. Alone on a button: `aria-label` on the button, in words of what happens.
- The picture may be 20 px; the button around it is 44 px on a phone.
- Outlined and filled are a pair: filled for chosen. As decoration the pair says something false.
- Name the file for the picture (`envelope`), and keep the meaning (`contact`) in one list in the code. Then a picture can change without a search through the product.
- Import single icons, not the package. A whole icon font costs more than the pictures on most pages (convention).

## 12. Checks

- [ ] `match` was run for the typeface, size and weight that stand beside the icons, and its line is in the CSS.
- [ ] One set. Everything drawn at home passes `check` together with its neighbours.
- [ ] The sheet was looked at: 16, 20, 24 and 48 px, black on white and white on black.
- [ ] Every size below 20 px was drawn for that size, or shown to hold.
- [ ] Every icon that is not home, print or search has its word, or a reason and a name for screen readers.
- [ ] Delete, pay and send have words.
- [ ] No picture has two meanings, and no meaning has two pictures.
- [ ] The set, its version, date and licence are written down. Nothing from Remix Icon is in a logo or app icon.
- [ ] Right to left was looked at, if the product is offered in such a language.
- [ ] `preview.png` was looked at: light tab, dark tab, round mask, dock.
