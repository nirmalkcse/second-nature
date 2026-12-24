# Documents

*How to structure, set and ship documents people read to decide or to judge: reports, white papers, case studies, proposals, one-pagers, CVs, newsletters, e-books and accessible PDFs.*

Slides and the pyramid method behind both decks and reports are in [presentations.md](presentations.md); books, magazines, annual reports and brochures as printed objects are in [editorial.md](editorial.md); paper, ink and PDF/X for the printer in [print-production.md](print-production.md). This file is about documents that carry an argument or a record. Words are in [writing.md](../writing.md), type in [typography.md](../typography.md), charts in [dataviz.md](../dataviz.md), email in [advertising-email.md](advertising-email.md). Contracts, legal drafting and academic citation styles are not covered.

## Contents

1. Choose the format
2. Structure for executive readers
3. Page and type for documents
4. Charts and tables in documents
5. Reports and white papers
6. Case studies
7. Proposals and one-pagers
8. CVs and résumés
9. Newsletters
10. E-books (EPUB)
11. Accessible PDF
12. Templates
13. Sources
14. Checks

## 1. Choose the format

| Situation | Format | Why |
| --- | --- | --- |
| Published for the public, read on screens | HTML page | GOV.UK calls HTML the most accessible format: it reflows, follows the reader's own settings and is easy to update (GOV.UK, "Publishing accessible documents", updated October 2025) |
| A fixed record, a signed or printed artefact, a designed report | Tagged PDF (section 11), with an HTML version where the public must use it | Pages and layout are fixed; GOV.UK treats a new PDF as a last resort without an HTML version |
| A form or text others must edit | An editable file (DOCX, ODT, a shared doc) | A PDF is hard to edit and harder to fill accessibly |
| Long-form reading on e-readers | Reflowable EPUB 3 (section 10) | Text reflows to any screen and size |
| Printed and handed over | PDF/X for the printer ([print-production.md](print-production.md)) plus a tagged PDF for screens | Print files and accessible files have different requirements |
| An application to an employer | What the posting asks for; otherwise DOCX or a text-based PDF (section 8) | Applicant tracking systems parse text, not pictures |

- **PDF/A is for archiving, not access.** It keeps a file renderable for decades; it does not make it accessible (GOV.UK).
- **Scanned pages need OCR** before anything else, or there is no text to read, search or tag.

## 2. Structure for executive readers

An executive reads the top and decides whether to read on. Put the decision there.

- **Answer first.** The governing thought, then the reasons, then the evidence: Minto's pyramid applied to prose ([presentations.md](presentations.md) section 2). Conclusions in the last section are written for the author's process, not the reader's.
- **An executive summary of one page** that stands alone: the decision asked for, three to five findings stated as claims, the recommendation, cost and risk, next step with an owner and a date (convention, matching consulting practice in [presentations.md](presentations.md) section 4).
- **Headings that state findings** in reports meant to persuade ("Night shifts drive two-thirds of errors"), topic headings in reference material people search ("Night shifts"). A reader skimming the contents of a findings report should get the argument.
- **SCQA for the introduction** when the reader needs context: the situation they accept, the complication, the question it raises, the answer.
- **Three heading levels at most** in the body; number them (1, 1.1, 1.1.1) in anything over about 10 pages so people can cite a section in a meeting (convention).
- **Plain language:** sentences around 25 words or fewer, technical terms and acronyms explained at first use (GOV.UK). Front-load each paragraph with its point; the first sentence is the one skimmers read.
- **Signal, then stop.** Bold a key phrase per page at most; a page of bold is a page with no emphasis (Mayer 2021: signalling works when sparing; see [presentations.md](presentations.md) section 6).

| Reader | Gives you | Write for them |
| --- | --- | --- |
| Executive sponsor | 2 minutes | Title, summary page, the one chart |
| Decision-maker's adviser | 20 minutes | Summary plus the sections their function owns |
| Analyst or reviewer | As long as it takes | Method, data, appendices, sources |

These times are illustrative (estimate). The point is layering: each reader stops at a complete level.

## 3. Page and type for documents

**Page sizes:** A4 (210 × 297 mm) outside North America, US Letter (8.5 × 11 in) inside it (A4 from ISO 216; Letter is the North American convention). A document sent across both should use a layout that survives either: margins of at least 20 mm and nothing pinned to the bottom 25 mm (convention).

