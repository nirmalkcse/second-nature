# Data visualisation: charts, numeric tables and dashboards

*How to choose, draw, label, colour and ship charts, tables of numbers and dashboards so that people read the right thing quickly.*

Components that show collections (tables, stat tiles, filters) are built in [components/data.md](components/data.md); this file decides what to plot and how it should look. Colour mechanics are in [color.md](color.md) and the type scale in [typography.md](typography.md), locale-correct numbers in [internationalization.md](internationalization.md), accessibility in general in [accessibility.md](accessibility.md), and calm refresh in [feedback.md §10](feedback.md). Not covered: statistical method, mapping cartography in depth, and 3D scientific visualisation.

**Goes further:** [media/presentations](media/presentations.md) (charts on slides) · [principles/informing](principles/informing.md) (data display principles, graded) · [media/premium-brands](media/premium-brands.md) (honest charts in finance) · [canon/visual-media-brand](canon/visual-media-brand.md) (the visualisation papers).

## Contents

1. How to read this file
2. Choosing a chart by the question
3. What the eye judges well
4. Data-ink and its limits
5. Colour for data
6. Axes, scales and honesty
7. Annotation and titles
8. Numbers in tables
9. Small multiples and sparklines
10. Interaction
11. Animation in charts
12. Responsive charts
13. Accessible charts
14. Dashboards
15. Empty, loading and error states
16. Common mistakes
17. Libraries
18. Checks

## 1. How to read this file

- **Evidence is graded:** **A** measured and replicated, **B** measured but narrow, contested or small-sample, **C** a maxim from practice, **D** folklore or disproved.
- **Marks:** `(convention)` is common practice with no canonical source; `(estimate)` is this library's working number. A source in short form means it was read for the claim; `(from memory)` means it was not re-read this session and should be checked before it is quoted.
- **Support and versions** are as of December 2026 and carry a fallback.
- **The first question** is not "which chart" but "what should the person be able to say after looking?" The chart is the answer to that sentence.

## 2. Choosing a chart by the question

| Question | First choice | Also | Avoid |
| --- | --- | --- | --- |
| Compare values across categories | Horizontal bar, sorted | Dot plot (many categories), lollipop | Pie with many slices, radar |
| How does it change over time | Line | Area for one series, bars for few discrete periods, slope chart for two points | Bars for dense daily data, 3D |
| What is the distribution | Histogram, or box or violin plot for groups | Strip or beeswarm for small n, ECDF | A bar of the mean alone |
| What share of a whole | Stacked bar of one bar, or a sorted bar of shares | Pie or donut with two to four slices and labels, treemap for hierarchy | Pie of many near-equal slices |
| How do two quantities relate | Scatter | Connected scatter for time paths, hexbin or density for many points | Dual-axis line of unrelated series |
| Flow between stages or groups | Sankey or alluvial (few nodes), funnel as sorted bars | Chord only for experts | A hairball of crossing links |
| Where | Choropleth (rates, not counts), proportional symbols (counts) | Cartogram, tile grid map | A choropleth of raw counts, which maps population |
| Exact values matter | Table | Table with in-cell bars | A chart with a legend of numbers |

Choose a **table** when people look up exact values or have many units and measures; choose a chart when the shape (trend, gap, outlier) is the point (Few, from memory). A good test is whether a person would read the numbers off or the pattern off.

## 3. What the eye judges well

Cleveland and McGill (1984) ranked how accurately people extract a quantity from a visual encoding: position along a common scale first, then position along non-aligned scales, then length, direction and angle, then area, then volume and curvature, then shading and colour saturation (evidence A in direction; the six ranks were checked against a course summary of the paper in December 2026, not the paper itself. The 1984 paper groups length, direction and angle in one rank; the authors' 1985 paper lists length before angle and slope, from memory). Heer and Bostock (2010) replicated the position, length and angle tasks with a large crowdsourced sample on Mechanical Turk and found rankings similar to the original, and added area encodings, which were judged less accurately than length (read via the paper's abstract and summaries, December 2026: evidence A for the ordering, with the caveat that crowd workers are not a lab).

