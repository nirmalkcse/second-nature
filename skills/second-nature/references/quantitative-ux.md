# Quantitative UX: numbers for design decisions

*How to choose a metric, size a study, compare two designs, run an A/B test, benchmark, survey and report the result with its uncertainty, with the formulas, worked numbers and a calculator that runs in Node.*

[research.md](research.md) chooses the method and covers the qualitative side, five-user testing and the basics of small-sample statistics (section 12); [methods.md](methods.md) holds the wider toolbox and [flows.md](flows.md) section 10 the measures of a single flow. This file is the arithmetic and the judgement around it: which number answers which decision, how many people it needs, and how to say what it does and does not show. Charts of results follow [dataviz.md](dataviz.md); retention and engagement targets follow the limits in [engagement.md](engagement.md). Not covered: pricing research, market sizing, causal inference from observational data beyond the warnings in section 11.

## Contents

1. Choose the metric from the decision
2. Questionnaires: SUS, SEQ, UMUX-Lite, SUPR-Q and NPS
3. Product metrics with HEART
4. Estimating a rate and planning the sample
5. Task times
6. Comparing two designs in a study
7. A/B tests: power and minimum detectable effect
8. A/B tests: what breaks them
9. Benchmarking
10. Surveys that measure something
11. Funnels and analytics
12. The calculator
13. Reporting with honest uncertainty
14. Checks

## 1. Choose the metric from the decision

Write the decision first ("if fewer than 70% complete checkout unaided, we redesign step 3"), then pick the number that settles it. A metric with no decision attached gets collected and ignored (convention).

| Decision | Metric | Data type | Analyse with |
| --- | --- | --- | --- |
| Can people do it at all? | Task success (binary, criteria written beforehand) | Proportion | Adjusted-Wald interval (section 4) |
| Is it efficient? | Time on task, successful attempts only | Skewed continuous | Geometric mean, log-t interval (section 5) |
| Where does it go wrong? | Errors per task, error-free rate | Count, proportion | Rate with interval; list each error type |
| Did this task feel easy? | SEQ after each task | 7-point rating | Mean with t interval (section 2) |
| Is the whole product usable? | SUS, or UMUX-Lite where time is short | 0–100 score | Mean with interval; norms (section 2) |
| Does the product keep serving people? | HEART metric chosen per goal | Rates over time | Cohort curves (sections 3 and 11) |
| Did change B beat A in live use? | One primary rate or mean per person | Proportion or mean | A/B test (sections 7 and 8) |
| Are we better than last release or a rival? | The same task set, same metrics | Mixed | Benchmark (section 9) |

- **One primary metric per decision.** Several primary metrics let the team pick the winner afterwards; extra metrics are guardrails or exploration.
- **Behaviour before attitude.** Success and time say what happened; ratings say how it felt. Collect both, and when they disagree, report both rather than averaging them away.
- **Name the denominator.** "Completion rate" of whom: everyone who opened the form, or everyone who started typing? A rate whose base shifts between reports cannot be compared.
- **Measure per person, not per page view.** Repeat visitors otherwise count many times and the variance is understated (Kohavi, Tang & Xu 2020).

## 2. Questionnaires: SUS, SEQ, UMUX-Lite, SUPR-Q and NPS

Use a validated instrument word for word. Rewording an item, changing the scale or dropping items breaks the link to the published norms, which is the main reason to use a standard one (convention).

| Instrument | Items and scale | Score | Reference point |
| --- | --- | --- | --- |
| **SUS** (Brooke 1996) | 10 alternating statements, 5 points | Odd items minus 1, 5 minus even items, sum × 2.5 | About 68 is average (MeasuringU, as in [research.md](research.md) section 7) |
| **SEQ** | 1 item after each task, 7 points | The rating | About 5.5 is average (MeasuringU) |
| **UMUX-Lite** (Lewis, Utesch & Maher 2013) | 2 items, 7 points: capabilities meet my requirements; easy to use | ((ease − 1) + (useful − 1)) / 12 × 100 | Read on the SUS scale |
| **SUPR-Q** (Sauro 2015) | 8 items on usability, trust, appearance, loyalty | Raw or percentile | Percentile norms are licensed by MeasuringU (reported) |
| **NPS** (Reichheld 2003) | 1 item, 0–10 | % 9–10 minus % 0–6 | Industry tables vary by source |

