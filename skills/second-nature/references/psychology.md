# Psychology

*What is known about eyes, attention, memory, decisions and motivation, and what each finding lets you decide.*

[cognition.md](cognition.md) has the working table of laws. This file is the depth behind it: where each law comes from, how solid it is, how it gets misused, and the parts of human vision and motivation that the popular lists leave out. Sources are named so claims can be checked; [sources.md](sources.md) has the full references.

**Goes further:** [principles/INDEX](principles/INDEX.md) (240 named effects, each graded) · [perception](perception.md) (the senses as numbers) · [engagement](engagement.md) (reward, habit and the line) · [effort](effort.md) (the effort models in practice) · [aesthetics](aesthetics.md) (the evidence on beauty).

## Contents

1. How to use a "law"
2. The nineteen, with their limits
3. The eye
4. Attention
5. Memory
6. Deciding
7. Effort: counting what a design costs
8. Motivation, and why people come back
9. The line: satisfying versus compulsive
10. Six claims to stop repeating

## 1. How to use a "law"

They are of four different kinds, and only the first can carry weight alone.

| Kind | Examples | Treat as |
| --- | --- | --- |
| Measured, replicated | Fitts, Hick–Hyman, the Gestalt grouping principles, serial position, Von Restorff | Reliable inside the conditions they were measured in |
| Measured, contested | Zeigarnik, choice overload, loss aversion at small stakes, the golden ratio | A hypothesis. Say "may" |
| Maxims from engineering | Tesler, Postel, Jakob, Occam | Good advice with no number attached |
| Satire or illustration | Parkinson (a 1955 humour essay), Pareto's 80/20 | A reminder, not evidence for a design |

Use a law to generate a design or to question one. Do not use it to win an argument: "Hick's law says fewer options" has justified a great deal of bad design.

## 2. The nineteen, with their limits

| Law | Origin | What it actually supports | The common misuse |
| --- | --- | --- | --- |
| **Aesthetic–usability** | Kurosu & Kashimura 1995; Tractinsky 1997 | People *judge* attractive interfaces as easier, and forgive more. First impressions form in about 50 ms (Lindgaard 2006). A 2026 meta-analysis of 31 studies also finds a small, very variable effect on measured performance (Schlamann, Nestler & Thielsch, g ≈ 0.29) | Counting on beauty to make a design work. It also hides problems in testing: discount "it looks great" and watch what people do |
| **Doherty threshold** | Doherty & Thadani, IBM, 1982 | Fast responses keep people working. The better-grounded limits are 0.1 s, 1 s and 10 s (Miller 1968; Card et al. 1991) | Treating 400 ms as a constant of perception |
| **Fitts's** | Fitts 1954; MacKenzie 1992 | Time = a + b·log₂(D/W + 1). Robust. Edges and corners act as infinitely deep targets for a mouse, because the pointer stops | "Make everything big." The gain is logarithmic; W is measured along the direction of travel; edges do not help on touch |
| **Hick's** | Hick 1952; Hyman 1953 | Reaction time grows with log₂(n + 1) for practised, ordered, equally likely choices | "Fewer options, always." It does not describe reading an unfamiliar list (linear) or a considered choice such as a price plan |
| **Jakob's** | Nielsen 2000 | People bring expectations from everything else they use | An excuse never to improve anything. Keep convention in navigation and input; spend novelty on content and feeling |
| **Common region** | Palmer 1992 | A shared boundary groups, and can override proximity | Boxes inside boxes |
| **Prägnanz** | Wertheimer 1923; Koffka 1935 | Ambiguous forms are read as their simplest structure | Equating it with minimalism |
| **Proximity** | Wertheimer 1923 | Nearness reads as relation | Uniform spacing, which erases structure |
| **Similarity** | Wertheimer 1923 | Likeness reads as same kind. Weaker than region or connection | Links and non-links styled alike |
| **Uniform connectedness** | Palmer & Rock 1994 | A visible connection groups very strongly and can override proximity and similarity. Whether it is always the strongest is contested (Han et al. 1999) | Connector clutter |
| **Miller's** | Miller 1956; Cowan 2001 | Working memory holds about four chunks, not seven, without rehearsal | "No more than seven menu items." Visible items are not being held in memory |
| **Occam's razor** | Ockham, 14th century | Prefer the explanation with fewest assumptions | "Remove features" |
| **Pareto** | Pareto 1896; Juran 1951 | Usage is usually very uneven | Quoting 80/20 as a measurement. Instrument, then optimise the top paths |
| **Parkinson's** | Parkinson, *The Economist*, 1955 | As a law, nothing: it was satire. A narrow laboratory effect does exist: given more time than a task needs, people take longer over it (Aronson & Landy 1967; Brannon, Hershberger & Brock 1999) | Artificial time pressure |
| **Postel's** | Postel, RFC 761, 1980 | Accept input in any reasonable form; show what you understood | Silently accepting ambiguous input without showing the result |
| **Serial position** | Ebbinghaus 1885; Murdock 1962 | First and last items are *recalled* best | Applying a recall effect to navigation that is always visible. Ends of a bar are still best, for reach and scanning |
| **Tesler's** | Larry Tesler, 1980s | Complexity is conserved; someone absorbs it | Hiding it until the person is helpless |
| **Von Restorff** | von Restorff 1933 | The one different item is remembered | Emphasising several things, which emphasises none |
| **Zeigarnik** | Zeigarnik 1927 | Contested. A 2025 meta-analysis (Ghibellini & Meier) found no memory advantage, but a reliable urge to *resume* interrupted tasks (the Ovsiankina effect) | Nagging about incomplete profiles. What the evidence supports is drafts and easy resumption |

