# Noticing what a change takes away: the plan of a trial, written before it

*25 December 2026. Written and pushed before the check was written or run on anything.*

## The trouble

In the rounds trial (`../rounds/PLAN.md`) the fourth round of the booking screen put its six courts and three lengths behind two pickers. The loop's last note, "too many things to press", went away, so `sn next` counted that version as the best. All four judges who compared it chose an earlier one, because what a player came to see was gone. The checks look at what is on the page. None of them looks at what is no longer there.

## What will be built

`sn next` keeps every version. After each change it will compare what a visitor has on arrival, without pressing anything, with what the version before gave: the things that can be pressed, by their names, and the facts on view. It will say which of them are now behind a press (inside a picker, a closed panel, a hidden part) and which are gone, and such a version will no longer be counted as a gain on the strength of a note that went away with them. It is a warning, not a stop: putting things behind a press is sometimes right, and only the maker and the person know.

## The measure

**First, the fifteen pages kept in `../rounds/versions`**: five versions each of three requests, so twelve changes from one version to the next. What the judges and the makers wrote about them is known to me; the check's answers are not, since it does not exist yet.

| It | Rule |
| --- | --- |
| must warn at the booking screen's change from its third to its fourth version, and name the courts or the lengths | else **failed** |
| may warn at the library van's change from its third to its fourth version, where the stop picker went | either way |
| may warn at one other of the remaining ten changes | two or more: **failed** |

**Then pages it has not seen**: the designs of the trial `../versus`, which are being made while this is written and which I will not open before the check is finished. On each web and app design a script plants, one at a time: a group of three or more things to press put into a closed panel; the same group replaced by one picker; the group deleted. And three changes that take nothing away: other colours and type; another wording of the headline and of one button; two parts in another order. Scored once.

| It | Rule |
| --- | --- |
| warns at planted changes that hide or remove | 80 in 100 or more, else **failed** |
| warns at the changes that take nothing away | 10 in 100 or fewer, else **failed** |

Both tables are reported as they come out. If the first fails, the check is repaired and the fifteen pages are then no longer a test of it: only the unseen pages are.

## Limits, known beforehand

Planted changes are cruder than what a maker does. Twelve real changes, one of which is known to be the case in point. It sees a page as it arrives; what a press, a scroll or a second screen reveals it does not follow. It cannot tell whether hiding something was right.

## The first measure, as it came out

*Added on 25 December 2026. Nothing above was changed.*

**First run: failed, by the rule above.** It warned at one of the twelve changes, and that was the right one, the booking screen's third version to its fourth. But it named only the two arrows that went, not the courts and not the lengths (`fifteen-first-run.txt`). It did not see them, for two reasons that are faults of the check and not of the page. The six courts and three lengths were choices drawn as their labels, with the real boxes tucked away out of sight, and it counted only boxes it could see. And all choices of one group share a name, which it took for a key, so that a picker with the same name passed for all of them.

**After the repair** it warns at the same one change of twelve and names what went: two arrows, six courts, three lengths, eleven things in all, of the thirteen there were to press (`fifteen-after-repair.txt`). It is quiet at the library van's change where the stop picker went, because the rows of the timetable that took its place carry the same names, and at the other ten.

As the plan says, these fifteen pages are now no test of it: it was repaired against them. The pages it has not seen decide.

## How the second measure came out

*Added on 25 December 2026. Nothing above was changed. Scored once, on the 16 websites and apps of the trial `../versus`, which the check had never been run on.*

Into each design a script planted three changes that take something from a visitor (a part with three or more things to press goes into a closed panel, into one picker, or is deleted) and three that take nothing (other colours and type, another wording, two parts in another order). `sn next`'s check compared each with the design as made.

| | Warned | Rule | |
| --- | --- | --- | --- |
| Changes that hide or remove | **39 of 45** (87%) | at least 80% | held |
| Changes that take nothing away | **0 of 48** | at most 10% | held |

On one design nothing could be planted: it has no part with three things to press that is not the whole page. Counting those three as missed, it is 39 of 48 (81%).

**The six it missed.** Four were deletions on websites, where what the deleted part offered is offered again elsewhere on the page (a menu repeated in the foot): by the check's own rule nothing was lost, and a visitor may or may not agree. Two were on one site whose part held links that the page also names in its running text.

**What this shows and what it does not.** The check notices when a block of controls is hidden, folded into a picker or removed, and stays quiet when a page is restyled, reworded or reordered, on pages it had not seen. The changes were planted by a script, three kinds of them: a maker who hides one thing among many, or swaps a thing for a weaker one, is not tested here. The case that started this, the booking screen, is one case, and the check was repaired on it after failing the first time. The output is in `planted-scored-once.txt`.

