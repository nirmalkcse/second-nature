# Engagement

*Reward, habit and the urge to fiddle: what the science supports, what to build with it, and what to refuse.*

[psychology.md](psychology.md) states this library's position in sections 8 and 9; this file is the evidence and the build detail behind it. The anatomy of a tactile control is in [delight.md](delight.md), deceptive flow patterns are in [flows.md](flows.md) section 9, and haptics and sound are in [feedback.md](feedback.md), so none of that is repeated. Not covered: notification delivery, pricing, community features. Encyclopedia entries for the effects named here are in [principles/wanting.md](principles/wanting.md).

**Goes further:** [principles/relating](principles/relating.md) (social and play effects) · [disciplines/games](disciplines/games.md) (game design, without compulsion) · [disciplines/collaboration](disciplines/collaboration.md) (notifications for groups) · [responsibility/ethics](responsibility/ethics.md) (a harms review and the line between persuasion and manipulation).

## Contents

1. The request, translated
2. Dopamine: what it does
3. Schedules, the machine zone and the near miss
4. Habit: slower and more local than the pitch
5. Rewards that backfire
6. Agency
7. Why some things are oddly satisfying
8. Fidgeting
9. What transfers from games
10. Honest return drivers
11. Fidgetable elements
12. The line
13. The law, as of December 2026
14. Humane metrics
15. Checks

## 1. The request, translated

Product owners ask for something "addictive" that delivers a "dopamine hit". Keep the goal (people enjoy it and come back) and correct the mechanism, because the popular account is wrong and the accurate one changes what to build.

| What is asked for | What the evidence says | So build |
| --- | --- | --- |
| "A dopamine hit" | Dopamine tracks prediction and seeking; pleasure is a separate system (section 2) | Pleasure from agency, mastery and closure (sections 6, 7, 9) |
| "Addictive" | Compulsive repetition comes from uncertain payoff, instant repeat and no stopping point (section 3), and people regret it (section 14) | Return by choice (section 10) |
| "Hooked, like a fidget spinner" | A toy with no stakes: little effort in, a long smooth response out. It soothes; it does not help attention (section 8) | Fidgetable controls in idle moments (section 11) |
| "Habit-forming" | Habits form over months around stable cues, and most app claims are weak (section 4) | Fit a routine the person already has; tolerate missed days |

The position is unchanged: design for satisfaction and for people returning because the product serves them. Compulsion mechanics are described here only so they can be recognised and refused. One test settles most cases: **would they thank you if they understood exactly how it worked?**

## 2. Dopamine: what it does

"Dopamine hit", meaning a jolt of pleasure, is a misstatement (grade D). What has been measured:

| Finding | Source | Grade | Consequence |
| --- | --- | --- | --- |
| Midbrain dopamine neurons fire when a reward is better than predicted, move that response to the cue that predicts it once the link is learned, and dip when a predicted reward fails to arrive: a reward prediction error, the teaching signal of reinforcement learning | Schultz, Dayan & Montague 1997 | A (animal recording, replicated and modelled for decades) | A fully expected reward moves nothing. The cue, not the reward, ends up carrying the signal |
| Rats with dopamine almost wholly depleted still show normal "liking" reactions to sugar. Dopamine supplies "wanting": the pull of a reward and its cues. Liking depends on a smaller, separate set of hedonic hotspots | Berridge & Robinson 1998, 2016 | A in animals, B as an account of human experience | A cue can make people want what they will not enjoy. Badges, red dots and pings are cues |
| A second, sustained dopamine response builds toward the moment of a possible reward and follows uncertainty, which is greatest at even odds | Fiorillo, Tobler & Schultz 2003 | B (one laboratory, monkeys) | "Maybe" holds attention longer than "yes". This is the lever a variable reward pulls |
| Posting on social media follows reward-learning rules: across 1,046,857 posts by 4,168 people the gap between posts tracked the rate of likes, and an experiment with 176 people confirmed the direction of cause | Lindström et al. 2021 | B | The loop operates in shipped products. It is not a metaphor |

What follows for an interface:

