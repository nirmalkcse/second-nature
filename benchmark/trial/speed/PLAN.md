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
