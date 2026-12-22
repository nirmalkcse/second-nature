# Directions

*Sixteen aesthetic directions specified closely enough to build from, a script that deals them, and the rules for using one without it becoming a costume.*

[originality.md](originality.md) says to write a point of view first and lists ten directions in one table. This file turns those into data (`assets/directions.json`), adds six more, and adds a dealer (`scripts/direction.mjs`) because prose alone lets a model converge on the same look every time. [aesthetics.md](aesthetics.md) holds the dials a direction sets, [premium.md](premium.md) the surface recipes, [typography.md](typography.md) and [color.md](color.md) the craft underneath. Not covered here: brand identity from scratch ([identity.md](identity.md)) and layout systems ([layout.md](layout.md)).

## Contents

1. What a direction is
2. Using one: point of view first
3. Dealing beats choosing
4. The tool
5. The sixteen directions
6. Combining two
7. Adapting a direction to an existing brand
8. A direction or a costume
9. What stays conventional under every direction
10. A worked example
11. Checks

## 1. What a direction is

A direction is a **starting commitment**: a bundle of type, colour, shape, space, composition, motion and imagery that already agree with each other, so the first draft is not the average of every page. It is not a skin. A skin changes colours and leaves the structure; a direction changes how the content is organised.

- **Each one has a reason to exist,** a physical thing it imitates (a timetable, a ledger, a keycap). If the product has no reason to resemble that thing, the direction is borrowed.
- **Each one has a kind.** The kinds (systematic, editorial, raw, tactile, expressive, quiet, instrumental, atmospheric) are the axes along which two directions differ most. A deal picks across kinds so the options are far apart, as [originality.md](originality.md), section 3, asks.
- **Each one carries its own cliché.** Every popular direction has a template version. The `cliches` field says what it is, so the audit can name it.
- **The numbers are this library's synthesis (estimate).** Radii, ratios and durations are starting values to be tuned against real content. No study ranks the directions; the evidence in [aesthetics.md](aesthetics.md) only keeps a draft out of the bad end of each range.

## 2. Using one: point of view first

