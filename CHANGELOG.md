<img src="docs/gallery/bands/changelog.webp" width="100%" alt="">

# Changelog

All notable changes to Second Nature are recorded here. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html) from 3.0.0 onwards.

## Versioning and support

**What the version number covers.** From 3.0.0, a breaking change to any of these needs a new major version:

- The `sn` command line: command names and aliases, option names, exit codes (0 ok, 1 findings, 2 usage, 3 environment, 4 internal), and the `--json` envelope (`schemaVersion`, `command`, `ok`, `exitCode`, `data` or `error`). A change to the envelope's shape raises `schemaVersion`.
- The JavaScript API: the names exported from the package main and from each subpath in `package.json` `exports`, and their argument and return shapes as declared in `types/`.
- The CSS contract: `--sn-*` custom property names, the `sn-` class names, the `data-sn` keywords and the `@layer` names.
- The names of presets and directions.

Not covered: the wording of human-readable output, the exact colours and numbers a palette or spring produces (they improve as the research does), the reference library's text, and anything under `skills/second-nature-workspace/`, `benchmark/`, `demo/` or `tests/`. Pre-releases (`-alpha`, `-beta`, `-rc`) may change anything between builds.

**What is supported.** Fixes land on the latest minor release of the current major version. Security fixes also go to the previous major for six months after a new major is published (estimate, to be confirmed by the owner). Node.js: the versions in active or maintenance long-term support, tested in CI on 20, 22 and 24, on Linux, macOS and Windows.

## [Unreleased]

### Added

