# The words of a page, weighed: the plan, written before the check exists

*25 December 2026. Written and pushed before the check was written.*

## Why

The library says how long each kind of text should be (`references/writing.md`, section 11) and lists phrases that say nothing (section 19), and `sn audit` knows fourteen advertising phrases. Nothing reads a finished page and says how many words a visitor is given, what is said twice, and what could go. A page can pass every check and still make people read three times what they need.

## What is built

`sn words <page>` opens the page as a visitor gets it and reports, each with the words it means:

- **How much:** words in the first view and on the whole page.
- **Over its length:** a heading, a button, a label or a sentence longer than the guide's own figure for it.
- **Said twice:** a run of words that stands in two places, and a heading that its first sentence only repeats.
- **Says nothing:** the weak phrases of the guide and of the audit, and padding ("in order to", "please note that").
- **Too many at once:** a list or a row of choices longer than a person holds, with nothing grouping it.

It names what to cut and never rewrites. It is placed in the map under writing and under the kinds of work that are read on a screen.

## The measure

The 16 websites and apps of the trial `../versus`, which no word check has seen. A script plants one fault at a time in each and the check looks again.

| Planted | Must be found as |
| --- | --- |
| A sentence of padding and advertising phrases added to the first paragraph | says nothing |
| One paragraph of the page set a second time further down | said twice |
| A heading's own words set again as the first sentence beneath it | said twice |
| A sentence of sixty words put in the place of a short one | over its length |
| The first button's label made nine words long | over its length |

And one change that adds no word: other colours and another typeface.

| | Rule |
| --- | --- |
| Planted faults found, as the right kind | at least 80%, else **failed** |
| The restyled page: its findings | the same as before on every page, else **failed** |
| Ten findings on pages as made, drawn by lot and read by me | at least eight are fair, else **failed** |

Scored once. The pages the check is written on are our own 27 finished designs and the snippets, which are no test.

## What this will not show

That a page cut by its advice is a better page. That needs makers and judges, and people in the end; it is not part of this. The figures for length are conventions of the guide, not measurements. English only: it counts words by spaces and knows English padding.

## How the first run came out: failed

*Added on 25 December 2026. Nothing above was changed.*

| | Result | Rule | |
| --- | --- | --- | --- |
| Planted faults found as the right kind | 61 of 71 (86%) | at least 80% | held |
| Restyled pages with the same findings | 16 of 16 | all | held |
| Ten findings on pages as made, read by me | **3 fair** | at least 8 | **failed** |

On five pages a fault could not be planted (no heading with a sentence under it, no paragraph long enough). Of the ten it missed, seven were the nine-word button, on websites whose buttons stand inside a list item or a paragraph.

**Why the third failed.** On the 16 pages as made it spoke 25 times on 9 pages, and most of what it said was not about words to cut:

- **A row that is a button.** "Place 2, Quiz Pro Quo, 30 points" is a line of a scoreboard that can be pressed. It was told it had eight words where four are allowed. Four of the ten were this, and one more was a button that holds its name and a line of explanation.
- **A fact that recurs.** Two bins that go out on the same Thursday have the same line under them. It called that said twice. Two of the ten.
- **A tab called "Next".** In a wizard "Next" says nothing; as the name of a place in an app it does.

The three fair ones: a phrase that the opening and the foot of a page both carry, a heading of nine words, a button of six.

So the check catches what is planted and cannot yet tell prose from data. By the rule it failed. The output is in `planted-scored-once.txt`.

## An amendment, before the repair

The 16 pages are now seen, and the check will be repaired on them: a button and a row are measured by their name, the first piece of text in them; a line with a figure in it is a fact and may recur; "Next" and its like are held against buttons and links, not against the names of places.

**The second measure** is on pages no word check has read: the ten websites and app screens kept from the rounds trial (`../rounds/versions`, the library van and the booking screen, five versions each). The same five faults are planted, the same restyle, and ten findings as made are drawn by lot and read. The same three rules. Five versions of two pages are not ten different pages: a finding may repeat across versions, and I will say how many different ones there were.

## How the second run came out: the third rule failed again

*Added on 25 December 2026. Nothing above was changed.*

| | Result | Rule | |
| --- | --- | --- | --- |
| Planted faults found as the right kind | 35 of 40 (88%) | at least 80% | held |
| Restyled pages with the same findings | 10 of 10 | all | held |
| Findings on pages as made, read by me | **4 fair of 9** | at least 8 of 10 | **failed** |

