# Workflows: from brief to delivered files

*End-to-end procedures for each kind of design job: the steps, the decision at each step, the gate before moving on, the files to deliver and the library files to open on the way.*

[studio.md](studio.md) holds the working habits behind every job (many options, demos, one decider), [methods.md](methods.md) the research and prototyping toolbox, and [rubrics.md](rubrics.md) the acceptance criteria each workflow ends with. This file is the order of work for nine kinds of job. Open the one that matches the task, follow its table, and open the linked file only at the step that needs it. Not covered: pricing, contracts and client management, or the craft detail itself, which lives in the files each step links to.

**Goes further:** [briefs-handoff](briefs-handoff.md) (briefs, delivery and sign-off).

## Contents

1. The common spine
2. The brief and the gates
3. Identity and brand
4. Campaign and communication
5. Editorial and print
6. Presentation and documents
7. Product and interface
8. Information and data
9. Motion
10. Packaging and environmental
11. Service
12. Scaling a workflow to the job
13. Checks

## 1. The common spine

Every workflow below is the same six phases with different artefacts. Each phase ends in a gate: a check that must pass before the next phase starts, because a fault found one phase later costs a phase of rework.

| Phase | Decide | Gate before moving on | Share of time |
| --- | --- | --- | --- |
| 1. Brief | Who it is for, what it must do, the constraint, the measure of success | The brief fits on one page and the person who commissioned it agrees with it | 5 to 10% |
| 2. Research | What is true about the audience, the context and the competition | Findings are written down with their evidence ([methods.md](methods.md)) | 10 to 20% |
| 3. Directions | Which of several different answers to develop | At least three directions that differ in kind, and a reason for the choice | 15 to 20% |
| 4. Development | How the chosen direction works in every case it must handle | The direction survives worst-case content, the smallest format and a test with people where people use it | 30 to 40% |
| 5. Production | The final files in the formats the next person needs | Files pass the medium's technical check (preflight, build, export settings) | 15 to 20% |
| 6. Acceptance | Whether it is done | The medium's rubric passes ([rubrics.md](rubrics.md)); what was not checked is listed | 5% |

Shares are this library's working figures (estimate); they move with the job.

- **Do not skip phase 3.** People shown one design rate it higher and criticise it less than the same design shown among three (Tohidi et al. 2006, grade B), and designers who develop several prototypes in parallel produce better-rated and more varied work than those who iterate on one (Dow et al. 2010, grade B: 33 participants). Directions cost little in words or sketches; a wrong direction costs the whole development phase.
- **Look at the work at real size** at every gate: printed at 100%, on the device, projected in a room. Hierarchy changes with scale.
- **Write down each decision and its reason** as you go. The rationale is a deliverable, and it is what lets someone else extend the work.
- **Put taste decisions to the person.** When two directions are equally sound, show both and let the owner choose ([studio.md](studio.md) section 5).

- **Keep the record where the work is.** `sn job` holds it in the project: these phases as eight steps (the base and its rules stand apart from the build, review apart from test), each closed with the reason its gate was met, who agreed and the files that show it. Any step can be opened again; the later ones are then marked to be looked at again and no entry is ever taken out.
- **Write the reason down when the decision is made, and say what it rests on.** `sn job decide <step> "<what>" --why "<the reason>" --not "<what was dropped>"`, with what shows it: a file (`--proof`), a measurement that anybody can run again (`--check "sn words index.html"`), a card or guide (`--from`), or the words of the person who asked (`--said`). A decision with none of these rests on a word alone, and the record says so. `sn job why` gives the whole account to whoever asks why it looks as it does; `sn job verify` goes through it. A reason written down is not thereby a good one: the record makes it possible to check, and that is all it does.

Where that follows published practice, and how far each was read:

| Practice | What it says | Read |
| --- | --- | --- |
| ISO 9241-210:2019, human-centred design | Four activities: understanding and specifying the context of use, specifying the user requirements, producing design solutions, evaluating the design | Clause titles, from ISO's catalogue and a national body's contents list; the text is sold |
| ISO 9001, clause 8.3 | Design work is planned, its inputs are set, it is controlled by review, verification and validation, its outputs are defined, and its changes are recorded with the result of their review, who authorised them and what was done about their effects | Sub-clause titles and ISO's own guidance (N1286), for the 2015 edition. The 2026 edition keeps the same numbers; its wording was not read |
| Stage-Gate (Cooper) | A gate is an explicit decision with deliverables, criteria and an outcome: go, kill, hold or recycle | The originator's own overview |
| WCAG-EM 2.0 (W3C, 2026) | Five steps, each documented; evaluators "may return to any preceding step" | The W3C note |
| GOV.UK Service Manual | Discovery, alpha, beta, live: each phase ends in a decision to go on, stop or repeat, explained by the measures set beforehand | The manual's pages |
| Design critique (Nielsen Norman Group, 2016) | A critique needs a clear scope and objectives agreed beforehand; without them "any feedback is subjective and baseless" | The article |

The record is what makes a decision answerable later. It does not make the decision good: a gate closed with a weak reason is closed all the same.

## 2. The brief and the gates

A brief that cannot be written in one page is not understood yet. Write this before any design work, from the request and whatever the person can tell you.

```markdown
# Brief: <name>
For: <who, specifically, and in what situation>
Must: <the one job the work does; one sentence>
Measure: <how we will know it worked: a test, a number, a decision made>
Constraints: <formats, sizes, deadline, budget, brand rules, legal, accessibility level>
Out of scope: <what this job does not include>
Inputs: <copy, data, images, logos, existing systems, and who supplies each>
Deliver: <file list with formats, from the workflow below>
```

- **"Must" is one sentence.** Two jobs in one piece of work produce a piece that does neither (convention).
- **"Measure" names a check someone can run.** "Recognised at 5 m in two seconds" can be checked; "impactful" cannot.
- **Inputs with an owner.** Most late work is waiting for copy, data or images; list who supplies each and by when.
- **A gate fails loudly.** When a gate fails, say which check failed and go back one phase, not to the start.

## 3. Identity and brand

A mark and the system around it, for an organisation, product or event.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Strategy | The positioning in one sentence; the two or three attributes the identity must carry; the competitors it must not resemble | The sentence is agreed and a stranger can say how it differs from the nearest competitor | [foundations/brand-strategy.md](foundations/brand-strategy.md) |
| 2. Audit | What the organisation already owns: name, colours, marks people recognise | Assets to keep are listed; distinctive ones are not thrown away by accident | [media/brand-guidelines.md](media/brand-guidelines.md) |
| 3. Directions | Kind of mark (wordmark, symbol, combination, emblem); three to five routes in sketch | Routes differ in kind and each traces to the strategy | [identity.md](identity.md) sections 2 and 3; [originality.md](originality.md) |
| 4. Mark | One route drawn with construction and optical corrections | It passes the tests in [identity.md](identity.md) section 4: one colour, reversed, 16 px, large | [identity.md](identity.md) section 5; [shape.md](shape.md) |
| 5. System | Colour, type, grid, image direction, voice, motion | Each rule is written as a specification or a token, not only shown | [color.md](color.md); [typography.md](typography.md); [writing.md](writing.md); [systems.md](systems.md) |
| 6. Applications | At least ten, including an invoice, an email signature, a screen state and a physical item | Every application uses only the system's rules | [media/stationery-occasions.md](media/stationery-occasions.md); [media/packaging.md](media/packaging.md) |
| 7. Guidelines | What a supplier needs, with misuse examples | A designer who was not involved applies it correctly once | [media/brand-guidelines.md](media/brand-guidelines.md) |

