# Research: finding out what people need and whether a design works

*Methods for learning what people need and whether a design works, so an agent can plan research and a professional can check its rigour.*

[flows.md §10](flows.md) lists the measures of a flow, [critique.md](critique.md) covers expert judgement, and [navigation.md §16](navigation.md) the structure tests (card sort, tree test, first click). This file is the general method: choosing, running, analysing and reporting. [psychology.md](psychology.md) holds the evidence behind the design laws and [accessibility.md](accessibility.md) the standards. Not covered: market research, pricing studies and legal compliance.

**Goes further:** [methods](methods.md) (the method toolbox) · [quantitative-ux](quantitative-ux.md) (sample sizes and statistics) · [canon/interaction-cognition](canon/interaction-cognition.md) (landmark papers, verified).

## Contents

1. Choosing a method by the question
2. Interviews and contextual inquiry
3. Usability testing
4. Sample sizes: the mathematics and the critics
5. Writing tasks and rating severity
6. Heuristic evaluation and cognitive walkthrough
7. Surveys and standard questionnaires
8. Analytics and funnels
9. Experiments
10. Diary studies, field studies, concept tests and quick tests
11. Testing with disabled participants
12. Small-sample statistics
13. Synthesis
14. Research ethics
15. What an AI agent can and cannot do here
16. Reporting findings
17. Common research mistakes
18. Checks

## 1. Choosing a method by the question

Rohrer's landscape (NN/g, "When to use which user-experience research methods") arranges methods on two axes: **attitudinal versus behavioural** (what people say, against what they do) and **qualitative versus quantitative** (why and how, against how many and how much). It adds a third, the context of use. Pick the method from the question, not from what is familiar.

| Question | Stage | Method | Axis |
| --- | --- | --- | --- |
| Who are they, what are they trying to do, what gets in the way? | Discovery | Interviews, contextual inquiry, diary study | Attitudinal and behavioural, qualitative |
| What do they call this, how do they group it? | Exploration | Card sort, open interviews | Attitudinal |
| Will they understand this idea? | Exploration | Concept test, prototype test | Both, qualitative |
| Can they do the task? Where do they stop? | Evaluation | Moderated usability test | Behavioural, qualitative |
| How many can do it, how fast? | Evaluation | Unmoderated or benchmark test | Behavioural, quantitative |
| What do they think of it overall? | Evaluation or monitoring | SUS, SEQ, UMUX-Lite | Attitudinal, quantitative |
| Where do people drop out of this flow? | Monitoring | Analytics, funnels | Behavioural, quantitative |
| Does change B beat A? | Monitoring | Controlled experiment | Behavioural, quantitative |
| Is it broken or against known rules? | Any | Heuristic review, code review | Expert judgement |

- **Behaviour answers "what", attitudes answer "what people believe".** The two disagree, which is why you want both (section 2).
- **Qualitative finds problems; quantitative sizes them.** Do not report a percentage from five people.
- **Use the cheapest method that answers the question.** A heuristic pass before a test removes the obvious faults so the test finds the hard ones.
- **Write the decision first.** "If most people fail step 3, we redesign it" fixes what the study must show. A study with no decision attached produces a report nobody acts on (convention).

## 2. Interviews and contextual inquiry

**Interviews** (Portigal, *Interviewing Users*, 2013): the aim is stories of real events, not opinions about features.

- **Ask about the last time.** "Tell me about the last time you booked a trip" returns what happened; "how do you usually book?" returns a tidied summary.
- **Open, neutral questions.** "What happened next?" "How did you decide?" Not "Do you find the filters useful?", which invites yes.
- **Leading questions** hide the answer in the question ("Don't you think the menu is confusing?"). Rewrite with the opinion removed; test with someone first.
- **Silence is a tool.** Wait three seconds after an answer; the second answer is often the real one (convention).
- **Do not pitch.** Describing your idea makes people polite about it.
- **Interview people who do the task now,** including people who use a competitor or a workaround. Non-users give opinions, not experience.
- **Record with consent, and write the quotes down verbatim.** Interpretation is a separate column.
- **Number:** 5 to 8 per segment is a common starting point; stop when new interviews stop adding new themes (saturation, convention).

**Contextual inquiry** (Beyer & Holtzblatt): watch the work in its place and ask as it happens. It reveals interruptions, tools around the screen, shared documents, other people. Use it when the product serves a workplace or a physical environment. The cost is time, so prefer it for discovery of a new product.

