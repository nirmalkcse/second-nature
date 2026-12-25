# Where the time of a first build goes: the plan, written before measuring

*25 December 2026. Written and pushed before any timing was read.*

## What will be measured

The 16 agents that build with the skill in the trial `../versus` leave a record of every command they ran and when. From those records:

1. **How long each `sn` command took**, by command (`start`, `next`, `try`, `look`, `snippet` and the rest), as the time between the call and its result, summed over each build.
2. **How much of a build that is**: the commands' time against the whole build, and against the 16 builds without the skill, with tokens beside it.
3. **Inside the slowest command**, by its own stages (starting a browser, taking pictures at each width, each check), timed on three of the trial's pages on a quiet machine.

## What will be done with it

The largest stage that can be shortened without removing a check is shortened: by not doing the same thing twice, by doing two things at once, or by keeping a browser open. The same three pages are timed again, and the command's answer before and after must be the same, check for check.

| | Rule |
| --- | --- |
| The slowest command is at least 25% quicker on the three pages, with the same answers | shortened |
| Less | not shortened: reported with where the time is |

## Limits, known beforehand

The builds ran four at a time on four cores with other work beside them, so their clock times are long and uneven; shares are more to be trusted than seconds. An agent's own thinking is most of a build and is not something the skill's scripts can shorten, except by asking for less reading.

## How it came out: not shortened

*Added on 25 December 2026. Nothing above was changed.*

**Where a build's time goes** (the 32 builds of the trial `../versus`; four that a usage limit interrupted are left out of the clock times):

| | With the skill | Without |
| --- | --- | --- |
| A build, on the clock | 26.9 min | 19.1 min |
| Tokens a build | 186,000 | 151,000 |
| Of that time, inside commands of any kind | 22% | 15% |
| `sn next` | 6.1 calls and 3.5 min a build: 13% | none |
| Every other `sn` command together | under 1% | none |

The rest, four fifths of a build, is the agent reading, thinking and writing. With the skill a build took about two fifths longer and a quarter more tokens. The machine was loaded two to four times over and unevenly, so the minutes are rough; the shares are what to read.

**Inside `sn next`**, on three of the trial's pages on a quieter machine:

| Page | Whole command | Measuring | Using the page (`sn try`) | Looking, desk and phone | What it offers |
| --- | --- | --- | --- | --- | --- |
| a website | 30.7 s | 3.6 | 21.8 | 5.0 | 1.2 |
| an app | 84.6 s | 3.6 | 79.6 | 4.1 | 1.1 |
| an app | 50.1 s | 3.6 | 40.7 | 4.2 | 1.1 |

Using the page is 71% to 94% of it. Inside that, pressing every control and walking every state took 18.6, 76.4 and 38.8 seconds; the sweep of widths, large text, longer words and dark took about 3 each time. And inside the pressing, half is waiting for the page to come to rest after each thing done to it (97, 408 and 294 waits), a quarter is loading the page again to reach a state from the start.

**Why nothing was shortened.** The waits are the check: each one is how the tester knows that a press did something, or nothing. Shortening them would miss a page that answers a little late, which is losing a check. What could be done without that is small or deep: running the last stage beside the others saves about a second (4%); moving the sweep into a second tab would save about three (under 10% on a website, 4% on an app); walking states in two tabs at once could halve the pressing, and means rebuilding the loop that six runs under load have just shown to be steady. None of the safe ones reaches the 25% of the rule, and the deep one is not a change to make at the end of a long day on the script that everything else leans on. By the rule: **not shortened.**

**What would shorten a build far more** than any of this is fewer calls of `sn next`: six a build, where the rounds trial found that the checks stop gaining after the second. That is a matter of what the skill asks for, not of the script's speed, and was not changed here.

