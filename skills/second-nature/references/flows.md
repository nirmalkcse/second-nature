# Flows

*Designing the sequence before the screen: what the person is trying to get done, in what order, and what happens when it goes wrong.*

A beautiful screen in the wrong place in a flow is wasted. This file is how to derive the flow, write it down, and apply what is known about the common ones.

**Goes further:** [whole-apps](whole-apps.md) (a flow as a file that can be checked, and many of them in one product) · [guidance](guidance.md) (pacing one decision at a time) · [navigation](navigation.md) (structure and wayfinding) · [screens/product](screens/product.md) (what goes on each screen) · [screens/commerce](screens/commerce.md) (checkout and its evidence) · [ai-interfaces](ai-interfaces.md) (flows with a model in them) · [research](research.md) (finding out whether it works) · [disciplines/service](disciplines/service.md) (the service behind the flow) · [responsibility/ethics](responsibility/ethics.md) (deceptive patterns and the regulators) · [responsibility/privacy-security](responsibility/privacy-security.md) (consent and sign-in done right).

## Contents

1. Start from the job
2. Objects before screens
3. Write the flow as text
4. Every step has eight states
5. Rules for sequence
6. Structure and wayfinding
7. The common flows
8. Flows with AI in them
9. Honest flows
10. Measuring a flow
11. Checks

## 1. Start from the job

Before any layout, write one sentence in this form (a job story, Klement 2013):

> **When** [the situation], **I want to** [the motivation], **so I can** [the outcome].

"When I am about to run out of coffee, I want it to arrive without my thinking about it, so I can stop running out." The situation names where the person is and what state they are in; the outcome names what success is. Features come later.

Then break the job down (hierarchical task analysis): the goal, the sub-goals under it, and the actions under those, with the order and conditions. Stop where a step is obvious. The result is the skeleton of the flow, and it usually shows steps that exist only because of the system, which are the ones to remove.

Vocabulary, so the right thing is drawn: a **journey** crosses channels and time and includes feelings; a **user flow** is the path through one product to one goal, with branches; a **task flow** is one path without branches; a **wireflow** is a few screens joined by arrows.

## 2. Objects before screens

List the nouns before the verbs (object-oriented UX, Prater):

- **Objects** people think in: an order, a plan, a teammate, a track.
- **Relationships** between them: an order has items; a teammate belongs to a team.
- **Calls to action** on each: create, edit, cancel, share.
- **Attributes** of each: status, date, price.

Screens then fall out: a list and a detail for each object, with its actions attached to it. Interfaces designed this way match the person's mental model; interfaces designed as a tree of features match the organisation chart.

## 3. Write the flow as text

