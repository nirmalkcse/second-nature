# Briefs and handoff: from request to signed-off files

*How to write and interrogate a brief, fix scope and acceptance criteria, estimate, deliver files that the next person can use in any medium, hand over to developers and printers, handle rights and licences, and get sign-off.*

[workflows.md](workflows.md) sets the phases and gates of each kind of job and [foundations/mindset.md](foundations/mindset.md) section 7 the stance toward the client; [rubrics.md](rubrics.md) holds the acceptance criteria per medium and [leadership.md](leadership.md) section 2 the accountability chain inside a team. This file covers the two ends of every job: the brief at the start and the handover at the finish. The fill-in templates live outside the references, at `templates/docs/brief-design.md`, `templates/docs/brief-brand.md`, `templates/docs/proposal.md` and `templates/docs/handoff-checklist.md`. Not covered: pricing strategy, contract drafting and tax.

## Contents

1. Writing a brief
2. Interrogating a brief
3. Scope and acceptance criteria
4. Estimating
5. File delivery: formats, colour, fonts
6. Naming, versioning and folders
7. Developer handoff
8. Print handoff
9. Licensing and IP basics
10. Sign-off and close
11. Checks

## 1. Writing a brief

A brief is the contract of intent: who the work is for, the one job it does, how success is judged, and the limits. If it does not fit on one or two pages, the problem is not yet understood ([workflows.md](workflows.md) section 2 has the one-page block).

| Kind of job | Template | Fields that kind adds |
| --- | --- | --- |
| Campaign, poster, editorial, social, any single piece | `templates/docs/brief-design.md` | Single-minded proposition, reason to believe, response wanted, formats and channels |
| Identity or refresh | `templates/docs/brief-brand.md` | Equity to keep, competitors, applications in scope, strategy already decided or not |
| Interface or product feature | `templates/docs/brief-design.md` plus the flow as text ([flows.md](flows.md)) | Platforms, states, data and APIs, accessibility level, analytics |
| Illustration or photography | The image briefs in [media/illustration.md](media/illustration.md) section 2 and [media/photography.md](media/photography.md) section 7 | Placement sizes, rights, shot list, releases |
| Print production | The printer's specification in section 8 | Quantity, stock, finishes, binding, delivery |
| Client engagement | `templates/docs/proposal.md` | Price, timeline, assumptions, exclusions, terms |

- **One sentence for the job.** Two jobs in one piece produce a piece that does neither (convention).
- **A measure someone can run:** "recognised at 5 m in two seconds", "80% complete booking unaided in a test of 20" ([quantitative-ux.md](quantitative-ux.md) section 1).
- **Inputs with owners and dates.** Late copy, data and images cause most late work; name who supplies each and by when.
- **Version and sign the brief.** A brief that changes silently cannot settle a dispute about scope.

## 2. Interrogating a brief

A client brief is a first draft. Ask until each field in the template has an answer or a named owner. [foundations/mindset.md](foundations/mindset.md) section 7 lists eight first-meeting questions; these go further, grouped by what they protect.

| Protects | Ask |
| --- | --- |
| The objective | What decision or behaviour should change? What happens if we do nothing? Why now? |
| The audience | Who exactly, doing what, on what device or in what place? Who is not the audience? What do they believe today? |
| The measure | What number or test will say it worked? When will someone look, and who? |
| Decision rights | Who approves each stage? Who can veto, including legal, brand, compliance, a founder? Have they seen this brief? |
| Constraints | Fixed date and the event behind it, budget range, formats, platforms, brand rules, regulation, accessibility level |
| Materials | What copy, data, photography, logos and research exist? Who owns their rights? |
| Risk | What has been tried before and why did it stop? What would embarrass the organisation? |
| Rights | Where, for how long and in what media will the work be used? Will it become a trademark? |

**Red flags and the question that resolves each (convention):**

| The brief says | Ask |
| --- | --- |
| "Modern, clean, premium" | Name three things the audience should feel or do; show two examples you dislike and why |
| "For everyone" | Who would be most disappointed if this failed? Design for them first |
| A solution ("we need an app") | What problem would the app solve, and what do people do today instead? |
| No budget given | What range has been approved? A range sets the scope; a refusal sets the risk |
| Many approvers, none named | Who signs? Everyone else is a contributor |
| "Like [competitor] but better" | Better at what, measured how? What must stay different? |

Write the answers back as the revised brief and get it signed before design starts. A misunderstanding found on that page costs a conversation; found at presentation, it costs the project's confidence ([foundations/mindset.md](foundations/mindset.md) section 7).

## 3. Scope and acceptance criteria

