# Visual, media and brand research canon

*What the landmark papers on charts, colour, type, brands, games, groups, design method and visual rhetoric actually found, how solid each finding is, and where the library uses it.*

This is a lookup, not a reading list: open it before citing a paper, to check the finding, the number and the grade. Its companion [interaction-cognition.md](interaction-cognition.md) holds the HCI, automation, perception and decision papers. The rules built on these findings live in [dataviz.md](../dataviz.md), [color.md](../color.md), [typography.md](../typography.md), [foundations/brand-strategy.md](../foundations/brand-strategy.md), [disciplines/games.md](../disciplines/games.md), [foundations/creativity.md](../foundations/creativity.md) and [principles/persuading-images.md](../principles/persuading-images.md); this file does not repeat them. Books with no single testable finding (Bertin 1967, Wallas 1926) are not listed here; general reading is in [sources.md](../sources.md).

## Contents

1. How to read the tables
2. Data display: theory and interaction
3. Data display: honesty, uncertainty and memory
4. Colour, type and emotion
5. Brands, packaging and the senses
6. Games, conversation and groups
7. Design theory and method
8. Creativity and expertise
9. Visual rhetoric, advertising and presentations
10. Culture, gesture and services
11. Checks

## 1. How to read the tables

Every row was checked in December 2026 against the paper's abstract or full text, its publisher or DOI record, or a reputable account that quotes it. Where only an abstract or summary was available, the row stays at the level of detail that source supports. Rows that could not be checked were left out rather than printed from memory.

- **Grade A** measured and replicated · **B** measured but narrow, small-sample or contested · **C** a framework or maxim with no direct test · **D** folklore or disproved. A framework paper that is widely used but not an experiment is graded C: that grades the evidence, not the paper's importance.
- **The key number** is the one a designer is most likely to quote. When the popular version of the finding differs from the paper, the row says what the paper found.
- **Where in the library** names the file that turns the finding into a rule. Cite the paper from there, not from this table alone.

## 2. Data display: theory and interaction

These papers settle that a chart is a choice of encoding for a task, that encodings can be ranked, and that summary statistics without a plot can hide everything. What is still open is how far the frameworks predict outcomes: the nested model and the task typologies are tools for thinking and for writing a brief, not measured laws.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Mackinlay 1986, *ACM TOG* 5(2) | Treats a chart as a sentence in a graphical language and judges it by two criteria: expressiveness (it shows all the facts and only the facts) and effectiveness (it suits human perception). The APT prototype ranked candidate designs by effectiveness | C | Choosing an encoding by data type before styling it | [dataviz.md](../dataviz.md), [principles/informing.md](../principles/informing.md) |
| Ahlberg, Williamson & Shneiderman 1992, CHI | 18 chemistry students searching the periodic table were significantly faster with dynamic-query sliders than with two form fill-in interfaces (one with graphic output, one all-text) | B | Filters that update results live instead of a submit button | [components/data.md](../components/data.md) |
| Anscombe 1973, *American Statistician* 27(1) | Four small datasets with the same means, standard deviations, correlation and regression line look entirely different when plotted | A | The classic demonstration that a plot comes before a model | [principles/informing.md](../principles/informing.md) |
| Becker & Cleveland 1987, *Technometrics* 29(2) | Brushing: selecting points in one panel of a scatterplot matrix highlights the same cases in every other panel, a dynamic way to read multidimensional data | C | Linked highlighting across coordinated views | [dataviz.md](../dataviz.md) |
| Matejka & Fitzmaurice 2017, CHI | Simulated annealing turned one dataset into 12 shapes (the Datasaurus dozen) whose means, standard deviations and correlation stay equal to two decimal places. Extends Anscombe's 1973 quartet | A | Insisting on a plot before a summary table | [dataviz.md](../dataviz.md), [principles/informing.md](../principles/informing.md) |
| Munzner 2009, *IEEE TVCG* 15(6) | Four nested levels (domain problem, data and task abstraction, encoding and interaction, algorithm), each with its own threats ("wrong problem", "wrong abstraction") and its own validation methods; an error upstream cascades down | C | Structuring a dashboard brief and its evaluation | [dataviz.md](../dataviz.md) |
| Brehmer & Munzner 2013, *IEEE TVCG* 19(12) | A typology that describes every visualisation task by why (consume or produce, search, query), how (the methods) and what (inputs and outputs), linking high- and low-level task lists | C | Writing a chart brief as tasks, not chart types | [dataviz.md](../dataviz.md) |
| Heer & Shneiderman 2012, *CACM* 55(4) | 12 interactive dynamics in three groups: data and view specification (visualise, filter, sort, derive), view manipulation (select, navigate, coordinate, organise), process and provenance (record, annotate, share, guide) | C | A checklist of interactions an analysis tool owes people | [dataviz.md](../dataviz.md), [components/data.md](../components/data.md) |
| Segel & Heer 2010, *IEEE TVCG* 16(6) | From 58 examples: seven genres (magazine, annotated chart, partitioned poster, flow chart, comic strip, slide show, film) and three interactive structures (martini glass, interactive slideshow, drill-down) | C | Choosing a structure for a data story | [dataviz.md](../dataviz.md), [immersion.md](../immersion.md) |
| Robertson, Fernandez, Fisher, Lee & Stasko 2008, *IEEE TVCG* 14(6) | For analysis, static traces and small multiples were significantly faster than Gapminder-style animation, and small multiples were the most accurate; animation was fastest only for presentation, and people enjoyed it | B | Small multiples for analysis, animation only to present | [dataviz.md](../dataviz.md), [motion.md](../motion.md) |

