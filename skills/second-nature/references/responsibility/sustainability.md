# Sustainable design

*How to cut the environmental cost of digital and physical work, estimate it honestly, make only the claims the law and the evidence allow, and audit a project with fill-in checklists.*

The principles (cradle to cradle, the Web Sustainability Guidelines, Jevons paradox) are graded in [../principles/sustaining.md](../principles/sustaining.md); this file is the practice. Speed budgets are in [../performance.md](../performance.md), image delivery in [../imagery.md](../imagery.md) section 11, video embedding in [../video.md](../video.md) section 16, paper and finishes in [../media/print-production.md](../media/print-production.md) section 13, and pack materials and recycling marks in [../media/packaging.md](../media/packaging.md) sections 5 and 7. Not covered: corporate carbon accounting and life-cycle assessment method, which need a specialist. Statements about law are information as of December 2026, not legal advice.

## Contents

1. Where the impact is, and where to act
2. Digital: what the models can and cannot tell you
3. Budgets for pages, media and code
4. Dark mode and OLED: what the evidence says
5. Video, compute and features nobody asked for
6. Longevity: devices, software and repair
7. Physical: materials, print, packaging, circularity
8. Claims and greenwashing rules
9. Behaviour: feedback and greener defaults
10. Fill-in audits
11. Sources
12. Checks

## 1. Where the impact is, and where to act

| Work | Biggest lever a designer holds | Detail |
| --- | --- | --- |
| Web page or app | Bytes transferred, and what runs on the device (video, scripts, third parties) | Sections 2, 3, 5 |
| A product people use for years | How long it keeps working on the hardware they already own | Section 6 |
| Print run | Quantity printed and thrown away, paper, finishes that block recycling | Section 7; [print-production.md](../media/print-production.md) section 13 |
| Packaging | Size, material count, whether local systems collect it | Section 7; [packaging.md](../media/packaging.md) section 7 |
| A physical product | Durability, repairability, materials that separate | Section 7 |
| Any of them | What is said about it | Section 8 |

