# Colour plan: [project]

<!-- How to use: copy, fill every [bracket] in order, delete these comments. Sections 1 and 2 come before
     any colour is chosen: if a job cannot be written, the colour is not needed. Typical jobs and areas for
     47 kinds of work: references/color/use-cases-screen.md and use-cases-world.md. -->

[Date] · Owner: [name] · Made for: [screen, print, place, film]

## 1. What colour must do here

**In one line:** [Colour has to … so that people can …]

**It should feel:** [one physical, specific thing: "a workshop at seven in the morning"]. **Not:** [the nearest wrong reading: "a children's hospital"].

**Where it is seen:** [device, paper, wall, shelf, stage] in [light: daylight, office, candlelight, dark] from [distance].

**What people in this category expect:** [the usual colours]. **We will:** [join them / leave them], because [reason].

## 2. Jobs, before colours

<!-- Leave the last two columns empty until every job is written. Areas add to 100. Ink counts with the ground. -->

| Part | Its job here | Area, % | May not be used for | Colour | Value |
| --- | --- | --- | --- | --- | --- |
| Ground | [What everything sits on] | [70] | [ ] | [ ] | [ ] |
| Ink | [What is read] | in ground | [ ] | [ ] | [ ] |
| Main | [The colour people will name] | [12] | [Status, errors] | [ ] | [ ] |
| Support | [Area without a message] | [14] | [Anything that can be pressed] | [ ] | [ ] |
| Accent | [The one thing to notice: name it] | [4] | [Decoration, headings] | [ ] | [ ] |
| [Extra] | [A job none of the others can do, or delete the row] | [ ] | [ ] | [ ] | [ ] |

**Colours that already mean something here:** [status, safety, money up and down, a map's water, a faith or an occasion]. They stay reserved.

## 3. Three candidates

<!-- Three that differ in feeling, not three shades of one idea. `node scripts/palettes.mjs` lists the library's. -->

| | Palette or source | What it says | What it risks | Kept? |
| --- | --- | --- | --- | --- |
| A | [ ] | [ ] | [ ] | [ ] |
| B | [ ] | [ ] | [ ] | [ ] |
| C | [ ] | [ ] | [ ] | [ ] |

**Chosen:** [A, B or C], because [reason that mentions the job in section 1].

## 4. Pairs that carry text or meaning

<!-- Only these pairs are allowed. Measure each: `node bin/sn.mjs contrast "#ink" "#ground"`. -->

| On top | Behind | Used for | Needs | Ratio, light | Ratio, dark |
| --- | --- | --- | --- | --- | --- |
| Ink | Ground | Body text | 7:1 (4.5 at least) | [ ] | [ ] |
| Ink | Support | Text on panels | 4.5:1 | [ ] | [ ] |
| [ ] | Main | Label on main | 4.5:1 | [ ] | [ ] |
| [ ] | Accent | Label on accent | 4.5:1 | [ ] | [ ] |
| Accent | Ground | Icon, button edge | 3:1 | [ ] | [ ] |

**Never put together:** [pairs that vibrate, vanish or say the wrong thing].

## 5. States, dark version, other materials

- **Hover / selected / pressed:** [half a step / one step / two steps]
- **Dark version:** [redrawn / not needed, because …]
- **Printed, dyed or painted as well?** [no / yes: fill in `colour-spec.md`]
- **Pictures beside it:** [how they are graded: `grade-plan.md`]

## 6. Checks

- [ ] Every job was written before its colour
- [ ] The areas add to 100 and the layout is close to them
- [ ] It works in greyscale, and nothing depends on hue alone
- [ ] Seen on the real device, paper or wall, in the real light
- [ ] Someone who was not in the room could say what the accent is for
- [ ] Someone from the culture it is for has seen it
