# Mental models, metaphor and direct manipulation

*How to decide what a product is made of, what it borrows from the physical world and what can be grabbed, so that people can predict it before they have learnt it.*

[cognition.md](cognition.md) gives the working rules for mapping and affordance on one screen, [psychology.md](psychology.md) states the idea of a mental model in a line, [flows.md](flows.md) lists objects before screens, and [gestures.md](gestures.md) builds the physics of a drag. This file is the layer beneath them: the model itself, where its metaphors come from, and how to write it down before any screen exists. Navigation structure is in [navigation.md](navigation.md), research method in [research.md](research.md), and revealing a model gradually in [disclosure.md](disclosure.md) and [guidance.md](guidance.md).

## Contents

1. Three models, and the one you control
2. The two gulfs and the seven stages
3. Affordances, signifiers, mappings, constraints, feedback
4. Direct manipulation
5. Metaphors: where each came from and what it promises
6. When a metaphor helps and when it traps
7. Spatial models
8. Objects or tasks
9. Natural mapping and the gesture vocabulary
10. Finding the models people already have
11. Writing the conceptual model before any screen
12. Teaching a model that differs from expectation
13. Signs the model is broken
14. Checks

## 1. Three models, and the one you control

| Model | Whose | What it is | What to do with it |
| --- | --- | --- | --- |
| **Conceptual model** (design model) | The team's | The idealised account of how the product works: its objects, their attributes, the actions on them and how they relate (Johnson & Henderson 2002) | Write it down before any screen (section 11) |
| **System image** | The product's | Everything a person can perceive: screens, labels, motion, errors, emails, help pages, the pricing page | Make every part of it tell the same story |
| **Mental model** | The person's | Their working theory of what the thing is and what will happen next, built from the system image and from everything else they have used (Norman 1983, 1988) | Find the one they arrive with (section 10); watch where it diverges (section 13) |

- **The team never speaks to the person. The system image does** (Norman 1988). A label that contradicts the behaviour, or a help page that uses a different noun, is a contradiction inside the person's model.
- **A mental model has to predict, not to be correct.** People run rough, incomplete and sometimes superstitious models and get by (Norman 1983). Aim for a model that gives right predictions from little knowledge, not for an accurate picture of the architecture.
- **A wrong model produces confident wrong actions,** and the person blames themselves or the product, never the model. The same error made repeatedly is its signature (section 13).
- **Do not try to extract people's mental model of your system.** It is not objectively accessible and it differs between people. Study how they understand the task and what they call things (Johnson & Henderson 2002).
- **Evidence.** Grade C: a framework from cognitive engineering, in use for four decades, not a measured effect. Its consequences can be measured, and sections 3, 6, 7 and 9 carry the numbers.

## 2. The two gulfs and the seven stages

Two gaps separate a person from a result (Norman 1986; Hutchins, Hollan & Norman 1985). The **gulf of execution** is the distance between what they intend and the actions the product offers. The **gulf of evaluation** is the distance between what the product shows and their ability to tell whether the intention was met. Norman divides the crossing into seven stages (2013 wording): one for the goal, three of execution, three of evaluation.

| Stage | What the person is working out | What the design owes them |
| --- | --- | --- |
| Goal | What do I want? | Objects that match the thing they came to do |
| Plan | What are my options? | Visible alternatives; nothing necessary hidden ([disclosure.md](disclosure.md)) |
| Specify | Which action, here? | Signifiers and labels in their words (section 3) |
| Perform | How do I do it? | A target they can hit; a gesture they already know (section 9) |
| Perceive | What happened? | An immediate, visible change ([feedback.md](feedback.md)) |
| Interpret | What does it mean? | State shown in the model's terms, not the system's |
| Compare | Is that what I wanted? | The result beside the intention: a preview, a diff, a clear "done" |

Use it as a diagnostic. When a task fails in testing, name the stage that failed: "could not find it" is plan or specify, "did it twice" is perceive, "did not realise it had worked" is interpret or compare. The fix differs for each, and a tooltip only ever repairs specify.

