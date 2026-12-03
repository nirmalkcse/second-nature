# Building: complexity, systems, convention and process

*Thirty-five laws, maxims and canonical lists about managing complexity, keeping to convention and running the work, each with its origin, an evidence grade, the interface decision it supports and the way it gets misapplied.*

This is the engineering and process volume of the principles encyclopedia. Most entries here are maxims, so the grades run lower than in [seeing.md](seeing.md) or [acting.md](acting.md), and several famous numbers (80/20, 90-9-1, five users) are rules of thumb that must be measured again each time. [../simplicity.md](../simplicity.md), [../consistency.md](../consistency.md), [../disclosure.md](../disclosure.md) and [../studio.md](../studio.md) hold the working methods; entries here give origin and grade and link to them. Perception, memory, judgement, motivation and beauty are in [seeing.md](seeing.md), [attending-remembering.md](attending-remembering.md), [deciding.md](deciding.md), [wanting.md](wanting.md) and [composing.md](composing.md).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the popular claim built on it deserve different marks.

**Goes further:** [designing](designing.md) (design method) · [sustaining](sustaining.md) (systems and practice).

## Contents

1. Complexity, and where it goes
2. Convention and expectation
3. The canonical lists
4. Teams, measures and process
5. Checks

## 1. Complexity, and where it goes

### Tesler's law

