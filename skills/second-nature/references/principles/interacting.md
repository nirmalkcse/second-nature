# Interacting: input, instruments, tools for thought and notations

*Twenty-six principles of interaction theory, each with its origin, an evidence grade, the decision it supports when you design an input, a tool or an editor, and the way it gets misapplied.*

This volume extends [acting.md](acting.md), which already holds Norman's vocabulary (gulfs, seven stages, affordance, signifier, mapping), direct manipulation, modes and mode errors, Fitts and the keystroke-level model; read that first and come here for the theory around it. Working with automation, alarms, bodies in space, sound and motion are in [operating.md](operating.md); the conceptual model and system image are in [../mental-models.md](../mental-models.md); the effort constants are in [../effort.md](../effort.md). The task–artefact cycle and design rationale (QOC) belong with design method and are not covered here.

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim or framework from practice · **D** folklore or disproved. Most entries here are frameworks, graded C: their value is the decision they force, not a measured effect size.

**Goes further:** [designing](designing.md) (task-artefact cycle and design rationale) · [canon/interaction-cognition](../canon/interaction-cognition.md) (the papers, verified).

## Contents

1. Input: states, phrases and the eye
2. Instruments and styles beyond the desktop
3. Thinking with the world
4. Judging tools and notations: cognitive dimensions
5. What usable means
6. Checks

## 1. Input: states, phrases and the eye

### Three-state model of graphical input