What this means for decisions:

- **Bars and dots beat pies for comparison.** A bar compares by length against a common baseline; a pie asks for angle or area. A pie is acceptable for the narrow job of showing one share against the whole when there are two to four slices, labelled with their values. Skau and Kosara (2016) separated the three cues (arc length, centre angle, area) in two experiments and found angle the least important, with a donut read as accurately as a pie (the paper, read December 2026: two crowdsourced studies; the thinnest donut was somewhat worse; evidence B, one paper). So do not argue for or against a donut from its angles; defend it on a labelled centre figure, if at all.
- **Sort bars** by value unless the categories have an order (months, age bands); a sorted bar chart answers "which is biggest" without effort.
- **Dual axes mislead** because the position of two lines against each other depends entirely on the two scales chosen, so any crossing is an artefact. Use two charts stacked on a shared x axis, or index both series to 100 at a start date.
- **3D and perspective** distort length and area (the front of a bar looks larger), add no data, and make values hard to read off a gridline. Never use 3D for bars, pies or areas.
- **Colour as the main encoding** of a quantity (a heatmap) is among the least accurate; use it when pattern matters more than value, and add the number on hover or in cells when it does.

## 4. Data-ink and its limits

Tufte's data-ink principle (*The Visual Display of Quantitative Information*, 1983) says to maximise the share of ink that shows data, and to erase non-data ink and redundant ink (evidence C: a maxim that sharpened practice more than it was tested). Taken as a rule it overreaches. Bateman et al. (CHI 2010) compared Nigel Holmes's embellished charts with plain versions: the two were understood equally well, and the embellished ones were recalled better after a delay (and some critics note limits in the design; evidence B). The authors themselves caution against concluding that all charts should be embellished.

What to take from both:

- **Remove what does not help reading:** heavy borders, a gridline on every tick, a background tone, a legend that repeats direct labels, drop shadows, gradients that vary a bar's value. These cost attention and give nothing.
- **Keep what helps reading or memory:** a light gridline, a direct label, a single memorable annotation, a thoughtful title. Restraint is a default, not a ban on character.
- **Do not decorate with a picture that encodes nothing** inside the plotting area. A pictogram that scales area, or a pictorial unit chart with a clear unit, is a chart; a bar made of stacked cartoon figures with no unit is a decoration.
- **A chart's tone is part of its message.** A news-style annotated line and a regulated-report bar are right in their places; the choice is about audience and consequence, not purity.

## 5. Colour for data

Three jobs, three kinds of scale.

| Job | Scale | Rule |
| --- | --- | --- |
| Tell series or categories apart | Categorical | At most about six to eight hues (convention); beyond that people cannot match a colour to a legend entry, so group, facet or label directly |
| Show low to high | Sequential, one hue, lightness rising | Lightness is the carrier; hue may drift a little (viridis-like) for extra resolution |
| Show above and below a meaningful middle | Diverging, two hues meeting at a neutral | The neutral sits at the true midpoint (zero, a target, the mean) |

**Build in OKLCH** ([color.md §6](color.md); `assets/color.js`), where equal steps of lightness are perceptually equal, so a ramp does not have bands that look darker than they are. A sequential ramp holds hue near-constant and steps L evenly while chroma peaks mid-way and eases at the ends so every step stays in gamut:

```css
/* untested */
:root {
  --sn-seq-1: oklch(0.96 0.02 250); --sn-seq-3: oklch(0.80 0.07 250);
  --sn-seq-5: oklch(0.62 0.13 250); --sn-seq-7: oklch(0.44 0.12 250);
  --sn-seq-9: oklch(0.28 0.08 250);
  --sn-div-neg: oklch(0.55 0.15 40); --sn-div-mid: oklch(0.95 0.005 100);
  --sn-div-pos: oklch(0.55 0.13 250);
}
```

