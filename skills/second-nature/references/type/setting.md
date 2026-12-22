# Setting text

*The small decisions that make a page look set by hand, on the web, on slides and on paper, each with a way to check it.*

[../typography.md](../typography.md) chooses the typeface, the sizes and the features. This file sets the words. [pages.md](pages.md) shapes the page around them. [../../assets/prose.css](../../assets/prose.css) does most of it for long reading, and [../../templates/type/prose.html](../../templates/type/prose.html) shows one text set twice, as an essay and as a technical document.

**Marks.** (B §2.1.2) is a rule in Robert Bringhurst, *The Elements of Typographic Style*, second edition; other editions may number it differently. (L p. 84) is a page in Ellen Lupton, *Thinking with Type*, first edition, 2004. Both are craft practice, grade C. (tested) was run for this file in Chrome on Windows, December 2026. (MDN) is MDN browser-compat data of the same month. (suggestion) is ours. The wording and the code are ours throughout.

## Contents

1. The line
2. Rag, justification and hyphens
3. Space by size
4. Paragraphs
5. Heads on the beat
6. Quotations and verse
7. Notes
8. Openings and initials
9. Figures and numbers
10. Small capitals and emphasis
11. Lists and tables
12. Captions and small print
13. Dashes
14. The right mark
15. Languages
16. Slides and paper
17. Where the sources disagree
18. Checks

## 1. The line

- **Aim for 60 to 70 characters in one column, spaces included.** 45 to 75 is the working range, 40 to 50 suits several columns, and notes can go to 85 with generous leading (B §2.1.2). On a phone, 35 to 45 is what fits at a readable size; do not shrink the type to gain more (suggestion).
- **Set the width in `em`: about 30 times the type size** (B §2.1.2). Put it on the element that has the text size.

```css
.avoid  { max-inline-size: 65ch; }  /* 73 characters a line in Segoe UI, 86 in Georgia (tested) */
.prefer { max-inline-size: 30em; }  /* 62 in both, longest line 70 (tested) */
```

`ch` is the width of the zero, and a zero is wider than an average letter. Across thirteen common text faces `65ch` held 73 to 91 characters (measured from the font files). Use `ch` for what it is: a field that holds a known number of digits.

- **One space after a full stop** (B §2.1.4).

**Check.** Count characters per rendered line, not CSS units: wrap each character of a paragraph in a `Range`, group the rectangles by baseline, drop the last line of each paragraph. The average is 45 to 75 and no line passes 80.

## 2. Rag, justification and hyphens

- **Set text ragged unless you have a reason.** Keep the word space fixed and leave automatic hyphens off (B §2.1.3; L p. 165).
- **Justify only with at least 40 characters a line, hyphens on and `lang` set** (B §2.1.2). 60 is safer: at 31 em the word spaces ran from 0.24 to 0.40 em, at 25 em up to 0.47 (tested).
- **Hyphenate narrow columns too,** within limits: two letters kept, three carried over, three lines in a row at most (B §2.4.1, §2.4.3). Never break names, headings or buttons.

```css
/* avoid */  p { text-align: justify; }
/* prefer */ p { text-align: start; hyphens: manual; text-wrap: pretty; }
/* prefer, for a justified column of 40 characters or more */
.column { text-align: justify; hyphens: auto; hyphenate-limit-chars: 6 2 3; hyphenate-limit-lines: 3; }
.column :is(h1, h2, h3, .name) { hyphens: manual; text-align: start; }
```

`hyphenate-limit-chars` works in Chrome 109, Firefox 137 and Safari 27.3; `hyphenate-limit-lines` in Safari only, without a prefix from 27.3 (MDN).

- **Look at the shape of the rag.** Wedges, steps and a line far shorter than its neighbours are faults (L p. 84). Mend them with a small change of width or wording.
- **The last line of a paragraph** is never half a word, nor one word of under four letters (B §2.4.2).
- **Break short lines for sense.** `text-wrap: balance` evens the lengths and knows nothing of meaning, so keep phrases whole: `<span style="display: inline-block">for the price of one</span>`.
- **Bind what must not part:** `5&nbsp;km`, `page&nbsp;3`, `14&nbsp;March` (B §2.4.6).

