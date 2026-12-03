# Interaction and cognition research canon

*What the landmark papers on interaction, automation, perception, memory and decision actually found, how solid each finding is, and where the library uses it.*

This is a lookup, not a reading list: open it before citing a paper, to check the finding, the number and the grade. Its companion [visual-media-brand.md](visual-media-brand.md) holds the papers on charts, colour, type, brands, games and design method. The rules built on these findings live in the principle files ([interacting](../principles/interacting.md), [operating](../principles/operating.md), [perceiving](../principles/perceiving.md), [learning](../principles/learning.md), [judging](../principles/judging.md)) and in [ai-interfaces.md](../ai-interfaces.md) and [research.md](../research.md); this file does not repeat them. Papers the library already cited before this file (Fitts, Hick, Miller, Treisman & Gelade and others) are in [sources.md](../sources.md).

## Contents

1. How to read the tables
2. Thinking with external things
3. Input, interaction models and naming
4. Automation, agents and explanation
5. Security, adoption and acceptance
6. Design rationale, evaluation and research method
7. Perception and attention
8. Memory, learning and explanation
9. Judgement and decision
10. Quick lookup by decision
11. Where the popular summary is wrong
12. Checks

## 1. How to read the tables

Every row was checked in December 2026 against the paper's DOI record (Crossref), its abstract, the full text where it was open, or a peer-reviewed source that reports it. Rows that could not be checked were left out rather than printed from memory.

- **Grade A** measured and replicated · **B** measured but narrow, small-sample or contested · **C** a framework, argument or design programme with no direct test · **D** folklore or disproved. A framework graded C can still be the most useful paper in its group: the grade is about the evidence, not the paper's importance.
- **The key number** is the one most likely to be quoted. Where the paper says something different from its popular summary, the row gives the paper's version, and section 11 lists the corrections.
- **Where in the library** names the file that turns the finding into a rule. Cite from there; this table is for checking.
- Book-length works are dated by first edition. Pages are given where a designer might need to find the claim.

## 2. Thinking with external things

Settled: people think with the world, not only in the head. How a problem is written down, laid out or arranged changes how hard it is, and people move things to make thinking cheaper. Disputed: how far the ethnographic frameworks (distributed and situated cognition) predict anything a designer can measure; they are better at finding what a design ignores than at scoring alternatives.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Bush 1945, "As We May Think", *The Atlantic* (July) | Proposed the memex: a personal library navigated by associative trails of links and annotations rather than fixed indexes | C | Arguing for links, backlinks and saved trails over folder hierarchies alone | [navigation.md](../navigation.md) |
| Engelbart 1962, "Augmenting Human Intellect: A Conceptual Framework", SRI report for AFOSR | Human capability is a system: a person using language, artefacts and methods in which they are trained (H-LAM/T); improve the system, not the tool alone | C | Scoping a tool together with the vocabulary, method and onboarding it needs | [disciplines/learning.md](../disciplines/learning.md) |
| Larkin & Simon 1987, "Why a diagram is (sometimes) worth ten thousand words", *Cognitive Science* 11, 65–100 | With the same information, a diagram indexes it by location, so search and recognition are cheaper and relations that a text leaves implicit are visible; the benefit depends on the operators the reader has | B | Choosing a diagram over prose when the task is to find related items | [dataviz.md](../dataviz.md), [principles/interacting.md](../principles/interacting.md) |
| Zhang & Norman 1994, "Representations in distributed cognitive tasks", *Cognitive Science* 18(1), 87–122 | Four experiments on Tower of Hanoi isomorphs: formally identical problems differed in difficulty and illegal moves with how many rules were built into the external objects instead of held in memory | A | Building constraints into the object (disabled states, slots that fit) instead of stating rules | [principles/interacting.md](../principles/interacting.md) |
| Kirsh & Maglio 1994, "On distinguishing epistemic from pragmatic action", *Cognitive Science* 18(4), 513–549 | Tetris players rotate and shift pieces to find out where they fit, not only to place them: actions that make thinking cheaper (epistemic) are distinct from actions toward the goal (pragmatic) | B | Keeping exploratory actions cheap and undoable (preview, drag to try) | [principles/interacting.md](../principles/interacting.md) |
| Kirsh 1995, "The intelligent use of space", *Artificial Intelligence* 73(1–2), 31–68 | Observed work (cooking, packing, assembly): people arrange objects to simplify choice, simplify perception and save internal computation | B | Letting people pile, group and order their own material | [principles/interacting.md](../principles/interacting.md) |
| Scaife & Rogers 1996, "External cognition: how do graphical representations work?", *IJHCS* 45(2), 185–213 | Reviewing four representative studies, found the account of how graphics help fragmented; proposed computational offloading, re-representation and graphical constraining as the mechanisms to analyse | C | Asking what work a chart or diagram takes off the reader | [dataviz.md](../dataviz.md) |
| Hutchins 1995, *Cognition in the Wild* (MIT Press) | Fieldwork with a US Navy navigation team: the cognitive system that fixes a ship's position spans people, charts and instruments, with properties no single member has | C | Designing for teams and handovers, not only for one person at a screen | [principles/interacting.md](../principles/interacting.md), [disciplines/collaboration.md](../disciplines/collaboration.md) |
| Suchman 1987, *Plans and Situated Actions* (Cambridge University Press) | Videotapes of first-time users of an expert help system on a photocopier: the system assumed a person's plan explained their actions, and broke down when people improvised; plans are resources for action, not programs | C | Designing assistants and wizards that recover from off-script behaviour | [principles/interacting.md](../principles/interacting.md), [ai-interfaces.md](../ai-interfaces.md) |
| Winograd & Flores 1986, *Understanding Computers and Cognition* (Ablex) | Drawing on Heidegger: a tool in use is transparent until it breaks down, and breakdowns are where design attention belongs | C | Reviewing a flow for the moments it stops being invisible | [principles/interacting.md](../principles/interacting.md) |
| Dourish 2001, *Where the Action Is* (MIT Press) | Embodied interaction: meaning comes from engaged, skilled practice in physical and social settings, joining tangible and social computing | C | Framing products used in rooms, with others, away from a desk | [principles/interacting.md](../principles/interacting.md) |

