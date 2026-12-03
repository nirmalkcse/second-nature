# Service design

*Designing a service as a whole: the blueprint with its lines and layers, journeys across channels and time, the touchpoint inventory, moments of truth, service standards, failure and recovery, the people and systems behind the screen, measures, and a blueprint template to fill in.*

A screen is one touchpoint in a service that also runs through letters, calls, counters, staff tools and databases. The end-to-end procedure (scope, current state, blueprint, system, prototype, touchpoints, plan) is [workflows.md](../workflows.md) section 11; this file holds the artefacts and rules that procedure calls for. Field research and synthesis methods are in [methods.md](../methods.md) sections 2, 6 and 13 and [research.md](../research.md); a single on-screen task is [flows.md](../flows.md); the wider dynamics (incentives, feedback loops, who carries the risk) are [systems-thinking.md](systems-thinking.md). Graded one-entry summaries of the blueprint, moments of truth, value co-creation and customer effort are in [principles/sustaining.md](../principles/sustaining.md#service-blueprint-and-line-of-visibility). Not covered here: queue engineering and staffing maths, and the design of signs, which is [media/environmental.md](../media/environmental.md).

## Contents

1. Which map for which question
2. The service blueprint
3. Journeys across channels and time
4. The touchpoint inventory
5. Moments of truth
6. Service standards
7. Failure, waiting and recovery
8. The people and systems behind the screen
9. Measuring a service
10. Blueprint template
11. Checks

## 1. Which map for which question

A service is used, not owned: its value appears when the person uses it with their own effort, time and knowledge alongside the provider's (Vargo & Lusch 2004, service-dominant logic; grade C, a framework). So design covers what the person must do, not only what the provider offers.

| Question | Use | Not |
| --- | --- | --- |
| What does one kind of person go through, and how does it feel? | Journey map ([methods.md](../methods.md) section 13) | A blueprint: too much backstage for this question |
| What makes each step happen, who does it, what can fail? | Service blueprint (section 2) | A journey map with a backstage row bolted on |
| Who are all the actors, and how do money, information and materials move between them? | Ecosystem or system map ([systems-thinking.md](systems-thinking.md)) | A blueprint: it hides actors who never touch the customer |
| What exactly happens on a screen, step by step? | Flow written as text ([flows.md](../flows.md) section 3) | A blueprint row: too coarse |
| Which artefacts and messages exist, and who owns them? | Touchpoint inventory (section 4) | Memory |

- **One blueprint per scenario.** A blueprint is tied to one journey for one kind of person (NN/g 2017); "all customers, all channels" on one sheet becomes unreadable and unowned.
- **Current state before future state.** Blueprint what happens now from observation, because the gap between the documented process and the real one is where most failures live (Grudin 1994 found the same of group software: [principles/relating.md](../principles/relating.md#grudins-groupware-challenges)).

## 2. The service blueprint

The blueprint comes from Shostack (1984), who mapped a service's steps against a line of visibility, marked fail points and set execution times; Bitner, Ostrom and Morgan (2008) gave the layered form most teams now use. Read it left to right as time, top to bottom as distance from the customer.

| Row (top to bottom) | Holds | Example: replacing a lost bank card |
| --- | --- | --- |
| Evidence | What the person sees, holds or receives at each step: screens, emails, letters, signs, the card itself | Lock screen in the app; confirmation email; the card in its envelope |
| Customer actions | What the person does, from research | Locks the card; orders a new one; waits; activates |
| *Line of interaction* | Direct exchange between the person and the organisation | |
| Frontstage | What staff or self-service systems do in the person's view | App locks the card; chat agent confirms the address |
| *Line of visibility* | Above it the person can see; below it they cannot | |
| Backstage | Staff actions out of view, and system actions that respond to the frontstage | Fraud team reviews recent transactions; card ordered from the bureau |
| *Line of internal interaction* | Separates contact staff from people and systems who support them | |
| Support processes | Internal systems, suppliers and policies that make the rest possible | Card bureau printing run; postal partner; core banking record |

Draw arrows between cells for dependencies: one-way for a hand-off, two-way where each depends on the other (NN/g 2017). Add these layers when they change a decision:

| Layer | Add it when | Mark |
| --- | --- | --- |
| Time per step | Waiting or duration is the complaint | Minutes or days, measured, with the tolerance (section 6) |
| Fail points | Always | **F** on any step where a failure would affect the person's satisfaction or the quality of the result (Shostack 1984) |
| Wait points | The person waits between steps | **W** with the typical and worst wait |
| Policy and regulation | A rule constrains a step | The rule's name, so the team knows what cannot change |
| Staff emotion | Staff experience is a problem | A face or a word per step, from interviews with staff |
| Metrics | Cost or time is the business goal | Cost, volume and error rate per step |

**Rules for drawing**

- **Every step above the line of visibility has evidence.** If the person can see nothing, they assume nothing is happening; a backstage step that takes days needs a visible status (section 3).
- **Every fail point has an owner and a recovery path** (section 7). A fail point without an owner is a known failure that nobody will fix.
- **Staff who do the work confirm the backstage rows.** Their version, not the process manual, is the current state ([workflows.md](../workflows.md) section 11, gate 3).
- **Mark the evidence behind each cell** as observed, said or assumed, as for journey maps ([methods.md](../methods.md) section 13). Assumed cells are research still to do.
- **Keep it readable at one glance per stage:** under about 12 steps per sheet (convention); split long services into stages with their own sheets.

## 3. Journeys across channels and time

People move between app, web, phone, email, letter and counter, and across days or months. Each move is a handover where context can be lost.

| Rule | Why | Build |
| --- | --- | --- |
| The person never repeats what they already told you | Repetition is the most visible sign that the service is not one service | Carry the case, the identity check and the history across channels; staff see what the person entered online |
| One reference for the whole case | People ring with the letter in hand | Same case id on screen, email, letter and in the staff tool |
| Status is visible wherever the person looks | Unexplained and uncertain waits feel longer (Maister 1985, section 7) | A status page with stage, date of the last change and the next expected step, linked from every message |
| A started task can be resumed in another channel | Life interrupts; people switch devices | Save drafts server-side; a link in the email reopens the exact step ([effort.md](../effort.md) section 11) |
| Channels give the same answer | Different answers break trust in both | One source for policy text and prices; staff scripts and help pages draw from it |
| Every automated channel has a way to a person | Some cases fit no script | A visible route to a human with the context passed along, and an honest wait estimate |

**Time.** Lay the journey out in stages that match the person's life, not the organisation's departments: before (finding out, deciding), during (joining, using, paying), after (changing, leaving, coming back). The after stage is the one most often missing from blueprints and the one where cancellations, refunds and data deletion happen; leaving must be as easy as joining, a floor rule of this library ([flows.md](../flows.md) section 9).

## 4. The touchpoint inventory

A touchpoint is any point where the person meets the service: a screen, a message, a document, a sign, a call, a person. Most services have far more than anyone listed, and many are owned by nobody.

**How to build one**

1. Walk the service as a customer from first search to leaving, across every channel, and save everything received: screenshots, emails, texts, letters, receipts, call recordings with consent.
2. Ask each department what it sends and when; automated messages are often configured in systems the design team never sees.
3. Record each touchpoint in the table below, then place it on the blueprint's evidence row.
4. Sort by stage and look for duplicates, contradictions, dead links, missing ones (a stage with no evidence) and ones with no owner.

| Id | Touchpoint | Channel | Stage | Trigger | Owner | Last reviewed | Problems |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T01 | Order confirmation | Email | Joining | Payment succeeds | Payments team | 2026-10 | Says "3 to 5 days", policy is 5 to 7 |
| T02 | Card activation letter | Post | Using | Card dispatched | Card operations | Unknown | Uses an old logo; no case id |

- **Every touchpoint has a named owner and a review date,** because unowned messages drift out of date while the service changes around them.
- **Write the copy of all touchpoints in one voice** ([writing.md](../writing.md) section 9); a cheerful app and a legalistic letter feel like two organisations.

## 5. Moments of truth

Carlzon (1987, *Moments of Truth*) called each contact between a customer and the front line a moment of truth, because the customer forms a view of the whole company in that moment. The idea is a maxim from practice (grade C); the measured support for weighting some moments over others comes from memory research: people judge an experience largely by its most intense point and its end ([peak–end rule](../principles/attending-remembering.md#peakend-rule-and-duration-neglect), grade A, though a meta-analysis found the plain average of the experience predicts about as well: so the middle counts too).

**Choose where to spend effort** by scoring each blueprint step 1 to 3 on three axes and taking the highest totals (estimate, a working method):

| Axis | 1 | 3 |
| --- | --- | --- |
| Consequence for the person | Minor inconvenience | Money, health, safety, legal standing |
| Emotion at that step | Routine | Anxiety, urgency, grief, excitement |
| Reach | Few people pass through it | Everyone passes through it |

Moments that score high in most services: the first contact, the first bill or charge, the first problem, any handover between people or channels, a decision that goes against the person, and the ending (cancellation, discharge, closing an account).

- **Design the end deliberately.** A clear confirmation, what happens next, and nothing left unexplained; the end colours the memory of the whole.
- **Do not manufacture peaks** with surprise rewards on routine steps; reliability matters more (section 9), and engineered highs fall under [engagement.md](../engagement.md) section 12.

## 6. Service standards

A standard says how well a step must be done, so it can be designed, staffed and checked. Shostack's 1984 shoeshine blueprint gave each step a standard execution time and a longest acceptable time: about 2 minutes standard and 5 minutes tolerable for the whole shine, with "wrong colour wax" marked as a fail point.

| Step | Standard | Tolerance | Measure | Owner |
| --- | --- | --- | --- | --- |
| Reply to a support message | Within 4 working hours (estimate) | 1 working day | Median and 90th percentile reply time | Support lead |
| Refund reaches the account | 3 working days (estimate) | 5 working days | Share inside tolerance, per week | Finance operations |
| Delivery status updated | At each hand-off | No more than 24 h stale | Age of the latest status event | Logistics |

- **Set the tolerance from what people accept, not from what is convenient.** Ask in research, and test with the wait shown honestly.
- **Measure at the 90th percentile as well as the median,** because the people in the tail are the ones who complain and leave.
- **Publish the standard to the person when it is a promise** ("We reply within one working day"), then keep it; a promise missed is worse than none.
- **Accessibility is a standard too:** every touchpoint meets WCAG 2.2 AA, and every channel has an alternative for people who cannot use it ([accessibility.md](../accessibility.md)).

## 7. Failure, waiting and recovery

**What the evidence says**

| Finding | Source | Grade | Use |
| --- | --- | --- | --- |
| Perceived fairness of the outcome (what the person got) drives satisfaction with complaint handling most, then fairness of treatment (how they were dealt with); fairness of procedure (speed, flexibility) matters least | Meta-analysis of 60 studies, Orsingher, Valentini and de Angelis 2010, *JAMS* 38 | B | Fix the outcome first, deliver it with courtesy and an explanation, then make the process quick |
| Satisfaction with complaint handling feeds word of mouth, but did not carry through to overall satisfaction and return intent in that analysis | Same | B | Do not expect good recovery to rescue a poor service |
| A very well handled failure can leave satisfaction higher than no failure | Service recovery paradox: [principles/wanting.md](../principles/wanting.md#service-recovery-paradox) | B, inconsistent; not for severe or repeated failures | Never plan on it; prevention first |
| Waits feel longer when unoccupied, before the service starts, anxious, uncertain, unexplained, unfair, alone, or for something of little value | Maister 1985, "The psychology of waiting lines", eight propositions | C, observation and practice | Show position and estimate, explain delays, serve in order, start something useful while people wait |

**Design every fail point through four steps**

| Step | Question | Example |
| --- | --- | --- |
| Prevent | Can the step be made so the failure cannot happen? | Address lookup instead of free text, so cards are not sent to wrong addresses |
| Detect | Will the organisation know before the person does? | Card returned by the post triggers a case, not a silent bin |
| Recover | What does the person get, from whom, how fast? | Contact within a day, a new card sent to the confirmed address, fees refunded without asking |
| Learn | Where does this failure get counted and fixed? | Fail-point log reviewed monthly by the step's owner |

**The recovery protocol**

1. Acknowledge the failure plainly and own it ("We sent your card to an old address"), with no blame placed on the person ([writing.md](../writing.md) section 4).
2. Keep everything they already gave; never make them start again.
3. Put right the outcome, and compensate in proportion when the failure cost them time or money.
4. Give the front line the authority to fix common failures without escalation, up to a set limit, because waiting for approval adds procedural unfairness.
5. Follow up once the fix is confirmed, through the channel the person used.

## 8. The people and systems behind the screen

The backstage rows are design work. Staff tools, scripts and policies decide what the person experiences as much as the interface does.

| Element | Design rule | Why |
| --- | --- | --- |
| Staff tools | Design them with the staff who use them, to the same floor as customer screens | A slow, cluttered internal tool becomes a slow, confused phone call |
| Shared case view | Staff see what the customer sees and what they did online, in time order | The person should never have to explain the app to the agent |
| Scripts | Write them as guidance with the outcome and the limits, not as lines to read | Rigid scripts fail on the exceptions that real work is made of (Grudin 1994) |
| Decision rights | Name what each role may decide (refund up to an amount, waive a fee) | Escalation is a wait for the person and a cost for the organisation |
| Automation and AI | Every automated decision has a named human route, a reason the person can read, and a log | People need to contest a decision that affects them ([ai-interfaces.md](../ai-interfaces.md)) |
| Hand-offs between teams | Each hand-off on the blueprint has a receiving owner and a time limit | Cases go missing between teams more than within them |

- **Count who does the extra work and who benefits** for every new backstage step. A form that saves the analyst an hour but costs every agent two minutes a call is a net loss (Grudin 1994).
- **Prototype the backstage as well as the front:** role-play with staff and a mocked tool ([methods.md](../methods.md) section 6).

## 9. Measuring a service

| Measure | What it tells you | Evidence and limits |
| --- | --- | --- |
| Customer Effort Score (CES): one question on how much effort it took to get the issue handled | Friction in a service interaction | Dixon, Freeman and Toman 2010 (*HBR*) reported that high-effort interactions predicted disloyalty better than satisfaction did (reported: industry research by CEB, not peer reviewed). Grade B as a contact-centre measure |
| Net Promoter Score | Stated willingness to recommend | Reichheld 2003 claimed it predicts growth; Keiningham et al. 2007 (*Journal of Marketing* 71) could not replicate its claimed superiority over other measures. Grade C as a growth predictor; never a measure of a flow ([flows.md](../flows.md) section 10) |
| SERVQUAL: tangibles, reliability, responsiveness, assurance, empathy | Perceived service quality against expectations | Parasuraman, Zeithaml and Berry 1988; the expectation-minus-perception scoring is disputed, and the perception half alone predicts as well (Cronin and Taylor 1992). Grade B. Reliability is the dimension to protect first |
| First-contact resolution | Whether the service fixes things the first time | Operational, from the case system; pair with repeat contacts within 7 days (convention) |
| Repeat and avoidable contact | Demand created by the service's own failures | Tag each contact with its cause; "where is my order" calls are a status problem |
| Time to resolution, median and 90th percentile | Whether the standards in section 6 hold | Operational |
| Task success per touchpoint | Whether each screen does its job | [flows.md](../flows.md) section 10; [research.md](../research.md) section 3 |

- **Pair each target with a counter-measure** ([Goodhart's law](../principles/building.md#goodharts-law)): faster handling time with repeat contacts, fewer calls with complaints about being unable to reach a person.
- **Measure across channels.** A drop in calls after a self-service launch is a success only if the people who would have called got their result. Sample sizes and statistical comparisons: [quantitative-ux.md](../quantitative-ux.md).

## 10. Blueprint template

Copy this into a document or a spreadsheet; one column per step. Fill the evidence column from research, not from the process manual.

```markdown
# Service blueprint: <service>, <scenario>, <current | future>

Person: <who, in one sentence>        Goal: <what they are trying to get done>
Start: <trigger>        End: <outcome>        Research: <sessions, dates>
Owner of this blueprint: <name>       Reviewed with staff: <names, date>

| Row                  | Step 1           | Step 2           | Step 3           |
| -------------------- | ---------------- | ---------------- | ---------------- |
| Stage                | Before / During / After                                 |
| Evidence             |                  |                  |                  |
| Customer actions     |                  |                  |                  |
| --- interaction ---  |                  |                  |                  |
| Frontstage (people)  |                  |                  |                  |
| Frontstage (systems) |                  |                  |                  |
| --- visibility ---   |                  |                  |                  |
| Backstage            |                  |                  |                  |
| --- internal ---     |                  |                  |                  |
| Support processes    |                  |                  |                  |
| Time (typical/worst) |                  |                  |                  |
| Fail points (F)      |                  |                  |                  |
| Wait points (W)      |                  |                  |                  |
| Policy constraints   |                  |                  |                  |
| Standard/tolerance   |                  |                  |                  |
| Moment of truth?     | score /9         | score /9         | score /9         |
| Evidence for cells   | observed/said/assumed                                   |

**Fail points**

| Id | Step | Failure | Prevent | Detect | Recover | Owner |

**Opportunities**

| Step | Opportunity | Evidence | Effort | Owner |
```

**Sources.** Shostack, "Designing services that deliver", *HBR* (1984); Bitner, Ostrom and Morgan, "Service blueprinting", *California Management Review* 50:3 (2008); Gibbons, "Service blueprints: definition", NN/g (2017); Vargo and Lusch, *Journal of Marketing* 68 (2004); Carlzon, *Moments of Truth* (1987); Maister, "The psychology of waiting lines" (1985); Orsingher, Valentini and de Angelis, *JAMS* 38 (2010); Dixon, Freeman and Toman, *HBR* (2010); Reichheld, *HBR* (2003); Keiningham et al., *Journal of Marketing* 71 (2007); Parasuraman, Zeithaml and Berry, *Journal of Retailing* 64 (1988); Cronin and Taylor, *Journal of Marketing* 56 (1992); Grudin, *Communications of the ACM* 37 (1994).

## 11. Checks

- [ ] Each blueprint covers one person and one scenario, with a stated start and end.
- [ ] The three lines (interaction, visibility, internal interaction) are drawn and every row is filled or marked not applicable.
- [ ] Every step above the line of visibility has evidence the person can see.
- [ ] Every cell is marked observed, said or assumed; the backstage rows were confirmed by staff who do the work.
- [ ] Every fail point has prevent, detect, recover and an owner.
- [ ] Waits are marked with typical and worst times, and each long wait has a visible status.
- [ ] The touchpoint inventory lists every message and artefact with an owner and a review date.
- [ ] One case reference appears on every touchpoint and in the staff tool.
- [ ] Every automated channel has a route to a person that keeps the context.
- [ ] Moments of truth are scored and the top ones have a design response, including the ending.
- [ ] Each service standard has a tolerance, a measure at the 90th percentile and an owner.
- [ ] Every target measure is paired with a counter-measure, and NPS is not used to judge a flow.
