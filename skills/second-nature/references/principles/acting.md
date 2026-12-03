# Acting: movement, control, errors and time

*Thirty-one principles of how people reach, operate, wait, err and find their way, each with its origin, an evidence grade, the interface decision it supports and the way it gets misapplied.*

This is the action volume of the principles encyclopedia. [seeing.md](seeing.md) and [attending-remembering.md](attending-remembering.md) cover what happens before the hand moves. [../effort.md](../effort.md) holds the models' constants and the techniques built on them, [../mental-models.md](../mental-models.md) the working treatment of gulfs, signifiers and direct manipulation, and [../gestures.md](../gestures.md) the physics of touch; entries here link to them instead of repeating their tables. Choice and bias (Hick's law among them), motivation, aesthetics and engineering maxims are in [deciding.md](deciding.md), [wanting.md](wanting.md), [composing.md](composing.md) and [building.md](building.md).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the popular claim built on it deserve different marks.

**Goes further:** [interacting](interacting.md) (interaction theory) · [operating](operating.md) (automation surprise).

## Contents

1. Movement: reaching, steering and the hand
2. Effort and time
3. Control: knowing what to do and what happened
4. Errors and recovery
5. Finding the way
6. Checks

## 1. Movement: reaching, steering and the hand

### Fitts's law