## 3. Input, interaction models and naming

Settled: the states an input device can be in, the cost of looking-as-acting in gaze input, and the vocabulary problem in naming are robust. Disputed: the broad frameworks for post-WIMP interaction (tangible, reality-based, proxemic) are shown in prototypes, not in field comparisons at scale.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Buxton 1990, "A three-state model of graphical input", INTERACT '90, 449–456 | Input devices move between out of range (0), tracking (1) and dragging (2); a mouse lacks state 0, a touch screen lacks state 1, a stylus over a tablet has all three | B | Never hiding essential information behind hover on touch | [principles/interacting.md](../principles/interacting.md), [gestures.md](../gestures.md) |
| Jacob 1990, "What you look at is what you get: eye movement-based interaction techniques", CHI '90, 11–18 | First gaze interaction techniques built and observed; names the Midas touch problem: if looking selects, everything looked at is activated, so selection needs dwell or a second signal | B | Gaze and head-pointing input: confirm with dwell, pinch or voice | [platforms/emerging.md](../platforms/emerging.md) |
| Bowman, Wingrave, Campbell & Ly 2001, "Using Pinch Gloves for both natural and abstract interaction techniques in virtual environments", Virginia Tech TR-01-23 | Names the Heisenberg effect of spatial input: the button press that confirms a selection moves the tracked device, so the ray misses; fix by splitting pointing and confirming between hands | B | Spatial and handheld-ray selection in XR | [principles/interacting.md](../principles/interacting.md), [platforms/emerging.md](../platforms/emerging.md) |
| Ishii & Ullmer 1997, "Tangible bits", CHI '97, 234–241 | A programme of three ideas: interactive surfaces, graspable objects coupled to digital information, and ambient media (light, sound, airflow) at the periphery; shown in metaDESK, transBOARD and ambientROOM | C | Ambient status and physical controls for shared spaces | [principles/interacting.md](../principles/interacting.md) |
| Jacob, Girouard, Hirshfield, Horn, Shaer, Solovey & Zigelbaum 2008, "Reality-based interaction", CHI 2008, 201–210 | Post-WIMP styles draw on four themes: naive physics, body awareness and skills, environment awareness and skills, social awareness and skills; give up realism only in return for qualities such as power or efficiency | C | Deciding where a gesture or physics metaphor earns its cost | [principles/interacting.md](../principles/interacting.md), [gestures.md](../gestures.md) |
| Ballendat, Marquardt & Greenberg 2010, "Proxemic interaction", ITS 2010, 121–130 | Devices that know the position, identity, movement and orientation of nearby people can move between implicit and explicit interaction; shown with a media player that reveals more as a person approaches | C | Displays that respond to approach and distance | [principles/interacting.md](../principles/interacting.md), [platforms/emerging.md](../platforms/emerging.md) |
| Furnas 1986, "Generalized fisheye views", CHI '86 (*SIGCHI Bulletin* 17(4), 16–23) | A degree-of-interest function, a priori importance minus distance from the focus, decides what to show of a large structure: local detail plus distant landmarks | B | Trees, outlines and maps that keep context while zoomed in | [principles/informing.md](../principles/informing.md), [navigation.md](../navigation.md) |
| Furnas, Landauer, Gomez & Dumais 1987, "The vocabulary problem in human-system communication", *CACM* 30(11), 964–971 | Across five domains, two people chose the same term for an object with probability under 0.20; access by one designer's favourite word fails 80–90% of the time in common cases; unlimited aliasing gives several-fold gains | A | Search synonyms, command aliases and label testing | [principles/informing.md](../principles/informing.md), [writing.md](../writing.md) |
| Green & Petre 1996, "Usability analysis of visual programming environments: a 'cognitive dimensions' framework", *JVLC* 7(2), 131–174 | A vocabulary of named dimensions for judging notations and tools: viscosity (resistance to change), premature commitment, hidden dependencies, secondary notation, progressive evaluation and others | C | Reviewing editors, builders, token systems and automation tools | [principles/interacting.md](../principles/interacting.md) |