**The gap between saying and doing.** People report what they believe they do, and recollection is edited by memory and social ease. Watch behaviour for what happens; use interviews for why and for what the person wants. Where they disagree, behaviour wins about the past and interviews win about motive (convention).

## 3. Usability testing

A moderated test (Krug, *Rocket Surgery Made Easy*, 2010; NN/g, "Usability testing 101"): a person tries real tasks on the product while a facilitator observes.

| Mode | How | Use for | Limit |
| --- | --- | --- | --- |
| **Moderated, in person or remote** | A facilitator and participant talk live | Finding why; early prototypes; unclear tasks | Time and cost; facilitator influence |
| **Unmoderated** | A tool delivers tasks and records; no facilitator | Larger samples, simple tasks, benchmarks | No follow-up; weak for early or complex work |
| **AI-moderated** | A model asks follow-ups | Simple studies | May not fully observe interaction (NN/g) |

NN/g recommends five participants for a typical qualitative study of one user group and three days as a minimum cycle: plan, test, analyse (NN/g, reported from the page read).

- **Think-aloud** has people narrate while they work. It surfaces thoughts and confusion, and it slows people and changes how they work: concurrent verbalising can alter behaviour and task time (Ericsson & Simon, 1980s; Boren & Ramey 2000, from memory, grade B). Do not take times from a think-aloud session. For times, run unmoderated or retrospective.
- **Test with the real build or a prototype that behaves,** at real speed, with real content and on the device people use.
- **Do not help.** Answering a question changes what you are measuring. Ask "what would you do if I weren't here?" and note the hesitation.
- **Watch for** hesitation, backtracking, silence, a wrong-first-click, words not in the interface, and the point where people give up.
- **Recruit the people who will use it,** not colleagues. Screen on behaviour ("booked travel online in the last 3 months"), not on job title.
- **Run a pilot** with one person to catch broken tasks and tech before the real sessions.
- **Observers** watch live and write down observations, not solutions; hold a debrief the same day while memory is fresh (Krug).

## 4. Sample sizes: the mathematics and the critics

**The model** (Nielsen & Landauer 1993). If each person independently finds a given problem with probability L, the share of problems found by n people is 1 − (1 − L)^n. Across the projects they studied, L averaged about 31%. With that value:

| n | Share found | 
| --- | --- |
| 3 | 67% |
| 5 | 84% |
| 10 | 98% |

