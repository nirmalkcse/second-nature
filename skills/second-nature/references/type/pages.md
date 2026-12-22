# Pages: the shape of the page and of the text on it

*How to choose a page, place a block of text on it, and get the sizes, notes, folios and endings to agree, for paper and for screens.*

A page is two shapes: the sheet, and the block of text inside it. The margins are what is left. Decide the two shapes first and the margins follow. This file gives recipes with the arithmetic done, and a script that does it for any size: `node scripts/page.mjs a5`.

Neighbours: [setting.md](setting.md) (lines, spaces, paragraphs), [../media/editorial.md](../media/editorial.md) (trim sizes, grids, covers, navigation), [../foundations/composition.md](../foundations/composition.md) (canons and proportion systems, graded), [../media/print-production.md](../media/print-production.md) (bleed, binding, paper), [../internationalization.md](../internationalization.md) (scripts and languages in interfaces).

**How claims are marked.** *Bringhurst* with a rule and page number means *The Elements of Typographic Style*, second edition; later editions may number differently. (convention) is common practice, (suggestion) is this toolkit's advice, (computed) is arithmetic you can repeat with the script, (tested) was run in Chrome in December 2026.

## Contents

1. The five numbers
2. Page and block
3. Recipes
4. Worked pages for paper
5. Slides
6. Web articles
7. Columns
8. Side notes
9. Verse
10. An index
11. Scales: one ruler for sizes and spaces
12. Folios and running heads
13. Ending a page and a spread
14. Margins and binding
15. More than one script or language
16. Checks

## 1. The five numbers

Settle these in order. Each one limits the next.

| Number | How to get it | Usual range |
| --- | --- | --- |
| Page, height ÷ width | From the job: the sheet, the screen, the pictures | Books 1.25 to 1.8 (Bringhurst 8.3.2, p 161) |
| Type size and leading | From the reader and the distance | Paper 9 to 11 pt on 12 to 15; screen 16 to 20 px at 1.4 to 1.6 (convention) |
| Line length | 45 to 75 characters in one column, 40 to 50 in several (Bringhurst 2.1.2, pp 26–27) | Width ÷ size ÷ average letter width |
| Block, depth ÷ width | Whole lines × leading, over the line length | 1.4 to 1.8 for reading |
| Margins | What remains, shared out by a recipe | Uneven from top to foot |

**Measure your face.** The script assumes an average letter, with its space, of 0.45 em. That is a careful figure: most book faces are narrower. One English paragraph measured (tested): Garamond 0.38, Times New Roman 0.40, Cambria 0.42, Constantia 0.43, Georgia, Arial and Segoe UI 0.44, Verdana 0.51. Run this on your own text and pass the answer as `--face-width`:

```js
const p = document.querySelector('article p'), s = getComputedStyle(p);
const c = document.createElement('canvas').getContext('2d');
c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
const text = p.textContent.replace(/\s+/g, ' ').trim();
c.measureText(text).width / text.length / parseFloat(s.fontSize); // average letter in em
```

By hand: set a paragraph, count the characters in five full lines, and divide the width of those lines by the count and by the size.

**Check:** the script's line length and a hand count of three full lines agree within five characters.

## 2. Page and block

- **Repeat the page shape or leave it clearly.** A block of 1:1.41 on a 1:1.41 page is a decision, and so is 1:1.62. A block of 1:1.45 looks like a mistake (Bringhurst 8.4.2, p 163). Keep at least 5% between them unless they are equal (suggestion). The script warns below 2%.
- **Even sideways, uneven up and down.** Facing pages mirror each other. The block sits high, with more space below than above (convention).
- **Make reading columns taller than wide** (Bringhurst 8.4.1, p 163). On a screen this means the visible part of the column.
- **Go broad only for a reason:** maps, tables, wide pictures, side notes, two columns (Bringhurst 8.3.2, p 161).
- **Let the pictures choose the page.** Take the average picture and make the page a little deeper, so that a caption and a foot margin fit (Bringhurst, p 161).