## 4. Automation, agents and explanation

Settled: automation changes the operator's job rather than removing it, mode errors and automation surprises are real, and people need to see what the system knows and why it acted. Disputed: whether any one explanation format produces calibrated trust, and whether levels of automation form a scale of equal steps; treat them as vocabulary.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Licklider 1960, "Man-computer symbiosis", *IRE Trans. Human Factors in Electronics* HFE-1(1), 4–11 | People set goals, form hypotheses and evaluate; machines do the routine work that prepares insight; aim is help with formulating problems, not only solving them | C | Splitting work between a person and an AI assistant | [ai-interfaces.md](../ai-interfaces.md) |
| Sheridan & Verplank 1978, "Human and computer control of undersea teleoperators", MIT Man-Machine Systems Laboratory report | A ten-level scale from the human doing everything to the computer acting alone and ignoring the human; later applied separately to four stages of information processing (Parasuraman, Sheridan & Wickens 2000) | B | Stating, per feature, who proposes, who decides and who acts | [principles/operating.md](../principles/operating.md), [ai-interfaces.md](../ai-interfaces.md) |
| Endsley 1995, "Toward a theory of situation awareness in dynamic systems", *Human Factors* 37(1), 32–64 | Situation awareness has three levels, perception, comprehension and projection; attention and working memory limit it; includes a taxonomy of SA errors | B | Dashboards and monitoring screens that show state, meaning and what comes next | [principles/operating.md](../principles/operating.md), [principles/learning.md](../principles/learning.md) |
| Sarter & Woods 1995, "How in the world did we ever get into that mode?", *Human Factors* 37(1), 5–19 | Studies of pilots in glass cockpits: as automation adds modes, people lose track of which mode is active and what it will do, producing new mode errors and automation surprises | A | Making the active mode and the next automatic action visible | [principles/operating.md](../principles/operating.md) |
| Vicente & Rasmussen 1992, "Ecological interface design: theoretical foundations", *IEEE Trans. SMC* 22(4), 589–606 | Three design principles, one for each level of cognitive control (skill, rule, knowledge): do not force higher-level processing than the task needs, and support all three | B | Control rooms and expert tools facing unanticipated faults | [principles/operating.md](../principles/operating.md) |
| Horvitz 1999, "Principles of mixed-initiative user interfaces", CHI '99, 159–166 | Twelve critical factors for coupling automated services with direct manipulation, illustrated by the LookOut scheduling assistant: weigh the costs and benefits of acting under uncertainty about goals and attention | C | Deciding when an assistant acts, asks or stays silent | [principles/operating.md](../principles/operating.md), [ai-interfaces.md](../ai-interfaces.md) |
| Shneiderman & Maes 1997, "Direct manipulation vs. interface agents", *interactions* 4(6), 42–61 | Edited debate: predictable, controllable direct manipulation against delegation to agents for information overload | C | Framing control versus delegation in agent design | [ai-interfaces.md](../ai-interfaces.md) |
| Höök 2000, "Steps to take before intelligent user interfaces become real", *Interacting with Computers* 12(4), 409–426 | Adaptive interfaces lacked development methods, usability principles and tools to survive a system's life cycle; these must come before they help | C | A readiness check before shipping adaptive or personalised behaviour | [ai-interfaces.md](../ai-interfaces.md) |
| Bellotti & Edwards 2001, "Intelligibility and accountability", *Human–Computer Interaction* 16(2–4), 193–212 | Some human context cannot be sensed or inferred, so context-aware systems must defer to people; four design principles for intelligibility and accountability | C | Showing what a system knows and offering an override | [principles/operating.md](../principles/operating.md) |
| Bellotti, Back, Edwards, Grinter, Henderson & Lopes 2002, "Making sense of sensing systems: five questions", CHI 2002, 415–422 | Five questions a GUI answers by convention and a sensing system must answer anew: address, attention, action, alignment, accident | C | Voice, gesture and ambient interfaces | [platforms/emerging.md](../platforms/emerging.md), [disciplines/conversation.md](../disciplines/conversation.md) |
| Lim, Dey & Avrahami 2009, "Why and why not explanations improve the intelligibility of context-aware intelligent systems", CHI 2009, 2119–2128 | Controlled study with over 200 participants: "why" explanations gave better understanding and stronger trust; "why not" explanations gave lower understanding, though adequate performance | B | Leading with the reason the system acted | [principles/operating.md](../principles/operating.md), [ai-interfaces.md](../ai-interfaces.md) |

