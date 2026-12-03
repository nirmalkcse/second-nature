# Critique: judging design

*How to judge an interface against its intent, which frameworks and scorecards exist, what award juries reward, and how to prepare work for one.*

[review.md](review.md) finds defects and ranks them; this file judges whether the work is good for what it is for, and gives a scorecard to do it with. [studio.md §6](studio.md) holds the quick nine-question critique, [research.md](research.md) the measuring, and [originality.md](originality.md) the tells of generic work. Not covered: running a usability study (research.md) or the fixes themselves (the file for each pillar).

**Goes further:** [rubrics](rubrics.md) (acceptance rubrics per medium) · [foundations/mindset](foundations/mindset.md) (judgement and taste) · [foundations/creativity](foundations/creativity.md) (judging ideas) · [quantitative-ux](quantitative-ux.md) (metrics such as HEART, measured properly).

## Contents

1. Review, critique and evaluation
2. Giving and receiving critique
3. Established frameworks
4. What award juries judge
5. What winning work shares, and what juries penalise
6. The Second Nature scorecard
7. Rules for scoring
8. The blank scorecard
9. Critique in specific settings
10. Writing the critique
11. Calibrating taste
12. Biases in judging
13. Preparing work for a jury or challenge
14. A time-boxed design-challenge method
15. Checks

## 1. Review, critique and evaluation

Three activities get called "feedback" and answer different questions. Mixing them is the commonest reason a session goes nowhere.

| | Review | Critique | Evaluation |
| --- | --- | --- | --- |
| Question | What is wrong? | Is it right for its purpose? | How well does it work for people? |
| Compares against | Rules, standards, known tells | The stated goal and context | Behaviour and measurements |
| Output | A ranked defect list ([review.md](review.md)) | A judgement with reasons | Numbers and observations ([research.md](research.md)) |
| Needs | The artefact | The artefact and the intent | Real people, or real data |
| Fails when | Defects are listed that nobody would fix | The goal is unknown, so taste fills the gap | The sample or task does not match real use |

- **Critique needs the intent first.** Without a goal, a critic can only say what they like. Ask for who, what task, what constraint, before looking (Connor & Irizarry 2015).
- **Critique is not a substitute for evaluation.** An expert judgement predicts; observed people decide. Say which one you are giving.
- **A scorecard belongs to critique.** It organises a judgement. It does not turn opinion into measurement (section 6).

## 2. Giving and receiving critique

Two published methods share one idea: separate what you see from what you would like, and keep the maker in charge of the work.

**Discussing Design (Connor & Irizarry 2015).** Critique is analysis of whether a design meets its objectives, not a list of preferences. Practical consequences:

- State the objectives at the start and tie every comment to one.
- Prefer a question ("what is the first thing you want read here?") to a verdict, because it exposes the intent behind the choice.
- Describe the effect on a person, then the cause, then optionally a direction. "A new person will not find Export, it sits behind a three-dot icon" beats "hide less".
- Critique is separate from the decision. The maker decides what to act on.

