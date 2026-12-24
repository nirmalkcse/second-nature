# PDF files

*Which kind of PDF a job needs, what makes it, what goes wrong inside the file, and how to check and mend it with `sn pdf`.*

This file is about the file itself. How a report, CV or proposal is argued and set is in [documents.md](documents.md), with the accessible PDF standards in its section 11. Ink, paper, colour profiles, bleed and the printer's preflight are in [print-production.md](print-production.md). Numbers marked "measured" come from Chrome 159 on Windows, December 2026, in files made for this guide; another version may differ.

## Contents

1. Which kind of PDF
2. What makes it
3. Printing a page through Chrome
4. What goes wrong
5. Checking: `sn pdf check`
6. Mending: `sn pdf mend`
7. Two finished templates
8. Not verified here
9. Sources
10. Checks

## 1. Which kind of PDF

Ask what happens to the file after it is sent. One file rarely does two of these jobs well.

| It will be | It needs | It does not need |
| --- | --- | --- |
| Read on a screen | A title, bookmarks when long, links that work, text of 10 to 12 pt, a small file | Bleed, CMYK |
| Read by everyone, or by law | All of the above, and tags, a language, descriptions of pictures, table headers | A printed look: an HTML page may serve better ([documents.md](documents.md), section 1) |
| Printed in an office | A4 or Letter, 18 mm margins, nothing lost when it turns grey | Bleed: office printers leave a white edge |
| Printed by a press | Trim and bleed boxes, the printer's colours, pictures sharp at their size | Links, bookmarks, form fields |
| Kept for years | PDF/A, from a maker that declares it | JavaScript, outside links that matter |
| Filled in | An HTML form first; a real form PDF only when a file must travel | A flat page with lines to write on |
| Read by a machine, as an invoice | A page for people with the data inside it (Factur-X or ZUGFeRD) | Anything your country's rules do not ask for: check them |

- **One layout can serve A4 and Letter.** Keep everything inside 174 × 243 mm: with 18 mm margins it fits both (computed: 210 − 36 = 174, and 279.4 − 36 = 243.4).
- **A reading PDF keeps live text.** Words turned into outlines cannot be searched, copied, enlarged as text or heard. Outlines are for a logo and for one drawn headline that has a description.

## 2. What makes it

| Job | Use | Know this |
| --- | --- | --- |
| Report, proposal, invoice, CV for screens | HTML and Chrome: `sn pdf print` | RGB only. Its tags are good, not perfect: section 3 |
| A declared accessible file (PDF/UA) | Typst (`ua-1`), WeasyPrint (`pdf/ua-1`) or Takumi, then a validator | In one published trial of one document, Takumi passed, WeasyPrint failed one rule and Chrome failed six (one tester: C) |
| An archive file (PDF/A) | Typst or WeasyPrint | Typst cannot declare UA-1 and A-4 in one file |
| A press file from HTML | WeasyPrint `pdf/x-4` | A Chrome file has no CMYK, trim box or output intent |
| A press file drawn by hand | InDesign, Affinity, Illustrator, with the printer's settings | [print-production.md](print-production.md), section 2 |
| A form to fill | A form library, or the HTML form itself | Chrome turns form fields into plain drawing |
| An invoice with data inside | A Factur-X library that writes PDF/A-3 | Version 1.10 applies from 4 January 2027 |

In Playwright and Puppeteer set the options yourself. Playwright leaves tags out unless you pass `tagged: true`, and bookmarks unless `outline: true`; in both, pass `preferCSSPageSize: true` or your `@page` size is ignored.

## 3. Printing a page through Chrome

**What works (measured).** `@page` size and margins. Running heads and folios in margin boxes such as `@top-left`, with `var()` inside them. Different heads for each part, by named pages: `@page findings { … }` and `.findings { page: findings; }`. Table heads that repeat. `break-inside: avoid` on rows and figures. `orphans` and `widows`. `100vh` is one page high, whatever the paper.

**What does not.**

- **Contents with page numbers.** `target-counter()` is missing, and `@supports` can say it is there when `attr()` stands inside it; the whole entry then vanishes. Write the number in the page: `<a href="#money">What it costs <span data-page>7</span></a>`. `sn pdf print` prints, reads where each part landed, corrects the numbers and prints again.
- **Running heads that copy the heading.** `string-set` is missing. Name each part once in an `@page` rule.
- **`position: fixed` as a page footer.** It lands in odd places and cannot reach the margin. Use a margin box; to run colour to the edge, give one bottom box the width of the page and negative side margins.
- **Full-bleed colour can stop a hair short.** 297 mm is not a whole number of pixels. Give the page itself the same colour: `@page cover { background: … }`.
- **Round figures at the top of a page.** With `text-box: trim-both` a 0 stands a little above its box, and that sliver prints on the page before. Leave 1 mm of padding.
- **Shadows and `blur()`** become coarse pictures, and a shadow may spill over a page break. Use a rule or a flat colour.
- **A variable font** may go in as drawn glyphs (Type 3), which some viewers draw heavier (convention). Use static files for running text.

**What it leaves out.** Page furniture is not marked as decoration, links have no description, there is no XMP block, and tags such as `Strong` have no plain meaning declared. `sn pdf print` mends these on its way out.

## 4. What goes wrong

