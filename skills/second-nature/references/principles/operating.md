# Operating: automation, alarms, the body in space, sound and motion

*Twenty-five principles for people working alongside automation and for designing to bodies, spaces, sound and motion, each with its origin, an evidence grade, the decision it supports and the way it gets misapplied.*

This volume holds the human-factors canon that AI agents have made urgent, plus the spatial, bodily and auditory principles that screens borrow from ergonomics and sound design. Automation bias, trust as a general model and the sense of agency are in [wanting.md](wanting.md); vigilance and habituation (alert fatigue as repetition) are in [attending-remembering.md](attending-remembering.md); interaction theory is in [interacting.md](interacting.md) and [acting.md](acting.md). The working patterns these entries support are in [../ai-interfaces.md](../ai-interfaces.md), [../sensory.md](../sensory.md), [../motion.md](../motion.md), [../platforms/emerging.md](../platforms/emerging.md) and [../media/environmental.md](../media/environmental.md). Gates's "rule of automation" (attribution unconfirmed) and root-cause analysis are not covered here.

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim or framework from practice · **D** folklore or disproved. Findings from aviation and process control are graded for those domains; their transfer to software agents is argued, not yet measured.

**Goes further:** [designing](designing.md) (root-cause analysis) · [canon/interaction-cognition](../canon/interaction-cognition.md) (the papers, verified).

## Contents

1. Dividing the work between person and automation
2. Knowing what the automation is doing
3. Alarms and defences
4. Body and space
5. Sound and motion
6. Checks

## 1. Dividing the work between person and automation

### Levels of automation