- **Anticipation and cues drive seeking; enjoyment is a different system.** A design can raise one without the other, which is how people come to check something compulsively and dislike it.
- **Make every cue honest.** A badge or notification should predict something the person will be glad to find. A cue with nothing behind it trains wanting without liking.
- **Do not chase surprise in routine controls.** A deterministic control produces no prediction error, and that is correct: its pleasure is agency (section 6), which does not wear out the way novelty does.
- **Surprise is legitimate where nothing depends on it** and it cannot be farmed: an easter egg found once. It becomes a mechanism when uncertainty is attached to a cheap action with an instant retry.

## 3. Schedules, the machine zone and the near miss

Ferster & Skinner (1957) mapped how the timing of reward shapes behaviour. Grade A for the laboratory patterns, B for their transfer to interfaces.

| Schedule | Reward arrives | Behaviour it produces | In products |
| --- | --- | --- | --- |
| Fixed ratio | After every *n* actions | Bursts, with a pause after each reward | A punch card |
| **Variable ratio** | After an unpredictable number of actions | High, steady responding with no pause, and the slowest to stop when rewards end | A slot machine, a loot box, pull to refresh on a ranked feed |
| Fixed interval | For the first action after a set time | Slow after a reward, faster as the time nears | A daily bonus |
| Variable interval | For the first action after an unpredictable time | Steady, moderate checking | An inbox |

- **The machine zone.** Fifteen years of fieldwork among Las Vegas machine gamblers and the people who design for them found players seeking a trance they call the "machine zone", where the aim is to keep playing and winning is beside the point. Machines are tuned for it: fast, continuous play and a stream of small wins (Schüll 2012; grade B, ethnography). In interviews Schüll calls the short cycle of act, uncertain result, act again a "ludic loop", and points to phone checking and casual games (NPR 2014).
- **The near miss.** On a simplified slot task, near misses were rated less pleasant than clear misses yet raised the wish to continue, but only when the person had set up the gamble themselves, and they recruited striatal and insula regions that respond to wins (Clark et al. 2009; grade B). "Almost" is a cue that can be manufactured. Never fake nearness: a bar that stalls just short, "so close" for an outcome decided by chance.

**Recognising a ludic loop.** Four ingredients together: an action that costs almost nothing, a payoff that is uncertain, an immediate chance to repeat, and no built-in end. Remove one and the character changes: make the payoff certain (a refresh that says "nothing new"), add an end ("you are caught up"), or give the action a natural interval.

## 4. Habit: slower and more local than the pitch

| Source | Finding | Grade | Consequence |
| --- | --- | --- | --- |
| Lally et al. 2010 | 96 volunteers chose one daily behaviour and reported for 12 weeks; 82 gave enough data. Modelled automaticity reached 95% of its plateau after 18 to 254 days, median 66. The curve fitted well for only 39 people. One missed day made no material difference | B (self-report; self-chosen simple behaviours; the upper range is extrapolated) | "A habit in 21 days" is folklore from a 1960 self-help book (D). Think in months. Never punish a single miss |
| Wood & Neal 2007 | A habit is a learned link between a stable context and a response; once formed it runs with little reference to goals | B (theory resting on a broad experimental literature) | Attach to a time, place or preceding action the person already has. Change the context and the habit goes |
| Fogg 2009 | Behaviour happens when motivation, ability and a prompt coincide (B = MAP; the 2009 paper says "trigger") | C (a design heuristic, not a tested quantitative model) | When something is not being done, make it easier before making it more exciting |
| Eyal 2014 | The Hook: trigger, action, variable reward, investment | C (cases chosen to fit; no controlled test found). Its third step is the schedule critics compare to a slot machine (Harris 2016) | Keep trigger, action and investment; make the reward reliable. Eyal's own test asks whether the maker would use it and whether it materially improves lives |
| Stawarz, Cox & Blandford 2015 | A review of 115 habit apps and a four-week study: reminders raised repetition but hindered automaticity, because people came to depend on the reminder; cues tied to an existing event raised automaticity; positive reinforcement did nothing | B | Help people pick a cue ("after I make coffee"), then let reminders fade |
| Oulasvirta et al. 2012 | The "checking habit": brief, repetitive inspection of quickly reachable dynamic content, set off by a few contexts. People described it as an annoyance | B | Checking is the habit a phone forms most easily. It is not evidence that the product is valued |

## 5. Rewards that backfire