## 5. Security, adoption and acceptance

Settled: security that ordinary people cannot operate fails, and the failures come from the design and policy rather than carelessness. Perceived usefulness predicts self-reported use more strongly than ease of use. Disputed: the acceptance models explain intention better than observed use, and say little about what to build.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Whitten & Tygar 1999, "Why Johnny can't encrypt: a usability evaluation of PGP 5.0", 8th USENIX Security Symposium, 169–184 | Cognitive walkthrough plus a test with 12 participants given 90 minutes: only 4 signed and encrypted a message correctly; 3 sent the secret unencrypted by accident | B | Treating security tasks as usability tasks with their own error costs | [principles/operating.md](../principles/operating.md) |
| Adams & Sasse 1999, "Users are not the enemy", *CACM* 42(12), 40–46 | Questionnaire (139 respondents) and 30 interviews: about 50% wrote passwords down; insecure habits came from many passwords, policy and poor communication, not careless people | B | Password and sign-in policy that people can follow | [components/forms.md](../components/forms.md) |
| Davis 1989, "Perceived usefulness, perceived ease of use, and user acceptance of information technology", *MIS Quarterly* 13(3), 319–340 | Two studies, 152 people: usefulness correlated with current use at r = .63 and future use at r = .85; ease of use at .45 and .59; ease of use may act through usefulness | B | Arguing that usefulness comes first, ease second | [principles/judging.md](../principles/judging.md) |
| Venkatesh, Morris, Davis & Davis 2003, "User acceptance of information technology: toward a unified view", *MIS Quarterly* 27(3), 425–478 | Eight models explained 17–53% of variance in intention; the unified model (UTAUT, four determinants) explained 69% (adjusted R²), and 70% in two new organisations | B | Adoption research inside organisations | [principles/judging.md](../principles/judging.md) |

## 6. Design rationale, evaluation and research method