- **The greenest feature is the one not built,** the page not loaded and the print run not ordered: subtraction comes first here as in every other part of this library ([../simplicity.md](../simplicity.md)).
- **Efficiency can raise total use** (Jevons, [sustaining.md](../principles/sustaining.md#jevons-paradox)): a lighter video that autoplays everywhere can cost more than a heavy one people choose to play. Judge the total, not the unit.

## 2. Digital: what the models can and cannot tell you

The Sustainable Web Design model (version 4, sustainablewebdesign.org) estimates emissions from data transferred. Its per-gigabyte intensities:

| Segment | Operational (kWh/GB) | Embodied (kWh/GB) |
| --- | --- | --- |
| Data centres | 0.055 | 0.012 |
| Networks | 0.059 | 0.013 |
| User devices | 0.080 | 0.081 |
| Total | 0.194 | 0.106 |

With the model's default global grid intensity of 494 gCO2e/kWh (Ember), 0.300 kWh/GB gives about 148 gCO2e per GB transferred (computed here). The authors list the limits themselves: the wide system boundary will overestimate actual emissions; source data disagree widely; data transfer is a proxy whose validity is debated in research; the model is top-down and less suited to finding which part of a system to optimise; it is maintained by volunteers.

**Grade.** C for any absolute number per page: a convention-driven estimate. B for the direction: fewer bytes, fewer requests and less device work use less energy and are also faster, which is measured. Use it to compare two versions of the same page, never to print a "grams per visit" figure as fact.

```js
// Sustainable Web Design model v4 intensities, kWh per GB (sustainablewebdesign.org).
const SEGMENTS = {
  dataCentre: { operational: 0.055, embodied: 0.012 },
  network:    { operational: 0.059, embodied: 0.013 },
  device:     { operational: 0.080, embodied: 0.081 },
};
const GLOBAL_GRID = 494; // gCO2e per kWh, the model's default global average (Ember)

/** Grams CO2e for one transfer of `bytes`: a comparison number, not a measurement. */
export function swdGrams(bytes, grid = GLOBAL_GRID) {
  const gb = bytes / 1e9;
  let kwh = 0;
  for (const s of Object.values(SEGMENTS)) kwh += gb * (s.operational + s.embodied);
  return kwh * grid;
}

swdGrams(2_559_000); // ≈ 0.38 g: the median mobile home page in 2025, first view
swdGrams(1_000_000); // ≈ 0.15 g: a 1 MB page
```

The model also has a return-visitor ratio, a cache ratio and a green-hosting factor (each between 0 and 1, no defaults given); leave them out unless the project has measured values. The W3C Web Sustainability Guidelines are a Group Note Draft of the Sustainable Web Interest Group, revised through 2026 and not endorsed by W3C as a standard (W3C, as of December 2026): use them as a checklist of practices, not as a compliance target.

## 3. Budgets for pages, media and code

Reference points: the median mobile home page weighed 2,559 KB in July 2025, with 911 KB of images and 632 KB of JavaScript; the 90th percentile home page, across devices, weighed 11,406 KB (HTTP Archive Web Almanac 2025). Page weight is still growing.

| Item | Budget (estimate, first view, compressed) | How |
| --- | --- | --- |
| Whole content page (article, landing, docs) | ≤ 1,000 KB, aim for 500 KB | Fewer, smaller images; no carousels of heroes |
| Application shell | ≤ 300 KB of JavaScript before the first interaction | Split by route; defer what the first screen does not need |
| Images on a page | ≤ 500 KB in total above the fold and below | AVIF or WebP at the displayed size, `srcset`, lazy below the fold ([imagery.md](../imagery.md) section 11) |
| Fonts | ≤ 2 families, ≤ 4 files, each subset; ≤ 150 KB in total | A variable font or system UI; `font-display: swap` ([typography.md](../typography.md)) |
| Third-party scripts | Each justified by a named owner and purpose | Remove trackers nobody reads; one analytics tool, not three |
| Video | None on load | Poster plus `preload="metadata"` or `none` ([video.md](../video.md) section 16) |

- **Set the budget in CI** so it fails a build, not a conversation (convention; Lighthouse budgets or bundle-size checks do this).
- **Cache properly** (long cache lifetimes for fingerprinted assets): a returning visitor who downloads nothing costs least.
- **Prefer static over rendered on request** where content does not change per person; it moves work off every visit.
- **Delete what is no longer used:** old media in storage, abandoned environments, logs kept forever. Storage is small per gigabyte but it is never zero, and data kept is also a privacy liability ([privacy-security.md](privacy-security.md) section 5).

## 4. Dark mode and OLED: what the evidence says

| Claim | Grade | What is true |
| --- | --- | --- |
| "Dark mode saves a lot of battery" | B, conditional | On OLED phones at 100% brightness, switching apps from light to dark mode saved 39 to 47% of power on average; at a typical indoor 30 to 50% brightness, 3 to 9% (Dash & Hu, MobiSys 2021, Purdue: six apps, Pixel and Motorola phones) |
| "Dark mode saves energy on every screen" | D | On backlit LCD panels the backlight runs regardless of pixel colour, so dark pixels save little or nothing (physics of the panel, convention) |
| "Dark mode is greener, so make it the default" | D as a reason | The saving is small at normal brightness and zero on LCD; choose themes for legibility and preference, and follow the system setting |
| "Pure black backgrounds save the most on OLED" | B for power, weak for comfort | Off pixels draw no power on OLED; pure white text on pure black is harsh and smears when scrolled, so use near-black ([../color.md](../color.md)) |

Ship both themes and follow `prefers-color-scheme`; do not sell either as a climate feature.

## 5. Video, compute and features nobody asked for

- **No autoplay of video with sound or of large video on load.** It moves the most bytes for the least choice; a poster and a play button let people choose ([video.md](../video.md) section 15).
- **Default resolution to the viewport,** not the largest rendition, and let people pick higher; on metered connections start lower (convention).
- **Background loops:** short, small, paused off-screen and under reduced motion; a still image often does the same job.
- **AI features:** inference energy per request varies by orders of magnitude between models, prompts and hosts, and published figures are mostly vendor-reported (no comparable public benchmark was found, as of December 2026). Design so the model runs when the person asks, not on every keystroke or page view; cache results; offer the smaller model where it is good enough ([../ai-interfaces.md](../ai-interfaces.md)).
- **Polling, live dashboards and real-time features:** refresh on visibility and on demand, not every second in a hidden tab.
- **Email:** do not send what nobody reads; a digest beats ten notifications for attention and for transfer.

## 6. Longevity: devices, software and repair

In the SWD model about half of the device share is embodied energy (0.081 of 0.161 kWh/GB), and manufacturers' own life-cycle reports put most of a phone's footprint in production (reported). Software that keeps old devices useful is the designer's largest lever on hardware.

| Decision | Do | Why |
| --- | --- | --- |
| Supported devices | Test on a mid-range phone at least 5 years old (estimate); publish the oldest OS and browser supported | Forced upgrades replace working hardware |
| Feature detection | Progressive enhancement: core tasks work without the newest APIs | Old browsers degrade instead of break |
| Performance | Budget against low-end hardware ([performance.md](../performance.md) section 1) | A device too slow for the software is retired while it still works (convention) |
| Offline and poor networks | Cache the shell; queue actions; show what is stale | Less retransfer, and it serves people on cheap data plans |
| Updates | Small, delta updates; no mandatory re-download of assets that did not change | Bytes on every device, multiplied |
| End of life | Export of the person's data, a read-only mode or an open format when a product closes | Devices and data outlive companies |

**Regulation that sets a floor, as of December 2026.** EU Ecodesign Regulation (EU) 2023/1670, applying since 20 June 2025 to smartphones and slate tablets placed on the market: spare parts for at least seven years after the model leaves the market, operating-system updates for at least five years (reported by industry and press summaries), and, under the companion labelling Regulation (EU) 2023/1669, an energy label that also grades repairability, resistance to drops and battery endurance (European Commission). The Right to Repair Directive (EU) 2024/1799 had a transposition deadline of 31 July 2026 (reported). For product teams: write the support period into the product page and design the repair and update flows as first-class tasks, not support articles.

## 7. Physical: materials, print, packaging, circularity

Paper, inks, finishes, certification and recycling marks are already in [print-production.md](../media/print-production.md) section 13 and [packaging.md](../media/packaging.md) section 7. What follows are the design decisions those files assume.

| Principle | In print | In packaging | In products and merchandise |
| --- | --- | --- | --- |
| Make less | Print to a measured quantity; print on demand for low runs; one version for many markets with a variable area | Right-size; no box in a box | Do not make swag nobody keeps; one useful object beats five |
| One material, or materials that come apart | Uncoated or aqueous-coated stock; no plastic lamination on paper meant to be recycled | Mono-material; separable windows and closures | Snap fits and screws over glue; mark material types on parts (convention, design for disassembly) |
| Last longer | Durable binding for reference documents; timeless layouts that need no reprint when a date passes | Refill and reuse formats where the product category supports them | Standard fasteners, replaceable batteries and wear parts, documented repair |
| Keep it in the loop | Recycled fibre with certification; avoid metallic inks and glitter that hamper recycling | Choose materials local systems actually collect; use the scheme's own marks | Take-back, refurbishment and spare parts planned from launch |
| Design the information | Recycling or disposal line in plain words | Sorting labels where required ([packaging.md](../media/packaging.md) section 5) | Repair guide and parts list published |

- **Recyclable in principle is not recycled in practice.** Check what the collection systems in each market accept before claiming it ([sustaining.md](../principles/sustaining.md#cradle-to-cradle)).
- **Premium does not need waste.** Craft signals (paper weight, embossing, precise folding, restraint) read as quality without laminates or excess board ([../media/premium-brands.md](../media/premium-brands.md)).

## 8. Claims and greenwashing rules

As of December 2026. Read the current text and take advice before publishing a claim.

| Jurisdiction | Instrument | Status | What it means for copy and badges |
| --- | --- | --- | --- |
| EU | Directive (EU) 2024/825, Empowering Consumers for the Green Transition, amending the Unfair Commercial Practices Directive | Applies from 27 September 2026, no transition; several member states had not transposed it by that date (Mayer Brown, October 2026) | Banned in all cases: generic claims ("eco", "green", "environmentally friendly") without recognised excellent environmental performance; sustainability labels not based on a certification scheme or set by public authorities; claims about a whole product or business that concern one part; product-level "climate neutral" or "CO2 offset" claims based on offsetting outside the product's own value chain. Future claims ("net zero by 2040") need a detailed, realistic plan verified by an independent expert, with findings available to consumers. Point-of-sale information on durability and repairability, a harmonised notice on legal guarantees and a label for commercial durability guarantees over two years |
| EU | Green Claims Directive (proposal) | Final trilogue cancelled in 2025; the Commission's 2027 work programme (4 November 2026) lists it for withdrawal; formally pending until withdrawn | Plan for the 2024/825 rules, not for a separate pre-approval regime |
| UK | CMA Green Claims Code (20 September 2021), enforced under the DMCC Act 2024 | CMA can fine directly up to 10% of global turnover since 6 April 2025; supply-chain guidance published 22 January 2026 | Six principles: truthful and accurate; clear and unambiguous; do not omit or hide important information; fair and meaningful comparisons; consider the full life cycle; substantiated |
| US | FTC Green Guides (16 CFR Part 260, 2012) | In force as guidance; a review opened in 2022 (reported) | Qualify general claims; "recyclable" only where facilities are available to a substantial majority (reported); California SB 343 limits recycling symbols ([packaging.md](../media/packaging.md) section 5) |

| Instead of | Write | Why |
| --- | --- | --- |
| "Eco-friendly packaging" | "Box made from 100% recycled board, FSC Recycled certified" | Specific, certified, about the part it describes |
| "Carbon-neutral delivery" (offsets) | "We cut delivery emissions by X% since 2024 (method link); we also fund [project], which does not make this delivery neutral" | Reductions and offsets reported separately |
| "Sustainable website" badge | "This page weighs 420 KB; estimated with the Sustainable Web Design model v4, a comparison figure, not a measurement" | Names the model and its status |
| Own leaf-shaped "Green Choice" badge | A recognised certification's mark, used under its licence, or no badge | Self-made labels are banned in the EU |
| "Net zero by 2040" alone | The target with a link to the plan and the independent verifier | Future claims need a plan and verification |

## 9. Behaviour: feedback and greener defaults

- **Eco-feedback works when it is timely, specific and actionable:** show the consequence of a choice at the moment of choosing, in units people understand (money, time, distance), compared with their own past or a fair norm (Froehlich, Findlater & Landay 2010, a review of eco-feedback design; grade C for the design dimensions).
- **Greener defaults** (standard delivery pre-selected over express, lower streaming quality on mobile data, digital receipts) use the default effect, which is strong and replicated ([default effect](../principles/deciding.md#default-effect)). They must pass the test in [ethics.md](ethics.md) section 5: visible, easy to change, and genuinely in the person's interest or neutral to it.
- **No guilt.** Shaming copy about the planet is confirmshaming with a different subject ([ethics.md](ethics.md) section 6).

## 10. Fill-in audits

```markdown
## Digital sustainability audit: [product], [date], [who]

Pages audited (top 5 by traffic): ______
First-view transfer, mobile, per page (KB): ____ / ____ / ____ / ____ / ____   Budget: ____
JavaScript (KB): ____   Images (KB): ____   Fonts (files, KB): ____ / ____   Third parties (count): ____
Video autoplay on load: yes / no   Video preload: none / metadata / auto
Model estimate (SWD v4, comparison only): before ____ g, after ____ g per first view
Oldest device and OS tested: ______   Oldest browser supported (published at): ______
Offline or poor-network behaviour: ______
Data retention: what is deleted, when: ______
Claims on site about environment: ______   Substantiated by: ______
Actions, owner, date: ______
```

```markdown
## Physical sustainability audit: [piece], [date], [who]

Quantity ordered: ____   Expected use: ____   Overrun or stock left last time: ____
Materials (list each): ______   Separable by hand: yes / no
Finishes that block recycling (lamination, foil, glitter, plastic window): ______
Certification (FSC or other) and licence code: ______
Collected for recycling in each market: ______ (source: ______)
Durability: expected life ____   Repairable parts: ______   Spare parts period: ____
Environmental claims on the piece: ______   Evidence file: ______   Checked against 2024/825 and the Green Claims Code: yes / no
Actions, owner, date: ______
```

## 11. Sources

Sustainable Web Design, "Estimating digital emissions" (model v4) · Ember, global electricity data (via the SWD model) · HTTP Archive, *Web Almanac 2025*, Page Weight chapter · W3C, Web Sustainability Guidelines, Group Note Drafts (2025 to 2026) · Dash & Hu, MobiSys 2021, and Purdue University release (28 July 2021) · Regulation (EU) 2023/1670 and European Commission product page · Directive (EU) 2024/1799 · Directive (EU) 2024/825; Mayer Brown (27 October 2026); Loyens & Loeff (5 November 2026) on the Green Claims Directive · CMA, *Green Claims Code* (2021) and supply-chain guidance (2026) · FTC, Green Guides, 16 CFR Part 260 · Froehlich, Findlater & Landay, "The design of eco-feedback technology", CHI 2010.

## 12. Checks

- [ ] A page-weight budget exists and fails the build when exceeded; the top pages are within it on mobile.
- [ ] No video loads its file on page load; every video has a poster and a play control.
- [ ] Fonts are at most two families, subset, and the total font transfer is recorded.
- [ ] Every third-party script has a named owner and purpose; unused ones are removed.
- [ ] Any carbon figure shown names the model and version and is labelled an estimate.
- [ ] Dark mode follows the system setting and is not presented as an environmental feature.
- [ ] The product works on a device and browser of the published oldest supported version, tested this release.
- [ ] Data and media have retention periods, and deletion runs.
- [ ] Print quantities come from measured need; finishes do not block recycling where the piece should be recycled.
- [ ] Every environmental claim is specific, about the part it describes, certified or substantiated, and reviewed against Directive 2024/825 and the Green Claims Code.
- [ ] No self-made sustainability badge or offset-based "neutral" product claim appears anywhere.
- [ ] Both fill-in audits in section 10 are completed and filed with the project.