**Self-determination theory** (Deci & Ryan 1985, 2000): lasting motivation rests on autonomy (I chose this), competence (I am getting better) and relatedness (it connects me to people who matter). Grade A as a framework with a large replicated literature.

**The overjustification effect.** Fifty-one preschool children who liked drawing were observed again one to two weeks after a session: those who had been promised a certificate for drawing now chose it less in free play than those given the same certificate unexpectedly or not at all (Lepper, Greene & Nisbett 1973). A meta-analysis of 128 experiments found that expected tangible rewards lower later free-choice motivation whether they are given for engaging (d = −0.40), completing (−0.36) or performing well (−0.28), that the damage is worse for children, and that positive feedback raises it (d = +0.33) (Deci, Koestner & Ryan 1999; grade A, after a contested decade).

**Gamification**, "the use of game design elements in non-game contexts" (Deterding et al. 2011), has thinner support than its adoption suggests:

| Source | Finding | Grade |
| --- | --- | --- |
| Hamari, Koivisto & Sarsa 2014 | Of 24 empirical studies most report some positive effect, but results depend on context and on the people; studies were short, novelty was uncontrolled and few had comparison groups | B |
| Mekler et al. 2017 | Points, levels and leaderboards raised the quantity of work in an annotation task and left intrinsic motivation and felt competence unchanged: they acted as extrinsic incentives | B |
| Hanus & Fox 2015 | In a course run with badges and a leaderboard, motivation fell over the term | B |
| Sailer & Homner 2020 | Meta-analysis in learning: small positive effects (g = 0.49 on cognitive outcomes over 19 studies, 0.36 on motivational over 16, 0.25 on behavioural over 9). The cognitive effect held in the more rigorous studies; the motivational and behavioural ones were less stable | B |

- **Reward with information, not tokens.** Feedback that shows growing competence raises motivation; a prize for turning up lowers it.
- **Points only when they are the person's own measure**: distance run, words written, invoices cleared.
- **Leaderboards only among people who chose to compete.** For everyone else they are a standing report of losing.
- **If removing the reward would stop the behaviour, the product was not what they wanted.**

## 6. Agency

Effectance (White 1959) and the binding of an action to its outcome (Haggard, Clark & Kalogeras 2002) explain why an immediate, caused response is pleasant; [delight.md](delight.md) section 1 builds on both. The engagement point is that the same property separates use people endorse from use they regret. In a survey of 120 people who use YouTube, with 13 co-design sessions, autoplay and recommendations undermined the sense of agency while search and playlists supported it (Lukoff et al. 2021; grade B).

- **Start from the person's intent.** Search, saved lists, history and resume are agency features. They are also return drivers.
- **System-initiated continuation is opt-in.** Anything that carries on without a decision (autoplay, auto-advance, auto-refill) is off until asked for.

## 7. Why some things are oddly satisfying

As far as this library could find in December 2026, no peer-reviewed experiment has tested "oddly satisfying" videos themselves (the genre took its name from a forum started in 2013). What circulates is journalism borrowing from neighbouring research. Grade the ingredient and the link separately:

| Ingredient | Nearest evidence | Grade | Use |
| --- | --- | --- | --- |
| Completion and closure | A reliable urge to resume and finish interrupted tasks (the Ovsiankina effect, see [psychology.md](psychology.md) section 2) | B for the urge, C as an account of the videos | An unmistakable end state: the last gap closes, the row fills, the count lands on a round number |
| "Just right" | Not-just-right experiences, an uncomfortable sense that something is off, were measured in two large student samples and tied to checking and ordering (Coles et al. 2003) | B that the feeling is common and measurable, C that the videos work by relieving it | Snap alignment exactly. Let things seat. Never leave a 1 px gap or a bar at 99% |
| Symmetry and order | People prefer what is processed fluently: symmetry, clarity, repetition (Reber, Schwarz & Winkielman 2004) | B for the preference, C for the link | Make arrival at order the payoff of sorting and tidying |
| Predictable rhythm, slight variation | Across about 80,000 chords, pleasure peaked for a surprising chord in a predictable context or an expected one in an uncertain context (Cheung et al. 2019) | B for music, C for transfer | Repeat inside a narrow band; never the same to the millisecond, never random |
| Sound locked to motion | ASMR videos raised pleasant feeling only in people who experience ASMR, lowering their heart rate while skin conductance rose (Poerio et al. 2018, an online study and a laboratory study) | B, and not everyone responds | Close, quiet sound on the causal frame can add. Never depend on it (see [feedback.md](feedback.md) section 8) |
| Material that transforms smoothly (slicing, pressing, pouring) | None found | C, plausible | Continuous change with nothing lost: one shape becoming another |

