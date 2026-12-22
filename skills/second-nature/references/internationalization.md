# Internationalization

*How to build an interface that works in any language, script, direction and region, and does not need a rewrite to get there.*

Internationalisation (i18n) is the engineering that makes translation and regional adaptation possible; localisation (l10n) is the translation and adaptation itself. This file covers the first and the design decisions that decide whether the second is cheap. It sits beside [typography.md](typography.md) for fonts and scripts, [writing.md](writing.md) for source-language copy, [accessibility.md](accessibility.md) for the `lang` attribute and screen readers, [color.md §11](color.md) for what colour means, and [layout.md](layout.md) for the grid. Not covered: how to run a translation vendor, or legal requirements for a market.

**Goes further:** [components/dates-times](components/dates-times.md) (dates, times and calendars by locale) · [foundations/meaning](foundations/meaning.md) (meaning across cultures) · [disciplines/type-design](disciplines/type-design.md) (type for many scripts) · [responsibility/people-cultures](responsibility/people-cultures.md) (culture beyond translation).

## Contents

1. Designing for translation
2. Layout that survives
3. Right-to-left
4. Scripts and typography
5. Formats with `Intl`
6. Names, addresses and phone numbers
7. Inclusive form fields
8. Meaning that varies: colour, symbol, gesture, icon
9. Locale negotiation
10. Calendar conventions
11. Pseudo-localisation
12. The fifteen most common defects
13. Checks

## 1. Designing for translation

**Text grows.** English is short. The W3C's article on text size in translation reproduces IBM's guideline averages for English into European languages (W3C Internationalization, citing IBM):

| English source length | Average expansion |
| --- | --- |
| 1 to 10 characters | 200 to 300% |
| 11 to 20 | 180 to 200% |
| 21 to 30 | 160 to 180% |
| 31 to 50 | 140 to 160% |
| 51 to 70 | 151 to 170% (as published; breaks the trend) |
| Over 70 | 130% |

The shorter the string, the more it grows: a button saying "Save" is the one that breaks. These are averages across European languages: individual strings vary, and East Asian languages usually shrink in width while growing in height. Evidence **C** as a design rule (an industry guideline from a corporate source, not a replicated study); the direction is not in doubt. Design for 200% on labels and 130% on paragraphs, then test with real translations or pseudo-localisation (section 11).

**Never concatenate.** Word order, case and gender differ, so sentences built from pieces cannot be translated.

```js
// Wrong: the order is fixed, and "files" has no plural rule
const msg = "Deleted " + n + " files from " + folder;
// Right: one message with named variables, the translator reorders freely
const msg = t("deleted_files", { count: n, folder });
```

**Plurals are not "one or many".** CLDR defines up to six categories: `zero`, `one`, `two`, `few`, `many`, `other`. Run in Node 26:

| Locale | `0` | `1` | `2` | `3` | `5` | `11` | `21` | `100` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| en | other | one | other | other | other | other | other | other |
| ar | zero | one | two | few | few | many | many | other |
| pl | many | one | few | few | many | many | many | many |
| ru | many | one | few | few | many | many | one | many |
| ja | other | other | other | other | other | other | other | other |

Russian `21` is `one`, Arabic `11` is `many`, Japanese has a single form. Use the platform:

```js
const pr = new Intl.PluralRules("en", { type: "ordinal" });
pr.select(2); // "two"  (2nd)
pr.select(3); // "few"  (3rd)
```

Put the plural logic in the message, not in code: ICU MessageFormat expresses it in the string the translator sees.

```text
{count, plural,
  one {# file deleted}
  other {# files deleted}
}
{gender, select, female {She replied} male {He replied} other {They replied}}
```

Libraries that read ICU messages: FormatJS (`react-intl`), `i18next` with an ICU plugin, Fluent. Android resource `<plurals>` and Apple's `.stringsdict` hold the same categories (Android and Apple localisation guides). Give translators every form their language needs, not the two English has.

