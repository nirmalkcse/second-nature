# Layout

*Grids, spacing and composition: where things go, how far apart, and why it looks intended.*

[geometry.md](geometry.md) covers corners, optical alignment and the shape system. This file covers the page: the grid under it, the gaps in it, and how a composition is balanced. Numbers marked "convention" are common practice with no canonical source; treat them as starting points.

**Goes further:** [screens/marketing](screens/marketing.md) (page anatomies) · [screens/product](screens/product.md) (app screen anatomies) · [shape](shape.md) (geometry as layout material) · [navigation](navigation.md) (structure above the page) · [principles/composing](principles/composing.md) (balance, rhythm and proportion, graded) · [foundations/composition](foundations/composition.md) (composition for any medium) · [media/editorial](media/editorial.md) (page grids and canons) · [media/posters-outdoor](media/posters-outdoor.md) (the one-second layout).

## Contents

1. Spacing: the system
2. The proximity rule
3. Grids
4. Widths and breakpoints
5. Composition
6. Proportion, honestly
7. Responsive behaviour
8. The phone in the hand
9. Density
10. Anatomy numbers
11. Checks

## 1. Spacing: the system

- **One scale, from a 4 pt base.** A workable set: 2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Small steps are close together and large ones spread out, so neighbouring values always look different (Wathan & Schoger, *Refactoring UI*: adjacent values at least about 25% apart).
- **Why 4 and 8:** they stay whole pixels at 1.5×, 2× and 3× display scales, and they remove a class of arbitrary decisions. Use 4 for tight interiors and type, 8 for layout.
- **Start with too much space and remove it.** Cramped is the default failure; generous reads as confident.
- **Space before lines.** Separate with distance first, then a change of tone, then a hairline, then a box.
- **Optical, not numeric.** Text boxes carry invisible padding from their line height; a block of text looks further from the edge above than the number says. Trim it (`text-box: trim-both cap alphabetic` where supported) or compensate by eye.
- **Fluid space** between a minimum and maximum viewport: `clamp(1rem, 0.5rem + 2vw, 2rem)`. Keep a `rem` term so text zoom still works.

## 2. The proximity rule

The single most useful layout rule: **space inside a group is smaller than space between groups.**

| Relationship | Typical gap |
| --- | --- |
| Label to its own field; icon to its label | 4–8 |
| Lines inside one item (title, meta) | 2–6 |
| Items in a group (rows, fields) | 8–16 |
| Groups within a section | 24–32 |
| Sections of a page | 64–128 |

- A heading sits **closer to what it introduces** than to what came before: more space above than below.
- A label is nearer its own field than the field above it.
- The between-group gap is about 1.5–2 times the within-group gap. Less, and the grouping disappears; equal spacing everywhere erases structure entirely.
- Padding inside a container is no larger than the gap between containers of that kind, or the contents look unrelated to their own edge.

## 3. Grids

| Grid | What it is | Use for |
| --- | --- | --- |
| **Column** | 12 columns on wide screens (12 divides by 2, 3, 4 and 6), 8 at medium, 4 on phones, with gutters and margins | Most pages |
| **Modular** | Columns and rows, giving fields (Müller-Brockmann) | Dashboards, galleries, editorial |
| **Baseline** | Everything sits on multiples of the body line height | Text-heavy pages. On the web, consistent multiples of 4 matter more than strictness |
| **Compound** | Two column grids overlaid (4 with 5, or 4 with 6) | Layouts that feel ordered but not obvious |
| **Intrinsic** | Tracks sized by their content, mixed with fixed and fluid ones (Simmons) | Components that must work in any slot |

Tools:

```css
.grid   { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: var(--sn-space-4); } /* reflows with no breakpoints */
.cards  > * { display: grid; grid-template-rows: subgrid; grid-row: span 3; }   /* titles, text and buttons align across cards */
.panel  { container-type: inline-size; }
@container (min-width: 28rem) { .panel__body { grid-template-columns: 1fr 2fr; } } /* responds to its slot, not the viewport */
```

- Use `minmax(0, 1fr)` for tracks holding images or long words, or the content will widen the track.
- Align to the grid's lines, not just within cards: a shared edge across unrelated blocks is what makes a page look composed.
- **A hang line** is one height, a third or less down the page, where text starts on every page or slide. What sits above it can vary (Lupton).
- A grid is a default to depart from deliberately. One element that breaks it draws the eye; several is noise.

## 4. Widths and breakpoints