Settled: method-comparison studies in usability were often flawed, measures are often unvalidated, and testing too early can kill a new idea. Disputed: what counts as a contribution in design-led research; the "waves" and "paradigms" accounts are positions, not findings.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| MacLean, Young, Bellotti & Moran 1991, "Questions, options, and criteria: elements of design space analysis", *Human–Computer Interaction* 6(3–4), 201–250 | QOC notation: record the design questions, the options considered and the criteria that decided between them, built alongside the artefact | C | Decision records for design choices | [principles/designing.md](../principles/designing.md) |
| Carroll & Rosson 1992, "Getting around the task-artifact cycle", *ACM TOIS* 10(2), 181–212 | A design changes the task it was made for; claims analysis states the psychological upsides and downsides of each scenario a design supports | C | Writing scenario claims before a critique | [principles/designing.md](../principles/designing.md) |
| Gerhardt-Powals 1996, "Cognitive engineering principles for enhancing human-computer performance", *IJHCI* 8(2), 189–211 | An interface built on ten cognitive principles beat two others on reaction time, accuracy, workload and preference; performance tracked how fully the principles were applied | B | A heuristic set grounded in one controlled study | [principles/interacting.md](../principles/interacting.md), [critique.md](../critique.md) |
| Gray & Salzman 1998, "Damaged merchandise? A review of experiments that compare usability evaluation methods", *Human–Computer Interaction* 13(3), 203–261 | Five influential method-comparison experiments had design flaws serious enough to call their conclusions into question | B | Distrusting "method X finds more problems" claims | [research.md](../research.md), [methods.md](../methods.md) |
| Hornbæk 2006, "Current practice in measuring usability", *IJHCS* 64(2), 79–102 | Review of 180 studies: choice of measures often falls short of a valid account of usability; calls for comparing subjective and objective measures and measuring learning and retention | B | Choosing and validating usability measures | [research.md](../research.md) |
| Greenberg & Buxton 2008, "Usability evaluation considered harmful (some of the time)", CHI 2008, 111–120 | Usability testing applied by rule can kill novel ideas in early design and wrongly validate academic prototypes; choose evaluation for the stage | C | Matching method to stage: critique early, test later | [methods.md](../methods.md), [research.md](../research.md) |
| Harrison, Tatar & Sengers 2007, "The three paradigms of HCI", alt.chi, CHI 2007 | HCI holds three coexisting paradigms: human factors, information processing, and a third, phenomenologically situated one, which ask different questions and value different evidence | C | Choosing what kind of evidence a question needs | [research.md](../research.md) |
| Bødker 2006, "When second wave HCI meets third wave challenges", NordiCHI 2006, 1–8 | HCI's focus spread from work to homes, everyday life and culture; second-wave theory still contributes on multiplicity, context, boundaries, experience and participation | C | Scoping research for consumer and domestic products | [research.md](../research.md) |
| Fallman 2003, "Design-oriented human-computer interaction", CHI 2003, 225–232 | Through sketching, problem and solution are worked out together; separates knowledge-generating design-oriented research from artefact-generating research-oriented design | C | Explaining why sketching is analysis, not decoration | [principles/designing.md](../principles/designing.md) |
| Zimmerman, Forlizzi & Evenson 2007, "Research through design as a method for interaction design research in HCI", CHI 2007, 493–502 | Designers contribute research by making artefacts that move a situation toward a preferred state; four lenses for judging such contributions | C | Framing a prototype as a research contribution | [principles/designing.md](../principles/designing.md) |
| Höök & Löwgren 2012, "Strong concepts: intermediate-level knowledge in interaction design research", *ACM TOCHI* 19(3) | Generative design ideas about interactive behaviour sit between theory and instance (examples: social navigation, seamfulness) | C | Naming reusable interaction ideas in a design system | [principles/designing.md](../principles/designing.md) |

## 7. Perception and attention