## 3. Data display: honesty, uncertainty and memory

Settled: the framing of a chart (title, axis, encoding) changes what people take from the same data, and uncertainty shown as discrete outcomes is read better by lay people than error bars. Disputed: whether memorable charts are better charts. Borkin's memorability is a recognition score, not comprehension.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Kong, Liu & Karahalios 2018, CHI | With the same chart on refugees or military spending, a slanted title shifted the main message people recalled toward the title; attitudes did not change | B | Writing neutral, specific chart titles | [dataviz.md](../dataviz.md) |
| Borkin et al. 2013, *IEEE TVCG* 19(12) | Across 2,070 visualisations, people agreed on which were memorable; recognisable objects, more colour (7 or more colours scored 1.71 against 1.18 for one) and unusual chart types raised recognition. The authors warn memorable is not the same as good | B | Making a public chart recognisable without trading accuracy | [dataviz.md](../dataviz.md), [media/illustration.md](../media/illustration.md) |
| Haroz, Kosara & Franconeri 2015, CHI | Pictographs that encode the data cost nothing and helped some memory tasks and engagement; superfluous decorative images distracted | B | Icons as units of count, never as decoration on a chart | [dataviz.md](../dataviz.md), [principles/informing.md](../principles/informing.md) |
| Hullman & Diakopoulos 2011, *IEEE TVCG* 17(12) | A qualitative analysis of published narrative visualisations: editorial choices at the data, representation, annotation and interaction levels (what to include, omit, aggregate, how to signal provenance) frame the reading | C | Reviewing a data story for framing before it ships | [dataviz.md](../dataviz.md) |
| Padilla, Creem-Regehr, Hegarty & Stefanucci 2018, *Cognitive Research* 3:29 | A review that fits visualisation decisions to a dual-process model: fast Type 1 reactions to salient encodings, slower Type 2 reasoning when needed; four cross-domain findings (bottom-up attention, encoding biases, cognitive fit, knowledge × encoding) | B | Making the most salient mark the one the decision should rest on | [dataviz.md](../dataviz.md) |
| Bylinskii et al. 2017, UIST | Neural networks trained on importance annotations of about 1,000 graphic designs and click data on 1,400 charts predict which elements people judge important, from the bitmap alone | B | An automated second opinion on hierarchy, not a substitute for a test | [review.md](../review.md), [principles/perceiving.md](../principles/perceiving.md) |
| Pandey, Rall, Satterthwaite, Nov & Bertini 2015, CHI | A crowdsourced study of common distortion techniques, among them the truncated axis: the deceptive version of the same chart measurably changed the message people took away. Effect sizes per technique are in the paper | B | Banning truncated axes on bar charts | [dataviz.md](../dataviz.md), [principles/informing.md](../principles/informing.md) |
| Correll & Gleicher 2014, *IEEE TVCG* 20(12) | Bars with error bars invite within-the-bar bias (values inside the bar read as likelier); in crowdsourced tests, gradient plots and violin plots supported inference about means better | B | Showing a mean with its spread | [dataviz.md](../dataviz.md) |
| Hullman, Resnick & Adar 2015, *PLOS ONE* 10(11) | Hypothetical outcome plots (animated draws) gave more accurate judgements than error bars or violins when comparing two or three quantities; for one quantity the three were about equal | B | Communicating uncertainty to lay readers | [dataviz.md](../dataviz.md) |
| Kay, Kola, Hullman & Munson 2016, CHI | Quantile dotplots of bus arrival times gave 1.15 times lower variance in probability estimates than density plots (about 1 to 3 percentage points more precise). Better decisions were shown later (Fernandes et al., CHI 2018) | B | Predictions in everyday and AI products | [dataviz.md](../dataviz.md), [ai-interfaces.md](../ai-interfaces.md) |