**Deliver.** Vector masters as SVG and PDF for every lock-up in full colour and one colour, dark and light; PNG at 1×, 2× and 3×; favicon, touch and app icon sets; colour values in OKLCH and hex, and CMYK or spot values when print is in scope; typeface names and licences; tokens as JSON or CSS custom properties; guidelines as PDF and a web page; a README of which file to use where ([identity.md](identity.md) section 11). State whether a trademark search was done.

**Premium or regulated brand:** add [media/premium-brands.md](media/premium-brands.md) at steps 1 and 5.

## 4. Campaign and communication

Posters, out-of-home, social posts, ads and email built around one idea.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Idea | The single message and the action wanted | The idea is one sentence a passer-by could repeat | [foundations/meaning.md](foundations/meaning.md) |
| 2. Format plan | Which formats, where people meet them, at what distance and for how long | Each format has a viewing distance and a dwell time written beside it | [media/posters-outdoor.md](media/posters-outdoor.md) section 2; [media/social.md](media/social.md) |
| 3. Key visual | Three directions for the master piece | Each reads at 5% of final size and in greyscale | [foundations/composition.md](foundations/composition.md); [imagery.md](imagery.md) |
| 4. Copy ranking | Words in three levels: across the street, a few metres, arm's length | No more than three levels; date and action are in level 2 or above | [media/posters-outdoor.md](media/posters-outdoor.md) section 1; [writing.md](writing.md) |
| 5. Adaptation | The rules that carry the idea across formats (what scales, what crops, what drops) | Every format carries the same idea without a new layout logic | [media/advertising-email.md](media/advertising-email.md) |
| 6. Test | Five-second recall with people outside the team | Most people name the idea and the action ([methods.md](methods.md) section 9) | [research.md](research.md) section 10 |
| 7. Production | Files per format and channel | Print files pass preflight; digital files meet each platform's size and safe area | [media/print-production.md](media/print-production.md) section 14 |

**Deliver.** Print: PDF/X-4 (or the variant the printer names) with bleed and marks, one file per size ([media/print-production.md](media/print-production.md) section 2). Digital: PNG or JPEG at each platform size, MP4 for motion versions, HTML email with live text and alt text, ad units at the network's specified sizes and weights. A format matrix (spreadsheet) listing every asset, size, channel and file name.

## 5. Editorial and print

Books, magazines, reports, brochures and anything read across pages.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Reader and format | Who reads it, where, for how long; trim size, extent, binding | The format suits the reading (held, desked, carried) and the printer can make it | [media/editorial.md](media/editorial.md) sections 1 and 2 |
| 2. Text setting | Typeface, size, leading, measure for body text | Body text set at final size, measure 45 to 75 characters, even colour | [typography.md](typography.md); [media/editorial.md](media/editorial.md) section 5 |
| 3. Grid | Margins, columns, baseline, from the text | The grid holds on the worst page: a table, a long caption, a tiny image | [media/editorial.md](media/editorial.md) sections 3 and 4; [foundations/composition.md](foundations/composition.md) |
| 4. Pace and sequence | Openers, rhythm, image order, what falls on each spread | A flat plan (thumbnail of every spread) reads as a sequence | [imagery.md](imagery.md) |
| 5. Cover | One image, one title | Reads at thumbnail size on a retailer page and at arm's length | [media/editorial.md](media/editorial.md) section 8 |
| 6. Paper and finish | Stock, weight, finish, binding | A dummy in the real paper handles as intended | [media/print-production.md](media/print-production.md) sections 8 to 10 |
| 7. Production | Imposition, colour, preflight, proof | Preflight clean; a printed proof checked and changes recorded | [media/print-production.md](media/print-production.md) sections 12 and 14 |

**Deliver.** Press PDF/X per component (cover and text separately for a bound book); the layout source files with fonts and links packaged; an accessible edition (tagged PDF or EPUB) for screen readers ([media/documents.md](media/documents.md) sections 10 and 11); a print specification sheet (trim, extent, stock, finish, binding, quantity).