**Check.** Search the CSS for `justify` without `hyphens: auto`. Measure line widths: a line under 60% of both neighbours, or three in a row steadily growing, needs a person to look (suggestion).

## 3. Space by size

| Text | Letter space | Line height on screen | Why |
| --- | --- | --- | --- |
| Lower case, 14 to 24 px | 0 | 1.4 to 1.6 | It was spaced for this size (B §2.1.7) |
| Lower case, 12 px and under | 0 to +0.01 em | 1.35 to 1.45 | Small type needs air (convention) |
| Lower case, 40 px and up | −0.01 to −0.025 em | 1.05 to 1.2 | Text spacing looks loose when enlarged (convention). Less for a face with a display cut |
| Capitals and small capitals in text | +0.05 to +0.1 em | as the text | They were drawn to stand beside lower case (B §2.1.6) |
| A few display capitals | up to +0.2 em | 1.3 and up | More space in the line asks for more between lines (B §2.1.6) |
| Codes and long serial numbers | +0.02 to +0.05 em | as the text | They are read one character at a time (B §2.1.6) |

- **Add line space** for a longer line, a darker or larger-looking face, a sans, and text full of capitals or raised figures (B §2.2.1).
- **Never track italics or lower-case text to fill a line,** and never stretch letters (B §2.1.7, §2.1.9). Change the words, the size or the width of the column.
- **Widen word spaces with tracked capitals.** `letter-spacing` opens them by the same amount as the letters, which is too little (suggestion): add `word-spacing: 0.1em`.
- **Kern large titles by eye.** Check T, V, W, Y, L beside round letters and lower case, and 1 beside other digits (B §2.1.8; L p. 80).

```css
/* avoid */  .label { text-transform: uppercase; }  .lead { letter-spacing: 0.05em; }
/* prefer */ .label { text-transform: uppercase; letter-spacing: 0.06em; word-spacing: 0.1em; }  .lead { letter-spacing: 0; }
```

**Check.** `node scripts/typecheck.mjs <file>` reports loose or tight tracking and stretched letters.

## 4. Paragraphs

- **Choose one signal for a new paragraph: an indent or a space, never both.** Indents suit continuous reading; space suits text that is scanned, such as documentation, interfaces and email.
- **Indent by 1 em, up to 2 em when lines are long** (B §2.3.2). More than 3 em leaves holes beside short last lines.
- **The first paragraph after a heading, a figure or a break starts flush** (B §2.3.1). The gap has already marked it.
- **Space between block paragraphs: half a line to one line.** Half a line is enough to see and keeps the text together (suggestion).

```css
/* avoid */  p { text-indent: 2em; margin-block-end: 1em; }
/* prefer, for reading */  p { margin: 0; }  p + p { text-indent: 1em; }
/* prefer, for scanning */ p + p { margin-block-start: calc(var(--sn-line) / 2); }
```

**Check.** In the computed styles, no paragraph has both an indent and a margin above it, and none directly after a heading is indented.

## 5. Heads on the beat

- **Change one thing per level:** size, or weight, or style, or small capitals (B §3.5.1). Three cues on one level is the most (L p. 94).
- **Let weight fall as size rises** (B §3.5.1). A large heading is already loud. For example 650 at text size, 600 at 1.33 em, 450 at 2.5 em.
- **Put the larger gap above a heading** and the smaller one under it, so it joins the text it introduces.
- **Height plus space above plus space below makes a whole number of lines** (B §2.2.2). Text then returns to the same grid. It matters where columns, facing pages or side notes stand next to each other. In one scrolling column only the consistent spacing shows.

```css
/* avoid */  h2 { font-size: 1.4em; font-weight: 700; color: var(--sn-accent); margin: 1em 0; }
/* prefer: 1.5 + 1 + 0.5 = 3 lines */
h2 { font-size: 1.3333em; font-weight: 600; line-height: var(--sn-line); margin-block: calc(var(--sn-line) * 1.5) calc(var(--sn-line) / 2); }
```