## 3. The eye

Design is delivered through an instrument with hard limits.

- **Sharp vision is tiny.** The fovea resolves detail over about 2° of arc: roughly a thumbnail at arm's length, one or two words. Everything else is reconstructed from memory and guesswork. A person does not see a screen; they sample it.
- **The eye jumps.** Fixations last about 200–300 ms, joined by saccades during which almost nothing is taken in. A layout with five things to look at costs at least a second before any thinking starts.
- **The periphery sees movement, not detail or colour.** A small static colour change at the edge of a screen goes unseen; anything that moves or appears there pulls the eye whether the person wants it to or not. Reserve motion in the periphery for things that deserve an interruption.
- **Detail is carried by lightness, not hue.** Luminance acuity is about five times finer than colour acuity. Two colours of equal lightness cannot hold an edge between them, however different their hues. Text, icons and boundaries need lightness contrast; hue is for areas.
- **Blue is the weakest channel.** Blue-sensitive cones are a few percent of the total and are absent from the very centre of the fovea, and short wavelengths focus in front of the retina. Small saturated blue text on a dark ground is hard to focus. Saturated red beside saturated blue appears to sit at a different depth and shimmers.
- **Contrast sensitivity falls for fine detail and with age.** Thin, light type needs more contrast than its ratio suggests. Much less light reaches the retina at 60 than at 20.
- **Scanning.** The F-shaped pattern (NN/g 2006, 2017) is what happens when a page gives the eye no stronger cue; it is a failure to design against, not a layout to design for. Headings, short paragraphs and a visible hierarchy produce the efficient "layer-cake" scan instead. The Z-pattern and the Gutenberg diagram have no comparable evidence.
- **Above the fold** still gets most attention: about 57% of viewing time in the first screenful and 74% in the first two (NN/g 2018). People scroll when the first screen gives them a reason to.

What follows: one focal point per view; hierarchy made of size and lightness before colour; anything that changes should change near where the person is looking, or move.

## 4. Attention

- **Pre-attentive features** (Treisman & Gelade 1980): a difference in hue, size, orientation or motion is found in a fraction of a second regardless of how many other items there are. A *combination* (red and round) is not: it has to be searched for. Encode one status with one feature.
- **Change blindness** (Rensink et al. 1997): a change that happens during a blink, a saccade or a page redraw is routinely missed. Animate the change, or put it where the eye already is.
- **Banner blindness** (Benway & Lane 1998): people ignore anything that looks like an advertisement, including real content styled or placed like one.
- **Inattentional blindness:** people concentrating on a task do not see what they are not looking for. A message that matters goes in the path of the task, not beside it.
- **Flow** (Csikszentmihalyi 1990) needs a clear goal, immediate feedback and a challenge matched to skill. An interface cannot create it, but a modal, a spinner or an unexpected sound can end it. Returning to an interrupted task takes many minutes (Mark et al. 2005).

## 5. Memory

- **Recognition is cheap, recall is expensive.** Show the options; show recent items; show the current state.
- **About four chunks** survive without rehearsal, for seconds. Never make a person carry a value from one screen to another: show it again.
- **Chunking** (Miller 1956; Chase & Simon 1973): 4111 1111 1111 1111 is four things, not sixteen.
- **Peak–end** (Kahneman et al. 1993): an experience is remembered by its most intense moment and its last one. Spend craft on the completion state and on the worst error, not evenly.
- **Mental models** (Norman 1983): people act on their own picture of how the thing works. Match that picture, not the database schema. When the two must differ, the interface's job is to teach the difference in the first minute.

## 6. Deciding

- **Defaults** are the strongest tool here: most people keep them (Johnson & Goldstein 2003), which makes choosing one a responsibility. Default to what serves the person. Pre-ticked consent is unlawful in the EU.
- **Choice overload is not a law.** The jam study (Iyengar & Lepper 2000) is famous; a meta-analysis of 50 experiments found an average effect near zero (Scheibehenne et al. 2010). It appears when options are hard to compare and the person has no prior preference. The remedy is a recommended default and good filtering, not fewer options.
- **Anchoring** (Tversky & Kahneman 1974): the first number seen colours the rest. Use it honestly: an invented "was" price is unlawful in many places.
- **Loss aversion** (Kahneman & Tversky 1979) is real for large stakes and weak for small ones (Gal & Rucker 2018). Say concretely what a destructive action will remove. Do not shame people for declining.
- **The paradox of the active user** (Carroll & Rosson 1987): people start using a thing at once and never read the manual, even when reading would save time. Teach inside the task.
- **Information scent** (Pirolli & Card 1999): people follow the link whose label best predicts what they want, and leave when the scent fades. Labels are navigation.
- **The three-click rule is false** (Porter 2003; NN/g). People do not give up after three clicks; they give up when they lose the scent. Many confident clicks beat few uncertain ones.

