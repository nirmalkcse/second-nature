# Illustration, pictograms and generated images

*How to choose an illustration style, brief and contract an illustrator, hold a set consistent, build pictograms and icon families, and use generated images with the disclosure, copyright and ethics that apply as of December 2026.*

[../imagery.md](../imagery.md) section 5 sets out the basic rules of an illustration system and section 8 the first rules for generated images; this file goes further and is the working spec. Icon construction (grids, keylines, stroke, pixel fitting) is in [../identity.md](../identity.md) sections 5 and 7, and a product's shape language in [../shape.md](../shape.md); they are linked, not repeated. Photographs are in [photography.md](photography.md), charts in [../dataviz.md](../dataviz.md), signage pictograms in use in [environmental.md](environmental.md), and the illustration chapter of a brand book in [brand-guidelines.md](brand-guidelines.md). Formats per channel: [social.md](social.md), [advertising-email.md](advertising-email.md), [presentations.md](presentations.md). Not covered: drawing technique ([../disciplines/drawing.md](../disciplines/drawing.md)) and animation of illustrations ([motion-graphics.md](motion-graphics.md)).

## Contents

1. Choosing a style
2. Commissioning: the brief and the contract
3. The consistency spec
4. Product illustration: spot, hero, empty state
5. Editorial illustration
6. Icon families
7. Pictograms
8. Infographics as illustration
9. Generated images: consistency, disclosure, copyright
10. Rights, licensing and style imitation
11. Checks

## 1. Choosing a style

Choose by the job and the audience, then by the brand. Every style below can be done well; the failure is choosing one because it is fashionable, which makes the product look like its neighbours ([../originality.md](../originality.md)).

| Style | Fits | Avoid when | Cost and speed |
| --- | --- | --- | --- |
| Flat vector, geometric | Product UI, onboarding, empty states, systems that many people must extend | The brand needs warmth or craft; the market is full of the same look | Cheap to extend; easy to keep consistent |
| Line art (mono-weight) | Icons-adjacent spots, technical products, documentation | Large hero sizes, where it reads thin | Very cheap to extend |
| Textured, hand-made (gouache, crayon, print grain) | Food, education, culture, brands built on craft | Tiny sizes; dark mode without a variant | Slower; needs the original hand or a trained team |
| Isometric | Systems, infrastructure, processes with parts | Emotion or people-led stories; mixed with true perspective | Medium; rigid grid makes it consistent |
| Character-led | Products that need a guide, a mascot, children's products | Serious contexts: money, health, errors ([../delight.md](../delight.md)) | High: a character needs a turnaround and rules |
| 3D render | Hardware, spatial products, premium objects | Low bandwidth; the shiny generic look of default renders | High to set up, then cheap per view |
| Collage and photo-illustration | Editorial, culture, campaigns | Product UI; anything that must look neutral | Medium; rights for every source image |
| Technical and cutaway | How something works inside; manuals; packaging | Mood pieces | High per drawing; exact |
| Isotype and pictorial statistics | Numbers for a general audience | Precise comparison ([../dataviz.md](../dataviz.md)) | Medium |

- **Real before drawn.** Use illustration for what a camera cannot show: an idea, a process, the inside of something, a future state. Do not draw what you could photograph ([../imagery.md](../imagery.md), section 5).
- **Simplification widens identification.** The more a face is reduced to a few marks, the more readers project themselves into it; a detailed face reads as a specific other person (McCloud, *Understanding Comics*, 1993, "amplification through simplification"). Grade **C**: a practitioner's theory, widely used, not tested as stated. Use it to choose detail level: simple figures for "you", detailed ones for named people.

## 2. Commissioning: the brief and the contract

Commission a person, not a style: look at their unpainted roughs and their range, not only the portfolio's best piece.

```text
ILLUSTRATION BRIEF
Project / client:        …
Job of the image:        explain | set mood | guide | brand signature        (one)
Placement and sizes:     e.g. empty state 240 × 180 px; hero 1440 × 720 px; print A5 at 300 ppi
Formats:                 SVG (layered, named), PNG @2x, source file (AI, Figma, Procreate…)
Content:                 what must appear; what must not appear; text to be set by us, not drawn
Audience and tone:       who, and three words for the feeling
System constraints:      palette tokens, stroke, perspective, figure proportions (section 3)
References:              3 to 6, each annotated with the one property it is for; no living artist named as a style target
Dark mode / variants:    which illustrations need a dark or monochrome version
Stages and dates:        roughs (2–3 concepts) → one revision → final art → one round of corrections
Fee and payment:         per stage; kill fee if cancelled after roughs
Licence:                 media, territory, term, exclusivity, modification rights, credit line
```

