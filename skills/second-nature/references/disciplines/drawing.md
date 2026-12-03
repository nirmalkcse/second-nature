# Drawing and sketching

*Sketching as a working tool: thumbnails, interface and flow sketches, storyboards, sketchnotes, explanatory diagrams, marker roughs taken to vector, and which tool fits which job.*

Sketching here is a way of deciding, not a craft to be admired: the drawing is good when it settles a question quickly. Buxton's sketch-versus-prototype distinction and choosing fidelity by the question are in [methods.md](../methods.md) section 4, and paper prototyping in section 5; idea-generation sessions (Crazy 8s, constraints, escaping the first idea) are in [foundations/creativity.md](../foundations/creativity.md). Logo process and construction are in [identity.md](../identity.md), lettering in [type-design.md](type-design.md), illustration systems in [media/illustration.md](../media/illustration.md), and frame-by-frame motion storyboards in [workflows.md](../workflows.md) section 9. Not covered: life drawing, perspective construction and rendering technique.

## Contents

1. What a sketch is for
2. Thumbnails
3. Sketching interfaces and flows
4. Storyboards and comic panels for scenarios
5. Sketchnotes for meetings
6. Visual thinking: explaining a concept
7. Drawing for print and identity: roughs to vector
8. Tools and when each fits
9. Keeping, sharing and judging sketches
10. Checks

## 1. What a sketch is for

A sketch is a question put on paper so the eye can answer it. Two findings explain why it works:

- **Sketches generate ideas, not only record them.** Designers alternate between reading figural properties in a sketch and drawing conceptual conclusions from it; the drawing shows things that were not in the designer's head when it was made (Goldschmidt 1991, "The dialectics of sketching", *Creativity Research Journal* 4:2; grade B, protocol studies of architects).
- **Experts read more out of their own sketches.** Practising architects found more functional relations (circulation, sizes, relations between spaces) in re-reading their sketches than students did (Suwa & Tversky 1997, *Design Studies* 18:4; grade B, a protocol analysis in one domain). Re-read every sketch after drawing it; the second look is where the discovery happens.

**Sketch or prototype: a working test** (after Buxton 2007, summarised in [methods.md](../methods.md) section 4):

| If the task is | Make | Because |
| --- | --- | --- |
| Choosing between directions | Sketches, many, side by side | Cheap, disposable work invites rejection and comparison |
| Refining one chosen direction | A prototype at the fidelity the question needs | Detail is now the question |
| Explaining an idea to someone else | A clean diagram or storyboard (sections 4 and 6) | Others cannot read your private shorthand |
| Testing a feel, timing or motion | Code or a motion prototype, not a drawing | Paper cannot show a spring |

- **Keep sketches looking unfinished.** A rough line tells reviewers the idea is open; a polished render invites comments on colour and pixel position.
- **Judge ideas at equal fidelity.** A neater drawing wins against a rough one regardless of the idea ([foundations/creativity.md](../foundations/creativity.md) section 6).

## 2. Thumbnails

Thumbnails are small, fast drawings of a whole piece: a poster, a page, a screen, a pack, a mark. They decide **composition, hierarchy, crop and direction**, and nothing finer.

| Job | How many | Time each | Size | What it decides |
| --- | --- | --- | --- | --- |
| Logo or wordmark | Dozens, then more ([identity.md](../identity.md) section 3) | Under a minute | About 2 to 3 cm | The idea and silhouette |
| Poster, cover, ad | 20 to 30 | 1 to 2 minutes | The final proportion at roughly 1:10 | Focal point, crop, where the type sits |
| Editorial spread or deck slide | 10 to 20 per template | 1 to 2 minutes | Proportion of the page | Grid use, image to text balance |
| Interface screen | 8 (Crazy 8s, [foundations/creativity.md](../foundations/creativity.md) section 4) | 1 minute | Phone or browser frame | Layout and main action |
| Pack or object | 10 to 20 per face, then a net | 2 minutes | Proportion of each face | What the shelf sees first |

The counts and times are this library's working numbers (estimate); the point is quantity under a time limit, so the first idea is not the only one.

**Rules.**