**In one line.** Every task has a core of complexity that cannot be removed, only moved between the person and the system.
**Origin.** Larry Tesler's "law of conservation of complexity". His own site dates the original formulation to about 1984, when he was at Apple, which he had joined from Xerox PARC in 1980. It was never published as a paper and is known from an interview in Saffer, *Designing for Interaction* (2006), where he ties it to arguing for Apple's MacApp framework in 1983 to 1985 (reported: read here only in summary). Accounts that place it at Xerox PARC in the mid-1980s have the employer wrong.
**Evidence.** C. An engineering maxim with no measurement behind it. Tognazzini's rider is that people answer a simpler tool by attempting harder tasks.
**Use it to.** Move the work to the side that pays once: infer the card type from its number, the city from the postcode, the time zone from the device. Tesler's own framing sets an engineer's week against a minute a day for a million people.
**Misuse.** Hiding complexity the person needs to control (no override for a wrong inference); calling complexity irreducible before trying to reduce it.
**See.** [Flexibility–usability trade-off](#flexibilityusability-trade-off) · [Convention over configuration](#convention-over-configuration) · [../simplicity.md](../simplicity.md) section 6

### Gall's law

**In one line.** A complex system that works has evolved from a simple system that worked; one designed complex from scratch does not work and cannot be patched into working.
**Origin.** John Gall, *Systemantics* (1975).
**Evidence.** C. An aphorism from a satirical book on how systems fail; consistent with experience of incremental delivery, untested as a law.
**Use it to.** Sequence a design system: ship tokens and five components used by one real screen and grow from there, instead of specifying eighty components before any is in use.
**Misuse.** An excuse never to plan structure. "Simple first" still has to be the right simple thing.
**See.** [Iteration and prototyping](#iteration-and-prototyping) · [Second-system effect and feature creep](#second-system-effect-and-feature-creep) · [KISS and YAGNI](#kiss-and-yagni)

### KISS and YAGNI

**In one line.** Prefer the simplest design that does the job, and do not build for a need that has not arrived.
**Origin.** KISS is credited to Kelly Johnson of Lockheed's Skunk Works (reported). YAGNI, "you aren't gonna need it", comes from Extreme Programming (Beck 1999).
**Evidence.** C. Maxims from engineering practice.
**Use it to.** Refuse speculative options: no theme builder until a second theme exists, no setting for a behaviour nobody has asked to change, one layout until content proves the need for another.
**Misuse.** Skipping accessibility, error states or right-to-left support as "not needed yet". Those are requirements, not speculation.
**See.** [Occam's razor](composing.md#occams-razor) · [Gall's law](#galls-law) · [../simplicity.md](../simplicity.md)

### Second-system effect and feature creep

**In one line.** The successor to a small, successful design tends to be loaded with everything left out the first time, and features accumulate because each is easy to justify alone.
**Origin.** Brooks 1975, *The Mythical Man-Month*, chapter 5. "Creeping featurism" was common usage by the 1980s (Norman 1988).
**Evidence.** B. People choose the feature-rich product before use and prefer the simpler one after using it (Thompson, Hamilton & Rust 2005, "Feature fatigue", *Journal of Marketing Research* 42).
**Use it to.** Give every proposed feature a named job, a usage threshold for keeping it and a place in the hierarchy before design starts; open a version-two redesign with the list of what will be removed.
**Misuse.** Refusing all growth; burying features to look simple while the product still carries their weight.
**See.** [Pareto principle](#pareto-principle) · [Tesler's law](#teslers-law) · [../simplicity.md](../simplicity.md) section 1

### Flexibility–usability trade-off

**In one line.** The more things a design can do, the less well it does any one of them and the harder it is to learn.
**Origin.** Lidwell, Holden & Butler 2003, *Universal Principles of Design*.
**Evidence.** C. A generalisation, though its parts are measured: more options slow choice and more modes raise errors.
**Use it to.** Match flexibility to how well the need is known: a dedicated control for a known, frequent job (a list of date-range presets), a flexible one (a query builder) only where needs truly vary, placed behind the specific one.
**Misuse.** One configurable component with thirty properties standing in for five clear ones; a "customise everything" settings page in place of a decision.
**See.** [Progressive disclosure](#progressive-disclosure) · [Tesler's law](#teslers-law) · [../components.md](../components.md)

### Progressive disclosure

**In one line.** Show the few things most people need first, and the rest on request.
**Origin.** No single author on record. The Xerox Star's property sheets used what its designers called progressive disclosure (Johnson et al. 1989, "The Xerox Star: a retrospective"); the experimental support is IBM's work on reduced "training wheels" systems (Carroll & Carrithers 1984, *Communications of the ACM* 27); the standard statement for practice is Nielsen 2006.
**Evidence.** B. Newcomers on a reduced system learned faster and spent less time in error states. Nothing shows that hiding features helps people who already know a product.
**Use it to.** Split a settings screen or a print dialog into a first level that completes the common task and one clearly labelled second level. Two levels, not four.
**Misuse.** Hiding what people need weekly; a second level with no visible door; taking it as proof that less on screen is always better.
**See.** [Flexibility–usability trade-off](#flexibilityusability-trade-off) · [../disclosure.md](../disclosure.md) · [../simplicity.md](../simplicity.md) section 5

### Modularity

**In one line.** Divide a system into parts that hide their internals behind small, stable interfaces, so that each can change without breaking the rest.
**Origin.** Simon 1962, "The architecture of complexity" (near-decomposable systems); Parnas 1972, "On the criteria to be used in decomposing systems into modules", *Communications of the ACM* 15 (information hiding).
**Evidence.** B. Well supported in software engineering and organisation research; the cost is overhead at the seams.
**Use it to.** Layer a design system as tokens, components and patterns: a component owns all its states and exposes a few semantic properties, and no screen reaches inside it to restyle.
**Misuse.** Modules cut along the organisation chart; components so granular that every screen reassembles the same six parts by hand.
**See.** [DRY and the wrong abstraction](#dry-and-the-wrong-abstraction) · [Conway's law](#conways-law) · [../consistency.md](../consistency.md) sections 2 and 3

### DRY and the wrong abstraction

**In one line.** Every piece of knowledge should have one authoritative representation, but a shared abstraction made too early costs more than the duplication it removed.
**Origin.** DRY ("don't repeat yourself"): Hunt & Thomas 1999, *The Pragmatic Programmer*. The counterweight is Sandi Metz's 2016 essay "The wrong abstraction".
**Evidence.** C. Two practice maxims that pull in opposite directions; the skill is in the timing.
**Use it to.** Put each design decision in one token (one accent, one radius scale, one spring) and reference it everywhere; extract a shared component on the third real use, not the first.
**Misuse.** Merging two components that merely look alike today; a token for every one-off value, which is repetition with extra steps.
**See.** [Modularity](#modularity) · [Consistency (internal and external)](#consistency-internal-and-external) · [../consistency.md](../consistency.md) section 2

### Redundancy and factor of safety

**In one line.** Carry critical information and functions by more than one means, and build in more margin than the expected case needs.
**Origin.** Engineering practice; as design principles in Lidwell, Holden & Butler 2003.
**Evidence.** A in engineering and perception: a redundant signal survives the loss of one channel, and one channel is often lost. About 8% of men of European descent have a colour-vision deficiency (Birch 2012).
**Use it to.** Carry status by colour plus icon plus text (WCAG 2.2, SC 1.4.1); lay out for strings 30 to 40% longer than the English and for names longer than any in the test data (estimate); keep a local draft as well as the server copy.
**Misuse.** Redundancy that becomes noise (three confirmations of one event); duplicated controls that drift out of step.
**See.** [POUR (WCAG's four principles)](#pour-wcags-four-principles) · [Forgiveness and undo](acting.md#forgiveness-and-undo) · [../details.md](../details.md) section 3

## 2. Convention and expectation

### Jakob's law

**In one line.** People spend most of their time on other products, so they expect yours to work the way those do.
**Origin.** Jakob Nielsen, "End of web design", Alertbox, July 2000.
**Evidence.** B. A maxim resting on well-documented transfer of learning; in NN/g's testing, returning to the home page was markedly harder when the logo was centred instead of at the leading edge (NN/g 2016).
**Use it to.** Keep the conventions that carry navigation and input: logo at the leading edge linking home, search where the platform puts it, the basket at the top trailing corner, standard form controls and system gestures.
**Misuse.** An excuse never to improve, or to copy a competitor's mistakes. Convention governs how things are operated, not how they look.
**See.** [Most advanced yet acceptable (MAYA)](composing.md#most-advanced-yet-acceptable-maya) · [Consistency (internal and external)](#consistency-internal-and-external) · [../psychology.md](../psychology.md) section 2

### Consistency (internal and external)

**In one line.** The same thing should look and behave the same within a product (internal) and in line with the platform and the wider world (external).
**Origin.** A founding guideline of interface design (Smith & Mosier 1986; Apple's 1987 guidelines). The standing critique is Grudin 1989, "The case against user interface consistency", *Communications of the ACM* 32.
**Evidence.** B. Consistency speeds learning through transfer, but Grudin shows it is not a goal in itself: fitting the person's task can require inconsistency in the interface.
**Use it to.** Resolve conflicts in a fixed order: match the platform for operation (gestures, standard controls), the product's own system for appearance, and break either only where the task demonstrably differs.
**Misuse.** Enforcing sameness on things that do different jobs; keeping a bad pattern because it is everywhere.
**See.** [Jakob's law](#jakobs-law) · [Muscle memory and spatial consistency](acting.md#muscle-memory-and-spatial-consistency) · [../consistency.md](../consistency.md)

### Principle of least astonishment

**In one line.** A component should behave the way most people who use it expect; where expectation and logic differ, follow expectation.
**Origin.** Programming-language folklore with no single author, in circulation by the late 1960s (reported: discussions of PL/I).
**Evidence.** C. A maxim; its measured cousin is transfer of learning.
**Use it to.** Name and scope actions so that their effect is predictable: "Save" does not also publish, Enter never triggers the destructive option, one swipe does not archive in one list and delete in another.
**Misuse.** Designing for the team's expectations and calling them everyone's. Whose astonishment is an empirical question: ask newcomers to predict what a control will do.
**See.** [Consistency (internal and external)](#consistency-internal-and-external) · [Hyrum's law](#hyrums-law) · [Modes and mode errors](acting.md#modes-and-mode-errors)

### Convention over configuration

**In one line.** Make the common case need no decisions by choosing sensible defaults, and ask for configuration only where the need really differs.
**Origin.** Popularised by David Heinemeier Hansson with Ruby on Rails (2004).
**Evidence.** C as an engineering maxim; A for its premise that defaults are mostly kept (Johnson & Goldstein 2003).
**Use it to.** Make the zero-configuration path correct: a component whose default size, variant and behaviour suit most uses, a new project that starts with working settings, a form prefilled from what is already known.
**Misuse.** Conventions nobody wrote down, which become traps; defaults chosen for the business against the person's interest.
**See.** [Tesler's law](#teslers-law) · [Default effect](deciding.md#default-effect) · [KISS and YAGNI](#kiss-and-yagni) · [../simplicity.md](../simplicity.md) section 6

### Krug's first law

**In one line.** A page should be self-evident: people should be able to use it without stopping to work out what things mean.
**Origin.** Steve Krug, *Don't Make Me Think* (2000; 3rd ed. 2014).
**Evidence.** C. A practitioner's maxim drawn from usability testing, consistent with the measured cost of a mental step (about 1.35 s in the keystroke-level model).
**Use it to.** Remove question marks: label a button with its outcome ("Add to basket", not a clever phrase), make links look like links, name navigation by its contents.
**Misuse.** Applying it to the subject matter. An interface for analysis or learning should remove incidental thought, not the thinking the person came to do.
**See.** [Signifier](acting.md#signifier) · [Keystroke-level model and GOMS](acting.md#keystroke-level-model-and-goms) · [../simplicity.md](../simplicity.md) section 8

### Hyrum's law

**In one line.** With enough users, every observable behaviour of a system will be depended on by somebody, whatever was promised.
**Origin.** Hyrum Wright at Google; set out in Winters, Manshreck & Wright, *Software Engineering at Google* (2020).
**Evidence.** C. An observation from maintaining interfaces between programs at scale; anyone who has moved a button has met the version for people.
**Use it to.** Treat positions, shortcuts, tab order, export formats and even quirks as contracts: before changing one, measure who uses it, announce the change and keep the old behaviour available for a period.
**Misuse.** Freezing the product. The law argues for measured, announced change, not for none.
**See.** [Chesterton's fence](#chestertons-fence) · [Muscle memory and spatial consistency](acting.md#muscle-memory-and-spatial-consistency)

### Chesterton's fence

**In one line.** Do not remove something until you know why it was put there.
**Origin.** G. K. Chesterton, *The Thing* (1929), in the chapter "The drift from domesticity".
**Evidence.** C. A rule of prudence.
**Use it to.** Before deleting a field, a confirmation step or an odd exception in a redesign, find its reason in the commit history, the support tickets or the person who added it; then remove it with the reason recorded.
**Misuse.** Keeping everything because a reason might exist. Once the reason is found to be dead, take the fence down.
**See.** [Hyrum's law](#hyrums-law) · [Less is more, and less but better](composing.md#less-is-more-and-less-but-better)

### Progressive enhancement and graceful degradation

**In one line.** Build the essential function on the most widely supported base and layer improvements on top, so that a missing capability removes polish, not function.
**Origin.** Progressive enhancement: Steven Champeon & Nick Finck, SXSW Interactive, March 2003. Graceful degradation is the older fault-tolerance term for a system that keeps partial function after a failure.
**Evidence.** C, with supporting data: in GOV.UK's 2013 measurement, 1.1% of visits did not receive the JavaScript enhancement, mostly through failed loads and not through disabled scripting.
**Use it to.** Ship each new platform feature inside a support test over a working fallback: `@supports (corner-shape: squircle)` over an ordinary radius, a view transition over an instant swap, a form that still submits without script.
**Misuse.** "Works in the newest Chromium" presented as done; a fallback so reduced that the task cannot be completed.
**See.** [POUR (WCAG's four principles)](#pour-wcags-four-principles) · [../platforms/web.md](../platforms/web.md) · [../toolkit.md](../toolkit.md) section 2

## 3. The canonical lists

### Dieter Rams's ten principles

**In one line.** Good design is innovative, useful, aesthetic, understandable, unobtrusive, honest, long-lasting, thorough to the last detail, environmentally friendly, and as little design as possible.
**Origin.** Dieter Rams, formulated from the late 1970s while he led design at Braun; published by Vitsœ.
**Evidence.** C. One designer's criteria: valuable as a statement of values, not as findings.
**Use it to.** Run a final review as ten yes-or-no questions. "Honest" and "thorough" catch what other lists miss: a control that promises more than it does, an empty state nobody finished.
**Misuse.** Treating "as little design as possible" as a style (white, grey, thin type) instead of a discipline; quoting the list as evidence.
**See.** [Less is more, and less but better](composing.md#less-is-more-and-less-but-better) · [../studio.md](../studio.md) · [../apple-lineage.md](../apple-lineage.md)

### Shneiderman's eight golden rules

**In one line.** Strive for consistency; seek universal usability (originally: shortcuts for frequent users); offer informative feedback; design dialogues to yield closure; prevent errors; permit easy reversal of actions; keep users in control; reduce short-term memory load.
**Origin.** Ben Shneiderman, *Designing the User Interface* (1986; 6th ed. 2016).
**Evidence.** C. Distilled from practice and research by an author of much of that research; not validated as a set.
**Use it to.** Check the rules other lists lack: does each multi-step task close with a clear "done", and does the person, not the system, initiate each action?
**Misuse.** Auditing by counting violations without watching anyone use the thing.
**See.** [Nielsen's ten heuristics](#nielsens-ten-heuristics) · [Direct manipulation](acting.md#direct-manipulation) · [../review.md](../review.md)

### Nielsen's ten heuristics

**In one line.** Ten rules for inspecting an interface: visibility of system status; match with the real world; user control and freedom; consistency and standards; error prevention; recognition over recall; flexibility and efficiency; aesthetic and minimalist design; recovery from errors; help and documentation.
**Origin.** Molich & Nielsen 1990 (nine heuristics); the ten came from a factor analysis of 249 usability problems in Nielsen 1994, "Enhancing the explanatory power of usability heuristics" (CHI '94).
**Evidence.** B for the list as a summary of real problems. B to C for the method: different evaluators find substantially different problems (the evaluator effect: Hertzum & Jacobsen 2001).
**Use it to.** Structure a quick expert review before testing: three to five reviewers working alone, each finding tagged with a heuristic and a severity, then merged.
**Misuse.** A heuristic review in place of testing with people; one reviewer's list presented as the product's problems.
**See.** [Five-user rule](#five-user-rule) · [Visibility of system status](acting.md#visibility-of-system-status) · [Recognition over recall](attending-remembering.md#recognition-over-recall) · [../review.md](../review.md)

### Tognazzini's first principles

**In one line.** A long working list from an early Apple interface designer, including anticipation, autonomy, defaults, discoverability, efficiency of the user, explorable interfaces, Fitts's law, latency reduction and protecting people's work.
**Origin.** Bruce Tognazzini, "First principles of interaction design", asktog.com (revised and expanded 2014).
**Evidence.** C. Expert practice; several items cite measured results.
**Use it to.** Cover what the shorter lists omit: measure the person's time, not the system's; bring the information and tools a step needs to that step; never lose work.
**Misuse.** Treating a personal, opinionated list as a standard.
**See.** [Nielsen's ten heuristics](#nielsens-ten-heuristics) · [Fitts's law](acting.md#fittss-law) · [../sources.md](../sources.md)

### Universal design's seven principles

**In one line.** Equitable use; flexibility in use; simple and intuitive use; perceptible information; tolerance for error; low physical effort; size and space for approach and use.
**Origin.** Connell, Jones, Mace and colleagues, *The Principles of Universal Design*, version 2.0, Center for Universal Design, North Carolina State University, 1997. The term is Ron Mace's (1985).
**Evidence.** C as a framework, written for buildings and products; the needs it addresses are measured.
**Use it to.** Test one design against the range of people, not an average: can it be used with one hand, without colour, without sound, at 200% text size, slowly, and after an error?
**Misuse.** Reading "universal" as one identical experience for all. Equivalent use sometimes needs alternatives: captions, a keyboard path.
**See.** [POUR (WCAG's four principles)](#pour-wcags-four-principles) · [Inclusive design and the curb-cut effect](#inclusive-design-and-the-curb-cut-effect) · [../cognition.md](../cognition.md) section 12

### POUR (WCAG's four principles)

**In one line.** Content must be perceivable, operable, understandable and robust.
**Origin.** W3C, Web Content Accessibility Guidelines 2.0 (2008); unchanged through 2.1 (2018) and 2.2 (2023).
**Evidence.** A as a standard: normative, testable success criteria, referenced by law in many places. Conformance is a floor. Automated checks cover only part of the criteria, and passing them does not show that a person can finish a task.
**Use it to.** Organise an accessibility pass by principle: text alternatives and contrast (perceivable); keyboard, focus and target size (operable); labels, errors and predictability (understandable); valid semantics and names for assistive technology (robust).
**Misuse.** Treating an automated score as conformance, or conformance as usability.
**See.** [Universal design's seven principles](#universal-designs-seven-principles) · [../cognition.md](../cognition.md) section 12 · [../platforms/web.md](../platforms/web.md)

### Inclusive design and the curb-cut effect

**In one line.** Designing with people at the edges of ability produces solutions that help many more: the pavement ramp cut for wheelchairs also serves prams, trolleys and suitcases.
**Origin.** "Inclusive design" came from the United Kingdom in the 1990s (Coleman, Royal College of Art); Microsoft's 2016 toolkit added permanent, temporary and situational disability. The "curb-cut effect" was popularised by Blackwell 2017, *Stanford Social Innovation Review*.
**Evidence.** B. Well documented in cases, such as captions used by many people who are not deaf; a pattern, not a guarantee.
**Use it to.** Recruit and test first with people who have a permanent constraint (one hand, low vision, no sound), then check who else gains: the same fix serves a parent holding a child and a person in bright sun.
**Misuse.** Justifying accessibility only by its benefit to the majority. The requirement stands without it.
**See.** [Universal design's seven principles](#universal-designs-seven-principles) · [POUR (WCAG's four principles)](#pour-wcags-four-principles)

## 4. Teams, measures and process

### Pareto principle

**In one line.** A small share of causes usually accounts for a large share of effects.
**Origin.** Pareto's 1896 observation on the distribution of wealth; generalised and named by Juran in 1951 ("the vital few and the trivial many").
**Evidence.** A that usage, defects and revenue are heavy-tailed. D for "80/20" as a number: the split has to be measured each time.
**Use it to.** Instrument first, then optimise the few paths that carry most use: put the top handful of commands on the surface and tune their targets, speed and wording before touching the long tail.
**Misuse.** Deleting the "unused 80%": different people use different parts of the tail, and recovery and accessibility features live there. Quoting 80/20 as a finding.
**See.** [Participation inequality (90-9-1)](#participation-inequality-90-9-1) · [Desire lines](acting.md#desire-lines) · [../psychology.md](../psychology.md) section 2

### Parkinson's law

**In one line.** Work expands to fill the time available for its completion.
**Origin.** C. Northcote Parkinson, "Parkinson's law", *The Economist*, 19 November 1955: a satirical essay on the growth of the British civil service.
**Evidence.** C for the law as stated: it was written as satire, not research. B for one narrow part of it: in small laboratory experiments people given surplus time worked more slowly, on that task or the one after it (Aronson & Landy 1967; Bryan & Locke 1967; Brannon, Hershberger & Brock 1999, with two exact replications). Nothing grander is supported.
**Use it to.** Time-box open-ended design work: a fixed number of critique rounds, a one-day limit on a prototype question, a stated length for a workshop.
**Misuse.** Artificial deadlines and countdown timers aimed at the people using the product. The essay says nothing about interfaces.
**See.** [Law of triviality (bikeshedding)](#law-of-triviality-bikeshedding) · [../studio.md](../studio.md) section 5 · [../psychology.md](../psychology.md) section 2

### Law of triviality (bikeshedding)

**In one line.** A group spends time on an item in inverse proportion to its cost and difficulty, because everyone can hold an opinion on the trivial one.
**Origin.** Parkinson 1957, *Parkinson's Law*, in the chapter on high finance: a reactor approved in minutes, a bicycle shed debated at length. "Bikeshedding" comes from a 1999 FreeBSD mailing-list post by Poul-Henning Kamp.
**Evidence.** C. Satire that practitioners recognise; no measurement.
**Use it to.** Order a design review by risk: flows, structure and states first, with colour and corner radius settled by the token set or by one named owner.
**Misuse.** Dismissing every objection to a detail as bikeshedding. Details are where finish lives; they need an owner, not a committee.
**See.** [Parkinson's law](#parkinsons-law) · [../studio.md](../studio.md) sections 2 and 6

### Conway's law

**In one line.** A system's structure comes to mirror the communication structure of the organisation that built it.
**Origin.** Melvin Conway, "How do committees invent?", *Datamation*, April 1968; named by Brooks in *The Mythical Man-Month* (1975).
**Evidence.** B. The "mirroring hypothesis" held in most of the studies reviewed by Colfer & Baldwin 2016, and in MacCormack, Rusnak & Baldwin's 2012 comparison of products from tightly and loosely coupled organisations.
**Use it to.** Audit navigation and settings for the organisation chart: sections named after departments, two search boxes from two teams, a flow whose style changes at a team boundary. Restructure around the person's tasks.
**Misuse.** Fatalism. The corollary is to arrange teams around the experience wanted.
**See.** [Modularity](#modularity) · [../consistency.md](../consistency.md) section 9 · [../flows.md](../flows.md) section 2

### Goodhart's law

**In one line.** When a measure becomes a target, it stops being a good measure.
**Origin.** Charles Goodhart 1975, on monetary targets; the familiar wording is Marilyn Strathern's (1997). Campbell's law (1976) says the same of social indicators.
**Evidence.** B. Documented repeatedly in economics, education and health; in products, engagement targets met by notifications and friction are the familiar case.
**Use it to.** Pair every target metric with a counter-metric and a look at behaviour: sign-ups with 30-day retention and refund rate, time on task with success rate, clicks with task completion.
**Misuse.** Abandoning measurement. The law is a reason to measure more than one thing and to watch people directly.
**See.** [Performance versus preference](#performance-versus-preference) · [../engagement.md](../engagement.md) section 14 · [../flows.md](../flows.md) section 10

### Law of the instrument

**In one line.** Given a hammer, everything looks like a nail: people over-apply the tool they know.
**Origin.** Abraham Kaplan, *The Conduct of Inquiry* (1964); Maslow's hammer-and-nail wording is from *The Psychology of Science* (1966).
**Evidence.** C as stated. The related Einstellung effect, in which a known method blocks a better one (Luchins 1942), is A.
**Use it to.** Choose the control and the method by the job: not every collection is a grid of cards, not every question an A/B test, not every decision a modal. Start from the task, not from the kit.
**Misuse.** Rejecting standard components for novelty's sake. The familiar tool is often right, just not always.
**See.** [Jakob's law](#jakobs-law) · [Iteration and prototyping](#iteration-and-prototyping) · [../components.md](../components.md)

### Performance versus preference

**In one line.** The design people say they prefer is not always the one they perform best with.
**Origin.** Bailey 1993; Nielsen & Levy 1994, "Measuring usability: preference vs. performance", *Communications of the ACM* 37; as a design principle in Lidwell, Holden & Butler 2003.
**Evidence.** B. Across the 113 paired comparisons Nielsen & Levy pooled, preference and performance correlated at about 0.44, so they disagreed in a substantial minority of cases; stated preference also leans towards whatever the interviewer seems to have built (Dell et al. 2012).
**Use it to.** Collect both, separately: success, time and errors from observation, preference from a rating afterwards. Where they conflict, weight performance in a tool used for work and preference in a product chosen for pleasure.
**Misuse.** Shipping the favourite of a focus group untested; dismissing preference, which decides whether a product is chosen at all.
**See.** [Aesthetic–usability effect](composing.md#aestheticusability-effect) · [Expectation effect](composing.md#expectation-effect) · [Goodhart's law](#goodharts-law)

### Five-user rule

**In one line.** Testing with about five people finds most of the usability problems that group would ever find, so run several small tests instead of one large one.
**Origin.** Virzi 1992 (*Human Factors* 34); Nielsen & Landauer 1993, "A mathematical model of the finding of usability problems" (INTERCHI '93): problems found = N(1 − (1 − L)ⁿ), with L averaging 31% across their projects. Popularised by Nielsen in 2000.
**Evidence.** B. The formula is sound and the 31% is an average: random sets of five found between 55% and 99% of known problems (Faulkner 2003), and on large e-commerce sites five found about a third (Spool & Schroeder 2001). It concerns finding problems in one homogeneous group, not measuring rates.
**Use it to.** Budget research as rounds of about five per distinct audience, with fixes between rounds; when the output is a number (a success rate, a time), calculate the sample instead, typically tens of people per variant.
**Misuse.** "Five is enough" for a quantitative claim, for several audiences at once, or as a reason to stop after one round.
**See.** [Iteration and prototyping](#iteration-and-prototyping) · [Nielsen's ten heuristics](#nielsens-ten-heuristics) · [../flows.md](../flows.md) section 10

### Participation inequality (90-9-1)

**In one line.** In open communities most people only read, a few contribute occasionally and a very few produce most of the content.
**Origin.** Jakob Nielsen, "The 90-9-1 rule for participation inequality", Alertbox, October 2006, drawing on Will Hill's work at Bellcore in the early 1990s and on Whittaker et al.'s study of Usenet, where the most active 3% of posters wrote 25% of messages.
**Evidence.** A for heavy-tailed participation. C for the split itself, which Nielsen offered as a rule of thumb and which varies by platform: he gave 99.8, 0.2 and 0.003 for Wikipedia.
**Use it to.** Design for the reading majority (ranking, summaries, search) and lower the cost of the smallest contribution: a reaction, a one-tap rating, editing instead of creating. Treat reviews and comments as a biased sample.
**Misuse.** Reading contributors' feedback as the community's view; trying to "convert lurkers" by nagging.
**See.** [Pareto principle](#pareto-principle) · [Diffusion of innovations](#diffusion-of-innovations) · [../engagement.md](../engagement.md)

### Diffusion of innovations

**In one line.** New things spread through a population along an S-curve, at a rate set largely by five perceived attributes: relative advantage, compatibility, complexity, trialability and observability.
**Origin.** Everett Rogers, *Diffusion of Innovations* (1962; 5th ed. 2003), building on Ryan & Gross's 1943 study of hybrid seed corn.
**Evidence.** B. One of the most studied frameworks in social science. The adopter categories (innovators 2.5%, early adopters 13.5%, and so on) are cuts of a normal curve by definition, not discoveries, and Moore's "chasm" (1991) is a marketing thesis, not part of Rogers.
**Use it to.** Design a feature's introduction around the attributes: let it be tried without commitment or migration, import what people already have, and make its results visible to others.
**Misuse.** Labelling individuals "laggards"; assuming adoption is inevitable given time.
**See.** [Most advanced yet acceptable (MAYA)](composing.md#most-advanced-yet-acceptable-maya) · [Jakob's law](#jakobs-law) · [../guidance.md](../guidance.md) section 7

### Iteration and prototyping

**In one line.** Quality comes from repeated cycles of making, testing and changing, begun early with the cheapest artefact that can answer the question.
**Origin.** Gould & Lewis 1985, "Designing for usability: key principles and what designers think", *Communications of the ACM* 28: early focus on users, empirical measurement, iterative design.
**Evidence.** A to B. Measured usability improved by a median of 38% per iteration across four case studies (Nielsen 1993); designers who prototyped alternatives in parallel produced better-performing results than those who refined one (Dow et al. 2010); low-fidelity prototypes surfaced about as many problems as high-fidelity ones (Virzi, Sokolov & Karis 1996).
**Use it to.** Plan at least two test-and-fix rounds into any new flow, begin with two or three directions that differ in kind, and state the one question each prototype exists to answer.
**Misuse.** Iterating on a single idea from the start, which polishes a local maximum; "we will iterate" as a reason to ship something untested.
**See.** [Five-user rule](#five-user-rule) · [Gall's law](#galls-law) · [../studio.md](../studio.md) sections 2 and 5

## 5. Checks

- [ ] Every value the system infers (card type, time zone, a default) is shown and can be overridden
- [ ] The first level of each settings or options screen completes the common task, and there are no more than two levels
- [ ] Every status is carried by at least two of colour, icon and text
- [ ] The layout holds with the longest real string and at 200% text size
- [ ] Navigation sections are named for tasks or contents, not for departments or teams
- [ ] Each new platform feature sits inside a support test over a fallback that still completes the task
- [ ] Each component is correct and accessible with no configuration
- [ ] Changes to the position, order or shortcut of an existing control are listed in the release notes, with usage data
- [ ] Anything removed in a redesign has its original reason on record
- [ ] Each target metric has a named counter-metric
- [ ] Research is planned as rounds of about five per audience for finding problems, with a calculated sample for any number quoted
- [ ] No rationale quotes 80/20, 90-9-1 or adopter percentages as measurements of this product
- [ ] An expert review used one named list and more than one reviewer working alone, and was followed by testing with people