1. **Write the point of view** (originality.md, section 2): what is true only of this product, who arrives and what they are doing, the physical feel, the one thing to remember, the real material available.
2. **Then deal or choose.** A direction answers the point of view. It never replaces it. If none fits, the point of view is the fault, or the product needs something not in the catalogue: say so and write the tokens by hand.
3. **Read the `suits` and `avoidFor` lines** against the audience. A raw or toy direction on a bank's sign-in page fails regardless of how well it is built.
4. **Generate the tokens, then edit them.** `show <id> --css` gives a `:root` block over `assets/tokens.css`. Change values that the real content argues against. A direction taken unedited is a template.
5. **Build the one memorable element** from the `signature` list. Choose one; the others are alternatives, not a checklist.
6. **Run the swap test** (competitor's name on it) and the audit ([review.md](review.md)).

**Taste decisions go to the person.** Colour seed, typeface and which direction to commit to are the owner's call. Present the dealt directions with a sentence each and your pick with its reason; do not decide silently, and do not ask about details a direction already settles.

## 3. Dealing beats choosing

A model asked to "choose a direction" picks the one closest to its training average: the soft, rounded, calm one. Picking three at random from the catalogue breaks that pull, and constraining them to differ in kind keeps the options far apart.

- **Deal three, then discard.** Read them against the point of view. Reject any that fail `avoidFor`. Build the one a design lead would argue for.
- **Re-deal rather than rationalise.** If all three are wrong, deal again with `--avoid` for those ids. Do not bend a wrong direction to fit.
- **Seeds are reproducible.** The default seed is today's date, so a team and its agents agree within a day. Pass `--seed` to record the deal in the design notes, so the choice can be reproduced later.
- **Dealing is for the first commitment only.** It does not replace judgement about the product; it prevents the lazy default. If the person already named a direction, use it.

## 4. The tool

```bash
node skills/second-nature/scripts/direction.mjs list
node skills/second-nature/scripts/direction.mjs show blueprint
node skills/second-nature/scripts/direction.mjs show blueprint --css
node skills/second-nature/scripts/direction.mjs deal --seed 4 --avoid soft-tactile,calm-utility --count 3
```

- `list`: id, kind and one line for each direction. `--json` on any command prints data.
- `show <id>`: every field in readable form. `--css` prints a `:root` block with the token overrides, a palette generated from the seed (through [color.md](color.md)'s checked `palette`), `--sn-accent` set to its solid step, and the font stacks.
- `deal`: `--count` (default 3), `--avoid id,id`, `--seed n`. Directions differ in kind while kinds remain.
- The module exports `load`, `deal`, `toCSS` and `dateSeed`; importing it runs nothing. `tests/direction.test.mjs` checks that every token name exists in `tokens.css`, every seed yields a palette whose required checks pass, and every typeface records a licence and source.
- **Type licences, checked 3 December 2026.** Families marked Google Fonts sit under `ofl/` in the google/fonts repository, whose README says the top-level directory sets the licence of every file in it: SIL Open Font License 1.1, which permits embedding and self-hosting. A second pass opened `METADATA.pb` and `OFL.txt` for six of them (Newsreader, Pixelify Sans, Atkinson Hyperlegible Next, Martian Mono, Brygada 1918, Dela Gothic One): all six say OFL 1.1. Fontshare families carry the ITF Free Font License (the Fontshare API lists `itf_ffl`); the foundry's launch announcement describes the fonts as free for personal and commercial use (reported). The licence text itself could not be read in either pass, so read the file in the download before shipping, and do not redistribute the font files in a public repository.

## 5. The sixteen directions

Each entry: what it is, where it comes from, defining traits, type, colour and motion in one line each, the signature ideas and its own cliché. Every seed colour, stack and token set is in the JSON. History is stated only where a source was read; elsewhere the entry says so.

### Swiss grid (systematic)

- **What.** Strict grid, one grotesque, flush-left ragged-right text, one red signal. Suits tools and institutions; avoid for play.
- **Comes from.** The International Typographic Style, which emerged from the 1930s to the 1950s and is considered the basis of the Swiss style: asymmetric layouts, a grid, grotesque sans faces such as Akzidenz-Grotesk and Helvetica, flush-left text (Wikipedia, International Typographic Style). Josef Müller-Brockmann, an editor of the journal *Neue Grafik*, sought objective, impersonal communication (same source). Helvetica began as Neue Haas Grotesk, released in 1957 and renamed in 1960 (from memory; not re-read).
- **Traits.** 0 radius, no shadow, rules instead of cards, a visible 12-column module.
- **Type · colour · motion.** Switzer 400/700 at ratio 1.5 · red `oklch(0.58 0.22 27)` on a near-white page · snappy, 0.3 s, no bounce.
- **Signature.** A headline hung in the left four columns; a section number set huge in the margin.
- **Becomes a template.** A red dot, Helvetica and a centred number. A decorative grid overlay is a costume: the grid must carry content.

### Broadsheet (editorial)

- **What.** A reading serif, narrow columns, rules and large photography. Suits publications; avoid for tools.
- **Comes from.** Newspaper and magazine layout: no single origin (convention).
- **Traits.** 0 to 2 px radii, hairline column rules, body at 18 px with a 29em measure (about 62 characters), uneven section heights.
- **Type · colour · motion.** Newsreader 400/600 at ratio 1.414 · ink red `oklch(0.45 0.16 28)` · smooth, 0.5 s, still reveals.
- **Signature.** A headline at an unreasonable size with tight tracking; captions and credits as first-class type.
- **Becomes a template.** Cream page, fashionable serif, terracotta accent (originality.md, section 10). Try a white page and let structure do the work.

### Raw brutalist (raw)

- **What.** Visible structure, hard edges, near-default type, no polish. Suits archives and opinionated products; avoid for money or health.
- **Comes from.** "New brutalism" was first used in print by Alison Smithson in 1953 for the Smithsons' unbuilt Soho house, and Reyner Banham's 1955 essay *The New Brutalism* spread it, tying it to *béton brut* ("raw concrete") and *art brut* (Wikipedia, Brutalist architecture). The web style borrows the name and the honesty about material.
- **Traits.** 0 radius, 2 px solid borders, no easing, joined boxes, default-blue links.
- **Type · colour · motion.** Archivo Black over Courier Prime at ratio 1.618 · link blue `oklch(0.48 0.25 264)` · instant.
- **Signature.** Borders as thick as the type is heavy; a giant word cropped by the viewport.
- **Becomes a template.** "Neo-brutalism": pastel blocks, thick outlines and hard shadows on rounded cards. That is the toy direction wearing black. Keep real roughness and legible forms.

### Blueprint (instrumental)

- **What.** Drafting-sheet structure: graticule, leader lines, dimension marks, one signal colour on a deep blue field. Suits developer tools and hardware.
- **Comes from.** Technical drawing and service manuals (convention); no single origin claimed.
- **Traits.** 0 to 2 px radii, 1 px lines at about 30 percent, a title block as footer, a 24 px graticule at very low contrast.
- **Type · colour · motion.** Schibsted Grotesk with Martian Mono for values only · signal blue `oklch(0.64 0.14 235)`, drenched, dark bias · lines draw on, snappy 0.35 s.
- **Signature.** Leader lines to real parts; a revision block filled with real versions.
- **Becomes a template.** A grid texture and a mono "SYS.OK" on a dark page. Annotate only what exists.

### Soft tactile (tactile)

- **What.** Pressable surfaces: concentric large radii, layered tinted shadow, a little spring. Suits consumer apps and things touched often.
- **Comes from.** Physical product feel and touch interfaces; see [materials-depth.md](materials-depth.md) and [geometry.md](geometry.md).
- **Traits.** Radii 18 to 44 px, continuous corners where supported, 48 px targets, no borders.
- **Type · colour · motion.** Gabarito over Onest · coral `oklch(0.66 0.17 45)`, committed · bouncy 0.5 s, bounce 0.25, from the person's press.
- **Signature.** One truly tactile object with a convincing depress and release, paired with haptics.
- **Becomes a template.** Pastel gradient blobs and the same hover lift on every card. Make one thing tactile; leave the rest flat.

### Retro computing (expressive)

- **What.** Limited palette, bitmap-style display type, bevels, dithering, character-cell layout. Suits games and playful utilities.
- **Comes from.** Terminal and early-GUI machines (convention).
- **Traits.** 0 radius, hard-offset shadow, 120 ms or stepped transitions, windows with title bars.
- **Type · colour · motion.** Pixelify Sans over Sometype Mono at 16 px or more · phosphor green `oklch(0.78 0.19 145)`, dark · stepped.
- **Signature.** Four to six colours with no exceptions; dithering as the only shading.
- **Becomes a template.** Green on black with scanlines. Pick one real machine and respect its limits.

### Luxury minimal (quiet)

- **What.** Vast space, small precise type, near-monochrome, slow motion. Suits fashion, hospitality, scarce goods.
- **Comes from.** Mid-century minimalism and corporate modernism, which consumers learned to read as upscale (Pracejus et al. 2006, grade B; see [aesthetics.md](aesthetics.md), section 11).
- **Traits.** Very low density, hairlines or nothing, tracked small capitals, one object per screen.
- **Type · colour · motion.** Bodoni Moda at display size only, Hanken Grotesk at 14 to 15 px · bronze `oklch(0.5 0.06 70)` · smooth 0.9 s, damped.
- **Signature.** Two type sizes with a 10 times ratio; slow dissolves between full-bleed images.
- **Becomes a template.** Thin serif, wide tracking, black and gold on an ordinary product. The space has to be earned by one excellent image.

### Toy box (expressive)

- **What.** Saturated primaries, chunky forms, thick outlines, bounce. Suits children and education; avoid for anything stressful.
- **Comes from.** Building bricks and painted wooden toys; the postmodern Memphis Group (founded by Ettore Sottsass, active 1980 to 1987, Wikipedia) is a related lineage for its colour and pattern, though not a source for this set of values.
- **Traits.** 18 to 44 px radii, 3 px deep-colour outlines, hard offset shadows, 56 px targets.
- **Type · colour · motion.** Lilita One over Atkinson Hyperlegible Next · red `oklch(0.62 0.23 30)` · bouncy 0.55 s, bounce 0.4.
- **Signature.** A block-like control that lifts, drops and clicks; four primaries in strict rotation.
- **Becomes a template.** Rainbow gradients, mascots and confetti on every action. Drop the bounce on errors.

### Organic field notes (atmospheric)

- **What.** Earth tones sampled from the subject, irregular edges, paper grain, visible hand. Suits food, craft and outdoor products with a real place.
- **Comes from.** Natural-history field notebooks and seed packets (convention).
- **Traits.** 12 to 30 px radii, soft tinted shadow, specimen labels beside real images.
- **Type · colour · motion.** Brygada 1918 over Alegreya Sans · moss `oklch(0.5 0.1 135)` · smooth 0.6 s.
- **Signature.** Colours sampled from the real harvest; grain applied once, at 3 to 5 percent.
- **Becomes a template.** Cream, terracotta and sage with a serif. Sample from the product instead.

### Industrial control (instrumental)

- **What.** Dense data, condensed type, label colours and hardware-style switches. Suits control rooms and logistics.
- **Comes from.** Instrument panels and mixing desks (convention).
- **Traits.** 2 to 10 px radii, inset shadows, 4 px grid, a 15 px body, tracked caption caps.
- **Type · colour · motion.** Barlow Condensed, Public Sans, Chivo Mono for readouts · amber `oklch(0.76 0.16 75)`, dark · 0.2 s, exact.
- **Signature.** Readouts with small-caps units; toggles that say "on" and "off" in words; a documented three-status code.
- **Becomes a template.** Neon on black with glowing bars. Use colour only for state and keep the quiet state quiet.

### Archival ephemera (editorial)

- **What.** The look of small printed jobs: tickets, ledgers, stamps, two overprinted inks. Suits museums, archives, heritage brands.
- **Comes from.** Commercial printed paper (convention).
- **Traits.** 0 radius, double rules, dotted leaders, ledger tables instead of cards.
- **Type · colour · motion.** Old Standard TT, Vollkorn, Courier Prime for stamped data · teal ink `oklch(0.5 0.1 190)` · stamps land and stay.
- **Signature.** A second ink overprinted with `mix-blend-mode: multiply`; serial numbers and shelf marks as the only decoration.
- **Becomes a template.** Sepia filters and torn edges on everything. Use real marks once, with a source document.

### Kinetic type (expressive)

- **What.** Letters are the image: oversized variable type responding to scroll and pointer. Suits events, studios and campaigns.
- **Comes from.** Poster and title-sequence typography (convention).
- **Traits.** 0 or full radius, no shadow, 16 rem hero type, leading 0.9, tracking −0.05 em.
- **Type · colour · motion.** Anybody (variable width and weight) over Hanken Grotesk · chartreuse `oklch(0.88 0.2 115)`, dark · smooth 0.6 s, driven by input.
- **Signature.** A font axis driven by the person's scroll; a headline whose letters are the navigation.
- **Becomes a template.** Infinite marquees, cursor blobs, scroll-jacking. Motion maps to input and stops under reduced motion.

### Cinematic dark (atmospheric)

- **What.** A dark, image-led stage: wide-tracked capitals, one warm light, slow cuts. Suits film, photography, audio.
- **Comes from.** Cinema title cards and darkroom practice (convention).
- **Traits.** 0 to 6 px radii, deep vignette shadows, full-bleed frames, 0.12 em caption tracking.
- **Type · colour · motion.** Cormorant in light capitals over Hanken Grotesk · tungsten `oklch(0.78 0.12 75)` · 0.9 s dissolves.
- **Signature.** One warm highlight only on the focused item; text arriving like credits.
- **Becomes a template.** Near-black plus a neon glow and colour blobs. Use real graded images and warm desaturated light.

### Scientific plate (systematic)

- **What.** A good paper or atlas: figures lead, direct annotation, sidenotes. Suits research tools and data journalism.
- **Comes from.** Scientific publishing; Isotype, developed in Vienna from 1925 to 1934 under Otto Neurath with Gerd Arntz as artist, is the pictorial-statistics ancestor (Wikipedia, Isotype). Chart craft is in [dataviz.md](dataviz.md).
- **Traits.** 0 to 4 px radii, axis lines, a wide figure column and a narrow notes column, tabular figures.
- **Type · colour · motion.** Source Serif 4, Source Sans 3, Overpass Mono · deep teal `oklch(0.46 0.1 230)` · values interpolate, nothing else moves.
- **Signature.** The finding written on the chart; a caption that states the result in one sentence.
- **Becomes a template.** A research look with no research. Every figure needs source, units and date.

### Zine cut-up (raw)

- **What.** Photocopied, pasted, over-inked: halftones, typewriter text, glued layout. Suits music, art, independent publishing.
- **Comes from.** Photocopy and risograph culture (convention).
- **Traits.** 0 radius, flat offset shadow, pieces rotated at most 3 degrees, text level.
- **Type · colour · motion.** Dela Gothic One over Courier Prime · magenta `oklch(0.6 0.24 355)`, drenched · pieces slap into place.
- **Signature.** Two spot inks overprinting; collage that breaks the grid in the visuals while the DOM stays orderly.
- **Becomes a template.** Grunge filters and a ransom-note font. Make pieces from real material, with every text block at 4.5:1.

### Calm utility (quiet)

- **What.** A tool that gets out of the way: one typeface, low-contrast surfaces, one muted accent. Suits daily and long-use products.
- **Comes from.** Calm technology (Weiser & Brown 1995, grade C; see [aesthetics.md](aesthetics.md), section 10).
- **Traits.** 8 to 18 px radii, 1 px separators, lists before cards, one primary action per view.
- **Type · colour · motion.** Instrument Sans with DM Mono · muted teal `oklch(0.52 0.09 205)` · swift 0.25 s, only on change.
- **Signature.** A complete-feeling empty state; light and dark tuned separately, not inverted.
- **Becomes a template.** Grey everywhere with a blue button. Choose and defend one distinctive detail.

## 6. Combining two

Originality.md allows at most two, one clearly dominant. Method:

1. **Name the dominant one** and keep its type, colour posture, shape and composition entirely.
2. **Borrow one attribute from the second:** its signature idea, or its motion, or its imagery treatment. Not its type and its colour together, which is a second direction.
3. **Check the seams** against the dials in [aesthetics.md](aesthetics.md): the result's complexity should not exceed the dominant's by more than one.
4. **Pairs that work** (estimate, untested at scale): scientific plate with a calm-utility body; industrial control with one blueprint annotation; broadsheet with a raw photographic crop; luxury minimal with a slow kinetic title. **Pairs that clash:** two directions that disagree on radius and weight, such as toy box with luxury minimal.

## 7. Adapting a direction to an existing brand

- **The brand wins on identity,** the direction on structure. Keep the brand's logo, accent and typeface; take the direction's shape, space, composition and motion.
- **Replace the seed** with the brand colour in `palette({ accent })` and rerun the checks. A brand colour that fails a required check needs an `advice` workaround (a border from step 7 or 8, a dark surface), not a looser floor.
- **Swap the faces** only if the brand's typeface lacks the weights the direction needs. If the brand face is one of the overused defaults, say so, but it is the owner's call.
- **Drop any direction whose `avoidFor` names the brand's audience,** even when the brand likes it.
- **Record what you changed** in a comment above the `:root` block, so the next person sees which values are the direction's and which are the brand's.

## 8. A direction or a costume

| Costume | Direction |
| --- | --- |
| Changes colours and fonts only | Changes how the content is organised |
| Stops at the hero | Runs through forms, empty states, the 404 and the footer |
| Every element carries the effect | One element carries it, and the rest are quieter |
| Applies the signature idea as decoration | The signature idea is how the product works |
| Would fit any competitor | Fails the swap test |
| Details are filters (grain, glow, blur) | Details are real marks of a process or material |
| Same hover and reveal everywhere | Motion has one character, tied to what is happening |

If three rows or more read as the left column, discard the direction and start from the point of view again.

## 9. What stays conventional under every direction

Directions change feel, not the map ([originality.md](originality.md), section 5). Under all sixteen:

- **Navigation** keeps its place, labels and behaviour; see [components/navigation.md](components/navigation.md). Even kinetic type and raw brutalist pages put the logo, search and account where people expect them.
- **Forms, fields and errors** behave the standard way; see [components/forms.md](components/forms.md). A zine page does not get a scrambled form.
- **Affordances:** buttons look pressable and links look like links. A direction may restyle them, never hide them.
- **Anything in a checkout or a destructive flow** drops the expressive layer.
- **The accessibility floor in SKILL.md** does not move: text contrast, 24 px minimum targets (WCAG 2.2, SC 2.5.8), visible focus, and reduced motion. The raw, retro, kinetic and cinematic directions are the ones most likely to break it. Retro bitmap type under 16 px, zine text over halftone, cinematic text over images and kinetic motion without a stopped state all need explicit checks.
- **Reduced motion:** every direction's motion has a still equivalent, and `tokens.css` already shortens springs for it.

## 10. A worked example

Product: a neighbourhood tool library where residents borrow drills and ladders. Point of view, written first: the true thing is a shelf of real objects with serial numbers and a borrowing record; the person arrives to find out whether the tool is free this weekend; it should feel like a library desk; the memorable thing is the due-back stamp. Command run:

```bash
node skills/second-nature/scripts/direction.mjs deal --seed 4
```

Output (real): industrial-control (instrumental), archival-ephemera (editorial), scientific-plate (systematic).

| Direction | Where it lands | Verdict |
| --- | --- | --- |
| **Industrial control** | Availability as a status grid with amber for "out"; condensed labels, mono readouts. Fast and dense. | Fits staff, not borrowers: `avoidFor` names casual visitors. Use for the volunteer back office only. |
| **Archival ephemera** | Each tool is a ledger line with a serial number, a dotted leader and a teal due-back stamp; a second ink overprints the date. | Fits the desk-and-stamp point of view and the real serial numbers. Chosen. |
| **Scientific plate** | Usage as a labelled chart, "drills borrowed per month", with the finding written on it. | Good for the annual report page, not the front door. |

Chosen: archival ephemera, with one borrowed attribute from scientific plate (direct annotation on the usage chart). `show archival-ephemera --css` supplies the starting tokens; the edits: the seed becomes the library's own green, the shadow stays off, and the stamp is real data (return date), not decoration. The back office takes industrial control, a separate surface under its own point of view. Forms and navigation stay conventional throughout.

## 11. Checks

- [ ] A point of view is written in physical terms before any direction is chosen
- [ ] Three directions differing in kind were dealt (or the person named one), and the other two were rejected with a reason
- [ ] The chosen direction's `avoidFor` does not describe the audience
- [ ] The token block was generated with `show <id> --css`, then edited against the real content
- [ ] The accent passes the required palette checks (text, label on solid, accent text) in light and dark
- [ ] Typefaces come from the direction's list or are justified; none is a platform's proprietary face, and licences were read
- [ ] The signature idea is one element that does real work, not a decoration
- [ ] The direction's own cliché was named and avoided in the draft
- [ ] The design passes the swap test and fails the costume table
- [ ] Navigation, forms, affordances and checkout behave conventionally
- [ ] Contrast, target size, focus and reduced motion meet the SKILL.md floor under this direction
- [ ] Any combination has one dominant direction and borrows a single attribute
