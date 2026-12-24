# Drawing a mark

*How to build a clean vector mark from shapes: the engine, the corrections the eye needs, and the points on the path.*

`assets/logo.js` draws with solid shapes that can be joined, cut and softened, then traces the result into few, well placed anchors. It needs no library and runs in Node and in the browser. Ideas come from [ideas.md](ideas.md); whether the result works is [tests.md](tests.md).

## Contents

1. A mark in five lines
2. The shapes
3. Putting them together
4. Worked marks
5. Corrections for the eye
6. Weight, gaps and corners
7. Anchors
8. When to draw by hand
9. Checks

## 1. A mark in five lines

```js
// mark.mjs
export default ({ circle, box, cut }) =>
  cut(circle(500, 500, 400), box(460, 0, 80, 620));   // a disc with one channel, cut from above
```

```
node scripts/logo.mjs draw mark.mjs --out mark.svg
```

The canvas is 1000 units square with y downwards, so one pixel of a 16 px icon is 62.5 units. Keep that number in mind: **a line or gap under 63 units is thinner than a pixel at 16, and 95 is comfortable.**

Return one shape, or a list of `{ shape, fill }` for several colours.

## 2. The shapes

| Call | Draws |
| --- | --- |
| `circle(x, y, r)` | A disc |
| `ring(x, y, r, width)` | A band whose middle runs along radius r |
| `box(x, y, w, h, corner)` | A rectangle from its top left; `corner` rounds all four |
| `poly([[x, y], …])` | Any straight-sided shape |
| `ngon(x, y, r, sides, rotate)` | A regular polygon, first corner at the top |
| `path('M… C… Z')` | An outline from SVG path data, from an editor or by hand |
| `half(x, y, degrees)` | Everything on one side of a line heading that way: for cutting things in two |
| `stroke(points or path, width, { cap, join })` | A line with weight, already outlined |
| `across(points or path, at, width, { long, tilt })` | A band square to a line, at a point from 0 to 1 along it: `cut` it for a skip, `union` it for a tick |

`stroke` takes a path as well: `stroke('M100 500C300 200 700 800 900 500', 90, { cap: 'round' })`. Give it several widths, `stroke(d, [190, 110, 120, 60])`, and it swells from one to the next like a pen's line; or a function of 0 to 1. It takes about twice as long to draw as an even one (about 30 ms against 17 for the outline, tested on one desktop).

Any object `{ f, box }` is a shape too: `f(x, y)` gives the distance to the edge, negative inside, and `box` is `[left, top, right, bottom]`.

## 3. Putting them together

| Call | Does |
| --- | --- |
| `union(a, b, …)` | Both, as one |
| `cut(a, b, …)` | a without the others |
| `meet(a, b)` | Only where they overlap |
| `either(a, b)` | One or the other, not both: overlaps turn white |
| `join(soft, a, b)` | Both, with a fillet of about `soft` where they meet |
| `gap(under, over, width)` | `under` with room cut out for `over` and a clear channel round it. Add the top shape yourself: `union(gap(a, b, 30), b)` |
| `weave(a, b, width, …where)` | Two bands that pass over and under |
| `grow(shape, by)` | Fatter, or thinner with a negative number |
| `round(shape, r)` | Softens every corner; the third argument limits it to `'outer'` or `'inner'` |
| `shell(shape, width)` | Only the outline, as a band |
| `move(shape, { x, y, rotate, scale, about, flip })` | Places it. `about` is the point it turns round |
| `turn(shape, count, x, y)` | Copies round a centre, as a list: `union(turn(petal, 5))` |
| `mirror(shape, x)` | Its reflection alone: `union(s, mirror(s))` for both |

Afterwards: `outline(shape)` gives the path, anchors and area; `toSVG(shape)` a file; `balance(d, w, h)` where the eye finds the middle; `fitCircle(d)` the smallest circle round it; `equalize(shapes)` makes several look the same size.

## 4. Worked marks

The twelve signs in `demo/street.html` were all drawn this way. Three of them:

```js
// Bakery: two loaves risen against each other. On its side, a B.
cut(path('M120 800V480C120 300 220 210 330 210C420 210 480 250 510 320C545 240 610 210 690 210C800 210 880 300 880 480V800Z'),
    path('M240 690V500C240 390 290 330 345 330C410 330 450 390 450 500V690Z'),
    path('M565 690V500C565 390 610 330 670 330C725 330 762 390 762 500V690Z'))

// Books: a nook, two spines upright and one leaning. The books are the empty part.
cut(union(circle(500, 440, 340), box(160, 440, 680, 440)),
    box(256, 470, 92, 480), box(424, 380, 92, 570),
    move(box(600, 430, 92, 560), { rotate: 14, about: [646, 880] }))

// Bicycles: one link of a chain. The waist is a soft join, not a drawn curve.
move(cut(join(150, circle(350, 500, 150), circle(650, 500, 150)), circle(350, 500, 62), circle(650, 500, 62)),
     { rotate: -38, scale: 1.45 })
```

