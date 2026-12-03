# Game design for products

*Game design craft that product and interface designers can use on the spot: MDA, core loops, difficulty, onboarding by play, feedback, honest progression, game accessibility and what the gamification evidence supports.*

The encyclopedia entries for MDA, fun as learning, the four keys, player types, the magic circle, interesting decisions, dynamic difficulty and the core loop live in [../principles/relating.md](../principles/relating.md); this file turns them into specifications and decisions. Platform interface for games (focus navigation, HUD, controller haptics, teaching without text) is in [../platforms/games-consoles-os.md](../platforms/games-consoles-os.md), reward science and the refused mechanics in [../engagement.md](../engagement.md), and the anatomy of satisfying feedback in [../delight.md](../delight.md). Not covered: game economies, level geometry, narrative design, multiplayer matchmaking.

## Contents

1. When game craft belongs in a product
2. MDA in practice, and its critiques
3. Core loops
4. Difficulty and flow
5. Onboarding by play
6. Juice and feedback
7. Progression without manipulation
8. Accessibility in games
9. Gamification: what the evidence supports
10. Sources
11. Checks

## 1. When game craft belongs in a product

Games are the most refined practice in teaching an unfamiliar system without a manual and in making repeated actions feel good. Borrow the craft; leave the compulsion.

| Situation | Borrow | Do not borrow | Why |
| --- | --- | --- | --- |
| A tool used daily (editor, inbox, design app) | A finished core loop, instant feedback, depth to grow into | Points, levels, streaks | Competence is the reward; tokens on work are overjustification ([../engagement.md](../engagement.md) section 5) |
| Learning a skill (language, instrument, code) | Difficulty matched to skill, practice by doing, visible mastery | Leaderboards for everyone, loss threats | Learning already is the fun (Koster 2004); fear lowers it |
| Habit the person chose (fitness, saving) | Their own measure, a clean stop, fresh starts | Variable rewards, daily-return penalties | The goal is theirs; the product records it |
| Onboarding a complex product | One mechanic per step, safe place to fail, a first success | A tour of every feature | Doing teaches; reading is skipped ([../guidance.md](../guidance.md) section 7) |
| A playful or brand moment | Juice, surprise, a small toy | Chance tied to money or necessary tasks | Play stays inside a circle people entered by choice |
| Money, health, employment, grades | Clear goals, feedback, progress | Any game rule at all | Real stakes leak out of the magic circle ([../principles/relating.md](../principles/relating.md#the-magic-circle)) |

**The test.** Write the experience you want in one word (mastery, calm, company, discovery). If the proposed mechanic does not produce that experience, cut it, however common it is in games.

## 2. MDA in practice, and its critiques

MDA (Hunicke, LeBlanc & Zubek 2004) separates what a designer writes (mechanics: rules, actions, data) from what emerges in use (dynamics: behaviour over time) and what the person feels (aesthetics: the experience). Designers work from mechanics outward; people meet the product from the experience inward. Grade C: a vocabulary, not a tested model.

**Run it backwards.** For any playful or motivational feature, fill in this sheet before building:

```text
Aesthetic wanted:   discovery            (one of: sensation, fantasy, narrative, challenge,
                                          fellowship, discovery, expression, submission)
Dynamic that gives it: people try commands they have not used and see something new
Mechanic (smallest): unused commands surface one at a time in the empty state
Failure dynamic to watch: people dismiss without reading; feature becomes clutter
Measure:            share of people who use a newly surfaced command twice in a week
Stop rule:          if fewer than the baseline, remove it
```

| Aesthetic (MDA's eight) | Product reading | Mechanic that serves it | Mechanic that fakes it |
| --- | --- | --- | --- |
| Challenge | Getting better at the work | Shortcuts, harder modes, saved techniques | Artificial difficulty on routine tasks |
| Discovery | Finding what the product can do | Progressive disclosure, explorable samples | Mystery boxes |
| Expression | Making it one's own | Themes, layouts, creative output | Cosmetic items sold by chance |
| Fellowship | Working with people | Shared spaces, presence, co-editing | Leaderboards imposed on teams |
| Submission | Pleasant, low-effort pastime | A calm, finite routine | An infinite feed |
| Sensation | It feels good to touch | Juice on the core action (section 6) | Effects on every element |
| Narrative, fantasy | Story and role | Onboarding framed as a story the person can skip | Narrative used to hide a sales funnel |

**Critiques to keep in mind.**

- **A list, not a theory.** The eight aesthetics are an open-ended taxonomy; MDA predicts nothing about which mechanic yields which feeling. Treat it as a checklist for intent, and test the feeling with people.
- **Revisions exist.** Walk, Görlich & Barrett (2017) proposed Design, Dynamics, Experience (DDE) as an advancement, written in response to criticism of MDA's weaknesses. Use whichever vocabulary the team shares; the discipline is the same: intent first, mechanic last.
- **Dynamics include harm.** A mechanic that produces a dynamic of compulsive checking has produced it whatever the intended aesthetic was. Watch the dynamics in data and in interviews, not only the stated intent.

## 3. Core loops

A core loop is the short cycle a person repeats in every session: act, see a result, decide the next act. A product with a good loop feels right within a minute; one without one feels like a collection of screens. The concept is industry convention (grade C).

**Write the loop in one line,** then build it first and polish it most.

| Product | Core loop | Natural end |
| --- | --- | --- |
| Email | Open, decide (reply, archive, defer), next | Inbox empty or "caught up" |
| Photo editor | Select, adjust, compare, keep | Export |
| Language course | Hear, answer, get corrected, next item | Lesson complete, summary shown |
| Task manager | Capture, sort, do, tick | Today's list done |
| Code review | Read diff, comment or approve, next file | Review submitted |

**Loop specification.**

- **Each step answers within 100 ms** and the full cycle runs without a modal or a page load; the loop is where latency hurts most because it is paid hundreds of times.
- **The decision is the only effort.** Everything else (navigation, saving, moving to the next item) is automatic.
- **The loop shows progress toward an end** the person recognises ("12 left"), and the end is a real stop: a summary, not a refill. See stopping cues in [../principles/wanting.md](../principles/wanting.md#stopping-cues).
- **A meta loop is optional.** Games wrap the core loop in a longer one (upgrade, unlock). In a product the meta loop is the person's own goal (the book written, the course finished); do not invent one.

**Recognising a dark loop.** An action that costs nothing, a result that is uncertain, an instant chance to repeat and no end: this is the ludic loop described in [../engagement.md](../engagement.md) section 3. Remove any one ingredient. Zagal, Björk & Lewis (2013) catalogue the game versions: temporal (grinding, playing by appointment), monetary (pay to skip, monetised rivalries) and social (pyramid-style invitation schemes, impersonation).

## 4. Difficulty and flow

**The flow channel.** Csikszentmihalyi's model places experience on two axes, challenge and skill: too much challenge for the skill gives anxiety, too little gives boredom, and the band between is where absorbed concentration is possible. As skill grows the band rises, so a fixed difficulty drifts toward boredom. Flow itself is measured by self-report and its link to the challenge-skill balance is moderate (grade B, see [../principles/attending-remembering.md](../principles/attending-remembering.md#flow)).

Chen (2007) argued that people's flow zones differ, so one designed difficulty curve fails many of them, and that the better answer is to let the person steer the challenge through choices embedded in play. That gives three ways to keep people in the band:

| Approach | How | Use when | Risk |
| --- | --- | --- | --- |
| Designed curve | Challenge rises in planned steps with rests between | The audience is narrow and well tested | Wrong for anyone faster or slower |
| Player choice | Optional harder routes, modes, assists; difficulty changeable any time without penalty | Mixed audience; the default for products | Choices people never find |
| Dynamic adjustment (DDA) | The system adapts to measured performance (Hunicke 2005) | Practice and learning, where the person wants the right level | Hidden adjustment feels like cheating when discovered |

**Rules for difficulty.**

- **Offer choice before adapting.** A visible, changeable level respects agency; adaptation is a supplement.
- **If the system adapts, say so** ("Skipping basics: you got these right") and let the person override. Hidden adjustment is acceptable in a single-player game people chose; it is not acceptable where results look like the person's own achievement, in competition, or anywhere money is involved.
- **Adapt difficulty, never odds or prices.** Changing drop rates or offers in response to frustration is manipulation, not balancing.
- **Difficulty changes cost nothing.** No lost progress, no "easy mode" label on achievements, no prompts implying the person failed.
- **Rest after peaks.** Alternate a harder stretch with an easier one; constant rise exhausts (convention).
- **Failure is fast and cheap.** Retry in under 2 s from the point of failure (estimate); a long walk back turns challenge into tedium.

## 5. Onboarding by play

Games teach systems that are stranger than most software, usually with almost no text. The method, condensed from [../platforms/games-consoles-os.md](../platforms/games-consoles-os.md) section 7 and the kishōtenketsu entry in [../principles/relating.md](../principles/relating.md#introduce-develop-twist-conclude-kishōtenketsu-levels):

1. **Introduce** one mechanic where failing costs nothing (a sample document, a sandbox project, a practice payment that moves no money).
2. **Develop** it in a slightly harder case the person can solve alone.
3. **Twist** it: combine with something already known, or apply it somewhere unexpected.
4. **Conclude** with a real task that needs it, on the person's own content.

| Game technique | Product equivalent |
| --- | --- |
| The first room is the tutorial | The first screen does real work on sample or own content, labelled as sample |
| A locked door shows its key | A disabled feature says what unlocks it, in one line |
| Prompt the button when the action is possible | A hint attached to the control at the first moment of need, gone after two uses |
| Safe practice area | Undo everywhere; a sandbox or draft mode |
| Celebrate the first success | One clear, proportionate confirmation of the first real result; nothing for later repetitions |
| Optional depth | Advanced techniques discoverable after the basics, never gating them |

Measure onboarding by time to first real result and by whether people repeat the action unaided the next session, not by tutorial completion. The instructional basis (worked examples, fading help, expertise reversal) is in [learning.md](learning.md).

## 6. Juice and feedback

"Juice" is game designers' word for layered, generous feedback on small inputs (Jonasson & Purho 2012). The evidence is consistent: it raises how much people like an experience, and it does not make them perform better; piled-on effects can hurt (Juul & Begy 2016; Hicks et al. 2018; Kao et al. 2024; summarised in [../delight.md](../delight.md) section 1).

| Rule | Spec | Reason |
| --- | --- | --- |
| Juice the core loop only | The two or three actions repeated all session | Feedback everywhere is noise; contrast makes the loop's feedback readable |
| Start on the same frame | Visual response within one frame of input; flourish after | Perceived control is latency first ([../platforms/games-consoles-os.md](../platforms/games-consoles-os.md) section 4) |
| Proportionate | Size and duration scale with the consequence | A tick and a completed project are not the same event |
| Synchronous channels | Visual, sound and haptic land together | Mismatched channels read as lag |
| Decays with repetition | The hundredth completion is quieter than the first | Habituation makes repeated fanfare an irritant |
| Optional | Shake, flash, particles, sound and haptics each switchable; all motion scaled by `--sn-motion` | Some people are made ill or distracted by it |

```css
/* Juice on the loop's completion tick: a short scale pulse, removed under reduced motion */
.task-tick[data-done="true"] {
  animation: tick-pop var(--sn-dur-fast) var(--sn-ease-out);
}
@keyframes tick-pop {
  50% { transform: scale(calc(1 + 0.12 * var(--sn-motion))); }
}
```

For haptic and sound patterns use `assets/feedback.js`; for spring-driven responses use `assets/physics.js`.

## 7. Progression without manipulation

Progression tells people how far they have come and what is next. It serves them when it reflects real skill or real work, and exploits them when it is a device for return visits or spending.

| Honest progression | Spec | Refused version | Why it is refused |
| --- | --- | --- | --- |
| Skill or work completed | "Chapter 4 of 12", "40 hours practised" | Points for opening the app | Rewards attendance, not the person's goal |
| Unlock by stated requirement | "Finish 3 lessons to unlock reviews", visible from the start | Unlock by chance (loot boxes, gacha) | Variable-ratio reward; gambling when money is attached |
| Purchase the item shown | Price and item visible before paying | Paid random rewards, odds hidden or shown only on request | Exploits the schedule in [../engagement.md](../engagement.md) section 3 |
| Self-paced | Progress keeps while away; nothing decays | Energy timers, daily-return penalties, expiring progress | Temporal dark patterns (Zagal, Björk & Lewis 2013) |
| Real scarcity stated once | "Event ends 12 May" for a genuine event | Countdown pressure, fear-of-missing-out bundles | False urgency; unlawful in many markets |
| Optional, free acceleration | Skip a lesson by passing its test | Pay to skip waits the design created | The wait exists only to be sold |
| Opt-in competition | Leaderboards among people who joined | Leaderboards shown to everyone | A standing report of losing |

If asked for a refused mechanic, name it, say why, and offer the honest version. The honest version usually meets the business goal (retention, revenue) without the regret and the legal exposure.

**Loot boxes and chance purchases: regulatory status as of December 2026.** The fuller table, including EU proposals and US enforcement, is in [../engagement.md](../engagement.md) section 13. Statuses change; check before relying on one.

| Place | Status |
| --- | --- |
| Belgium | Regulator treated paid loot boxes as gambling in 2018 |
| Netherlands | Council of State ruled on 9 March 2022 that FIFA Ultimate Team packs were not a game of chance requiring a licence, overturning the regulator's penalty on Electronic Arts |
| United Kingdom | No legislation. Industry principles (Ukie, 18 July 2023) ask for technical controls so under-18s cannot buy loot boxes without parental consent; government kept legislation under review |
| Australia | From 22 September 2024, newly classified games with paid chance-based items get at least M (advisory, not recommended under 15); simulated gambling gets R18+ (legally restricted) |
| Brazil | Law 15.211/2025 bars loot boxes in games accessible to minors from 17 March 2026 (reported) |
| United States | No loot-box statute; the FTC acts on deceptive design (the Genshin Impact publisher's $20 million settlement, January 2025) |

## 8. Accessibility in games

Game accessibility has two mature references. Both are free and both are organised for use by designers and testers.

| Reference | Structure | Use it as |
| --- | --- | --- |
| Game Accessibility Guidelines (industry collaboration, gameaccessibilityguidelines.com) | Six categories (motor, cognitive, vision, hearing, speech, general) at three levels: basic (easy, wide reach), intermediate (planning, often good design anyway), advanced (complex or niche) | The baseline: meet every basic item before launch |
| Xbox Accessibility Guidelines (Microsoft, version 3.2, 8 June 2023; numbered XAG 101 onward) | Each guideline has a goal, scoping questions, key areas, implementation guidance and examples; for example XAG 102 contrast, 103 additional channels for visual and audio cues, 108 difficulty options, 109 objective clarity, 116 time limits | The implementation detail and the test checklist; explicitly not a compliance standard |

**The basic level, condensed** (Game Accessibility Guidelines, basic items across categories):

- Remappable controls, adjustable sensitivity, a simpler control alternative, and every menu reachable with the same input as play.
- Large, well-spaced touch targets; a haptics toggle; adjustable game speed.
- Subtitles for all important speech, presented clearly; separate volume for effects, speech and music; nothing essential conveyed by sound alone or by colour alone.
- High contrast for text and interface; a readable default text size; plain language; text advanced at the player's own pace.
- No flickering images or repetitive patterns; an appropriate default field of view; no simulation-sickness triggers in VR.
- Speech input never required.
- A wide choice of difficulty; settings saved; accessibility features described in the game and on the store page; a way to send accessibility feedback.

**Product rules that follow.**

- **Assists are settings, not confessions.** Game speed, invincibility, aim assistance and skip options sit in ordinary menus, without warnings that the person is "not playing as intended". Celeste's Assist Mode (2018) is the commonly cited model: a speed slider and stamina and invincibility options, offered plainly.
- **Ask on first run** for subtitles, text size and colour settings, before any speech plays.
- **Time limits can be extended or removed** (XAG 116); the same rule as WCAG 2.2 SC 2.2.1 for interfaces.
- **Communication features are regulated in the US.** Since 1 January 2019 the CVAA has applied to communication functions (text and voice chat) in games: make them accessible.
- **Publish what is supported.** Store accessibility tags (Xbox Accessibility Feature Tags) and a features page let people decide before buying.

General interface accessibility is in [../accessibility.md](../accessibility.md); controller and HUD options in [../platforms/games-consoles-os.md](../platforms/games-consoles-os.md) section 9.

## 9. Gamification: what the evidence supports

Gamification is "the use of game design elements in non-game contexts" (Deterding et al. 2011). Its support is real but thinner and more conditional than its adoption suggests.

| Source | Finding | Grade |
| --- | --- | --- |
| Hamari, Koivisto & Sarsa 2014 | Of 24 empirical studies, most reported some positive effects, which depended on context and on the people; studies were short, often without comparison groups, and novelty was not controlled | B |
| Koivisto & Hamari 2019 | Review of 819 studies: results lean positive but mixed results are remarkably common; points, badges and leaderboards in education, health and crowdsourcing still dominate; research models lack coherence | B |
| Mekler et al. 2017 | Points, levels and leaderboards raised quantity of work without changing intrinsic motivation or felt competence | B |
| Hanus & Fox 2015 | In a course with badges and a leaderboard, motivation, satisfaction and empowerment fell over the term | B |
| Sailer & Homner 2020 | In learning, small positive average effects on cognitive, motivational and behavioural outcomes; the cognitive effect held in rigorous studies | B |
| "Gamification raises engagement by X%" (vendor claims) | Industry-funded, uncontrolled, usually measured during the novelty period | D |

**What to do with this.**

- **Prefer game design over game tokens.** Clear goals, immediate feedback, matched difficulty and a clean stop carry the effects that last; points and badges carry the novelty.
- **Measure past the novelty.** Evaluate at four weeks or more, against a control group, on the person's own outcome (lessons retained, distance run), not on clicks ([../quantitative-ux.md](../quantitative-ux.md)).
- **Points only when they are the person's own measure,** and leaderboards only among people who chose to compete ([../engagement.md](../engagement.md) section 5).
- **Check motivation, not just activity.** A rise in activity with no change in competence or enjoyment means the reward is doing the work; it will stop when the reward stops.
- **Motivation research worth using.** Player Experience of Need Satisfaction (Ryan, Rigby & Przybylski 2006) found that competence, autonomy and relatedness in play predicted enjoyment and intention to keep playing: design for those three, as self-determination theory predicts ([../principles/wanting.md](../principles/wanting.md#self-determination-theory)).

## 10. Sources

Hunicke, LeBlanc & Zubek, "MDA", AAAI Workshop on Challenges in Game AI (2004). Walk, Görlich & Barrett, "Design, Dynamics, Experience (DDE)", in Korn & Lee (eds), *Game Dynamics* (Springer 2017). Hunicke, "The case for dynamic difficulty adjustment in games", ACE 2005. Chen, "Flow in games (and everything else)", *Communications of the ACM* 50(4) (2007). Csikszentmihalyi, *Flow* (1990). Koster, *A Theory of Fun for Game Design* (2004). Zagal, Björk & Lewis, "Dark patterns in the design of games", FDG 2013. Jonasson & Purho, "Juice it or lose it", talk (2012). Ryan, Rigby & Przybylski, *Motivation and Emotion* 30 (2006). Deterding et al., MindTrek 2011. Hamari, Koivisto & Sarsa, HICSS 2014. Koivisto & Hamari, *International Journal of Information Management* 45 (2019). Mekler et al., *Computers in Human Behavior* 71 (2017). Hanus & Fox, *Computers & Education* 80 (2015). Sailer & Homner, *Educational Psychology Review* 32 (2020). Game Accessibility Guidelines (full list, checked December 2026). Microsoft, Xbox Accessibility Guidelines 3.2 (2023). Australian Classification Board, mandatory minimum classifications for gambling-like content (2024). Raad van State, ruling 202005769/1 (9 March 2022). DCMS, "Loot boxes in video games: update on improvements to industry-led protections" (18 July 2023).

## 11. Checks

- [ ] The intended experience is written in one word for every playful or motivational feature, with the dynamic and the smallest mechanic beneath it.
- [ ] The core loop is written in one line, each step answers within 100 ms, and the loop has a natural end that does not refill.
- [ ] Difficulty can be changed at any time without lost progress or a stigmatising label.
- [ ] Any adaptive difficulty is disclosed, overridable, and never adjusts odds or prices.
- [ ] Onboarding introduces one mechanic at a time in a place where failure costs nothing, and ends on a real task.
- [ ] Juice is limited to the core loop, starts on the input frame, decays with repetition, and each effect can be switched off.
- [ ] Every unlock states its requirement up front; nothing is unlocked by paid chance.
- [ ] No energy timers, daily-return penalties, pay-to-skip waits or false countdowns.
- [ ] Leaderboards appear only to people who opted into competition.
- [ ] Every basic-level Game Accessibility Guidelines item is met, and accessibility features are listed on the store or product page.
- [ ] Subtitles, text size and colour options are offered before the first speech or text-heavy screen.
- [ ] Gamification is evaluated against a control group at four weeks or more, on the person's own outcome.
