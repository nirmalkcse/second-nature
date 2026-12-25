# The map: a review of its places, and a trial of whether it helps. The plan, written before either

*25 December 2026. Written and pushed before the review and before the trial.*

## Where it stands

`sn map` puts every file, command and law of the library under the needs it serves. 318 places are there because a card names the thing. About 1,670 more were worked out from links between files and from shared words, and 319 laws were attached to cards the same way. Nobody has read them.

## 1. The review

Every place that a card does not name itself, and every law shown with a card, is read by a reviewer who made none of it: the card's own line, the thing's own line, and the file when the line does not settle it. For each: does somebody doing this kind of work gain from being pointed here? Yes, no, or cannot tell.

- A place judged **no** is taken out of the map by a table kept in the repository, so that the judgement is on record and can be undone.
- Reported: how many places and laws were read, how many were wrong, by which of the three ways they had been found (a link, shared words, the part of the library they stand in), and a sample of the removals that I read myself.
- The reviewers are models. Their no is a reading, as the places were.

## 2. The trial: does an agent find the right guide more often with the map?

- **Twenty-four guides** are drawn by a seeded draw from the references, across the parts of the library, leaving out catalogues and the files of principles. For each, a writer who reads only that one file writes a situation in which somebody at work needs exactly that guide, in the words of the trouble and without the words of its title.
- **Finders**, agents of the same model, get the situations and the skill folder. Half are told what SKILL.md said before the map: the cards (`sn pack`), `references/INDEX.md`, `references/tools.md`. The other half are told the same and `sn map` as well. Each names up to three files, best first, for every situation, and may open files to decide. No finder is told which guide was drawn, or that another finder works differently.
- **Counted:** the drawn guide is the first named; it is among the three; and what a finder cost in tokens and in files opened.

| If, of 24 situations | Then |
| --- | --- |
| with the map the drawn guide is among the three at least 4 times more often than without | the map helps to find a guide |
| at least 4 times less often | the map hinders |
| anything between | no difference shown |

Reported whatever comes out, and the cost on both sides: a map that finds the same guide for less reading is worth saying, and so is one that finds it for more.

## Limits, known beforehand

A situation written from a guide leads back to that guide more plainly than real trouble does. The index is one page and an agent can read all of it: for finding one file it may be as good as any map. The map was made for the other question, what else there is for a need, which this trial does not ask. 24 situations: a difference of two is nothing.

## How the review came out

*Added on 25 December 2026. Nothing above was changed. The trial of part 2 has not been run yet.*

Four reviewers, who had made none of it, read every automatic place and every law shown with a card: 1,768 lines. They opened the file when the one line did not settle it.

| How the place had been found | Read | Judged wrong | |
| --- | --- | --- | --- |
| A file the card names links to it | 880 | 369 | 42% |
| It shares words with the card, or its part of the library is mapped to the card | 536 | 240 | 45% |
| A folder of templates mapped to the card | 33 | 9 | 27% |
| **Places** | **1,449** | **618** | **43%** |
| **Laws shown with a card** | **319** | **99** | **31%** |

Four more were left undecided and stay. **Two of every five automatic places were wrong**, and the two ways of finding them were about equally bad: a link from a guide the card names is no better evidence than a shared word. Typical: the guide to interface text under "social" (posts are not interface strings), the checker of 3D model files under "transitions", a law about human-like figures under "transitions", a law called "Pattern languages" under the card for surface patterns.

**What was done.** The 618 places and 99 laws are in `tools/map-review.json`, and the build leaves them out; a line deleted there puts one back. Places a card names itself (318) were not up for review and are untouched. Under the cards now: 1,012 automatic places where there were 1,674, and 219 laws where there were 319. Three cards (book, desktop, plug-in) show no law, because none of theirs fitted. 46 things are now under no card, where there were 34: tools and guides that serve every job, each under a part of the library.

**What I checked myself.** Of 30 removals drawn by a seeded draw, I would have kept 2 (the kit of tactile controls under "website"; the guide to interface text under "rebrand"). When the places went, the laws were worked out afresh and 20 laws came in that no reviewer had read: I read those and refused 11. One template, the handoff checklist, had lost every card: it is now filed by hand under logo, print and rebrand, which is what its own text is about.

**Limits.** The reviewers are models and were told to be strict; nobody checked the 1,049 they let stand, and a strict reader removes some that a generous one would keep (2 of 30 by my reading). A folder of templates was judged from its first four files. 468 places of the weakest kind (a whole part of the library mapped to a card) were not in the review. Whether the map is more useful after this than before is what part 2 asks, and it is not answered yet.