**Variables and word order.** Name placeholders (`{folder}`, not `{1}`) so the translator knows what they are, and so they can move them. Keep a variable's value as complete as possible: a translated "Today" or a formatted date drops in; a half-sentence does not. Add a note for context ("button label, imperative, fits 12 characters") because the same English word ("Open", "Set", "Post") translates differently as a verb and a noun.

**No text in images.** Text inside a bitmap cannot be translated, resized or read aloud, and it fails WCAG 2.2 SC 1.4.5 (Images of Text, AA) unless the presentation is essential. Use live text over the image, or SVG with `<text>`. Screenshots in help content are part of the localisation scope.

## 2. Layout that survives

- **Flexible containers.** Let width come from content: `flex`, `grid` with `minmax(0, 1fr)`, `min-inline-size` rather than `width`. A fixed-width label is the commonest break (section 12).
- **Logical properties.** Write in terms of flow, not screen edges, so one stylesheet serves both directions (CSS Logical Properties; all engines, as of December 2026):

| Physical | Logical |
| --- | --- |
| `margin-left`, `margin-right` | `margin-inline-start`, `margin-inline-end` |
| `padding-left` | `padding-inline-start` |
| `left: 0` | `inset-inline-start: 0` |
| `text-align: left` | `text-align: start` |
| `border-left` | `border-inline-start` |
| `width`, `height` | `inline-size`, `block-size` |
| `float: left` | `float: inline-start` |
| `border-top-left-radius` | `border-start-start-radius` |

`margin-inline: auto` replaces `margin: 0 auto`. Use `translate` values that are signed by direction (section 3).

- **Line height for tall scripts.** Thai, Devanagari, Tibetan and Arabic with diacritics need more vertical room than Latin; a line height tuned to 1.2 for English clips marks. Set body line height at 1.5 or more, apply the same to inputs, and never fix the height of a text box ([accessibility.md §9](accessibility.md)).
- **Truncation.** Prefer wrapping. When you must truncate, `text-overflow: ellipsis` on one line, with the full text in a tooltip or on focus, never on the verb. Do not truncate the part of a string that carries meaning (the file extension, the last digits of a card). Do not truncate text inside a button: grow the button, or let it wrap.
- **Break long words.** `overflow-wrap: anywhere` on narrow containers (German compounds, URLs); `hyphens: auto` with a `lang` attribute hyphenates in all engines that ship dictionaries (as of December 2026; fallback: `overflow-wrap`).

## 3. Right-to-left

Arabic, Hebrew, Persian and Urdu run right to left. Set direction in markup, not with CSS alone:

```html
<html lang="ar" dir="rtl">
```

`dir` carries bidirectional behaviour a stylesheet's `direction` does not, and `dir="auto"` on user-generated text (a comment, a chat message) lets the first strong character decide. Select by direction with `:dir()` (all engines, as of December 2026; fallback `[dir="rtl"]`):

```css
/* untested */
.chevron:dir(rtl) { transform: scaleX(-1); }
```

**What mirrors and what does not** (Material bidirectionality guidance; W3C):

| Element | Mirror? | Reason |
| --- | --- | --- |
| Layout order: sidebar, nav, columns, text alignment | Yes | Reading and scanning start at the right |
| Back and forward arrows, chevrons, "next" icons | Yes | They point along the reading direction |
| Progress bars, sliders, step indicators | Yes | Progress runs in the reading direction |
| Timelines and horizontal wizards | Yes | Earlier on the right |
| Icons showing a left-handed action (reply, undo, indent) | Yes | Direction carries the meaning |
| Media controls (play, rewind, fast-forward) | No | They show the tape and time, which are not language (Material) |
| Clocks, dials, "refresh" circles | No | Clockwise is physical |
| Numerals: digits in a number keep their order | No | A number reads left to right even in Arabic text |
| Phone numbers, code, URLs, email addresses | No | Their order is fixed |
| Charts: the time axis | Usually yes; the value axis keeps its direction | Languages vary: test with readers; do not mirror graphs of data that have real-world directions (maps) |
| Logos, photographs, a picture of a real object | No | A mirrored logo is a different logo |
| Checkmarks, plus and minus, search magnifier | No | Not directional (a magnifier handle is conventionally left alone) |
| Text: the glyph shapes | n/a | The font draws the right direction |

