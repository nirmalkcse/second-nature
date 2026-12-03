# Informing: data display, exploration and search

*Twenty-three principles of encoding data, showing it honestly, exploring it and finding information, each with its origin, an evidence grade, the decision it supports in any medium and the way it gets misapplied.*

This volume holds the named principles behind charts, dashboards, tables, data slides, reports and search. The working rules for drawing a chart are in [../dataviz.md](../dataviz.md), data on slides in [../media/presentations.md](../media/presentations.md) and in reports in [../media/documents.md](../media/documents.md), and filters, tables and stat tiles in [../components/data.md](../components/data.md); come here for the reason behind a rule and how far it can be trusted. Related entries already elsewhere: data-ink is [Signal-to-noise ratio](seeing.md#signal-to-noise-ratio), preattentive features are [Pop-out and preattentive features](seeing.md#pop-out-and-preattentive-features) and [Highlighting](perceiving.md#highlighting), the core of foraging is [Information scent and foraging](deciding.md#information-scent-and-foraging), and the case for aliases in search is [Vocabulary problem](meaning.md#vocabulary-problem).

Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved. Two grades in one entry mean the finding and the design rule built on it deserve different marks. Much chart research uses crowd workers on short, simple tasks; where a result is known only from one study, the entry says so.

## Contents

1. Encoding: how data becomes marks
2. Integrity: showing what the data say
3. Exploring: overview, zoom and filter
4. Finding: organising and searching
5. Checks

## 1. Encoding: how data becomes marks

### Bertin's visual variables

**In one line.** A mark can vary in two planar dimensions (position) and six retinal variables (size, value, texture, colour, orientation, shape), and each variable supports only some kinds of reading: grouping, selecting, ordering or measuring.
**Origin.** Bertin 1967, *Sémiologie graphique* (Gauthier-Villars); English translation *Semiology of Graphics* 1983 (University of Wisconsin Press).
**Evidence.** C. A system derived from reasoning and practice rather than experiment; later measurement (Cleveland & McGill) supports its broad order, and cartographers have added variables such as transparency and crispness.
**Use it to.** Match variable to data before drawing: position or size for quantities, value (lightness) for order, hue and shape for categories. Never encode an ordered quantity with hue alone, because hue has no order to the eye.
**Misuse.** Using every variable at once on one mark (a coloured, sized, shaped, rotated point), which no reader can decode.
**See.** [Expressiveness and effectiveness](#expressiveness-and-effectiveness) · [Ranking of elementary perceptual tasks](#ranking-of-elementary-perceptual-tasks) · [../dataviz.md](../dataviz.md)

### Expressiveness and effectiveness

**In one line.** A graphic should express all the facts in the data and only those facts (expressiveness), using the most accurately read encoding available for each one (effectiveness).
**Origin.** Mackinlay 1986, "Automating the design of graphical presentations of relational information", *ACM Transactions on Graphics* 5.
**Evidence.** B. The ranking for quantitative data rests on Cleveland & McGill's measurements; Mackinlay's rankings for ordinal and nominal data were reasoned rather than measured. The criteria underlie automatic chart recommenders.
**Use it to.** Give the most important variable the best channel, position along a common scale, and lesser variables the weaker ones. Check that no encoding implies something false: a line joining unordered categories implies a trend, and a sequential colour ramp on categories implies an order.
**Misuse.** Applying the quantitative ranking to categories (colour hue is poor for amounts but good for telling groups apart).
**See.** [Bertin's visual variables](#bertins-visual-variables) · [Grammar of graphics](#grammar-of-graphics) · [../dataviz.md](../dataviz.md)

### Ranking of elementary perceptual tasks

**In one line.** People judge quantities most accurately from position on a common scale, then position on unaligned scales, then length, direction and angle, then area, then volume and curvature, then shading and colour saturation.
**Origin.** Cleveland & McGill 1984, "Graphical perception: theory, experimentation, and application to the development of graphical methods", *Journal of the American Statistical Association* 79.
**Evidence.** A for the order. Heer & Bostock 2010 (CHI) replicated the main results with crowdsourced participants and found area judged less accurately than length; the exact ranks of neighbouring channels vary by task.
**Use it to.** Default to dot plots, bars and lines; prefer a sorted bar to a pie or a bubble chart when values must be compared; put the comparison the title makes on a shared baseline. On slides and posters the same order holds at a distance.
**Misuse.** Treating the ranking as a ban: area and colour suit overview and pattern (a heatmap, a map) when the exact value is on hover or in the cell.
**See.** [Stevens' power law](seeing.md#stevens-power-law) · [Small multiples](#small-multiples) · [../dataviz.md](../dataviz.md)

### Grammar of graphics

**In one line.** Any chart can be specified as layers that map data variables to visual properties through scales, in a coordinate system, with statistics and facets, instead of being chosen from a menu of chart types.
**Origin.** Wilkinson 1999, *The Grammar of Graphics* (Springer); implemented in ggplot2 (Wickham 2010, "A layered grammar of graphics", *Journal of Computational and Graphical Statistics* 19) and Vega-Lite (Satyanarayan et al. 2017, *IEEE TVCG* 23).
**Evidence.** C. A specification model, not an empirical claim; its value is shown by the libraries built on it.
**Use it to.** Brief a chart, to a person or an agent, as mappings: "x = month (temporal), y = revenue (quantitative, zero-based), colour = region (nominal, five values), one panel per product". The brief then decides the chart, and changes are edits to one mapping.
**Misuse.** Writing specifications that are valid but unreadable (every variable mapped because the grammar allows it).
**See.** [Expressiveness and effectiveness](#expressiveness-and-effectiveness) · [Nested model of visualisation design](#nested-model-of-visualisation-design) · [../dataviz.md](../dataviz.md)

### Nested model of visualisation design

**In one line.** A visualisation can fail at four nested levels: the wrong problem, the wrong data abstraction, the wrong encoding or interaction, or a poor algorithm; each level needs its own kind of check.
**Origin.** Munzner 2009, "A nested model for visualization design and validation", *IEEE Transactions on Visualization and Computer Graphics* 15.
**Evidence.** C. A framework for design and validation, widely used in visualisation research.
**Use it to.** Before polishing a dashboard, confirm the outer levels: interview the people who will use it about the decision it serves, then decide what data and derived measures answer that, and only then choose charts. Validate each level differently: observation for the problem, a usability test for the encoding, timing for the algorithm.
**Misuse.** Testing chart readability when the chart answers a question nobody asked.
**See.** [Grammar of graphics](#grammar-of-graphics) · [Situation awareness (three levels)](operating.md#situation-awareness) · [../research.md](../research.md)

## 2. Integrity: showing what the data say

### Chartjunk

**In one line.** Decoration that encodes no data (illustration, heavy frames, 3D, ornamental fills) was named chartjunk and condemned; the evidence shows its cost depends on whether it competes with the data.
**Origin.** Tufte 1983, *The Visual Display of Quantitative Information* (Graphics Press).
**Evidence.** B, and more nuanced than the slogan. Embellished charts were read as accurately as plain ones and recalled better weeks later in a 20-person study (Bateman et al. 2010, CHI); human-recognisable objects made charts more memorable in a study of 2,070 visualisations (Borkin et al. 2013, *IEEE TVCG* 19), whose authors note memorable is not the same as good; pictographs that represent the data had no cost, while superfluous images distracted (Haroz, Kosara & Franconeri 2015, CHI).
**Use it to.** Remove decoration inside the plotting area that competes with the data (textures, 3D, gradients on bars), and allow imagery that represents the data (a unit pictogram, an icon per category) or a single image beside the chart for memorability on a poster, slide or report cover.
**Misuse.** Stripping every chart to grey minimalism for a public audience that needs a reason to look; or citing Bateman to justify clip art inside the axes.
**See.** [Signal-to-noise ratio](seeing.md#signal-to-noise-ratio) · [Picture superiority effect](attending-remembering.md#picture-superiority-effect) · [../dataviz.md](../dataviz.md)

### Lie factor and graphical integrity

**In one line.** The size of an effect as drawn should match its size in the data; Tufte's lie factor is the ratio of the two and should be close to 1.
**Origin.** Tufte 1983, *The Visual Display of Quantitative Information*, chapter on graphical integrity.
**Evidence.** A for the harm of the commonest distortions. Truncated axes, area encodings and inverted axes misled crowd readers (Pandey et al. 2015, CHI); truncation exaggerated perceived effect size even when the chart marked the break (Correll, Bertini & Franconeri 2020, CHI).
**Use it to.** Start bars and areas at zero; scale icons and bubbles by area, not radius; keep units and periods consistent across panels; adjust money for inflation over long periods; choose a line or dot plot with a stated range when small differences matter.
**Misuse.** Treating "always start at zero" as universal: for a line of body temperature or a share price, a zero baseline hides the meaningful variation. The test is whether the drawn change matches the change that matters.
**See.** [Ranking of elementary perceptual tasks](#ranking-of-elementary-perceptual-tasks) · [Framing effect](deciding.md#framing-effect) · [../dataviz.md](../dataviz.md)

### Compared to what

**In one line.** A number means little alone; it becomes information when set against a reference: a target, a previous period, a peer, a range.
**Origin.** Tufte 1990, *Envisioning Information* (Graphics Press), which puts comparison at the heart of quantitative reasoning.
**Evidence.** C. A maxim; supported indirectly by work showing people judge numbers relative to whatever reference is present (anchoring).
**Use it to.** Give every KPI tile, headline figure and chart a stated comparison: "£1.2M, up 8% on last quarter, 4% below target". Choose the reference deliberately, because it sets the reading.
**Misuse.** Choosing the reference that flatters (a bad month as the base) or leaving it implicit so that each reader supplies a different one.
**See.** [Anchoring](deciding.md#anchoring) · [Natural frequencies](judging.md#natural-frequencies) · [../components/data.md](../components/data.md)

### Anscombe's quartet

**In one line.** Datasets with the same mean, variance, correlation and regression line can look completely different when plotted, so summary statistics alone can hide the story.
**Origin.** Anscombe 1973, "Graphs in statistical analysis", *The American Statistician* 27; generalised by Matejka & Fitzmaurice 2017, "Same stats, different graphs", CHI (the Datasaurus Dozen).
**Evidence.** A as a demonstration: the datasets are constructed, and the point holds by arithmetic.
**Use it to.** Show the distribution beside any average on a dashboard or report: a strip plot, histogram or range. In an AI summary of data, include or link a plot of the data it summarises.
**Misuse.** A dashboard of averages only; a "mean response time" that hides a long tail of slow requests.
**See.** [Simpson's paradox](#simpsons-paradox) · [Ensemble perception](seeing.md#ensemble-perception) · [../dataviz.md](../dataviz.md)

### Simpson's paradox

**In one line.** A pattern that holds in every subgroup can reverse when the subgroups are combined, because the groups differ in size and composition.
**Origin.** Simpson 1951, *Journal of the Royal Statistical Society B* 13; the classic case is Bickel, Hammel & O'Connell 1975, "Sex bias in graduate admissions: data from Berkeley", *Science* 187.
**Evidence.** A as a mathematical fact. In Berkeley's 1973 figures about 44% of 8,442 men and 35% of 4,321 women were admitted, yet most departments did not favour men: women applied more often to the departments that admitted fewer applicants of either sex.
**Use it to.** In dashboards and A/B test reports, show results by the segments that differ in mix (device, country, plan) beside the total, and warn when the direction differs. Let filters show whether a trend survives segmentation.
**Misuse.** Mining segments until a reversal appears; treating the segmented view as always right, when the correct view depends on the causal question.
**See.** [Anscombe's quartet](#anscombes-quartet) · [Base-rate neglect](judging.md#base-rate-neglect) · [Confirmation bias](deciding.md#confirmation-bias)

### Small multiples

**In one line.** Repeat one small chart per category with identical scales, so the eye compares shape and position across panels instead of untangling overlaid series.
**Origin.** Named and popularised by Tufte 1983 and 1990.
**Evidence.** B. For analysis of trends, small multiples were more accurate than animation, and both static views were faster than animation (Robertson et al. 2008, *IEEE TVCG* 14); the design rule beyond that is practice.
**Use it to.** Replace a line chart of more than about five series, an unreadable stacked chart or an animated trend with a grid of panels on shared axes, ordered by value or a meaningful key. On a printed report or poster, one page of multiples beats a page per chart.
**Misuse.** Independent y-axes per panel without saying so, which makes every panel look equally dramatic; panels too small to read on a phone.
**See.** [Ranking of elementary perceptual tasks](#ranking-of-elementary-perceptual-tasks) · [Similarity](seeing.md#similarity) · [../media/presentations.md](../media/presentations.md)

### Garbage in, garbage out

**In one line.** Output can be no better than its input; a polished chart or a fluent AI answer built on bad data is still wrong.
**Origin.** The idea in Babbage 1864, *Passages from the Life of a Philosopher*, answering whether wrong figures put into his machine would give right answers; the phrase itself is from early computing.
**Evidence.** C. A maxim; the design point is that presentation quality makes people trust the output more, which raises the cost of bad input.
**Use it to.** Constrain and validate inputs where data is entered, show data provenance and freshness beside every chart and AI answer ("Source: billing system, updated 09:00"), and flag incomplete periods instead of plotting them as drops.
**Misuse.** Fixing data quality with design polish; hiding missing data by interpolation.
**See.** [Lie factor and graphical integrity](#lie-factor-and-graphical-integrity) · [Automation bias and algorithm aversion](wanting.md#automation-bias-and-algorithm-aversion) · [../ai-interfaces.md](../ai-interfaces.md)

## 3. Exploring: overview, zoom and filter

### Visual information-seeking mantra

**In one line.** Overview first, zoom and filter, then details on demand; Shneiderman adds relate, history and extract.
**Origin.** Shneiderman 1996, "The eyes have it: a task by data type taxonomy for information visualizations", IEEE Symposium on Visual Languages.
**Evidence.** C. One of the most cited guidelines in visualisation, offered from experience; a review of papers citing it found it used as a design rationale more than tested (Craft & Cairns 2005, Information Visualisation conference).
**Use it to.** Open a dashboard, map or report on the whole picture, let people narrow it with filters and zoom, and keep exact values for hover, a drawer or an appendix. On slides, the overview slide comes before the detail.
**Misuse.** An overview that shows everything at once with no hierarchy; or forcing every visit through the overview when the person came for one record.
**See.** [Progressive disclosure](building.md#progressive-disclosure) · [Overview and detail, and semantic zoom](#overview-and-detail-and-semantic-zoom) · [../dataviz.md](../dataviz.md)

### Focus plus context (fisheye views)

**In one line.** Show the item in focus in full detail and its surroundings compressed in the same view, so people see where they are without leaving what they are doing.
**Origin.** Furnas 1986, "Generalized fisheye views", CHI '86, which defines a degree of interest from importance and distance from the focus; the hyperbolic browser in Lamping, Rao & Pirolli 1995, CHI '95.
**Evidence.** B. Lab comparisons, reviewed by Cockburn, Karlson & Bederson 2009 (*ACM Computing Surveys* 41), show benefits that depend on the task; visual distortion can make targeting and judging distance harder.
**Use it to.** In long lists, outlines, code, timelines and maps, keep the current item expanded and neighbours as compact rows or ticks; collapse distant sections to headings with counts. Prefer filtering by relevance (non-visual fisheye) to geometric distortion.
**Misuse.** Distorting geometry where distances or sizes must be judged, such as maps or charts.
**See.** [Overview and detail, and semantic zoom](#overview-and-detail-and-semantic-zoom) · [Visual hierarchy](seeing.md#visual-hierarchy) · [../navigation.md](../navigation.md)

### Overview and detail, and semantic zoom

**In one line.** Show detail and overview in separate linked views (a minimap, a thumbnail strip), or zoom so the representation changes with scale and not only its size.
**Origin.** Semantic zoom in Perlin & Fox 1993, "Pad", SIGGRAPH '93, and Bederson & Hollan 1994, "Pad++", UIST '94; classified with focus plus context in Cockburn, Karlson & Bederson 2009.
**Evidence.** B. Overview panes and zooming have been compared in many lab studies; results depend on the task and on the size of the space.
**Use it to.** Give large canvases, documents and calendars a minimap or a page strip that shows the current viewport; when zooming out, switch to a summary form (months show event counts, a design canvas shows frame names) rather than shrinking unreadable detail.
**Misuse.** An overview pane too small to be useful, or zoom that only scales, so text becomes unreadable at every level but one.
**See.** [Focus plus context (fisheye views)](#focus-plus-context-fisheye-views) · [Spatial memory](attending-remembering.md#spatial-memory) · [../navigation.md](../navigation.md)

### Dynamic queries

**In one line.** Filters that update the results instantly and continuously as a control moves let people explore data faster than submitting queries.
**Origin.** Ahlberg, Williamson & Shneiderman 1992, "Dynamic queries for information exploration: an implementation and evaluation", CHI '92.
**Evidence.** B. Eighteen chemistry students were significantly faster with slider-driven dynamic queries than with two form-filling interfaces; the approach became range sliders and live faceted filters everywhere.
**Use it to.** Update counts and results as filters change, within about 100 ms where possible (convention), and show the count beside each facet value before it is chosen. Use range sliders paired with typed inputs for price and date.
**Misuse.** Live filtering that triggers a slow full reload on every keystroke, or a list that jumps under the pointer; debounce and keep position stable.
**See.** [Response-time limits and the Doherty threshold](acting.md#response-time-limits-and-the-doherty-threshold) · [Faceted classification and search](#faceted-classification-and-search) · [../components/data.md](../components/data.md)

### Brushing and linking

**In one line.** Selecting items in one view highlights the same items in every other view, so relations across variables become visible.
**Origin.** Becker & Cleveland 1987, "Brushing scatterplots", *Technometrics* 29.
**Evidence.** C. A standard technique of exploratory analysis; its value is shown in practice more than in controlled tests.
**Use it to.** In dashboards with several charts of the same records, let a selection in one (a date range, a region) highlight or filter the others, show the selection as a removable chip, and keep it on keyboard as well as pointer.
**Misuse.** Linking views that do not share records, or filtering silently so people do not know why numbers changed.
**See.** [Dynamic queries](#dynamic-queries) · [Common fate](seeing.md#common-fate) · [../dataviz.md](../dataviz.md)

## 4. Finding: organising and searching

### LATCH (five hat racks)

**In one line.** Information can be organised in only five basic ways: by location, alphabet, time, category or hierarchy (a continuum of magnitude).
**Origin.** Wurman 1989, *Information Anxiety* (Doubleday).
**Evidence.** C. A practitioner's classification; useful as a checklist, not exhaustive in a strict sense.
**Use it to.** Choose the primary order of any collection (a store, a report appendix, a conference programme, an archive) by the question people bring: when (time), where (location), what kind (category), how much (hierarchy), or a known name (alphabet). Offer a second order as a sort or a view.
**Misuse.** Alphabetical order for things people do not know the names of; category schemes that reflect the organisation chart.
**See.** [Faceted classification and search](#faceted-classification-and-search) · [Mental models](attending-remembering.md#mental-models) · [../navigation.md](../navigation.md)

### Faceted classification and search

**In one line.** Describe items by several independent attributes (facets) that people combine in any order, instead of forcing them down one hierarchy.
**Origin.** Ranganathan 1933, *Colon Classification*; tested for search interfaces by Yee, Swearingen, Li & Hearst 2003, "Faceted metadata for image search and browsing", CHI '03.
**Evidence.** B. In a study of 32 art-history students searching 35,000 images, 90% preferred the faceted interface to a standard keyword baseline, despite its unfamiliarity.
**Use it to.** For collections of hundreds of items or more, define facets from how people describe the items (size, price, author, date), show counts per value, combine values with OR within a facet and AND across facets, and show applied filters as removable chips.
**Misuse.** A facet that is really a hierarchy in disguise, facets with one value, or values with zero results left clickable.
**See.** [Dynamic queries](#dynamic-queries) · [LATCH (five hat racks)](#latch-five-hat-racks) · [../navigation.md](../navigation.md) · [../components/data.md](../components/data.md)

### Berrypicking

**In one line.** Real searches evolve: people gather useful bits from many places, and each find changes the question, rather than running one query to one perfect result set.
**Origin.** Bates 1989, "The design of browsing and berrypicking techniques for the online search interface", *Online Review* 13.
**Evidence.** C. A model from observation of searchers, consistent with later studies of exploratory search; not a measured law.
**Use it to.** Support the trail, not just the query: keep search history, let people save and collect items across searches, suggest refinements from what they opened, and make "more like this" one step. In AI search, show sources so people can follow them.
**Misuse.** Measuring search success only by the first query's click-through, which misses evolving searches.
**See.** [Patch leaving](#patch-leaving) · [Sensemaking loop](#sensemaking-loop) · [Information scent and foraging](deciding.md#information-scent-and-foraging)

### Patch leaving

**In one line.** A forager leaves a patch when the rate of gain there falls below the average rate available elsewhere, so the easier it is to switch, the sooner people leave.
**Origin.** Charnov 1976, "Optimal foraging, the marginal value theorem", *Theoretical Population Biology* 9; applied to information patches (a site, a results page, a document) by Pirolli & Card 1999, "Information foraging", *Psychological Review* 106.
**Evidence.** B. Well supported in animal foraging and used successfully in models of web and document navigation, which predict recorded behaviour only approximately.
**Use it to.** Put the best matches and the answer early on a results page or in a report, because people leave as soon as gains slow. Treat quick exits from search results as a sign of thin patches, and make returning to the results cheap.
**Misuse.** Padding pages to keep people in them; reading short visits as failure when the answer was found at once.
**See.** [Information scent and foraging](deciding.md#information-scent-and-foraging) · [Satisficing](deciding.md#satisficing) · [Inverted pyramid](#inverted-pyramid)

### Sensemaking loop

**In one line.** Analysts alternate between foraging for information and making sense of it: collecting, extracting evidence, building a schema, forming hypotheses and presenting, looping back when the structure fails.
**Origin.** Russell, Stefik, Pirolli & Card 1993, "The cost structure of sensemaking", INTERCHI '93; Pirolli & Card 2005, "The sensemaking process…", a cognitive task analysis of intelligence analysts presented at the International Conference on Intelligence Analysis.
**Evidence.** C. A model from cognitive task analysis of intelligence analysts; widely used to design analysis tools, not tested as a predictive model.
**Use it to.** In research, analysis and AI tools, give people places to collect (a clipboard, a board), annotate, group and reframe what they find, and to export a summary, not only a search box. Keep the link from each claim back to its source.
**Misuse.** Tools that answer queries but give nowhere to hold and arrange the answers.
**See.** [Berrypicking](#berrypicking) · [Patch leaving](#patch-leaving) · [Confirmation bias](deciding.md#confirmation-bias)

### Inverted pyramid

**In one line.** Put the most important information first, then supporting detail in falling order, then background, so a reader who stops at any point has the most important part.
**Origin.** News-writing practice of the nineteenth and twentieth centuries; when and why it spread is examined in Pöttker 2003, "News and its communicative quality: the inverted pyramid, when and why did it appear?", *Journalism Studies* 4(4). The consulting form, answer first and then grouped support, is the [Pyramid principle](persuading-images.md#pyramid-principle).
**Evidence.** C. A writing convention, consistent with measured reading behaviour in which people scan headings and first lines and leave pages early (patch leaving).
**Use it to.** Lead notifications, emails, error messages, executive summaries, changelogs, chart titles and the top of every page with the outcome or action, then the reason, then detail, so the first sentence works alone. In a list of changes, lead with what affects the reader; on a slide, the action title states the finding.
**Misuse.** Burying the answer under context in reports and AI answers; openings such as "We're excited to announce"; a "conclusion first" summary that the body does not support; forcing it onto instructions, stories or legal text that must be read in order.
**See.** [Patch leaving](#patch-leaving) · [Serial position effect](attending-remembering.md#serial-position-effect) · [Satisficing](deciding.md#satisficing) · [../writing.md](../writing.md) section 2 · [../disclosure.md](../disclosure.md) section 7 · [../media/presentations.md](../media/presentations.md) section 2

## 5. Checks

- [ ] Each data variable is mapped to a visual variable that supports its type: position or length for amounts, lightness for order, hue or shape for categories
- [ ] The comparison the title makes sits on a shared baseline or common scale
- [ ] Every chart brief names its mappings (x, y, colour, facet) and the decision it serves
- [ ] Decoration inside the plotting area encodes data or is removed; imagery outside it is a single, relevant image
- [ ] Bars and areas start at zero, icons scale by area, and any truncated line axis is stated with its range
- [ ] Every KPI and headline number shows its comparison (target, previous period or peer)
- [ ] Averages on dashboards and reports appear beside a view of the distribution
- [ ] Results that depend on segment mix are shown by segment beside the total
- [ ] More than about five overlaid series become small multiples on shared, stated axes
- [ ] Every chart and AI answer about data shows its source and the time it was last updated
- [ ] Dashboards open on an overview; filters update results and counts in about 100 ms, and applied filters show as removable chips
- [ ] Facets have counts, combine with OR within and AND across, and hide values with no results
- [ ] Search matches synonyms and misspellings, and failed queries are logged and reviewed
- [ ] Notifications, summaries, error messages and chart titles state the conclusion first