## 4. Colour, type and emotion

Settled: rainbow colour maps mislead, perceptually ordered maps read better, and small marks need larger colour differences. Disputed or failed: claims that a hue improves thinking (red for detail, blue for creativity) did not survive replication, and sex differences in colour preference are small and culture-bound. The typeface findings are narrower than their popular versions: no study here shows serif or sans serif wins on screen.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Borland & Taylor 2007, *IEEE CG&A* 27(2) | A viewpoint column: rainbow maps add false boundaries and hide detail, yet most pseudocoloured IEEE Visualization papers of 2001 to 2005 used them; recommends luminance-ordered maps. A 2023 reply (Ware, Stone & Szafir) defends rainbows for some uses | B | Defaulting to a perceptually ordered sequential map | [dataviz.md](../dataviz.md), [color.md](../color.md) |
| Liu & Heer 2018, CHI | In crowdsourced judgements of relative value, viridis gave consistently low error across conditions; single-hue blues matched it only at large spans; rainbow was ineffective | B | Choosing viridis-like multi-hue maps for continuous data | [dataviz.md](../dataviz.md), [color.md](../color.md) |
| Szafir 2018, *IEEE TVCG* 24(1) | Crowdsourced models for points, bars and lines: the colour difference people can see falls as marks get smaller, and elongated marks are easier to tell apart than points | B | Widening the colour step for small dots and thin lines | [color.md](../color.md), [dataviz.md](../dataviz.md) |
| Heer & Stone 2012, CHI | A probabilistic colour-naming model built from over 3 million naming responses from XKCD readers, with metrics for name saliency and name distance between colours | B | Checking a categorical palette for colours people would call the same name | [color.md](../color.md) |
| Lin, Fortuna, Kulkarni, Stone & Heer 2013, *Computer Graphics Forum* 32 (EuroVis) | Semantically resonant colours (blue for ocean) chosen by experts sped up bar-chart reading against a standard palette, and the authors' algorithm matched the experts | B | Colouring categories by their meaning when they have one | [dataviz.md](../dataviz.md) |
| Mehta & Zhu 2009, *Science* 323 | Reported red helped detail tasks and blue creative ones. A replication with 263 people against the original 69 found no colour effect (Steele, APS 2013) | D | Refusing colour-for-performance claims | [principles/colour-light.md](../principles/colour-light.md) |
| Hurlbert & Ling 2007, *Current Biology* 17(16) | In paired comparisons by 208 British and Han Chinese adults, both sexes preferred bluish colours; women weighted the red end of the red–green axis more. Later work with the Himba did not fit the model | B | Treating colour preference as weak, local and cultural | [color.md](../color.md) |
| Moon & Spencer 1944, *JOSA* 34(1) | The first quantitative harmony model: harmony when colour intervals are unambiguous and colours sit in simple geometric relations in a metric colour space, with ambiguity zones between similarity and contrast. Later tests questioned the interval boundaries | C | The historical root of "pick by interval" palette tools | [principles/colour-light.md](../principles/colour-light.md) |
| Meert, Pandelaere & Patrick 2014, *J. Consumer Psychology* 24 | Six studies: adults and young children preferred glossy over matte, and thirstier people (after salty crackers) preferred gloss more, which the authors trace to a need for water | B | Using gloss knowingly on packaging and premium surfaces | [principles/colour-light.md](../principles/colour-light.md), [media/packaging.md](../media/packaging.md) |
| Meyers-Levy & Zhu 2007, *J. Consumer Research* 34(2) | When salient, a high ceiling primed freedom and more abstract, relational processing; a low one primed confinement and item-specific processing (the "cathedral effect") | B | Physical retail and exhibition spaces; not proven for screens | [principles/persuading-images.md](../principles/persuading-images.md), [media/environmental.md](../media/environmental.md) |
| Beymer, Russell & Orton 2008, BCS-HCI | Eye tracking of about 82 people reading online: smaller sizes lengthened fixations; serif versus sans serif made no significant difference; 12 pt was the best trade-off of speed and preference | B | Setting body size before choosing a classification | [typography.md](../typography.md) |
| Boyarski, Neuwirth, Forlizzi & Regli 1998, CHI | At 10 pt on 1998 monitors, Georgia and Times read at about the same speed but Georgia was preferred; Georgia and Verdana split between performance and preference | B | Not claiming screen faces read faster; they are preferred | [typography.md](../typography.md) |
| Reimer, Mehler, Dobres, Coughlin et al. 2014, *Ergonomics* 57(11) | In a driving simulator, a humanist face (Frutiger) cut total glance time by 10.6 % for men against a square grotesque (Eurostile); the effect was smaller or absent for women | B | Open, distinct letterforms on glanceable displays | [typography.md](../typography.md), [platforms/emerging.md](../platforms/emerging.md) |
| Russell 1980, *JPSP* 39(6) | People's similarity sorting of 28 emotion words fell on a circle in two dimensions, pleasure (valence) and arousal; a rotated version of the same space is Watson and Tellegen's 1985 model | A | Briefing the feel of a brand, film or interface as a point on two axes | [principles/judging.md](../principles/judging.md) |
| Isen, Daubman & Nowicki 1987, *JPSP* 52(6) | Mild positive affect (a few minutes of comedy film, a small bag of candy) improved solutions to Duncker's candle problem and Remote Associates items; negative affect and exercise did not | B | Calm, pleasant work settings for idea sessions | [principles/judging.md](../principles/judging.md), [foundations/creativity.md](../foundations/creativity.md) |