## 7. Effort: counting what a design costs

"Reduce friction" becomes useful when it has a unit. `scripts/effort.mjs` implements these.

| Model | Predicts | Use it to |
| --- | --- | --- |
| **Keystroke-Level Model** (Card, Moran & Newell 1980) | Time for a practised person to do a task: K 0.2 s per key, P 1.1 s to point, H 0.4 s to move a hand between devices, M 1.35 s to think | Compare two flows before building either |
| **Fitts's law** | Time to reach a target | Decide size and placement of the frequent action |
| **Steering law** (Accot & Zhai 1997) | Time to travel through a tunnel: proportional to length ÷ width, so much harsher than Fitts | Design submenus, sliders and anything dragged along a track |
| **Hick–Hyman** | Time to pick among familiar options | Order and group long menus |

What the numbers teach, every time:

- **Thinking dominates.** One M (1.35 s) costs as much as six or seven keystrokes. Removing a decision beats removing a click. A remembered choice, a sensible default or a recognisable label removes an M.
- **Switching devices is expensive.** Each move of the hand between keyboard and pointer is 0.4 s. Let a task be finished on the device it started on.
- **Travel is paid twice:** there and back. Put the result of an action near the action. Open menus at the pointer. Put the confirm button where the pointer or thumb already is.
- **Scrolling is cheap, hunting is not.** A long page with clear headings costs less than a short one that makes people guess where things are.
- **On a phone, accuracy and preference are best at the centre of the screen**, and the top corners are the costliest reach (Hoober 2013, 2017: 49% of use is one-handed). Put the main content and its actions in the middle, navigation along the bottom edge, and nothing destructive where a thumb rests.

Write the cost down when proposing a change: "this takes the common path from M P B M P B M K×8 to M P B". It turns a taste argument into arithmetic.

## 8. Motivation, and why people come back

People return to a product for reasons that can be designed for honestly.

| Reason | Evidence | What to build |
| --- | --- | --- |
| **It works, fast, every time** | Response-time research; habit formation depends on a reliable reward | Speed and predictability before anything charming |
| **It makes me feel capable** | Effectance (White 1959): pleasure in causing an effect. Self-determination theory (Deci & Ryan): autonomy, competence, relatedness | Immediate, proportionate answers to every action; visible mastery (shortcuts, history, things the person made) |
| **Operating it is pleasant** | Game-feel research: feedback works when it is coherent and tied to the action, and stops working when it is piled on (Hicks et al. 2018; Kao et al. 2024) | See [delight.md](delight.md) |
| **I can see I am getting somewhere** | Goal gradient (Kivetz et al. 2006); endowed progress (Nunes & Drèze 2006: 34% against 19% completion with a head start) | Real progress, shown. Credit only what has actually been done |
| **It is mine** | The IKEA effect (Norton et al. 2012): people value what they helped make | Light, successful customisation; content the person created kept safe and easy to find |
| **It ended well** | Peak–end | A completion moment worth having; a clean exit |

## 9. The line: satisfying versus compulsive

The same knowledge builds both, so the skill takes a position.

**Satisfying** design rewards an action the person already chose to take, and leaves them free to stop. **Compulsive** design manufactures the urge to act: unpredictable rewards (the variable-ratio schedule, Ferster & Skinner 1957), bottomless feeds with no stopping point, streaks that punish a missed day, invented scarcity, shame for saying no, cancellation harder than sign-up.

Do not build the second kind, and say so if asked to. The reasons are practical as well as ethical: regulators treat these as deceptive (the FTC's 2022 report *Bringing Dark Patterns to Light*; Article 25 of the EU Digital Services Act; the EU's mandatory withdrawal button from June 2026), and people come to resent what they cannot put down.

A test that settles most cases: **would the person thank you for this if they understood exactly how it worked?** A satisfying detent passes. A notification timed to interrupt a gap in their day does not.

Stopping points are a feature. Give feeds an end, tasks a "done", and sessions a natural close.

## 10. Six claims to stop repeating

1. "Seven plus or minus two items in a menu." Miller's number was about recall, was offered half in jest, and has been revised to about four.
2. "Hick's law says cut the options." It says to organise them.
3. "Too much choice paralyses people." Sometimes, under specific conditions.
4. "Design for the F-pattern." It is what bad pages produce.
5. "The golden ratio is the most pleasing proportion." The evidence does not support a special preference (Markowsky 1992). It is one good ratio among several.
6. "Blue builds trust, red converts." Colour meaning is learned and local; what converts is contrast with the surroundings.
