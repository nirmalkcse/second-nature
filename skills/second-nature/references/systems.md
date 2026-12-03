# Design systems and tokens, end to end

*How to build, ship and keep a design system: tokens, components, the pipeline to each platform, and the habits that stop it rotting.*

[consistency.md](consistency.md) explains why one scale per thing matters and gives the three token layers in brief; [components.md](components.md) lists the components themselves; [color.md](color.md) builds the palette the tokens carry. This file is the engineering and governance side: names, formats, build steps, APIs, versioning and measurement. [figma.md](figma.md) covers the design-file half of the same pipeline. It does not repeat the basics of tokens or the twelve-step scale.

**Goes further:** [media/brand-guidelines](media/brand-guidelines.md) (brand governance) · [principles/sustaining](principles/sustaining.md) (pace layering) · [stacks](stacks.md) (tokens in every stack) · [leadership](leadership.md) (governance and contribution models).

## Contents

1. What a system is for, and when not to build one
2. Token tiers and a naming model
3. Modes and themes as token sets
4. The DTCG format
5. The pipeline: one source, every platform
6. Scales beyond colour
7. Component API design
8. Headless behaviour libraries
9. Accessibility built in
10. Documentation that gets used
11. Versioning, deprecation and migration
12. Governance and contribution
13. Measuring adoption
14. Multi-brand systems
15. A system for a small team
16. Testing
17. Common failures
18. Sources and what was not checked
19. Checks

## 1. What a system is for, and when not to build one

A design system earns its cost by removing repeated decisions and repeated work. It is worth it when several people or products build interfaces that must look and behave alike, and when the same fix would otherwise be made in many places.

| Situation | Do | Why |
| --- | --- | --- |
| One designer, one product, under about 20 screens | Tokens in one CSS file plus a handful of components | A library nobody else consumes is overhead with no return (convention) |
| Two to four teams, one brand | Tokens, 10 to 20 components, a docs site, a named owner | Shared decisions start to pay once a second team copies the first team's buttons |
| Many products, several brands | Tiered tokens, multi-brand themes, a funded team | Without a funded owner the library drifts within a year (convention) |
| A prototype or a campaign page | No system. Use the existing tokens | A system built for a throwaway page is waste |
| A product whose design is still being found | Tokens only | Components freeze decisions that are not yet made; tokens only name them |

- Build the tokens first. They are cheap, reversible and useful on day one.
- Extract components from shipped screens, not from imagination. A component with one consumer is a guess; with three it is a pattern (convention, common in the systems literature).

## 2. Token tiers and a naming model

Three tiers, as in [consistency.md](consistency.md), here with the rules that keep them honest. Material 3, Fluent 2, Spectrum and Carbon all use a layered model of some kind, under different names (reported; from public documentation, not rechecked this session).

| Tier | Answers | Example | Who may use it |
| --- | --- | --- | --- |
| Primitive | What values exist? | `color.accent.9`, `space.4`, `radius.md` | Only the semantic tier |
| Semantic | What does it mean here? | `color.semantic.accent`, `text-secondary`, `border` | Components and product code |
| Component | What is this part's own decision? | `button.height`, `card.padding`, `tooltip.max-width` | That component only |

**A naming model that holds up**

- Name by role, not by value. `text-secondary` survives a rebrand; `gray-600` or `#706666` does not. A token named after its value cannot change without lying.
- Order parts from general to specific: category, property, role, state. `color.border.focus`, not `focus-border-color`. Sorted lists then group themselves and autocomplete narrows sensibly (convention; Nathan Curtis argues for a similar ordered grammar in his EightShapes writing, not rechecked).
- Keep numbered scales where order matters (`neutral.1` to `neutral.12`, `space.1` to `space.32`). Use t-shirt names (`sm`, `md`, `lg`) where the ladder is short and unlikely to grow. Do not mix both in one scale.
- Add a component token only when a component needs a value that no semantic token expresses, or when it must be overridable by a theme. Most components need none.
- State goes last and is a suffix: `accent`, `accent-hover`, `accent-pressed`. States are not new colours; they are other steps of the same scale (steps 9, 10 and the hover and press steps around it).

The generator follows this grammar (primitive `neutral-1`, semantic `page` and `text-secondary`; section 5), while [assets/tokens.css](../assets/tokens.css) keeps the older Apple-style role names (`--sn-bg`, `--sn-label-2`). Pick one vocabulary per product.

## 3. Modes and themes as token sets

