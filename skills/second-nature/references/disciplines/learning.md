# Learning design for products

*Instructional design applied to onboarding, help, documentation and education products: what to build so people actually learn, and how to tell whether they did.*

The evidence for each effect named here (worked examples, expertise reversal, split attention, scaffolding, minimalist instruction, desirable difficulties) is in the encyclopedia entries of [../principles/learning.md](../principles/learning.md) and [../principles/attending-remembering.md](../principles/attending-remembering.md); this file turns them into specifications. Stepping people through a task (wizards, pacing, onboarding components) is in [../guidance.md](../guidance.md), help and error copy in [../writing.md](../writing.md), and streaks and rewards in [../engagement.md](../engagement.md). Not covered: curriculum design for schools, assessment psychometrics, video production (see [../video.md](../video.md)).

## Contents

1. Which kind of learning the product needs
2. Cognitive load theory, applied
3. Worked examples, fading and expertise reversal
4. Retrieval practice and spacing
5. Minimalist instruction for help and tasks
6. Progressive mastery
7. Feedback that teaches
8. Help systems: inline, tooltip, panel, docs
9. Measuring learning
10. Sources
11. Checks

## 1. Which kind of learning the product needs

Most products teach without meaning to. Decide which of four jobs each piece of instruction does, because each has a different form.

| Job | The person wants | Form | Fails when |
| --- | --- | --- | --- |
| Learn to use the product | To get a real result now | Doing on sample or own content; hints at the moment of need ([../guidance.md](../guidance.md) section 7) | It becomes a tour before use |
| Get unstuck mid-task | One answer, in place | Inline text, contextual help, task cards (sections 5 and 8) | It sends them to a manual |
| Look something up | A fact, a parameter, a limit | Reference documentation, searchable | It is buried in narrative |
| Learn a domain (language, code, finance, a profession) | Durable skill | Practice with retrieval, spacing, feedback and mastery (sections 3, 4, 6, 7) | It optimises for completion and fluency |

The documentation framework Diátaxis (Procida) draws the same distinctions along two axes: whether content informs action or cognition, and whether it serves acquiring a skill or applying it. Tutorials serve learning by doing, how-to guides serve applying a skill to a task, reference serves applying with facts, and explanation serves understanding. Keep the four apart: a tutorial padded with reference tables teaches worse and looks things up worse.

## 2. Cognitive load theory, applied

Cognitive load theory (Sweller 1988) starts from a working memory that holds only a few new elements at once and a long-term memory that does not have that limit. Instruction works when it spends working memory on the material and not on the presentation. Grade A for the core effects in controlled settings; most studies use students and short tests.

- **Intrinsic load** is the material's own complexity: how many elements must be held together to understand it (element interactivity). Lower it only by sequencing: teach the parts before the whole.
- **Extraneous load** is effort caused by the design. Remove it.
- **Germane load** was the third category in the 1998 account; later work treats it as the working memory people devote to the intrinsic load, not a separate quantity (Paas & van Merriënboer 2020). The design consequence is the same: free working memory so it can go to the material.

