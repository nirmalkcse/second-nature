# Judging: risk, persuasion, motivation and experience

*Thirty-five principles of judgement under risk, comparison, persuasion, behaviour change, adoption and product emotion, each with its origin, an evidence grade, the decision it supports in any medium and the misuse to refuse.*

This volume extends [deciding.md](deciding.md), which holds defaults, framing, loss aversion, pricing and Cialdini's first five principles, and [wanting.md](wanting.md), which holds self-determination, habit, reward and trust; read those first. Learning and memory are in [learning.md](learning.md); the build detail for reward and engagement is in [../engagement.md](../engagement.md), and aesthetic response in [../aesthetics.md](../aesthetics.md). Persuasion entries describe deceptive uses only so they can be recognised and refused: **Use it to** gives the honest use, **Misuse** names the pattern.

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Several famous effects here failed large replications; the entries say so. Legal references are as of December 2026.

**Goes further:** [canon/interaction-cognition](../canon/interaction-cognition.md) (the papers, verified).

## Contents

1. Risk, probability and bad news
2. Comparison, commitment and self-image
3. Persuasion, and the deceptive forms to refuse
4. Conditioning, goals and adoption
5. Experience and emotion
6. Checks

## 1. Risk, probability and bad news

### Affect heuristic

**In one line.** People judge risk and benefit from one feeling about the thing: what feels good seems both safer and more useful, so judged risk and benefit move in opposite directions.
**Origin.** Finucane, Alhakami, Slovic & Johnson 2000, "The affect heuristic in judgments of risks and benefits", *Journal of Behavioral Decision Making* 13; Slovic, Finucane, Peters & MacGregor 2002, in Gilovich, Griffin & Kahneman (eds), *Heuristics and Biases* (Cambridge University Press).
**Evidence.** A. Information that raised perceived benefit lowered perceived risk in the 2000 experiments, and the inverse relation recurs across hazards and countries.
**Use it to.** Set tone to match the true risk on security warnings, health results and money screens: a calm, neutral tone for a routine notice, a distinct and serious one for a real threat, so feeling and fact agree.
**Misuse.** A cheerful, friendly skin on a high-risk product (lending, gambling, crypto) so that it feels safe; alarm styling on a minor issue to sell a fix.
**See.** [Natural frequencies](#natural-frequencies) · [Framing effect](deciding.md#framing-effect) · [../writing.md](../writing.md)

### Natural frequencies

**In one line.** Risks stated as counts of people ("3 in 100") are understood far better than percentages or conditional probabilities.
**Origin.** Gigerenzer & Hoffrage 1995, "How to improve Bayesian reasoning without instruction: frequency formats", *Psychological Review* 102.
**Evidence.** A. Correct Bayesian answers rose from 16% to 46% with natural frequencies in the original; a meta-analysis confirms the gain at lower absolute levels, about 4% to 24% (McDowell & Jacobs 2017, *Psychological Bulletin* 143).
**Use it to.** Write medical, safety, fraud and AI-confidence results as counts with a stated reference group: "Of 1,000 people like you, 8 have this; this test flags 10 of them, and 2 of those flags are wrong." Draw it as an icon array of 100 or 1,000 marks.
**Misuse.** Choosing the format that flatters: a relative risk ("halves your risk") without the absolute counts behind it.
**See.** [Base-rate neglect](#base-rate-neglect) · [Signal detection theory](learning.md#signal-detection-theory) · [../dataviz.md](../dataviz.md)

### Base-rate neglect

**In one line.** People judge the chance that something is true from how well the evidence fits it and ignore how common it is to begin with.
**Origin.** Kahneman & Tversky 1973, "On the psychology of prediction", *Psychological Review* 80; Bar-Hillel 1980, "The base-rate fallacy in probability judgments", *Acta Psychologica* 44.
**Evidence.** A, with conditions. Asked about a positive result on a test for a disease with prevalence 1 in 1,000 and a 5% false-positive rate, only 11 of 60 Harvard Medical School staff and students gave the correct answer, about 2%, and the commonest answer was 95% (Casscells, Schoenberger & Graboys 1978, *New England Journal of Medicine* 299); a later replication found similar rates. Neglect shrinks when the numbers are given as natural frequencies.
**Use it to.** Show the base rate beside every alert and score: "1 in 50 transactions flagged like this is fraud", "This alarm has been real 3 times in the last 40." Report precision, not only accuracy.
**Misuse.** Alarming people with a sensitive test result and no prevalence, to sell a follow-up product.
**See.** [Natural frequencies](#natural-frequencies) · [Availability heuristic](deciding.md#availability-heuristic) · [Signal detection theory](learning.md#signal-detection-theory)

### Ambiguity aversion

**In one line.** People prefer a known risk to an unknown one, even when the unknown might be better: unknown odds repel more than known bad odds.
**Origin.** Ellsberg 1961, "Risk, ambiguity, and the Savage axioms", *Quarterly Journal of Economics* 75.
**Evidence.** A for the classic urn choices; B for generality: reviews find aversion for moderate and likely gains but ambiguity seeking for unlikely gains and for losses (Trautmann & van de Kuilen 2015).
**Use it to.** Replace vague promises with ranges: a delivery window ("Tue 12 to Thu 14 Mar"), a price range before a quote, what an AI tool can and cannot do, and how long a job usually takes.
**Misuse.** "From £9" headlines and "results may vary" small print that keep the real number unknowable until commitment.
**See.** [Certainty and pseudo-certainty effects](#certainty-and-pseudo-certainty-effects) · [Trust and transparency](wanting.md#trust-and-transparency) · [Planning fallacy](deciding.md#planning-fallacy)

### Certainty and pseudo-certainty effects

**In one line.** Removing the last bit of risk is valued far above an equal reduction elsewhere, and outcomes that only look certain within one stage of a choice are treated as certain.
**Origin.** Kahneman & Tversky 1979, "Prospect theory", *Econometrica* 47 (certainty); Tversky & Kahneman 1981, *Science* 211 (pseudo-certainty).
**Evidence.** A. The certainty effect is among the prospect-theory patterns replicated in 19 countries (Ruggeri et al. 2020, *Nature Human Behaviour* 4).
**Use it to.** Offer real guarantees in plain terms where they exist (a full refund within 30 days, no questions) and state their conditions beside them.
**Misuse.** "Guaranteed" or "100% protected" claims whose exclusions make them uncertain; overpriced insurance and extended warranties sold on the wish to remove all risk.
**See.** [Ambiguity aversion](#ambiguity-aversion) · [Loss aversion](deciding.md#loss-aversion) · [Zero-price effect](deciding.md#zero-price-effect)

### Identifiable victim effect

**In one line.** The claim that one named, pictured person moves people to give more than statistics about many.
**Origin.** Schelling 1968, "The life you save may be your own", in Chase (ed.), *Problems in Public Expenditure Analysis* (Brookings); Small, Loewenstein & Slovic 2007, *Organizational Behavior and Human Decision Processes* 102.
**Evidence.** D as a reliable lever. A meta-analysis of 41 studies found r = .05 (Lee & Feeley 2016, *Social Influence* 11); a reanalysis of the same studies correcting for publication bias put the mean effect at r = .002, and a preregistered replication of Small et al. found no effect (Maier, Wong & Feldman 2023, *Collabra: Psychology* 9).
**Use it to.** Use a single story to illustrate a pattern you also quantify: the case study names its person and states how typical their result was.
**Misuse.** An exceptional anecdote presented as typical ("Sam earned £5,000 in a week"), or a vivid single case that outweighs the numbers in a safety decision.
**See.** [Base-rate neglect](#base-rate-neglect) · [Storytelling](composing.md#storytelling) · [Availability heuristic](deciding.md#availability-heuristic)

### Ostrich effect

**In one line.** People avoid information they expect to be bad, checking balances, results and messages less often when things are going badly.
**Origin.** Karlsson, Loewenstein & Seppi 2009, "The ostrich effect: selective attention to information", *Journal of Risk and Uncertainty* 38; reviewed in Golman, Hagmann & Loewenstein 2017, "Information avoidance", *Journal of Economic Literature* 55.
**Evidence.** B. In 1.1 million retirement accounts, logins fell 9.5% after market declines (Sicherman, Loewenstein, Seppi & Utkus 2016, *Review of Financial Studies* 29); a smaller study of active online investors found monitoring rose after both gains and losses, the "meerkat effect" (Gherzi, Egan, Stewart, Haisley & Ayton 2014, *Journal of Economic Behavior & Organization* 107).
**Use it to.** Make bad news bearable to open: a summary that leads with what can be done, a gentle first line in notifications, and a regular digest so problems are not discovered all at once.
**Misuse.** Hiding fees, overdrafts or falling results in places people avoid; or alarm-styled reminders that make people stop opening the app.
**See.** [Negativity bias](wanting.md#negativity-bias) · [Mere-measurement effect](#mere-measurement-effect) · [../feedback.md](../feedback.md)

### Risk compensation

**In one line.** When a safety measure makes people feel safer, some of them behave less carefully, offsetting part of the benefit.
**Origin.** Peltzman 1975, "The effects of automobile safety regulation", *Journal of Political Economy* 83; risk homeostasis, Wilde 1982, *Risk Analysis* 2.
**Evidence.** B for partial offset: seat-belt studies found offsetting behaviour small beside the lives saved (Evans & Graham 1991), and reviews find it varies with how visible the safety gain is (Hedlund 2000, *Injury Prevention* 6). D for full homeostasis, the claim that safety measures never reduce harm.
**Use it to.** Design the safety net and the attention together: undo plus a clear statement of what was changed, autopilot plus checks that the person is still watching, trash that empties after 30 days with a warning.
**Misuse.** Withholding undo or confirmation "so people stay careful", or citing the effect against safety measures that save lives.
**See.** [Forgiveness and undo](acting.md#forgiveness-and-undo) · [Automation bias and algorithm aversion](wanting.md#automation-bias-and-algorithm-aversion) · [Situation awareness (three levels)](operating.md#situation-awareness)

## 2. Comparison, commitment and self-image

### Distinction bias

**In one line.** Comparing options side by side makes small differences look important that would not matter in use.
**Origin.** Hsee & Zhang 2004, "Distinction bias: misprediction and mischoice due to joint evaluation", *Journal of Personality and Social Psychology* 86; built on Hsee 1996, the evaluability hypothesis, *Organizational Behavior and Human Decision Processes* 67.
**Evidence.** B. In Hsee's dictionary study a 20,000-entry dictionary with a torn cover drew about $27 against $19 when seen beside a 10,000-entry new one, but about $20 against $24 when each was seen alone (figures from a review of the study).
**Use it to.** In comparison tables, show the attributes that change the experience first and say what a difference means in use ("12 MP is plenty for screens and A4 prints").
**Misuse.** Spec tables that magnify trivial gaps to upsell the top tier.
**See.** [Decoy (asymmetric dominance) effect](deciding.md#decoy-asymmetric-dominance-effect) · [Left-digit effect](#left-digit-effect) · [../guidance.md](../guidance.md)

### Left-digit effect

**In one line.** People anchor on the leftmost digit, so £4.99 reads as much less than £5.00.
**Origin.** Thomas & Morwitz 2005, "Penny wise and pound foolish: the left-digit effect in price cognition", *Journal of Consumer Research* 32.
**Evidence.** A. Shown in experiments and in the field: across 22 million used-car sales, prices drop sharply at each 10,000-mile odometer threshold (Lacetera, Pope & Sydnor 2012, *American Economic Review* 102).
**Use it to.** Show totals and comparisons honestly: round where precision adds nothing, and put the full total, with fees, on the button.
**Misuse.** Prices set one penny below a threshold paired with fees added later, so the headline digit and the paid total diverge.
**See.** [Anchoring](deciding.md#anchoring) · [Partitioned and drip pricing](deciding.md#partitioned-and-drip-pricing) · [Distinction bias](#distinction-bias)

### Cognitive dissonance and effort justification

**In one line.** When actions and beliefs conflict, people adjust the belief; having worked hard for something, they value it more.
**Origin.** Festinger 1957, *A Theory of Cognitive Dissonance* (Stanford University Press); Aronson & Mills 1959, "The effect of severity of initiation on liking for a group", *Journal of Abnormal and Social Psychology* 59.
**Evidence.** B at best. A preregistered replication of the classic induced-compliance paradigm across 39 laboratories and 4,898 people found no effect of choice on attitude, though writing the counter-attitudinal essay did shift attitudes against a neutral essay (Vaidis et al. 2024, *Advances in Methods and Practices in Psychological Science* 7); the theory remains widely cited but many of its paradigms are underpowered.
**Use it to.** Reassure people after a decision with facts (what they bought, when it arrives, how to return it), and read loyalty from people who joined through a hard sign-up as possibly inflated.
**Misuse.** Making sign-up deliberately effortful so that people value membership more, or cancellation effortful so that they talk themselves into staying.
**See.** [Sunk cost effect](deciding.md#sunk-cost-effect) · [IKEA effect](wanting.md#ikea-effect) · [Commitment and consistency](deciding.md#commitment-and-consistency)

### Commitment devices

**In one line.** People will choose to restrict their future options to keep a plan their future self might abandon.
**Origin.** Schelling 1984, *Choice and Consequence* (Harvard University Press); Ariely & Wertenbroch 2002, "Procrastination, deadlines, and performance", *Psychological Science* 13.
**Evidence.** A that some people want and benefit from them: 28% of bank clients offered a locked savings account took it, and after a year the offered group's average balances had risen 81 percentage points more than the control group's (Ashraf, Karlan & Yin 2006, *Quarterly Journal of Economics* 121). B for take-up, which is low.
**Use it to.** Offer opt-in self-binding: savings locks, screen-time limits, scheduled sends, deadlines people set themselves, with the terms and the exit shown when they choose.
**Misuse.** Commitment people did not choose: auto-renewing annual plans sold as "savings", or locks with exit fees hidden until needed.
**See.** [Present bias and hyperbolic discounting](deciding.md#present-bias-and-hyperbolic-discounting) · [Temptation bundling](#temptation-bundling) · [Goal-setting theory](#goal-setting-theory)

### Mere-measurement effect

**In one line.** Asking people about their intentions changes what they then do: the question is an intervention.
**Origin.** Sherman 1980, "On the self-erasing nature of errors of prediction", *Journal of Personality and Social Psychology* 39; Morwitz, Johnson & Schmittlein 1993, *Journal of Consumer Research* 20.
**Evidence.** B. A meta-analysis of 116 tests found a small effect, d = 0.24, larger for desirable and easy behaviours and in student samples (Wood et al. 2016, *Personality and Social Psychology Review* 20); a second meta-analysis found g = 0.14, with smaller effects in studies at lower risk of bias (Wilding et al. 2016, *European Review of Social Psychology* 27).
**Use it to.** Treat surveys, check-ins and goal prompts as part of the design: a question about the person's own plan ("When will you do your first workout?") can help them; read results from surveyed groups knowing the survey moved them.
**Misuse.** "Will you be upgrading?" polls used to nudge a purchase; comparing surveyed and unsurveyed groups as if the survey were neutral.
**See.** [Commitment and consistency](deciding.md#commitment-and-consistency) · [Goal-setting theory](#goal-setting-theory) · [../research.md](../research.md)

### Spotlight effect

**In one line.** People overestimate how much others notice their appearance, mistakes and actions.
**Origin.** Gilovich, Medvec & Savitsky 2000, "The spotlight effect in social judgment", *Journal of Personality and Social Psychology* 78.
**Evidence.** B. Students made to wear an embarrassing T-shirt guessed about half of a room would notice it; under a quarter did. Laboratory studies with small student samples.
**Use it to.** Lower social anxiety where others can see: say exactly who sees a profile edit, a typing indicator or a reaction; let people preview their own post as others see it; make presence indicators optional.
**Misuse.** "Your friends will see you skipped today" messages that exploit the fear of being noticed.
**See.** [Social comparison](wanting.md#social-comparison) · [Pratfall effect](#pratfall-effect) · [../media/social.md](../media/social.md)

## 3. Persuasion, and the deceptive forms to refuse

### Liking and unity

**In one line.** People say yes more readily to those they like (similar, familiar, complimentary) and to those they see as one of their own group.
**Origin.** Liking: Cialdini 1984, *Influence*; unity added in Cialdini 2016, *Pre-Suasion* (Simon & Schuster).
**Evidence.** B. Similarity raises compliance in small field experiments, including incidental similarity such as a shared birthday or first name (Burger, Messian, Patel, del Prado & Anderson 2004, *Personality and Social Psychology Bulletin* 30); unity has little independent test yet.
**Use it to.** Speak in the words of the people you serve, show real members of their community with consent, and let a recommendation come from someone they chose to follow.
**Misuse.** Fake familiarity: invented "people like you" claims, AI personas that mirror the person to sell, undisclosed influencer endorsements (FTC Endorsement Guides, 16 CFR Part 255).
**See.** [Social proof](deciding.md#social-proof) · [Computers as social actors](wanting.md#computers-as-social-actors) · [Mere exposure effect](attending-remembering.md#mere-exposure-effect)

### Door-in-the-face

**In one line.** After refusing a large request, people are more likely to agree to a smaller one, which feels like a concession they should return.
**Origin.** Cialdini, Vincent, Lewis, Catalan, Wheeler & Darby 1975, "Reciprocal concessions procedure for inducing compliance", *Journal of Personality and Social Psychology* 31.
**Evidence.** B. A meta-analysis found a reliable effect on saying yes (78 tests, r = .13) but none on actually doing it (39 tests, r = .05) (Feeley, Anker & Aloe 2012, *Communication Monographs* 79).
**Use it to.** Recognise it in your own flows. The honest version is a real choice of sizes shown at once (monthly, yearly, a one-off), not a sequence.
**Misuse.** The retention ladder: a refused cancellation followed by a "special offer", then a pause option, each designed to make the next feel reasonable; or a large donation ask followed by the "small" one the page wanted all along.
**See.** [Commitment and consistency](deciding.md#commitment-and-consistency) · [Reciprocity](deciding.md#reciprocity) · [Deceptive patterns (dark patterns)](deciding.md#deceptive-patterns-dark-patterns)

### Descriptive and injunctive norms (boomerang effect)

**In one line.** Telling people what most others do (descriptive) moves them towards it from both sides; adding what others approve of (injunctive) stops those already doing well from drifting back.
**Origin.** Cialdini, Reno & Kallgren 1990, "A focus theory of normative conduct", *Journal of Personality and Social Psychology* 58; Schultz, Nolan, Cialdini, Goldstein & Griskevicius 2007, *Psychological Science* 18.
**Evidence.** A. In 290 households, average-use feedback cut use in heavy users but raised it in light users until an approving message was added (Schultz et al. 2007); at scale, home energy reports cut use by 2.0% across 600,000 households (Allcott 2011, *Journal of Public Economics* 95).
**Use it to.** When showing people where they stand, pair the average with approval for those doing better ("You used less than most neighbours: well done"), and never publicise how many people fail ("Most people never back up").
**Misuse.** Invented norms ("9 in 10 people choose Premium") and comparisons designed to make people feel below average so they buy.
**See.** [Social proof](deciding.md#social-proof) · [Social comparison](wanting.md#social-comparison) · [Framing effect](deciding.md#framing-effect)

### Pratfall effect

**In one line.** A highly competent person who makes a small blunder is liked more; a person of average competence who does the same is liked less.
**Origin.** Aronson, Willerman & Floyd 1966, "The effect of a pratfall on increasing interpersonal attractiveness", *Psychonomic Science* 4.
**Evidence.** B. The original used 48 male students hearing a taped quiz contestant spill coffee; the effect is an interaction, not a main effect, and later work found it depends on the listener's self-esteem.
**Use it to.** Admit limits plainly once competence is shown: an error message that owns the fault ("We couldn't save this; your text is still here"), an AI answer that states what it is unsure of.
**Misuse.** Staged "honesty" and manufactured flaws to buy trust; or treating the effect as licence for sloppiness, which only helps those already judged highly competent.
**See.** [Service recovery paradox](wanting.md#service-recovery-paradox) · [Trust and transparency](wanting.md#trust-and-transparency) · [../writing.md](../writing.md)

## 4. Conditioning, goals and adoption

### Classical conditioning

**In one line.** A neutral signal repeatedly paired with an outcome comes to evoke the response to that outcome; for likes and dislikes this is evaluative conditioning.
**Origin.** Pavlov 1927, *Conditioned Reflexes* (Oxford University Press).
**Evidence.** A. Evaluative conditioning has a medium average effect, d = 0.52 across 214 studies (Hofmann et al. 2010, *Psychological Bulletin* 136), smaller on implicit measures.
**Use it to.** Keep each sound, haptic and colour paired with one kind of outcome: the success sound only on success, the error tone only on errors, so the signal carries meaning before the text is read.
**Misuse.** Reward sounds and confetti on actions that serve the business (spending, sharing data), training anticipation for them.
**See.** [Shaping (successive approximation)](#shaping-successive-approximation) · [Reward prediction error](wanting.md#reward-prediction-error) · [../sensory.md](../sensory.md)

### Shaping (successive approximation)

**In one line.** A complex behaviour is taught by reinforcing steps that come closer and closer to it, the core method of operant conditioning.
**Origin.** Skinner 1953, *Science and Human Behavior* (Macmillan); operant conditioning in Skinner 1938, *The Behavior of Organisms*.
**Evidence.** A in animal and applied behaviour work. The ethics depend on whether the person chose the target behaviour.
**Use it to.** Build skill the person asked for in small, confirmed steps: the first lesson ends in a working result, the next adds one thing. Acknowledge each step with useful feedback, not points.
**Misuse.** Shaping people towards behaviour they did not choose, such as longer sessions or more posting, step by step so it never feels like a decision.
**See.** [Scaffolding and the zone of proximal development](learning.md#scaffolding-and-the-zone-of-proximal-development) · [Variable-ratio reinforcement](wanting.md#variable-ratio-reinforcement) · [Habit formation](wanting.md#habit-formation)

### Temptation bundling

**In one line.** Pairing something people want with something they should do, and allowing the want only with the should, gets the should done more.
**Origin.** Milkman, Minson & Volpp 2014, "Holding the Hunger Games hostage at the gym", *Management Science* 60.
**Evidence.** B. In 226 gym members, audiobooks available only at the gym raised visits at first, and the effect faded after a holiday break. In a follow-up with 6,792 people, a free audiobook plus encouragement to bundle raised weekly workouts by about 10 to 12% over control, lasting up to 17 weeks after the programme; the encouragement added little beyond the free audiobook alone (Kirgios et al. 2020, *Organizational Behavior and Human Decision Processes* 161).
**Use it to.** Let people pair their own wants with their goals: a playlist kept for runs, a podcast queue for the commute to the gym, a reward they choose for a finished task.
**Misuse.** Locking content people already paid for behind engagement targets.
**See.** [Commitment devices](#commitment-devices) · [Self-determination theory](wanting.md#self-determination-theory) · [../engagement.md](../engagement.md)

### Goal-setting theory

**In one line.** Specific, difficult goals that people accept, with feedback on progress, raise performance more than vague "do your best" goals.
**Origin.** Locke & Latham 1990, *A Theory of Goal Setting and Task Performance* (Prentice Hall); Locke & Latham 2002, *American Psychologist* 57.
**Evidence.** A for the main effect across hundreds of studies; B for its limits: narrow goals can crowd out unmeasured aims, raise risk-taking and invite cheating (Ordóñez, Schweitzer, Galinsky & Bazerman 2009, *Academy of Management Perspectives* 23).
**Use it to.** Let people set a specific target of their own ("Save £200 by June", "3 runs a week"), show progress against it, and suggest a reachable difficulty from their history.
**Misuse.** Product-set targets people did not choose, or goals so narrow that hitting them damages what matters (step counts at the expense of rest).
**See.** [Goal-gradient effect](wanting.md#goal-gradient-effect) · [Goodhart's law](building.md#goodharts-law) · [Commitment devices](#commitment-devices)

### Technology acceptance model (TAM)

**In one line.** Whether people adopt a technology depends mainly on how useful they expect it to be, and secondly on how easy.
**Origin.** Davis 1989, "Perceived usefulness, perceived ease of use, and user acceptance of information technology", *MIS Quarterly* 13.
**Evidence.** B. In the original, perceived usefulness correlated with current use at r = .63 and ease of use at r = .45; the model is self-reported intention more than observed use, and critics call it too thin to guide design (Bagozzi 2007).
**Use it to.** Lead onboarding and launch pages with the concrete benefit ("Your invoices sent and chased automatically"), and remove ease-of-use barriers that block people from seeing it.
**Misuse.** Treating a high intention score as adoption; or polishing ease of use for a product whose usefulness is unproven.
**See.** [Unified theory of acceptance and use of technology (UTAUT)](#unified-theory-of-acceptance-and-use-of-technology-utaut) · [Diffusion of innovations](building.md#diffusion-of-innovations) · [../guidance.md](../guidance.md)

### Unified theory of acceptance and use of technology (UTAUT)

**In one line.** Adoption at work is predicted by expected performance, expected effort, social influence and the conditions that make use possible, moderated by age, gender, experience and whether use is voluntary.
**Origin.** Venkatesh, Morris, Davis & Davis 2003, "User acceptance of information technology: toward a unified view", *MIS Quarterly* 27.
**Evidence.** B. It explained about 70% of the variance in intention (adjusted R²) in its validation data, more than any of the eight models it merged; prediction of actual use is weaker.
**Use it to.** For a workplace or AI tool, plan all four: a measurable benefit, a short first task, visible use by respected colleagues, and the access, training and support that make use possible.
**Misuse.** Mandated use counted as acceptance, or surveys of intention reported as adoption.
**See.** [Technology acceptance model (TAM)](#technology-acceptance-model-tam) · [Automation bias and algorithm aversion](wanting.md#automation-bias-and-algorithm-aversion) · [../ai-interfaces.md](../ai-interfaces.md)

### Uses and gratifications

**In one line.** People choose media to meet needs (information, identity, social contact, diversion); ask what people use a medium for, not what it does to them.
**Origin.** Katz, Blumler & Gurevitch 1973, "Uses and gratifications research", *Public Opinion Quarterly* 37.
**Evidence.** C. A durable framework for research questions; its findings rest on self-report of motives.
**Use it to.** Name the need each surface serves and judge it by that: a news app by whether people feel informed, a messaging feature by whether people stay in touch, not by time spent.
**Misuse.** Inferring needs from engagement metrics, which measure what holds attention, not what people came for.
**See.** [Jordan's four pleasures](#jordans-four-pleasures) · [Hierarchy of user needs](wanting.md#hierarchy-of-user-needs) · [../engagement.md](../engagement.md)

## 5. Experience and emotion

### Pragmatic and hedonic quality

**In one line.** People judge a product on two separate counts: whether it lets them do the task (pragmatic) and whether it stimulates them and expresses who they are (hedonic).
**Origin.** Hassenzahl 2003, "The thing and I", in Blythe et al. (eds), *Funology* (Kluwer); measured with the AttrakDiff questionnaire.
**Evidence.** B. The two factors separate reliably in questionnaire data; how each drives overall appeal varies with task and product.
**Use it to.** Brief and test both: task success for the first, questionnaire items or interviews on stimulation and identity for the second. [../aesthetics.md](../aesthetics.md) holds the working detail.
**Misuse.** Adding novelty to a tool whose pragmatic quality is poor, or treating hedonic quality as decoration added at the end.
**See.** [Emotional design (visceral, behavioural, reflective)](wanting.md#emotional-design-visceral-behavioural-reflective) · [Kano model](wanting.md#kano-model) · [Framework of product experience](#framework-of-product-experience)

### Jordan's four pleasures

**In one line.** Products give four kinds of pleasure: physio (senses and body), socio (relations with others), psycho (mind and emotion) and ideo (values and taste).
**Origin.** Jordan 2000, *Designing Pleasurable Products* (Taylor & Francis), adapting Tiger 1992, *The Pursuit of Pleasure*.
**Evidence.** C. A checklist from practice, not a tested model.
**Use it to.** Check a brief for the pleasures usability work misses: does it feel good to hold or hear, does it help people connect, does it reflect what they value (repairability, provenance, privacy)?
**Misuse.** A pleasures list used to justify features nobody asked for.
**See.** [Pragmatic and hedonic quality](#pragmatic-and-hedonic-quality) · [../delight.md](../delight.md) · [../foundations/meaning.md](../foundations/meaning.md)

### Framework of product experience

**In one line.** Experience of a product has three levels that interact: aesthetic pleasure, attributed meaning, and emotional response.
**Origin.** Desmet & Hekkert 2007, "Framework of product experience", *International Journal of Design* 1.
**Evidence.** C. A conceptual framework built on appraisal theory and aesthetics research, used widely in design research.
**Use it to.** Structure critique and research in three questions: how does it look, sound and feel; what does it mean to the person; what emotion does it produce, and why.
**Misuse.** Collapsing all three into one "delight" score.
**See.** [Appraisal theory of product emotion](#appraisal-theory-of-product-emotion) · [Pragmatic and hedonic quality](#pragmatic-and-hedonic-quality) · [../aesthetics.md](../aesthetics.md)

### Appraisal theory of product emotion

**In one line.** Emotion comes from appraising something against one's concerns (goals, standards, tastes), so the same product moves different people differently.
**Origin.** Scherer 2001, in Scherer, Schorr & Johnstone (eds), *Appraisal Processes in Emotion* (Oxford University Press); applied to products in Desmet 2002, *Designing Emotions* (doctoral thesis, Delft University of Technology).
**Evidence.** B for appraisal theory in emotion research; C for its product application, which is mostly qualitative.
**Use it to.** Predict emotion by naming the person's concern first: a delay angers someone with a deadline and relieves someone who wanted time; write messages for the concern ("Your delivery moved to Friday; your 14:00 slot is kept").
**Misuse.** One emotional tone for every audience, or "delight" designed without knowing what people care about.
**See.** [Framework of product experience](#framework-of-product-experience) · [Expectation violation and surprise](wanting.md#expectation-violation-and-surprise) · [../writing.md](../writing.md)

### Circumplex model of affect

**In one line.** Feelings can be placed on two axes, pleasant to unpleasant (valence) and calm to excited (arousal).
**Origin.** Russell 1980, "A circumplex model of affect", *Journal of Personality and Social Psychology* 39.
**Evidence.** A for two dominant dimensions in self-reported feeling; B as a complete map, since studies find further dimensions such as power and novelty (Fontaine et al. 2007, *Psychological Science* 18).
**Use it to.** Set a target mood as two dials before choosing sound, motion, colour and copy: a meditation app low arousal and pleasant, a match-day app high on both, an alarm high arousal without being unpleasant for longer than needed.
**Misuse.** Treating the two dials as the whole of emotion, which loses the difference between fear and anger (both unpleasant and aroused).
**See.** [Broaden-and-build and positive affect](#broaden-and-build-and-positive-affect) · [Kansei engineering](#kansei-engineering) · [../directions.md](../directions.md)

### Broaden-and-build and positive affect

**In one line.** Mild positive feeling widens attention and makes flexible, creative thinking more likely.
**Origin.** Isen, Daubman & Nowicki 1987, "Positive affect facilitates creative problem solving", *Journal of Personality and Social Psychology* 52; Fredrickson 2001, "The role of positive emotions in positive psychology", *American Psychologist* 56.
**Evidence.** B. Mild positive mood helped on insight tasks such as Duncker's candle problem in the original studies. D for the famous "positivity ratio" of about 3 to 1: its mathematical model was formally withdrawn after critique (Brown, Sokal & Friedman 2013).
**Use it to.** In creative and problem-solving tools, keep the mood calm and pleasant: no alarm styling for routine states, a friendly empty state, small moments of competence. This is the evidence under "attractive things work better" (Norman 2002).
**Misuse.** Quoting a ratio of positive to negative moments as a design target.
**See.** [Aesthetic–usability effect](composing.md#aestheticusability-effect) · [Circumplex model of affect](#circumplex-model-of-affect) · [Flow](attending-remembering.md#flow)

### Positive design

**In one line.** Design for flourishing, combining three ingredients: pleasure, personal significance (goals that matter to the person) and virtue (being a good person).
**Origin.** Desmet & Pohlmeyer 2013, "Positive design: an introduction to design for subjective well-being", *International Journal of Design* 7.
**Evidence.** C. A framework drawing on positive psychology, with case studies more than trials.
**Use it to.** Judge a product by whether people's lives go better for using it: ask in research what it helped them achieve or become, and weigh that above time spent.
**Misuse.** "Wellbeing" features (a mindful-minutes counter) added to a product designed to maximise compulsive use.
**See.** [Self-determination theory](wanting.md#self-determination-theory) · [Stopping cues](wanting.md#stopping-cues) · [../engagement.md](../engagement.md)

### Kansei engineering

**In one line.** Translate the feelings people want from a product into measurable design properties by rating variants on word pairs and relating the ratings to the properties.
**Origin.** Nagamachi 1995, "Kansei engineering: a new ergonomic consumer-oriented technology for product development", *International Journal of Industrial Ergonomics* 15; rating scales from Osgood's semantic differential (Osgood, Suci & Tannenbaum 1957).
**Evidence.** B. Applied in car, appliance and packaging industries with published case studies; results are specific to the products and people tested.
**Use it to.** Before choosing a visual direction, have target customers rate 6 to 12 variants on pairs such as calm–lively and cheap–premium, then keep the properties that move the ratings you want.
**Misuse.** Using a handful of colleagues as raters, or treating one study's mapping as universal.
**See.** [Circumplex model of affect](#circumplex-model-of-affect) · [../directions.md](../directions.md) · [../aesthetics.md](../aesthetics.md)

### Presence (place and plausibility illusions)

**In one line.** The sense of being in a mediated place (place illusion) and that what happens there is really happening (plausibility illusion).
**Origin.** Slater & Wilbur 1997, *Presence: Teleoperators and Virtual Environments* 6; Lombard & Ditton 1997, *Journal of Computer-Mediated Communication* 3; Slater 2009, *Philosophical Transactions of the Royal Society B* 364.
**Evidence.** B. People respond to a virtual drop with raised heart rate (Meehan et al. 2002), but questionnaire measures of presence are weak (Slater 2004).
**Use it to.** In XR and immersive media, protect both illusions: steady tracking and low latency for place; consistent responses of the world and its characters to the person for plausibility. One broken response costs more than lower visual fidelity.
**Misuse.** Chasing photorealism while the world ignores the person; measuring presence by a post-session questionnaire alone.
**See.** [Lusory attitude](#lusory-attitude) · [Latency perception](acting.md#latency-perception) · [../immersion.md](../immersion.md)

### Lusory attitude

**In one line.** Play is accepting unnecessary obstacles for the sake of the activity; friction is welcome only when it is chosen.
**Origin.** Suits 1978, *The Grasshopper: Games, Life and Utopia* (University of Toronto Press), defining a game as "the voluntary attempt to overcome unnecessary obstacles".
**Evidence.** C. A philosophical definition, widely used in game design.
**Use it to.** Test any gamified flow: would the person choose this obstacle if it were optional? Put challenge in places people opt into (a practice mode, a puzzle) and keep required tasks free of it.
**Misuse.** Gamified friction on necessary tasks (a quiz before a refund, streaks on a utility).
**See.** [Gamification](wanting.md#gamification) · [Flow](attending-remembering.md#flow) · [Desirable difficulties](learning.md#desirable-difficulties)

## 6. Checks

- [ ] Risks, test results and AI confidence are stated as counts with a reference group, with the base rate beside every alert
- [ ] Tone and styling of warnings match the severity of the risk
- [ ] Delivery dates, prices and capabilities are given as ranges, not "from" figures with hidden conditions
- [ ] Every "guaranteed" claim states its conditions beside it
- [ ] Case studies say how typical their result is
- [ ] Undo and safety nets come with a clear statement of what changed
- [ ] Comparison tables lead with attributes that change the experience and explain what a difference means in use
- [ ] Cancellation shows one screen with every option at once, with no sequence of offers
- [ ] Norm messages pair the average with approval and never publicise how many people fail
- [ ] Each sound, haptic and colour signal is paired with one kind of outcome
- [ ] Goals, locks and commitments are set by the person, with the exit visible when they choose
- [ ] No rationale cites the identifiable victim effect, effort justification or a positivity ratio as settled science