Evidence: fluency, the urge to finish, ASMR in a subset of people. Plausible explanation: everything said about why the videos work. Build from the first list and treat the second as a hypothesis to try by hand.

## 8. Fidgeting

| Study | Who and what | Finding | Grade |
| --- | --- | --- | --- |
| Farley, Risko & Kingstone 2013 | 21 students watching a 40-minute lecture | Fidgeting rose with time and predicted worse retention even after self-rated attention was controlled. The authors read it as a sign of mounting strain, not a remedy | B (small) |
| Graziano, Garcia & Landis (online 2018) | 60 children with ADHD, mean age under five, in a classroom programme | Fidget spinners went with poorer attention throughout; activity fell only at first | B |
| Soares & Storm 2020 | Two experiments; 98 undergraduates in the first, a 15-minute video lecture | People using a spinner reported more lapses and remembered less, including people who began with a neutral or positive view of spinners | B |
| Andrade 2010 | 40 adults monitoring a dull telephone message | Doodlers recalled 29% more. Replication since has been mixed | B, weak |
| Karlesky & Isbister 2014, 2016 | Design work at NYU and an analysis of fidget objects people submitted | People describe fidgeting toward calm, focus or creativity. This is self-report: it shows what people seek, not that it works | C |

- **What fidgeting seems to regulate** is arousal and mood through stretches of low stimulation or strain. It is not an attention aid: an object that needs eyes or thought competes with the task.
- **So a fidgetable element belongs in idle moments** (waiting, listening, thinking) and never in the path of a task that needs eyes or memory. Claim pleasure for it and nothing more.
- **Why a spinner holds the hand** (analysis, grade C): a small input gives a long, smooth response that outlasts the effort; the object pushes back; it sounds; it repeats exactly; it cannot be failed; there is room for skill. Those properties are the specification in section 11.

## 9. What transfers from games

| Craft | In games | Transfers as | Does not transfer |
| --- | --- | --- | --- |
| Core loop | The few actions repeated all session are made to feel right before anything else is built (convention) | Name the product's loop (capture, review, send) and make it the fastest, most finished path | Stretching the loop to fill time |
| Juice | Layered feedback on small inputs (Jonasson & Purho 2012); it raises ratings, not performance (see [delight.md](delight.md)) | Coherent, proportionate feedback on the loop's own actions | Shake, particles and fanfare on work |
| Mastery curve | New challenge as skill grows. "Fun is just another word for learning" (Koster 2004) | Depth to grow into: shortcuts, batch tools, saved queries. Week ten should be faster than week one | Levels that gate features people need |
| Flow | A clear goal, immediate feedback, challenge matched to skill (Csikszentmihalyi 1990) | Protect it: nothing interrupts the loop | Mistaking the machine zone for it. Flow has a goal and ends with something made; the zone has neither |
| Session shape | Levels and save points give a natural place to stop (convention) | "Done for today", a summary, a clean exit | Cliffhangers that deny the stop |

## 10. Honest return drivers