## 5. Brands, packaging and the senses

Settled: brand equity is defined by how people respond to the brand compared with an unbranded version, and design properties of a mark or pack shape impressions before any advertising. Disputed: whether the five personality dimensions hold outside the United States (they were built on American brands), and how far design-type guidelines transfer beyond the categories tested (wine and perfume for packaging).

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Keller 1993, *J. Marketing* 57(1) | Customer-based brand equity is the differential effect of brand knowledge (awareness and image) on how people respond to the brand's marketing, measured against the same offer unnamed | C | Defining what an identity project is meant to move | [foundations/brand-strategy.md](../foundations/brand-strategy.md) |
| Aaker 1997, *J. Marketing Research* 34 | Brand personality, the human traits people attach to a brand, falls into five dimensions: sincerity, excitement, competence, sophistication, ruggedness | B | A shared vocabulary for brand voice and visual tone; check it in non-US markets | [foundations/brand-strategy.md](../foundations/brand-strategy.md), [identity.md](../identity.md) |
| Henderson & Cote 1998, *J. Marketing* 62(2) | Design properties of logos change recognition, affect and image before any promotion; logos that are natural and moderately elaborate score best on image | B | Avoiding both bare geometry and over-drawn marks | [identity.md](../identity.md), [principles/persuading-images.md](../principles/persuading-images.md) |
| Orth & Malkewitz 2008, *J. Marketing* 72(3) | Seven studies found five holistic pack-design types (massive, contrasting, natural, delicate, nondescript), each linked to distinct brand-personality impressions | B | Matching a pack's overall gestalt to the intended personality | [media/packaging.md](../media/packaging.md), [principles/persuading-images.md](../principles/persuading-images.md) |

