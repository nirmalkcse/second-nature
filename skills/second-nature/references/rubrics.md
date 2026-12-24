# Rubrics: accepting finished work

*Pass and fail criteria for ten kinds of finished work, which a reviewer or an AI agent can apply with evidence, plus the self-review loop for an agent and a short guide to giving and receiving critique.*

[critique.md](critique.md) judges whether work is good for its purpose and scores interfaces on ten dimensions; [review.md](review.md) finds and ranks defects in an interface. This file is the acceptance step at the end of every procedure in [workflows.md](workflows.md): a short list of criteria per medium, each with what failing looks like, what passing looks like and how to check it. Not covered: award juries and competition preparation ([critique.md](critique.md) sections 4 and 13) or research with people ([methods.md](methods.md)).

Two tools stand beside these lists. `sn look` measures what can be measured, first, so nobody spends judgement on a faint line. `sn judge` then gives a finished piece a place from 0 to 100 through blind pairs, or says that it cannot tell. A piece that passes its rubric here is about a 50 there: nothing is wrong with it, and nothing yet makes it worth choosing.

## Contents

1. How to apply a rubric
2. Criteria every piece shares
3. Identity
4. Poster
5. Editorial spread
6. Deck
7. Social post
8. Packaging
9. Sign
10. Interface screen
11. Motion piece
12. Data graphic
13. The self-review loop for an agent
14. Giving and receiving critique
15. Checks

## 1. How to apply a rubric

Each criterion has two levels, **fail** and **pass**, plus a note of what **strong** work adds. A rubric is an acceptance test, not a score: the work is accepted when every criterion passes.

- **State the brief first.** Write the audience, the one job and the constraint before reading the rubric; several criteria are judged against them ([workflows.md](workflows.md) section 2).
- **Evidence for every line.** A pass or fail cites what was seen or measured: a ratio, a size in mm or px, a quote from a five-second test, a screenshot. A verdict with no evidence is an opinion.
- **One fail blocks acceptance.** Fix it and re-check that line, then re-check the lines the fix could affect.
- **"Not checked" is allowed and must be said.** Colour on a real press, a sign at its real distance, a test with people: if it was not done, write "not checked" and why. Do not pass what was not seen.
- **Strong is not required.** It marks where to spend extra time when every line already passes.
- **Use the medium's file for depth.** Each rubric links the file that explains its numbers. The rubric is the gate; the file is the reasoning.

Two levels are deliberate. Multi-level rubrics such as the AAC&U VALUE rubrics (benchmark 1, milestones 2 and 3, capstone 4) suit tracking growth; accepting a deliverable needs a decision, so this library uses pass or fail with a strong note (convention).

## 2. Criteria every piece shares

Apply these to every medium before its own rubric.

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Brief fit | The work does a different job, or two jobs | It does the one job in the brief for the stated audience | Read the brief's "must" line, then the work |
| First read | Two or more elements compete to be seen first, or the wrong one wins | The intended element is seen first | Squint or blur; ask what is seen first |
| Words | Errors, jargon, hype, a claim the client cannot support | Proofread; plain; every claim supportable | Read every word aloud; ask for evidence behind each claim |
| Accessibility | Text contrast below 4.5:1 (3:1 for large text), no alternative for images or media | Contrast measured; alternatives present for the medium | WCAG 2.2, SC 1.4.3; the medium's line below |
| Originality | Reads as a template; could be any organisation's | Covering the name, only this subject fits | Cover-the-logo test ([originality.md](originality.md)) |
| Production | Files missing, wrong format or failing the technical check | The workflow's deliverables list is complete and passes its check | [workflows.md](workflows.md), the medium's "Deliver" line |

**Strong:** a point of view that a peer could name in a phrase, and finish in the parts nobody asked about.

## 3. Identity