Smaller pieces (cards, invitations, certificates, menus) follow steps 1, 2, 6 and 7 with [media/stationery-occasions.md](media/stationery-occasions.md).

## 6. Presentation and documents

Decks, reports, proposals, case studies and one-pagers that help someone decide.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Artefact | Spoken deck, read deck, report or one-pager | The format matches how it will be consumed (presented, sent, printed) | [media/presentations.md](media/presentations.md) section 1; [media/documents.md](media/documents.md) section 1 |
| 2. Governing thought | The answer in one sentence and the three to five points under it | It can be said aloud in under a minute | [media/presentations.md](media/presentations.md) section 2 |
| 3. Storyline | Titles as full-sentence findings, in order | The titles alone, read in order, make the argument | [writing.md](writing.md) |
| 4. Ghost deck | A sketched exhibit for each title | Each exhibit proves its title and nothing else | [dataviz.md](dataviz.md) sections 2 and 7 |
| 5. Template | Grid, type scale, colour, master slides | Readable from the back of the room at the given size | [media/presentations.md](media/presentations.md) sections 8 to 10 |
| 6. Build | Real data, sources, page numbers | Every number has a source and date | [media/presentations.md](media/presentations.md) section 3 |
| 7. Rehearse | Timing and the first three likely questions | Finishes in time with a minute to spare | [media/presentations.md](media/presentations.md) section 11 |

**Deliver.** The editable deck (PowerPoint, Keynote or Google Slides, whichever the audience uses); a PDF with speaker notes or a leave-behind version; for documents, the source file and an accessible tagged PDF ([media/documents.md](media/documents.md) section 11); fonts embedded or a fallback font named; source data for every chart.

## 7. Product and interface

Screens, flows and components that people use to get something done.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Need | Who, the task, what gets in the way now | Observed or interviewed people stand behind the need, or it is labelled an assumption | [methods.md](methods.md) sections 2 and 3; [research.md](research.md) |
| 2. Flow as text | The steps, the decisions, what can be removed or defaulted | The flow reads as numbered sentences with one decision per step | [flows.md](flows.md); [guidance.md](guidance.md); [simplicity.md](simplicity.md) |
| 3. Structure | Where things live, the navigation model | Where am I, what can I do, how do I go back are answered on every screen | [navigation.md](navigation.md); [disclosure.md](disclosure.md) |
| 4. Directions | Three layouts for the screen everything hangs on | Directions differ in kind; one chosen with a reason | [screens/product.md](screens/product.md); [originality.md](originality.md) |
| 5. Prototype and test | The riskiest part at the fidelity that answers its question | Five people per round try the task; the design changed because of what was seen | [methods.md](methods.md) sections 4 to 8 |
| 6. Build | Components, every state, motion, words | Empty, loading, error, offline, long content, keyboard and screen reader paths exist | [components.md](components.md); [components/inventory.md](components/inventory.md); [microinteractions.md](microinteractions.md); [writing.md](writing.md) |
| 7. Verify | Accessibility, performance, review | `node scripts/audit.mjs` clean of "breaks trust"; the interface rubric passes | [accessibility.md](accessibility.md); [performance.md](performance.md); [review.md](review.md) |

**Deliver.** Running code or a hosted build; design tokens (`node scripts/tokens.mjs`) and the component list; the flow as text; test notes with counts ("4 of 5"), not percentages; the audit output; a list of what was not verified on a real device ([SKILL.md](../SKILL.md)). For a Figma handoff, the file structure in [figma.md](figma.md).

Products with a model in them add [ai-interfaces.md](ai-interfaces.md) at steps 2 and 6.

## 8. Information and data