(Computed from the formula with L = 0.31; Nielsen's article states the 31% average and rounds five people to 85%.) His advice follows from it: test with five, fix, then test again, rather than one large round; he puts the number needed to find all the problems at 15 or more (NN/g, "Why you only need to test with 5 users", 2000).

**The critics, and what they add**

- **L varies.** Spool & Schroeder (2001) tested websites with open-ended tasks and found five people uncovered only about 35% of the problems found by a much larger group (from memory, grade B). When tasks are open or the site is large, L is lower and more people are needed.
- **Samples of five vary widely.** Faulkner (2003), drawing random groups of five from 60 people, found some groups discovered about 55% of problems and some nearly all (99%), with a mean near 85% (grade B: one product). Five is an average, not a guarantee.
- **Problems differ in findability.** A model with one L for all problems overstates the share found; rare problems stay hidden (Caulton 2001, from memory).
- **The result is "problems found", not "problems that matter".** A test of five can miss a problem that hurts one person in ten.

**What this means in practice**

- **Five per user group per round** is enough to find the common, severe problems of a narrow scope, if you then fix and retest. It is not a measurement of how many people succeed.
- **Several distinct groups** (new and experienced, two roles) need five each.
- **Broad products or open tasks** need more people or more rounds (the Spool & Schroeder case).
- **Quantitative studies** need larger samples: NN/g's older pages suggest at least 20 for a quantitative usability study and 39 for stable eye-tracking heatmaps; its current summary recommends about 40 for most quantitative studies (NN/g, "summary of quantitative sample sizes"). Precision grows with the square root of n, so quadrupling the sample halves the interval.
- **Surveys, card sorts, tree tests:** 15 per group for an open card sort (NN/g); about 50 or more for a quantitative tree test (convention); hundreds for a survey of small differences.

## 5. Writing tasks and rating severity

**Tasks**

- **A realistic goal in the person's words, with just enough context:** "You are going to a friend's wedding in Lisbon in May. Find a hotel under 150 euros a night that has free cancellation." Not "Use the filter to find a hotel under 150 euros", which names the control.
- **Do not use the interface's labels** or the answer; labels turn a findability test into a reading test (NN/g, tree testing makes the same point).
- **One goal per task,** with a clear end, and a measurable success: found the right item, completed the booking.
- **Order from easy to hard,** or counterbalance orders across people, so one task does not prime another.
- **Have participants read the task aloud** so you know they read it all and which task is in progress (NN/g).
- **Avoid hypotheticals** ("Would you use this?"). They predict poorly (Section 2).

**Severity.** Rate each problem on frequency, impact and persistence (NN/g, how to rate severity): 0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 catastrophe. Rate independently, then reconcile; present the ratings with the evidence. A problem seen by one of five people can still be a 4 if it loses data. See [critique.md §3](critique.md) and the mapping to this library's three severities in [review.md §4](review.md).

## 6. Heuristic evaluation and cognitive walkthrough

**Heuristic evaluation** (Nielsen & Molich 1990): evaluators inspect an interface against a list of principles, alone, then pool findings.

- **Procedure:** each evaluator goes through the interface at least twice, once to get the flow, once to inspect elements against the ten heuristics ([critique.md §3](critique.md)), recording each problem with the heuristic violated, the location and a severity. Then merge and de-duplicate.
- **Number of evaluators:** Nielsen and Molich found single evaluators found only a minority of problems and recommended three to five, who found most (from memory, grade B). More evaluators with different backgrounds find more than the same number of similar ones.
- **The evaluator effect** (Hertzum & Jacobsen 2001): different evaluators using the same method on the same system report substantially different sets of problems: across eleven studies of heuristic evaluation, cognitive walkthrough and think-aloud testing, average agreement between any two evaluators ranged from 5% to 65% (grade B: a review, with small studies behind it). Consequences: use more than one evaluator, report who evaluated, and treat the list as a sample of problems, not the full set.
- **Heuristic evaluation predicts; it does not observe.** It over-reports cosmetic issues and misses problems from the task and the person's knowledge. Pair it with testing.

**Cognitive walkthrough** (Wharton et al. 1994): for each step of a task, ask four questions: will the person try to achieve the right effect; will they notice the correct action is available; will they connect it with their goal; will they see progress after acting. A "no" is a finding. Write the task, the correct action sequence, and the expected knowledge of the person first. Best for new users and rarely used flows. Do it with the person's knowledge in mind, not the designer's. A common error is to answer for yourself.

## 7. Surveys and standard questionnaires

**Standard questionnaires**

| Instrument | What | Scoring and benchmark |
| --- | --- | --- |
| **SUS** (System Usability Scale, Brooke 1996) | 10 statements, 5-point agreement | Odd items: response minus 1. Even items: 5 minus response. Sum, times 2.5, for 0 to 100. The average across about 500 studies is 68; above 80.3 is the top 10% (an "A") and below 51 the bottom 15% ("F") (MeasuringU). It is not a percentage |
| **SEQ** (Single Ease Question) | One item after a task: "Overall, how difficult or easy was the task?", 7 points | The average is about 5.5 (Sauro; the figure used in [flows.md §10](flows.md)) |
| **UMUX-Lite** | Two 7-point items on whether the product meets requirements and is easy to use | Short enough for a product; score it on a 0 to 100 scale ([quantitative-ux.md](quantitative-ux.md) has the scoring and its sources) |
| **NPS** | "How likely are you to recommend…", 0 to 10; promoters 9 to 10 minus detractors 0 to 6 | See critique below |
| **CSAT** | "How satisfied were you with…", often 1 to 5 | Share answering 4 or 5; tied to a moment, not a product |

- **SUS is reliable with small samples but imprecise:** the score has a confidence interval that is wide below about 12 to 20 people. Report the interval (MeasuringU, from the page read: small samples give imprecise estimates, so compute an interval).
- **Use SUS after a task session, on a whole product,** not on a single page. Use SEQ after each task.
- **NPS critique.** The 11-point scale is collapsed to three bands with cut-offs that were chosen, not derived. Later work found the score no better at predicting growth than other satisfaction measures, and it says nothing about why (Keiningham et al. 2007; from memory, grade B). It also does not measure usability of a flow ([flows.md §10](flows.md)). If a business needs it, run it as a relationship measure with an open "why" and never as a design measure.
- **CSAT** captures the feeling about one event. It is sensitive to what the person was just asked and what happened a minute earlier.

**Question-writing rules**

- **One idea per question.** "How fast and easy was it?" is two.
- **Neutral wording,** no loaded words ("how much did you enjoy").
- **Balanced scales,** with labelled ends, the same direction throughout.
- **Offer "not applicable" and "don't know"** so people do not invent answers.
- **Ask about behaviour in a recent period,** not typical or future behaviour: "In the last week, how many times…".
- **Put sensitive and demographic questions last,** and make them optional.
- **Keep it short.** Each question lowers completion; ask only what will change a decision.
- **Pilot it.** Watch two people answer aloud; fix the questions they read differently.
- **A response is not a population.** Say who answered and who did not; opt-in surveys over-represent the very satisfied and the very angry.

## 8. Analytics and funnels

Analytics show what people do at scale and nothing of why.

- **Instrument by step, not by page:** one event for entering each step, completing it, and each error, with the person (anonymous id), the time and the variant. The step list should match the flow in [flows.md §3](flows.md).
- **Per-step drop-off** locates where the flow leaks. A step with the biggest drop is a place to watch people, not a place to guess a fix.
- **Segment before concluding.** The same funnel differs by device, new or returning, channel, language and ability. An average hides one group failing.
- **Pair numbers with observation.** A drop at the address step might be a bug on one browser, a confusing label or a person checking their wallet. The numbers cannot say which.
- **Vanity metrics** rise whatever you do: total sign-ups, page views, downloads. A useful metric is a ratio or a rate that a decision can change (task completion rate, time to first success, week-4 return among people who completed the first task) and it names its denominator. HEART (Rodden et al. 2010) helps to choose: for each of happiness, engagement, adoption, retention and task success, write a goal, a signal and a metric.
- **Measure outcomes the person wanted,** not time in the product. More time is not more value; a task finished faster is a success ([engagement.md](engagement.md)).
- **Check the data for quality:** bot traffic, duplicated events, consent opt-outs, ad blockers, and clock errors. A funnel with 20% unlogged traffic is a different funnel.

## 9. Experiments

A controlled experiment (A/B test) randomly assigns people to variants and compares a metric (Kohavi, Tang & Xu, *Trustworthy Online Controlled Experiments*, 2020).

**Design**

- **Hypothesis in one sentence:** "Replacing the five-step form with a single page will raise completion rate because it removes three transitions."
- **One primary metric,** chosen before the test, that the change is meant to move. Add **guardrail metrics** that must not get worse: errors, load time, support contacts, refunds, accessibility complaints.
- **Randomise by person,** not by session or page view, so a person sees one variant.
- **Sample size and power.** Choose the smallest effect worth acting on (the minimum detectable effect), the baseline rate and the variance, and compute n before starting. A rule of thumb for 80% power and a 5% significance level is n ≈ 16σ² / δ² per variant, where σ² is the variance and δ the difference to detect (van Belle, *Statistical Rules of Thumb*; Kohavi et al.; worked through in [quantitative-ux.md](quantitative-ux.md)). Detecting a 1% relative change on a small rate needs many thousands per variant.
- **Run whole weeks,** at least one, to cover the weekly cycle, and until the planned size.

**Where tests go wrong**

| Pitfall | What happens | Counter |
| --- | --- | --- |
| **Peeking** | Stopping as soon as the p-value dips below 0.05 inflates false positives far beyond 5% | Fix the sample size in advance, or use sequential methods designed for continuous monitoring |
| **Sample ratio mismatch (SRM)** | The split of people between variants differs from the design (50/50 planned, 50.6/49.4 seen at large n). It signals a bug in assignment or logging | Check the ratio with a chi-squared test first; if it fails, discard the result and find the bug (Kohavi et al.) |
| **Novelty and primacy effects** | A new design wins early because it is new, or loses because people have to relearn | Run longer; look at the trend over time; segment new against returning |
| **Twyman's law** | Any figure that looks interesting or different is usually wrong (attributed to Tom Twyman; Kohavi et al.) | Treat a surprisingly large win as a prompt to check for an error |
| **Multiple comparisons** | Many metrics and segments produce some significant ones by chance | One primary metric; correct or treat others as exploratory |
| **Interference** | People in one variant affect another (marketplaces, social) | Randomise by cluster |
| **Confusing statistical and practical significance** | A tiny, certain effect is not worth shipping | Decide the minimum worthwhile effect first |

**When not to test.** Too few people to reach the sample size in reasonable time; a change that fixes a defect (a broken button); a legal or accessibility requirement; a change whose effect shows only over months. Use qualitative research, or ship and monitor. Do not test a design you would be ashamed of if it won, such as a deceptive pattern: a conversion win from a trick is a harm with a number attached ([engagement.md](engagement.md)).

## 10. Diary studies, field studies, concept tests and quick tests

- **Diary studies:** people log events as they happen, over days or weeks (a note, a photo, a short form). Use for infrequent, long-running or cross-context behaviour (a health routine, travel planning). Cost: dropout, and the logging changes behaviour; keep entries under a minute and follow with an interview.
- **Field studies:** observing in the real setting (shop floor, home, car). Strong ecological validity; costly and hard to standardise.
- **Concept and prototype tests:** show a rough idea or a clickable prototype and watch for understanding: what they think it is, who it is for, what they expect next. A prototype test reveals comprehension and flow, not demand. People say they would use things they would not.
- **Five-second test:** show a screen for five seconds, then ask what they remember or what the page is for. It measures first impression and the clarity of the main message. Limits: it says nothing about tasks, and people recall what the question primes.
- **Preference test:** people pick between two designs. It measures stated preference, which depends on visual appeal and is weakly linked to performance. The faster-looking option often loses on speed ([critique.md §12](critique.md), aesthetic-usability). Use only for choices between brand or tone, never for usability.
- **First-click and tree tests:** in [navigation.md §16](navigation.md).
- **Surveys inside the product (intercepts):** one question, at a natural pause, with an exit. Interrupting a task for feedback costs the task.

## 11. Testing with disabled participants

- **Test with people who use assistive technology,** not only with an automated checker, which misses much: ten free tools together missed 29% of 143 planted barriers (GDS 2017), and a vendor's own audit data credits automation with 57% of issues by volume, fewer by criterion (Deque 2021; [accessibility.md §16](accessibility.md)). Include screen reader, magnification, switch and voice control users, people with cognitive and motor differences, and people who are deaf or hard of hearing.
- **Recruit through organisations and services** that work with those communities, pay at a fair rate, and allow more time per session (conventional advice: 1.5 times).
- **Let people use their own device and settings.** Their set-up (screen reader, speed, voice) is the product's real context; lab equipment is not.
- **Check access before the session:** a quiet room, step-free access, captions and a screen-reader-friendly consent form, and the video link tested with their tools.
- **Do not generalise from one person.** One screen reader user does not represent screen readers; report the technology and version.
- **Test the whole task, including sign-in and error recovery,** where inaccessible flows most often fail.
- **Pay attention to effort,** not only success: a person who completes a task after 20 minutes of workaround has not succeeded in a useful sense.
- **Standards.** WCAG 2.2 is the baseline for conformance testing; usability testing with people finds what conformance does not ([accessibility.md](accessibility.md)).

## 12. Small-sample statistics

Small samples are normal in design research. They need honest arithmetic, from Sauro & Lewis (*Quantifying the User Experience*, 2nd ed. 2016).

- **Task times are right-skewed,** because some people take much longer. The arithmetic mean is pulled up by outliers. For small samples (roughly under 25), the geometric mean is a better estimate of the typical time; for larger ones the median or the mean of log times (Sauro & Lewis; from memory). Report the median beside it. Use the same method when comparing.
- **Completion rate with a small sample needs an interval.** 4 of 5 succeeding does not mean 80% will. The adjusted-Wald (Agresti-Coull) interval adds about two successes and two failures before computing a normal-approximation interval, and is the one Sauro & Lewis recommend for most usability sample sizes (from memory; MeasuringU describes the +2 and +4 form). The snippet uses the exact z² adjustment, which for 95% is close to +2 and +4:

```js
// Adjusted-Wald (Agresti-Coull) interval for a completion rate. Run in Node 18+.
function adjustedWald(successes, trials, z = 1.96) {
  const n = trials + z * z;
  const p = (successes + (z * z) / 2) / n;
  const margin = z * Math.sqrt((p * (1 - p)) / n);
  return { p, low: Math.max(0, p - margin), high: Math.min(1, p + margin) };
}
const geometricMean = (xs) => Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / xs.length);

console.log(adjustedWald(4, 5));    // p 0.670, 95% interval 0.360 to 0.980
console.log(adjustedWald(40, 50));  // p 0.779, 95% interval 0.668 to 0.889
console.log(geometricMean([30, 45, 60, 90, 200]).toFixed(1)); // 68.0 (seconds)
```

(Run this session; output as shown. The interval for 4 of 5 spans 36% to 98%: five people tell you the task is not hopeless, nothing more.)

- **Compare against a benchmark** (for example 78% success) by checking whether the interval excludes it, not by comparing point estimates.
- **Small-sample confidence for means** uses the t distribution, with a multiplier above 2 (MeasuringU), not 1.96.
- **Report the n** next to every number. "80% (4 of 5)" is honest; "80%" is not.
- **Effect sizes and intervals** over p-values in design reports: they say how much and how sure.

## 13. Synthesis

- **Affinity mapping.** Write each observation on its own note, in the person's words with an id. Group by similarity without labels, then label each group with the finding. Keep the notes; a group label with no notes behind it is an opinion.
- **Jobs to be done.** Frame the need as a situation, motivation and outcome: when I'm in this situation, I want to do this, so that I get this result ([SKILL.md](../SKILL.md), the frame step). It focuses on the progress people seek rather than demographics. Use it for opportunities and priorities, and still test the solution.
- **Personas** summarise segments of behaviour and goals. The critique: invented demographic detail (a name, a photo, a hobby) encourages stereotype, adds no decision value, and invites the team to design for the persona's imagined tastes; a persona without data is fiction (Cooper's goal-directed personas depend on research; Chapman & Milham 2006 set out the methodological objections, from memory). Use goals, contexts and constraints; leave out the stock photo. Make claims only from data and state the n.
- **Journey maps** lay out a person's steps over time with what they do, think and feel, and the pain points. They make a whole experience visible across channels. A map built without observing people is a map of the team's beliefs; mark the evidence behind each stage.
- **Prioritise by severity, frequency and effort,** not by who spoke loudest. A short table of findings, each with evidence, severity and the decision it informs, is the output.
- **Separate observation, inference and recommendation** in the notes so that each can be challenged (section 16).

