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