- **Prose:** 45–75 characters per line, about 66 ideal (Bringhurst): `max-width: 30em` on the element with the text size, roughly 480–600 px. Not `65ch`, which holds 73 to 91 ([typography.md](typography.md), section 6).
- **Application UI:** 1200–1440, or full width with panes.
- **Marketing pages:** 1080–1280 for the main column, with full-bleed bands.
- **On very wide screens,** cap the content and add panes or margins; never stretch lines of text.
- **Page gutters:** 16–24 on phones, 32–64 on desktop.

Breakpoints come from the content: add one where the layout breaks, not at device sizes. As reference points, the published systems cluster around these widths:

| System | Breakpoints |
| --- | --- |
| Material window classes | 600, 840, 1200, 1600 (compact below 600 covers nearly all phones in portrait) |
| Tailwind | 640, 768, 1024, 1280, 1536 |
| Bootstrap | 576, 768, 992, 1200, 1400 |
| Carbon | 672, 1056, 1312, 1584 |

Classes follow the **window**, not the device: a narrow window on a desktop is a compact layout. Height matters too: a phone in landscape has almost no vertical room, so tall sticky bars and two-row headers fail there.

## 5. Composition

**Hierarchy** has five levers: size, weight, lightness (contrast), position and surrounding space. Spend them sparingly: three cues on one level at most, one inside a sentence (Lupton, p. 94). Use weight and lightness before size, and de-emphasise the secondary things instead of enlarging the primary one (*Refactoring UI*).

- **One focal point per view,** at most two or three ranked. Squint, or blur the screen: the primary action and the grouping should survive.
- **Steps that read as steps.** A heading twice the body size is a decision; 1.1 times looks like a mistake. Use a scale with a real ratio (1.2 for dense UI, 1.25–1.333 for content, 1.5 for display).
- **Visual weight** grows with size, darkness, saturation, density and isolation. Balance is weight × distance from the centre: a small dark element far out balances a large pale one near the middle (Arnheim).
- **Symmetry** reads as stable, formal and calm; **asymmetry** as dynamic and directed. Symmetry is the safe default for single objects (a dialog, a card, a sign-in form); asymmetry gives a page direction. Pick one per composition.
- **Alignment makes invisible lines.** Fewer distinct left edges means a calmer page. Left-align text in left-to-right languages; centre only short, isolated blocks.
- **Keep pairs together.** A label pushed to the left edge and its value to the right makes the eye cross a gap on every row. Do not use `justify-content: space-between` on label and value rows wider than about 25 em (suggestion); use a two-column grid with a 1 em gap.
- **Rhythm:** repeat an interval, then break it once for emphasis.
- **Negative space is a shape.** Unequal amounts create grouping and emphasis; a pocket of space trapped in the middle of a composition distracts.
- **Contrast of scale** is the cheapest way to look deliberate: one thing very large.
- **Optical centre** is slightly above the geometric centre. A lone block centred mathematically looks low; raise it a few percent.
- **Overshoot:** round and pointed shapes must be a little larger than square ones to look the same size. See [geometry.md](geometry.md).

How people look at a page (see [psychology.md](psychology.md)): most attention goes to the first screen and to the left half; headings and short blocks produce an efficient scan; a wall of uniform text produces the F-shaped failure.

## 6. Proportion, honestly

Useful ratios, and what is true about them:

| Ratio | Value | Where it is useful |
| --- | --- | --- |
| √2 | 1.414 | Halves into itself (ISO paper). Good for split layouts |
| 3 : 2, 4 : 3, 16 : 9 | 1.5, 1.333, 1.778 | Media frames |
| Golden | 1.618 | Sidebar to content, type scales, as one option among these |
| √3, √5 | 1.732, 2.236 | Construction lines for marks and frames (Elam) |
| Musical intervals | 1.125, 1.2, 1.25, 1.333, 1.5 | Type and space scales (Brown, "More Meaningful Typography") |

- **The golden ratio is a fine ratio with no special power.** Studies do not find a consistent preference for it over nearby proportions, and most famous examples were measured after the fact (Markowsky 1992). Use it if it suits; never justify a design with it.
- **The rule of thirds** is an off-centre placement habit from painting (1797), without strong evidence. It is useful for one thing: stopping the reflex to centre.
- **What does matter** is using one ratio consistently. A scale built on any single ratio looks related to itself.

## 7. Responsive behaviour

The patterns, named by Wroblewski:

| Pattern | What happens as width shrinks |
| --- | --- |
| Mostly fluid | Columns narrow, then stack at one breakpoint. The common case |
| Column drop | Columns drop below one another one at a time |
| Layout shifter | The arrangement changes entirely at each size |
| Off canvas | Secondary content waits off-screen |
| Tiny tweaks | One column; only type and spacing change |

- **Reflow at 320 px** with no sideways scrolling and nothing lost (WCAG 1.4.10), which is also 400% zoom on a 1280 px window. Tables, maps and diagrams may scroll inside their own box.
- **Text to 200%** without loss (WCAG 1.4.4).
- **Priority, not hiding.** Decide what matters most at the smallest size; larger sizes add, they do not reveal what was withheld.
- **Change the component, not just its size:** a table becomes a list of cards; a sidebar becomes a tab bar; a hover menu becomes a sheet.
- **Never `100vw`** for width (it ignores the scrollbar) or `100vh` for height on mobile (use `dvh` or `svh`). Use `overflow-x: clip` over `hidden` to avoid creating a scroll container.
- **Tablets and foldables:** switch to list-and-detail at about 840 wide; keep content off a hinge.
- **Safe areas:** `viewport-fit=cover` and `env(safe-area-inset-*)` on anything pinned to an edge.

## 8. The phone in the hand

Observed, not assumed (Hoober 2013, 1,333 people; 2017):

- About 49% use one hand, 36% cradle the phone in one hand and touch with the other, 15% use two hands. People change grip constantly.
- **Accuracy is best at the centre of the screen** and worst in the corners: about 7 mm targets suffice in the middle and 12 mm are needed at the corners.
- People prefer to look at and touch the middle of the screen. Put the main content and its actions in the middle half to two-thirds, with secondary actions at the top and bottom edges.
- The popular "thumb zone" maps overstate the bottom of the screen: the later study found people prefer, and are most accurate in, the centre (Hoober 2017). The reliable part of the maps: the **top corners are the costliest reach** on a large phone.

What follows: primary navigation at the bottom; the main action in the lower-middle; nothing important or destructive in a top corner; larger targets toward the edges; sheets and menus that rise from the bottom.

## 9. Density

- **Comfortable** for touch and occasional use; **compact** for pointer and all-day tools. Offer the choice in dense products.
- Material removes 4 from a component's height per density step and keeps 48 touch targets regardless. Typical row heights: 24–32 compact, 36–40 default, 44–56 touch.
- Switch on input, not screen size: `@media (pointer: coarse)` enlarges targets.
- Density is achieved by tightening space and type size together, never by shrinking hit areas below their minimum or dropping contrast.
- Dense is not cluttered. A dense screen with strict alignment and one type scale reads faster than a sparse one without them.

## 10. Anatomy numbers

Conventions, to start from:

| Part | Typical |
| --- | --- |
| Header bar | 56–72 web; 44 pt iOS navigation bar; 64 dp Material |
| Bottom tab bar | 49 pt iOS; 80 dp Material |
| Sidebar | 240–280 expanded; 56–80 as an icon rail |
| Hero | 60–100 svh, with the next section peeking |
| Section padding | 64–128 desktop, 40–64 phone: `clamp(3rem, 8vw, 8rem)` |
| Card padding | 16–24 (12 dense, 32 marketing); the gap between cards at least the padding |
| List row | 44 pt minimum iOS; 56 / 72 / 88 dp for one, two, three lines in Material; 32–40 in desktop tables |
| Form | One column, 320–480 wide, fields 40–48 tall |
| Dialog | 400–640 wide, with at least 16 of margin on a phone |
| Button | 36–40 tall default, 44–48 touch, horizontal padding about twice vertical |
| Icon | 16, 20 or 24, matched to the text's weight and aligned to its cap height |

## 11. Checks

- [ ] Every gap is on the scale; no value appears once
- [ ] Space inside each group is smaller than space around it
- [ ] Headings are nearer to what follows than to what precedes
- [ ] One focal point; the squint test passes
- [ ] Steps in the type scale are unmistakable
- [ ] Few distinct left edges; elements share grid lines across blocks
- [ ] Prose is capped near 65 characters
- [ ] Works at 320 px wide and at 200% text, with no sideways scroll
- [ ] Section rhythm varies; not every block is a card
- [ ] On a phone: primary actions low and central, nothing vital in a top corner
- [ ] Any ratio used is used consistently, and none is offered as a justification
