# Leadership: running a design organisation

*A working manual for leading design: how to structure the team, run reviews, set quality gates, govern a system, operate intake and capacity, hire and level people, measure impact honestly and hold one chain of accountability from brief to launch.*

[studio.md](studio.md) holds the working habits of high-finish teams and [foundations/mindset.md](foundations/mindset.md) the individual designer's standards; [critique.md](critique.md) and [rubrics.md](rubrics.md) say how to judge work, [systems.md](systems.md) sections 12 and 13 how a design system takes contributions and measures adoption, and [media/brand-guidelines.md](media/brand-guidelines.md) section 12 how a brand is governed. This file is the layer above: the organisation, rituals and decisions that make those practices happen every week. Briefs and sign-off are in [briefs-handoff.md](briefs-handoff.md); the statistics for measuring outcomes are in [quantitative-ux.md](quantitative-ux.md). Not covered: employment law, compensation bands and agency finance.

## Contents

1. Team structures
2. The accountability chain from brief to launch
3. Crits and design reviews that work
4. Quality gates and definitions of done
5. Design system governance and contribution
6. DesignOps: intake, capacity and tooling
7. Hiring
8. Levelling and competency matrices
9. Leading the people
10. Measuring design's impact: the evidence, graded
11. Working with engineering and product
12. Checks

## 1. Team structures

Merholz and Skinner (*Org Design for Design Orgs*, 2016) describe two traditional models and a hybrid they recommend.

| Model | How it works | Fits | Fails when |
| --- | --- | --- | --- |
| **Centralised** (internal agency) | One design team; designers are assigned to projects as requests arrive | Small companies, brand and marketing work, a team under about eight people (estimate) | Designers join after requirements are fixed, so they decorate decisions they never shaped |
| **Embedded** (decentralised) | Designers sit in product teams and report to product or engineering managers | Fast product teams with strong design-literate managers | Craft drifts, nobody owns consistency, designers are judged by people who cannot judge design, and isolation drives attrition |
| **Centralised partnership** (often called hub and spoke) | Designers work long-term in product areas but all report through one design leader | Most organisations above two or three product teams | The hub becomes a review bottleneck, or the leader has no seat where product priorities are set |

- **Default to the centralised partnership** once there is more than one product team: designers keep context from a stable area, and a design leader owns hiring, levelling, quality and consistency across areas. "Hub and spoke" is the common practitioner name for the same arrangement (convention).
- **Assign people to areas for at least two or three quarters** (estimate). Context about people, data and history is most of a designer's value; rotating faster resets it.
- **Put the design leader where priorities are set.** A head of design who hears the roadmap after it is fixed runs a service bureau whatever the chart says.
- **Keep specialists central and shared** (research, content, motion, accessibility, the design-system team) until each area has enough work for one full-time; a part-time specialist in every team is no specialist (convention).
- **Brand and product design under one leader** where the brand lives in the product; split them and the marketing site and the product drift into two brands (convention).

## 2. The accountability chain from brief to launch

Every piece of work has one owner per decision. Shared ownership is no ownership ([studio.md](studio.md) section 2). Use DACI (Driver, Approver, Contributors, Informed: Atlassian Team Playbook) per phase, as [media/brand-guidelines.md](media/brand-guidelines.md) section 12 does for a brand.

| Phase | Driver | Approver | Artefact | Gate (section 4) |
| --- | --- | --- | --- | --- |
| Brief | Product manager or client lead | Sponsor who funds the work | One-page brief ([briefs-handoff.md](briefs-handoff.md) section 1) | Brief signed; measure and out-of-scope written |
| Discovery | Designer or researcher | Design lead | Findings with evidence ([research.md](research.md)) | Problem restated and agreed |
| Directions | Designer | Design lead with product lead | Three directions that differ in kind | One chosen, with reasons recorded |
| Development | Designer | Design lead | Specified design, all states, tested with people | Design review passed |
| Build | Engineer | Engineering lead | Running build | Design QA passed against the file |
| Launch | Product manager | Sponsor | Release, metrics live | Definition of done met; outcome review date set |
| Outcome review | Product manager | Sponsor | Metric readout ([quantitative-ux.md](quantitative-ux.md) section 13) | Decision: keep, iterate or remove |

