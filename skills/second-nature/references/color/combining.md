# Combining colours

*How to get from a palette to a finished piece: how much of each colour, where it goes, how to make it unlike the rest, and how to fix what clashes.*

Goes with [color.md](../color.md) (the theory), [influence](influence.md) (what colour does to attention and judgement), [hues](hues.md) (each hue, its limits and its worn uses), palettes by feeling ([quiet](palettes-quiet.md), [loud](palettes-loud.md)) and rules by job ([screen](use-cases-screen.md), [world](use-cases-world.md)).

## Contents

1. Start with jobs
2. How much colour a piece can carry
3. Six ways to combine
4. Using a palette from anywhere
5. When two colours fight
6. One palette, a whole series
7. Gradients
8. Making it yours
9. Checks

## 1. Start with jobs

Write what each colour is for before choosing any. Five jobs are enough:

| Job | Does | Usual share |
| --- | --- | --- |
| **Ground** | What everything sits on | The largest |
| **Ink** | What is read | Small, strongest contrast with the ground |
| **Main** | The colour people would name if asked | From a stripe to the whole surface |
| **Support** | Areas that carry no message | Medium, close to the ground |
| **Accent** | The one thing to notice | The least. It works because it is rare |

- One job, one colour. If the accent also decorates, people stop seeing it as a signal ([influence.md](influence.md)).
- Every palette in the library has these five, already checked for reading, buttons and colour blindness: `node scripts/palettes.mjs find harbour fog`, `show <id> --css`, `for poster`.

## 2. How much colour a piece can carry

| The piece | Main colour covers | Because (convention) |
| --- | --- | --- |
| A tool used all day | 0 to 10% | Colour is needed for meaning, and strong areas tire |
| A shop, an article | 5 to 20% | The goods or the words are the colour |
| A landing page, a portfolio | 20 to 100% of some sections | It is seen once and has to be remembered |
| A poster, a pack, a cover | 50 to 100% | It has a second, from a distance |

The pale page with one small accent is the safe choice and the most common one. When the piece can carry more, let the ground be the colour.

## 3. Six ways to combine

| Way | How | Watch for |
| --- | --- | --- |
| **One hue, many depths** | One hue from near white to near black; the accent is its most vivid step | Flat, unless lightness covers at least 0.6 of the scale |
| **Neighbours** | Hues within about 30°, different lightness | Give one of them most of the area |
| **Quiet field, one loud note** | Muted everything; one vivid colour under 5% | The loud note must be on the thing that matters |
| **Warm against cool** | A warm subject on a cool ground, or the reverse, at different lightness | Equal lightness makes the edge vibrate |
| **Colour as the ground** | A full, saturated field; ink very dark or very pale | Check small text. A mid-lightness ground suits neither |
| **Two that should not work** | Two unexpected hues held together by a shared lightness or a shared grey | Use large, simple shapes. Leave the third colour out |

**An order that rarely fails** (convention, shared by colourists and illustrators): get the light and dark right in grey; mute every colour; then raise one, or two, until the eye goes where it should.

## 4. Using a palette from anywhere

Palettes on Color Hunt, Coolors and similar sites are four or five colours that look good as stripes. Many cannot set text: in a sample of 158 random Color Hunt palettes we measured, 43% had no pair that reaches 4.5:1 (22 December 2026; a small sample).

`node scripts/palettes.mjs adapt <link or colours>` gives each colour a job, adds the missing ones from the colours given, repairs what fails by moving lightness only, and says what it changed. Then:

1. Decide the shares (section 2). Stripes of equal width tell you nothing about them.
2. Put it on the real layout at a quarter of its size. Does the eye land where it should?
3. Turn it grey. Does the order of importance hold?

## 5. When two colours fight

| What you see | Cause | Fix |
| --- | --- | --- |
| The edge shimmers | Both vivid, same lightness | Move one at least 0.2 in lightness, or put a thin neutral between |
| Everything shouts | Three or more vivid colours | Keep one; cut the chroma of the others by half or more |
| It looks dirty | A muted colour beside a vivid one of the same hue | Make them clearly different in lightness, or match their chroma |
| It looks cheap | Full chroma at mid lightness, straight from the picker | Take it darker or paler, and cut a little chroma |
| It looks lifeless | Neutrals with no hue beside a warm colour | Tint the neutrals 0.005 to 0.02 toward it |
| A photo refuses the palette | Its own colours are stronger | Grade the photo toward the palette ([grading.md](grading.md)), or take the ground from the photo |

## 6. One palette, a whole series

Flavours, chapters, events, floors: keep the same five colours and change which one gets the area. `node scripts/palettes.mjs range <id>` prints the members with a readable ink for each. The set looks varied from a distance and related side by side. Keep one thing fixed in every member: the position of the name, or one colour that never moves.

## 7. Gradients

- **Avoid** a decorative blend from purple to blue. It is the best-known mark of generated work.
- **Prefer** a gradient with a reason: light falling off, a time of day, depth, a scale of values.
- Mix neighbours in OKLab and opposites in OKLCH, which keeps them vivid but passes through other hues. In plain sRGB, blue to yellow passes through grey. `node scripts/palettes.mjs gradient "#ff7a00" "#0040ff"` gives checked steps.
- Text over a gradient has to pass at its worst point, and `scripts/gate.mjs` checks every stop.

## 8. Making it yours

1. **Sample something real**: the glaze, the van, the receipt, the river on a Tuesday. Then `adapt` what you find.
2. **Compare with the shelf.** Put five competitors in a row. Which hue, lightness and share are free? Being far from the neighbours is what gets noticed, more than any one hue ([influence.md](influence.md)).
3. **Own a share, then a shade.** "All green, one white line" is easier to remember than an exact green.
4. **Give it one odd colour.** The palette's oddest member is often what people recall. Keep it small and use it in the same place each time (suggestion).
5. **Name colours after the subject** and use the names in the code and the guide. People keep to a palette they can talk about.

## 9. Checks

- [ ] Each colour has one written job, and the accent appears only where something matters
- [ ] The share of colour fits the kind of piece, and was chosen
- [ ] It works in grey, at a quarter of its size, and beside five competitors
- [ ] Text passes at the worst point of any gradient or picture
- [ ] Two or fewer vivid colours, unless the piece is about colour
- [ ] No pair is told apart by hue alone
- [ ] Someone could say where the colours came from