**In one line.** Time to hit a target grows with the logarithm of its distance over its size: MT = a + b·log₂(D/W + 1).
**Origin.** Fitts 1954, "The information capacity of the human motor system in controlling the amplitude of movement", *Journal of Experimental Psychology* 47: a stylus tapped between two plates, plus disc and pin transfers, giving a roughly constant rate over a wide range of distances and sizes: about 10 bits per second for tapping (mean 10.1 in MacKenzie's 1992 reanalysis). The regression form came later; the +1 (Shannon) form is MacKenzie 1989, 1992.
**Evidence.** A. Among the most replicated results in the field and the basis of ISO 9241-411. a and b are fitted per device and person: the Model Human Processor's slope is about 100 ms per bit, range 70 to 120 (Card, Moran & Newell 1983).
**Use it to.** Make the most frequent action the largest target nearest the previous interaction, and on pointer platforms pin menus and docks to a screen edge, where the pointer stops and the target is as deep as the throw.
**Misuse.** "Make everything big": the gain is logarithmic and W is measured along the direction of travel. Edges and corners give nothing on touch, where no pointer stops and accuracy is worst in the corners (Hoober 2017); touch needs a size floor instead (FFitts law: Bi, Li & Zhai 2013).
**See.** [Speed–accuracy trade-off](#speedaccuracy-trade-off) · [Fat-finger problem and occlusion](#fat-finger-problem-and-occlusion) · [../effort.md](../effort.md) sections 2 and 3 · `scripts/effort.mjs --fitts`

### Speed–accuracy trade-off

**In one line.** Movements made faster land less accurately, and people choose where on that curve to work.
**Origin.** Woodworth 1899, "The accuracy of voluntary movement", *Psychological Review* monograph supplement 3; modelled by Schmidt et al. 1979 and Meyer et al. 1988.
**Evidence.** A. Fitts's law is its best-known quantitative form, and the ISO method corrects for it with an "effective width" computed from where selections actually land.
**Use it to.** Give more room, not less, to targets used in a hurry or on the move (ending a call, the delete key), and separate a destructive action from the routine one beside it.
**Misuse.** Reading a fast task time as a good design without counting the errors and corrections that bought it.
**See.** [Fitts's law](#fittss-law) · [Slips and mistakes](#slips-and-mistakes) · [../layout.md](../layout.md)

### Steering law

**In one line.** Time to travel through a tunnel without touching its sides grows linearly with length over width: T = a + b·(A/W).
**Origin.** Accot & Zhai 1997, "Beyond Fitts' law: models for trajectory-based HCI tasks", CHI '97; anticipated for driving by Rashevsky 1959 and Drury 1971.
**Evidence.** A. Replicated across devices and path shapes. Linear where Fitts is logarithmic, so a narrow path costs far more than a small target.
**Use it to.** Keep a cascading submenu open while the pointer travels diagonally towards it (a tolerance triangle or a short close delay), and let a slider or scrubber ignore vertical drift once it is grabbed.
**Misuse.** Forgetting that every hover-dependent path is a tunnel: a mega-menu that closes when the pointer cuts a corner, or menus nested three deep.
**See.** [Crossing-based selection](#crossing-based-selection) · [../effort.md](../effort.md) section 2 · `scripts/effort.mjs --steer`

### Crossing-based selection

**In one line.** A target can be selected by passing through its edge instead of stopping inside it, and the time follows a Fitts-form law.
**Origin.** Accot & Zhai 2002, "More than dotting the i's: foundations for crossing-based interfaces", CHI 2002; built into a whole drawing program as CrossY (Apitz & Guimbretière 2004).
**Evidence.** B. Crossing took the same time as pointing or less at equal difficulty in the original study; far less replicated than Fitts.
**Use it to.** Commit a swipe action when the finger crosses a visible threshold on the row, and let one pen or finger stroke pass through several toggles in a column.
**Misuse.** Goal lines so crowded they are crossed by accident; a crossing trigger with no undo; hover-to-open on targets the pointer merely passes over.
**See.** [Steering law](#steering-law) · [Forgiveness and undo](#forgiveness-and-undo) · [../gestures.md](../gestures.md)

### Control–display gain

**In one line.** The ratio of movement on screen to movement of the hand sets the trade between reach and precision.
**Origin.** Human-factors work on knob and lever ratios (Jenkins & Connor 1949); for pointers, Casiez, Vogel, Balakrishnan & Cockburn 2008, "The impact of control-display gain on user performance in pointing tasks", *Human–Computer Interaction* 23.
**Evidence.** A. Performance is flat across a wide middle range of constant gain and falls at both extremes; pointer acceleration adds a few percent over the best constant gain (Casiez et al. 2008).
**Use it to.** Hold direct touch at exactly 1:1 while the finger is down, and give indirect controls variable gain: a scrubber that slows as the finger moves away from the track, a number field that a modifier key makes ten times finer.
**Misuse.** Gain or easing on a direct drag, which makes the object lag or outrun the finger; re-implementing the pointer acceleration the operating system already applies.
**See.** [Latency perception](#latency-perception) · [../gestures.md](../gestures.md) section 3 · `scrubber()` in `assets/tactile.js`

### Fat-finger problem and occlusion

**In one line.** A fingertip is larger than what it aims at and hides it at the moment of contact, so touch error has a floor that no layout removes.
**Origin.** The label goes back at least to Siek, Rogers & Connelly 2005 ("Fat finger worries", INTERACT); occlusion addressed by Vogel & Baudisch 2007 ("Shift", CHI); systematic touch offsets measured by Holz & Baudisch 2010.
**Evidence.** A. One-thumb accuracy held at 9.2 mm targets for single taps (Parhi, Karlson & Bederson 2006); much of the remaining error is a consistent offset per person and finger angle, not noise (Holz & Baudisch 2010).
**Use it to.** Draw feedback outside the finger: a magnified callout above the touch point for text selection, a value bubble above a slider thumb, a pressed state that extends past the fingertip.
**Misuse.** Shrinking targets below the floor because "they are close together anyway"; putting the only confirmation of a drag under the thumb.
**See.** [Fitts's law](#fittss-law) · [Handedness and thumb reach](#handedness-and-thumb-reach) · [../effort.md](../effort.md) section 2

### Guiard's kinematic chain

**In one line.** In two-handed work the non-preferred hand sets the frame of reference, moves first and moves coarsely; the preferred hand works finely inside that frame.
**Origin.** Guiard 1987, "Asymmetric division of labor in human skilled bimanual action: the kinematic chain as a model", *Journal of Motor Behavior* 19; in interfaces, Buxton & Myers 1986 and Toolglass (Bier et al. 1993).
**Evidence.** B. A descriptive model supported by observation and by interface experiments (Hinckley et al. 1997); the size of the gain depends on the task.
**Use it to.** Assign roles on tablets and desktops: the off hand holds a modifier, pans or zooms the canvas or holds a palette, while the preferred hand draws, selects and types values.
**Misuse.** Giving both hands the same precise job, or making a chord the only route to a function: every multi-point gesture needs a single-pointer path (WCAG 2.2, SC 2.5.1).
**See.** [Handedness and thumb reach](#handedness-and-thumb-reach) · [../gestures.md](../gestures.md) section 11

### Handedness and thumb reach

**In one line.** About one person in ten is left-handed and nearly everyone switches hands and grips, so no side of a phone screen is reliably the near one.
**Origin.** Prevalence: Papadatou-Pastou et al. 2020, *Psychological Bulletin* 146, a meta-analysis putting left-handedness at about 10.6%. Grips: Hoober 2013, "How do users really hold mobile devices?", UXmatters. Thumb range: Bergstrom-Lehtovirta & Oulasvirta 2014 (CHI).
**Evidence.** A for prevalence. B for grips: one observational study of 1,333 people, 49% of them using one hand at the moment observed.
**Use it to.** Put primary actions bottom-centre or full-width, where either thumb reaches, and anchor edge controls to the layout direction (leading, trailing) instead of hard-coding left or right.
**Misuse.** The colour-banded "thumb zone" maps, which measured touches contradict: people prefer the centre of the screen and are most accurate there, not in a bottom arc (Hoober 2017); a left-handed mode offered in place of a layout that works for both hands.
**See.** [Guiard's kinematic chain](#guiards-kinematic-chain) · [../layout.md](../layout.md) section 8 · [../effort.md](../effort.md) section 10

### Muscle memory and spatial consistency

**In one line.** Repeated actions become automatic and are then run from position and motion, not from reading, so moving a control breaks a skill.
**Origin.** Stages of skill learning: Fitts & Posner 1967, *Human Performance*. In interfaces: Mitchell & Shneiderman 1989 and Findlater & McGrenere 2004, on menus that reorder themselves.
**Evidence.** A. Static layouts beat adaptive ones in both menu studies; the mechanisms have their own entries under spatial memory and the power law of practice.
**Use it to.** Fix the position, order and shortcut of every frequent command across states and versions: disable instead of hiding, keep confirm and cancel in one order product-wide, keep one key for one action.
**Misuse.** A redesign that relocates daily controls for tidiness; leaning on habit for a dangerous action, which is then confirmed without being read.
**See.** [Spatial memory](attending-remembering.md#spatial-memory) · [Power law of practice](attending-remembering.md#power-law-of-practice) · [Hyrum's law](building.md#hyrums-law) · [../consistency.md](../consistency.md)

## 2. Effort and time

### Keystroke-level model and GOMS

**In one line.** The time a practised person takes for a routine task is the sum of a few elementary operators: keystrokes, pointing, hand movements, mental preparation and waiting.
**Origin.** Card, Moran & Newell 1980, "The keystroke-level model for user performance time with interactive systems", *Communications of the ACM* 23; GOMS (goals, operators, methods, selection rules) in their 1983 book *The Psychology of Human-Computer Interaction*.
**Evidence.** A for practised, error-free desk work: error about 21%, and a GOMS prediction for telephone operators' workstations was confirmed in a field trial (Gray, John & Atwood 1993). B on touch, where no operator values are agreed.
**Use it to.** Compare two flows before building either. With K 0.2 s, P 1.1 s, H 0.4 s and M 1.35 s, one removed decision is worth six or seven keystrokes.
**Misuse.** Quoting absolute seconds; applying it to newcomers, reading or problem-solving, none of which it models.
**See.** [Principle of least effort](#principle-of-least-effort) · [../effort.md](../effort.md) sections 2 and 13 · `scripts/effort.mjs`

### Principle of least effort

**In one line.** People take the course of action that looks cheapest to them, and stop at the first result that is good enough.
**Origin.** Zipf 1949, *Human Behavior and the Principle of Least Effort*; the idea goes back to Ferrero 1894.
**Evidence.** B. The frequency distributions Zipf described are solid, and least-effort behaviour is well documented in information seeking; least effort as the cause of those distributions is contested.
**Use it to.** Make the right path the cheapest one: the safe option preselected, search that accepts a rough query, the recommended plan one tap away, so that the lazy choice is also the good one.
**Misuse.** Concluding that people are lazy, or cutting clicks while adding decisions. It is perceived effort that is minimised, and thinking costs more than clicking.
**See.** [Keystroke-level model and GOMS](#keystroke-level-model-and-goms) · [Desire lines](#desire-lines) · [Satisficing](deciding.md#satisficing) · [../effort.md](../effort.md) section 1

### Response-time limits and the Doherty threshold

**In one line.** About 0.1 s feels instantaneous, about 1 s keeps the train of thought, and about 10 s is the limit of held attention.
**Origin.** Miller 1968, "Response time in man-computer conversational transactions" (AFIPS Fall Joint Computer Conference); condensed to three limits by Card, Robertson & Mackinlay 1991 and Nielsen 1993. The "Doherty threshold" points to Doherty & Thadani's IBM report "The economic value of rapid response time" (1982).
**Evidence.** B for the three limits: orders of magnitude from expert judgement and perception research, not sharp thresholds. D for "400 ms": the 1982 report never states it. It reports 180 transactions an hour at a 3.0 s response against 371 at 0.3 s, and argues against a 2 s standard.
**Use it to.** Choose feedback by the expected wait: under 0.1 s nothing extra; up to 1 s a state change on the control; beyond 1 s a progress indicator; beyond 10 s an estimate, a way to cancel and work that continues in the background.
**Misuse.** Treating 400 ms as a constant of perception, or 100 ms as fast enough for everything: a dragged object is seen to lag at about a tenth of that.
**See.** [Latency perception](#latency-perception) · [Visibility of system status](#visibility-of-system-status) · [../feedback.md](../feedback.md) section 9 · [../performance.md](../performance.md)

### Latency perception

**In one line.** People see delay between finger and screen at far lower values than they notice after a button press: around 10 ms while dragging, around 65 ms for a tap.
**Origin.** Ng, Lepinski, Wigdor, Sanders & Dietz 2012, "Designing for low-latency direct-touch input" (UIST); Jota, Ng, Dietz & Wigdor 2013, "How fast is fast enough?" (CHI); Deber, Jota, Forlines & Wigdor 2015, "How much faster is fast enough?" (CHI). For pointers: MacKenzie & Ware 1993.
**Evidence.** B. Small laboratory samples on custom hardware, but consistent. Mean just-noticeable latency was 6 ms for direct dragging (Ng et al.) and 64 ms for a direct tap (Jota et al.); Deber et al. found 11 ms and 55 ms for direct and indirect dragging, 69 ms and 96 ms for direct and indirect tapping.
**Use it to.** Budget by interaction: whatever tracks a finger updates on the next frame, with no easing, debounce or network round trip in the loop; a tap may take a few frames; a trackpad or mouse tolerates more than a touchscreen.
**Misuse.** Applying the 100 ms rule to dragging, scrolling or drawing; smoothing a held object with a spring, which is latency by design. For a mouse, 225 ms of lag raised movement time by 64% (MacKenzie & Ware 1993).
**See.** [Response-time limits and the Doherty threshold](#response-time-limits-and-the-doherty-threshold) · [../gestures.md](../gestures.md) section 3 · [../performance.md](../performance.md)

## 3. Control: knowing what to do and what happened

### Affordance

**In one line.** An affordance is what an object lets a particular person do; it exists whether or not anyone can see it.
**Origin.** Gibson 1977, "The theory of affordances", and 1979, *The Ecological Approach to Visual Perception*; brought into design by Norman 1988 and corrected by him in 1999 ("Affordance, conventions, and design", *interactions* 6). Gaver 1991 separated perceptible, hidden and false affordances.
**Evidence.** C as a design term: a concept, not a finding. Its testable part is the signifier.
**Use it to.** Audit what a surface allows against what it shows: list every gesture a card answers (tap, long-press, swipe, drag) and check that each has a visible sign or a visible alternative.
**Misuse.** "Add more affordance" meaning "make it look pressable", which is a signifier; and false affordances, such as underlined text that is not a link or a raised card that does nothing.
**See.** [Signifier](#signifier) · [../mental-models.md](../mental-models.md) section 3

### Signifier

**In one line.** A signifier is any perceivable cue that says where to act and how.
**Origin.** Norman 2008, "Signifiers, not affordances", *interactions* 15; developed in *Living with Complexity* (2010) and the 2013 edition of *The Design of Everyday Things*.
**Evidence.** B. In one eye-tracking study of 71 people, pages with weak signifiers took 22% longer for the same find-and-click task (NN/g 2017).
**Use it to.** Give every interactive element at least one cue that survives a still screenshot: a verb label, a filled or outlined control shape, a chevron, a grabber, a clipped edge that shows there is more to scroll.
**Misuse.** Hover or a cursor change as the only cue, which touch never sees; spending the accent colour on text that is not interactive, so the cue stops meaning anything.
**See.** [Affordance](#affordance) · [Iconic representation](composing.md#iconic-representation) · [../mental-models.md](../mental-models.md) section 3

### Mapping

**In one line.** Lay controls out like the things they affect, so the relation needs no label.
**Origin.** Norman 1988, *The Psychology of Everyday Things* ("natural mapping"); the stove-burner experiment is Chapanis & Lindenbaum 1959, *Human Factors* 1.
**Evidence.** A. Spatially matched control layouts cut errors and response time in the stove studies and since; which mapping feels natural can still depend on culture and earlier devices, as scroll direction shows.
**Use it to.** Arrange controls as their objects are arranged: alignment buttons in left, centre, right order; a slider that grows the way the value grows; a switch on the same row as the thing it switches.
**Misuse.** Calling a mapping intuitive without testing it; a row of identical switches in a different order from the lights they control.
**See.** [Stimulus–response compatibility](#stimulusresponse-compatibility) · [../mental-models.md](../mental-models.md) section 9 · [../cognition.md](../cognition.md) section 6

### Stimulus–response compatibility

**In one line.** Responses are faster and more accurate when their position and direction correspond to the signal's.
**Origin.** Fitts & Seeger 1953, "S-R compatibility: spatial characteristics of stimulus and response codes", *Journal of Experimental Psychology* 46. The Simon effect (Simon & Rudell 1967) shows it even when position is irrelevant to the task.
**Evidence.** A. One of the most replicated effects in experimental psychology.
**Use it to.** Put the response where the event is: the reply field under the message, Undo inside the toast that reports the action, next on the trailing side and back on the leading side.
**Misuse.** A notification in one corner with its action in the opposite one; confirm and cancel swapped between dialogs, so that position predicts the wrong response.
**See.** [Mapping](#mapping) · [Muscle memory and spatial consistency](#muscle-memory-and-spatial-consistency)

### Constraints and forcing functions

**In one line.** Limit the possible actions so the wrong one cannot be taken, or cannot be taken without a deliberate step.
**Origin.** Norman 1988: physical, semantic, cultural and logical constraints, and three forcing functions (interlock, lock-in, lockout).
**Evidence.** C in interfaces; A in safety engineering, where interlocks are standard practice.
**Use it to.** Replace a validation message with a control that cannot produce the error: a date picker with the past greyed out, a stepper bounded at the stock level, typing a project's name to enable its deletion.
**Misuse.** A disabled button that gives no reason; forcing functions on routine actions, which trains people to defeat them.
**See.** [Error prevention (poka-yoke)](#error-prevention-poka-yoke) · [../mental-models.md](../mental-models.md) section 3 · [../components/forms.md](../components/forms.md)

### Feedback and feedforward

**In one line.** Feedback tells the person what just happened; feedforward tells them what will happen if they act.
**Origin.** Feedback as a design requirement: Norman 1988. Feedforward: Djajadiningrat, Overbeeke & Wensveen 2002 (DIS), and Vermeulen, Luyten, van den Hoven & Coninx 2013, "Crossing the bridge over Norman's gulf of execution" (CHI).
**Evidence.** B. The effect of feedback on performance and learning is among the best documented in psychology; feedforward is younger and argued mostly from cases.
**Use it to.** Show the outcome before commitment: a button that reads "Delete 3 photos", a drop zone that previews the insertion point, a filter previewed on hover, the landing position shown while a sheet is dragged.
**Misuse.** Feedback that arrives late, off screen or in a toast that vanishes; feedforward that is untrue, such as a "Continue" that charges the card.
**See.** [Visibility of system status](#visibility-of-system-status) · [Gulfs of execution and evaluation](#gulfs-of-execution-and-evaluation) · [../feedback.md](../feedback.md)

### Visibility of system status

**In one line.** The system should always show what state it is in and what it is doing, within a reasonable time.
**Origin.** The first of Nielsen's ten heuristics (Nielsen 1994); "provide feedback" in Molich & Nielsen 1990.
**Evidence.** C as a heuristic; the underlying need for feedback is A.
**Use it to.** Make state readable without interaction: which tab, filter and account are active; whether a document is saved, syncing or offline; how far a long job has got.
**Misuse.** Status as noise (a spinner shown for 100 ms, a toast for every autosave), or status that is untrue: "Saved" before the write has succeeded.
**See.** [Nielsen's ten heuristics](building.md#nielsens-ten-heuristics) · [Response-time limits and the Doherty threshold](#response-time-limits-and-the-doherty-threshold) · [../feedback.md](../feedback.md)

### Gulfs of execution and evaluation

**In one line.** Two gaps separate a person from a result: working out how to do what they intend, and working out whether it happened.
**Origin.** Hutchins, Hollan & Norman 1985, "Direct manipulation interfaces", *Human–Computer Interaction* 1; Norman 1986, "Cognitive engineering", in *User Centered System Design*.
**Evidence.** C. A framework, kept in use because it sorts usability problems into two kinds with different repairs.
**Use it to.** Classify each test finding before fixing it: "could not find how" is execution (signifiers, labels, mapping); "did not know it had worked" is evaluation (feedback, visible state).
**Misuse.** Bridging an execution gulf with help text that a clearer control would make unnecessary; treating every problem as one of discoverability.
**See.** [Seven stages of action](#seven-stages-of-action) · [../mental-models.md](../mental-models.md) section 2

### Seven stages of action

**In one line.** Acting divides into a goal, three stages of execution (plan, specify, perform) and three of evaluation (perceive, interpret, compare).
**Origin.** Norman 1986 and 1988; the stage names here are those of the 2013 edition of *The Design of Everyday Things*.
**Evidence.** C. An analytic model, not a measured sequence: real action is often opportunistic and skips stages.
**Use it to.** Name the stage at which a participant stopped in a failed task, then apply the repair for that stage; the table in mental-models.md pairs each stage with what the design owes.
**Misuse.** Treating it as a flow chart every interaction must pass through, or as a reason to add a screen per stage.
**See.** [Gulfs of execution and evaluation](#gulfs-of-execution-and-evaluation) · [../mental-models.md](../mental-models.md) section 2

### Direct manipulation

**In one line.** Keep the objects of interest visible and let people act on them with rapid, incremental, reversible physical actions whose results show at once.
**Origin.** Shneiderman 1982 (*Behaviour & Information Technology* 1) and 1983, "Direct manipulation: a step beyond programming languages", *IEEE Computer* 16. Sutherland's Sketchpad (1963) is the ancestor.
**Evidence.** B. Quick to learn and hard to get wrong for single visible objects; slower than commands for repetition, precision and sets (Hutchins, Hollan & Norman 1985).
**Use it to.** Make the object the control (drag a column edge to resize it, edit a title in place, reorder by dragging) and pair each with a command path for bulk and exact work.
**Misuse.** A drag that lags or cannot be undone; dragging as the only route, which fails keyboard and assistive-technology users (WCAG 2.2, SC 2.5.7).
**See.** [Control–display gain](#controldisplay-gain) · [../mental-models.md](../mental-models.md) section 4 · [../gestures.md](../gestures.md)

## 4. Errors and recovery

### Modes and mode errors

**In one line.** When one action means different things in different states, people will act for the wrong state unless the state is impossible to miss.
**Origin.** Mode errors were named by Norman 1981, "Categorization of action slips", *Psychological Review* 88. The modeless interface was Larry Tesler's cause at Xerox PARC in the 1970s; quasimodes are Raskin 2000, *The Humane Interface*.
**Evidence.** A. Mode errors fell furthest when the mode was held by a continuous physical action, a foot pedal, instead of shown by a visual indicator (Sellen, Kurtenbach & Buxton 1992).
**Use it to.** Prefer a held mode to a latched one (press and hold to record, Shift to constrain a drag); where a latched mode is unavoidable (edit, select), change the whole surface, not a small indicator.
**Misuse.** Declaring every mode bad. A modal dialog for an irreversible decision is a legitimate mode; the fault is an invisible one.
**See.** [Slips and mistakes](#slips-and-mistakes) · [Principle of least astonishment](building.md#principle-of-least-astonishment) · [../components.md](../components.md) section 5

### Slips and mistakes

**In one line.** A slip is the right intention carried out wrongly; a mistake is the wrong intention carried out correctly. They need different remedies.
**Origin.** Norman 1981 for slips; Reason 1990, *Human Error*, which adds lapses and builds on Rasmussen's 1983 levels of skill, rule and knowledge.
**Evidence.** A as a taxonomy in accident research; B in its interface use.
**Use it to.** Sort observed errors before fixing them. Slips (a mistap, the wrong menu item) call for spacing, constraints and undo; mistakes (a misread label, a wrong model) call for clearer wording, previews and structure.
**Misuse.** Answering every error with a confirmation dialog. Confirmations do not stop slips, because the confirming click is as automatic as the slip.
**See.** [Forgiveness and undo](#forgiveness-and-undo) · [Habituation and alert fatigue](attending-remembering.md#habituation-and-alert-fatigue) · [../effort.md](../effort.md) section 12

### Error prevention (poka-yoke)

**In one line.** Design the process so the error cannot occur, or is caught at once where it is made.
**Origin.** Shigeo Shingo at Toyota in the 1960s (*Zero Quality Control: Source Inspection and the Poka-yoke System*, English edition 1986); in interfaces, the fifth of Nielsen's heuristics (1994).
**Evidence.** B. Standard practice in manufacturing quality; in forms, inline validation cut errors and completion time in one test of 22 people (Wroblewski 2009).
**Use it to.** Remove the error's precondition: format card and phone numbers as they are typed, offer a picker for anything with a fixed set of values, disable "Pay" while a request is in flight so it cannot be sent twice.
**Misuse.** Prevention that blocks legitimate input (names with apostrophes, addresses without postcodes); validating on every keystroke before the person has finished typing.
**See.** [Constraints and forcing functions](#constraints-and-forcing-functions) · [Postel's law](#postels-law) · [../components/forms.md](../components/forms.md)

### Forgiveness and undo

**In one line.** Make actions reversible, so that an error costs seconds and people can explore without fear.
**Origin.** Undo appears in research systems of the 1970s and became a standard command on personal computers in the 1980s (reported); "forgiveness" is a principle in Apple's 1987 guidelines. The case for undo over warnings is Raskin 2000 and Aza Raskin 2007.
**Evidence.** C for the maxim, with A-grade support from habituation: a warning seen repeatedly stops being read.
**Use it to.** Replace "Are you sure?" with doing the thing and offering Undo for several seconds; keep deleted items in a trash for a stated period; autosave with version history.
**Misuse.** An undo that expires silently, or that does not cover the actions people most regret (send, pay, publish). Keep a specific confirmation for what truly cannot be reversed.
**See.** [Slips and mistakes](#slips-and-mistakes) · [../cognition.md](../cognition.md) section 8 · [../flows.md](../flows.md) section 7

### Postel's law

**In one line.** Be conservative in what you send and liberal in what you accept.
**Origin.** Jon Postel, RFC 761 (1980); restated in RFC 793 (1981) as the robustness principle.
**Evidence.** C, and contested in its home field: RFC 9413 (Thomson & Schinazi 2023, "Maintaining robust protocols") argues that tolerating malformed input lets errors become entrenched and interoperability decay.
**Use it to.** Accept human input in any reasonable form (spaces in a card number, any phone format, pasted text with stray whitespace), normalise it, and show the normalised value so a wrong reading can be corrected.
**Misuse.** Guessing silently at ambiguous input (03/04 as a date); carrying the leniency into APIs and file formats, where the critique applies in full.
**See.** [Error prevention (poka-yoke)](#error-prevention-poka-yoke) · [../components/forms.md](../components/forms.md) · [../psychology.md](../psychology.md) section 2

## 5. Finding the way

### Wayfinding

**In one line.** People navigate by building a mental image of a place from a few kinds of element, and get lost where the image has no anchors.
**Origin.** Lynch 1960, *The Image of the City*, which introduced the term and five elements: paths, edges, districts, nodes and landmarks. Extended to buildings and signs by Arthur & Passini 1992.
**Evidence.** B. Built on interviews and sketch maps in three American cities and broadly supported by later spatial-cognition research; its transfer to screens is analogy.
**Use it to.** Give a product the same anchors: a few named districts (top-level sections), paths that stay put (persistent navigation), landmarks (a distinct look for home, search and the basket) and edges (a visible change on entering settings or checkout).
**Misuse.** Breadcrumbs added to a structure nobody can picture; sections so alike that every screen answers "where am I?" the same way.
**See.** [Entry point](#entry-point) · [../cognition.md](../cognition.md) section 4 · [../flows.md](../flows.md) section 6 · [../mental-models.md](../mental-models.md) section 7

### Entry point

**In one line.** The first point of contact should have few barriers, a clear view of what is inside and a reason to go further.
**Origin.** Lidwell, Holden & Butler 2003, *Universal Principles of Design*: minimal barriers, points of prospect, progressive lures.
**Evidence.** C. A maxim drawn from retail and architecture, consistent with checkout research in which forced account creation is a leading stated reason for abandonment (Baymard).
**Use it to.** Design the first screen as a threshold: no sign-up wall, consent wall and newsletter prompt stacked in front of the content; a first viewport that shows the range of what is available; one inviting next step.
**Misuse.** A splash screen or tour standing between the person and the product; a landing page that is all lure and no view.
**See.** [Wayfinding](#wayfinding) · [Prospect and refuge](composing.md#prospect-and-refuge) · [../guidance.md](../guidance.md) section 7

### Desire lines

**In one line.** The paths people wear for themselves show where the designed route failed them.
**Origin.** A planning term for the shortcuts trodden across grass; applied to interaction design by Myhill 2004, "Commercial success by looking for desire lines" (APCHI).
**Evidence.** C. An observational heuristic whose strength is that it reads behaviour, not opinion.
**Use it to.** Mine logs for worn paths and pave them: search queries for things that have a menu item, exports made only to re-import, the same three filters applied every session, screenshots sent to support.
**Misuse.** Paving a path that exists only because the proper route is broken (repair the route); paving one that a few heavy users wear at everyone else's cost.
**See.** [Principle of least effort](#principle-of-least-effort) · [Pareto principle](building.md#pareto-principle) · [../flows.md](../flows.md) section 10

## 6. Checks

- [ ] The most frequent action on each screen is the largest target nearest the previous interaction, and no touch target is under 44 pt
- [ ] No hover path closes when the pointer cuts a corner: submenus have a tolerance triangle or a close delay
- [ ] Anything that tracks a finger moves 1:1 on the next frame, with no easing, debounce or network call in the loop
- [ ] Each wait has feedback chosen by its expected length: none under 0.1 s, a state change to 1 s, progress beyond, an estimate and cancel beyond 10 s
- [ ] No rationale in the project cites 400 ms as a perceptual threshold
- [ ] Every interactive element has a signifier visible in a still screenshot, and every gesture a visible alternative
- [ ] Each control sits beside what it affects and is ordered like it
- [ ] Every latched mode changes the surface visibly; held modes are used where the task allows
- [ ] Every destructive action can be undone, or is confirmed with the object and consequence named
- [ ] Inputs accept spaces, case and common formats, and show the normalised value back
- [ ] Frequent controls keep their position, order and shortcut across states and releases
- [ ] Every chord, multi-finger gesture and drag has a single-pointer and a keyboard path
- [ ] Each usability finding is tagged execution or evaluation, slip or mistake, before a fix is proposed