## 3. Affordances, signifiers, mappings, constraints, feedback

| Term | Meaning | On a screen |
| --- | --- | --- |
| **Affordance** | A relationship: what this object lets this person do (Gibson; Norman 1988) | A touchscreen affords touching everywhere, which is why the word rarely settles a design question |
| **Signifier** | A perceivable sign of where and how to act (Norman 2008, 2013) | A filled shape with a verb on it, a grabber, a caret, a card clipped at the edge |
| **Mapping** | The relation between a control and its effect | Section 9 |
| **Constraint** | A limit that makes a wrong action impossible or unlikely | A date picker that cannot choose the past; a sheet that cannot be dragged sideways |
| **Feedback** | The result made perceivable | [feedback.md](feedback.md) |

**Norman's own correction.** The 1988 book used "affordance" for something a designer could add to a screen. In 1999 he wrote that he had meant *perceived* affordance, and that on-screen graphics are not affordances but signs that advertise them. In 2008 he gave those signs a name, signifiers, and told designers to think about them instead. The 2013 edition keeps both terms: affordances determine what actions are possible, and signifiers show where the action takes place. So when a review says "this needs more affordance", translate it into a question that has an answer: what on this screen tells a newcomer that this can be pressed, dragged or opened? ([cognition.md](cognition.md) section 6 uses the older wording. Its rule is right.)

- **Weak signifiers cost time.** In an eye-tracking study of 71 people on nine pages, each made in a strong and a weak version, the weak-signifier pages took 22% longer and drew 25% more fixations for the same find-and-click task (NN/g 2017). Grade B: one study of single-page tasks, and its author says the figure probably overstates the cost across a whole task.
- **Signifiers, roughly strongest first:** a verb label; a filled or outlined shape reserved for controls; the conventional position for that control; a handle, caret or chevron; a partial reveal; a cursor or hover change (pointer devices only, so never the only one).
- **One look, one meaning.** If accent-coloured text is a link in one place and a heading in another, the signifier is spent.
- **Prefer a constraint to a warning.** Make the wrong action unavailable and say why, before writing an error message for it.

## 4. Direct manipulation

Shneiderman named it (1982, 1983): the objects of interest stay continuously visible; the person acts on them physically instead of typing syntax; and operations are rapid, incremental and reversible, with the result visible at once. Hutchins, Hollan & Norman (1985) explained why that feels direct, and their account is the more useful design tool.

| Lever | Meaning | Improve it by |
| --- | --- | --- |
| **Semantic distance** | How far the person must translate what they mean into what the interface lets them say | Actions at the level of the intention: "Move to next week", not three field edits |
| **Articulatory distance** | How far the form of an action is from its meaning | Dragging to move, pinching to resize, a slider for a range: the motion resembles the effect |
| **Engagement** | Whether they act on the things themselves or instruct an intermediary about them | Letting the object be the control: edit the title in place, resize the column by its edge |

- **Its costs are real.** Repetition is tedious, precision is hard, and there is no way to act on what is not in view ("everything older than a month"). So direct manipulation is the primary path for single visible objects, always paired with a command path for sets, precision and the keyboard: multi-select, a menu, a number field, a command palette.
- **Half-direct is worse than indirect.** A drag that lags, or snaps back without saying why, breaks the engagement it promised. Build it properly ([gestures.md](gestures.md); `draggable()` in `assets/physics.js`) or use a button.
- **Reversible is part of the definition.** If a drop cannot be undone, the person will stop experimenting, and experimenting is how direct manipulation is learnt.
- **Every drag has a non-drag alternative** (WCAG 2.2, SC 2.5.7) and a keyboard one ([gestures.md](gestures.md) section 11).
- **Conversation is the opposite pole.** A prompt puts an intermediary between person and object: little translation when it understands, no engagement. Let what it produces become objects that can then be edited directly ([ai-interfaces.md](ai-interfaces.md)).

## 5. Metaphors: where each came from and what it promises

A metaphor is a promise about behaviour. Check what a word commits the product to before it goes into the navigation.