**In one line.** Pointing input moves between three states, out of range, tracking and dragging, and a device that lacks a state cannot carry a design that needs it.
**Origin.** Buxton 1990, "A three-state model of graphical input", INTERACT '90, pp. 449–456.
**Evidence.** B. A descriptive model, not an experiment, but it predicts where designs break: a mouse has tracking and dragging but no out-of-range state; a touch screen goes from out of range straight to contact, with no tracking state; a stylus over a tablet has all three.
**Use it to.** List the states each feature needs and check every input has them. Hover previews, tooltips and hover-revealed controls need tracking, which touch never has, so each needs a tap, long-press or focus path; a pen hovering above the glass may preview but never commit.
**Misuse.** Treating touch-down as a click with a hover in front of it; putting the only route to an action behind hover. Content shown on hover or focus must also be dismissible and persistent (WCAG 2.2, SC 1.4.13).
**See.** [Chunking and phrasing](#chunking-and-phrasing) · [Fat-finger problem and occlusion](acting.md#fat-finger-problem-and-occlusion) · [../gestures.md](../gestures.md) · [../platforms/emerging.md](../platforms/emerging.md)

### Chunking and phrasing

**In one line.** A compound command feels like one act when a continuous muscular tension, a held button or key, binds its parts from start to finish.
**Origin.** Buxton 1986, "Chunking and phrasing and the design of human-computer dialogues", IFIP World Computer Congress.
**Evidence.** C. An argument from cases (pop-up menus, drag and drop), later supported by the quasimode work: a mode held by continuous physical action produced fewer mode errors than a latched one (Sellen, Kurtenbach & Buxton 1992).
**Use it to.** Make one tension equal one command: press, drag and release to move; hold a key to show the shortcut overlay and release to dismiss; press, slide to a menu item and lift to choose, so one gesture both opens and selects.
**Misuse.** Phrases too long to hold (a drag across a scrolling page with nowhere to stop); a tension released by accident that commits instead of cancelling.
**See.** [Modes and mode errors](acting.md#modes-and-mode-errors) · [Three-state model of graphical input](#three-state-model-of-graphical-input) · [../gestures.md](../gestures.md)

### Midas touch problem

**In one line.** When looking or speaking is also the command, everything the person attends to gets activated, so targeting needs a separate commit.
**Origin.** Jacob 1990, "What you look at is what you get: eye movement-based interaction techniques", CHI '90.
**Evidence.** B. Documented throughout gaze-interaction research. No single dwell time works: thresholds in later studies run from under 200 ms for practised selection to about 1 s to prevent false selections, and every value trades speed against error.
**Use it to.** Pair gaze or voice targeting with a deliberate commit: look and pinch, look and press, a wake word before a spoken command. Where dwell is the only option, show it filling and let the person set its length.
**Misuse.** Acting on gaze alone; treating speech that mentions a command as the command; a fixed short dwell that excludes people with tremor or slow reading.
**See.** [Heisenberg effect of spatial input](#heisenberg-effect-of-spatial-input) · [../platforms/emerging.md](../platforms/emerging.md) section 2 · [../accessibility.md](../accessibility.md)

### Heisenberg effect of spatial input

**In one line.** On tracked input, the act of confirming a selection, a button press or a pinch, moves the pointer off the target being confirmed.
**Origin.** Bowman, Wingrave, Campbell & Ly 2001, "Using Pinch Gloves for both natural and abstract interaction techniques in virtual environments", Virginia Tech technical report TR-01-23.
**Evidence.** B. Named from observation in virtual environments and common to mid-air and handheld-ray selection; the authors' remedy was to let one hand hold the position while the other signals.
**Use it to.** Commit on the position held a moment before the confirm gesture, not the position at the end of it; enlarge or snap targets for mid-air input; give the confirm to a different hand or channel from the aim.
**Misuse.** Small, dense targets in headsets; reading the jolt of a pinch as part of the aim.
**See.** [Midas touch problem](#midas-touch-problem) · [Guiard's kinematic chain](acting.md#guiards-kinematic-chain) · [../platforms/emerging.md](../platforms/emerging.md) section 2

### Model Human Processor

**In one line.** An engineering model of a person as three processors, perceptual, cognitive and motor, with typical cycle times for estimating how long simple acts take.
**Origin.** Card, Moran & Newell 1983, *The Psychology of Human-Computer Interaction*; parameters restated in their 1986 chapter in the *Handbook of Perception and Human Performance*. The keystroke-level model and GOMS are built on it.
**Evidence.** B. Cycle times of about 100 ms perceptual (range 50–200), 70 ms cognitive (25–170) and 70 ms motor (30–100): wide ranges that summarise older laboratory work, good for comparing designs and not for predicting one person.
**Use it to.** Sanity-check timing claims. A perceive, decide and act cycle costs a few hundred milliseconds at least, so a flow that needs one decision per item cannot run faster than that per item, whatever the frame rate.
**Misuse.** Treating the parameters as constants of a person; applying the model to newcomers, reading or creative work, none of which it describes.
**See.** [Keystroke-level model and GOMS](acting.md#keystroke-level-model-and-goms) · [Response-time limits and the Doherty threshold](acting.md#response-time-limits-and-the-doherty-threshold) · [../effort.md](../effort.md) section 2

## 2. Instruments and styles beyond the desktop

### Instrumental interaction

**In one line.** People act on objects through instruments (handles, scrollbars, dialogs), and three measures say how direct an instrument is.
**Origin.** Beaudouin-Lafon 2000, "Instrumental interaction: an interaction model for designing post-WIMP user interfaces", CHI 2000, pp. 446–453.
**Evidence.** C. An analytic model with well-defined measures; its claims rest on older findings such as integral tasks (Jacob et al. 1994), not on its own experiments.
**Use it to.** Score competing controls. Indirection: the spatial offset from the object and the temporal offset (live, or only on OK). Integration: degrees of freedom the instrument uses over those the device gives (a scrollbar on a mouse is 1/2, a 2D panner 1). Compatibility: whether the object moves as the hand moves (dragging a tab on a ruler beats typing a margin). Give frequent edits a handle on the object.
**Misuse.** Reading low indirection as always better. The paper itself notes that distance can help, as a light switch by the door does, and a numeric field wins for exact values.
**See.** [Direct manipulation](acting.md#direct-manipulation) · [Stimulus–response compatibility](acting.md#stimulusresponse-compatibility) · [../mental-models.md](../mental-models.md) section 4

### Reality-based interaction

**In one line.** Newer interfaces borrow four kinds of everyday knowledge, naïve physics, body awareness, environment awareness and social awareness, and should give up realism only to buy something.
**Origin.** Jacob, Girouard, Hirshfield, Horn, Shaer, Solovey & Zigelbaum 2008, "Reality-based interaction: a framework for post-WIMP interfaces", CHI 2008.
**Evidence.** C. A framework for comparing interaction styles; the authors note the themes may not be universal across cultures.
**Use it to.** Keep the physical behaviour people predict (inertia on a flick, objects that stay where put, a pinch that zooms about the fingers) and break it only for a named gain: search that jumps instead of scrolling, a duplicate no physical object allows.
**Misuse.** Realism as decoration, such as page-curl animations that slow reading; physics that is almost right, which feels more wrong than none.
**See.** [Tangible bits](#tangible-bits) · [Mimicry and skeuomorphism](composing.md#mimicry-and-skeuomorphism) · [../mental-models.md](../mental-models.md) section 5 · [../motion.md](../motion.md)

### Tangible bits

**In one line.** Physical objects can be handles on digital information, and ambient media (light, sound, airflow) can carry it at the edge of attention.
**Origin.** Ishii & Ullmer 1997, "Tangible bits", CHI '97, pp. 234–241: interactive surfaces, graspable objects coupled to data, and ambient media.
**Evidence.** C as a design programme; individual tangible systems have measured benefits that vary by task.
**Use it to.** Decide which physical controls earn their place: a crown, dial or slider for continuous values adjusted without looking. Decide which signals can be ambient: a light that warms as a long job completes.
**Misuse.** A physical object that adds a step to a screen task; ambient signals for urgent information, which the periphery misses.
**See.** [Calm technology](operating.md#calm-technology) · [Embodied interaction](#embodied-interaction) · [../platforms/emerging.md](../platforms/emerging.md) section 7

### Embodied interaction

**In one line.** Meaning comes from action in a physical and social setting, so people make sense of a system through use and adapt it to their own practice.
**Origin.** Dourish 2001, *Where the Action Is: The Foundations of Embodied Interaction* (MIT Press), joining tangible and social computing.
**Evidence.** C. A theoretical position drawn from phenomenology, not a measured effect.
**Use it to.** Leave room for appropriation: let people name, arrange, tag and repurpose things; expose state in words that can be spoken across a room ("it says pending"); study the setting of use before drawing the screen.
**Misuse.** Using the word for any gesture or sensor; a context-aware feature that acts without letting people see or shape what it sensed.
**See.** [Situated action](#situated-action) · [Proxemic interaction](#proxemic-interaction) · [../research.md](../research.md)

### Proxemic interaction

**In one line.** Devices can respond to how people and objects stand in relation to them: distance, orientation, movement, identity and location.
**Origin.** Ballendat, Marquardt & Greenberg 2010, "Proxemic interaction: designing for a proximity and orientation-aware environment", ITS 2010; the five dimensions in Greenberg et al. 2011, *interactions* 18(1). Built on Hall's proxemics.
**Evidence.** C. Shown in prototypes, such as a media player that reveals more as a person approaches and faces it; not tested in the field at scale.
**Use it to.** Step a public or shared display through zones: ambient from afar, a summary as someone approaches and faces it, controls within reach. Hand content between devices when one is pointed at another.
**Misuse.** Reacting to everyone who walks past; identity-aware displays that show personal data to whoever stands behind the owner.
**See.** [Proxemics](operating.md#proxemics) · [../platforms/emerging.md](../platforms/emerging.md) section 6

## 3. Thinking with the world

### Epistemic versus pragmatic action

**In one line.** People act to think as well as to progress: some actions only make the next decision easier, and they increase with skill.
**Origin.** Kirsh & Maglio 1994, "On distinguishing epistemic from pragmatic action", *Cognitive Science* 18, 513–549; Maglio & Kirsh 1996 on the growth with skill.
**Evidence.** B. In Tetris, rotating a piece on screen is much faster than rotating it mentally (the paper's figures of about 100 ms against 800 to 1,200 ms were not re-checked this session, unverified), so players rotate pieces to see where they fit; one game, small samples.
**Use it to.** Make trying cheap: instant preview of a rotation, filter or layout, free rearrangement, and undo for every exploratory move, so people can think with the screen instead of in their heads.
**Misuse.** Counting exploratory actions as waste in an efficiency audit and removing them; charging for them with a reload or a confirm.
**See.** [Progressive evaluation](#progressive-evaluation) · [Intelligent use of space](#intelligent-use-of-space) · [Forgiveness and undo](acting.md#forgiveness-and-undo)

### Intelligent use of space

**In one line.** People arrange things in space to simplify choice, perception and internal computation: piles, orders and groupings are thinking done outside the head.
**Origin.** Kirsh 1995, "The intelligent use of space", *Artificial Intelligence* 73.
**Evidence.** B. Observation of everyday work (cooking, packing, assembly) organised into a taxonomy, not controlled experiments.
**Use it to.** Let people place things where they want and keep them there: free canvas boards, a manual sort order kept across sessions, window and panel positions restored, a staging area beside a list.
**Misuse.** Automatic re-sorting and "smart" layouts that undo a person's arrangement; a canvas that forgets positions.
**See.** [Spatial memory](attending-remembering.md#spatial-memory) · [Secondary notation](#secondary-notation) · [Muscle memory and spatial consistency](acting.md#muscle-memory-and-spatial-consistency)

### Representational effect

**In one line.** The same problem is easy or hard depending on how much of its structure the representation in front of the person carries, and how much must be held in mind.
**Origin.** Zhang & Norman 1994, "Representations in distributed cognitive tasks", *Cognitive Science* 18(1), 87–122, using isomorphs of the Tower of Hanoi; Larkin & Simon 1987, "Why a diagram is (sometimes) worth ten thousand words", *Cognitive Science* 11.
**Evidence.** A for the effect: formally identical problems differ widely in difficulty with how many rules are built into the external objects.
**Use it to.** Put rules into the representation: a slot that only accepts valid items, a calendar that cannot double-book, a chart in which the comparison is a length. Move from text to table to diagram as the task shifts from reading to comparing to seeing structure.
**Misuse.** Drawing everything because pictures are "worth a thousand words"; diagrams that look structured but encode nothing a list would not.
**See.** [Distributed cognition](#distributed-cognition) · [Constraints and forcing functions](acting.md#constraints-and-forcing-functions) · [../dataviz.md](../dataviz.md)

### Distributed cognition

**In one line.** Thinking is spread across people, tools and representations, so the unit to design is the system of artefacts and handoffs, not one screen.
**Origin.** Hutchins 1995, *Cognition in the Wild* (MIT Press), a study of navigation on a ship; and "How a cockpit remembers its speeds", *Cognitive Science* 19 (1995).
**Evidence.** C. A framework built on ethnography, widely used in safety-critical design.
**Use it to.** Map where each piece of information lives during a task (memory, a note, a shared screen, a message) and design the handoffs: status visible to everyone in the room, checklists that carry state between shifts, comments attached to the object they concern.
**Misuse.** Analysing one person at one screen when the work is a team's; removing an "unnecessary" printout or whiteboard that was carrying memory.
**See.** [Representational effect](#representational-effect) · [Situation awareness](operating.md#situation-awareness) · [Chesterton's fence](building.md#chestertons-fence)

### Situated action

**In one line.** Plans are resources for action, not scripts: people improvise against the situation, and a system that follows a fixed plan fails when the situation departs from it.
**Origin.** Suchman 1987, *Plans and Situated Actions* (Cambridge University Press), from a study of an expert help system on a photocopier; second edition 2007.
**Evidence.** C. Ethnographic critique, still shaping how agents and wizards are designed.
**Use it to.** Let people leave and re-enter a flow at any step, skip steps that do not apply, and see the plan the system is following. An agent re-checks the situation before each step and stops to ask when it no longer matches.
**Misuse.** A wizard with no way back or round; an agent that completes its plan against a world that has changed.
**See.** [Embodied interaction](#embodied-interaction) · [Ironies of automation](operating.md#ironies-of-automation) · [../ai-interfaces.md](../ai-interfaces.md) section 8 · [../flows.md](../flows.md)

### Activity theory

**In one line.** Work is layered: activities serve motives, actions serve goals, and operations run on conditions; practice turns actions into operations, and a breakdown turns them back.
**Origin.** Leontiev 1978, *Activity, Consciousness, and Personality*; for interaction design, Kuutti 1996 in Nardi (ed.), *Context and Consciousness*, and Kaptelinin & Nardi 2006, *Acting with Technology* (MIT Press).
**Evidence.** C. An analytic framework.
**Use it to.** Research and design at the right level: interview for the motive (why the report exists), test the actions (making it), and make the operations (formatting, saving, syncing) automatic and invisible.
**Misuse.** Polishing operations for a goal nobody holds; adopting the vocabulary in a report without changing a decision.
**See.** [Ready-to-hand and breakdown](#ready-to-hand-and-breakdown) · [Power law of practice](attending-remembering.md#power-law-of-practice)

### Ready-to-hand and breakdown

**In one line.** A tool in fluent use disappears from attention and becomes an object again only when it breaks, so breakdowns are where a product is actually seen.
**Origin.** Heidegger 1927, *Being and Time* (ready-to-hand and present-at-hand); brought to computing by Winograd & Flores 1986, *Understanding Computers and Cognition*.
**Evidence.** C. A philosophical account, consistent with research on automatic skill.
**Use it to.** Design breakdowns as carefully as the flow: an error that names the fix, a sync conflict that shows both versions, an offline state that says what still works. In research sessions, log every breakdown: each is a moment the tool became visible.
**Misuse.** Making the tool conspicuous during fluent use (celebrations, tips mid-task), which manufactures small breakdowns.
**See.** [Activity theory](#activity-theory) · [Slips and mistakes](acting.md#slips-and-mistakes) · [../feedback.md](../feedback.md)

## 4. Judging tools and notations: cognitive dimensions

### Cognitive dimensions of notations

**In one line.** About a dozen named properties for judging any editor or notation, each traded against the others: there is no perfect score.
**Origin.** Green 1989, "Cognitive dimensions of notations", *People and Computers V*, 443–460; Green & Petre 1996, *Journal of Visual Languages and Computing* 7(2), 131–174.
**Evidence.** C. A discussion vocabulary used widely to evaluate programming and design tools; no aggregate score is valid. The 1996 paper lists thirteen, with visibility and juxtaposability as one; later lists split them into fourteen, so cite the dimensions by name, not by count.
**Use it to.** Review a builder, node editor, spreadsheet, query tool or design tool against the list: abstraction gradient, closeness of mapping, consistency, diffuseness, error-proneness, hard mental operations, hidden dependencies, juxtaposability, premature commitment, progressive evaluation, role-expressiveness, secondary notation, viscosity, visibility. Weigh each against the main activity: exploration and modification suffer most from viscosity, one-off transcription least.
**Misuse.** Maximising every dimension at once; fixing one (abstraction to cut viscosity) without counting the cost on another (a steeper abstraction gradient for newcomers).
**See.** [Viscosity](#viscosity) · [Premature commitment](#premature-commitment) · [Hidden dependencies](#hidden-dependencies) · [Flexibility–usability trade-off](building.md#flexibilityusability-trade-off) · [../critique.md](../critique.md)

### Viscosity

**In one line.** Resistance to change: how many actions one conceptual edit takes.
**Origin.** Green 1989; Green & Petre 1996 separate repetition viscosity (the same edit made many times) from knock-on viscosity (one edit forcing others).
**Evidence.** C. A defined dimension, assessed by counting, not a measured effect.
**Use it to.** Count the actions needed to make one change across a whole artefact (rename a colour used in 40 places, move a section, change a heading style) and supply the mechanism that makes it one: styles, tokens, components, find-and-replace, multi-select editing.
**Misuse.** Removing viscosity by hiding dependencies: a global style changed with no view of what it touches.
**See.** [Hidden dependencies](#hidden-dependencies) · [Cognitive dimensions of notations](#cognitive-dimensions-of-notations) · [../systems.md](../systems.md)

### Premature commitment

**In one line.** Forcing a decision before the information needed to make it exists.
**Origin.** Green 1989.
**Evidence.** C. A defined dimension, found by walking through the order in which a tool demands decisions.
**Use it to.** Let people start with content and choose structure later: write before choosing a template, draw before naming the file, add items before categories. Make early choices (plan, template, name) cheap to change.
**Misuse.** Setup screens that demand a workspace name, role and layout before anything has been seen; irreversible choices in onboarding.
**See.** [Progressive evaluation](#progressive-evaluation) · [Situated action](#situated-action) · [../guidance.md](../guidance.md)

### Hidden dependencies

**In one line.** Links between parts that cannot be seen, so a change has effects nobody could check in advance.
**Origin.** Green 1989.
**Evidence.** C. A defined dimension; the familiar cases are spreadsheet formulas, automations and design-token references.
**Use it to.** Show what will be affected before a change commits ("Used in 12 screens" on a component, the cells that reference this one, the automations a field triggers), and show the links in both directions.
**Misuse.** A dependency list so long that nobody reads it; the same warning on every change, instead of only on changes with downstream effects.
**See.** [Viscosity](#viscosity) · [Feedback and feedforward](acting.md#feedback-and-feedforward) · [../figma.md](../figma.md)

### Secondary notation

**In one line.** Meaning carried outside the formal syntax, by layout, colour, grouping and annotation, which people rely on to understand their own work.
**Origin.** Green & Petre 1996 ("secondary notation and escape from formalism").
**Evidence.** C. A defined dimension; its value shows wherever people are prevented from arranging their own material.
**Use it to.** Let people arrange freely and keep the arrangement: free positioning on canvases, blank lines and comments in code, colours and sticky notes that do not change behaviour, groupings that survive sorting and saving.
**Misuse.** Auto-layout that discards hand placement; a formatter that strips the blank lines people used as paragraphs.
**See.** [Intelligent use of space](#intelligent-use-of-space) · [Cognitive dimensions of notations](#cognitive-dimensions-of-notations)

### Progressive evaluation

**In one line.** People need to check partial work before it is finished.
**Origin.** Green & Petre 1996.
**Evidence.** C as a dimension, resting on the well-documented value of prompt feedback.
**Use it to.** Show results as the work is built: live preview, partial runs, a draft state that renders, validation per section instead of only at submit.
**Misuse.** A preview that differs from the final output; a long form validated only at the end.
**See.** [Epistemic versus pragmatic action](#epistemic-versus-pragmatic-action) · [Feedback and feedforward](acting.md#feedback-and-feedforward)

## 5. What usable means

### Nielsen's five quality components

**In one line.** Usability is five attributes, learnability, efficiency, memorability, errors and satisfaction, whose weights depend on the product.
**Origin.** Nielsen 1993, *Usability Engineering* (Academic Press); restated in NN/g "Usability 101". Utility (whether it does what is needed) is a separate question.
**Evidence.** C as a definition. Each attribute is measurable: time to first success, expert time on task, time after a gap away, error rate, a validated questionnaire.
**Use it to.** Decide which attribute the product lives on before setting targets: a tax form used once a year needs learnability, a trading screen used all day needs efficiency, a rarely used admin tool needs memorability. Set one metric per attribute that matters.
**Misuse.** Reporting satisfaction alone; treating a usable product as a useful one.
**See.** [Nielsen's ten heuristics](building.md#nielsens-ten-heuristics) · [Performance versus preference](building.md#performance-versus-preference) · [../research.md](../research.md)

### Gerhardt-Powals' cognitive engineering principles

**In one line.** Ten principles for reducing the mental work a display leaves to the person, among them automating unwanted workload, reducing uncertainty, fusing data and limiting data-driven tasks.
**Origin.** Gerhardt-Powals 1996, "Cognitive engineering principles for enhancing human-computer performance", *International Journal of Human-Computer Interaction* 8(2); the first three draw on situation-awareness research.
**Evidence.** B. In an anti-submarine warfare task, the interface built on the principles beat two others on every measure, and performance tracked how fully the principles were applied; one domain, one study.
**Use it to.** Review operational screens (dashboards, consoles, monitoring) for arithmetic and cross-referencing left to the person: compute the difference, fuse three readings into one status, show only what this moment needs.
**Misuse.** Fusing data so far that the raw values are gone when something unexpected needs them.
**See.** [Ecological interface design](operating.md#ecological-interface-design) · [Cognitive load](attending-remembering.md#cognitive-load) · [../critique.md](../critique.md)

### Raskin's monotony principle

**In one line.** One way to do each thing builds habit faster than several, because choosing between methods takes attention from the task.
**Origin.** Raskin 2000, *The Humane Interface* (Addison-Wesley), chapter 3, "Meanings, modes, monotony, and myths".
**Evidence.** C. Argued from habit formation; no direct test of monotony against choice is known to this library.
**Use it to.** For frequent atomic actions, choose one route and make it excellent. Where a second route must exist (a keyboard path for access, a shortcut for experts), make it the same command with the same name and the same outcome.
**Misuse.** Removing the alternative paths people with different abilities need; one route forced on a task whose real complexity calls for several.
**See.** [Muscle memory and spatial consistency](acting.md#muscle-memory-and-spatial-consistency) · [Flexibility–usability trade-off](building.md#flexibilityusability-trade-off) · [Modes and mode errors](acting.md#modes-and-mode-errors)

## 6. Checks

- [ ] Every hover-revealed control, tooltip or preview has a tap, long-press or focus path
- [ ] Gaze and voice targeting never commit without a separate confirm, and any dwell time is visible and adjustable
- [ ] Mid-air selections commit on the position held before the confirm gesture, and mid-air targets are enlarged or snap
- [ ] Frequent edits have a handle on the object; exact values have a field; both edit the same property
- [ ] Exploratory actions (preview, rotate, rearrange, filter) are instant and undoable, and none costs a reload or a confirm
- [ ] Manual order, position and grouping persist across sessions and are never re-sorted without the person asking
- [ ] One conceptual change (rename, recolour, restyle) takes one action across the artefact, and its reach is shown before it commits
- [ ] No setup step demands a choice that could be made after content exists, and early choices can be changed later
- [ ] Partial work can be previewed or run before it is complete, and the preview matches the final output
- [ ] Each error, conflict and offline state names its fix and what still works
- [ ] The product's primary usability attribute is named and has a metric
- [ ] Wizards and agents can be left and re-entered at any step, and show the plan they are following