**In one line.** Automation is not on or off: it ranges from offering no help to acting while ignoring the person, and the level can differ for each stage of the work.
**Origin.** Sheridan & Verplank 1978, "Human and computer control of undersea teleoperators", MIT Man-Machine Systems Laboratory report (ten levels); Parasuraman, Sheridan & Wickens 2000, "A model for types and levels of human interaction with automation", *IEEE Transactions on Systems, Man, and Cybernetics* Part A 30(3), 286–297, which sets a level separately for information acquisition, information analysis, decision selection and action implementation.
**Evidence.** B. Widely used and supported by studies of stage-specific effects; Sheridan later remarked that the level descriptions were taken more seriously than intended, so treat them as a vocabulary, not a scale of equal steps.
**Use it to.** Set the level per stage and per risk for an agent: high for gathering and summarising, middling for deciding, low for anything irreversible. The rungs that matter most are: suggest one option; act if the person approves; act unless vetoed within a set time; act, then report.
**Misuse.** One global "autonomy" slider; levels chosen for engineering convenience, when the 2000 paper makes the consequences for human performance the primary criterion.
**See.** [Ironies of automation](#ironies-of-automation) · [Mixed-initiative principles](#mixed-initiative-principles) · [../ai-interfaces.md](../ai-interfaces.md) section 8

### Ironies of automation

**In one line.** Automating the easy parts leaves people the hard parts, the rare failures, with less practice, less context and less attention than when they did everything.
**Origin.** Bainbridge 1983, "Ironies of automation", *Automatica* 19(6), 775–779.
**Evidence.** A for the pattern, observed repeatedly in aviation and process control; B for any single remedy.
**Use it to.** When an agent takes over a task, keep the person's skill and picture alive: show the work as it happens, hand an instance back now and then, and design the takeover moment (what state things are in, what has happened, what is expected now) as the hardest screen in the product.
**Misuse.** "The human will catch it" as the safety case for automation that leaves the human nothing to do until the emergency.
**See.** [Vigilance decrement](attending-remembering.md#vigilance-decrement) · [Situation awareness](#situation-awareness) · [Situated action](interacting.md#situated-action)

### Mixed-initiative principles

**In one line.** An assistant should act only when the expected value of acting beats the cost of interrupting or being wrong, and must be easy to invoke, dismiss and correct.
**Origin.** Horvitz 1999, "Principles of mixed-initiative user interfaces", CHI '99, pp. 159–166: twelve critical factors, illustrated with the LookOut scheduling assistant.
**Evidence.** C. Principles drawn from building one system; they remain the core of later AI-assistant guidelines.
**Use it to.** Apply the factors that decide most designs: weigh uncertainty about the person's goal and attention; time services for when they distract least; ask a short question when uncertain instead of guessing; allow direct invocation and termination; minimise the cost of poor guesses (time-outs, one-gesture rejection); scope the service to the uncertainty, doing less but correctly; let the person refine the result; remember the recent exchange.
**Misuse.** Proactive help that interrupts on every guess; automation that cannot be switched off for one occasion; doing more when unsure.
**See.** [Levels of automation](#levels-of-automation) · [Interruption and resumption](attending-remembering.md#interruption-and-resumption) · [../ai-interfaces.md](../ai-interfaces.md) section 7

### Law of requisite variety

**In one line.** Only variety can absorb variety: a controller needs at least as many distinct responses as the disturbances it must counter.
**Origin.** Ashby 1956, *An Introduction to Cybernetics* (Chapman & Hall).
**Evidence.** A as a result in cybernetics; C for its use in interface design.
**Use it to.** Size the controls of an automated system to what it can do: an agent that acts in mail, calendar and payments needs controls per domain and per kind of action, not one switch. Where the controls would be too many to use, reduce what the agent may do.
**Misuse.** A one-toggle settings page over a system with many behaviours; adding controls when the fix is a narrower scope.
**See.** [Levels of automation](#levels-of-automation) · [Tesler's law](building.md#teslers-law)

## 2. Knowing what the automation is doing

### Situation awareness

**In one line.** Knowing what is going on has three levels, perceiving the elements, understanding what they mean and projecting what happens next, and an error at one level carries into the next.
**Origin.** Endsley 1995, "Toward a theory of situation awareness in dynamic systems", *Human Factors* 37(1), 32–64.
**Evidence.** B. Among the most cited models in human factors, with established measures (queries asked while a simulation is frozen); criticised for describing a state more than a process.
**Use it to.** Build monitoring and agent-status screens for all three levels: the raw state (level 1), what it means against the goal (level 2: "3 of 5 steps done, on track"), and what happens next and when (level 3: "sends at 14:00 unless stopped").
**Misuse.** Dashboards that show only level-1 data and leave meaning and projection to the person; projections shown without the data they rest on.
**See.** [Ecological interface design](#ecological-interface-design) · [Visibility of system status](acting.md#visibility-of-system-status) · [Distributed cognition](interacting.md#distributed-cognition)

### Automation surprise and mode awareness

**In one line.** When automation changes mode by itself or behaves in a way the person did not predict, they lose track of what it is doing and act on the wrong model.
**Origin.** Sarter & Woods 1995, "How in the world did we ever get into that mode? Mode error and awareness in supervisory control", *Human Factors* 37(1), 5–19, from studies of pilots in glass cockpits; Sarter, Woods & Billings 1997, "Automation surprises", in the *Handbook of Human Factors and Ergonomics*.
**Evidence.** A for the phenomenon in aviation, found across simulator studies and incident reviews; B for its transfer to software agents.
**Use it to.** Announce every mode or plan change the automation makes, when it makes it, in outcome terms; keep the current mode visible at all times; show what the automation will do next so the person's prediction can be checked against it.
**Misuse.** Modes changed silently "to help"; a mode shown only in a small badge; uncommanded changes recorded only in a log nobody reads.
**See.** [Modes and mode errors](acting.md#modes-and-mode-errors) · [Situation awareness](#situation-awareness) · [Principle of least astonishment](building.md#principle-of-least-astonishment)

### Intelligibility (why and why not)

**In one line.** A system that acts on context or inference must be able to answer "why did it do that?" and "why not that?", and let people intervene.
**Origin.** Bellotti & Edwards 2001, "Intelligibility and accountability: human considerations in context-aware systems", *Human–Computer Interaction* 16; Lim, Dey & Avrahami 2009, "Why and why not explanations improve the intelligibility of context-aware intelligent systems", CHI 2009, pp. 2119–2128.
**Evidence.** B. In a controlled study with over 200 participants, "why" explanations improved understanding and trust; "why not" explanations lowered understanding (Lim, Dey & Avrahami 2009, from the paper's abstract). Lead with "why"; offer "why not" only where people expect another result, and test it.
**Use it to.** Attach a "Why?" to every automatic action and recommendation that answers with the specific inputs used ("the meeting is at 9:00 and traffic adds 20 minutes"), offer "Why not X?" where people expect another result, and pair each with a way to correct the input.
**Misuse.** Generic explanations ("based on your activity"); explanation with no control attached.
**See.** [Trust calibration](#trust-calibration) · [Trust and transparency](wanting.md#trust-and-transparency) · [../ai-interfaces.md](../ai-interfaces.md) section 6

### Ecological interface design

**In one line.** Show the constraints and purposes of the work domain, not only sensor readings, so experts can reason through situations nobody anticipated.
**Origin.** Vicente & Rasmussen 1992, "Ecological interface design: theoretical foundations", *IEEE Transactions on Systems, Man, and Cybernetics* 22(4), 589–606; built on Rasmussen's abstraction hierarchy and his skill, rule and knowledge levels.
**Evidence.** B. Benefits for unanticipated faults in process-control simulations; costly to build and tested mostly in laboratory microworlds.
**Use it to.** Display relations, not just values: a budget as spend against limit and rate, a pipeline as flows that must balance, an agent's task as goal, constraints and progress. Make the boundary of safe operation visible so people can see how close they are to it.
**Misuse.** Dense domain displays for novices or occasional use, where a plain summary serves better.
**See.** [Situation awareness](#situation-awareness) · [Gerhardt-Powals' cognitive engineering principles](interacting.md#gerhardt-powals-cognitive-engineering-principles) · [../dataviz.md](../dataviz.md)

### Trust calibration

**In one line.** Reliance is appropriate when trust matches capability (calibration), follows changes in capability (resolution) and attaches to the particular functions and conditions where the system is reliable (specificity).
**Origin.** Lee & See 2004, "Trust in automation: designing for appropriate reliance", *Human Factors* 46(1), 50–80; misuse and disuse of automation named by Parasuraman & Riley 1997.
**Evidence.** B. A widely used framework from a literature review; evidence that any one display yields calibrated trust is mixed (see [../ai-interfaces.md](../ai-interfaces.md) section 6).
**Use it to.** Make trust specific: show reliability per task and condition ("accurate on typed invoices in English, weak on handwriting"), flag when inputs move outside that range, and show recent performance, so trust can rise and fall with the record.
**Misuse.** One global confidence badge; a reliability figure that never changes; trust designed as a brand feeling instead of a match to performance.
**See.** [Trust and transparency](wanting.md#trust-and-transparency) · [Automation bias and algorithm aversion](wanting.md#automation-bias-and-algorithm-aversion) · [Intelligibility (why and why not)](#intelligibility-why-and-why-not)

## 3. Alarms and defences

### Cry-wolf effect

**In one line.** People respond to an alarm about as often as alarms of that kind prove real, so false alarms buy slower and fewer responses to true ones.
**Origin.** Breznitz 1984, *Cry Wolf: The Psychology of False Alarms* (Erlbaum); measured by Bliss, Gilson & Deaton 1995, "Human probability matching behaviour in response to alarms of varying reliability", *Ergonomics* 38(11), 2300–2312.
**Evidence.** B. Of 138 students, about 90% matched their response rate to the alarms' true rate and about 10% responded all or nothing; laboratory tasks. Distinct from habituation: it is learned from reliability, not from repetition.
**Use it to.** Measure each alert type's share of true alarms and fix the worst first: raise the threshold, require two signals, or demote it to a passive badge. Where likelihood varies, say it with the alert ("likely", "possible"), as likelihood alarm displays do (Sorkin, Kantowitz & Kantowitz 1988).
**Misuse.** Adding an alert after every incident; one alert level for everything.
**See.** [Habituation and alert fatigue](attending-remembering.md#habituation-and-alert-fatigue) · [Alarm urgency mapping](#alarm-urgency-mapping) · [../feedback.md](../feedback.md)

### Alarm urgency mapping

**In one line.** The perceived urgency of a sound rises with its speed, pitch and irregularity, so an alarm can be made to sound as urgent as its event is.
**Origin.** Patterson 1982, guidelines for auditory warnings on civil aircraft (UK Civil Aviation Authority); Edworthy, Loxley & Dennis 1991, "Improving auditory warning design: relationship between warning sound parameters and perceived urgency", *Human Factors* 33(2), 205–231. Medical equipment alarms are graded by priority in IEC 60601-1-8.
**Evidence.** A for the urgency ratings: faster rate and higher pitch raise urgency, and rate is the most efficient parameter (Hellier, Edworthy & Dennis 1993). B for recognition in use, where learned meaning and masking interfere.
**Use it to.** Keep two or three urgency levels, each with a distinct rhythm, mapped to severity: fast repeated bursts for act now, a slow double tone for attention, nothing audible for information. Never reuse the urgent pattern for anything else.
**Misuse.** Urgent-sounding sounds for marketing notifications; ten alarm sounds nobody can tell apart; loudness as the only cue.
**See.** [Cry-wolf effect](#cry-wolf-effect) · [Equal-loudness contours](#equal-loudness-contours) · [../sensory.md](../sensory.md) section 9

### Swiss cheese model

**In one line.** Accidents pass through layers of defence when the holes in them line up; holes come from active failures at the front line and latent conditions left by design and management.
**Origin.** Reason 1990, *Human Error*, and 1997, *Managing the Risks of Organizational Accidents*; the cheese image in Reason 2000, "Human error: models and management", *BMJ* 320, 768–770.
**Evidence.** B. Standard in medicine and aviation; criticised for encouraging linear, trace-back investigations.
**Use it to.** Stack independent defences around irreversible actions and check that each fails differently: a constraint that blocks the impossible, a preview of the effect, a confirmation naming the object, undo or a recovery window, and permissions. Treat untrustworthy alarms and unclear procedures as latent holes to fix before an incident.
**Misuse.** Defences that share one hole (three confirm dialogs, all dismissed by the same reflex); blaming the last person through the holes.
**See.** [Redundancy and factor of safety](building.md#redundancy-and-factor-of-safety) · [Slips and mistakes](acting.md#slips-and-mistakes) · [Forgiveness and undo](acting.md#forgiveness-and-undo)

### Calm technology

**In one line.** Technology can inform without demanding focus, moving information between the periphery and the centre of attention as the person needs it.
**Origin.** Weiser & Brown 1995, "Designing calm technology", Xerox PARC; Case 2015, *Calm Technology* (O'Reilly).
**Evidence.** C. A design philosophy; its basis in peripheral awareness is better supported than its claims of calm.
**Use it to.** Give each signal a place: the periphery by default (a status colour, a soft sound, a badge), the centre only when action is needed now, and a route back to the periphery once it is handled.
**Misuse.** "Calm" as low contrast and hidden status, which only moves the effort elsewhere; peripheral display of something that needs action now.
**See.** [Tangible bits](interacting.md#tangible-bits) · [Motion capture in the periphery](seeing.md#motion-capture-in-the-periphery) · [../aesthetics.md](../aesthetics.md) section 10

### Collingridge dilemma

**In one line.** A technology's effects cannot be known while it is still easy to change, and it is hard to change once they are known.
**Origin.** Collingridge 1980, *The Social Control of Technology* (Frances Pinter).
**Evidence.** C. A policy argument, borne out often in hindsight.
**Use it to.** Ship new automated and AI behaviour in reversible form: limited scope or off by default, with a log, a kill switch and a dated review, so change stays cheap until the effects are seen.
**Misuse.** Citing it as a reason never to ship; reversibility that is claimed but never exercised.
**See.** [Swiss cheese model](#swiss-cheese-model) · [Hyrum's law](building.md#hyrums-law) · [Iteration and prototyping](building.md#iteration-and-prototyping)

## 4. Body and space

### Proxemics

**In one line.** People use distance to signal relationship, in intimate, personal, social and public zones, and feel intruded on when the wrong zone is used.
**Origin.** Hall 1966, *The Hidden Dimension* (Doubleday): four distances, each with a close and a far phase, observed in middle-class Americans.
**Evidence.** B. The zones are real and vary with culture; the boundaries usually quoted (about half a metre, a little over a metre, and three to four metres) are reported for Hall's population and differ between summaries.
**Use it to.** Place things in headsets and on shared screens at the distance their relation implies: personal content and menus within personal distance, shared content at social distance, avatars that never enter intimate distance uninvited. Scale voice volume and kiosk prompts to the listener's distance.
**Misuse.** Treating the numbers as universal; opening a panel or a stranger's avatar inside personal space.
**See.** [Proxemic interaction](interacting.md#proxemic-interaction) · [../platforms/emerging.md](../platforms/emerging.md) section 2

### Percentile design

**In one line.** Design for the range of bodies, usually the 5th to the 95th percentile of the measure that limits, and make adjustable whatever a fixed value cannot fit.
**Origin.** Dreyfuss 1955, *Designing for People*, and 1960, *The Measure of Man*.
**Evidence.** A for the method, standard in ergonomics; C for the 5th and 95th cut-offs, a convention that excludes 10% of people on each measure.
**Use it to.** Choose the limiting person per dimension: reach from the small end, clearance from the large end, text and targets for low vision and tremor. Where both ends matter, add adjustment: text size, a reach mode, a height-adjustable stand.
**Misuse.** Applying 5th–95th on several dimensions and assuming 90% are served, when each cut excludes different people; stopping at the 95th for exits, emergency controls and access, where exclusion is harm.
**See.** [There is no average person](#there-is-no-average-person) · [Universal design's seven principles](building.md#universal-designs-seven-principles) · [../accessibility.md](../accessibility.md)

### There is no average person

**In one line.** Almost nobody is average on several dimensions at once, so a design sized to the mean of each fits nobody exactly.
**Origin.** Daniels 1952, "The 'average man'?", Wright Air Development Center technical note (US Air Force), from a 1950 survey of over 4,000 flying personnel; popularised by Rose 2016, *The End of Average*.
**Evidence.** B. On ten chosen body measures, nobody in the sample fell within the average band on all ten; later reanalyses show the result depends on how many measures are used, which ones, and how wide "average" is drawn.
**Use it to.** Replace the average persona with the range: design for the extremes of each relevant dimension (smallest screen, largest text, slowest connection, least experience) and test them in combination.
**Misuse.** Reading it as "personas are useless" or "everyone is unique, so standardise nothing".
**See.** [Percentile design](#percentile-design) · [Inclusive design and the curb-cut effect](building.md#inclusive-design-and-the-curb-cut-effect)

### Landmark, route and survey knowledge

**In one line.** Knowledge of a space grows from landmarks, to routes between them, to a map-like overview, and newcomers and experts need different aids.
**Origin.** Siegel & White 1975, "The development of spatial representations of large-scale environments", *Advances in Child Development and Behavior* 10.
**Evidence.** B. The three kinds are widely used; Montello 1998 argues they develop in parallel rather than in strict stages.
**Use it to.** Give newcomers distinct landmarks and step-by-step routes (named sections, a persistent home, breadcrumbs) and experts survey views (a site map, a zoomed-out canvas, a command palette that jumps anywhere).
**Misuse.** Only an overview for newcomers; landmarks that move with personalisation, so they mark nothing.
**See.** [Wayfinding](acting.md#wayfinding) · [You-are-here map alignment](#you-are-here-map-alignment) · [../navigation.md](../navigation.md)

### You-are-here map alignment

**In one line.** A map on a wall is read with its top as the direction ahead, so a map not aligned with the terrain sends people the wrong way.
**Origin.** Levine 1982, "You-are-here maps: psychological considerations", *Environment and Behavior* 14(2), 221–237 (the forward-up equivalence); Levine, Marchon & Hanley 1984, "The placement and misplacement of you-are-here maps", *Environment and Behavior* 16(2), 139–157.
**Evidence.** B. Misaligned maps were slower and caused wrong turns in the original field and laboratory studies, explained as stimulus–response reversal, and the finding is consistent with later navigation-display research.
**Use it to.** Mount a fixed map so that up on the map is straight ahead of the viewer, with the "you are here" mark at the viewer's position. In navigation apps default to heading-up while moving and north-up while planning, with a visible switch.
**Misuse.** Every map on a site printed north-up whatever wall it hangs on; a heading-up map with no north indicator.
**See.** [Landmark, route and survey knowledge](#landmark-route-and-survey-knowledge) · [Stimulus–response compatibility](acting.md#stimulusresponse-compatibility) · [../media/environmental.md](../media/environmental.md)

## 5. Sound and motion

### Equal-loudness contours

**In one line.** Loudness depends on frequency as well as level: at the same sound pressure, low and very high tones sound quieter than mid-high ones, more so at low volume.
**Origin.** Fletcher & Munson 1933, "Loudness, its definition, measurement and calculation", *Journal of the Acoustical Society of America* 5; the current standard contours are ISO 226:2023.
**Evidence.** A. Standardised from repeated measurement; individual hearing varies, and sensitivity to high frequencies falls with age.
**Use it to.** Put an interface sound's identifying energy between about 1 and 5 kHz (estimate), where phone speakers reproduce it and the ear is sensitive, and judge sounds at the low volumes people actually use. Do not rely on a bass tone that small speakers cannot play.
**Misuse.** Raising the level of a sound that is merely in the wrong band; sustained energy at 2–5 kHz, which turns harsh.
**See.** [Alarm urgency mapping](#alarm-urgency-mapping) · [../perception.md](../perception.md) section 9 · [../sensory.md](../sensory.md) section 12

### Precedence effect

**In one line.** When the same sound arrives twice within a few tens of milliseconds, it is heard as one sound coming from where the first copy arrived.
**Origin.** Wallach, Newman & Rosenzweig 1949, "The precedence effect in sound localization", *American Journal of Psychology* 62; Haas 1951, on speech with a single reflection.
**Evidence.** A. Haas found the fusion held even when the later copy was up to about 10 dB louder, for delays of roughly 10 to 30 ms; the delay at which an echo becomes audible varies with the sound.
**Use it to.** Synchronise a cue played on two devices (phone and watch, speaker and headset) within about 10 ms (estimate) so it fuses and seems to come from the leading device; in spatial audio, place a cue by its first arrival.
**Misuse.** The same sound on two devices with uncontrolled delay, heard as an echo or from the wrong place.
**See.** [Equal-loudness contours](#equal-loudness-contours) · [../perception.md](../perception.md) section 9 · [../sensory.md](../sensory.md) section 13

### Soundscape roles: keynote, signal, soundmark

**In one line.** Sounds in an environment play three roles: keynotes heard as background, signals heard consciously, and soundmarks that identify a place.
**Origin.** Schafer 1977, *The Tuning of the World* (Knopf), later reissued as *The Soundscape*.
**Evidence.** C. A descriptive vocabulary from acoustic ecology.
**Use it to.** Sort a product's sound family by role before designing any sound: keynotes (ambient, rare in interfaces and off by default), signals (each mapped to one event) and at most one soundmark (a start-up or brand sound). Keep signals out of the keynote's frequency band.
**Misuse.** Every sound a signal, so none stands out; a soundmark played on every launch until people mute the product.
**See.** [Chion's three listening modes](#chions-three-listening-modes) · [../sensory.md](../sensory.md) section 9

### Chion's three listening modes

**In one line.** People listen for a sound's cause, for its coded meaning, or for its qualities in themselves, and an interface sound must work in the first two before the third.
**Origin.** Chion 1994, *Audio-Vision: Sound on Screen* (Columbia University Press): causal, semantic and reduced listening; reduced listening from Schaeffer 1966.
**Evidence.** C. A theory from film sound.
**Use it to.** Test each sound by asking people what caused it (causal: does a "sent" sound suggest something leaving?) and what it means (semantic: can they name the event a week later?) before judging whether it is pleasant (reduced).
**Misuse.** Choosing sounds from a library by beauty alone; abstract tones whose cause and meaning nobody can infer.
**See.** [Soundscape roles: keynote, signal, soundmark](#soundscape-roles-keynote-signal-soundmark) · [../sensory.md](../sensory.md) section 8

### Sonification and parameter mapping

**In one line.** Data can be mapped to pitch, tempo and timbre, but the direction listeners expect (does pitch rise as the value rises?) depends on what the data is.
**Origin.** Kramer (ed.) 1994, *Auditory Display* (Addison-Wesley); Walker 2002, "Magnitude estimation of conceptual data dimensions for use in sonification", *Journal of Experimental Psychology: Applied* 8(4); Walker & Kramer 2005 on mappings and metaphors.
**Evidence.** B. Preferred polarity and scaling differed by data dimension in Walker's experiments; for size, more listeners chose falling pitch for larger values (as reported in later summaries).
**Use it to.** Test the polarity with the people who will listen before shipping a sonified chart or monitor; use pitch for continuous values, tempo for rates and a change of timbre for categories; always offer the data table as well.
**Misuse.** Assuming pitch up means more for every variable; sonification in place of an accessible table instead of beside it.
**See.** [Equal-loudness contours](#equal-loudness-contours) · [../dataviz.md](../dataviz.md) · [../accessibility.md](../accessibility.md)

### Disney's twelve principles of animation

**In one line.** Twelve rules from hand-drawn animation (squash and stretch, anticipation, staging, straight-ahead and pose-to-pose, follow-through and overlapping action, slow in and slow out, arcs, secondary action, timing, exaggeration, solid drawing, appeal) that make motion read as having weight and intent.
**Origin.** Thomas & Johnston 1981, *The Illusion of Life: Disney Animation*; carried to computer animation by Lasseter 1987 (SIGGRAPH).
**Evidence.** C. Craft knowledge, not tested as a set; the subset used in interfaces (slow in and out, anticipation, follow-through, staging, timing) agrees with research on perceived causality and weight.
**Use it to.** Take the subset that serves function: slow in and out (easing or springs) on everything that moves, follow-through on a sheet that settles, staging so one thing moves at a time, anticipation only where it tells the person what is about to happen. Keep squash, stretch and exaggeration for brand moments.
**Misuse.** Cartoon bounce in a banking app; anticipation that delays the response to a tap.
**See.** [Perceived causality (launching)](perceiving.md#perceived-causality-launching) · [../motion.md](../motion.md) · [../motion-recipes.md](../motion-recipes.md)

### Congruence and apprehension (animation)

**In one line.** An animation helps only if its structure matches the concept it shows and it can be perceived accurately, and most fail the second test.
**Origin.** Tversky, Morrison & Bétrancourt 2002, "Animation: can it facilitate?", *International Journal of Human-Computer Studies* 57, 247–262.
**Evidence.** B. A review: studies in which animation beat static graphics usually gave the animated version more information or interactivity; in matched comparisons it rarely helped, except for real-time changes of view in space or time.
**Use it to.** Animate a change only when the change itself is the content (where a panel went, how a list reordered, how a process unfolds), at a speed people can follow, with pause and replay for anything explanatory; otherwise show the before and the after.
**Misuse.** An explainer that plays once, too fast to follow; motion added to a concept that has no motion in it.
**See.** [Disney's twelve principles of animation](#disneys-twelve-principles-of-animation) · [Change blindness](attending-remembering.md#change-blindness) · [../motion.md](../motion.md) section 1

## 6. Checks

- [ ] Each agent capability has an automation level set per stage (gather, decide, act), and irreversible actions run only with approval
- [ ] Every mode or plan change made by automation is announced when it happens, and the current mode is always visible
- [ ] Agent and monitoring screens show the state, its meaning against the goal, and what happens next with a time
- [ ] Every automatic action has a "Why?" that names the inputs used and offers a way to correct them
- [ ] Reliability is shown per task or condition, not as one global badge
- [ ] Each alert type's share of true alarms is known, and low-value alerts are demoted to passive status
- [ ] Alarm sounds use at most three urgency levels with distinct rhythms, and the urgent pattern is used for nothing else
- [ ] Irreversible actions pass at least three defences that fail differently (constraint, preview, undo or delay, permission)
- [ ] New automated behaviour ships reversible: limited scope, a log, a kill switch and a review date
- [ ] Reach, clearance, type and target sizes are chosen from the limiting end of the range, with adjustment where both ends matter
- [ ] Fixed maps are aligned forward-up where they hang; navigation offers heading-up and north-up
- [ ] Interface sounds carry their identity between about 1 and 5 kHz and are judged at low volume on a phone speaker
- [ ] A cue played on two devices is synchronised within about 10 ms
- [ ] Each animation shows a change that is itself the content, at a followable speed, and explanatory ones can be paused and replayed