## 6. Games, conversation and groups

Settled: conversation runs on tight timing and on grounding, people play for several overlapping reasons rather than as fixed types, and group tools fail when the people doing the work are not the people who benefit. Disputed: player typologies. Yee's factors were measured, Bartle's types were observed, and the two are often confused.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Hunicke, LeBlanc & Zubek 2004, AAAI workshop proceedings | Mechanics, dynamics and aesthetics (MDA): designers build from mechanics outward, players meet the game from aesthetics inward; names eight kinds of fun (sensation, fantasy, fellowship, discovery and others) | C | Reasoning from the feeling wanted back to the rules | [disciplines/games.md](../disciplines/games.md) |
| Yee 2006, *CyberPsychology & Behavior* 9(6) | A survey of about 3,000 online players: 10 motivation subcomponents grouped into three components (achievement, social, immersion) that coexist in one person, not exclusive player types | B | Designing for mixed motives instead of personas by "player type" | [disciplines/games.md](../disciplines/games.md), [principles/relating.md](../principles/relating.md) |
| Sacks, Schegloff & Jefferson 1974, *Language* 50(4) | From recordings of natural talk: turn-taking is locally managed by the speakers, with transitions at points where a turn could be complete, keeping gaps and overlaps small | A | Pacing voice and chat agents | [disciplines/conversation.md](../disciplines/conversation.md) |
| Stivers et al. 2009, *PNAS* 106(26) | Across ten languages, answer timing was unimodal with each language's mode between 0 and 200 ms (overall mode 0 ms); language means differed within about 250 ms of the cross-language mean | A | Treating response gaps over about 200 ms as noticeable in voice interfaces | [disciplines/conversation.md](../disciplines/conversation.md), [principles/meaning.md](../principles/meaning.md) |
| Clark & Brennan 1991, in *Perspectives on Socially Shared Cognition* | Common ground is updated only through grounding, and people minimise the joint effort of a contribution; media differ in properties such as copresence and visibility, which change the cost of grounding | C | Choosing the channel and the confirmation style for a collaborative or AI exchange | [disciplines/conversation.md](../disciplines/conversation.md), [disciplines/collaboration.md](../disciplines/collaboration.md) |
| Grudin 1988, CSCW | Group applications fail when those who must do extra work are not those who benefit (a shared meeting scheduler helps the organiser and burdens everyone else), and success needs near-uniform participation | C | Checking who pays and who gains before shipping a shared feature | [disciplines/collaboration.md](../disciplines/collaboration.md) |
| Erickson & Kellogg 2000, *ACM TOCHI* 7(1) | Social translucence: systems should make social activity visible so that awareness, and from it accountability, can follow, as a glass panel in a door does | C | Presence, activity and attribution in shared tools | [disciplines/collaboration.md](../disciplines/collaboration.md), [principles/relating.md](../principles/relating.md) |
| Granovetter 1973, *American J. Sociology* 78 | Of 54 job changers who found work through a contact, 16.7 % saw that contact often, 55.6 % occasionally and 27.8 % rarely: acquaintances carried most of the leads | B | Designing for loose ties (introductions, discovery), not only close friends | [principles/relating.md](../principles/relating.md) |

## 7. Design theory and method