Light, dark, high contrast, density and brand are different values for the same names. They are token sets chosen at the top, never overrides in components.

| Axis | What changes | What stays | Notes |
| --- | --- | --- | --- |
| Appearance (light, dark) | Colour primitives and shadows | Names, space, type | [Dark is a second design](color.md#9-dark-is-a-second-design), not an inversion |
| Contrast (default, increased) | Border and text steps move apart | Hues | Honour `prefers-contrast: more` (all engines, as of December 2026) |
| Density (comfortable, compact) | Space, control height, type size | Colour | Component tokens such as `control.height` carry density |
| Brand | Accent and neutral hue, radius, display font | Structure, behaviour | See section 14 |
| Platform | Corner style, haptics, control sizes | Meaning | See [platforms/cross-platform.md](platforms/cross-platform.md) |

- **Components never branch on mode.** If a component contains `if dark`, a semantic token is missing.
- **Sets compose in a fixed order**: foundation, then appearance, then contrast, then density, then brand. Later sets win. A fixed order makes the result predictable and testable.
- **In CSS**, `light-dark()` plus `color-scheme: light dark` covers appearance in one declaration (all engines, as of December 2026; fallback: a `@media (prefers-color-scheme: dark)` block). Density and brand are attribute selectors (`[data-density="compact"]`) that reassign semantic or component custom properties.

## 4. The DTCG format

The Design Tokens Community Group format is the interchange standard. Checked this session: the first stable version, 2025.10, was announced on 28 October 2025 as a Final Community Group Report. It is a community group report, not a W3C Standard. It has three modules: Format, Color and Resolver. A newer editor's draft was circulating in September 2026 and says not to implement it; write to 2025.10.

| Key | Meaning (spec 2025.10) |
| --- | --- |
| `$value` | Required on a token. An object with `$value` is a token; one without it is a group |
| `$type` | Optional on a token; inherited from the nearest parent group. Tools must not guess the type from the value |
| `$description` | Plain string |
| `$extensions` | Vendor data; reverse-domain keys recommended (`com.second-nature`) |
| `$deprecated` | `true`, `false` or a string explaining what to use instead |
| `$extends` | Group inheritance (sugar for JSON Schema `$ref`) |
| `$root` | A group's own base token |

- **Types defined:** `color`, `dimension`, `fontFamily`, `fontWeight`, `duration`, `cubicBezier`, `number`, `strokeStyle`, `border`, `transition`, `shadow`, `gradient`, `typography`. The names are case-sensitive.
- **Colour** is an object: `colorSpace`, `components`, optional `alpha`, optional `hex` (a six-digit fallback for tools that do not know the space). Spaces listed in the Color module include `srgb`, `display-p3`, `oklch`, `oklab`, `hsl`, `lab` and `lch`. A component may be the string `none`. This is a change from earlier drafts, where a colour was a hex string; many tools still read the string form (reported). The script emits the object by default and `--hex` for the string.
- **Dimension** is `{ "value": 16, "unit": "px" }` with unit `px` or `rem`. **Duration** is `{ "value": 200, "unit": "ms" }` (`ms` or `s`). **cubicBezier** is four numbers, with x in 0 to 1.
- **Aliases:** `"{color.accent.9}"` for a whole token, or a JSON Pointer `{ "$ref": "#/color/accent/9/$value" }` for any part. Curly braces cannot point into a value, only at a token.
- **Modes are not in the Format module.** The Resolver module (2025.10, also stable) defines `sets` and `modifiers`: a modifier such as `theme` has `contexts` (`light`, `dark`), each listing files, and a `resolutionOrder` that applies them, later entries winning. Resolver files use `.resolver.json`; token files `.tokens` or `.tokens.json` (media type `application/design-tokens+json`).
- **No spring type.** The spec has `cubicBezier` and `duration` but no spring or easing-function type. Store springs as `$extensions` or as a `number` triplet and document it (checked against the type list above).
- **Tool support varies.** Style Dictionary has read `$value` tokens since version 4 (reported; version 5.8.0 was current on npm in December 2026). Figma imports and exports variables as DTCG JSON, but its help centre lists only sRGB and HSL colours and no composite types ([figma.md](figma.md) section 6), so pass `--srgb` when the file is for Figma (the default is OKLCH). Test a round trip with your files before committing to either.

```json
{
  "color": {
    "$type": "color",
    "accent": { "9": { "$value": { "colorSpace": "oklch", "components": [0.5564, 0.2075, 18.5], "alpha": 1, "hex": "#d11f41" }, "$description": "solid fill: the colour itself" } }
  },
  "semantic": {
    "$type": "color",
    "accent": { "$value": "{color.accent.9}", "$description": "The brand colour: the one thing that means \"act here\"" }
  }
}
```

That is real output of `node skills/second-nature/scripts/tokens.mjs "#D11F41" --format dtcg --mode light`, cut to two tokens. Without `--mode`, each colour also carries its dark value under `$extensions["com.second-nature"].dark`: legal, ignored by every tool that does not know the key, and convenient for one-file review. For spec-following tools use `--mode light`, `--mode dark` and `--format resolver`:

```json
{ "version": "2025.10", "name": "second-nature",
  "modifiers": { "theme": { "contexts": { "light": [{ "$ref": "tokens.light.json" }], "dark": [{ "$ref": "tokens.dark.json" }] }, "default": "light" } },
  "resolutionOrder": [{ "$ref": "#/modifiers/theme" }] }
```

## 5. The pipeline: one source, every platform

One source of truth, a build step, and generated files nobody edits by hand. Edit the source; regenerate; commit the output or build it in CI.

| Source of truth | Good when | Cost |
| --- | --- | --- |
| Token JSON in the repo (DTCG) | Engineers own tokens, designers file requests | Designers need a way to propose changes |
| Figma variables, exported | Designers own tokens | Export fidelity (composites, springs) is partial; review the diff |
| A tool such as Tokens Studio, syncing to Git | Both edit, and you want branches and review | A paid tier for some features (reported); another system to learn |
| One colour plus rules (this library's script) | Small team, palette generated from a brand colour | Only colour is generated; space, radius and type are read from `tokens.css` |

**Style Dictionary** (open source, Apache-2.0 per its npm entry, December 2026; begun at Amazon and now in its own GitHub organisation) takes token JSON, applies transforms (a name casing, a unit, a colour format) and writes files through formats and platforms. Tokens Studio (a Figma plugin and sync service) stores tokens in its own JSON and can export to Style Dictionary and DTCG shapes (reported). Neither was run this session.

**This library's generator** covers the colour half with no dependencies:

```bash
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format dtcg      # one file, light plus dark in $extensions
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format dtcg --mode dark > tokens.dark.json
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format dtcg --mode light --srgb   # sRGB colour objects, for Figma
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format css       # light-dark() plus semantic layer
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format tailwind  # Tailwind v4 @theme
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format swift     # SwiftUI Color extension (untested)
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format android   # values/ and values-night/ colors.xml
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format json      # plain hex
node skills/second-nature/scripts/tokens.mjs --scale space                # non-colour scales as DTCG dimensions
```

The CSS output (real, from `--format css --prefix app`; the default prefix is `sn`) ends with the semantic layer:

```css
  /* Semantic layer: components use these names, never the steps. */
  --app-page: var(--app-neutral-1);
  --app-text-secondary: var(--app-neutral-11);
  --app-border: var(--app-neutral-7);
  --app-accent: var(--app-accent-9);
```

The Tailwind output (real) defines steps as theme variables and the semantic names inside `@theme inline`, because they point at other variables. Tailwind v4 turns `--color-*` theme variables into utilities (`bg-accent-9`, `text-text-secondary`); `@theme` variables must sit at the top level, and `@theme inline` makes utilities read the resolved value (checked against Tailwind's theme documentation this session):

```css
:root { color-scheme: light dark; }
@theme {
  --color-neutral-1: light-dark(oklch(99.2% 0.004 18.5), oklch(17.8% 0.011 18.5));
  /* ... 60 steps ... */
}
@theme inline {
  --color-page: var(--color-neutral-1);
  --color-text-secondary: var(--color-neutral-11);
  --color-accent: var(--color-accent-9);
}
```

The Android output has two labelled blocks, `res/values/colors.xml` and `res/values-night/colors.xml`, with the semantic aliases (`<color name="text_secondary">@color/neutral_11</color>`) in the first only: resource references resolve against the active configuration, so the night block needs only the primitives. The Swift output defines `Color(light:dark:)` through `UIColor`'s dynamic provider (and `NSColor(name:dynamicProvider:)` on macOS) and emits `static let snAccent9 = Color(light: 0xD11F41, dark: 0xC93247)`. It is marked untested: it was not compiled this session, and `Color(uiColor:)` needs iOS 15 or later.

**Pipeline rules**

- One command builds every platform, and CI fails if the committed output differs from a fresh build.
- The build checks contrast of semantic pairs (the test suite does this for the generator: `tests/tokens.test.mjs`).
- Ship tokens as a versioned package (`@acme/tokens`) separate from components, so a native app can consume tokens without React.

## 6. Scales beyond colour

Each is one short ladder with a stated purpose. The library's values live in [assets/tokens.css](../assets/tokens.css); print them as DTCG with `--scale space|radius|type`.

| Scale | Shape | Rules |
| --- | --- | --- |
| Space | 4 px base: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128 | Small steps inside components, large between groups. See [layout.md](layout.md) |
| Size | Control heights, icon sizes, hit target (44 px floor in `--sn-hit`) | Separate from space: a button's height is not a gap |
| Radius | 6, 10, 14, 20, 28, 38 px and a capsule | Inner radius = outer radius minus gap. See [geometry.md](geometry.md) |
| Type | Size, line height and tracking travel together as a style | Tokenise the style, not three loose values. Fluid sizes using `clamp()` do not fit a DTCG `dimension` and are skipped by the script |
| Elevation | Four levels of paired shadows; in dark, an edge of light | Name by level (`elevation.2`), not by blur. See [materials-depth.md](materials-depth.md) |
| Motion | Durations, easings, springs, by role not by look | See the paragraph below |
| Z-index | Named layers: raised 1, sticky 100, overlay 1000, modal 1100, toast 1200 | Numbers live only here; a stray `z-index: 9999` is a missing token |
| Breakpoints | 3 to 5 widths chosen from the content, not from devices | In CSS, container queries make most of them unnecessary |

**Motion tokens.** Name by role (`motion.feedback`, `motion.menu`, `motion.sheet`), as in [motion.md](motion.md). DTCG has `duration` (`{ "value": 160, "unit": "ms" }`) and `cubicBezier`; it has no spring type, so keep a spring as two `number` tokens (`stiffness`, `damping`) or as `$extensions`, and generate the CSS `linear()` form with `springToCSS` in `assets/physics.js`. A reduced-motion variant is another set: durations near zero and springs replaced by fades, chosen by `prefers-reduced-motion` and never by the component.

## 7. Component API design

A good component is small to learn, flexible to compose and hard to misuse.

- **Few props, with defaults that are right.** Every prop is a decision pushed onto the consumer and a case to test. A prop that nobody has used in six months is a candidate for removal.
- **Variants versus booleans.** Use one enumerated prop for exclusive choices (`variant="primary" | "secondary" | "plain"`) and booleans only for independent states (`disabled`, `loading`). Three booleans make eight combinations, most meaningless: `primary secondary danger` has no defined answer.
- **Composition over configuration.** A `Card` with `Card.Header`, `Card.Body` and `Card.Footer` slots survives requirements a `<Card title footerLeft footerRight>` cannot. Slots are children or named props that accept nodes.
- **Controlled and uncontrolled.** Support both for anything with state: `value` and `onChange` for the controlled form; `defaultValue` for the uncontrolled one. Switching between them during a component's life is a bug; warn on it.
- **Hard to misuse.** Make an icon-only button require an accessible name in its types. Make a destructive variant require a confirmation path in its documentation. Make illegal states unrepresentable in the type, not merely discouraged in prose.
- **Platform behaviour is part of the API:** focus handling, key bindings, touch and pointer differences, reduced motion. A component that only works with a mouse is broken, not unfinished.

## 8. Headless behaviour libraries

Behaviour (focus, keyboard, ARIA, positioning, dismissal) is the hardest part of a component to get right and the least visible. Headless libraries ship that behaviour with no styling, so the system supplies only the look.

| Library | What it is | Licence (npm registry, December 2026) |
| --- | --- | --- |
| Radix Primitives | Unstyled React components, one package per widget | MIT |
| React Aria (Adobe) | Hooks and components for behaviour, accessibility and internationalisation in React; the same team publishes React Stately for state | Apache-2.0 |
| Base UI (`@base-ui/react`) | Headless React components and hooks from the MUI organisation, positioned as a successor to MUI's earlier unstyled package | MIT |
| Ark UI | Unstyled components for React, Solid, Vue and Svelte, built on state machines (Zag.js) | MIT |

The licences and the package descriptions were read from the npm registry in the fact-check; React Stately, the Zag.js name and the "successor" positioning rest on memory. Choose on the evidence that matters: coverage of the widgets you need (combobox, date picker, tree), documented accessibility testing, release cadence, and licence. Wrap, do not expose: put the library behind your own component so you can swap it without a migration. The native `<dialog>`, `popover` attribute and `<details>` now cover several widgets with no library (support differs by feature; check each, as of December 2026).

## 9. Accessibility built in

Accessibility is a property of the component, tested once, so every product inherits it. See [accessibility.md](accessibility.md).

- Every component documents its keyboard model, its roles and its focus behaviour, and ships with tests for them.
- Colour pairs are generated to meet contrast, not checked by eye: the generator's tests assert 4.5:1 for text and secondary text on page and surface in both modes, and for the label on the accent (`tests/tokens.test.mjs`).
- Focus rings are a token (`--sn-focus-ring`) and never removed; target size is a token (`--sn-hit`).

## 10. Documentation that gets used

People read documentation to answer one question fast. Write for that.

- **Start with a live example and the code to copy.** Rules come after.
- **Per component:** purpose in one line, when to use it and when to use another, anatomy, variants, states, keyboard and screen reader behaviour, content guidelines, and the props table generated from the types so it cannot drift.
- **Do and don't pairs** with a reason each, drawn from real misuse the team has seen.
- **Tokens page:** every token with its swatch or value, tier, alias target and deprecation status, generated from the same JSON the build reads.
- **A changelog** a person can read: what changed, who is affected, how to migrate.

## 11. Versioning, deprecation and migration

- **Semantic versioning** for the packages. A removed token, a renamed prop and a changed default are breaking; a new variant is minor; a fix is patch. Visual changes that consumers can see are at least minor, and a large one deserves a major (convention).
- **Deprecate before removing.** Mark with `$deprecated` in the token file (a string naming the replacement), a console warning in development for components, and a line in the changelog. Remove after at least one major cycle and a stated date.
- **Ship codemods** for mechanical renames. A migration that needs 200 hand edits will not happen.
- **Never change a token's meaning silently.** If `text-secondary` becomes darker, that is a visible change: announce it.

## 12. Governance and contribution

| Model | How it works | Fits | Risk |
| --- | --- | --- | --- |
| Centralised | A core team designs, builds and ships everything | Early systems, strong brand control | A bottleneck, and a team that no longer sees product needs |
| Federated | Product teams contribute components under the core team's review | Mature systems with trusted teams | Inconsistent quality without clear standards |
| Hybrid | Core owns tokens and primitives; teams own domain components that graduate into the system | Most large organisations | Needs a clear promotion path |

(These three models are common in the design-systems literature; Nathan Curtis's EightShapes writing describes team models of this kind, not rechecked this session.)

- **Publish a contribution path:** a template for a proposal (problem, evidence of reuse in at least two places, design, accessibility notes), a review checklist and a target response time. A contributor who waits three weeks stops contributing.
- **Keep a visible backlog and a public decision log.** A "no" with a reason teaches more than silence.

## 13. Measuring adoption

Measure whether the system is used and whether it helps; do not count components shipped.

| Measure | How | What it tells you |
| --- | --- | --- |
| Token coverage | Scan CSS and code for raw colours, pixel sizes and unknown custom properties | Where the system is bypassed |
| Component coverage | Share of UI built from system components, by repository (static analysis or a build plugin) | Adoption by product |
| Version spread | Which major each product runs | Migration debt |
| Accessibility defects per release | Audits and bug counts for system components versus bespoke ones | Whether built-in accessibility holds |

- Coverage numbers are diagnostic, not targets. A team forced to 100% coverage will contort components; one that tells you why it detached gives you a roadmap.

## 14. Multi-brand systems

A multi-brand system separates structure from skin. Primitives and component tokens vary; semantic names and component behaviour stay identical.

- **Per brand, supply:** accent hue (and from it a scale; see `palette()` in `assets/color.js`), neutral tint, radius scale, display font, and any shape rules. Generate with `node skills/second-nature/scripts/tokens.mjs "<brand colour>" --format dtcg --mode light` once per brand.
- **Keep semantic tokens identical** across brands so a component compiles once and themes at runtime.
- **Resolve at runtime where you can:** a `data-brand` attribute that swaps custom properties, or one stylesheet per brand loaded on demand. Resolve at build time where you must (native apps).
- **Test each brand** for contrast and for the cases a hue breaks: a light yellow accent needs a dark label and a border ([color.md](color.md)). The generator's tests run four accents, including a yellow.
- **Cap the variation.** If every brand can change everything, you have several design systems sharing a name. Decide which axes may differ (colour, radius, font) and which may not (spacing rhythm, motion roles, focus behaviour).

## 15. A system for a small team

Start with tokens and five components, and stop there until a real need says otherwise.

1. **Tokens:** one colour in, a palette out (`tokens.mjs`); one space scale, one radius scale, one type scale, four elevations, motion by role. Commit the generated files.
2. **Five components:** Button, Input (with label and error), Dialog, Menu (or Select), and Toast. Between them they carry most of the behaviour risk. Take Dialog and Menu from a headless library (section 8).
3. **One page of docs:** a single route showing every component in every state, in light and dark. It doubles as the visual test target.
4. **Add by pain:** a component enters when it has been built twice by hand.

## 16. Testing

| Test | Catches | Tools (examples; none run this session) | Cost |
| --- | --- | --- | --- |
| Unit tests on the token build | Wrong output, broken aliases, contrast regressions | The plain `node:assert` suite in `tests/tokens.test.mjs` | Cheap, run on every commit |
| Visual regression | Unintended appearance changes, across modes and brands | Playwright screenshots, Chromatic, Percy (reported) | Moderate; flaky unless fonts, animation and data are fixed |
| Interaction tests | Keyboard, focus, open and close, form behaviour | Testing Library, Playwright, Storybook play functions (reported) | Moderate |
| Accessibility checks in CI | Missing names, low contrast, bad ARIA | axe-core, run in component and page tests (reported) | Cheap; automated checks catch only a share of issues, so keep manual passes |

- Render every component in every state, mode (light, dark, increased contrast) and density in one story page; a screenshot of that page is a regression test.
- Fail the build on a contrast miss in the token tests; this one is cheap and catches the quiet regressions.

## 17. Common failures

| Failure | Looks like | Fix |
| --- | --- | --- |
| A component library with no tokens | Hex values and pixel sizes inside every component | Extract semantic tokens first; then lint for raw values |
| Tokens named after values | `blue-500` used as "link colour"; a rebrand changes 400 call sites | Name by role; keep the value-named tier private |
| Drift between design and code | The Figma file and the package disagree on a radius | One source, generated both ways; a monthly diff |
| The system as a gate | Teams wait weeks, then bypass | A contribution path with a response time |
| Boolean explosion | A prop for every request | Enumerate variants; delete unused props |
| No deprecation path | Breaking changes without warning | Section 11 |

## 18. Sources and what was not checked

Checked this session: the DTCG Format, Color and Resolver modules, version 2025.10 (designtokens.org; announcement of 28 October 2025); Tailwind CSS v4 theme variable and dark mode documentation. Checked in the fact-check (December 2026): the licences of Style Dictionary and the four headless libraries (npm registry); Figma's import rules (help centre); the generator output quoted in sections 4 and 5, rerun and matching. Written from memory, not rechecked: Style Dictionary behaviour; Tokens Studio features and plans; the token structures of Material 3, Fluent 2, Carbon, Polaris, Atlassian, Primer, Spectrum and GOV.UK; Nathan Curtis (EightShapes) on token naming and team models; Brad Frost's Atomic Design (atoms, molecules, organisms, templates, pages) as a way to order components from small to large; the headless libraries' positioning; visual testing and axe-core tool names. Treat all of those as `(reported)` or `(convention)` until confirmed.

## 19. Checks

- [ ] Every colour in the product traces to a semantic token; a search for raw hex values in product code finds only commented exceptions.
- [ ] Token names describe roles (`text-secondary`), not values (`gray-600`).
- [ ] Components reference semantic or component tokens, never primitives.
- [ ] Light, dark and increased contrast are token sets; no component contains a mode branch.
- [ ] The token source is one file set, and every platform file is generated and carries a "do not edit" header.
- [ ] CI regenerates the platform files and fails when the committed output differs.
- [ ] The token tests assert 4.5:1 for text and secondary text on page and surface in both modes, and for the label on the accent.
- [ ] DTCG files declare `$type` on every token (own or inherited) and every alias resolves.
- [ ] Each component documents keyboard model, roles and states, and has an interaction test for them.
- [ ] No component accepts three or more mutually exclusive booleans; exclusive choices are one enumerated prop.
- [ ] Deprecated tokens carry `$deprecated` with a replacement, and the old name still resolves for a full major cycle.
- [ ] A story or docs page renders every component in every state, mode and density, and is the visual regression target.
- [ ] Adoption is measured (token coverage, detach rate, version spread) and reviewed on a schedule.
