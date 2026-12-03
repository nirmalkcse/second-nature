# Sequential guidance

*Leading a person through decisions one at a time: when to split a task into steps, how to order and pace them, how to keep people oriented, and when to get out of the way.*

[flows.md](flows.md) derives the sequence from the job and lists its rules in a line each. [disclosure.md](disclosure.md) decides what is shown at all, and [psychology.md](psychology.md) section 6 holds the evidence on deciding. This file is about pacing: the evidence for one thing at a time, where it stops applying, and the forms guidance takes. Field-level form design is in [components/forms.md](components/forms.md), generated and agentic flows in [ai-interfaces.md](ai-interfaces.md), and the model being taught in [mental-models.md](mental-models.md).

**Goes further:** [principles/learning](principles/learning.md) (learning effects, graded) · [disciplines/learning](disciplines/learning.md) (onboarding and help) · [disciplines/conversation](disciplines/conversation.md) (guidance in dialogue).

## Contents

1. One thing at a time: the evidence and its limits
2. One screen or several
3. Choice architecture
4. Structuring a complex choice
5. Order, pacing, and what to ask at all
6. Wizard, checklist or free-form
7. Onboarding
8. Guiding attention within a screen
9. One-question and conversational interfaces
10. Recovery, branching and skipping
11. Guidance for experts
12. Suggested next steps in AI-assisted flows
13. Measuring guidance
14. Checks

## 1. One thing at a time: the evidence and its limits

The clearest statement is the GOV.UK Service Manual's: start by splitting a form across pages with **one thing per page**, where a thing is one piece of information to give, one decision to make or one question to answer.

| For the person | For the team |
| --- | --- |
| Understand what is being asked; attend to one question | Save answers as people go |
| Find a way through an unfamiliar process | Measure each question separately |
| Use a phone | Branch and loop without showing irrelevant questions |
| Recover from one error at a time | |

- **A thing is a decision, not a field.** A name, an address or a date of birth is one thing with several fields.
- **Evidence.** Grade C to B: distilled from a large body of government user research, not from published controlled trials. Independent guidance agrees on scope: step-by-step suits newcomers and infrequent processes (NN/g 2017).
- **The rule carries its own exit.** Research tells you when pages can be merged, and the manual's example is internal staff who repeat a task and switch between cases quickly (GOV.UK).

Where it stops applying:

- **Repeated work by people who know it.** Every page adds a decision to continue, a pointer movement, a click and a reorientation. Experts on a wizard pay that on every use (NN/g 2017).
- **Comparison.** People cannot weigh what they cannot see together. In Nielsen's hotel example a single screen worked for comparing rooms and failed only when payment fields were added to it (Nielsen 2006).
- **Answers that inform each other:** a budget split, a configuration with trade-offs, anything where step 4 changes what step 2 should have been.
- **Editing.** Changing one value must not mean walking nine pages. Give a summary with a "Change" link beside each answer.
- **Time.** The web-survey evidence is mixed. Several items on a page were answered faster than one item per page (Couper, Traugott & Lamias 2001), while a paged design that handled the skips automatically was quicker than one long scrolling page, with no difference in break-off (Peytchev et al. 2006, as summarised by Mavletova & Couper). Grade B: surveys are not transactions. Paging saves time where it removes irrelevant questions, and costs time where it only separates ones that could sit together.

## 2. One screen or several

| Signal | One screen | Several |
| --- | --- | --- |
| Who, how often | Staff or regulars, daily | First-timers, or once a year |
| Dependence | Answers are independent | Later questions depend on earlier ones |
| Comparison | Values must be seen together | Each is decided alone |
| Size | One topic, about seven fields or fewer (estimate) | Several topics |
| Errors | Easy to get right | Likely or costly, and better isolated |
| Vocabulary | The person knows the terms | Each question needs explaining |
| Device | Wide screen and keyboard | Phone |
| Sitting | Done in one go | Needs documents, a pause or another person |

- **Default to several** for anything public, unfamiliar or consequential, and to **one dense screen** for expert and repeated work. When signals conflict, the person's familiarity decides.
- **A hybrid keeps context:** one page in sections, each showing its completed answer as a summary line, with the next section opening as the last is finished. Nothing that is needed to plan ahead is hidden.
- **Whichever is chosen, end with the answers in one place** before anything irreversible.

## 3. Choice architecture

