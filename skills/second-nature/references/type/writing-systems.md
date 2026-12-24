# Writing systems

*How to set a language you cannot read: size beside Latin, line height, stress, line breaks and faces for fifteen writing systems, and what to ask a native reader.*

The code and the policy (`lang`, `dir`, plurals, dates, translation) are in [../internationalization.md](../internationalization.md). Setting English is in [setting.md](setting.md). This file is about the letters.

**Tool:** `scripts/scripts.mjs`. `scripts tamil` prints a card, `scripts check page.html` finds faults on a page, `scripts specimen "…" --langs ta,hi,ar` draws a sheet. The facts are in `assets/writing-systems.json`.

**Who wrote this.** Not native readers of most of these. The rules come from the W3C layout notes and from orthography notes by a specialist; the heights were measured here in Chrome on Windows 11; the rest is marked (convention) or (estimate). The sample sentences are ours and nobody has checked them. Section 10 says what to have read before print.

## Contents

1. Four things that go wrong first
2. Size beside Latin
3. Line height
4. Stress without italics
5. Letter spacing and capitals
6. Where lines break
7. Digits and marks
8. Pages that run the other way
9. Faces
10. What only a native reader can tell
11. Checks

## 1. Four things that go wrong first

1. **The Latin style is poured over everything.** Letter spacing, capitals, italics and tight lines are Latin habits. Each of them breaks at least one other script.
2. **Nobody named a face.** The brand face has no Tamil, so every machine picks one. It is rarely the wrong shape and always the wrong voice.
3. **Nobody said which language it is.** Without `lang`, Chinese can be drawn with Japanese strokes, Thai is broken by the wrong rules, and a screen reader spells.
4. **The box was made for English.** Marks are cut at the top, and longer words push the button apart.

## 2. Size beside Latin

The same number of pixels gives another size of letter. Match what the eye compares: the height of the body of the letters, not the type size.

| Script | Set level with | Size, measured here | In |
| --- | --- | --- | --- |
| Greek, Cyrillic, Vietnamese | small letters | 1.0 | Segoe UI |
| Arabic | small letters, by the loop of ه | 1.0 | Segoe UI |
| Hebrew | half way from x to capital | 1.0, but 1.2 in Arial | Segoe UI |
| Tamil | half way from x to capital | 1.0; level with capitals 1.2 | Nirmala UI |
| Thai | half way from x to capital | 1.15 | Leelawadee UI |
| Devanagari, Bengali | capitals, by the bar | 0.96 | Nirmala UI |
| Ethiopic | capitals | 0.97 | Ebrima |
| Chinese, Japanese, Korean | capitals | 0.8 to 0.9 | system faces |

These numbers belong to these faces. Another face, another number: run `specimen` with yours. What to line up with is our choice, made by looking (convention), and there is a limit to it. **In running text never make Chinese, Japanese or Korean smaller because the sum says so.** Their signs hold many strokes; keep the size and set the Latin a little larger instead.

## 3. Line height

Add up the highest mark and the deepest tail, and you have the point where two lines touch. English needs 0.93 of its size. These need more.

| Script | Lines touch at | Headlines | Text | Never under |
| --- | --- | --- | --- | --- |
| English | 0.93 | 1.15 | 1.5 | 1.3 |
| Vietnamese | 1.25 | 1.25 | 1.6 | 1.4 |
| Arabic | 1.28 | 1.35 | 1.75 | 1.5 |
| Urdu in Nastaliq | not measured | 2.0 (estimate) | 2.2 (estimate) | 1.9 (estimate) |
| Hebrew | 1.08 | 1.2 | 1.55 | 1.35 |
| Devanagari, Bengali | 1.34 | 1.4 | 1.7 | 1.5 |
| Tamil | 1.12 | 1.3 | 1.65 | 1.45 |
| Thai | 1.2 | 1.4 | 1.7 | 1.5 |
| Chinese, Japanese | 0.98 | 1.3 | 1.75 | 1.5 |
| Korean | 0.95 | 1.3 | 1.65 | 1.45 |
| Ethiopic | 0.97 | 1.25 | 1.6 | 1.4 |

The first column is measured with the tallest and deepest letters we could find in one face. The others are starting points (convention). Chinese and Japanese do not touch early; they need the lane because every line is a solid bar. The Japanese guideline asks for half a sign to a whole one between lines.

Give a headline `padding-top`, not `overflow: hidden`: Ễ, ปู่ and र्कि go over the box you drew for Latin.

## 4. Stress without italics

Italics belong to Latin, Cyrillic and, more weakly, Greek. Anywhere else the browser slants the letters by machine, and it looks like a fault.

- **Cyrillic has real italics that change shape**: т, д, г, п and и. If the slanted т still looks like an upright one, the italic is faked.
- **Most scripts take bold, size, colour or quotes.** Look first whether the face has a bold. If not, the browser thickens the regular, and small openings fill in.
- **Chinese, Japanese and Korean** may put a dot at each sign: `text-emphasis`. Below the sign in Chinese, above it in Japanese.
- **Hebrew** may space a stressed word a little. Arabic may not.

`check` finds both kinds of fake by drawing the words twice, once with faking forbidden. A few old Windows faces, MS Gothic and SimSun among them, are faked by Windows itself, and are known to it by name.

## 5. Letter spacing and capitals

Never space **Arabic** and **Urdu** (the letters are joined), **Hindi** and **Bengali** (the bar on top falls into pieces) or **Tamil** (the vowel sign drifts away from its letter). That goes for tight spacing too. Set `letter-spacing: normal` for these languages wherever the Latin style changes it:

```css
:is(:lang(ar), :lang(fa), :lang(ur), :lang(hi), :lang(mr), :lang(ne), :lang(bn), :lang(ta)) { letter-spacing: normal; text-transform: none; font-style: normal; }
```

Only Latin, Greek and Cyrillic here have capitals. A label that is told apart by capitals and spacing alone is no label in Hindi: give it weight, size or colour in every language. Greek capitals lose their accents, and only `lang="el"` makes the browser do it. Vietnamese capitals carry two marks on top of each other and need the room.

## 6. Where lines break

- **Between words**: Vietnamese, Greek, Cyrillic, Arabic, Hebrew, Hindi, Bengali, Tamil, Ethiopic. Tamil and Russian words are long; narrow columns fill with holes, so never justify them.
- **Between almost any two signs**: Chinese and Japanese. The browser keeps 。 from starting a line and 「 from ending one when `lang` is set. It does not know words, so break headlines by hand.
- **Either way**: Korean. Pick one for the page. `word-break: keep-all` for headlines and narrow columns.
- **By a word list**: Thai has no spaces between words. The browser guesses well and not always. Break headlines by hand, with somebody who reads it.

`word-break: break-all` is for none of these. `overflow-wrap: anywhere` is the last way out for a long address.

## 7. Digits and marks

- Arabic uses ٠١٢٣ in much of the Middle East and 0123 in North Africa; Persian and Urdu have a ۴ of their own. Ask which, and use one set on a page.
- Numbers and Latin names inside right-to-left text run left to right. Put each in `<bdi>` when it sits beside a mark, or the full stop jumps.
- India groups by two after the first three: 1,00,000.
- The Thai year is 543 ahead.
- Marks have their own characters: ، ؛ ؟ in Arabic, ۔ for the Urdu full stop, । in Hindi and Bengali, ። ፣ ፤ in Amharic, full-width ， 。 in Chinese and 、 。 in Japanese. In Greek ; is a question mark.
- Quotes: “ ” in simplified Chinese, 「 」 in traditional Chinese and Japanese, « » in Greek and Russian.

## 8. Pages that run the other way

Arabic, Urdu and Hebrew turn the page, not only the words. Put `dir="rtl"` on `html` and write styles by start and end: `margin-inline-start`, `border-inline-start`, `text-align: start`. Grid and flex then turn by themselves.

**Turn**: the order of columns, menus, back and forward arrows, progress bars, the line beside a quotation, the side a picture stands on. **Do not turn**: logos, clocks, play and pause, phone numbers, charts whose time axis readers know from left to right (convention; ask).

## 9. Faces

| Script | On Windows 11 | On Apple | On Android | Open, by name |
| --- | --- | --- | --- | --- |
| Arabic | Segoe UI, Tahoma, Dubai | Geeza Pro, Damascus | Noto Naskh Arabic | Amiri, Vazirmatn |
| Urdu | none; Urdu Typesetting can be added | Noto Nastaliq Urdu | none | Noto Nastaliq Urdu, Gulzar |
| Hebrew | Segoe UI, Arial | Arial Hebrew | Noto Sans Hebrew | Heebo, Frank Ruhl Libre |
| Devanagari | Nirmala UI | Kohinoor Devanagari | Noto Sans Devanagari | Mukta, Hind |
| Bengali | Nirmala UI | Kohinoor Bangla | Noto Sans Bengali | Hind Siliguri, Anek Bangla |
| Tamil | Nirmala UI | Tamil Sangam MN | Noto Sans Tamil | Mukta Malar, Hind Madurai |
| Thai | Leelawadee UI | Thonburi | Noto Sans Thai | Sarabun |
| Chinese | Microsoft YaHei, JhengHei | PingFang SC, TC | Noto Sans CJK | Noto Sans SC, TC |
| Japanese | Yu Gothic | Hiragino Sans | Noto Sans CJK | BIZ UDPGothic |
| Korean | Malgun Gothic | Apple SD Gothic Neo | Noto Sans CJK | Pretendard |
| Ethiopic | Ebrima | Kefa | Noto Sans Ethiopic | Abyssinica SIL |

Windows and Apple from their own lists, Android from its source, all read 2026-12-24. Apple's list mixes faces that are installed with faces that are fetched when needed. The open faces are named from general knowledge: read the licence before you use one (unverified).

Put the Latin face first and the other script after it, so that each letter finds its own. Urdu is the exception that needs a web font: without one, plain Windows and Android show it in an Arabic text face.

## 10. What only a native reader can tell

Ask before print, and before a headline goes anywhere:

- **Every script**: whether the sentence is natural and polite, and whether each line of the headline breaks well.
- **Urdu**: everything. There was no Nastaliq face on the machine this was written on, so we have not seen one on a page. All its line heights are estimates.
- **Arabic, Persian, Bengali, Marathi, Nepali**: which digits.
- **Cyrillic**: the local letter forms of Bulgarian, Serbian and Macedonian.
- **Traditional Chinese**: Taiwan or Hong Kong wording.
- **Amharic**: how a word is stressed. The W3C draft describes several ways and no rule.
- **Thai**: whether a face without loops is right for these readers.

## 11. Checks

- [ ] Every piece of text in another language has its own `lang`, and `dir` where it runs right to left.
- [ ] The list of faces names one for each script, for Windows, Apple and Android.
- [ ] `scripts check` has nothing to fix, on a wide screen and with `--size 390x844`.
- [ ] No letter spacing, capitals or italics reach a script that has none.
- [ ] Two lines of the tallest letters do not touch, and no mark is cut by a box.
- [ ] Beside Latin, the letters look the same size at arm's length.
- [ ] Buttons and labels were tried with the longest language, not with English.
- [ ] A native reader has read the words, the line breaks and the digits.
