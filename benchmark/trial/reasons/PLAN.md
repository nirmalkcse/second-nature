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

## How it came out

*Added on 25 December 2026, after both builds. Nothing above was changed.*

| | By the rule | What was found |
| --- | --- | --- |
| The engine's reasons | **passes** | 11 decisions in the two records (5 and 6). Each has a ground, and I found each true against the request and the code that decides it |
| The maker's reasons | **used** | 8 decisions in the website's record and 7 in the poster's, each with a reason. Neither maker was told the record exists: `sn start` says so once and `sn next` reminds |
| Checking | **passes** | nothing false on either folder as it was left (9 and 10 hold). In a copy of the poster's folder all three planted changes were named: the sheet of roughs altered, the page altered after its last measurement, a word check that had come out clean made to fail |

**What the makers' reasons rest on.** Of their 15 decisions: 6 on a file (a sheet of roughs, pictures of the page in use), 6 on a measurement that can be run again, 1 on the person's own words, 1 on a card, 1 on a word alone. Fourteen name what was dropped.

**What the record cannot tell, seen in these two.**

- A measurement named as the ground need not bear on the decision. One maker rested "what is seen first, second and last" on the word check, and the other rested "the gaps are marked examples" on the same. Both checks come out clean and say nothing about the claim. The record shows that a check was run and how it came out; whether it is the right check is for a reader.
- A maker who changes their mind writes a second decision, and both stand: the website's record holds two near-identical entries about what is seen first. The engine's own decisions replace each other; a maker's do not yet.
- The engine's guess at a size (2A0 for a poster) and the maker's choice (A2, with the reason) stand side by side as two decisions. That is true to what happened and reads oddly.
- One of the engine's givens is the same for every kind of work ("clearly ours; familiar for tools used all day") and fits a poster badly. It is recorded truly as what was taken; it is a weak default.

**Not shown.** That the reasons are good ones. That a person who reads the account can follow it: nobody but me has read these two. That a team would keep it up over weeks.

Kept here: the two pages (`b1.html`, `b2.html`), their records (`b1-record.json`, `b2-record.json`), the accounts as `sn job why --out` writes them (`b1-why.md`, `b2-why.md`), and the check of the planted copy (`planted-verify.txt`).

## A correction, the same day

The makers were not ignorant of the record. The program that starts them had copied the owner's last messages in above their task, among them the request this trial answers. I asked the poster's maker: it said `sn start`'s own line led it to write decisions down, that the owner's message was in its mind and probably made it more thorough, and that it ran the word check only because of another message.

So "used" in the table above stands for these two builds and is **not shown for a maker who has read nothing**. The engine's reasons and the checking do not depend on what the makers knew and stand as they are. See "What the makers and judges were shown" in `../../RESULTS.md`.

