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
