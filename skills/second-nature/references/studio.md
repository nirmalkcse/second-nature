# Studio

*How the teams that produce this level of finish actually work, and how to work that way with an agent.*

The finish people admire in Apple's products is less a style than a set of working habits: many options, concrete demos, one decider, obsessive iteration, and care for parts nobody sees. This file separates what Apple has said on record from what outsiders have reported, and from folklore, then turns the habits into a method. [apple-lineage.md](apple-lineage.md) has the history and the sources for the interface behaviours.

**Goes further:** [apple-craft](apple-craft.md) (an annotated index of Apple's design talks and documented practice) · [critique](critique.md) (frameworks and a scorecard) · [research](research.md) (testing with people) · [foundations/mindset](foundations/mindset.md) (the standards behind the habits) · [workflows](workflows.md) (end-to-end procedures per discipline) · [leadership](leadership.md) (running a design team).

## Contents

1. What is on record, what is reported, what is folklore
2. Eight habits
3. The principles Apple publishes
4. What the hardware teaches software
5. Working this way with an agent
6. A critique that finds things
7. Checks

## 1. What is on record, what is reported, what is folklore

| Claim | Status |
| --- | --- |
| "Design is how it works" | On record: Steve Jobs, *New York Times Magazine*, 2003 |
| Focus means saying no to good ideas | On record: Jobs, WWDC 1997 |
| Use good wood on the back of the cabinet, though nobody sees it | On record: Jobs, *Playboy*, 1985 |
| Interfaces should respond instantly, be interruptible, track 1:1, project momentum and use springs | On record: "Designing Fluid Interfaces", WWDC 2018 |
| Prototype by make, show, learn, with whatever tool is fastest | On record: "60-Second Prototyping", WWDC 2017; "Fake It Till You Make It", WWDC 2014 |
| Eight design principles: purpose, agency, responsibility, familiarity, flexibility, simplicity, craft, delight | On record: Human Interface Guidelines, 2026 |
| Ten mockups, then three, then one; pixel-perfect mockups; paired brainstorm and production meetings | Reported: Michael Lopp, 2008 |
| Decisions are made over working demos, by a small team with one decider | Reported: Ken Kocienda, *Creative Selection*, 2018 |
| Every task has one directly responsible individual | Reported: Adam Lashinsky, *Inside Apple*, 2012 |
| A small industrial design studio that works from physical models | Reported: Leander Kahney, *Jony Ive*, 2013; Ive in interviews |
| The Mac Pro's lattice is a spherical array machined into both faces of the housing, for airflow and rigidity | On record: Apple's product description, 2019 |
| The icon shape is a "quintic superellipse" | Folklore. Apple has published no formula. Measurements show a continuous-curvature shape that no single superellipse matches (Furse, Figma, 2018). Use the platform's continuous corner |
| Apple's grids and logo are built on the golden ratio | Folklore. No Apple source says so. The logo's designer drew it freehand and says the bite is there for scale, so it reads as an apple and not a cherry (Janoff, 2009); measured overlays do not give 1.618 (Cole, 2013) |
| Specific manufacturing tolerances quoted online | Unverified. Do not cite numbers |

The honest summary: the documented tools are grids and keylines, concentric and continuous geometry, optical adjustment by eye, physical-feeling motion, and a great deal of iteration. Not a secret ratio.

## 2. Eight habits

**1. Start from the experience and work back to the technology.** Decide what the person should be able to do and feel, then find the way to build it. A feature that exists because it was possible shows.

**2. Make many, keep one.** Ten genuinely different options before narrowing to three and then one (reported of Apple by Lopp 2008; section 1). The first idea is rarely wrong and almost never best. Different means different in kind, not ten colours of one layout.

**3. Decide over demos.** A working demo ends debates that words prolong. Build the smallest thing that can be tried, try it, and react to what it is, not what it was meant to be. Kocienda's seven elements of the work: inspiration, collaboration, craft, diligence, decisiveness, taste, empathy.

**4. Make, show, learn.** Prototype with whatever is fastest, on the real device, at real size, in the real setting. Show it to someone. Take the reaction without defending. Repeat. A prototype answers one question; say which.

**5. High fidelity early.** Rough sketches invite people to imagine a better product than the one being built. A precise mockup removes ambiguity and exposes problems while they are cheap. For an agent, this means building the real thing in code and looking at it, not describing it.

**6. One person is responsible for each thing.** Shared ownership is no ownership. Every decision and every detail has a name beside it. In a session with an agent, that person is the user for taste and the agent for diligence.

**7. Say no.** Most of the work is removing: features, options, words, ornaments, steps. What remains gets the care that the removed things would have diluted.

**8. Finish the back of the fence.** The empty state, the error, the fortieth screen, the focus ring, the print stylesheet, the alt text. The parts nobody demonstrates are where a product's character shows, because nobody was watching when they were made.

## 3. The principles Apple publishes

The current Human Interface Guidelines give eight, each a question for a design:

| Principle | The question |
| --- | --- |
| **Purpose** | What is this for, and does everything here serve that? |
| **Agency** | Is the person in control: can they choose, undo, stop, leave? |
| **Responsibility** | Does it respect privacy, attention, safety and the people it excludes? |
| **Familiarity** | Does it work the way people already expect? |
| **Flexibility** | Does it adapt to the device, the setting, the person's needs? |
| **Simplicity** | Is anything here that the person does not need right now? |
| **Craft** | Has every detail been considered? |
| **Delight** | Is there a moment worth remembering, in the right place? |

An earlier session ("Essential Design Principles", 2017) gives the working vocabulary: wayfinding, feedback, visibility, consistency, mental models, proximity, grouping, mapping, affordance, progressive disclosure, symmetry. Its most useful point is that these conflict, and design is choosing the balance for the context.

The Apple Design Awards name what the company rewards: delight and fun, inclusivity, innovation, interaction, social impact, visuals and graphics.

## 4. What the hardware teaches software

The physical products are a design education in themselves, and each lesson has an interface equivalent.

| In the object | The principle | In an interface |
| --- | --- | --- |
| Continuous-curvature corners: the curve begins gradually instead of where a straight edge meets an arc | Light and the eye travel across a surface without a visible join | Continuous corners; easing with no sudden change of acceleration; gradients without banding |
| One piece machined from a block | Fewer parts, fewer seams, nothing added | Fewer containers and borders; structure from space; one surface instead of nested cards |
| Seams and gaps held even all the way round | Consistency is perceived as quality | One spacing scale; edges that align across unrelated elements |
| The lattice of the Mac Pro: a pattern that is the cooling and the structure | Ornament that is the function | Decoration only where it carries information or behaviour |
| The inside laid out as carefully as the outside | Care is not rationed by visibility | Clean markup, tokens, states nobody demos |
| A crown that clicks through items; a haptic that lands with the animation | Input and output are one event | Detents, feedback on the causal frame ([delight.md](delight.md)) |
| Materials chosen for how they feel and age | Material honesty | Translucency only where something moves beneath; no fake textures |
| The same radius family across phone, tablet, laptop and watch | A family resemblance by geometry, not by logo | One shape language and one motion language across every screen |

## 5. Working this way with an agent

A method that applies the habits inside one working session.

1. **State the experience first,** in a sentence: who, doing what, feeling what afterwards.
2. **Diverge in words.** Write three to ten directions, two lines each, that differ in kind. This costs almost nothing and is where an agent's first-idea bias is cheapest to defeat.
3. **Pick one with a reason,** and say what was given up. If the choice is a matter of taste, show the person the top two and let them decide: taste is theirs.
4. **Build the smallest real version** of the riskiest part first: the hero, the core gesture, the one screen everything hangs on. In code, at real size.
5. **Look at it.** Run it, screenshot it at phone and desktop widths, in light and dark. React to what is on the screen. An agent that never looks is designing by description.
6. **Critique against a list** (section 6), fix what is found, and stop after two rounds: the third round usually trades one thing for another.
7. **Finish the back of the fence:** states, keyboard, reduced motion, worst-case content.
8. **Report as a designer would:** the direction and why, what was rejected, what was verified by looking and what needs the person's own eyes and hands.

Scale the method to the request. A fix to one button is step 4 only.

## 6. A critique that finds things

Asking "is this good?" finds nothing. Ask these of a screenshot, in order:

1. **Squint.** What is the first thing seen? Is it the most important thing?
2. **Cover the logo.** Could this be any company's? What here is specific?
3. **Count** the type sizes, colours, radii and distinct left edges. Each should be a small number.
4. **Trace a task** with a finger. Where does the eye or hand have to jump? Where is there a decision that a default could remove?
5. **Find the weakest part.** There always is one. Name it and fix that, not something easier.
6. **Remove one thing.** Whatever is least missed, remove it. Repeat until the next removal would hurt.
7. **Look at the edges:** the smallest text, the corners, the alignment of icons with text, the spacing around the last item.
8. **Break it:** a long name, no data, an error, 320 pixels, dark mode, the keyboard alone.
9. **Ask what would be embarrassing** if a designer you respect looked at this for a minute.

A separate reviewer with a fresh view finds more than the builder re-reading their own work. When the task is large enough, have the result reviewed by an agent that did not build it and was not told what to expect.

## 7. Checks

- [ ] The experience was stated before the layout
- [ ] More than one direction was considered, and the choice has a reason
- [ ] It was built and looked at, at real sizes, before being called done
- [ ] Decisions of taste were put to the person
- [ ] The weakest part was named and improved
- [ ] The unseen parts were finished
- [ ] No claim rests on a secret ratio or an unverified story
