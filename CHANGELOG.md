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

- `SKILL.md` has two lanes, fit in and stand out, and is about a fifth shorter: the inventory moved to `references/tools.md`.
- `palette()`: success, warning and danger now differ in lightness as well as hue, so they stay apart without colour vision. Their values change.
- The advice to use one accent now applies to working interfaces only. A page, a poster or a pack may carry as much colour as it can hold.
- The default line length is 30em (about 65 characters in most faces). `65ch` measured wider than it says.

### Fixed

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