A notation that fits in a message and can be reviewed before anything is built (after Singer's shorthand and breadboards from *Shape Up*):

```
FLOW   When I am invited to a team, I want to join in one step, so I can start working.
ENTRY  email link · in-app notification          EXIT  joined · declined · link expired

[Invitation]
  sees   who invited them, which team, what joining grants
  does   Accept              -> [Team home]
         Decline             -> [Declined]
         not signed in       -> [Sign in] -> back here, invitation intact
  states loading · expired · already a member · revoked · offline
  undo   leave the team from Team settings

[Team home]
  sees   the team, with their own name in it; one suggested first action
  states first-run
  measure accepted within one session
```

Rules for writing it: name each place by what the person would call it; under **sees**, list content, not layout; under **does**, list every action and where it leads, including the ones that leave; mark the decision points; say what is measured.

## 4. Every step has eight states

The happy path is one of them. Design the rest before calling a step done.

| State | The question it answers |
| --- | --- |
| **First run** | Nothing here yet: what is this place for, and what is the first thing to do? |
| **Loading** | What is coming, and in what shape? |
| **Empty** | Nothing now (or nothing matches): why, and what next? |
| **Partial** | Some of it arrived, or there is only one item, or 10,000 |
| **Ideal** | The designed case |
| **Error** | What happened, in plain words, and how to recover, with input preserved |
| **Offline or slow** | What still works, and what will sync later |
| **Not permitted** | Why, and who can grant it |

Also for each: what does a **returning** person see, and what if they arrive **mid-flow** from a link, a notification or the Back button?

## 5. Rules for sequence

- **One thing per screen** for anything unfamiliar or important: one piece of information, one decision or one question. It focuses attention, suits phones, makes errors recoverable one at a time, allows saving as you go, and makes each step measurable (GOV.UK). Merge steps only when people who do the task often ask for it.
- **Question every question.** For each thing asked, write down why it is needed, who must supply it and what happens to it. Remove what has no answer. It is confusing and unjustified fields that hurt, more than their number: the famous case of a removed field raising revenue was a field people misread.
- **Value before commitment.** Let people use the thing first; ask for an account when there is something worth saving (gradual engagement, Wroblewski). Always offer checkout as a guest: 18% of people who abandoned a purchase gave forced account creation as a reason (Baymard, survey undated, page updated October 2026).
- **Defaults do the work.** Pre-fill what is known, infer what can be inferred, choose the option most people want. Each default removes a decision (see [psychology.md](psychology.md), "Effort").
- **Progressive disclosure:** the few things most people need first; the rest one level down, where it can be found.
- **Show the whole cost early.** The leading reason people abandon a purchase is extra costs revealed late (40%, Baymard). Totals, time required and what will be needed belong at the start.
- **Show real progress, to orient.** Effort increases near a goal, and a visible head start raised completion in one field study (34% against 19%, Nunes & Drèze 2006). Credit only what was really done. A permanent progress bar does not reliably reduce drop-off in long forms (Villar et al. 2013): show where the person is and what is left, and do not expect the bar to motivate ([guidance.md](guidance.md)).
- **Ask permission at the moment of need,** when the person has just done something that requires it, with the reason. Never at launch (Apple HIG).
- **Never lose work.** Save as you go; survive a refresh, a back-swipe, an expired session and a dropped connection.
- **End well.** The last step is remembered (peak–end). Say clearly that it worked, what happens next, and offer one sensible next action.
- **Do not interrupt.** Returning to an interrupted task costs minutes. A prompt, a survey or a rating request waits for a natural pause.

## 6. Structure and wayfinding

- **Four systems** make an information architecture: how things are organised, what they are called, how one moves, and search (Rosenfeld, Morville & Arango).
- **Broad and shallow beats narrow and deep,** as long as the categories are distinguishable (Larson & Czerwinski 1998).
- **Labels are the navigation.** People follow the word that best predicts what they want (information scent). Use their words.
- **There is no three-click rule.** Count uncertainty, not clicks.
- **Test the structure before the screens:** card sorting (about 15 people) to find groupings; tree testing (50 or more) to check that people can find things in a proposed tree.
- **The first click predicts the outcome:** a right first click led to success 87% of the time against 46% after a wrong one (Bailey & Wolfson 2009). Design and test the first step hardest.
- **Always answer** where am I, what can I do here, and how do I get back.

## 7. The common flows

**Onboarding.** Do less. Get the person to their first real result as fast as possible and teach inside the task; an empty state is the best onboarding screen there is. No tour of features before use. Ask only what changes the experience, and use the answers visibly. Offer skip, and make everything reachable later.

**Sign-up and sign-in.** Offer passkeys and the platform's sign-in where possible. One field per step is fine. For passwords follow current guidance (NIST 800-63B-4): favour length, no composition rules, no forced rotation, no security questions, allow paste and password managers, offer show-password, say why a password was rejected. Do not reveal whether an account exists. Keep people signed in on their own devices.

**Search and filtering.** A visible field. Tolerate typos; suggest as they type; show what was searched and what filters are applied, each removable; say how many results. Zero results is a state to design: suggest corrections and neighbouring queries. Filters apply at once on desktop and in a batch on phones.

**Checkout and payment.** Guest by default. One column. The full cost before payment details. As few fields as possible (around seven or eight is achievable; the average shows nearly fifteen). Autofill everything. Trust signals near the card field. A review step that can be edited in place. A confirmation that says what happens next.

**Settings.** Group by what the person wants to do, not by system component. Changes apply immediately, with a visible result, and can be reversed. Search when there are many. Dangerous things at the bottom, in their own group.

**Destructive actions.** Prefer undo to confirmation: confirmations become reflex and stop working (Raskin). Confirm only the serious and irreversible, name the object and the consequence, label buttons with outcomes. For the gravest, require a deliberate gesture: hold, or type the name.

**Errors and recovery.** Say what happened and what to do, in the interface's own words. Keep everything the person entered. Offer the fix in place. If it is the system's fault, say so and say whether trying again will help.

**Multi-step processes.** Use them for infrequent, dependent tasks done by newcomers. Name the steps and show which is current. Back never loses data. Save and resume. A final review. Not for expert, repeated work: give those people one dense screen.

**Notifications.** Earn the permission by showing value first, ask in context, and let people choose kinds. Each notification should be something the person would want to be interrupted for. Batch the rest.

**Cancellation and leaving.** As easy to leave as it was to join, by the same channel. One retention offer at most, then let go. Say what happens to data and when. Regulation is moving this way: the EU requires a prominent withdrawal function for online contracts from June 2026, and US federal and state law already reach subscription traps even though the FTC's click-to-cancel rule was struck down on procedure in 2025.

**Across devices.** State lives on the server. A flow started on one device can be picked up on another at the same step.

## 8. Flows with AI in them

Drawn from Microsoft's HAX guidelines, Google's People + AI Guidebook and Apple's guidance:

- **Set expectations first:** what it can do and how well, before the person relies on it.
- **Keep the person in control.** Generated results are proposals: easy to edit, reject, regenerate and undo. Nothing irreversible happens without a clear confirmation.
- **Show the work in proportion to the stakes:** sources, the steps taken, what was changed.
- **Make correction cheap** and visible; let it learn from corrections where that is expected.
- **Say when it may be wrong,** without burying everything in disclaimers. Show confidence only when it changes what the person should do.
- **Fail gracefully:** a way to do the task without the model.
- **Streaming is feedback:** show progress while it works, let the person stop it, and keep the layout stable as text arrives.
- **Do not fake a person,** and do not use a sparkle to mean "trust this".

## 9. Honest flows

The patterns that regulators and researchers classify as deceptive (Brignull; Gray et al. 2018; the FTC's 2022 report; the EU Digital Services Act) and that this skill does not build:

- Costs revealed at the last step; items added to a basket by default
- Consent that is pre-ticked, bundled or harder to refuse than to give
- Refusal worded to shame ("No thanks, I prefer paying more")
- Invented scarcity or urgency: countdowns that reset, false stock levels, fake activity
- A subscription that is easy to start and hard to stop; a trial that converts without a reminder
- A disguised advertisement; a button that does something other than it says
- Nagging: the same request repeated until the person gives in

If asked for one, say what it is and offer the honest version that serves the same goal.

## 10. Measuring a flow

| Measure | What it tells you |
| --- | --- |
| **Task success** | Whether people can do it at all. The first number to get |
| **Time on task, error rate** | Efficiency. Compare against a `scripts/effort.mjs` prediction |
| **Drop-off per step** | Where the flow leaks. One thing per screen makes this visible |
| **First-click correctness** | Whether the entry point is right |
| **Single Ease Question** | One 7-point rating after a task; the average is about 5.5 |
| **System Usability Scale** | Ten questions, 0–100. The average is 68 and it is not a percentage; about 80 is excellent |
| **HEART** (Google) | Happiness, engagement, adoption, retention, task success, each as goal → signal → metric |
| **Core Web Vitals** | Loading (LCP ≤ 2.5 s), responsiveness (INP ≤ 200 ms), stability (CLS ≤ 0.1), at the 75th percentile |

- **Five people find most of the big problems** in one round of qualitative testing of a narrow scope, and no more than that: it is not a measurement, and broader products need more people and more rounds.
- **A net promoter score** is not a measure of a flow.
- Watch what people do. What they say about it afterwards is coloured by how it looked.

## 11. Checks

- [ ] The job is written as when / I want to / so I can
- [ ] The objects, their relationships and their actions are listed
- [ ] The flow exists as text, with every exit and decision point
- [ ] Each step has its eight states
- [ ] Every question asked has a reason; defaults fill the rest
- [ ] Value comes before commitment; the full cost comes early
- [ ] Nothing the person typed can be lost
- [ ] The ending says it worked and what happens next
- [ ] Leaving is as easy as joining
- [ ] No deceptive pattern is present
- [ ] There is a way to tell whether it works: a success measure per flow, drop-off per step
