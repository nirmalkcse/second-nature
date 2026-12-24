# Rebrand

*Moving a whole organisation from one identity to another: what to keep, one brand file, the overlap, who switches what and when, and how to know that it worked.*

The mark itself is made with [logo/process](logo/process.md). The strategy behind it is in [foundations/brand-strategy](foundations/brand-strategy.md), and what a brand book contains is in [media/brand-guidelines](media/brand-guidelines.md). This file is about the change: the old brand, the new one, and the time when both are out there.

**Tool:** `scripts/brand.mjs` with `init`, `check`, `build`, `scan` and `theme`. A full invented example, with an old site to scan, is in `templates/brand/`. Its typeface, Barlow, is not bundled: without it you see Bahnschrift or the next stand-in, and the scan says so.

Grades: **A** replicated, **B** one good study, **C** practitioners agree, **D** weak or disputed. (measured here) is a small test of our own, described where it is used.

## Contents

1. What is recognised today
2. Refresh or replace
3. The inventory
4. What to keep
5. The brand file
6. The overlap
7. Who switches what, and when
8. Building and checking
9. Measuring afterwards
10. When not to rebrand
11. Hard cases
12. What the checks can and cannot say
13. Checks

## 1. What is recognised today

Ask before anybody draws. Few assets are truly owned: of the assets tested with over 26,000 people, 15% reached the top level. Products did best (31%), then logos (19%), mascots (16%) and slogans (6%). Colours came last, at **4%** (Ipsos and JKR, *Be Distinctive. Everywhere*, 2023; B, from firms that sell this work). So the brand colour is not an asset until a number says so.

**The test:**

1. Take each asset alone: the colour as a plain field, the symbol without the name, a sentence in your voice with the name out.
2. Show one asset to one group. Ask one open question: "Which company comes to mind?" Do not show a list of names. For colour this matters most (Romaniuk and Nenycz-Thiel 2014, *J. Advertising Research*; B, read second-hand).
3. Ask people who buy in the category, not fans and not staff. Fans inflate the result (C).
4. Count two things. **Fame:** the share who name you. **Uniqueness:** of all the names given, the share that are yours.
5. Write both in `rebrand.keep`, with how many were asked and when. No survey: write `"guess": true`, and the check will say so every time.

What to do with each result is the table in [foundations/brand-strategy §6](foundations/brand-strategy.md).

## 2. Refresh or replace

First question: **what changed in the business?** Put the answer in `rebrand.why`. A blank fails the check.

| What changed | Do |
| --- | --- |
| Nothing. The drawing is tired, or fails at 16 pixels or on dark | **Refresh** the drawing. Keep the name, the structure and every asset that tests well |
| The offer is wider than the name says | Test the short name first. Mastercard dropped the word from its mark only after over 80% knew it without (own research, 2019) |
| Two companies became one | Replace. Decide the structure before the look: which names live, which are endorsed, which end |
| People cannot find their way (signs, services, forms) | Replace the system of names. It may need no new mark |
| New management, boredom, fashion | Leave it. Staff tire of a brand long before customers do (C) |

**What the evidence supports.** The announcement of a rebrand lifts the share price a little on average. Effects run from strong to negative, and the fit with a real change of strategy matters (Zhao, Calantone and Voorhees 2018, 215 announcements; B, abstract read; eleven days of share price are not customers). One corporate brand goes with higher firm value than mixed names (Rao, Agarwal and Dahlhoff 2004, 113 US firms; B, a correlation, read second-hand). Later work found that endorsement and sub-brands carry different risks and returns than people think (Hsu, Fournier and Srinivasan; B, abstract).

**Two claims to leave out of the deck.** "Consistency raises revenue by 23%" (or 33%) comes from a survey by a software vendor of what people *expected* (D). "Colour raises recognition by 80%" is credited to a study nobody links to (D).

**Law** (information, not advice; ask a lawyer in each market):

- A US registration cannot be moved to a new logo when the change is material. The test is whether both make the same commercial impression (TMEP §807.14). A redraw can cost the old protection.
- Marks die when they are not used: three years running is presumed abandonment in the US (15 U.S.C. §1127), and five years opens an EU mark to revocation (Regulation 2017/1001). A retired mark worth keeping needs real use: `rebrand.old_kept_in_use`.
- Quebec, since June 2025: a storefront name that is not French needs French beside it, at least twice as large. One such rule can break a global lockup, so rules have a region.

## 3. The inventory

Run it before designing. It is the scope, the budget and the first honest look at the old brand.

```
node scripts/brand.mjs init --from https://… --out old/brand.json
node scripts/brand.mjs scan site/ decks/ --brand brand.json --out inventory/
```

`scan` reads web pages in a browser, code, SVG, PNG, PDF (typefaces only) and Office files. It writes `inventory.html` for people and `inventory.json` for the switch list. Then a person adds what no scan sees, because the money is there:

| For each place | Why |
| --- | --- |
| Owner, by role | A place with no owner does not change |
| Count and unit cost | Rebranding one UK bank was put at about £60m, most of it products, IT and property (offer document, 2018). Design is the small line |
| How often it is renewed anyway | Timetables twice a year, uniforms every few years, signs when they fade. The cheap day is the day it was due |
| What goes wrong if it stays old | People pay a name they do not know: first. Nobody notices: on reorder |

## 4. What to keep

- **Keep** what is famous and yours. If it must be redrawn, move in steps that people can follow, and measure between them.
- **Sharpen** what is yours and little known. Give it one job and a year.
- **Pair** what is famous and shared. It never stands alone.
- **Drop** the rest without ceremony.

Keep at least one thing on every surface that was there before. When HBO left the name of its own service in 2023, the dropped part was the asset; the name came back in 2025. When Cracker Barrel took the figure out of its logo in 2025, the old logo was back within about a week. Traffic was still down 9% for the rest of that quarter (Restaurant Dive, December 2025; remodels and menus changed too, so the cause is not isolated). **A way back limits the harm. It does not undo it.**

## 5. The brand file

One file, in the repository, read by people and programs. Four things are enough: a name, a logo, two colours, a font. Everything else is worked out and listed as *derived*, never passed off as yours.

| Field | Holds |
| --- | --- |
| `idea` | One sentence, its proof, and what the brand never does |
| `logos[]` | File, ground, smallest size, clear space, inks. One entry per drawing, one of them in a single ink |
| `colors`, `themes` | Named colours, then what each does: `page`, `text`, `action`, `link`. Themes `light` and `dark`, plus seasons and regions that say what they `may` change |
| `type` | Fonts with their licence for web, app and Office, the scripts they cover, and what stands `instead` |
| `voice`, `rules` | Pairs of yes and no, words to use and not, three rules at most on the guide |
| `rebrand` | Why, what is left (`from`: names, logos, colours, fonts), what is kept, phases, places, `old_ends` |
| `exceptions[]` | What, where, why, **until**. No end date is not an exception, it is the rule |
| `partners`, `customer_theme`, `architecture`, `regions` | The hard cases of section 11 |

`rebrand.from` is what makes this different from a brand guide: a tool can find only what it has been shown. Put in every old logo you can find, the 2009 one too.

**Do not publish this file at `/.well-known/brand.json`.** That address belongs to another format (AdCP). `build` writes that one from yours, as `adcp.brand.json`.

## 6. The overlap

- **Give the old brand a last day** (`old_ends`). Two brands with no end date are two brands.
- **Never both marks on one surface,** except where a line says why: "formerly …". Write that line once, in `rebrand.formerly`.
- **During the overlap** an old mark is reported as *look*. **After the last day** the same mark is a *fail*. Nobody has to remember to change the setting.
- **Archives, history and legal lines** keep the old name, by an exception with a path and an end.
- **Switch what is easy to undo first.** When the UK's postal group took back its new name in 2002, vans and uniforms had never been changed, and that kept the way back cheap (Post & Parcel, June 2002).
- **Write the way back before launch** in `roll_back_if`: a number, not a mood.

## 7. Who switches what, and when

| Phase | What | Who | Rule |
| --- | --- | --- | --- |
| Before | Names and marks cleared in every market | Legal | Before anybody outside sees them. One US bank was sued over its new name in the year it was announced (2019, reported) |
| 1. Inside | Staff, email signatures, templates, badges | Office and people teams | Staff are asked first, so they know first |
| 2. Screens | Site, app, icons, profiles | Digital | One day. Not the day the systems move as well (our reading of a bank merger in 2022; D) |
| 3. What misleads | Contracts, payment pages, safety cards, wayfinding | The owner of the risk | Whatever sends somebody wrong if it stays old |
| 4. Paper | Print, tickets, packs | Buying | On reorder. Nothing is thrown away |
| 5. Things | Signs, vehicles, uniforms | Property, fleet | On their own cycle, before the last day |

The order is convention (C). The display name, the legal name, the domain and the share ticker change on different days, so they are separate rows. `build` writes the list as `switch-list.csv`, with what misleads at the top. Add `--scan inventory.json` and every place where the old brand was found joins it.

## 8. Building and checking

```
node scripts/brand.mjs check brand.json --profile printer.icc
node scripts/brand.mjs build brand.json --out brand/ --scan inventory/inventory.json
node scripts/brand.mjs theme "#96c21f" --for "Customer" --brand brand.json --out customer.html
```

`build` writes the CSS with every theme (light, dark, high contrast, seasons, regions), token files in the DTCG format, a contrast table, a one-page guide set in the brand's own voice, `DESIGN.md` for agents, the switch list, the AdCP file and Office templates. Then it reads its own files back and holds them against yours. A file that fails is not built, unless you say `--anyway`.

Print reach is a warning. Without your printer's profile it is an estimate from published ink values, and it says so. A CMYK value is a guess until somebody has printed it and set `proofed`.

## 9. Measuring afterwards