- **UMUX-Lite scoring changed.** The 2013 paper offered a regression (0.65 × score + 22.9) to align means with SUS; later work by Lewis and Sauro found plain linear interpolation corresponds better, especially for above-average products (MeasuringU). Use the linear form and say which one you used. The number of response points matters little: with 242 panel members rating a recent website, 5-, 7- and 11-point versions all tracked SUS, the 3-point version was weaker, and the standard 7 points remains the recommendation (Lewis, *Human Factors* 2019; grade B, one sample).
- **SUS is a whole-product measure** taken after a session, not a page rating; SEQ is per task. Running SUS on a prototype of three screens produces a number with no norm behind it.
- **NPS is a relationship measure, not a design measure.** Keiningham, Cooil, Andreassen and Aksoy (2007, *Journal of Marketing*) used 21 firms and more than 15,500 interviews and could not replicate the claim that it predicts growth better than other satisfaction measures (grade B against the original claim). Collapsing eleven points to three bands also throws away information and widens the interval. If the business requires it, pair it with an open "why" and never use it to compare two designs.
- **Write your own item only when no instrument fits,** then pilot it, check internal consistency across items (Cronbach's alpha, with 0.70 a common floor: convention) and keep the wording fixed afterwards.

## 3. Product metrics with HEART

HEART (Rodden, Hutchinson & Fu, CHI 2010; grade C, a framework from practice at Google) gives five categories, each taken from **goal** to **signal** to **metric**. Pick the one or two categories the project is meant to move; filling all five produces a dashboard nobody acts on.

| Category | Goal (booking app example) | Signal | Metric |
| --- | --- | --- | --- |
| Happiness | People feel booking is easy | In-product SEQ after booking | Mean SEQ per week, with interval |
| Engagement | Only where repeat use is the value | Bookings per active person | Median per person per month |
| Adoption | New people book soon after signing up | First booking event | % booking within 7 days of sign-up |
| Retention | People come back for the next trip | Booking in a later period | % of a monthly cohort booking again within 90 days |
| Task success | Booking completes without help | Confirmation without support contact | Completion rate per started booking; errors per booking |

- **Engagement is not automatically good.** Time in product and sessions per day reward compulsion; count it only where more use means more value to the person, and pair it with a task-success or happiness metric ([engagement.md](engagement.md)).
- **Add a counter-metric to each target:** support contacts, refunds, cancellations, accessibility complaints. A target without one is optimised at someone's expense.
- **Use per-person medians or rates,** not totals: totals grow with traffic whatever the design does.

## 4. Estimating a rate and planning the sample

A completion rate from a study is an estimate of the rate in the population. Report it with an interval. Sauro and Lewis (2005, HFES) compared binomial intervals and recommend the **adjusted-Wald** interval for most usability sample sizes; MeasuringU says it gives the best coverage below about 150 people (grade B: simulation studies by the method's proponents, consistent with Agresti & Coull 1998).

Add z²/2 successes and z² trials (at 95%, about 1.92 and 3.84), then apply the ordinary formula: p̃ = (x + z²/2) / (n + z²), interval p̃ ± z √(p̃(1 − p̃) / (n + z²)).

| Observed | 95% interval (computed with section 12) | What it supports |
| --- | --- | --- |
| 4 of 5 | 36% to 98% | Not hopeless; nothing more |
| 18 of 20 | 69% to 98% | Most people can do it |
| 45 of 50 | 78% to 96% | A benchmark-grade estimate |
| 0 of 8 | 0% to 37% | Zero failures do not mean zero failure rate |

- **Point estimate:** when you have no prior idea of the rate, MeasuringU's calculator reports the LaPlace estimate (x + 1) / (n + 2); for observed rates between 50% and 90% the plain x/n is fine (Lewis & Sauro 2006). Report the observed count beside either.
- **Planning the sample** for a margin E: n = z² p(1 − p) / E² − z² (the adjusted-Wald interval solved for n; use p = 0.5 when unknown). At 95%: ±10 points needs **93** people at p = 0.5 and **58** at p = 0.8; ±5 points needs **381** at p = 0.5.
- **Halving the margin costs four times the people.** Choose the margin from the decision: if the threshold is 70% and you expect 85%, ±10 points is enough; if you expect 72%, no affordable study will settle it.

## 5. Task times

Task times are right-skewed: most people cluster, a few take far longer. The arithmetic mean follows the slow tail.

- **Below about 25 people, report the geometric mean** (average the log times, transform back). In Sauro and Lewis's simulation over 61 tasks and samples of 2 to 25, it had 13% less error and 22% less bias than the sample median (Sauro & Lewis, CHI 2010; MeasuringU; grade B). Above about 25, the median is adequate.
- **Interval on log times:** mean of logs ± t(n − 1) × sd / √n, then exponentiate. Nine times (34, 41, 52, 58, 66, 71, 90, 120, 185 s) give a geometric mean of 69.8 s, 95% interval 46.5 to 104.8 s (computed, section 12). The interval is asymmetric because the data are.
- **Successful attempts only** for efficiency, stated in the report (convention); failed attempts belong in the success rate, and including them mixes two questions.
- **Never take times from think-aloud sessions:** talking slows people ([research.md](research.md) section 3). Use unmoderated or silent moderated sessions.
- **Compare times with a t-test on log times,** paired if the same people did both designs. Show the individual times as a dot plot; five dots tell more than one bar.
- **Predicted times** from keystroke-level models are a check, not a measurement: `node scripts/effort.mjs` ([effort.md](effort.md)).

## 6. Comparing two designs in a study

| Design | Assign | Fits | Cost |
| --- | --- | --- | --- |
| Between-subjects | Each person sees one design | Learning would carry over; long tasks | Needs more people: individual differences add noise |
| Within-subjects | Each person sees both, order counterbalanced | Short tasks, preference, rating comparisons | Order and learning effects; counterbalance and check order |

**Two success rates, different people:** use the **N−1 two-proportion test** (the N−1 chi-square, recommended by Campbell 2007 and adopted by MeasuringU) when every expected cell count is at least 1; otherwise use Fisher's exact test. Worked: 18 of 20 against 11 of 20 gives a difference of 35 points, z = 2.45, p = 0.014. 9 of 10 against 6 of 10 gives p = 0.13: not "no difference" but "not detected with 20 people".

**Two success rates, same people:** McNemar's exact test on the pairs who succeeded on one design and failed on the other; the concordant pairs carry no information about the difference.

**Ratings and times:** two-sample t-test (Welch's form, which does not assume equal variances) between people; paired t-test within people. Report the **difference with its interval**, not only the p-value: "SUS 7 points higher (95% CI 1 to 13)" tells a reader the size and the uncertainty.

- **Set the smallest difference worth acting on before the study.** A significant 1-point SUS gain is real and worthless; a non-significant 12-point gain from 10 people is a reason to test more, not to stop.
- **A preference test is not a performance test.** People often prefer the design they did worse on ([research.md](research.md) section 10).

## 7. A/B tests: power and minimum detectable effect

Fix four numbers before launch: the baseline rate, the **minimum detectable effect** (MDE: the smallest change worth shipping), the significance level (two-sided 0.05 is the convention) and the power (0.80 is the convention). Then compute people per variant:

n = (z₁₋α/₂ + z₁₋β)² × [p₁(1 − p₁) + p₂(1 − p₂)] / (p₁ − p₂)²

The shortcut n ≈ 16σ² / δ² per variant, with σ² = p(1 − p) for a rate, gives nearly the same answer (Evan Miller; Kohavi, Tang & Xu 2020).

| Baseline → target | Relative lift | People per variant (computed) |
| --- | --- | --- |
| 10% → 11% | +10% | 14,749 |
| 10% → 12% | +20% | 3,839 |
| 40% → 45% | +12.5% | 1,531 |
| 50% → 60% | +20% | 385 |

Turned round, at a 10% baseline 5,000 people per variant can detect about 1.7 points; 50,000 can detect about 0.5 points (computed).

- **Duration = people needed × variants ÷ eligible people per day,** rounded up to whole weeks so every weekday is covered equally. If the answer is more than about four to six weeks (estimate), the test is not worth running at this MDE: raise the MDE, pick a more sensitive metric, or use a study with people instead.
- **Randomise by person** with a stable identifier, and **analyse only people who reached the changed screen** (triggering): diluting the sample with people who never saw the change hides the effect (Kohavi, Tang & Xu 2020).
- **Variance reduction:** CUPED adjusts each person's metric using their pre-experiment value of the same metric, which can shorten tests materially where history exists (Deng, Xu, Kohavi & Walker, WSDM 2013; widely adopted by large experimentation platforms, and of little help for first-time visitors who have no history).
- **Ratios per page view** (click-through per impression) need the delta method or a per-person ratio; treating page views as independent understates the variance (Kohavi, Tang & Xu 2020).

## 8. A/B tests: what breaks them

[research.md](research.md) section 9 lists the pitfalls; these are the numbers and fixes.

- **Peeking.** In Miller's simulation, checking after every observation and stopping at the first p < 0.05 produced a 26.1% false-positive rate instead of 5%. To keep 5% overall with ten planned looks, each look must use about 1.0%. Fix: a fixed horizon, a group-sequential plan with looks set in advance, or always-valid sequential p-values built for continuous monitoring (Johari, Pekelis & Walsh, KDD 2017). Grade A: it follows from the mathematics.
- **Sample ratio mismatch.** Test the observed split against the planned one with a chi-square test before reading any metric. Microsoft's experimentation platform flags p < 0.0005 (Fabijan et al., KDD 2019). Worked: 50,600 against 49,400 on a 50/50 plan gives χ² = 14.4, p = 0.00015: stop and find the bug. 5,030 against 4,970 gives p = 0.55: fine.
- **Multiple comparisons.** Ten independent metrics at 0.05 give a 40% chance of at least one false win (1 − 0.95¹⁰). Use **Holm** to control the chance of any false positive, or **Benjamini–Hochberg** (1995) to control the share of false discoveries among the wins; section 12 has both. With p = 0.005, 0.01, 0.03, 0.04, Holm keeps the first two at 0.05; Benjamini–Hochberg keeps all four at q = 0.05.
- **Novelty and primacy.** Plot the treatment effect by day. An effect that shrinks is novelty; one that grows is people learning the change. Compare new visitors only, who have no habit to break.
- **Winner's curse.** When power is low, the tests that cross the threshold overstate the effect (Gelman and Carlin's "type M" error, 2014). Expect a shipped win to be smaller in production; a long-term holdout group measures it.
- **Simpson's paradox.** If the traffic mix differs between periods or variants (more mobile in one), a pooled result can reverse the result in every segment. Check the mix before pooling.
- **Regression to the mean.** Pages chosen because they did worst last month improve next month with no change. Compare with an untouched control, not with the past.

## 9. Benchmarking

A benchmark measures the same tasks the same way at intervals, or against a competitor, so that a change is visible above noise.

- **Freeze the protocol:** task wording, success criteria, recruitment screener, device mix, order and metrics (success, time, SEQ per task; SUS or UMUX-Lite per product). Change any of them and the series restarts.
- **Size it from the change you want to see.** For a mean, n = (z × s / E)²: with a SUS standard deviation of about 18 (estimate; use your own past data) and a margin of ±5 points, about 50 people.
- **Compare against a target with a one-sided test** or by checking whether the interval clears it; a point estimate above the target is not evidence.
- **Competitor benchmarks** use the same people on both products, counterbalanced, so that individual differences cancel.
- **Report the series with intervals** on one chart; a change smaller than the overlap of two intervals is not established (a conservative visual rule: overlapping 95% intervals can still differ, so test the difference directly when it matters).

## 10. Surveys that measure something

[research.md](research.md) section 7 has the question-writing rules. The numbers:

| Responses (simple random sample, p = 0.5) | Margin at 95% (computed) |
| --- | --- |
| 100 | ±9.8 points |
| 400 | ±4.9 points |
| 1,000 | ±3.1 points |

- **The margin covers sampling error only.** Non-response and self-selection are usually larger: an opt-in survey on a website is not a random sample, and no formula fixes that. Report the response rate and who did not answer.
- **Prefer item-specific scales to agree–disagree:** "How easy was it to find a flight?" (very difficult to very easy) instead of "Finding a flight was easy" (agree to disagree). Agree–disagree formats invite acquiescence (agreeing whatever the statement), and item-specific questions gave higher-quality data in Saris, Revilla, Krosnick and Shaeffer's comparison (2010; grade B, not re-read this session).
- **Report the mean and the top-two-box share** of rating items; the mean shows movement, the box share is easy to read.
- **Weighting** to population figures corrects known imbalances (age, region) but not unknown ones, and widens the interval; say when results are weighted.

## 11. Funnels and analytics

- **Define every step as an event with a written trigger,** properties and owner, in one tracking plan; a funnel built from page views breaks when a URL changes (convention).
- **Person-based funnels within a time window** ("started checkout and paid within 24 hours") differ from session-based ones; say which.
- **Put intervals on step rates too.** A step that converts 41 of 60 people (68%, 95% CI 56% to 79%) is not shown to be worse than one at 75%.
- **Cohort retention curves** (share of a sign-up week active in each later week) show whether a change helped new people; overall active counts mix every cohort and hide it.
- **Observational data cannot show cause.** A feature used by retained people may be used because they were retained. Test the change, or treat the correlation as a lead.
- **Consent changes the sample.** People who decline tracking differ from those who accept; a funnel of consenting people is a funnel of a subgroup. State the share of traffic it covers.

## 12. The calculator

Pure functions, no dependencies (Node 18+; the t distribution is integrated numerically, accurate to the third decimal for these uses).

```js
// uxstats.mjs: normal and t helpers, then the calculations named in sections 4 to 10.
const erf = (x) => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  return s * (1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-a * a)); };
export const pnorm = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const invert = (cdf, p, lo, hi) => { for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; cdf(m) < p ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
export const qnorm = (p) => invert(pnorm, p, -10, 10);
const lgamma = (x) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const k of c) s += k / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
export function pt(t, df) { const k = Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) / Math.sqrt(df * Math.PI);
  const f = (u) => k * Math.pow(1 + (u * u) / df, -(df + 1) / 2), n = 2000, h = Math.abs(t) / n; let s = f(0) + f(Math.abs(t));
  for (let i = 1; i < n; i++) s += f(i * h) * (i % 2 ? 4 : 2); const half = (s * h) / 3; return t >= 0 ? 0.5 + half : 0.5 - half; }
export const qt = (p, df) => invert((x) => pt(x, df), p, -50, 50);
export function adjustedWald(x, n, conf = 0.95) { const z = qnorm(1 - (1 - conf) / 2), na = n + z * z, p = (x + (z * z) / 2) / na;
  const m = z * Math.sqrt((p * (1 - p)) / na); return { observed: x / n, low: Math.max(0, p - m), high: Math.min(1, p + m) }; }
export const nForMargin = (p, margin, conf = 0.95) => { const z = qnorm(1 - (1 - conf) / 2); return Math.ceil((z * z * p * (1 - p)) / (margin * margin) - z * z); };
export function geoMean(times, conf = 0.95) { const l = times.map(Math.log), n = l.length, m = l.reduce((a, b) => a + b) / n;
  const sd = Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)), e = qt(1 - (1 - conf) / 2, n - 1) * sd / Math.sqrt(n);
  return { geo: Math.exp(m), low: Math.exp(m - e), high: Math.exp(m + e) }; }
export function nMinusOne(x1, n1, x2, n2) { const N = n1 + n2, P = (x1 + x2) / N, d = x1 / n1 - x2 / n2;
  const z = (d * Math.sqrt((N - 1) / N)) / Math.sqrt(P * (1 - P) * (1 / n1 + 1 / n2)); return { diff: d, z, p: 2 * (1 - pnorm(Math.abs(z))) }; }
export function nPerVariant(p1, p2, alpha = 0.05, power = 0.8) { const z = qnorm(1 - alpha / 2) + qnorm(power);
  return Math.ceil((z * z * (p1 * (1 - p1) + p2 * (1 - p2))) / (p1 - p2) ** 2); }
export const mde = (p, n, alpha = 0.05, power = 0.8) => (qnorm(1 - alpha / 2) + qnorm(power)) * Math.sqrt((2 * p * (1 - p)) / n);
export function srm(nA, nB, shareA = 0.5) { const N = nA + nB, eA = N * shareA, eB = N - eA;
  const chi2 = (nA - eA) ** 2 / eA + (nB - eB) ** 2 / eB; return { chi2, p: 2 * (1 - pnorm(Math.sqrt(chi2))) }; }
export function holm(ps, alpha = 0.05) { const o = ps.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]), keep = Array(ps.length).fill(false);
  for (let k = 0; k < o.length; k++) { if (o[k][0] > alpha / (o.length - k)) break; keep[o[k][1]] = true; } return keep; }
export function bh(ps, q = 0.05) { const o = ps.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]), m = ps.length; let r = 0;
  o.forEach(([p], k) => { if (p <= ((k + 1) / m) * q) r = k + 1; }); const keep = Array(m).fill(false); for (let k = 0; k < r; k++) keep[o[k][1]] = true; return keep; }
export const sus = (a) => 2.5 * a.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0);
export const umuxLite = (ease, useful) => ((ease - 1 + useful - 1) / 12) * 100;
```

Run this session in Node; outputs as used above: `adjustedWald(18, 20)` → 0.687 to 0.984; `nForMargin(0.5, 0.1)` → 93; `geoMean([34, 41, 52, 58, 66, 71, 90, 120, 185])` → 69.8 (46.5 to 104.8); `nMinusOne(18, 20, 11, 20).p` → 0.014; `nPerVariant(0.10, 0.11)` → 14749; `srm(50600, 49400).p` → 0.00015; `sus([4, 2, 4, 2, 5, 1, 4, 2, 4, 2])` → 80; `qt(0.975, 8)` → 2.306 (table value 2.306).

## 13. Reporting with honest uncertainty

- **Every number carries its n and its interval:** "Completion 18 of 20 (90%; 95% CI 69% to 98%)". A percentage without n is a claim nobody can weigh.
- **Lead with the difference and its interval,** then the p-value if at all. "Checkout B completed 2.1 points more often (95% CI 0.4 to 3.8), n = 31,000" says how much and how sure.
- **Say "not detected", never "no difference",** when a test is not significant, and give the MDE the study could detect.
- **Separate the planned analysis from exploration.** Segment findings found after the fact are leads for the next test, labelled as such.
- **Show the data:** dot plots for times, intervals as error bars, the daily effect line for an A/B test ([dataviz.md](dataviz.md)).
- **Write down what was not measured:** devices not tested, groups not recruited, metrics not instrumented.

```markdown
Decision: <the decision this study informs>
Primary metric: <name, definition, denominator> · planned before launch: yes/no
Result: <estimate> (95% CI <low> to <high>), n = <per group>
Threshold for action: <MDE or target> · met: yes / no / not detected
Guardrails: <metric: result> · SRM check: χ² p = <value>
Not covered: <segments, devices, time span>
```

**Sources.** Sauro & Lewis, *Quantifying the User Experience* (2nd ed. 2016); Sauro & Lewis, HFES 2005 and CHI 2010; Lewis & Sauro, *Journal of Usability Studies* 2006; Lewis, Utesch & Maher, CHI 2013; Lewis, *Human Factors* 2019; MeasuringU articles on adjusted Wald, average task times and UMUX-Lite (read December 2026); Brooke 1996; Sauro, *Journal of Usability Studies* 2015 (SUPR-Q); Reichheld, *HBR* 2003; Keiningham et al., *Journal of Marketing* 71 (2007); Rodden, Hutchinson & Fu, CHI 2010; Campbell, *Statistics in Medicine* 2007; Kohavi, Tang & Xu, *Trustworthy Online Controlled Experiments* (2020); Evan Miller, "How not to run an A/B test"; Johari, Pekelis & Walsh, KDD 2017; Fabijan et al., KDD 2019 and Microsoft ExP blog; Deng et al., WSDM 2013; Holm 1979; Benjamini & Hochberg 1995; Gelman & Carlin 2014; Saris et al., *Survey Research Methods* 2010; Agresti & Coull 1998.

## 14. Checks

- [ ] The decision and the primary metric were written before data collection, with the denominator named.
- [ ] Every rate is reported with n and an adjusted-Wald (or stated) 95% interval.
- [ ] Task times are geometric means (n under 25) or medians, from successful attempts, with intervals; none came from think-aloud sessions.
- [ ] Standard questionnaires use the published wording and scale; the UMUX-Lite scoring method is named.
- [ ] NPS is not used to compare two designs.
- [ ] An A/B test states baseline, MDE, alpha, power, people per variant and planned duration in whole weeks before launch.
- [ ] The sample ratio check was run and passed before any metric was read.
- [ ] Results from more than one metric or segment are corrected (Holm or Benjamini–Hochberg) or labelled exploratory.
- [ ] The test ran to its planned size, or used a sequential method designed for interim looks.
- [ ] A non-significant result is reported as "not detected" with the detectable effect size.
- [ ] Each HEART target has a counter-metric, and no engagement target rewards time spent for its own sake.
- [ ] Survey results state the response rate, who was sampled and whether they were weighted.
- [ ] The report lists what was not measured.
