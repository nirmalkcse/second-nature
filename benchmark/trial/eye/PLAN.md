# The eye and lines slightly out of place: the plan of a trial, written before it

*25 December 2026. Written and pushed before the check was touched.*

## Where it stands

`sn look` has a check, "near-miss", for lines of text that start almost, and not quite, at the same edge. When paragraphs and headings were nudged sideways by 3 to 5 px in our 26 finished designs it spoke on 20, the weakest of its checks. It is also the noisiest: in the last full run it spoke on 8 of those 26 designs as they were made, where nothing had been nudged.

## What will be done

The check will be repaired on those 26 designs, which it and I know. They are no test.

## The measure

The designs of the trial `../versus`: 32 pages, posters and logos made by agents while this is written, which the eye has never looked at and which I do not open before the check is finished. A script looks at each one twice with the eye as it is on `main` today (`fd6a263`) and twice with the eye after the work: once as made, and once with every heading, paragraph, list, table and figure moved sideways by 0, 4, -3, 5, -5 or 3 px in turn, as in the calibration. Scored once.

| | Rule |
| --- | --- |
| Nudged designs on which near-miss speaks, after against before | at least 3 more of the designs that have two or more left edges to compare, else **not improved** |
| Designs as made on which it speaks, after against before | no more than before, else **failed**, whatever it caught |

A design as made on which it speaks is not always a false alarm: a maker may really have left two edges 4 px apart. So ten of those, drawn by a seeded draw from before and after together, will be looked at by me and each called a true near-miss or not, and that count is reported beside the rule.

Reported as it comes out, with the list of designs on each side.

## Limits, known beforehand

Nudging by script is one kind of misalignment: whole blocks moved sideways. It does not make a baseline that is off, a picture that misses a column, or two things that nearly share a top. Designs by agents of one model. Whether a person notices 3 px is a separate question, which this does not ask.

## How it came out: failed, and the change is taken back

*Added on 25 December 2026. Nothing above was changed. Scored once, on the 32 designs of the trial `../versus`.*

The check was rewritten to compare only lines that stand together, on the left edge, the middle and the right end, and to let large letters stand a little outward of small ones.

| | Before | After |
| --- | --- | --- |
| The 27 designs it was repaired on: speaks as made | 8 | 0 |
| The 27 designs it was repaired on: nudged ones caught | 21 | 22 |
| **The 32 unseen designs: speaks as made** | **2** | **4** |
| **The 32 unseen designs: nudged ones caught** | **26** | **24** |

**By the rule: failed.** On designs it had not seen the new check spoke on more designs as made than the old one, and caught two fewer of the nudged. What looked like eight false alarms cured was the new check fitted to our own 27 designs.

I looked at all six designs on which either check spoke as made. The old check's two were both a large heading set three or four pixels to the left of smaller text, which is how large letters are made to look in line: false alarms. Of the new check's four, three were false (two were lines on stickers tilted on purpose, one was two price labels on different letters) and one may be a true near-miss (a badge whose right end stands six pixels from the text under it). So in false alarms it was two against three.

**What was done.** The old check is back in `scripts/eye/checks.mjs`, unchanged from `main`. The rewritten one is in the history of this branch and nowhere else.

**What this did show, and it is worth more than the repair.** On unseen designs the old check is better than its figures on our own designs said: it caught 26 of 32 nudged designs (26 of the 31 where the nudge moved a line of text), and spoke on 2 of 32 as made, where on our own 26 it had caught 20 and spoken on 8. Our own designs, with their centred and right-set lines, are harder on it than what agents made here.

**Where it is still weak, unrepaired:** large headings set outward on purpose (both false alarms), lines that are centred or set to the right (it measures left edges only), and text that is tilted. The six nudged designs it missed had one or two lines of text, or all their text in drawn letters. A next attempt should be written against these 32 and tried on designs made after it.

