# Wanting: motivation, reward, emotion and social response

*Thirty-six principles of motivation, reward, emotion and trust, each with its origin, an evidence grade, the humane design decision it supports and the compulsive or deceptive use to refuse.*

This is the motivation and emotion volume of the principles encyclopedia. [../engagement.md](../engagement.md) holds the evidence tables, the law and the build detail for reward, habit and gamification, so those entries here are short and point there; [../delight.md](../delight.md) covers tactile pleasure and [deciding.md](deciding.md) covers choice and persuasion. Flow, the peak–end rule, the Zeigarnik effect and mere exposure are in [attending-remembering.md](attending-remembering.md); aesthetic judgement is in [composing.md](composing.md) and [../aesthetics.md](../aesthetics.md).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the popular claim built on it deserve different marks. This library does not build compulsion: where a mechanic works only if the person does not understand it, **Use it to** gives the way to recognise it and the humane alternative. Legal references are as of December 2026.

**Goes further:** [judging](judging.md) (more motivation entries) · [relating](relating.md) (gamification and play) · [operating](operating.md) (trust calibration).

## Contents

1. Motivation: why people act at all
2. Progress, effort and ownership
3. Reward, and its compulsive forms
4. Emotion and expectation
5. Social response and trust
6. Checks

## 1. Motivation: why people act at all

### Effectance and competence motivation

