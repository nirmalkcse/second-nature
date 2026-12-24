# Whole applications

*Designing something with many screens so that it holds together: what to settle first, how to cut the work, how each phase ends, and what a screen owes to a network that fails.*

A page can be judged by looking at it. An application cannot: most of it is states nobody has seen yet, made by people who did not talk to each other. This file is for that. The tools are `sn states` (a flow, proved before it is drawn) and `sn chains` (the work, cut into parts that fit).

**Goes further:** [flows](flows.md) (what the sequence should be) · [systems](systems.md) (tokens and components) · [screens/product](screens/product.md) (kinds of screen) · [feedback](feedback.md) (what a wait looks like) · [disciplines/collaboration](disciplines/collaboration.md) (many people in one document) · [performance](performance.md).

## Contents

1. One worker or several
2. The five phases and how each ends
3. The four contracts
4. Cutting the work
5. A flow as data
6. What can happen between a screen and a server
7. When it goes wrong
8. What the evidence says, and does not
9. Checks

## 1. One worker or several

Start with one. Contracts, proved flows and checks help one worker as much as five. Splitting is a second decision, and it is about time, not quality.

| Split when | Do not split when |
| --- | --- |
| The contracts of section 3 are settled | A contract still changes twice a day |
| Each part can be checked without the others | The check of one part needs all the others |
| One finished screen shows the look | The look is still open: several hands give several looks |
| The work no longer fits in one head, or one context | One worker does it reliably today |

`sn chains check` adds up the work and the longest line through it. If two writers would be less than one and a half times as fast, it says to use one (our threshold, a judgement). Reading, researching and reviewing can go wide. Writing should not: three at once is where we stop (judgement).

Parallel **options** are another thing. Three rough directions side by side, one chosen, is good practice for a look or a hard screen (Dow et al. 2010, B: 33 people, banner ads). That is exploring one part, not dividing the whole.

## 2. The five phases and how each ends

A phase ends when a check passes, not when a date comes. Go back to the phase whose contract said too little; never patch over it in a later one.

| Phase | It settles | It ends when | It usually fails because |
| --- | --- | --- | --- |
| 1. Frame | Who, which tasks, the names of things, the address of each screen | Somebody who does the work uses the same names | It lists features. Leave out a task: two that work beat five that half do |
| 2. Contracts | Flows, data, look (section 3) | `sn states check` and `sn chains data` pass, and **one real screen is finished** | The happy path was drawn first and the rest was "later" |
| 3. Parts | Shared controls, then one task at a time, each from end to end | Every state in the flow has been seen on a screen, not only in the file | Work was cut by layer, so nothing can be tried until everything is there |
| 4. Whole | Joining, moving between tasks, the first and the last minute | Two tasks in a row, with **data and paths nobody used before** | The parts' own checks were run again and passed again |
| 5. Judge | Whether it is good | Somebody who built none of it does each task, and `sn judge` for how it looks | The builder judged it |

Three rounds of repair in a phase, then stop: the fault is earlier (convention).

## 3. The four contracts

Small files that everybody reads and one person writes. They hold what would otherwise be decided twice.

| File | What is in it | How it is checked |
| --- | --- | --- |
| `contracts/frame.json` | Tasks, things, their names, addresses of screens. A skeleton and no more | By reading it aloud to a person who does the work |
| `contracts/flows/<task>.json` | Every state, what is seen in it, and what leads out | `sn states check` |
| `contracts/data.json` | For each thing: fields **with units**, how old it may be, what is shown when it is old, missing, refused, offline or changed by two people | `sn chains data` |
| `contracts/tokens.json` and one finished screen | The look, as values and as proof | `sn gate`, `sn look` |

Write values, units, states and errors into them, not intentions. In one test two agents agreed who would edit which lines and still differed about a default value (CooperBench 2026, B).

`sn chains` remembers the content each part was built on. When a contract changes, the parts that read it are out of date, and `sn chains next` names them. When a part is done again and comes out the same, nothing after it has to be: the rule is borrowed from build tools (early cutoff; Mokhov, Mitchell and Peyton Jones 2018). A part that needs one piece of a contract can say so, `contracts/data.json#things.visit`, and is left alone when the rest changes.

## 4. Cutting the work

- **Cut where a decision can hide.** Each part keeps one thing to itself: how it looks, where data comes from, how one task is done. "Do the CSS" hides nothing (Parnas 1972, C).
- **Cut by task, not by layer.** A task from its first press to its last can be tried by a person on the day it is done.
- **One file, one writer.** `sn chains check` finds two owners; `sn chains mine <part>` finds a file changed by the wrong one.
- **Shared controls hold what two tasks need**, and nothing on suspicion.
- **One part owns the whole**, needs all the others, and is checked with new data.
- **Somebody who reads only** ends it.
- **A brief is a page.** `sn chains brief <part>`: what to make, what to read, where to write, how it ends, what to do if it does not. It names contracts and does not paste them.

If two parts wait for each other, they are one part, or a contract between them is missing.

## 5. A flow as data

A drawing of a flow shows the arrows somebody thought of. A file can be asked about the others. `sn states new save` gives one to change; the eight that ship are load, save, pay, edit, remove, upload, sign-in and sync.

```json
"saving": {
  "invoke": { "src": "save", "onDone": "clean", "onError": "failed" },
  "after": { "10000": "unsure" },
  "meta": { "sees": "Saving; the text stays editable", "writes": "Sent with its version, so a repeat cannot overwrite anybody" }
}
```