Settled: what pops out, how fast a scene's gist is registered, where attention goes after a cue, and the advantage of horizontal and vertical orientations. Disputed: some search asymmetries came from unbalanced stimuli, and threat-detection effects for faces shrink once low-level confounds are removed (see [principles/perceiving.md](../principles/perceiving.md)).

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Treisman & Souther 1985, "Search asymmetry", *JEP: General* 114(3), 285–310 | A circle with an added line is found in constant time among plain circles; a plain circle among circles with lines takes time that grows with the number of items. Presence of a feature pops out, absence does not | A | Marking the exception by adding, not removing (a badge, not a missing icon) | [principles/perceiving.md](../principles/perceiving.md) |
| Posner & Cohen 1984, "Components of visual orienting", in *Attention and Performance X*, 531–556 | A peripheral cue speeds detection at its location briefly; from about 300 ms after the cue, detection there is slower (later named inhibition of return) | A | Not flashing the same spot repeatedly to recapture attention | [principles/perceiving.md](../principles/perceiving.md) |
| Potter 1975, "Meaning in visual search", *Science* 187(4180), 965–966 | Pictures shown at up to eight per second (125 ms each): a target was recognised from its name alone almost as well as from a preview | A | Thumbnails, feeds and fast-cut video that must read at a glance | [principles/perceiving.md](../principles/perceiving.md), [media/social.md](../media/social.md) |
| Thorpe, Fize & Marlot 1996, "Speed of processing in the human visual system", *Nature* 381, 520–522 | Photos flashed for 20 ms; brain responses to animal and non-animal scenes diverged about 150 ms after onset | A | Treating first impressions as near-instant: get the gist right | [principles/perceiving.md](../principles/perceiving.md), [perception.md](../perception.md) |
| Oliva & Torralba 2006, "Building the gist of a scene", *Progress in Brain Research* 155, 23–36 | Global image features (a coarse summary of layout, the spatial envelope) can identify a scene's category without parsing its objects | B | Testing hero images and posters blurred or thumbnailed | [principles/perceiving.md](../principles/perceiving.md) |
| Öhman, Flykt & Esteves 2001, "Emotion drives attention: detecting the snake in the grass", *JEP: General* 130(3), 466–478 | Snakes and spiders were found faster among flowers and mushrooms than the reverse, and their search time barely grew with display size; faster still for people afraid of them | B | Knowing that threatening imagery captures attention; using it sparingly | [principles/perceiving.md](../principles/perceiving.md) |
| Appelle 1972, "Perception and discrimination as a function of stimulus orientation: the 'oblique effect'", *Psychological Bulletin* 78(4), 266–278 | Review across humans and animals: acuity and discrimination are better for horizontal and vertical contours than oblique ones | A | Expecting slight tilts and diagonal misalignments to be noticed less, and horizontal ones more | [principles/perceiving.md](../principles/perceiving.md), [foundations/form.md](../foundations/form.md) |
| Dehaene, Bossini & Giraux 1993, "The mental representation of parity and number magnitude", *JEP: General* 122(3), 371–396 | Nine experiments: small numbers got faster left-hand responses and large numbers right-hand ones (SNARC), even when size was irrelevant; it faded or reversed in right-to-left readers | A | Scales and steppers that run low-to-high in reading direction | [principles/perceiving.md](../principles/perceiving.md) |

## 8. Memory, learning and explanation

Settled: help that serves novices can hinder experts, and people overrate how well they understand mechanisms. Disputed: the doorway effect has failed to replicate in some series, and animation is not better than static graphics in general.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Radvansky & Copeland 2006, "Walking through doorways causes forgetting", *Memory & Cognition* 34(5), 1150–1156 | In a virtual environment, memory for objects just handled was worse after passing through a doorway than after walking the same distance within a room; a 2021 series of experiments found no significant doorway effect | B | Carrying context across page and step boundaries in long tasks | [principles/learning.md](../principles/learning.md) |
| Kalyuga, Ayres, Chandler & Sweller 2003, "The expertise reversal effect", *Educational Psychologist* 38(1), 23–31 | Review: instructional support that helps novices (worked examples, integrated explanations) loses effect or harms performance for more experienced learners | A | Fading tips and tours; letting experts skip | [principles/learning.md](../principles/learning.md), [disciplines/learning.md](../disciplines/learning.md) |
| Tversky, Morrison & Bétrancourt 2002, "Animation: can it facilitate?", *IJHCS* 57(4), 247–262 | Review: animation often fails to beat comparable static graphics, because it is too fast or complex to perceive (apprehension) or does not match the concept (congruence); it can help for real-time reorientation, and interactivity can offset its costs | B | Choosing motion only where change itself is the message | [motion.md](../motion.md), [principles/operating.md](../principles/operating.md) |
| Rozenblit & Keil 2002, "The misunderstood limits of folk science: an illusion of explanatory depth", *Cognitive Science* 26(5), 521–562 | Twelve studies: people's rating of their understanding of devices and natural phenomena dropped after they tried to explain them; the illusion is stronger for explanations than for facts, procedures or stories | A | Asking people to explain, not rate, in research; not trusting self-rated understanding | [principles/learning.md](../principles/learning.md), [research.md](../research.md) |

