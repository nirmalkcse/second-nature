<img src="gallery/bands/verified.webp" width="100%" alt="">

# What is verified, and what is not

What was run, what was read against its source, and what nobody has tried. Where a guide sounds surer than its mark, believe the mark.

**Verified by running it**

- **Tests:** 1,214 pass (`npm test`) across 54 suites, on Windows with Node 26: the eye, the judge, the repairs, the cards and the router, brand files and Office documents, PDF, signs, e-mail, other scripts, plug-in hosts, icons, snippets, game parts, patterns, light and frames; the motion, 3D, simulation, picture-effect, scroll-story and logo engines, spring and gesture physics, colour and contrast, the token contrast floor, palettes, tokens in every format, formats and canvases, calendars and date arithmetic (every day from 1600 to 2400, ISO weeks against Temporal, five time zones across clock changes), scrolling maths, the improve engine (every reader, idempotent fixes, diffs that apply), the Figma audit, the MCP server (both protocol versions), the adapters, the command line and the API. On GitHub they also run on Linux and Windows with Node 20, 22 and 24, one Linux with faces for the other scripts and two without. macOS has not run for this version.
- **Motion and 3D:** eight pages were filmed in Chrome at 100 frames a second on a GTX 1660 desktop, by pointer, scroll and press, and four of them also as a phone. All keep the 95th percentile at 10.1 ms while they move, with the worst single frame between 10 and 100 ms. With other programs loading the graphics card, three of them stuttered badly. Blind judges scored them 32 to 41 out of 45, and a deliberately typical page 12 ([scores and limits](../benchmark/RESULTS.md)).
- **The library's form:** `npm run library lint` checks all files for structure, length, unknown token names and broken links. It passes.
- **Demo pages and templates:** the demo pages were checked in Chromium at 375 px and desktop widths, light and dark, with no console errors. Every print template was printed to PDF with headless Chrome and measured within 0.11 mm of its size; the slide deck prints 13 pages at exactly 1920 × 1080; social templates export at their exact pixel sizes.
- **Text contrast, measured in the browser:** `tools/contrast-sweep.js` composites every visible text node over what is behind it; nothing readable on the demo pages falls below 4.5:1.
- **The package:** `npx` ran `look` from the packed file and straight from GitHub (`npx github:…`), each in an empty folder. Packed, installed into a temporary prefix (including a path with a space) and run through the Windows shims; `sn --version` starts in about 50 ms. The workspace was driven key by key through a simulated terminal in the tests, and its start screen was opened in a real Windows terminal; keyboard use in a real terminal, other terminals (macOS, Linux, tmux) and resizing were not tried.
- **Other agents:** installs into temporary homes showed Claude Code loading the skills and agents, Copilot CLI installing the skills, and Codex finding the skill and hiding the commands from automatic use.

**The framework tools of this release, by running them**

- **The eye (`sn look`):** eight faults were planted in 27 finished designs, 216 in all, and it caught 203. It is weakest on lines nudged slightly out of place (20 of 27) and catches every pile of words, second first stop, extra colour and haze. No finished design was stopped, but quieter notes spoke on 19 of the 27, so a note is a question and not a verdict. The limits were set on 25 of these same designs, so work it has never seen is the harder test. On working screens and in games the order of looking is only a note: it was tried on two.
- **The judge (`sn judge`):** two judges, both AI models, ordered four posters in 24 choices out of 24 and four web pages in 22 of 24. We placed the four levels ourselves. Each pair was shown twice, once in each order, and with only four designs a judge can notice the repeat, so this is nearer to 12 separate choices than 24. The strongest poster was changed on 24 December (it had not said where the boat goes) and two fresh judges, two different models, were asked again: 24 of 24. No panel of people has voted.
- **The router (`sn start`):** on 92 requests written by somebody who had not seen its words it held the right card in 67, was sure and wrong in 3, and said that it did not know in the 8 that name nothing. The words were then extended, so newer requests are the fairer test.
- **Brand, PDF, Office:** built files were read back and held against the brand file; the PDF tool's repairs were read again after writing. PowerPoint 16 and Word for Windows opened the deck and the document. Mac, web and phone versions, Keynote, Google Slides and LibreOffice were not tried.
- **Flows (`sn states`, `machine.js`):** held against XState 5.33.5 on machines made by chance. With conditions that never change it differed on 21 of 18,000; with conditions that read what actions have just changed, on 7 of 7,367. Nearly all follow a step in which a history state and an arrow from another region fire together, a clash the check reports. The first version had passed the first comparison and failed the second badly: it asked its conditions before the actions had run. Somebody who had not written it found that, and 30 other faults in the two tools; each has a test now. 140 of XState's recorded answers are kept as tests, and the eight flows that ship were walked in XState itself, 260 steps, with the same result at each. A flow was run in Chromium with calls that succeed, fail, conflict and never answer. One fault for each rule is planted and found; on six flows written without the check its first version raised 27 false alarms, since mended ([what it found](../benchmark/RESULTS.md)). Not tried in Safari or Firefox, nor with a screen reader.
- **Parts of a large application (`sn chains`):** tried on invented plans, by tests and by hand. No application has been built with it, and nobody has compared the result with working without it. Its thresholds (three writers, one and a half times) are our judgement.
- **Signs:** the multilingual board and the banner were measured from their files. Nothing was printed or hung.
- **Patterns:** `sn pattern check` found 25 of 32 tiles cut wrongly on purpose. It can miss a bad cut in linen and tartan.

