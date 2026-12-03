# Designing: theory and method

*Twenty-eight principles about how design problems behave and how designers reason, choose a process and go wrong on projects, each graded and written as a rule a designer or an agent can apply.*

This volume is the theory under the practice files: running sketching, prototype fidelity and tests of alternatives is in [../methods.md](../methods.md), ideation and escaping the first idea in [../foundations/creativity.md](../foundations/creativity.md), the working stance in [../foundations/mindset.md](../foundations/mindset.md), and the phase spine for each kind of job in [../workflows.md](../workflows.md). Iteration and prototyping, Goodhart's law, Chesterton's fence, Gall's law and bikeshedding are in [building.md](building.md); satisficing, sunk cost, the planning fallacy and confirmation bias as cognitive effects are in [deciding.md](deciding.md). Individual creativity effects, critical and speculative design, futures methods, and research-sampling biases other than survivorship (selection, response, observer effects) are not covered here.

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim or framework from practice · **D** folklore or disproved. Most design theory is grade C: frameworks drawn from case studies, protocol studies of a few designers and argument. They earn their place by the decision they force, not by a measured effect; the few A and B entries are the ones to cite as findings.

## Contents

1. What design problems are like
2. How designers reason
3. Process models and their status
4. Diagnosing and deciding on projects
5. Checks

## 1. What design problems are like

### Wicked problems