| Driver | Why people return for it | Build | Guard |
| --- | --- | --- | --- |
| Speed and reliability | A habit forms around an outcome that is the same every time (Wood & Neal 2007) | The loop answers within 100 ms; state is restored on return | Never trade it for an animation |
| Progress on the person's own goal | Goal gradient and endowed progress ([psychology.md](psychology.md) section 8) | Show what they have done toward what they set; credit real work only | No invented progress |
| Mastery and shortcuts | Competence (Deci & Ryan); learning as the fun (Koster) | Teach the shortcut in place; keep history; offer an expert path | Most people never adopt shortcuts ([effort.md](effort.md) section 4): the plain path stays fast |
| Things they made | People value what they helped make (the IKEA effect) | Their work is the home screen: safe, findable, exportable | Never hold work hostage |
| Streaks, humanely | Across seven studies a logged intact streak raised next-day engagement and a visibly broken one lowered it, most when people blamed themselves and less when they could repair it (Silverman & Barasch 2023) | Count days done ("42 days this year") beside any current run; planned rest days; a free freeze and a free repair | No loss warnings, no paid repair, no notification about the streak; it can be switched off |
| Summaries instead of feeds | Habitual, passive use was rated least meaningful (Lukoff et al. 2018); regret concentrates in recommended feeds (Cho et al. 2021) | A digest with a count and an end: "7 new since Tuesday", then "you are caught up" | Nothing refills after the end |
| Notifications the person chose | A cue should predict something wanted (section 2) | Choices per type, quiet hours, batching, an off switch inside each notification | None sent to revive lapsed use |
| Fresh starts | Searches for "diet", gym visits and goal commitments rise after a new week, month, term or birthday (Dai, Milkman & Riis 2014; archival, so correlational) | After a lapse, open on "start from today" with the old record kept out of the way | No guilt at the landmark |
| Rituals | Event-based cues build automaticity; reminders alone build dependence (Stawarz et al. 2015) | A daily or weekly review with a fixed order and a clear end, tied to an event the person names | It takes minutes and it finishes |

## 11. Fidgetable elements

What makes a control something people play with, drawn from sections 6 to 8 (analysis, grade C): the input is small; the response outlasts it or ends in a snap; it repeats exactly; nothing can go wrong; it can be worked without looking; it stops the instant the person does.

| Element | The property that carries it | Helper | Where it belongs |
| --- | --- | --- | --- |
| Press that sinks | Answers on the way down | `pressable` (`assets/tactile.js`) | Every button |
| Rotary dial | Detents counted by hand; resistance past the ends | `dial` | Volume, timers, bounded values |
| Scrubbable number | The value is its own handle | `scrubber` | Dense tools |
| Hold to confirm | Linear fill, quickening ticks, springs back if abandoned | `holdToConfirm` | Irreversible actions only |
| Magnetic target, tilting card | The surface notices the pointer before the click | `magnetic`, `tilt` | One hero element, pointer devices |
| Free-spinning wheel | Momentum outlasts the flick | `spinnable` (`assets/fidget.js`) | A value with no hard ends, or pure play in an empty state |
| Slider with detents | The thumb seats at meaningful values | `detentSlider` | Settings with a few natural stops |
| Elastic pull | Resistance grows, one threshold, snaps home | `elastic` | Refresh, dismiss, reveal |
| Bubble grid | Each press stays in, and the set can be finished | `popGrid` | A small fixed multi-select; a waiting-state toy |
| Swipe to act | The row is held, not told | `swipeAction` | List rows, with undo |
| Reorderable stack | Lift, neighbours part, drop seats | `reorderable` | Anything the person arranges |
| Idle life | Slow, slightly irregular motion at rest | `jiggle` (`assets/physics.js`) | One waiting or empty state |

What the six `fidget.js` controls do, read from the module. Its constants are estimates to tune by hand; the file's own header is the authority on options.