**Bidirectional isolation.** Mixed text in one line (an English product name in an Arabic sentence, a username in a message) reorders surrounding punctuation unless isolated:

```html
<p dir="rtl">رسالة من <bdi>Alice_2026</bdi>: مرحبا</p>
```

`<bdi>` isolates its content so it cannot affect neighbours; `unicode-bidi: isolate` does the same in CSS, and `plaintext` resolves each paragraph by its own first strong character. Use `<bdi>` for any interpolated user content. Do not hard-code the Unicode control characters (U+202A to U+202E) in text unless you must: they are easy to leak and hard to see (W3C Internationalization).

**Test** by switching `dir` on the root and walking every screen: it finds hard-coded `left` and `right` in minutes.

## 4. Scripts and typography

Fonts are in [typography.md](typography.md); what changes by script:

| Script | Rule | Why |
| --- | --- | --- |
| Chinese, Japanese | No spaces between words, so lines break between characters. Control with `line-break: strict` (kinsoku: no closing punctuation at a line start) and `word-break: normal`; `word-break: keep-all` keeps Korean words whole | A line broken in the wrong place changes how the sentence reads |
| Chinese, Japanese | No italics or faux bold; use emphasis marks (`text-emphasis`) or a heavier weight | The characters are not designed for slant |
| Any cursive script (Arabic, Syriac) | No `letter-spacing` | It breaks the joins between letters and makes the text unreadable |
| Arabic, Indic scripts | Rely on the browser's shaping; never split a string into per-letter `span`s for animation | Glyph shape depends on neighbours; splitting breaks it |
| Thai, Khmer, Lao, Burmese | No spaces between words; the browser segments with a dictionary (`Intl.Segmenter` gives the same breaks to script) | `"สวัสดีครับ"` segments as `สวัสดี | ครับ` in Node 26 |
| Greek | Use a font with final sigma (ς) and accented vowels; classical texts need the full polytonic set. There is no native italic: where the slanted cut looks forced, mark emphasis by weight or spacing | A symbol font has the letters and not the language |
| Cyrillic | Use a real italic, not a slanted roman: т, д, г and п change shape. Set `lang`, since Bulgarian and Serbian use local forms through the font's `locl` feature | The wrong regional form reads as foreign |
| Justified text | `text-align: justify` with `text-justify: inter-character` for CJK (Chrome 145 and Firefox 55; not Safari, which uses its own default: MDN compatibility data, December 2026); avoid for Arabic elongation (kashida) unless the font supports it | Latin justification rivers worsen with long words |

**Font fallback per script.** A Latin-only web font falls back to whatever the system chooses, and the mismatch in size and weight shows. Specify a stack per script with `:lang()`, and set `font-size-adjust` so fallback x-heights match (all engines, as of December 2026):

```css
/* untested */
:lang(ja) { font-family: "Noto Sans JP", "Hiragino Sans", "Yu Gothic", system-ui, sans-serif; }
:lang(ar) { font-family: "Noto Sans Arabic", "Segoe UI", system-ui, sans-serif; line-height: 1.7; }
:lang(th) { font-family: "Noto Sans Thai", "Leelawadee UI", system-ui, sans-serif; line-height: 1.7; }
body { font-size-adjust: from-font; }
```

Subset web fonts by Unicode range so the page does not download 10 MB of CJK glyphs for a Latin reader ([performance-recipes.md](performance-recipes.md)). Pair Latin and local type by weight and x-height, not by name.

**Mixing scripts.** Choose the face for the scarcer script first, then the Latin to go with it. Match greyness and contrast, then size, by eye: accented Greek can want about 5% less than equal x-heights suggest (Bringhurst, *The Elements of Typographic Style*, 2nd ed., 6.6). Keep each word in one font. Pages in two languages are in [type/pages.md §15](type/pages.md).