## 14. Research ethics

- **Informed consent, in plain words,** before anything starts: what you will do, what is recorded, who sees it, how long it is kept, that they can stop at any time, and what they get. Get it in writing or on the recording. Children and vulnerable people need extra care and a guardian's consent.
- **Collect the least data that answers the question.** No names on notes if an id will do. Keep recordings in access-controlled storage, delete after the agreed period, and strip identifiers from clips shared more widely.
- **Privacy law applies:** GDPR and similar regimes require a lawful basis, retention limits and the right to withdraw. Check with the organisation's privacy lead (not legal advice).
- **Incentives** should be fair for time, not so large that people say what they think you want. Pay regardless of how the session goes, including if a person stops early.
- **No deception without debrief.** A test with a faked system (Wizard of Oz) is fine if people are told afterwards.
- **Recordings and AI tools.** Say if a transcript will be processed by an AI service, and confirm the provider's data terms allow it.
- **Do not harm.** Stop a session if a person is distressed. Do not test people with a product that could deceive or injure them without safeguards.
- **Report honestly,** including what did not work and the people you could not reach.

## 15. What an AI agent can and cannot do here

**It can**

- Plan a study: turn a decision into questions, choose a method from section 1, write the screener, tasks, script and consent text, and compute sample sizes and intervals (section 12).
- Write interview guides and survey questions and check them for leading, double-barrelled and loaded wording.
- Analyse what it is given: transcripts, notes, survey exports, funnel data. It can code themes, count, cross-tabulate and draft a findings table, with the quotes beside each claim so a person can check them.
- Run a heuristic review, a cognitive walkthrough on a described flow, a code audit ([review.md](review.md)) and effort models (`scripts/effort.mjs`).
- Draft the report in the form of section 16.

