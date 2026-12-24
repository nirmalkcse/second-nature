<img src="../../../docs/gallery/bands/templates.webp" width="100%" alt="">

# Templates

Ready-to-fill files for decks, social posts, email, print and documents. Each HTML template is one file that works on its own: no build step, no dependencies, no network. Open `index.html` to see them all.

Every template ships with sample content for a fictional organisation, marked as sample in the file. Replace all of it: names, figures, dates, addresses and quotes. A template is never a source of facts.

## How every HTML template is laid out

- **EDIT HERE** at the top of the file: a `SETTINGS` object (size, mode, ground), a `TEXT` object for the words where the template uses one, and a `:root` block for colours and fonts. Everything below the second line of `═` is the template itself.
- **Token names** follow `../assets/tokens.css` (`--sn-space-*`, `--sn-label`, `--sn-accent` and so on). The values are copied in so each file stands alone, and fixed where the output has one appearance (a slide, an image, a printed page).
- **Fonts** are stacks of faces that ship with Windows and macOS. Artwork stacks avoid `system-ui`, because on Apple devices it resolves to San Francisco, whose licence does not cover documents or images. Put a licensed brand family first for a controlled result.
- **Query strings override `SETTINGS`** for scripted export: `?mode=present`, `?ground=ink`, `?size=3840`, `?export`.
- **A red outline** means text overflowed its box; the toolbar says how many. In the social templates it is drawn on the exported image too, on purpose: shorten the text.

## Slides

| File | Size | What it is |
| --- | --- | --- |
| `slides/deck.html` | 1920 × 1080 px (16:9) | Thirteen layouts on one 12-column grid with 96 px margins: title, agenda, executive summary, section divider, action title + chart, two columns, comparison table, quote, big number, timeline, team, next steps, appendix |

**Fill.** Write each title as a full-sentence conclusion of two lines at most; read the titles alone, in order, and they should give the argument. Replace the text inside each `<section class="slide">`; duplicate a section to add a page and type its number in the footer. The chart is inline SVG: bar width = value ÷ axis maximum × 560 px, as the comment above it says. Notes go in `<aside class="notes">`.

**Modes.** `read` (default) is for decks sent ahead: title 26 pt, body 15 pt, source 10 pt, at 2 px per pt. `present` is for a room or a call: title 36 pt, body 20 pt, nothing under 14 pt, and lines marked `read-only` are hidden. Rules behind both: `references/media/presentations.md`, sections 3 to 9.

**Keys.** Right, Down, Space or PageDown: next. Left, Up or PageUp: previous. Home, End. A number then Enter. N: notes. ?: help. `#7` in the address opens slide 7.

**Export.** Chrome or Edge, Print, Destination "Save as PDF", Margins "None", "Background graphics" on. Each page is 1920 × 1080 px (20 × 11.25 in), one slide per page. Headless:

```sh
chrome --headless --no-pdf-header-footer --print-to-pdf=deck.pdf "file:///…/templates/slides/deck.html"
```

A browser PDF is not tagged. For a shared, accessible PDF, rebuild the final deck in your slide tool, export with document structure tags and check it with PAC.

## Social

| File | Size | What it is |
| --- | --- | --- |
| `social/square-1080.html` | 1080 × 1080 px | A statement post. Side margins keep every word inside the 3:4 profile-grid crop |
| `social/portrait-1080x1350.html` | 1080 × 1350 px | One number, what it means, a share bar driven by `TEXT.share`, the source |
| `social/story-1080x1920.html` | 1080 × 1920 px | A 9:16 frame with all words inside the strictest of the Instagram Stories and Reels ads zone and the Pinterest full-bleed zone |
| `social/carousel.html` | 5 × 1080 × 1350 px | Hook, three points, payoff, on one strip so the route line crosses every gutter |
| `social/youtube-thumbnail.html` | 1280 × 720 px, or 3840 × 2160 px with `size: '3840'` | Three words or fewer in the centre 4:5, a slot for a real frame from the video |
| `social/link-preview.html` | 1200 × 630 px | The `og:image` for a shared page |

**Fill.** Change `TEXT` and `SETTINGS` in the EDIT HERE block. The toolbar switches the ground (paper, ink, accent), the safe-zone overlay (or press S, or add `class="show-safe"` to `<html>`), and the platform or size where a template has one. The previews beside the canvas show it at the size people see it (a phone feed, a profile-grid tile, a 168 px video list): if the main line does not read there, it does not read.

**Safe zones** come from `references/media/social.md`, section 5 and section 10, as of 3 December 2026: Instagram Stories and Reels ads 14% top, 35% bottom, 6% each side (Meta Ads Guide); Pinterest full-bleed 270 top, 65 left, 195 right, 440 bottom (Pinterest Help); YouTube's centre 4:5 crop (YouTube Help 72431). The 3:4 profile-grid crop is reported, not confirmed on Instagram's own page. TikTok and Snapchat publish theirs as downloadable templates. Check the source on the day of production.

**Export** at device scale factor 1, so one CSS pixel is one image pixel, as sRGB. `?export` hides the toolbar and previews and pins the canvas to the top-left corner.

