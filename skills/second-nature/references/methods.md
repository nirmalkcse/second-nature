# Methods: research, prototyping and evaluation

*A toolbox of methods for finding out what people need, making ideas testable and judging whether they work: for each, when to use it, the steps, what it produces, how long it takes, how it goes wrong and where it comes from.*

[research.md](research.md) covers choosing a method by the question, sample sizes, interviews, usability testing, questionnaires, analytics, experiments and reporting; this file does not repeat them. It adds the methods around them (framing, sketching and fidelity, paper and Wizard-of-Oz prototypes, comprehension tests for visual work, diary studies, survey design as a process) and goes further on running heuristic evaluation, walkthroughs, think-aloud sessions, synthesis and ethics. [workflows.md](workflows.md) says at which step of each job a method belongs; [quantitative-ux.md](quantitative-ux.md) holds the statistics. Not covered: market sizing, pricing research and legal advice.

**Goes further:** [disciplines/drawing](disciplines/drawing.md) (sketching as a tool).

## Contents

1. Picking a method from this file
2. Needfinding and contextual inquiry
3. Framing: point of view and how might we
4. Sketching and fidelity
5. Paper prototyping
6. Wizard of Oz, experience prototypes and role-play
7. Heuristic evaluation and cognitive walkthrough, run well
8. Think-aloud sessions, run well
9. Comprehension tests for visual work
10. Diary studies and experience sampling
11. Surveys and experiments as a process
12. Research ethics: consent, incentives, vulnerable participants
13. Synthesis: affinity, interpretation and journey maps
14. Checks

## 1. Picking a method from this file

Times are this library's working figures for one researcher or designer (estimate); they assume recruiting is already done.

| You need to | Method | Section | Time |
| --- | --- | --- | --- |
| Learn how work is really done | Contextual inquiry | 2 | 2 to 4 hours per participant, with interpretation |
| Turn findings into a design question | Point of view and how might we | 3 | 1 to 2 hours |
| Explore many ideas cheaply | Sketching, parallel directions | 4 | 1 to 3 hours |
| Test a flow before anything is built | Paper prototype | 5 | Half a day to build, 45 to 60 minutes per session |
| Test behaviour a system cannot yet produce | Wizard of Oz | 6 | 1 to 2 days to set up |
| Feel a service or a physical situation | Experience prototype, role-play | 6 | Half a day |
| Find known problems without participants | Heuristic evaluation, cognitive walkthrough | 7 | 1 to 2 hours per evaluator |
| See why people struggle | Think-aloud session | 8 | 60 minutes per session, plus analysis |
| Check a poster, chart or cover communicates | Comprehension tests | 9 | 5 to 10 minutes per person |
| See behaviour over days or weeks | Diary study | 10 | 1 to 4 weeks in the field |
| Size an attitude across many people | Survey | 11 | 1 to 3 weeks |
| Decide between live variants | A/B test | 11 | Weeks, set by sample size |
| Make sense of what was collected | Affinity, journey map | 13 | 1 to 2 days |

## 2. Needfinding and contextual inquiry

**When.** Before designing anything new, or when a product serves work done in a place: a ward, a warehouse, a kitchen, a desk with three screens and a paper list. Interviews alone miss what people do without thinking.

**Steps.**

1. Write a focus: the activity you want to understand and what you will do with the answer. Focus is one of the method's four principles: context, partnership, interpretation and focus (Beyer and Holtzblatt, *Contextual Design*, 1998).
2. Recruit people who do the activity now, including those using workarounds or a competitor. Five to eight per kind of person is the usual start ([research.md](research.md) section 2).
3. Go to where the work happens. Take the stance of an apprentice learning from a master: the person does the work, you watch and ask about what just happened.
4. Ask at the moment: "What did you just check?" "Why that list and not the system?" Ask about the last real instance, never about the future.
5. Offer your interpretation and let the person correct it: "So the paper list is the real record?" The correction is often the finding.
6. With consent, photograph artefacts: sticky notes, printouts, cheat sheets, spreadsheets. Workarounds show where the current design fails.
7. Hold an interpretation session with the team within a day or two, while memory is fresh (convention): replay the session, write one observation per note, mark breakdowns, workarounds and quotes.

