<img src="gallery/bands/tour.webp" width="100%" alt="">

# The whole tour

Everything the [front page](../README.md) leaves out: what each part does, what it costs, and how to put it to work. On this page `sn` stands for `node bin/sn.mjs`.

[What a check looks like](#what-a-check-looks-like) · [With it and without it](#with-it-and-without-it) · [Changing an organisation's look](#changing-a-whole-organisations-look) · [Moving, 3D and patterns](#and-nothing-else-has-to-look-like-it) · [What it does for you](#what-it-does-for-you) · [What it costs](#what-it-costs-and-what-keeps-that-down) · [Install](#install-and-begin) · [What it stands on](#what-it-stands-on)

## What a check looks like

`sn look` steps back from the wall: eyes half closed, no colour, very small. It names what is seen first, what is wrong and what to try next.

```text
$ sn look poster-10.html --kind poster

STOPPED   poster-10.html   a poster, 900 × 1273
  fix     contrast: 8 lines are too faint: "Kestle Ferries, Kestle
          Quay. We…" at 1.1:1 where 4.5:1 is needed.
  fix     collide: "erries!!" and "IMPORTANT NOTICE" lie on top of
          each other, and so do 2 more. Move one of them.
  look    faces: 3 typefaces: georgia, arial, times new roman.
          Each one needs a job.
  next    Give it room: Set the margins first and equal at the sides.
          Then give the first stop the most space of all. …
```

Measuring finds faults, not greatness: nothing stops the 50, and nobody would remember it. So `sn judge` hands the work to somebody who did not make it, in blind pairs, both ways round, mixed with work whose place is already set, such as [the four posters on the front page](../README.md#then-something-has-to-say-no). It answers with a place and how sure it is, or says that it cannot tell. The scale goes on to 90, for work that others copy. Only people and time can give that.

## With it and without it

Four briefs it had never seen, the same model, once without Second Nature and once with it. Here is a brief it won and the brief it lost.

<a href="../benchmark/RESULTS.md"><img src="gallery/trial.webp" width="100%" alt="Two pairs of designs. A borewell banner: the one made with Second Nature, where the 1 of 180 is the pipe, was chosen by four judges of four. A kitchen screen: the one made without it, a van and two pots in flat colour, was chosen by four of four over words laid on pictures of food"></a>

The kitchen screen put words on pictures of food, for a cook who looks up from two metres away. The card for working screens now warns of that. Over all four briefs, work made with it was chosen 10 times to 6. That is a hint, not a proof: the judges were AI models, and working this way took about a fifth more tokens. [All four briefs, and what the losses taught](../benchmark/RESULTS.md).

## Changing a whole organisation's look

<a href="../skills/second-nature/references/rebrand.md"><img src="gallery/rebrand.webp" width="100%" alt="The same ferry company before, as Northway, a blue page with three cards; and after, as Kestle, one large sailing time cut by the waterline"></a>

A new logo takes a day to upload. The old one stays alive for years in invoices, slides, doors and code. One file, `brand.json`, holds every decision: marks, colours, faces, words, themes, and the day each old thing must be gone. From it come web and print themes, PowerPoint and Word templates, logo files, a guide and the list of what to switch, in order. Then it goes looking for what was missed. One of the pages it found:

```text
$ sn brand scan old/ --brand brand.json

The old brand is still in 3 of 4 places.
tickets.html
  fail    The mark logo/kestle.svg is stretched by 46% in width.
  fail    #0a2945 is nearly ink, and is not it (1.4 away). It is
          used 10 times, for words. Use #082542.
  fail    The brand never writes "apologise for any inconvenience".
  look    Here is a retired mark, old/northway-2016-roundel.svg.
          Allowed until 30 June 2029.
```

## And nothing else has to look like it

<img src="gallery/motion.webp" width="100%" alt="Four short scenes: a coffee pot comes apart into its nine parts; a heron strikes and swallows a fish; washing blows on a line; a post van drives into the lens at sunset and becomes a night train">

Each of these is one HTML file that draws itself as you watch, with no video and no 3D model to load. This film of them plays twice and stops, because a page should.

<table>
<tr>
<td width="33%"><a href="../demo/sill.html"><img src="gallery/sill.webp" alt="A glass of water, a pear, an egg and a bowl in evening sun"></a><br><b>Ray tracing.</b> One window sill at four times of day.</td>
<td width="33%"><a href="../demo/heron.html"><img src="gallery/heron.webp" alt="A drawn heron standing in still water among reeds"></a><br><b>2D character.</b> Touch the water and it comes to see what moved.</td>
<td width="33%"><a href="../demo/street.html"><img src="gallery/street.webp" alt="Twelve shop signs, each one shape on one colour"></a><br><b>Logos.</b> Walk away until each is 16 pixels high.</td>
</tr>
<tr>
<td><a href="../demo/letter.html"><img src="gallery/letter.webp" alt="A man writes a letter by lamplight in a kitchen in 1953"></a><br><b>Scroll story.</b> One letter crosses Ireland in a night.</td>
<td><a href="../demo/moka.html"><img src="gallery/moka.webp" alt="A coffee pot and a cup on a green table"></a><br><b>3D.</b> Modelled in code. Turn it, take it apart, pour it.</td>
<td><a href="../demo/line.html"><img src="gallery/line.webp" alt="Washing blowing on a line above a field"></a><br><b>Cloth and wind.</b> A forecast that dries your washing.</td>
</tr>
</table>

<a href="../skills/second-nature/scripts/pattern.mjs"><img src="gallery/patterns.webp" width="100%" alt="Ten repeats: ikat, a block print of leaves and berries, combed marbling, sashiko stitches, terrazzo, houndstooth, engraved lines, a knot, a tartan check and stepped stitches"></a>

**Patterns.** Woven from a weaver's draft, printed from two carved blocks, stitched, combed, laid in stone, or set out from your own mark. `sn pattern check` finds the join, the stripe that shimmers and the ground that swallows words.

## What it does for you

| If you are | It gives you | Try |
| --- | --- | --- |
| **Rebranding an organisation** | The brand file and all that is built from it, the scan for the old look, and a plan with dates and owners | `sn brand` [guide](../skills/second-nature/references/rebrand.md) |
| **Building a product** | 28 hard parts worked out in every state, tokens for 16 formats, checked palettes, an audit that repairs what is safe to repair | `sn snippet` `sn improve` |
| **Printing** | Exact canvases, PDF checks for press and for screen readers, business cards to booklets | `sn pdf` `sn canvas` |
| **Making signs and banners** | Letter height from distance and speed, seams, eyelets, wind load, the view from the road | `sn sign` |
| **Moving things** | Motion chosen by meaning, engines for characters, cloth, water, scroll stories and 3D, a camera that finds the stutter | `sn motion` `sn film` |

<details>
<summary><b>Logos, plug-ins, e-mail, games, icons, fifteen writing systems, and answering for the result</b></summary>

| If you are | It gives you | Try |
| --- | --- | --- |
| **Facing an empty page** | Margins, a grid and three arrangements for any size; one lamp for every shadow; a repeat from your own mark | `sn frame` `sn light` `sn pattern` |
| **Designing a logo** | An engine that joins and cuts shapes into clean paths, lettering from any font, tests at 16 px, in one colour and beside your rivals | `sn logo` |
| **Writing a plug-in or a desktop program** | The sizes, themes and shop rules of 17 programs, a panel to start from, and a check in all of them | `sn host` |
| **Sending e-mail** | What Gmail cuts, what Outlook drops and which words vanish in dark mode, before you send | `sn mail` |
| **Making a game** | Nine-slice panels, a screen read from the sofa, every picture a store asks for | `sn game` |
| **Setting other scripts** | What Tamil, Arabic, Thai, Japanese and 11 more need, and what your page does to them | `sn scripts` |
| **Drawing icons** | Line and size that match your typeface, one-family check, all files for web, phone and desktop | `sn icons` |
| **Answering for the result** | What to ask, of how many people and how sure that makes you; whose each font and picture is | `sn measure` `sn rights` |
</details>

Every part of design and every kind of work has a **card**: what to decide, what to run, what to check, how to measure, and what beginner, sound, strong and master work look like. `sn pack list` names all 43. Behind them stand the [library](../skills/second-nature/references/INDEX.md), where each claim is graded from measured to folklore, and [every file by path](../INVENTORY.md).

## What it costs, and what keeps that down

In our trial the work took about a fifth more tokens with it than without it: it looks, repairs and looks again. Four habits keep that small.

- **One card, not a manual.** The skill an agent reads first is 7 KB. It used to be 35, and in our trial nothing was lost. After it comes one card of about 600 tokens, and a longer guide only when something specific goes wrong.
- **Cheap checks first.** `sn run` checks many designs side by side, stops at the first fault that matters, and keeps every answer until the file changes.
- **One repair a round.** The next move is named, so nobody redraws everything to fix one thing.
- **It remembers.** `sn lock` writes the decisions into your project; `sn learn` notes what your people chose and corrected.

## What we know, and what we do not

- **It helps a little, as far as we can tell.** 10 choices to 6 over four briefs is too few to prove it, and nobody who drills wells or cooks lunches was asked.
- **Its judge is sure of posters, less so of pages.** It ordered the four posters on the front page without a slip, and four web pages in 22 choices of 24. Whether people agree with it, nobody has asked.
- **The logo package has not made better logos.** In three blind trials it lost two and split one against the same model without it. Use it for clean drawing, lettering, tests and files, and bring the idea yourself.
- **No native reader has checked the Tamil, Hindi, Kannada or Arabic**, no board has been printed, no mail sent, no plug-in published. Those checks are measured and modelled, not lived.
- **Real phones, Safari, Firefox and screen readers** are still untried.

Everything that was run, read or left out: [docs/VERIFIED.md](VERIFIED.md). Scores and pictures: [benchmark/RESULTS.md](../benchmark/RESULTS.md).

## Install and begin

**In an agent that reads skills** (Codex, Gemini CLI, Cursor, Copilot, OpenCode and others):

```bash
npx skills@latest add nirmalkcse/second-nature
```

**In Claude Code**, with the reviewers and commands:

```bash
claude plugin marketplace add nirmalkcse/second-nature
claude plugin install second-nature@second-nature
```

**In a terminal.** The package is ready but not yet on npm, so run it from a clone:

```bash
git clone https://github.com/nirmalkcse/second-nature && cd second-nature
node bin/sn.mjs help
```

**Then ask your agent.** *"Make the pricing page. Use second-nature."* *"This landing page looks like every other one."* *"We are renaming the company. Where do we start?"* Or do it yourself. On this page `sn` stands for `node bin/sn.mjs`:

```bash
# the kind of work, its size, what to decide, and one card to work from
node bin/sn.mjs start "a flex banner for a borewell company, read from a motorbike"

# what is seen first, what is wrong, and what to try next
node bin/sn.mjs look banner.html --kind banner

# blind pairs, for somebody who did not make them
node bin/sn.mjs judge prepare a.html b.html --kind banner --brief "Muthu Borewells, on a highway fence"
```

<details>
<summary><b>MCP, other hosts, or by hand</b></summary>

Any MCP host, with no dependencies: `node mcp/server.mjs`

Reviewer agents and commands for `codex`, `gemini`, `cursor`, `copilot`, `opencode` or `all`, a dry run until you add `--yes`:

```bash
node tools/install.mjs --target codex --user
```

For Gemini CLI, `--extension <dir>` assembles an extension for `gemini extensions install <dir>`. Tools that only read `AGENTS.md` can take `dist/AGENTS.snippet.md`. Or copy `skills/second-nature` into your agent's skills folder, or any single file into your project.
</details>

<details>
<summary><b>In code</b></summary>

```js
import { palette, contrast, spring, format, look, start } from 'second-nature-design';
import { calendarGrid } from 'second-nature-design/calendar';
import { virtualList } from 'second-nature-design/scroll';
import 'second-nature-design/kit.css';
```

Types ship with it. [`stacks.md`](../skills/second-nature/references/stacks.md) shows the same parts in React, Vue, Svelte, Angular, Tailwind, React Native, Flutter, SwiftUI and Jetpack Compose.
</details>

<details>
<summary><b>With an agent: reviewers and commands</b></summary>

| Command | Does |
| --- | --- |
| `critique <target>` | Runs the reviewers side by side and merges their findings into one ranked report |
| `improve <path>` | Finds what makes an interface feel unfinished and repairs what is safe |
| `audit <path>` | Scans code for the marks of generic work and explains each |
| `palette <colour>` | A checked light and dark palette from one colour |
| `direction` | Deals three directions that differ in kind |
| `flow <task>` | Writes a flow as text before any screen is drawn |
| `effort "<a>" "<b>"` | Compares what two designs cost a person |

In Claude Code they are `/second-nature:<name>`. Ten reviewers each hold one lens: `simplicity-editor`, `disclosure-architect`, `model-mapper`, `flow-guide`, `feedback-tuner`, `visual-critic`, `originality-critic`, `accessibility-auditor`, `performance-profiler`, `evidence-checker`. `design-judge` is the last door and sees only numbered pictures.
</details>

## What it stands on

- **Published standards wherever one exists.** WCAG 2.2 for reading and reach, PDF/UA and PDF/X for documents and presses, ISO 216 sheets, the United States Sign Council Foundation's rules for letters seen from a road, the Design Tokens format, the W3C's notes on other scripts, and each platform's own guidelines. Where there is none, it says "our line" or "estimate".
- **The idea comes from the subject**, before any pixels. The first idea and its obvious twist are thrown away, and it imitates no living designer.
- **Evidence is graded.** Miller's seven as a menu limit, the golden ratio, "blue builds trust": marked for what they are.
- **Nothing untrue in work for real people.** No invented numbers, reviews or urgency. The clients here are invented, and say so.
- **No tricks.** No bottomless feeds, no threats about streaks, no subscription that is hard to leave.
- **Your brand wins.** It keeps your system and your platform's habits, and brings this care inside them.