- **`--sn-line` is one line of body text. Do not use `1rlh` for it.** `rlh` reads the line height of `html`, and this library, like many sites, sets size and leading on `body`: `1rlh` gave 18 px where a line was 25 (tested). `1lh` is right only on an element that has the text's own size and leading.
- **Keep a heading with its text in print:** `break-after: avoid`.

**Check.** Sort headings by size; weight must not rise with it. Divide the distance between two paragraphs on either side of a heading by the line: the remainder is under 2 px where columns stand side by side.

## 6. Quotations and verse

- **Set off a block quotation with one device:** an inset, or a smaller size, or italic, or a rule (B §2.3.3). Half a line to a line of space on each side.
- **A block quotation needs no quotation marks** unless it is speech or the reader could mistake whose words they are (convention).
- **Hang the opening mark** so the letters keep a straight edge.
- **Verse keeps its line breaks.** Indent it, or centre the block on its longest line (B §2.3.4). A line too long for the screen turns over with an indent, so nobody takes it for a new line.

```css
/* avoid */  blockquote { border-inline-start: 4px solid; padding: 1em; background: #eee; font-style: italic; }
/* prefer */ blockquote { margin: var(--sn-line) 1.5em; hanging-punctuation: first; }
@supports not (hanging-punctuation: first) { blockquote > p:first-child { text-indent: -0.42em; } }  /* tune to the face */
.verse { inline-size: fit-content; max-inline-size: 100%; margin-inline: auto; text-indent: 2em hanging each-line; }
```

`hanging-punctuation` is Safari only. `text-indent` with `hanging each-line` works in Chrome 146, Firefox 121 and Safari 15 (MDN).

**Check.** Count the devices on each quotation: inset, size, italic, rule, tint, marks. More than two is a fault.

## 7. Notes

- **Side notes are the easiest to use, then footnotes, then endnotes** (B §4.3.1). On a wide screen put the note level with its line. On a phone open it under the line or in a popover, not only at the foot of the page.
- **A small raised number in the text, a full-size number at the note** (B §4.3.3), hung to the left, with no full stop.
- **Make the raised number small and semibold** (B §4.3.2). It must not push the line down.
- **Use numbers.** After * † ‡ readers lose the order (B §4.3.2), and beside a name * and † can mean birth and death.
- **Link both ways,** and give each link a target of at least 24 by 24 px or enough clear space around it (WCAG 2.2, SC 2.5.8 exempts links in a sentence).

```css
/* avoid */  sup { vertical-align: super; font-size: smaller; }     /* can open up the line */
/* prefer */ .ref { position: relative; inset-block-start: -0.45em; font-size: 0.68em; font-weight: 600; line-height: 0; }
```

`font-variant-position: super` uses figures drawn for the job, but Chrome and Safari do nothing when the font lacks them (MDN), and a full-size number on the baseline is worse than none.

**Check.** The line with a note number is as tall as its neighbours. Every number has a note and every note links back.

## 8. Openings and initials

- **Show where reading starts.** On a quiet page a flush paragraph is enough. On a busy one use an initial, or the opening words in small capitals (B §4.1.4).
- **An initial stands on a baseline of the text,** and its top meets the capitals of the first line. Size it by the height of the capital, not by the font size.
- **Keep it tight to the rest of its word,** then use small capitals for a few words as a bridge.
- **One initial per chapter or article.** Not on interfaces, and not on a paragraph shorter than the initial.

```css
/* avoid */  p::first-letter { font-size: 4em; float: left; }
/* prefer */ .open::first-letter { -webkit-initial-letter: 3; initial-letter: 3; margin-inline-end: 0.12em; }
```

`initial-letter` works in Chrome 110 and, prefixed, in Safari; not in Firefox (MDN). For Firefox float the letter and size it as (2 lines + cap height of the text) ÷ the font's cap-height ratio; prose.css does this, and it landed on the third baseline when forced in Chrome (tested; not yet seen in Firefox).