Charts, tables, maps, diagrams and dashboards.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Question | The question each view answers and the decision it informs | Every planned chart has its question written as a sentence | [dataviz.md](dataviz.md) section 2 |
| 2. Data check | Source, date, definitions, gaps, uncertainty | A second person reproduces one figure from the source | [quantitative-ux.md](quantitative-ux.md) |
| 3. Encoding | Chart form by what the eye judges well | Position or length carries the main comparison | [dataviz.md](dataviz.md) section 3; [principles/informing.md](principles/informing.md) |
| 4. Annotate | Title as finding, labels on the data, source line | The finding is readable without the legend | [dataviz.md](dataviz.md) sections 6 and 7 |
| 5. Test | Comprehension with people who did not make it | Readers state the finding correctly ([methods.md](methods.md) section 9) | [research.md](research.md) |
| 6. Produce | Static, interactive or both; responsive; accessible | Text alternative or data table for every chart; colour is never the only encoding | [dataviz.md](dataviz.md) sections 12 and 13 |

**Deliver.** SVG or PDF for print and documents; PNG at 2× for slides and social; interactive code with a data table fallback; the cleaned data set as CSV with a data dictionary; the source list with access dates.

## 9. Motion

Logo animation, title sequences, kinetic type, social video and interface transitions.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Purpose | What the motion explains or expresses; where it will be seen and how often | Each moving part has a stated job; frequent interface motion is minimal | [motion.md](motion.md) sections 1 and 2 |
| 2. Storyboard | Key frames and timing in seconds | Six to twelve frames read as a sequence without captions | [disciplines/drawing.md](disciplines/drawing.md) |
| 3. Motion character | Springs or curves, durations, one motion language | Two test moves feel like one product | [motion.md](motion.md) sections 3 and 4; `scripts/spring.mjs` |
| 4. Animatic | Rough timing with sound | Timing reads at full speed and frame by frame | [video.md](video.md) |
| 5. Build | Final animation, sound, captions | Captions accurate and timed; no flashing over three times a second (WCAG 2.2, SC 2.3.1) | [media/motion-graphics.md](media/motion-graphics.md) |
| 6. Reduced motion | The version without travel or overshoot | Meaning survives with fades only | [motion.md](motion.md) section 10; [accessibility.md](accessibility.md) section 10 |
| 7. Export | Codecs, sizes, loudness | Plays on the target platform; loudness meets its stated target | [media/motion-graphics.md](media/motion-graphics.md) |

**Deliver.** A mezzanine master (ProRes or another high-bitrate intermediate, convention); delivery MP4 (H.264 plays in all major browsers as of December 2026); captions as WebVTT for the web or SRT where the platform asks; Lottie JSON or CSS for interface and logo animation; a reduced-motion variant; the motion specification (durations, springs, easing) as tokens. Broadcast audio follows EBU R128 (−23 LUFS); online platforms set their own targets, so read the platform's specification.

## 10. Packaging and environmental

Physical things people pick up or walk past: packs, labels, signs, exhibitions.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Structure or site | The pack structure from the converter, or the walked journeys through the site | A converter's dieline in hand; or every decision point on each route listed | [media/packaging.md](media/packaging.md) section 1; [media/environmental.md](media/environmental.md) sections 1 and 3 |
| 2. Regulations | Mandatory text, symbols, tactile and Braille needs, sizes | A checklist of legal requirements for each market or building | [media/packaging.md](media/packaging.md) section 5; [media/environmental.md](media/environmental.md) section 7 |
| 3. Hierarchy | What is read first on the shelf or from the corridor | The first read works at the real distance: 2 m for a shelf, the sign's stated distance | [media/packaging.md](media/packaging.md) sections 3 and 4; [media/environmental.md](media/environmental.md) section 4 |
| 4. Schedule | For signs: a sign and nomenclature schedule; for packs: the range and its variants | One name per place or product, used everywhere | [media/environmental.md](media/environmental.md) section 2 |
| 5. Dummy and mock-up | A printed, folded pack beside competitors; a full-size sign on site | Photographed in place and judged from the real distance | [media/packaging.md](media/packaging.md) section 1 |
| 6. Materials | Substrate, finish, fixing, recyclability | The material choice is stated with its end of life | [media/print-production.md](media/print-production.md) section 13; [responsibility/sustainability.md](responsibility/sustainability.md) |
| 7. Production | Artwork on the dieline; fabrication drawings | Dieline on its own named layer; drawings dimensioned in mm | [media/print-production.md](media/print-production.md) section 14 |

