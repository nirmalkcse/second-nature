# What ships

*Every tool and file in the skill, what it is for, and enough of each function to call it without opening the source.*

Paths are relative to the skill folder. Open an asset only to copy from it.

## Contents

1. Files and scripts
2. Calling the JavaScript
3. Token names
4. Checks

## 1. Files and scripts

| File | Use it for |
| --- | --- |
| `scripts/start.mjs` · `scripts/pack.mjs` | Begin here: say the job in plain words and get the kind of work, its size and one card · every card, by name. |
| `scripts/next.mjs` · `scripts/offer.mjs` | After every change: uses the page, measures it, looks at it, says the one thing to do now, and keeps every version so that the best can come back. It also keeps what each version offered to press, and warns when a later one hides or removes it; and it names, as small things left, words that say nothing and words said twice (`scripts/words.mjs`). Under the one thing to do now it hands over what the library holds for that fault: a command that opens the one section that mends it, and what there is to copy (`assets/faults.json`; "How" where a second reader found the section exact, "Near it" where it only helps). |
| `scripts/try.mjs` | Every control pressed, every state found and photographed, widths 320 to 1920, large text, longer words, the keyboard. Every form filled in and sent to a server that takes it, refuses it, is gone, hangs or is slow; then away and Back. |
| `assets/fill.js` · `assets/trades.json` | A draft that asks its owner for what only they know, and becomes the finished page · what people want from 52 trades, their usual look, and where something true hides. |
| `scripts/map.mjs` · `assets/map.json` | The layer over the cards: everything the library holds for one need, best first. `sn map colour`, `sn map "a pricing page that people trust"`, `sn map --where <file>`, `sn map --unused`, `sn map list`. What to run, read and take, the laws that apply with their grade, whom to ask. For people the same is in `docs/MAP.md`. `sn map --open <guide>` lists a guide's sections with their lengths; `sn map --open <guide> <number or words of a heading>` prints that section and nothing else. |
| `scripts/real.mjs` · `assets/materials.json` · `assets/objects.json` | A thing that has to look as if it were there. `object "mug"`: true size, mass, tipping angle, materials in numbers, edge radius, wear, lamp set-up, lens, and a scene for `trace.js`. `material brass --as gltf`. `check model.glb --is mug`, `check render.png`: what cannot be. 66 materials, 42 things. Guide: `references/real.md`. |
| `scripts/swatches.mjs` | A palette as the file a drawing tool opens: `.ase` (Illustrator, Photoshop, InDesign, Affinity), `.swatches` (Procreate, thirty colours), `.xml` (CorelDRAW), `.gpl` (GIMP, Inkscape, Krita). `sn swatches --palette slow-harbour --for all --out handover/`. Each file is read back by the script; none was opened in its application (not confirmed). |
| `scripts/job.mjs` | The record of one job, step by step, kept in the project: eight steps with their gates (the spine of [workflows.md](workflows.md)), what each decided and why, who agreed, files as proof. `sn job` says where it stands; `sn job back <step>` opens a step again and marks the later ones to be looked at again; nothing is ever taken out. `sn start` says where a job with a record stands. It also keeps every decision with its reason, what was dropped for it and what the reason rests on: a measurement that can be run again, a file, a card or guide, the words of the person who asked, the usual taken as given, or a word alone, which it then says. `sn start` writes its own when a job begins and `sn next` every version it measures; `sn job decide` adds the maker's; `sn job why` is the account to read and `sn job verify` goes through it and says which reasons still hold. |
| `scripts/words.mjs` | The words of a finished page, weighed as a visitor gets them: how many, what runs over the lengths of [writing.md](writing.md) section 11, what is said twice, what says nothing, where too many choices stand in one row. `sn words page.html`. It names what to cut and never rewrites. |
| `scripts/understand.mjs` · `assets/words.json` | Inside `sn start`: reads a vague or misspelt request. Slips of spelling, feelings wanted and not wanted and how strongly, who it is for, what is pointed at, parts by their everyday names, what must stay. Then offers the names of its 73 entries, so that you say what is meant beyond the words: `--meant calm,older,-pop`. `--names` lists them. Each entry: what is usually meant, what to try first, what it is mistaken for, how far its source was read. |
| `assets/known.txt` | The real words that are never taken for a slip of spelling. `tools/build-known.mjs` writes it from the library's own writing. |
| `scripts/eye.mjs` | Steps back from any design (page, picture, SVG, PDF page): what is seen first, what is wrong, one repair to make now. `--kind poster`, `--dark`, `--out shows.png`. |
| `scripts/repair.mjs` · `assets/repairs.json` | Moves that make weak work better, one at a time and in order: `next look.json`, `for "nothing stands out"`. |
| `scripts/judge.mjs` | A place on a scale of 0 to 100 with its width, from blind pairs by somebody who did not make it: `prepare`, then `score`. What each level looks like for a kind of work: `pack poster --levels`. |
| `scripts/run.mjs` | Many designs, cheapest check first, side by side, nothing measured twice. |
| `scripts/states.mjs` · `assets/machine.js` · `assets/flows/` | A flow as one JSON file: `check` proves it before it is drawn (stuck, no answer to failure, waits without end), `paths` walks it, `sheet` lists the pictures to draw; `machine.js` then runs the same file on the page. Eight flows to start from. |
| `scripts/chains.mjs` | A large application in parts with contracts, owners and checks: `check` says whether to split at all, `next` what can start or is out of date, `brief` what one worker needs. |
| `scripts/measure.mjs` · `scripts/rights.mjs` | Did it work, of how many people, how sure · whose each font, picture and film is. |
| `scripts/brand.mjs` | One `brand.json` in; themes for web, Office and code, a kit and a guide out; `scan` finds the old look in pages and code. |
| `scripts/pdf.mjs` · `scripts/mail.mjs` | Print, check and mend PDFs · what goes wrong with an e-mail in real inboxes. |
| `scripts/sign.mjs` · `scripts/host.mjs` | Signs and banners at their real size and distance · panels and windows inside 17 other programs. |
| `scripts/icons.mjs` · `scripts/game.mjs` | Icons that belong to the typeface and to each other, and every file for an app · nine-slice panels, a screen at its distance, store pictures. |
| `scripts/frame.mjs` · `scripts/light.mjs` · `scripts/pattern.mjs` | Margins, a grid and three arrangements for any size, or laid over a finished piece · one lamp: shadows that agree, gradients that do not band · repeats woven, block printed, stitched, marbled or made from a mark, and a check for any tile. |
| `scripts/snippet.mjs` · `assets/snippets/` | 31 hard parts of pages and apps with every state worked out: `find "one-time code"`, then `show`. |
| `scripts/scripts.mjs` · `assets/writing-systems.json` | What 15 writing systems need from a page, and a check of what the page does to them. |
| `scripts/concept.mjs` | Questions, the typical version, three concepts that share nothing, recast components, and a board to choose from. |
| `scripts/widen.mjs` | Five unlikely ideas instead of the likeliest one: prints the wording, throws out the worn, draws. |
| `scripts/gate.mjs` | Decides what may be shown: measured floor, sameness, then a blind judging folder. |
| `scripts/distinct.mjs` · `scripts/proof.mjs` | How typical a drawn page is, and why · a before and after report with screenshots. |
| `scripts/lock.mjs` · `scripts/learn.mjs` | Decisions into `DESIGN.md`, and drift from them · what a person chose and corrected, as lessons for next time. |
| `scripts/palettes.mjs` · `assets/palettes.js` | 240 checked palettes in 24 feelings, recipes by use case, repairs for any palette or link, series, gradients, chart colours. `templates/color/browse.html` shows them all. |
| `scripts/type.mjs` | 153 open faces by voice and 44 ready pairings, with their CSS; `check` finds tired choices and fonts loaded wrongly (for punctuation and setting faults use `typecheck.mjs`). `templates/type/browse.html` shows them. |
| `scripts/typecheck.mjs` · `scripts/page.mjs` | Wrong quotes, dashes and stretched type in files · margins, block and line length for any page format. |
| `assets/prose.css` | Long reading set properly: rhythm, notes, drop caps, figures, print. |
| `assets/transitions.js` · `transitions.css` | Changes of state worth watching: theme wipe, split-flap, text decode, folding panel, shared expand, drawn line, toast stack. |
| `assets/craft.js` · `craft.css` | Things to handle: ruler input, depth carousel, plush surface, halftone, weight field, gliding highlight, lift and drag. `demo/craft.html` shows both. |
| `assets/tokens.css` | Design tokens: space, radius, type, semantic colour (light, dark, high contrast), depth, materials, motion. Adapt names to the project's system; keep the structure. |
| `assets/base.css` | The web floor as working CSS, plus reference primitives to copy: button, switch, segmented control, grouped list, field, skeleton. |
| `assets/kit.css` | About forty components on the same tokens, every state included: checkbox, radio, select, slider, input group, card, tabs, accordion, dialog and sheet, popover and menu, tooltip, toast, alert, progress, breadcrumbs, pagination, table, stepper, navigation bars. `demo/kit.html` shows them all. |
| `assets/micro.css` · `assets/micro.js` | Twenty-eight small state changes on ordinary controls (press, like, drawn tick, copy, busy to done, error shake, rolling number, list enter and exit, toast, save indicator), and the behaviour CSS cannot do. |
| `assets/physics.js` | Zero-dependency ES module: exact spring solver, `animate()` (interruptible, velocity-preserving), `draggable()` (the whole two-phase gesture), rubber-banding, momentum projection, velocity tracking, intent projection, adaptive thresholds, display filtering, organic jiggle, spring → CSS `linear()`. |
| `assets/tactile.js` | Controls people enjoy operating: a press that sinks, a rotary dial with detents, a scrubbable number, hold-to-confirm, a magnetic target, a tilting surface, a key-sequence easter egg. Keyboard and reduced motion handled. |
| `assets/fidget.js` | Things to fiddle with, each a correct control: a spinner with momentum, a slider with felt steps, an elastic pull, a grid of bubbles, swipe-to-act rows, a reorderable list. |
| `assets/color.js` | Colour as arithmetic: OKLCH conversion and gamut fitting, WCAG and APCA contrast, twelve-step scales, a whole checked palette from one colour, harmony. |
| `assets/squircle.js` | Continuous-corner and superellipse SVG paths, concentric radius, a resize-aware clip helper. |
| `assets/shapes.js` | Geometry generators returning path data and points: superformula, rounded polygon, star, seeded blob, phyllotaxis, hex and triangle grids, lattice, Truchet tiles, wave, spiral, morph between shapes. |
| `assets/directions.json` | Sixteen fully specified aesthetic directions (type, colour seed, shape, space, motion, signature ideas, their own clichés). Read through `scripts/direction.mjs`. |
| `assets/feedback.js` | One feedback vocabulary (selection / impact / notification) across vibration, synthesised sound and gamepad rumble. |
| `assets/SecondNature.swift` | The same vocabulary for SwiftUI: springs, press styles, haptics, rubber band, projection, concentric shapes. |
| `scripts/spring.mjs` | `node scripts/spring.mjs --duration 0.4 --bounce 0.2` prints one spring in every platform's dialect (CSS, Motion, SwiftUI, UIKit, Reanimated, Compose, Flutter). |
| `scripts/palette.mjs` | `node scripts/palette.mjs "#D11F41"` prints neutral, accent and status scales as `light-dark()` custom properties with their contrast checks. `--check <text> <background>` measures one pair. |
| `scripts/direction.mjs` | `deal` picks three directions that differ in kind; `show <id> --css` prints one as token overrides with its palette. |
| `scripts/tokens.mjs` | `node scripts/tokens.mjs "#D11F41" --format dtcg` exports the palette as design-token JSON (add `--srgb` for Figma), or as `css`, `tailwind`, `swift`, `android`. |
| `scripts/effort.mjs` | `node scripts/effort.mjs --compare "M P B M P B" "M K"` times two flows with the Keystroke-Level Model; `--fitts`, `--hick`, `--steer` for single targets, menus and tracks. |
| `scripts/mark.mjs` | `grid` draws a construction grid with keylines for a logo, app icon or 24-unit icon; `check logo.svg` tests an SVG against the authoring rules; `kit` prints the icon markup and manifest a site needs. |
| `scripts/logo.mjs` · `assets/logo.js` · `logos.json` | Logos from the first idea to the files. `deal` gives five starting points for a field; `name` studies the letters; `draw` runs a drawing made with `logo.js`; `letters` sets a name from a font file; `test` measures at 16 px, in one colour, against 47 usual shapes and your rivals; `sheet` and `recall` are pages to look at and to test with people; `lockup` and `kit` write the finished set. Guides in `logo/`. |
| `scripts/motion.mjs` · `film.mjs` · `mesh.mjs` | `motion` finds and deals ways to move for a kind of work; `film` runs a page in a browser and reports late frames, movement that never rests and usual habits; `mesh` checks a GLB before it ships. |
| `assets/choreo.js` · `rig.js` · `story.js` | Timing, arcs and follow-through; bones, IK, blend shapes and states; pages told by scrolling. Guides in `motion/`. |
| `assets/form.js` · `stage.js` · `trace.js` | Meshes from code; real-time 3D with physical materials; path-traced stills. |
| `assets/simulate.js` · `lens.js` | Cloth, rope, water, piles and flocks; shader effects and transitions on pictures. |
| `scripts/audit.mjs` | `node scripts/audit.mjs <dir>` scans a codebase for the tells below, and for marks of generic design, and reports `file:line` with the reason and the fix. Run it in step 8 and at the start of any review. |
| `scripts/improve.mjs` | `node scripts/improve.mjs <paths> --diff` finds what makes existing UI feel unfinished in CSS, SCSS, Less, HTML, JSX/TSX, Vue, Svelte, Angular and Tailwind, and fixes what is safe (contrast, focus, reduced motion, transitions, leading, measure, spacing, tokens, zoom). `--write --yes` applies; everything else is a suggestion with its reason. |
| `assets/calendar.js` · `calendar.css` | Dates as ISO strings in every locale: `calendarGrid`, `dateField`, `dateRangePicker` with presets, `timeField`, `timeWheel`, `timeZoneSelect`, plus pure date helpers. Keyboard, screen reader and right-to-left handled. |
| `assets/scroll.js` · `scroll.css` | Scrolling that stays native: `virtualList` (thousands of rows), `snapCarousel`, `collapsingHeader`, `pullToRefresh`, `rememberScroll`, `frameMonitor` (measured refresh rate and long frames). Never hijacks the wheel. |
| `assets/keywords.css` | The most used treatments as words in one attribute: `data-sn="press glass reveal lift squircle"`. |
| `assets/formats.json` · `scripts/format.mjs` | 375 formats (paper, cards, posters, slides, social, ads, email, app stores, video) with size, bleed, safe area, colour and source. `node scripts/format.mjs "instagram story"`; `--svg` writes a canvas with trim, bleed and safe guides; `--css` an `@page` rule. |
| `scripts/figma-audit.mjs` | Audits a Figma file from JSON the person exported: contrast, small text, sprawl of sizes and colours, off-scale gaps, touch targets, unbound fills. |
| `templates/` | Ready-to-fill files: print (business card, letterheads, certificate, invitation, greeting card, poster, flyer, menu, CV, report), an HTML slide deck, social posts, an email, and Markdown kits (briefs, case study, proposal, brand book, handoff). |
| `sn` (npm package `second-nature-design`) | The same tools as one command line (`sn palette`, `sn format`, `sn improve`, `sn new`, `sn render` and more) and as importable functions. `INVENTORY.md` at the repository root lists everything. |