| Shape, height ÷ width | Where it comes from | Good for (convention) |
| --- | --- | --- |
| 1.18 to 1.25 | Broad book | Art, plans, two columns |
| 1.294 | US Letter | Reports; one column of text is too wide |
| 1.414 | ISO sheets | Any A size; keeps its shape when folded in half |
| 1.5 | 6 × 9 in, folds to 1.333 | Books |
| 1.545 | 5.5 × 8.5 in | Booklets |
| 1.618 | Golden section | Blocks more often than pages |
| 2 to 3 | Tall columns | Columns inside a page, folders, phones |

**What the golden section is worth.** As a claim that people find 1.618 most pleasing, the evidence is weak: grade D in [../foundations/composition.md](../foundations/composition.md). As a recipe it does a plain job. It splits a width into a large part and a small part that do not look equal, and 5:8 does it nearly as well. Use it for that, and do not explain a layout with it.

**Check:** print the page small, 3 cm high. The block should read as one shape with a clear place on the page.

## 3. Recipes

`w` is the page width and `h` its height. Each recipe is a convention: a starting place that has worked, not a law. `node scripts/page.mjs recipes` lists them.

| Recipe | Spine | Top | Fore-edge | Foot | Use it for |
| --- | --- | --- | --- | --- | --- |
| `iso-ninths` | w/9 | w/9 | 2w/9 | 2w/9 | A4, A5, A6 for reading. The block becomes 1:1.62 |
| `iso-twelfths` | w/12 | w/12 | w/6 | w/6 | The same pages when paper matters |
| `ninths` | w/9 | h/9 | 2w/9 | 2h/9 | An unhurried book. The block repeats the page and covers 44% |
| `twelfths` | w/12 | h/12 | w/6 | h/6 | The same book on less paper: 56% |
| `sidenotes` | w/9 | w/9 | 2w/9 | 2w/9 | Short notes inside the fore-edge |
| `annotated` | w/12 | h/18 | w/3 | h/9 | Manuals and study editions |
| `poem` | w/5 | w/10 | w/5 | w/5 | Verse |
| `index` | w/20 | h/30 | w/15 | h/15 | Five narrow columns |
| `broad` | h/11 | 5h/66 | 5h/22 | 3h/22 | Wide pages, two columns |
| `slide` | w/12 | to fit | w/6 | to fit | One exhibit and a few words |
| `web` | w/9 | 3 lines | 2w/9 | 4.5 lines | An article with notes |

Most of the paper recipes are adapted from Bringhurst 8.7 (pp 170–176); `iso-twelfths` and the last two are ours (suggestion).

After a recipe, do three things (Bringhurst 8.8, pp 177–178, for the order):

1. **Cut the depth to whole lines.** Give the spare to the foot.
2. **Look at two facing pages,** not one.
3. **Move the block by eye,** a millimetre or two, then stop.

**Check:** margins measured on the finished PDF match the script within 0.5 mm.

## 4. Worked pages for paper

All computed. Characters use 0.45 em; most book faces give a few more.

| Page and recipe | Type | Spine, top, fore-edge, foot (mm) | Block (mm) | Shape | Characters | Lines |
| --- | --- | --- | --- | --- | --- | --- |
| A5, `iso-ninths` | 10/13 pt | 16.4, 16.4, 32.9, 32.9 | 98.7 × 160.7 | 1:1.63 | 62 | 35 |
| A5, `twelfths` | 10/13 | 12.3, 17.5, 24.7, 35 | 111 × 157.5 | 1:1.42 | 70 | 34 |
| 6 × 9 in, `ninths` | 11/14 | 16.9, 25.4, 33.9, 50.8 | 101.6 × 152.4 | 1:1.50 | 58 | 30 |
| A4, `iso-ninths`, two columns | 10/13 | 23.3, 23.3, 46.7, 46.7 | 140 × 227 | 1:1.62 | about 41 each | 49 |
| A4, `annotated` | 11/15 | 17.5, 16.5, 70, 33 | 122.5 × 247.5 | 1:2.02 | 70 | 46 |
| US Letter, `annotated` | 11/15 | 18, 15.5, 72, 31 | 125.9 × 232.8 | 1:1.85 | 72 | 44 |
| 138 × 216 mm, `poem` | 10/13 | 27.6, 13.8, 27.6, 27.6 | 82.8 × 174.6 | 1:2.11 | 52 | 38 |
| 230 × 270 mm, `broad` | 10/13 | 24.5, 20.5, 61.4, 36.8 | 144.1 × 212.7 | 1:1.48 | 43 each | 46 |