```sh
chrome --headless --hide-scrollbars --force-device-scale-factor=1 --window-size=1080,1350 --screenshot=portrait.png "file:///…/templates/social/portrait-1080x1350.html?export"
# carousel, one card at a time: …/carousel.html?export&card=2
# thumbnail at full size:       …/youtube-thumbnail.html?export&size=3840 with --window-size=3840,2160
```

Write `--screenshot=` with the file name in the same argument. Or, in Playwright at `deviceScaleFactor: 1`: `await page.locator('.canvas').screenshot({ path: 'post.png' })`. A `sn render` command is planned for the package; it does not exist yet.

## Email

| File | Size | What it is |
| --- | --- | --- |
| `email/newsletter.html` | 600 px body, fluid below | Table layout, styles inline, a bulletproof button (styled link in a coloured cell, `mso-padding-alt` for classic Outlook), dark mode through `prefers-color-scheme` and Outlook.com's data attributes, a preheader, alt text, a visible one-click unsubscribe and a postal address |
| `email/newsletter.txt` | Plain text | The same message as the `text/plain` part |
| `email/ferry-in-doubt.html`, `.txt` | 600 px body, fluid below | News that cannot wait: type and colour only, no pictures, so nothing is lost when pictures are off or a phone turns the colours over |

**Fill.** Search for `EDIT`. Replace `{{web_version_url}}`, `{{unsubscribe_url}}` and `{{preferences_url}}` with your sending platform's merge tags. Keep the plain-text part saying the same thing. If you edit classes, run an inliner and keep the `<style>` block: it holds what cannot be inlined.

**Check** before sending: `sn mail check newsletter.html` says what Gmail would cut, what Outlook would drop and which words vanish in dark mode (`references/media/email-files.md`).

**Send** as `multipart/alternative`. Your platform must add `List-Unsubscribe` and `List-Unsubscribe-Post` headers, and the domain needs SPF, DKIM and DMARC for bulk sending to Gmail, Yahoo and Outlook.com (`references/media/advertising-email.md`, section 11). The file has not been tested in mail clients: check it in a rendering service or real clients, light and dark, before the first send, including classic Outlook for Windows, Gmail and Apple Mail. Keep it under about 100 KB so Gmail does not clip the footer.

## Colour

| File | Size | What it is |
| --- | --- | --- |
| `color/browse.html` | Screen | All 240 palettes and the chart sets, to choose by eye. Generated: `node tools/build-palettes.mjs` |
| `color/moodboard.html` | Screen, A3 in print | Pictures with a reason each, one to refuse, colours by area, the decisions to agree. `?view=internal` adds sources and warnings |
| `color/range.html` | Screen, A4 in print | One palette over six members as packs, posters or squares; counts the real colour areas and checks the labels |
| `color/colour-plan.md`, `colour-spec.md`, `grade-plan.md` | Text | The plan before design, the exact values after it, and the look of a set of pictures |

**Fill.** Each HTML file has one data block at the top of its script. Guides: `references/color/combining.md`, `use-cases-screen.md`, `use-cases-world.md`.

## Type

| File | Size | What it is |
| --- | --- | --- |
| `type/prose.html` | Screen, A4 in print | An article with a standfirst, notes, a quotation, verse, a list and a table, in two settings: a calm essay and a technical document. `?set=technical` opens the second |
| `type/expressive.html` | Screen | Title compositions, one per move, with the CSS to copy |
| `type/browse.html` | Screen, online | Every face by voice and every pairing in use |

**Fill.** In `prose.html` replace the text inside `<article>` and keep the classes. The block between `PROSE:START` and `PROSE:END` is a copy of `assets/prose.css`: change the custom properties above it, not the block. After editing `prose.css`, run `node tools/build-prose.mjs`. The rules are in `references/type/setting.md`.

## Print

The print templates are in `print/`, with their own gallery at `print/index.html`; each file's header says how to fill and print it. Each builds trim, bleed and a safe area into the page, offers crop marks, and switches between metric and US sizes.

| File | Sizes |
| --- | --- |
| `print/business-card.html` | 85 × 55 mm or 3.5 × 2 in |
| `print/letterhead-a4.html`, `print/letterhead-letter.html` | A4, US Letter |
| `print/report.html` | A4 or US Letter |
| `print/booklet.html` | A5 or half US Letter, twelve pages |
| `print/cv.html` | A4 or US Letter |
| `print/certificate.html` | A4 or Letter, landscape |
| `print/invitation.html`, `print/greeting-card.html` | Folded A6, A5 or 5 × 7 in |
| `print/flyer.html` | A5, A4 or US Letter |
| `print/menu.html` | A4 or DL |
| `print/poster.html` | A2 or 18 × 24 in |

**Export.** Chrome or Edge, Print, "Save as PDF", Margins "None", "Background graphics" on. Browsers write RGB PDFs: convert to the printer's CMYK profile before press (`references/media/print-production.md`).

## Signs and banners

