# Deciding: judgement, choice and persuasion

*Thirty-six principles of choice, judgement and persuasion, each with its origin, an evidence grade, the interface decision it supports and the deceptive pattern it becomes when misused.*

This is the judgement and persuasion volume of the principles encyclopedia. [attending-remembering.md](attending-remembering.md) covers what reaches the mind before a choice is made and [wanting.md](wanting.md) covers motivation, reward and trust; [../psychology.md](../psychology.md) section 6 is the working summary these entries deepen, [../guidance.md](../guidance.md) turns them into choice screens, and [../flows.md](../flows.md) section 9 lists the patterns this library refuses. Perception, motor laws, aesthetics and engineering maxims are not covered here: see [seeing.md](seeing.md), [acting.md](acting.md), [composing.md](composing.md) and [building.md](building.md).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the popular claim built on it deserve different marks. For persuasion principles, **Use it to** gives the honest use and **Misuse** names the deceptive pattern so it can be recognised and refused. Legal references are as of December 2026: check the status before relying on one.

**Goes further:** [judging](judging.md) (judgement and motivation) · [informing](informing.md) (information scent) · [designing](designing.md) (escalation of commitment).

## Contents

1. How choices get made
2. Reference points: defaults, frames and context
3. Value, loss, time and money
4. Persuasion, and what it becomes
5. Errors of judgement, the designer's included
6. Checks

## 1. How choices get made

### Hick–Hyman law