- **A4 and US Letter are too wide for one column of book type.** With ninths, A4 at 10 pt runs to 88 characters. Use two columns, a note margin, or larger type. `annotated` is the least work for a report.
- **A5 is the easy page.** At 10/13 pt the ISO recipe holds 35 lines almost exactly: 160.5 mm of type in 160.7. The template `templates/print/booklet.html` is this page, built.

```css
/* A5, ISO ninths, from: node scripts/page.mjs a5 --css */
@page { size: 148mm 210mm; }
@page :right { margin: 16.44mm 32.89mm 33.04mm 16.44mm;
  @bottom-right { content: counter(page); vertical-align: top; padding-top: 13pt; } }
@page :left { margin: 16.44mm 16.44mm 33.04mm 32.89mm;
  @bottom-left { content: counter(page); vertical-align: top; padding-top: 13pt; } }
body { margin: 0; font-size: 10pt; line-height: 13pt; orphans: 2; widows: 2; }
```

Boxes such as `@bottom-right` print from Chromium 131. Firefox and Safari leave them out (MDN compatibility data, December 2026).

**Check:** count the lines on three full pages of the PDF. The number is the one the script gave.

## 5. Slides

A 16:9 screen is a broad page, 1:0.56. Text that fills it is unreadable, so cut a better shape out of it (suggestion).

- **1920 × 1080:** left 160, right 320, top 76, foot 114. The block is 1440 × 890 (computed).
- **The exhibit is the 890 square.** After a gap of 40, a column of 510 is left for words: about 35 characters at 32 px.
- **Keep the same four edges on every slide.** The audience then sees what changed, not that everything moved.
- **Words on one side, exhibit on the other, titles on one line height.** A slide with only words uses the 890 width and leaves the rest empty.

**Check:** flip through the deck fast. The title, the exhibit's edge and the source line do not jump.

## 6. Web articles

A window has no fixed page, so the page canon does not carry over. Two parts do: a column that is taller than it is wide, and a column set off centre so that one margin can work (suggestion).

At 1440 px: left 160, right 320, and 960 between. The script gives the text 569 px and the notes 351 px, with 40 between. At 18 px that is about 70 characters. On a phone 390 px wide the text is 350 px and about 43 characters (computed).

```css
/* from: node scripts/page.mjs 1440x900px --css */
.article { margin-inline: auto; max-width: 34em; padding: 2lh 1.25rem 3lh; font-size: 1.125rem; line-height: 1.5; }
.article > * { margin-block: 0; }
.article > .note { margin-block: 1lh; font-size: .8em; }
@media (min-width: 60rem) {
  .article { max-width: none; padding: 3lh 0 4.5lh;
    margin-inline: max(100% / 9, (100% - 57em) / 3) max(200% / 9, (100% - 57em) / 1.5);
    display: grid; grid-template-columns: minmax(0, 1.618fr) minmax(0, 1fr); column-gap: 2.5rem; }
  .article > * { grid-column: 1; }
  .article > .note { grid-column: 2; margin-block: 0; }
}
```

- **The text stops growing.** The `57em` in the margins holds text, gap and notes to 57 times the type size, so the text column stays near 75 characters. On wider windows the margins take the rest, still one part to two.
- **Put each note after its paragraph in the source.** On a phone it then lands where it belongs. A note taller than its paragraph opens a gap in the text, so keep notes short.
- **No notes and no pictures?** Then one centred column of 34em is enough. An empty working margin is only an offset.
- **Space in `lh`,** so that gaps follow the leading.

