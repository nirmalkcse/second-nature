# Working in Figma and handing off to code

*How to set up a Figma file so it maps cleanly to code, how to hand it to a person or an agent, and how to check the build against it.*

[systems.md](systems.md) covers tokens, components and the build pipeline that a Figma file feeds; [consistency.md](consistency.md) gives the token tiers. Here the focus is the file: structure, auto layout, components, variables, type, effects, prototypes, Dev Mode and the Figma MCP server, plus design QA. Feature names and plan limits were checked against Figma's help centre and developer documentation in December 2026 where marked; what could not be confirmed says so. Corner geometry is in [geometry.md](geometry.md), motion in [motion.md](motion.md), gestures in [gestures.md](gestures.md).

## Contents

1. File structure and naming
2. Auto layout as the default
3. Constraints, layout guides and the grid
4. Components, variants and properties
5. Variables and styles
6. Mapping variables to code tokens
7. Type setup
8. Effects: what becomes CSS and what does not
9. Corner smoothing
10. Prototyping, and when to prototype in code
11. Dev Mode, Code Connect and annotations
12. The Figma MCP server and coding agents
13. Building from a Figma file with an agent, step by step
14. Design QA: comparing a build with the file
15. Accessibility in Figma
16. A designer's quality checklist before handoff
17. What Figma cannot express
18. Plans, seats and what was not confirmed
19. Checks

## 1. File structure and naming

| Level | Convention | Why |
| --- | --- | --- |
| File | One per product area, plus one library file for the system | Library files publish to others; product files consume them |
| Page | `Cover`, `Foundations`, `Components`, `Flows`, `Archive`; one page per flow in big files | Pages load lazily, and a clean order lets an agent or developer find things |
| Section or frame | One frame per screen state, named `Area / Screen / State` | Names appear in Dev Mode and in the MCP outline |
| Layer | Name by purpose (`CardContainer`, `ProductImage`), not `Frame 482` | Figma's own MCP guidance asks for purpose-based names so the agent can map them to code |
| Component | `Category / Name`, with variants as properties, not as names | The slash builds the asset menu; properties carry the variants |

- Keep every screen at a real device frame width (390 px for a phone, 1440 px for a desktop layout, as a working choice, not a rule), and give each frame the same name pattern.
- Put exploration in `Archive` or a branch, and mark only finished frames. A file with 30 orphaned variants of a screen gets built wrongly.

## 2. Auto layout as the default

Treat every container as auto layout. A frame with children placed by hand is a drawing; a frame with auto layout is a layout, and it is the only thing that maps to flexbox or grid in code.

| Figma setting | CSS or native idea | Rule |
| --- | --- | --- |
| Direction (horizontal, vertical) | `flex-direction` | One direction per container; nest for two dimensions |
| Gap (item spacing) | `gap` | Use a space token. "Auto" gap is `space-between` |
| Padding | `padding` | Token values only; the same on all sides unless the design says otherwise |
| Alignment | `align-items`, `justify-content` | Set it; do not rely on children's positions |
| Hug contents | `width: fit-content` | For buttons and chips: they grow with their label |
| Fill container | `flex: 1`, `width: 100%` | For anything that should stretch with its parent |
| Fixed width or height | `width`, `height` | Use sparingly; a fixed size is a place where translation breaks |
| Min and max width or height | `min-width`, `max-width` | Set a max on text blocks (about 65 characters) and a min on buttons |
| Wrap | `flex-wrap: wrap` | For tag lists and card rows that reflow |
| Absolute position inside auto layout | `position: absolute` | For badges and close buttons that sit outside the flow; set constraints on them |
| Clip content | `overflow: hidden` | Off by default for shadows; on for images |