- **Draw the frame first, in the real proportion.** A poster idea drawn in a square answers the wrong question.
- **Black and one grey.** Value and mass decide composition; colour is a later decision.
- **One idea per thumbnail.** Two ideas in one drawing cannot be compared.
- **Text as lines, headline as a block.** Write only the words whose length matters.
- **Number every thumbnail** so a reviewer can say "7 and 12".
- **Stop and pick three** that differ in kind, then draw them larger as roughs (section 7). Include one wild one.

## 3. Sketching interfaces and flows

**Sketch vocabulary.** Use the shared conventions so anyone can read the sketch (NN/g, Gordon 2021):

| Element | Draw it as |
| --- | --- |
| Heading | A thick line, or the real words if they matter |
| Body text | Thin lines |
| Image | A rectangle with an X through it |
| Button | A rectangle with a label; an arrow if it leads somewhere |
| Dropdown | A rectangle with a caret, drawn open or closed |
| Checkbox, radio | A square (ticked when on), a circle (filled when on) |
| Icon | A small X box or a coarse line drawing |
| Current navigation item | Underlined or boxed |
| Dialog | Heading, one or two lines, one or two buttons, a close mark |
| Progress | A partly filled rounded rectangle |

**Order** (Gordon 2021): draw the device frame at its aspect ratio with its chrome, then navigation and search, then the largest elements (headers, banners, images, body copy), then the details.

**Two lower-fidelity forms** (Singer, *Shape Up*, Basecamp):

- **Breadboard** when the question is the flow. Write each place (screen, dialog, menu) as an underlined name, list its affordances (buttons, fields, key copy) below the line, and draw arrows from an affordance to the place it leads. No layout at all, so the flow is argued on its own.
- **Fat-marker sketch** when the question is the arrangement on the screen. A thick pen (or a thick brush on a tablet) makes detail impossible, which keeps the discussion on structure.

**Flows.** Draw each screen as a numbered thumbnail, connect them with arrows, and **label every arrow with the action that triggers it** ("taps Pay", "payment fails"). Draw the unhappy paths: error, empty, loading, offline, permission denied ([flows.md](../flows.md) section 4 lists the states). Write the flow as text first if the steps are not yet settled ([flows.md](../flows.md) section 3).

**Annotations.** Numbered callouts in the margin, each a sentence: what it does, why, open question. A sketch with no annotations becomes a picture people interpret differently.

**Checklist for an interface sketch.**

- [ ] Real frame proportion and one screen per frame.
- [ ] The main action is the most visible thing.
- [ ] Every state the flow needs has its own frame.
- [ ] Arrows carry trigger labels.
- [ ] Real words wherever their length or meaning matters.
- [ ] Open questions written on the sketch, not kept in your head.

## 4. Storyboards and comic panels for scenarios

A storyboard shows a person using the product in context over time: the situation before, the moment of use and the result. Use it to decide whether an idea is worth building ([methods.md](../methods.md) section 4, "role" questions) and to build common ground across a team.

**Parts** (NN/g, Krause 2018): a specific **scenario** tied to a persona; **visuals** for each step (stick figures are fine; photos and video stills suit research findings); and **captions** of no more than about two bullets per panel covering action, setting, emotion or device. One storyboard per path: a branching journey needs several.

**Steps.**

1. Write the scenario in one sentence: who, where, what they want, what goes wrong today.
2. Plan the steps as text with arrows; add a small emotion mark to each.
3. Draw the panels. Show the setting in the first panel and the person's face where feeling matters.
4. Caption each panel.
5. Show it, collect reactions, redraw.

**Panel transitions.** McCloud (*Understanding Comics*, 1993) names six kinds of transition between panels, and the reader fills the gap between them ("closure"). For product scenarios:

| Transition | Use for |
| --- | --- |
| Action to action | The steps of a task: the core of most storyboards |
| Scene to scene | Jumps in time or place: "that evening", "at the counter" |
| Subject to subject | Showing the screen, then the person's reaction, within one moment |
| Aspect to aspect | Setting a mood or place; rarely needed |
| Moment to moment | Slow, small changes; use for a critical interaction only |
| Non-sequitur | Never, in a scenario: it breaks the story |