**Fact-checked, with limits**

Every reference file was checked, after it was written, by a reviewer that had not written it, against the published sources it could reach. No invented source was found; the errors were in numbers, dates and nuance, and the corrections are applied.

The first alpha added 62 files. Six reviewers checked them, each against the primary sources it could reach (standards bodies, regulators, platform help pages, papers and their publisher records), about 300 fetches in all:

- **Print and physical media** (6 guides and 30 format rows): about 80 claims checked; about 16 corrected, among them a California recycling-label law blocked by a federal court in July 2026, the UK decision not to enforce recycling labels from April 2027, and four format sizes.
- **Digital media and brand** (9 guides and 34 format rows): 18 corrected, one unfindable source removed. Platform specifications carry the date they were read; they change often.
- **Foundations and practice** (14 guides): 12 corrected. The statistics calculator was run and every printed number matches.
- **Principles** (the 13 new volumes, about 330 entries): about 100 entries checked against the paper or its publisher record; about 26 corrected or regraded (design fixation from A to B, the strength of weak ties from A to B), and four duplicates merged. The remaining origin lines rest on standard citations.
- **Disciplines, components and responsibility** (18 guides): 7 corrected; laws carry their "as of" dates; browser support for `overscroll-behavior` was settled from MDN's compatibility data.
- **Research canon:** every printed row was verified by its author against the paper or its DOI record; 33 rows that could not be verified were left out rather than printed. Twenty rows were re-checked by the reviewers, with no errors found.

**Since then: motion, 3D and logos.** Three reviewers who had not written them checked the twenty motion and logo guides: about 250 claims, about 54 lines corrected. Among them, the brightness of a full moon, a study described as unreviewed that had been published, the angle of a raking light, and video commands that wrote the wrong colour tags, which were then run and fixed. The motion inventory is generated from data and was not checked entry by entry. About fifteen sources in the logo guides were read only as search extracts, and four well-known books on film were not opened; their claims should be treated as reported.

The earlier library (2.0.0) was checked the same way when it was written: 240 principles, 115 components and the web technology, people, accessibility and Apple guides, with every browser-support claim settled against MDN.

Every claim carries a grade from A to D or a mark such as (reported), (convention), (estimate) or (unverified). Where the prose sounds surer than the mark, believe the mark.

**Not verified**

- **Real phones.** Nothing here has run on one: phone results come from a desktop browser with a phone's size and touch. That matters most for the 3D pages.
- **Feel.** No control has been operated by hand on a real device. Spring, friction and snap values are estimates to tune. Touch momentum and pull to refresh were not tried on phones.
- **Browsers and clients.** The calendar, scrolling and demo pages were checked in Chromium only; Safari and Firefox were not tried, and screen-reader output was not listened to. The email template was not tested in mail clients such as Outlook. The print templates were not tried in Firefox or dedicated PDF engines.
- **The Figma plugin** was run only against a stand-in for Figma's API, not inside Figma.
- **Native code.** SwiftUI, Compose, Flutter, Dart, Kotlin, SCSS and Less outputs were checked for structure, not compiled. `SecondNature.swift` has not been compiled.
- **Other hosts.** Gemini CLI, Cursor and OpenCode installs, and whether Codex and Copilot load the reviewer agents and connect to the MCP server, were not tested.
- **Code in the reference files.** Snippets marked `/* untested */` were not run.
- **Legal and regulatory statements** are information as of December 2026, not advice.
- **That it designs better.** Two small blind trials say: about even with its older self, and ahead of no skill 10 pairs to 6. Neither is enough to prove anything. In the first (three briefs, one design each, three judges that are themselves models) old and new tied at 4.4 out of 5; a deliberately typical page got 1.1. This version did better on finish, precision and fit to the client, and worse on being understood at once. The method was changed for that and has not been tried again. Pictures and scores: [`benchmark/RESULTS.md`](../benchmark/RESULTS.md).
- **That the logo package makes better logos.** In three blind trials it lost two and split one against the same model working without it. Use it for clean outlines, measured faults, lettering and finished files; bring the idea yourself or try both. Pictures and scores: [`benchmark/RESULTS.md`](../benchmark/RESULTS.md).
- **The first benchmark predates this version.** An earlier, much smaller version passed the same 52 checks as no skill at all on three web tasks, while adding dark mode, contrast handling, continuous corners and a token system. It has not been re-run. Details: [`benchmark/RESULTS.md`](../benchmark/RESULTS.md).
