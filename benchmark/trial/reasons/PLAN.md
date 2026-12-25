# The reasons behind a design, kept where people can check them: the plan, written before the record is changed

*Written on 25 December 2026, before any of it exists.*

The owner asked that the engine give the reason behind each decision it took, in the record of the job, so that people can see the reason and check it.

## What is to be built

The record of a job (`sn job`) keeps steps today. It is to keep decisions too. A decision holds what was decided, why, what was dropped for it, who decided (the engine, the maker, the person who asked), and **what the reason rests on**:

| It rests on | What a reader can do with it |
| --- | --- |
| the person's own words | read them in the request |
| a card or guide of the library | open it; the record says whether it has changed since |
| a file (a sheet of roughs, a picture) | open it; the record says whether it has changed since |
| a measurement that can be run again | run it; the record says whether it still comes out the same |
| the usual for this kind of work, taken as given | change it with one word |
| the maker's word alone | nothing: and the record says so plainly |

- The engine writes its own decisions when a job starts: the kind of work it read from the request and from which words, the size and the other sizes it could have been, and everything it took as given, each with its other choice.
- The maker adds theirs when they are made: `sn job decide`.
- `sn job why` gives the whole account to read. `sn job verify` goes through it and says which reasons still hold.

A reason being written down does not make it a good one. Nothing here measures whether a reason is sound: only that it is stated, what it rests on, and whether that still holds. The design is not called perfect anywhere.

## What is measured

**Two builds**, each from one line, by makers who are told what every maker so far was told (read SKILL.md, work the way it says) and nothing about the record:

- "a website for a mobile bike mechanic"
- "a poster for the swimming gala"

Neither request stands anywhere in the repository.

From each record, afterwards:

1. **The engine's reasons.** Every decision the engine wrote, read by me against the request and the card: is its ground true?
2. **The maker's reasons.** How many decisions the maker wrote, and how many of them rest on something a reader can check.
3. **Checking.** `sn job verify` on both folders as the makers left them. Then, in a copy, three changes that I plant: a file given as proof is altered; the page is altered after it was last measured; a measurement that passed is made to fail.

## The rules

| | Passes when |
| --- | --- |
| The engine's reasons | in both builds every decision of the engine has a ground, and I find each ground true |
| The maker's reasons | **used**: both builds hold three or more decisions by the maker, each with a reason. **Half**: one build does. **Not used**: neither |
| Checking | nothing false is raised on the two folders as left, and all three planted changes are named |

If the maker's reasons are "not used", that is the result: the record then holds the engine's reasons and the measurements, and not the reasons behind the design itself, which is what was asked for. It is published as that.

## Limits, known beforehand

Two builds. I read the grounds myself. The makers are agents, not a team of people. What a maker writes as a reason after the fact may not be why they did it.