## 9. Judgement and decision

Settled: format changes reasoning (natural frequencies), feelings drive risk and benefit judgements together, and side-by-side comparison exaggerates differences people will not notice in use. Disputed: field sizes of norm-feedback and ostrich effects vary by setting; check the setting before quoting a number.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Gigerenzer & Hoffrage 1995, "How to improve Bayesian reasoning without instruction: frequency formats", *Psychological Review* 102(4), 684–704 | Across 15 problems, Bayesian answers rose from 16% with probabilities to 46% with natural frequencies (standard menu; 28% and 50% with the short menu) | A | Showing risk as "8 out of 1,000", not "0.8%" | [principles/judging.md](../principles/judging.md), [dataviz.md](../dataviz.md) |
| Slovic, Finucane, Peters & MacGregor 2002, "The affect heuristic", in Gilovich, Griffin & Kahneman (eds), *Heuristics and Biases* (Cambridge UP), 397–420 | People judge risk and benefit from one feeling about the thing, so the two run inversely; the inverse link strengthened under time pressure (Finucane et al. 2000) | A | Expecting a liked product's risks to be underrated: state them plainly | [principles/judging.md](../principles/judging.md) |
| Hsee & Zhang 2004, "Distinction bias: misprediction and mischoice due to joint evaluation", *JPSP* 86(5), 680–695 | When comparing options side by side, people overpredict how much a difference will matter when they later experience one option alone | B | Comparison tables and pricing tiers that stress differences people will feel | [principles/judging.md](../principles/judging.md) |
| Thomas & Morwitz 2005, "Penny wise and pound foolish: the left-digit effect in price cognition", *JCR* 32(1), 54–64 | Five experiments: a price ending in 9 seems much smaller only when the leftmost digit changes ($2.99 against $3.00), more so when compared prices are close; it holds for other multi-digit numbers | A | Recognising charm pricing as a perception effect, not a value signal | [principles/judging.md](../principles/judging.md) |
| Karlsson, Loewenstein & Seppi 2009, "The ostrich effect: selective attention to information", *J. Risk and Uncertainty* 38(2), 95–115 | Model and investor data: people look up their portfolios more in rising markets and avoid looking when markets are flat or falling | B | Designing statements and alerts that bad news cannot hide behind | [principles/judging.md](../principles/judging.md) |
| Schultz, Nolan, Cialdini, Goldstein & Griskevicius 2007, "The constructive, destructive, and reconstructive power of social norms", *Psychological Science* 18(5), 429–434 | Field experiment: showing households the neighbourhood average cut use among heavy users but raised it among light users (boomerang); adding an injunctive message of approval or disapproval removed the boomerang | B | Norm feedback that does not pull good performers toward the average | [principles/judging.md](../principles/judging.md), [engagement.md](../engagement.md) |
| Berger & Milkman 2012, "What makes online content viral?", *J. Marketing Research* 49(2), 192–205 | Three months of New York Times articles plus experiments: positive content was shared more than negative; high-arousal emotions (awe, anger, anxiety) raised sharing, low-arousal sadness lowered it | B | Knowing why outrage spreads, and refusing to design for it | [media/social.md](../media/social.md), [engagement.md](../engagement.md) |

## 10. Quick lookup by decision

For an agent mid-task: the decision, the paper to cite, and the one-line reason. Grades as in the tables above.