- **The approver is one named person.** A committee approves nothing; it accumulates conditions.
- **Write each decision and its reason in a decision log** (date, decision, options rejected, who decided, what would reopen it). Six months later the log stops the same argument being held again (convention).
- **Book the outcome review at launch.** Without a date, nobody checks whether the work did what the brief said, and the team learns nothing.

## 3. Crits and design reviews that work

Three rituals with three purposes. Mixing them makes people defend work that should still be changing ([media/brand-guidelines.md](media/brand-guidelines.md) section 12).

| Ritual | Purpose | Who | Output |
| --- | --- | --- | --- |
| **Crit** | Improve work in progress | Peers, a facilitator, the presenter | Notes the presenter may use or ignore |
| **Design review** | Decide whether work passes a gate | Design lead (approver), product and engineering leads | Pass, pass with named fixes, or fail with reasons |
| **Design QA** | Check the build matches the specified design | Designer and engineer | A defect list with severity ([figma.md](figma.md) section 14) |

**A crit, 30 to 45 minutes per piece (convention):**

1. **Presenter frames (3 min):** the goal, the audience, the constraint, the stage, and the kind of feedback wanted ("is the hierarchy right", not "thoughts?").
2. **Silent look (2 to 5 min):** everyone studies the work and writes notes before anyone speaks, so the first opinion does not anchor the rest.
3. **Clarifying questions only (5 min).**
4. **Feedback against the goal (15 to 20 min):** "this does or does not achieve X because Y", not "I like" ([critique.md](critique.md) section 2; [rubrics.md](rubrics.md) section 14).
5. **Presenter summarises** what they heard and what they will try next. The facilitator closes on time.

- **The presenter owns the work after the crit.** A crit that turns into instructions is a review in disguise.
- **Seniors speak last** so juniors are not anchored by status (convention).
- **Run reviews against the gate's written checklist,** not against taste discovered in the room. A reviewer who wants a new criterion adds it to the checklist for next time.
- **Time-box review decisions.** If the approver cannot decide in the meeting, they state what evidence would decide and by when.

## 4. Quality gates and definitions of done

A gate is a short list of checks that must pass before work moves on. A fault found one phase later costs a phase of rework ([workflows.md](workflows.md) section 1).

**Definition of done for a product feature (adapt per medium; [rubrics.md](rubrics.md) holds the per-medium criteria):**

- [ ] Every state is specified and built: default, hover, focus, pressed, disabled, loading, empty, error, success.
- [ ] Real content at its longest and shortest, in every supported language.
- [ ] WCAG 2.2 AA checks pass by measurement, and a keyboard and screen-reader pass was done ([accessibility.md](accessibility.md)).
- [ ] Only system tokens and components, or a recorded exception with an end date.
- [ ] Design QA passed at agreed tolerances; reduced-motion and dark mode checked.
- [ ] Tested with people where people use it, with counts reported ("4 of 5").
- [ ] Analytics events in the tracking plan fire as specified ([quantitative-ux.md](quantitative-ux.md) section 11).
- [ ] Copy reviewed by the content owner; legal or compliance sign-off where the content needs it.
- [ ] What was not verified is written down.

- **Gate by risk, not habit.** Templated work self-checks; new patterns go to review; changes to the system or the brand go to its owner ([media/brand-guidelines.md](media/brand-guidelines.md) section 12).
- **Keep a design debt register:** each known shortfall, where it is, its severity ([review.md](review.md) section 4), and who decided to ship with it. Review it each quarter and fund the top items as work, not as goodwill.
- **A gate that never fails is not a gate.** Count fails per gate per quarter; a gate with none is either redundant or not being applied.

## 5. Design system governance and contribution

[systems.md](systems.md) section 12 sets out the centralised, federated and hybrid models and the contribution path. The leadership decisions around them:

- **Fund a central team.** Curtis described solitary, centralised and federated team models (EightShapes, 2015) and later argued that systems that work always have a central team and also seek participation from the wider community ("The fallacy of federated design systems"). A purely federated system has no one whose job is to say no.
- **Grade contributions by size,** each with its own path and response time (convention):