| Control | Behaviour | Keyboard, reduced motion, assistive technology |
| --- | --- | --- |
| `spinnable` | Turns with the hand 1:1. On release it keeps its angular velocity and sheds it exponentially (`friction` 1.1 per second by default, a time constant of about 0.9 s), then a spring carries the last stretch into the nearest detent. A touch stops it at once. Each detent ticks, capped at `tickRate` (25 a second), so a fast spin purrs. The frame loop ends at rest | Always `role="slider"` and focusable; it announces where it came to rest, not each frame. Arrows nudge one detent, Space gives a push (Shift+Space the other way), Escape stops it, Home returns it to the top. Reduced motion: it turns with the hand and does not coast |
| `detentSlider` | The element is the track, not an `<input type="range">`: it gets `role="slider"` and the properties `--value` and `--overshoot` to draw with. The thumb follows 1:1 and, within `capture` (0.3 of a step) of each step, leans toward it without a jump. One selection tick per step, a firmer one at each end. Pulled past an end it stretches up to 40 px and springs back | Arrows step, Page Up and Page Down move a tenth of the range, Home and End jump to the ends; the value and its text are exposed. Reduced motion: no stretch past the ends |
| `elastic` | Pulled in any direction it comes with growing resistance from the first pixel (the rubber-band formula), never further than `reach` (160 px). A `threshold` makes it pull-to-do: crossing the line is felt, in both directions, and sets `data-armed`; the action runs on release, never at the line, so pulling back cancels. It springs home and can be caught on the way. Make the result deterministic and say it: "Up to date" | With `onTrigger` the element is also a button: a click, Enter or Space runs the same action (WCAG 2.2, SC 2.5.7). Reduced motion: it follows the hand and returns without a spring |
| `popGrid` | A sheet of real buttons with `aria-pressed`. Each pops on the way down; sliding across changes every bubble crossed once, to the state the first one took. Along a quick run each pop sounds a semitone higher, to an octave at most, with a soft haptic. The sheet is finite; `reset()` returns them about 30 ms apart, all inside 300 ms | One tab stop; arrows move between cells, Home and End along a row, Space or Enter toggles. Label it as a choice or as play, never both |
| `swipeAction` | The row follows the finger exactly up to the width of its actions and stretches beyond. On release it opens or closes by projected position against `commitAt` (0.5), so a short flick is enough. Pulled past `fullAt` (0.6 of the row's width) it arms the primary action with a firmer haptic and runs it on release; a flick alone never triggers it. Offer undo after the action | The actions are real buttons beneath the row, and the row opens when one takes focus. Add a visible button that calls `toggle()` for people who cannot drag (SC 2.5.7) |
| `reorderable` | The item under the pointer takes `data-lifted` (style it with a 2 to 3% scale and a deeper shadow), follows 1:1 and stretches against the ends of the list. Neighbours spring aside as its leading edge passes their midpoint; the drop settles into the gap with a soft haptic | On the handle: Space or Enter lifts, arrows move, Space or Enter drops, Escape puts it back; each step is announced through a live region. The module adds no move up or move down buttons: provide them for pointer users who cannot drag (SC 2.5.7) |

- **A fidget has no score.** Do not count spins, reward them, or report them as engagement. A fidget with a payoff is a ludic loop.
- **Idle moments only**, never between the person and the task, and nothing playful near money, errors or destructive actions.
- **Motion that starts by itself and runs past five seconds can be paused** (WCAG 2.2, SC 2.2.2), which covers idle life and any wheel left spinning.
- **It costs nothing at rest** ([performance.md](performance.md) section 10), and the feel must be judged by hand on a real device.

## 12. The line

| Mechanic | What it exploits | Why it is refused | The honest alternative |
| --- | --- | --- | --- |
| Variable rewards on a feed | The variable-ratio schedule; wanting held up by uncertainty | Seeking continues after enjoyment stops, and it is the use people regret | Chosen sources in a stable order; a digest with an end |
| Infinite scroll with no stopping cue | The decision to continue is removed | Named among attention-capture patterns (Monge Roffarello, Lukoff & De Russis 2023) and in the Commission's TikTok findings | Pages or "load more", an end marker, position kept on return |
| Streak loss threats | Loss aversion and self-blame | Motivation by fear; a broken streak makes people leave | Days done, rest days, free repair (section 10) |
| Artificial scarcity or urgency | The scarcity heuristic | It is a false statement, and unlawful in most markets | Real stock and real deadlines, stated once |
| Confirmshaming | Guilt | It manipulates the refusal | Two plain buttons of equal weight |
| Disguised advertisements | Trust in editorial content | Deception | A label, a distinct style, a separate slot |
| Pull to refresh as a slot lever | A cheap action with an uncertain payoff and instant repeat ("Casino Pull-to-Refresh" in the same taxonomy) | The gesture is innocent; the lottery behind it is not | A deterministic refresh that reports "nothing new"; background sync so pulling is rarely needed |
| Autoplay next | Default bias; the stopping point disappears | Consumption continues without a choice, and it lowers the sense of agency (Lukoff et al. 2021) | Off by default; an end card with one suggestion; "play next" as an action |
| Notification bait | Cue-triggered wanting with nothing behind the cue | It trains checking and spends trust | Notifications about the person's own things, of types they chose |
| Loot boxes | The variable-ratio schedule with money attached | A gambling mechanic, restricted in a growing list of places | Direct purchase with the item shown; unlocks with stated requirements |

If asked for one of these, name it, say why this library does not build it, and offer the right-hand column. The alternative usually serves the stated goal (return, revenue, activation) and holds up once the person understands it.

## 13. The law, as of December 2026

Checked on 2 and 3 December 2026, against official pages where they exist and press or law-firm summaries otherwise. Statuses change; check before relying on one. Subscription and cancellation law is in [flows.md](flows.md) section 7.

| Instrument | Status | What it reaches |
| --- | --- | --- |
| US FTC, *Bringing Dark Patterns to Light* (September 2022) | A staff report; enforcement runs through existing law. Epic Games paid $245 million over design that led to unwanted purchases. In January 2025 the publisher of Genshin Impact agreed to pay $20 million and to stop selling loot boxes to under-16s without parental consent | Design that induces false beliefs, hides or delays information, leads to unauthorised charges, or obscures privacy choices |
| EU Digital Services Act, Article 25 | In force for online platforms since 17 February 2024 | Interfaces that deceive, manipulate or materially distort free choice. Separately, on 6 February 2026 the Commission's preliminary findings held that TikTok had not adequately assessed or reduced the risks of its infinite scroll, autoplay, push notifications and recommender: a finding under the Act's risk duties for very large platforms. No final decision or fine was found |
| EU Digital Fairness Act | Proposed by the Commission on 11 November 2026. Not law: Parliament and Council have yet to negotiate it | (reported, from press and legal summaries of the proposal, not its text) Ten interface practices unfair in every case, among them false low-stock claims, pre-ticked add-ons and nagging pop-ups. A way for anyone to switch off features designed or likely to encourage compulsive use; summaries name autoplay, uninterrupted consumption, notifications unrelated to the person's own activity and penalties for not engaging. Paid loot boxes must show odds, can be switched off by anyone and are barred for under-18s. Fines up to 6% of worldwide turnover, through a parallel revision of the consumer-protection cooperation rules |
| EU KIDS Act | Proposed by the Commission on 17 September 2026. Not law | (reported, from the Commission's own summary) For under-18s on social media, video sharing, games and chatbots: no design meant to drive compulsive use, naming endless autoplay and infinite scroll without real breaks, and no profiling-based recommender feeds. Age tiers for social media at 13 and 15 |
| UK Age Appropriate Design Code (ICO) | In force 2 September 2020, with conformance expected from 2 September 2021 | Standard 5 names reward loops, continuous scrolling, notifications and autoplay: no personal data used to extend a child's engagement, and pausing must not cost progress. Standard 13: no nudging children to weaken privacy |
| UK Online Safety Act 2023, and what follows it | Children's codes in force since July 2025. Separately, the government's July 2026 consultation response ("Growing up in the online world") announces a social media ban for under-16s, with regulations expected to take effect in the first half of 2027, and for 16 and 17 year olds autoplay and personalised feeds off by default with limits from midnight to 6 am: announced, not in force | Design features that raise risk to children |
| New York SAFE for Kids Act | Signed June 2024; final rules 28 July 2026; in effect 25 January 2027 | No "addictive feeds" for under-18s, and no notifications from midnight to 6 am, without verifiable parental consent. Up to $5,000 per violation |
| California SB 976 | Signed September 2024. The Ninth Circuit let most of it take effect in September 2025, and on 5 August 2026 a district court refused injunctions sought by Meta, TikTok and Google against the feed provisions. Appeals were pending when checked, and which parts remain enjoined should be read from the docket | Addictive feeds and notifications to minors without parental consent |
| Loot boxes elsewhere | Belgium's regulator treated paid loot boxes as gambling in 2018. Brazil's Law 15.211/2025 bars them in games accessible to minors from 17 March 2026 (reported) | Paid chance-based rewards |

## 14. Humane metrics

Time on site rewards exactly the mechanics refused above. Measure what the person came for.

| Instead of | Measure | How |
| --- | --- | --- |
| Session length | Task success and time to done | See [flows.md](flows.md) section 10. Shorter is better for a tool |
| Daily active users | Return by choice | The share of sessions that begin with the person's own act (opening it, a typed address, a search) and not with a notification the product sent; retention among people with notifications off |
| Scroll depth, items viewed | Regret | Ask after a sample of sessions which features they regret using (Cho et al. 2021: 29 people, one week, four apps). Recommendations placed beside features in active use pulled people off their intent, and Instagram's suggested posts were its most regretted feature |
| Engagement score | Meaningfulness | An experience-sampling rating at session end (Lukoff et al. 2018: 86,402 logged sessions, 9,318 sampled). Purpose faded during passive feed and entertainment sessions |
| Autoplay starts | Sense of agency | A survey item on control per feature (Lukoff et al. 2021) |
| Notification open rate | Notification opt-outs and mutes, as a cost | Each one is a person saying the cue was not worth it |
| Streak length | Returns after a miss | Whether people come back the day after a break (section 10) |

Interventions tested on a real product are few and small. With 58 students over six weeks, goal reminders and removing the Facebook newsfeed both helped people stay on task; the reminders annoyed and the removal brought fear of missing out (Lyngs et al. 2020; grade B). Expect trade-offs and test with the people affected.

**Sources.** Reward and dopamine: Schultz, Dayan & Montague, *Science* 275 (1997); Berridge & Robinson, *Brain Research Reviews* 28 (1998) and *American Psychologist* 71 (2016); Fiorillo, Tobler & Schultz, *Science* 299 (2003); Lindström et al., *Nature Communications* 12 (2021); Ferster & Skinner, *Schedules of Reinforcement* (1957); Schüll, *Addiction by Design* (2012); Clark et al., *Neuron* 61 (2009). Habit: Lally et al., *European Journal of Social Psychology* 40 (2010); Wood & Neal, *Psychological Review* 114 (2007); Fogg, Persuasive '09; Eyal, *Hooked* (2014); Stawarz, Cox & Blandford, CHI 2015; Oulasvirta et al., *Personal and Ubiquitous Computing* 16 (2012). Motivation: Lepper, Greene & Nisbett, *JPSP* 28 (1973); Deci, Koestner & Ryan, *Psychological Bulletin* 125 (1999); Deterding et al., MindTrek 2011; Hamari, Koivisto & Sarsa, HICSS 2014; Mekler et al., *Computers in Human Behavior* 71 (2017); Hanus & Fox, *Computers & Education* 80 (2015); Sailer & Homner, *Educational Psychology Review* 32 (2020); Silverman & Barasch, *Journal of Consumer Research* 49 (2023); Dai, Milkman & Riis, *Management Science* 60 (2014). Satisfaction and fidgeting: Coles et al., *Behaviour Research and Therapy* 41 (2003); Reber, Schwarz & Winkielman, *PSPR* 8 (2004); Cheung et al., *Current Biology* 29 (2019); Poerio et al., *PLoS ONE* 13 (2018); Farley, Risko & Kingstone, *Frontiers in Psychology* 4 (2013); Graziano, Garcia & Landis, *Journal of Attention Disorders* 24 (2020); Soares & Storm, *Applied Cognitive Psychology* 34 (2020); Andrade, *Applied Cognitive Psychology* 24 (2010); Karlesky & Isbister, TEI 2014 and NordiCHI 2016. Wellbeing: Lukoff et al., *IMWUT* 2 (2018) and CHI 2021; Cho et al., CSCW 2021; Lyngs et al., CHI 2020; Monge Roffarello, Lukoff & De Russis, CHI 2023.

## 15. Checks

- [ ] No action in the product pairs an uncertain payoff with an instant retry and no end (the four ingredients of section 3)
- [ ] Every feed, queue and list has a visible end or a "caught up" state, and nothing refills after it
- [ ] Autoplay, auto-advance and auto-refill are off until the person turns them on
- [ ] Each notification type was chosen by the person, concerns their own things, and can be switched off from the notification
- [ ] A streak, if present, shows days done, allows rest and free repair, and sends no warning about loss
- [ ] No reward is given for merely opening or staying; feedback reports real progress or competence
- [ ] No near-miss framing, stalled progress bar or invented scarcity appears anywhere
- [ ] Fidgetable controls sit only in idle moments, carry no score, work from the keyboard and stop on one press
- [ ] Motion that runs longer than five seconds can be paused, and nothing animates under reduced motion beyond fades
- [ ] No claim that a fidget element improves focus or productivity
- [ ] The dashboard reports task success, return by choice and a regret or meaningfulness measure, not time on site alone
- [ ] Each mechanic passes the test: the person would thank you if they understood exactly how it worked