There is no neutral way to present a choice: order, defaults and wording always push somewhere. A **nudge** is any feature of that presentation that changes behaviour predictably without forbidding an option or materially changing incentives (Thaler & Sunstein 2008). Their six principles spell NUDGES:

| Principle | Meaning | In an interface |
| --- | --- | --- |
| i**N**centives | Make clear who pays and who benefits | Total cost and time required shown before commitment |
| **U**nderstand mappings | Translate options into outcomes people care about | "About 2,000 photos", not "5 GB"; the monthly price beside the annual one |
| **D**efaults | Most people keep what is pre-set | The default is what serves most people and harms nobody |
| **G**ive feedback | Tell people when they are doing well or going wrong | Inline validation; a running total; "this will finish on Friday" |
| **E**xpect error | Design for predictable slips | Forgiving input, undo, a guard only where the result is irreversible |
| **S**tructure complex choices | As options multiply, people need tools to narrow them | Section 4 |

- **Evidence.** Defaults are the dependable one: a meta-analysis of 58 studies (73,675 participants) found a sizeable effect (d = 0.68), with wide variation; defaults work better when they read as a recommendation or as something already held (Jachimowicz et al. 2019). Grade A to B. For nudges as a class the picture is weaker: a pooled d = 0.43 (Mertens et al. 2022) shrank towards zero once publication bias was corrected for (Maier et al. 2022). Grade B, contested. Rely on defaults and clear mappings; expect little from clever wording.
- **The line.** A nudge this library will build is transparent, costs one step to decline, and is one the person would thank you for if they saw exactly how it worked ([psychology.md](psychology.md) section 9). Pre-ticked consent is not a default; it is unlawful in the EU.
- **Sludge** is the reverse: friction that makes it harder to do what is in the person's own interest, such as cancelling, claiming, opting out or getting a refund (Thaler 2018; Sunstein 2021). Run a **sludge audit** (Sunstein's term) on every exit: count the steps, the time, the documents and the channels needed to leave, and compare them with joining. Leaving may not cost more.
- **Good friction exists.** A pause before an irreversible, costly act protects the person. The test is who benefits from the delay.

## 4. Structuring a complex choice

Too many options is rarely the problem by itself: the average effect of assortment size is near zero ([psychology.md](psychology.md) section 6). Overload appears when the options are complex, the task is hard, the person has no settled preference, or they want to spend little effort (Chernev, Böckenholt & Goodman 2015). Fix those four, not the count.

People choose in two ways, and each has its tool (NN/g 2024). **Weighing** a few options across many attributes needs a comparison table. **Screening** many options against must-haves needs filters, which is elimination by aspects done by the interface: pick an attribute, drop everything that fails it, repeat (Tversky 1972).

| Situation | Use | Details |
| --- | --- | --- |
| Up to 5 options (plans, tiers) | A static comparison table with one recommended | Options in columns, attributes in rows, a sticky header, differences made visible |
| 6 to about 30 | Filters first, then compare a shortlist of 3 or 4 | Say what the default sort is based on |
| Hundreds | Search, facets, a sensible default sort | Applied filters visible and removable; counts beside each facet |
| The person has no criteria yet | Two to four guiding questions leading to a recommendation with its reason | Always with "see all options" |

- **Every option has every attribute.** Missing or inconsistent cells are the commonest failure of comparison tables (NN/g 2024).
- **Attributes in outcome terms** (the mapping principle), and equal values written identically so that real differences stand out.
- **A recommendation says for whom and why,** and only if it is true: "Most teams of 5 to 20 choose this."
- **No decoys.** An option added only to make its neighbour look better (asymmetric dominance; Huber, Payne & Puto 1982) works only if the person does not see it for what it is. Refuse it.
- **Remember the last choice** and offer it first next time.

## 5. Order, pacing, and what to ask at all

The evidence for ordering rules is thin. Most of what follows is practice (grade C) and should lose to a local test.

- **Eligibility first.** If an answer could rule the person out, ask it before anything else, so that nobody's time is wasted (GOV.UK).
- **Easy and plainly relevant first; sensitive and effortful later,** once the purpose is evident. This is long-standing survey practice (convention); no measurement of it in product flows was found.
- **Value before commitment, and the whole cost early** ([flows.md](flows.md) section 5). An account, a payment or a permission comes after the person has seen what they get.
- **Never reveal a new requirement late.** Holding back a cost or a document until someone has invested effort exploits that effort. Say at the start what will be needed and roughly how long it takes.
- **"Ask the hardest thing when motivation is highest"** is a model's prediction, not a finding. Treat it as a hypothesis and test the order.
- **Follow the order of the world:** the sequence on the document being copied from, the order things happen in.