| When | Measure | With |
| --- | --- | --- |
| Every month until the last day | Places with the old brand left | `scan`, held against last month's `inventory.json` |
| The day after the last day | The same: now they fail | `scan` in the build pipeline; exit code 1 |
| At 3 and 12 months | Fame and uniqueness of what you kept and what is new | The test of section 1, same question, same kind of people |
| Always | Exceptions that have expired | `check` |

Compare the recognition of the new with the old *at the same age*, or not at all: a mark of three months cannot beat one of thirty years. Sales move for many reasons, so never give the logo the credit or the blame alone.

## 10. When not to rebrand

- Nobody can finish the sentence "We are changing the brand because the business …".
- The real complaint is the service. A new sign on a late boat is a late boat with a new sign.
- The old brand tests well and the new one has not been tested.
- The money covers the design and not the places.
- Two systems, two brands and one weekend. Move one of them.
- There is no owner with the right to say no after launch.

## 11. Hard cases

| Case | What goes wrong | Rule here |
| --- | --- | --- |
| Two brands on one surface | Each is judged by the other's rules | Mark the region: `data-brand="id"`. One brand owns the page, the type and the button. The other gets its logo and at most one colour |
| A partner's mark | Equal heights look unequal | Match the area of ink, 0.9 to 1.1 (estimate). Take the *larger* of both clear spaces. `data-partner` keeps their colours out of the scan |
| Dark theme | The brand colour vanishes | Name the dark colours, do not compute them on the page. Every pair is checked in every theme |
| High contrast | A logo in a picture keeps its colours and disappears | A one-ink SVG that takes the text colour, or a light plate behind it (C) |
| Thread, stamps, engraving | Colours merge and thin gaps close | A drawing of its own with `inks: 1` and its own smallest size. Lines of 1.5 mm for thread and vinyl (D) |
| A colour ink cannot reach | The promised blue prints purple-grey | Told before it is chosen. Over ΔE00 5 it "will look different", over 10 it "needs a spot ink". 22% of 166 vivid library colours missed by more than 5 (measured here, one old US profile) |
| Right to left | The logo is mirrored | Mirror the layout and move the logo. Never turn it round |
| Another script | The display font falls back to anything | `instead` per script. A name in Arabic is a drawn version with its own file, not typed text |
| Font missing in Office | Lines break elsewhere | Name an Office stand-in, and send templates set in the stand-in to people outside |
| Old files | The old logo returns from an old folder | Old marks stay in `rebrand.from` for good, so the scan knows them |
| A season | It outlives its season | `from`, `until`, `may`. A theme still in the file after its end fails |
| White label | The customer picks yellow and the button vanishes | Their colour stays exact on large areas. The button and link colour is derived until it reaches 3:1 and 4.5:1, and both are shown with the reason |
| A company you bought | Nobody knows which mark a contract carries | `architecture.members`: independent, endorsed with a line **and an end**, or absorbed on a date |

## 12. What the checks can and cannot say

Three words, no score. **Fail** is measured and certain. **Look** needs a person. **Not read** means that it could not be opened, and is never a pass. An average would hide one unreadable button among twenty good ones.

A check may say *fail* only when it is right at least 19 times in 20 on our own cases. There are 111 cases on a page and 37 lines of code, 54 of them with a planted fault or something of the old brand. The first run was not good enough: it took commit numbers for colours and missed a picture pulled out of shape. With that put right, every *fail* is right and no fault is missed, on the cases it was built with. Then 139 new cases with the marks of three other invented brands: 53 fails, all right, and six faults not reported (three were symmetrical marks turned round, which nobody can see). All of it is our own work on invented brands (measured here, December 2026). On your pages it will be wrong sometimes. Give the place an exception, with a date.

A colour is held to 0.5 in code and to 2 in pictures (OKLab distance × 100; about 2 can just be seen, CSS Color 4). Under 2 from a brand colour and not it is a *fail*. From 2 to 5 is a *look*, because on real pages those were often colours in their own right.

**It cannot see** a logo inside a photograph, the colours of a PDF, names inside Office files, or whether the brand is any good. It keeps a brand consistent. No blind trial here says that it makes one better.

## 13. Checks

- [ ] The reason is one sentence about the business, not about the look
- [ ] Every asset kept has a fame and a uniqueness figure, or the word "guess"
- [ ] The inventory was run before the design, and a person added what it cannot see
- [ ] Every place has an owner, a phase and a day
- [ ] The names and marks were cleared in each market before anybody outside saw them
- [ ] The new mark works at 16 pixels, in one ink, on dark, and beside every script the brand is written in
- [ ] The old brand has a last day, and the old marks are in the file so that they can be found
- [ ] No surface has both marks without a line that says why
- [ ] Whatever misleads people if it stays old is switched before whatever only looks old
- [ ] `check` has no fail, and every *look* has been looked at
- [ ] Every CMYK value was printed and judged in daylight
- [ ] There is a number that means "go back", written before launch
- [ ] A scan is booked for every month until the last day, and for the day after
