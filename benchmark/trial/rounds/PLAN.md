# Does it get better when the skill is used again and again? The plan of a trial, written before it

*25 December 2026. Written before any page of it was made.*

## The question

Somebody uses the skill on a project, looks at the result, and says "make it better". And again. And again. Is the fourth version better than the first, or only different?

## What is already known

- Models that revise their own work gain most in the first round and little after it; some stop changing anything, and some get worse. GUI prototypes: the first round of refinement gave the significant gain (arXiv 2608.24749). Slides: the first of three rounds usually gave the largest (arXiv 2501.00912). Layouts: a model often gave back its own last answer (arXiv 2406.18559). Code: after many rounds of "improvements", more security faults than at the start (arXiv 2506.11022). Game screens: a ceiling set by how well the judge can tell good from better, and the better the first draft, the less was gained (arXiv 2603.14724). All of these were read as search summaries or abstracts only.
- This library already assumes it: `sn next` keeps the best version and not the last, and stops after three changes without a gain (docs/ARCHITECTURE.md gives the two sources).
- With people: novices who made several advertisements side by side did better than those who refined one, by clicks and by experts (Dow and others 2010). Refining one thing invites fixation.

## What is expected

The first "make it better" helps. The third and fourth do little, and may cost something a visitor needed.

## How

- Three requests of one line, used in no earlier trial and named nowhere in the skill: a website for a mobile library van; a screen to book a badminton court, on a phone; a poster for a spring plant swap.
- One maker for each, an agent of the same model, with the skill. It is not told that more rounds will follow. When it has finished, its folder is copied (version 0) by somebody else.
- Then the same maker is told, four times, only this: the person looked at it and wrote "make it better"; use the skill again. After each time the folder is copied (versions 1 to 4). The maker is never told that versions are compared.
- **Judges, blind (the measure that counts).** Two agents who made nothing see pairs of pictures of one request, at a desk width and a phone width: version 0 against 2, 0 against 4, 2 against 4. They are not told that these are rounds, nor which is later; each judge sees every pair in the opposite order from the other. They choose the better one for the person who asked, and say whether the other has something of use that the chosen one lost. 18 choices in all.
- **Instruments (beside it, not the measure).** `sn try`, `sn look` and the gate on every version. The makers use the same instruments, so these can only say that what the skill counts went down. They cannot say that the design is better.

## What will be said

| If | Then |
| --- | --- |
| Version 4 is chosen over version 0 in 5 or 6 of 6 choices | Using it again helped, in this trial |
| Version 0 is chosen over version 4 in 4 or more of 6 | Using it again did harm |
| Anything between | Not shown |
| Version 4 is chosen over version 2 in 3 or fewer of 6 | What was gained was gained by the second round |

## Limits, known beforehand

Three requests, one maker each, one model, judges that are models. One maker in one long session is not four separate sittings. Nothing here was made without the skill, so this cannot say whether the skill or the repeating does the work. Whatever comes out is a hint.

## How it ended

*Added on 25 December 2026, after the judges. Nothing above was changed, except that the first request was swapped before any page was made, as the history of this file shows.*

| Blind choices, later version chosen | Library van | Booking screen | Poster | All |
| --- | --- | --- | --- | --- |
| Third version against the first | 2 of 2 | 1 of 2 | 2 of 2 | **5 of 6** |
| Fifth version against the first | 2 of 2 | 0 of 2 | 1 of 2 | **3 of 6** |
| Fifth version against the third | 1 of 2 | 0 of 2 | 0 of 2 | **1 of 6** |

By the rules written above: that using it again helped is **not shown** (3 of 6 for the fifth version against the first), and **what was gained was gained by the second round** (1 of 6 for the fifth against the third).

What the judges saw. The library van gained real things in the first two rounds (every stop with its next date, the days the van stays in, a timetable to print) and kept them. The booking screen's fourth round took the six courts off the screen and put them behind a picker: all four judges who compared it with an earlier version chose the earlier one, because what a player came to see was gone. The poster's title grew and its pots began to say "swap" in round two, which both judges preferred; in round four the day, time and place became three blank labels, and the judges who saw that read it as a form.

What the instruments saw. Nothing. Every one of the fifteen versions passes (`instruments.txt`): one or two small notes on a first version, none or one on a second, no change after. The loop said "stop repairing" from the second round on, in all three projects, and it was right. The makers went on because they were told to, and each wrote in its last report that another round needed a word from the person or a judge. On the booking screen the instruments were worse than silent: the one note they still had was "too many things to press", the fourth round removed the things, the note went away, and the judges preferred the screen with the things on it.

What was changed because of it. `sn start`, asked to make better a page whose last three versions or more gained nothing, now says so first, and says what to do instead: one sentence from the person, or a judge between this and the best version. The page of the library van was also being read as a work tool, because it has a form on it; a page in several chapters with one form is now a site.

Limits, as they turned out. Three requests, one maker each, one model, six judges that are models, two choices per cell of the table: a cell of 1 of 2 says nothing. One maker in one long sitting. Nothing was made without the skill. The makers used roughly 330,000 to 470,000 tokens each; the first build took a little over half of that. The fifteen pages are in `versions/`, the judges' answers and the key in `judges/`.