Settled: design problems are rarely fixed in advance, examples shown early anchor the work, and showing alternatives draws harder criticism than showing one design. Still argued: what "design thinking" means as a method, which these papers describe but do not test.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Rittel & Webber 1973, *Policy Sciences* 4 | Ten properties of wicked problems, among them no definitive formulation, solutions judged good or bad rather than true or false, and every solution a one-shot operation | C | Framing a brief honestly when the problem shifts as it is solved | [principles/designing.md](../principles/designing.md) |
| Buchanan 1992, *Design Issues* 8(2) | Design thinking as a liberal art that works across four interpenetrating areas: symbols, things, actions (services) and systems or environments | C | Placing a project among communication, product, service and system work | [principles/designing.md](../principles/designing.md), [foundations/meaning.md](../foundations/meaning.md) |
| Jansson & Smith 1991, *Design Studies* 12(1) | Engineering students (and, in a fourth study, professionals) shown an example for a bike rack, a measuring cup for blind people or a spill-proof cup repeated its features, including flaws that broke the brief, even when warned | A | Generating a first round before looking at references | [foundations/creativity.md](../foundations/creativity.md), [principles/creating.md](../principles/creating.md) |
| Tohidi, Buxton, Baecker & Sellen 2006, CHI | People shown one design rated it higher and criticised it less than when the same design sat among three alternatives; testing found problems but gave few useful redesign ideas | B | Testing alternatives side by side | [methods.md](../methods.md), [principles/designing.md](../principles/designing.md) |

## 8. Creativity and expertise

Settled: interacting groups produce fewer ideas than the same people working alone and pooled, a break helps, and expert judges agree on what is creative. Disputed: how much practice explains. The violin study that fed "10,000 hours" measured solitary practice in 30 students, and a later meta-analysis put practice at 12 % of performance variance overall.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Diehl & Stroebe 1987, *JPSP* 53 | Four experiments on why brainstorming groups underperform nominal groups: production blocking (waiting for a turn) accounted for most of the loss, more than free riding or evaluation apprehension | A | Write first, alone, then share | [foundations/creativity.md](../foundations/creativity.md), [principles/creating.md](../principles/creating.md) |
| Sio & Ormerod 2009, *Psychological Bulletin* 135(1) | Across 117 studies, incubation had a positive effect, larger for divergent tasks than for insight problems; longer preparation helped and demanding filler tasks shrank the effect | A | Scheduling a break between generating and choosing | [foundations/creativity.md](../foundations/creativity.md), [principles/creating.md](../principles/creating.md) |
| Amabile 1982, *JPSP* 43 | The consensual assessment technique: independent judges from the domain rating products (collages, stories) for creativity agree reliably; later studies report inter-rater reliability usually above .70 | A | Judging concepts with several independent experts, not a formula | [critique.md](../critique.md), [foundations/creativity.md](../foundations/creativity.md) |
| Ericsson, Krampe & Tesch-Römer 1993, *Psychological Review* 100 | Three groups of 10 Berlin violin students: the best groups reported more accumulated solitary practice than future music teachers. "10,000 hours" is Gladwell's 2008 gloss; a double-blind replication followed (Macnamara & Maitra 2019) | B | Structured, feedback-rich practice, without the hours myth | [principles/creating.md](../principles/creating.md) |
| Macnamara, Hambrick & Oswald 2014, *Psychological Science* 25(8) | Meta-analysis: deliberate practice explained 12 % of performance variance overall; 26 % in games, 21 % in music, 18 % in sports, 4 % in education and under 1 % in professions | A | Setting honest expectations for skill-building | [principles/creating.md](../principles/creating.md) |

## 9. Visual rhetoric, advertising and presentations