| Source of extraneous load | Fix | Effect |
| --- | --- | --- |
| Explanation separated from what it explains (help panel beside a form, legend beside a chart) | Put the words at the thing: hint under the field, label on the line | Split attention ([../principles/learning.md](../principles/learning.md#split-attention-effect)) |
| The same words shown and spoken | Narrate the visual or show the text, not both at once; captions stay available as an option | Redundancy, a narrow claim ([../principles/learning.md](../principles/learning.md#multimedia-learning-principles)) |
| Decorative media, background music, "fun facts" | Cut them | Coherence |
| A long lesson in one piece | Segments the learner advances | Segmenting |
| Unfamiliar terms in the first step | Define on first use, or show before naming | Prerequisite knowledge |
| Searching for where to look | Highlight what the narration names; one focal point per step | Signalling |
| Animated transitions people must track | Static steps, or animation that matches the concept and can be paused | Congruence |

**Sequencing complex material.** When a task has many interacting parts (a pivot table, a budget model, a code pipeline), teach the parts in isolation first, then the whole. Showing everything at once overloads novices regardless of how clean the screen is.

## 3. Worked examples, fading and expertise reversal

Novices learn a procedure faster from studying solved examples than from solving problems unaided (Sweller & Cooper 1985; grade A for novices). The advantage reverses as expertise grows: the same support becomes redundant and slows experts down (Kalyuga et al. 2003; grade B). So examples must fade, and help must detect who no longer needs it.

**The fading ladder** (Renkl & Atkinson 2003 describe this backward fading of worked steps):

| Stage | What the person sees | Product form |
| --- | --- | --- |
| 1. Full example | A finished result with each step visible and labelled | A sample project, a filled template, an example report people can take apart |
| 2. Completion | The same kind of result with the last step left to them | A template with one section to complete; a query with the filter to choose |
| 3. More faded | More steps left blank, from the end backwards | A guided setup with defaults removed |
| 4. Independent | A blank start, with examples one click away | The empty state with "Start from an example" |

- **Examples look like the person's work,** at their level: a plausible invoice, not a showcase. Polished examples cannot be imitated.
- **Two or three varied examples beat one.** Variation shows which features matter and which are incidental (convention, consistent with the variability findings in the instruction literature).
- **Sample content is labelled and removable** in one action.
- **Detect expertise from behaviour, not a quiz:** a person who completes the step unaided twice, uses a shortcut, or skips the hint is past it. Offer "I know this" with a quick check task rather than a self-rating.
- **Fade per skill, not per account.** An expert in one area is a novice in the next feature.
- **Let experts turn guidance off everywhere,** and never re-show it after an update unless the behaviour changed.

## 4. Retrieval practice and spacing

Two techniques have the strongest support for durable learning: practice testing and distributed practice were the only two of ten techniques rated high utility in a review of the learning literature; rereading and highlighting, the most common study habits, were rated low (Dunlosky et al. 2013; grade A).

- **Retrieval beats re-exposure.** Students who took a test on a passage recalled more a week later than students who reread it, although rereading did better on a test five minutes later (Roediger & Karpicke 2006). A meta-analysis of 272 effect sizes from 118 articles found practice tests more beneficial than restudying and every other comparison condition (Adesope, Trevisan & Sundararajan 2017).
- **Spacing beats massing,** and the best gap grows with how long the knowledge must last. In a study of more than 1,350 people, the optimal gap between first study and review was about 20 to 40% of a one-week retention interval and about 5 to 10% of a one-year interval (Cepeda et al. 2008).
- **People misjudge both.** Massed rereading feels more effective than it is; testing feels harder and works better (Kornell & Bjork 2008, in [../principles/learning.md](../principles/learning.md#desirable-difficulties)). Do not let satisfaction ratings choose the method.

**Product rules.**

- **Ask before showing:** a question, then the answer, then the explanation. Recognition (multiple choice) is easier to build; recall (type it, say it, do it) teaches more.
- **Give feedback after each attempt** (section 7); retrieval without correction can fix errors in memory.
- **Schedule reviews on an expanding ladder,** dropping an item back when it is missed.
- **Mix item types in review** once each has been learnt (interleaving helps where categories must be told apart; grade B).
- **Desirable difficulty applies to learning, not doing.** Never add friction to a work task in the name of retention.

```js
/* Expanding review ladder (Leitner-style). The day values are this library's working numbers (estimate). */
export const LADDER_DAYS = [1, 3, 7, 16, 35, 75];

/** @param {number} step current rung (0-based) @param {boolean} correct @returns {{step:number, inDays:number}} */
export function nextReview(step, correct) {
  const next = correct ? Math.min(step + 1, LADDER_DAYS.length - 1) : 0;
  return { step: next, inDays: LADDER_DAYS[next] };
}

/** First review gap for knowledge needed `retentionDays` from now: about 30% of a week, falling to
 *  about 7.5% of a year, interpolated on a log scale from the midpoints in Cepeda et al. 2008. */
export function studyGapDays(retentionDays) {
  const d = Math.min(Math.max(retentionDays, 7), 365);
  const t = Math.log(d / 7) / Math.log(365 / 7);
  return Math.max(1, Math.round(d * (0.3 + (0.075 - 0.3) * t)));
}
// studyGapDays(7) → 2, studyGapDays(90) → 14, studyGapDays(365) → 27
```

Established spaced-repetition schedulers (SM-2 and its descendants, or FSRS) adapt intervals per item from performance; use one when the product's core is memorisation.

## 5. Minimalist instruction for help and tasks

Carroll's minimalist instruction (1990) starts from what people do with manuals: they skip them and start acting. So help should let them act at once on real tasks, cut everything that is not needed to act, and support noticing and recovering from errors. Grade B: small studies on office software, replicated in direction.

**Task card template** (one per goal, titled by the goal):

```text
## Share a folder

1. Select the folder, then choose Share.
2. Type the person's email address.
3. Choose Can view or Can edit, then Send.

If the person cannot open it: check they signed in with the address you typed.
If Share is greyed out: you are a viewer; ask the owner for edit access.
Related: Stop sharing a folder · Share a single file
```

- **Title by goal, in the person's words:** "Share a folder", not "Collaboration permissions overview".
- **Start each step with the action** and name controls exactly as they appear.
- **Put recovery beside the step it belongs to** ("If you see X, do Y"); minimalism cuts explanation, never error support.
- **One task per card,** under about 10 steps (estimate); longer tasks split into named sub-tasks.
- **Let people do it while reading:** help opens beside the work, not over it.
- **Conceptual explanation lives elsewhere** (an explanation page) and is linked, not inlined.

## 6. Progressive mastery

Mastery learning holds people at a unit until they meet a criterion, with corrective help, before moving on. Its best-known claim, that tutoring produces a two-standard-deviation gain (Bloom 1984), did not hold up in review: human tutoring averaged d = 0.79 against no tutoring, step-based tutoring systems 0.76, and answer-based systems 0.31 (VanLehn 2011; grade B). The lesson for products: feedback on each step of the work matters more than feedback on the final answer.

| Element | Spec | Reason |
| --- | --- | --- |
| Unit | One skill, one outcome the person can state ("Read a balance sheet") | Mastery needs a clear criterion |
| Criterion | Success on varied items, not the same item repeated; checked again after a delay | Repetition of one item measures memory of that item |
| Corrective path | A different explanation or example after failure, not the same one again | The first explanation already failed |
| Step-level feedback | Check intermediate steps where the task has them | The finding behind VanLehn's comparison |
| Skip by demonstration | Pass a short check to skip a unit | Respects prior knowledge (expertise reversal) |
| Visible map | Units mastered, in progress and ahead | An advance organiser for the whole course ([../principles/learning.md](../principles/learning.md#advance-organiser)) |
| No gating of real work | Product features are never locked behind lessons | Learning serves the work, not the reverse |

**How hard should practice be.** For a class of learning algorithms on simple two-choice tasks, learning is fastest at an error rate near 15%, about 85% correct (Wilson et al. 2019; grade B: a theoretical result tested on machine learners and simple perceptual tasks). Treat that as a starting point to tune against delayed retention, not a target to hit; adapt the next item to recent performance and tell the person when you do ([games.md](games.md) section 4).

**Motivation in learning apps.** Progress on the person's own goal and growing competence keep people; tokens for attendance do not ([../engagement.md](../engagement.md) sections 5 and 10). Streaks follow the humane rules there: days done, rest days, free repair, no loss threats.

## 7. Feedback that teaches

Feedback interventions improve performance on average (d = 0.41) but reduced it in more than a third of cases, and they work worse the more they direct attention to the self rather than the task (Kluger & DeNisi 1996, 607 effect sizes; grade A). Hattie & Timperley (2007) frame useful feedback as answering three questions: where am I going, how am I going, and where to next; feedback about the task, the process and self-regulation helps, praise of the person rarely does.

| Feedback | Example | Use |
| --- | --- | --- |
| Verification only | "Incorrect" | Never alone |
| Correct answer | "The answer is 42" | Simple facts |
| Elaborated, task level | "42: you multiplied before adding" | Most practice items |
| Process level | "Check the order of operations first" | Procedures, recurring errors |
| Self-regulation | "You've missed this type twice; review the rule before the next set" | Longer courses |
| About the person | "You're a natural!" | Avoid: directs attention to the self |

- **Immediately for procedures and novices;** a short delay is acceptable for concepts once people can self-check (convention).
- **Name the specific error and the next step,** in the words of [../writing.md](../writing.md) section 4: what happened, what to do, no blame.
- **Show the right answer after an error,** then ask a similar item later; do not leave people to guess.
- **Credit partial progress** in multi-step work, step by step.
- **Celebrate the first mastery of a unit, quietly;** repeated fanfare habituates ([games.md](games.md) section 6).

## 8. Help systems: inline, tooltip, panel, docs

Help works in layers. Answer at the lowest layer that can hold the answer, and link upward.

| Layer | Holds | Rules |
| --- | --- | --- |
| Label and inline text | What the field or control is and what format it takes | Always visible; essential information lives here, never in a tooltip |
| Tooltip | A short name or clarification for a control, mostly icon-only ones | Brief and non-essential (NN/g, tooltip guidelines); on hover and keyboard focus; dismissible with Esc, hoverable, persistent until dismissed (WCAG 2.2 SC 1.4.13); touch has no hover, so use a tap-to-open toggle |
| Contextual help panel | Task cards for the current screen | Opens beside the work; remembers its state; searchable |
| Documentation | Tutorials, how-to guides, reference, explanation, kept apart | Every page titled by goal or object; dated; versioned with the product |
| Search | All of the above | Searches in the person's words (synonyms of product terms); a no-results page offers related tasks and a contact route |
| Person | Anything the layers above cannot answer | Reachable from every help surface, with context passed on ([conversation.md](conversation.md) section 9) |

- **Help is pulled, not pushed.** Offer it where people look when stuck; do not interrupt work with it ([../guidance.md](../guidance.md) section 7).
- **If a control needs a tooltip to be understood, fix the control first:** a clear label beats an explanation.
- **Help text is product text:** reviewed, localised and tested with the release, not maintained elsewhere.
- **Instrument help:** searches with no results, the pages people open before contacting support, and task cards followed by the same error are the backlog.

## 9. Measuring learning

Completion and satisfaction are the commonest learning metrics and the weakest. Reaction measures (did people like it) relate only weakly to what they learnt (Alliger et al. 1997; grade B), and fluent, massed instruction scores well on both while teaching least.

| Level (after Kirkpatrick 1959; grade C as a framework) | Measure | How |
| --- | --- | --- |
| Reaction | Clarity and usefulness ratings | Short survey; never the only measure |
| Learning | Delayed retention and transfer | A check a week or more later, on new items or a new task of the same kind |
| Behaviour | Unaided task success in the product | First-attempt success, errors, time on task for the taught task, a week later |
| Results | Outcomes the organisation cares about | Support contacts per active person for that task, time to proficiency for new staff |

- **Test later, not at the end of the lesson.** Immediate tests reward massed practice; delayed tests measure what lasts.
- **Test transfer,** a new problem of the same kind, not the practised item.
- **Compare against a control** (a holdout, or the previous version) before claiming an effect; sample sizes in [../quantitative-ux.md](../quantitative-ux.md).
- **For onboarding, measure time to first real result and unaided repeat in the next session,** not tutorial completion.

## 10. Sources

Sweller, *Cognitive Science* 12 (1988). Sweller, van Merriënboer & Paas, *Educational Psychology Review* 31 (2019). Paas & van Merriënboer, *Current Directions in Psychological Science* 29 (2020). Sweller & Cooper, *Cognition and Instruction* 2 (1985). Kalyuga, Ayres, Chandler & Sweller, *Educational Psychologist* 38 (2003). Renkl & Atkinson, *Educational Psychologist* 38 (2003). Dunlosky et al., *Psychological Science in the Public Interest* 14 (2013). Roediger & Karpicke, *Psychological Science* 17 (2006). Adesope, Trevisan & Sundararajan, *Review of Educational Research* 87 (2017). Cepeda, Vul, Rohrer, Wixted & Pashler, *Psychological Science* 19 (2008). Kornell & Bjork, *Psychological Science* 19 (2008). Carroll, *The Nurnberg Funnel* (MIT Press 1990). Bloom, *Educational Researcher* 13 (1984). VanLehn, *Educational Psychologist* 46 (2011). Wilson, Shenhav, Straccia & Cohen, *Nature Communications* 10 (2019). Kluger & DeNisi, *Psychological Bulletin* 119 (1996). Hattie & Timperley, *Review of Educational Research* 77 (2007). Alliger et al., *Personnel Psychology* 50 (1997). Kirkpatrick, *Journal of the American Society of Training Directors* (1959). Diátaxis documentation framework (diataxis.fr, checked December 2026). NN/g, tooltip guidelines. WCAG 2.2, SC 1.4.13.

## 11. Checks

- [ ] Each piece of instruction is labelled as one job: use, unstick, look up, or learn a domain, and has the form that job needs.
- [ ] Every explanation sits next to what it explains; no help panel must be read against a separate screen.
- [ ] Novice paths start from a worked example or a filled template, and the example is labelled and removable in one action.
- [ ] Guidance fades per skill after unaided success, can be turned off globally, and does not return after updates.
- [ ] Learning products ask before they show, and give elaborated feedback after each attempt.
- [ ] Reviews are scheduled on an expanding interval, and missed items return sooner.
- [ ] Task cards are titled by goal, start each step with the action, and carry recovery lines beside the steps.
- [ ] Mastery criteria use varied items and a delayed recheck; units can be skipped by passing a check.
- [ ] No feedback praises the person instead of describing the work.
- [ ] No essential information is only in a tooltip; tooltips open on focus, close with Esc and stay while hovered.
- [ ] Help search handles synonyms and its no-results page offers tasks and a contact route.
- [ ] Learning is measured with a delayed retention or transfer check and unaided task success, against a control, not by completion or satisfaction alone.