Contract points to settle in writing before work starts:

- **Licence or assignment.** In the UK the creator owns copyright in commissioned work unless it is assigned in writing (Copyright, Designs and Patents Act 1988, section 90). In the US a commissioned illustration is a "work made for hire" only if it falls in one of the statutory categories and both parties sign a written agreement saying so (17 U.S.C. §101). Otherwise the client holds a licence. Ask for the rights you need (media, term, territory, modification) and pay for them; a full buy-out costs more and is rarely necessary.
- **Modification.** If your team will extend the set, the licence must allow derivative work, and the illustrator should deliver the system (section 3), not only the pictures.
- **Moral rights.** Credit and integrity rights exist in many countries and are waived only in writing in the UK (reported; check locally). Credit the illustrator where the medium allows.
- **No generated substitutes** without consent: training a model on the commissioned work, or generating "more in this style", needs an explicit clause and fee (section 10).

## 3. The consistency spec

A spec lets ten people draw one set. Write numbers, not adjectives, and ship it with the source files.

```text
ILLUSTRATION SPEC (example values; replace with the brand's)
Canvas:         spots 240 × 180 viewBox; heroes 1440 × 720; 8-unit grid
Stroke:         2 units at spot size, scaled with the drawing; round caps and joins; or no outline
Corners:        radius family 2 / 4 / 8 units, matching the product's shape language (../shape.md)
Palette:        --sn-label, --sn-fill-2, --sn-bg-2 plus ONE accent (--sn-accent) used once per picture
Shading:        flat + one shadow tone at 12% black; light from top left, always
Perspective:    flat front view | isometric 30° | 2:1 pixel dimetric (pick one; never mix)
Figures:        head = 1/6 of height; hands simplified to mitten + thumb; no facial features | dots
Skin tones:     a range of 6 named swatches; hair and clothing from the palette
Detail budget:  spots ≤ 7 objects; heroes ≤ 20; at least 40% empty canvas at spot size
Metaphor list:  approved: …   banned: lightbulb, rocket, target, handshake, puzzle piece
Text:           never drawn in; set live in the layout
```

- **Silhouette test.** Fill every shape black: a pose or object that reads as a solid silhouette reads at any size (animation practice; Preston Blair, *Cartoon Animation*, 1994). Fix the pose, not the detail.
- **Line of action.** One clear curve through a figure's spine makes a pose readable and alive (animation practice). Stiff, symmetrical figures read as clip art.
- **Same light, same perspective, same proportions.** Mixing an isometric object into a flat scene, or a 1:6 figure beside a 1:3 figure, is the fastest way to make a set look sourced from three places.
- **Review the set as a contact sheet** at the smallest shipping size before approving any single piece.

## 4. Product illustration: spot, hero, empty state

| Kind | Size (typical) | Rules |
| --- | --- | --- |
| Spot (empty state, section marker, onboarding step) | 120 to 240 px wide (convention) | One idea, few objects, readable at a glance; the message is in the words beside it, not in the picture |
| Hero | Full width of a section | Carries the page's mood; the one place for richness; reserve the text area |
| Inline explanatory | Column width | Accuracy first: a diagram that happens to be drawn |
| Error and failure | Small, or none | Calm and neutral; never jokey over a person's loss ([../writing.md](../writing.md)) |

- **SVG with tokens.** Fills and strokes use `currentColor` or CSS custom properties, so dark mode and themes follow without a second file:

```html
<svg viewBox="0 0 240 180" role="img" aria-labelledby="empty-t" class="spot">
  <title id="empty-t">An empty inbox tray</title>
  <path d="M40 110h160l-20 40H60z" fill="var(--sn-fill-2)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="180" cy="60" r="10" fill="var(--sn-accent)"/>
</svg>
```