**Asking only what cannot be inferred.** Before the form exists, write a question protocol (GOV.UK): for every question, why it is needed, what will be done with the answer, who has to answer it, and how it will be checked and kept secure. A question with no entry is removed. For the rest, work down this list before asking:

| Before asking | Example |
| --- | --- |
| **Infer it** | Card type from the number; city from the postcode; time zone from the device |
| **Reuse it** | The address used last time; the name on the account |
| **Default it** | The option most people choose, pre-selected and changeable |
| **Defer it** | Ask for the delivery note when there is a delivery |
| **Derive it** | Age from date of birth; never both |

Show what was inferred as an editable statement, not as a question: "Delivering to 12 High Street · Change". A real decision point passes two tests: reasonable people would answer differently, and the answer changes what happens next.

## 6. Wizard, checklist or free-form

| Shape | Use when | Avoid when | It must have |
| --- | --- | --- | --- |
| **Wizard:** enforced steps in order | Steps depend on each other; newcomers; infrequent tasks; a wrong order would break things | The task is repeated; people know the domain; steps could be done in any order; values need comparing across steps | Back that keeps data; save and resume; descriptive step names; a review before commit; last time's choices as defaults (NN/g 2017) |
| **Task list:** named tasks, any order, each with a status | A long transaction with several tasks that may take more than one sitting (GOV.UK) | The transaction could be simplified instead | Tasks named with verbs; the fewest statuses that work ("Completed", "Incomplete"); "Cannot start yet" explained; a return to the list after each task |
| **Setup guide:** an optional checklist beside the working product | The product is usable without it, and a few independent actions make it much better | It blocks the product, or an item is not a real action | Each item deep-links to the real control; done means actually done; dismissible and recoverable |
| **Free-form:** one editable surface | Experts; frequent, exploratory or creative work; order does not matter | A newcomer faces a consequential, ordered procedure | Inline validation; visible completeness; nothing lost on leaving |

**Progress indicators.** The common belief is that showing progress reduces drop-off. A meta-analysis of 32 randomised experiments on web surveys found that a constant-rate indicator did not significantly reduce it; one that moved fast and then slowed did; one that began slowly increased it (Villar, Callegaro & Yang 2013). The underlying experiments show why: early feedback that signals slow progress raises abandonment and sours the experience (Conrad et al. 2010). Grade B: surveys, not transactions.

- **Short flows need none.** GOV.UK's guidance is to test without one first and to fix the order, type and number of questions before adding one; it reports a service removing a 12-step indicator with no effect on completion (reported).
- **If one is needed, make it plain and true:** "Step 2 of 4" or named sections. Show a total only if it can be counted reliably under branching.
- **Never tune an indicator to flatter.** Deliberately front-loading apparent progress is the manipulated version of this finding. The honest version is to put short steps first and to say at the start how long the whole thing takes.
- **Credit only what was done** ([flows.md](flows.md) section 5).

## 7. Onboarding

[flows.md](flows.md) section 7 gives the rule in a paragraph. The evidence behind it:

- **Tutorials before use do not help.** With 70 people on four apps, those who went through the tutorial succeeded at 91% and those who skipped it at 94% (not significant), were no faster, and rated the tasks as harder (NN/g 2020). Grade B: simple apps, one study.
- **People act first and do not read** (the paradox of the active user, [psychology.md](psychology.md) section 6), and a reduced first set of features helps them learn ([disclosure.md](disclosure.md) section 1).

| Component (NN/g 2020) | Keep it when | Form |
| --- | --- | --- |
| **Feature promotion** | Almost never before use | One line in the store listing or on the empty state |
| **Customisation** | The answer visibly changes what the person sees next | One or two questions, skippable, changeable later |
| **Instruction** | An interaction is novel and cannot be signified | In context, at the first moment of need, once |

- **The first screen is usable.** Aim for a real result in the first minute, on the person's own content or on sample content labelled as such.
- **The empty state is the lesson:** what belongs here, why it is empty, one action ([components.md](components.md) section 6).
- **Skip is always visible,** and whatever was skipped can be found later in a place with a name.
- **Help is pulled, not pushed.** A tour that has to be dismissed teaches people to dismiss.

## 8. Guiding attention within a screen

