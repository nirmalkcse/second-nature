# Sustaining: systems, practice, ethics and service

*Twenty-seven principles of systems, of how design teams and products age, of design ethics and sustainability, and of services, each with its origin, an evidence grade, the decision it supports in any medium and the way it gets misapplied.*

This volume holds the named ideas that operate above a single screen, page or object: the system a product sits in, the team that makes it, the people it affects and the service around it. Complexity and team laws already graded are in [building.md](building.md) (Gall, Conway, Goodhart, Pareto, Parkinson), groups and commons in [relating.md](relating.md), automation and requisite variety in [operating.md](operating.md); the working rules for page weight are in [../performance.md](../performance.md), for design-system governance in [../systems.md](../systems.md), and for reducing what people must do in [../effort.md](../effort.md). Methods for running an ethics review or a sustainability audit are not here, only the principles behind them.

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Most entries here are frameworks and maxims (C): they organise judgement rather than predict outcomes, and the entry says so.

**Goes further:** [disciplines/service](../disciplines/service.md) (service design) · [disciplines/systems-thinking](../disciplines/systems-thinking.md) (systems thinking).

## Contents

1. Systems: loops, layers and side effects
2. Practice: teams, scope and age
3. Ethics: who design serves and harms
4. Sustainability: material and digital
5. Service: the whole encounter
6. Checks

## 1. Systems: loops, layers and side effects

### Feedback loops (reinforcing and balancing)