**In one line.** The time to choose among familiar, equally likely options rises with the logarithm of their number: each doubling adds a constant.
**Origin.** Hick 1952, "On the rate of gain of information", *Quarterly Journal of Experimental Psychology* 4; Hyman 1953, *Journal of Experimental Psychology* 45, who extended it to options of unequal probability.
**Evidence.** A inside its conditions: practised people, known options, a learned mapping. B for interfaces: newcomers scan an unfamiliar menu item by item, so time grows linearly until positions are learned (Cockburn, Gutwin & Greenberg 2007), and its relevance to interface work is disputed (Liu et al. 2020).
**Use it to.** Favour one broad, well-ordered menu over nested ones for people who use it daily: a stable alphabetical or grouped order lets them decide instead of search.
**Misuse.** "Hick's law says fewer options." It says to organise them, and it is silent on reading new content or on a considered choice such as a price plan.
**See.** [Choice overload](#choice-overload) · [acting.md](acting.md) · [../effort.md](../effort.md) · [../components/selection.md](../components/selection.md)

### Satisficing

**In one line.** People stop at the first option that is good enough instead of searching for the best, because searching has a cost.
**Origin.** Simon 1955, "A behavioral model of rational choice", *Quarterly Journal of Economics* 69; the word itself in Simon 1956, *Psychological Review* 63.
**Evidence.** A as a description of search: eye tracking of result pages shows people reading from the top and clicking early (Granka, Joachims & Gay 2004). B for the "maximiser" personality scale later built on it (Schwartz et al. 2002).
**Use it to.** Put the answer that suits most people first and make it sufficient by itself: the recommended plan, the top result, the first button. The first plausible link will be clicked, so make it the right one.
**Misuse.** Placing the option that serves the business above the one that serves the person, knowing most will stop early.
**See.** [Information scent and foraging](#information-scent-and-foraging) · [Default effect](#default-effect) · [../guidance.md](../guidance.md)

### Information scent and foraging

**In one line.** People hunt for information as animals forage: they follow the cues that best predict the goal, and leave when the expected gain falls below the cost of looking elsewhere.
**Origin.** Pirolli & Card 1999, "Information foraging", *Psychological Review* 106, borrowing optimal foraging theory from ecology (Charnov 1976); "scent" applied to web navigation by Chi et al. 2001 (CHI).
**Evidence.** A for the qualitative predictions, B for the computational models, which reproduce recorded navigation paths reasonably well (Fu & Pirolli 2007).
**Use it to.** Write links and buttons in the words of the person's goal and repeat those words on arrival: "Pricing for teams", not "Solutions". Check labels with a tree test before designing screens.
**Misuse.** Counting clicks instead of confidence (the three-click rule), or baiting the scent with a label the destination does not honour.
**See.** [Satisficing](#satisficing) · [Priming](attending-remembering.md#priming) · [../flows.md](../flows.md) · [../psychology.md](../psychology.md)

### Choice overload

**In one line.** A large assortment sometimes lowers the chance that people choose at all, or their satisfaction with what they chose.
**Origin.** Iyengar & Lepper 2000, "When choice is demotivating", *Journal of Personality and Social Psychology* 79: at a tasting stall, 30% bought after seeing 6 jams and 3% after seeing 24.
**Evidence.** B. A meta-analysis of 50 experiments found a mean effect near zero with wide variation (Scheibehenne, Greifeneder & Todd 2010); a second, of 99 observations, found it under four conditions: complex option sets, a difficult task, uncertain preferences and a wish to decide with little effort (Chernev, Böckenholt & Goodman 2015).
**Use it to.** Keep the range and reduce the difficulty: a recommended option, filters, sorting, attributes listed in the same order for every item, and categories for people who arrive with no preference.
**Misuse.** Cutting options people came for and citing the jam study. Large assortments also attract; the remedy is structure, not amputation.
**See.** [Paradox of choice](#paradox-of-choice) · [Hick–Hyman law](#hickhyman-law) · [../guidance.md](../guidance.md)

### Paradox of choice

**In one line.** The broader claim that more options leave people less satisfied and more regretful, even when they choose well.
**Origin.** Schwartz 2004, *The Paradox of Choice: Why More Is Less*, building on Iyengar & Lepper 2000 and on maximising against satisficing (Schwartz et al. 2002, *Journal of Personality and Social Psychology* 83).
**Evidence.** B for the conditional effect, D as a general law: the meta-analyses that qualify choice overload (Scheibehenne et al. 2010; Chernev et al. 2015) also cover satisfaction and regret, and the average effect is near zero.
**Use it to.** Lower regret where a choice is hard to compare and hard to reverse: let people change plan, return, undo or try first, and say so beside the choice.
**Misuse.** Presenting it as settled science to justify removing settings, formats or products. "Sometimes, under known conditions" is the accurate summary.
**See.** [Choice overload](#choice-overload) · [Satisficing](#satisficing) · [../simplicity.md](../simplicity.md)

### Decision fatigue and ego depletion

**In one line.** The claim that each choice draws down a limited store of willpower, so later decisions get worse.
**Origin.** Baumeister, Bratslavsky, Muraven & Tice 1998, "Ego depletion: is the active self a limited resource?", *Journal of Personality and Social Psychology* 74; extended to choices by Vohs et al. 2008.
**Evidence.** D for the resource model: preregistered multi-laboratory replications found effects near zero (Hagger et al. 2016, 23 laboratories, d = 0.04; Vohs et al. 2021, 36 laboratories, d = 0.06), and the "hungry judges" study (Danziger et al. 2011) is at least partly an artefact of how cases were scheduled (Weinshall-Margel & Shapard 2011; Glöckner 2016). C for the plain point that long tasks tire and bore people.
**Use it to.** Argue for shorter flows from what can be measured (time, errors, drop-off per step), and ask the consequential question early because people abandon long forms, not because willpower drains.
**Misuse.** Citing "decision fatigue" as established science; or placing consent and upsells at the end of a long flow in the hope that tired people agree.
**See.** [Default effect](#default-effect) · [Cognitive load](attending-remembering.md#cognitive-load) · [../effort.md](../effort.md)

## 2. Reference points: defaults, frames and context

### Default effect

**In one line.** Most people keep whatever option is preselected, so the default decides the outcome for the majority.
**Origin.** Madrian & Shea 2001, *Quarterly Journal of Economics* 116 (automatic pension enrolment); Johnson & Goldstein 2003, "Do defaults save lives?", *Science* 302 (organ donation).
**Evidence.** A. A meta-analysis of 58 studies found a sizeable average effect (d = 0.68) that varies widely, larger for consumer choices and smaller for environmental ones, and larger where the default reads as a recommendation or creates a sense of already owning it (Jachimowicz et al. 2019).
**Use it to.** Preselect what the person would choose if they stopped to think: the cheapest adequate plan, the privacy-protective setting, their last choice. Label it as a default and keep changing it to one step.
**Misuse.** Preselected add-ons, insurance or marketing consent. A pre-ticked box is not valid consent under GDPR (CJEU, *Planet49*, 2019), and EU consumer law bars default options for extra payments (Consumer Rights Directive, Article 22).
**See.** [Status quo bias](#status-quo-bias) · [Nudge, choice architecture and sludge](#nudge-choice-architecture-and-sludge) · [../simplicity.md](../simplicity.md)

### Status quo bias

**In one line.** People prefer the current state of affairs and treat a change from it as riskier than staying put.
**Origin.** Samuelson & Zeckhauser 1988, "Status quo bias in decision making", *Journal of Risk and Uncertainty* 1.
**Evidence.** A. Shown in the original paper both in experiments and in field data on health plans and retirement funds, and tied to loss aversion by Kahneman, Knetsch & Thaler 1991.
**Use it to.** Plan change for people who did not ask for it: keep the old path working during a migration, carry settings and data across a redesign, and make the first step of switching reversible (import, trial, undo).
**Misuse.** Relying on inertia to keep people paying: renewal with no reminder, and a cancellation path longer than sign-up.
**See.** [Default effect](#default-effect) · [Mere exposure effect](attending-remembering.md#mere-exposure-effect) · [../flows.md](../flows.md)

### Anchoring

**In one line.** A number seen first pulls later estimates towards it, even when it is plainly arbitrary.
**Origin.** Tversky & Kahneman 1974, "Judgment under uncertainty: heuristics and biases", *Science* 185.
**Evidence.** A for explicit comparisons, which gave some of the largest effects across the 36 samples of Many Labs (Klein et al. 2014). B for incidental anchors, such as unrelated digits shifting what people will pay, which replicated far more weakly (Maniadis, Tufano & List 2014).
**Use it to.** Choose with care the first figure a person sees: show a typical amount beside an open field (a usual tip, a median donation, a common budget), and lead a price table with the plan most people need.
**Misuse.** Invented "was" prices and inflated list prices. In the EU an announced reduction must show the lowest price of the previous 30 days (Price Indication Directive, Article 6a), and the FTC's pricing guides treat fictitious former prices as deceptive (16 CFR Part 233).
**See.** [Framing effect](#framing-effect) · [Decoy (asymmetric dominance) effect](#decoy-asymmetric-dominance-effect) · [Partitioned and drip pricing](#partitioned-and-drip-pricing)

### Framing effect

**In one line.** The same facts produce different choices depending on whether they are described as gains or losses, successes or failures.
**Origin.** Tversky & Kahneman 1981, "The framing of decisions and the psychology of choice", *Science* 211.
**Evidence.** A. The gain and loss versions of the original problem replicated in Many Labs (Klein et al. 2014), with a small to moderate average size in meta-analysis (Kühberger 1998); attribute framing and goal framing are separate effects with their own evidence (Levin, Schneider & Gaeth 1998).
**Use it to.** State consequences in the frame that matches what will happen, with the absolute figure: "Deleting removes 214 photos from all your devices"; "3 of 50 payments failed" beside "94% succeeded".
**Misuse.** Choosing the frame to steer: a yearly price shown per day, a relative figure ("50% more") hiding a small absolute one, a refusal worded as self-harm ("No, I don't want to save money").
**See.** [Loss aversion](#loss-aversion) · [Anchoring](#anchoring) · [Mental accounting](#mental-accounting)

### Decoy (asymmetric dominance) effect

**In one line.** Adding an option that is clearly worse than one existing option, but not than the other, shifts choices towards the option that beats it.
**Origin.** Huber, Payne & Puto 1982, "Adding asymmetrically dominated alternatives", *Journal of Consumer Research* 9.
**Evidence.** B. Reliable when options are tables of numbers; with pictures, descriptions or real products it mostly vanished or reversed (Frederick, Lee & Baskin 2014; Yang & Lynn 2014).
**Use it to.** Recognise it in a price table, and audit your own: every plan should be one that some real customer is better off choosing.
**Misuse.** A plan that exists only to make its neighbour look good. It adds a row nobody should pick and teaches careful readers to distrust the table.
**See.** [Compromise effect](#compromise-effect) · [Anchoring](#anchoring) · [../guidance.md](../guidance.md)

### Compromise effect

**In one line.** An option gains share when it becomes the middle one of a set, because the middle is the easiest choice to justify.
**Origin.** Simonson 1989, "Choice based on reasons: the case of attraction and compromise effects", *Journal of Consumer Research* 16; extremeness aversion in Simonson & Tversky 1992, *Journal of Marketing Research* 29.
**Evidence.** B. A meta-analysis of 142 experimental observations finds the middle option reliably favoured, at a size that swings widely with study design (Neumann, Böckenholt & Sinha 2016). Most of that is laboratory choice among described options; field evidence is thinner.
**Use it to.** Order tiers so the middle one is the one that suits most customers, then label it by who it is for ("For teams of 5 to 20") instead of "Most popular".
**Misuse.** An overpriced top tier nobody is expected to buy, added so that the middle looks moderate.
**See.** [Decoy (asymmetric dominance) effect](#decoy-asymmetric-dominance-effect) · [Default effect](#default-effect) · [../guidance.md](../guidance.md)

### Nudge, choice architecture and sludge

**In one line.** How a choice is presented (defaults, order, salience, effort) changes what is chosen without removing any option; "sludge" is the same lever used as friction against the person.
**Origin.** Thaler & Sunstein 2008, *Nudge*, which also coined "choice architecture"; sludge named in Thaler 2018, "Nudge, not sludge", *Science* 361.
**Evidence.** B. A meta-analysis of over 200 studies reported d = 0.43 (Mertens et al. 2022); its own allowance for publication bias gives 0.08 to 0.31, an independent correction leaves about 0.04 (Maier et al. 2022), and critics see no reason to expect large, consistent effects outside defaults (Szaszi et al. 2022); 126 trials run by government nudge units averaged 1.4 percentage points against 8.7 in published papers (DellaVigna & Linos 2022). Defaults are the part that holds up best.
**Use it to.** Arrange every choice on purpose, since no arrangement is neutral: the option most people want first, the fewest steps for what people intend to do, and a sludge audit that counts the steps to cancel, claim or opt out.
**Misuse.** Friction in one direction only: one tap to subscribe and a phone call to cancel, a rebate that needs a posted form. The opposite error is expecting large effects from a change of wording.
**See.** [Default effect](#default-effect) · [Deceptive patterns (dark patterns)](#deceptive-patterns-dark-patterns) · [../guidance.md](../guidance.md) · [../flows.md](../flows.md)

## 3. Value, loss, time and money

### Loss aversion

**In one line.** A loss weighs more than an equal gain; the usual estimate is about twice as much.
**Origin.** Kahneman & Tversky 1979, "Prospect theory: an analysis of decision under risk", *Econometrica* 47.
**Evidence.** A at stakes that matter, B below that. A meta-analysis of 607 estimates puts the ratio between 1.8 and 2.1 (Brown et al. 2024) and prospect theory's choice patterns replicated in 19 countries (Ruggeri et al. 2020); critics show the asymmetry shrinks or vanishes for small amounts and argue that much of it is inertia (Gal & Rucker 2018).
**Use it to.** Protect what people already have before offering more: autosave, drafts, undo, a grace period after deletion, and a plain statement of what a destructive action removes.
**Misuse.** Manufactured loss: "Your basket expires in 5:00", a streak about to break, a decline button worded as a sacrifice. The FTC's 2022 report lists shaming people for declining among dark patterns.
**See.** [Framing effect](#framing-effect) · [Endowment effect](#endowment-effect) · [Streaks](wanting.md#streaks)

### Endowment effect

**In one line.** People value a thing more once it is theirs: owners ask more to give it up than buyers will pay for it.
**Origin.** Named by Thaler 1980, *Journal of Economic Behavior and Organization* 1; the mug experiments are Kahneman, Knetsch & Thaler 1990, *Journal of Political Economy* 98.
**Evidence.** B. The gap between selling and buying prices is often reproduced, but it shrinks with trading experience (List 2003) and under procedures that remove misunderstanding (Plott & Zeiler 2005), so loss aversion is not its only cause.
**Use it to.** Treat what a person has made or collected as theirs: it is the first thing they see, it exports, and it survives a downgrade or the end of a trial.
**Misuse.** Holding that work hostage: a trial that ends with "Upgrade or lose your project", or stored credit that cannot be withdrawn.
**See.** [Loss aversion](#loss-aversion) · [Status quo bias](#status-quo-bias) · [IKEA effect](wanting.md#ikea-effect)

### Sunk cost effect

**In one line.** People continue with something because of what they have already spent on it, although only future costs and benefits should count.
**Origin.** Arkes & Blumer 1985, "The psychology of sunk cost", *Organizational Behavior and Human Decision Processes* 35.
**Evidence.** A. Replicated in Many Labs (Klein et al. 2014) and confirmed at small to moderate size in a meta-analysis (Roth, Robbert & Straus 2015).
**Use it to.** Make stopping cheap: save partial work so that leaving a long flow costs nothing, and show the total cost before any effort is asked for.
**Misuse.** Effort first and the price or account wall last, so that quitting feels like waste: the ten-question quiz that ends at a paywall.
**See.** [Commitment and consistency](#commitment-and-consistency) · [Partitioned and drip pricing](#partitioned-and-drip-pricing) · [../flows.md](../flows.md)

### Present bias and hyperbolic discounting

**In one line.** People weight immediate costs and rewards far more than delayed ones, so preferences reverse as the moment approaches: the plan made for next month is abandoned today.
**Origin.** Ainslie 1975, "Specious reward", *Psychological Bulletin* 82; formalised by Laibson 1997, *Quarterly Journal of Economics* 112, and O'Donoghue & Rabin 1999.
**Evidence.** A for effort and consumption, B for money: a meta-analysis of 220 estimates from 28 articles using budget-allocation tasks finds people present-biased on average, with the type of reward (money or not) the main source of variation, a gap that narrows once selective reporting is corrected (Imai, Rutter & Camerer 2021).
**Use it to.** Bring the benefit forward and let people bind their future selves: show the result of setup at once, offer "Remind me", scheduled payments and commitments they set, and send a reminder before a trial converts.
**Misuse.** "Free now, pay later" with the later out of sight: trials that convert silently, deferred payment with hidden terms. Online subscription traps fall under US law (ROSCA 2010), and from 19 June 2026 EU online contracts with a right of withdrawal must offer a withdrawal function (Consumer Rights Directive, Article 11a; national start dates vary; see [../flows.md](../flows.md), section 7).
**See.** [Zero-price effect](#zero-price-effect) · [Status quo bias](#status-quo-bias) · [Prospective memory](attending-remembering.md#prospective-memory)

### Mental accounting

**In one line.** People sort money into separate mental budgets and judge each price against its own account, so identical sums are treated differently.
**Origin.** Thaler 1985, "Mental accounting and consumer choice", *Marketing Science* 4; Thaler 1999, "Mental accounting matters".
**Evidence.** A for the pattern, B for its size. The best-known demonstration (people will travel to save $5 on a $15 item but not on a $125 one, Tversky & Kahneman 1981) replicated in Many Labs 2 at a smaller size than the original (Klein et al. 2018).
**Use it to.** Group charges the way people budget: one total per purpose, a subscription shown both per month and per year, and refunds returned to where the money came from.
**Misuse.** Splitting one cost across labels so that no account looks large (a low fare plus "service", "facility" and "booking" fees), or wallet credit presented as found money.
**See.** [Pain of paying](#pain-of-paying) · [Partitioned and drip pricing](#partitioned-and-drip-pricing) · [Framing effect](#framing-effect)

### Pain of paying

**In one line.** Paying is felt in proportion to how visible the payment is; less visible forms (cards, one tap, credits) hurt less and are spent more freely.
**Origin.** Prelec & Loewenstein 1998, "The red and the black: mental accounting of savings and debt", *Marketing Science* 17, with the phrase credited to Zellermayer 1996; cards against cash in Prelec & Simester 2001.
**Evidence.** B. People bid far more for the same tickets by card than in cash (Prelec & Simester 2001); a meta-analysis of 71 papers finds the cashless effect real but small, and generally weakening over time (Schomburgk, Belli & Hoffmann 2024).
**Use it to.** Keep the amount in view at the moment of commitment: the total on the button ("Pay £42.00"), a receipt at once, and a running total for anything metered.
**Misuse.** Hiding the price to dull the pain: in-game currencies with awkward exchange rates, one-tap purchases that show no amount. The FTC's $245 million settlement with Epic Games concerned design that led to unwanted charges.
**See.** [Mental accounting](#mental-accounting) · [Zero-price effect](#zero-price-effect) · [../components/actions.md](../components/actions.md)

### Zero-price effect

**In one line.** A price of zero attracts demand out of proportion to the saving: people take a free item over a better one they would have preferred at any small price.
**Origin.** Shampanier, Mazar & Ariely 2007, "Zero as a special price: the true value of free products", *Marketing Science* 26.
**Evidence.** B. In the original, cutting both prices by one cent moved most buyers from a 15-cent truffle to a now-free chocolate. The experiments are small-stakes and from one group; treat the size as uncertain.
**Use it to.** Say "free" only where it is the whole truth, and state on the same screen what the free tier includes and where it ends.
**Misuse.** "Free" with a cost attached: a trial that needs a card and renews, a delivery threshold that prompts padding the basket. Calling a product free when the person must pay anything beyond unavoidable delivery costs is banned outright in the EU (Unfair Commercial Practices Directive, Annex I, No 20).
**See.** [Present bias and hyperbolic discounting](#present-bias-and-hyperbolic-discounting) · [Pain of paying](#pain-of-paying) · [Reciprocity](#reciprocity)

### Partitioned and drip pricing

**In one line.** A price split into a headline and mandatory extras, or revealed in stages through checkout, is perceived as lower and leads people to spend more than the same total shown at once.
**Origin.** Morwitz, Greenleaf & Johnson 1998, "Divide and prosper: consumers' reactions to partitioned prices", *Journal of Marketing Research* 35.
**Evidence.** A. In a large field experiment on a ticket marketplace, hiding fees until checkout raised spending by about 21% against showing the full price from the start (Blake et al. 2021).
**Use it to.** Show the all-in price from the first screen and itemise it on request. Costs revealed late are also the leading stated reason for abandoning a checkout (see [../flows.md](../flows.md), section 5).
**Misuse.** Mandatory fees added at the last step. The FTC's fees rule (16 CFR Part 464, in effect since 12 May 2025) requires the total price up front for live-event tickets and short-term lodging; the UK's Digital Markets, Competition and Consumers Act 2024 and EU consumer law require mandatory charges in the stated price.
**See.** [Mental accounting](#mental-accounting) · [Sunk cost effect](#sunk-cost-effect) · [Deceptive patterns (dark patterns)](#deceptive-patterns-dark-patterns)

## 4. Persuasion, and what it becomes

### Scarcity

**In one line.** Things seem more valuable when they are rare, limited or about to become unavailable.
**Origin.** Commodity theory, Brock 1968; the cookie-jar experiment of Worchel, Lee & Adewole 1975, *Journal of Personality and Social Psychology* 32; made a persuasion principle by Cialdini 1984, *Influence*.
**Evidence.** B. Limited supply does raise desirability (reviewed by Lynn 1991). The wider claim that feeling short of something changes how people think fared badly: an audit that re-ran 20 scarcity-priming studies found that most did not replicate (O'Donnell et al. 2021).
**Use it to.** Report a true limit once, with the number and its source: "3 seats left on this flight", "Offer ends 31 March". If the limit is not real or not known, show nothing.
**Misuse.** Invented stock levels, countdowns that reset, "12 people are looking at this". A crawl of 11,000 shopping sites found dark patterns, urgency and scarcity messages prominent among them, on about 11% (Mathur et al. 2019). False limited-time claims are banned in the EU (Unfair Commercial Practices Directive, Annex I, No 7) and named in the FTC's 2022 report.
**See.** [Loss aversion](#loss-aversion) · [Reactance](#reactance) · [Deceptive patterns (dark patterns)](#deceptive-patterns-dark-patterns) · [../engagement.md](../engagement.md)

### Social proof

**In one line.** When unsure, people take what others do as evidence of what is correct.
**Origin.** Sherif 1935 and Asch 1951 on conformity; named as a persuasion principle by Cialdini 1984.
**Evidence.** A for the tendency (133 studies of the Asch task, Bond & Smith 1996), B for its size in any one message: the hotel-towel norm study (Goldstein, Cialdini & Griskevicius 2008) has mixed replications. Displayed popularity also feeds on itself, making outcomes more unequal and less predictable (Salganik, Dodds & Watts 2006).
**Use it to.** Show real, checkable evidence where a person is uncertain: verified reviews with the full distribution, the negative ones included; counts with a date; customers who agreed to be named.
**Misuse.** Fake or cherry-picked reviews, invented activity ("Anna from Leeds just bought"), inflated counts. Fake reviews are banned by the FTC's rule on reviews and testimonials (16 CFR Part 465, 2024) and in the EU (Unfair Commercial Practices Directive, Annex I, Nos 23b and 23c).
**See.** [Authority](#authority) · [Web credibility](wanting.md#web-credibility) · [Social comparison](wanting.md#social-comparison)

### Authority

**In one line.** People defer to those they take to be legitimate experts or officials, and to the symbols of that status.
**Origin.** Hovland & Weiss 1951 on source credibility; Milgram 1963, "Behavioral study of obedience", *Journal of Abnormal and Social Psychology* 67; named as a persuasion principle by Cialdini 1984.
**Evidence.** A for deference to credible sources. Milgram's obedience result was partially replicated under modern ethical limits (Burger 2009), though archival research disputes how the original was run and what it shows (Perry 2013).
**Use it to.** Put the real source beside the claim: the standard met, the auditor named, the author and their qualification, a link to the evidence. Speak with authority only about what the product knows.
**Misuse.** Borrowed symbols: invented badges, "as seen in" logos used without permission, a dialog imitating the operating system. Undisclosed paid endorsements breach the FTC's Endorsement Guides (16 CFR Part 255).
**See.** [Social proof](#social-proof) · [Web credibility](wanting.md#web-credibility) · [Trust and transparency](wanting.md#trust-and-transparency)

### Reciprocity

**In one line.** People feel obliged to return a favour, including one they did not ask for.
**Origin.** Gouldner 1960, "The norm of reciprocity", *American Sociological Review* 25; tested by Regan 1971; named as a persuasion principle by Cialdini 1984.
**Evidence.** A in the laboratory, B in the field: a gift enclosed with some 10,000 charity letters raised the share who donated by 17% (small gift) and 75% (large gift) (Falk 2007), but the extra effort bought by an unexpected pay rise faded within hours (Gneezy & List 2006).
**Use it to.** Give value before asking: let people use the product, read the article or see the result, and ask for the account or the review when there is something to save or say.
**Misuse.** A "gift" used as a debt: content shown and then gated behind an email wall, a free sample that starts a subscription, a favour followed at once by a request that is awkward to refuse.
**See.** [Zero-price effect](#zero-price-effect) · [Commitment and consistency](#commitment-and-consistency) · [../flows.md](../flows.md)

### Commitment and consistency

**In one line.** After a small voluntary step, people tend to act in line with it, so a small request granted makes a larger related one more likely.
**Origin.** Freedman & Fraser 1966, "Compliance without pressure: the foot-in-the-door technique", *Journal of Personality and Social Psychology* 4; rooted in Festinger 1957; named by Cialdini 1984.
**Evidence.** B. Reviews find the foot-in-the-door effect real but small, and absent or reversed under some conditions (Burger 1999).
**Use it to.** Begin with the smallest useful step and let people state their own goal: one field first, a target they set, a plan they wrote. Then hold the product to their commitment, not them to yours.
**Misuse.** The low-ball: agree a price or plan, then change the terms once the person feels committed. Also "build your plan" funnels that harvest effort before showing the price.
**See.** [Sunk cost effect](#sunk-cost-effect) · [Endowed progress effect](wanting.md#endowed-progress-effect) · [../guidance.md](../guidance.md)

### Reactance

**In one line.** When people feel a freedom is being removed or pushed, they are moved to restore it, often by doing the opposite.
**Origin.** Brehm 1966, *A Theory of Psychological Reactance*.
**Evidence.** A. Measured as a blend of anger and counter-arguing (Dillard & Shen 2005), a model confirmed in meta-analysis (Rains 2013); forceful, controlling wording provokes it reliably.
**Use it to.** Keep choices real and wording unforced: "You can turn this off in Settings", a visible "Not now" of equal weight, and no modal demanding a decision the person did not come to make.
**Misuse.** Walls that block content (cookie, sign-up, app-install) and prompts repeated after a refusal, which breed resentment and reflex dismissal. Rarer: reverse psychology as a sales tactic.
**See.** [Scarcity](#scarcity) · [Self-determination theory](wanting.md#self-determination-theory) · [Habituation and alert fatigue](attending-remembering.md#habituation-and-alert-fatigue)

### Deceptive patterns (dark patterns)

**In one line.** Interface designs that steer people into choices they would not make if they understood them: the principles of this section turned against the person.
**Origin.** Named by Brignull 2010; classified by Gray et al. 2018 (CHI); measured across 11,000 shopping sites by Mathur et al. 2019 (CSCW).
**Evidence.** A that they work, which is the problem: in an experiment offering a dubious protection plan, 11% accepted under neutral design, 26% under mild dark patterns and 42% under aggressive ones, and the mild ones drew little backlash (Luguri & Strahilevitz 2021).
**Use it to.** Review a flow against the list: hidden costs, preselected extras, shaming refusals, false urgency, obstruction, disguised adverts, nagging. Ask of each step whether the person would still choose it if they understood exactly how it worked.
**Misuse.** Building them. Article 25 of the EU Digital Services Act bars platform interfaces that deceive or manipulate, and the FTC's 2022 report *Bringing Dark Patterns to Light* treats them as deceptive or unfair under existing law.
**See.** [Nudge, choice architecture and sludge](#nudge-choice-architecture-and-sludge) · [../flows.md](../flows.md) · [../engagement.md](../engagement.md)

## 5. Errors of judgement, the designer's included

### Confirmation bias

**In one line.** People look for, notice and remember evidence that fits what they already believe, and test ideas by seeking confirmation instead of refutation.
**Origin.** Wason 1960, "On the failure to eliminate hypotheses in a conceptual task", *Quarterly Journal of Experimental Psychology* 12; reviewed by Nickerson 1998, *Review of General Psychology* 2.
**Evidence.** A. Among the best-documented reasoning biases; in meta-analysis people prefer information that agrees with them by a moderate margin (Hart et al. 2009).
**Use it to.** Guard research against the team's hopes: write down before a test what result would show the design is wrong, count failures as carefully as successes, and have someone other than the designer run the session.
**Misuse.** Leading questions ("Was that easy?"), demonstrations in place of tests, and quoting the one participant who agreed.
**See.** [False consensus effect](#false-consensus-effect) · [Curse of knowledge](#curse-of-knowledge) · [../studio.md](../studio.md)

### Availability heuristic

**In one line.** People judge how common or likely something is by how easily examples come to mind.
**Origin.** Tversky & Kahneman 1973, "Availability: a heuristic for judging frequency and probability", *Cognitive Psychology* 5.
**Evidence.** A for the tendency: vivid, publicised causes of death are overestimated and quiet ones underestimated (Lichtenstein et al. 1978). B for the mechanism, which is sometimes the number of examples recalled and sometimes the ease of recalling them (Schwarz et al. 1991).
**Use it to.** Replace impressions with counts, in the interface and in the team: show how often a risk occurs ("2 of your last 400 uploads failed"), and rank problems by measured frequency, not by the latest complaint.
**Misuse.** Redesigning around one memorable support ticket or the loudest stakeholder; or frightening people with vivid, rare risks to sell protection.
**See.** [Confirmation bias](#confirmation-bias) · [Planning fallacy](#planning-fallacy) · [Serial position effect](attending-remembering.md#serial-position-effect)

### Curse of knowledge

**In one line.** Once people know something they cannot easily imagine not knowing it, and they overestimate how clear their message is to others.
**Origin.** Camerer, Loewenstein & Weber 1989, "The curse of knowledge in economic settings", *Journal of Political Economy* 97; a relative of hindsight bias (Fischhoff 1975).
**Evidence.** A for hindsight bias, its closest measured relative (meta-analysis by Guilbault et al. 2004). B for the famous illustration, an unpublished 1990 dissertation in which people tapping out songs expected half to be recognised and listeners named 3 of 120 (Newton 1990).
**Use it to.** Test every label, icon and error message on someone who has never seen the product, and write in the words they use. Assume internal names, abbreviations and unlabelled icons will not be understood.
**Misuse.** "It's obvious" and "they'll work it out" as arguments in review; jargon defended because the team reads it fluently.
**See.** [False consensus effect](#false-consensus-effect) · [Mental models](attending-remembering.md#mental-models) · [../mental-models.md](../mental-models.md)

### False consensus effect

**In one line.** People overestimate how many others share their opinions, preferences and habits.
**Origin.** Ross, Greene & House 1977, "The 'false consensus effect'", *Journal of Experimental Social Psychology* 13.
**Evidence.** A. Confirmed across 115 tests in an early meta-analysis (Mullen et al. 1985) and replicated in Many Labs 2 (Klein et al. 2018).
**Use it to.** Treat "I would never use that" and "everyone knows this" as facts about the speaker. Decide by observing the people the product is for, and recruit beyond the team and its friends.
**Misuse.** Designing for oneself and calling it intuition; waving away large text, small screens or slow connections because nobody in the room uses them.
**See.** [Curse of knowledge](#curse-of-knowledge) · [Confirmation bias](#confirmation-bias) · [../studio.md](../studio.md)

### Halo effect

**In one line.** One salient quality colours the judgement of unrelated ones: what looks good is assumed to be good in other ways.
**Origin.** Thorndike 1920, "A constant error in psychological ratings", *Journal of Applied Psychology* 4; shown experimentally by Nisbett & Wilson 1977.
**Evidence.** A. It underlies the aesthetic-usability effect and runs both ways: a visible fault (a typo, a broken image, a slow first load) lowers the rating of everything around it.
**Use it to.** Fix the visible faults on the first screen before polishing the tenth. In testing, separate what people say from what they do, because a handsome prototype is rated easier than it is.
**Misuse.** Polish as cover for a product that does not work; a high satisfaction score read as proof of usability.
**See.** [composing.md](composing.md) · [Web credibility](wanting.md#web-credibility) · [Negativity bias](wanting.md#negativity-bias) · [../aesthetics.md](../aesthetics.md)

### Illusion of control

**In one line.** People overestimate their influence over outcomes governed by chance, especially when the situation has the trappings of skill such as choice or practice.
**Origin.** Langer 1975, "The illusion of control", *Journal of Personality and Social Psychology* 32.
**Evidence.** B. Supported in meta-analysis (Presson & Benassi 1996), but two-sided: where people really have a great deal of control they underestimate it (Gino, Sharek & Moore 2011).
**Use it to.** Make every control do what it appears to do, and say so when it has nothing to do: a refresh that reports "Up to date", a setting that states when it takes effect.
**Misuse.** Controls that change nothing: a privacy toggle with no effect, a "stop" button on a game of chance, a choice whose outcome is already fixed. A control that lies is a deception even when it comforts.
**See.** [Sense of agency](wanting.md#sense-of-agency) · [Variable-ratio reinforcement](wanting.md#variable-ratio-reinforcement) · [Labour illusion and operational transparency](wanting.md#labour-illusion-and-operational-transparency)

### Planning fallacy

**In one line.** People underestimate how long their own tasks will take, even when they know that similar tasks overran.
**Origin.** Kahneman & Tversky 1979, "Intuitive prediction: biases and corrective procedures"; tested by Buehler, Griffin & Ross 1994, *Journal of Personality and Social Psychology* 67.
**Evidence.** A. In the 1994 studies students predicted finishing a thesis in 34 days on average and took 56. Estimates improve when based on how long comparable past tasks took.
**Use it to.** Print time estimates from measured medians, not hopes ("Most people finish in about 8 minutes"), list what will be needed to hand, and let long tasks be saved and resumed, because people start them without enough time.
**Misuse.** "Takes 2 minutes" on a 15-minute form; a progress bar whose steps are far from equal.
**See.** [Availability heuristic](#availability-heuristic) · [Goal-gradient effect](wanting.md#goal-gradient-effect) · [../flows.md](../flows.md)

### Dunning–Kruger effect

**In one line.** As popularly told, the least skilled are the most confident. As measured, low scorers overestimate their rank and high scorers slightly underestimate it.
**Origin.** Kruger & Dunning 1999, "Unskilled and unaware of it", *Journal of Personality and Social Psychology* 77.
**Evidence.** B. The pattern in the data replicates, but much of it follows from regression to the mean combined with most people rating themselves above average (Krueger & Mueller 2002; Gignac & Zajenkowski 2020). The "peak of Mount Stupid" curve appears nowhere in the paper: D.
**Use it to.** Avoid setting up a product by asking people to rate their own skill ("Beginner or expert?"). Start everyone on one clear path and let behaviour show expertise: shortcuts used, features found.
**Misuse.** An insult for people who struggle with a design; or a reason to disregard confident feedback from customers.
**See.** [Self-efficacy](wanting.md#self-efficacy) · [Curse of knowledge](#curse-of-knowledge) · [Power law of practice](attending-remembering.md#power-law-of-practice)

## 6. Checks

- [ ] Every preselected option is the one the person would pick on reflection; nothing that costs money or shares data is pre-ticked
- [ ] The full price, with all mandatory fees, appears on the first screen that shows a price and again on the pay button
- [ ] Every stock level, deadline, count and review on the page is real, dated and traceable to its source
- [ ] Accept and decline have equal visual weight and neutral wording, and a refusal is not asked again in the same session
- [ ] Cancelling, opting out and deleting take no more steps than signing up, through the same channel
- [ ] Every plan in a price table is the best choice for some real customer, and the middle tier is labelled by who it is for
- [ ] Large option sets have a recommended choice, filters and attributes in a fixed order
- [ ] A reminder is sent before any trial converts or subscription renews
- [ ] Destructive actions state what will be lost in absolute numbers and offer undo or a grace period
- [ ] Time estimates shown to people come from measured medians
- [ ] Every control does what it appears to do; none is a placebo
- [ ] No design rationale cites decision fatigue, the paradox of choice or behavioural priming as settled science
- [ ] Research plans state in advance what result would count against the design, and participants come from outside the team