- **One primary action** per view, in the accent colour, where the reading order ends ([simplicity.md](simplicity.md) section 2, [cognition.md](cognition.md) section 5).
- **Number steps only when order matters.** Numbers promise a sequence.
- **Keep Continue enabled.** On press, say what is missing and move focus to it. A button disabled in advance explains nothing ([components.md](components.md) section 3).
- **Focus is guidance.** After each step, keyboard focus lands on the next heading or the first error, which is also what a screen reader announces.
- **Motion as a pointer, once.** Movement in the periphery pulls the eye whether or not the person wants it to ([psychology.md](psychology.md) section 3). Spend that on one element, one time, for under a second (estimate), and never in a loop. Scale travel by `--sn-motion` so that reduced motion gets a static highlight.
- **Coach marks sparingly:** one at a time, pointing at a visible element, gone on any interaction, never blocking, never shown twice. If a core action needs one, repair its signifier instead ([mental-models.md](mental-models.md) section 3).

## 9. One-question and conversational interfaces

**One question per screen, full-bleed** (the "typeform" style) takes section 1 to its limit.

| It gains | It costs |
| --- | --- |
| Attention on one question; a good fit on phones | No view of what is coming or how much |
| Clean branching | No comparing or cross-checking answers |
| A lighter first impression | A transition for every field, which is latency when the answer is already known |
| | Harder to go back; grouped autofill (a whole address) may not complete across pages (convention) |

- **Evidence.** No independent controlled study was found showing that this format raises completion of real transactions. Vendors' figures are industry-funded and are left out here. The survey literature is mixed on time (section 1).
- **Use it for** short, branching, occasional, phone-first questions put to people who do not know the domain. **Do not use it for** long forms of known answers. Keep a "thing" together: all the address fields on one screen.
- **If used:** Enter advances; Back is always present; a count or section name is in view; transitions take no more than 200 ms or are absent (estimate); every answer is listed for review before submitting.

**Conversational guidance** (a chat that asks) is slow for structured answers, shows no overview and makes the third answer back hard to change. It earns its place when the input is open-ended or the person lacks the vocabulary to use a form. Offer tappable replies for closed questions, let earlier answers be edited in place, and summarise before committing. It is the indirect pole of [mental-models.md](mental-models.md) section 4.

## 10. Recovery, branching and skipping

- **Back never loses data:** neither the Back link on the page nor the browser's or system's own. Provide a visible Back link, because some people do not trust the browser's while entering data, and do not break the browser's. After a one-time action such as a payment, Back shows a sensible message and does not repeat the action (GOV.UK).
- **Save each step as it is completed,** and say so. Resume at the same step with answers intact after a refresh, an expired session or a change of device ([flows.md](flows.md) section 5). Tell people how to get back: a link by email, or a place in the product.
- **Show where they are:** the step's title is its question, the section has a name, and all answers can be seen in one place. From that summary, "Change" opens the one question and returns to the summary.
- **When a changed answer invalidates later ones,** say which, and keep everything still valid.
- **Branch quietly.** Steps on a branch not taken never appear, in the flow or in a count.
- **Skipping is a real option:** "Skip for now", with where to do it later. It is never worded to shame ([flows.md](flows.md) section 9).
- **No dead ends.** "You are not eligible" says why and what the person can do instead.
- **Do not ask twice** for anything already given in the same process (WCAG 2.2, SC 3.3.7), and warn before a time limit, with a way to extend it (SC 2.2.1).

## 11. Guidance for experts

Guidance has a half-life: what helps the first time is a cost the fiftieth ([simplicity.md](simplicity.md) section 11).

- **Offer a second path for the same task:** one dense form, inline editing, bulk actions (multi-select and apply, import a file), duplication, templates, shortcuts and the command palette ([disclosure.md](disclosure.md) section 5).
- **Defaults that remember.** Reuse the person's last choices as the next defaults, show that they were remembered, and allow a reset.
- **A wizard is a way to create, not the only way to edit.** What it produced is an ordinary object afterwards ([mental-models.md](mental-models.md) section 8).
- **Let people leave the rails:** "Skip the guide", "Switch to the full editor", without losing what was entered.
- **Hints retire** once the feature has been used or the hint dismissed.
- **Let people choose their own layer.** Interfaces that adapt themselves by guessing at expertise were slower and less liked than ones people adapted ([disclosure.md](disclosure.md) section 5).
- **Count it.** `node scripts/effort.mjs --compare` puts a number on the guided and the direct path.

## 12. Suggested next steps in AI-assisted flows