| What you see | Why | Do this |
| --- | --- | --- |
| The tab says `final_v3.docx` | The title is the file name, or the viewer was not told to show it | `sn pdf mend in.pdf out.pdf --title "…"` |
| Other letters on another machine | A font was not embedded | Embed it and export again |
| Copied words come out as symbols | The font does not say which letters its shapes are | Export with a standard font file; check by copying a line |
| A screen reader reads "page 3, Kestle" in mid sentence | Running heads were never marked as decoration | `sn pdf mend`, for a Chrome file |
| A white line along one cut edge | The colour stopped at the trim | Extend it 3 mm past the trim, then set the boxes |
| The printer cut in the wrong place | No trim box, so the page edge was taken | `--trim 210x297` on a page that has its bleed round it |
| Small black text looks soft in print | Black was made of four inks, often from RGB | Set it in black ink only |
| Greys and blues shift | RGB was converted without you | Convert to the printer's profile and look at a proof |
| 40 MB for six pages | Pictures at camera size, or saved without loss | 200 ppi at the placed size, as JPEG |
| "Click here" on paper | A web page was printed as it stood | Name the place, and write the address if it matters |
| The last page is empty | One break or margin too much | Remove it: `sn pdf check` names the page |

## 5. Checking: `sn pdf check`

`sn pdf check file.pdf --for screen,print,access` lists findings by harm. **stop** fails at its use, **fix** hurts, **note** is worth a look. Each says how sure it is: certain, likely or maybe. Without `--for` it takes screen and access, and adds print when the file looks made for a press.

| It speaks when | Because |
| --- | --- |
| Bleed runs less than 2.9 mm past the trim; words stand within 3 mm of it | The 3 mm rules in [print-production.md](print-production.md), section 7, with room for rounding |
| Lines are under 0.25 pt, or words under 5 pt | The printer's minimum in the same file, section 6 |
| A picture is under 225 ppi as placed, on a sheet up to 450 mm long; stop under 150 | 300 is asked for; below about 1.5 times the screen ruling the loss shows (convention) |
| Under 110 ppi up to 1,300 mm, under 60 beyond | Read from further away (estimate) |
| A colour adds up to more than 320% ink | Limits run from 240 to 350% by paper: your profile decides (estimate) |
| Half the text is under 9 pt, for a screen | A phone shows an A4 page at about a third of its width (estimate) |
| 9 pages without bookmarks: a note; 21 pages: a fix | The second is the rule in Acrobat's checker, from memory (unverified) |
| More than 10 MB, or 1 MB a page | Mail limits (estimate) |
| The first page has no line that reads at 160 px wide | It is a thumbnail before it is a page (estimate) |

It does not judge contrast, whether a description is true, or the look. Encrypted files are refused with a reason. Text turned into outlines is only suspected, never proved.

## 6. Mending: `sn pdf mend`

It adds to the end of the file and leaves every earlier byte alone. It then reads its result back, and writes nothing if words, pictures or pages differ. Eleven files, drawn before and after by MuPDF and PDFium, showed no pixel of difference (measured: five from Chrome, one from ReportLab, one saved again by MuPDF, four built by hand).

- **It can set** the title and show it, the language you name, a description for each link, the Tab order, bookmarks from the headings, the XMP block, plain meanings for unusual tags, and trim and bleed boxes.
- **It cannot** invent tags, describe a picture, embed a font, convert colour or add bleed that was never drawn. Those go back to the source.
- **It refuses** signed files, because any change breaks the signature, and damaged ones, because adding to them can make them worse.
- **Say "passes our checks".** Never write that a file meets PDF/UA, PDF/A or PDF/X on this evidence. Only a validator can support that claim, and a person must still read the file.

## 7. Two finished templates

- [invoice.html](../../templates/pdf/invoice.html): one page. The sum and the day to pay are the largest things on it, and how to pay is text that can be copied. Edit the list at the top; the sums follow.
- [long-report.html](../../templates/pdf/long-report.html): cover, contents, short version, findings with two figures, a timetable that runs over two pages with its head repeated, notes and an appendix.

Both are for Kestle, an invented ferry line. Change the variables, the drawn name and the words: `sn pdf print long-report.html report.pdf`, and add `--size Letter` for the US.

## 8. Not verified here

- No validator (veraPDF, PAC) has run on a file from `sn pdf print` or `sn pdf mend`, and no screen reader has read one.
- No file from Word, InDesign, Affinity or LaTeX was at hand, so checking and mending those is untested.
- No press file from this tool has been through a printer's own preflight.
- What a tax invoice must show is set by law in each country. The template claims nothing about it.
- The printing notes in section 3 were measured in one browser on one system. Edge and Brave share the engine; that was not tested.

## 9. Sources

Trial of six makers with veraPDF 1.30: dev.classmethod.jp/en/articles/accessible-pdf-generation (November 2026, one tester). Typst: typst.app/docs/reference/pdf. WeasyPrint: doc.courtbouillon.org/weasyprint. Factur-X: fnfe-mpe.org/factur-x. All read December 2026. Print limits: the sources in [print-production.md](print-production.md).

## 10. Checks

- [ ] The use is decided first: screen, everyone, press, archive, form or machine
- [ ] `sn pdf check` names that use and shows no stop and no fix
- [ ] The tab shows the title of the document, not a file name
- [ ] Every page has been looked at, at full size and as a thumbnail
- [ ] Contents numbers match the pages they point to
- [ ] No row, tag or figure is cut by a page break; no page holds two lines
- [ ] A line copied from the file pastes as the same words
- [ ] Pictures have true descriptions; running heads are decoration
- [ ] For a press: trim, bleed and output intent agree with the printer's own sheet
- [ ] Nothing says PDF/UA, PDF/A or PDF/X unless a validator has passed the file