**In one line.** A reinforcing loop amplifies change (more members bring more content, which brings more members); a balancing loop pulls a system toward a goal (moderation removes abuse as reports rise); behaviour over time comes from how the two interact, with delays.
**Origin.** Wiener 1948, *Cybernetics* (MIT Press); Forrester 1961, *Industrial Dynamics* (MIT Press); Meadows 2008, *Thinking in Systems* (Chelsea Green).
**Evidence.** A for the mechanism in engineered control systems; C for product and social systems, where loops are drawn from judgement rather than measured.
**Use it to.** Draw the loops before shipping any growth, notification or recommendation feature: name what each loop amplifies, and give every reinforcing loop a balancing one (a daily cap, a stopping cue, a quality threshold). A feed that rewards outrage with reach has no balance.
**Misuse.** Causal-loop diagrams with every arrow drawn and no stated polarity or delay, which explain anything and predict nothing.
**See.** [Places to intervene in a system](#places-to-intervene-in-a-system) · [Stopping cues](wanting.md#stopping-cues) · [Law of requisite variety](operating.md#law-of-requisite-variety)

### Places to intervene in a system

**In one line.** Places to intervene in a system range from weak (constants and parameters) through buffers, flows, delays, feedback loops, information flows and rules, to strong (the system's goals, its paradigm, and the power to transcend paradigms).
**Origin.** Meadows 1999, `Leverage Points: Places to Intervene in a System` (Sustainability Institute), a ranked list of twelve.
**Evidence.** C. A practitioner's ordering from modelling experience; not tested as a ranking.
**Use it to.** Before tuning a button colour to move a metric, ask which level the problem lives at. Showing people their own usage (an information flow, level 6) or changing what the team is rewarded for (rules and goals, levels 5 and 3) usually moves behaviour more than a parameter does.
**Misuse.** Treating the list as a strict ladder; parameters matter when they cross a threshold.
**See.** [Feedback loops](#feedback-loops-reinforcing-and-balancing) · [Goodhart's law](building.md#goodharts-law) · [Nudge, choice architecture and sludge](deciding.md#nudge-choice-architecture-and-sludge)

### Systems archetypes

**In one line.** A few loop structures recur: fixes that fail, shifting the burden, limits to growth, tragedy of the commons, success to the successful, escalation, eroding goals (Kim 1992 calls two of them limits to success and drifting goals); naming one predicts its course.
**Origin.** Senge 1990, *The Fifth Discipline* (Doubleday), building on system dynamics work at MIT.
**Evidence.** C. Diagnostic templates from consulting practice.
**Use it to.** Diagnose product decline: a support chatbot that deflects tickets while complaints rise is "shifting the burden"; a design system whose quality bar slips each release is "eroding goals". Each archetype names its own remedy (fund the fundamental fix; hold the goal fixed).
**Misuse.** Forcing every problem into an archetype after the fact.
**See.** [Tragedy of the commons and social traps](relating.md#tragedy-of-the-commons-and-social-traps) · [Ackoff's law](#ackoffs-law) · [Unintended consequences](#unintended-consequences)

### Ackoff's law

**In one line.** Improving each part of a system separately does not improve the whole, and can make it worse; performance depends on how the parts interact.
**Origin.** Russell Ackoff, talks and writings from the 1970s to the 1990s, with the car built from the "best" parts of every model (reported; no single primary text confirmed this session).
**Evidence.** C. A systems maxim; the design case is shown wherever locally optimised steps produce a worse journey.
**Use it to.** Measure end to end: task completion across a journey, not the conversion of each screen. A sign-up step "optimised" to collect more data can lose people at the next step, and a brand refresh that perfects each touchpoint can break recognition across them.
**Misuse.** Refusing to improve any part until the whole is redesigned.
**See.** [Conceptual integrity](#conceptual-integrity) · [Moments of truth](#moments-of-truth) · [../flows.md](../flows.md)

### Pace layering

**In one line.** Layers of a system change at different speeds (fashion, commerce, infrastructure, governance, culture, nature); the fast layers innovate, the slow ones stabilise, and health depends on letting each keep its pace.
**Origin.** Brand 1994, *How Buildings Learn* (Viking), after Duffy's shearing layers of a building; Brand 1999, *The Clock of the Long Now*; revised in Brand 2018, *Journal of Design and Science*.
**Evidence.** C. An explanatory model, widely adopted in architecture and design-system governance.
**Use it to.** Assign change rates in a design system: brand tokens and naming change rarely and by review, components quarterly, page compositions and campaign art weekly. In a building, a sign system or a brand book, separate what is fixed (structure, mark) from what is swapped (seasonal graphics).
**Misuse.** Letting a fast layer rewrite a slow one (a campaign redefining core colours), or freezing the fast layers so nothing can be tried.
**See.** [Modularity](building.md#modularity) · [Lindy effect](#lindy-effect) · [../systems.md](../systems.md)

### Jevons paradox

**In one line.** Making the use of a resource more efficient can raise total consumption of it, because cheaper use invites more use.
**Origin.** Jevons 1865, *The Coal Question* (Macmillan), on steam engines and coal.
**Evidence.** B. Rebound effects are measured in energy economics; their size varies by sector and is debated, and full backfire is the exception (Sorrell 2009, *Energy Policy* 37).
**Use it to.** Expect lighter pages, cheaper generation and faster sending to produce more pages, images and messages. Pair efficiency with a limit or a default that keeps volume in check: batch notifications, cap auto-generated variants, delete what nobody opens.
**Misuse.** Arguing against efficiency itself; the point is to pair it with a cap. Not to be confused with Jevons's 1871 counting experiment cited in [seeing.md](seeing.md#subitizing).
**See.** [Cradle to cradle](#cradle-to-cradle) · [Sustainable web design guidelines](#sustainable-web-design-guidelines) · [Unintended consequences](#unintended-consequences)

### Unintended consequences

**In one line.** Purposive action has effects nobody intended, from ignorance, error, short horizons and the action changing the conditions it acted on.
**Origin.** Merton 1936, "The unanticipated consequences of purposive social action", *American Sociological Review* 1.
**Evidence.** C. A sociological analysis, borne out case by case rather than measured as a rate.
**Use it to.** Before launch, run a consequence scan: list who else is affected (people who never use it, moderators, people photographed, future maintainers), what happens at ten times the scale, and what a bad actor would do with the feature. Write mitigations into the release, not a later ticket.
**Misuse.** Using unforeseeable consequences as a reason never to act, or as an excuse after foreseeable ones.
**See.** [Value sensitive design](#value-sensitive-design) · [Collingridge dilemma](operating.md#collingridge-dilemma) · [Deceptive patterns (dark patterns)](deciding.md#deceptive-patterns-dark-patterns)

## 2. Practice: teams, scope and age

### Conceptual integrity

**In one line.** A system should reflect one coherent set of design ideas, even at the cost of omitting good features that do not fit; coherence comes from few minds deciding.
**Origin.** Brooks 1975, *The Mythical Man-Month* (Addison-Wesley), which calls it the most important consideration in system design.
**Evidence.** C. Argued from the experience of building OS/360; consistent with later research on consistency, but not measured as such.
**Use it to.** Give a product, identity or publication one owner of its concept and a short written statement of its ideas; reject features, layouts or brand extensions that contradict the statement even when each is good alone.
**Misuse.** A single author who never listens; integrity of concept, not of ego.
**See.** [Consistency (internal and external)](building.md#consistency-internal-and-external) · [Second-system effect and feature creep](building.md#second-system-effect-and-feature-creep) · [../foundations/mindset.md](../foundations/mindset.md)

### Brooks's law

**In one line.** Adding people to a late project makes it later, because newcomers must be trained and communication paths grow faster than headcount.
**Origin.** Brooks 1975, *The Mythical Man-Month*; in the 1995 anniversary edition Brooks himself called the law an oversimplification.
**Evidence.** C. Grounded in arithmetic (n people have n(n−1)/2 pairs) and experience; studies of software projects find the effect real but conditional on the work being divisible and the newcomers' ramp-up.
**Use it to.** When a launch, campaign or rebrand slips, cut scope or move the date before adding designers; if people must be added, add them early, to separable work (an icon set, a print run), with one owner of integration.
**Misuse.** Refusing help on work that splits cleanly, such as producing many independent assets.
**See.** [Iron triangle](#iron-triangle) · [Parkinson's law](building.md#parkinsons-law) · [Conway's law](building.md#conways-law)

### Worse is better

**In one line.** A simple design that is incomplete but easy to build, port and spread can beat a complete, correct one, because it ships, gets used and improves in use.
**Origin.** Gabriel 1989, "Lisp: good news, bad news, how to win big", an essay on why Unix and C spread faster than more complete systems.
**Evidence.** C. An argument from history; Gabriel himself later argued both sides.
**Use it to.** Ship the smallest version that does the core job well and grows: a type scale of five sizes before twelve, a template set of three before thirty, a sign system tested on one floor. Keep the simple version correct where errors cost people.
**Misuse.** Shipping broken or inaccessible work and calling it pragmatic; simplicity of interface, not carelessness of craft.
**See.** [Gall's law](building.md#galls-law) · [KISS and YAGNI](building.md#kiss-and-yagni) · [Back of the dresser](#back-of-the-dresser)

### Iron triangle

**In one line.** Scope, time and cost constrain each other, with quality in the middle: fix two and the third moves, or quality pays.
**Origin.** Attributed to Martin Barnes, a 1969 project-management course (reported).
**Evidence.** C. A planning heuristic; project research adds further dimensions (benefit, satisfaction) but keeps the trade-off.
**Use it to.** Negotiate polish explicitly: when a deadline is fixed, agree in writing which scope goes, so that finish (spacing, motion, proofreading, print checks) is not the silent loser. State the trade in the brief.
**Misuse.** Treating quality as a free fourth variable that absorbs every cut.
**See.** [Brooks's law](#brookss-law) · [Planning fallacy](deciding.md#planning-fallacy) · [../workflows.md](../workflows.md)

### Lindy effect

**In one line.** For things that do not wear out (ideas, conventions, books), the longer something has lasted, the longer it is likely to last.
**Origin.** Goldman 1964, "Lindy's Law", *The New Republic*, on comedians' careers; formalised by Mandelbrot 1982, *The Fractal Geometry of Nature*; extended to non-perishables by Taleb 2012, *Antifragile*.
**Evidence.** C as a rule. It holds where survival times follow a heavy-tailed distribution, which is an assumption to check, not a law of nature.
**Use it to.** Prefer old conventions for the core (the underlined link, the serif text face for long reading, the folded leaflet, the A-series sheet) and spend novelty at the edges, where failure is cheap.
**Misuse.** Rejecting every new form because it is new; the effect describes odds, not merit.
**See.** [Jakob's law](building.md#jakobs-law) · [Pace layering](#pace-layering) · [Diffusion of innovations](building.md#diffusion-of-innovations)

### Not invented here

**In one line.** Stable teams come to undervalue outside ideas and solutions, and their contact with outside information falls as tenure grows.
**Origin.** Katz & Allen 1982, "Investigating the Not Invented Here (NIH) syndrome", *R&D Management* 12, a study of 50 project groups in one R&D facility.
**Evidence.** B. One field study: performance rose with mean group tenure to about 1.5 years and had declined noticeably by five, alongside falling communication with outside sources. The curve is contested: a reanalysis argues it was smoothed from a scatter with no clear trend, and that the study measured decline with tenure rather than the rejection of outside ideas it is cited for (Takahashi & Inamizu 2012, *Annals of Business Administrative Science* 11).
**Use it to.** Adopt platform conventions, open-source components and published standard symbols before drawing your own; rotate reviewers from outside the team; require a written reason to rebuild what a standard already provides.
**Misuse.** Using NIH to shut down work that genuinely differs from what exists.
**See.** [Law of the instrument](building.md#law-of-the-instrument) · [Conway's law](building.md#conways-law) · [Convergence](persuading-images.md#convergence)

### Product life cycle

**In one line.** Products and categories pass through introduction, growth, maturity and decline, and each stage calls for different priorities.
**Origin.** Levitt 1965, "Exploit the product life cycle", *Harvard Business Review*.
**Evidence.** C. The four-stage curve fits some categories and not others; Dhalla & Yuspeh 1976 (*Harvard Business Review*) argued it misleads as a forecast.
**Use it to.** Set design priorities by stage: learnability and a clear promise at introduction; scale and consistency in growth; efficiency for experts, retention and fit-and-finish at maturity; graceful migration and data export in decline.
**Misuse.** Declaring a product "mature" to justify neglect, which then causes the decline.
**See.** [Diffusion of innovations](building.md#diffusion-of-innovations) · [Perpetual intermediates](learning.md#perpetual-intermediates) · [Pace layering](#pace-layering)

### Back of the dresser

**In one line.** Finish the parts nobody is meant to see, because they reveal the maker's standard and often surface later.
**Origin.** Steve Jobs's account of his father finishing the back of a cabinet, in Isaacson 2011, *Steve Jobs* (Simon & Schuster) (reported).
**Evidence.** C. A craft ethic; its payoff is indirect (fewer edge-case failures, trust from those who look).
**Use it to.** Finish the empty, error and loading states, the alt text, the print bleed and the inside of the pack, the PDF tags, the back of the business card, the export file names. Put them on the review checklist so they are not left to taste.
**Misuse.** Polishing hidden detail while visible problems ship; finish follows function.
**See.** [Truth to materials](composing.md#truth-to-materials) · [Worse is better](#worse-is-better) · [../details.md](../details.md)

## 3. Ethics: who design serves and harms

### Value sensitive design

**In one line.** Account for human values throughout design with three linked investigations: conceptual (which values, whose), empirical (how people experience them) and technical (how the design supports or undermines them), including indirect stakeholders.
**Origin.** Friedman 1996, "Value-sensitive design", *Interactions* 3; Friedman & Hendry 2019, *Value Sensitive Design* (MIT Press).
**Evidence.** C. The most developed academic method for values in design; case studies show use, not measured outcomes.
**Use it to.** List direct and indirect stakeholders (a camera's owner and the people it films), name the values at stake (privacy, autonomy, fairness), and record for each feature how the design serves or trades off each value, with evidence from the people affected.
**Misuse.** A values list written once and never tested against the build; designer-chosen values standing in for those of the people affected.
**See.** [Unintended consequences](#unintended-consequences) · [Contextual integrity](relating.md#contextual-integrity) · [Participatory design](#participatory-design)

### Participatory design

**In one line.** The people who will use or be affected by a design take part in making the decisions, not only in being studied.
**Origin.** The Scandinavian tradition of the 1970s and 1980s; Ehn 1988, *Work-Oriented Design of Computer Artifacts*; Schuler & Namioka 1993, *Participatory Design: Principles and Practices* (Erlbaum).
**Evidence.** C. A tradition with many documented projects; benefits are reported in cases, rarely compared with controls.
**Use it to.** For services, public signage, community tools and workplace systems, give affected people a decision role (co-design sessions with real choices, a standing panel, veto on what affects them) and pay them for their time.
**Misuse.** Workshops whose outcome was decided beforehand, which spend people's trust.
**See.** [Design justice](#design-justice) · [Value sensitive design](#value-sensitive-design) · [../methods.md](../methods.md)

### Design justice

**In one line.** Centre the people most harmed by a design and give communities control: judge design by its impact on them, not by the designer's intent.
**Origin.** Design Justice Network Principles (ten principles, last updated 2018); Costanza-Chock 2020, *Design Justice* (MIT Press).
**Evidence.** C. A normative framework, not an empirical claim.
**Use it to.** In research and testing, recruit first the people most likely to be excluded or harmed (by disability, language, income, identity); test defaults, forms, imagery and automated decisions against them; publish who was involved.
**Misuse.** Citing the principles in a deck while recruiting the usual participants.
**See.** [Inclusive design and the curb-cut effect](building.md#inclusive-design-and-the-curb-cut-effect) · [There is no average person](operating.md#there-is-no-average-person) · [../accessibility.md](../accessibility.md)

### Papanek's responsibility of the designer

**In one line.** Designers are responsible for what their work does in the world: design for real needs, including those of poor, disabled and neglected people and of the environment, not only for markets that pay.
**Origin.** Papanek 1971, *Design for the Real World* (Pantheon; Swedish edition 1970).
**Evidence.** C. A moral argument, the founding text of socially responsible design.
**Use it to.** Ask of every brief whom it serves, who is left out and what it costs the environment; set aside part of the work for unmet needs; refuse briefs that only work through deception or harm.
**Misuse.** Moral posture without changing what is made.
**See.** [Design justice](#design-justice) · [Cradle to cradle](#cradle-to-cradle) · [../foundations/mindset.md](../foundations/mindset.md)

### Critical and speculative design

**In one line.** Design objects, scenarios and fictions made to raise questions about possible futures, rather than to solve a present problem or sell.
**Origin.** Dunne & Raby 2001, *Design Noir* (Birkhäuser); Dunne & Raby 2013, *Speculative Everything* (MIT Press).
**Evidence.** C. A practice and a critical stance; its value is judged in debate, not measured.
**Use it to.** Before committing to an AI, data or surveillance feature, make a believable artefact from its future (a notice, a product page, a day in the life) and show it to the people affected to surface objections while the design is still soft.
**Misuse.** Provocation as an end in itself, or a gallery piece standing in for the research a real product needs.
**See.** [Futures cone](#futures-cone) · [Unintended consequences](#unintended-consequences) · [../methods.md](../methods.md)

### Futures cone

**In one line.** Futures widen from the probable through the plausible to the possible, with preferable futures as a value judgement across them; strategy should look beyond the probable.
**Origin.** Hancock & Bezold 1994, "Possible futures, preferable futures", *Healthcare Forum Journal* 37; extended by Voros 2003, "A generic foresight process framework", *Foresight* 5.
**Evidence.** C. A framing device from foresight practice.
**Use it to.** Structure vision and roadmap work: write one probable scenario, two plausible ones and one wild possible one, then state which is preferable and why, and design so the work holds up across them (a brand system that survives a new channel; a service that works if a partner fails).
**Misuse.** Drawing the cone and filling only its centre.
**See.** [Critical and speculative design](#critical-and-speculative-design) · [Planning fallacy](deciding.md#planning-fallacy) · [Collingridge dilemma](operating.md#collingridge-dilemma)

## 4. Sustainability: material and digital

### Cradle to cradle

**In one line.** Design out waste instead of reducing it: materials should circulate as biological nutrients that return safely to soil or technical nutrients that return to industry ("waste equals food").
**Origin.** McDonough & Braungart 2002, *Cradle to Cradle* (North Point Press); a product certification followed.
**Evidence.** C. A design philosophy; life-cycle assessments of certified products vary, and recyclability in principle is not recycling in practice.
**Use it to.** In packaging and print, choose one material or easily separated ones, inks and finishes that do not block recycling, and no lamination on paper meant to be recycled; in digital work, design for long device support and delete data and media when no longer needed.
**Misuse.** "Recyclable" claims for materials that local systems do not collect.
**See.** [Truth to materials](composing.md#truth-to-materials) · [Jevons paradox](#jevons-paradox) · [../media/packaging.md](../media/packaging.md)

### Sustainable web design guidelines

**In one line.** Page weight, media, fonts, third-party scripts, hosting and needless features are environmental choices; lighter, longer-lived services use less energy and hardware.
**Origin.** Web Sustainability Guidelines (WSG), first drafted by the W3C Sustainable Web Design Community Group (September 2023) and now published by the W3C Sustainable Web Interest Group as a Group Note Draft (16 October 2026: not a standard and not endorsed by W3C), in four categories: user-experience design, web development, hosting and infrastructure, business and product strategy; Greenwood 2021, *Sustainable Web Design* (A Book Apart).
**Evidence.** C. Consensus guidelines; per-page carbon figures come from models whose assumptions are disputed, so treat them as comparative, not absolute.
**Use it to.** Set a page-weight budget, serve images at the size shown in modern formats, subset or limit fonts, remove autoplay video, cut unused scripts and trackers, and prefer system UI where it serves. Most rules coincide with speed and accessibility, which makes them easy to justify.
**Misuse.** Publishing a single grams-of-CO2 number as fact; dark mode adopted "for the planet" on screens where it saves little.
**See.** [Jevons paradox](#jevons-paradox) · [../performance.md](../performance.md) · [../media/print-production.md](../media/print-production.md)

## 5. Service: the whole encounter

### Service blueprint and line of visibility

**In one line.** Map a service as the customer's actions, the front-stage contact, the back-stage work and the support processes, separated by a line of visibility, so that failures behind the screen are designed too.
**Origin.** Shostack 1984, "Designing services that deliver", *Harvard Business Review*; developed by Bitner, Ostrom & Morgan 2008, *California Management Review* 50.
**Evidence.** C. A widely used mapping method; reported in cases, not compared experimentally.
**Use it to.** Before redesigning a screen, blueprint the journey it belongs to: what staff, systems and partners must do for each step, where waits and failure points sit, and which of them the person can see. Design the notice, email or call for each invisible step that can fail.
**Misuse.** A blueprint that stops at the front stage, which is a journey map with a new name.
**See.** [Moments of truth](#moments-of-truth) · [Ackoff's law](#ackoffs-law) · [Service recovery paradox](wanting.md#service-recovery-paradox)

### Moments of truth

**In one line.** A few encounters decide how people judge a whole service; design effort pays most there.
**Origin.** Popularised by Carlzon 1987, *Moments of Truth* (Ballinger), on turning round SAS; the term is also credited to Normann's service management writing (reported).
**Evidence.** C. Management practice; consistent with the peak–end findings on remembered experience.
**Use it to.** Identify the moments that make or break trust (the first delivery, the first bill, the first problem, cancellation) and give each the best copy, the fastest response and a named human route. Do not spread effort evenly.
**Misuse.** Polishing the moments the company likes to show (unboxing) while neglecting the ones people fear (refunds).
**See.** [Peak–end rule and duration neglect](attending-remembering.md#peakend-rule-and-duration-neglect) · [Service blueprint and line of visibility](#service-blueprint-and-line-of-visibility) · [Customer effort](#customer-effort)

### Value co-creation (service-dominant logic)

**In one line.** Value is not delivered inside a product; it is created in use, by the customer combining the offering with their own skills and resources.
**Origin.** Vargo & Lusch 2004, "Evolving to a new dominant logic for marketing", *Journal of Marketing* 68.
**Evidence.** C. A theoretical reframing, highly cited in marketing and service research.
**Use it to.** Treat onboarding, documentation, templates, support and community as part of the design, because they decide whether people can create value with what they bought. Ask what the person must bring (data, skill, time) and lower that cost.
**Misuse.** Calling unpaid customer labour "co-creation" to cut service.
**See.** [Self-efficacy](wanting.md#self-efficacy) · [Customer effort](#customer-effort) · [Scaffolding and the zone of proximal development](learning.md#scaffolding-and-the-zone-of-proximal-development)

### Customer effort

**In one line.** In service interactions, how easy it was to get a problem solved predicts loyalty better than exceeding expectations does.
**Origin.** Dixon, Freeman & Toman 2010, "Stop trying to delight your customers", *Harvard Business Review*, introducing the Customer Effort Score (one question on how much effort the person had to make).
**Evidence.** B. Large surveys by the Corporate Executive Board, the authors' firm: industry research, not peer reviewed, and limited to service contacts; critics note that delight still differentiates elsewhere.
**Use it to.** In support, account and billing flows, remove repeat contacts, channel switches and re-entered information first; measure effort after each resolution. Save "delight" for moments that are already easy.
**Misuse.** Applying a service-contact finding to products where the experience itself is the point (a game, a book, a brand campaign).
**See.** [Principle of least effort](acting.md#principle-of-least-effort) · [Kano model](wanting.md#kano-model) · [../effort.md](../effort.md)

## 6. Checks

- [ ] Every growth, notification or recommendation loop in the design names a balancing limit (a cap, a stopping cue or a quality threshold)
- [ ] Metric problems are diagnosed by the level of intervention before parameters are tuned
- [ ] Success is measured end to end across the journey, not per screen or per touchpoint
- [ ] The design system states which layers change slowly (tokens, naming) and who approves changes to them
- [ ] A consequence scan lists indirect stakeholders, ten-times scale and abuse cases, with mitigations in the release
- [ ] The product or identity has one named owner of its concept and a written statement of its ideas
- [ ] When a deadline is fixed, the scope cut is agreed in writing before finish is cut
- [ ] Standard components, platform conventions and tested symbols are used unless a written reason says otherwise
- [ ] Empty, error and loading states, alt text, PDF tags and print bleed are on the review checklist
- [ ] Research and testing recruited people most likely to be excluded or harmed, and records who took part
- [ ] Packs and print use separable materials with no finish that blocks recycling; claims of recyclability match local collection
- [ ] Web work has a page-weight budget and no autoplay video or unused third-party scripts; any carbon figure is labelled as a model estimate
- [ ] The journey is blueprinted to the back stage, with a designed message for each invisible step that can fail
- [ ] The service's moments of truth are named and each has a fast, human route
