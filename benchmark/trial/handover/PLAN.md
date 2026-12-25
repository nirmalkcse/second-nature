# The loop hands over the guide for the fault it found: the plan, written before it is built

*Written on 25 December 2026, before the table exists and before any build.*

In 20 recorded builds agents ran or opened 19 of the 509 things in the library: one guide, no worked-out part (`../map`). They do run what `sn start` and `sn next` print. The owner asked that `sn next` hand over the exact guide or worked-out part at the moment a fault appears, and that the library be easier to find one's way in.

## What is to be built

- **A table of faults** (`assets/faults.json`): for every fault the loop can report, the one section of one guide that says how to mend it, and a worked-out part or a command where there is one. A fault with nothing in the library for it is listed as such.
- **`sn next` prints it** under the one thing to do now, as a command to run, not a file to go and find.
- **`sn map --open <guide> [<section>]`**: the headings of a guide with their length, or one section and nothing else. A guide is 150 to 400 lines; a section is about 20.

## What is measured, and the rules

**1. Is the table whole?** A test, not a trial: every fault the loop's own scripts can name has an entry, and every section, part and command an entry names exists.

**2. Does each entry point at the right place?** A reader who did not write the table (an agent, given only the fault as the loop words it and the section it is sent to) says for each whether the section tells how to mend that fault: yes, partly, or no.

| | |
| --- | --- |
| Passes | at least 9 in 10 are "yes", and none is "no" after one repair of what the reader named |
| Fails | anything else. The entries judged "no" are taken out, so that the loop sends nobody to the wrong place |

**3. Is it used?** Four builds from one line each, by makers told what every maker was told and nothing about this: "a website for a dog groomer", "an app for a walking group", "a poster for the bee keepers' open day", "a logo for a stonemason". From the makers' records: did they run the command the loop handed over, and how many things of the library did each open.

| | |
| --- | --- |
| Used | in 3 of the 4 builds the maker ran a handed-over command at least once |
| Not used | in 1 or none |
| Between | not shown |

Before: one guide opened, in 6 of 20 builds; 19 of 509 things in all.

**4. Does it mend more?** In the 24 pages of the earlier builds the loop reported 106 faults (each kind counted once a page) and 77 were gone by the last version. The same count on the four new builds. Shown better only at 85 in 100 or more with at least 20 faults; otherwise the two numbers are given and nothing is claimed.

## Limits, known beforehand

Four builds. Two kinds of fault that were never mended before (the largest type on a poster too small, 0 of 7; unreadable when small, 1 of 6) are mostly drawn titles that the loop cannot see: no guide mends those. Opening a section is not the same as using it. The reader of part 2 is an agent of the makers' own model.

*Changed the same hour, before anything was made: the second request was "an app to split the bill", and words close to it stand in a test of the router. It is now "an app for a walking group", which stands nowhere in the repository.*

## How parts 1 and 2 came out

*Added on 25 December 2026, before any build of part 3.*

**1. The table is whole.** The loop's checkers can name 65 faults. Two readers opened the guides and chose, for each, the one section that mends it: 61 got a section, 4 got none (a page whose script throws; a control that does nothing; two lines of words lying on each other; one name that two different faults share). A test holds every entry against the library: the heading is there word for word, what is to be copied exists, the command exists.

**2. Does each entry point at the right place? Failed.** Two other readers, given only the fault as the checker words it and the section, judged the 61:

| | |
| --- | --- |
| Yes: the section mends exactly this fault | 38 |
| Partly: it helps, and the answer is one bullet or one row of a broader section, or the principle without what to do | 22 |
| No: it is about something else | 1 (a control that keeps the Tab key: the section speaks only of traps that are wanted) |

38 of 61 is 62 in 100, and the rule asked for 90. **The library does not hold a section for about a third of the faults its own loop reports**: the mend is there, as one line among unrelated ones. That is a finding about the library more than about the table.

What was done with it, as the plan said and a little more:

- The one judged "no" is out of the table; the loop hands nothing over for it.
- The 22 judged "partly" stay, and the loop words them differently: "Near it, in the library", not "How, from the library". What each lacks is kept in the table (`lacks`).
- The verdicts are here: `judged-1.json`, `judged-2.json`.

Not done: writing the missing mends. Whether makers use what is handed over comes first (part 3): if they do not, a better section changes nothing.

## Before part 3 is read: its makers were shown the request

*Added on 25 December 2026, while the four builds were running and before any of their records was read.*

The four makers were shown the owner's last messages above their task, among them: "sn next should hand over the exact snippet or guide at the moment the fault appears". They are not makers who were told nothing. See "What the makers and judges were shown" in `../../RESULTS.md`.

What part 3 can still show: if makers who know that the owner wants this do not run what is handed over, it is not used. If they do run it, that shows only that it can be used by a maker who knows it is wanted. "Used" by the rule above is therefore reported as **used by makers who had read the request**, and nothing more is claimed.

## How parts 3 and 4 came out

*Added on 25 December 2026, after the four builds. Their makers had read the owner's request (see above).*

| Build | Commands the loop handed over | Run by the maker | Sections of a guide among them | Opened |
| --- | --- | --- | --- | --- |
| A website for a dog groomer | 11 | 0 | 6 | 0 |
| An app for a walking group | 6 | 2 (`sn fix show ground`, `sn fix show rank`) | 4 | 0 |
| A poster for the bee keepers' open day | 4 | 1 (`sn frame over`, which draws the edges that nearly line up) | 2 | 0 |
| A logo for a stonemason | 2 | 0 | 2 | 0 |
| **All** | **23** | **3** | **14** | **0** |

**3. Is it used? Not shown by the rule** (a handed-over command was run in 2 of 4 builds; the rule asked for 3). What the table says more plainly than the rule: **no maker opened a section of a guide, 0 of 14, although each had read that the owner wants exactly this.** The three commands that were run are all commands that show or measure something. None is a command that gives reading.

**4. Does it mend more? Not shown.** 16 of 20 faults were gone by the last version, 80 in 100, against 77 of 106 (73 in 100) before. The rule asked for 85 with at least 20.

**What follows from it.** Makers act on what the loop itself says and on commands that do something; they do not go and read, even one section, even when it is handed to them as a command. So a mend that is to reach a maker has to stand in the loop's own answer, in the two or three lines under the fault, and not behind a command. The table of faults already says where each mend lies in the library and what 22 of them lack; writing those lines into the loop is the next piece, and it is not done.

`sn map --open` stays: it is the way for a person, or an agent that does want to read, to get twenty lines instead of three hundred. It is not what will make the library used.

The count with every command is in `counted.txt`.