| Metaphor | Came from | Promises | Breaks when |
| --- | --- | --- | --- |
| **Desktop** | The office desk; Xerox Star, 1981 (D. C. Smith) | Your things lie where you left them, in view | There is no surface (a phone), or things live somewhere that is not "on" it |
| **Folder** | Paper filing; on the Star's desktop beside documents | A thing is in exactly one place; containers nest | One thing must be in two places (tags, shared items), or people find by search and never build the tree |
| **Document** | A sheet of paper | Edges, an author and a saved state; what is seen is what is kept | It is live, shared and saved automatically: "Save" and "my copy" stop meaning anything (section 12) |
| **Trash** | The wastebasket; Apple Lisa "Wastebasket" 1983, Macintosh "Trash" 1984 | Deleting can be reversed until the bin is emptied | Delete is immediate, or the bin empties itself without saying when |
| **Clipboard** | Cut and paste were publishing terms, made into commands in Gypsy at Xerox PARC, 1975 (Tesler & Mott) | It holds what you took until you put it down | It is invisible: a second copy silently replaces the first |
| **Cart, basket** | The supermarket trolley | Nothing is bought until checkout; contents stay; anything can be taken out | Items expire or change price unseen; something is in it that the person did not put there |
| **Card** | The index card; HyperCard, 1987 | One self-contained thing that can be picked up, reordered, flipped or dismissed | It is only a border round a row of uniform data ([components.md](components.md) section 6) |
| **Stack** | A pile of cards (HyperCard's "stack"); the navigation stack on phones | Last in, first out: Back removes the top and shows what was beneath | Back goes anywhere else; a deep link lands on a card with nothing under it |
| **Sheet** | A sheet of paper laid over the work | Temporary, attached to what summoned it, with the work still there beneath | It grows into a whole application, or a second sheet lands on the first |
| **Feed** | A wire or broadcast feed: a stream sent to subscribers | Newest first, arriving unasked, with no duty to finish | It is reordered between visits, so position no longer finds anything; it has no end ([psychology.md](psychology.md) section 9) |
| **Thread** | The thread of a conversation, in mail and discussion groups | Replies stay attached to what they answer, in order | Branches are flattened or tucked away and the context is lost |
| **Inbox** | The in-tray on a desk | Things arrive from others and stay until dealt with; empty means done | It carries promotions, or items cannot be cleared |
| **Timeline** | A ruler of time; the film editor's strip | Position is time at a constant scale; scrubbing moves through it | Order is by relevance but drawn as time |
| **Canvas** | The painter's canvas | Free placement; position carries meaning; nothing moves unless you move it | The system rearranges it, or it is unbounded with no way back to the content (give zoom-to-fit) |
| **Layer** | Animation cels and overhead transparencies; LALF 1989, made common by Photoshop 3.0, 1994 | Independent sheets in an order; hide one without losing it | One layer's effect depends on those beneath and nothing says so |
| **Tab** | Index-card dividers and folder tabs | Peers, one in view, the rest exactly as you left them | Switching resets state, or tabs stand for steps ([components.md](components.md) section 4) |
| **Window** | A frame onto something larger | The content continues beyond the frame; closing the view does not destroy the thing | Closing loses work, or two windows show the same thing in different states |
| **Bookmark** | The marker in a book | Returns to this exact place | The address does not hold the state, so the place cannot be reached again |
| **Library** | The personal and the lending library | Everything that is yours, kept and in order | Items vanish when a licence ends; recommendations are mixed in with what is owned |
| **Wallet** | The one in a pocket | Your cards and passes, private, ready at the moment of use | A pass needs a network to appear, or the wallet shows offers |
| **Home** | The home page; the home screen | One known place, always reachable, the same each time | It is a feed that differs on every visit, so going home no longer orients |

## 6. When a metaphor helps and when it traps

A metaphor helps most in the first minutes: one word transfers a whole set of expectations, so less has to be taught. It starts to cost when the product must do something the physical thing could not.

- **It caps capability.** A paper folder holds a thing once; a real desk has no search, undo, versions or sharing. The features with no physical counterpart are usually the reason the software exists. Never let the metaphor veto one.
- **It ages, and it is local.** Texture dates and objects fall out of use. [apple-lineage.md](apple-lineage.md) section 3 traces the arc from skeuomorphism through flat design to the present position: keep the physical truth in the behaviour (weight, momentum, elasticity, depth) and take it out of the paint.
- **It can lie.** A metaphor that looks right and behaves wrong is worse than none ([cognition.md](cognition.md) section 6).

**Idioms over metaphors.** Cooper (1995) sorts interfaces into three kinds: implementation-centric (shaped like the code), metaphoric (shaped like a familiar object) and idiomatic (shaped by conventions that are simply learnt). His argument is that most of what works in a graphical interface is idiom: the scroll bar, the hyperlink, the close box and the pull-down menu resemble nothing physical, and a good idiom has to be learnt only once. Much of what gets called intuitive is only familiar.

| Situation | Use | Why |
| --- | --- | --- |
| Naming what a thing *is*, for newcomers | A metaphor whose promises (section 5) the product keeps | It transfers the model in a word |
| A control or an interaction | The platform's idiom | Already learnt elsewhere (Jakob's law, [psychology.md](psychology.md)) |
| A capability with no physical counterpart | A plain name and a visible result | "Version history" is clearer than a picture of a filing cabinet |
| Behaviour that should feel physical | Physics without texture ([motion.md](motion.md), [gestures.md](gestures.md)) | Behaviour does not date |