Settled: visual figures (metaphor, pun) draw more elaboration and a warmer attitude to the ad, but only for viewers with the cultural knowledge to read them; humour wins attention at some cost to credibility; slides with a sentence headline and visual evidence beat topic-and-bullets for comprehension. Disputed: the Kuleshov effect, which replicates in some studies and not others.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| McQuarrie & Mick 1999, *J. Consumer Research* 26(1) | Two experiments and reader interviews: visual rhyme, antithesis, metaphor and pun raised elaboration and attitude toward the ad without being harder to understand; the tropes' effects faded or vanished for viewers lacking the cultural competence | B | Using visual metaphor only for audiences who share its code | [principles/persuading-images.md](../principles/persuading-images.md), [media/advertising-email.md](../media/advertising-email.md) |
| Eisend 2009, *J. Academy of Marketing Science* 37 | Meta-analysis of 369 correlations: humour raised attention, positive affect, attitude to the ad and brand, and purchase intention; it lowered source credibility and had no effect on cognitions or liking of the advertiser | A | Humour for awareness, not for trust-dependent claims | [foundations/meaning.md](../foundations/meaning.md), [media/advertising-email.md](../media/advertising-email.md) |
| Mobbs et al. 2006, *Social Cognitive and Affective Neuroscience* 1(2) | 14 people in fMRI rated identical faces differently after negative, neutral or positive film context, with matching brain responses. A 2016 study replicated it; a 2017 study did not | B | Treating sequence as part of the meaning in film and carousels | [media/motion-graphics.md](../media/motion-graphics.md), [principles/persuading-images.md](../principles/persuading-images.md) |
| Garner & Alley 2013, *International J. Engineering Education* 29(6) | 110 engineering students: assertion–evidence slides gave stronger comprehension, fewer misconceptions, lower perceived load and better delayed recall than default topic-and-bullet slides | B | Sentence headlines with visual evidence for teaching decks | [media/presentations.md](../media/presentations.md) |

## 10. Culture, gesture and services

Settled: interfaces adapted to cultural background can be faster and better liked, and gesture acceptability depends on who is watching and where. Contested: SERVQUAL's five dimensions are not universal; later work found the number of dimensions varies by service.

| Paper (authors, year, venue) | What it found (with the key number) | Grade | Use it for | Where in the library |
|---|---|---|---|---|
| Reinecke & Bernstein 2011, *ACM TOCHI* 18 | People were 22 % faster with a culturally adapted interface (MOCCA), needed fewer clicks, made fewer errors and rated it more favourably than the standard US version | B | Adapting density, layout and colour by region, then testing | [internationalization.md](../internationalization.md), [principles/composing.md](../principles/composing.md) |
| Rico & Brewster 2010, CHI | Location and audience significantly changed which mobile gestures people were willing to perform; the paper gives design and evaluation guidelines for social acceptability | B | Preferring subtle gestures for use in public | [gestures.md](../gestures.md), [platforms/emerging.md](../platforms/emerging.md) |
| Parasuraman, Zeithaml & Berry 1988, *J. Retailing* 64(1) | SERVQUAL: 22 paired expectation and perception items, reduced from ten dimensions to five (tangibles, reliability, responsiveness, assurance, empathy) | B | Structuring service research and its survey | [disciplines/service.md](../disciplines/service.md) |

## 11. Checks

- [ ] Every row names authors, year and venue, and the finding matches the paper rather than its popular summary.
- [ ] Every grade follows the scale in section 1; frameworks without experiments are graded C.
- [ ] Each number quoted from this file keeps its unit and its condition (for example "10.6 % for men", "within 250 ms").
- [ ] Claims that failed replication (Mehta & Zhu) are cited only as refuted.
- [ ] "10,000 hours" is never attributed to Ericsson et al. 1993.
- [ ] Borkin et al. 2013 is cited for recognition, not for comprehension or quality.
- [ ] Kay et al. 2016 is cited for precision of probability estimates; decision gains are cited to Fernandes et al. 2018.
- [ ] Boyarski et al. 1998 is cited for preference, not for faster reading.
- [ ] Each "Where in the library" link resolves, and the rule in that file agrees with the row.
- [ ] A paper not in this file is checked against its DOI or publisher page before it is printed anywhere in the library.
