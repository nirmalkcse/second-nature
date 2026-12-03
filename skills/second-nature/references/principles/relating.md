# Relating: people together, and play

*Twenty-three principles of communication, collaboration, privacy, group behaviour and play, each with its origin, an evidence grade, the decision it supports in any medium and the way it gets misapplied.*

This volume holds what happens when a design serves more than one person at a time: messages, shared workspaces, communities, networks and games. Social influence on choice (social proof, authority, reciprocity) is in [deciding.md](deciding.md), norms and liking in [judging.md](judging.md), and motivation, gamification, social comparison and streaks in [wanting.md](wanting.md); come here for the group itself. The build detail for honest engagement is in [../engagement.md](../engagement.md), and game interfaces in [../platforms/games-consoles-os.md](../platforms/games-consoles-os.md). Persuasion and compulsion mechanics appear only so they can be recognised and refused.

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the design rule built on it deserve different marks. Most game-design entries are frameworks from practice (C): they name what a designer controls, they do not predict outcomes.

**Goes further:** [disciplines/collaboration](../disciplines/collaboration.md) (collaboration in practice).

## Contents

1. Communication and collaboration
2. Privacy
3. Groups, crowds and networks
4. Play and games
5. Checks

## 1. Communication and collaboration

### Common ground and grounding