**Scope** lists what is in, what is out and what changes cost.

- **Deliverables as a numbered list,** each with format, sizes, languages and count: "Poster, A1 and A3, English and Welsh, print PDF/X-4 and a 1080 × 1350 px social crop".
- **Out of scope in writing:** copywriting, translation, photography, development, printing, ongoing maintenance, whichever apply.
- **Rounds of revision per stage** (two is a common convention), and what counts as a round: one consolidated set of comments from the approver.
- **Change control:** a change request names the change, its effect on cost and date, and needs the approver's written yes before work starts.
- **Client dependencies with dates,** and what happens to the schedule when one slips.

**Acceptance criteria** turn "done" into checks a third party can run. Write them with the brief, not at delivery.

| Medium | Criterion written as a check |
| --- | --- |
| Interface | Given a saved card that has expired, when the person pays, then the card field shows the error text, focus moves to it and a screen reader announces it (Given–When–Then form, North 2006) |
| Interface | Body text and controls meet WCAG 2.2 AA contrast, measured; targets at least 24 by 24 CSS px |
| Print | Trim 210 × 297 mm, bleed 3 mm, PDF/X-4, brand colour within the tolerance agreed with the printer on the contract proof |
| Identity | Mark legible at 16 px and 10 mm wide; one-colour version reproduces in a single ink |
| Social | Headline legible in the feed preview at 375 px wide; text inside the platform safe area |
| Document | Tagged PDF passes a validator and a screen-reader read-through ([media/documents.md](media/documents.md) section 11) |

- **Tie each criterion to the brief's measure** or to a rubric line ([rubrics.md](rubrics.md)); a criterion with no reason invites argument.
- **Taste is not an acceptance criterion.** Agree direction at the directions gate; acceptance checks that the agreed direction was executed to spec.

## 4. Estimating

People underestimate their own task durations even when they know past tasks ran late: the planning fallacy (Kahneman & Tversky 1979). In Buehler, Griffin and Ross's study (1994), students predicted their theses would take 33.9 days on average and took 55.5 (as reported in secondary summaries; grade A for the effect, replicated widely).

