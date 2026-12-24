# E-mail files

*How to build one HTML message that keeps its meaning when Gmail cuts it, Outlook drops half of it, a phone turns its colours over, or no picture loads.*

What an e-mail should say, how it is laid out and what the law asks is in [advertising-email.md](advertising-email.md), sections 8 to 11. This file is about the file: what programs do to it, and the two tools that show it before you send.

**Tool:** `scripts/mail.mjs` with `check`, `look` and `clients`. The facts are in `assets/mail-clients.json`, each with its source, the day it was tested and a grade.

Grades: **A** the owner's own page, **B** a public test by others, **C** practitioners agree. (measured here) is our own small test. None of it replaces a real send to real inboxes.

## Contents

1. Four states, one idea
2. What Gmail cuts and drops
3. What Outlook drops
4. Colours turned over
5. Pictures off
6. The button
7. The inbox line
8. The plain-text twin
9. Mail to a list
10. A worked example
11. Checks

## 1. Four states, one idea

A message is not seen once, as you made it. It is seen as made, with its colours turned over, with its pictures off, and at the width of a phone. Design the idea so that it is there in all four, and only then make it beautiful in each.

That decides the material. Table cells with a ground colour and live type survive all four. A picture survives two. A gradient, a shadow, a web font and anything laid on top of something else survive one or two, so they may decorate and may not carry.

```
node scripts/mail.mjs look message.html                 light, turned over, pictures off, phone
node scripts/mail.mjs look message.html --dark partial  the gentler dark mode
node scripts/mail.mjs look message.html --dark own      the dark colours you wrote
```

## 2. What Gmail cuts and drops

- **Weight.** Gmail cuts long messages and hides the rest behind a link. Three tests in 2018 were cut at 99,507, 99,906 and 100,217 bytes of HTML; a sender in 2022 saw it at about 105 KB (grade **B**). No Google page gives a number, and the famous 102 KB is hearsay. Stay under 80,000 bytes, because your sending tool makes every link longer. Pictures and the plain text do not count.
- **The style block.** It must be in the head. Google reads 16,384 characters and throws the rest away, and one mistake in a block loses the whole block (Google, grade **A**). So put risky rules in a second block of their own.
- **No block at all.** In the Gmail app with an address that is not a Google one, the block is dropped, and so it is when somebody opens a cut message in full (grade **B**). Whatever must hold goes on the element.
- **The rest.** No `position`, no negative margins, no CSS variables, no web fonts, no drawings in the HTML, no `data:` pictures. A modern colour such as `oklch()` can take the other styles on that element down with it.

`:is()`, `:where()` and `:not(a, b)` in a selector each cost you the block they are in.

## 3. What Outlook drops

Classic Outlook for Windows draws with Microsoft Word. It will be with us for years: on 16 December 2026 Microsoft moved the end of support from 2029 to at least 2035 (notice MC1594989, read in a mirror, grade **B**).

- Lay out with tables. Flex, grid and float do nothing.
- Padding works on table cells only. `max-width` works on tables only.
- No rounded corners, shadows, gradients, background pictures or transparent colours. Square and flat must look meant.
- Put a table of 600 px round the fluid one between `<!--[if mso]>` comments, or lines run as wide as the window.
- `!important` inside a style attribute makes it drop that line.
- Give line heights with `mso-line-height-rule: exactly` where they matter.

The new Outlook and Outlook on the web draw with a browser. They skip the `[if mso]` parts and read your media queries, dark colours too. They still have no gradients, no variables and no `position` (grade **B**).

`node scripts/mail.mjs clients` prints the table; `clients gradient` prints one row with its source.

## 4. Colours turned over

Programs do one of three things in dark mode (lists by a testing firm, as of February 2025, grade **B**).

| What happens | Where | What to do |
| --- | --- | --- |
| Nothing | Apple Mail when you say nothing about colour, Gmail on a computer | Nothing |
| Pale grounds are darkened and dark words lightened until they can be read | Outlook on the web, on phones and on Mac, Gmail on Android | Keep each pair far apart. Give a button a border in its own colour |
| Everything is turned over, dark grounds too | Gmail on iPhone, classic Outlook | Choose pairs that live both ways |

**The sum.** Microsoft publishes the one its editor uses: keep the hue, turn the lightness round, and squeeze it so that white becomes `#333333`. That squeeze is the danger. Two colours that are far enough apart as made come 21% closer. White on black survives; a mid grey on black does not: `#6a6a6a` on `#000000` is 3.9 to 1, enough for a headline, and falls to 2.7.

`check` does this sum for every word and the ground it stands on, and names the pairs that fall under 3 to 1. Google has not published its own. One purple that a developer wrote down in 2021 lands within 2 steps of lightness out of 100 on Microsoft's sum (measured here), so for Gmail this is a good guess and no more.