- **ColorBrewer** (Brewer and Harrower, from memory) is the established source of tested sequential, diverging and qualitative schemes, with flags for colour-blind safety, print and photocopy. Start there before inventing.
- **Safe for colour-vision deficiency:** vary lightness as well as hue in a categorical set so series survive greyscale ([color.md §6](color.md)); avoid red against green and blue against purple ([color.md §10](color.md)); the eight-colour set by Masataka Okabe and Kei Ito (their Color Universal Design guide, 2002, revised 2008; from memory) was designed for this and is a sound categorical default. Test with a vision emulator.
- **Never colour alone** (WCAG 2.2, SC 1.4.1). Direct labels at line ends, markers of different shapes, pattern fills for areas and bars, and position all carry the series without the legend.
- **Contrast of marks:** a mark that carries information needs 3:1 against its background (WCAG 2.2, SC 1.4.11), and adjacent fills need an outline or gap if they do not differ by 3:1.
- **Emphasis by contrast.** Grey everything, then colour the one series the title is about; the accent works only while it is rare (Von Restorff, [color.md §6](color.md)).
- **Colour carries meaning once.** If red means bad in one chart it means bad in all; do not reuse a status colour for a category.
- **Dark mode is a second palette,** not an inversion: lift lightness of marks, reduce chroma slightly and re-check contrast ([color.md §9](color.md)).

## 6. Axes, scales and honesty

- **Bars start at zero.** Length is the encoding, so a truncated baseline makes a 5% difference look like 50% (evidence A in principle; the mechanism is the length-judgement research in section 3). If the differences are small and matter, use a dot plot or a line, which encode position and may use a non-zero range, and say so on the axis.
- **Lines may truncate,** because position, not length, carries the value, but mark the axis clearly and keep the range honest: a range chosen to make noise look dramatic is the same lie in another form.
- **Log scales** suit multiplicative change and values across orders of magnitude; label the axis "log scale", put gridlines at 1, 10, 100, and never use a log scale for bars, since zero cannot exist on it. Explain it in a sentence for general audiences, who read log charts as linear.
- **Aspect ratio changes the story.** Cleveland's banking to 45 degrees chooses the aspect so the average slope of the line segments is about 45 degrees, which makes changes in slope easiest to see (Cleveland, McGill and McGill 1988; Cleveland 1993; from memory; evidence B: a 2012 study by Talbot, Gerth and Hanrahan questions whether 45 degrees is the best target). Use it for time series meant for trend reading, and for dashboards, where tiles force the ratio, check that the shape still looks like the data.
- **Do not stretch the y axis to fill the box** automatically; set a considered range and round ends to tick marks ("nice" scales).
- **Ticks:** few and round (4 to 6), a light gridline per tick or none with direct labels, units on the axis title or the first tick ("$0", then "10", "20", "30 M"), never a unit on every tick.
- **Sort and order of categories** are part of the message; do not leave them in database order.
- **Missing data is not zero.** Break the line, hatch the gap or label "no data"; interpolating a line across a gap implies data that does not exist.
- **Area and size encodings** scale area, not radius, with the value; label them with a size legend.
- **Cumulative and stacked charts** hide the middle series' trend; use them for totals and the bottom series only, or small multiples instead.
- **Show uncertainty** (a band, an error bar, a range) wherever the data are estimates, because a precise-looking line is a claim of precision.

## 7. Annotation and titles

- **The title states the finding,** not the topic: "Response time doubled after the March release" beats "Response time by week". A subtitle gives the unit, period and source in a quieter style. The reader should get the point from the title alone.
- **Annotate the thing the title names:** a label on the peak, a marker and a short note on the event that explains a change, a reference line for the target or the previous period. Put the note beside the data point, not in a footnote.
- **Direct labels** at the ends of lines and on bars replace a legend, which makes people look away and back (convention, supported by the proximity principle in [principles/seeing.md](principles/seeing.md)).
- **Axis titles** say what and in what unit, with the unit in plain words; rotate nothing that can be written horizontally.
- **Source and date** go under the chart, in small text that still meets 4.5:1, with the last-updated time for live data.
- **Highlight with a single accent** and write the label in the same colour so the pair reads as one.
- **Do not label every point.** Label extremes, the latest value and anything the title mentions.