```text
Storyboard: <scenario in one sentence>         Persona: <name, one line>
[1 Setting]        [2 Trigger]         [3 First action]
- where, when      - what happens      - what they do
[4 The product]    [5 Outcome]         [6 After]
- screen or touch  - result, feeling   - what changed in their day
```

Six panels is a working default (estimate); cut panels that add no new information.

## 5. Sketchnotes for meetings

Sketchnotes combine words and simple drawings to capture ideas as they are heard (Rohde, *The Sketchnote Handbook*, 2012). Rohde's motto is "ideas, not art": listening and picking what matters count for more than drawing skill.

- **Listen first, draw second.** Capture decisions, numbers, open questions and actions, not every sentence.
- **Use a small, fixed kit:** a title box, a few container shapes, arrows, bullets, a person, a speech bubble, a screen, a document, a clock, a warning sign. Repeated symbols read faster.
- **Hierarchy in three levels:** heading lettering, body handwriting, and a highlight colour for decisions.
- **Lay out before filling.** Choose an order (top to bottom, around a centre, along a path) at the start so late content has space.
- **Mark actions with owner and date,** visibly different from notes.
- **Share the same day**: photograph, crop, add a text summary of the decisions for people who need searchable notes and for screen readers.

## 6. Visual thinking: explaining a concept

Pick the picture by the question being answered. Roam's "six ways of seeing" (*The Back of the Napkin*, 2008) is a usable map; it is a practitioner's framework (grade C).

| Question | Picture | Example |
| --- | --- | --- |
| Who or what | Portrait: the thing or people drawn and labelled | The three kinds of customer |
| How much | Chart | Cost by channel ([dataviz.md](../dataviz.md)) |
| Where | Map: positions and relations in space, real or conceptual | A 2×2 of competitors |
| When | Timeline | The onboarding over thirty days |
| How | Flowchart | How a refund moves through the service |
| Why | Multiple-variable plot: several factors and their interaction | Why churn rises with price and support delays |

Roam's SQVID questions tune the drawing for the audience: simple or elaborate, quality or quantity, vision or execution, individual or comparison, change or status quo.

**Diagram rules.**

- **One diagram, one question.** Write the question above it; if two are answered, draw two.
- **A shape means one thing** throughout: boxes for actors, rounded boxes for steps, cylinders for stores. Add a key if there are more than three kinds.
- **Label every arrow** with what moves along it: money, data, a person, time.
- **Time runs left to right** (or top to bottom) in left-to-right languages; reverse for right-to-left audiences ([internationalization.md](../internationalization.md) section 3).
- **Draw the metaphor last.** Start with the literal structure; add a metaphor (a funnel, a bridge, a garden) only if it adds a true property. Choosing and testing metaphors is in [foundations/meaning.md](../foundations/meaning.md) section 5 and [media/illustration.md](../media/illustration.md) section 5.
- **Redraw for the audience.** A working diagram has every detail; the one shown to a board has the three that matter.

## 7. Drawing for print and identity: roughs to vector

**Thumbnail, rough, comprehensive** (convention): a thumbnail decides the idea; a rough at full or proportional size decides scale, spacing and type placement; a comprehensive (comp) shows the client the finished look.

**Marker roughs.** Draw at final proportion with a fine liner for edges and two or three grey markers for value; add one colour only if the idea depends on it. Indicate type with blocks and the real headline. Pin roughs on a wall at viewing distance: a poster is judged across a room, a pack at arm's length, a book at reading distance.

**Refining by tracing.** Lay tracing paper over the best rough and redraw it tighter; repeat. Each pass fixes one thing: proportion, then curves, then joins and spacing. Keep every layer; earlier versions are often livelier.

**Taking a drawing to vector.**

1. Scan or photograph square-on, evenly lit, at high resolution; increase contrast so the line is black and the paper white.
2. Decide: **auto-trace** or **redraw**.
3. Auto-trace when the hand texture is the point (illustration, brush lettering, textures). In Illustrator, Image Trace with the Black and White preset suits monochrome hand drawing; adjust Threshold (higher lightens and can lose dark detail), Paths, Corners and Noise (removes specks), turn on Ignore White, then Expand to get editable paths (Adobe Help). Clean the result: delete stray shapes, simplify paths.
4. Redraw by hand when the result must be precise (logos, wordmarks, icons, lettering): place the scan as a locked template layer, and draw with the node rules in [type-design.md](type-design.md) section 4. Auto-trace output has too many points and uneven curves for a mark that will be seen at every size.
5. Check at 16 px and on a billboard proof ([identity.md](../identity.md) section 4).