On the booking screen two of the five faults could not be planted: it has no paragraph and no heading with a sentence under it. The five it missed were the heading said again, on the van's five versions.

As made, the ten pages gave nine findings, and only three different ones, since five versions of a page share their words. Four times it said that the van's first view holds 159 or 185 words: fair, it is three paragraphs before the timetable. Five times it said that "Ask for a book", the one action in the van's menu, has four words where the guide allows two: by the guide's figure yes, by any reader no.

**So, after two runs:** the check finds what is planted (96 of 111 over both runs) and does not move when a page is restyled. What it says about real pages was fair 3 times of 10 and then 4 of 9. It cannot be relied on to be right about a real page more than about half the time.

**What was done with that.**

- `sn words` is kept as a command that a writer can run and read, and its answer says that it warns and the writer decides.
- It is **not** put into `sn next`. There every finding costs a maker a round of work, and half of these would be wasted rounds.
- After the second run the length of a menu's label was taken out of it, since that was the unfair half. That change has not been tried on pages it has not seen: there are none left here.

What it still gets wrong, known: a button inside a list item or a paragraph is read as part of that text; a list of facts written as paragraphs counts against the first view; it knows English only.

## A third measure, before the check goes into the loop

*Added on 25 December 2026, before it was run. Nothing above was changed.*

The owner wants words cut while a design is built, not after: the check is to speak inside `sn next`. Its record so far says it would be wrong there about half the time, so what goes into the loop is decided by one more reading, on pages it has not read: the 16 posters and logo pages of `../versus` (requests 5 to 8) and the 8 posters of `../gaps`. No word check has been run on any of them.

The check as it stands after the second run is run on each page as made. Every finding is read by me and called fair or not: fair means that a careful editor would cut or shorten what it names.

| For each kind of finding (over its length; said twice; says nothing; too many at once) | Then |
| --- | --- |
| at least 4 findings, and at least 3 in 4 of them fair | that kind goes into `sn next`, as a small thing left to do |
| fewer than 4 findings | not enough to say: it stays out of the loop, in `sn words` only |
| anything else | it stays out of the loop |

Within "over its length" the parts are counted apart (a heading, a button, a label, a sentence, the first view), since they failed apart before.

Whatever goes in is a note in the last group of the loop, at most two in one run, and never something that stops a design from being shown. These pages are posters and presentations of a mark: a kind that passes here has passed on little running text, and that is said with the result.

## How the third measure came out, and what went into the loop

*Added on 25 December 2026. Nothing above was changed.*

On the 24 pages the check spoke ten times, on seven pages.

| Kind | Findings | Fair, as I read them |
| --- | --- | --- |
| Over its length: a label | 3 | 3 (a sentence of instruction set as a field's name) |
| Over its length: a heading | 3 | 2 or 3 (headings of ten and fifteen words) |
| Over its length: a button | 2 | 1 ("Save a picture (PNG, 1024 px)" counts its bracket as words) |
| Over its length: a sentence | 1 | 1 (forty-nine words) |
| Said twice | 1 | 0 (the label of an unfilled gap, shown in two places) |
| Says nothing; too many at once; the first view | 0 | |

**By the rule: no kind has four findings, so none is shown to be fair enough, and by the rule all stay out of the loop.** These pages carry little running text, which the plan said beforehand; the measure could not decide.

**What was done all the same, and on whose word.** The owner asked that trivial and redundant words be cut while a design is built. Two kinds of finding are exactly that: what says nothing and what is said twice. They went into `sn next`, against the rule above, for these reasons, which are not proof:

- When they were planted, padding was found 26 times of 26 and a repeat 27 times of 35.
- On real pages they speak seldom: across the 50 pages of the three runs, after the repairs, twice.
- Where they speak they are a note in the last group, at most two in a run. They never stop a design from being shown, and they weigh like any small thing left to do.

What it costs when they are wrong is one small note that a maker reads and passes over. The lengths (a heading, a button, a label, a sentence, the first view) and the count of choices stay in `sn words` only: they speak more often and were fair about half the time.

**Not shown:** that designs built with these notes carry fewer empty words, or are judged cleaner. Nobody has built one with them yet.