**Check.** Zoom to 400%. The foot of the initial and the third line share a baseline within 1 px.

## 9. Figures and numbers

| Where | Figures | CSS |
| --- | --- | --- |
| Sentences | Old-style, proportional (B §3.2.1) | `oldstyle-nums proportional-nums` |
| Titles in capitals | Lining, proportional | `lining-nums proportional-nums` |
| Tables, prices, timers, forms | Lining, tabular | `lining-nums tabular-nums` |
| Codes and identifiers | Lining, with a slashed zero, except where ø is a letter | `lining-nums slashed-zero` |

- **The font must have them.** Read the font's feature list. Segoe UI has small capitals and old-style figures; the Segoe UI Variable file has neither (read from the files).
- **Group long numbers** in twos or threes with spacing, not typed spaces: a copied number stays whole.
- **Unit after a non-breaking space:** `5&nbsp;km`, `20&nbsp;°C`. No space in 5% in English; French and German put one (convention).
- **A true minus and a true multiplication sign:** −4, 210 × 297 mm.

```html
<!-- avoid -->  -4 C, 210x297mm, IBAN GB29 NWBK 6016
<!-- prefer --> −4&nbsp;°C, 210&nbsp;×&nbsp;297&nbsp;mm, <span class="group">GB29</span><span class="group">NWBK</span><span class="group">6016</span>
```

**Check.** Every number column has `tabular-nums`. Search text for a digit, x, digit, and for a hyphen before a digit.

## 10. Small capitals and emphasis

- **Set abbreviations of three or more capitals in small capitals inside a sentence,** tracked by 5% (B §3.2.2). Keep full capitals for two-letter codes and initials, and in interfaces.
- **Type the capitals; let CSS change the look.** Search, copying and screen readers then get the real text.
- **Never accept invented small capitals:** set `font-synthesis: none`. A font without them then shows plain capitals.
- **One shift is enough for emphasis** inside a sentence: italic, or bold, or small capitals (L p. 94).
- **Punctuation after a bold word stays regular; after italic it goes italic** (B §3.5.2).
- **Brackets stay upright in italic text** (B §5.3.2), **and the italic ampersand is the better one for a title** (B §5.1.3). `unicode-range` does both without touching the text:

```css
@font-face { font-family: Body; font-style: italic; src: url(body-italic.woff2); }
@font-face { font-family: Body; font-style: italic; src: url(body-roman.woff2); unicode-range: U+28-29, U+5B, U+5D, U+7B, U+7D; }
@font-face { font-family: Amp; src: url(body-italic.woff2); unicode-range: U+26; }
h1 { font-family: Amp, Body, serif; }
```

Tested in Chrome. The two files do not kern with each other, so look at f) and similar pairs.

**Check.** `<strong>` or `<b>` does not end in a comma or full stop. No element inside a sentence differs from it in two ways, links aside.

## 11. Lists and tables

- **Hang the marker** outside the text edge, or align the text to the paragraph and the marker in the margin.
- **A hung number needs no full stop or bracket** (B §4.4.2): position already sets it apart.
- **No extra space between one-line items.** Add half a line only when items are paragraphs (suggestion).
- **Keep a label next to its value.** Pushing them to opposite edges, or joining them with dots, makes the eye do the work (B §2.1.10).

```css
/* avoid */  .row { display: flex; justify-content: space-between; }   /* on a wide container */
/* prefer */ .pairs { display: grid; grid-template-columns: max-content auto; column-gap: 1em; justify-content: start; }
@counter-style plain { system: extends decimal; suffix: "\2002"; }  ol { list-style: plain; }
```

- **Tables: let alignment draw the columns.** Words left, numbers right or on the decimal; rules only along the row, none around the outside (B §4.4.1; L p. 157). Tint groups of related rows, not every other row (L p. 157).
- **Hang note marks outside the digits** so the column stays straight (B §4.4.3): `td .mark { position: absolute; }`.
- **Keep words horizontal and full size.** Edit the header instead of turning or shrinking it. A turned label for a whole group of rows is the exception (L p. 159).