**Deliver.** Packaging: PDF/X artwork per variant with the dieline as a separate named spot layer, barcode verified at size, a mock-up photograph. Signs: the sign schedule (type, location, message, size, material, fixing) as a spreadsheet, location plans, dimensioned fabrication drawings as PDF, and the pictogram set as SVG.

## 11. Service

A service delivered across people, places and screens over time.

| Step | Decide | Gate | Open |
| --- | --- | --- | --- |
| 1. Scope | Which service, for whom, which part of it | The scope can be shadowed in a day | [disciplines/service.md](disciplines/service.md) |
| 2. Current state | The journey as people live it, from observation | Each stage cites what was seen or heard ([methods.md](methods.md) sections 2 and 10) | [research.md](research.md) section 13 |
| 3. Blueprint | Frontstage, backstage, support processes, failure points | Staff who run the service confirm the backstage is accurate | [disciplines/service.md](disciplines/service.md) |
| 4. System | Actors, flows of money, information and materials, feedback loops | The map shows who pays, who maintains, who carries the risk | [disciplines/systems-thinking.md](disciplines/systems-thinking.md) |
| 5. Prototype | Role-play and staged touchpoints, a mocked backstage | Tested with people who deliver the service and people who receive it | [methods.md](methods.md) section 6 |
| 6. Touchpoints | Screens, signs, letters, scripts | Each touchpoint goes through its own workflow above | [flows.md](flows.md); [media/environmental.md](media/environmental.md) |
| 7. Plan | Owner, cost, measure, rollout, what can go wrong | Each risk has a mitigation and an owner | [responsibility/ethics.md](responsibility/ethics.md) |

**Deliver.** Current and future journey maps and the blueprint as PDF and editable source; the system map; touchpoint files from their own workflows; the implementation plan with measures; research notes with consent records stored as agreed ([methods.md](methods.md) section 12).

## 12. Scaling a workflow to the job

| Job size | Phases to run | Skip |
| --- | --- | --- |
| A fix (one button, one slide, one colour) | Production and acceptance | Everything else; the existing system decides |
| A piece (one poster, one screen, one chart) | Brief, directions in words, development, production, acceptance | Formal research; use what the person knows |
| A project (a campaign, a product flow, a report) | All six phases | Nothing; shorten each instead |
| A system (an identity, a design system, a signage system) | All six, with a second test round and guidelines | Nothing |

- **Cut scope before cutting gates.** A smaller thing that passed its gates is worth more than a larger one that did not.
- **For an agent:** state which phases were run and which were skipped in the final report, and list what needs a person's eyes, hands or device.

**Sources.** Tohidi, Buxton, Baecker and Sellen, CHI 2006; Dow et al., *ACM TOCHI* 17:4 (2010); WCAG 2.2; EBU R128; the media, identity and dataviz files linked above for the medium-specific rules.

## 13. Checks

- [ ] A one-page brief with a single "must" and a checkable measure exists before design work starts
- [ ] At least three directions that differ in kind were made, and the choice has a written reason
- [ ] Every gate in the workflow's table was checked, and a failed gate sent the work back one phase
- [ ] The work was looked at at real size, on the target device or in print, at each gate
- [ ] Worst-case content and the smallest format were tried before production
- [ ] People outside the team were tested with wherever people use the work
- [ ] Production files pass the medium's technical check (preflight, build, export)
- [ ] The deliverables list matches the workflow's "Deliver" line, with the stated file formats
- [ ] The medium's rubric in [rubrics.md](rubrics.md) passes
- [ ] The final report lists what was not verified and which phases were skipped