**Body type** (Butterick, *Practical Typography*, checked December 2026; grade C, a practitioner's rules that agree with [typography.md](../typography.md)):

| Property | Print document | Screen document (HTML, on-screen PDF) |
| --- | --- | --- |
| Body size | 10–12 pt | 15–25 px; this library's floor is 16 px |
| Line spacing | 120–145% of the size | 1.4–1.6 |
| Line length | 45–90 characters (Butterick); 45–75 is this library's tighter default ([typography.md](../typography.md) section 6) | `max-width: 30em` |
| Alignment | Left, ragged right; justify only with hyphenation | Left |
| Minimum for any text | GOV.UK asks for at least 12 pt sans serif in its accessible documents | 16 px body |

- **Heading scale** around 1.2 to 1.25 between levels for documents (content ratio in [typography.md](../typography.md) section 5). Large jumps belong to editorial covers, not to section heads.
- **One family, or a serif and a sans** with a clear job each (body and headings). Tabular figures in tables, old-style figures in running text if the face has them.
- **Running heads and folios:** document title or section in the header, page number in the footer, same place on every page; leave them off the cover and section openers (convention).
- **Hierarchy by space before weight:** more space above a heading than below it, so it binds to its section ([layout.md](../layout.md) section 2).
- **Keep headings with their text,** figures with their captions, and no single line of a paragraph alone at the top or bottom of a page.

For HTML documents that will also be printed:

```css
/* untested */
@page { size: A4; margin: 20mm 20mm 25mm; }
@media print {
  body { font: 10.5pt/1.4 var(--sn-font-serif); color: #000; background: #fff; }
  h1, h2, h3 { break-after: avoid; }
  figure, table, tr { break-inside: avoid; }
  p { orphans: 2; widows: 2; }
  a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 0.85em; }
}
```

## 4. Charts and tables in documents

The rules for drawing charts are in [dataviz.md](../dataviz.md). What a document adds:

- **The caption states the finding,** with a figure number: "Figure 3. Waiting times fell after triage moved to the front desk". The unit, period and source go in a smaller line under it.
- **Put the figure beside the paragraph that discusses it,** or on the facing page, and refer to it by number. Words near the graphic they describe is one of the strongest results in multimedia learning (spatial contiguity, 9 of 9 tests, median d = 0.82; Mayer 2021).
- **Tables for exact values,** charts for shape. Many reports need both: the chart in the body, the table in an appendix.
- **Table setting:** header row repeated on each page, numbers right-aligned in tabular figures, units in the header, totals with a rule above, no vertical rules unless columns are crowded ([dataviz.md](../dataviz.md) section 8).
- **Design for greyscale printing:** one accent plus greys, labels on the data, patterns or position as backup. Someone will print it on an office printer.
- **Every chart has a text alternative** stating its conclusion, or the same point made in the text (GOV.UK). In a tagged PDF that is the figure's alt text.
- **Small multiples on one page** beat a chart per page when the comparison is the point (Tufte; [dataviz.md](../dataviz.md) section 9).

## 5. Reports and white papers

**A report** answers a question someone asked. Order (convention, following the pyramid):

1. Title that states the subject and, for a findings report, the answer; date, version, author or owner.
2. Executive summary (section 2).
3. Contents, for anything over about 8 pages.
4. Findings, one section per key-line claim, each opening with its claim.
5. Recommendations, each with owner, cost and date.
6. Method, data and limitations: what was measured, how, how many, and what it cannot show.
7. Appendices and sources.

**A white paper** explains a problem and an approach to readers who may not yet know they have the problem. It is a persuasive document that earns trust by being useful first (convention):

- Open with the problem and its cost in the reader's terms, with sources.
- Explain the approach in general terms that would help a reader even if they never buy.
- Bring in the product or the firm's method late, and label it as such.
- Cite sources for every figure; date the paper and say what changed in each revision.
- Avoid a "white paper" that is a brochure with footnotes; readers recognise it on page two.

Annual reports, as designed printed objects with financial statements, are in [editorial.md](editorial.md); regulated performance figures and their equal-prominence rules are in [premium-brands.md](premium-brands.md).

## 6. Case studies

A case study is evidence that you can do the work. Its credibility comes from specifics and from honest limits.

**The shape** (consultancy and portfolio convention): the problem and its stakes, the approach with its decisions, and the outcome with evidence. NN/g's guide to portfolio case studies (Krause 2019) asks for seven things: the problem or hypothesis, your specific role and who you worked with, how you reached the solution, whether it solved the problem, challenges and abandoned concepts, the effect on people and the business, and what you learned. It reports a survey of 204 people who hire for UX: they wanted to see how a project began, the value created, the messy process, the constraints and timeline, and how research shaped iterations.

- **A 30-second layer at the top:** one line each for problem, role, approach and result, plus one hero image. Hiring managers rarely read a portfolio word for word (Krause 2019).
- **Name your role exactly.** "I led the research and the interaction design; the visual design was by a colleague." "We" with no stated role reads as hiding.
- **Show the middle:** sketches, rejected options and why they lost. A gallery of finished screens shows taste, not judgement.
- **Confidential work:** show process images, redact or blur identifying data, or recreate the design in a neutral style without client branding (Krause 2019). Never publish screens under an NDA.
- **Three to five full case studies** in a portfolio (Krause 2019), chosen for range and for the job applied to.

**Honest evidence of impact:**

| A claim like | Is honest when it states | Otherwise say |
| --- | --- | --- |
| "Conversion rose 30%" | Baseline and new value, the period, how measured, and what else changed at the time | "Conversion rose after launch; we did not isolate the effect" |
| "Users loved it" | How many people, how recruited, what they said or did | A direct quote with its context, or nothing |
| "Saved 2 hours a week" | Who measured it, on how many people, against what | "Participants estimated…" |
| "Increased engagement" | Which metric, and why it reflects value to the person | Drop it, or name the metric |
| Outcome not yet known | The date it will be | "Shipped in March; results expected in June" |

- **Attribution:** one redesign rarely owns a business result. Say "contributed to" and name the other causes when you know them. A reviewer who has run experiments will check.
- **Use a percentage only with its base:** "from 2.0% to 2.6%" tells the reader more than "30% uplift", and is harder to inflate.

How case studies fit into professional practice and portfolios is in [briefs-handoff.md](../briefs-handoff.md).

## 7. Proposals and one-pagers

**A proposal** is a decision document for the client (convention):

1. The problem in the client's words, so they see they were heard.
2. Objectives and how success will be measured.
3. Approach, phased, with what each phase produces.
4. Deliverables, timeline and the client's own commitments.
5. Team, with the people who will actually do the work.
6. Price, with two or three options at different scopes, shown plainly where the reader expects it.
7. Assumptions, exclusions and terms; next step and a date the offer holds until.

- **Lead with a one-page summary** of problem, approach, price and timeline for the person who signs.
- **Name what is not included.** Most disputes start in scope nobody wrote down.
- **Reuse the client's terms** for their business and avoid your internal method names, which mean nothing to them.

**A one-pager** (convention): a headline claim, three supporting points, one proof (a number with its source, a quote with a name, or a recognisable client with permission), one call to action, contact. It must survive greyscale printing and a phone screen as a PDF; set body text no smaller than 9 pt in print and keep 15 mm margins for office printers (estimate).

## 8. CVs and résumés

A CV has three readers: a parser, a recruiter skimming, and an interviewer reading closely.

**The parser.** Greenhouse lists what makes a résumé fail to parse (Greenhouse Support, checked December 2026): files over 2.5 MB; uploads that are images rather than documents; photos, graphics and word art; tables, headers, footers, columns and text boxes, especially with name and contact details inside them; letters typed with spaces between them; no clear sections; inconsistent formats between sections; incomplete job titles; company names without identifiers such as Inc. or Ltd.

| For | Do | Because |
| --- | --- | --- |
| Parsing | One column; name and contact in the body, not the header | Header, footer and text-box content is skipped (Greenhouse) |
| Parsing | Standard headings: Experience, Education, Skills | The parser looks for sections it knows (convention) |
| Parsing | No tracked capitals for headings, and never spaces between letters | "E X P E R I E N C E" is not a word to a parser (Greenhouse); some PDF text extractors also read CSS letter-spacing as spaces (observed in testing the CV template) |
| Parsing | Real text in DOCX or a text-based PDF; select the text to test | Images of text have no text |
| Skimming | Job title, employer and dates aligned so they scan as a column | Recruiters spent the most time on job titles (Ladders 2018, grade C, below) |
| Skimming | Outcomes with numbers and their base | A verb and a figure beats a list of duties |
| Close reading | Most important material on page one; two pages is fine for experienced people (Butterick) | Readers may not reach page two |

- **The 7.4-second claim** (Ladders 2018) is grade C at best: a job-site's own eye-tracking study that does not report how many recruiters took part, and has been criticised for it. The direction is safe (the first pass is fast); the number is not.
- **No skill bars or proficiency charts.** "Python 80%" has no unit and no meaning, and graphics break parsing.
- **Photos, date of birth and marital status** depend on the country: common in some European and Asian markets, discouraged in the US and UK, where they invite bias (convention). Follow the posting's country.
- **Type:** one family, body 10–11 pt in print, name 18–24 pt, generous margins; employers and schools easy to see (Butterick). A design CV is itself a sample of craft; still give the parser a plain version.
- **File name:** `Firstname-Lastname-CV-2026.pdf`. Recruiters download dozens of files called "CV.pdf".
- **Be truthful.** Mirror the posting's words where they describe what you did; never add keywords you cannot defend in an interview.

## 9. Newsletters

Email mechanics (600 px columns, dark mode, client quirks) are in [advertising-email.md](advertising-email.md). The editorial design (convention):

- **A masthead and a fixed order of sections** so returning readers know where things are; the issue number and date in the masthead.
- **A short editor's note,** then three to five items, each with a headline, a one- or two-line summary and a link that says where it goes.
- **One column, live text, real headings,** images with alt text; no essential words inside images.
- **A web version and a plain-text version;** an archive page so issues can be linked and found.
- **Unsubscribe as visible as subscribe,** and frequency stated at sign-up. People stay with a newsletter that respects their inbox.

## 10. E-books (EPUB)

EPUB 3.3 is a W3C Recommendation (2023). EPUB Accessibility 1.1 became a W3C Recommendation on 17 October 2024 (W3C, read December 2026). It requires:

- **Discovery metadata:** `accessMode`, `accessibilityFeature` and `accessibilityHazard` are required; `accessibilitySummary` and `accessModeSufficient` are recommended.
- **WCAG conformance:** WCAG 2.0 Level A is the minimum; the latest WCAG 2 at Level AA is strongly recommended.
- **A conformance statement** in the exact form `EPUB Accessibility 1.1 - WCAG 2.2 Level AA`.
- **Page navigation** when the e-book reproduces a print edition's pages, with the print source identified in the metadata.

```xml
<!-- untested: inside <metadata> of the package document -->
<meta property="schema:accessMode">textual</meta>
<meta property="schema:accessMode">visual</meta>
<meta property="schema:accessModeSufficient">textual</meta>
<meta property="schema:accessibilityFeature">structuralNavigation</meta>
<meta property="schema:accessibilityFeature">alternativeText</meta>
<meta property="schema:accessibilityHazard">none</meta>
<meta property="schema:accessibilitySummary">Headings, a table of contents and alt text on every figure.</meta>
<meta property="dcterms:conformsTo">EPUB Accessibility 1.1 - WCAG 2.2 Level AA</meta>
```

- **Reflowable by default.** Fixed layout only where the page is the work (picture books, comics, some cookbooks), because fixed pages do not resize for the reader.
- **Real text and semantic headings,** a navigation document, figures with alt text, tables as tables. Images of text only where essential.
- **Type is the reader's:** set relative sizes and let the reading system choose the face and size; embed a face only for a reason, and expect it to be overridden.
- **Validate** with EPUBCheck and an accessibility checker before distribution (convention).

## 11. Accessible PDF

| Standard | What it is |
| --- | --- |
| PDF/UA-1, ISO 14289-1:2014 | Accessible tagged PDF on PDF 1.7; the version most regulations name or imply |
| PDF/UA-2, ISO 14289-2:2024 | The same aim for PDF 2.0 files only, with rules for PDF 2.0 structure types |
| Well-Tagged PDF (WTPDF) 1.0 | The PDF Association's free specification for tagged PDF 2.0, published February 2024, developed alongside PDF/UA-2 |

Sources: PDF Association and Library of Congress format pages, via search, December 2026. Conforming to PDF/UA does not by itself make the content accessible; it makes the file able to carry accessible content (PDF Association).

**What the designer controls:**

- **Styles, not formatting.** Headings made with heading styles become heading tags; bold body text set large does not (GOV.UK). Start at heading 1 for the title and never skip a level.
- **Document title and language** set in the file's properties, and the title shown in the viewer's title bar.
- **Alt text** on meaningful images and charts; decoration marked as an artifact so screen readers skip it.
- **Tables** for data only, with header cells, no merged or split cells.
- **Reading order** that follows the argument, not the visual columns; check sidebars and pull quotes, which often land in the wrong place.
- **Real lists, descriptive link text, embedded fonts with Unicode mapping,** no text converted to outlines.
- **Colour:** never the only carrier of meaning; contrast at least 4.5:1 for text (WCAG 2.2, SC 1.4.3).

**Export:** from Word or PowerPoint on Windows, tick "Document structure tags for accessibility"; on a Mac choose "Best for electronic distribution and accessibility", which uses a Microsoft online service (Microsoft Support). From InDesign, export with tagging on and set the reading order in the Articles panel (convention). A "print to PDF" driver usually produces an untagged file (convention; check the output).

**From HTML:** Chrome's own command line writes headings, lists, tables, links and language as tags, with bookmarks (measured, Chrome 159). Playwright does not unless you pass `tagged: true`, and `outline: true` for bookmarks. What is still missing either way: the XMP record that lets a file call itself PDF/UA, page numbers and empty-alt pictures marked as decoration, and link descriptions; an independent validator run on Chromium 158 found 6 failed rules against 9 untagged. So a browser's PDF is a good start and not a conforming file. `sn pdf check` lists what one file has and lacks.

**Check:** a validator (PAC or veraPDF; confirm it supports the PDF/UA part you claim), then read the file with a screen reader. A validator checks the structure exists, not that the alt text is true.

## 12. Templates

A document template is a set of named styles and layouts, so that structure, accessibility and brand come for free.

- **Paragraph and character styles for everything:** Title, Heading 1–3, Body, List, Caption, Table header, Table body, Source, Footnote. Direct formatting does not survive export as structure and makes the next edit inconsistent.
- **Master pages or sections:** cover, contents, body, appendix, back page. Running heads and page numbers live on the master.
- **Table and chart styles** set once, matching the slide template ([presentations.md](presentations.md) section 10), so a chart moves between deck and report unchanged.
- **A colophon on the inside cover or last page:** version, date, owner, contact, and what changed since the last version (convention, matching brand governance in [brand-guidelines.md](brand-guidelines.md)).
- **Example pages filled with real content,** including a long table and a figure with a long caption. Templates fail on the longest real content, never on the sample.
- **One source for HTML and PDF** where you can: write once in structured text and generate both, so the accessible version is not an afterthought.

## 13. Sources

GOV.UK, "Publishing accessible documents" (updated 9 October 2025) · Minto, *The Pyramid Principle* · Butterick, *Practical Typography*: "Typography in ten minutes" and "Résumés" (read December 2026) · Mayer, *Multimedia Learning*, 3rd ed. 2021, via his summary of research-based principles · Krause, "UX design portfolios", NN/g 2019 · Greenhouse Support, "Unsuccessful resume parse" · Ladders, eye-tracking study 2018, and its criticism in ERE · W3C, EPUB 3.3 and EPUB Accessibility 1.1 · ISO 14289-1:2014, ISO 14289-2:2024 and WTPDF 1.0 (PDF Association) · Microsoft Support, "Create accessible PDFs" · WCAG 2.2.

## 14. Checks

- [ ] The format was chosen on purpose: HTML for public screen reading, tagged PDF for fixed records, an editable file for anything others fill in.
- [ ] The first page states the decision or answer; the executive summary reads correctly on its own.
- [ ] Body text is 10–12 pt in print or at least 16 px on screen, with lines of no more than about 75 characters.
- [ ] Headings use real heading styles, at most three levels, numbered in documents over 10 pages.
- [ ] Every figure has a number, a caption that states the finding, and a source line; it sits beside the text that discusses it.
- [ ] Every chart works in greyscale and has a text alternative.
- [ ] A case study names the author's role and gives every outcome with its baseline, period and method, or says plainly it was not measured.
- [ ] A proposal shows price, options, exclusions and the date the offer holds until.
- [ ] A CV is one column, has contact details in the body, parses to text (select it to test), and is under 2.5 MB.
- [ ] An EPUB carries `accessMode`, `accessibilityFeature`, `accessibilityHazard` and a conformance statement, and passes EPUBCheck.
- [ ] A PDF has a title, a language, tags, alt text, header cells and a reading order checked with a screen reader.
- [ ] The template uses named styles throughout, with a colophon giving version, date and owner.