| File | Size | What it is |
| --- | --- | --- |
| `sign/banner.html` | 6 × 2 m, drawn at one tenth | A banner read from 40 m: three things to say, seams and eyelets kept clear |
| `sign/board-multilingual.html` | 3,600 × 1,500 mm shop board | Tamil, English and Hindi on one board, each sized for the far lane and for the law on languages |
| `sign/rollup.html` | 850 × 2,000 mm | A stand for a hall: nothing that matters in the lowest 150 mm |

**Plan first.** `sn sign plan --size 6x2m --distance 40m` gives the letter size; `sn sign check` measures the finished artwork; `sn sign see` shows it at the size it will look from there. Guide: `references/media/large-format.md`.

## PDF documents

| File | Size | What it is |
| --- | --- | --- |
| `pdf/invoice.html` | A4 | The sum, the date and the account can be found in one look |
| `pdf/long-report.html` | A4, many pages | Contents, running heads, figures with words for people who cannot see them, tables that keep their heads |

`sn pdf print report.html report.pdf` prints a tagged file, `sn pdf check report.pdf --for screen,print,access` says what is wrong with any PDF. Guide: `references/media/pdf-files.md`.

## Brand

`brand/` is a whole small brand: `brand.json` (one file that holds every decision), the mark drawn in code (`mark.mjs`, `logo/`), and `old/`, the look it left behind, for trying the scan. `sn brand build brand/brand.json` writes themes, kits and the guide. Guide: `references/rebrand.md`.

## Inside other programs

`host/panel/` is a panel that takes its colours and sizes from the program around it, `host/window/` a small desktop window, `host/blocks/` cards for Slack and Teams. `sn host start vscode-view` writes one for a named host with its own files; `sn host check` photographs it in every theme and width. Guide: `references/platforms/hosts.md`.

## Games

`game/hud.html` is a small playable game, Slack Water, with keys, touch and gamepad, whose screen parts can be taken; `game/panel.png` is a nine-slice panel to cut with `sn game slice`. Guide: `references/media/game-parts.md`.

## Icons

`icons/` holds twelve ideas drawn twice, for 24 and for 16 pixels, from `draw.mjs`, which can be changed and run again. `sn icons check` says whether a folder is one family. Guide: `references/media/icon-sets.md`.

## Patterns

`pattern/swatches.html` shows six repeats on real things: a wall, a book, a bag, a table, a ticket and a scarf. `sn pattern make` draws thirteen kinds, `sn pattern check` tests any tile. Guide: `references/media/patterns.md`.

## Before and after

`repair/before-after.html` shows a weak piece, the moves made in order, and what each one changed. Moves come from `sn fix`.

## Motion

Working files to paste and change, each with its versions and how it was tested at the top. Read [stacks.md](../references/motion/stacks.md) first.

| File | Use it for |
| --- | --- |
| `motion/css-motion.css` | Movement without a library: springs as tokens, arriving and leaving, things tied to the scroll, one thing carried between pages |
| `motion/motion-kit.tsx` | React with Motion: a card that opens into its page, a list whose gap closes, a list put in order by hand |
| `motion/gsap-scene.js` | One held scene that the scroll plays, with GSAP and ScrollTrigger |
| `motion/three-stage.js` | One object in three.js on the page's own ground: one soft light, a true contact shadow, nothing drawn at rest |
| `motion/R3FStage.tsx` | The same stage for React Three Fiber |
| `motion/NativeMotion.md` | The same springs and one carried picture in SwiftUI, Compose and Flutter (not compiled) |

## Documents

Markdown skeletons. Copy one, fill every `[bracket]`, delete the guidance comments (`<!-- … -->`, invisible when rendered).

| File | Use it for |
| --- | --- |
| `docs/brief-design.md` | A creative brief: problem, audience, one proposition, reason to believe with evidence on file, formats with dated specs, measure, sign-off |
| `docs/design-statement.md` | What a finished piece declares and what was checked: the page that goes with work made to the standard in `docs/STANDARD.md` |
| `docs/brief-brand.md` | Scoping a new identity or refresh: positioning, personality poles, the category, a distinctive-assets audit, the touchpoint inventory, deliverables |
| `logo/brief.md` | A one-page logo brief: what is true only here, the smallest important place, the neighbours, vague words turned into requirements |
| `logo/presentation.html` | Showing marks: what was agreed, the neighbours, each mark in place and alone, the three together, one recommendation. Prints to A4 landscape |
| `logo/client-note.md` | The page that goes with the files: which one for which place, three rules, the licence, what was not done |
| `docs/case-study.md` | Problem, your exact role, decisions and rejected options, outcomes with baseline, period and method |
| `docs/proposal.md` | A one-page summary, phases, both sides' commitments, three priced options, exclusions, the date the offer holds until |
| `docs/report-outline.md` | A findings report, answer first: a stand-alone executive summary, findings as claims, figures that state their point |
| `docs/brand-book-outline.md` | A brand book a stranger can build from without asking, from `references/media/brand-guidelines.md` |
| `docs/handoff-checklist.md` | Delivering files: inventory, naming, formats by destination, colour profiles, fonts and licences, sources and rights |

To turn a filled Markdown file into a designed PDF, use `print/report.html` or your document tool's named styles, and export a tagged PDF (`references/media/documents.md`, section 11).