**Quotation marks follow the language around them.** Use `<q>` and let `quotes: auto` choose by `lang` (Chrome 87, Firefox 70, Safari 14.1; MDN compatibility data), then look at what you get.

| Language | First level | Note |
| --- | --- | --- |
| English | “…” or ‘…’ | American use starts with double; British books often start with single |
| French | « … » | No-break space (U+00A0) inside the marks and before a colon; narrow (U+202F) before ; ! ? Swiss practice differs |
| Italian, Spanish | «…» | No space; “…” is also common |
| German | „…“ or »…« | Books often use the second, pointing inward |
| Japanese | 「…」 | Second level 『…』 |

**Letters that are often wrong.** Romanian ș ț take a comma below, not a cedilla (U+0219, U+021B). Turkish has two pairs, ı/I and i/İ, so change case with `toLocaleUpperCase('tr')`. The Hawaiian ʻokina is U+02BB, not an apostrophe.

## 5. Formats with `Intl`

Do not format by hand. `Intl` ships CLDR data in every engine, and every output below was run in Node v26.13.0 (ICU data of that release; browsers may differ at the margin).

**Dates and calendars.** For 3 December 2026, `dateStyle: "long"`, UTC:

| Locale | Output |
| --- | --- |
| en-GB | 3 December 2026 |
| en-US | December 3, 2026 |
| de-DE | 3. Dezember 2026 |
| ja-JP | 2026年12月3日 |
| ar-EG | ٣ ديسمبر ٢٠٢٦ |
| th-TH | 3 ธันวาคม 2569 (Buddhist calendar default) |
| fa-IR | ۱۲ آذر ۱۴۰۵ (Persian calendar default) |

A locale carries a default calendar and digits: do not assume Gregorian. Ask for one with a Unicode extension (`th-TH-u-ca-buddhist`). Store and exchange ISO 8601 or UTC timestamps; format at the edge.

**Time zones.** Store UTC, show in the viewer's zone unless the event has a place:

```js
new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })
  .format(new Date("2026-12-03T15:30:00Z"));   // "Dec 3, 2026, 9:00 PM"
new Intl.DateTimeFormat("en-GB", { timeStyle: "long", timeZone: "America/New_York" })
  .format(new Date("2026-12-03T15:30:00Z"));   // "10:30:00 GMT-5"
```

Show the zone for any time that people in other places will act on. Never do arithmetic on days by adding 86,400,000 ms: a day is not always 24 hours.

**Numbers and digit systems.** For 1234567.891:

| Locale | Output |
| --- | --- |
| en-US | 1,234,567.891 |
| de-DE | 1.234.567,891 |
| fr-FR | 1 234 567,891 (narrow no-break space) |
| en-IN, hi-IN | 12,34,567.891 (lakh grouping) |
| ar-EG | ١٬٢٣٤٬٥٦٧٫٨٩١ (Arabic-Indic digits) |

Parsing is the harder half: "1.234" is one and a bit in English and a thousand in German. Parse with the locale's separators, or keep inputs `type="text"` with `inputmode="decimal"` and say the format; never parse with `parseFloat` on a localised string ([components/forms.md §4](components/forms.md)). `notation: "compact"` gives `1.2M` in English.

**Currency.** Format with the currency code, not a symbol you chose:

```js
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(1234.5);  // "1.234,50 €"
new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(1234.5);  // "￥1,235"
new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(1234567.5); // "₹12,34,567.50"
```

The symbol's position, the spacing and the decimals (yen has none) come from the locale and the currency. The currency is a property of the price, not of the viewer: a price in euros stays in euros. Store money as integer minor units and the currency code together.

**Units, lists, relative time, collation.**