**Critical Response Process (Lerman, 1990s, developed with Dance Exchange).** Four steps, with a facilitator (convention of the process, as reported in Lerman and Borstel's *Critical Response Process*, 2003):

1. **Statements of meaning.** Responders say what was stimulating, memorable or moving in the work. Positive, specific, no advice.
2. **The maker asks questions.** The maker chooses what to learn about; the responders answer.
3. **Neutral questions from responders.** Questions with no opinion hidden in them: "What did you intend the empty state to do?" not "Why is the empty state so bare?"
4. **Opinion time, by permission.** A responder asks "I have an opinion about the colour, would you like to hear it?" and the maker may say no.

Use it when the maker is fragile, the work is early, or the team habitually argues about taste. Skip step 4 only when the maker asks for a verdict.

**Receiving critique**

- **Listen to the end and write it down** before defending. A defence in the first minute teaches the room to stop saying hard things.
- **Separate the symptom from the proposed fix.** The person who says "make the button red" has seen a problem with the button's prominence; the fix may differ.
- **Ask for the moment.** "Where did you hesitate?" returns something usable; "what do you think?" returns an opinion.
- **Count repeats.** One person's remark is a data point, three people's is a finding (convention).
- **Reply with what you will change and what you will not, and why.** Silence reads as agreement or contempt.

## 3. Established frameworks

Each is a lens, not a verdict. Use the one that fits the question; do not run all of them on one screen.

### Nielsen's ten heuristics and severity scale

Ten general principles from Nielsen and Molich's heuristic evaluation, published 1994 and last reviewed by NN/g in 2024 (NN/g 2024): visibility of system status; match between the system and the real world; user control and freedom; consistency and standards; error prevention; recognition rather than recall; flexibility and efficiency of use; aesthetic and minimalist design; help users recognise, diagnose and recover from errors; help and documentation.

NN/g's severity scale (NN/g, "How to rate the severity of usability problems"):

| Rating | Meaning |
| --- | --- |
| 0 | Not a usability problem |
| 1 | Cosmetic: fix only if time allows |
| 2 | Minor: low priority |
| 3 | Major: high priority |
| 4 | Catastrophe: fix before release |

Severity combines three factors: **frequency** (how often), **impact** (how hard to overcome) and **persistence** (whether people hit it once or every time), plus market impact. Several evaluators rate independently, then average. This library's three severities map approximately: Breaks trust is 3 to 4, Feels cheap is 2, Polish is 1 (convention).

### Shneiderman's eight golden rules

From *Designing the User Interface* (Shneiderman and co-authors, wording of the 6th edition, 2016, as on Shneiderman's own page): strive for consistency; seek universal usability; offer informative feedback; design dialogues to yield closure; prevent errors; permit easy reversal of actions; keep users in control; reduce short-term memory load. Earlier editions word some rules differently. Strongest for interactive tools with sequences of actions.

### Cognitive walkthrough

A task-based inspection by Wharton, Rieman, Lewis and Polson (1994). For each step of a task, ask four questions: will the person try to achieve the right effect; will they notice the correct action is available; will they connect that action with the effect they want; after acting, will they see that progress is being made. A "no" is a finding, recorded with the step and the reason. It suits first-use and rarely used flows. Detail on procedure is in [research.md §6](research.md).

### Tognazzini's first principles

Bruce Tognazzini's "First Principles of Interaction Design" (asktog.com, revised 5 March 2014) lists nineteen, among them anticipation, autonomy, defaults, discoverability, efficiency of the user, explorable interfaces, Fitts's law, latency reduction, learnability, protect users' work, readability, state and visible navigation. Useful as a checklist for productivity tools.

### Apple's design principles as review questions

The Human Interface Guidelines name eight principles (the "Design principles" page, reintroduced on 8 June 2026); [studio.md §3](studio.md) tabulates them as questions. As critique prompts: **purpose** (what is this for), **agency** (can the person choose, undo, stop, leave), **responsibility** (privacy, attention, safety, who is excluded), **familiarity** (does it match expectations), **flexibility** (adapts to device, setting and person), **simplicity** (anything not needed now), **craft** (every detail considered), **delight** (a moment worth remembering, in the right place). Their use as a score would be this library's, not Apple's: Apple publishes them as guidance, not a rubric.

### Rams's ten principles as a product test

Dieter Rams's "ten principles for good design" (as published by the Vitsœ and Rams foundation sources): good design is innovative, makes a product useful, is aesthetic, makes a product understandable, is unobtrusive, is honest, is long-lasting, is thorough down to the last detail, is environmentally friendly, and is as little design as possible. Ask of a product: which of the ten does it fail? Honest, unobtrusive and thorough translate best to interfaces. (From memory; the order and wording vary between published versions.)

### Outcome measures: HEART

Rodden, Hutchinson and Fu (Google, CHI 2010) proposed five categories for product outcomes: Happiness, Engagement, Adoption, Retention, Task success, each taken from goal to signal to metric. HEART judges results after launch. It cannot judge a design from a screenshot ([flows.md §10](flows.md)).

### ISO 9241-110 interaction principles

The 2020 revision of ISO 9241-110 lists seven principles: suitability for the user's tasks, self-descriptiveness, conformity with user expectations, learnability, controllability, use error robustness, and user engagement (from memory: the standard's text is paywalled, and ISO's listing confirms only the 2020 edition and its 2025 review). They line up with Nielsen's list and are the vocabulary of European procurement and compliance reviews. Task success in ISO 9241-11 is effectiveness, efficiency and satisfaction in a context of use; see [research.md](research.md).

## 4. What award juries judge

As of December 2026, from the organisations' own pages where I could read them. Weights are marked where the organisation publishes them and absent where it does not.

| Award | Criteria as published | Weights and process |
| --- | --- | --- |
| **Awwwards** | Design, usability, creativity, content | 40%, 30%, 20%, 10%. At least 18 jury members score each site; the three scores furthest from the average are dropped; 6.5 or more earns an Honorable Mention; votes from validated Professional users run for 5 days (Awwwards, about-evaluation) |
| **CSS Design Awards** | Public categories UI, UX, Innovation | No criteria definitions or weights on the page read. Public Award needs over 20 votes and an average judge score above 6; Website of the Day needs an average above 8.10, which the page says varies (CSSDA about page) |
| **The FWA** | Not stated on the page read | Criteria and weights unconfirmed; the live-judging page was not read. Do not quote any weights for FWA |
| **Webby Awards** | Content; structure and navigation; visual design; functionality; interactivity; innovation; overall experience | No weighting or scoring scale stated on the page. Visual design is to be high quality, accessible and need not be trendy; functionality includes loading speed and working across browsers; the 2025/26 text also asks how AI is used and with what integrity (Webby judging criteria) |
| **Apple Design Awards** | Six categories: Delight and Fun, Inclusivity, Innovation, Interaction, Social Impact, Visuals and Graphics | The 2026 page defines categories only and states no scoring (Apple Developer) |
| **Red Dot Award: Product Design** | Four qualities: function, seduction, use, responsibility | From Peter Zec's *The Form of Success*; each product combines them in different proportions, none can be absent. Responsibility covers sustainability and durability (Red Dot jury page). No weights found |
| **iF Design Award** | Five criteria: idea, form, function, differentiation, sustainability | Sustainability replaced the earlier "impact" criterion from the 2025 award (announced October 2024) and counts for one fifth, equal with the other four (iF). Two judging rounds, and each entry receives a feedback chart. iF's own definitions of each criterion were not retrieved |
| **D&AD Pencils** | Is the idea inspiring; is it brilliantly executed, in that order for most categories (2026 entry kit, reported) | Craft and digital design juries put craft or execution before idea (jury pages, reported). "Relevant to its context" or to the brief is in older D&AD wording (2014 to 2019) and was not confirmed for 2026. Black Pencil work must first win a Yellow; voting is anonymous (reported). Check the current entry kit before quoting |
| **Hackathon or designathon** | No universal rubric. One published example: technical 40%, design 20%, idea 30%, wow 10% (a GitHub event page, one event) | Each event sets its own on its rules page; read it first (convention) |

Notes that change how to prepare:

- **Awwwards weights design and usability at 70% together.** Content is 10%, so a site with an average idea and exceptional craft can outscore a good idea carried badly. Its jury drops outlying scores, which rewards work most judges agree on.
- **An independent study of Webby judging cuts against the Awwwards weights.** An analysis of the judges' scores for about 3,000 sites entered in the 2000 Webby Awards found that the content criterion predicted overall experience best and visual design worst (Sinha, Hearst, Ivory & Draisin 2001, Berkeley; from a search summary and memory, paper not re-read). Grade B: old, one award, but consistent with usability research that visuals alone do not carry work.
- **Red Dot and iF both include responsibility.** Durability, sustainability and honest claims count. An interface judged on those lines should state energy, data and accessibility choices.
- **Apple's categories name an audience value, not a technique.** Inclusivity and Social Impact sit beside Visuals.
- **A weighted rubric is a convention of the organiser.** It tells you where effort pays, not what good design is.

## 5. What winning work shares, and what juries penalise

No jury publishes a causal study of its own winners. What follows is the overlap between published criteria and what jurors say in print (reported), so grade it C.

**What winners tend to share**

- **One clear idea,** stated in a sentence, that every screen serves. D&AD asks first whether the idea is inspiring; Red Dot, whether the product serves a clear purpose.
- **Craft that serves the idea.** D&AD's craft juries weigh craft first and still judge the idea it carries (reported).
- **It works.** Webby lists fast loading, working links and behaviour across browsers and devices. A broken entry loses before taste is considered.
- **A point of view in type, motion and words,** not only layout ([originality.md](originality.md)).
- **Inclusion treated as part of the work,** not an audit: Apple names it a category and Webby asks for accessibility under visual design.
- **A story a juror can retell** after sixty seconds.

**What juries penalise**

- **Effects with no function.** Heavy motion that blocks content, scroll-jacking, and loads that stall on a mid-range phone.
- **Template work:** the tells in [SKILL.md](../SKILL.md) (gradient headline, three identical cards, copy that fits any firm).
- **Claims the work cannot support.** An "intuitive" or "accessible" label with a failed contrast check beneath it.
- **A beautiful first screen and nothing behind it.** Entries that cannot show a second state: empty, error, long content.
- **Unclear brief fit,** which breaks every rubric above: relevance to the brief in older D&AD wording, hackathon "does it solve the stated problem".
- **Unfinished edges:** clipped text, misaligned icons, missing hover or focus.

## 6. The Second Nature scorecard

Ten dimensions, each scored 0 to 4, for a total out of 40. Anchors are given for 0, 2 and 4; use 1 and 3 for work between them. Evidence is what a judge can see, run or measure, not what the maker meant.

| # | Dimension | 0 | 2 | 4 | Evidence to look for |
| --- | --- | --- | --- | --- | --- |
| 1 | **Purpose and simplicity** | The purpose cannot be stated; many competing actions | Purpose clear; some elements not needed now; two or three competing actions | One sentence says what it is for; every element serves it; one primary action per view; nothing could be removed without loss | Squint test; count of primary actions; what the first-run screen asks ([simplicity.md](simplicity.md)) |
| 2 | **Flow and guidance** | Task cannot be completed, or needs guesswork at a step | Completes with a pause or a backtrack; unclear next step in places | Task done with no hesitation; every step has an obvious next move; recovery is one action; defaults remove decisions | A traced task; steps and decisions counted; [guidance.md](guidance.md), [flows.md](flows.md) |
| 3 | **Mental model and discoverability** | People cannot tell where they are or what can be done | Mostly findable; some features hidden or labelled in the maker's words | Where am I, what can I do, how do I go back are visible without reading; labels use people's words; hidden things have a visible hint | First-click on 5 tasks; labels read aloud; [navigation.md](navigation.md), [mental-models.md](mental-models.md) |
| 4 | **Visual craft** | No hierarchy; mixed type, colour and spacing; low contrast | Consistent scale; hierarchy readable; one or two off-system values | One scale each for space, type, radius, colour; hierarchy right at a squint; contrast 4.5:1 or better; concentric corners; alignment held at the edges | Count sizes, colours, radii, left edges; contrast measurement |
| 5 | **Originality and honesty** | Reads as a template; claims or numbers that are untrue | Some distinctive choices; no false claims; generic in places | Covering the logo, only this product fits; type and palette derived from the subject; no invented numbers, reviews or urgency | The cover-the-logo test; [originality.md](originality.md); [engagement.md](engagement.md) for what must not be faked |
| 6 | **Feedback and motion** | Actions get no answer; animations block input | Most actions answered; motion decorative in places; some late presses | Press answered under 100 ms; motion explains cause and effect; interruptible; absent on high-frequency actions; reduced motion honoured | Press every control; open and close overlays twice; throttle |
| 7 | **Accessibility** | Unreachable by keyboard, or contrast and zoom failures | Keyboard works with gaps; most contrast passes; some missing names | All controls reachable and named; visible focus; 44 pt targets; text 4.5:1; large text, reduced motion, dark mode, screen reader pass | Tab through; automated check plus screen reader; [accessibility.md](accessibility.md) |
| 8 | **Performance** | Visible waiting with no signal; frequent jank | Loads acceptably on a fast device; layout shift or jank on a slow one | Layout stable on load; interactions inside the frame budget on a slow device; skeletons in final shape; no unexplained wait | Throttled run; profile; Core Web Vitals; [performance.md](performance.md) |
| 9 | **Words** | Jargon or hype; errors blame the person | Clear mostly; some vague labels; errors say what failed | Every label in the person's words; errors say what happened and what to do; no hype; voice consistent | Read every string; [writing.md](writing.md) |
| 10 | **Detail and finish** | Empty, loading and error states missing; broken at edges | Main states present; some edge cases rough | Empty, loading, error, offline, long and short content, right-to-left, 320 px, tracking and alignment handled | The break-it list in [studio.md §6](studio.md); [details.md](details.md) |

**Reading the total (convention, this library's own bands)**

| Total | Reading |
| --- | --- |
| 0 to 14 | Not ready to show. Fix the lowest dimensions first |
| 15 to 24 | Competent, ordinary |
| 25 to 32 | Good; a jury would consider it |
| 33 to 40 | Exceptional. Scores of 4 should be rare; a perfect 40 is a warning sign of an undemanding judge |

**The number summarises a judgement. It is not a measurement.** Ten dimensions with equal weight is a convention: an inaccessible interface that scores 4 on visual craft is not worth 28. Three scores of 2 and one of 0 hide in a total of 28. Always report the lowest dimension beside the total. Two judges who differ by more than one point on a dimension have found something worth discussing, not an error to average away.

## 7. Rules for scoring

- **Evidence for each score.** Write the screen, the state or the measurement it rests on. A score with no evidence is a mood.
- **Score what is there, not what was intended.** A case study that promises motion not shipped scores the shipped work. Intent informs critique, not the score.
- **A Breaks-trust finding caps its dimension at 1.** Keyboard unreachable caps Accessibility at 1; input blocked during animation caps Feedback and motion at 1; a fabricated number caps Originality and honesty at 1 ([review.md §4](review.md) defines the severities).
- **"Not assessed" is a score of its own.** If the work could not be run, mark Feedback and motion, Performance and Accessibility "not assessed" and say the total is partial. Do not guess a feel from code ([SKILL.md](../SKILL.md)).
- **Score each dimension before the total,** and the total last, so the number does not pull the parts.
- **Anchor with a reference.** Score against the anchors, not against the previous entry in the pile.
- **Round down on doubt.** A 4 means the evidence is there.

## 8. The blank scorecard

```markdown
# Scorecard: <name of work> · <judge> · <date>

Intent in one sentence (from the maker, or "inferred"): …
What was run or seen: (running build / screenshots only / code only), device, width, mode

| # | Dimension | Score 0-4 | Evidence (screen, state, measurement) | Breaks trust? |
| --- | --- | --- | --- | --- |
| 1 | Purpose and simplicity | | | |
| 2 | Flow and guidance | | | |
| 3 | Mental model and discoverability | | | |
| 4 | Visual craft | | | |
| 5 | Originality and honesty | | | |
| 6 | Feedback and motion | | | |
| 7 | Accessibility | | | |
| 8 | Performance | | | |
| 9 | Words | | | |
| 10 | Detail and finish | | | |

Total: __ / 40 (partial if any "not assessed")   Lowest dimension: __
Verdict (one sentence):
Most damaging finding, and the change:
What was not assessed:
```

## 9. Critique in specific settings

| Setting | Do | Skip |
| --- | --- | --- |
| **A portfolio piece** | Judge the thinking shown as well as the screens: the problem, the constraint, the decision, the result. Ask what the designer would change. Score the parts that are the designer's own | Scoring team work as individual craft; praising polish that hides a missing problem statement |
| **A competition entry in ten minutes** | Minute 1: say the idea back in a sentence. Minutes 2 to 5: do the core task once; note every pause. Minutes 6 to 8: break it (empty, error, 320 px, keyboard). Minutes 9 to 10: score, write the verdict and the one change | Reading every page; checking details before the core task works |
| **A production app** | Use real data volumes and the slowest supported device. Trace the three most frequent tasks. Weight Flow, Performance, Accessibility and Words higher in the discussion, even though the scorecard is equal | Judging from the marketing page; comparing to a concept shot |
| **A competitor teardown** | Fix the task first, run it in both products, record steps and decisions. Mark what you saw against what you inferred. Compare on the same ten dimensions | Copying what they do without knowing why; rating what you cannot see (their analytics, their reasons) |
| **A design system** | Score the system as a product for its users, who are designers and developers: documentation, tokens, states, accessibility baked in, versioning. Build one page from it and score that page | Scoring the component gallery by looks only ([systems.md](systems.md)) |

## 10. Writing the critique

- **Verdict first.** Two or three sentences: what works, the one change that would help most, what was not assessed ([review.md §5](review.md)).
- **Most damaging first.** Order by severity, then by how many people meet it. The reader stops after the third item.
- **A specific change.** "Make Save the only filled button and move Cancel to a text button" beats "clarify hierarchy".
- **The effect on a person,** not the rule broken: "a person on a phone cannot reach Next with a thumb".
- **Evidence beside the claim:** the screen, the state, the number.
- **Separate defect from preference.** Mark preferences as "I would" and keep them after the defects.
- **Say what was not assessed,** and why: not run, no device, no screen reader, no real data.
- **Keep praise specific and short.** One true strength helps the maker keep it; padding hides the findings.

## 11. Calibrating taste

Taste is trainable and is checkable against the work of others.

- **Compare against references,** not memory. Keep five pieces you consider excellent for this kind of product and look at them before judging. A judge who has not looked at the best recently scores generously.
- **Name what you respond to** in terms of the work: "the spacing between groups is larger than inside them". "Feels premium" is not a reason.
- **Separate preference from defect.** A defect has a person who is harmed or a rule with a reason. A preference does not. State which one you hold, and rank preferences below defects.
- **Argue the opposite once.** For any strong reaction, write one sentence defending the choice. If you cannot, the criticism is probably sound; if you can, it may be taste.
- **Calibrate with others.** Score five pieces independently, compare, and discuss every gap over one point. Repeat until gaps close (convention, borrowed from inter-rater practice).
- **Keep your own scores over time.** If every score is 3, the scale is not being used.

## 12. Biases in judging

| Bias | What happens | Counter |
| --- | --- | --- |
| **Halo and aesthetic-usability** | Attractive work is judged easier to use, and a strong first screen lifts every score. People rate attractive interfaces as more usable (Kurosu & Kashimura 1995; Tractinsky 1997, grade B: laboratory, small tasks) | Score Flow, Accessibility and Performance from running the task, before looking at the visuals again |
| **Novelty** | An unfamiliar pattern feels original, and a familiar one dull | Ask what the novelty does for the task; separate Originality from Mental model |
| **The judge's own conventions** | What I use daily feels right | Name the convention; ask whether a person without it would cope |
| **Order effects** | Early entries set the anchor; late ones are rushed | Shuffle order per judge; take breaks; re-score the first entry last |
| **Anchoring on the total** | A score once said aloud moves the room | Independent scoring before discussion |
| **Authority and the loud voice** | Seniority outranks evidence | Write scores before speaking; the most junior speaks first (convention) |
| **Confirmation after a failure** | One bug colours everything | Cap the affected dimension, leave the others alone |

Further counters: **rubric anchors** (section 6), **blind review** where the maker's name, studio and tool are removed, and **dropping outliers**, which Awwwards does by removing the three scores furthest from the average. Do not drop an outlier before reading its evidence: it may have found the defect.

## 13. Preparing work for a jury or challenge

A juror sees dozens of entries and spends minutes on each. Make the work legible in that time without making it shallow.

1. **The story in one sentence.** For whom, what task, what changes: "A nurse hands over a shift in under two minutes without losing a note." Put it first on the entry.
2. **The one moment.** Choose the single interaction that shows the idea and make it excellent. Everything else is quieter ([SKILL.md](../SKILL.md), the signature-moment rule).
3. **Show it running.** A recording of the real build, at real speed, plus a live link. A mock-up does not show feedback, performance or states.
4. **Show the unglamorous states:** empty, loading, error, offline, long text, small screen, large text, dark mode, keyboard. These are where most entries fail and where a jury learns the work is real.
5. **State the constraints.** Time, device, data, team, platform. A juror credits what was achieved within them and cannot do so if they are hidden.
6. **Claim only what is verified.** Say "contrast checked at 4.5:1 on text" or "tested with 5 people", not "accessible" or "intuitive". Overclaiming is penalised on every rubric above.
7. **Make the case study short and ordered.**

| Part | Content | Length |
| --- | --- | --- |
| Brief | Who, what task, the constraint | 2 to 3 lines |
| Insight | What you found or decided, and the evidence | 3 to 5 lines |
| Idea | The sentence, then the one moment | One screen |
| Decisions | Three choices, each with the alternative you rejected and why | A line each |
| States | The unglamorous screens | A grid |
| Result | Measured or observed, with the sample and method | A line |
| What I would change | One honest item | One line |

## 14. A time-boxed design-challenge method

The aim in every box is a finished small thing, not a large unfinished one. Cut scope before cutting states.

| Time | Plan |
| --- | --- |
| **2 hours** | 10 min: write the sentence (who, task, feeling) and the one moment. 20 min: three directions in words, pick one with a reason. 60 min: build the one task, real size, real content. 20 min: break it (empty, error, 320 px, keyboard), fix. 10 min: record a 60-second run-through and write the verdict |
| **24 hours** | Hour 0 to 2: frame and subtract; write the flow as text ([flows.md §3](flows.md)). Hour 2 to 8: build the core task end to end. Hour 8 to 10: test with two people, watch, do not explain. Hour 10 to 16: the one moment, all states, accessibility pass. Sleep. Hour 18 to 22: cut one thing, fix the weakest scorecard dimension, performance on a slow device. Hour 22 to 24: case study, recording, submit with margin |
| **One week** | Day 1: research and frame; interview or observe at least five people where possible ([research.md](research.md)). Day 2: structure and flow, a clickable draft. Day 3: build the core and test with five people. Day 4: fix what they found; the one moment. Day 5: states, accessibility, performance. Day 6: score with the scorecard, ideally by someone else; fix the lowest. Day 7: case study, recording, buffer |

- **Two rounds of critique, not three.** The third usually trades one thing for another ([studio.md §5](studio.md)).
- **Spend on the weakest dimension,** not the one you enjoy. A jury scores the lowest part.
- **Reserve the last tenth of the time for submission.** Entries fail to upload, to run or to load more often than they fail on taste (convention).

## 15. Checks

- [ ] The intent (who, task, constraint) is written before any scoring starts.
- [ ] Each of the ten dimensions has a score and a line of evidence.
- [ ] Every score describes what is on screen or measured, not what was planned.
- [ ] Any Breaks-trust finding caps its dimension at 1.
- [ ] Dimensions that could not be assessed are marked "not assessed", and the total says it is partial.
- [ ] The total is reported with the lowest dimension beside it.
- [ ] The verdict comes first, in two or three sentences, with the most damaging finding next.
- [ ] Every finding names a specific change and its effect on a person.
- [ ] Defects and preferences are separated and labelled.
- [ ] Scoring was independent before any discussion, or the critique says it was not.
- [ ] Any weight or criterion quoted for an award comes from its own page and carries the date, or is marked reported or unconfirmed.
- [ ] A competition entry shows the running build, the unglamorous states and the constraints.

Sources: Connor & Irizarry, *Discussing Design* (2015); Lerman & Borstel, *Critical Response Process* (2003); NN/g, ten usability heuristics (reviewed 2024) and severity rating; Wharton et al. 1994; Rodden, Hutchinson & Fu 2010; Shneiderman's golden-rules page; Tognazzini, "First principles of interaction design" (2014); Apple HIG, "Design principles" (June 2026); Awwwards, Webby, Apple Developer, Red Dot, CSS Design Awards and iF pages as read in December 2026; D&AD from search summaries only.
