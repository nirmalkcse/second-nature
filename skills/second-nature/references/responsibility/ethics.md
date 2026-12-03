# Design ethics in practice

*The working procedures for deciding whether a design may ship: a harms review, consequence scanning, value sensitive design as a method, a test that separates persuasion from manipulation, the regulators' lists of deceptive patterns, red-team questions, and how to refuse with an honest alternative.*

The named principles behind this file (value sensitive design, participatory design, design justice, Papanek, unintended consequences) are graded in [../principles/sustaining.md](../principles/sustaining.md); this file is how to run them. Compulsion mechanics and the law on engagement are in [../engagement.md](../engagement.md) sections 12 and 13, the patterns a flow must not contain in [../flows.md](../flows.md) section 9, what a professional refuses in [../foundations/mindset.md](../foundations/mindset.md) section 5, and research consent in [../methods.md](../methods.md) section 12. Data and consent law is in [privacy-security.md](privacy-security.md), children and older adults in [people-cultures.md](people-cultures.md), environmental claims in [sustainability.md](sustainability.md). Statements about law here are information as of December 2026, not legal advice: check the current text and counsel before relying on one.

## Contents

1. Which method, when
2. The harms review before shipping
3. Consequence scanning
4. Value sensitive design, run as a method
5. Persuasion or manipulation: the test
6. Deceptive patterns and the regulators' lists
7. Consent that counts
8. Red-team questions
9. Refusing, and offering the honest version
10. Professional codes
11. Sources
12. Checks

## 1. Which method, when