**It cannot**

- **Substitute for observing real people.** It has not seen anyone hesitate, misread a label or give up. An agent's predictions of what people will do are expert judgement of the heuristic kind (section 6), with its known misses.
- **Verify what it has not been given.** It cannot know a funnel's real numbers, the people in a sample, or what a participant meant.
- **Simulate participants.** Synthetic "users" generated by a model reflect the model's text, not people's behaviour, and should never be reported as findings. Use them, if at all, to rehearse a script.
- **Establish feel,** performance on a device or a real screen reader experience without running them ([SKILL.md](../SKILL.md)).

When an agent plans research, it should say plainly which findings are predictions to be tested with people and which come from observed data.

## 16. Reporting findings

- **Lead with the answer to the decision question,** in two or three sentences, then the evidence.
- **Separate observation, inference and recommendation.** Observation: "4 of 5 did not open the Filters panel." Inference: "the icon does not read as filters." Recommendation: "Label it." Each can be wrong in a different way.
- **Give severity, frequency and evidence per finding:** a rating (section 5), how many of how many, and a quote or clip.
- **Report the sample:** who, how many, how recruited, what task, what device, when. A reader needs it to judge the claim.
- **Give intervals,** not bare percentages (section 12), and avoid percentages for n under about 10; write "4 of 5".
- **Say what was not tested** and what the study cannot show.
- **One finding, one change,** specific enough to act on ([critique.md §10](critique.md)).
- **Keep praise honest and short.** What worked is also a finding: it tells the team what to keep.
- **Show people,** a ten-second clip of someone struggling persuades more than a paragraph.
- **Mark confidence:** confirmed (seen several times, in more than one source), probable, a hypothesis to test.