## 8. Tools and when each fits

| Tool | Fits | Avoid for | Note |
| --- | --- | --- | --- |
| Paper and pen | Thumbnails, early interface sketches, sketchnotes, solo thinking | Sharing with remote people without a photo | Fastest start; a thick pen stops premature detail |
| Sticky notes and a wall | Flows, journey steps, grouping with a team in a room | Anything with layout | Rearranging is the point |
| Tablet with stylus | Roughs, lettering drafts, fat-marker sketches, drawing over screenshots | Large group work | Layers and undo; set a thick brush to keep it rough |
| FigJam | Remote workshops, flows with stickies and connectors, quick marker sketches over shared screenshots | Precise layout | Marker and highlighter (Shift for straight lines), shapes with text, washi tape (Figma Help Center) |
| Figma | Wireframes and anything going to build | The first hour of ideas | Grey boxes become pixel debates; [figma.md](../figma.md) |
| Code or SVG | Agents and designer-developers sketching many variants fast | Feel and polish too early | See below |

**When the sketcher is an agent.** An agent cannot hold a pen, but it can sketch: write each idea as one line, then render the promising ones as low-fidelity SVG (grey boxes, one weight of line, no colour) or as ASCII wireframes. Produce many, number them, show them side by side, and let the person pick before any styling ([foundations/creativity.md](../foundations/creativity.md) section 8 has the solo routine).

```text
+----------------------------------+
| [=] Orders            (search)   |
|----------------------------------|
| ==== Heading ====                |
| [X img]  ----------  [ Reorder ] |
| [X img]  ----------  [ Reorder ] |
|                    ( + New order)|
+----------------------------------+
  1. Reorder per row: is one tap enough?
```

## 9. Keeping, sharing and judging sketches

- **Photograph or export every session** with the date and the question it answered. A sketch nobody can find did not happen.
- **Keep the rejects** with a word on why they were rejected; the reason is reused more often than the drawing.
- **Present sketches as sketches.** Say what decision you need ("which of these three layouts"), not "what do you think".
- **Critique the idea, not the line.** If one sketch is much neater, redraw the others at the same level or describe each in a sentence first ([critique.md](../critique.md)).
- **Move up a fidelity only with a decision made.** Write the decision on the sketch before opening Figma.

**Sources.** Goldschmidt (1991); Suwa & Tversky (1997); Buxton, *Sketching User Experiences* (2007); Gordon, NN/g article on drawing wireframes (2021); Krause, NN/g article on storyboards (2018); Singer, *Shape Up*, Basecamp; McCloud, *Understanding Comics* (1993); Rohde, *The Sketchnote Handbook* (2012); Roam, *The Back of the Napkin* (2008); Adobe Help, Image Trace; Figma Help Center, FigJam drawing tools.

## 10. Checks

- [ ] Each sketch session started with a written question, and the sketches answer it.
- [ ] Thumbnails are in the real format proportion, numbered, black and grey only.
- [ ] At least three directions that differ in kind were sketched before one was refined.
- [ ] Interface sketches use the shared vocabulary (X boxes, thick and thin lines, carets) and show every state the flow needs.
- [ ] Every arrow in a flow or diagram is labelled with its trigger or what moves along it.
- [ ] Each storyboard has a one-sentence scenario, a persona, captions of two bullets or fewer, and covers one path.
- [ ] Meeting sketchnotes show decisions and actions with owner and date, and were shared the same day with a text summary.
- [ ] Each explanatory diagram answers one question, uses each shape for one meaning, and has a key if needed.
- [ ] Ideas compared in a review were drawn at the same fidelity.
- [ ] Logos and lettering were redrawn by hand over the scan, not shipped from auto-trace.
- [ ] Traced artwork has stray shapes removed and was checked at its smallest and largest size.
- [ ] The tool matched the stage: paper or tablet for ideas, FigJam for remote groups, Figma only once a direction was chosen.