- **Decorative spots get `aria-hidden="true"`** and no title, because the heading and text beside them already say it. Give a title only when the picture adds information.
- **Do not animate spots by default.** If one moves, it moves once, briefly, and not under reduced motion ([../motion.md](../motion.md), section 10).
- **Optimise:** strip editor metadata, merge paths that share a style, keep one `viewBox` convention across the set, and check the file stays small (a spot under about 5 KB, estimate).

## 5. Editorial illustration

An editorial picture argues something about a text; it does not decorate it.

1. **Read the whole piece,** then write its point in one sentence. Draw that point, not the headline's keywords.
2. **Find the metaphor:** list ten concrete images for the idea, discard the first three (the ones every illustrator will draw), sketch two or three.
3. **Image and headline work as a pair:** the headline fixes which meaning of the image is intended (Barthes 1964, "anchorage"). Test the pair together, never the picture alone.
4. **Readable at thumbnail size,** because most people meet it in a feed or a list first ([social.md](social.md)).
5. **Do not caricature real people** in ways that mislead about what they did or said, and do not illustrate victims without consent.

Typical turnaround is days for news and weeks for magazines and books (convention); agree the rough stage even on tight deadlines, because a rejected final costs everyone more.

## 6. Icon families

To choose, match and check a whole set, start with [icon-sets.md](icon-sets.md) and `sn icons`. Construction rules (24-unit grid, keylines, stroke, pixel fitting) are in [../identity.md](../identity.md), section 7; icons in use, sizing to text and accessible names in [../imagery.md](../imagery.md), section 6. What a family needs beyond that:

| Decision | Choose | Why |
| --- | --- | --- |
| Styles | Outline and filled at minimum; duotone only if the brand uses it everywhere | Filled marks the selected state; more styles multiply maintenance |
| Optical sizes | Masters at 16, 20 and 24, redrawn, not scaled; large display sizes thinner relative to size | A 16 px icon needs fewer, heavier parts; Material Symbols ships an optical-size axis for this reason (Google, reported) |
| Weights | One per text weight the icons sit beside | Icon stroke should match the label's weight ([../identity.md](../identity.md), section 7) |
| Shape language | Corners and terminals from the product's shape system | Icons are the product's smallest shapes ([../shape.md](../shape.md), section 1) |
| Naming | By what it depicts (`trash`, `bell`), mapped to meaning in code (`delete → trash`) | One drawing can serve several meanings without renaming files |
| Export | SVG, `viewBox="0 0 24 24"`, `currentColor`, strokes kept live or outlined consistently | Live strokes allow weight changes; outlined strokes survive any renderer |

- **Check the family as a sentence:** set every icon in a row at 16 and 24 px beside text. Any icon that looks heavier, larger or darker than its neighbours is wrong, whatever its geometry says.
- **Fill gaps from the same source.** Mixing two open-source sets is visible at once; draw the missing icon to the spec.
- **Licences:** read the set's licence (MIT, ISC, Apache-2.0, CC BY, OFL for icon fonts) and keep its notice in the product's credits.

## 7. Pictograms

Pictograms carry meaning without words for people who do not share a language. Reuse a tested standard before drawing a new one.

