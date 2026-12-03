# Learning: attention under load, memory and skill

*Twenty-three principles of attention under load, memory, skill and instruction, each with its origin, an evidence grade, the decision it supports in any medium and the way it gets misapplied.*

This volume extends [attending-remembering.md](attending-remembering.md), which holds the core entries on attention, working memory, spacing, testing and forgetting; read that first and come here for divided channels, alarms, memory structure and how people learn a product, a manual or a course. [../guidance.md](../guidance.md) turns the instruction entries into onboarding and help, and [../cognition.md](../cognition.md) holds the working summary. Choice biases are in [deciding.md](deciding.md) and [judging.md](judging.md); motivation is in [wanting.md](wanting.md).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the design rule built on it deserve different marks. Most instruction research uses students and short tests taken minutes after learning; where an effect is known to fade or reverse with expertise, the entry says so.

**Goes further:** [disciplines/learning](../disciplines/learning.md) (learning design in products) · [canon/interaction-cognition](../canon/interaction-cognition.md) (the papers, verified).

## Contents

1. Attention under load
2. Memory: how it is organised and where it fails
3. Skill and its stages
4. Instruction: examples, structure and support
5. Checks

## 1. Attention under load

### Multiple resource theory

**In one line.** Two tasks interfere less when they draw on different resources: different senses (eyes or ears), codes (spatial or verbal) and responses (hands or voice).
**Origin.** Wickens 1984, "Processing resources in attention", in Parasuraman & Davies (eds), *Varieties of Attention*; restated in Wickens 2002, "Multiple resources and performance prediction", *Theoretical Issues in Ergonomics Science* 3.
**Evidence.** B. The modality and code predictions hold in many dual-task studies, but the model does not remove the central bottleneck: a hands-free phone call impaired simulated driving as much as a hand-held one (Strayer & Johnston 2001), because both tasks still need decisions.
**Use it to.** Move a secondary signal to a channel the main task does not use: a sound or vibration for a navigation turn while the eyes are on the road, a spoken prompt while the hands are busy. Keep the information that must be read for the moment the person can look.
**Misuse.** Treating "different channel" as "free": voice assistants in cars and spoken notifications during writing still take the decision bottleneck. Adding channels adds total load.
**See.** [Divided attention and dual-task interference](attending-remembering.md#divided-attention-and-dual-task-interference) · [Signal detection theory](#signal-detection-theory) · [../sensory.md](../sensory.md)

### Proximity compatibility principle

**In one line.** Information that must be mentally combined should be shown close together or fused into one object; information used separately should be kept apart.
**Origin.** Wickens & Carswell 1995, "The proximity compatibility principle: its psychological foundation and relevance to display design", *Human Factors* 37.
**Evidence.** B. Supported across many display experiments reviewed in the original paper; the benefit depends on whether the task really integrates the values, and a fused display slows reading of any single value.
**Use it to.** Put the two numbers a person compares in one row, one chart or one glance (budget beside spend, this month beside last); draw a single shape for a ratio instead of two gauges. Separate values that are read one at a time, such as independent status lights.
**Misuse.** Fusing everything into one clever glyph, so that no single value can be read off; or laying out a dashboard by data source instead of by the question asked.
**See.** [Split-attention effect](#split-attention-effect) · [Proximity](seeing.md#proximity) · [../dataviz.md](../dataviz.md)

### Cocktail-party effect

**In one line.** People can follow one voice among many, yet personally significant words in the ignored stream, above all their own name, sometimes break through.
**Origin.** Cherry 1953, "Some experiments on the recognition of speech, with one and with two ears", *Journal of the Acoustical Society of America* 25; own-name intrusion in Moray 1959, *Quarterly Journal of Experimental Psychology* 11.
**Evidence.** A. Under controlled conditions about a third of listeners heard their name in the ignored channel (Wood & Cowan 1995: 34.6%), and those with lower working-memory capacity heard it more often (65% against 20% across the extreme quartiles, Conway, Cowan & Bunting 2001).
**Use it to.** Spend the person's name, and their own content, only on messages that are really for them: a direct mention, a reply, a call. A name in a broadcast trains people to ignore it.
**Misuse.** Personalising marketing with the person's name to force attention ("Anna, don't miss this"); voice products that respond to near-matches of a wake word.
**See.** [Attentional capture and the orienting response](attending-remembering.md#attentional-capture-and-the-orienting-response) · [Self-reference effect](#self-reference-effect) · [Habituation and alert fatigue](attending-remembering.md#habituation-and-alert-fatigue)

### Attentional narrowing under stress

**In one line.** Strong emotion and threat shrink the range of cues a person uses: central information is kept and peripheral information is lost.
**Origin.** Easterbrook 1959, "The effect of emotion on cue utilization and the organization of behavior", *Psychological Review* 66; weapon focus in eyewitnesses, Loftus, Loftus & Messo 1987, *Law and Human Behavior* 11.
**Evidence.** B. The narrowing is reliable in laboratory and eyewitness studies, with effects that vary in size by task. The popular arousal curve built around it is folklore (see the Yerkes–Dodson entry).
**Use it to.** On any screen met in distress (a declined payment, a lockout, a lost parcel, an outage), put the one next step in the centre, in plain words, and remove secondary links and promotions. Write error copy that works if only the first line is read.
**Misuse.** Adding urgency to "focus" people; or placing the way out of a stressful state (cancel, contact a person, undo) in the periphery where narrowed attention will not find it.
**See.** [Yerkes–Dodson law](attending-remembering.md#yerkesdodson-law) · [Selective attention](attending-remembering.md#selective-attention) · [../writing.md](../writing.md)

### Signal detection theory

**In one line.** Every alert separates two things: how well the detector distinguishes signal from noise, and where its threshold is set; moving the threshold trades misses against false alarms and cannot remove both.
**Origin.** Green & Swets 1966, *Signal Detection Theory and Psychophysics* (Wiley).
**Evidence.** A. A standard measurement framework across psychophysics, medicine and machine classification. For rare events, even an accurate detector produces mostly false alarms (Parasuraman, Hancock & Olofinboba 1997, *Ergonomics* 40), which is the mechanism behind alarm fatigue.
**Use it to.** Set every alert, spam filter, fraud flag and AI confidence cut-off on purpose: estimate the base rate, the cost of a miss and the cost of a false alarm, and choose the threshold from those. State what share of past alerts were real.
**Misuse.** Lowering the threshold "to be safe" until people ignore all alerts; judging a detector by its accuracy alone when the event is rare.
**See.** [Base-rate neglect](judging.md#base-rate-neglect) · [Habituation and alert fatigue](attending-remembering.md#habituation-and-alert-fatigue) · [../feedback.md](../feedback.md)

## 2. Memory: how it is organised and where it fails

### Doorway effect (event boundaries)

**In one line.** Crossing an event boundary, such as walking into another room, can make people forget what they were about to do in the previous one.
**Origin.** Radvansky & Copeland 2006, "Walking through doorways causes forgetting", *Memory & Cognition* 34; event segmentation theory, Zacks et al. 2007, *Psychological Bulletin* 133.
**Evidence.** B. Four experiments in virtual, video and real rooms found no overall doorway effect except under an added memory load (McFadyen et al. 2021); the effect seems to depend on a change of context and on how much is being held.
**Use it to.** Treat every page change, modal, tab switch and app switch as a boundary that can drop intent: carry the item, the search and the half-typed text across it, and on return show what the person was doing.
**Misuse.** Citing the effect to forbid navigation; the stronger lever is keeping context visible, not avoiding pages.
**See.** [Interruption and resumption](attending-remembering.md#interruption-and-resumption) · [Prospective memory](attending-remembering.md#prospective-memory) · [Encoding specificity](attending-remembering.md#encoding-specificity)

### Self-reference effect

**In one line.** Information related to oneself is remembered better than the same information processed in other ways.
**Origin.** Rogers, Kuiper & Kirker 1977, "Self-reference and the encoding of personal information", *Journal of Personality and Social Psychology* 35.
**Evidence.** A. A meta-analysis of 129 studies found the advantage reliable but variable in size (Symons & Johnson 1997, *Psychological Bulletin* 121); most studies used students and personality-trait words.
**Use it to.** Teach with the person's own material: a tour run on their imported data, an example using their account, a privacy notice that says what happens to their photos. Ask "Which of these do you do?" before explaining options.
**Misuse.** Fake personalisation ("Picked for you" on a generic list), which spends the effect and teaches distrust.
**See.** [Cocktail-party effect](#cocktail-party-effect) · [Levels of processing](attending-remembering.md#levels-of-processing) · [../guidance.md](../guidance.md)

### Fan effect

**In one line.** The more facts are attached to one concept, the slower and less accurately any one of them is retrieved.
**Origin.** Anderson 1974, "Retrieval of propositional information from long-term memory", *Cognitive Psychology* 6.
**Evidence.** A in the laboratory, where it is among the best-modelled memory effects. Its application to labels and icons is an inference (C), not a tested interface result.
**Use it to.** Give each label, icon and colour one meaning across the product: a star that means "favourite" should not also mean "rating" and "featured". Split an overloaded term into separate names.
**Misuse.** Reusing one icon for several related actions to "keep it simple".
**See.** [Interference](attending-remembering.md#interference) · [Transfer of training (positive and negative)](#transfer-of-training-positive-and-negative) · [../consistency.md](../consistency.md)

### Knowledge in the world and in the head

**In one line.** Precise behaviour can come from knowledge held in memory or from cues present in the world; the world is slower but needs no learning, memory is faster but must be learned.
**Origin.** Norman 1988, *The Psychology of Everyday Things* (Basic Books), chapter 3.
**Evidence.** C as a framework. B for the behaviour behind it: people rely on imperfect memory rather than look something up when looking costs even a second (Gray & Fu 2004, *Cognitive Science* 28).
**Use it to.** Decide for each task where the knowledge lives: labels, previews and visible menus for occasional tasks; shortcuts and gestures, taught by the visible version, for daily ones. Keep looking-up cheap, because people will guess instead of paying a cost.
**Misuse.** Hiding everything behind gestures for a minimal look, so that every task needs knowledge in the head.
**See.** [Recognition over recall](attending-remembering.md#recognition-over-recall) · [Perpetual intermediates](#perpetual-intermediates) · [../mental-models.md](../mental-models.md)

### Mnemonic devices

**In one line.** Structure added to arbitrary material (a place, an image, a rhyme, a first letter) makes it far easier to remember.
**Origin.** The method of loci of classical rhetoric, described by Yates 1966, *The Art of Memory*; tested by Bower 1970 and many since.
**Evidence.** A for the method of loci at moderate size: a meta-analysis of 13 randomised trials found g = 0.65, with a high risk of bias in most studies (Twomey & Kroneisen 2021, *Quarterly Journal of Experimental Psychology* 74).
**Use it to.** Make commands and codes guessable from their name: Ctrl+B for bold, a shortcut that matches the menu word, a booking reference built from pronounceable chunks, a product name that hints at what it does.
**Misuse.** Clever mnemonics that work in one language only, or shortcuts chosen by what was free instead of by meaning.
**See.** [Chunking](attending-remembering.md#chunking) · [Fan effect](#fan-effect) · [../internationalization.md](../internationalization.md)

### Illusion of explanatory depth

**In one line.** People believe they understand how things work in far more detail than they do, and discover the gap only when asked to explain.
**Origin.** Rozenblit & Keil 2002, "The misunderstood limits of folk science: an illusion of explanatory depth", *Cognitive Science* 26.
**Evidence.** A. Self-rated understanding of devices such as a toilet or a sewing machine drops after writing an explanation; the drop extends to policies (Fernbach et al. 2013, *Psychological Science* 24).
**Use it to.** In research, ask participants to explain how a feature works or what will happen next, instead of asking whether they understand. In the product, show the mechanism at the moment it matters: what syncing will change, who will see the post.
**Misuse.** Taking "I get it" or a high comprehension rating as evidence; or using the illusion to rush consent people believe they understand.
**See.** [Mental models](attending-remembering.md#mental-models) · [Curse of knowledge](deciding.md#curse-of-knowledge) · [../research.md](../research.md)

## 3. Skill and its stages

### Transfer of training (positive and negative)

**In one line.** Skill carries over to a new task in proportion to the elements the tasks share; a familiar action that now does something different is harder than a new one.
**Origin.** Thorndike & Woodworth 1901, "The influence of improvement in one mental function upon the efficiency of other functions", *Psychological Review* 8; Singley & Anderson 1989, *The Transfer of Cognitive Skill* (Harvard University Press).
**Evidence.** A for positive transfer through shared elements. B for negative transfer in interfaces, which is well documented in cases but less often measured directly.
**Use it to.** Keep the same gesture, key or position meaning the same thing across versions and platforms. If an action must change meaning, change its look and location too, so old habit does not fire.
**Misuse.** Moving a button to the place where a destructive action used to be; a redesign that keeps the look and changes the behaviour.
**See.** [Jakob's law](building.md#jakobs-law) · [Muscle memory and spatial consistency](acting.md#muscle-memory-and-spatial-consistency) · [../consistency.md](../consistency.md)

### Dreyfus model of skill acquisition

**In one line.** Skill develops through stages, novice, advanced beginner, competent, proficient and expert, moving from rules without context to recognition of whole situations.
**Origin.** Dreyfus & Dreyfus 1980, "A five-stage model of the mental activities involved in directed skill acquisition", report for the US Air Force Office of Scientific Research, University of California, Berkeley.
**Evidence.** C. Widely used in nursing and professional education, but the stages are descriptive and have little direct empirical test (Peña 2010, *Medical Education Online*).
**Use it to.** Give novices explicit steps and defaults, competent people the reasons and trade-offs, and experts speed and room to break the rules: checklists for the first, explanations for the middle, shortcuts and raw controls for the last.
**Misuse.** Asking people to rate their own stage, or locking features behind a "level".
**See.** [Expertise-reversal effect](#expertise-reversal-effect) · [Power law of practice](attending-remembering.md#power-law-of-practice) · [Dunning–Kruger effect](deciding.md#dunningkruger-effect)

### Perpetual intermediates

**In one line.** Most people using a product are neither beginners nor experts: they learn enough to do their tasks and stay there.
**Origin.** Cooper 1995, *About Face: The Essentials of User Interface Design* (IDG Books).
**Evidence.** C. A practitioner's observation consistent with the paradox of the active user, without a published distribution behind it.
**Use it to.** Design the main path for the intermediate: help that disappears once used, expert shortcuts that never block the main path, and labels written for someone who has used it ten times, not one.
**Misuse.** Designing every screen for the first visit, so that daily users wade through tours and hints; or for power users only.
**See.** [Paradox of the active user](attending-remembering.md#paradox-of-the-active-user) · [Knowledge in the world and in the head](#knowledge-in-the-world-and-in-the-head) · [../disclosure.md](../disclosure.md)

### Desirable difficulties

**In one line.** Some conditions that make learning feel harder and slower (spacing, testing, interleaving, varied practice) produce better long-term retention and transfer.
**Origin.** Bjork 1994, "Memory and metamemory considerations in the training of human beings", in Metcalfe & Shimamura (eds), *Metacognition* (MIT Press).
**Evidence.** A for spacing and testing, B for interleaving, which helps when categories must be told apart; learners judge massed practice more effective even when interleaving teaches them better (Kornell & Bjork 2008, *Psychological Science* 19).
**Use it to.** In anything meant to teach (a language app, a training course, a certification), space reviews, quiz before re-showing, and mix problem types. Measure retention days later, not satisfaction at the end of the session.
**Misuse.** Adding friction to ordinary product tasks and calling it desirable: the term applies to learning, not to doing. Difficulties the learner cannot overcome are not desirable either.
**See.** [Spacing effect](attending-remembering.md#spacing-effect) · [Generation and testing effects](attending-remembering.md#generation-and-testing-effects) · [Processing fluency](composing.md#processing-fluency)

## 4. Instruction: examples, structure and support

### Advance organiser

**In one line.** A short overview of the structure, given before the detail, helps people place and keep new material.
**Origin.** Ausubel 1960, "The use of advance organizers in the learning and retention of meaningful verbal material", *Journal of Educational Psychology* 51.
**Evidence.** B. Meta-analysis finds a small positive effect on learning and retention (Luiten, Ames & Ackerson 1980), larger for unfamiliar material.
**Use it to.** Open a long task with its shape: "Three steps: your details, delivery, payment"; a contents list on a long document; "What you'll set up" before onboarding. Keep it to one screen or a few lines.
**Misuse.** A lengthy introduction that delays the task, or an overview that does not match the steps that follow.
**See.** [Scaffolding and the zone of proximal development](#scaffolding-and-the-zone-of-proximal-development) · [../guidance.md](../guidance.md) · [../flows.md](../flows.md)

### Multimedia learning principles

**In one line.** People learn more from words and pictures than from words alone, provided the design cuts extraneous material, signals structure, keeps related words and pictures together in space and time, splits lessons into segments and narrates animation instead of captioning it.
**Origin.** Mayer 2001, *Multimedia Learning* (Cambridge University Press; second edition 2009).
**Evidence.** B. Coherence was supported in 13 of 14 tests, median d = 0.97 (Mayer 2009, *Multimedia Learning*, second edition); a later count of 23 of 23 tests, median d = 0.86, is attributed to Mayer & Fiorella 2014, *Cambridge Handbook of Multimedia Learning* (not re-read, unverified). Mayer's later tables revise several counts and sizes downwards (redundancy to a narrow claim). Most tests are short laboratory lessons from one research group, measured minutes later.
**Use it to.** In product films, tutorials and explainers: cut background music and decorative footage, highlight what the narration names, put the label on the part, and let people advance at their own pace.
**Misuse.** Applying the redundancy principle to remove captions, which deaf and hard-of-hearing people need and many others use: captions stay available, as an option.
**See.** [Split-attention effect](#split-attention-effect) · [Picture superiority effect](attending-remembering.md#picture-superiority-effect) · [../video.md](../video.md)

### Split-attention effect

**In one line.** When people must combine two separated sources (a legend and a chart, a help panel and a form), the searching and holding costs working memory and learning suffers.
**Origin.** Chandler & Sweller 1991, "Cognitive load theory and the format of instruction", *Cognition and Instruction* 8.
**Evidence.** A. A meta-analysis of 50 studies found substantial gains from integrating the sources, largest for complex material (Ginns 2006, *Learning and Instruction* 16); a later one of 58 comparisons found g = 0.63 for spatial integration (Schroeder & Cenkci 2018, *Educational Psychology Review* 30).
**Use it to.** Put the explanation where the eyes already are: direct labels on chart lines, the hint under the field, the step's instruction beside the control it names, the caption on the image.
**Misuse.** Integrating material that is self-explanatory, which adds clutter; for experts, the integrated text is redundant.
**See.** [Cognitive load](attending-remembering.md#cognitive-load) · [Proximity compatibility principle](#proximity-compatibility-principle) · [../dataviz.md](../dataviz.md)

### Expertise-reversal effect

**In one line.** Instructional support that helps novices becomes redundant for experts and can make them perform worse.
**Origin.** Kalyuga, Ayres, Chandler & Sweller 2003, "The expertise reversal effect", *Educational Psychologist* 38.
**Evidence.** B. Replicated across worked examples, integrated text and guidance in many small studies, mostly in schools and with short tasks.
**Use it to.** Fade help with use: tours that can be skipped and do not return, hints that stop after the action is done twice, verbose labels that collapse to icons only when the person chooses. Let experts turn guidance off globally.
**Misuse.** One fixed level of help for everyone, or help that reappears after every update.
**See.** [Worked-example effect](#worked-example-effect) · [Perpetual intermediates](#perpetual-intermediates) · [../guidance.md](../guidance.md)

### Worked-example effect

**In one line.** Novices learn a procedure faster by studying solved examples than by solving the same problems unaided.
**Origin.** Sweller & Cooper 1985, "The use of worked examples as a substitute for problem solving in learning algebra", *Cognition and Instruction* 2.
**Evidence.** A for novices, replicated widely in mathematics, science and programming; it reverses as expertise grows (see the expertise-reversal entry).
**Use it to.** Replace blank starts with examples: a template filled with sample content, a finished example project, three example prompts beside an AI input, a sample report people can take apart.
**Misuse.** Examples that are too polished to imitate, or sample data that cannot be deleted in one step.
**See.** [Expertise-reversal effect](#expertise-reversal-effect) · [Desirable difficulties](#desirable-difficulties) · [../guidance.md](../guidance.md)

### Scaffolding and the zone of proximal development

**In one line.** People can do with support what they cannot yet do alone; support pitched just beyond current skill, and withdrawn as skill grows, is how they get there.
**Origin.** Wood, Bruner & Ross 1976, "The role of tutoring in problem solving", *Journal of Child Psychology and Psychiatry* 17; Vygotsky 1978, *Mind in Society* (Harvard University Press).
**Evidence.** B for scaffolding in tutoring, with a review finding positive but hard-to-compare effects (van de Pol, Volman & Beishuizen 2010); C for the zone of proximal development, a concept rather than a measure.
**Use it to.** Give support that responds to what the person does: a suggestion after a failed attempt, not before; a partial answer that leaves the last step to them; help that thins out as they succeed.
**Misuse.** "Scaffolding" that never comes down, so the product depends on wizards forever, or support given before the person has tried.
**See.** [Expertise-reversal effect](#expertise-reversal-effect) · [Shaping (successive approximation)](judging.md#shaping-successive-approximation) · [../guidance.md](../guidance.md)

### Minimalist instruction

**In one line.** Let people act at once on real tasks, cut the reading, and support recognising and recovering from errors, because learners skip instructions anyway.
**Origin.** Carroll 1990, *The Nurnberg Funnel* (MIT Press); Carroll, Smith-Kerker, Ford & Mazur-Rimetz 1987, "The minimal manual", *Human–Computer Interaction* 3.
**Evidence.** B. In two experiments the minimal manual led to faster learning than a comparable commercial manual, and a Dutch replication found the same direction (Lazonder & van der Meij 1993); samples were small and the tasks were office software.
**Use it to.** Write help as short task cards titled by goal ("Share a folder"), start with the action, put recovery beside each step ("If you see X, do Y"), and let people try in the product while reading.
**Misuse.** Taking "minimal" as "no help": the method adds error recovery even as it cuts explanation.
**See.** [Paradox of the active user](attending-remembering.md#paradox-of-the-active-user) · [Worked-example effect](#worked-example-effect) · [../writing.md](../writing.md)

## 5. Checks

- [ ] Secondary alerts in an eyes-busy or hands-busy context use another channel (sound, vibration), and the information that must be read waits for a pause
- [ ] Values a person compares sit in one row, one chart or one glance; legends are replaced by direct labels
- [ ] The person's name and personal content appear only in messages meant for that person
- [ ] Error, outage and payment-failure screens show one central next step in their first line
- [ ] Every alert threshold is set from a stated base rate and the cost of a miss and of a false alarm
- [ ] Monitoring screens show trend and target beside each raw value
- [ ] Page changes, modals and app switches preserve the item, search and draft text the person was working on
- [ ] Each icon, label and colour has one meaning across the product
- [ ] Usability tests ask participants to explain what will happen, not whether they understood
- [ ] A changed behaviour also changes look or position; no new action occupies the old place of a destructive one
- [ ] Tours and hints fade with use, do not return after dismissal and can be turned off globally
- [ ] Empty states offer an example, template or sample data that can be removed in one step
- [ ] Help is written as short goal-titled tasks with recovery steps, and long tasks open with their structure
- [ ] Teaching products measure retention days later, not only satisfaction at the end of a session