```js
new Intl.NumberFormat("en", { style: "unit", unit: "kilometer-per-hour" }).format(50);            // "50 km/h"
new Intl.NumberFormat("de", { style: "unit", unit: "kilometer", unitDisplay: "long" }).format(3); // "3 Kilometer"
new Intl.ListFormat("en").format(["a", "b", "c"]);   // "a, b, and c"
new Intl.ListFormat("es").format(["a", "b", "c"]);   // "a, b y c"
new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-1, "day");  // "yesterday"
new Intl.RelativeTimeFormat("fr").format(3, "hour");                       // "dans 3 heures"
["z", "ä", "a"].sort(new Intl.Collator("de").compare);   // ["a", "ä", "z"]
["z", "ä", "a"].sort(new Intl.Collator("sv").compare);   // ["a", "z", "ä"]
["a10", "a2"].sort(new Intl.Collator("en", { numeric: true }).compare); // ["a2", "a10"]
```

German sorts ä with a; Swedish sorts it after z. Never sort names with `Array.prototype.sort()` default or `<`: it compares UTF-16 code units. `Intl.DisplayNames` gives language and region names in the viewer's language (`"de"` is "allemand" in French). Support: all engines, as of December 2026; fallback: a small formatting library (date-fns with locales), never string templates.

## 6. Names, addresses and phone numbers

**Names** (W3C Internationalization, "Personal names around the world"). Name order varies (family name first in much of East Asia and Hungary). Some people have one name, several family names, patronymics instead of surnames, or characters outside Latin. So: one "Full name" field by default, with a separate "What should we call you?" if needed; never require both first and last; never restrict to Latin letters; allow hyphens, apostrophes, spaces and at least 100 characters; do not assume a name can be shortened to initials, or that a title is wanted. Take the form `autocomplete="name"` ([components/forms.md §4](components/forms.md)).

**Addresses.** Format, field count and order differ by country: Japan writes largest unit first, many countries have no state or province, some have no postcode, and the house number precedes or follows the street. Do not force a state, do not validate a postcode as five digits, and label the field "ZIP or postal code" (web.dev). Reorder and relabel fields by selected country, or take one free `textarea` and validate with an address service. Use `autocomplete` tokens so the browser fills them in locally.

**Phone numbers.** Store in E.164 (a plus, country code and up to 15 digits in total, `+442071838750`) and show in the national or international format of the viewer (convention; ITU-T E.164 defines the maximum length). Accept spaces, brackets and hyphens; use `type="tel"`. A country-code picker defaults from the locale but is editable. Do not infer a country from a flag or from an IP address.

## 7. Inclusive form fields

- **Gender.** Ask only if you need it. If you do: say why, offer "Prefer not to say" and a free text option, and store a value that is not a binary boolean. Use gender-neutral copy by default ("They replied" is the `other` branch in section 1).
- **Date of birth.** Three numeric fields, not a calendar picker ([components/forms.md §4](components/forms.md)): a picker makes a 1960 birthday forty clicks, and month order differs by region.
- **Language of the form.** Use the person's language and keep a visible way to change it.
- **Units.** Let people enter metric or imperial, and convert; a height field that only takes feet and inches excludes most of the world.

## 8. Meaning that varies: colour, symbol, gesture, icon

[color.md §11](color.md) says fixed colour meanings are mostly folklore; here are the sourced exceptions that matter.

- **Stock markets.** Red marks a rise and green a fall on Chinese tickers; the reverse in most Western ones (color.md §11). Take the convention from the market you show, not from your palette.
- **White** is associated with mourning in parts of East Asia (color.md §11); do not use it alone to mean purity or success.
- **Gestures.** The thumbs-up and the "OK" sign are rude in some regions (convention, widely reported; no single source). Avoid hand gestures in illustrations and photographs aimed at a general audience; use neutral, simple figures.
- **Symbols.** A mailbox with a flag is a US object; a piggy bank means savings in Europe and the US and little elsewhere; a magnifier for search is near-universal; a floppy disk for "save" is a history lesson that some young people do not have. An owl does not mean wisdom everywhere. Prefer a symbol that depicts the action.
- **Icons with text.** Label every icon that is not universal ([navigation.md](navigation.md)). A trash can, a house, a cog and a magnifier are safe; a hand, an animal and a metaphor from sport or a local custom are not.
- **Metaphors.** "Home run", "ballpark figure", "touch base" and "dashboard" do not translate. Write the plain statement ([writing.md](writing.md)).