What the first drawings of that set got wrong, all found by `logo.mjs test`: two screw heads 23 units apart that became one blob, a lapel seam of 46 units that vanished, a curtain that came to a point.

## 5. Corrections for the eye

Numbers make a drawing even. The eye decides when it looks even. Amounts are starting points (convention), to be changed by looking.

| It looks | Because | Correct by |
| --- | --- | --- |
| The circle is smaller than the square | Its corners are missing | Make round and pointed shapes 2 to 4% taller. `equalize` matches them by ink and length |
| The shape sits low or left | The eye centres mass, not the box | Move it by what `test` reports. `balance` gives the point |
| Horizontal bars are heavier | We read them so | Thin them 3 to 8% against the uprights |
| A curve is thinner than the straight it joins | It is at full width at one point only | Thicken its middle 2 to 5% |
| A joint has a dark spot | Ink meets in the angle | Cut a small notch, or taper one stroke into it |
| White on black looks fatter | Light spreads, on screens and in the eye | Draw a second version with `grow(shape, -6)` or so |
| A straight side bulges next to a round corner | The curve starts too suddenly | Use `path` with longer handles, or `assets/squircle.js` |
| A tilted thing looks as if it slipped | The angle is too small to be meant | Under about 8° set it straight; or go past 12° |

Exact symmetry is a decision too. Almost symmetrical reads as a mistake: `test` warns about it. Make the halves equal, or make the difference plain.

## 6. Weight, gaps and corners

- **Few measures.** One line weight, or two with a clear reason. One gap. One or two radii. If the gaps are g and 2g, the drawing will look planned.
- **Gaps wider than you think.** A gap closes from both sides on screen, in ink, in thread. Equal line and gap at small sizes is a good start.
- **Gaps are even across, not along.** Use `gap`, or `cut(a, grow(b, g))`, so the channel keeps its width round a bend.
- **Corners tell the material.** Zero is cut from sheet; small is cast or worn; full is soft. Mixing them needs a reason.
- **Inner corners smaller than outer ones** by the thickness between, or the wall swells: see [geometry.md](../geometry.md).
- **Angles in families.** 45 and 90, or 30 and 60. A stray 52 looks like an error unless it is alone and large.

A grid of circles is one good way to limit a form: the designers of the 2012 Twitter bird say they built it so. Drawn over a finished mark it proves nothing: Apple's designer says he drew the apple more or less freehand.

## 7. Anchors

An outline with few points is smooth at any size, light, and can be changed by the next person.

- Put points at the extremes: top, bottom, left, right of each curve, and at corners.
- One curve between two points does one job. An S needs a point in the middle.
- Handles are straight across or straight up at an extreme.
- A circle needs four points. Two shapes joined should not leave the old points inside.

`test` lists faults by place: *spare* (a point that could go), *twin* (two points in the same place), *kink* (nearly smooth), *slip* (a line that is nearly level), *sliver* (a piece too short to see), *loop* (a handle much longer than its curve). The engine's own output is clean in most cases; drawings from tracing tools seldom are.

Never deliver live strokes, live text, masks or filters in a mark. `logo.mjs test` names text, masks and filters. It outlines strokes without saying so: look for those yourself.

## 8. When to draw by hand

Shapes and cuts suit things that are built. Animals, hands, faces, cloth and script need a hand. Then: draw on paper from a real one, choose the best, place it under a pen tool and put down as few points as will hold it. Bring the path in with `path('…')` and do the cutting and fitting here.

To keep some of the hand in a clean mark, leave one honest irregularity: a leaning stroke, uneven teeth, one ear up. One, large enough to be seen at 32 px.

## 9. Checks

- [ ] No line or gap is under 63 units on a 1000 canvas, and the main ones are over 95
- [ ] One gap and at most two line weights, or a reason
- [ ] Corrections were made by looking at the picture, not by rule
- [ ] Symmetrical parts are exactly so; the others plainly are not
- [ ] Points sit at extremes and corners, with none to spare
- [ ] Nothing depends on a stroke, a font, a filter or a white shape on top