Ethics work is cheapest while the design is soft: effects cannot be predicted while a technology is easy to change, and it is hard to change once they are known (Collingridge 1980, [operating.md](../principles/operating.md#collingridge-dilemma)). So run a light method early and often, and the heavy one only where stakes are high.

| Moment | Method | Time | Output |
| --- | --- | --- | --- |
| A brief arrives | Five questions from section 8, "Who could be hurt" group | 10 min | Go, change the brief, or decline |
| Concept or roadmap | Consequence scanning (section 3) | 45 to 60 min | Logged consequences, each with an owner |
| A feature touching data, money, health, children, safety or automated decisions | Value sensitive design (section 4) | Days, alongside research | Stakeholder and value map, value tensions resolved in the spec |
| Before every release that changes behaviour | Harms review (section 2) | 30 to 90 min | A signed table; ship, ship with mitigations, or hold |
| A request that feels wrong | The test in section 5 | 5 min | Build, change or refuse (section 9) |
| After launch | Watch the measures named in the harms review | Ongoing | Harms found in use, fed back to the next review |

- **Write it down.** An unrecorded review is an opinion; a recorded one can be audited, inherited and improved (convention).
- **Include people who are not in the room.** Indirect stakeholders (the person filmed, the family on a shared account, the moderator, the data labeller) are where most harms land (Friedman & Hendry 2019).

## 2. The harms review before shipping

Four questions for every stakeholder: **who** could be hurt, **how**, **how badly**, and **how reversibly**. Microsoft's harms modelling guidance supplies the "how" as four sentence patterns and the "how badly" as four factors (Microsoft Learn, *Foundations of assessing harm*, 2025):

- **Intended use:** if [feature] is used for [use case], then [stakeholder] could experience [harm].
- **Unintended use:** if [person] tried to use [feature] for [other use], then [stakeholder] could experience [harm].
- **System error:** if [feature] failed when used for [use case], then [stakeholder] could experience [harm].
- **Misuse:** [malicious actor] could use [feature] to cause [harm] to [stakeholder].

The guidance groups harms as risk of injury (physical, emotional or psychological), denial of consequential services (lost opportunity, economic loss), infringement of human rights (dignity, liberty, privacy, environment) and erosion of social and democratic structures (manipulation, social detriment). Use the groups as a prompt list, not as a ceiling.

**Scoring.** Microsoft names severity, scale, probability and frequency. This library adds reversibility and detectability, because a harm that cannot be undone or that nobody will notice needs a stronger gate (estimate: a working scheme, not a standard).

| Factor | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Severity | Annoyance | Lost time or money, recoverable | Lasting financial, health or reputational damage | Injury, loss of liberty, irreversible exposure |
| Scale | One person | A segment | Most people using it | People beyond the product's users |
| Probability | Needs an unusual chain of events | Plausible | Likely within a year | Expected |
| Reversibility | Undone by the person in a step | Undone with support | Partly reversible | Permanent (a leaked secret, a death, a published image) |
| Detectability | The person sees it at once | Visible in a log or statement | Found only by audit | Invisible to the person harmed |

**Gate (estimate).** Hold the release when any harm scores 4 on severity and 3 or more on reversibility, whatever its probability. Otherwise ship with mitigations when severity × probability is 6 or more. Rare catastrophic harms are exactly the ones probability-weighted scores hide.

```markdown
## Harms review: [feature], [date], [names]

| # | Stakeholder (direct / indirect / vulnerable) | Pattern (intended, unintended, error, misuse) | Harm | Sev | Scale | Prob | Rev | Det | Mitigation in the design | Owner | Measure after launch |
| - | - | - | - | - | - | - | - | - | - | - | - |
| 1 | | | | | | | | | | | |

Decision: ship / ship with mitigations 1, 3 / hold until [condition]
Signed: design, product, engineering, (legal or safety where relevant)
Review again: [date or trigger]
```

- **Mitigate in the design first,** then in policy, then in support. A default off beats a warning; a warning beats a help article (convention, following the hierarchy of controls in safety engineering).
- **Name a measure for each mitigation** that would show it failing (reports, reversals, complaints, refunds by segment), and look at it after launch.

## 3. Consequence scanning

An agile ritual from Doteveryone (2019), now released under a Creative Commons licence; Doteveryone closed in 2020 and others maintain the practice. It asks three questions about a product or feature:

1. What are the intended and unintended consequences of this product or feature?
2. What are the positive consequences we want to focus on?
3. What are the consequences we want to mitigate?

Doteveryone says to run it at initial conception, at roadmap planning and at feature creation, to log the answers and to assign someone to act on each.

**Running it (45 to 60 minutes, 4 to 10 people from design, engineering, product, support and, where possible, the affected community):**

| Step | Minutes | Do |
| --- | --- | --- |
| Frame | 5 | State the feature in one sentence and who it is for |
| Generate | 15 | Silent writing, one consequence per note; prompt with the categories in section 2 and the questions in section 8 |
| Sort | 10 | Place notes on two axes: intended or unintended, positive or negative |
| Choose | 10 | Mark the positives to amplify and the negatives to mitigate; do not solve yet |
| Assign | 10 | Each chosen note gets an owner, an action and a date in the tracker |
| Close | 5 | Note what would make the team run it again before launch |

- **Identify first, solve later.** Mixing the two lets the first fix end the search (mySociety's account of using it, reported).
- **Keep the log beside the design file,** so the next scan starts from the last one.

## 4. Value sensitive design, run as a method

Value sensitive design runs three investigations in a loop: conceptual (which values, whose), empirical (how people experience them) and technical (how the design supports or undermines them) (Friedman 1996; Friedman & Hendry 2019). Use it for features with real stakes; it is too heavy for a button.

1. **Map stakeholders.** Direct (people who use it) and indirect (people affected without using it). For a doorbell camera: owner, visitors, passers-by, neighbours, delivery workers, police who request footage.
2. **Name the values at stake for each** in their words: privacy, autonomy, safety, fairness, dignity, trust, accountability, environmental sustainability. Do not stop at the designer's own list.
3. **Find value tensions,** pairs that pull against each other for different stakeholders (the owner's safety against the passer-by's privacy).
4. **Investigate empirically.** Interviews, value scenarios and diary studies with each stakeholder group, including indirect ones; pay them ([../methods.md](../methods.md) section 12).
5. **Resolve each tension in the design, and record how.** Example: record only within the owner's boundary by default, blur faces outside it, show a visible recording light, keep clips 30 days, require the owner's action to share with anyone.
6. **Check the build against the record** before release, and again after launch with the people affected.

- **Bring affected people into decisions, not only into research** where the design shapes their lives: co-design with real choices, a standing panel, a veto on what affects them ([participatory design](../principles/sustaining.md#participatory-design)).
- **Recruit first those most likely to be harmed** (by disability, language, income, age, identity) and test defaults, forms and automated decisions on them ([design justice](../principles/sustaining.md#design-justice)).

## 5. Persuasion or manipulation: the test

Persuasion gives a person reasons, information or a clearer path to something they want; manipulation is the covert use of technology to influence a decision by targeting and exploiting a person's decision-making vulnerabilities (Susser, Roessler & Nissenbaum 2019, paraphrased). Defaults and nudges sit on either side depending on how they are used ([nudge and sludge](../principles/deciding.md#nudge-choice-architecture-and-sludge)). Ask five questions of any design that steers a choice.

| # | Question | Passes when | Source of the idea |
| --- | --- | --- | --- |
| 1 | **Disclosure.** Would it still work if the person knew exactly how and why it was built this way? | Yes: it works because it helps, not because it is hidden | Covertness as the mark of manipulation (Susser, Roessler & Nissenbaum 2019) |
| 2 | **Publicity.** Would the team defend it in public, on the product page, to a journalist? | Yes, without embarrassment | Rawls's publicity condition, applied to nudges by Thaler & Sunstein (2008) |
| 3 | **Direction.** Does it move people towards what they would choose with full information and time? | Yes, and the team can say what evidence shows that | Libertarian paternalism's own test (Thaler & Sunstein 2008) |
| 4 | **Symmetry.** Is the other choice as easy, as visible and as kindly worded? | Same steps, same size and weight, neutral copy | DSA Article 25(3)(a); CCPA regulations §7004(a)(2) |
| 5 | **Vulnerability.** Does it aim at a known weak moment: fatigue, late night, grief, debt, addiction, youth, a new diagnosis? | No | ICO Age Appropriate Design Code standard 13; Microsoft's "behavioural exploitation" harm |

**Verdict.** Fail on question 1 or 5: refuse (section 9). Fail on 2, 3 or 4: change the design until it passes. Pass all five: it is persuasion; still measure regret signals (refunds, reversals, unsubscribes, complaints) after launch, because intent does not decide the effect; California's regulations say the business's intent is "not determinative" of whether an interface is a dark pattern (CCPA regulations §7004).

## 6. Deceptive patterns and the regulators' lists

What the main regulators name, as of December 2026. Full statuses of engagement-related law are in [../engagement.md](../engagement.md) section 13; subscriptions in [../flows.md](../flows.md) section 7.

- **US FTC,** *Bringing Dark Patterns to Light* (staff report, September 2022): four groups. Design that induces false beliefs; that hides or delays material information; that leads to unauthorised charges; that obscures or subverts privacy choices. Enforcement runs through existing law (FTC Act section 5, ROSCA, COPPA).
- **EU Digital Services Act, Article 25.** Online platforms must not design interfaces that deceive or manipulate people or materially distort their ability to make free and informed decisions. The Commission may issue guidelines on three named practices: (a) giving more prominence to certain choices; (b) repeatedly asking for a choice already made, especially by pop-ups; (c) making termination harder than subscribing. Article 25(2) excludes practices already covered by the Unfair Commercial Practices Directive or the GDPR, which reach every trader, not only platforms.
- **UK.** The Digital Markets, Competition and Consumers Act 2024: its consumer provisions came into force on 6 April 2025, adding fake reviews and drip pricing to the practices banned in all cases and letting the CMA fine directly, up to 10% of global turnover. Its subscription regime, set for spring 2027 in the April 2026 consultation response, was brought forward to January 2027 in an August 2026 announcement (reported by several law firms; secondary legislation still pending in October 2026: check the Department for Business and Trade). The CMA's *Online Choice Architecture* discussion paper (CMA155, 2022) and evidence review set out a taxonomy of 21 practices.

This library's mapping of common patterns to those instruments:

| Pattern | FTC group | EU | UK | The honest version |
| --- | --- | --- | --- | --- |
| Fake reviews, invented testimonials or user counts | False beliefs | UCPD Annex I | Banned (DMCC 2024) | Real, attributed reviews with the negative ones; a labelled empty state |
| Drip pricing: fees revealed at the last step | Hides information | UCPD; Consumer Rights Directive | Banned (DMCC 2024) | The full price, including unavoidable fees, from the first price shown |
| False scarcity or a countdown that resets | False beliefs | UCPD Annex I (false limited-time claims) | Case by case under the general bans | Real stock and real deadlines, stated once |
| Pre-ticked add-ons; items added to the basket | Unauthorised charges | Consumer Rights Directive, Article 22 | Case by case under the general bans | Optional extras off, offered once with their price |
| "Accept" bright, "reject" hidden or a step deeper | Subverts privacy choices | DSA 25(3)(a); GDPR consent | ICO and CMA joint position, 2023 | Equal buttons on the same layer ([privacy-security.md](privacy-security.md) section 4) |
| Asking again after a "no" | Subverts choices | DSA 25(3)(b) | Case by case under the general bans | Remember the answer; ask again only when something changes |
| Easy to join, hard to leave | Unauthorised charges | DSA 25(3)(c) | Subscription regime (2027) | Cancel by the same channel in as many steps as joining |
| Confirmshaming: "No thanks, I like paying more" | Subverts choices | UCPD general clauses, case by case | Case by case under the general bans | Two neutral labels: "Subscribe" and "Not now" |
| Disguised advertisement | False beliefs | UCPD Annex I (advertorial) | Banned practice | A label, a distinct style, a separate slot |
| "Eco", "green", "climate neutral" with no proof | False beliefs (Green Guides) | Directive (EU) 2024/825, from 27 September 2026 | Green Claims Code | A specific, substantiated claim ([sustainability.md](sustainability.md) section 7) |

## 7. Consent that counts

Consent is the ethical centre of most data and money decisions, and the law defines when a click counts ([privacy-security.md](privacy-security.md) sections 3 and 4). The ethical test is wider than the legal one:

- **Informed.** The person can say, afterwards, what they agreed to and what it costs them. Test it: ask five people after the flow; if most cannot, the consent is a formality (convention, from comprehension testing in [../methods.md](../methods.md) section 9).
- **Free.** Refusing does not cost the person the service unless the data is genuinely needed for it.
- **Specific.** One purpose per choice; no bundling with terms of service.
- **Reversible.** Withdrawal is as easy as giving consent (GDPR Article 7(3)), in the same place.
- **Not a substitute for judgement.** People accept what they do not want under time pressure and fatigue ([privacy paradox](../principles/relating.md#privacy-paradox-and-privacy-calculus)); a high acceptance rate is not evidence that the practice is acceptable. If the practice would fail section 5 without the checkbox, the checkbox does not rescue it.

## 8. Red-team questions

Ask them out loud, in review, with someone assigned to argue the worst case. Each "yes" or "do not know" becomes a row in the harms review.

**Who could be hurt**
- Who is affected but never sees this screen? Who is in the photo, the contact list, the shared account, the training data?
- What happens to a person in danger at home if an abuser has their phone, password or shared account? (Location sharing, purchase history, "recently viewed", read receipts.)
- What does this do to a child, an older person in cognitive decline, someone in debt, someone grieving, someone in crisis at 3 am?
- Who is excluded: no smartphone, no fixed address, no bank account, a name the form rejects, a disability the flow did not test?

**How it could be misused**
- How would a stalker, a scammer, a harasser or a controlling employer use this feature?
- What could a bad actor do with the data if it leaked tomorrow? Is there anything here we would not want published?
- Can it be automated at scale to cause harm (fake accounts, mass reporting, scraping)?

**How it fails**
- When the model, the match or the classifier is wrong, who pays, and can they find out and contest it?
- What does the person see when the system fails silently? How long until someone notices?
- What happens at ten times the expected use, or after the team that built it has moved on?

**What it rewards**
- Which metric does this move, and could that metric rise while people are worse off ([../engagement.md](../engagement.md) section 14)?
- Does any part only work if the person does not understand it (section 5, question 1)?
- What does it cost people and the planet that the business does not pay for: attention, sleep, data, energy, hardware replaced early?

## 9. Refusing, and offering the honest version

A refusal works when it names the problem, keeps the goal and proposes something better. Script for a person or an agent:

1. **Name it** in neutral words: "This is a pre-ticked add-on."
2. **Say the cost** to the person and to the business: the harm, the regulator that names it (section 6), the trust it spends.
3. **Keep the goal:** "The aim is a higher attach rate."
4. **Offer the honest version** that serves the goal, with how to measure it: "Offer protection once, unticked, with its price and one line on what it covers; track attach rate and 30-day refunds together."
5. **Record** the request, the decision and who made it in the decision log.

**Escalation ladder.** Raise it in the design review → record it in the harms review with a severity → take it to the product owner and, for legal exposure, to counsel → decline that piece of work. Most cases end at step 2 when the honest alternative is on the table.

**For an AI agent.** Build the honest version, not the requested one; say plainly in the report what was changed and why; never build the deceptive version "as an option" behind a flag. Where the request is ambiguous, build the honest reading and ask.

**What not to do.** Do not moralise at length; do not refuse without an alternative; do not quietly build a weaker version of the deceptive pattern. A half-hidden reject button is still a hidden reject button.

## 10. Professional codes

Codes carry no enforcement, but they give a refusal standing beyond personal taste. Cite them in the record.

| Code | What it commits a designer to | Status |
| --- | --- | --- |
| AIGA Standards of Professional Practice | Section 6, responsibility to the public: avoid projects that harm the public; communicate clearly and avoid false, misleading or deceptive promotion. Section 7, society and environment: 7.2 encourages 5% of time on work for the public good, 7.3 asks designers to consider environmental, economic, social and cultural implications and minimise adverse impacts | Adopted 1994, items 7.2 and 7.3 added November 2010 (reported: AIGA's page refused automated fetches; wording from mirrors) |
| IxDA | A code of conduct for its community, forums and events (professional behaviour, harassment, removal) | No professional ethics code for interaction design was found, as of December 2026; do not cite one |
| GOV.UK Design Principles | "Minimise environmental impact" added April 2025 | Cited in [../foundations/mindset.md](../foundations/mindset.md) section 5 |

## 11. Sources

Collingridge, *The Social Control of Technology* (1980) · Doteveryone, *Consequence Scanning* (2019) · Friedman, "Value-sensitive design", *Interactions* 3 (1996); Friedman & Hendry, *Value Sensitive Design* (MIT Press 2019) · Microsoft Learn, *Foundations of assessing harm* (updated 2025) · Susser, Roessler & Nissenbaum, "Technology, autonomy, and manipulation", *Internet Policy Review* 8(2) (2019) · Thaler & Sunstein, *Nudge* (2008) · FTC, *Bringing Dark Patterns to Light* (2022) · Regulation (EU) 2022/2065, Article 25 · Directive 2005/29/EC (UCPD), Directive 2011/83/EU (CRD), Directive (EU) 2024/825 · UK DMCC Act 2024 and CMA, *Online Choice Architecture* (CMA155, 2022) · California Code of Regulations, title 11, §7004 · AIGA, *Standards of Professional Practice* (1994, amended 2010).

## 12. Checks

- [ ] A harms review table exists for the release, with every stakeholder group including indirect ones, and it is signed.
- [ ] Every harm scoring 4 on severity and 3 or more on reversibility is mitigated in the design or the release is held.
- [ ] Each mitigation names a post-launch measure, and someone owns it.
- [ ] A consequence scan was run at concept or roadmap stage, and its log sits beside the design file.
- [ ] Every steering design passes the five questions in section 5; failures on 1 or 5 were refused, not softened.
- [ ] No pattern in the table in section 6 appears in the flow; each was replaced by its honest version.
- [ ] Choices are symmetrical: refuse, decline and cancel take the same steps, size and weight as accept, agree and join.
- [ ] Consent screens were comprehension-tested: people could say afterwards what they agreed to.
- [ ] The red-team questions in section 8 were asked in review, with the abuser, child and crisis cases answered in writing.
- [ ] Every refusal in the decision log names the problem, the goal and the honest alternative offered.
- [ ] No claim about law in the product or its documents is stated without a date and its official source.