## 9. Locale negotiation

**Language is not country.** A Spanish speaker may be in the US; a Swiss person may need German, French or Italian; an expatriate wants their own language in another country's currency. Keep four settings apart: language (text), region (formats), currency (the price's own) and time zone (the clock).

- **Read the signals in order:** saved choice, the account setting, the browser's `Accept-Language` and `navigator.languages`, then a default. IP geolocation tells you where a device is, not what the person speaks: use it at most to suggest a region, never to switch the language.
- **Let people choose, and remember it.** A visible language selector in the header or footer, labelled in its own language ("Deutsch", not "German"), stored in the account or a cookie and kept across visits. Changing the language does not lose the page or the form in progress.
- **Flags are not languages.** A flag is a country: Spanish is spoken in twenty countries, English in many, and Portuguese in two flags' worth of different spelling. Use the language's name in its own script. A flag may mark a country or a region selector, only there.
- **URLs.** `/de/`, `/fr/` paths or sub-domains per language, with `<link rel="alternate" hreflang="de" href="…">` for each and an `x-default` (Google Search Central, for search discovery).
- **Fallback chain.** `fr-CA` falls back to `fr`, then to the default, never to a blank key. Show a missing string in the fallback language, not as `checkout.title`.

## 10. Calendar conventions

CLDR holds each region's first day of the week, weekend days and hour cycle. From Node 26:

```js
new Intl.Locale("en-US").getWeekInfo();  // { firstDay: 7, weekend: [6, 7] }   Sunday first, Sat and Sun
new Intl.Locale("de-DE").getWeekInfo();  // { firstDay: 1, weekend: [6, 7] }   Monday first
new Intl.Locale("ar-SA").getWeekInfo();  // { firstDay: 7, weekend: [5, 6] }   Sunday first, Fri and Sat
new Intl.DateTimeFormat("en-US", { hour: "numeric" }).resolvedOptions().hourCycle; // "h12"
new Intl.DateTimeFormat("en-GB", { hour: "numeric" }).resolvedOptions().hourCycle; // "h23"
```

Days are numbered 1 (Monday) to 7 (Sunday). So a date picker starts its week from `getWeekInfo().firstDay`, shades the weekend from `weekend`, and does not hard-code Sunday or Saturday. `getWeekInfo()` is Baseline newly available since July 2026 (MDN, as of December 2026); older browser versions exposed a `weekInfo` accessor property or nothing, so feature-detect both and fall back to a lookup table from CLDR. Some engines still return a third field, `minimalDays`, which has been removed from the specification: do not rely on it. Hour cycle: use `hour12` only to override a person's explicit choice; default to the locale's. Business hours and "weekend" copy come from the same data: "Closed on weekends" is false in Riyadh as it reads in London.

## 11. Pseudo-localisation

Replace every letter with an accented one, lengthen strings by about 30% and bracket them, without breaking placeholders or markup. Developers can read it ("Sávé" is "Save"); layouts that clip, concatenations and untranslated strings are obvious. Run in Node 26:

```js
const MAP = { a:"á", e:"é", i:"í", o:"ó", u:"ú", A:"Á", E:"É", I:"Í", O:"Ó", U:"Ú", c:"ç", n:"ñ", y:"ý" };
export function pseudo(s, { expand = 0.3 } = {}) {
  let out = "", inTag = false, inVar = 0;
  for (const ch of s) {
    if (ch === "<") inTag = true;
    if (ch === "{") inVar++;
    out += (inTag || inVar) ? ch : (MAP[ch] ?? ch);
    if (ch === ">") inTag = false;
    if (ch === "}") inVar = Math.max(0, inVar - 1);
  }
  return "[" + out + "~".repeat(Math.ceil(s.length * expand)) + "]";
}
pseudo("Save {count} changes to <b>Draft</b>?");  // "[Sávé {count} çháñgés tó <b>Dráft</b>?~~~~~~~~~~~~]"
pseudo("Delete");                                  // "[Délété~~]"
```