**Check:** at 390, 768, 1440 and 1920 px wide, count the characters in three full lines. All are between 32 and 75.

## 7. Columns

- **Set 40 to 50 characters in each of several columns** (Bringhurst 2.1.2, p 27). Below 40, drop the justification and allow hyphens.
- **Gap: at least one line of leading** (convention), and clearly more than the widest word space. On A4 with two columns, 13 pt leading gives a gap of at least 4.6 mm; use 5 to 6.
- **A rule between columns replaces some of the gap.** Use one when the columns hold different things.
- **Line up neighbouring lines.** Side by side, a third of a line out of step is easy to see. Make every heading, picture and gap a whole number of lines deep.
- **Fill in order.** Balance the columns on the last page of a section, or let the last one end short. Do not balance halfway.
- **On screens, do not make people scroll up for the next column.** Use columns only for short blocks that fit in the window, or for lists.

**Check:** lay a ruler across the page at any line of the first column. It touches the feet of the letters in every other column.

## 8. Side notes

Notes beside the sentence are found faster than notes at the foot, and those faster than notes at the end (Bringhurst 4.3.1, p 68, as opinion).

| Page | Text | Note column | Gap | Note line |
| --- | --- | --- | --- | --- |
| A5, `sidenotes` | 98.7 mm | 22.2 mm | 3.3 mm | about 17 characters at 8 pt |
| A4, `annotated` | 122.5 mm | 46.7 mm | 5.8 mm | about 33 at 8.8 pt |
| US Letter, `annotated` | 125.9 mm | 48 mm | 6 mm | about 34 at 8.8 pt |

- **Size: 75 to 85% of the text.** The leading may be the text's own, or tighter if the notes never sit level with each other (suggestion).
- **The gap can be small** because the size already separates note from text. Do not add a rule or a box.
- **Set notes ragged, with no hyphens,** and write them for the column: at 17 characters, under 20 words.
- **First line of the note level with the line that calls it.** When two notes would touch, the later one moves down.
- **Numbers:** small and raised in the text, full size at the note (Bringhurst 4.3.3, p 69).
- **Keep notes on the outer side** of both pages. Leave at least 5 mm to the trim.
- **On a phone** the note goes under its paragraph, or opens in place. Do not send the reader to the end of the page.

**Check:** search the PDF for each call number. Its note is on the same page and no two notes overlap.

## 9. Verse

- **The longest line sets the width,** and only a few lines should turn over. Give a turned line an indent deeper than any other in the poem.
- **Centre the block, not the lines.** Place the poem so that its usual line length looks centred. Every line still starts at the left (convention).
- **Do not justify and do not hyphenate.** Do not alter the poet's spaces or indents.
- **Break pages between stanzas.** If a stanza must split, leave two lines on each side, and never leave the reader unsure whether a stanza ended.
- **Start each poem on a new page** in a collection when there is room.

On 138 × 216 mm the recipe leaves 82.8 mm: 52 characters at 10/13 pt and 38 lines (computed). Ten syllables of English usually fit.

**Check:** list the turned lines. More than one in twenty means smaller type, a wider block or a wider page (suggestion).

## 10. An index

- **Many narrow columns.** On A4 at 7/9.1 pt: five columns of 34.3 mm, 3.5 mm apart, 31 characters and 83 lines a column (computed). On A5, use three columns at 8 pt.
- **Ragged right, no hyphens in names, turned lines indented** deeper than sub-entries.
- **A comma or a wide space before the page number,** never a row of dots across the column.
- **Figures that match the text,** and full ranges: 128–131.
- **When an entry runs over a page turn,** repeat its head with "continued".
- **Seven point is for looking things up, not for reading,** and not for a public that includes low vision: see [../media/editorial.md §14](../media/editorial.md).

