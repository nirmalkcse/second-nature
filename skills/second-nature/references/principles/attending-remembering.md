# Attending and remembering: attention, memory and mental state

*Thirty-six principles of attention, memory and mental state, each with its origin, an evidence grade, the interface decision it supports and the way it gets misapplied.*

This is the attention and memory volume of the principles encyclopedia. [seeing.md](seeing.md) covers what the eye delivers before attention selects from it; [../cognition.md](../cognition.md) and [../psychology.md](../psychology.md) hold the working summaries that these entries deepen, and [../flows.md](../flows.md) applies them to multi-step tasks. Choice and judgement biases, motivation, motor laws, aesthetics and engineering maxims are not covered here: see [deciding.md](deciding.md), [wanting.md](wanting.md), [acting.md](acting.md), [composing.md](composing.md) and [building.md](building.md).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the popular claim built on it deserve different marks.

**Goes further:** [learning](learning.md) (learning and memory) · [operating](operating.md) (alarm fatigue).

## Contents

1. Attention: what gets through
2. Working memory and the cost of holding
3. Long-term memory: what stays
4. Skill, models and state of mind
5. Checks

## 1. Attention: what gets through

### Selective attention

**In one line.** People process a small part of what reaches their senses, chosen by their current goal; the rest is filtered early and mostly lost.
**Origin.** Cherry 1953 (the cocktail-party problem), *Journal of the Acoustical Society of America* 25; Broadbent 1958, *Perception and Communication*.
**Evidence.** A. The filter leaks for personally relevant signals (about a third of listeners caught their own name in the ignored ear, Moray 1959) and when the main task is perceptually easy (Lavie 1995).
**Use it to.** Place what must be read on the task's own path: the fee beside the amount field, the warning on the button that carries the risk, never in a side panel.
**Misuse.** Assuming "it was on the screen" means it was seen, then adding more notices that are filtered the same way.
**See.** [Inattentional blindness](#inattentional-blindness) · [Foveal and peripheral vision](seeing.md#foveal-and-peripheral-vision)

### Inattentional blindness

**In one line.** People engaged in a task often fail to see a fully visible, unexpected object, even when they look straight at it.
**Origin.** Neisser & Becklen 1975; named and studied systematically by Mack & Rock 1998, *Inattentional Blindness*; Simons & Chabris 1999, *Perception* 28.
**Evidence.** A. About half of observers counting basketball passes missed a person in a gorilla suit (Simons & Chabris 1999), and 20 of 24 radiologists searching for nodules missed a gorilla image placed in a lung scan (Drew, Võ & Wolfe 2013).
**Use it to.** Put a critical message on the next required action (an inline error on the field, a blocked submit that states the reason) instead of elsewhere on a busy screen.
**Misuse.** Blaming people for "not reading"; or the opposite error, making everything modal, which trains dismissal.
**See.** [Change blindness](#change-blindness) · [Habituation and alert fatigue](#habituation-and-alert-fatigue)

### Change blindness

**In one line.** A change that coincides with a blink, an eye movement, a page redraw or any brief disruption often goes unnoticed, even when it is large.
**Origin.** Rensink, O'Regan & Clark 1997, "To see or not to see", *Psychological Science* 8; in live interaction, Simons & Levin 1998.
**Evidence.** A. Replicated with flicker, cuts, "mudsplashes" (O'Regan, Rensink & Clark 1999) and a swapped conversation partner, which about half of people missed. People also overestimate their own ability to notice (Levin et al. 2000).
**Use it to.** Mark what changed after any update: animate the changed element in place or tint it for a second or two, and never swap content silently during a full re-render.
**Misuse.** Signalling every change, which becomes the disruption that hides the important one. Highlight the changes the person did not make themselves.
**See.** [Attentional blink](#attentional-blink) · [Common fate](seeing.md#common-fate) · [../feedback.md](../feedback.md)

### Banner blindness

**In one line.** People learn where adverts live and what they look like and stop looking there, so real content that resembles or neighbours them goes unseen.
**Origin.** Benway & Lane 1998, "Banner blindness: web searchers often miss 'obvious' links", *Internetworking* 1.3.
**Evidence.** A for the avoidance, confirmed by eye tracking on desktop and mobile (Pernice 2018, NN/g). It is learned avoidance, not literal blindness: most people fixate at least one ad (Hervet et al. 2011), yet ads are poorly remembered and slow the search (Burke et al. 2005).
**Use it to.** Keep essential navigation and messages out of ad-shaped containers and positions: no key action in a coloured full-width banner, a right rail or a box with marketing styling.
**Misuse.** Fighting it with louder banners, which strengthens the learned pattern; or styling system status like a promotion.
**See.** [Habituation and alert fatigue](#habituation-and-alert-fatigue) · [Global precedence](seeing.md#global-precedence)

### Attentional capture and the orienting response

**In one line.** A sudden appearance, movement or sound turns attention toward itself before any decision to look, and the reflex fades as the event repeats.
**Origin.** The orienting ("what is it?") reflex: Pavlov 1927; Sokolov 1963. Capture by abrupt onsets: Yantis & Jonides 1984.
**Evidence.** A, after a long dispute: salient items can capture regardless of goals (Theeuwes 1992), capture depends on what the person is set to look for (Folk, Remington & Johnston 1992), and the current synthesis is that salience pulls but can be suppressed (Luck et al. 2021).
**Use it to.** Reserve onset, motion and sound for events that justify a forced glance (an incoming call, a failed payment), and deliver the rest silently into a place the person checks.
**Misuse.** Using capture for marketing or engagement prompts. It works the first few times, then trains suppression that also hides real alerts.
**See.** [Motion capture in the periphery](seeing.md#motion-capture-in-the-periphery) · [Habituation and alert fatigue](#habituation-and-alert-fatigue)

### Habituation and alert fatigue

**In one line.** Response to a repeated stimulus that proves inconsequential declines, so frequent warnings stop being read and are dismissed by reflex.
**Origin.** Habituation: Thompson & Spencer 1966, *Psychological Review* 73; revised by Rankin et al. 2009. Alert fatigue: research on clinical decision support.
**Evidence.** A. Clinicians overrode 49–96% of drug-safety alerts (van der Sijs et al. 2006), and 70.2% of Chrome's SSL warnings were clicked through against 33.0% of Firefox's, a gap the authors tie partly to warning design (Akhawe & Felt 2013). Neural and eye-tracking measures show attention to a repeated warning falling within a few exposures (Anderson et al. 2015; Vance et al. 2018).
**Use it to.** Ration interruptions: warn only when the system has specific evidence of harm, make the safe choice the default action, and replace routine confirmations with undo.
**Misuse.** A confirmation on every delete, and "Are you sure?" as liability cover. Each one lowers the chance that the rare important dialog is read.
**See.** [Vigilance decrement](#vigilance-decrement) · [../cognition.md](../cognition.md) · [building.md](building.md)

### Vigilance decrement

**In one line.** Detection of rare signals in a monotonous monitoring task declines with time on watch, often within the first half hour.
**Origin.** Mackworth 1948, "The breakdown of vigilance during prolonged visual search", *Quarterly Journal of Experimental Psychology* 1.
**Evidence.** A. Sustained monitoring is effortful and stressful, not restful (Warm, Parasuraman & Matthews 2008), and automation that leaves a person only to watch makes the lapse more likely (Bainbridge 1983).
**Use it to.** Let the system watch and the person decide: thresholds, anomaly flags and a queue of exceptions, in place of a dashboard someone must stare at to catch a rare red cell.
**Misuse.** "Human in the loop" designs that ask a reviewer to approve hundreds of routine items and expect them to catch the one bad one.
**See.** [Habituation and alert fatigue](#habituation-and-alert-fatigue) · [Ensemble perception](seeing.md#ensemble-perception)

### Stroop interference

**In one line.** When a word's meaning conflicts with another attribute the person must respond to, automatic reading of the word slows the response and causes errors.
**Origin.** Stroop 1935, "Studies of interference in serial verbal reactions", *Journal of Experimental Psychology* 18.
**Evidence.** A. Among the most replicated effects in psychology (MacLeod 1991): in the original, naming the ink colours of conflicting colour words took 74% longer than naming colour patches.
**Use it to.** Make every channel of a control say the same thing: label, colour, icon and position agree, so "Delete" is never green and a switch's "On" label never sits on its off side.
**Misuse.** Double negatives ("Don't not subscribe"), or giving a destructive confirm the success colour because it is "the primary button".
**See.** [Similarity](seeing.md#similarity) · [../components.md](../components.md) · [../writing.md](../writing.md)

### Attentional blink

**In one line.** After noticing one target in a rapid stream, people often miss a second one that arrives roughly 200 to 500 ms later.
**Origin.** Raymond, Shapiro & Arnell 1992, *Journal of Experimental Psychology: Human Perception and Performance* 18.
**Evidence.** A in rapid serial presentation (reviewed by Dux & Marois 2009). B for interfaces, where it applies by inference, not by direct test.
**Use it to.** Space successive signals: no second toast, badge or validation message within half a second of the first, and simultaneous events merged into one message.
**Misuse.** Quoting it as "attention lasts half a second". It concerns two brief targets in quick succession, nothing wider.
**See.** [Change blindness](#change-blindness) · [../feedback.md](../feedback.md)

### Divided attention and dual-task interference

**In one line.** Two tasks that each need a decision cannot be done at once: the second response waits for the first, however simple both are.
**Origin.** Welford 1952 (the psychological refractory period), *British Journal of Psychology* 43; Pashler 1994, *Psychological Bulletin* 116.
**Evidence.** A. The bottleneck holds across different senses and hands. In simulated driving, a phone conversation doubled the traffic signals missed, hands-free as much as hand-held (Strayer & Johnston 2001).
**Use it to.** Never require reading while the person is typing, speaking or steering: hold non-urgent prompts until input pauses, and in a car or kitchen keep each interaction to one glance and one step.
**Misuse.** Believing voice or hands-free input removes the cost. It frees the hands and eyes, not the decision bottleneck.
**See.** [Task-switching cost](#task-switching-cost) · [Interruption and resumption](#interruption-and-resumption)

## 2. Working memory and the cost of holding

### Cognitive load

**In one line.** Learning and problem solving fail when the material and its presentation together demand more working memory than the person has.
**Origin.** Sweller 1988, "Cognitive load during problem solving", *Cognitive Science* 12; Sweller, van Merriënboer & Paas 1998.
**Evidence.** B. Specific effects replicate, notably split attention: labels integrated into a diagram beat a separate legend (Chandler & Sweller 1992). The theory's three load types cannot be measured apart, which makes it hard to falsify (de Jong 2010), so in practice load is measured whole, by NASA-TLX ratings (Hart & Staveland 1988), time and errors.
**Use it to.** Remove cross-referencing: label chart series directly, put the error message beside its field, show the format example under the input instead of on a help page.
**Misuse.** "Cognitive load" as an unmeasured synonym for "I find it busy". Name what has to be held in mind, or measure.
**See.** [Working memory limits (Miller, Cowan)](#working-memory-limits-miller-cowan) · [../cognition.md](../cognition.md) · [../effort.md](../effort.md)

### Working memory limits (Miller, Cowan)

**In one line.** People can hold only a few items in mind at once, about four chunks, and only for seconds unless they rehearse.
**Origin.** Miller 1956, "The magical number seven, plus or minus two", *Psychological Review* 63; revised by Cowan 2001, *Behavioral and Brain Sciences* 24.
**Evidence.** A. Three to five chunks is the modern estimate (Cowan 2001; Luck & Vogel 1997 for visual objects), and without rehearsal recall of a three-letter item fell to about 10% after 18 s (Peterson & Peterson 1959). Whether the limit is fixed slots or a shared resource is still argued (Ma, Husain & Bays 2014).
**Use it to.** Never make a person carry a value across a navigation: repeat the order total on the payment step, keep the code visible while it is typed, compare plans side by side.
**Misuse.** "No more than seven menu items." Visible options are not being held in memory; the limit applies to what must be remembered after it leaves the screen.
**See.** [Chunking](#chunking) · [Subitizing](seeing.md#subitizing) · [../psychology.md](../psychology.md)

### Chunking

**In one line.** Grouping items into familiar units lets more be held in the same few slots.
**Origin.** Miller 1956; expertise as chunking in Chase & Simon 1973, "Perception in chess", *Cognitive Psychology* 4.
**Evidence.** A. With practice one student raised his digit span from 7 to about 80 by recoding digits as running times (Ericsson, Chase & Faloon 1980). Chunks help only when they map to something the person already knows.
**Use it to.** Display long strings in groups of three or four (card numbers, one-time codes, IBANs, phone numbers) while accepting them typed or pasted with or without separators.
**Misuse.** Sorting menu items into arbitrary groups of seven; or enforcing the chunked format on input and rejecting a pasted number that has spaces.
**See.** [Working memory limits (Miller, Cowan)](#working-memory-limits-miller-cowan) · [../components.md](../components.md)

### Recognition over recall

**In one line.** Identifying something as familiar when it is shown is easier and more accurate than retrieving it unprompted.
**Origin.** A long-standing laboratory finding (Shepard 1967); made a usability heuristic, "recognition rather than recall", by Nielsen 1994.
**Evidence.** A, with an exception worth knowing: recall can succeed where recognition fails when the cue at retrieval matches the original context better (Tulving & Thomson 1973).
**Use it to.** Offer the answer set: recent items, autocomplete, a visible list of saved filters, a command palette that matches as the person types instead of demanding exact names.
**Misuse.** Removing the fast recall paths of experts. Shortcuts and typed commands are recall and are quicker once learned, so show the shortcut beside the menu item and let recognition teach it.
**See.** [Encoding specificity](#encoding-specificity) · [Power law of practice](#power-law-of-practice) · [../cognition.md](../cognition.md)

### Task-switching cost

**In one line.** Changing from one task to another takes time and raises errors, and part of the cost remains even when the switch is expected and prepared for.
**Origin.** Jersild 1927, "Mental set and shift"; Rogers & Monsell 1995, *Journal of Experimental Psychology: General* 124.
**Evidence.** A in the laboratory, where the cost is a fraction of a second per switch (Monsell 2003), and attention lingers on unfinished work after leaving it (Leroy 2009). The widely quoted "40% of productive time" is an informal estimate attributed to David Meyer, not a measurement (reported).
**Use it to.** Keep one task in one place: fill one-time codes from the message automatically, show the reference data inside the form that needs it, and avoid modes that change what the same key or gesture does.
**Misuse.** Splitting one job across tabs or apps "to keep screens simple", which moves the complexity into the person's switching.
**See.** [Interruption and resumption](#interruption-and-resumption) · [Divided attention and dual-task interference](#divided-attention-and-dual-task-interference)

### Interruption and resumption

**In one line.** An interrupted task is resumed slowly and with more errors, because memory for the goal decays while attention is elsewhere.
**Origin.** Memory for goals: Altmann & Trafton 2002, *Cognitive Science* 26. Field observation: Mark, González & Harris 2005 (CHI).
**Evidence.** A in the laboratory: interruptions of 2.8 s doubled and 4.4 s tripled sequence errors (Altmann, Trafton & Hambrick 2014). B in the field: among 24 information workers, 57% of work episodes were interrupted and most resumed the same day after more than two other activities (Mark et al. 2005); the popular "23 minutes to refocus" is quoted from interviews, not from a controlled measure (reported).
**Use it to.** Hold non-urgent notifications for a natural breakpoint such as after submit, save or send (Iqbal & Bailey 2008), and leave a resumption cue: the cursor where it was, the last edit marked, the draft restored.
**Misuse.** Interrupting mid-entry with surveys, upsells or permission prompts; and timeouts that discard state while the person was away.
**See.** [Zeigarnik and Ovsiankina effects](#zeigarnik-and-ovsiankina-effects) · [Prospective memory](#prospective-memory) · [../flows.md](../flows.md)

### Prospective memory

**In one line.** Remembering to do something later is fragile, especially when the cue is a time instead of an event that will be seen.
**Origin.** The event-based and time-based distinction: Einstein & McDaniel 1990, *Journal of Experimental Psychology: Learning, Memory, and Cognition* 16.
**Evidence.** A. Failures follow interruptions and breaks in routine even among trained professionals (Dismukes 2012), and tying the intention to a specific cue ("when X, I will Y") improves follow-through, d = 0.65 across 94 tests (Gollwitzer & Sheeran 2006).
**Use it to.** Take over the remembering: "remind me", snooze, scheduled send, a saved cart or draft with a return link, and event cues ("when I arrive", "when the upload finishes") in preference to clock times.
**Misuse.** "Come back and finish later" with no reminder offered; or reminders nobody asked for, which is nagging.
**See.** [Interruption and resumption](#interruption-and-resumption) · [Forgetting curve](#forgetting-curve) · [../guidance.md](../guidance.md)

## 3. Long-term memory: what stays

### Serial position effect

**In one line.** In free recall of a sequence, the first items (primacy) and the last (recency) are remembered better than the middle.
**Origin.** Observed by Ebbinghaus 1885; charted by Murdock 1962, *Journal of Experimental Psychology* 64.
**Evidence.** A for recall; the two ends have different causes, since a 30 s filled delay removes recency and leaves primacy (Glanzer & Cunitz 1966). B for interfaces: first and last links do draw more clicks (Murphy, Hofacker & Mizerski 2006), but in a visible list that reflects position and scanning order, not memory.
**Use it to.** Order what is heard or seen once in sequence (voice menus, onboarding slides, a spoken summary): the key point first, the action last, the dispensable in the middle.
**Misuse.** Arguing tab-bar order from a recall effect. The ends of a visible bar are favoured for reach and scanning, which is a matter for [acting.md](acting.md).
**See.** [Von Restorff (isolation) effect](#von-restorff-isolation-effect) · [../psychology.md](../psychology.md)

### Von Restorff (isolation) effect

**In one line.** An item that differs from the rest of its set is remembered better than its neighbours.
**Origin.** von Restorff 1933, "Über die Wirkung von Bereichsbildungen im Spurenfeld", *Psychologische Forschung* 18.
**Evidence.** A. It is a memory effect of distinctiveness, not of surprise: it appears even when the odd item comes first, before there is a pattern to break (Hunt 1995). Noticing the odd item at a glance is a separate, perceptual effect.
**Use it to.** Make exactly one item per set distinct when one must be remembered or returned to: the recommended plan, the unread thread, the step that needs action.
**Misuse.** Several "highlighted" items in one set, which removes the isolation; or isolating the upsell instead of the option that serves the person.
**See.** [Pop-out and preattentive features](seeing.md#pop-out-and-preattentive-features) · [deciding.md](deciding.md)

### Zeigarnik and Ovsiankina effects

**In one line.** Zeigarnik: unfinished tasks are remembered better than finished ones. Ovsiankina: people tend to resume a task they were interrupted in.
**Origin.** Zeigarnik 1927 and Ovsiankina 1928, in *Psychologische Forschung* 9 and 11, both from Kurt Lewin's Berlin group.
**Evidence.** B at best for the memory claim, B for resumption. A meta-analysis found no general memory advantage for unfinished tasks but a general tendency to resume them (Ghibellini & Meier 2025, *Humanities and Social Sciences Communications* 12).
**Use it to.** Make resuming cheap: autosaved drafts, "continue where you left off", a cart that persists. Support the wish to finish that the person already has.
**Misuse.** Incomplete-profile meters, red badges and "you're 80% done" nags built to create tension. The evidence does not show these stick in memory, and they trade on discomfort.
**See.** [Interruption and resumption](#interruption-and-resumption) · [wanting.md](wanting.md) · [../psychology.md](../psychology.md)

### Picture superiority effect

**In one line.** Pictures are remembered better than the words that name them, in both recall and recognition.
**Origin.** Paivio & Csapo 1973, *Cognitive Psychology* 5 (dual coding); capacity shown by Standing 1973, "Learning 10,000 pictures".
**Evidence.** A for memory: after viewing 2,500 object photographs, people picked the seen one from a pair 87–92% of the time (Brady et al. 2008). D for "images are processed 60,000 times faster than text", which traces to no study.
**Use it to.** Attach a distinct image to things people must find again (a file thumbnail, an avatar, the product photo in an order history), and pair icons with text labels, since icons alone were learned worst at first (Wiedenbeck 1999).
**Misuse.** Replacing labels with icons to "use the effect"; or decorating with stock imagery that carries no identity and is skipped.
**See.** [Recognition over recall](#recognition-over-recall) · [Gaze cueing and faces](seeing.md#gaze-cueing-and-faces) · [../imagery.md](../imagery.md)

### Levels of processing

**In one line.** What is thought about for its meaning is remembered better than what is processed only for its appearance or sound.
**Origin.** Craik & Lockhart 1972, *Journal of Verbal Learning and Verbal Behavior* 11; tested in Craik & Tulving 1975.
**Evidence.** A for the effect, B for the theory: "depth" has no independent measure (Baddeley 1978), and what counts is the match between how something is learned and how it is later used (Morris, Bransford & Franks 1977).
**Use it to.** Teach a feature by having the person use it on their own material in the first session (name their own project, send a real invite) instead of a tour they click through.
**Misuse.** Adding effort for its own sake. Depth helps when retention is the goal; in a checkout it is only friction.
**See.** [Generation and testing effects](#generation-and-testing-effects) · [Paradox of the active user](#paradox-of-the-active-user) · [../guidance.md](../guidance.md)

### Generation and testing effects

**In one line.** Information a person produces or retrieves is remembered better than the same information read again.
**Origin.** Generation: Slamecka & Graf 1978, *Journal of Experimental Psychology: Human Learning and Memory* 4. Testing: Roediger & Karpicke 2006, *Psychological Science* 17, on a finding first reported in the early 1900s.
**Evidence.** A. Meta-analyses give d = 0.40 for generation across 86 studies (Bertsch et al. 2007) and g = 0.50 for testing over restudy (Rowland 2014).
**Use it to.** In anything meant to teach (a language course, a shortcut trainer), ask for the answer before showing it, and teach a gesture by prompting the person to perform it, not by a caption.
**Misuse.** Quizzing people on product features during onboarding, or withholding information they came for.
**See.** [Spacing effect](#spacing-effect) · [Levels of processing](#levels-of-processing)

### Spacing effect

**In one line.** Practice spread over time is retained far longer than the same practice massed together.
**Origin.** Ebbinghaus 1885; synthesised by Cepeda et al. 2006, *Psychological Bulletin* 132 (317 experiments).
**Evidence.** A. The best gap grows with how long the memory must last, but as a shrinking share of it: about 20–40% of a one-week delay, falling to about 5–10% of a one-year delay, in a study of more than 1,350 people (Cepeda et al. 2008).
**Use it to.** Spread teaching across sessions: one tip per visit at the moment of need, and in learning products review items that resurface on an expanding schedule, in place of one tour.
**Misuse.** "Spaced repetition" as cover for re-engagement notifications timed for the product's metrics instead of the person's retention.
**See.** [Forgetting curve](#forgetting-curve) · [Generation and testing effects](#generation-and-testing-effects) · [../guidance.md](../guidance.md)

### Mere exposure effect

**In one line.** Repeated, unreinforced exposure to something neutral tends to increase liking for it.
**Origin.** Zajonc 1968, "Attitudinal effects of mere exposure", *Journal of Personality and Social Psychology* 9.
**Evidence.** A, but modest and bounded: r = 0.26 across 208 experiments, peaking after roughly 10–20 exposures and weakening with boredom (Bornstein 1989); a later meta-analysis describes an inverted U (Montoya et al. 2017).
**Use it to.** Read reactions to a redesign with patience: expect a dip from lost familiarity, and compare measures after weeks of use, not on launch day (Sedley & Müller 2013 on change aversion).
**Misuse.** "They will get used to it" in defence of a design that tests worse on task success. Exposure moves liking, not usability.
**See.** [Interference](#interference) · [composing.md](composing.md) · [../consistency.md](../consistency.md)

### Priming

**In one line.** Meeting one stimulus makes related ones faster to recognise for a short time afterwards.
**Origin.** Semantic priming: Meyer & Schvaneveldt 1971, *Journal of Experimental Psychology* 90. As a memory system: Tulving & Schacter 1990.
**Evidence.** A for semantic and repetition priming, which are measured in milliseconds. D for the strong behavioural versions (words about old age slowing walking, Bargh et al. 1996), which failed direct replication (Doyen et al. 2012).
**Use it to.** Keep wording continuous along a path: the link text, the title of the page it leads to and the button on that page share one key word, so each is recognised at once.
**Misuse.** Claims that a background image or colour will steer purchases. The reliable effect is on recognition speed, not on choices.
**See.** [Stroop interference](#stroop-interference) · [deciding.md](deciding.md) · [../writing.md](../writing.md)

### Interference

**In one line.** Memories compete: old learning disrupts new (proactive) and new learning disrupts old (retroactive), most when the two are similar.
**Origin.** Retroactive: Müller & Pilzecker 1900. As the main cause of forgetting: McGeoch 1932; proactive interference in Underwood 1957, *Psychological Review* 64.
**Evidence.** A. Similarity between the competing items drives the effect, which is why two nearly identical things are confused more than two different ones.
**Use it to.** Protect established habits: keep shortcuts, gesture directions and control positions stable across versions, and make things that differ in consequence differ in look and name (Archive against Delete).
**Misuse.** Reassigning a familiar shortcut, swapping the order of confirm and cancel between dialogs, or giving different features near-identical names.
**See.** [Spatial memory](#spatial-memory) · [Power law of practice](#power-law-of-practice) · [../consistency.md](../consistency.md)

### Forgetting curve

**In one line.** Retention of newly learned material drops steeply at first and then levels off.
**Origin.** Ebbinghaus 1885, *Über das Gedächtnis*: his relearning savings for nonsense syllables fell to 58% after 20 minutes, 44% after an hour, 34% after a day and 21% after 31 days, with himself as the only subject.
**Evidence.** A for the shape, replicated by Murre & Dros 2015. The percentages belong to meaningless material: meaningful, well-practised knowledge lasts far longer (Bahrick 1984), so "people forget 70% in a day" as a general rule is a misquote.
**Use it to.** Design rare tasks for someone who has forgotten them: a yearly tax filing, a password reset or a printer setup needs full guidance every time, however often it was explained before.
**Misuse.** Quoting Ebbinghaus's numbers for product training, or assuming an onboarding tour taught anything that is not used again within days.
**See.** [Spacing effect](#spacing-effect) · [Recognition over recall](#recognition-over-recall)

### Encoding specificity

**In one line.** A memory is retrieved best when the cues present at recall match those present when it was formed.
**Origin.** Tulving & Thomson 1973, "Encoding specificity and retrieval processes in episodic memory", *Psychological Review* 80.
**Evidence.** A for cue matching. B for the famous environmental version: the land-and-underwater result (Godden & Baddeley 1975) was not reproduced in a 2021 replication (Murre 2021), and the average context effect is small (Smith & Vela 2001).
**Use it to.** Restore the context people left (scroll position, open panels, the same thumbnail and title as when they saved), and let them search by what they remember: who sent it, roughly when, what it looked like.
**Misuse.** Renaming, re-iconing or relocating saved items between sessions, which removes the cues the memory was filed under.
**See.** [Recognition over recall](#recognition-over-recall) · [Spatial memory](#spatial-memory) · [../cognition.md](../cognition.md)

### Spatial memory

**In one line.** People remember where things are with little effort, and find items in stable positions faster than items that move.
**Origin.** In interfaces: Robertson et al. 1998, "Data Mountain: using spatial memory for document management" (UIST); reviewed by Scarr, Cockburn & Gutwin 2013.
**Evidence.** A. Menus that reorder by frequency were slower than static ones (Mitchell & Shneiderman 1989), and a static menu beat an adaptive one again fifteen years later (Findlater & McGrenere 2004).
**Use it to.** Keep every control and list item in a fixed position: dim unavailable menu items instead of removing them, append new items instead of re-sorting, and put "recent" or "suggested" in a separate, labelled area.
**Misuse.** Adaptive toolbars, auto-sorted home screens and layout shift on load, each of which resets what the hand and eye had learned.
**See.** [Power law of practice](#power-law-of-practice) · [Interference](#interference) · [../components.md](../components.md)

## 4. Skill, models and state of mind

### Mental models

**In one line.** People act on their own simplified picture of how a system works, and predict its behaviour from that picture, not from its actual design.
**Origin.** Craik 1943, *The Nature of Explanation*; Johnson-Laird 1983; for devices, Norman's chapter in Gentner & Stevens (eds.) 1983, *Mental Models*.
**Evidence.** B. Documented by observation, not by a single effect size: many people treat a thermostat as a valve that heats faster when turned higher (Kempton 1986), and learners given a model of a device learned it faster and retained it better (Kieras & Bovair 1984).
**Use it to.** Find the model before designing (ask people to predict what a control will do), then either match it or show the real mechanism: where a file lives, whether a change is saved, who can see it.
**Misuse.** Assuming the team's model (the database schema, the org chart) is the person's; or "it matches the mental model" as an untested claim.
**See.** [Paradox of the active user](#paradox-of-the-active-user) · [../mental-models.md](../mental-models.md) · [../psychology.md](../psychology.md)

### Paradox of the active user

**In one line.** People start using software at once and keep to methods they already know, even when a little learning would save them time.
**Origin.** Carroll & Rosson 1987, "Paradox of the active user", in Carroll (ed.), *Interfacing Thought* (MIT Press).
**Evidence.** B. Drawn from observing people learn office systems, and named as two biases: production (get the job done now) and assimilation (read the new through the old). Practice since agrees, but there is no controlled effect size.
**Use it to.** Teach inside the task: defaults that work unread, hints at the moment of use, and the shortcut shown next to the slow path the person is already taking.
**Misuse.** Front-loaded tutorials and manuals, followed by blame for skipping them; or better methods hidden so deep that only reading would reveal them.
**See.** [Levels of processing](#levels-of-processing) · [Power law of practice](#power-law-of-practice) · [../guidance.md](../guidance.md)

### Power law of practice

**In one line.** Time to perform a task falls with repetition, quickly at first and then ever more slowly.
**Origin.** Snoddy 1926; generalised by Newell & Rosenbloom 1981, "Mechanisms of skill acquisition and the law of practice"; in HCI as T(n) = T(1) · n^(−a), with a about 0.4 (Card, Moran & Newell 1983).
**Evidence.** A for the decelerating curve, B for the power form: individual learners are fitted better by an exponential, and the power law emerges from averaging them (Heathcote, Brown & Mewhort 2000).
**Use it to.** Judge a design at two points, first use and hundredth use, and protect the second: stable positions and shortcuts preserve months of accumulated speed that a relocation resets.
**Misuse.** Testing only with first-time participants and tuning a daily tool for its first five minutes; or excusing a slow first use because "they will learn".
**See.** [Spatial memory](#spatial-memory) · [Interference](#interference) · [acting.md](acting.md) · [../effort.md](../effort.md)

### Flow

**In one line.** A state of absorbed concentration in which action feels automatic, arising when a task has clear goals, immediate feedback and difficulty matched to skill.
**Origin.** Csikszentmihalyi 1975, *Beyond Boredom and Anxiety*; 1990, *Flow: The Psychology of Optimal Experience*.
**Evidence.** B. Widely reported, but measured by self-report: the balance of challenge and skill relates to it only moderately (Fong, Zaleski & Leach 2015), and definitions and measures vary between studies (Abuhamdeh 2020).
**Use it to.** Protect concentration in tools people work in for long stretches: answer every input within 100 ms, keep saving and syncing silent, and hold anything non-urgent until a pause.
**Misuse.** Claiming an interface "creates flow"; or using the word for compulsive scrolling, which has neither the goal nor the growing skill.
**See.** [Interruption and resumption](#interruption-and-resumption) · [../delight.md](../delight.md) · [wanting.md](wanting.md)

### Yerkes–Dodson law

**In one line.** As usually stated: performance is best at a moderate level of arousal, and the best level is lower for harder tasks.
**Origin.** Yerkes & Dodson 1908, *Journal of Comparative Neurology and Psychology* 18: mice learning a brightness discrimination under electric shocks of different strength. The arousal curve was drawn later (Hebb 1955).
**Evidence.** D as a law. The original found a middling shock best for the medium and hard discriminations but not the easy one, where stronger shocks kept speeding learning; it used two to four mice per condition and never mentioned arousal. Reviews call its modern form folklore (Teigen 1994; Corbett 2015). The better-supported idea is narrower: strong emotion narrows the range of cues a person uses (Easterbrook 1959).
**Use it to.** Design for narrowed attention under stress: on a declined payment, a lockout or an emergency screen, show one message, one obvious action and nothing peripheral.
**Misuse.** Justifying countdown timers and pressure as "optimal arousal". Nothing in the evidence supports adding stress to improve performance.
**See.** [Selective attention](#selective-attention) · [../cognition.md](../cognition.md) · [wanting.md](wanting.md)

### Peak–end rule and duration neglect

**In one line.** An experience is judged afterwards largely by its most intense moment and its end, and hardly at all by how long it lasted.
**Origin.** Kahneman, Fredrickson, Schreiber & Redelmeier 1993, "When more pain is preferred to less: adding a better end", *Psychological Science* 4; Fredrickson & Kahneman 1993.
**Evidence.** A, with a qualification. In the original, 22 of 32 people chose to repeat the longer cold-water trial that ended slightly less painfully. A meta-analysis confirms a large peak–end effect (r = 0.58) and almost none for duration, but finds the plain average of the experience predicts about as well (Alaybek et al. 2022).
**Use it to.** Put the craft into the worst moment and the last one: the error on the hardest step, and a completion screen that confirms, summarises and lets the person leave cleanly.
**Misuse.** A flourish at the end to cover a poor middle, when the average counts as much; or stretching a process because "duration is neglected".
**See.** [Serial position effect](#serial-position-effect) · [../delight.md](../delight.md) · [../flows.md](../flows.md)

## 5. Checks

- [ ] Every message the task depends on sits on the task's path, beside the field or on the control, not in a side region
- [ ] After any update the changed element is animated or tinted in place; nothing swaps silently during a re-render
- [ ] No essential control or status sits in an ad-shaped container, a promotional banner or the right rail
- [ ] Onset, motion and sound are used only for events on a written list of interruption-worthy cases
- [ ] Routine reversible actions have undo and no confirmation dialog
- [ ] No task depends on a person watching for a rare event; the system flags exceptions
- [ ] Label, colour, icon and position agree on every control
- [ ] No value has to be carried in the head from one screen to the next
- [ ] Long codes and numbers display in groups of three or four and are accepted in any grouping
- [ ] Non-urgent notifications wait for a breakpoint, and no two messages arrive within 500 ms of each other
- [ ] Leaving and returning restores the draft, cursor, scroll position and open panels
- [ ] Menu items and controls keep fixed positions; nothing re-sorts by frequency
- [ ] Rare tasks can be completed with no memory of the last time
- [ ] The completion state and the worst error state have each been designed and reviewed