1. **Write the states and say what is seen in each**, in one sentence. A state that needs two sentences is two states.
2. **`sn states check`.** It walks through every place the flow can be in. It treats a condition as something it cannot see into, so "cannot be reached" is certain and "can be reached" means perhaps.
3. **`sn states sheet`.** One card for each state: the list of pictures to draw. Draw the waiting and the failed ones first, while there is time to change the flow.
4. **Build from the same file.** `assets/machine.js` runs it on a page without a framework; XState 5 reads it as it is.
5. **`sn states paths`.** Walks that use every arrow, each step with what must be seen. `--sneak` lists what must do nothing: in one industrial study 11 of 26 real faults were an event answered where it should not have been (Holt 2012, B).

A finding you disagree with is accepted in the file, with the reason: `"allow": { "no-cancel": "a payment that was sent cannot be called back" }`.

## 6. What can happen between a screen and a server

The left column will happen. The second is yours to decide; the wording on the right is a suggestion. A source stands for the mechanism behind a row; the rest is ours.

| What happens | Decide | What the person sees | Source |
| --- | --- | --- | --- |
| The answer is slow | At what second each sign appears | Nothing new under 1 s; busy; from 10 s how far, and a way to stop | Nielsen, response times (C) |
| A write gets no answer | Is it safe to send again? | "We do not know yet whether this was saved. Checking." Never "failed" | RFC 9110, 9.2.2 |
| It is sent twice | One key for each intention | One result | Idempotency-Key, still a draft in November 2026 |
| Accepted, not done (202) | Where its state can be looked up | "Received", not "Done" | RFC 9110, 15.3.3 |
| Somebody else changed it (409, 412) | Who wins, or who is asked | Both versions, what differs; what was typed is kept | RFC 9110, 13.1.1, 15.5.10 and 15.5.13 |
| Too many tries (429) | Try again by itself or not | Why, and from when | RFC 6585, 4 |
| The server is down (503) | How old may old data be? | The old data with its age, or when to come back | RFC 5861, 4; RFC 9110, 10.2.3 |
| Data is being refreshed | An age for each kind of thing | The content now, "updated 3 min ago", nothing jumps | RFC 9111, 4.2 and 5.1 |
| Your own change is missing after a reload | Whether a reader always sees their own writes | The change, marked "syncing" | Terry et al. 1994 |
| The live connection drops | When silence begins to mislead | "Reconnecting. Last update 14:02" | WHATWG, server-sent events, for reconnecting; no source gives a limit |
| Work goes on offline | What may wait and what may not | On each item: on this device, syncing, synced, could not sync | Marshall and Tang 2012 (B) |
| One field changed in two places | A winner, or a question | The winner, and the other version kept | Kleppmann et al. 2019 |
| The session ends | Where the draft is kept | A warning, more time, and the same work after signing in | WCAG 2.2: 2.2.1 (A), 2.2.5 (AAA) |
| A change shown at once is refused | Only for things that are easy to take back | It moves back in sight, with the reason | Judgement: no controlled study found |

Two beliefs to drop. A PUT that is safe to repeat can still wipe out somebody else's work: that takes a check of the version, such as `If-Match`. And data types that merge by themselves (CRDTs) settle two values for one field only by a fixed rule; decide whether that will do.

## 7. When it goes wrong

| Sign | Cause | Move |
| --- | --- | --- |
| Two parts pass, together they fail | A contract said too little | Mend the contract, then `sn chains next` |
| The same contract changed twice | The cut is in the wrong place | Join the two parts |
| A worker "worked around" something | The brief did not say to stop | Undo it, settle the contract |
| Everybody waits for one part | It is on the longest line | Make it smaller, not better staffed |
| The check passes and people get stuck | The flow is consistent and wrong | Watch three people; the file cannot know |
| Every screen is right and the whole is dull | No one had the look in hand | One person, one finished screen, again |

## 8. What the evidence says, and does not

| Claim | Evidence | Grade |
| --- | --- | --- |
| Agents working together do worse than one | 30% lower success on average; 69, 47 and 30 of 100 with two, three and four agents, on 46 tasks (CooperBench, arXiv 2601.13295) | B |
| Parallel helpers gain little for their price | On tasks drawn at random, 1 to 5 points more for 2.6 to 3.8 times the cost, and at equal cost one agent matched or beat them; more on some hard tasks (Lyu et al. 2026, arXiv 2611.33893) | B |
| A settled skeleton helps | A code skeleton taken from a correct program cut test error by up to 48% against the best description of behaviour. Whether one drawn up beforehand does as much is not shown (arXiv 2610.38214) | B |
| Real apps lack answers to a lost connection | 304 cases in 50 Android apps (Escobar-Velásquez et al. 2021, arXiv 2110.08908) | B |
| Late answers break pages | Harmful races in 12 of 20 pages (Adamsen et al. 2018) | B |
| Walking every arrow finds faults | 15 of 26 in one industrial system, with a careful check at each step (Holt 2012). In another, 12 such tests only matched 54 random ones (Offutt et al. 2003, in Holt) | B |

All the studies of agents are about code, none about interface design, so using them here is our inference. We found no study that measured whether proving a flow *before* drawing it pays, and none on the web that counts missing states. A clean `sn states check` means the file does not contradict itself. It does not mean that people want it.

## 9. Checks

- [ ] One worker, or a stated reason for more, and never more than three writers
- [ ] Four contracts, each with one owner; every number in them has a unit
- [ ] `sn states check` passes for every task, and every accepted finding has a reason
- [ ] One real screen was finished before the second was begun
- [ ] A write without an answer is called unknown, not failed
- [ ] Each state of each flow was seen on a screen
- [ ] The whole was checked with data and paths the parts were not built with
- [ ] Somebody who built none of it did each task