**Check:** ask someone to find three entries. Time them; ten seconds each is good (suggestion).

## 11. Scales: one ruler for sizes and spaces

A scale is a short list of numbers that you allow yourself. The gain is that sizes stay few and look different on purpose. No scale is proven to look better than another.

**Interleave two strands.** One golden scale has steps too far apart for type. Add a second at twice the first and the steps shrink to about a quarter each (Bringhurst 8.6.1, pp 166–169):

| Command | Result |
| --- | --- |
| `page.mjs scale 10 --double`, whole numbers | 6 8 10 12 16 20 26 32 42 52 69 |
| `page.mjs scale 18 --double`, exact | 11.1 13.8 18 22.2 29.1 36 47.1 58.2 76.2 94.2 123.4 |

- **Take the spaces from the same ruler:** the indent, the gap between columns, the space above a heading, the margin of a card. With 18 px text: notes 13.8, standfirst 22.2, headings 29.1 and 47.1, the gap 36.
- **Take the widths from it too.** If the text column is 569 and the notes 351, a picture is 351, 569 or 960 wide (569 + 40 + 351). It is not 600.
- **Use three or four sizes in one piece.** The scale offers ten so that you can choose, not so that you use them.
- **Vertical space on paper is different:** it comes in whole or half lines, so that the lines stay in step. Let the scale rule sizes and widths, and the leading rule depth.
- **In an interface,** the 4 px steps in [../layout.md](../layout.md) do this job better. Use a scale like this one for pages that are composed one at a time.

**Check:** list the computed font sizes. More than five, or two within 10% of each other, needs a reason.

## 12. Folios and running heads

- **Folios go to the outer side:** outer foot or outer top corner. At the spine they cannot be found while flicking (Bringhurst 8.5.3, pp 165–166). Centred at the foot is calm and a little slower.
- **Text size or one step smaller, one line of leading from the block,** lined up with its outer edge. Far from the text, they need weight to be seen.
- **Plain figures.** No dashes, dots or "Page".
- **Leave them off** the cover, blank pages, full-page pictures and, in many books, the opening page of a chapter (convention). Keep counting.
- **Odd numbers are on the right** in books that open from the left.
- **A running head must tell the reader something** (Bringhurst 8.5.4, p 166). Useful in reference, reports and collections: the section on the right, the chapter on the left. Leave it out of a short piece by one writer.
- **On screens,** the running head is a sticky section title and the folio is the position in the list. Leave both out of an article that takes five minutes.

**Check:** flick the printed pages with a thumb. The number is seen without opening the book.

## 13. Ending a page and a spread

- **When a paragraph crosses to a new page, take two lines or more with it** (Bringhurst 2.4.8, pp 43–44). A first line alone at the foot is a smaller fault.
- **Keep a heading with two lines or more of its text.**
- **Do not end a right-hand page on a hyphen** (convention).
- **Facing pages end on the same line.** To mend an ending, run both pages of an earlier spread one line long or one line short (Bringhurst 8.8.3, p 178). Do not stretch the leading, and do not add space between paragraphs.
- **Then edit.** In your own writing, cutting four words is the honest repair. In someone else's, ask.
- **The last page of a chapter** needs about five lines or more (suggestion).
- **A page may end short** before a heading or a large picture. That is better than a stretched page.

In CSS: `orphans: 2; widows: 2` on text and `break-after: avoid` on headings. Firefox does not support `orphans` and `widows` (MDN compatibility data, December 2026). No browser makes facing pages end together. The booklet template splits paragraphs itself, at the ends of lines, with two or more lines on each side.

**Check:** read only the first and last line of every page, then compare the last line of each facing pair.

## 14. Margins and binding