**Check.** No text pair in one row is more than about 15 em apart. No table has a border on all four sides of its cells.

## 12. Captions and small print

- **Put the caption close to its picture and make it one size,** then separate its parts by style: title in small capitals or bold, facts in roman, comment in italic (after L p. 44).
- **Four small lines can equal three lines of text:** 0.8 of the size on 0.75 of the line. Notes and captions then meet the text at every third line (suggestion; L p. 35 shows two to one).
- **Finish the small print:** footer, credits, dates, legal lines. Same figures, marks and spacing as the text (B §1.2.6).

**Check.** Read only the smallest text on the page. It has real quotes, real dashes, 4.5:1 contrast and no more than 85 characters a line.

## 13. Dashes

| Mark | Use | Example |
| --- | --- | --- |
| Hyphen - | Joins a compound | well-made |
| En dash – | A range, closed up | 1990–94, pages 12–18 |
| "to" | A range whose ends contain spaces, or one that starts with "from" (B §5.2.2) | 30 March to 2 June |
| Minus − | Negative numbers | −4 |

**An aside takes a spaced en dash – like this – or a closed em dash. Both are correct.** Bringhurst prefers the en dash (B §5.2.1), most American style guides the em dash, much British publishing the en dash. Follow the house style, pick one and never mix them. A colon, a comma or two sentences often read better than either.

- **Never two hyphens, and never a spaced hyphen.**
- **Keep the dash with the word before it:** put `&nbsp;` before a spaced en dash so no line starts with one.

**Check.** One file uses one kind of aside dash. `scripts/typecheck.mjs` finds hyphens in ranges, spaced hyphens and double hyphens.

## 14. The right mark

| Typed | Set | Code |
| --- | --- | --- |
| "so", it's | “so”, it’s | U+201C, U+201D, U+2019 |
| ‘90s, ‘tis | ’90s, ’tis: always an apostrophe | U+2019 |
| 6'2" | 6′2″, primes for feet, inches, minutes, seconds | U+2032, U+2033 |
| ... | …, or full stops with hair spaces if the face draws it badly. English sentence end: four dots | U+2026 |
| 1/2 | ½, or 1⁄2 with a fraction slash | U+00BD, U+2044 |
| 20ºC | 20 °C: a degree sign, not the ordinal | U+00B0 |
| C# in music | C♯ | U+266F |
| 1930's | 1930s | none |
| J.K. Rowling | Close up initials, with a narrow no-break space if any | U+202F |

- **Judge a face by its brackets, quotes, dashes and @** before you choose it (B §5.1.2).
- **`diagonal-fractions` goes on a `<span>` around the fraction.** On a paragraph it also changes dates such as 3/12.
- **One exclamation mark** (B §5.2.8).

**Check.** Run `scripts/typecheck.mjs`. Leave code, URLs and data alone. Report; do not auto-correct names or product codes.

## 15. Languages

| Language | Quotation marks | Watch for |
| --- | --- | --- |
| English | “so” or ‘so’, one kind first throughout | Marks and commas: follow American or British practice, not both |
| French | « ainsi », no-break spaces (U+00A0) inside | The same space before a colon, a narrow one (U+202F) before ; ! ? Swiss practice differs |
| German | „so“ or »so« | ß is spelling; capital ẞ exists |
| Spanish, Italian | «así», «così» | Spanish opens with ¿ and ¡ |
| Polish | „tak” | |
| Turkish | “böyle” | Two pairs: ı I and i İ. An fi ligature must not hide the dot |
| Romanian | „așa” | ș ț with a comma below (U+0219, U+021B), not a cedilla |
| Catalan | «així» | l·l with a midpoint (U+00B7) |
| Hawaiian | “penei” | ʻokina (U+02BB), not an apostrophe |

