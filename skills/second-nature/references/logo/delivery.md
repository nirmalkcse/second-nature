# Handing a logo over

*The files, what each platform asks for, the note that people will read, and what a designer cannot promise.*

`node scripts/logo.mjs kit symbol.svg name.svg --title "Name" --back "#f4d35e" --out logo/` writes everything in section 1 in a few seconds. Platform rules were checked in December 2026 and change: look again before a launch.

## Contents

1. What the kit writes
2. Web icons
3. App icons
4. Avatars and email
5. Print
6. The note to the client
7. Trademark, in outline
8. What was not done
9. Checks

## 1. What the kit writes

| Folder | Holds |
| --- | --- |
| `logo/` | Symbol, name, beside, stacked; each in colour, black and white; SVG and a 2048 px PNG |
| `print/` | The same as PDF, with the black version in black ink only |
| `icons/` | `favicon.svg`, `favicon.ico` (16, 32, 48), 96, 180, 192, 512, maskable 512, app icon 1024, two Android layers (the mark and its one-colour version; the background layer is yours to set), manifest, and the lines for the page head |
| `social/` | Avatar 1024, link preview 1200 × 630, and an SVG for logos in email |
| `guide.html` | Versions, clear space, smallest sizes, colours, backgrounds, what to leave alone |
| `README.md` | Which file to use for what |

It refuses a mark whose holes are white shapes lying on black: those cannot be printed in one ink. Look at every icon after it is written; the program centres by measure and you by eye.

## 2. Web icons

- **An SVG favicon works in current Chrome, Edge, Firefox and Safari 26.** Older Safari needs the `.ico` or PNG.
- **The dark version inside an SVG favicon does not work in Safari** (WebKit bug 309949, open in December 2026). Chrome and Firefox obey it. So the default colours must be visible on light and dark tabs, or the icon needs its own tile: `--favicon tile`.
- **Google's results do not list SVG** among accepted formats. Keep the bitmap links.
- **Maskable is a separate file.** The mark stays inside a circle 80% of the width. Do not reuse one file for both purposes: it looks small everywhere else.
- **The touch icon is opaque.**

## 3. App icons

- **Apple:** 1024 × 1024 square with no rounding (watchOS 1088, tvOS 800 × 480). Better: a layered Icon Composer file, up to four groups, flat SVG layers, no shadows or shine of your own. There are six looks: default, dark, clear light and dark, tinted light and dark; the system makes those you leave out. Solid, overlapping shapes suit the glass; thin lines do not.
- **Android:** two layers of 108 × 108 dp, the mark within the middle 66. Give a one-colour layer, or Android 16 QPR2 and later will make one.
- **Google Play:** 512 × 512 PNG up to 1 MB, full square; Play rounds it and adds a shadow.
- **Windows:** 16, 24, 32, 48 and 256 px at least.

One idea, no words, and an outline that differs from the four icons beside it.

## 4. Avatars and email

Give a square of 400 px or more with the mark inside the round crop. The networks change their sizes often and publish them badly, so this is a working rule rather than an official one.

**Beside an email (BIMI):** an SVG in the Tiny PS profile, square, with a title and a solid ground, 32 KB or less. The kit writes one. It appears only when the domain has DMARC enforced. Gmail and many others also ask for a certificate; Google accepts one kind that needs a registered trademark and one that does not.

## 5. Print

- Send PDF or the SVG, never a PNG. Text is already outlines.
- Black is 100% K. The colour values in the kit are for screens: agree the ink from a printed sample, and write down the ink and the paper.
- Minimum lines for thread, vinyl and engraving are in [tests.md](tests.md). Ask the supplier.
- If there is a real object (a sign, a stamp, a label), ask for one before the rest are made.

## 6. The note to the client

People read one page. The kit writes a first version; add to it:

1. Which file for which place, in their words: "the door", not "the primary lockup".
2. Three rules at most.
3. Where the typeface came from and what its licence allows.
4. Who to ask.
5. What was not done.

`templates/logo/` has a brief, a presentation and this note, ready to fill in.

## 7. Trademark, in outline

General information, mostly for the United States. Not legal advice. A lawyer should clear a mark before money is spent on it.

- The question is whether people could be confused, not whether two marks are identical: how they look, sound and mean, and how related the goods are.
- Invented and unrelated names are strong; names that describe the goods are weak; the common word for the thing cannot be owned.
- Look for free first: USPTO Trademark Search (with an image search in beta since April 2026, for signed-in users), WIPO's Global Brand Database and the EU's TMview, all of which can search by picture. Finding nothing is not clearance.
- Plain letters and simple shapes may have no copyright whoever drew them.
- Transfer the rights in writing.

## 8. What was not done

Say it plainly, in the note and in the message: no trademark search, no printed proof, no test with the people it is for. Say which of these matters most here. If any was done, say how, with whom and what was found.

## 9. Checks

- [ ] Every file was opened and looked at, the 16 px one included
- [ ] The favicon can be seen on a light tab and a dark one, in Safari too
- [ ] App icons are square and unrounded
- [ ] The note answers "which file do I use?" in the client's words
- [ ] The typeface and its licence are recorded
- [ ] What was not done is stated