- **Resize test:** drag the frame wider and narrower, and lengthen the longest label by 50 per cent. If anything overlaps, clips or leaves a gap, the constraints are wrong. This one test finds more defects than any review.
- **Grid auto layout** is a third flow, beside horizontal and vertical (documented in Figma's help centre: cells at the intersections of rows and columns, fractional `fr` tracks, children spanning cells, no wrapping). It maps to CSS grid. It is newer than the other flows and its sizing options have been extended since launch (a Config 2025 forum thread reports Hug and `fr` tracks being added), so check the current help article for what your plan's version offers. Use it for card grids and dashboards; use flex for everything else.

## 3. Constraints, layout guides and the grid

Constraints (left, right, left and right, centre, scale; top, bottom and so on) apply to children of frames that are not auto layout, and to absolute-positioned children inside auto layout. They say how a layer follows its parent when the parent resizes. Use them for overlays, pinned bars and decorative layers.

- **Layout guides** (columns, rows, grid) are for design-time alignment. Figma renamed the "layout grid" to "layout guide" in May 2025; it is a different feature from the grid flow in auto layout (Figma's help centre, confirmed December 2026). Both names persist in older files and articles.
- **4 or 8 point grid.** Use a 4 px base for space, with 8 px as the usual step between groups, and sizes that are multiples of 4 (the library's scale in `assets/tokens.css` starts at 4). Set Figma's nudge amounts to 1 and 8 (Preferences, Nudge amount) so arrow keys respect it; this is a convention, not a requirement.
- **Columns:** 4 on a phone, 8 on a tablet, 12 on a desktop (convention), with margins from `--sn-gutter` and a gap from the space scale. Content blocks snap to columns; text measure does not need to.

## 4. Components, variants and properties

| Property type | Controls | Maps to |
| --- | --- | --- |
| Variant | A named axis (`size`, `intent`, `state`), values in a component set | An enumerated prop |
| Boolean | Show or hide a layer | A boolean prop or a conditional slot |
| Text | A string in a text layer | A `children` string or a label prop |
| Instance swap | Replace a nested component (an icon) | A slot or a component-typed prop |

- **Build variants as properties**, not as one component per combination. `Button` with `intent=primary|secondary|plain`, `size=sm|md|lg` and `state=default|hover|pressed|focus|disabled` is one component.
- **Expose nested properties** (a button's icon swap or label text) on the parent so a designer need not open the child. This keeps an instance's overrides to a short, named list.
- **Match code names:** property names and values mirror prop names and enumerations in the code library. A designer writing `intent=danger` and a developer writing `variant="destructive"` is the first drift.
- **Every state exists as a variant:** default, hover, pressed, focus, disabled, loading, error where they apply. Focus has its own ring.
- **Never detach an instance** to make a one-off change. A detached component is a copy that will not receive updates; request a variant or a slot instead (section 13 of [systems.md](systems.md) treats a detach as a signal to ask about).
- **Publishing a library to other files needs a paid plan** (Figma's help centre: publishing component sets to a library requires a paid plan; using variants in a file is available on all plans).

## 5. Variables and styles

Variables are named values that can change by mode. Styles are saved bundles of properties.

| Use | Variables | Styles |
| --- | --- | --- |
| Colour | Yes: primitives, semantic, and per-mode values | Legacy only; keep for gradients and multi-fill if needed |
| Number (space, radius, size) | Yes | No such style |
| String and boolean | Yes (labels per mode, a visibility flag) | No |
| Typography | Variables for individual fields where supported; text styles for the bundle | Yes: text styles hold family, size, weight, line height, tracking together |
| Effects (shadows) | Not as one value | Yes: effect styles |
| Layout guides | Not variables | Grid styles |

- **Types (Figma's help centre, overview of variables, read December 2026):** colour, number, string and boolean, plus timing (a duration in milliseconds) and easing (a curve or spring), which Figma Motion presets and keyframes use. Text takes number variables for size, numeric weight, line height, letter spacing and paragraph spacing, and string variables for family and named style. A collection holds up to 5,000 variables.
- **Collections and modes:** a collection groups variables; a mode is a column of values (light and dark, or comfortable and compact, or a brand). A variable has one value per mode. Modes need a paid plan, and the number of modes per collection depends on the plan (Figma's help centre says so but did not state the numbers on the page checked; look at the pricing page).
- **Aliasing:** a variable's value can point at another variable. This is how tiers work.
- **Scoping:** limit each variable to the properties where it belongs (colour variables to fill, stroke or text; space variables to gap and padding), so the picker shows only the right ones. This is a Figma feature (documented under creating and managing variables; details not rechecked).
- **Code syntax:** a variable can carry a name per platform (web, Android, iOS) that Dev Mode shows in place of the Figma name. Set it to the exact custom property or token path (`var(--sn-accent)`).

**The three tiers in Figma**

| Collection | Contents | Modes | Notes |
| --- | --- | --- | --- |
| `Primitives` | `neutral/1` to `neutral/12`, `accent/1` to `accent/12`, `space/4`, `radius/md` | One (`value`) for space and radius; light and dark for colour if the primitives differ | Hidden from publishing; scoped to nothing |
| `Semantic` | `page`, `surface`, `text`, `text-secondary`, `border`, `accent`, `on-accent`, `success`, `warning`, `danger` | `light`, `dark` (add `contrast` if needed) | Every value is an alias of a primitive |
| `Component` | `button/height`, `card/padding` | Optional: `comfortable`, `compact` | Only where a component needs its own value |

Slash-separated names create groups in the variable list. Keep the semantic names identical to the code's.

## 6. Mapping variables to code tokens

The mapping must be mechanical: one Figma variable path equals one token path equals one custom property.

| Figma variable | DTCG path | CSS |
| --- | --- | --- |
| `Semantic / accent` | `semantic.accent` | `--sn-accent` |
| `Primitives / neutral / 11` | `color.neutral.11` | `--app-neutral-11` (with `--prefix app`) |
| `Primitives / space / 4` | `space.4` | `--sn-space-4` |

**Importing and exporting.** Figma's help centre ("Modes for variables", read December 2026) documents native import and export of variables as JSON in the DTCG format. Supported on import: colour (only the sRGB and HSL colour spaces), dimension (`px` only), font family (one name, no arrays), duration (`s` only), number (a boolean if `$extensions` carries `com.figma.type: "boolean"`), and a string type that Figma accepts though the spec does not define it. Nested group names become slash-separated variable names; if two tokens collapse to the same name, only the first imports. Dropping several files onto a new collection makes each file a mode, and variables are created only for tokens present in every file with the same type; "Import mode" on an existing mode updates variables whose names and types match. "Export mode" and "Export modes" write one mode or all of a collection. Composite types (shadow, typography, border) are not in the table; forum posts say the export rolled out gradually from December 2025 and omits some fields (reported). The article names no plan or seat beyond the paid plans that modes need.

Practical consequences for this library's output:

```bash
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format dtcg --mode light --srgb > tokens.light.json
node skills/second-nature/scripts/tokens.mjs "#D11F41" --format dtcg --mode dark  --srgb > tokens.dark.json
node skills/second-nature/scripts/tokens.mjs --scale space > space.json
```

- Import `tokens.light.json` and `tokens.dark.json` as two modes of one collection. Keep `--srgb`: without it the generator writes OKLCH objects (`colorSpace: "oklch"`), and Figma's stated import supports only sRGB and HSL. With it each colour is `{ "colorSpace": "srgb", "components": [r, g, b], "alpha": 1, "hex": "#rrggbb" }`, components from 0 to 1, which is the form the help article describes. Nothing is lost: every generated colour is already inside the sRGB gamut. The output was checked against the format here and not imported into Figma, so try one file first. `--hex` writes plain hex strings (the pre-2025.10 form) for importers that reject the object.
- Semantic tokens are written as aliases (`{color.neutral.1}`). The help article's own example uses a same-file reference of that form, and cross-collection aliases travel in a `com.figma.aliasData` extension; confirm on one imported variable that it arrived as an alias.
- The scale files use `px` for space and radius, which Figma's import expects. `--scale type` yields `rem` values, which the import's stated `px`-only rule would not accept: convert them (1 rem = 16 px as a working assumption) before importing.
- **Plugins** cover gaps: Tokens Studio (a plugin and sync service with its own JSON, branches and Git sync; some features paid) and TokensBrücke (exports DTCG, can run through the REST API) are both listed in Figma's community plugin directory (reported; neither tested here).
- **REST API:** Figma's variables REST API exists for reading and writing variables, but is limited to Enterprise organisations (from memory; not rechecked). Do not design a pipeline around it unless you have confirmed your plan.
- Treat the repository file as the source of truth and Figma as a consumer, or the reverse, but pick one (section 5 of [systems.md](systems.md)).

## 7. Type setup

- **Text styles** hold family, size, weight, line height, tracking and case. Name by role (`Body / Regular`, `Title 2 / Semibold`) to match code tokens, with size, leading and tracking set together (see [typography.md](typography.md)).
- **Variable fonts:** Figma exposes the weight axis and, for fonts that offer them, other axes (width, optical size). Set them in the style, and know the code needs the same font file and `font-variation-settings` or `font-weight` ranges.
- **Line height:** set as a number (px) or percentage, never "Auto" for a design that must match code. "Auto" uses the font's own metrics, which differ between the design tool and the browser for some fonts.
- **Vertical trim:** Figma's text setting is named "Vertical trim" with the option "Cap height to baseline" (it trims the text box to the cap height at the top and the baseline at the bottom). CSS has an equivalent in `text-box-trim` and `text-box-edge` (Chromium and Safari support them; Firefox did not, from memory, as of December 2026; verify before depending on them). With neither, a trimmed Figma box and a CSS box will be several pixels apart.

**Why Figma's line boxes differ from CSS.** CSS places a line box of `line-height` around each line and puts half the extra leading above and below the glyphs; first-line text therefore sits inside its box with leading above it. Figma draws a text layer whose box is the same height, but trimming, font metric sources (ascent, descent and line gap from different font tables, which can disagree), rounding of fractional line heights, and the default for a text layer's top and bottom differ. The result is a one to several pixel shift of text inside its box, and unequal spacing above and below text in a button or a badge. Fix it in the design with explicit line heights and vertical trim on single-line labels, and check the build against the file by overlaying, not by trusting the numbers (section 14).

## 8. Effects: what becomes CSS and what does not

| Figma | CSS | Note |
| --- | --- | --- |
| Drop shadow (x, y, blur, spread) | `box-shadow` | Same four values; the colour carries opacity. Stack two for the library's contact plus ambient pair |
| Inner shadow | `box-shadow: inset ...` | Direct |
| Layer blur | `filter: blur()` | Figma's blur value and CSS's radius are not the same scale: CSS `filter: blur(r)` takes a standard deviation. Compare on screen (reported: a factor of about 2; not measured here) |
| Background blur | `backdrop-filter: blur()` | Same caveat; add `saturate()` for materials ([materials-depth.md](materials-depth.md)) |
| Blend modes | `mix-blend-mode`, `background-blend-mode` | Most map; check Safari rendering |
| Stroke inside | `border` or `box-shadow: inset 0 0 0 1px` | CSS borders sit inside the box |
| Stroke outside or centred | `outline`, or `box-shadow` with a spread | CSS has no centred border |
| Multiple fills | Layered `background` | Direct; gradients map to `linear-gradient` and `conic-gradient` |
| Gradients | CSS gradients, in OKLCH with `in oklch` | Figma interpolates in sRGB; the CSS result can look different, so compare |
| Noise, texture, glass and other newer effects | No direct equivalent | Reported as added in 2025; not confirmed in detail. Export the result as an image or rebuild in CSS or a shader; say so in an annotation |
| Corner smoothing | `corner-shape: squircle` or an SVG path | Section 9 |

- Dev Mode's code panel gives CSS for effects, but treat it as a starting point: it will output `filter: blur(Npx)` straight from the Figma number.

## 9. Corner smoothing

Figma's corner radius has a smoothing setting from 0 to 100 per cent, set in the corner radius panel, and an "iOS" preset that sets 60 per cent (documented in Figma's help centre; the Plugin API's `cornerSmoothing` is 0 to 1, where 0.6 is described as matching the iOS 7 app icon shape). Smoothing applies to the whole shape, not individual corners, and a forum report says it has no visible effect on a pill whose radius is half the height (reported).

- **The handoff gap:** Dev Mode's code panel exports a plain `border-radius` and, per a forum thread, the smoothing value does not carry into generated code (reported; may have changed). Annotate every smoothed element: "continuous corners, 60 per cent".
- **In code:** use `corner-shape: squircle` where the browser draws it (Chromium only as of December 2026 per this library's [geometry.md](geometry.md); fallback: an ordinary `border-radius`), an SVG path built with `continuousCornerPath()` from `assets/squircle.js` for the web, and `.continuous` corner style in SwiftUI's `RoundedRectangle` and `UIView` `cornerCurve = .continuous` on Apple platforms. The maths and the exact mapping of Figma's percentage to a path are in [geometry.md](geometry.md#2-the-maths).

## 10. Prototyping, and when to prototype in code

Figma prototypes connect frames with triggers (click, hover, drag, while pressing, after delay) and actions (navigate, open overlay, swap, scroll to, set variable, conditional).

- **Smart animate** matches layers across frames by name and hierarchy and animates the differences (position, size, colour, opacity, rotation). Name matching layers identically in both frames, and keep their parent structure the same, or they will cross-fade instead of moving.
- **Easing and springs:** Figma offers preset curves and four spring presets (Gentle, Quick, Bouncy, Slow, per its help centre) and custom springs, either time-based or physics-based (stiffness, damping, mass). Figma's two help articles differ on whether custom curves can be saved. The variables overview now lists timing and easing variable types for Figma Motion presets and keyframes, which supports the newer article; whether a prototype transition can bind to one was not checked in the product.
- **Variables in prototypes** (a paid-plan feature per Figma's help centre: Professional, Education, Organization, Government and Enterprise): set and compare variables, and use conditionals, so a toggle, a counter or a form with validation can be prototyped without a frame per state.
- **Limits compared with real code:** a prototype is a sequence of fixed transitions. It has no interruptible motion (a tap during a transition does not redirect it from the current velocity), no real gesture tracking, no real data, no real text input, no layout under load, no performance, and no system settings (reduced motion, text size, dark mode switching live). See [motion.md](motion.md) and [gestures.md](gestures.md).

| Prototype in | When | Why |
| --- | --- | --- |
| Figma | Flow, structure, sequence, content, stakeholder review | Fast and cheap to change; everyone can open it |
| Code (HTML and CSS, a few lines of JavaScript) | Any motion that responds to touch, spring feel, scroll behaviour, input, loading and error states | Only code can be interrupted, dragged, or felt on a device |
| Both | Complex features | Figma for the flow, a coded prototype for the one interaction that carries the product |

If the question is "does this feel right", a prototype that cannot be touched cannot answer it. Use the springs in `assets/physics.js` and test on a phone.

## 11. Dev Mode, Code Connect and annotations

Dev Mode is Figma's view for developers: inspect measurements and styles, copy code, see variables, read annotations, and filter to frames marked ready.

- **Inspect:** shows size, spacing, colour and type for a selection, with the variable name (or code syntax if you set one) in place of raw values. A designer should open Dev Mode on their own file before handoff to see what a developer sees.
- **Ready for dev status:** a status you set on components, frames and sections to say a design is final. Per Figma's help centre it is available on every plan that includes Dev Mode; the "Completed" status is limited to Organization and Enterprise plans; changing statuses needs a Full or Dev seat. The ready-for-dev view is visible with a View seat; the focus view needs a Full or Dev seat.
- **Annotations:** notes and measurements attached to layers. Adding them needs a Full seat and edit access; viewing needs a Full or Dev seat (Figma's help centre). Use them for behaviour the visuals do not show: what happens on error, which element receives focus, what animates and how.
- **Code Connect** links a Figma component to its code component and the props to variants, so the code panel shows the team's real component and usage rather than generated CSS. Per the help centre it is available to Dev or Full seats on the Professional, Organization and Enterprise plans; on Professional only one framework can be active at a time. It is set up in the repository through a CLI or through the Dev Mode interface (the help centre describes both; not tried here).

## 12. The Figma MCP server and coding agents

The Figma MCP server gives an AI coding agent structured access to a Figma file. Checked this session against Figma's developer documentation (the tools list; the "MCP server best practices" help article).

**What it exposes (names from the tools page)**

| Tool | Does | Notes |
| --- | --- | --- |
| `get_design_context` | Design context and generated code for a layer or selection | The main tool; defaults to React with Tailwind unless the prompt says otherwise |
| `get_variable_defs` | Variables and styles used in a selection (colours, spacing, type) | Use to get exact token names and values |
| `get_metadata` | A light XML outline of a selection | Start here for a large design, then fetch context for parts |
| `get_screenshot` | A screenshot of a selection | Use as the visual ground truth |
| `get_code_connect_map` | Code Connect mappings for selected instances | Tells the agent which code component to reuse |
| `add_code_connect_map` | Maps a Figma component to a code component | A write tool |
| `search_design_system` | Searches libraries for components, variables, styles | Remote server only |
| `get_libraries` | Lists libraries attached to a file | Remote server only |
| `download_assets` | Exports assets, up to 20 nodes per call | Remote server only |
| `get_motion_context` | Keyframe animation data with CSS or motion snippets | Not for interactions Figma cannot express (section 17) |
| `use_figma`, `send_code_to_figma`, `html_to_figma`, `generate_figma_design` | Write to Figma: create or edit content, send code or live UI to Figma | Remote only; some need edit access or specific clients |
| `create_design_system_rules` (an MCP prompt) | Writes a rules file so the agent builds in your conventions | Run once per codebase |

The page listed more than 40 tools when re-read in December 2026, including FigJam, generative plugin, shader, comment and Weave tools (Weave needs a separate paid account). Most are remote-only; `create_branch` needs an Organization or Enterprise plan; on Professional, only one framework can be active at a time. The desktop server supports prompting from your current selection; on the remote server, give the agent a link to the frame or layer. Rate limits exist but were not read. Tools were added quickly through 2026: ask the agent to list what the connected server actually offers.

**How an agent should use it**

1. Fetch the outline first (`get_metadata`), then design context for one section at a time. Whole-page requests are slow and incomplete (Figma's best-practice guidance).
2. Fetch variables (`get_variable_defs`) and use those names; never copy a raw hex from the generated code.
3. Check Code Connect: if the component is mapped, import the real one. If not, look in the codebase before writing a new one.
4. Treat generated code as a sketch of structure. Rewrite it to the project's components, tokens, styling system and file layout.
5. Take a screenshot, build, and compare (section 14).

## 13. Building from a Figma file with an agent, step by step

1. **Prepare the file** (section 16): auto layout everywhere, components with properties, variables bound, layers named, every state drawn, annotations on behaviour. The agent can only be as good as the file.
2. **Give the agent the rules once:** run `create_design_system_rules` or write the conventions into `CLAUDE.md` or an equivalent rules file: which components to use, where files go, tokens only, no raw values, the styling system, the test setup.
3. **Name the target:** the framework, the folder, and whether to edit an existing file or create one. Ask for one section, not the screen.
4. **Ask for tokens first:** have the agent run `get_variable_defs` and check that each name exists in the codebase's tokens. Missing ones are a finding for the designer or the token owner, not a licence for hex values.
5. **Build the section with real components,** then the states (hover, focus, disabled, loading, error, empty) that the file shows.
6. **Run the app and look.** Open the build at the frame's width and compare with the screenshot (below).
7. **Resize and stress:** narrow to 320 px, widen to 1440 px, lengthen labels by 50 per cent, switch to dark, turn on increased text size and reduced motion.
8. **Check the keyboard and focus by hand:** tab order, visible focus, Escape closes overlays, the first focus lands where the annotation says.

**What to check by eye afterwards (an agent will say "done" at a plausible result):** spacing rhythm (gaps match the scale, not roughly), type (size, weight, leading, line breaks), alignment of text baselines in rows, icon size and optical weight, corner radii and concentricity, shadows and borders (present, not doubled), colour in dark mode, the loading and empty states the file shows, the behaviour at narrow widths, and anything that animates.

## 14. Design QA: comparing a build with the file

| Method | How | Catches |
| --- | --- | --- |
| Overlay | Put the Figma export (PNG at 1x) at 50 per cent opacity over the browser screenshot at the same width and device pixel ratio | Position, size and wrap differences of more than a pixel or two |
| Side by side, zoomed | Same region at 200 per cent in both | Type weight, icon weight, borders, shadows |
| Measure in Dev Mode | Compare spacing and size numbers with computed styles in the browser | Token mismatches, wrong gaps |
| Token audit | Search the code for raw colours and pixel values | Bypassed tokens |
| State sweep | Walk every state in the file's variant list | Missing hover, focus, disabled, error |

**Checklist for a QA pass**

- [ ] Same width: build at the frame width, device pixel ratio 2, before comparing.
- [ ] Spacing: every gap and padding equals a token value in the file.
- [ ] Type: family, size, weight, line height, tracking and wrapping match; no faux bold or italic.
- [ ] Colour: every colour is a semantic token; dark mode checked against the dark mode of the file.
- [ ] Corners and strokes: radius, smoothing and stroke position (inside, outside) match.
- [ ] Icons: size, stroke weight, and alignment to text baseline or centre.
- [ ] States: all variants exist and behave; focus ring visible.
- [ ] Responsive: behaviour at 320, 768 and 1440 px matches the annotations.
- [ ] Motion: durations, easing and the interruption behaviour match the written spec (section 17).
- [ ] Accessibility: contrast, names, focus order, reduced motion.

Differences of a pixel from text metrics (section 7) are expected; larger ones are defects. Decide the tolerance before the pass (a working choice: 1 px for text boxes, 0 for spacing and borders).

## 15. Accessibility in Figma

- **Contrast:** check text against its background at the final colour, including over images and in dark mode. Figma's own tooling for this has changed over time and was not rechecked: use a plugin or paste values into `node skills/second-nature/scripts/palette.mjs --check <text> <background>`. Targets: 4.5:1 for body text, 3:1 for large text and interface parts (WCAG 2.2, SC 1.4.3 and 1.4.11).
- **Do not use colour alone** for state, error or selection (WCAG 2.2, SC 1.4.1): draw the icon and the text.
- **Target size:** controls at least 24 by 24 CSS px, and 44 px as this library's floor (WCAG 2.2, SC 2.5.8 sets the 24 px minimum).
- **Focus:** draw the focus state as a variant, with a visible ring at least 2 px thick and 3:1 against neighbouring colours. WCAG 2.2 requires a visible indicator (SC 2.4.7, AA) and 3:1 for interface parts against adjacent colours (SC 1.4.11, AA); the 2 px perimeter and a 3:1 change between focused and unfocused states are SC 2.4.13, Focus Appearance (AAA). SC 2.4.11 is Focus Not Obscured: annotate sticky bars and overlays so they never fully hide the focused element.
- **Annotations to add:** the accessible name for each icon-only control, the heading level of each title, the landmark roles of each region, the focus order (a numbered list on the frame), the element that receives focus when an overlay opens and where focus returns, and the live-region message for dynamic updates. Figma's annotation feature, with a Full seat, is the place (section 11).
- Link to [accessibility.md](accessibility.md) for the full standard.

## 16. A designer's quality checklist before handoff

- [ ] Every screen has every state: default, hover, pressed, focus, disabled, loading, empty, error, success.
- [ ] Every screen exists at phone, tablet and desktop widths, or has an auto layout that is demonstrably responsive (resize test passed).
- [ ] Real content: real names, long and short strings, a missing image, a long German word, an empty field; no "Lorem ipsum" in finished frames.
- [ ] Light and dark are both drawn, by switching the variable mode, not by recolouring.
- [ ] Every colour, space, radius and type value is a variable or style; no unbound values (Figma's selection filters and plugins can list them).
- [ ] Every component is an instance; none is detached.
- [ ] Layer names are by purpose; hidden and empty layers are deleted.
- [ ] Annotations cover behaviour, focus order, names, responsive rules and animation.
- [ ] Interactions that Figma cannot show are written down (section 17).
- [ ] Frames marked Ready for dev are the final ones; drafts are on another page.
- [ ] Assets (icons, images) are exported or marked for export in the right formats and sizes.

## 17. What Figma cannot express

| Behaviour | Why Figma cannot show it | How to specify it in words |
| --- | --- | --- |
| Interruptible motion | A transition plays to its end | "A tap during the transition redirects from the current position and velocity; no restart." See [motion.md](motion.md) |
| Gesture response | No continuous tracking of a finger | State the thresholds: distance, velocity, rubber-banding, what commits. See [gestures.md](gestures.md) |
| Springs by feel | A preset is not your spring | Give stiffness and damping (or duration and bounce) and link the token; test in code |
| Real performance | No load, no frame budget | "Must hold 60 fps on a mid-range phone; no layout in the animation" |
| System settings | No live reduced motion, text size, contrast | "With reduced motion: fade 100 ms, no movement." "At 200 per cent text, rows grow; nothing truncates" |
| Real data | Fixed content | State maximum lengths, truncation rules, empty and error content |
| Input behaviour | No real keyboard or IME | Key bindings, validation timing (on blur), focus order |
| Scroll behaviour | Basic scrolling only | "Header collapses over 80 px; content has momentum; position restored on back" |

Write each as a short spec next to the frame, in the form: trigger, response, timing or physics, interruption, reduced-motion alternative.

## 18. Plans, seats and what was not confirmed

| Feature | Confirmed requirement (December 2026) | Source |
| --- | --- | --- |
| Using variants | All plans | Figma help centre |
| Publishing component sets, publishing variables to libraries | Paid plan (Professional and above) | Figma help centre |
| Variable modes; variables in prototypes | Professional, Education, Organization, Government, Enterprise | Figma help centre |
| Ready for dev status | Every plan with Dev Mode; Completed status: Organization and Enterprise | Figma help centre |
| Changing statuses, Code Connect | Full or Dev seat | Figma help centre |
| Adding annotations | Full seat with edit access | Figma help centre |
| Code Connect | Professional, Organization, Enterprise (one framework at a time on Professional) | Figma help centre and developer docs |
| `create_branch` (MCP) | Organization and Enterprise | Figma developer docs |

Not confirmed this session: the number of modes per collection on each plan; the plan and seat requirements of native variable import and export; an actual import of the `--srgb` output (it was checked against the documented format only), and whether the importer reads the `hex` field of an OKLCH colour or a plain hex string; the variables REST API plan limit; the seat rules for Dev Mode statuses, annotations and Code Connect, which stand as the author read them and were not re-read in the fact-check; current rate limits of the MCP server; the status of noise, texture and glass effects; the CSS blur scale conversion; vertical-trim support in Firefox; and the current behaviour of Dev Mode's code for corner smoothing. Treat every one as unverified until tested in your own file.

Sources: Figma help centre (variables, modes, import and export, grid auto layout, Dev Mode, Code Connect, corner radius and smoothing, prototype easing and springs, MCP best practices); Figma developer documentation (MCP server tools and prompts); Figma Plugin API reference (`cornerSmoothing`, leading trim); WCAG 2.2.

## 19. Checks

- [ ] Every container in the file is auto layout, and a resize test (narrower, wider, 50 per cent longer labels) breaks nothing.
- [ ] Layers are named by purpose and no hidden layers remain on handed-off frames.
- [ ] Components use properties (variant, boolean, text, instance swap) whose names match the code's prop names.
- [ ] No frame uses an unbound colour, space, radius or text value; all are variables or styles.
- [ ] The variable collections follow the three tiers, with semantic names identical to the code tokens.
- [ ] Variable code syntax is set so Dev Mode shows the real custom property names.
- [ ] Dark mode is the same frames under a different variable mode, and has been looked at.
- [ ] Smoothed corners and any effect with no CSS equivalent carry an annotation.
- [ ] Behaviour Figma cannot show (interruption, gestures, reduced motion, text zoom) is written beside the frame.
- [ ] Focus order, accessible names and the focus target of each overlay are annotated.
- [ ] Frames for development are marked Ready for dev; exploration is on another page or branch.
- [ ] After a build, an overlay at the frame width shows differences under the agreed tolerance and every state has been walked.
