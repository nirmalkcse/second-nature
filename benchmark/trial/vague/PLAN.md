# Requests written freely: the plan of a trial, written before it

*25 December 2026. Written and pushed before any of the work it measures.*

## Where it stands

On 40 requests written by somebody who knew none of the library's words, `sn start` named the right kind of work in 26 and found 6 of 41 wishes from the words alone (`../../RESULTS.md`, understanding trial). The second step, in which whoever read the request names what is meant (`--meant`), found 37 of 41, but that was one agent asked to do exactly that. Nobody has looked whether agents do it when they are at work.

## What will be done

1. **The kind of work, first.** The router will be improved on the 40 requests already seen (the third set in `tests/fixtures/vague.json`). Those are then no test.
2. **A new set.** A writer who is given no list and does not see the library writes 40 more requests as people write them; a second one, who sees neither the library nor its answers, says for each what kind of work it is and what is wished. I do not read the set before the end. It is scored **once**, with the router as it is on `main` today (commit `fd6a263`) and as it is after the work.
3. **Do agents use `--meant`?** The sixteen makers of the trial `../versus` who are told to use the skill are told nothing about `--meant`. Afterwards their own records are searched for it.

## The measures and the rules

| Measure | Rule |
| --- | --- |
| Kind of work right, of the 40 new requests, after against before | **improved** if at least 5 more are right and it is not sure-and-wrong more often than before; **worse** if fewer are right; else **not improved** |
| The same, counting a request as placed when the right kind is the one named or the one offered beside it as the other choice | reported, no rule |
| Wishes, readers and parts found from the words alone, after against before | reported, no rule: the words were not the aim |
| Makers of sixteen who called `--meant` at least once | **they use it** if 8 or more; **they do not** if 3 or fewer; else **some do**. Written knowing that the first maker to finish had used it |

## Limits, known beforehand

Writers and labellers are models. A label is one reading of a request, and another reader may be as right. Forty requests: a difference of two or three is nothing. Makers who call `--meant` may still name the wrong things; this counts the call, not whether it helped.

## How the first two measures came out

*Added on 25 December 2026. Nothing above was changed. The third measure, whether makers use `--meant`, waits for the trial `../versus`.*

| Kind of work | On `main` before (`fd6a263`) | After (`c942d43`) |
| --- | --- | --- |
| Third set, 40 requests, which the work was done on: no test | 26 right | 37 right |
| **New set, 40 requests, not seen, scored once** | **24 right**, 27 right or offered, 0 sure and wrong | **29 right**, 30 right or offered, 0 sure and wrong |

**By the rule: improved**, and only just: five more are right, which is the least the rule asks, and it is never sure and wrong, before or after. On the set it was built on it gained eleven; on the set it had not seen, five. That gap is what tuning to a set looks like.

What was changed: words that name a kind of work only in company (a banner for a channel is not the banner across a road; a form that has pages is paper; a screen that operators stand at is a tool for work), four hints removed that were everyday words (a program called Word made any request about a Word file a plug-in), and a few names added to four cards.

**From the words alone, on the new set:** 8 of 48 wishes, 4 of 17 readers, 3 of 13 parts, before and after alike. The words were not the aim, and this is the same as on the third set (6 of 41): what people mean is not in their words. The full output is in `set-four-scored-once.txt`.

**Not comparable:** the labeller of the new set was told in more words what each kind covers (a badge is a logo, a paper form is a document) than the labeller of the third set. Before and after on the new set are measured against the same labels; the totals of the two sets are not to be compared with each other.

## How the third measure came out

*Added on 25 December 2026. Nothing above was changed.*

Of the 16 makers who worked with the skill in the trial `../versus`, **2 ran `sn start` with `--meant`**; 14 did not. Counted from the commands in their own records. By the rule: **they do not use it.**

What this says is narrower than it sounds. The eight requests of that trial were plain: "a website for a piano tuner" leaves no word over, and `sn start` offers `--meant` only when words are left that it could not read. The two makers who used it were the first two, on the first request. So the measure shows that agents do not reach for `--meant` when nothing prompts them to, and it does not show what they do with a request that is vague. That has still not been tried: it needs makers given the freely written requests of sets three and four.