The brackets show truncation (a missing `]` means the string was cut); the tildes add length; skipped `{…}` and `<…>` keep placeholders working. For short strings raise `expand` to 1.0 to follow the table in section 1. Add an RTL pseudo-locale by wrapping each string in U+202E and U+202C, or simply flip `dir="rtl"` in the root. Run the pseudo-locale in the test build and in screenshot tests ([review.md](review.md)).

## 12. The fifteen most common defects

| # | Defect | Fix |
| --- | --- | --- |
| 1 | Strings built by concatenation | One message with named placeholders (section 1) |
| 2 | Plural as `n === 1 ? "" : "s"` | `Intl.PluralRules` or ICU `plural` |
| 3 | Fixed-width button or label | `min-inline-size`; let it wrap or grow |
| 4 | `left`, `right`, `margin-left` in CSS | Logical properties (section 2) |
| 5 | Chevrons and progress not mirrored in RTL | `:dir(rtl)` and `scaleX(-1)`; leave media controls alone |
| 6 | Mixed-direction text scrambles punctuation | `<bdi>` around interpolated values |
| 7 | Dates hand-built as `MM/DD/YYYY` | `Intl.DateTimeFormat`; store ISO 8601 |
| 8 | Numbers and currency formatted by `toFixed` and `$` | `Intl.NumberFormat` with the currency code |
| 9 | Sorted with `<` or default `sort()` | `Intl.Collator` |
| 10 | Text in images | Live text or SVG `<text>` |
| 11 | Name or address form fits one country | One name field; country-driven address fields (section 6) |
| 12 | Language chosen from IP or a flag | Saved choice, `Accept-Language`, a visible selector in its own language |
| 13 | `letter-spacing` or italics applied to Arabic or CJK | Scope them to `:lang(en)` or use `text-emphasis` |
| 14 | Missing `lang`, so the wrong font and voice | `<html lang>` and `lang` on foreign passages |
| 15 | Missing translations show keys or a blank | Fallback chain; a build step that fails on a missing key |

**Sources.** W3C Internationalization Activity (text size in translation, citing IBM; personal names; bidi); Unicode CLDR (plural rules, week data, calendars); MDN `Intl` and CSS Logical Properties; Material Design bidirectionality guidance; Apple and Android localisation guides; web.dev address form guidance. All `Intl` output run in Node v26.13.0, December 2026, and re-run with the same results in a separate fact-check.

## 13. Checks

- [ ] No message is built by joining fragments; every sentence is one string with named placeholders
- [ ] Plurals use `Intl.PluralRules` or ICU `plural`, and each locale supplies the categories it needs
- [ ] The interface survives the pseudo-locale at 130% for paragraphs and 200% for labels: nothing clipped, overlapped or cut off
- [ ] The CSS uses logical properties, and flipping `dir="rtl"` on the root leaves a correct layout
- [ ] Directional icons and progress mirror in RTL; media controls, clocks, numerals and logos do not
- [ ] Interpolated user content is wrapped in `<bdi>` or has `dir="auto"`
- [ ] `<html lang>` is correct and updates with the locale, and `lang` marks passages in other languages
- [ ] No `letter-spacing`, italics or forced uppercase on scripts that cannot take them
- [ ] Dates, times, numbers, currencies, units, lists and sorting come from `Intl`, with the person's time zone shown for shared times
- [ ] A name field accepts a single name and non-Latin letters; an address form does not require a state or a five-digit postcode
- [ ] Phone numbers are stored in E.164 and displayed in the viewer's format
- [ ] A visible language selector, labelled in each language's own name with no flags, keeps the choice across visits
- [ ] The date picker takes its first day and weekend from CLDR data, and the clock follows the locale's hour cycle
- [ ] Missing translations fall back to a language, never to a key or a blank