**Deliverable.** Session notes with numbered observations and quotes; artefact photographs; a list of breakdowns (where the work stalled) and workarounds (what people built to cope).

**Pitfalls.** Turning the visit into an interview at a desk; asking people what they want; visiting only experts or only the friendly site; reporting what people said they do as what they do.

**Source.** Beyer and Holtzblatt, *Contextual Design* (1998); NN/g, "Contextual inquiry".

## 3. Framing: point of view and how might we

**When.** After needfinding, before ideas. A design question that is too broad produces nothing; one that names the solution produces only that solution.

**Steps.**

1. Pick three insights from the research: each one a surprising, evidenced fact about the person, not a restatement of the task.
2. Write a point of view: a specific person, a need written as a verb, and the insight that makes it matter. "A night-shift nurse needs to hand over a patient in two minutes because the outgoing nurse is already late for the bus." The user, need and insight form is d.school practice (reported).
3. Turn it into three to five "how might we" questions. The phrase is credited to Min Basadur at Procter & Gamble in the 1970s, reframing a soap brief as "how might we make a more refreshing bar?" (Basadur's account, reported); it spread through IDEO and others.
4. Test each question: does it suggest at least five different answers? Does it leave out the solution? Is it narrower than the whole problem and wider than one feature?
5. Choose one or two to work on, and keep the others for later.

**Deliverable.** A point-of-view statement, three to five how-might-we questions, and the evidence behind each insight. A problem statement of 100 to 200 words with three how-might-wes is a common course deliverable (Stanford CS247, 2018).

**Pitfalls.** "How might we add a chatbot" (the answer inside the question); "how might we fix healthcare" (no handle); a need written as a feature ("needs a dashboard") instead of a verb ("needs to know which patient is at risk first").

**Source.** Basadur, as reported in Berger, *Harvard Business Review* (2012); d.school practice.

## 4. Sketching and fidelity

**When.** From the first idea to the last prototype. The question is never "should we prototype?" but "what does this prototype need to answer?"

**Sketching first.** Buxton separates sketching from prototyping: sketches are quick, timely, cheap, disposable and plentiful, have a clear vocabulary that says "this is not finished", show minimal detail at an appropriate refinement, and suggest and explore rather than confirm (Buxton, *Sketching User Experiences*, 2007). Sketches serve "getting the right design"; prototypes serve "getting the design right".

**Choosing fidelity by the question.** Houde and Hill (1997) classify prototypes by what they test, not by medium: **role** (what the thing does in a person's life), **look and feel** (the sensory experience of using it), **implementation** (whether it can be built and how) and **integration** (all three together).

| The question | Dimension | Prototype |
| --- | --- | --- |
| Is this worth having at all? | Role | Storyboard, concept video, a fake landing page, role-play |
| Can people find their way through it? | Role, some look and feel | Paper or wireframe prototype (section 5) |
| Does it feel right under the finger? | Look and feel | Coded interaction at real speed on the device |
| Is the brand right? | Look and feel | Static high-fidelity frames in context |
| Can the model, data or hardware do it? | Implementation | A technical spike with no design |
| Does the whole thing work together? | Integration | A working build |

**Steps.**

1. Diverge in parallel: several directions at once, not one improved in series. Parallel prototypers produced better-rated and more varied work and gained confidence, while serial ones did not (Dow et al. 2010, grade B: 33 participants, web ads). One working format: 12 ideas on sticky notes, 6 on cards, 2 on sheets, plus one deliberately risky idea (Stanford CS247, "12-6-2").
2. Show alternatives side by side when asking for reactions. People shown one design rate it higher and criticise it less than when it sits among three (Tohidi et al. 2006, grade B); testing found problems but produced few useful redesign suggestions from participants.
3. Write the question on every prototype before building it. A prototype with no question becomes a demo.
4. Stop at the lowest fidelity that answers the question, then move up.

**Pitfalls.** High fidelity too early for a role question (people comment on colour); low fidelity for a feel question (paper cannot show a spring); one direction polished in series.

**Source.** Buxton (2007); Houde and Hill, *Handbook of Human-Computer Interaction* 2nd ed. (1997); Dow et al., *ACM TOCHI* 17:4 (2010); Tohidi, Buxton, Baecker and Sellen, CHI 2006.

## 5. Paper prototyping

**When.** Testing a flow, structure or wording before code: navigation, a sign-up, a settings page. Not for feel, motion, performance or visual polish.

**Steps.**

1. Write three to five tasks in the person's words ([research.md](research.md) section 5).
2. Draw each screen on its own sheet at roughly real size. Draw states as separate pieces: menus, errors, loading, filled fields, a confirmation.
3. Assign roles: a **facilitator** who runs the session, a **"Computer"** who swaps the paper in response to taps without explaining anything, and **observers** who take notes (Snyder, *Paper Prototyping*, 2003).
4. Rehearse once inside the team, finding missing screens.
5. Run three to five sessions. The person taps with a finger and writes with a pen; the Computer responds as the system would.
6. Change the paper between sessions when the fault is clear. Paper's advantage is that a fix takes minutes.

**Deliverable.** The final paper set (photographed), a list of problems with counts, and the changes made between sessions.

**Time.** Half a day to build; 45 to 60 minutes per session (estimate).

**Pitfalls.** Drawing so neatly that it takes a day; a Computer who explains or hints; testing look and feel on paper; forgetting error and empty states.

**Source.** Snyder (2003); Stanford CS147 and CMU 05-391 both assign it as a graded step.

## 6. Wizard of Oz, experience prototypes and role-play

**Wizard of Oz.** A person (the wizard) secretly produces the system's responses while the participant believes the system is working. J. F. Kelley used it to develop a natural-language calendar program at IBM (Kelley, *ACM TOIS* 2:1, 1984); Dahlbäck, Jönsson and Ahrenberg (1993) set out how to run such studies and their limits.

- **When.** The behaviour cannot be built yet or is costly to build: a conversational or voice interface, an agent, a recommendation, a sensor-driven response. Use it to learn what people say and expect before committing to a model or a rule set.
- **Steps.** (1) Write the wizard's rules and a library of responses, so behaviour is consistent across sessions. (2) Build the wizard's console: fast keys for common replies, a log of every turn. (3) Add realistic delay; instant human replies feel unlike software. (4) Pilot with a colleague. (5) Run sessions, logging every exchange. (6) Debrief every participant afterwards and say a person produced the responses ([research.md](research.md) section 14).
- **Deliverable.** Logs of real phrasing and expectations; the failure cases; a specification for what the real system must handle.
- **Pitfalls.** A wizard smarter than any system will be, which tests a fantasy; inconsistency between wizards; no debrief. Dahlbäck and colleagues note the method cannot supply all the vocabulary a real domain needs.

**Experience prototypes and role-play.** Any representation that lets people experience a situation rather than hear about it (Buchenau and Fulton Suri, DIS 2000). Act the service out: one person is the customer, others play staff and systems; stage the counter, the letter, the phone call. Bodystorming does this in the real place (Oulasvirta, Kurvinen and Kankainen 2003).

- **When.** Services, physical products, anything spread over time and people, and early concepts where the role question matters more than the screen.
- **Steps.** Script the key moments, stage them with props, run them with people who do the job, swap roles, note where the handover breaks.
- **Pitfalls.** Treating it as theatre; not involving the staff who will deliver the service.

## 7. Heuristic evaluation and cognitive walkthrough, run well

[research.md](research.md) section 6 gives the methods and the evaluator effect; [critique.md](critique.md) section 3 the heuristics and severity scale. This is the procedure.

**Heuristic evaluation.**

1. Brief three to five evaluators on the heuristics; a practice round on a simple design calibrates them (NN/g).
2. Each evaluator works alone, for about one to two hours, timeboxed (NN/g).
3. Pass one: walk the main tasks to learn the flow, without judging. Pass two: inspect each screen against the heuristics.
4. Record each problem with location, heuristic, a screenshot and a proposed severity, in a shared sheet only after everyone has finished, so nobody is anchored by others' findings.
5. Debrief together: cluster duplicates, agree severity, mark disagreements as questions for a test.
6. Have another team evaluate your work, not you yours; the makers know too much (Stanford CS147 makes this an individual assignment).

**Cognitive walkthrough.**

1. Define the person (what they know), the task, and the correct action sequence, written out step by step.
2. At each step ask the four questions in [research.md](research.md) section 6. In a team under time pressure, use the streamlined two: will the person know what to do at this step; if they do the right thing, will they know they did and are making progress? (Spencer, CHI 2000.)
3. Record every "no" with the step and the reason; do not redesign during the walkthrough.

**Choose between them.** Heuristic evaluation for a whole interface; cognitive walkthrough for first-time or rarely used tasks, where learnability is the question.

**Pitfalls.** One evaluator; evaluating your own design; answering for yourself instead of the person defined in step 1; treating the list as complete.

## 8. Think-aloud sessions, run well

The person works on real tasks while saying what they are thinking. It is cheap, works even when run imperfectly and suits any stage, and its downsides are that narrating is unnatural, people filter what they say, and prompts can bias behaviour (Nielsen, "Thinking aloud: the #1 usability tool", NN/g 2012). [research.md](research.md) section 3 covers modes and what to watch for.

**A session script, 60 minutes (estimate).**

| Minutes | Part | What the facilitator does |
| --- | --- | --- |
| 0 to 5 | Welcome and consent | Explain that the design is being tested, not the person; get consent for recording and for clips separately |
| 5 to 8 | Practice | A short warm-up task on an unrelated site so the person practises talking aloud |
| 8 to 10 | Background | Two or three questions about their last real experience of the task |
| 10 to 45 | Tasks | Read each task aloud or have the person read it; after each, one ease rating (SEQ) |
| 45 to 55 | Debrief | "What was the hardest part?" Go back to moments of hesitation |
| 55 to 60 | Close | Thank, pay, explain what happens to the data |

**Prompting rules.**

- **Neutral prompts only:** "Keep talking", "What are you looking for?", "What did you expect to happen?" Never "Did you see the button at the top?"
- **Acknowledge without approving:** a brief "mm-hm" keeps people talking without signalling right or wrong (Boren and Ramey 2000).
- **Return questions:** when asked "Is this right?", reply "What would you do if I weren't here?"
- **Do not time tasks** in think-aloud sessions; talking changes the pace ([research.md](research.md) section 3).
- **Retrospective think-aloud** (watching the recording together afterwards) suits tasks where talking would interfere, such as fast games or driving simulations, at the cost of memory edits.

**Deliverable.** Per session: a task grid (succeeded, struggled, failed) with timestamps of key moments; a same-day debrief with observers; a findings list with counts across sessions.

**Pitfalls.** More than five sessions in a day (attention drops, convention); helping; observers in the room who react; writing solutions instead of observations.

**Source.** Ericsson and Simon, *Protocol Analysis* (1993 ed.); Boren and Ramey, *IEEE Transactions on Professional Communication* 43:3 (2000); Nielsen (2012).

## 9. Comprehension tests for visual work

Posters, covers, charts, packs and signs are judged in seconds, so test them in seconds. These are practitioners' methods (convention, grade C as predictors of real-world performance); they catch failures cheaply.

| Test | Steps | Pass when |
| --- | --- | --- |
| **Five-second recall** | Show the piece for five seconds, hide it, ask "what was it for?" and "what were you asked to do?" | Most of five people name the message and the action |
| **Distance test** | Print at real size or view at scale; stand at the real viewing distance ([media/posters-outdoor.md](media/posters-outdoor.md) section 2) | The level-1 words read; the brand is identified |
| **Thumbnail test** | View at 5% or at the size a feed or retailer shows | Focal element and title still read |
| **Chart finding test** | Show the chart, ask the reader to state what it shows in one sentence | The sentence matches the title's finding; no misread scale |
| **Shelf test** | Place the pack among real competitors; time how long a person takes to find it | Found within the time the brief set, without help |
| **Sign test** | Walk a newcomer along the route with the sign mock-ups in place | No wrong turn at a decision point |

- **Test with people outside the team.** Designers read their own work too generously because they know the intended message.
- **Report as counts** ("4 of 5 named the event"), not percentages ([research.md](research.md) section 12).
- **Never use a preference test for these questions.** Which version people like predicts little about which one communicates ([research.md](research.md) section 10).

## 10. Diary studies and experience sampling

**When.** Behaviour that is infrequent, spread over days or weeks, or happens where you cannot watch: a health routine, a commute, planning a trip, the first month with a product.

**Steps.**

1. Write the question and decide the trigger: **event-based** (log each time X happens) or **interval-based** (log at set or random times; random prompts are experience sampling).
2. Recruit more people than needed; some drop out (convention: plan for about a fifth).
3. Run a kick-off call: explain what to log, show a sample entry, set up the tool.
4. Keep each entry under a minute: a photo, two short fields, a rating. Long entries are skipped.
5. Send reminders at the agreed times; read entries as they arrive and follow up quickly on interesting ones.
6. Close with an exit interview that walks through the person's entries.
7. Pay per completed period, not only at the end, so dropping out early is not punished.

**Deliverable.** The entries, coded by theme and over time; a timeline per participant; the exit interview notes.

**Time.** One to four weeks in the field plus a week of analysis (estimate).

**Pitfalls.** Logging changes the behaviour; fatigue after the first week; entries so short they say nothing without the exit interview.

**Source.** Kuniavsky, *Observing the User Experience* (diary study chapter); Lazar, Feng and Hochheiser, *Research Methods in HCI* (2nd ed. 2017).

## 11. Surveys and experiments as a process

**Surveys.** Use a survey to measure how common an attitude or behaviour is in a defined population, never to find usability problems or to predict what people will buy (Müller, Sedley and Ferrall-Nunge, "Survey research in HCI", 2014). Question-writing rules are in [research.md](research.md) section 7.

1. Write the research questions and the decision each answer informs.
2. Define the population and how you will reach it (the sampling frame). An in-product survey reaches active people only.
3. Draft the questionnaire; reuse validated instruments where they exist.
4. Pretest by having two or three people answer aloud and say how they read each question (cognitive pretesting); fix what they read differently.
5. Field it; track who responds against who was invited.
6. Analyse closed questions with intervals; code open answers into themes with counts.

**Experiments (A/B tests).** The design rules, pitfalls and when not to test are in [research.md](research.md) section 9; sample sizes and power in [quantitative-ux.md](quantitative-ux.md). Before launch, write this down and do not change it afterwards:

```markdown
Hypothesis: <change> will move <primary metric> because <reason>
Primary metric: <one> · Guardrails: <errors, speed, complaints, refunds>
Smallest effect worth shipping: <value> · Sample per variant: <n> · Duration: <whole weeks>
Decision rule: ship if <condition>; stop early only if <guardrail breach>
Ethics: would we be comfortable if participants saw this test? <yes / why>
```

## 12. Research ethics: consent, incentives, vulnerable participants

[research.md](research.md) section 14 lists the basics. The principles behind them are the Belmont Report's three: **respect for persons** (autonomy, and protection for those with less of it), **beneficence** (do no harm, maximise benefit) and **justice** (fair selection of who bears the burden of research) (National Commission, *Belmont Report*, 1979).

**Consent, in practice.**

- **Separate consents** for taking part, for recording, for internal clips and for any public use. People agree to the first more readily than the last.
- **State withdrawal** in plain words: they can stop at any time and keep the payment, and ask for their data to be deleted.
- **Re-consent** when the use changes, for example a clip wanted for a conference talk.
- **Experiments on live products** need the same thought. Manipulating what people see to study their emotions without specific consent (Facebook's emotional contagion study, 2014) drew wide criticism and is taught as a case in HCI ethics courses.

**Incentives.** Pay for time, at a rate fair for the person's work, whatever happens in the session. Payment so large that people cannot afford to refuse, or to say what they really think, is undue influence, which Belmont names as a threat to voluntary consent.

**Vulnerable participants.**

| Group | Extra care |
| --- | --- |
| Children | Parental permission and the child's own assent in words they understand; US federal rules have a subpart for children (45 CFR 46, subpart D) |
| People with cognitive impairments | Check capacity to consent; involve a supporter or carer where the person wants one; shorter sessions |
| Patients and people in distress | A distress protocol: when to pause, stop and signpost help; health data is a special category under GDPR (Article 9) |
| Employees of the client | They may not feel free to refuse or criticise; recruit through a neutral party and keep results anonymous from managers |
| People in institutions (prisons, care homes) | Consent can be compromised by the setting; US rules add a subpart for prisoners (45 CFR 46, subpart C) |

- **Ethics review.** Academic research with people usually needs approval from an ethics board; most commercial research has no such legal requirement, so a team should run its own review with someone outside the project (convention).
- **Data minimisation:** collect only what the question needs, store it securely, delete on schedule.

## 13. Synthesis: affinity, interpretation and journey maps

[research.md](research.md) section 13 gives the rules; these are the procedures.

**Affinity diagram** (descended from Jiro Kawakita's KJ method; used in Contextual Design's interpretation sessions).

1. One observation per note, in the person's words where possible, with a participant id. Expect 50 to 100 notes per participant in a contextual study (estimate).
2. Group silently by similarity, bottom up. No category names until groups form.
3. Name each group with a sentence in the first person, from the person's view: "I keep my own list because the system loses changes."
4. Group the groups; name those as higher-level findings.
5. Walk the wall, mark design ideas separately from findings, and count participants behind each finding.

**Journey map.**

1. Pick one person type and one scenario with a start and an end.
2. Lay out stages across the top; under each, what the person does, thinks and feels, and the touchpoints.
3. Mark the evidence behind each cell (observed, said, assumed). Assumed cells are research to do, not findings.
4. Mark the low points and the moments that matter most, then the opportunities beneath them.

**Deliverable.** A findings table (finding, evidence, participants, severity, decision) and the map; photographs of the wall.

**Pitfalls.** Top-down grouping into categories decided in advance; groups with one note; a journey map made in a workshop with no research behind it.

**Sources.** Beyer and Holtzblatt (1998); Buxton (2007); Houde and Hill (1997); Dow et al. (2010); Tohidi et al. (2006); Snyder (2003); Kelley (1984); Dahlbäck, Jönsson and Ahrenberg (1993); Buchenau and Fulton Suri (2000); Oulasvirta, Kurvinen and Kankainen (2003); Spencer (2000); Nielsen, NN/g (2012) and "How to conduct a heuristic evaluation"; Ericsson and Simon (1993); Boren and Ramey (2000); Müller, Sedley and Ferrall-Nunge (2014); *Belmont Report* (1979); 45 CFR 46; GDPR Article 9; Stanford CS147 (2024) and CS247 (2018) course pages.

## 14. Checks

- [ ] The method was chosen from the table in section 1 or [research.md](research.md) section 1, and the reason is written down
- [ ] Field research took place where the work happens, and interpretations were checked with participants
- [ ] The point of view names a person, a need as a verb and an evidenced insight; no how-might-we contains its solution
- [ ] Every prototype states the question it answers and which dimension (role, look and feel, implementation) it tests
- [ ] Several directions were developed in parallel and shown side by side for reactions
- [ ] Paper prototype sessions had a facilitator, a silent "Computer" and observers
- [ ] Wizard-of-Oz participants were debriefed, and the wizard followed written rules
- [ ] Heuristic evaluators worked alone before pooling, and nobody evaluated their own design
- [ ] Think-aloud prompts were neutral, and no task times were taken from think-aloud sessions
- [ ] Comprehension tests used people outside the team and report counts, not percentages
- [ ] Consent for recording and for clip use was taken separately, and payment did not depend on the session's outcome
- [ ] Extra safeguards were in place for children, patients, employees and anyone whose consent could be compromised
- [ ] Every synthesised finding traces to notes with participant ids