- **Estimate from a reference class,** not from the plan: how long did the last three comparable jobs take, start to signed files? Adjust from there (Kahneman's outside view).
- **Break the work into pieces no larger than a few days,** estimate each, and add explicit time for reviews, revisions, waiting for inputs and production checks; those are what plans omit.
- **Give ranges, not points,** and narrow them as the brief firms up. The "cone of uncertainty" puts estimates at the initial-concept stage between 0.25 and 4 times the actual (Boehm 1981; McConnell 2006); grade C: Boehm's ranges were judgement, not measured data, as Bossavit has pointed out. Use it as a reason for ranges, not as a formula.
- **State the assumptions behind the estimate** (inputs on time, two revision rounds, one approver) in the proposal, so a broken assumption reopens the estimate instead of eating the margin.
- **Add contingency as a named line** (10 to 20% is a common convention; estimate from your own overruns) rather than padding every task.
- **Track actuals against estimates** for every job; your own ratio is the best correction factor you will have.

| Pricing model | Fits | Risk sits with |
| --- | --- | --- |
| Fixed price | Clear scope and acceptance criteria | The designer, if scope creeps |
| Time and materials | Discovery, unclear scope, ongoing support | The client, if work drifts |
| Retainer | Steady stream of small work | Both: define what a month includes |
| Value-based | Outcome the client can quantify | The designer, if value is disputed |

## 5. File delivery: formats, colour, fonts

Deliver what the next person needs to use the work without asking. `templates/docs/handoff-checklist.md` is the tick-list; this is the reasoning.

| Medium | Deliver | Why |
| --- | --- | --- |
| Identity | SVG and PDF masters for every lock-up and colour version; PNG at 1×, 2×, 3×; favicon set ([identity.md](identity.md) section 11) | Vectors scale; rasters cover tools that cannot read vectors |
| Print | PDF/X as the printer specifies, with bleed; the packaged source ([media/print-production.md](media/print-production.md) section 2) | PDF/X fixes colour, fonts and boxes for press |
| Screen images | PNG for flat graphics and transparency, JPEG for photographs, in sRGB with the profile embedded; other formats only where the target platform's specification accepts them | Untagged or wide-gamut files shift colour in browsers and apps |
| Social | Exact platform sizes from [media/social.md](media/social.md) | Platforms crop and recompress anything else |
| Video and motion | Mezzanine master, delivery MP4, captions as WebVTT or SRT, Lottie JSON for interface animation ([workflows.md](workflows.md) section 9) | The master survives re-encoding; captions are an access requirement |
| Documents and decks | Editable source plus tagged PDF ([media/documents.md](media/documents.md) section 11) | The source lets others update; the PDF is what is read |
| Email | HTML with live text, plain-text part, images hosted ([media/advertising-email.md](media/advertising-email.md)) | Clients block images by default |
| Interface | Design file at a named version, tokens, icons as SVG, assets at density variants (section 7) | Developers build from values, not pictures |

- **Colour per medium, named:** hex or OKLCH in sRGB for screen; CMYK values for a named printing condition (for example PSO Coated v3, FOGRA51); spot references for coated and uncoated stock ([color.md](color.md); [media/print-production.md](media/print-production.md) section 5). A CMYK value without its condition is a guess.
- **Fonts:** list every family, weight and licence; include font files only where the licence allows passing them on, otherwise give the purchase link ([media/brand-guidelines.md](media/brand-guidelines.md) section 6). Outline type only in logos and fixed artwork, never in editable files.
- **A read-me** in the root of every delivery: what each folder holds, which file to use for what, the date and the contact.

### Into another person's drawing tool

What each tool takes, as its maker's pages say (read December 2026, unless marked). `sn swatches` writes the palette files.

| Tool | Colours | Artwork | A program can reach it by |
| --- | --- | --- | --- |
| Illustrator, Photoshop, InDesign | `.ase` (layout read from published write-ups and three open readers; no Adobe page could be opened) | SVG, PDF. In SVG use plain hex or `rgb()` colours and real `<text>`: `hsl()` and `rgba()` were reported not to work, `foreignObject` does not show, and Adobe has said no authoring tool reads CSS variables (user reports and one Adobe comment, not Adobe's help) | Scripts inside the application: not looked into here |
| Affinity | `.ase`, also `.afpalette` | SVG opens; its help lists nothing as unsupported, so keep to plain SVG | JavaScript scripting, in beta since version 3.3 and off by default; its help says it is not a plug-in system |
| CorelDRAW | `.xml`, its own palette file (element names from a real file and a public generator; Corel's own article could not be opened) | SVG: most is kept, clipped and masked objects become PowerClips, embedded pictures stay, what it does not support is kept in the file and not shown | Not looked into here |
| Procreate | `.swatches`, thirty to a palette; it also takes `.ase` | **No SVG, `.ai` or `.eps`.** PSD for layers; PNG, TIFF, JPEG or PDF for flat art, and PDF vectors arrive as pixels | Nothing: it has no interface for programs |
| GIMP, Inkscape, Krita | `.gpl` | SVG in Inkscape; pixels in the other two | Each has scripting; not looked into here |
| Figma | Variables, as DTCG tokens (`sn tokens --format dtcg --srgb`) | Layers are written through the Plugin API or the remote MCP server, not through the REST API, which reads files and writes comments | REST API; Plugin API; Variables API (Enterprise only); MCP server ([figma.md](figma.md)) |

None of the palette files was opened in its application from here: they are written to the layout that was read and read back by the script (not confirmed in the tools).

## 6. Naming, versioning and folders

**Names sort, search and survive email (convention):**

```text
<client>_<project>_<asset>_<variant>_<size>_v<NN>_<YYYY-MM-DD>.<ext>
acme_spring-launch_poster_en_a1_v03_2026-12-03.pdf
acme_identity_logo_primary-rgb_v02_2026-11-20.svg
```

- **Lowercase, hyphens inside a field, underscores between fields,** no spaces or accents: some servers, scripts and printers mangle them.
- **Dates as YYYY-MM-DD** (ISO 8601) so files sort chronologically; never 03-12-26, which reads differently in the US and Europe.
- **Zero-padded versions** (v03, not v3) so v10 sorts after v09. Never "final", "final2", "new": the next change makes them lies.
- **Code packages and token sets use semantic versioning:** MAJOR for a breaking change, MINOR for a compatible addition, PATCH for a fix (semver.org). A brand book uses the same idea ([media/brand-guidelines.md](media/brand-guidelines.md) section 12).
- **One current version in the delivery.** Superseded files go to an archive folder or stay out; two "latest" files guarantee the wrong one gets used.

```text
acme_spring-launch_2026-12-03/
  README.txt            what each folder holds, contacts, licences summary
  print/                PDF/X files, one per size and language
  web/                  PNG, JPEG, SVG at delivery sizes
  social/               per platform
  video/                masters, delivery files, captions
  source/               packaged layout and design files, linked images
  fonts/                only where the licence allows; otherwise LICENCES.txt with purchase links
  docs/                 brief, specification, acceptance record, rights register
```

## 7. Developer handoff

Hand over decisions, not pictures. A developer who has to guess behaviour will guess differently from the designer.

| Method | What it gives | Weakness | Use when |
| --- | --- | --- | --- |
| **Tokens and components** | Named values and real components, linked to code (Code Connect, a component catalogue) | Needs a system | A design system exists ([systems.md](systems.md)) |
| **Inspect** (Dev Mode, the tool's code panel) | Live sizes, spacing and variable names for any layer | Shows whatever is drawn, including mistakes; says nothing about behaviour ([figma.md](figma.md) section 11) | Every handoff, with tokens bound |
| **Redlines** (measurements drawn on frames) | A fixed, reviewable record | Goes stale when the design changes | Fixed artwork, a vendor without tool access, contractual specs |

**Annotate what the picture cannot show** ([figma.md](figma.md) sections 15 to 17):

- **States:** every state of every component and screen, including loading, empty, error and offline.
- **Behaviour:** what each control does, validation timing, what persists, undo, time-outs.
- **Responsive rules:** what reflows, hides or stacks at each breakpoint, and the minimum and maximum widths.
- **Content rules:** character limits, truncation, pluralisation, longest translation, formats for dates and numbers ([internationalization.md](internationalization.md)).
- **Motion:** durations, easing or spring values as tokens, interruption, reduced-motion alternative ([motion.md](motion.md)).
- **Accessibility:** accessible name of each icon-only control, heading levels, landmarks, focus order, where focus goes when an overlay opens and returns, live-region messages, target sizes ([accessibility.md](accessibility.md)).
- **Analytics:** which events fire where, from the tracking plan ([quantitative-ux.md](quantitative-ux.md) section 11).

- **Definition of ready for build:** states complete, content real, tokens bound, annotations done, open questions listed with owners. Mark frames ready only when this passes ([figma.md](figma.md) section 16).
- **Walk the engineer through it live** for 30 minutes and record the questions; each question is a missing annotation (convention).
- **Book design QA** against the file before release ([figma.md](figma.md) section 14), with the tolerance agreed beforehand.

## 8. Print handoff

[media/print-production.md](media/print-production.md) holds the technical depth: PDF/X variants (section 2), colour management (section 5), proofs (section 12) and preflight (section 14). The handoff itself:

```text
PRINT SPECIFICATION
Job / version:        acme_spring-launch_poster v03, 2026-12-03
Quantity:             500 A1, 2,000 A3
Finished size:        594 × 841 mm; 297 × 420 mm      Bleed: 3 mm all sides
Pages / extent:       single sheet, 4/0 (four colours one side)
Colours:              CMYK for PSO Coated v3 (FOGRA51) + Pantone [ref] as a fifth colour
Stock:                [name], [g/m²], coated / uncoated
Finish:               [none / matt laminate / spot UV on layer "uv"]
File:                 PDF/X-4, preflighted on [date], [profile used]
Proof:                contract proof requested; signed by [name] before the run
Delivery:             [address], [date], packed in [quantity] per pack
Contact for queries:  [name, phone]
```

- **Ask the printer for their specification first** (PDF/X variant, profile, bleed, marks, ink limit) and export to it; their defaults beat your assumptions.
- **Approve proofs in writing:** a PDF proof for content and position, a contract proof for colour, a press check for critical colour ([media/print-production.md](media/print-production.md) section 12). The signed proof is the reference if the run is disputed.
- **Separate layers for finishes and dielines,** named and set as spot colours, never mixed into the artwork.

## 9. Licensing and IP basics

**This section is general information, not legal advice. Rules differ by country and by contract; for anything that matters, have a lawyer read the actual agreement.**

**Who owns the work by default:**

| Situation | United States | United Kingdom |
| --- | --- | --- |
| Employee, in the course of employment | The employer is the author of a "work made for hire" (17 U.S.C. §101) | The employer is first owner, subject to agreement (CDPA 1988, s.11(2)) |
| Freelancer or studio, commissioned | Work for hire only if the work is in one of the statutory categories and both sign a written agreement saying so (17 U.S.C. §101); otherwise the creator owns it | The creator owns it unless copyright is assigned |
| Transfer of ownership | Needs a written instrument signed by the owner (17 U.S.C. §204(a)) | An assignment must be in writing signed by the assignor (CDPA s.90(3)) |

A logo, website or brand system usually falls outside the US statutory categories, so a "work for hire" clause alone may not transfer it; contracts commonly add an assignment as a fallback (convention; [media/illustration.md](media/illustration.md) section 2 covers commissioned illustration).

**Assignment or licence:**

| | Assignment | Licence |
| --- | --- | --- |
| What moves | Ownership | Permission to use, on stated terms |
| Fits | Marks, identities, anything the client must control and register | Illustration, photography, type, templates, music |
| Price | Higher (convention) | Scales with media, territory, term, exclusivity |

- **Every licence states:** media and uses, territory, term, exclusivity, modification and derivative rights, sublicensing (to agencies, printers, platforms), credit, and what happens at the end of the term.
- **The designer usually keeps** pre-existing tools, code libraries, templates and rejected concepts, licensing them as needed; say so in the contract (convention). **Portfolio use** needs a clause, and a confidentiality clause overrides it.
- **Third-party material:** stock and photography licences ([media/photography.md](media/photography.md) section 10), font licences by use ([media/brand-guidelines.md](media/brand-guidelines.md) section 6), illustration and generated images ([media/illustration.md](media/illustration.md) sections 9 and 10). Record each in a rights register: item, source, licence, scope, expiry, invoice.
- **Model and property releases** are needed for recognisable people and private property in commercial use; editorial-only images cannot sell anything ([media/photography.md](media/photography.md) sections 8 and 10).
- **Moral rights** (attribution and integrity) exist in the UK and many other countries; in the UK they can be waived in writing (reported). In several civil-law countries they cannot be waived at all (reported). Credit creators where the medium allows.
- **Copyright is not trademark.** Owning the copyright in a logo does not stop a confusingly similar mark; run a trademark clearance search before launch and say in the delivery whether one was done ([identity.md](identity.md) section 11).

## 10. Sign-off and close

Sign-off is a recorded decision by the named approver that a stage or the whole job meets its acceptance criteria.

- **Sign off at every gate,** not only at the end: brief, direction, final artwork, proof, delivery. Each signature closes what came before; a change after it is a change request (section 3).
- **Sign against the criteria,** listing each with pass, fail or not checked. "Looks good" in a chat thread is not sign-off.
- **One approver per stage,** named in the brief. Comments from others go through them.
- **A deemed-acceptance clause** (approval if no response within a stated number of working days) keeps projects moving when approvers go quiet (convention; it must be in the signed contract to have any force).

```markdown
Sign-off: <project> · stage: <brief / direction / artwork / proof / delivery>
Version signed: <file name and version>
Criteria: <each criterion: pass / fail / not checked, with evidence>
Exceptions accepted: <item, reason, who accepted>
Approved by: <name, role> · Date: <YYYY-MM-DD>
```

- **Close the job:** deliver the final package with read-me and rights register, transfer design-file ownership, archive the working files with the brief and all sign-offs, and book the outcome review the brief named ([leadership.md](leadership.md) section 2).
- **Write a short retrospective:** estimate against actual, what changed scope, what to ask earlier next time. It becomes the reference class for the next estimate (section 4).

**Sources.** Kahneman & Tversky 1979 (planning fallacy); Buehler, Griffin & Ross, *Journal of Personality and Social Psychology* 67 (1994), via secondary summaries; Boehm, *Software Engineering Economics* (1981); McConnell, *Software Estimation* (2006) and Construx's cone-of-uncertainty paper; Bossavit, *The Leprechauns of Software Engineering*; North, "Introducing BDD" (2006); semver.org; ISO 8601; 17 U.S.C. §§101 and 204(a); Copyright, Designs and Patents Act 1988, ss.11 and 90 (legislation.gov.uk, via search December 2026); WCAG 2.2.

## 11. Checks

- [ ] The brief is signed, versioned, fits on one or two pages, and names one approver per stage.
- [ ] Every field of the brief template has an answer or a named owner and date.
- [ ] Out-of-scope items, revision rounds and the change-control rule are written in the proposal.
- [ ] Each deliverable has an acceptance criterion a third party can check.
- [ ] The estimate is a range, built from comparable past jobs, with assumptions and contingency stated.
- [ ] Every delivered file follows the naming pattern, with ISO dates and zero-padded versions; no "final" in any name.
- [ ] The delivery has a read-me, one current version per file and folders by destination.
- [ ] Every colour is stated per medium with its profile or printing condition named.
- [ ] Every font is listed with its licence, and font files are included only where the licence allows.
- [ ] Developer handoff includes tokens, all states, responsive, content, motion and accessibility annotations.
- [ ] The printer received a written specification and a signed contract proof exists for colour-critical work.
- [ ] The contract states assignment or licence terms, and a rights register covers every third-party item and release.
- [ ] Each stage has a sign-off record listing criteria as pass, fail or not checked.
