# From one line to a design: the plan of a trial, written before it

*24 December 2026. Written after watching three agents use the skill, and before the changes were built or tried. What is changed later in this plan is listed at its end.*

## The question

People ask for design in one line and do not answer questions. Does the skill do better when it (a) knows the trade and looks into the project before it speaks, (b) tries the running page in all its states instead of looking at one picture, and (c) says one next thing from evidence instead of offering fifty commands?

## What was seen first

Three agents used the skill as it stood (commit 711dfe7), each on one line: "make me a website for my bakery", "an app to track my plants", "make this look better" on a plain orders screen. Each kept a diary. What came back more than once:

1. The first answer was empty where it mattered. "Make this look better" was "not a kind of work", with the project folder in hand. For the bakery, the fallback for the most important question was "read the material supplied"; there was none.
2. Clichés were those of software pages. The usual bakery had to be written down by the agent, "and it is the one that matters".
3. Three commands wanted to give the idea and nothing said how they fit together. The one that asked for unlikely ideas helped each time; the one that dealt random directions helped nobody.
4. The step that changed the orders screen most was a test the agent wrote itself: every control, widths from 320 to 1440, large text, forced colours, no result. The skill names these things and has no command for them.
5. Two tools were wrong: one advised black text on a dark green bar, one gave a phone app the size of a Mac screenshot.

## What will be changed

- `sn start`: one question at most, assumptions that can be swapped in a word, what the trade needs and what its usual look is, and a look into the folder.
- `sn try`: presses every control, walks the states it finds, the widths between the usual ones, large text, longer words, the keyboard, and a server that does not answer.
- `sn next`: one command after each change. It gathers all measurements of this version, says the one thing to do now, and what got better or worse.
- The two wrong tools are mended.

## Hypotheses

| | Expected | Measured by | It fails if |
| --- | --- | --- | --- |
| H1 | Pages made with the new skill have fewer things that do not work | People-like testers: fresh agents who do not know the skill use each page from a list of tasks and write down what breaks. `sn try` is **not** the judge of this: it would mark its own homework | The new pages have as many faults or more |
| H2 | Blind judges prefer them, or at least do not prefer the old ones | Pairs, both orders, judges who made none of them | Old is chosen more often |
| H3 | It does not cost more | Tokens and time of the makers | More than a fifth dearer |
| H4 | The form says whose it is, with every word hidden | A fresh agent sees the page with its words masked and picks which of five descriptions of rivals in the same trade it was made for. Chance is 1 in 5 | Not above the old skill |

## How

- Four briefs, one line each, that were not used in any earlier trial and are named nowhere in the skill: chosen before the changes and kept in a file the maker of the changes does not use while building.
- Each brief is made twice, by fresh agents of the same model: once with the skill as it was, once as it is after the changes. They do not know there are two.
- Eight pages are few. A difference that is not large is not a result, and it will be called what it is.

## What this cannot show

Whether people prefer the pages: judges and testers are models. Whether it helps other models. Whether the briefs are like yours.

## Added while the trial ran: a second question (H5)

*24 December 2026, 14:20 UTC. Written after the makers' ideas were seen, before the new method was built.*

**What was seen.** The skill asks for five ideas "that another good designer would not arrive at", each with its chance, and a script draws one. Two makers who did not know of each other worked on each brief. For the pool both made level water on a sloping hill. For the rota both made the home as a house front, a window for each shift, a dark pane for a gap. For the violin one made seven violins nested by size; the same idea stood in the other's list, with a chance of 0.06. Three pairs of three met on an idea that the model called unlikely.

**What we think.** Chance comes too late. The script draws among ideas that every copy of the model has already had. If chance chooses what an idea must be made *from*, before there is one, two makers should meet less often.

**The change.** The maker writes twelve true things about the subject. The script draws two of them and one way of looking (from a fixed list), three times. Each hand must become one idea.

| | Expected | Measured by | It fails if |
| --- | --- | --- | --- |
| H5a | Makers meet less often | Ten fresh agents, five with each method, each on the same three new subjects. One idea chosen for each. A fresh agent who knows of no methods gets all the ideas for a subject, shuffled, and groups those that a passer-by would call the same idea. Counted: pairs of makers with the same idea, of 10 for each method and subject | The new method's makers meet as often |
| H5b | The ideas are not worse | Another fresh agent gives each idea, unlabelled, 1 to 5 for: would it make a good piece for this subject? | The new method is lower by half a point or more |

**Subjects**, chosen because nobody has worked on them here: a website for a village choir; an app for four families who share one car; a poster for a repair café.

## Added again: a third method (H5c)

*24 December 2026, 14:35 UTC. Written after H5a and H5b were counted, before the third method was built.*

**What was found.** With the old method 6 of 30 pairs of makers met on the same idea, with dealt hands 2 of 30. The ideas from dealt hands scored 2.9 of 5, the old ones 3.9. By the rule above H5b fails, and dealt hands do not become the usual way.

**What we think.** The scorer's reasons for the low ones: "too many meanings", "overcrowd it", "hard to read". A hand forces three things (two true ones and a way of looking) into one idea. Chance may help and crowding may harm.

**The change.** One true thing to a hand, no way of looking, and the simplest idea it gives.

**Test.** Five fresh agents, the same three subjects. Their ideas are shuffled among the ten there are, and all fifteen are grouped by two fresh agents and scored by two fresh agents, who know of no methods. It becomes the usual way if no more than 3 of its 30 pairs meet **and** its ideas are less than half a point below the old method's. Otherwise the old way stays.

**A fault of our own in the first round.** `draw` took a fixed seed unless told otherwise, so every maker with the old method drew the same places from their lists. That may have made some of them meet. Drawing is by real chance from now on, but the old ideas used here were made before.

**Counted, 14:29 UTC.** One true thing: 4 of 30 pairs met, one more than allowed. By the rule it does not become the usual way. But its ideas scored 4.2 of 5 with both scorers, the old method's 3.6. Nobody had predicted that, so it proves nothing yet.

## A test of the surprise (H6)

*24 December 2026, 14:32 UTC. Written before any of its makers started.*

| | Expected | Measured by | It fails if |
| --- | --- | --- | --- |
| H6 | Ideas made from one true thing, dealt by chance, are rated higher than ideas drawn from a list of unlikely ones, and their makers do not meet more often | Ten fresh agents, five with each method, four new subjects each. All ideas shuffled. Two fresh agents score each idea twice, 1 to 5: is it clear and right for these people; would it be remembered as theirs and nobody else's. Two others group | The average is not at least 0.3 higher, **or** its makers meet more often than with the old method |

**Subjects.** A website for a library in a van. An app for people who share an allotment. A poster for a night walk to listen to owls. A leaflet for a knife sharpener who comes to the market.

**What was mended first.** Both methods draw by real chance now. The second question is new: the first scorers were asked for "understood at once", which favours whoever is told to be simple.

## How it ended

H1 failed (26 faults and 26). H2 held, just (two pairs each). H3 held for tokens and failed for time. H4 failed: both versions were recognised every time, so the question was too easy. H5a held and H5b failed. H5c failed by one pair. H6 failed, clearly: 3.4 against 4.1, though its makers met less often (1 of 40 pairs against 5). Numbers, pictures and what was done about it: [`RESULTS.md`](../../RESULTS.md).

**What changed on the way.** H2 was judged by four judges in two orders, one of them another model. The version tried here was frozen before its last faults were mended; the mended one has not been tried.