| Contribution | Example | Path | Decision by |
| --- | --- | --- | --- |
| Fix | Wrong token, broken focus ring | Pull request with a screenshot | System engineer |
| Enhancement | New variant or property | Proposal with two real uses | System team weekly triage |
| New component | A pattern used by three teams | Proposal, design review, accessibility review, docs | System lead with a council |
| Foundation change | Colour, type scale, spacing | Written proposal with migration plan | Design leader |

- **Publish response times and keep them.** A contributor who waits weeks for a reply stops contributing ([systems.md](systems.md) section 12).
- **Treat detachment as data.** When teams detach or fork components, ask why before enforcing; repeated forks show a missing variant or a wrong default ([systems.md](systems.md) section 13).
- **Pace layers:** foundations change slowly and with notice, components at a medium pace, product screens fast (Brand 1999, pace layering; the building version, shearing layers, is in his 1994 book). Version and deprecation rules follow from that.

## 6. DesignOps: intake, capacity and tooling

DesignOps is the orchestration and optimisation of people, processes and craft to amplify design's value and impact at scale (Kaplan, NN/g 2019). Her framework has three areas: how we work together (organise, collaborate, humanise), how we get our work done (standardise, harmonise, prioritise) and how our work creates impact (measure, socialise, enable). Start with a listening tour and fix the largest pain first, not all nine at once (Kaplan 2019).

**Intake.** One front door for requests, with a short form, so work is visible and can be prioritised:

```markdown
Request: <one sentence: what is needed>
Problem and who has it: <evidence: data, tickets, quotes>
Decision it supports or outcome sought: <metric or decision>
Deadline and why: <date and the event that sets it>
Size guess: <small (days) / medium (weeks) / large (a quarter)>
Requester and approver: <names>
```

- **Triage weekly** against stated priorities; reply to every request with accept, schedule or decline with a reason.
- **Plan capacity below 100%.** Hold about 20 to 30% of each designer's time for reviews, crits, system work, research support and the unplanned (estimate; calibrate from your own time data). A plan at 100% turns every surprise into a slip.
- **Count the ratio that matters to you** (designers per product team, researchers per designer) and track it over time; published ratios vary too much by company to be targets (convention).
- **Tooling:** one design tool, one prototyping route, one research repository, one asset library, each with an owner, a licence count and a renewal date. Audit seats each quarter; unused seats are the cheapest saving in the budget (convention).
- **Onboarding:** a written first-week plan, access to every tool on day one, a buddy, and a small shipped piece of work in the first month (convention).
- **Research operations** (recruitment panels, consent, incentives, storage) sit with DesignOps when there is no research team ([research.md](research.md) section 14 for ethics).

## 7. Hiring

- **Write the role from the work,** not from a list of tools: what this person will own in their first six months, the level (section 8) and the competencies that matter most.
- **Same stages and scoring guide for every candidate:** portfolio screen, a conversation on one case study in depth, a collaboration or critique exercise, and a values conversation. Score each competency on the guide independently before the panel discusses, so the first voice does not decide (convention).
- **Probe one case study deeply:** what was the brief, what did you do (not the team), what did you reject and why, what happened after launch, what would you change. The answers expose ownership and judgement that polished pages hide ([media/documents.md](media/documents.md) section 6 lists what reviewers look for in case studies).
- **Do not ask for unpaid work on your real problems.** If an exercise is needed, keep it to a few hours, make it fictional or pay for it, and say how it will be scored (convention, and a matter of fairness: unpaid exercises filter out people with less spare time).
- **Hire for range in the team,** not copies of the current members: a team of identical backgrounds converges on identical ideas ([foundations/creativity.md](foundations/creativity.md)).
- **Close with a written offer of level and scope,** using the same matrix that will judge promotion.

## 8. Levelling and competency matrices

Most published frameworks share one structure: **levels** as rows, **competencies** as columns, and in each cell a description of observable behaviour and scope of impact; plus a **scale of proficiency** per competency, and often a **dual track** so senior individual contributors need not become managers to progress (convention).

**Published examples:**