## 17. Common research mistakes

| Mistake | Why it hurts | Fix |
| --- | --- | --- |
| No decision attached to the study | A report no one uses | Write the decision and the threshold first |
| Asking people what they want | They predict poorly and design by committee | Observe the task; ask about the last time |
| Leading questions and hints | The answer is the facilitator's | Neutral wording; pilot; do not help |
| Testing colleagues or friends | They know too much and are polite | Recruit real users; screen on behaviour |
| Five people, then a percentage | A small sample cannot support a rate | Say "4 of 5"; give an interval; use more people for numbers |
| One round only | Fixes are untested | Test, fix, test again |
| Averaging task times from a think-aloud session | Talking changes the pace | Time unmoderated sessions |
| Reporting preference as usability | Looks and speed diverge | Test the task |
| Peeking at an A/B test | Inflated false positives | Fixed sample or sequential method |
| Ignoring sample ratio mismatch | A bug may drive the result | Check SRM first |
| Believing a surprising win | Twyman's law | Check for errors before announcing |
| Vanity metrics | They rise whatever you do | Rates tied to the task and a denominator |
| NPS as a design measure | It says nothing of the flow | Task success, SEQ and observed behaviour |
| Personas with invented detail | Stereotype in place of data | Goals, contexts and constraints from research |
| An accessibility check with only a tool | Misses many real barriers | Test with assistive-technology users |
| Reporting only what worked | Hides the risk | Report limits and failures |
| A synthetic user presented as evidence | A model is not a person | Label as a rehearsal, not a finding |