**In one line.** People in conversation keep adding evidence that they understand each other until both believe it is good enough for the purpose, and the medium sets how cheap that evidence is.
**Origin.** Clark & Brennan 1991, "Grounding in communication", in Resnick, Levine & Teasley (eds), *Perspectives on Socially Shared Cognition* (APA); Clark & Wilkes-Gibbs 1986, "Referring as a collaborative process", *Cognition* 22.
**Evidence.** B. The collaborative model of reference is well supported in laboratory tasks (partners' descriptions of the same figures shorten sharply with repetition); the analysis of media by grounding constraints (copresence, visibility, audibility, simultaneity, reviewability, revisability and others) is a framework rather than a measured model.
**Use it to.** Give every channel cheap ways to show understanding: delivery and read states, a typing indicator, a reaction instead of a reply, a quoted reply in threads. Have an AI assistant or a support agent restate the request before a costly action ("Booking two rooms for 3 to 5 May, correct?").
**Misuse.** Read receipts forced on people who did not choose to send them; confirmations on every trivial step, which turns grounding into friction.
**See.** [Feedback and feedforward](acting.md#feedback-and-feedforward) · [Media richness theory](#media-richness-theory) · [../ai-interfaces.md](../ai-interfaces.md)

### Media richness theory

**In one line.** Ambiguous (equivocal) messages need rich channels with fast feedback and many cues; routine ones are better sent through lean ones.
**Origin.** Daft & Lengel 1986, "Organizational information requirements, media richness and structural design", *Management Science* 32.
**Evidence.** C. The ranking of media by richness is intuitive, but the central claim that matching richness to equivocality improves outcomes failed a direct test: in Dennis & Kinney 1998 (*Information Systems Research* 9) matching did not improve decision quality, time, consensus or satisfaction.
**Use it to.** Choose the channel by how much interpretation the message needs: a status change as a notification, a decision with trade-offs as a short call or a written brief with room for questions, bad news to a person in person or by voice. Offer an escalation path from the lean channel to the rich one.
**Misuse.** Treating video as always better; people do well in text when they have time and shared context, and text leaves a record.
**See.** [Common ground and grounding](#common-ground-and-grounding) · [../writing.md](../writing.md) · [../feedback.md](../feedback.md)

### Social translucence

**In one line.** Shared systems work better when people can see one another's activity (visibility), are aware of it, and know that others can see theirs (accountability).
**Origin.** Erickson & Kellogg 2000, "Social translucence: an approach to designing systems that support social processes", *ACM Transactions on Computer-Human Interaction* 7.
**Evidence.** C. A design framework built from the authors' own systems and observation; widely adopted, and the reason "translucent" rather than "transparent" is that some activity should stay private.
**Use it to.** Show presence and recent activity in shared spaces (who is in the document, who edited last, who has seen the post) at a coarse grain, so people adjust their behaviour without being watched in detail. Make the person aware of what others can see of them.
**Misuse.** Fine-grained surveillance in the name of awareness (keystroke counts, live location by default); visibility that runs one way, from staff to manager only.
**See.** [Workspace awareness](#workspace-awareness) · [Spotlight effect](judging.md#spotlight-effect) · [Contextual integrity](#contextual-integrity)

### Workspace awareness

**In one line.** People working together in a shared space need to know who is there, what they are doing and where they are working, and good groupware gathers that for them.
**Origin.** Dourish & Bellotti 1992, "Awareness and coordination in shared workspaces", CSCW '92; Gutwin & Greenberg 2002, "A descriptive framework of workspace awareness for real-time groupware", *Computer Supported Cooperative Work* 11.
**Evidence.** C. A descriptive framework (who, what, where, plus history) drawn from observation and earlier studies; it names what to show rather than predicting how much it helps.
**Use it to.** In any multiplayer canvas or document, show each collaborator's cursor or selection in their own colour with their name, a list of who is present, the place each person is working, and a light trail of recent changes. On a slide or a printed plan, mark owners beside sections.
**Misuse.** Live cursors that flood a small canvas, or awareness without a way to go quiet (a focus mode, hiding others' cursors).
**See.** [Social translucence](#social-translucence) · [Visibility of system status](acting.md#visibility-of-system-status) · [Interruption and resumption](attending-remembering.md#interruption-and-resumption)

### Grudin's groupware challenges

**In one line.** Group tools fail when the people who must do extra work are not the people who benefit, when too few people use them to be worth it, and when they disrupt how the group already works.
**Origin.** Grudin 1988, "Why CSCW applications fail", CSCW '88; Grudin 1994, "Groupware and social dynamics: eight challenges for developers", *Communications of the ACM* 37.
**Evidence.** C. Case analyses of shared calendars, project tools and other systems, confirmed by decades of failed rollouts rather than by controlled study.
**Use it to.** For each shared feature, list who enters the data and who gains: make the entering cheaper than the gain (calendar availability filled from existing events, status set by activity), and make the tool useful to one person before the whole team joins.
**Misuse.** Blaming adoption on training when the work and the benefit sit with different people; launching a team tool that is empty until everyone participates.
**See.** [Network effects (Metcalfe's law and its critics)](#network-effects-metcalfes-law-and-its-critics) · [Conway's law](building.md#conways-law) · [Diffusion of innovations](building.md#diffusion-of-innovations)

## 2. Privacy

### Contextual integrity

**In one line.** Privacy is not secrecy but appropriate flow: information should move according to the norms of the context in which it was shared.
**Origin.** Nissenbaum 2004, "Privacy as contextual integrity", *Washington Law Review* 79.
**Evidence.** C. A normative framework, widely used in privacy research and privacy engineering; it says what to ask of a flow, not what people will accept.
**Use it to.** Test every sharing default, permission prompt, export and recommendation with five parts: sender, recipient, subject, type of information, and the rule under which it flows. "Your health app sends step counts to your doctor" and "to an advertiser" are different flows of the same data.
**Misuse.** Arguing that data is fair to use because it is "public" (a profile photo, a post), or that consent to one flow covers all of them.
**See.** [Privacy paradox and privacy calculus](#privacy-paradox-and-privacy-calculus) · [Trust and transparency](wanting.md#trust-and-transparency) · [Default effect](deciding.md#default-effect)

### Privacy paradox and privacy calculus

**In one line.** People say they care about privacy and still share; one account (the calculus) is that they weigh expected benefit against risk, another is that the choice is shaped for them.
**Origin.** Barnes 2006, "A privacy paradox: social networking in the United States", *First Monday* 11; Norberg, Horne & Horne 2007, *Journal of Consumer Affairs* 41; privacy calculus in Culnan & Armstrong 1999, *Organization Science* 10.
**Evidence.** B. A review found studies both for and against the gap between attitude and behaviour (Kokolakis 2017, *Computers & Security* 64); Solove (2021, *George Washington Law Review* 89) argues the paradox is a faulty inference, because specific risk decisions in designed contexts do not reveal how much people value privacy in general.
**Use it to.** Never read a tap on "Accept" as evidence that people want a flow. Make the cost of a choice visible at the moment it is made ("This shares your location with everyone in the group"), make the private option as easy as the public one, and offer a way back later.
**Misuse.** "People don't really care" as a licence for invasive defaults; consent walls designed so that refusal costs more than acceptance.
**See.** [Contextual integrity](#contextual-integrity) · [Deceptive patterns (dark patterns)](deciding.md#deceptive-patterns-dark-patterns) · [Present bias and hyperbolic discounting](deciding.md#present-bias-and-hyperbolic-discounting)

## 3. Groups, crowds and networks

### Dunbar's number and group layers

**In one line.** People keep relationships in layers of rising size and falling closeness, often given as about 5, 15, 50 and 150, and 150 is claimed as a cognitive limit on stable group size.
**Origin.** Dunbar 1992, "Neocortex size as a constraint on group size in primates", *Journal of Human Evolution* 22; layers in Zhou, Sornette, Hill & Dunbar 2005, *Proceedings of the Royal Society B* 272.
**Evidence.** B for layering: pooled group-size data fit a discrete hierarchy with a scaling ratio close to 3 (Zhou et al. 2005). D for 150 as a hard limit: re-running the brain-size regression with modern methods gave 95% intervals of about 4 to 520 people (Lindenfors, Wartel & Lind 2021, *Biology Letters* 17).
**Use it to.** Offer small, nested audiences instead of one: a close-friends list of a handful, a team space of about a dozen, an organisation-wide channel. Use the layer numbers as starting sizes for groups and lists (convention), and watch real use.
**Misuse.** Capping communities or friend lists at 150 as if it were a law; treating follower counts as relationships.
**See.** [Strength of weak ties](#strength-of-weak-ties) · [Participation inequality (90-9-1)](building.md#participation-inequality-90-9-1) · [Social comparison](wanting.md#social-comparison)

### Strength of weak ties

**In one line.** New information and opportunities tend to arrive through acquaintances rather than close friends, because acquaintances move in other circles.
**Origin.** Granovetter 1973, "The strength of weak ties", *American Journal of Sociology* 78.
**Evidence.** B. The original rests on a small sample: of 54 job changers who found work through a contact, 16.7% saw that contact often, 55.6% occasionally and 27.8% rarely. Later tests support the idea but change its shape. Randomised experiments on LinkedIn's "People You May Know", covering over 20 million people across five years, found moderately weak ties gave the most job mobility (an inverted U, not "weaker is better") and found strong ties helped more in less digital industries (Rajkumar et al. 2022, *Science* 377); in data from 6 million Facebook users most job help came through weak ties because people have so many, but a single strong tie was worth more (Gee, Jones & Burke 2017, *Journal of Labor Economics* 35).
**Use it to.** In professional and community products, recommend some connections from outside the person's cluster, and surface acquaintances' updates when they carry news (a new job, an opening), not only close friends'.
**Misuse.** Growth loops that harvest address books to manufacture "ties"; recommending strangers in contexts where people expect only those they know.
**See.** [Dunbar's number and group layers](#dunbars-number-and-group-layers) · [Network effects (Metcalfe's law and its critics)](#network-effects-metcalfes-law-and-its-critics) · [Contextual integrity](#contextual-integrity)

### Network effects (Metcalfe's law and its critics)

**In one line.** A product whose value comes from the other people using it becomes more valuable as more people join; Metcalfe's law puts that value at the square of the number of people connected.
**Origin.** Attributed to Robert Metcalfe, about 1980, for Ethernet; critique in Briscoe, Odlyzko & Tilly 2006, "Metcalfe's law is wrong", *IEEE Spectrum*.
**Evidence.** C. That value grows with the number of people is uncontested; the n² form is not. Briscoe and colleagues argue for n log n, because most possible connections are worth little, and empirical fits of either curve to company data remain disputed.
**Use it to.** Treat the empty state and the cold start as core design problems: make the product useful to the first person alone (a personal tool that later becomes shared), seed with real content, and make inviting easy and honest about what the invitee will receive.
**Misuse.** Valuing or forecasting from n²; growth tactics that spam contacts in the name of network effects.
**See.** [Grudin's groupware challenges](#grudins-groupware-challenges) · [Participation inequality (90-9-1)](building.md#participation-inequality-90-9-1) · [../screens/product.md](../screens/product.md)

### Wisdom of crowds

**In one line.** The average of many independent estimates is often more accurate than most individuals, provided the estimates are diverse and made independently.
**Origin.** Galton 1907, "Vox populi", *Nature* 75; popularised by Surowiecki 2004, *The Wisdom of Crowds* (Doubleday).
**Evidence.** A for aggregation under independence: Galton's 787 usable entries in an ox-weighing contest gave a median within about 1% of the dressed weight. B for the effect of influence: even mild social information narrowed the spread of estimates without making the group more accurate (Lorenz et al. 2011, *PNAS* 108, 144 participants), while in decentralised networks influence improved accuracy (Becker, Brackbill & Centola 2017, *PNAS*).
**Use it to.** Collect ratings, estimates and votes before showing others' answers: hide the average until the person has rated, run planning estimates and design critique with silent first responses, and weight a review score by how many independent reviews it rests on.
**Misuse.** Showing a running average while people vote, so later voters herd; treating a crowd of near-identical people as diverse.
**See.** [Social proof](deciding.md#social-proof) · [Anchoring](deciding.md#anchoring) · [Diffusion of responsibility (bystander effect, social loafing)](#diffusion-of-responsibility-bystander-effect-social-loafing)

### Diffusion of responsibility (bystander effect, social loafing)

**In one line.** The more people share a responsibility, the less each one acts on it, and the less effort each puts into a shared task.
**Origin.** Darley & Latané 1968, "Bystander intervention in emergencies: diffusion of responsibility", *Journal of Personality and Social Psychology* 8; Latané, Williams & Harkins 1979, "Many hands make light the work", same journal, 37.
**Evidence.** A. In the original study 85% of people who believed they alone heard a seizure went for help before it ended, against 31% of those who believed four others heard it. A meta-analysis of over 7,700 participants confirmed the effect and found it weaker in clearly dangerous emergencies (Fischer et al. 2011, *Psychological Bulletin* 137). Social loafing is well replicated in group tasks.
**Use it to.** Give every shared alert, ticket, inbox message and review request one named owner, and show it ("Assigned to Priya"). Make individual contributions visible in group work, and send an escalation to a person, not to a channel.
**Misuse.** Broadcasting incidents to a large channel and assuming someone will act; naming owners to shame rather than to route.
**See.** [Signal detection theory](learning.md#signal-detection-theory) · [Habituation and alert fatigue](attending-remembering.md#habituation-and-alert-fatigue) · [Social translucence](#social-translucence)

### Tragedy of the commons and social traps

**In one line.** When each person gains from using a shared resource and the cost is spread across everyone, individually sensible use can exhaust it.
**Origin.** Hardin 1968, "The tragedy of the commons", *Science* 162; Platt 1973, "Social traps", *American Psychologist* 28; counter-evidence in Ostrom 1990, *Governing the Commons* (Cambridge University Press).
**Evidence.** B. The dilemma is real in models and experiments, but Ostrom's field studies showed communities often manage commons well with clear boundaries, rules made by the people who use the resource, monitoring and graded sanctions, so the tragedy is not inevitable.
**Use it to.** Treat shared attention as a commons: in team chat, notifications and shared calendars, make the cost of an @everyone or a mass invite visible to the sender, set quotas or permissions for broadcasts, and let the group set and change its own rules.
**Misuse.** Assuming only privatisation or central control can fix a shared space; designing broadcast features with no cost to the sender.
**See.** [Diffusion of responsibility (bystander effect, social loafing)](#diffusion-of-responsibility-bystander-effect-social-loafing) · [Habituation and alert fatigue](attending-remembering.md#habituation-and-alert-fatigue) · [Goodhart's law](building.md#goodharts-law)

## 4. Play and games

### MDA framework

**In one line.** Designers set mechanics (rules), which produce dynamics (behaviour in play), which produce aesthetics (the experience); players meet the system from the other end, so design starts from the experience wanted.
**Origin.** Hunicke, LeBlanc & Zubek 2004, "MDA: a formal approach to game design and game research", AAAI Workshop on Challenges in Game AI. The paper lists eight aesthetics: sensation, fantasy, narrative, challenge, fellowship, discovery, expression and submission.
**Evidence.** C. The most taught framework in game design; a vocabulary, not a tested model, criticised for treating aesthetics as a list.
**Use it to.** For any playful or gamified feature, write the intended experience first ("discovery", "fellowship"), then the dynamic that would produce it, then the smallest mechanic. A points rule should be justified by the behaviour it causes, not added because games have points.
**Misuse.** Starting from mechanics borrowed from other games and hoping an experience emerges.
**See.** [Gamification](wanting.md#gamification) · [Four keys to fun](#four-keys-to-fun) · [Core loop](#core-loop)

### Fun as learning

**In one line.** Much of the fun in games is the pleasure of learning and mastering patterns; a game becomes boring when nothing is left to learn.
**Origin.** Koster 2004, *A Theory of Fun for Game Design* (Paraglyph Press).
**Evidence.** C. A designer's theory, consistent with research on competence motivation and curiosity, but not a measured law; it fits puzzle and skill games better than social or sensory play.
**Use it to.** Give products depth to grow into: shortcuts, batch actions and saved queries that the person discovers after the basics, so week ten feels better than week one. Retire tutorials once the pattern is learnt.
**Misuse.** Adding artificial difficulty to make a utility "engaging"; treating all fun as mastery and ignoring people who come for company or calm.
**See.** [Effectance and competence motivation](wanting.md#effectance-and-competence-motivation) · [Flow](attending-remembering.md#flow) · [../engagement.md](../engagement.md)

### Four keys to fun

**In one line.** Players enjoy games through four routes: hard fun (challenge and mastery), easy fun (curiosity and exploration), serious fun (feeling better or getting something done) and people fun (being with others).
**Origin.** Lazzaro 2004, "Why we play games: four keys to more emotion without story", XEODesign white paper, presented at GDC 2004.
**Evidence.** C. Drawn from observation of players by the author's consultancy, not peer reviewed; useful mainly for naming which route a design serves.
**Use it to.** Name the one or two keys a feature serves and design for them: a fitness app for serious and people fun needs shared goals and gentle progress, not leaderboards built for hard fun.
**Misuse.** Equating fun with challenge alone, so every playful feature becomes a competition.
**See.** [MDA framework](#mda-framework) · [Fun as learning](#fun-as-learning) · [Self-determination theory](wanting.md#self-determination-theory)

### Bartle's player types

**In one line.** Players of multi-user games can be sorted by whether they prefer acting on or interacting with, and the world or other players: achievers, explorers, socialisers and killers.
**Origin.** Bartle 1996, "Hearts, clubs, diamonds, spades: players who suit MUDs", *Journal of MUD Research* 1.
**Evidence.** C. Observational, from one kind of text game. A survey of about 3,000 online-game players found motivations clustering into achievement, social and immersion components that people combine, not exclusive types (Yee 2006, *CyberPsychology & Behavior* 9).
**Use it to.** Check that a community or game feature offers something for several motivations (progress, discovery, company), and that one group's fun (competition) does not cost another's (calm socialising).
**Misuse.** Assigning people to a type from a quiz and personalising on it; treating a 1996 observation of text games as a validated segmentation.
**See.** [Four keys to fun](#four-keys-to-fun) · [Social comparison](wanting.md#social-comparison) · [Caillois's forms of play](#cailloiss-forms-of-play)

### Caillois's forms of play

**In one line.** Play takes four forms, competition (agôn), chance (alea), make-believe (mimicry) and vertigo (ilinx), each running from free improvisation (paidia) to rule-bound play (ludus).
**Origin.** Caillois 1958, *Les Jeux et les hommes* (Gallimard); English translation *Man, Play and Games* 1961.
**Evidence.** C. A classification from cultural analysis, not tested; still the most used vocabulary for kinds of play.
**Use it to.** Name which form a feature offers and whether it belongs: chance is a fair surprise in a playful sticker pack and a deceptive pattern in a paid loot box; vertigo belongs in a motion toy, not in a banking app.
**Misuse.** Adding chance mechanics (spins, mystery rewards) to paid or necessary flows, where alea becomes gambling.
**See.** [Variable-ratio reinforcement](wanting.md#variable-ratio-reinforcement) · [The magic circle](#the-magic-circle) · [Lusory attitude](judging.md#lusory-attitude)

### The magic circle

**In one line.** Play happens inside a boundary, in space, time or agreement, where special rules apply and outcomes do not carry the weight of ordinary life.
**Origin.** Huizinga 1938, *Homo Ludens*; developed as a design concept by Salen & Zimmerman 2003, *Rules of Play* (MIT Press).
**Evidence.** C. A concept, criticised as too sharp a boundary because play leaks into life through money, status and relationships (Consalvo 2009, *Games and Culture* 4).
**Use it to.** Keep game rules where people have entered play by choice, and mark the boundary: a practice mode, a challenge people opt into, a playful onboarding they can skip. Money, health and work outcomes stay outside the circle.
**Misuse.** Gamifying pay, grades or performance reviews, which pulls real stakes into rules people did not accept.
**See.** [Lusory attitude](judging.md#lusory-attitude) · [Caillois's forms of play](#cailloiss-forms-of-play) · [Gamification](wanting.md#gamification)

### Interesting decisions

**In one line.** A game, and any good choice, is a series of decisions with real trade-offs, enough information to reason, and consequences the person can see.
**Origin.** Sid Meier, remark at the 1989 Game Developers Conference, developed in his GDC 2012 talk "Interesting decisions" (covered by Alexander 2012, Gamasutra).
**Evidence.** C. A designer's maxim, widely adopted.
**Use it to.** Test options screens and plan pickers: is any option dominated (cut it), is the information needed to choose present (add it), and does the choice show its effect (preview it)? A choice without trade-off is a default in disguise.
**Misuse.** Adding choices to look rich; manufacturing trade-offs (a decoy plan) so one option wins.
**See.** [Decoy (asymmetric dominance) effect](deciding.md#decoy-asymmetric-dominance-effect) · [Choice overload](deciding.md#choice-overload) · [Hick–Hyman law](deciding.md#hickhyman-law)

### Dynamic difficulty adjustment

**In one line.** Adjust challenge to the person's measured performance so it stays near their skill: easier after repeated failure, harder after easy success.
**Origin.** Hunicke 2005, "The case for dynamic difficulty adjustment in games", ACM ACE '05, describing the Hamlet system built on the Half-Life engine.
**Evidence.** C. Common in commercial games (rubber-banding in racing games is one form); controlled evidence that it raises enjoyment is thin, and adjustment that is kept hidden raises a question of fairness when people notice it.
**Use it to.** In learning products and onboarding, adapt the next step to performance (more practice after mistakes, skip what is known) and say so ("Skipping basics: you got these right"). Let people choose a level explicitly as well.
**Misuse.** Hidden adjustment in competitive or paid contexts, where people believe results are their own; adapting prices or odds rather than difficulty.
**See.** [Flow](attending-remembering.md#flow) · [Scaffolding and the zone of proximal development](learning.md#scaffolding-and-the-zone-of-proximal-development) · [Sense of agency](wanting.md#sense-of-agency)

### Core loop

**In one line.** The few actions a person repeats in every session (act, get a result, invest in the next round) make up the core loop, and the product's feel rests on them.
**Origin.** Game industry practice (convention); dark versions catalogued by Zagal, Björk & Lewis 2013, "Dark patterns in the design of games", Foundations of Digital Games.
**Evidence.** C. A practical concept without a canonical source; naming the loop shows both the value and any compulsion in it.
**Use it to.** Write the loop of the product in one line (capture, review, send; search, compare, book), make each step the fastest and most polished thing in the product, and give the loop a natural end where the person is done.
**Misuse.** Loops built to never end (infinite feeds, energy timers, daily-return penalties), which Zagal and colleagues list as temporal and monetary dark patterns.
**See.** [Stopping cues](wanting.md#stopping-cues) · [Hook model](wanting.md#hook-model) · [../engagement.md](../engagement.md)

### Introduce, develop, twist, conclude (kishōtenketsu levels)

**In one line.** Teach one mechanic per unit: introduce it safely, develop it, twist it with something unexpected, then let the person prove it.
**Origin.** Nintendo level design for *Super Mario 3D Land* (2011), described by director Koichi Hayashida in a 2012 Gamasutra interview, borrowing the four-part structure of East Asian poetry and storytelling.
**Evidence.** C. A studio practice, reported in interviews, not tested.
**Use it to.** Build onboarding and tutorials without text: show a new gesture where failure is harmless, use it in a slightly harder case, combine it with something known, then present a real task that needs it. One idea per unit.
**Misuse.** Twists that punish people before the basic action is learnt; packing several new mechanics into one screen.
**See.** [Worked-example effect](learning.md#worked-example-effect) · [Fun as learning](#fun-as-learning) · [../foundations/meaning.md](../foundations/meaning.md) · [../platforms/games-consoles-os.md](../platforms/games-consoles-os.md)

## 5. Checks

- [ ] Every channel offers a cheap sign of understanding (delivery, read or reaction), and read states can be turned off by the sender
- [ ] Costly actions requested by voice, chat or an AI agent are restated for confirmation before they run
- [ ] Shared documents and canvases show who is present and where they are working, with a way to hide others' cursors
- [ ] For each shared feature, a written note names who enters the data and who benefits, and the entry cost is lower than the benefit
- [ ] Every sharing default and permission prompt states sender, recipient and type of information, and the private option is as easy as the public one
- [ ] Audiences come in nested sizes (close, team, everyone), not one global setting
- [ ] Ratings, votes and estimates are collected before the person sees others' answers
- [ ] Every alert, ticket and shared request has one named owner, shown in the interface
- [ ] Broadcasts to a whole group (@everyone, mass invites) show their reach to the sender and are limited by permission
- [ ] The product is useful to its first person alone before any network forms
- [ ] Each playful feature names its intended experience and the form of play, and chance mechanics never touch money or necessary tasks
- [ ] Option screens contain no dominated choices, and each option shows its effect
- [ ] Adaptive difficulty or pacing is disclosed, and people can choose a level directly
- [ ] The core loop is written down, is the fastest path in the product, and ends at a natural stopping point