| Standard | What it is | Use |
| --- | --- | --- |
| Tokyo 1964 and Munich 1972 Olympic sets | Tokyo's set (Masaru Katsumi's team) began systematic Olympic pictograms. Otl Aicher's Munich set drew sports and services on a strict grid of horizontal, vertical and 45-degree lines (Smithsonian, reported); counts differ by source (166 on a Cooper Hewitt poster; "nearly 180" elsewhere) | The model of a pictogram *system*: one grid, one angle set, one body construction |
| AIGA/US DOT Symbol Signs | 34 symbols commissioned by the US Department of Transportation in 1974, 16 added in 1979, 50 in all; drawn by Cook and Shanosky Associates; offered free by AIGA (AIGA and secondary sources, reported; AIGA's page refused the fetcher) | Transport and public buildings, especially in North America |
| ISO 7001 | International public information symbols, tested for comprehension (fourth edition 2023; see [environmental.md](environmental.md)) | Any public building; the default for international audiences |
| ISO 7010 | Safety signs (exits, hazards, mandatory actions), separate from ISO 7001 | Safety: regulated, never redesigned for style |

Rules for drawing new ones:

- **One grid and one body.** Head as a circle, limbs as strokes or slabs of one width, joints at fixed angles: every figure in the set built the same way (Aicher's lesson).
- **Show the action or object, not an abstraction:** a cup for café, a figure climbing stairs for stairs.
- **Test comprehension** with people from the actual audience before rollout, and pair the symbol with a word wherever space allows ([environmental.md](environmental.md), section on symbols).
- **Gendered figures** (the trousers and skirt figures on toilets) are a convention people recognise but not everyone is served by; many venues now pair a facility symbol with words (convention). Follow local building rules.
- **Never restyle a safety sign.** Colour, shape and symbol in ISO 7010 carry legal and life-safety meaning.

## 8. Infographics as illustration

An infographic is a chart that has been drawn; the data rules in [../dataviz.md](../dataviz.md) apply first.

- **Isotype rule:** one symbol stands for a fixed quantity, and more is shown by repeating symbols, never by enlarging one (Otto Neurath and Gerd Arntz, Vienna, 1920s and 1930s). Scaled pictograms exaggerate differences because area grows with the square of height.
- **Pictograms help recall:** visualisations with recognisable objects and pictograms were more memorable in a large online study (Borkin et al. 2013, *IEEE TVCG*). Grade **B**: one large study, memorability not comprehension. Use pictures to make the point stick, never at the cost of accuracy.
- **Decoration may not touch the data.** A drawn object can frame a chart; it must not stand in for an axis, distort a bar or hide a baseline.
- **Every number sourced,** in small type on the graphic itself, because infographics travel without their article.
- **Provide the data as text** (a table or a caption with the finding), because the graphic is an image to a screen reader ([../imagery.md](../imagery.md), section 15).

## 9. Generated images: consistency, disclosure, copyright

**Consistency recipe** (practice; tools differ):

```text
GENERATION STYLE SHEET
Model and version:   … (pin it; a model update changes the look)
Style reference:     our own approved illustrations or photographs only
Written style:       palette (hex), medium, line, lighting direction, grain, camera or lens if photographic
Fixed parameters:    aspect ratio, seed where supported, style strength
Negative list:       text, logos, extra fingers, glossy plastic skin, lens flare, the banned metaphors (section 3)
Never in a prompt:   a living artist's name; a trademark; a real person's name or likeness without consent
Process:             generate in batches → select against the spec → correct by hand → vector or retouch to the system
Records:             prompt, settings, model, date, source references and terms, kept with the file
```

- **Prompt with the brand's own words and references,** not with other people's names. Several tools accept a reference image for style (reported); feed them your own approved work.
- **Finish by hand:** fix hands, text, symmetry and shadows; redraw in vector when the result must join an illustration system.
- **Keep Content Credentials (C2PA) intact** on export where the tool writes them, and still disclose in the open, because many platforms strip metadata ([../imagery.md](../imagery.md), section 8).

**Disclosure and labelling duties, as of December 2026** (not legal advice):

| Where | Duty | Source |
| --- | --- | --- |
| EU, providers of generative systems | Mark outputs in a machine-readable, detectable way | AI Act, Article 50(2), applying from 2 August 2026; systems already on the market before that date had until 2 December 2026 under the Digital Omnibus amendment agreed in May 2026 (law-firm summaries; check the Official Journal text) |
| EU, anyone publishing (deployers) | Disclose deep fakes: generated or manipulated image, audio or video resembling real people, objects, places or events. Evidently artistic, satirical or fictional work needs only a disclosure that does not spoil the work | AI Act, Article 50(4) |
| EU, practice | The voluntary Code of Practice on Transparency of AI-Generated Content (final text published 10 June 2026) gives marking rules for providers, label design and placement guidance for deployers, and three ready-to-use EU icons | European Commission |
| YouTube | Disclose realistic altered or synthetic content (real people saying or doing what they did not, altered real events, realistic scenes that did not happen); clearly unrealistic or minor aesthetic edits need none; YouTube may label automatically, including from C2PA data | YouTube Help 14328491 |
| Meta (Facebook, Instagram, Threads) | Use the disclosure tool for photorealistic video or realistic audio that was digitally created or altered; images are not required to be self-disclosed but may be labelled "AI info" automatically | Meta Help Center (reported via search) |
| TikTok | Label AI-generated content containing realistic images, audio or video | TikTok Support, "About AI-generated content" (reported via search) |
| Advertising | Existing rules on misleading advertising apply to generated images as to any other | [advertising-email.md](advertising-email.md), section 5 |

**Copyright status, as stated by official bodies** (US, as of December 2026):

- **Human authorship is required.** The US Copyright Office registers only human-authored material; applicants must disclose more-than-minimal AI-generated content and claim only the human part (Copyright Office registration guidance, March 2023). The D.C. Circuit upheld the human-authorship requirement in *Thaler v. Perlmutter* (March 2025), and the Supreme Court declined to hear the appeal on 2 March 2026.
- **Prompts alone are not enough.** The Office's report *Copyright and Artificial Intelligence, Part 2: Copyrightability* (29 January 2025) concludes that, with current technology, prompts do not give enough control to make the prompter the author, even when refined over many iterations. Human selection and arrangement of generated material, human modification of it, and human work fed in as input can be protected.
- **Consequence for a brand:** a purely generated illustration may be unprotectable in the US, so a competitor could copy it. Keep signature brand assets human-made, or substantially human-modified with records of what was changed. Other countries differ (the UK has a separate provision for computer-generated works, CDPA 1988 section 9(3), reported as untested for generative tools); ask counsel where it matters.

## 10. Rights, licensing and style imitation

- **Licensed illustration and icon sets:** record source, licence and notice for every file, as for photographs ([photography.md](photography.md), section 10).
- **Stock vector "free for commercial use"** still forbids reselling the art itself and using it in a logo on most sites (convention; read the clause). A logo must be original and ownable ([../identity.md](../identity.md)).
- **Style is not copyrightable in itself, but imitation still harms.** This library refuses to imitate the recognisable style of a living artist, by prompt, by reference image, by training or by brief, without that artist's permission and pay. Their style is their livelihood, and a look-alike also misleads buyers about who made the work. Influence is fine: learn from many sources, combine them, and arrive at your own hand.
- **Commission the artist instead,** or license their work, or brief toward properties (palette, line, texture, composition) that no single living artist owns.
- **Fan art, characters and trademarks** in commercial work need the owner's licence.

**Sources.** McCloud, *Understanding Comics* (1993) · Blair, *Cartoon Animation* (1994) · Barthes, "Rhetoric of the image" (1964) · Borkin et al. 2013, *IEEE TVCG* 19 · Neurath, *International Picture Language* (1936) · AIGA, Symbol Signs (via secondary sources) · Smithsonian Magazine and Cooper Hewitt on the Munich 1972 pictograms · ISO 7001:2023 and ISO 7010 · CDPA 1988 sections 9(3) and 90 · 17 U.S.C. §101 · US Copyright Office, registration guidance (2023) and *Copyright and AI, Part 2* (2025, news release and law-firm summaries) · *Thaler v. Perlmutter*, D.C. Cir. 2025; Supreme Court docket 25-449 · EU AI Act Article 50, Commission pages on the Code of Practice and law-firm summaries of the Digital Omnibus (read December 2026) · YouTube Help 14328491 · Meta and TikTok help pages (search summaries).

## 11. Checks

- [ ] The style was chosen from the table in section 1 for the job, and it differs from the three nearest competitors.
- [ ] A written brief exists with sizes, formats, stages, fee and a licence covering the media, term and modification needed.
- [ ] A consistency spec with numbers (canvas, stroke, corners, palette tokens, perspective, proportions, detail budget) ships with the source files.
- [ ] Every piece passes the silhouette test, and the set reviewed at its smallest size reads as one hand.
- [ ] Product SVGs use `currentColor` or tokens, have one `viewBox` convention, follow dark mode, and decorative ones are `aria-hidden`.
- [ ] Icons in a row at 16 and 24 px look equal in weight and size; small sizes are redrawn, not scaled.
- [ ] Pictograms come from ISO 7001, ISO 7010 or AIGA/DOT where one exists; new ones follow one grid and were tested with the audience.
- [ ] Infographics repeat symbols rather than scale them, carry their sources, and give the data as text.
- [ ] Generated images were made from the brand's own references, with no living artist, trademark or real person named; prompt, model and settings are recorded.
- [ ] Generated or manipulated realistic images are disclosed per Article 50 (EU) and the platform's rules; C2PA credentials are kept.
- [ ] Signature brand assets are human-made or substantially human-modified, with records of the human contribution.
- [ ] No piece imitates a living artist's recognisable style without their permission and payment.