- **It looks at the work** (`sn look`): opens a page, a picture, an SVG or a PDF, steps back from it (small, grey, half-closed eyes) and says what is seen first, what is wrong and the one repair to make now. It reads the order you declared with `data-stop`. Of 208 faults planted in 26 finished designs it caught 190, and it stopped none of them as they were made, though its quieter notes spoke on more than half. It finds faults; it does not know beauty.
- **It repairs** (`sn fix`): 18 moves in a fixed order, one at a time, and the point at which to stop repairing and start again.
- **It judges** (`sn judge`): blind pairs in both orders beside pictures of a known level, a place from 0 to 100 with its width, and a plain "cannot tell".
- **Cards** (`sn pack`, `sn start`): one card of about 600 tokens for each of 44 parts of design and kinds of work, chosen from the request as it was written. A project can replace any of them.
- **A standard** (`docs/STANDARD.md`): nine requirements a finished piece can meet or fail, and three marks. It can be used without these tools.
- **Brands and rebrands** (`sn brand`, `references/rebrand.md`): one `brand.json`; themes for the web, Office, print and code, a kit and a guide built from it; a scan for the old look; the order of moving out, with dates and owners.
- **Kinds of work with rules of their own**: signs and flex banners (`sn sign`), panels and windows inside 17 programs (`sn host`), PDF files (`sn pdf`), e-mail (`sn mail`), Office files (`sn office`), icons (`sn icons`), game screens (`sn game`), 15 writing systems (`sn scripts`), and 31 hard interface parts worked out in every state (`sn snippet`).
- **Before anything is drawn** (`sn frame`, `sn light`, `sn pattern`): margins, a grid and three arrangements for any size, or the same laid over a finished piece; one lamp from which every shadow and its dark twin follow, and gradients in steps that do not show; thirteen kinds of repeat built as real ones are, and a check for any tile.
- **Answers about the result** (`sn measure`, `sn rights`): what to ask, of how many people and how sure that makes you; whose each font, picture and film is.
- **One command after every change** (`sn next`): it uses the page, measures it, looks at it, says the one thing to do now and whether the last change made it better or worse. Every version is kept; `--back` returns the best.
- **It uses the page** (`sn try`): every control pressed, every state found and photographed on one picture, widths from 320 to 1920 px, large text, longer words, the dark and the keyboard. Every form is filled in and sent, to a server the tool plays itself: one that takes it, refuses it, disappears, never answers, or is slow while somebody presses twice. Then away and Back. Is what the page says true, is what was typed still there, does it go out once?
- **One line is enough** (`sn start`): it looks into the folder, so "make this look better" now means the page that is lying there; it knows what people want from 52 trades, their usual look and where something true hides; it asks one question at most. "Something to plan who works when" is understood as a tool, though nobody called it one, and an empty folder is no longer told to keep things small.
- **A draft that asks its owner** (`assets/fill.js`): what nobody told us is a marked gap; the page says how many things only its owner knows, takes them on a phone and becomes the finished page.
- **Tried against its older self, twice, with the rules written down first**: four one-line requests came out even (26 faults each, two pairs won each), and a new way of finding ideas that looked better in the first round was worse in the second, so it is not here. What the testers found became the checks above. Numbers, pictures and losses are in `benchmark/RESULTS.md`.
- **Three more hard parts** (`sn snippet send`, `slot`, `nav`): a form that sends once, reads the server's answer, and never calls silence a refusal; a day and a time that stay true after Back and when somebody else takes the time first; site navigation as a list of links, the same list on a phone. `sn start` now names the parts a trade nearly always needs.
- **Our own pages, used as a stranger would**: `sn try` went through 48 demos and templates and found real faults, among them a closed date panel in `assets/calendar.css` that lay unseen over the page and took every press. They are mended.
- **A checker that is wrong less often**: a gradient is judged where the words are, and not by every colour in it; what the keyboard uncovers, what the arrow keys move and what is already chosen is no longer called dead; a panel that opens far from its button is now named; and a page is tried with settings that are said, not with those of the computer it runs on.
- **A vague request, understood in two steps** (`scripts/understand.mjs`, inside `sn start`). First what words can give: a slip of spelling in a word the library uses is read as that word and said aloud ("resturant" as "restaurant"); feelings wanted and not wanted, and how strongly ("a bit more premium", "not too playful", "way too busy"); who it is for; what is pointed at ("like Apple", "like old beer mats"); parts by the names people give them ("the three lines thing"); looks that have a name; what must stay and what must go, in their own words; how far to go; and wishes that pull against each other, which are named and not averaged. Then what words cannot give: people say "it gives me a headache", not "calm", so the answer offers the names of everything the table knows, and whoever read the request says what is meant: `sn start "…" --meant calm,older,-pop`. The table then says what is known about each. On requests written freely, words alone found 6 of 41 wishes; with a reader's names, 37.
- **The map: everything the library holds, under the need it serves** (`sn map`, `assets/map.json`, `docs/MAP.md`). A card names about five things; the library has 506 files and commands and 568 laws. `sn map colour` gives all of it for one need, best first: what to run, what to read (the card's own files, then what they link to, then what is about the same thing), which laws apply and how solid each is, what to take, whom to ask. `sn map "a pricing page that people trust"` takes a request. `sn map --law "design fixation"` opens one law in full, also where a project holds nothing but the skill folder. `sn map --where <file>` looks from the other side, and `sn map --unused` lists what no card leads to. `sn start` ends with one line that points to it and names three laws. The build fails when something has no place, so nothing can be added and forgotten. Before it, 24 references were only in a catalogue, among them eight of the twenty volumes of principles: the psychology was in the library and no kind of work led to it.
- **It says when to stop polishing** (`sn start`). Asked to "make it better" on a page whose last three versions or more gained nothing measurable, it says so first and asks for one sentence from the person or a judge between this and the best version. In a trial, blind judges chose a third version over the first in 5 of 6 choices, and a fifth over the third in 1 of 6: the late rounds took away things visitors used (`benchmark/RESULTS.md`).
- **A thing that has to look real** (`sn real`, `references/real.md`). A sheet for any object: its true size, what it weighs and when it tips, what it is made of in numbers, how round its edges are and how they will show in pixels, the wear its material has, which lamp set-up suits it, what lens to stand behind and how deep the sharp zone is, and a scene for `assets/trace.js` to start from, with the lamps placed. `sn real check` says what cannot be: a colour brighter than snow, half a metal, a dark metal, glass without a wall, a model at the wrong size, a render with burnt whites or grain. 63 materials (`assets/materials.json`, each saying whether its optics come from the sourced table or are our estimate, with density, edge radius, wear, grip and bounce) and 42 everyday things at their real size (`assets/objects.json`). One material comes out as code for trace.js, three.js, glTF or OpenPBR. "A photorealistic mug" now reaches the 3D card; before, it was "not a kind of work".
- **A wider table** (`assets/words.json`, from `tools/words.src.txt`): 73 entries where there were 15, and about 1,700 ways of saying them. Feelings (22), readers (8: children, older people, people in a hurry, experts, newcomers, other languages, disabilities), things pointed at (12), colour moods (8), parts by their everyday names (15) and named looks (8). Each says what is usually meant, what to try first, what it is mistaken for, how to see that it worked, and how far its source was read. A project can add its own.
- **Six more trades and many more ways of naming the old ones** (`assets/trades.json`, 52): things made by hand, taxis and couriers, repair shops, children's entertainers, tutors, care homes; and "plumbing", "accountancy", "dog walking", "chippy" now find their trade. A person's own trade ("my gym") is found before a word that only passes by ("no stock photos").
- **The loop hands over the guide for the fault it found**: under the one thing to do now, `sn next` prints a command that opens the one section of the library that mends it, and what there is to copy (`assets/faults.json`: 65 faults, 60 with a section; a second reader judged 38 of them exact and 22 partial, and the loop says which). `sn map --open <guide>` lists a guide's sections with their lengths, and `sn map --open <guide> <section>` prints one section and nothing else.
- **The reasons behind a design, kept where people can check them**: the record of a job now holds decisions: what was decided, why, what was dropped, who decided, and what the reason rests on (a measurement that can be run again, a file, a card or guide, the words of the person who asked, the usual taken as given, or a word alone). `sn start` writes its own when a job begins, `sn next` every version it measures, `sn job decide` the maker's. `sn job why` is the account to read; `sn job verify` says which reasons still hold and whether the page is as it was measured.
- **A gap shows an example**: what only the owner knows is no longer left as a blank. It stands as an example at the size its answer will have, marked as one, and the page still asks its owner; an example nobody confirms reads "to follow" in the finished page. In a blind trial of posters the count rose from 2 to 7 of 16: better, and not yet shown to be enough.
- **The map shows what was reached for, and the rest of the repository**: `sn map --used` and the end of `docs/MAP.md` say which things agents ran or opened in recorded builds (19 of 509 in 20), and list the trials, the documents and the packages for other hosts from their folders.
- **`sn swatches`**: a palette as the file a drawing tool opens: `.ase` for Illustrator, Photoshop, InDesign and Affinity, `.swatches` for Procreate, `.xml` for CorelDRAW, `.gpl` for GIMP, Inkscape and Krita. Read back by the script; not yet opened in the tools. `references/briefs-handoff.md` says what each tool takes as colours and as artwork.
- **`sn job`**: the record of one job, step by step, kept in the project. Eight steps with their gates; each closes with a reason, who agreed and files as proof; any step can be opened again, and the later ones are then marked to be looked at again. Nothing is ever taken out of it. `sn start` says where a recorded job stands.
- **`sn words`**: the words of a finished page, weighed as a visitor gets them: how many, what runs over its length, what is said twice, what says nothing. It names what to cut and never rewrites. It finds planted faults and is right about real pages about half the time. Two kinds, what says nothing and what is said twice, speak inside `sn next` as small notes while a design is built; the lengths stay in `sn words`.
- **A Mac, WebKit and a loaded machine**: a proof can press `Mod+k`, the platform's own shortcut key; a page in motion is known as one on a machine that draws few frames; the `send` snippet no longer takes an answer it cannot read for a booking. Six full runs under load had no failure.
- **`sn next` notices when a change takes something away**: it keeps what every version offered to press and says so when a later one hides it behind a panel, folds it into a picker or removes it (`scripts/offer.mjs`). On designs it had not seen: 39 of 45 planted losses, no false alarm in 48.
- **`sn real`, drawn and read**: the sheet's starting scene no longer leaves a solid cylinder in the air, frames a flat thing by its longest side, and gives the tent for metal a far wall. Every density carries the source it was read against (wall paint corrected to 1400); an apple, a banana and an egg are no longer made of lemon and bone.
- **`sn map "<a request in words>"` reads the guides**: it holds the words against what each guide says, weighs rare words more, and answers a whole sentence with what speaks of it first. On twelve situations held back, the right guide among the first three for 9 where it had been 1.
- **Fifteen claims read at the source**: twelve held; three were reworded to what the source says (icons and labels, carousels, a date for glTF). The marks "not confirmed" and "abstract" on them are gone.
- **The map, reviewed**: every place the map had worked out by itself was read against its card. 618 of 1,449 places and 99 of 319 laws did not belong and are gone from `sn map`; the judgements are kept in `tools/map-review.json` and can be undone line by line.
- **The kind of work in requests written freely**: words that name it only in company. A banner for a channel is not the banner across a road, a form that has pages is paper, a screen that operators stand at is a tool for work. On 40 requests it had not seen, the right kind in 29 where it was 24, and never sure and wrong (`benchmark/trial/vague`).
- **A feeling is not the kind of work**: "the website is too busy" is a website, and how it should feel is read apart. Before, the feeling chose the card.
- **The MCP server follows the protocol of 2026-07-28**: lists, discovery and resources say how long they may be kept; `ping` and `logging/setLevel` answer only older clients; a resource that is not there is `-32602`. Every tool says whether it only reads (all but `sn next`) and whether it reaches beyond this machine; a tool asked for JSON also returns it as data; a request that is cancelled stops its script.
- **Packaging**: the installer for other hosts copies all seven commands (it had copied six); the plugin has its icon and display name and passes Claude's check for the plugin directory.
- **A button that waits** (`asyncButton()` in `assets/micro.js`): after 20 seconds without an answer it stops waiting and says that it does not know, in a state of its own. It had waited for ever, and its only words for trouble were "did not work".
- **Faster, and steadier**: `sn try` and `sn next` ended 14 seconds late because of a timer nobody needed, and spent their full time on pages that move by themselves; such a page is now tried with less movement, so that a dead button cannot hide behind it. The eye waited a random time before each picture, longer with every one; it now waits as long as was meant.
- **Mended after watching three agents use it**: `sn look` no longer calls the ground under a headline its rival, nor words under a fixed bar a pile; `sn improve` no longer advises black text for a dark bar; `sn concept board` opens at phone size and writes a picture.
- **Flows proved before they are drawn** (`sn states`, `assets/machine.js`, `assets/flows/`): one JSON file for a flow, in a shape XState 5 reads; a check for states that get stuck, failures without an answer, waits without an end and a time-out that is called a refusal; walks that use every arrow; a page with one card for each picture to draw; and a small engine that runs the same file on the page. Eight flows to start from.
- **Large applications in parts** (`sn chains`, `references/whole-apps.md`, the card `system`): contracts, owners, checks and briefs, what is out of date after a change and what is not, and a plain answer to whether splitting the work pays. Often it does not.
- **Speed** (`sn run`): many designs side by side, cheapest check first, and nothing measured twice.
- **One circle, twelve trades** (`demo/round/`): twelve designs round a circle that never moves, drawn by code, with what was decided in each and the four that `sn look` stopped first. `demo/parts/` is the frame of 23 parts.
- **Kestle**, an invented ferry line, as one client on every surface (`demo/kestle/`, `docs/gallery/`).
- MCP tools for most of these; none of them sends or publishes anything.
- `src/index.mjs` exports `brand`, `pdf`, `signs`, `mail`, `hosts`, `icons`, `snippets` and `writingSystems`, with their types.
- **Logos, as a package of their own** (`references/logo/`, `sn logo`, `assets/logo.js`, `templates/logo/`): five starting points for any of 39 fields; a drawing engine that joins, cuts and spaces shapes and returns paths with few anchors; names set from TTF, OTF, WOFF and variable fonts with their kerning; measured tests (16 px, one colour, 47 overused shapes, your rivals, anchors, balance); a sheet, a five-second memory test, lockups, and a kit of SVG, PNG, PDF, ICO, app and web icons, guide and client note. An MCP tool, types, and `demo/street.html`.
- **Motion and 3D** (`references/motion/`, `sn motion`, `sn film`, `sn mesh`): 144 pieces of motion and 50 kinds of work; `choreo.js`, `rig.js`, `form.js`, `stage.js`, `trace.js`, `simulate.js`, `lens.js` and `story.js`; starter files for three.js, GSAP, Motion and native; a filmed check for late frames, on a desk or with a phone's swipes.
- **A method for work that must not look typical** (`references/signature.md`, `docs/ARCHITECTURE.md`): at most four questions, the typical version named and avoided, three dealt concepts that share nothing, sketches chosen by eye, components recast, and a gate that stops weak work before anybody sees it. Commands: `concept`, `widen`, `gate`, `distinct`, `proof`, `lock`, `learn`.
- **Colour**: 240 checked palettes in 24 feelings, recipes for 47 use cases, `sn palettes` (find, adapt a palette or a link, series, gradients, chart colours), guides to influence, hues, combining, grading and materials, and templates for a colour plan, a specification, a grade, a moodboard and a product range.
- **Type**: 153 open typefaces in 28 voices with 44 pairings by subject (`sn type`; no font files are included), a check for typesetting faults (`sn typecheck`), margins and line length for any format (`sn page`), a reading stylesheet (`prose.css`), 27 expressive compositions to copy, and guides to setting and pages.
- **Things to handle and to watch**: `craft.js` and `transitions.js`, with stylesheets and types.
- `color.js`: `mix`, `gradient`, `difference`, `simulate` and `worstDifference` (colour-blind vision included).
- `references/contrasts.md`: short avoid and prefer pairs for layout, type, colour, components, motion and copy.
- `design-judge`, an agent that scores screenshots blind; `tools/evolve.mjs` and `benchmark/briefs/`, which accept an edit to the skill only when it wins on briefs the editor has not seen.
- Eight more MCP tools: `concept`, `widen`, `gate`, `distinct`, `palettes`, `type`, `typecheck`, `page`. The two that open a browser accept project files and local addresses only.
- `benchmark/RESULTS.md`: a blind trial of the previous skill against this one, which was a tie, and three blind trials of the logo package, which lost two and split one against the same model without it. What each did better is written down.
- Eight demos for the motion, 3D and logo engines: `street`, `letter`, `moka`, `sill`, `line`, `heron`, `slides`, `soup`.

### Changed

- `SKILL.md` is 7 KB instead of 35 and gives a way of working instead of a list: start, declare, look, repair, judge. The floor for screens moved to `references/interface.md`, the inventory to `references/tools.md`. In a small blind trial it did as well as the long one for a tenth fewer tokens.
- The README is a short story in pictures. The detail moved to `docs/TOUR.md`, the record of what was checked to `docs/VERIFIED.md`, the sources to `docs/SOURCES.md`. The demo folders have front pages of their own.
- `palette()`: success, warning and danger now differ in lightness as well as hue, so they stay apart without colour vision. Their values change.
- The advice to use one accent now applies to working interfaces only. A page, a poster or a pack may carry as much colour as it can hold.
- The default line length is 30em (about 65 characters in most faces). `65ch` measured wider than it says.

### Fixed

- `sn start`: a site with one form on it, such as a timetable page with a request slip, was taken for a work tool when asked to "make it better". A page in several chapters is now a site.
- `sn snippet check`: a part that keeps what was typed in the tab's own storage was sometimes judged on a first load that kept nothing, as happens in Chrome now and then, and failed about one run in five here and twice on GitHub. Such a page is now loaded again first, as one with shared storage already was. And the second try reloads the address; it had gone there a second time, which put the page twice into the history, so that Back led to itself and `sn snippet send` failed now and then. One proof of `send` also left the page as soon as it said "Sending", which on a busy machine was before the request had gone: it now waits until the played server has it. And a part that keeps things for a reload or for Back is now proved from a local server at every width: opened as a file, Chrome on a busy machine lost what the tab had just stored about one run in three, which was the last cause of these failures.
- `sn snippet undo` and `sn snippet code` ran off a 320 px screen at twice the text size in a wide face, such as the one Linux falls back on. The proof of every snippet now uses faces that wide, gives each page a storage of its own, and loads a page again when Chrome has given it a storage that keeps nothing, which happens about once in a thousand loads.
- `sn scripts check`: a page that names good faces is no longer blamed for the thickened bold of the face a computer without them puts in their place. The note that says so stays.
- `sn sign check` measured Tamil, Hindi and other letters by a fixed share of the type size, right for the faces of Windows only. It now measures a plain letter in the face the board uses, so the legal proportions and the reading distance hold for any face.
- `sn scripts check` said that Tahoma and some Noto faces lack the vowel and tone marks of Thai. They have them.
- `sn scripts specimen` never sets its reading text under 14 px.
- The checks on GitHub: they pass on a computer with no Tamil or Hindi face, and one Linux has those faces, so the boards are judged there too. The Mac runs when asked for.
- `logo.js` read arc flags packed without spaces (`a.75.75 0 01.53 1.28`) as one number, so many optimised icons came out bent.
- `sn format` did not know the sizes of banners, signs and plug-in store pictures; they are one search now, 375 formats in all.
- `sn render --png` at widths under 500 px: the picture was cut off instead of being that wide.
- `sn gate --blind`: a heavy page could be missing from the judges' pictures when several were photographed at once; it is now tried again alone.

## [3.0.0-alpha.0] - not yet published

The first build meant for installing from npm, as `second-nature-design`.

### Added

- `sn` (also installed as `second-nature`): one command line over the whole library. Colour: `palette`, `contrast`, `tokens`, `preset`. Motion and effort: `spring` (with the curve plotted in braille), `effort`. Making: `direction`, `mark`, `format`, `canvas`, `new` (fills a template's editable block from flags), `init` (tokens, base, kit and a theme into a project), `render` (PDF or PNG through a Chrome, Edge or Chromium already installed; nothing downloaded). Review: `audit`, `improve`, `review` (the acceptance rubric for a medium), `figma-audit` when its script is present. Library: `library`, `principle`. Hosts: `mcp`, `install`. Health: `doctor`, `help`.
- The workspace: `sn` with no arguments in an interactive terminal (or `sn shell`) opens a start screen (the Seedling mark: a gold fruit with a lime sprout beside the name in pixels, or the fruit alone in a narrow terminal; the version, the folder, the stack it detects, a graded tip from the principles, folded notices) and a framed prompt with a fuzzy slash-command menu, argument hints, history in the user's config folder (`--no-history` to turn off), three modes cycled with Shift+Tab (make, review, library), plain-word questions answered from the library, and results drawn as views: palette swatch grids, a contrast sample, the spring curve, a to-scale format outline, findings grouped by severity, ranked library results. Piped output, `NO_COLOR`, `TERM=dumb`, `CI`, `--json` and `--plain` keep the plain help.
- A stable contract for the command line: `--json` on every command, `--help` with examples and exit codes on every command, `--version`, errors on stderr with a suggested fix, no stack traces unless `SN_DEBUG=1`, `NO_COLOR` and `FORCE_COLOR` respected, plain output when piped, and a dry run by default for anything that writes a file (`--yes` to write, `--force` to replace).
- The JavaScript API (`src/index.mjs`): `palette`, `scale`, `contrast`, `apca`, `checkContrast`, `onColor`, `ensureContrast`, `harmony`, `tokens`, `spring`, `springCSS`, `springCurve`, `rubberBand`, `momentum`, `squircle`, `concentric`, `shapes`, `direction`, `deal`, `preset`, `theme`, `effort`, `mark`, `format`, `canvas`, `templates`, `fillTemplate`, `render`, `library`, `principle`, `rubric`, `audit`, `improve` and more, each a thin, checked wrapper over the existing assets and scripts.
- Subpath entry points for the browser modules (`/color`, `/physics`, `/shapes`, `/squircle`, `/tactile`, `/fidget`, `/micro`, `/feedback`, `/calendar`, `/scroll`) and the stylesheets (`/tokens.css`, `/base.css`, `/kit.css`, `/micro.css`, `/calendar.css`, `/scroll.css`, `/keywords.css`).
- TypeScript declarations for the API and every module subpath, with the source's JSDoc, checked under `strict` and `NodeNext`.
- Six presets (`calm`, `precise`, `editorial`, `playful`, `luxury`, `utility`), each passing every palette contrast check in light and dark.
- `assets/keywords.css`: `data-sn` attribute keywords (`press`, `lift`, `glass`, `reveal`, `squircle`, `capsule`, `measure`) built on the existing tokens and rules.
- Format specifications and canvases (`assets/formats.json`, `scripts/format.mjs`), calendars and time pickers (`assets/calendar.js`), scrolling helpers (`assets/scroll.js`) and print and slide templates (`skills/second-nature/templates/`).
- The reference library grows from 78 to 138 files: foundations (mindset, creativity, form, composition, meaning, brand strategy); fifteen media guides (print production, stationery and occasions, editorial, posters and outdoor, packaging, signage and exhibitions, presentations, documents, social, advertising and email, photography, illustration, motion graphics, brand guidelines, premium brands); eleven disciplines; four responsibility guides; workflows, methods, rubrics, improve, stacks, briefs and handoff, quantitative UX, leadership; a component inventory, calendars and pickers in depth, and smooth scrolling. The principles encyclopedia grows from 240 to 568 entries, and two research-canon files list 128 landmark papers, each verified. Every new file was fact-checked by a reviewer that did not write it.
- The improve engine (`scripts/improve.mjs`): readers for CSS, SCSS, Less, HTML, JSX/TSX, Vue, Svelte, Angular and Tailwind; safe fixes as diffs; the `improve` command and MCP tool.
- Nine more token formats (scss, less, js, ts, react-native, flutter, compose, style-dictionary, tokens-studio), an offline Figma file audit (`scripts/figma-audit.mjs`) and a Figma plugin (`integrations/figma-plugin/`, untested inside Figma).
- Adapters for other coding agents (`tools/build-adapters.mjs`, `dist/`), an installer (`tools/install.mjs`), a dependency-free MCP server (`mcp/server.mjs`), `AGENTS.md`, and a generated `INVENTORY.md` of everything usable.
- A brand kit (`brand/`): the Seedling logo as SVG and PNG, favicons and app icons, profile pictures, banners and posts sized for GitHub, Instagram, X, LinkedIn, YouTube, Facebook, Bluesky, Mastodon and Product Hunt, a brand guide and ready-to-paste copy with alt text. All of it is generated by `tools/build-brand.mjs` from the same code as the terminal mark; `npm run brand:check` catches files that are out of date.
- `SECURITY.md`, `CONTRIBUTING.md`, and GitHub Actions workflows for CI (Node 20, 22 and 24 on Linux, macOS and Windows) and for publishing with npm provenance from a version tag.

### Changed

- The skill now covers design of every kind, not only interfaces; its description and routing say so.
- The package is no longer private. Its npm name is `second-nature-design`: the registry reports `second-nature` as unpublished in May 2026, and npm's similar-name rule is expected to refuse a new name that differs from an existing package (`secondnature`) only by punctuation (not tested by publishing).

## [2.0.0] - 2026-12-03

### Added

- The skill grew into a design library for every medium: a graded reference library (psychology, principles, components, screens, colour, type, motion, accessibility, print, editorial, packaging, presentations, social, photography), a 240-entry principles encyclopedia, six slash commands, ten reviewer agents, an MCP server, and packaging for Codex, Gemini, Cursor, Copilot and OpenCode.

## [Before 2.0.0] - 2026-11-12

Not versioned separately.

### Added

- Second Nature as an agent skill for interfaces people stop noticing: the skill, its references, tokens, physics, tactile code and scripts.
- Test cases and a with-and-without benchmark of the skill.

### Changed

- The skill asks agents to read less: the working set stays in `SKILL.md`.

### Fixed

- Two bugs found by benchmarking the skill.
- Line endings normalised; the physics test summary tidied.

[Unreleased]: https://github.com/nirmalkcse/second-nature/compare/v3.0.0-alpha.0...HEAD
[3.0.0-alpha.0]: https://github.com/nirmalkcse/second-nature/releases/tag/v3.0.0-alpha.0
[2.0.0]: https://github.com/nirmalkcse/second-nature/releases/tag/v2.0.0