- **UK Government Digital and Data Capability Framework, interaction designer** (as of 28 August 2026): six role levels (associate, junior, interaction designer, senior, lead, head of interaction design), seven skills (design communication, designing for everyone, designing strategically, designing together, evidence-based design, iterative design, leading design), each skill rated on four levels: awareness, working, practitioner, expert. Graphic, content and service designer roles follow the same pattern.
- **GitLab handbook, Product Designer job family** (public): Product Designer, Senior, Staff and Principal, with grades and responsibilities per level, and a separate Product Design Management family for managers.

**A matrix skeleton to fill in:**

| Competency | Designer | Senior | Lead or staff | Principal or head |
| --- | --- | --- | --- | --- |
| Craft | Executes specified work to the system's standard | Sets the standard within an area | Raises the standard across areas | Defines the standard for the organisation |
| Problem framing | Works within a given brief | Reframes a brief with evidence | Shapes the roadmap of an area | Shapes product strategy |
| Evidence | Runs a planned study with support | Plans and runs studies alone | Sets research priorities for an area | Builds the evidence practice |
| Collaboration | Works well within a team | Leads a design effort across disciplines | Aligns several teams | Aligns leadership |
| Leadership | Gives useful crit | Mentors one or two people | Grows designers; runs rituals | Builds the organisation |
| Scope | A feature | A product area | Several areas or a platform | The company |

- **Promote on evidence already shown at the next level** over a sustained period, with examples in a written packet; promotion is recognition, not a reward for tenure (convention).
- **Calibrate across managers** each cycle: the same packet should get the same level whoever manages the person.
- **Keep the matrix short enough to use in a one-to-one** (five to seven competencies is common in published examples; estimate). A forty-row matrix is read once and filed.

## 9. Leading the people

- **Make progress visible.** In Amabile and Kramer's diary study (*The Progress Principle*, 2011: nearly 12,000 daily entries from 238 people in seven companies), making progress in meaningful work was the most prominent event on people's best days (grade B: a large diary study, correlational). Remove blockers first; celebrate shipped work, not hours.
- **Weekly one-to-ones** owned by the report's agenda: blockers, feedback both ways, growth against the matrix. Cancelling them repeatedly tells the person where they rank (convention).
- **Protect long blocks of making time:** cluster meetings, keep crit and review on fixed days (convention).
- **Give feedback on the work and its effect,** specific and soon: what happened, what it caused, what to try ([critique.md](critique.md) section 2).
- **Hold the line on ethics.** A leader who ships a deceptive pattern because a metric asked for it teaches the team that the rules are optional ([responsibility/ethics.md](responsibility/ethics.md); [engagement.md](engagement.md)).

## 10. Measuring design's impact: the evidence, graded

Leaders quote business-value studies to win budget. Know what they show.

| Study | What it measured | Headline | Grade and limits |
| --- | --- | --- | --- |
| **McKinsey, *The Business Value of Design* (2018)** | 300 listed companies over five years; a McKinsey Design Index of twelve actions in four themes; over two million financial data points and 30 interviews (as reported by Dezeen) | Top-quartile scorers outperformed industry peers by 32 percentage points in revenue growth and 56 in total returns to shareholders over 2013–18 | **B for association, D for cause.** Correlational; the index is McKinsey's own construction and scoring; revenue and design practice may share causes (good management, money to spend). Critics (Mauro & Thurman, blog) note it cannot show design caused the returns |
| **DMI Design Value Index (2013–15 editions)** | A hand-picked portfolio of 16 US listed "design-led" companies against the S&P 500 over ten years | 211% above the S&P 500 (2015 edition) | **D.** Companies chosen in hindsight by criteria that favour winners; one holding dominates: excluding Apple, the margin was about 58% (Inc., on an earlier edition, reported) |
| **Forrester TEI of IBM's design thinking practice (2018)** | A composite of four IBM clients, commissioned by IBM | 301% ROI over three years | **C.** Vendor-commissioned, composite organisation, small sample; useful as a model of how to count costs and benefits, not as a prediction |
| **InVision, *The New Design Frontier* (2019)** | Survey of about 2,200 companies sorted into five maturity levels | More mature companies reported more business benefit | **C.** Self-reported, by a design-tool vendor; maturity and benefit both rated by the same respondents |
| **NN/g UX maturity model (2021)** | A six-stage model (absent, limited, emergent, structured, integrated, user-driven) across strategy, culture, process and outcomes | Not an outcome study | A diagnostic vocabulary, not evidence of value |