| Decision | Cite | Why it settles the question |
|---|---|---|
| Hover-only information on a touch product | Buxton 1990 (B) | Touch has no tracking state, so hover cannot fire |
| Gaze or head pointing selects on look | Jacob 1990 (B) | Midas touch: add dwell or a second signal |
| Mid-air pointer confirms with a button on the same hand | Bowman et al. 2001 (B) | The press moves the pointer; split pointing and confirming |
| One label per command or search term | Furnas et al. 1987 (A) | Agreement on names is under 20%; add aliases |
| Rules stated in help text versus built into the control | Zhang & Norman 1994 (A) | Externalised rules cut errors and memory load |
| Prose list versus diagram for related items | Larkin & Simon 1987 (B) | Location indexing makes search cheaper |
| Assistant acts on its own versus asks first | Horvitz 1999 (C); Sheridan & Verplank 1978 (B) | Weigh cost of acting wrongly against cost of asking; name the level per stage |
| Hidden automation modes | Sarter & Woods 1995 (A) | Unseen modes cause mode errors and surprises |
| Which explanation an AI feature shows first | Lim et al. 2009 (B) | "Why" helped understanding and trust; "why not" did not |
| Voice, gesture or ambient device with no screen | Bellotti et al. 2002 (C) | Answer address, attention, action, alignment, accident |
| Monitoring dashboard layout | Endsley 1995 (B) | Show state, meaning and projection, in that order |
| Pitching a feature on ease of use alone | Davis 1989 (B) | Usefulness predicted use more strongly |
| Password rules that force many changing secrets | Adams & Sasse 1999 (B) | Policy, not carelessness, produced writing passwords down |
| "Method X finds more problems" | Gray & Salzman 1998 (B) | The classic comparisons were flawed |
| Usability test of a first-week concept | Greenberg & Buxton 2008 (C) | Early tests can kill new ideas; critique instead |
| Badge for the one item that differs | Treisman & Souther 1985 (A) | An added feature pops out, a missing one does not |
| Thumbnail, poster or hero that must read at a glance | Potter 1975 (A); Thorpe et al. 1996 (A) | Gist is registered within about 150 ms |
| Low-to-high scale direction | Dehaene et al. 1993 (A) | Small is left in left-to-right readers |
| Tips and tours for returning experts | Kalyuga et al. 2003 (A) | Novice support hinders experts; fade it |
| Animated explanation of a process | Tversky et al. 2002 (B) | Helps only if perceivable and congruent |
| Self-rated understanding in research | Rozenblit & Keil 2002 (A) | Ask people to explain instead |
| Risk shown as a percentage | Gigerenzer & Hoffrage 1995 (A) | Natural frequencies roughly triple correct answers |
| "You used more than your neighbours" feedback | Schultz et al. 2007 (B) | Add approval, or light users drift up |
| Side-by-side plan comparison | Hsee & Zhang 2004 (B) | Joint evaluation inflates differences people will not feel |

## 11. Where the popular summary is wrong

Corrections found while checking these rows, so the library does not repeat them.

| Popular version | What the source says | Grade of the popular version |
|---|---|---|
| "Why and why-not explanations both improve understanding" | Only "why" improved understanding and trust; "why not" lowered understanding (Lim, Dey & Avrahami 2009) | D |
| "People recognise pictures shown for 100 ms" | Potter's stream ran at up to eight pictures per second, 125 ms each (Potter 1975); the 20 ms figure belongs to Thorpe's single flashes | C |
| "The cognitive dimensions are fourteen" | Counts differ between sources (13 in the 1996 paper by one account); cite the dimensions by name, not by count | C |
| "Animation helps people understand" | Not in general; only where it is perceivable and matches the concept (Tversky et al. 2002) | D |
| "Walking through a door makes you forget" | Shown in 2006; a 2021 series of experiments found no significant doorway effect | B |
| "Most people could not use PGP" | 12 participants; 4 succeeded in 90 minutes (Whitten & Tygar 1999): striking, but one small test | B |
| "Ease of use matters more than usefulness" | Usefulness correlated more strongly with use than ease of use did in both studies (Davis 1989) | D |

## 12. Checks

- [ ] Every paper cited from this file is cited with authors, year and venue exactly as the row gives them.
- [ ] Any number quoted (16% to 46%, under 0.20, 4 of 12, r = .63, 69%, 150 ms, 300 ms) matches its row, with its condition.
- [ ] A grade C paper is cited as a framework or argument, never as "research shows".
- [ ] Lim, Dey & Avrahami 2009 is not cited for "why not" explanations improving understanding.
- [ ] The doorway effect and animation benefits are cited with their caveats, not as settled.
- [ ] Gaze, XR and touch designs answer Buxton's states, the Midas touch and the Heisenberg effect before shipping.
- [ ] Assistant and automation designs state who proposes, decides and acts, and show the active mode.
- [ ] Risk figures for lay readers use natural frequencies.
- [ ] Norm or comparison feedback has been checked for the boomerang effect on people already doing well.
- [ ] A paper not in this file or in [sources.md](../sources.md) is checked against its DOI record before it is cited.