## 8. Numbers in tables

A table of numbers is a chart of exact values, and it needs the same care ([components/data.md §2](components/data.md) gives the component).

- **Right-align** numbers so digits of the same place line up; give the header the same alignment as its column. Left-align text. Centre nothing numeric.
- **Tabular figures:** `font-variant-numeric: tabular-nums` so every digit has the same width and columns align, and values that update do not jitter ([feedback.md §10](feedback.md); [typography.md](typography.md)). Check the typeface has them; some fonts need a feature tag.
- **Precision:** one number of decimals per column, chosen to the smallest difference that matters, and the same across the rows; do not show 12.4 beside 12.4137. Round for reading and keep full precision for export and copy.
- **Units** go in the column header, not in every cell ("Revenue, $ thousands"); mix units only with a unit in the cell. Currency symbols stay with the figure only for the first row and totals in finance tables (convention).
- **Separators and signs:** a thousands separator on four or more digits (many style guides separate at five, so choose one rule and keep it), the locale's decimal mark and grouping ([internationalization.md](internationalization.md); `Intl.NumberFormat`), a true minus sign (U+2212) or parentheses for negatives per the audience's convention, and a plus on deltas.
- **Compact notation** ("1.2M") in tiles and axes, full values in tables and on hover, never rounding that changes the claim.
- **Zero and missing:** zero shows `0`; missing shows a dash with a text alternative ("no data"); never leave a cell blank.
- **Order rows** by the value that answers the question, or by a stable key; mark totals with a rule above, not a heavier font.
- **Rules and tints:** thin rules along the rows only, none between columns or around the outside; alignment already draws the columns (Bringhurst §4.4.1). Tint groups of related rows rather than every other row (Lupton, p. 157).
- **Say it once:** set a repeated group label or unit once, at the head of its group. Small counts (0 to 5) can be dots, with the number as text for screen readers; in such a dot table an empty cell means none, and the caption says so (after Lupton, p. 159).
- **Hang note marks and signs** outside the digits, so * or † does not push a number out of line.
- **Emphasis:** bold the row or the cell that matters; do not zebra and rule and tint at once. In-cell bars are a data-bar encoding of length from a common baseline and must start at zero.
- **Heatmapped tables** (cell tint by value) need a legend, a sequential scale and the value in the cell.

## 9. Small multiples and sparklines

- **Small multiples** repeat one chart for each category with identical scales and axes, so the eye compares shape and position across panels (Tufte 1983/1990; evidence C, strongly supported in practice). Use them instead of a spaghetti line chart with more than about five series, or a stacked chart whose middle layers are unreadable. Share axes unless the series differ by orders of magnitude, and then say the scales differ. Order panels by value or a meaningful key, and label each panel at its top-left.
- **A sparkline** is a word-sized chart without axes (Tufte, *Beautiful Evidence*, 2006, from memory): a line of 7 to 30 points beside a figure, 24 to 40 px tall (estimate), a dot on the latest value and the min and max optionally marked. It shows trend and volatility, not values, so the number beside it is the answer. Give it the same y range as its neighbours in a column so they compare, or say it is scaled to itself. In a table or tile ([components/data.md §4](components/data.md)) give the text alternative ("up 12% over 30 days") because the line is not readable by assistive technology.
- **A bullet or in-cell bar** against a target is the compact alternative to a gauge (section 14).

## 10. Interaction