**What to do instead of quoting these:**

- **Measure your own outcomes** at the product level: task success, time to first success, support contacts, conversion with an A/B test, retention of a cohort ([quantitative-ux.md](quantitative-ux.md)). One controlled result from your own product persuades more than any index.
- **Count cost avoided:** defects caught before build, support tickets removed by a fix, rework saved by a system component, each with its source.
- **Quote the studies as context, with their limits,** if at all: "an association across 300 companies (McKinsey 2018)", never "design returns 32%".
- **Report design health** beside outcomes: system adoption and exception counts ([systems.md](systems.md) section 13), accessibility defects after release, gate fail rates (section 4).

## 11. Working with engineering and product

- **Run a triad** (product, design, engineering leads) per area that owns the brief, the trade-offs and the outcome together; each discipline brings its own constraint early rather than vetoing late (convention).
- **Protect conceptual integrity.** Brooks (*The Mythical Man-Month*, 1975) argued a system should reflect one coherent set of design ideas, which is why one design lead per area holds the model of the whole. Brooks's law in the same book: adding people to a late software project makes it later. Cut scope rather than add designers late.
- **Trade on the triangle explicitly:** scope, time and quality (or cost). When the date is fixed, name what leaves scope; never let accessibility or states be the silent cut.
- **Pair designers and engineers on the hard interactions** (motion, gestures, performance) and prototype in code ([studio.md](studio.md) section 2, habit 5).
- **Agree a definition of ready** for build: states specified, content real, tokens named, accessibility annotated, open questions listed ([briefs-handoff.md](briefs-handoff.md) section 7).
- **Disagree in writing with evidence,** then commit to the decision once the approver makes it; reopen only when the evidence the log named arrives.

**Sources.** Merholz & Skinner, *Org Design for Design Orgs* (O'Reilly 2016, via publisher pages and summaries); Atlassian Team Playbook (DACI); Curtis, EightShapes, "Team models for scaling a design system" (2015) and "The fallacy of federated design systems"; Brand, *How Buildings Learn* (1994) and *The Clock of the Long Now* (1999); Kaplan, "DesignOps 101", NN/g (2019, read December 2026); UK Government Digital and Data Capability Framework, interaction designer (updated 28 August 2026); GitLab handbook job families (read December 2026); Amabile & Kramer, *The Progress Principle* (2011); Brooks, *The Mythical Man-Month* (1975); McKinsey, *The Business Value of Design* (2018, via exhibits and Dezeen's report; the original page did not load); Mauro & Thurman (blog critique); DMI Design Value Index (Fortune, Fast Company, Inc. reports); Forrester TEI for IBM (2018, IBM abridged version); InVision, *The New Design Frontier* (2019, secondary reports); Pernice, Gibbons, Moran & Whitenton, NN/g UX maturity model (2021).

## 12. Checks

- [ ] The org chart shows one design leader to whom every designer reports, or the reason for another model is written down.
- [ ] Every active project has a named driver and a single named approver per phase.
- [ ] A decision log exists and its latest entry is less than a month old.
- [ ] Crits and reviews are separate meetings, and reviews use a written checklist.
- [ ] A written definition of done exists and includes accessibility, states, real content and what was not verified.
- [ ] Each gate's fail count for the last quarter is known.
- [ ] A design debt register lists items with severity and an owner, reviewed this quarter.
- [ ] The design system has a funded central team and published response times for each contribution size.
- [ ] All design requests enter through one intake, and each got an accept, schedule or decline.
- [ ] Capacity plans leave at least a fifth of time unallocated.
- [ ] Every candidate for a role met the same stages and was scored on the same guide before discussion.
- [ ] The competency matrix has five to seven competencies and is used in one-to-ones and promotions.
- [ ] Any quoted business-value study is cited with its grade and limits, beside the team's own outcome measures.
- [ ] Every launch has a booked outcome review.