**Modes.** Raskin (2000) defines the trap: an interface is modal for a gesture when that gesture does different things depending on a state the person is not attending to. Caps Lock, a selected drawing tool and an "edit mode" are modes; a mode error is a correct action landing in the wrong one.

- **Remove the mode** if the task allows: select the object first, then choose the action, so that no pending command waits for a target.
- **Otherwise make it a quasimode:** a state that lasts only while something is held, as Shift does. In text-editing experiments, modes the person physically maintained (a held foot pedal) prevented mode errors better than modes the system maintained, and what the body felt did more than a visual indicator (Sellen, Kurtenbach & Buxton 1992). Grade B: laboratory studies of one task.
- **Otherwise put the state where attention already is:** change the cursor, tint the whole working surface, alter the object being edited. A status word in a corner is outside the locus of attention and does not prevent the error.

## 7. Spatial models

[motion.md](motion.md) section 7 sets the geography: what enters from where. This section is why it matters and how to choose the transition.

- **People remember where things are.** Given 100 web pages to store and find again, people retrieved them faster and more reliably from a surface on which they had placed the thumbnails themselves than from a conventional favourites list (Robertson et al. 1998). Menus that reordered themselves by recent use were slower than menus that stayed put, in a study of 27 people (Findlater & McGrenere 2004). Grade B: laboratory scale, consistent direction.
- **So one home per thing, and positions do not move.** Never reorder navigation, toolbars or settings by frequency. Put adaptivity in its own labelled place ("Recent", "Suggested") beside the stable structure, not inside it.
- **What leaves goes somewhere that has a name.** Archive, minimise, send and delete each move towards a destination that exists and can be visited, and the confirmation names it: "Moved to Archive · Undo".
- **A transition is a statement about where the new thing lives.**

| Transition | It says | Use for | Reversed by |
| --- | --- | --- | --- |
| **Push** (slides in from the trailing edge) | This is one level deeper in the same place | Drilling into a hierarchy | Back, or the edge swipe |
| **Cover** (rises over everything) | This is a separate task; where you were is on hold | Composing, creating, a self-contained flow | Cancel or Done |
| **Sheet** (rises part-way; parent visible) | This belongs to what is behind it and is temporary | A short, scoped choice or edit | Drag down, a close control, a tap outside |
| **Zoom** (grows from its thumbnail) | This *is* that item, opened | A photo, card, file or widget | Shrinking back into the same item |
| **Swap** (replaced in place, no travel) | This is a peer, not a place | Tabs, segments, filters | Choosing the other peer |
| **Reveal** (content shifts to uncover it) | This was beside or beneath all along | Sidebars, drawers, row actions | Sliding back over it |