**In one line.** Most design problems have no definitive formulation, no stopping rule and no right or wrong answer, only better or worse, and every attempted solution changes the problem, so framing is part of the work.
**Origin.** Rittel & Webber 1973, "Dilemmas in a general theory of planning", *Policy Sciences* 4, 155–169, which lists ten properties; carried into design by Buchanan 1992, "Wicked problems in design thinking", *Design Issues* 8(2).
**Evidence.** C. An argument from planning practice, not a test; widely accepted as a description of social and product problems.
**Use it to.** Stop asking whether the problem is solved and ask whether the situation is better on named criteria. Write the brief's framing as a decision that can be revised, ship in reversible steps because each release is a one-shot experience for the people who meet it, and record what each release changed so the next framing starts from it.
**Misuse.** Calling a tame problem wicked to avoid committing (a broken validation rule has a right answer); using wickedness as a reason not to measure.
**See.** [Co-evolution of problem and solution](#co-evolution-of-problem-and-solution) · [Task–artefact cycle](#taskartefact-cycle) · [Collingridge dilemma](operating.md#collingridge-dilemma)

### Design as devising preferred situations

**In one line.** Design is any course of action meant to turn an existing situation into a preferred one, and under real limits of time and knowledge it seeks a solution that is good enough (satisfices) rather than the best.
**Origin.** Simon 1969, *The Sciences of the Artificial* (MIT Press), the chapter on the science of design; satisficing from Simon 1956, *Psychological Review* 63.
**Evidence.** C. A definition and a stance. Satisficing as a description of how people search is graded separately in [Satisficing](deciding.md#satisficing).
**Use it to.** Write the existing and preferred situations as observable states before drawing any form ("Today a refund takes three emails; preferred: one screen, under two minutes"), and set the good-enough bar in advance so the team knows when to stop exploring and start finishing.
**Misuse.** Reading "satisfice" as permission to ship the first idea; a definition stretched so wide that it excludes nothing and sets no criterion.
**See.** [Wicked problems](#wicked-problems) · [Premature optimisation](#premature-optimisation) · [Nirvana fallacy](#nirvana-fallacy)

### Fit and misfit

**In one line.** Good form is the absence of misfits between a form and its context, and the practical route to it is to list the misfits, not to define "good".
**Origin.** Alexander 1964, *Notes on the Synthesis of Form* (Harvard University Press).
**Evidence.** C. An argument with a formal decomposition method that Alexander later set aside; the misfit idea outlived the method.
**Use it to.** Run a review as a misfit hunt: list each force the context exerts (one-handed use on a bus, a screen reader, a slow connection, a translated label far longer than the English) and check the form against each; group the forces that interact and resolve each group together.
**Misuse.** Hunting only the misfits the team can imagine, without observing the setting; treating the misfit list as the design.
**See.** [Pattern languages](#pattern-languages) · [Chesterton's fence](building.md#chestertons-fence) · [../critique.md](../critique.md)

### Four orders of design

**In one line.** Design works at four orders, symbols, things, actions and thoughts (the ideas that organise systems and environments), and each later order contains the earlier ones.
**Origin.** Buchanan 2001, "Design research and the new learning", *Design Issues* 17(4), 3–23, which maps the orders to graphic, industrial, interaction and environmental design.
**Evidence.** C. A conceptual map.
**Use it to.** Name the order a brief really sits at before choosing deliverables. A request for "a new icon" whose cause is a confusing workflow is an action-order problem; the same complaint across many screens is usually a systems-order one. Scope and staff the work at that order.
**Misuse.** Reading the map as a status ladder in which symbols and things are lesser work.
**See.** [Task–artefact cycle](#taskartefact-cycle) · [Distributed cognition](interacting.md#distributed-cognition) · [../workflows.md](../workflows.md)

### Task–artefact cycle

**In one line.** Every artefact changes the task it was made to support, which creates new needs and so the requirements for the next artefact.
**Origin.** Carroll & Rosson 1992, "Getting around the task-artifact cycle: how to make claims and design by scenario", *ACM Transactions on Information Systems* 10(2), 181–212.
**Evidence.** C. A framework from HCI design cases. The paper's response, scenarios with "claims" that record the psychological reason for each feature, is a method rather than a tested effect.
**Use it to.** Plan research after launch, not only before it: watch how work changes once the tool exists (new workarounds, volumes and roles). Write each feature's claim ("an inline preview lets people check output without leaving the editor; cost: slower load"), so the next cycle tests the claim instead of someone's memory of it.
**Misuse.** Treating launch as the end of research; dismissing requests that follow launch as scope creep when they are the cycle at work.
**See.** [Design rationale (QOC)](#design-rationale-qoc) · [Wicked problems](#wicked-problems) · [Desire lines](acting.md#desire-lines)

## 2. How designers reason

### Reflection-in-action

**In one line.** Designers think by making: each move on the material talks back, and the designer reframes the problem from what it shows.
**Origin.** Schön 1983, *The Reflective Practitioner* (Basic Books), from studies of practice including an architecture studio, where design is described as "a reflective conversation with the situation".
**Evidence.** C. Built on case analysis of practitioners; later protocol studies of designers agree with it but do not test it as a hypothesis.
**Use it to.** Make something early and look at it: a sketch, a rendered screen, a proof printed at size. An agent renders and inspects its output (a screenshot, a print preview) after each significant change instead of reasoning from the code alone, and lets what it sees change the plan.
**Misuse.** Making without stated criteria, so the talk-back is never judged; reflecting only at the end, when the material can no longer change.
**See.** [Epistemic versus pragmatic action](interacting.md#epistemic-versus-pragmatic-action) · [Progressive evaluation](interacting.md#progressive-evaluation) · [Iteration and prototyping](building.md#iteration-and-prototyping)

### Co-evolution of problem and solution

**In one line.** Problem and solution develop together: a partial solution reveals what the problem is, and the reframed problem calls for a new solution.
**Origin.** Proposed as a model by Maher & Poon 1996; observed by Dorst & Cross 2001, "Creativity in the design process: co-evolution of problem–solution", *Design Studies* 22(5), 425–437.
**Evidence.** B. Protocol studies of nine experienced industrial designers, whose creative steps came as a bridge formed between a problem frame and a solution idea. Small sample, one task.
**Use it to.** Plan for the brief to change: hold a reframing checkpoint after the first round of directions, record what each direction taught about the problem, and update the brief in writing so the client agrees to the new problem before judging the new solution.
**Misuse.** Treating every reframing as a failure of the original brief; reframing silently, so the client judges a new solution against the old problem.
**See.** [Abductive reasoning and frame creation](#abductive-reasoning-and-frame-creation) · [Wicked problems](#wicked-problems) · [../methods.md](../methods.md) section 3

### Abductive reasoning and frame creation

**In one line.** Design reasons from a desired value to both a thing and the way it will work, which no deduction supplies, so experienced designers propose a frame ("if we treat it as X, then Y follows") and test it.
**Origin.** Peirce named abduction as the inference that proposes a hypothesis; Dorst 2011, "The core of 'design thinking' and its application", *Design Studies* 32(6), 521–532, set out the pattern of what plus how leading to value; Dorst 2015, *Frame Innovation* (MIT Press).
**Evidence.** C. A logical analysis supported by observation of practice.
**Use it to.** When the obvious solution space is stuck, write three or more frames as sentences ("treat the waiting room as a café", "treat the error as a conversation") and develop the one that makes several constraints easier at once. Keep frames explicit so the team can switch between them.
**Misuse.** Frames as slogans that change no decision; one frame defended past the evidence.
**See.** [Co-evolution of problem and solution](#co-evolution-of-problem-and-solution) · [Reflection-in-action](#reflection-in-action) · [../originality.md](../originality.md) section 2

### Parallel prototyping

**In one line.** Developing several alternatives before getting feedback leads to better and more varied results than refining one design in sequence.
**Origin.** Dow, Glassco, Kass, Schwarz, Schwartz & Klemmer 2010, "Parallel prototyping leads to better design results, more divergence, and increased self-efficacy", *ACM TOCHI* 17(4).
**Evidence.** B. 33 participants designed web banner ads; the parallel group's ads drew more clicks per impression in a live campaign of about a million impressions, were rated higher by experts and were more diverse. One task, one study.
**Use it to.** Require at least three directions that differ in kind before the first review, and review them together. An agent generates the alternatives in one pass and compares them before refining any.
**Misuse.** Three variants that differ only in colour; producing alternatives and then reviewing only the favourite.
**See.** [Getting the right design and the design right](#getting-the-right-design-and-the-design-right) · [Design fixation](creating.md#design-fixation) · [Iteration and prototyping](building.md#iteration-and-prototyping) · [../workflows.md](../workflows.md)

### Getting the right design and the design right

**In one line.** People shown one design rate it higher and criticise it less than when the same design appears among alternatives, so choose a direction by comparison before polishing it.
**Origin.** Tohidi, Buxton, Baecker & Sellen 2006, "Getting the right design and the design right: testing many is better than one", CHI 2006; Buxton 2007, *Sketching User Experiences*.
**Evidence.** B. One laboratory study; participants offered few redesign ideas in either condition, so testing found problems more than solutions.
**Use it to.** Test directions side by side in early research, and keep single-design usability tests for refining the chosen direction.
**Misuse.** Reading praise for a lone prototype as validation; asking participants to design the fix.
**See.** [Parallel prototyping](#parallel-prototyping) · [Performance versus preference](building.md#performance-versus-preference) · [../methods.md](../methods.md) section 4

### What prototypes prototype

**In one line.** A prototype tests a product's role in someone's life, its look and feel, or its implementation, and should be built for the one question it exists to answer.
**Origin.** Houde & Hill 1997, "What do prototypes prototype?", in Helander, Landauer & Prabhu (eds), *Handbook of Human-Computer Interaction*, 2nd edition; integration prototypes combine all three.
**Evidence.** C. A classification from practice, not a measured effect.
**Use it to.** State the question, then choose the cheapest prototype that answers it: a storyboard or a Wizard of Oz for role, a motion study or material sample for look and feel, a technical spike for implementation. Label each prototype with its question so reviewers do not judge it on the others.
**Misuse.** One high-fidelity prototype that answers every question badly; judging a role prototype on its visual finish.
**See.** [Iteration and prototyping](building.md#iteration-and-prototyping) · [Premature optimisation](#premature-optimisation) · [../methods.md](../methods.md) sections 4 to 6

## 3. Process models and their status

### Double Diamond

**In one line.** A picture of two rounds of widening and narrowing: discover and define the problem, then develop and deliver a solution.
**Origin.** UK Design Council, built 2002–2004 from a review of how design-led organisations worked and shared publicly from 2004; restated in 2019 as the Framework for Innovation, which surrounds the diamonds with principles, methods, engagement and leadership and allows early making within discovery.
**Evidence.** C. A communication model of practice, not a tested process: nothing shows that teams following it in order do better, and observed design work loops between phases (see co-evolution).
**Use it to.** Locate an argument: is the team disagreeing about which problem (first diamond) or which solution (second)? Use it with clients to set the expectation that the first weeks widen before they narrow.
**Misuse.** Four fixed, sequential gates with the problem frozen at "define"; the diagram on every deck without changing any decision.
**See.** [Co-evolution of problem and solution](#co-evolution-of-problem-and-solution) · [../workflows.md](../workflows.md) section 1 · [../foundations/creativity.md](../foundations/creativity.md)

### Desirability, feasibility and viability

**In one line.** An idea must be wanted by people, buildable with available technology and sustainable as a business, and the three are checked together, not in turn.
**Origin.** IDEO practice. Brown 2008, "Design thinking", *Harvard Business Review* (June), describes design thinking as matching people's needs with what is technically feasible and what a viable business strategy can turn into value; the three one-word labels appear in IDEO's later material.
**Evidence.** C. A screening heuristic.
**Use it to.** Put one question per lens on every concept and reshape or drop concepts that fail any one; name the riskiest lens for each survivor and test that first.
**Misuse.** Desirability measured by asking people whether they would use it; viability used to override desirability for features that serve only the business.
**See.** [Minimum viable product](#minimum-viable-product) · [Kano model](wanting.md#kano-model) · [Activity-centred design](#activity-centred-design)

### Minimum viable product

**In one line.** The smallest product that tests the riskiest assumption with real people and real behaviour, built to learn rather than to sell.
**Origin.** The term is credited to Frank Robinson (2001); popularised by Steve Blank and by Ries 2011, *The Lean Startup*, with its build–measure–learn loop.
**Evidence.** C. A practice framework; the evidence is case reports.
**Use it to.** Write the assumption, the measure and the threshold before building ("at least 30 % of trial teams invite a second member within a week"), then build only what that test needs: a concierge service, a feature entrance that honestly says it is not built yet, or one complete thin slice.
**Misuse.** "Minimum" read as unfinished or broken, which tests tolerance for poor quality, not demand; an MVP with no stated assumption, which cannot fail and so teaches nothing.
**See.** [Desirability, feasibility and viability](#desirability-feasibility-and-viability) · [Gall's law](building.md#galls-law) · [Novelty effect](#novelty-effect)

### Pattern languages

**In one line.** Record a recurring solution as a named pattern with its context, the problem and forces it resolves and the solution, and link patterns so they compose.
**Origin.** Alexander, Ishikawa, Silverstein et al. 1977, *A Pattern Language* (Oxford University Press), 253 patterns from towns down to construction; taken into software by Gamma, Helm, Johnson & Vlissides 1994, *Design Patterns*.
**Evidence.** C. A documentation form, widely adopted in software and interface design.
**Use it to.** Document each design-system component as a pattern: the problem it solves, when to use it and when not, the forces in tension (density against touch size) and links to the patterns it works with. A component with no stated problem is a candidate for removal.
**Misuse.** Libraries that show the component and omit the problem and context; a pattern applied outside the context it was written for.
**See.** [Fit and misfit](#fit-and-misfit) · [Modularity](building.md#modularity) · [../systems.md](../systems.md)

### TRIZ contradictions

**In one line.** Resolve a trade-off by separating the conflicting requirements in time, in space or by condition, instead of compromising between them.
**Origin.** Genrich Altshuller, from analysis of patents begun in the 1940s, which yielded 40 inventive principles and a contradiction matrix; in English as *Creativity as an Exact Science* (1984).
**Evidence.** C. Derived from a patent review whose size is reported variously, from several thousand to 40,000 patents; used in engineering practice, with little controlled evidence on design outcomes.
**Use it to.** When two goals conflict, ask which separation applies. In time: dense data while editing, calm while reading. In space: detail in a side panel, summary in the list. By condition: expert shortcuts once a person has used a feature, larger targets only on touch.
**Misuse.** Forcing all 40 principles onto an interface problem one by one; a separation that becomes a hidden mode.
**See.** [Flexibility–usability trade-off](building.md#flexibilityusability-trade-off) · [Modes and mode errors](acting.md#modes-and-mode-errors) · [Progressive disclosure](building.md#progressive-disclosure)

### Design rationale (QOC)

**In one line.** Record why a design is as it is as Questions, the Options considered and the Criteria used to choose, with an assessment of how each option meets each criterion.
**Origin.** MacLean, Young, Bellotti & Moran 1991, "Questions, options, and criteria: elements of design space analysis", *Human-Computer Interaction* 6(3–4), 201–250.
**Evidence.** C. A notation. The usual obstacle is the cost of writing rationale while designing, which is why it lapses (convention).
**Use it to.** For each decision someone will later want to reverse (a confirmation step, a default, an odd exception), write a short record beside the component or ticket: the question, two to four options, the criteria and the choice. An agent proposing a change reads it first.
**Misuse.** Rationale written after the fact to justify a choice; recording every trivial decision until nobody reads any.
**See.** [Chesterton's fence](building.md#chestertons-fence) · [Task–artefact cycle](#taskartefact-cycle) · [../media/presentations.md](../media/presentations.md) section 2

### Activity-centred design

**In one line.** Design for the activity people are engaged in, of which each task is a part, and treat their feature requests as evidence of a need, not as a specification.
**Origin.** Norman 2005, "Human-centered design considered harmful", *interactions* 12(4), 14–19.
**Evidence.** C. An argument from cases; Norman keeps the tenets of human-centred design and argues that both views are needed.
**Use it to.** Study the whole activity (planning a trip, closing a month's books) and organise features along its flow. When people ask for a feature, record the problem it would solve and design for that, which may be a different feature.
**Misuse.** Using the argument to skip research with people; building every request literally.
**See.** [Activity theory](interacting.md#activity-theory) · [Second-system effect and feature creep](building.md#second-system-effect-and-feature-creep) · [../research.md](../research.md)

### All models are wrong

**In one line.** Every model simplifies, so the question is whether it is useful for the decision in hand, not whether it is true.
**Origin.** Box 1976, "Science and statistics", *Journal of the American Statistical Association* 71; the full "but some are useful" wording is in his later writing (1979; Box & Draper 1987).
**Evidence.** C. A statistician's maxim.
**Use it to.** Label personas, journey maps, keystroke models and scorecards with their sources and assumptions; use them to compare options, and go back to data or observation before a high-stakes decision.
**Misuse.** Arguing from a persona as if it were a person ("Sarah wouldn't do that"); dismissing a useful model because it is imperfect when nothing better exists.
**See.** [Keystroke-level model and GOMS](acting.md#keystroke-level-model-and-goms) · [Mental models](attending-remembering.md#mental-models) · [../research.md](../research.md)

## 4. Diagnosing and deciding on projects

### Five whys and root-cause analysis

**In one line.** Asking "why" repeatedly moves from a symptom toward a cause that can be fixed, but complex failures have several interacting causes, not one root.
**Origin.** The Toyota Production System (Ohno 1988, *Toyota Production System*); the critique for complex systems is Card 2017, "The problem with '5 whys'", *BMJ Quality & Safety* 26(8).
**Evidence.** C as a prompt to look past symptoms. D as a method for complex failures: it follows one chain, depends on who asks and can stop at "human error"; Card argues it should not be used for root-cause analysis in health care.
**Use it to.** Keep asking why until the answer names a design or process condition, not a person. Then branch: list every contributing factor at each level and fix the cheapest ones that would have stopped the failure.
**Misuse.** One linear chain presented as the cause; ending at "the user made a mistake".
**See.** [Swiss cheese model](operating.md#swiss-cheese-model) · [Slips and mistakes](acting.md#slips-and-mistakes) · [Pre-mortem](#pre-mortem)

### Escalation of commitment

**In one line.** Teams keep investing in a failing project or design direction, most of all when they were responsible for starting it.
**Origin.** Staw 1976, "Knee-deep in the big muddy: a study of escalating commitment to a chosen course of action", *Organizational Behavior and Human Performance* 16; meta-analysis by Sleesman, Conlon, McNamara & Miles 2012, *Academy of Management Journal* 55(3).
**Evidence.** A. Found across many studies and synthesised by meta-analysis; personal responsibility for the first decision and the size of sunk costs are among the determinants examined.
**Use it to.** Set kill criteria and a review date when a direction starts ("if fewer than half of five participants complete the flow by round three, we stop"); have someone who did not start it make the continue-or-stop call; report spend to date separately from expected value.
**Misuse.** Dropping every direction at the first setback; calling persistence against the evidence conviction.
**See.** [Sunk cost effect](deciding.md#sunk-cost-effect) · [Confirmation bias](deciding.md#confirmation-bias) · [Pre-mortem](#pre-mortem)

### Pre-mortem

**In one line.** Before a project starts, assume it has failed and have each person write why; imagining the failure as certain brings out risks that optimism hides.
**Origin.** Klein 2007, "Performing a project premortem", *Harvard Business Review* 85(9), drawing on prospective hindsight (Mitchell, Russo & Pennington 1989, *Journal of Behavioral Decision Making* 2).
**Evidence.** B. Klein reports, citing the 1989 study, that imagining an event as having already happened raised the ability to identify reasons for outcomes by 30 %; the pre-mortem itself is supported mainly by practice.
**Use it to.** Run it at kick-off in about 20 minutes (convention): everyone writes reasons for failure silently, then each reads one in turn; turn the top three into tests or changes to the plan.
**Misuse.** An open discussion in which the most senior voice sets the list; a list of risks that changes nothing.
**See.** [Planning fallacy](deciding.md#planning-fallacy) · [Escalation of commitment](#escalation-of-commitment) · [Five whys and root-cause analysis](#five-whys-and-root-cause-analysis)

### Nirvana fallacy

**In one line.** Comparing a real option with an imagined perfect one makes every real option look bad and stalls the decision.
**Origin.** Demsetz 1969, "Information and efficiency: another viewpoint", *Journal of Law and Economics* 12(1).
**Evidence.** C. A named error of reasoning.
**Use it to.** In critique, ask that every objection names a real alternative, and compare the proposal with that alternative and with what exists today.
**Misuse.** Using the label to wave away every criticism; keeping the status quo because better options are hypothetical when one could be built.
**See.** [Design as devising preferred situations](#design-as-devising-preferred-situations) · [Law of triviality (bikeshedding)](building.md#law-of-triviality-bikeshedding) · [../critique.md](../critique.md)

### Premature optimisation

**In one line.** Polishing details before the direction is settled wastes the polish and makes the direction harder to change.
**Origin.** Knuth 1974, "Structured programming with go to statements", *Computing Surveys* 6(4): small efficiencies should be forgotten about 97 % of the time, while the critical few are not passed up. Applied to design by analogy.
**Evidence.** C. A maxim from programming.
**Use it to.** Match finish to the stage: greyscale and real content while the structure is open, type and spacing once flows are agreed, motion and micro-detail last. Keep Knuth's exception: name the critical few details (the most frequent interaction, the first impression) and craft them as soon as the direction holds.
**Misuse.** Never finishing. Details are where finish lives, once the direction is right.
**See.** [What prototypes prototype](#what-prototypes-prototype) · [Pareto principle](building.md#pareto-principle) · [../details.md](../details.md)

### Survivorship bias

**In one line.** Judging from the cases that remain (active users, surviving products, award winners) hides the cases that dropped out, which often hold the answer.
**Origin.** Wald 1943, memoranda on aircraft survivability for the Statistical Research Group, described in Mangel & Samaniego 1984, *Journal of the American Statistical Association* 79.
**Evidence.** A as a property of sampling: a sample selected by an outcome cannot show what causes that outcome.
**Use it to.** Before concluding from analytics or interviews with current customers, ask who is missing: recruit people who left, abandoned sign-up or never activated; study failed redesigns as well as showcases.
**Misuse.** Copying the traits of famous products as a recipe; satisfaction scores from retained users presented as the quality of the product.
**See.** [Regression to the mean](#regression-to-the-mean) · [Confirmation bias](deciding.md#confirmation-bias) · [../research.md](../research.md) section 8

### Regression to the mean

**In one line.** An unusually extreme measurement tends to be followed by a less extreme one, so any change made after a bad week looks as if it worked.
**Origin.** Galton 1886, "Regression towards mediocrity in hereditary stature", *Journal of the Anthropological Institute* 15.
**Evidence.** A. A statistical consequence of noise in any repeated measure.
**Use it to.** Judge a fix against a control group or a long baseline, not against the week that prompted it; distrust "the redesign recovered conversion" when a dip triggered the redesign.
**Misuse.** Crediting every recovery to the intervention, or blaming every fall after a record week on a recent change.
**See.** [Survivorship bias](#survivorship-bias) · [Novelty effect](#novelty-effect) · [../research.md](../research.md) section 9

### Novelty effect

**In one line.** A change can lift engagement simply because it is new, and the lift fades as people get used to it; the opposite also happens, a dip while people relearn, followed by recovery.
**Origin.** Described for online controlled experiments, with its opposite, the primacy effect, in Kohavi, Tang & Xu 2020, *Trustworthy Online Controlled Experiments* (Cambridge University Press).
**Evidence.** B. Documented in large online experiments; size and duration vary by product and change.
**Use it to.** Run experiments long enough for the effect to settle (plot the treatment effect by day, split new and returning people) and decide on the stable part; for a redesign of a frequent workflow, expect a dip and agree beforehand how long it may last.
**Misuse.** Shipping on the first days' lift; killing a better design during its relearning dip.
**See.** [Regression to the mean](#regression-to-the-mean) · [Hedonic adaptation](wanting.md#hedonic-adaptation) · [Status quo bias](deciding.md#status-quo-bias) · [../research.md](../research.md) section 9

## 5. Checks

- [ ] The brief states the existing and preferred situations as observable states, with a good-enough bar
- [ ] The framing was revisited in writing after the first round of directions, and the client agreed the change
- [ ] At least three directions that differ in kind were made before the first review and reviewed together
- [ ] A first round was generated before references were opened, and the references used were many and varied
- [ ] Each prototype is labelled with the one question it answers: role, look and feel, or implementation
- [ ] Early research compared directions side by side; single-design tests were kept for refinement
- [ ] Decisions likely to be reversed have a question, options and criteria record beside the component or ticket
- [ ] Each design-system component states its problem, its context and when not to use it
- [ ] Every MVP or experiment has a written assumption, measure and threshold before it is built
- [ ] Each direction has kill criteria and a review date set at the start, judged by someone who did not start it
- [ ] Failure reviews list several contributing factors and end at design or process conditions, not a person
- [ ] Research and analytics include people who left, abandoned or never activated
- [ ] Experiments ran past the novelty window, and fixes were judged against a control or a long baseline
