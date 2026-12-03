# Systems thinking for design decisions

*Seeing the effects of a design beyond the screen: stocks, flows and delays, feedback loops, causal loop diagrams as a working tool, places to intervene (Meadows), recurring traps, second-order effects of notifications, incentives and defaults at scale, and a checklist for what a design does to the system around it.*

A design that works for one person in a test can still harm the group, the business or the people who never open it, once it runs at scale and over time. This file is for that question. The one-entry summaries of feedback loops, places to intervene and archetypes, with their grades, are in [principles/sustaining.md](../principles/sustaining.md#feedback-loops-reinforcing-and-balancing); this file is the working method. The service it sits in is [service.md](service.md); harms review and refusal are [responsibility/ethics.md](../responsibility/ethics.md); the engagement mechanics this library refuses are in [engagement.md](../engagement.md); metrics and experiments are [quantitative-ux.md](../quantitative-ux.md); design-system structure (tokens, components) is [systems.md](../systems.md), a different sense of "system". Not covered: formal system dynamics modelling beyond a sketch, and sustainability accounting ([responsibility/sustainability.md](../responsibility/sustainability.md)).

## Contents

1. What it is for, and how good the evidence is
2. Stocks, flows and delays
3. Feedback loops
4. Causal loop diagrams as a working tool
5. Places to intervene
6. Recurring traps
7. Unintended consequences
8. Design choices at scale
9. Running a system review
10. Checklist: effects beyond the screen
11. Checks

## 1. What it is for, and how good the evidence is

Use systems thinking when an outcome depends on many people acting over time, when a fix has already failed once, or when a metric moves the wrong way after a launch. Skip it for a single screen with a single person and a short task: [flows.md](../flows.md) is enough.

| Claim | Source | Grade |
| --- | --- | --- |
| People managing a system with feedback and delays perform poorly, ignore orders already placed but not yet arrived, and blame outside events for swings their own decisions caused | Sterman 1989, the beer distribution game, *Management Science* 35 | B: laboratory, replicated in many later classroom runs (reported) |
| Behaviour comes from structure: stocks, flows and loops, more than from individual events | Forrester 1961; Meadows 2008, *Thinking in Systems* | C: a modelling stance, useful in practice, not a tested law |
| Places to intervene can be ranked from weak (numbers) to strong (goals, paradigms) | Meadows 1999 | C: her own list, which she called tentative |
| A handful of loop structures recur across organisations | Senge 1990; Kim 1992 | C: patterns from consulting practice |
| Purposive action has unanticipated consequences | Merton 1936, *American Sociological Review* 1 | C: an analytic argument with many cases |

So treat the tools here as disciplined ways of asking questions, not as predictions. Their value is that they make assumptions explicit enough for others to challenge.

## 2. Stocks, flows and delays

A **stock** is anything that accumulates: unread notifications, open support tickets, trust, listings in a marketplace, debt in a design system, people's patience. A **flow** changes a stock: notifications sent and read, tickets opened and solved. A **delay** is the time between a change and its effect.

| Rule | Why |
| --- | --- |
| Name the stocks before arguing about the screen | Stocks are what people experience (a full inbox, a long queue); flows are what the team controls |
| A stock changes only through its flows | A backlog falls only if outflow exceeds inflow; a redesign that speeds intake without speeding resolution grows the backlog |
| Stocks buffer and lag | Trust built over years falls in a day, and rebuilds slowly; reputation and habit work the same way |
| Find the delay on every loop | Decisions made without counting what is already in the pipeline overshoot (Sterman 1989) |
| Measure stocks as well as rates | "Messages sent per day" hides "unread messages per person", which is what causes notification blindness |

**Try it before arguing it.** This sketch is a support backlog with hiring as the fix. Counting hires already on the way settles; ignoring them swings between empty and overflowing, which is the beer-game finding in a few lines.

```js
// A balancing loop with a delay: a support backlog, and agents hired to clear it.
// Change the numbers and run `node sim.mjs` to see what a delay does to a fix.
export function simulate({ weeks = 30, arrivals = 100, perAgent = 10, target = 50,
  hireDelay = 4, adjust = 0.25, countPipeline = true } = {}) {
  let backlog = 200, agents = 8;                 // stocks
  let pipeline = [];                             // hires decided, not yet working
  const rows = [];
  for (let week = 1; week <= weeks; week++) {
    const solved = Math.min(backlog + arrivals, agents * perAgent);   // outflow
    backlog += arrivals - solved;                                      // stocks change only through flows
    const wanted = (arrivals + adjust * (backlog - target)) / perAgent;
    const onTheWay = countPipeline ? pipeline.reduce((sum, h) => sum + h.n, 0) : 0;
    pipeline.push({ n: Math.round(wanted - agents - onTheWay), ready: week + hireDelay });
    for (const h of pipeline) if (h.ready === week) agents = Math.max(1, agents + h.n);
    pipeline = pipeline.filter((h) => h.ready > week);
    rows.push({ week, backlog, agents });
  }
  return rows;
}
const line = (rows) => rows.filter((r) => r.week % 3 === 0).map((r) => `${r.backlog}/${r.agents}`).join(' ');
console.log('counts hires on the way :', line(simulate()));
console.log('ignores hires on the way:', line(simulate({ countPipeline: false })));
```

Run with Node, the backlog and agent count every third week print as `260/8 260/15 100/16 0/13 0/9 …` when hires on the way are counted and `260/8 260/21 0/44 0/18 180/1 450/11 …` when they are not. The numbers are illustrative (estimate); the shape is the lesson.

## 3. Feedback loops

A loop is a chain of cause and effect that returns to where it started.

- **Reinforcing (R):** change feeds more change in the same direction. Growth and collapse both run on these.
- **Balancing (B):** change triggers a correction toward a goal. Stability, and also resistance to every fix, run on these.

| Loop in a product | Type | What happens | Design response |
| --- | --- | --- | --- |
| More members, more content, more members | R | Growth, and the cold-start problem when it runs backwards | Make the product useful to one person before the network fills ([principles/relating.md](../principles/relating.md#grudins-groupware-challenges)) |
| More notifications, lower attention per notification, lower open rate, more notifications sent to hit the target | R | A notification spiral; habituation and opt-outs | Cap per person; count mutes and opt-outs as a cost ([engagement.md](../engagement.md) section 14) |
| Popular items ranked higher, gaining more views, ranked higher still | R | Winners chosen partly by early luck: in an experiment, showing download counts made success more unequal and less predictable (Salganik, Dodds and Watts 2006, *Science* 311) | Mix exploration into rankings; show quality signals beside popularity |
| More abuse, more reports, more moderation, less abuse | B with a delay | Moderation lags behind spikes; volunteers burn out | Fast first response to reports; tools that scale the moderator, not only the queue |
| Longer queue, people give up or switch to phone, phone queue grows | R across channels | A failure in one channel spreads to others | Status and honest waits in the first channel ([service.md](service.md) section 3) |
| Faster sending, more messages, more time reading | R | Efficiency raises total load (the Jevons pattern, section 7) | Design for the reader's total load, not the sender's single action |

## 4. Causal loop diagrams as a working tool

A causal loop diagram (CLD) draws variables as words and causes as arrows. It is the quickest way to put a team's assumptions about a system on one page.

**Notation** (standard in system dynamics, as in Sterman 2000, *Business Dynamics*)

| Mark | Means |
| --- | --- |
| Arrow A → B with **+** | A and B move in the same direction, all else equal |
| Arrow A → B with **−** | A and B move in opposite directions |
| **‖** across an arrow | A significant delay |
| **R** or **B** in a loop, with a name | Reinforcing (even number of − links) or balancing (odd number) |

**Steps**

1. Write the problem as a behaviour over time, as a sketched graph: "open rate fell from 40% to 12% over a year while sends tripled".
2. List variables as quantities that can rise or fall ("notifications per person per day", not "notifications").
3. Draw the causal links you can defend, and mark each with its evidence: data, research, or assumption.
4. Find the loops, label each R or B, and name it in plain words ("the spiral").
5. Mark delays. Ask what each balancing loop's goal is, and who set it.
6. Test it: does the diagram explain the graph from step 1? If not, a loop is missing.
7. Mark each candidate intervention with its level from section 5, then choose.

```mermaid
%% untested: Mermaid syntax not rendered in this session
flowchart LR
  S[Notifications sent per person] -->|+| F[Fatigue and habituation]
  F -->|−| O[Open rate]
  O -->|−| P[Pressure to send more]
  P -->|+ ‖ delay| S
  %% R: the spiral. Odd count of − links would make it balancing; here two − links, so reinforcing.
```

- **Pitfalls:** variables that are things rather than quantities; links with no stated evidence; a diagram so large nobody can read it (keep a working CLD under about 15 variables, convention); treating the diagram as proof.

## 5. Places to intervene

Meadows (1999) listed twelve places to intervene in a system, from least to most effective. She called the order tentative and "slithery", with exceptions at every level, and observed that people often find the right place to intervene and then push it the wrong way. Grade C. Read it as a reminder that changing a parameter rarely changes an outcome the system's goals keep producing.

| # | Meadows's place to intervene (paraphrased) | The same lever in a product or service |
| --- | --- | --- |
| 12 | Constants and parameters | Button colour, a price point, a limit of 5 per day |
| 11 | Buffer sizes relative to flows | Storage quotas, credit for a missed payment, slack in staffing |
| 10 | Structure of stocks and flows | The data model; who can reach whom; how a queue is laid out |
| 9 | Length of delays relative to change | How fast reports reach moderators; how fast metrics reach the team |
| 8 | Strength of balancing loops | Rate limits, undo, cooling-off periods, refund rights |
| 7 | Gain of reinforcing loops | Virality multipliers, ranking by popularity, referral rewards |
| 6 | Structure of information flows | Who sees what: showing senders how many people a broadcast will reach, showing teams the real churn reasons |
| 5 | Rules: incentives, punishments, constraints | Pricing model, what staff are rewarded for, platform policies |
| 4 | Power to change the system's structure | Who can create spaces, rules and roles; tailoring by users |
| 3 | Goals of the system | What the company optimises: time spent, or tasks completed |
| 2 | The mindset the system arises from | "Attention is the product" against "the person's goal is the product" |
| 1 | The power to transcend paradigms | Holding models loosely enough to change them |

- **Most design work happens at 12 to 6.** Information flows (6) are the strongest lever a designer usually holds directly: making a cost visible to the person who causes it changes behaviour without a rule.
- **Name the goal (3) before tuning parameters (12).** A redesign that serves the person while the company target stays "time spent" will be tuned back.

## 6. Recurring traps

Named structures from Senge (1990) and Kim (1992, Pegasus). Recognising one tells you where the usual fix fails.

| Trap | Structure | In products | The lever |
| --- | --- | --- | --- |
| Fixes that fail | A quick fix eases the symptom; its side effect worsens the problem later | Discount codes lift sign-ups and train people to wait for discounts | Name the side effect before shipping; fix the cause |
| Shifting the burden | A symptomatic fix takes attention away from the fundamental one, which withers | Support absorbs a confusing flow, so the flow is never fixed | Fund the fundamental fix; track the symptomatic one as a cost |
| Drifting goals (Senge: eroding goals) | Under pressure the standard is lowered instead of performance raised | "Response within a day" becomes three days, quietly | Fix standards to outside references ([service.md](service.md) section 6) |
| Limits to success (Senge: limits to growth) | Growth meets a constraint that slows it | A community grows past the size its norms can hold | Find the limit early; design for the next scale |
| Success to the successful | Whoever is ahead gets more resources, so stays ahead | Ranking, recommendation and marketplace placement | Exploration, caps, fresh-start slots |
| Tragedy of the commons | Each person's sensible use exhausts a shared resource | Shared attention in team chat; @everyone; shared calendars ([principles/relating.md](../principles/relating.md#tragedy-of-the-commons-and-social-traps)) | Make the cost visible to the user of the commons; group-set rules |
| Escalation | Each side answers the other's move with a bigger one | Feature races; notification volume competing with other apps | Change the measure each side compares |
| Growth and underinvestment | Capacity investment is withheld and standards are lowered to justify it | Design-system or moderation teams starved as usage grows | Invest ahead of the limit; hold the standard |

## 7. Unintended consequences

| Pattern | What it says | Grade | Design question |
| --- | --- | --- | --- |
| Unanticipated consequences (Merton 1936) | Action has effects nobody intended, from ignorance, error, short-term interest and values that blind | C | Who else is affected, later, and by what we did not intend? |
| Goodhart's law | A measure made a target stops measuring ([principles/building.md](../principles/building.md#goodharts-law)) | B | What will people and teams do to hit this number? |
| Jevons pattern (Jevons 1865, *The Coal Question*) | Efficiency gains can raise total use | B for energy; C as applied to software | If this becomes cheaper, how much more of it will happen? |
| [Collingridge dilemma](../principles/operating.md#collingridge-dilemma) (Collingridge 1980) | Early on, effects are hard to foresee; once they are clear, the technology is entrenched and hard to change | C | What can we still change cheaply, and what are we locking in? |
| Perverse incentives | Rewarding a proxy produces the proxy, not the goal | B, many documented cases | Who gains from gaming this? |

**On the cobra story.** The tale of a colonial bounty on cobras that led people to breed cobras is usually told as fact; no documentary source has been found for it (grade D as history). A documented case of the same pattern is the 1902 Hanoi rat bounty paid per tail, after which rats without tails and rat farms were found (Vann 2019, *The Great Hanoi Rat Hunt*). Cite that one.

## 8. Design choices at scale

A choice that is small for one person is a policy for a million.

| Choice | First-order effect | Second-order effect at scale | Do |
| --- | --- | --- | --- |
| A notification | One person learns one thing | Interruptions add up across apps; batching three times a day left people feeling more attentive and in control than notifications as usual, hourly batching helped little, and none at all raised anxiety (Fitz et al. 2019, *Computers in Human Behavior* 101; n = 237, grade B) | Default to digests for non-urgent items; deliver at breakpoints ([principles/attending-remembering.md](../principles/attending-remembering.md#interruption-and-resumption)) |
| A default | Saves one decision | Most people keep it, so it decides the outcome for the majority ([default effect](../principles/deciding.md#default-effect), grade A) | Set the default to what people would choose on reflection; write down who chose it and why |
| An incentive (points, rewards, rankings) | Motivates the target behaviour | Gaming, crowding out of intrinsic motivation ([principles/wanting.md](../principles/wanting.md#overjustification-effect)), effort moved to whatever is counted | Reward the outcome the person wants, not the activity the company counts |
| A metric on a dashboard | Gives the team a number | The team optimises it, including in ways that hurt people | Pair it with a counter-metric and direct observation |
| A share or invite feature | Spreads the product | Messages to people who did not ask; contacts uploaded without consent | Sender-written invites only; no contact upload by default ([responsibility/privacy-security.md](../responsibility/privacy-security.md)) |
| A broadcast feature (@all, announcements) | Reaches everyone at once | Shared attention spent by one sender | Show the sender how many people it reaches; confirm in large groups ([collaboration.md](collaboration.md) section 7) |
| Free or cheap generation (AI drafts, templates) | Saves the maker time | More content for others to read and check (Jevons pattern) | Design for review cost: summaries, provenance marks, rate limits |

## 9. Running a system review

For a feature with reach (a new notification type, a ranking change, an incentive, a default). One to two hours with design, product, engineering, research and someone from support or operations.

1. **Bound it.** Name the feature, the population and the time horizon (a quarter and two years).
2. **Map the actors,** including indirect stakeholders: people who never use the product but are affected by it (recipients of invites, neighbours of a delivery robot, the moderators).
3. **Name the stocks and the delays** (section 2).
4. **Draw the CLD** with the loops this feature creates or strengthens (section 4).
5. **Scan for consequences:** intended and unintended, positive ones to strengthen and negative ones to mitigate (Doteveryone's consequence scanning, 2019). Sort each into act on, influence or monitor, as the UK Government Digital Service runs it (GDS blog 2023).
6. **Pick levers** at the strongest level the team controls (section 5) and write the counter-metric for each.
7. **Record** the map, the decisions and what will be monitored, with an owner and a review date after launch.

## 10. Checklist: effects beyond the screen

Ask these of any design that will reach many people or run for a long time.

| Area | Question |
| --- | --- |
| Others | Who is affected who never chose to use this? |
| Load | If everyone uses this as designed, what is the total load on readers, staff, moderators, servers? |
| Loops | Which reinforcing loop does this strengthen, and what balances it? |
| Delay | How long until harm would show in our data, and what would we see first? |
| Incentive | What does this reward, and who could game it? |
| Default | Who does the default serve, and could a person defend it if asked? |
| Metric | Which number will this be judged by, and what is its counter-metric? |
| Exit | Can people leave, delete, mute or opt out, and what happens to their data? |
| Lock-in | What will be hard to change in a year (Collingridge)? |
| Commons | Does this spend a shared resource (attention, space, trust) without the spender bearing the cost? |
| Failure | When this fails at scale, who finds out first and who carries the cost? |

**Sources.** Forrester, *Industrial Dynamics* (1961); Meadows, the essay listing twelve places to intervene in a system (Sustainability Institute, 1999) and *Thinking in Systems* (2008); Sterman, *Management Science* 35 (1989) and *Business Dynamics* (2000); Senge, *The Fifth Discipline* (1990); Kim, *Systems Archetypes I* (Pegasus, 1992); Merton, *American Sociological Review* 1 (1936); Jevons, *The Coal Question* (1865); Collingridge, *The Social Control of Technology* (1980); Salganik, Dodds and Watts, *Science* 311 (2006); Fitz et al., *Computers in Human Behavior* 101 (2019); Vann, *The Great Hanoi Rat Hunt* (2019); Doteveryone, *Consequence Scanning* (2019); Mwema and Arpalikli, GDS Design in Government blog (2023).

## 11. Checks

- [ ] The problem is written as a behaviour over time, with the graph or numbers that show it.
- [ ] The stocks and their inflows and outflows are named, and at least one stock is measured, not only a rate.
- [ ] Every loop in the causal loop diagram is labelled R or B and named; every link is marked as data, research or assumption.
- [ ] Delays are marked, and the plan counts changes already in the pipeline.
- [ ] Indirect stakeholders are listed.
- [ ] Each chosen intervention is tagged with its level from section 5, and the system's goal (level 3) is stated.
- [ ] Every target metric has a counter-metric and a named owner.
- [ ] Notification, default and incentive changes state their effect at full scale, not only per person.
- [ ] Consequences are sorted into act on, influence and monitor, with a post-launch review date.
- [ ] No claim in the review rests on the cobra story or another undocumented anecdote.