- **Draw the map.** If the team cannot sketch where each screen sits relative to the others (beside, above, beneath, inside), people cannot build that map either. Mixed signals, such as a push that is dismissed downwards, are how "where am I" gets lost.
- **Hold it under change:** mirrored for right-to-left, preserved through rotation and resizing ([cognition.md](cognition.md) section 11).

## 8. Objects or tasks

[flows.md](flows.md) section 2 says to list the objects first. The structural choice that follows:

| Structure | Shape | Fits | Fails when |
| --- | --- | --- | --- |
| **Object-oriented** (noun, then verb) | Places named for things ("Invoices", "Clients"); pick one, then act on it | Products used repeatedly; open-ended work; people who know the domain | A newcomer must carry out a long, ordered procedure across several objects |
| **Task-oriented** (verb, then noun) | Entry points named for jobs ("Send an invoice"); the system asks for what it needs | Rare, sequential, consequential jobs; newcomers; public services | It is the only structure: people cannot find a thing they made, or do two things to it without starting twice |

- **Objects for the frame, tasks as paths laid over it.** Navigation lists the things. A guided path ([guidance.md](guidance.md)) creates or changes one and then returns the person to the object, which stays editable in the ordinary way.
- **Selecting first removes a mode** (section 6) and lets one action apply to many objects at once.
- **The same action behaves the same on every object that has it:** rename, share, duplicate, delete. Shared actions shrink the model (Johnson & Henderson 2002).
- **A tell of the wrong structure:** navigation named for teams, technologies or feature launches. That is the organisation chart, not the person's nouns.

## 9. Natural mapping and the gesture vocabulary

A mapping is natural when the layout of the controls mirrors the layout of what they control, so that no label is needed (Norman 1988). The classic test compared four arrangements of stove burners and their knobs; the arrangement that mirrored the burners did best (Chapanis & Lindenbaum 1959, with later replications finding that some preferences vary between populations). Grade B.

- **Mirror space with space:** the left control affects the left thing, up means more, and the control sits beside what it changes ([cognition.md](cognition.md) section 6).
- **A mapping depends on what the person believes they are moving.** Touch scrolling moves the content with the finger; a scroll bar moves the viewport over the content. Each is natural under its own model, so scroll direction follows the platform setting and is never hard-coded.
- **Gestures are of two kinds, and only one comes free.**

| Gesture | Kind | Consequence |
| --- | --- | --- |
| Tap; drag an object; scroll content with a finger; flick with momentum | Physical: it resembles pushing a real thing | May be a primary path, if the object signifies that it moves |
| Pinch and spread to scale; two-finger rotate | A physical analogy, now universal | Primary on maps, images and canvases, with buttons as well |
| Swipe a row for actions; edge swipe for back; pull to refresh | Learnt convention | A shortcut only: the action also has a visible control |
| Long press; double tap | Learnt, timed and invisible | A shortcut only; never the sole way to reach anything |
| Multi-finger swipes; shake; drawn shapes | Learnt and rare | Avoid for product actions; leave them to the system |

- **Evidence.** Asked to invent gestures for 27 commands, 20 non-technical people (1,080 gestures) converged on some commands and scattered on others, and the authors concluded that the low-agreement commands need on-screen controls. Participants rarely cared how many fingers they used, preferred one hand, and brought desktop habits with them (Wobbrock, Morris & Wilson 2009). Grade B: one elicitation study on a tabletop. Norman & Nielsen (2010) made the general charge: gestural interfaces gave up visibility, consistency and undo, the things that made graphical interfaces learnable.
- **Path-based and multi-point gestures need a single-pointer alternative** (WCAG 2.2, SC 2.5.1), and dragging needs a non-dragging one (SC 2.5.7).
- **Follow the platform's vocabulary exactly.** A gesture that means one thing across the system cannot mean another in one app. The feel of each is in [gestures.md](gestures.md) section 10.