When the project already has a motion library, a token system or a component kit, map these onto it. Copy code in only when there is nothing to map onto.

## 2. Calling the JavaScript

```js
// physics.js
springFromBounce(duration, bounce)                  // → spring. Presets: SPRINGS.micro | swift | smooth | snappy | bouncy | release
animate({ from, to, velocity, spring, onUpdate })   // → { value, velocity, retarget(to), stop() }, interruptible
draggable(el, { axis, bounds, snap, initial, onUpdate, onRelease, onSettle })
                                                    // → { value, animateTo(v, { spring }), set(v), destroy() }, the whole gesture
rubberbandClamp(value, min, max, dimension)         // resistance past an edge
project(velocity)                                   // how far momentum carries; nearest(points, value) picks the stop
projectedProgress(distance, velocity, track)        // commit on intent, for sliders and swipes
new VelocityTracker()                               // .add(value, timeMs), .velocity(timeMs)
springToCSS(spring)                                 // → { easing, durationMs } for a CSS transition
jiggle(el, { size })                                // organic idle motion; displayFilter({ maxChange, intervalMs, monotonic })

// tactile.js — each returns { destroy() }
pressable(el) · dial(el, { min, max, step, value, onChange }) · scrubber(el, { min, max, step, value, onChange })
holdToConfirm(el, { duration, onConfirm })          // paints --hold 0…1 on the element
magnetic(el, { strength, radius }) · tilt(el, { max }) · secret(KONAMI, fn)

// fidget.js — each returns { destroy() } and has a keyboard path
spinnable(el, { detents, onSpin, onRest }) · detentSlider(el, { min, max, step, value, onChange })
elastic(el, { threshold, onRelease }) · popGrid(container) · swipeAction(row, …) · reorderable(list, { onReorder })

// micro.js
asyncButton(el, action) · copyButton(el, getText) · rollNumber(el, value) · toast(message, { action })
autosaveIndicator(el) · tooltipGroup(container) · highlightChange(el)

// shapes.js — points are [x, y]; pointsToPath(points) or smoothPath(points) makes path data
blob(seed, complexity, contrast, radius) · superformula({ m, n1, n2, n3 }) · roundedPolygon(sides, radius, cornerRadius)
phyllotaxis(count, spacing) · hexGrid(cols, rows, size) · latticeHoles(cols, rows, size) · morph(a, b, t) · cssPolygon(points, w, h)

// color.js — colours are '#hex', 'oklch(L C H)' or { l, c, h }
parse(c) · toHex(c) · toCSS(c) · fit(c)             // fit(): reduce chroma until displayable
contrast(text, bg)                                  // WCAG ratio;  apca(text, bg) → Lc
onColor(bg)                                         // black or white label that passes
scale({ hue, chroma })                              // → { light: [12], dark: [12] }
palette({ accent }) → { scales, checks, onAccent }  // paletteToCSS(result) to print it

// squircle.js
continuousCornerPath(width, height, radius)         // SVG path data; concentricRadius(outer, gap, minimum)

// feedback.js
feedback.play('selection' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error')

// calendar.js: dates are 'YYYY-MM-DD', times 'HH:mm'; each widget returns { destroy() } and more
calendarGrid(el, { value, min, max, mode: 'single' | 'range', locale, onChange })
dateField(el, { value, locale, onChange }) · dateRangePicker(el, { presets, onChange })
timeField(el, { value, locale, onChange }) · timeWheel(el, { value, step, onChange }) · timeZoneSelect(select, { value })
monthGrid(year, month, { firstDay }) · weekInfo(locale) · parseDate(text, locale) · formatDate(iso, locale) · addMonths(iso, n)

// scroll.js
virtualList(el, { count, itemSize | estimateSize, render }) · snapCarousel(track, { prev, next, indicators })
collapsingHeader(header, { distance }) · pullToRefresh(el, { onRefresh, button }) · rememberScroll(el, key)
frameMonitor({ onUpdate })                         // { fps, rate, longFrames } for development
```

## 3. Token names

Token names follow one pattern: `--sn-space-*`, `--sn-radius-*`, `--sn-text-*`, `--sn-label` (`-2`, `-3`, `-4`), `--sn-bg` (`-2`, `-3`), `--sn-fill-*`, `--sn-separator`, `--sn-accent`, `--sn-shadow-*`, `--sn-material`, `--sn-dur-*`, `--sn-ease-out`, `--sn-spring-*` with a matching `-duration`, and `--sn-motion` (1, or 0 under reduced motion: multiply distances by it).

## 4. Checks

- [ ] The project's own library, tokens and components were used where they exist
- [ ] Only the files that are used were copied
- [ ] Changed copies keep reduced motion, keyboard and accessible names
