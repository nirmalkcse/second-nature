# Second Nature

**An interface design library for coding agents: a skill, a reference library, working code, and a team of reviewers.**

AI agents can build an interface that works. Second Nature teaches them to build one that feels *made*: nothing on screen that does not need to be there, motion that behaves like a real object, corners that flow, every touch answered, and no moment of lag. It starts from the craft behind Apple's platforms and carries the rest of a designer's working knowledge with it: how people see, decide and remember; colour, type and layout; which component to use and how to finish it; how to design a flow; how to make something that could only be for this product.

<p>
  <img src="docs/demo-physics.jpg" width="32%" alt="A tile that can be thrown and caught mid-flight" />
  <img src="docs/demo-geometry.jpg" width="32%" alt="A circular-arc corner compared with a continuous corner" />
  <img src="docs/demo-feedback.jpg" width="32%" alt="Buttons, a segmented control and switches that respond on press" />
</p>

Use it for websites, landing pages and portfolios, web apps and dashboards, iOS / macOS / watchOS / visionOS / tvOS apps, React Native, Flutter and Android, desktop software, operating-system shells, console and TV interfaces, and game menus and HUDs.

It is about principles, not costume. The skill tells agents to keep your brand, your design system and your platform's conventions, and to apply this level of care inside them, rather than making everything look like an Apple product.

## What is in it

| Part | What it is |
| --- | --- |
| **The skill** | One entry file an agent reads for any interface task: a working loop, the floor every interface must meet, the decisions that come up constantly, the numbers, and the tells of unfinished work. It routes to one guide at a time and tells agents not to read more than three. |
| **The library** | 78 reference files, about 20,000 lines, each for one job and each opening with a contents list so it can be read in part. |
| **The code** | Design tokens, a stylesheet of about forty components, micro-interaction recipes, a physics engine for springs and gestures, tactile and fidget controls, colour maths, shape generators, sixteen aesthetic directions as data, and a SwiftUI counterpart. No dependencies. |
| **The tools** | Seven command-line scripts: audit a codebase, build a contrast-checked palette, export design tokens, deal an aesthetic direction, time a flow, convert a spring, check a logo file. |
| **The reviewers** | Ten specialist agents, each reviewing through one lens, and six slash commands (plugin install only). |

### The library

| Section | Files | Covers |
| --- | --- | --- |
| The eight pillars | 9 | Simplicity, motion, gestures, geometry, feedback, consistency, cognition, details, performance |
| People | 8 | Perception as design numbers, psychology and its evidence, mental models, aesthetics, engagement, effort, accessibility, internationalisation |
| Principles: an encyclopedia | 7 volumes | 240 named laws and effects, each with its origin, an evidence grade from A (replicated) to D (folklore), a concrete use and the common misuse |
| Visual craft | 12 | Typography, colour, layout, shape and generated geometry, materials, premium finish, imagery, data visualisation, logos and icons, originality, sixteen directions |
| Interaction craft | 6 | Micro-interactions, delight, sound and haptics, immersion, motion recipes, performance recipes |
| Structure | 6 | Flows, navigation and information architecture, progressive disclosure, sequential guidance, writing, AI interfaces |
| Components | 9 | 115 component entries: use, anatomy, sizes, states, behaviour, keyboard and semantics, finishing details, common mistakes |
| Screens | 3 | 56 page and screen anatomies for marketing, product and commerce |
| Platforms | 5 | Web, Apple native, cross-platform, games and consoles, spatial and wearables and cars |
| Practice | 8 | How Apple-level teams work, research methods, critique and scorecards, review, design systems, Figma, toolkit, product video |
| Sources | 3 | Apple's design talks indexed, the history, and a reading list |

[`references/INDEX.md`](skills/second-nature/references/INDEX.md) lists every file in a line. [`references/principles/INDEX.md`](skills/second-nature/references/principles/INDEX.md) is the encyclopedia's A to Z.

### Positions it takes

- **Evidence is graded.** Popular claims that do not hold up are marked as such: Miller's seven as a menu limit, Hick's law as a reason to cut options, the 400 ms "Doherty threshold", the golden ratio as a preferred proportion, "blue builds trust".
- **Satisfaction, not compulsion.** It explains what reward and habit research actually shows, builds controls that are a pleasure to operate, and refuses variable rewards, bottomless feeds, streak threats, false urgency and hard-to-cancel flows. It says why, and what to build in their place.
- **Nothing untrue on the page.** No invented numbers, reviews or logos; no form that says "sent" when nothing was sent.
- **Originality comes from the subject.** A point of view is written before any pixels; the first idea and its obvious twist are discarded; the marks of generic, machine-made design are listed and audited for.