## 10. Finding the models people already have

Look for five things: their **nouns**, their **groupings**, their **sequence**, their **analogies** ("it is like a...") and their **workarounds** (the spreadsheet, the paper list, the email to self). The workaround is usually the most honest statement of the model.

| Method | Yields | Notes |
| --- | --- | --- |
| Interviews, and watching the work where it happens | Vocabulary, sequence, artefacts, workarounds | Do not introduce the product's terms; write theirs down verbatim |
| Mental-model diagram (Young 2008) | What people do and think, grouped, with the product's features aligned beneath to show the gaps | Built from interview transcripts |
| Open card sort | How people group things and what they call the groups | About 15 people ([flows.md](flows.md) section 6) |
| Tree test | Whether a proposed structure's labels lead to the right place | Tests the lexicon with no visual design |
| Search logs, support tickets, sales calls | Their words at volume; what they looked for and could not find | Already collected |
| Prediction probe | Before each click in a test: "what do you expect will happen?" | Tests the model without asking anyone to describe it |

- **Study the task, not opinions about the system.** People use a model without being able to state it, and asking them to explain one sets the bar too high (Johnson & Henderson 2002). Predictions and behaviour are the evidence.
- **Use their words.** When five people use three words for one thing, take the commonest as the name and keep the others as search synonyms. Method depth is in [research.md](research.md).

## 11. Writing the conceptual model before any screen

After Johnson & Henderson (2002, 2011). It fits on a page, and the whole team owns it.

1. **Purpose.** One sentence: the job story from [flows.md](flows.md) section 1.
2. **Objects.** The things people already think in. Each must make sense in the person's terms; strike anything that exists only for the implementation (a session, a sync job, a record ID).
3. **Attributes** of each object that people care about.
4. **Actions** on each object. Note the actions shared between objects and make them behave identically.
5. **Relationships.** Kind-of, contains, belongs-to; and relative importance: which actions are frequent and which rare.
6. **Metaphors,** if any, each with what it promises (section 5) and where the product knowingly departs from it.
7. **Lexicon.** One name per concept and one concept per name, with the rejected synonyms listed. One person keeps it.
8. **Scenarios.** Write the main tasks as short stories using only words from the lexicon and no interface terms. If a story needs a word that is not in the model, a concept is missing or the implementation is leaking.

Two rules hold it together. **If it is not in the model, the interface may not require people to know it.** And **nobody adds a concept alone:** each new one has to be learnt and can interact with every other, so cost grows much faster than count.

```text
PURPOSE    When I am about to run out of coffee, I want it to arrive without my thinking about it.

OBJECT     ATTRIBUTES                        ACTIONS
Plan       coffee, bag size, every N weeks   change, pause, resume, cancel
Delivery   date, status, address             skip, move date, track
Coffee     name, roast, origin, price        choose for the Plan, rate
Address    recipient, lines, postcode        add, edit, make default

RELATIONS  a Plan produces Deliveries · a Delivery carries one Coffee · a Plan uses one Address
FREQUENT   skip a Delivery, move its date    RARE  cancel the Plan
METAPHOR   none needed; a Delivery behaves like a parcel (it has a date and can be tracked)
LEXICON    Plan (not subscription, membership) · Delivery (not order, shipment) · Skip (not "pause once")
HIDDEN     billing cycle, stock unit, fulfilment batch, the scheduler
SCENARIO   Asha is away next week. She skips her next Delivery. The one after keeps its date.
```

What the page settled before any drawing: pausing belongs to the Plan and skipping to a Delivery, so they are different words in different places; the frequent actions sit on the Delivery, which therefore leads the first view; and four system concepts will never appear in a label or an error. The screens follow: a list and a detail for each object ([flows.md](flows.md) section 2).

## 12. Teaching a model that differs from expectation

Sometimes the difference is the product: no Save button, labels instead of folders, one shared original instead of copies. Then the system image has to teach, in this order of preference:

1. **Start from the nearest known model and state the one difference,** in a sentence, where it first matters: "Changes save as you type. Earlier versions are in History."
2. **Put the model on the screen.** A visible "Saved" beside the title replaces the reassurance of a Save button; a count of who else has it open replaces "my copy".
3. **Let the first action demonstrate it,** on real content or clearly labelled sample content. People start acting at once and do not read first (the paradox of the active user, [psychology.md](psychology.md) section 6), so the lesson has to be inside the action.
4. **Make the old prediction safe.** Where the familiar model would lead to a loss, put an undo there, or a guard written in terms of the difference: "This removes it for everyone, not only for you."
5. **Keep the bridge words.** A search for "folder" finds Labels; "save" finds History.
6. **Do not explain the architecture, and do not rely on a tour** ([guidance.md](guidance.md) section 7).

If the difference exists only for the brand's sake (a new word for a familiar thing), remove it. Novelty in the model is the most expensive kind.

## 13. Signs the model is broken

| Symptom | It usually means | Look at |
| --- | --- | --- |
| The same error, made by different people at the same point | The system image suggests the wrong action. It is not "user error" | Signifiers and mapping at that point (sections 3, 9) |
| "Where did it go?" | An action moved a thing to a place with no name, or the transition misled | Section 7 |
| Support questions that begin "How do I..." about a core task | The gulf of execution | The plan and specify stages (section 2) |
| "Did it work?", repeated submissions, screenshots kept as proof | The gulf of evaluation; persistence is not trusted | The perceive and interpret stages; a visible saved state |
| "What does X mean?"; two names for one thing in tickets | The lexicon is not the person's, or nobody keeps it | Section 11, step 7 |
| The right action lands in the wrong state | A mode | Section 6 |
| A feature used for a job it was not built for | An object is missing from the model | Section 11, step 2 |
| One feature needs a tooltip, a tour and a help article | The model is wrong, and copy cannot repair it | Sections 5 and 12 |

A direct measure: in a test with five people, ask for a prediction before each core action. Fewer than four correct on an action that matters is a model problem (estimate), whatever the task-success figure says.

**Sources.** Norman 1983 ("Some observations on mental models"), 1986 ("Cognitive engineering"), 1988 and 2013 (*The Design of Everyday Things*), 1999, 2008; Hutchins, Hollan & Norman 1985; Shneiderman 1982, 1983; Johnson & Henderson 2002 (*interactions*) and 2011 (*Conceptual Models*); Cooper 1995 (*About Face*); Raskin 2000 (*The Humane Interface*); Sellen, Kurtenbach & Buxton 1992; Robertson et al. 1998; Findlater & McGrenere 2004; Wobbrock, Morris & Wilson 2009; Chapanis & Lindenbaum 1959; NN/g 2017 (Moran). The layer history (LALF 1989, Photoshop 3.0 1994) is from Wikipedia. Cited from the standard literature without being re-read (unverified): Norman & Nielsen 2010; Young 2008.

## 14. Checks

- [ ] A one-page conceptual model exists (objects, attributes, actions, relationships, lexicon) and predates the screens
- [ ] Every noun in the navigation and every label is in the lexicon; no concept has two names and no name two concepts
- [ ] No label, error or setting mentions anything the model lists as hidden
- [ ] Each metaphor in use keeps every promise in its row of the table, or the departure is taught where it first matters
- [ ] Every interactive element has a signifier that does not depend on hover
- [ ] Anything draggable follows the pointer 1:1, can be undone, and has a non-drag and a keyboard alternative
- [ ] Every learnt gesture (swipe, long press, double tap) duplicates a visible control
- [ ] Each transition matches the table: pushes are popped, covers are dismissed, zooms return to their thumbnail
- [ ] Nothing in navigation, menus or toolbars reorders itself; adaptive items sit in a separately labelled area
- [ ] Every action that removes a thing from view names where it went and offers a way back
- [ ] No mode without an indicator at the point of attention; a held mode is used wherever a mode is unavoidable
- [ ] Asked to predict each core action before taking it, at least four people in five are right