Sources: Rohrer (NN/g, methods landscape); Sauro & Lewis, *Quantifying the User Experience* (2nd ed. 2016); Krug, *Rocket Surgery Made Easy* (2010); Portigal, *Interviewing Users* (2013); Hall, *Just Enough Research* (2013); Kohavi, Tang & Xu, *Trustworthy Online Controlled Experiments* (2020); Nielsen & Landauer 1993; Faulkner 2003; Spool & Schroeder 2001; Hertzum & Jacobsen 2001; Wharton et al. 1994; ISO 9241-11 (effectiveness, efficiency, satisfaction in a context of use) and ISO 9241-210 (human-centred design process); NN/g and MeasuringU pages read December 2026.

## 18. Checks

- [ ] The study begins with a written decision and the question that informs it.
- [ ] The method is chosen from the question, and its axis (attitudinal or behavioural, qualitative or quantitative) is stated.
- [ ] Participants are recruited from the real audience and screened on behaviour; the sample and its limits are reported.
- [ ] Tasks describe goals in the person's words, without the interface's labels, and each has a defined success.
- [ ] Interview questions ask about specific past events and contain no hidden opinion.
- [ ] No percentage is reported from fewer than about 10 people; completion rates carry an interval.
- [ ] Task times use the geometric mean or median for small samples and do not come from think-aloud sessions.
- [ ] SUS is scored by the 0 to 100 procedure, compared with 68 and reported with an interval; NPS is not used as a design measure.
- [ ] Experiments name a primary metric and guardrails, fix sample size before starting, and check sample ratio mismatch first.
- [ ] Findings separate observation, inference and recommendation, each with severity, frequency and evidence.
- [ ] Consent, storage, retention and incentives are written down; recordings are protected.
- [ ] Accessibility is tested with assistive-technology users, not only a tool.
- [ ] Anything an agent predicted without observing people is labelled as a prediction.