An empty prompt is a recall task. Suggested next steps turn it into recognition, and they are a default, so section 3 applies in full.

- **Two to four suggestions (estimate), specific to what is on screen now,** phrased as the action in the person's own words. Generic prompts ("Tell me more") teach nothing.
- **Only suggest what the system does well.** A suggestion is a promise about capability ([flows.md](flows.md) section 8).
- **Never the only path.** Free input stays, and the suggestions can be ignored or dismissed at no cost.
- **After a result, offer the likely next move:** refine, apply, undo. Nothing irreversible runs from a single tap.
- **For multi-step work, show the plan before acting:** steps the person can read, edit and approve, the current step marked, and a stop control that works.
- **A suggestion that serves the provider and is dressed as help is a deceptive pattern.** Label promotions as promotions.
- **Evidence.** Grade C: published guidelines for interaction between people and AI, not outcome trials. Depth is in [ai-interfaces.md](ai-interfaces.md).

## 13. Measuring guidance

[flows.md](flows.md) section 10 lists the general measures. One thing per screen makes each step measurable, so instrument every step:

| Event | Record with it | Reveals |
| --- | --- | --- |
| Step viewed, step completed | Step, time between the two, whether the default was kept | Drop-off and time per step |
| Validation error | Field and kind of error | Unclear questions; formats that are too strict |
| Back | From which step to which | A question that surprised, or an earlier answer regretted |
| Help or hint opened | Which one | Where the question needs rewriting |
| Skipped, resumed | Step; time away | What is optional in practice; where documents are needed |

| Measure | Read it as |
| --- | --- |
| **Drop-off per step** (1 − completed ÷ viewed) | A cliff at one step is that step's fault. A slow slope is length or motivation |
| **Time per step:** median and 90th percentile | A long median on a short question means it is unclear. A long tail means people left to fetch something: say so at the start |
| **Error rate per field** | Above a few percent (estimate), fix the question or the validation, not the person |
| **Back rate** | High on one step: the step before it misled |
| **Default kept** | Nearly always: it may not be a question. Under half: the default is wrong (estimate) |
| **First-click correctness** on choice screens | Whether the options are distinguishable ([flows.md](flows.md) section 6) |

- **Segment** new against returning people, and phone against desktop. Guidance that helps one group taxes the other.
- **Test order changes one at a time.** Section 5's rules are weak evidence; local data beats them.
- **Do not optimise completion alone.** A flow that completes because the exit is hidden is sludge. Watch what follows: refunds, cancellations, support contacts, answers changed afterwards.

**Sources.** GOV.UK Service Manual ("Structuring forms") and Design System ("Question pages", "Complete multiple tasks"); Nielsen 2006; NN/g 2017 (Budiu, wizards), 2020 (Kendrick, tutorials and onboarding), 2024 (Moran & Dykes, comparison tables); Thaler & Sunstein 2008; Thaler 2018; Sunstein 2021; Jachimowicz, Duncan, Weber & Johnson 2019; Mertens et al. 2022; Maier et al. 2022; Chernev, Böckenholt & Goodman 2015; Conrad, Couper, Tourangeau & Peytchev 2010; Villar, Callegaro & Yang 2013; Peytchev et al. 2006, through Mavletova & Couper. Cited from the standard literature without being re-read (unverified): Couper, Traugott & Lamias 2001; Tversky 1972; Huber, Payne & Puto 1982.

## 14. Checks

- [ ] Each step asks for one thing (a decision, not a field), or there is a stated reason it is merged
- [ ] The choice between one screen and several matches the table in section 2 for the people who use it most
- [ ] Every question has an entry in a question protocol; nothing is asked that could be inferred, reused or derived
- [ ] Every default is the option that serves most people, is visible as a default, and takes one step to change
- [ ] Leaving, cancelling and refusing take no more steps than joining and accepting
- [ ] A choice among plans shows every attribute for every option, and any recommendation says for whom
- [ ] Back, refresh and an expired session each keep what was entered
- [ ] All answers can be reviewed and changed in one place before anything irreversible
- [ ] Any progress indicator is truthful under branching, or there is none
- [ ] No tour precedes use; the first screen produces a real result
- [ ] Each view has one primary action; Continue is never disabled in advance
- [ ] People who repeat the task have a direct path that skips the guidance
- [ ] Suggested next steps are specific to the current state and never the only way to proceed
- [ ] Each step records viewed, completed, errors and back, and drop-off is read per step