**In one line.** People are moved to have an effect on their surroundings and take pleasure in doing so competently, with no further reward needed.
**Origin.** White 1959, "Motivation reconsidered: the concept of competence", *Psychological Review* 66.
**Evidence.** B. A theoretical paper built on studies of exploration and play in animals and children; its core claim survives as the competence need of self-determination theory, which carries the experimental support.
**Use it to.** Make cause and effect unmistakable: answer every press on the way down within 100 ms, move the object with the hand, and show the result where the person is already looking.
**Misuse.** Feedback piled on for its own sake (shake, particles, fanfare), which raises ratings without helping anyone do anything.
**See.** [Sense of agency](#sense-of-agency) · [Self-determination theory](#self-determination-theory) · [../delight.md](../delight.md) · [../feedback.md](../feedback.md)

### Self-determination theory

**In one line.** Lasting, self-chosen motivation depends on three needs: autonomy (I chose this), competence (I am getting better at it) and relatedness (it connects me to people who matter).
**Origin.** Deci & Ryan 1985, *Intrinsic Motivation and Self-Determination in Human Behavior*; Ryan & Deci 2000, *American Psychologist* 55.
**Evidence.** A as a framework with a large experimental literature; in games, satisfaction of the three needs predicted enjoyment and the wish to keep playing (Ryan, Rigby & Przybylski 2006). Its use in interface research is often shallow (Tyack & Mekler 2020).
**Use it to.** Check a feature against each need: can the person decline, undo and configure it; does it show them improving at something they care about; does it connect them with people they chose.
**Misuse.** Autonomy as a settings page nobody opens, competence as points, relatedness as a forced social feed. The needs are met by the task, not by decoration laid over it.
**See.** [Overjustification effect](#overjustification-effect) · [Effectance and competence motivation](#effectance-and-competence-motivation) · [Reactance](deciding.md#reactance) · [../engagement.md](../engagement.md)

### Self-efficacy

**In one line.** A person's belief that they can carry out a specific task predicts whether they try, how long they persist and how they take failure.
**Origin.** Bandura 1977, "Self-efficacy: toward a unifying theory of behavioral change", *Psychological Review* 84; for computing, Compeau & Higgins 1995, *MIS Quarterly* 19.
**Evidence.** A. Related to performance across 114 studies of work tasks (Stajkovic & Luthans 1998), and raised most by succeeding at the task itself, then by seeing similar people succeed.
**Use it to.** Arrange an early, real success: a first result in the first minute, on the person's own material. Word errors as a fixable state of the system ("That card was declined. Try another or check the number"), never as a verdict on the person.
**Misuse.** Praise for trivial actions ("Great job!" for opening a menu), which reads as condescension; or an easy first run followed by a cliff.
**See.** [Learned helplessness](#learned-helplessness) · [Dunning–Kruger effect](deciding.md#dunningkruger-effect) · [../guidance.md](../guidance.md)

### Learned helplessness

**In one line.** After repeated bad outcomes that nothing they do can change, people and animals stop trying, even once control becomes possible.
**Origin.** Seligman & Maier 1967, "Failure to escape traumatic shock", *Journal of Experimental Psychology* 74; in people, Hiroto 1974.
**Evidence.** A for the behaviour, with the explanation reversed by its own authors: passivity is the default response to prolonged adversity, and what is learned is the presence of control, which then protects (Maier & Seligman 2016, *Psychological Review* 123).
**Use it to.** Give every failure a next action that works: an error says what to do, a disabled control says why and who can enable it, and a retry does something different from the attempt that failed.
**Misuse.** Dead ends that teach people not to bother: errors with no remedy, settings that silently revert, support loops, cancellation mazes. Also the phrase used to blame people for giving up on a hostile design.
**See.** [Self-efficacy](#self-efficacy) · [Sense of agency](#sense-of-agency) · [Nudge, choice architecture and sludge](deciding.md#nudge-choice-architecture-and-sludge) · [../feedback.md](../feedback.md)

### Sense of agency

**In one line.** The experience of being the one who caused an outcome; it depends on the outcome following the action quickly, predictably and as intended.
**Origin.** Intentional binding: Haggard, Clark & Kalogeras 2002, "Voluntary action and conscious awareness", *Nature Neuroscience* 5. For interfaces: Coyle et al. 2012 (CHI); Limerick, Coyle & Moore 2014, *Frontiers in Human Neuroscience* 8.
**Evidence.** A for binding in the laboratory, B for interfaces: in a pointing task, mild assistance preserved the feeling of agency and strong assistance removed it (Coyle et al. 2012).
**Use it to.** Keep the person the author of what happens: respond within 100 ms, present automated changes as suggestions that can be accepted or reverted in one step, and keep continuation (autoplay, auto-advance) off until asked for.
**Misuse.** Automation that acts silently and leaves the person to discover it; or a show of control over an outcome already decided.
**See.** [Effectance and competence motivation](#effectance-and-competence-motivation) · [Illusion of control](deciding.md#illusion-of-control) · [Automation bias and algorithm aversion](#automation-bias-and-algorithm-aversion) · [../engagement.md](../engagement.md)

### Overjustification effect

**In one line.** An expected reward for something a person already enjoys can reduce their interest in it once the reward stops.
**Origin.** Deci 1971, *Journal of Personality and Social Psychology* 18; Lepper, Greene & Nisbett 1973, "Undermining children's intrinsic interest with extrinsic reward", in volume 28 of that journal.
**Evidence.** A, after a contested decade: across 128 experiments, expected tangible rewards lowered later free-choice motivation (d = −0.28 to −0.40) and positive feedback raised it (d = +0.33) (Deci, Koestner & Ryan 1999). Unexpected rewards did no harm in the 1973 study.
**Use it to.** Reward with information about competence ("Your fastest week so far") instead of tokens for turning up, and leave alone whatever people already do for its own sake.
**Misuse.** Points, badges or cash for reading, learning or creating, then surprise when activity collapses as the rewards end.
**See.** [Self-determination theory](#self-determination-theory) · [Gamification](#gamification) · [../engagement.md](../engagement.md)

### Fogg behaviour model

**In one line.** A behaviour happens when motivation, ability and a prompt coincide (B = MAP); when it does not happen, at least one is missing.
**Origin.** Fogg 2009, "A behavior model for persuasive design", *Persuasive '09*, where the prompt is called a "trigger"; background in Fogg 2003, *Persuasive Technology*.
**Evidence.** C. A design heuristic, not a tested quantitative model: its trade-off curve between motivation and ability has not been measured.
**Use it to.** Diagnose in a fixed order when something is not being done: is there a prompt at the right moment, is the action easy enough, and only then is there a reason to want it. Raising ability (fewer steps, less typing) is usually the cheapest fix.
**Misuse.** Reading it as a licence for more prompts. A notification nobody asked for is a prompt without motivation, and it trains dismissal.
**See.** [Habit formation](#habit-formation) · [Hook model](#hook-model) · [../effort.md](../effort.md) · [../engagement.md](../engagement.md)

## 2. Progress, effort and ownership

### Goal-gradient effect

**In one line.** Effort increases as a goal gets nearer.
**Origin.** Hull 1932, "The goal-gradient hypothesis and maze learning", *Psychological Review* 39 (rats ran faster near the food); in people, Kivetz, Urminsky & Zheng 2006, *Journal of Marketing Research* 43.
**Evidence.** A in animals, B in consumer settings: members of a café reward scheme bought coffee more often as the free one approached (Kivetz et al. 2006).
**Use it to.** Show the distance left on real tasks in units that visibly shrink ("2 of 5 steps", "3 fields to go"), and break a long task into stages with their own ends, so a goal is always near.
**Misuse.** Progress bars that lie: fills that are not proportional, steps added once the end is close, a bar that stalls at 99%.
**See.** [Endowed progress effect](#endowed-progress-effect) · [Planning fallacy](deciding.md#planning-fallacy) · [Zeigarnik and Ovsiankina effects](attending-remembering.md#zeigarnik-and-ovsiankina-effects) · [../flows.md](../flows.md)

### Endowed progress effect

**In one line.** People given a head start towards a goal are more likely to finish, even when the work remaining is identical.
**Origin.** Nunes & Drèze 2006, "The endowed progress effect: how artificial advancement increases effort", *Journal of Consumer Research* 32.
**Evidence.** B. One field study at a car wash (34% completed a ten-stamp card with two stamps already given, 19% an eight-stamp card with none) plus supporting laboratory studies. The head start in the original was artificial by design.
**Use it to.** Credit what the person has really done before the flow began: details already on file, the account just created, steps imported from elsewhere, each shown as complete.
**Misuse.** Invented progress: "Profile 40% complete" on a fresh account, bonus points that exist to create a debt. A fictional head start is a deception that happens to work.
**See.** [Goal-gradient effect](#goal-gradient-effect) · [Commitment and consistency](deciding.md#commitment-and-consistency) · [../psychology.md](../psychology.md)

### IKEA effect

**In one line.** People value things they have partly made themselves above identical things made by others.
**Origin.** Norton, Mochon & Ariely 2012, "The IKEA effect: when labor leads to love", *Journal of Consumer Psychology* 22.
**Evidence.** B. A handful of experiments with small objects (storage boxes, origami, Lego); builders offered about 63% more for a box they had assembled. The effect disappeared when people failed to finish or took their work apart.
**Use it to.** Offer light customisation that cannot fail and shows at once: name it, pick an accent, arrange a few items. Then keep what the person made safe and easy to find.
**Misuse.** Adding labour to manufacture attachment: forced setup wizards, mandatory personalisation before any value. Effort helps only when it succeeds and was chosen.
**See.** [Endowment effect](deciding.md#endowment-effect) · [Labour illusion and operational transparency](#labour-illusion-and-operational-transparency) · [Effectance and competence motivation](#effectance-and-competence-motivation)

### Labour illusion and operational transparency

**In one line.** People value a service more when they can see work being done for them, and may prefer a wait that shows effort to an instant answer that shows none.
**Origin.** Buell & Norton 2011, "The labor illusion: how operational transparency increases perceived value", *Management Science* 57.
**Evidence.** B. Shown with simulated travel and dating search sites; in a later field study, letting diners and cooks see each other raised satisfaction and speed of service (Buell, Kim & Tsay 2017).
**Use it to.** Show real work as it happens when a wait cannot be removed: "Checking 14 airlines", the sources being read, the steps an agent is taking. It also lets the person catch a wrong turn early.
**Misuse.** The illusion itself: an artificial delay with a scripted progress message, so that a result seems considered. If the work shown is not the work done, it is a false statement with a spinner.
**See.** [Trust and transparency](#trust-and-transparency) · [Illusion of control](deciding.md#illusion-of-control) · [../performance.md](../performance.md) · [../feedback.md](../feedback.md)

### Fresh-start effect

**In one line.** People take up goals more readily at temporal landmarks (a new week, month, year, term or birthday), which set past lapses at a distance.
**Origin.** Dai, Milkman & Riis 2014, "The fresh start effect: temporal landmarks motivate aspirational behavior", *Management Science* 60.
**Evidence.** B. Archival data: searches for "diet", gym visits and goal commitments rise after landmarks, which is correlational.
**Use it to.** After a lapse, open on "Start from today" with the old record kept and out of the way, and offer new goals at the start of a week or month.
**Misuse.** Guilt at the landmark ("New year, same you?"), or wiping a history the person valued.
**See.** [Streaks](#streaks) · [Habit formation](#habit-formation) · [../engagement.md](../engagement.md)

### Habit formation

**In one line.** A habit is a learned link between a stable context and an action, built by repetition over months, which then runs with little thought.
**Origin.** Wood & Neal 2007, "A new look at habits and the habit-goal interface", *Psychological Review* 114; timing from Lally et al. 2010, *European Journal of Social Psychology* 40.
**Evidence.** B. Self-reported automaticity for a chosen daily behaviour neared its plateau after a median of 66 days, range 18 to 254, and one missed day made no material difference (Lally et al. 2010). "A habit in 21 days" is folklore: D.
**Use it to.** Fit a routine the person already has (a time, a place, a preceding action they name), keep the action in the same place in the interface every time, and tolerate missed days.
**Misuse.** "Habit-forming" as a polite word for compulsion; reminders that become the cue, so that the behaviour stops when they do.
**See.** [Fogg behaviour model](#fogg-behaviour-model) · [Hook model](#hook-model) · [Spatial memory](attending-remembering.md#spatial-memory) · [../engagement.md](../engagement.md)

### Curiosity and the information gap

**In one line.** Curiosity arises when people notice a gap between what they know and what they want to know, and is strongest when they know enough to see the gap but not enough to close it.
**Origin.** Loewenstein 1994, "The psychology of curiosity: a review and reinterpretation", *Psychological Bulletin* 116, after Berlyne 1960.
**Evidence.** B. In an imaging and memory study, curiosity about trivia answers was highest at middling confidence and improved later recall of the answers (Kang et al. 2009).
**Use it to.** Show that there is more, and of what kind: a clipped card at the edge, a preview of a section's real contents, a summary line that invites the detail. Then deliver it in one step.
**Misuse.** Clickbait: a headline that withholds the fact it promises, or a teaser whose payoff sits behind a wall or does not exist.
**See.** [Information scent and foraging](deciding.md#information-scent-and-foraging) · [Expectation violation and surprise](#expectation-violation-and-surprise) · [../disclosure.md](../disclosure.md)

## 3. Reward, and its compulsive forms

### Reward prediction error

**In one line.** Dopamine neurons signal the difference between the reward received and the reward predicted: a surprise fires them, a fully expected reward does not, and a missing one produces a dip.
**Origin.** Schultz, Dayan & Montague 1997, "A neural substrate of prediction and reward", *Science* 275.
**Evidence.** A in animal recordings, replicated and modelled for decades; C for most design advice claimed from it. "Dopamine hit", meaning a jolt of pleasure, is a misstatement: D.
**Use it to.** Keep promises conservative and cues honest: quote a wait you will beat, and send a badge or notification only when something the person wants is behind it.
**Misuse.** Engineering uncertainty to hold attention, or cues with nothing behind them, which train checking without enjoyment.
**See.** [Wanting versus liking](#wanting-versus-liking) · [Variable-ratio reinforcement](#variable-ratio-reinforcement) · [Expectation violation and surprise](#expectation-violation-and-surprise) · [../engagement.md](../engagement.md)

### Wanting versus liking

**In one line.** The pull towards a reward ("wanting") and the pleasure of having it ("liking") run on separate brain systems, so people can strongly want what they do not enjoy.
**Origin.** Berridge & Robinson 1998, "What is the role of dopamine in reward", *Brain Research Reviews* 28; summarised in Berridge & Robinson 2016, *American Psychologist* 71.
**Evidence.** A in animals, where removing dopamine ends the pursuit of sugar but not the pleasure reaction to it; B as an account of how people experience products.
**Use it to.** Measure both: return rate reflects wanting, so add a measure of liking, such as satisfaction at the end of a session or the features people say they regret using.
**Misuse.** Reading frequent checking as affection for the product. Compulsive use and regret coexist.
**See.** [Reward prediction error](#reward-prediction-error) · [Hedonic adaptation](#hedonic-adaptation) · [../engagement.md](../engagement.md)

### Variable-ratio reinforcement

**In one line.** A reward delivered after an unpredictable number of actions produces the highest, steadiest rate of responding, and the slowest to stop when rewards cease.
**Origin.** Ferster & Skinner 1957, *Schedules of Reinforcement*.
**Evidence.** A for the laboratory pattern in animals; B for its transfer to interfaces, where the evidence comes from fieldwork on gambling machines (Schüll 2012) and from loot boxes, whose purchase correlates with problem gambling (Zendle & Cairns 2018).
**Use it to.** Recognise it by four ingredients together: a cheap action, an uncertain payoff, instant repeat, no end. The humane alternative removes one: a refresh that says "Nothing new", a digest with an end, a purchase that shows the item.
**Misuse.** Building it: a ranked feed behind pull to refresh, loot boxes, randomised "daily spins". This library refuses these, and several are now restricted by law (see [../engagement.md](../engagement.md), section 13).
**See.** [Reward prediction error](#reward-prediction-error) · [Hook model](#hook-model) · [Stopping cues](#stopping-cues) · [Illusion of control](deciding.md#illusion-of-control)

### Hook model

**In one line.** A four-step loop said to build habitual use: trigger, action, variable reward, investment.
**Origin.** Eyal 2014, *Hooked: How to Build Habit-Forming Products*.
**Evidence.** C. A practitioner framework argued from chosen cases with no controlled test; its third step is the variable-ratio schedule.
**Use it to.** Recognise the loop in a brief or a product, and keep the honest parts: a trigger the person set, an easy action, and investment that makes the product more useful to them (their data, their preferences). Make the reward reliable.
**Misuse.** Applying it as written to a product people would use less if they understood it. The book's own test asks whether the maker would use the product and whether it materially improves lives.
**See.** [Variable-ratio reinforcement](#variable-ratio-reinforcement) · [Fogg behaviour model](#fogg-behaviour-model) · [Habit formation](#habit-formation) · [../engagement.md](../engagement.md)

### Gamification

**In one line.** The use of game design elements (points, badges, levels, leaderboards) in settings that are not games.
**Origin.** Defined by Deterding, Dixon, Khaled & Nacke 2011, "From game design elements to gamefulness", *MindTrek '11*.
**Evidence.** B. Small positive average effects in learning (Sailer & Homner 2020) from short studies with novelty uncontrolled; points and leaderboards raised output without raising intrinsic motivation (Mekler et al. 2017), and in one course with badges and a leaderboard motivation fell over the term (Hanus & Fox 2015).
**Use it to.** Borrow what games do well in place of their tokens: a clear goal, immediate feedback, difficulty that grows with skill, a clean place to stop. Use a number only when it is the person's own measure (distance run, invoices cleared).
**Misuse.** A layer of points and badges over a task nobody wanted, or a leaderboard imposed on people who did not choose to compete.
**See.** [Overjustification effect](#overjustification-effect) · [Social comparison](#social-comparison) · [Flow](attending-remembering.md#flow) · [../engagement.md](../engagement.md)

### Streaks

**In one line.** A count of consecutive days on which something was done: an intact streak motivates continuing, and a broken one demotivates.
**Origin.** A product mechanic with no single inventor on record; studied by Silverman & Barasch 2023, "On or off track: how (broken) streaks affect consumer decisions", *Journal of Consumer Research* 49.
**Evidence.** B. Across seven studies a logged intact streak raised later engagement and a visibly broken one lowered it, most when people blamed themselves and less when they could repair it.
**Use it to.** Record consistency without threat: show total days done beside any current run, allow planned rest days and a free repair, send no warnings, and let it be switched off.
**Misuse.** Loss threats ("Your 200-day streak ends in 2 hours"), paid streak repair, streaks between people that turn a friendship into an obligation. This is motivation by fear of loss.
**See.** [Loss aversion](deciding.md#loss-aversion) · [Fresh-start effect](#fresh-start-effect) · [Goal-gradient effect](#goal-gradient-effect) · [../engagement.md](../engagement.md)

### Social comparison

**In one line.** People judge their own ability and standing by comparing themselves with others, most often with those doing somewhat better.
**Origin.** Festinger 1954, "A theory of social comparison processes", *Human Relations* 7.
**Evidence.** A. Six decades of experiments, summarised in meta-analysis by Gerber, Wheeler & Suls 2018: people tend to compare upwards, and on average upward comparison lowers self-evaluation.
**Use it to.** Compare a person with their own past first ("12% faster than last month"), and with others only when they opted in and the group is close to their level.
**Misuse.** Public leaderboards for everyone, like and follower counts as the centre of a profile, "You are in the bottom 20%". For most people these are a standing report of losing.
**See.** [Gamification](#gamification) · [Social proof](deciding.md#social-proof) · [Self-efficacy](#self-efficacy)

### Stopping cues

**In one line.** A signal that a unit has ended (a chapter, an episode, the foot of a page) prompts a decision to continue or stop; remove it and people continue by default.
**Origin.** The term is from Alter 2017, *Irresistible*. The classic experiment is the self-refilling soup bowl of Wansink, Painter & North 2005.
**Evidence.** B. The soup-bowl study came from a laboratory later discredited by retractions, but a preregistered replication with 464 people confirmed the effect at a smaller size (Lopez et al. 2024). In interfaces, autoplay and recommendations lowered people's sense of control over their viewing (Lukoff et al. 2021).
**Use it to.** Give every feed, queue and series an end: pages or "Load more", "You're caught up", an end card with one suggestion, a summary of the session.
**Misuse.** Infinite scroll and autoplay-next as defaults. The European Commission's preliminary findings against TikTok in February 2026 named both under the Digital Services Act (see [../engagement.md](../engagement.md), section 13).
**See.** [Variable-ratio reinforcement](#variable-ratio-reinforcement) · [Sense of agency](#sense-of-agency) · [Default effect](deciding.md#default-effect)

### Hedonic adaptation

**In one line.** People drift back towards a baseline of feeling after good and bad changes, so a pleasure repeated unchanged fades.
**Origin.** Brickman & Campbell 1971 (the "hedonic treadmill"); Brickman, Coates & Janoff-Bulman 1978, "Lottery winners and accident victims", *Journal of Personality and Social Psychology* 36.
**Evidence.** B. Real but partial and uneven: the 1978 study compared only 22 winners and 29 accident victims, and later work found lasting changes after some life events (Diener, Lucas & Scollon 2006) and lasting gains in life satisfaction among large lottery winners (Lindqvist, Östling & Cesarini 2020).
**Use it to.** Spend on what does not wear out: speed, precision and a caused response still please on the thousandth use, while a celebration is wallpaper by the tenth. Show a flourish once, or rarely.
**Misuse.** Escalating novelty to outrun adaptation (more confetti, more badges); or assuming people will get used to a daily annoyance, when recurring irritations such as noise are adapted to poorly (Frederick & Loewenstein 1999).
**See.** [Wanting versus liking](#wanting-versus-liking) · [Kano model](#kano-model) · [Mere exposure effect](attending-remembering.md#mere-exposure-effect) · [../delight.md](../delight.md)

## 4. Emotion and expectation

### Emotional design (visceral, behavioural, reflective)

**In one line.** A product is experienced at three levels: visceral (how it looks and feels at once), behavioural (how it works in use) and reflective (what it means and how it is remembered).
**Origin.** Norman 2004, *Emotional Design: Why We Love (or Hate) Everyday Things*, drawing on work with Ortony and Revelle.
**Evidence.** C. A framework for discussion, not a measured model: the three levels have not been shown to be separable.
**Use it to.** Review a design three times with three questions: is the first impression right for the subject; does every action work and answer; what would the person say about it afterwards, and would that be true.
**Misuse.** Treating visceral appeal as the whole of it, or "emotional design" as a mascot and jokes.
**See.** [Hierarchy of user needs](#hierarchy-of-user-needs) · [Halo effect](deciding.md#halo-effect) · [../aesthetics.md](../aesthetics.md) · [../delight.md](../delight.md)

### Kano model

**In one line.** Features affect satisfaction in different ways: must-be qualities only disappoint when absent, performance qualities satisfy in proportion, and attractive qualities please when present without being missed when absent.
**Origin.** Kano, Seraku, Takahashi & Tsuji 1984, "Attractive quality and must-be quality", *Journal of the Japanese Society for Quality Control* 14.
**Evidence.** C. Widely used in product planning, but the classification changes with the technique used to measure it (Mikulić & Prebežac 2011). That attractive qualities decay into expected ones over time is Kano's own later observation.
**Use it to.** Sort a backlog before ranking it: finish the must-be items (it loads, it saves, it is accessible) before any attractive one, and expect this year's attractive feature to be a must-be later.
**Misuse.** Shipping delighters over missing basics; or classifying by team opinion instead of asking customers both questions (how would you feel with it, and without it).
**See.** [Hierarchy of user needs](#hierarchy-of-user-needs) · [Hedonic adaptation](#hedonic-adaptation) · [Negativity bias](#negativity-bias)

### Hierarchy of user needs

**In one line.** An interface must be functional, then reliable, then usable, before it can be pleasurable; charm on a broken product reads as mockery.
**Origin.** Walter 2011, *Designing for Emotion*, adapting Maslow 1943, "A theory of human motivation", *Psychological Review* 50.
**Evidence.** C. A practitioner's ordering that matches experience. Its source is weaker than its fame: Maslow's strict ordering has little support (Wahba & Bridwell 1976; Tay & Diener 2011), and he never drew the pyramid (Bridgman, Cummings & Ballard 2019).
**Use it to.** Order work and reviews from the bottom: does it do the job, does it do it every time, can people work it, and only then is it a pleasure.
**Misuse.** Treating the levels as strict gates, so that pleasure is postponed for ever. The order is for triage; the finished product is judged on all four together.
**See.** [Kano model](#kano-model) · [Emotional design (visceral, behavioural, reflective)](#emotional-design-visceral-behavioural-reflective) · [../delight.md](../delight.md)

### Expectation violation and surprise

**In one line.** People judge an outcome against what they expected: better than expected pleases more than the same outcome foreseen, and worse displeases more.
**Origin.** Expectancy violations theory, Burgoon 1978, *Human Communication Research* 4; for satisfaction, the expectation-disconfirmation model of Oliver 1980, *Journal of Marketing Research* 17.
**Evidence.** A for disconfirmation as a driver of satisfaction, a staple of consumer research (meta-analysis by Szymanski & Henard 2001). B for surprise as a design tool, where the evidence is indirect.
**Use it to.** Set expectations you will beat: quote the longer wait, state the limit before it is reached. Put surprise in content and completion moments, never in how controls behave.
**Misuse.** Surprise in function (a button that does something new, a layout that moved), which is an error by another name; or marketing that over-promises, so the product arrives as a disappointment.
**See.** [Reward prediction error](#reward-prediction-error) · [Service recovery paradox](#service-recovery-paradox) · [Peak–end rule and duration neglect](attending-remembering.md#peakend-rule-and-duration-neglect) · [../delight.md](../delight.md)

### Negativity bias

**In one line.** Bad events, feedback and impressions weigh more and last longer than good ones of equal size.
**Origin.** Baumeister, Bratslavsky, Finkenauer & Vohs 2001, "Bad is stronger than good", *Review of General Psychology* 5; Rozin & Royzman 2001.
**Evidence.** A as a broad pattern documented across many domains in those reviews. D for the precise "positivity ratio" of 2.9 to 1, whose mathematics was refuted (Brown, Sokal & Friedman 2013).
**Use it to.** Fix the worst moment before adding a good one: one lost draft or failed payment outweighs many pleasant details. Give review time to error, empty and failure states first.
**Misuse.** Using fear because it works: alarming warnings, red badges and loss-framed copy to drive action.
**See.** [Loss aversion](deciding.md#loss-aversion) · [Halo effect](deciding.md#halo-effect) · [Service recovery paradox](#service-recovery-paradox)

### Service recovery paradox

**In one line.** A customer whose problem is handled very well can end up more satisfied than one who never had a problem.
**Origin.** McCollough & Bharadwaj 1992, a conference paper that named the paradox.
**Evidence.** B. A meta-analysis found it for satisfaction but not for repurchase intention, word of mouth or company image (de Matos, Henrique & Rossi 2007); it is not expected to survive a severe or repeated failure (Magnini et al. 2007).
**Use it to.** Design the failure path with the care given to the success path: say what went wrong and whose fault it was, keep everything the person entered, fix it in place, and follow up once it is resolved.
**Misuse.** Treating failures as an opportunity, or excusing unreliability because recovery is graceful. Preventing the failure is always better.
**See.** [Negativity bias](#negativity-bias) · [Trust and transparency](#trust-and-transparency) · [../feedback.md](../feedback.md) · [../flows.md](../flows.md)

## 5. Social response and trust

### Computers as social actors

**In one line.** People apply social rules (politeness, reciprocity, stereotypes) to computers that show even minimal social cues, while denying that they do.
**Origin.** Nass, Steuer & Tauber 1994, "Computers are social actors", *CHI '94*; Reeves & Nass 1996, *The Media Equation*.
**Evidence.** B. Many experiments from the 1990s, but the first direct replication of the politeness study found no effect with desktop computers, which suggests the response belongs to technology that still feels new (Heyselaar 2023). Conversational agents are the current case.
**Use it to.** Hold interface text to the manners expected of a person in that role: no blame, no interruption, thanks where due, an apology when the system is at fault.
**Misuse.** Exploiting the social response: a bot that feigns hurt feelings when the person leaves, flattery to raise ratings, guilt on unsubscribing.
**See.** [Anthropomorphism](#anthropomorphism) · [ELIZA effect](#eliza-effect) · [Reciprocity](deciding.md#reciprocity) · [../flows.md](../flows.md)

### ELIZA effect

**In one line.** People readily attribute understanding, feeling and intention to a program that produces fluent language, even when they know how simple it is.
**Origin.** Observed by Weizenbaum with his 1966 program (*Communications of the ACM* 9) and described in *Computer Power and Human Reason* (1976); the name was in use by Hofstadter 1995.
**Evidence.** B. An observation, not a controlled effect size, but one repeated with each generation of conversational system.
**Use it to.** Calibrate in the interface what a language model is: say it is an AI, show sources and uncertainty where the stakes warrant, and avoid first-person claims to feelings or memories the system does not have.
**Misuse.** Cultivating the attribution: a companion persona designed to seem attached, or a support bot presented as a named person.
**See.** [Computers as social actors](#computers-as-social-actors) · [Anthropomorphism](#anthropomorphism) · [Automation bias and algorithm aversion](#automation-bias-and-algorithm-aversion)

### Anthropomorphism

**In one line.** People attribute human traits, intentions and feelings to non-human things, more so when the thing is unpredictable, when they want to understand it and when they are lonely.
**Origin.** Heider & Simmel 1944, *American Journal of Psychology* 57 (people narrate moving shapes as characters); the three-factor theory of Epley, Waytz & Cacioppo 2007, *Psychological Review* 114.
**Evidence.** A for the tendency. B for the claim that human-like agents work better: effects on trust and use are mixed, and a human manner raises expectations that the agent's ability must then meet.
**Use it to.** Give character through behaviour (timing, tone, a little variation) and keep human likeness in proportion to competence. A plain tool that works is trusted more than a persona that fails.
**Misuse.** Presenting a machine as a person. Article 50 of the EU AI Act, applying from 2 August 2026, requires that people be told when they are interacting with an AI system unless that is obvious.
**See.** [Computers as social actors](#computers-as-social-actors) · [Uncanny valley](#uncanny-valley) · [ELIZA effect](#eliza-effect) · [../flows.md](../flows.md)

### Uncanny valley

**In one line.** As an artificial figure becomes more human-like, liking rises, then falls sharply just short of full realism, where small flaws read as eerie.
**Origin.** Mori 1970, "Bukimi no tani", *Energy* 7, a short essay with a hypothetical graph and no data; English translation by MacDorman & Kageki 2012.
**Evidence.** B. Later measurement finds a dip for many stimuli (Mathur & Reichling 2016, with 80 real robot faces), best explained by mismatched cues such as realistic skin with unrealistic eyes (Kätsyri et al. 2015). The exact curve is not established.
**Use it to.** Choose one level of stylisation for avatars, illustrated people and synthetic voices, clearly stylised or fully real, with face, motion, voice and timing all at that level.
**Misuse.** Invoking it for anything in an interface that feels slightly off. The research concerns human likeness, not buttons.
**See.** [Anthropomorphism](#anthropomorphism) · [Gaze cueing and faces](seeing.md#gaze-cueing-and-faces) · [../motion.md](../motion.md)

### Web credibility

**In one line.** People judge whether to believe a site mostly from surface cues they happen to notice (its look, its structure, its errors) and seldom check who is behind it.
**Origin.** Fogg et al. 2003, "How do users evaluate the credibility of Web sites? A study with over 2,500 participants", *DUX 2003*; the Stanford Guidelines for Web Credibility (2002).
**Evidence.** B. Large (2,684 people commenting on 100 sites) but self-reported and of its era: "design look" came up in 46.1% of comments, ahead of information structure (28.5%) and information focus (25.1%).
**Use it to.** Earn the first judgement honestly: a finished look, no typos or broken links, a real address and named people, sources for claims, a visible date, and adverts kept apart from content.
**Misuse.** Polish in place of substance, or counterfeit signals: a stock-photo team, security seals that link nowhere.
**See.** [Halo effect](deciding.md#halo-effect) · [Authority](deciding.md#authority) · [Trust and transparency](#trust-and-transparency) · [../aesthetics.md](../aesthetics.md)

### Trust and transparency

**In one line.** Trust is a willingness to be vulnerable to another party, built on its perceived ability, benevolence and integrity; the design goal is trust that matches how trustworthy the system is.
**Origin.** Mayer, Davis & Schoorman 1995, "An integrative model of organizational trust", *Academy of Management Review* 20; for machines, Lee & See 2004, "Trust in automation: designing for appropriate reliance", *Human Factors* 46.
**Evidence.** B. The three-factor model is well supported in organisations. In interfaces explanation helps up to a point: in one experiment a moderate account of a grading algorithm raised trust and a fuller one eroded it (Kizilcec 2016).
**Use it to.** Disclose at the moment it matters and in proportion: why a permission is needed when it is asked for, what data a feature uses, how sure the system is, what it could not do. Admit faults plainly.
**Misuse.** Transparency as volume (a 40-page policy, a wall of disclaimers) or as theatre (a "Why am I seeing this?" link that explains nothing).
**See.** [Automation bias and algorithm aversion](#automation-bias-and-algorithm-aversion) · [Labour illusion and operational transparency](#labour-illusion-and-operational-transparency) · [Web credibility](#web-credibility) · [../cognition.md](../cognition.md)

### Automation bias and algorithm aversion

**In one line.** Two opposite errors of reliance: accepting an automated suggestion without checking it, and abandoning a good algorithm after seeing it make a mistake.
**Origin.** Automation bias: Mosier & Skitka 1996; Parasuraman & Riley 1997, "Humans and automation: use, misuse, disuse, abuse", *Human Factors* 39. Algorithm aversion: Dietvorst, Simmons & Massey 2015, *Journal of Experimental Psychology: General* 144.
**Evidence.** B. Both are documented (automation bias in clinical decision support is reviewed by Goddard, Roudsari & Wyatt 2012) and neither is universal: before seeing it err, people often prefer algorithmic advice to human advice (Logg, Minson & Moore 2019).
**Use it to.** Design for calibrated reliance: present generated output as a draft to review, show what it was based on, make checking cheaper than blind acceptance, and let people adjust the result, which raises their willingness to use it (Dietvorst et al. 2018).
**Misuse.** A sparkle icon meaning "trust this"; a human "in the loop" expected to approve hundreds of items and catch the one error.
**See.** [Trust and transparency](#trust-and-transparency) · [Sense of agency](#sense-of-agency) · [Vigilance decrement](attending-remembering.md#vigilance-decrement) · [../flows.md](../flows.md)

## 6. Checks

- [ ] Every press, drag and keystroke gets a visible response within 100 ms, where the person is looking
- [ ] Every error state names a next action that works, and no control is disabled without a stated reason
- [ ] Progress shown is real: no pre-filled bar on a fresh account, no stall near the end, steps of comparable size
- [ ] Any wait that displays work displays work really being done; there are no artificial delays
- [ ] Rewards carry information about the person's own progress, and nothing is awarded for merely opening the product
- [ ] No action pairs an uncertain payoff with instant repeat and no end
- [ ] Every feed, queue and series has an end state, and autoplay and auto-advance are off until turned on
- [ ] A streak, if present, shows total days, allows rest and free repair, and sends no loss warning
- [ ] Comparison with other people is opt-in; the default comparison is with the person's own past
- [ ] Celebrations appear once or rarely, and never near errors, money or destructive actions
- [ ] A conversational agent says it is an AI, claims no feelings, and presents its output as a draft with its basis shown
- [ ] Avatars and synthetic voices hold one consistent level of realism
- [ ] Credibility cues are real and checkable: named people, an address, dated content, working links, labelled adverts
- [ ] The must-be list (loads, saves, accessible, recovers from failure) is complete before any delighter ships