- **Know the binding before the margins, and the paper before the type** (Bringhurst 9.5.3, p 195).
- **The recipe is for the page that shows.** If the binding hides 5 mm, work out the recipe on the width less 5, then add 5 to the spine. A5 with 5 mm hidden: `page.mjs 143x210mm --recipe iso-ninths` gives a spine of 15.9, so set 20.9. The block narrows from 98.7 to 95.3 mm (computed).
- **How much is hidden** (convention; ask the printer or open a dummy): stapled 0 to 2 mm, sewn 2 to 4, glued 5 to 10 and more as the book gets thicker, punched or wire 8 to 12.
- **Printers set a floor.** KDP asks for an inside margin of 0.375 in (9.5 mm) up to 150 pages and more above that: see [../media/editorial.md §7](../media/editorial.md). A floor is not a design.
- **Stapled booklets creep.** Inner pages stick out and lose more in the trim. Creep is about the number of sheets × the paper's thickness: 16 sheets of 0.13 mm paper lose about 2 mm at the centre (computed). Keep folios and notes at least 5 mm from the trim, 8 mm in a thick one.
- **Page counts:** stapled booklets come in fours. Plan the blanks: before the title, after the end, not in the middle.
- **Trim wanders** by 1 to 2 mm. A thin border near the edge will show it, so leave borders out.

**Check:** print two sheets on both sides, fold, staple and open at the middle. The inner margin of both pages together looks no wider than one outer margin.

## 15. More than one script or language

**Two scripts on one page**

- **Choose the face for the script with fewer good faces first,** then find Latin to go with it (Bringhurst 6.6.1, p 111).
- **Match by eye, in this order:** greyness of a paragraph, contrast of thick and thin, then size. Equal x-heights can look unequal: accented Greek can want about 5% less (Bringhurst 6.6.3, pp 112–113).
- **Close match inside a sentence, more freedom on facing pages.** A quoted word should not flash. A parallel text may have a voice of its own.
- **Whole words in one font.** Never borrow one accented letter from another face (Bringhurst 6.7.4, pp 116–117).
- **Leading follows the tallest script.** Arabic, Devanagari and Thai often need 1.6 to 1.8 where Latin takes 1.4 (convention). Give the whole page one leading if the scripts share lines.
- **Latin inside Chinese or Japanese text** looks small at the same size. Many designers raise it 5 to 10% (convention).

**Two languages side by side**

- **Equal languages get equal places:** same size, same weight, same height on the page. Grey italic for one of them says that it is second.
- **Line up paragraphs, not lines.** One language runs longer, French and German often by 15 to 30% (unverified; measure your own text). Set the widths to suit: a longer text in the wider column, at the same size.
- **Start each pair of paragraphs level.** Give the shorter one the empty lines.
- **Three or more languages:** one after another with clear heads, not three columns of 25 characters.
- **Mark each with `lang`.** Hyphens, quotation marks, local letter shapes and screen readers depend on it. Details by script: [../internationalization.md §4](../internationalization.md).
- **A page read from right to left** swaps the pair: the book opens from the other side, and odd pages fall on the left.

**Check:** squint at the page. No script or language stands out as darker, smaller or louder unless you meant it.

## 16. Checks

- [ ] Page, type, line length, block and margins were settled in that order, and the numbers are written down
- [ ] The face's average letter was measured, not assumed
- [ ] Lines hold 45 to 75 characters in one column and 40 to 50 in several
- [ ] The block repeats the page shape exactly or differs from it by 5% or more
- [ ] The block sits high, facing pages mirror each other, and the depth is a whole number of lines
- [ ] The recipe was computed on the page that shows, with the binding allowance added to the spine
- [ ] Every size, gap and column width comes from one short scale, and no more than five sizes are in use
- [ ] Notes sit beside or under their paragraph, on the same page, and none touch
- [ ] Folios are on the outer side in one place, and running heads say something or are absent
- [ ] Paragraphs that cross a page take two lines or more over, and facing pages end level
- [ ] Neighbouring columns share their lines
- [ ] Two scripts look equally grey, and each language is marked with `lang`
- [ ] Web articles were counted at 390, 768, 1440 and 1920 px, slides keep the same four edges, and paper was printed and folded once
- [ ] No text explains the layout with the golden section