## How the trial came out

*Added on 25 December 2026. Nothing above was changed.*

Two finders of the same model, 24 situations each, each with its own copy of the skill: one copy had the map taken out, with every mention of it.

| | Without the map | With the map |
| --- | --- | --- |
| The drawn guide named first | 24 of 24 | 23 of 24 |
| The drawn guide among the three | 24 of 24 | 24 of 24 |
| Files opened | 102 | 81 |
| Tokens | 126,937 | 129,196 |

**By the rule: no difference shown.** And none could have been: without the map the finder was right every time. Both read the index once, picked candidates from its one-line descriptions and searched those guides for the person's own words. The index is enough to find a guide.

**The finder with the map stopped using it after six situations**, and said why: asked in a person's sentence, it was noisy. I then asked the map directly, with no agent: `sn map "<the situation>"` puts the drawn guide among its first three answers for **3 of 24** situations, and has it anywhere in its answer for 9. It matches the words against each guide's name and one line, never against what the guide says.

So the map lost this trial twice: it did not help to find a guide, and its own search by words is poor.

**Limits.** One finder on each side. The situations were written from the guides, so they lead back more plainly than real trouble would, which flatters both sides. The draw took two guides from most parts of the library and only two of the 69 that stand at the top: my quota was skewed, and I left the draw as it fell.

## An amendment, before anything is changed: the map's search by words

The search will be repaired so that it reads what the guides say, not only their one line. The 24 situations are the only data, so they are split by who wrote them. I have read three of the twelve by the second writer and none by the first.

- **To work on:** the twelve by the second writer.
- **Held back, scored once:** the twelve by the first writer. Today the drawn guide is among the first three for 1 of them.

| If, of the twelve held back, the drawn guide is among the first three | Then |
| --- | --- |
| for 8 or more | the search by words finds guides |
| for 4 to 7 | better, still not to be relied on |
| for 3 or fewer | not repaired |

Whatever comes out, the finding above stands: an agent with the index did not need it.

## How the search came out

*Added on 25 December 2026. Nothing above was changed.*

`sn map "<a request in words>"` now holds the words against what each guide says, and not only against its one line. A word that few guides use counts for more than one that all use, and a long guide gains nothing by being long. A whole sentence is answered with what speaks of it first, and the card it sounds like after.

| The drawn guide among the first three of the printed answer | Before | After |
| --- | --- | --- |
| The twelve worked on | 2 | 8 |
| **The twelve held back, scored once** | **1** | **9** |

**By the rule: the search by words finds guides.** On the held-back twelve it puts the right guide first for 4, among three for 9, among five for 11; for one it does not appear.

**What this does not show.** That an agent does better with it: the finder with the index alone was right 24 times of 24, and no finder has been run with the repaired search. 24 situations written from the guides themselves; three in four is not nine in ten, and real trouble is worded less helpfully. The search reads only the guides: a command or a template is still found by its one line.

## What agents reached for, counted afterwards

*Added on 25 December 2026. Not a trial: a count, from the records of the 20 builds made with the skill in `../versus` and `../gaps`.*

Each maker was told to read SKILL.md and work the way it says. Counted: every command they ran and every file of the library they opened, by name.

| Kind | In the map | Run or opened at least once |
| --- | --- | --- |
| Commands | 69 | 14 |
| References | 193 | 1 |
| Code and tables to take | 56 | 2 |
| Templates | 142 | 2 |
| Worked-out parts | 31 | 0 |
| Reviewers and commands for agents | 18 | 0 |
| **All** | **509** | **19** |

Every build ran `sn start` and `sn next`; 18 used the draft bar, 16 `sn concept`, 14 `sn judge`. One reference was opened, in six builds. No build ran `sn map`.

**What this says.** For a one-line job of these four kinds, the skill that the judges preferred is two commands, the cards they print, and a handful of others. The other 490 things were not what made those designs. They are held back by design ("open a file only for a stated trouble"), and a job with a stated trouble (a table of data, a form that pays, a brand to keep to) would reach further: that was not tried.

**What it does not say.** That the rest is useless. It says the rest is unproven by these builds, and that anything added from now on is reached only if `sn start` or `sn next` leads to it.

The count is kept in `tools/map-used.json` and shown by `sn map --used` and at the end of `docs/MAP.md`.

