# People across ages and cultures

*How to design for children, for older adults and for cultures beyond translation: the law and evidence for each, which popular cultural models hold up, and the decisions they change.*

Disability is [../accessibility.md](../accessibility.md); the engineering of locales (strings, plurals, right-to-left, `Intl` formats, name and address fields, week data) is [../internationalization.md](../internationalization.md). This file goes past both: age, development and culture as design inputs. Engagement law for minors (the KIDS Act proposal, New York's SAFE for Kids Act, California SB 976) is in [../engagement.md](../engagement.md) section 13, children's data rights in [privacy-security.md](privacy-security.md), and harms reviews in [ethics.md](ethics.md). Statements about law are information as of December 2026, not legal advice.

## Contents

1. Who is in the room
2. Children: the law that shapes the design
3. Children: design by age
4. Families, shared devices and parental controls
5. Older adults: what changes, and what does not
6. Culture: what the popular models are worth
7. Colour, numbers and symbols
8. Direction, density and layout
9. Names, honorifics and identity
10. Religion, calendars and time
11. Researching across ages and cultures
12. Sources
13. Checks

## 1. Who is in the room

| If the product is | Read | Because |
| --- | --- | --- |
| Directed at children, or likely to be used by them (UK test) | Sections 2 to 4 | The ICO's code applies to services "likely to be accessed" by children, not only those aimed at them |
| Used by the general public (banking, health, government, utilities, retail) | Section 5 | Older adults are a large share of people who must use it, often for high-stakes tasks |
| Sold or used in more than one region | Sections 6 to 10 | Translation changes the words; culture changes what is expected, trusted and polite |
| Researched with people from any of these groups | Section 11 | Recruitment, consent and interpretation differ |

## 2. Children: the law that shapes the design

**UK Age Appropriate Design Code** (ICO, the Children's code; in force 2 September 2020, conformance expected from 2 September 2021). Fifteen standards; those that change the interface most:

| Standard | Requirement | Design consequence |
| --- | --- | --- |
| 1 Best interests of the child | A primary consideration | A harms review that names children ([ethics.md](ethics.md) section 2) |
| 3 Age appropriate application | Establish age with a risk-based approach, or apply the code to everyone | Either age assurance proportionate to risk, or child-safe settings for all |
| 4 Transparency | Concise, prominent privacy information suited to the child's age, with short explanations at the point of use | Just-in-time notices in words and media the age band can read (section 3) |
| 7 Default settings | High privacy by default | Private profiles, no public discovery |
| 8 Data minimisation | Collect the minimum; let children choose which elements to activate | Optional features off until chosen |
| 10 Geolocation | Off by default; an obvious sign when tracking is active; visibility to others resets to off after each session | A persistent location indicator; no "always share" |
| 11 Parental controls | Explain them to the child; give the child an obvious sign when monitored | A visible "your parent can see this" indicator (section 4) |
| 12 Profiling | Off by default | No personalised feeds or ads by default |
| 13 Nudge techniques | No nudges towards giving more data or weakening privacy | Privacy-protective option as the primary button |
| 15 Online tools | Prominent, accessible tools to exercise rights and report concerns | A "report" and "get help" route on every relevant screen |

The other standards: detrimental use of data (5), policies and community standards (6), data sharing (9), data protection impact assessments (2), connected toys and devices (14). Since the Data (Use and Access) Act 2025, UK GDPR Article 25 also requires services covered by the code to take account of "children's higher protection matters": age-appropriate information, default privacy settings, limits on profiling and minimal geolocation (section 81; commencement reported as 5 February 2026).

**US COPPA** (FTC rule, 16 CFR Part 312; covers children under 13). The amended rule took effect on 23 June 2025, with compliance required from 22 April 2026. Design consequences: verifiable parental consent before collecting a child's personal information; a separate verifiable parental consent before disclosing it to third parties, including for targeted advertising; a written data retention policy, with no indefinite retention (reported from law-firm summaries). An FTC policy statement of 25 February 2026 limits enforcement where data is collected only for age verification before consent (reported).

**Age of digital consent:** under GDPR Article 8, consent-based processing for information society services needs a parent's authorisation below 16, which EU member states may lower to 13; the UK uses 13.

## 3. Children: design by age

The ICO's Annex B gives developmental stages as a guide, not a rule (ICO, *Age and developmental stages*):

| Age | Stage (ICO) | Present information as | Parent's role | Watch for |
| --- | --- | --- | --- | --- |
| 0 to 5 | Pre-literate and early literacy | Pictures, sound, animation; text is of very limited use | Parent consent and guidance are key; simple, clear rules | Limited self-control over time online: no autoplay chains, natural stopping points |
| 6 to 9 | Core primary school years | Simple words with images and audio; do not assume reading | Parent consent where consent is the basis | Explain risks plainly; children invent protective strategies that do not work |
| 10 to 12 | Transition years | Short text, video often preferred | Parent consent; support less directive | Susceptible to reward systems and impulsive choices: no streak pressure, no loot boxes |
| 13 to 15 | Early teens | A choice of formats | The teen can consent in the UK; signpost help beyond parents | May overestimate their ability to cope; easy reporting and blocking |
| 16 to 17 | Approaching adulthood | Adult formats, still concise | Parents as one source of support among others | Still impulsive and responsive to rewards; do not assume adult resilience |

Design rules that follow (convention unless sourced):

- **Read the text aloud in testing with the youngest intended reader;** if they cannot explain a choice back, redesign it.
- **Larger targets and forgiving gestures** for under-sevens, whose fine motor control is still developing: generous spacing, no precise drags, no long-press as the only route.
- **No dark patterns, no exceptions:** children are the clearest case of the vulnerability question in [ethics.md](ethics.md) section 5.
- **Stopping points:** an end to every session's content, pause without penalty (Children's code standard 5 is summarised in [../engagement.md](../engagement.md) section 13).
- **Ads and purchases** clearly separated from play, with a parent gate on any payment.
- **Co-design with children** (with parental consent and child-appropriate research ethics, [../methods.md](../methods.md) section 12): they spot what adults cannot.

## 4. Families, shared devices and parental controls

- **Shared devices are normal:** a family tablet, a parent's phone handed to a child, a carer helping an older relative. Offer profiles that are quick to switch, and do not show one person's notifications, history or recommendations to another (convention).
- **Parental controls tell the child.** An obvious sign when a parent can see activity or location (Children's code standard 11), and an age-appropriate explanation of what is shared.
- **Grow the controls with the child:** defaults change by age band (section 3), with the teen gaining control over more settings and seeing the change explained.
- **Proxy and carer access for adults** (power of attorney, a carer managing an older person's bills): a delegated role with its own credentials and limited permissions, logged and revocable, rather than password sharing (convention; many banks and health services offer it).
- **The same features serve abusers.** Location sharing, "find my device" and activity reports can be used for coercive control between adults; show an obvious sign when sharing is active and let the tracked person stop it ([privacy-security.md](privacy-security.md) section 9).

## 5. Older adults: what changes, and what does not

What changes with age (W3C WAI, *Older users and web accessibility*, updated November 2025):

| Area | Change | Design response |
| --- | --- | --- |
| Vision | Lower contrast sensitivity, poorer colour perception, harder near focus | Body text 16 px or larger and resizable to 200%; contrast at or above WCAG AA; never colour alone; no thin light-grey type ([../accessibility.md](../accessibility.md) section 9) |
| Motor | Reduced dexterity and fine motor control | Targets of 44 pt or more with spacing; no hover-only, drag-only or timed gestures; forgiving double-click and long-press timings |
| Hearing | Difficulty with high-pitched sounds and separating speech from background | Captions; no music under speech; visual equivalents for sound alerts |
| Cognition | Reduced short-term memory, harder concentration, easier distraction | One task per screen, visible steps, no timeouts without warning and extension, no reliance on remembering earlier screens ([../accessibility.md](../accessibility.md) section 12) |

- **Processing slows with age, and slower processing accounts for much of the age difference in many cognitive tasks** (Salthouse 1996, processing-speed theory; grade A for the slowing, B for how much it explains). Design for time: no auto-advancing carousels, generous session timeouts, toasts that stay until dismissed for important messages.
- **Knowledge and vocabulary hold up or grow** (crystallised ability; convention in cognitive ageing research). Older people are often expert in the domain (money, health, their own history) while slower with unfamiliar interface conventions: explain the interface, not the subject.
- **Use is predicted by anxiety, self-efficacy and fluid ability, not age alone** (Czaja et al. 2006, CREATE, *Psychology and Aging* 21; grade B). So reduce the cost of mistakes (undo, confirm only the irreversible, keep what was typed) and make help reachable from every screen, including a human.
- **The measured gap is real but narrowing.** In NN/g's tests, people aged 65 and over completed 55.3% of tasks against 74.5% for people aged 21 to 55, took 7 min 49 s against 5 min 28 s, and made 2.4 errors against 1.1 (Nielsen 2013, 31 seniors on 29 sites; earlier round 52.5% success). The cause is mostly design that assumes speed, sharp vision and familiarity; the fixes help everyone.
- **Do not design a "senior mode"** that hides features or talks down; people resent being labelled (convention). Make the default interface work at larger text sizes and slower pace, and respect the system's text-size and contrast settings.
- **Scams target older people heavily** (reported by consumer agencies): make the safe path obvious for payments to new recipients, show who money is going to, add a cooling-off delay for unusual transfers, and never ask for a code that someone else could ask them to read out.

**A specification for public-facing services** (one interface for everyone, tuned so older people succeed):

| Item | Value | Status |
| --- | --- | --- |
| Body text | 16 px web, 17 pt iOS, scales with the system setting to 200% without loss | WCAG 2.2 SC 1.4.4 (documented); sizes are this library's floor |
| Text contrast | 4.5:1 or better; 7:1 for long reading where the brand allows | WCAG 2.2 SC 1.4.3 (AA) and 1.4.6 (AAA) |
| Targets | 44 by 44 pt, with space between neighbours | Apple HIG; WCAG 2.2 SC 2.5.8 sets 24 by 24 CSS px as the AA minimum |
| Time limits | None, or adjustable, with a warning and at least 20 seconds to extend | WCAG 2.2 SC 2.2.1 (documented) |
| Steps | One decision per screen in rare, high-stakes tasks; a visible step count; back never loses data | [../flows.md](../flows.md) section 7 (convention) |
| Help | A phone number or chat with a person on every screen of a high-stakes task | Convention |
| Confirmation | A summary of what was done and what happens next, also sent by email or letter | Convention |
| Testing | At least one older participant in every round of usability testing for public services | Convention |

## 6. Culture: what the popular models are worth

| Model | What it claims | Grade for design use | Use it to |
| --- | --- | --- | --- |
| Hofstede's dimensions (power distance, individualism, masculinity, uncertainty avoidance, long-term orientation, indulgence), from IBM employee surveys and later extensions | Nations differ on stable value dimensions | C as prompts, D as per-country rules | Generate hypotheses for research; never set a layout from a country score |
| Critique: McSweeney 2002 (*Human Relations* 55) | The data, sampling (one company) and the assumption of uniform national cultures do not support the claims | B for the critique's central point | Distrust any "Country X prefers Y" rule built on the scores |
| Taras, Steel & Kirkman 2016 (*Management International Review* 56), meta-analysis of 558 studies in 32 countries | About 80% of variation in cultural values lies within countries, not between them; occupation and socio-economic status explain more for some dimensions | A for the variance finding | Segment by profession, age, income and context before country |
| Marcus & Gould 2000 (*interactions* 7) | Maps Hofstede's dimensions to web design choices | C: illustrative, not tested as rules | Use as a checklist of things that might vary, then test |
| Hall's high- and low-context communication (Hall 1976) | Cultures differ in how much meaning sits in context versus explicit words | D for country labels: a review of 224 articles found few propositions tested and the most tested ones, especially on directness, largely unsupported (Cardon 2008) | Write explicitly anyway: explicit, plain copy works for people from every context |
| Reinecke & Gajos 2014 (CHI), about 2.4 million ratings of 430 websites from nearly 40,000 people | Preferred colourfulness and visual complexity vary by country, gender and education (for example, people in Finland and Russia were among those most put off by high complexity) | B: large, online, self-selected sample, first impressions only | Test density and colour with the target audience; do not assume your home market's taste is universal |

**The working rule:** culture is a hypothesis to test with local people, not a lookup table. Country is a weak proxy; age, profession, urban or rural life, income and device are often stronger.

**What to keep global and what to adapt** (convention, from localisation practice; test each adaptation):

| Element | Keep global | Adapt per market when |
| --- | --- | --- |
| Navigation, controls, affordances | Yes: platform conventions already localise them | Never invent a "cultural" control; follow the platform |
| Words, tone, formality | No | Always, written by native writers ([../writing.md](../writing.md)) |
| Imagery of people and places | No | Always: casting, settings, dress, food |
| Colour palette | Yes, as the brand | A colour has a fixed local meaning in that domain (finance, mourning, politics) |
| Density and amount of information | Start global | Testing with the market shows people expect more on screen, or less |
| Trust signals (payment marks, certifications, reviews, guarantees) | No | Always: people trust the local schemes and payment methods they know |
| Payment, address and identity steps | No | Always ([../screens/commerce.md](../screens/commerce.md), [../internationalization.md](../internationalization.md) section 6) |
| Dates, holidays, promotions | No | Always (section 10) |
| Symbols, numbers, gestures | Review | A local reviewer flags a meaning (section 7) |

## 7. Colour, numbers and symbols

- **Colour and emotion are more shared than folklore says.** Across 4,598 people in 30 nations, colour and emotion associations were highly similar (mean pattern similarity r = .88), with smaller differences that followed shared language and borders (Jonauskaite et al. 2020, *Psychological Science* 31; grade A for the universal pattern, B for local variation). Fixed meanings such as "white means death in Asia" are partly true and over-generalised ([../color.md](../color.md) section 11; the sourced exceptions, such as stock-market red and green, are in [../internationalization.md](../internationalization.md) section 8).
- **Numbers:** 4 sounds like "death" in Mandarin, Cantonese, Japanese and Korean, and some buildings skip it; 8 is lucky in Chinese contexts; 13 is avoided in parts of the West (convention, widely documented). Avoid unlucky numbers in prices, plan names, room numbers and launch dates for those markets; do not build features around lucky ones without local review.
- **Hands and bodies:** gestures, pointing with a finger, the soles of feet, and left-hand use carry offence in some cultures (convention). Show hands doing the task, not gesturing; review imagery locally.
- **Religious and national symbols:** crosses, crescents, stars, swastika-like ornaments, flags and maps (disputed borders are political and in some countries legal matters). Avoid them as decoration; for maps, follow the conventions of the market and take advice where borders are disputed (convention).
- **Animals and food in imagery:** pigs, dogs, cows and alcohol mean different things to different audiences; check imagery for each market's religious and dietary norms.

## 8. Direction, density and layout

- **Reading direction shapes more than text.** People tend to lay out time and sequence in the direction they read: left to right for English readers, right to left for Arabic and Hebrew readers (Tversky, Kugelmass & Winter 1991; Fuhrman & Boroditsky 2010; grade B). Mirror timelines, progress bars, step indicators, carousels, "next" arrows and before-and-after images in right-to-left locales; do not mirror clocks, media playback controls or charts of numbers without checking platform guidance ([../internationalization.md](../internationalization.md) section 3).
- **Vertical text** (Japanese, Chinese, Mongolian) appears in editorial, packaging and signage; interfaces rarely need it, but print and brand work for those markets may (`writing-mode: vertical-rl`).
- **Density:** some markets' popular portals are far denser than Western minimalism (for example large East Asian portals, reported); the Reinecke and Gajos data show real variation. Offer density as a setting or test it, rather than assuming either extreme.
- **Imagery of people:** cast from the market (skin tones, dress, family shapes, settings); people notice generic stock from elsewhere at once ([../media/photography.md](../media/photography.md)).

## 9. Names, honorifics and identity

Form fields for names and addresses are in [../internationalization.md](../internationalization.md) section 6. Beyond the field:

- **Address people as they ask.** Store a full name and a "what should we call you" name; greet with the latter. Honorifics and formality vary: German and French interfaces often use the formal "Sie" and "vous" for banks and government and the informal for consumer apps; Japanese uses -san in service contexts (convention: decide per brand and market with native writers).
- **Initials and avatars:** generating initials assumes a given name and a family name in Latin script. For single names, CJK names and names with particles, use the first character of the display name or a neutral icon.
- **Sorting and searching people:** sort by the field the market sorts by (family name in many countries, given name in Iceland, reported); search across all name parts and transliterations.
- **Legal name versus display name:** keep them apart. Many people (trans people, people known by a religious or anglicised name, people who married) use a name that differs from their documents; show the legal name only where law requires it.
- **Gender and titles:** ask only if needed, never as a binary only ([../internationalization.md](../internationalization.md) section 7).

## 10. Religion, calendars and time

- **Weekends and working days differ** (Friday and Saturday in much of the Gulf, Sunday-first weeks in the US): use `Intl.Locale` week data ([../internationalization.md](../internationalization.md) section 10).
- **Calendars beyond the Gregorian** are needed for dates people live by: the Islamic (Hijri) calendar for Ramadan and Eid, the Hebrew calendar for Jewish holidays, the Persian calendar in Iran and Afghanistan, the Buddhist era in Thailand, Japanese era names on Japanese forms. `Intl` formats them; verified in Node 26:

```js
const d = new Date(Date.UTC(2026, 11, 3));
const show = (locale) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(d);
show("th-TH");                        // "3 ธันวาคม 2569"   Buddhist era by default
show("fa-IR");                        // "۱۲ آذر ۱۴۰۵"      Persian calendar by default
show("en-US-u-ca-islamic-umalqura");  // "Jumada II 23, 1448 AH"
show("en-US-u-ca-hebrew");            // "23 Kislev 5787"
show("ja-JP-u-ca-japanese");          // "令和8年12月3日"
show("ar-SA");                        // "٣ ديسمبر ٢٠٢٦"     Gregorian: do not assume Hijri
```

- **Store dates in ISO 8601 and the Gregorian calendar; display in the person's calendar** when they choose it. Religious dates computed from moon sighting (the start of Ramadan) can differ by a day from computed calendars and between countries; label such dates "expected" and update them.
- **Plan around observance:** during Ramadan, usage shifts towards evening and night in many Muslim-majority markets (reported); avoid scheduled maintenance, campaigns with food imagery during fasting hours, and launch dates on major holidays (Lunar New Year, Diwali, Eid, Christmas, Yom Kippur) in the affected markets.
- **Sabbath and rest days:** some people do not use devices on certain days; do not penalise breaks (streaks, expiring offers), which also serves everyone else ([../engagement.md](../engagement.md) section 12).
- **Time formats and zones** are in [../components/dates-times.md](../components/dates-times.md).

## 11. Researching across ages and cultures

- **Recruit locally and pay fairly;** use local moderators in the participant's language, because politeness norms change what people say to an outsider (convention; [../methods.md](../methods.md) section 12).
- **Translate research materials, then back-translate** to check that questions mean the same thing (convention in cross-cultural survey research).
- **Read rating scales with care:** response styles differ between groups (some avoid extremes, some agree by default; reported in cross-cultural survey research). Compare behaviour and task success, not raw satisfaction scores across countries.
- **Children:** parental consent and the child's own assent, short sessions, the child's words in reports. **Older adults:** schedule time for set-up, test on their own devices with their own settings, and do not let a helper take over the controls.
- **Report who was in the sample:** age range, country, language, device. A finding from 20-something designers in one city is not a finding about people.

## 12. Sources

ICO, *Age appropriate design: a code of practice for online services*, standards and Annex B · UK Data (Use and Access) Act 2025, section 81 · FTC, COPPA Rule amendments, *Federal Register* 22 April 2025 · GDPR Article 8 · W3C WAI, *Older users and web accessibility* (updated 2025) · Salthouse, *Psychological Review* 103 (1996) · Czaja et al., *Psychology and Aging* 21 (2006) · Nielsen, "Seniors as web users", NN/g (2013) · McSweeney, *Human Relations* 55 (2002) · Taras, Steel & Kirkman, *Management International Review* 56 (2016) · Marcus & Gould, *interactions* 7 (2000) · Hall, *Beyond Culture* (1976) · Cardon, *Journal of Business and Technical Communication* 22 (2008) · Reinecke & Gajos, CHI 2014 · Jonauskaite et al., *Psychological Science* 31 (2020) · Tversky, Kugelmass & Winter, *Cognitive Psychology* 23 (1991) · Fuhrman & Boroditsky, *Cognitive Science* 34 (2010).

## 13. Checks

- [ ] The product records whether children are likely to use it, and if so the Children's code standards in section 2 are each answered in the design.
- [ ] Profiles, geolocation and profiling are off by default for children, with a visible sign when location or parental monitoring is active.
- [ ] Privacy information is written and tested for the youngest age band served, in the formats section 3 names.
- [ ] Under-13 data in the US has separate parental consent for third-party disclosure and a written retention policy.
- [ ] Shared-device use is supported with quick profile switching and no leakage of one person's notifications or history.
- [ ] The interface works at 200% text size and with system contrast settings, with targets of 44 pt or more.
- [ ] No timeouts, auto-advancing content or important toasts that disappear before a slow reader can act.
- [ ] Every cultural adaptation is backed by testing with local people, not by a country score.
- [ ] Imagery, numbers, gestures and symbols were reviewed by someone from each target market.
- [ ] Timelines, steps and sequence arrows mirror in right-to-left locales; media controls and clocks were checked against platform guidance.
- [ ] Display names, legal names and honorifics are stored and used separately, and initials work for single and non-Latin names.
- [ ] Dates people live by can be shown in their calendar, and moon-dependent dates are labelled as expected.
- [ ] Research samples report age, country, language and device, with local moderators where language differs.