- **Mark every language with `lang`,** down to one phrase: it selects hyphenation, quotation marks for `<q>` and local letter shapes. Look at what `<q>` gives you: Chrome set French without the inner spaces and Spanish with “ ” (tested).
- **Test every name you will print against the font.** One letter from a fallback face inside a word is the clearest sign of nobody looking. Set the whole word in a face that has it (B §6.7.4).
- **Two scripts side by side:** choose the scarcer script first, then a Latin to match its weight, contrast and apparent size by eye (B §6.6.1 to §6.6.3). More in [../internationalization.md](../internationalization.md) section 4.

**Check.** DevTools, Computed, Rendered Fonts: one family for each run of text. For automation use the protocol method `CSS.getPlatformFontsForNode`; comparing widths on a canvas can pass a missing letter (tested).

## 16. Slides and paper

**Slides.** One thought per line; break lines for sense, by hand. No hyphens, no justified text. Line height 1.1 to 1.3, because lines are short. Lining figures. Hang bullets and quotation marks. Keep 40 characters a line or fewer in the room, 60 in a deck that is read alone (suggestion). Sizes are in [../media/presentations.md](../media/presentations.md).

**Paper.** 9 to 11 pt text for a book face, 10 to 12 pt for reports, on 120 to 145% leading; 12 pt or more for clear print. Judge by x-height, not points. More in [../media/editorial.md](../media/editorial.md) section 5.

- **Carry two lines or more over a page turn.** One closing line alone at the top is a widow (B §2.4.8). A first line left alone at the foot (an orphan) is a small fault. A one-word last line is neither; section 2 covers it.
- **Mend a page by running earlier pages one line long or short, in pairs** (B §2.4.9, §8.8.3). Never by stretching the leading.
- **What hangs on screen may vanish in print.** Chrome cut off bullets and heading numbers that hung into the page margin (tested). Give the margin to the text block, not to `@page`, or bring the marks inside.

```css
@media print {
  p { widows: 2; orphans: 2; }                     /* not in Firefox (MDN) */
  h1, h2, h3, caption { break-after: avoid; }
  figure, table, blockquote { break-inside: avoid; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
}
```

**Check.** Print to PDF and look at every page: top line, foot line, tables split from their captions, marks at the left edge.

## 17. Where the sources disagree

| Question | Positions | Use |
| --- | --- | --- |
| Line length | Print: 45 to 75, ideal 66 (B). One screen study: about 55 read best (Dyson and Haselgrove 2001, grade B) | 60 to 70 for reading, nearer 55 for reference text and tired readers |
| Hyphens in ragged text | Off (B, L). Designers of narrow columns turn them on | Off, except in running columns under about 40 characters or in languages with long words. Short side notes stay off |
| Tracking capitals | 5 to 10% (B), 5 to 12% (Butterick) | 5 to 10% in text; more only for a few display capitals |
| Tracking lower case | Not without a reason (B). A slightly open text can be a legitimate texture (L p. 81) | 0. Up to +0.01 em on purpose, never on italics |
| Ellipsis | Its own character, or spaced points up to 1/5 em (B §5.2.7) | The character …; change it only in display type |
| Print text size | 10 to 12 pt (Butterick), 9 to 11 (L p. 37) | By x-height: large ones 9 to 10, small ones 11 to 12 |

## 18. Checks

- [ ] Counted on the rendered page, prose lines average 60 to 70 characters on a wide screen and none passes 80.
- [ ] Ragged text has no automatic hyphens; justified text has hyphens, `lang` and at least 40 characters a line.
- [ ] Paragraphs use an indent or a space, not both, and the first after a heading is flush.
- [ ] Headings change one thing per level, get no heavier as they grow, and sit closer to what follows.
- [ ] Vertical space comes from `--sn-line` or `--sn-prose-line`, not `rlh`.
- [ ] Each quotation has one device; each note number leaves its line height alone and links both ways.
- [ ] Sentences use old-style or proportional figures; every number column is lining and tabular.
- [ ] Each feature asked for exists in the font: small capitals, figures, superiors.
- [ ] Labels sit next to their values, with no dots between.
- [ ] One kind of aside dash; true minus, × and primes; curly quotes; one language's marks per language.
- [ ] `node scripts/typecheck.mjs <file>` reports nothing, and a person has looked at 390 px, at 1400 px and in print.