- **Details on demand** (Shneiderman's mantra: overview first, zoom and filter, then details on demand; from memory): the chart reads without interaction, and interaction adds precision.
- **Tooltips** appear on hover and, equally, on keyboard focus of the mark, so the information is not mouse-only (WCAG 2.2, SC 1.4.13: content on hover or focus is dismissible, hoverable and persistent). On touch, a press selects a point and shows the tooltip in a fixed readout above the chart rather than under the finger. Position near the mark without covering the neighbouring points; keep the content to the label, the value with units and the date.
- **A crosshair** (a vertical rule that snaps to the nearest x) with one tooltip listing all series is better than one tooltip per line; snap to data, not to pixels, so the readout is always a real value.
- **Brushing and linking:** select a range in one chart and highlight or filter the others; show the filter as a chip with a clear control ([components/data.md §6](components/data.md)). Keyboard: arrows move the brush edges.
- **Zoom and pan:** offer a reset and the current range in text; on touch, pinch zooms the chart only inside it and not the page, so give the chart `touch-action` according to the gestures it uses ([gestures.md](gestures.md)) and leave the page scrollable on the plot's edges.
- **Legend as filter:** a legend entry that toggles a series is a switch with a name and state; do it only when series count is large.
- **Do not hide the key fact behind a hover.** Whatever the title claims is visible without it.
- **Touch targets:** a point or bar is small; make the hit area at least 24 px (WCAG 2.2, SC 2.5.8) or select the nearest by x.

## 11. Animation in charts

- **Purpose is object constancy:** when data change, marks move from where they were to where they go, so the eye tracks the same object; a chart that redraws from nothing breaks the link between old and new. Heer and Robertson (2007) ran two controlled experiments on animated transitions between statistical graphics and report that such transitions can significantly improve graphical perception (the paper, read December 2026: 24 people; staged was preferred, though in one chart plain animation was the more accurate; evidence B). They recommend staging a complex transition in steps; that staging was preferred but helped accuracy less consistently, and that later work found staggering helps little (Chevalier, Dragicevic and Franconeri 2014), are from memory.
- **Animate** a change the person caused (a filter, a new period) in 200 to 400 ms with an ease-out ([motion.md](motion.md)); **do not animate** the first draw of a dashboard seen daily, or the continuous tick of a live number.
- **Stagger bars** only for the first reveal, 20 to 40 ms apart and finished within 400 ms (estimate), never on updates.
- **Interrupt cleanly:** a new change retargets from the current state, and `prefers-reduced-motion` jumps to the end state.
- **Avoid** spinning pies, bouncing bars and animated counting that delays reading a number.

## 12. Responsive charts

- **Redraw, do not shrink.** A 900 px chart scaled to 340 px has unreadable text. At narrow widths reduce the tick count, abbreviate labels, drop the legend in favour of direct labels, move a long axis label into the title, and switch a vertical bar chart with long labels to horizontal.
- **Choose the aspect ratio per breakpoint:** wide for desktop time series, close to 4:3 or 1:1 on phones, so slopes stay readable (section 6).
- **Keep text at least 11 to 12 px** after layout, and 16 px for the title; chart text does not scale below the body's floor ([layout.md](layout.md)).
- **Container, not viewport:** size from the container (`ResizeObserver`, or container queries) so a chart in a sidebar and in a page both fit.
- **Dense data on phones:** aggregate (weekly instead of daily), show a sparkline with a tap to open the full chart, or offer the table.
- **Scrolling:** allow a wide chart to scroll sideways in a labelled wrapper only when the x axis must stay long; pin the y axis outside the scroller.
- **Print:** black text, a pattern in place of colour where printed in greyscale, and no hover-only content.

## 13. Accessible charts

- **Text alternative in two levels:** a short `aria-label` or `alt` that states what the chart is and its main finding, and a long description or the data table nearby for the rest. The title that states the finding does most of the work.
- **Always offer the data** as a table (a "View as table" control or a table below, [components/data.md §2](components/data.md)); it serves screen-reader users, people who prefer numbers and export.
- **SVG** gets `role="img"` with `aria-labelledby` pointing to its `<title>` and `<desc>`, unless it is interactive, in which case each mark gets a role and name.
- **Keyboard:** the chart is one tab stop; arrow keys move between points or series, Home and End jump, and focus shows a visible mark and the tooltip content; Escape leaves a zoomed state. Do not make every bar a tab stop.
- **Colour and contrast:** section 5. Patterns and direct labels back up colour.
- **Motion and flashing:** respect `prefers-reduced-motion`, and do not flash (WCAG 2.2, SC 2.3.1).
- **Chartability** is a set of testable heuristics for accessible data visualisation made by Frank Elavsky, licensed CC-BY-SA, with 50 tests in total and a 14-test shortlist, organised under seven principles: the four WCAG ones (perceivable, operable, understandable, robust) plus compromising, assistive and flexible (read December 2026). Use the shortlist as a review checklist; its "compromising" principle names where a chart's design forces a trade-off to be stated.
- **Sonification and tactile** outputs are beyond a default build; offer the table first.

## 14. Dashboards

- **One screen for what matters.** Few (*Information Dashboard Design*, 2006, from memory) defines a dashboard as a single-screen display of the most important information needed to achieve objectives, read at a glance. If it needs scrolling or tabs to be understood, it is a report.
- **Most important first:** top left on a left-to-right page, larger than the rest. Put the question each tile answers in its title, and order by the decision it supports.
- **KPI tiles with context:** value, unit, comparison against a target or previous period, and a sparkline ([components/data.md §4](components/data.md)). A number without a comparison is not a measure.
- **Alert by exception:** colour is reserved for what needs action; if everything is red, nothing is. Thresholds come from the owner, not the designer.
- **Gauges and dials** spend a lot of space on one number and cannot show history; a bullet chart or a number with a bar does the job in a tenth of the room.
- **Consistent charts:** one colour per measure across the dashboard, shared time ranges and a global filter bar whose state is always visible and reset in one action ([components/data.md §6](components/data.md)).
- **Limit tiles:** five to nine on a screen (estimate), because each is a decision to look at; remove those nobody has acted on.
- **Calm refresh:** values update at a rate people can read, smooth to the display filter described in [feedback.md §10](feedback.md), keep the previous value until the new one lands, and never reorder tiles or rows under a reading person. Show "Updated 09:42" and let people pause live updates.
- **Drill-down:** every tile leads to the underlying data in one step, and returns to the same filter state.
- **Time and zone:** state the range and zone on the page; compare like with like (the same weekday, the same length of period).
- **Audience:** an executive view shows a few trends and exceptions; an operator's view shows live values and thresholds; do not serve both with one layout.

## 15. Empty, loading and error states

The general patterns are in [components/feedback.md §6](components/feedback.md); for charts specifically:

| State | Show | Avoid |
| --- | --- | --- |
| Loading | A skeleton in the chart's final shape with the axes drawn, no moving bars | A spinner in an empty box; a layout jump when data land |
| Refreshing | The old chart at full strength, a quiet "Updating" label | Blanking the plot |
| Empty (no data yet) | The frame, a sentence on what will appear and when, one action | A flat line at zero, which says "zero" |
| Empty (filtered out) | The filters in effect and a way to relax them | An empty axis with no message |
| Partial | Draw what exists, mark the gap and the cause | A line interpolated across a gap |
| Error | What failed, whether the old data are shown, a retry | A blank tile or a raw error code |
| Stale | The data's time and a refresh control | Silent old numbers |

## 16. Common mistakes

| Mistake | Why it misleads | Fix |
| --- | --- | --- |
| Truncated bar baseline | Bar length no longer matches value | Start at zero, or switch to a dot plot |
| Dual y axes | Any crossing is an artefact of two chosen scales | Two stacked charts, or index to 100 |
| Pie of many slices, or 3D pie | Angles and areas are judged poorly; tilt distorts | Sorted bar |
| Rainbow colour scale | Uneven perceived steps, no order, fails in colour blindness | A sequential ramp from one hue (OKLCH) |
| Legend far from the data | The eye shuttles between two places | Direct labels |
| Choropleth of raw counts | Maps population, not the effect | Rates, or proportional symbols |
| Line across missing data | Implies values that do not exist | Break the line |
| Overplotted scatter | Hides density | Transparency, hexbin or density |
| A title that names the topic | The reader must find the point | State the finding |
| A gauge for one number | Space for no history | A number with a bullet bar |
| Cumulative or stacked chart for comparing middle series | Their baselines move | Small multiples |
| Animation on every update | Delays reading and distracts | Animate only caused changes |
| Colour as the only difference between series | Fails for colour-blind people and in greyscale | Labels, markers, patterns |

## 17. Libraries

Versions and licences are the npm registry's `latest` entries read in December 2026; check for newer ones.

| Library | Version, licence | Good for | Notes |
| --- | --- | --- | --- |
| D3 | 7.9.2, ISC | Bespoke charts: scales, shapes, layouts, interaction primitives | A toolkit, not a chart type list; you write the accessibility |
| Observable Plot | 0.6.19, ISC | Fast, concise exploratory and publication charts in a layered grammar | From the D3 authors; pre-1.0, so expect API change |
| Vega-Lite | 6.5.0, BSD-3-Clause | Declarative JSON specs, interaction (selection, brushing) built in, good for generated charts | Specs are portable and validate |
| Apache ECharts | 6.1.0, Apache-2.0 | Many chart types, large data, canvas rendering, maps | Heavy bundle unless tree-shaken; has an accessibility module |
| Chart.js | 4.6.2, MIT | Simple standard charts quickly on canvas | Canvas means you add the table and the text alternative |
| Recharts | 3.11.3, MIT | React apps with composable declarative components on SVG | Customising beyond defaults needs custom shapes |
| visx | 4.0.0, MIT | React primitives on D3 for a custom design system | Low-level; you assemble the chart |
| Swift Charts | Apple framework, shipped with iOS 16 and macOS 13 (from memory) | Native charts on Apple platforms with VoiceOver audio graphs built in (from memory) | SwiftUI only; see [platforms/apple.md](platforms/apple.md) |

- **Choose by constraint:** a bespoke brand chart, D3 or visx; a quick honest chart, Plot or Vega-Lite; many types and big data, ECharts; a standard dashboard in a React app, Recharts; a lightweight canvas chart, Chart.js; an Apple app, Swift Charts ([toolkit.md](toolkit.md) lists more).
- **Whatever the library,** the checks below apply: it draws what you tell it, including a truncated bar.

**Sources.** Cleveland and McGill, "Graphical Perception" (1984); Heer and Bostock, "Crowdsourcing Graphical Perception" (CHI 2010); Bateman et al., "Useful Junk?" (CHI 2010); Tufte (1983, 1990, 2006); Cleveland, *Visualizing Data* (1993); Few (2006); Heer and Robertson (2007); Brewer's ColorBrewer; Skau and Kosara (2016): the last seven and Okabe and Ito were not re-read by the author. A fact-check in December 2026 corrected the Cleveland and McGill ranks (against a course summary), Skau and Kosara and Heer and Robertson (against the papers); the banking citations, the 2012 and 2014 follow-ups and Okabe and Ito's dates are from the checker's memory, so their "from memory" marks stay. Chartability and the library versions were read in December 2026 (D3's entry was re-read and matches). WCAG 2.2.

## 18. Checks

- [ ] The title states the finding, with the unit, period and source beneath it
- [ ] The chart type matches the question in section 2, and exact lookups are a table
- [ ] Bars start at zero, and any truncated or log axis is labelled as such
- [ ] There is no 3D, no dual axis and no pie of more than four slices
- [ ] Series are told apart by more than colour: direct labels, markers or patterns
- [ ] Categorical sets stay within about eight hues, sequential and diverging scales are built in OKLCH, and every information-carrying mark has 3:1 against its background
- [ ] The key series is accented and the rest are grey
- [ ] Number columns are right-aligned in tabular figures with one precision each, and units sit in the header
- [ ] Missing data breaks the line or shows "no data"; nothing is drawn as zero
- [ ] Tooltips open on keyboard focus as well as hover, and touch shows a fixed readout
- [ ] A data table or long description is offered, and the SVG has a name and description
- [ ] The chart redraws at 375 px with fewer ticks and direct labels instead of shrinking
- [ ] Loading, empty, filtered-empty, partial and error states are designed, and a refresh never blanks or reorders what is on screen
- [ ] Reduced motion is honoured, and only changes the person caused are animated