## Install

**Any agent that supports skills** (Claude Code, Cursor, Codex and others), with the [skills CLI](https://skills.sh):

```bash
npx skills@latest add nirmalkcse/second-nature
```

**Claude Code, as a plugin** (adds the reviewers and slash commands):

```bash
claude plugin marketplace add nirmalkcse/second-nature
```

```bash
claude plugin install second-nature@second-nature
```

**By hand:** copy the `skills/second-nature` folder into `~/.claude/skills/` (for you) or `.claude/skills/` in a project (for your team). For Claude on the web or desktop, zip that folder and upload it as a custom skill.

While this repository is private, the first two methods need your git credentials to have access to it.

## Use it

The skill triggers on its own for interface work. You can also ask for it by name:

- *"Build the pricing page. Use second-nature."*
- *"This bottom sheet feels stiff. Make it feel native."*
- *"Review `src/components` against second-nature and fix what feels cheap."*
- *"Design the sign-up flow as text first, then build it."*
- *"This landing page looks like every other one. Give it a point of view."*
- *"Is it true that people can only hold seven items in a menu?"*

With the plugin installed:

| Command | Does |
| --- | --- |
| `/second-nature:critique <target>` | Runs the specialist reviewers in parallel and merges their findings into one ranked report with a ten-dimension scorecard. Costs several times a normal review |
| `/second-nature:audit <path>` | Scans code for the machine-detectable tells and explains each with its fix |
| `/second-nature:palette <colour>` | Builds a contrast-checked light and dark palette from one colour |
| `/second-nature:direction` | Deals three aesthetic directions that differ in kind, or shows one in full |
| `/second-nature:flow <task>` | Writes a flow as reviewable text before any screen is drawn |
| `/second-nature:effort "<a>" "<b>"` | Compares what two designs cost a person |

The reviewers can also be called one at a time: `simplicity-editor`, `disclosure-architect`, `model-mapper`, `flow-guide`, `feedback-tuner`, `visual-critic`, `originality-critic`, `accessibility-auditor`, `performance-profiler` and `evidence-checker`. Each returns a table of where, what, why it matters to the person and what to change, ranked by severity, and says what it could not judge.

## Try it

Open the pages in [`demo/`](demo/) in a browser (double-click; no server needed). Everything on them is built from the skill's own files.

| Page | What to do |
| --- | --- |
| [`index.html`](demo/index.html) | Throw a tile and catch it mid-flight, pull a sheet past its end, compare corners, turn a dial, build a palette from one colour |
| [`kit.html`](demo/kit.html) | Every component in the kit, in every state |
| [`play.html`](demo/play.html) | Spin, slide, pull, pop, swipe and reorder: the tactile and fidget controls |
| [`micro.html`](demo/micro.html) | Twenty-eight small state changes on ordinary controls |
| [`shapes.html`](demo/shapes.html) | The geometry generators, live, and four jobs for them |

## The tools

All are plain Node with no dependencies. Run them from the repository root, or with `npm run`.

```bash
node skills/second-nature/scripts/audit.mjs path/to/your/src
```

Finds what makes an interface feel unfinished (`transition: all`, ease-in, entering from `scale(0)`, hover styles that stick on touch, `100vh`, inputs that zoom the page, removed focus rings, missing reduced-motion handling, click handlers on `div`s) and the marks of generic design (gradient headlines, purple-to-blue washes, emoji icons, filler copy). Each finding has the file and line, the reason and the fix. `--json` for tooling, `--strict` for CI.

```bash
node skills/second-nature/scripts/palette.mjs "#D11F41"
```

One colour in: a tinted neutral scale, the accent scale and three status scales, twelve steps each with a named job, as `light-dark()` custom properties in OKLCH, followed by the contrast of every pairing that matters. `--check <text> <background>` measures one pair with both the WCAG ratio and APCA.

```bash
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format dtcg
```

The same palette as design-token JSON in the Design Tokens Community Group format, or as `css`, `tailwind`, `swift`, `android` or `json`. Add `--srgb` when the JSON is for Figma, whose import reads sRGB and HSL colours and not OKLCH.

```bash
node skills/second-nature/scripts/direction.mjs deal
```

Three aesthetic directions that differ in kind, from sixteen. `show <id> --css` prints one as token overrides with its palette and font stacks.

```bash
node skills/second-nature/scripts/effort.mjs --compare "M P B M P B M P B" "M K"
```

Times two sequences of thinking, pointing, clicking and typing with the Keystroke-Level Model. `--fitts`, `--hick` and `--steer` answer single questions about a target, a menu or a track.

```bash
node skills/second-nature/scripts/spring.mjs --duration 0.4 --bounce 0.2
```

One spring in every platform's dialect: CSS, Motion, SwiftUI, UIKit, Core Animation, Reanimated, Compose and Flutter.

```bash
node skills/second-nature/scripts/mark.mjs grid > grid.svg
```

A construction grid with keylines for a logo or app icon. `check logo.svg` tests an SVG against the authoring rules; `kit` prints the markup and manifest a site needs for its icons.

## What is inside

```
.claude-plugin/                 Plugin and marketplace manifests
agents/                         Ten specialist reviewers
skills/
├── second-nature/
│   ├── SKILL.md                The entry file: loop, floor, decisions, numbers, tells, routing
│   ├── references/             The library (78 files; see INDEX.md)
│   │   ├── principles/         The encyclopedia: seven volumes and an A to Z
│   │   ├── components/         Eight component families
│   │   ├── screens/            Marketing, product, commerce
│   │   └── platforms/          Web, Apple, cross-platform, games and consoles, emerging
│   ├── assets/
│   │   ├── tokens.css          Space, radius, type, semantic colour, depth, materials, motion
│   │   ├── base.css            The web foundation and first components
│   │   ├── kit.css             About forty components, every state
│   │   ├── micro.css / .js     Twenty-eight small state changes and their behaviour
│   │   ├── physics.js          Springs, momentum, rubber-banding, drag, intent, jiggle
│   │   ├── tactile.js          Dial, scrubber, hold-to-confirm, magnetic, tilt, key sequences
│   │   ├── fidget.js           Spinner, stepped slider, elastic pull, bubble grid, swipe rows, reorderable list
│   │   ├── color.js            OKLCH, contrast (WCAG and APCA), scales, palettes, harmony
│   │   ├── shapes.js           Superformula, blobs, phyllotaxis, grids, lattices, tiles, morphing
│   │   ├── squircle.js         Continuous-corner and superellipse paths
│   │   ├── feedback.js         Haptics, synthesised sound, gamepad rumble
│   │   ├── directions.json     Sixteen aesthetic directions as data
│   │   └── SecondNature.swift  The same vocabulary for SwiftUI
│   ├── scripts/                audit, palette, tokens, direction, effort, spring, mark
│   └── evals/                  Three test tasks with 52 checks, for benchmarking the skill
├── critique/ audit/ palette/   Slash commands, as small skills
└── direction/ flow/ effort/
demo/                           Five self-contained pages
tests/                          118 tests in eight files
tools/                          Demo build, library index and lint, cross-links, generators, contrast sweep
benchmark/                      The with-and-without benchmark and its results
```

## What is verified, and what is not

**Verified by running it**

- **Tests:** 118 pass (`npm test`). They cover Apple's documented spring values against the solver, rubber-band and momentum arithmetic, published OKLCH values and WCAG and APCA reference contrasts, palettes from eight accents passing their required checks, the shipped tokens meeting 4.5:1 for labels and 3:1 for the focus ring, shape generators, the fidget and micro-interaction helpers, token export formats, and the audit against deliberately bad and good samples.
- **The library's form:** `npm run library lint` checks all 78 files for structure, length, unknown token names and broken links. It passes.
- **The skill's own audit** finds nothing in its assets or demo pages.
- **Demo pages:** all five load without errors. All five were viewed in light and dark. All fit a 375-pixel width without sideways scrolling. The dial, scrubber, hold-to-confirm, spinner, stepped slider, bubble grid, swipe row, reorderable list, like toggle, busy button and toast were driven with simulated pointer and keyboard input and behaved as designed.
- **Text contrast, measured in the browser:** `tools/contrast-sweep.js` composites every visible text node over what is behind it. Across the five pages, 753 text elements in each appearance, nothing readable falls below 4.5:1. What it still lists is explained: a busy button whose label is hidden while its spinner shows, two disabled controls, and one label over a shape drawn in SVG. The first run found real shortfalls in the light appearance (third-level labels at 3.4:1, tinted buttons at 3.7:1, a warning tag at 4.3:1, a destructive label at 3.9:1). They are fixed in the tokens, and a test now holds every text colour to 4.5:1 on every surface.

**Fact-checked, with limits**

After the sections were written, seven reviewers that had not written them checked the claims against the published sources they could reach. None found an invented source; the errors were in numbers, dates and nuance, and the corrections are applied. What each pass covered, and where it stopped:

- **Named effects and laws** (240 entries): 28 corrections. 57 claims were checked on the web, and 38 stood as written. Most of the remaining origin lines (who, and what year) were checked against the reviewers' recall only.
- **Components** (115 entries): every browser-support claim was settled against MDN's compatibility data (release 8.1.11, 26 November 2026). Every WCAG criterion cited and all sixteen ARIA Authoring Practices patterns were confirmed. Sizes quoted from Material and Fluent were not checked.
- **Web technology** (motion, performance, immersion, video, type, images, shape): library API names were matched to documentation or shipped types, and the support table was settled on 3 December 2026. No snippet was run in a browser.
- **People and structure** (perception, mental models, effort, engagement, disclosure, guidance): about 50 claims checked, about 38 confirmed, about one in four changed.
- **Accessibility, words, screens and judging:** about 150 claims checked, about 110 confirmed. WCAG numbers, levels and thresholds are safe to cite. Statements about law were accurate on 3 December 2026 and will date.
- **Apple, systems, Figma and data visualisation:** all 56 indexed sessions exist as titled; 14 takeaways were confirmed and 42 were rewritten from Apple's own descriptions. Some research citations in the data visualisation and design systems guides are still from memory, and are marked.

Every claim carries a grade from A to D or a mark such as (reported), (convention), (estimate) or (unverified). Where the prose sounds surer than the mark, believe the mark.

**Not verified**

- **Feel.** No control has been operated by hand on a real device. Spring, friction and snap values in the tactile and fidget controls are estimates to tune.
- **Code in the reference files.** Snippets marked `/* untested */` were not run. Library API names were matched against documentation or shipped types, not exercised.
- **`SecondNature.swift`** is written against the public SwiftUI API and has not been compiled here.
- **Design-system sizes** are confirmed for Carbon, GOV.UK and Apple where cited, and marked as convention elsewhere.
- **Legal and regulatory statements** are information as of December 2026, not advice. Check them before relying on them for compliance.
- **The benchmark predates this version.** On three web tasks with Claude Fable 5.2, an earlier and much smaller version of the skill passed the same 52 checks as no skill at all, while adding dark mode, contrast handling, continuous corners and a token system, at about 1.3 times the tokens. It has not been re-run. The entry file is now about 40% longer than it was then. Details: [`benchmark/RESULTS.md`](benchmark/RESULTS.md).

## Where it comes from

- Apple's [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) and WWDC design sessions, chiefly *Designing Fluid Interfaces* (2018), *Animate with springs* (2023), *Meet Liquid Glass* (2025) and *Principles of Great Design* (2026).
- The research literature on perception, attention, memory, decision and motivation, read alongside the replications and meta-analyses that qualify it. Jon Yablonski's *Laws of UX* is the popular collection; the encyclopedia here grades each entry.
- The published design systems and their research: Material, Fluent, Carbon, Polaris, Atlassian, the GOV.UK Design System, the ARIA Authoring Practices, Nielsen Norman Group and Baymard.
- [Emil Kowalski's skills](https://github.com/emilkowalski/skills) and writing on web animation; Rauno Freiberg, Josh Comeau and Vercel's interface guidelines on detail.
- Independent teardowns of iOS by [@justinbuilds.mov](https://www.instagram.com/justinbuilds.mov/) and a whitespace study by [@creative_vaani](https://www.instagram.com/creative_vaani/).
- Michael Bierut, Paul Rand and Chermayeff & Geismar & Haviv on identity; Satori Graphics and Austin Dingess on logo process.
- [Hallmark](https://github.com/Nutlope/hallmark) and Anthropic's writing on front-end aesthetics, for what makes machine-made pages recognisable.
- The open-source motion, 3D and video tools the toolkit covers: GSAP, Motion, Lottie, Three.js, React Three Fiber, Hyperframes, Remotion, Motion Canvas, Manim, FFmpeg, Whisper and others, each with its licence noted.

[`references/sources.md`](skills/second-nature/references/sources.md) is the reading list. [`references/apple-craft.md`](skills/second-nature/references/apple-craft.md) says what is on record, reported or folklore about how Apple works; it records, for example, that no Apple source says its grids or logo use the golden ratio.

## Notes

Not affiliated with, endorsed by or sponsored by Apple Inc. Apple, iOS, macOS, SwiftUI, San Francisco, SF Symbols and Liquid Glass are trademarks of Apple Inc., used here only to describe their design guidance. The San Francisco fonts and SF Symbols are licensed for use on Apple platforms; this library does not include them and tells agents not to ship them elsewhere.

MIT licensed. See [LICENSE](LICENSE).