**Your own dark colours.** Write `<meta name="color-scheme" content="light dark">` and a `prefers-color-scheme` block. Apple Mail and new Outlook use them; Gmail never does. Change the ground and the words together: a new ground with the old ink is the commonest fault. `content="light only"` asks the Gmail app to leave the message alone (new in 2026, grade **A**), but gives up your own night version too.

**Words on pictures** are the one thing no sum saves. The words turn over and the picture stays.

## 5. Pictures off

Classic Outlook shows no pictures until the reader allows them (Microsoft, grade **A**). Ask of every picture: if this were an empty box, would the message still arrive?

- The news, the date, the price and the button are live text. Always.
- `alt` says what the picture says. "Logo" and "IMG_2041.jpg" are labels for you. A picture that only decorates gets `alt=""`.
- If the alt text wants to be a paragraph, the message is in the picture: take it out.
- Style the `img` with a type size and colour, because its alt words use them.
- Give a width attribute in pixels, and `max-width: 100%`. Without the first, classic Outlook shows a double-size picture double size.
- A dark logo on a clear ground disappears in the dark. Give it a plate of its own colour.

## 6. The button

A cell with a colour, and a link in it with padding. The cell holds the ground for classic Outlook, the link holds the padding for everybody else, and `mso-padding-alt` hands the same padding to Word.

```html
<td align="center" bgcolor="#f6c919" style="background-color:#f6c919; border:3px solid #f6c919; mso-padding-alt:16px 24px;">
  <a href="https://…" style="display:inline-block; padding:16px 24px; color:#082542; text-decoration:none;">Move me to the 14:10</a>
</td>
```

At least 44 px high. Words that say what happens, never "Click here". One button is a decision; two are a choice that people put off (convention). The border in the button's own colour is invisible as made. When the ground is darkened it is often left alone, and the button keeps its outline (seen in our model, not confirmed in every program).

## 7. The inbox line

Before anybody opens it, a message is a name, a subject and one more line. Without a hidden first line, that is "View in browser" or an address.

- 40 to 100 characters. How many are shown differs by program, from about 35 to 140, and sources disagree (grade **C**). Put the point in the first 40.
- It finishes the subject's sentence. It never repeats it.
- Hide it in one short `div` and stop there. Google warns that hidden content may be taken for spam (grade **A**).
- Some phones now replace it with a summary of their own. Another reason for the first live words to say the news.

## 8. The plain-text twin

Every message has two parts, HTML and plain text. Write the second by hand: the same facts in the same order, each address on its own line after the words that name it. `check` compares the two and names a time, a price or an address that is in one and not in the other. An old price left in the twin is a promise you made.

## 9. Mail to a list

A receipt or a warning about a boat somebody has booked goes to one person. Say `--service`, and the first three points are not asked.

- A link to unsubscribe that can be clearly seen, in the message.
- Two headers, set in your sending tool: `List-Unsubscribe` with an https address and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. Google asks for them from anybody who sends 5,000 a day or more; Yahoo asks too (both grade **A**). The DKIM signature must cover both, and the address must answer a POST without a redirect (RFC 8058). No tool can see headers in an HTML file: this is yours to check.
- A postal address, when it is advertising to people in the United States (FTC, grade **A**). Other countries have rules of their own.
- Complaints under 0.1%, and never 0.3% (Google, grade **A**).

## 10. A worked example

`templates/email/ferry-in-doubt.html` is a warning from Kestle, an invented island ferry line, at 05:30. One time, one reason, one thing you can do.

- The waterline of the brand, a white line with red below it, is the border between two table cells. There is no picture in the message, so nothing can be turned off.
- 16:30 is set twice, as live type, and each cell shows half of it. The lower half is moved a little to the side, as a thing looks under water. Screen readers hear it once. Because the two halves are cut at the same height of the letter, they meet in any face.
- Turned over, the red becomes a pale red and the sea turns dark. Above is still above, and the line still cuts the number.
- Classic Outlook cannot cut type, so it gets the number whole, above the line.
- Yellow is used once: on the 14:10.

What we looked at: Chrome on Windows, in all four states and in the gentler dark mode. Not seen: any real mail program.

## 11. Checks

- [ ] `mail check` has nothing to fix, with the plain text beside it.
- [ ] In all four pictures of `mail look`, the first thing you see is the news.
- [ ] Every colour that matters is written on the element, not only in the style block.
- [ ] Nothing is lost when no picture loads.
- [ ] The button is a cell and a link, 44 px high or more, and says what happens.
- [ ] Subject and hidden line together make sense, and do not say the same.
- [ ] A list can be left in one click, and the two headers are set.
- [ ] It was sent to a real iPhone, a real Android phone and a real Outlook, light and dark, and every link was pressed.