Open with [identity.md](identity.md) and [media/brand-guidelines.md](media/brand-guidelines.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Strategy link | Choices cannot be traced to the positioning | Each major choice (form, colour, type) traces to the stated positioning | Ask "why this?" of three choices |
| Small size | Detail closes up or the mark stops being recognisable at 16 px | Recognisable at 16 px and on a favicon | Render at 16, 32 and 48 px |
| One colour | Depends on colour, gradient or shadow to work | Works in one flat colour, positive and reversed | Export black on white and white on black |
| Distinctiveness | Resembles a competitor or a stock mark | No close match among competitors and common marks | Side-by-side with competitors; reverse image search |
| System | Only the logo is defined | Colour, type, spacing and image rules written as values or tokens | Read the specification without the designer present |
| Applications | Only hero applications shown | At least ten, including a document, a screen state and a physical item | Count them |
| Clearance | Trademark status unknown and unstated | Search done in the relevant classes, or the gap stated | The README |

**Strong:** the mark survives a crude reproduction (a stamp, an embroidery) and a stranger can redraw it from memory.

## 4. Poster

Open with [media/posters-outdoor.md](media/posters-outdoor.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| One-second read | Focal element unclear at distance | One focal element; the title reads at 5% of final size | View at 5%; [media/posters-outdoor.md](media/posters-outdoor.md) section 1 |
| Distance sizing | Type sized by eye on a laptop | Level-1 type sized for the stated viewing distance | [media/posters-outdoor.md](media/posters-outdoor.md) section 2 |
| Copy levels | Four or more levels; date or action buried | Three levels at most; what, when, where and how to act in the reader's order | Number the words 1, 2, 3 |
| Greyscale | Hierarchy collapses without colour | Reads in the same order in greyscale | Desaturate |
| Recall | People cannot say what it is for | Most of five people name the message and action after five seconds | [methods.md](methods.md) section 9 |
| Print file | No bleed, RGB to a CMYK press, fonts missing | PDF/X with bleed and fonts embedded; preflight clean | [media/print-production.md](media/print-production.md) sections 2 and 14 |

**Strong:** the idea works as wit or surprise and still passes the recall test.

## 5. Editorial spread

Open with [media/editorial.md](media/editorial.md) and [typography.md](typography.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Measure | Body lines over 75 or under 45 characters | 45 to 75 characters for body text | Count characters on three lines |
| Texture | Rivers, loose or tight lines, widows and orphans | Even colour at final size; no widows or orphans | Print at 100% and look at arm's length |
| Grid | Elements off grid without reason | Every element on the grid, or deliberately and visibly off it | Overlay the grid |
| Hierarchy | More than four type styles on the spread | Headline, standfirst, body, caption distinct by space and weight before size | Count styles |
| Images | Low resolution, cropped by default, no credit | Effective resolution suits the print process; crops chosen; credits present | Preflight image report; [media/print-production.md](media/print-production.md) section 6 |
| Navigation | Folios, running heads or references wrong | Folios, running heads and contents agree | Check five references |
| Sequence | The spread could be anywhere in the publication | It sits in the publication's pace (opener, feature, reference) | Flat plan |

**Strong:** image and text interact on the spread, so neither could be swapped out without loss.

## 6. Deck

Open with [media/presentations.md](media/presentations.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Storyline | Titles are topic labels | Titles are full-sentence findings; read in order, they make the argument | Read titles only |
| One message | A slide makes two claims | Each slide makes one claim and its exhibit proves it | Say each slide in one sentence |
| Evidence | Numbers without source, date or unit | Every number has a source line, a date and a unit | Inspect every chart and figure |
| Size for the room | Text below the room's minimum | Smallest text meets [media/presentations.md](media/presentations.md) section 9; 18 pt or more for screen sharing | Measure the room or the slide |
| Consistency | Title position and type size move between slides | One master; titles in the same place on every slide | Flip through quickly |
| Accessibility | Reading order wrong, no alt text, colour-only meaning | Slide titles set, reading order checked, alt text on charts | The application's accessibility checker plus a manual pass |
| Time | Runs over in rehearsal | Finishes in time with a minute to spare | Rehearse with a timer |

**Strong:** the executive summary alone would let the reader decide.

## 7. Social post

Open with [media/social.md](media/social.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Format | Wrong aspect ratio, cropped by the platform, key content in the unsafe area | Platform's current size and safe area respected | Preview in the platform or its specification ([media/social.md](media/social.md)) |
| Thumb-stop | Nothing reads at feed size | Focal element and the first line read at feed thumbnail size | View at phone size, arm's length |
| Text on image | Small text over a busy image; contrast unmeasured | Text contrast measured at 4.5:1, or 3:1 for large text | Contrast checker on the actual pixels |
| Alt text and captions | Image without alt text; video without captions | Alt text written; video captioned and readable with sound off | Platform fields; play muted |
| Carousel logic | Slides do not follow; first slide does not say why to swipe | First slide states the payoff; each slide one step | Read slides in order |
| Disclosure | Paid, AI-generated or edited content not labelled where rules require | Labels present where the platform or law requires | [media/advertising-email.md](media/advertising-email.md) |

**Strong:** the post is useful without a click, which earns the click.

## 8. Packaging

Open with [media/packaging.md](media/packaging.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Dieline | Self-drawn dieline; artwork crosses glue areas | Converter's dieline on its own named layer; glue areas unprinted | Open the layers |
| Shelf read | Pack not found among competitors | Brand and variant identified from 2 m among real competitors | Shelf test ([methods.md](methods.md) section 9) |
| Panel hierarchy | Front panel crowded; variant unclear | Brand, product, variant and key claim in that order on the front | Photograph the front at 2 m |
| Mandatory text | Required information missing or below legal size | Each market's mandatory items present at the required size | Checklist from [media/packaging.md](media/packaging.md) section 5 |
| Barcode | Truncated, reversed, red bars, quiet zones broken | Correct size and quiet zones, dark on light, verified on a printed sample | [media/packaging.md](media/packaging.md) section 6 |
| Dummy | Judged only on screen | Printed, cut and folded dummy photographed on a shelf | The photograph |
| Material | End of life unstated | Material and recyclability stated and the marks correct | Specification sheet |

**Strong:** the structure itself carries the brand (opening, texture, reveal) without extra material.

## 9. Sign

Open with [media/environmental.md](media/environmental.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Placement | Sign not at a decision point, or missing confirmation after a turn | One at each decision point on the walked route, confirmation after turns | Walk the route with the schedule |
| Character height | Sized by eye | Sized for the viewing distance by the reference the project uses | [media/environmental.md](media/environmental.md) section 4 |
| Nomenclature | Names differ between signs, maps and the website | One name per place, from the nomenclature schedule | Compare three sources |
| Contrast and light | Glare, low contrast, unlit at night | Contrast between characters and ground; matte finish; lit where needed | Check on site at day and night |
| Tactile and Braille | Missing where the law requires | Room identification signs meet the jurisdiction's tactile rules | [media/environmental.md](media/environmental.md) section 7 |
| Pictograms | Invented symbols untested | A tested set (ISO 7001) or a word beside any new symbol | [media/environmental.md](media/environmental.md) section 6 |
| Mock-up | Approved from drawings only | Full-size mock-up seen in place | Photograph from the real distance |

**Strong:** a newcomer walks the route without a wrong turn and without noticing the signs.

## 10. Interface screen

Open with [review.md](review.md) for defects and [critique.md](critique.md) section 6 for the scorecard. This rubric is the gate; the scorecard is the judgement of quality.

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Primary action | More than one primary action, or none obvious | One primary action per view, visibly first | Squint; count filled buttons |
| States | Empty, loading, error or offline state missing | All states exist and say what to do next | Force each state |
| Feedback | A press gets no answer within 100 ms | Every control answers on press | Press everything ([review.md](review.md) section 6) |
| Keyboard and screen reader | A control unreachable or unnamed; focus invisible | All reachable and named; visible focus; logical order | Tab through; screen reader pass |
| Targets | Touch targets below 24 by 24 CSS px (WCAG 2.2, SC 2.5.8) | 44 pt on touch (Apple HIG) or the platform's size; never below 24 px | Measure |
| Stress | Breaks at 320 px, at 200% text or with long content | Holds at 320 px, at large text and with worst-case content | Resize; zoom; paste long strings |
| Audit | Any "breaks trust" finding | `node scripts/audit.mjs` shows no "breaks trust" findings | Run it |
| Motion | Ignores reduced-motion; blocks input while animating | Honours `prefers-reduced-motion`; interruptible | Toggle the setting; interrupt |

**Strong:** a scorecard total of 25 or more with no dimension below 2 ([critique.md](critique.md) section 6; this library's bands).

## 11. Motion piece

Open with [motion.md](motion.md) and [media/motion-graphics.md](media/motion-graphics.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Purpose | Motion added as decoration | Each move has a stated job; viewers name its meaning unprompted | Ask two viewers what the motion said |
| Timing | One easing everywhere; moves start late or drag | Timing shows weight and cause; interface moves answer in under 100 ms and settle in 150 to 350 ms (this library's range) | Step frame by frame |
| Flashing | More than three flashes in any one second | No more than three flashes per second (WCAG 2.2, SC 2.3.1) | Frame-step the brightest passages |
| Reduced motion | No alternative | A version without travel or overshoot keeps the meaning | Watch the reduced version alone |
| Captions and sound | No captions; sound carries meaning alone | Accurate timed captions; meaning holds with sound off | Play muted; read the caption file |
| Delivery | Wrong codec, size or loudness for the platform | Plays on the target; loudness meets the platform's stated target (EBU R128 for broadcast) | Play on the target; meter the audio |
| End frame | Logo or message unresolved | Ends on a clean static frame usable as a poster frame | Pause at the end |

**Strong:** the timing alone would identify the brand if the shapes were swapped.

## 12. Data graphic

Open with [dataviz.md](dataviz.md).

| Criterion | Fail | Pass | Check |
| --- | --- | --- | --- |
| Question | No stated question; the chart shows everything | The title states the finding that answers one question | Read the title |
| Encoding | Main comparison by area, angle or colour alone | Main comparison by position or length | [dataviz.md](dataviz.md) section 3 |
| Scale | Truncated bar axis, dual axes implying a relation, unlabeled units | Bars start at zero; units and scale labelled; any break shown | [dataviz.md](dataviz.md) section 6 |
| Labels | Reader must match a legend by colour | Direct labels on the data where possible | Cover the legend |
| Source | No source or date | Source line with date; a second person reproduced one number | Re-derive one value |
| Colour | Colour is the only encoding; fails for colour-blind readers | Redundant encoding; palette checked for colour-vision deficiency | Simulate deficiency; greyscale |
| Alternative | No text alternative | Data table or text summary available | Inspect the markup or document |
| Comprehension | Readers state a different finding | Readers state the finding in the title | Chart finding test ([methods.md](methods.md) section 9) |

**Strong:** annotations explain why the pattern happened, not only that it did.

## 13. The self-review loop for an agent

An agent can review its own output usefully only when the review is grounded in something outside its own text: a rendered image, a measurement, a running build, a rubric line. Two findings frame this. Iterating generate, self-feedback and refine improved results across seven tasks by about 20% absolute on average (Madaan et al., "Self-Refine", 2023). Without external feedback, models asked to correct their own reasoning often failed to improve and sometimes got worse (Huang et al., ICLR 2024). Grade B for both: benchmark tasks, not design. Models used as judges also show position bias, a preference for longer answers and a preference for their own output (Zheng et al., NeurIPS 2023).

**The loop.**

1. **Write the brief** in the form of [workflows.md](workflows.md) section 2, and pick the rubric for the medium.
2. **Generate three options that differ in kind,** not three variations of one ([studio.md](studio.md) section 2).
3. **Render and look.** Screenshot or export at real size, on the target width, light and dark, greyscale. Review the image, not the code that should produce it.
4. **Measure what can be measured:** contrast, sizes, character counts, `node scripts/audit.mjs`, preflight output.
5. **Apply the rubric line by line,** citing the evidence for each verdict. Choose the option with no fails and the most strong notes.
6. **Fix the most damaging fail first,** then re-check that line and any line the fix could affect.
7. **Stop** when every line passes, or after two rounds of fixes. A third round usually trades one fault for another ([studio.md](studio.md) section 5); report what remains instead.
8. **Report** the verdict, the evidence, what was not checked and what needs a person's eyes or hands.

**Guards against self-review bias.**

- **Judge in a fresh context** where possible: a reviewer agent that did not build the work and was not told what to expect.
- **Shuffle the order** of options before judging; position bias favours the first or the last.
- **Do not reward length or detail** for its own sake; a rubric line is met or not.
- **Never pass a line on the strength of the code alone** when the line is about what people see or feel.

## 14. Giving and receiving critique

[critique.md](critique.md) section 2 covers Lerman's Critical Response Process and *Discussing Design*. Four short formats cover most situations.

| Format | How | Use when |
| --- | --- | --- |
| **Critical Response Process** | Statements of meaning; the maker asks; neutral questions; opinions only by permission (Lerman, 1990) | Early or personal work; a maker who needs to stay motivated |
| **I like, I wish, what if** | Every comment starts with one of the three phrases (d.school, reported) | Quick feedback after a test or a pin-up |
| **Plus and delta** | Two columns: what worked, what to change next time (convention, common in retrospectives) | The end of a session, a sprint or a project |
| **Notes with no authority** | Candid notes on the work; the owner decides what to act on (Pixar's Braintrust, Catmull 2014) | Senior reviewers, where rank would otherwise turn notes into orders |

**Giving.**

- **Start from the brief.** "Does this do its one job for this audience?" comes before any detail.
- **Effect, cause, direction:** what a person will experience, why, and optionally what might help.
- **Comment on the work, not the maker.** Pixar's rule is that candour works only when nobody feels attacked (Catmull, reported).
- **Separate defect from preference,** and label preferences as "I would".

**Receiving.**

- **Write it down; do not defend** in the first minute.
- **Ask for the moment:** "Where did you hesitate?"
- **Decide and reply:** what you will change, what you will not, and why.

**Common failures.**

| Failure | What happens | Counter |
| --- | --- | --- |
| Taste-based feedback | "I don't like the blue" with no link to the brief | Ask which criterion it affects; if none, log it as a preference |
| Design by committee | Every comment gets applied; the work averages out | One named owner decides; notes carry no authority |
| The loudest or most senior voice wins | Rank replaces evidence | Write comments before discussion; most junior speaks first |
| Feedback on one option only | Ratings inflate and criticism drops (Tohidi et al. 2006) | Show alternatives side by side |
| Public verdicts that humiliate | A study of architecture design juries describes students leaving reviews distraught (Anthony, *Design Juries on Trial*, 1991, reported; sample size not checked) | Feedback on the work, in writing, with the maker asking questions first |

**Sources.** WCAG 2.2; Apple Human Interface Guidelines; AAC&U VALUE rubrics; Madaan et al., "Self-Refine" (arXiv 2303.17651, 2023); Huang et al., "Large Language Models Cannot Self-Correct Reasoning Yet" (ICLR 2024); Zheng et al., "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena" (NeurIPS 2023); Lerman, Critical Response Process (lizlerman.com); Catmull, *Creativity, Inc.* (2014) and interviews; Tohidi et al., CHI 2006; Anthony (1991); EBU R128; the media files linked in each rubric.

## 15. Checks

- [ ] The brief was written before the rubric was applied
- [ ] The shared criteria in section 2 were applied before the medium's rubric
- [ ] Every pass or fail cites evidence: a measurement, a screenshot or a test result
- [ ] Any single fail blocked acceptance until it was fixed and re-checked
- [ ] Lines that could not be checked are marked "not checked" with the reason
- [ ] Contrast, sizes and character counts were measured, not estimated
- [ ] The agent reviewed rendered output at real size, not only the code
- [ ] Options were compared in shuffled order, ideally by a reviewer that did not make them
- [ ] Self-review stopped after two rounds of fixes, and what remains is reported
- [ ] Critique comments name the criterion or brief line they concern; preferences are labelled
- [ ] One named owner decided which comments to act on
