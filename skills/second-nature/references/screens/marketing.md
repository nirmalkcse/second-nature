# Marketing and content screens

*What each kind of public page is for, what goes on it in what order, the choices that decide whether it works, and how it usually fails.*

A page anatomy is a starting structure: it records what visitors of that kind of page nearly always need, in the order they need it. It is not a template. Start from the visitor's job ([flows.md §1](../flows.md)), keep the parts the job needs, and let the content's shape decide the layout ([originality.md §7](../originality.md)). The product screens are in [product.md](product.md) and the shop screens in [commerce.md](commerce.md). Section sizes are in [layout.md §10](../layout.md), components in [components.md](../components.md), and the tells that make a page generic in [originality.md §10](../originality.md). Not covered: copywriting method ([writing.md](../writing.md)) and visual direction ([directions.md](../directions.md)).

**Goes further:** [responsibility/privacy-security](../responsibility/privacy-security.md) (cookie and consent design).

## Contents

1. How to read an entry
2. Selling pages: landing, product, pricing, sign-up
3. Showing work and people: portfolio, about, careers
4. Reading pages: blog, documentation, changelog, legal
5. Help and edges: contact, 404, waitlist
6. Site-wide parts: footer and navigation, consent banners, social preview
7. Checks

## 1. How to read an entry

Each entry has the same parts: **Job**, **Anatomy**, **Decisions**, **Evidence**, **States**, **Goes wrong when**, **Measure**. Evidence is graded **A** measured and replicated, **B** measured but narrow or industry-run, **C** a maxim from practice. "Practice, not evidence" means the advice is common and sensible but nobody has measured it well.

Two facts about reading apply to every page below. People read little: on an average page they have time for at most 28% of the words, and about 20% is the more realistic figure (NN/g 2008, an analysis of 45,237 page views from Weinreich and colleagues' browser-logging study of 25 people: evidence B, old and one small sample). So each page needs a skimmable skeleton: headings that carry the argument, one idea per paragraph, the key fact first. And people arrive from a link, not the front door, so every page must say where it is and what it is for without help from the page before.

## 2. Selling pages

### Landing or home page

**Job.** Decide within seconds whether this is for me and what I do next.
**Anatomy.**
1. A statement of what it is and who it is for, in the visitor's words (seven words or fewer, one supporting sentence), with the primary action beside it.
2. The thing itself: the real product, a real photograph, a real number. Not a styled box pretending to be it.
3. Proof that is checkable: a named customer with a link, a published figure with its date, a real review with its source.
4. How it works or what it costs, whichever the visitor asks next. Ask them: support emails and sales calls list the questions in order.
5. The objection that stops people (price, switching cost, safety), answered plainly.
6. A final action that repeats the first, once.
**Decisions.** Which one visitor? A page for everyone says nothing. Which one action? Two equal buttons halve both. Order: follow the visitor's questions, not the company's pride. Structure: a timetable wants a table, a process wants a sequence, a comparison wants columns; hero, three cards, banner and four-column footer is the default to leave (see [originality.md §7](../originality.md)). Alternatives: **a demonstration page** (the product runs on the page and the text annotates it); **a letter** (one voice, one column, links inline); **an index** (a dense list of what exists, as a catalogue or a contents page); **a single object** shown large, scrolling revealing its parts.
**Evidence.** Attention concentrates at the top: 57% of viewing time went above the fold and 74% within the first two screenfuls, down from 80% above the fold in 2010. People do scroll when the first screen gives them a reason (NN/g 2018, "Scrolling and attention": evidence B, eye tracking of 120 people). Auto-rotating carousels hide content: in an NN/g session a visitor missed a £100 offer that was visible only 20% of the time on a five-second rotation (NN/g 2013: one participant, so an illustration, evidence C). WCAG 2.2 SC 2.2.2 (level A) requires a way to pause, stop or hide anything that starts by itself and moves for more than five seconds beside other content. Testimonial and logo claims: practice, not evidence, that they raise conversion; fake ones are a legal risk (see the reviews entry in [commerce.md](commerce.md)).
**States.** Slow connection (text and the primary action must work before images load), no JavaScript, a returning visitor (offer the way back into their account in the header, not a banner), a campaign arrival (the headline repeats the ad's promise).
**Goes wrong when.** The headline fits any competitor; the hero image is stock; every section is a card; the action says "Get started"; claims have no source; the page needs the video to make sense.
**Measure.** Click-through on the primary action; scroll depth to the proof section; time to first action; five-second test (what is this, who is it for).

### Product or feature page

**Job.** Show whether this does the specific thing I need, and what it will look like when it does.
**Anatomy.**
1. The outcome in one sentence and one real image of the feature in use.
2. How it works as a sequence of two to five steps, each with a real screenshot or a short silent clip.
3. The details a buyer checks: limits, formats, integrations, accessibility statement, where data lives.
4. Evidence: a named case, a measured result with method and date.
5. Pricing or a link to it, and the next step.
**Decisions.** One feature or one product per page, so a link from search lands somewhere complete. Show real states, including an empty and a busy one. Say what it does not do. Put the specification where a buyer will look for it, as a table.
**Evidence.** Buyers compare: NN/g's work on B2B sites finds that missing specifications, prices and integration lists are a leading reason for leaving (reported; practice-level, B). Specifications are scanned, so a table beats prose.
**States.** Feature in beta (label it, say what may change), feature on a higher plan (say which plan, with a link), a retired feature (explain, point to the replacement).
**Goes wrong when.** Benefits are adjectives; screenshots are illustrations; limits are hidden until the sales call; the same page template is reused for forty features with the text swapped.
**Measure.** Next-step rate; search-to-signup rate for the page; support questions about the feature that the page should have answered.

### Pricing page

**Job.** Work out what I will pay, for what, and whether it fits.
**Anatomy.**
1. A plain statement of who each plan is for, with prices in one currency and the billing period stated.
2. Plan table: three or four plans, the price, one line on who it suits, the two or three differences that matter, one action each. The detailed comparison sits below as a table with rows grouped by job.
3. Total cost rules: what is included, what is metered, what taxes and fees apply, what happens at the limit.
4. The monthly and annual choice, if there is one.
5. Questions people really ask (billing, cancellation, refunds, data), answered in the open, not behind accordions that hide the answer to the main one.
6. A route for what the table cannot cover: "Contact us".
**Decisions.** **Toggle:** default to the option that is cheaper per month only if the whole yearly charge is stated beside it ("£96 a year, billed once"); show both prices when space allows, so nothing needs a switch. **Anchoring and decoys:** the decoy effect (a worse option next to a target that makes the target look better) was first shown by Huber, Payne and Puto in 1982 and has failed to replicate in many later conditions (Frederick, Lee and Baskin 2014: evidence B and contested), so do not rely on it; the honest form is to highlight the plan most people really choose and to say so only if it is true. **Contact tiers:** state a starting price or a range where you can; "contact us" for every plan makes people leave (practice, not evidence). **Free tier:** say exactly what it limits. **Ordering:** left to right by price on wide screens, top to bottom on phones, with the recommended plan not pushed to the top.
**Evidence.** Hidden costs are the largest stated reason for abandoning an online purchase (40%, Baymard, survey of US shoppers: evidence B; the figure is stated in [commerce.md §1](commerce.md)). The UK Digital Markets, Competition and Consumers Act 2024 bans drip pricing from 6 April 2025: the first price shown must be the total, with every mandatory charge included (reported, from law-firm and CMA summaries). Pricing page layout effects: practice, not evidence, beyond the above.
**States.** Currency and tax by region, a plan the person already has (mark it), a discount applied, a plan being retired.
**Goes wrong when.** The price needs a toggle to be found; "from" prices hide the real one; per-seat costs are in the footnote; the cheapest plan is missing the feature the page demonstrates; cancellation terms are absent.
**Measure.** Plan chosen by plan; pricing page to sign-up; support tickets that begin "I did not realise it cost".

### Sign-up page

**Job.** Make an account with as little typing as possible so I can reach the thing I came for.
**Anatomy.**
1. Heading that names the result ("Create your workspace"), not the act.
2. The fewest fields: an email address, then a way to authenticate (passkey, platform sign-in, or a password with a show button). Ask nothing else until it changes the first experience.
3. Alternatives in one group, with their own wording ("Continue with ...").
4. A single primary button that names the outcome.
5. Terms and privacy as a short sentence with links, not a checked box, unless the law requires an explicit agreement.
6. A way back: "Have an account? Sign in".
**Decisions.** Account first or value first (gradual engagement: let people try before registering when the product allows). Email-first, so the page can route an existing person to sign-in instead of an error. One column; labels above; autocomplete tokens set. Field rules and password guidance are in [forms.md](../components/forms.md) and [flows.md §7](../flows.md).
**Evidence.** Forced account creation made 18% of surveyed shoppers abandon (Baymard, US survey: evidence B). Removing fields helps when the removed fields were confusing or unjustified, not simply by count (see [flows.md §5](../flows.md)). WCAG 2.2 SC 3.3.8 forbids a cognitive test (remembering a password, solving a puzzle) as the only way to authenticate, unless paste, a password manager or an alternative is allowed (documented, WCAG 2.2, AA).
**States.** Email already registered (offer sign-in without revealing it where the risk matters), invitation arrival (prefill the email, name the team), blocked sign-up, offline, expired verification link.
**Goes wrong when.** A marketing consent box is pre-ticked; the page asks for a phone number or company size with no reason; the verification email lands people on a blank page; the only option is a social button.
**Measure.** Completion rate, time to complete, share by method, share verified within one day.

## 3. Showing work and people

### Portfolio and case study

**Job.** Let a stranger judge whether I can do this kind of work, quickly and then in depth.
**Anatomy.** **Index:** the work itself as images or a list with year and kind, readable without clicking. **Case study:**
1. The result, a sentence, and the role: what I did and what the team did.
2. The brief and constraint in two or three sentences.
3. The work at full size, in the order a person meets it, with captions that explain decisions.
4. Process only where it changes how the result reads: a rejected route, a test, a measurement.
5. Outcome with a source, or the honest "not measured".
6. Credits, then the next project.
**Decisions.** Fewer, deeper pieces beat a long grid. Show real material at real size, including the unglamorous screens. State your role precisely. The page's own design is a case study too: it should be the first piece of evidence.
**Evidence.** Practice, not evidence. Recruiters report spending very little time on a first look (reported, widely cited, not rigorously measured: C), so the first screen of each piece has to carry the point.
**States.** A confidential project (show what is shareable, say why the rest is not), work that no longer exists online (screenshots with a date).
**Goes wrong when.** Mock-ups replace real work; every study follows the same five-heading template; outcomes are invented; the contact link is missing at the end.
**Measure.** Which pieces get opened; contact rate per visit; whether the person reached the end of a study.

### About and team

**Job.** Tell me who is behind this and whether to trust them.
**Anatomy.** One concrete paragraph on what the organisation does and why; the history as dated facts; the people, real photographs with names and roles (or a statement that it is one person); how it is funded or owned where that matters; where it is, with an address or a way to reach a human; a press or contact route.
**Decisions.** Facts over mission slogans: a founding date, a number of people, a place. Show the people who answer the phone. Name the owner when ownership affects trust. Keep a short statement of values only when each one has an example.
**Evidence.** Credibility cues (names, contact details, evidence of real operation) are the elements that visitors say they look for in judging a site (Fogg et al., Stanford Web Credibility Project, 2002, comments from 2,684 people: evidence B, old; the site's look was the most mentioned factor in that study).
**States.** A growing team (a list that is out of date is worse than none), departures, translations.
**Goes wrong when.** Stock photographs of "the team"; a team page of thirty cropped faces with no information; "passionate about" copy; no address on a page that takes money.
**Measure.** Click to contact from the page; share of visitors who reach it before purchase.

### Careers

**Job.** Learn what the work and the pay are like and apply with little effort.
**Anatomy.** What the company does and what a week is like, in specifics; a list of roles with team, place (office, hybrid, remote with time zones) and the pay range; what happens after applying, with timescales; benefits as facts; the application as a single page with a short form, an upload and no forced account.
**Decisions.** Publish pay ranges in the listing: several jurisdictions require it (reported; Colorado and New York City in the US, and the EU Pay Transparency Directive, which member states had to transpose by 7 June 2026: national rules vary), and candidates skip listings without one (practice). Tell people what the process is and how long it takes. Give an accessible way to apply and a contact for adjustments.
**Evidence.** Practice, not evidence, for what raises applications. Application forms follow the form evidence: long forms and forced accounts lose people (see [flows.md §5](../flows.md)).
**States.** No openings (an honest note and a way to be told), role closed (keep the page, say it is closed), applications confirmed by email.
**Goes wrong when.** The form asks for a CV and then retyping of it; there is no pay; a closed role still shows an apply button; silence after applying.
**Measure.** Applications started against completed; time to first response.

## 4. Reading pages

### Blog index and article page

**Job.** Find something worth reading, then read it comfortably.
**Anatomy.** **Index:** title, a sentence of summary that says what the reader will learn, date, author, reading time if long; sorted newest first with a way to filter by topic; no auto-loading grid with identical image tiles. **Article:**
1. Title, byline, date, and the date updated if changed.
2. A summary or the answer in the first paragraph.
3. A table of contents for anything over about 1,500 words, sticky on wide screens and collapsed on narrow ones, with the current section marked.
4. Body at a measure of about 45 to 75 characters a line (convention, supported by long reading practice; see [typography.md](../typography.md)), 16 to 20 px text, line height 1.5 to 1.7 (convention).
5. Images with captions and alternative text; code and tables that scroll inside their own box; footnotes at the point of use if possible.
6. The end: one related piece, a way to subscribe, the author's name and how to reach them.
**Decisions.** A reading-progress bar is optional and must not shift the layout or replace the scrollbar; a table of contents helps navigation more than a bar does (practice). Do not break one article into ten pages to count page views. Dates are part of trust: say when it was last checked.
**Evidence.** People skim: headings, short paragraphs and bold key terms raised measured usability in NN/g's 1997 web writing study by up to 124% for the combined concise, scannable and objective version (NN/g 1997: evidence B, small sample, 51 participants in the original; reported). Line length: lab evidence on reading speed is mixed and effects are small; very short and very long lines both slow some readers (C).
**States.** Printing (a print stylesheet that drops navigation), reader modes, a very long article, a translated article, no results for a filter.
**Goes wrong when.** Cards hide the date and the summary; a sticky bar and cookie banner cover a fifth of a phone screen; the contents list is longer than the first screen; text is grey on white at 12 px.
**Measure.** Read-through (scroll to end with time spent), return visits, subscribers per article.

### Documentation home and doc page

**Job.** Find the answer to my task and get it working.
**Anatomy.** **Home:** a search field that is focused by `/` or Ctrl or Cmd + K; the three or four tasks most people come for, as links; the sections by job, not by product module; a status or what's new link. **Doc page:**
1. Title and one sentence stating what it enables.
2. Prerequisites, then numbered steps that each do one thing and say what should happen.
3. Code samples that are complete and copyable, with a copy button, the language named and the output shown. Each sample should run as written.
4. Next steps and related pages. A left navigation showing the section, a right-hand "on this page" list.
5. Version control, last updated, an edit link and a feedback prompt ("Was this page helpful?" with a free text box).
**Decisions.** Type your docs by purpose: the Diátaxis framework (Procida) separates tutorials, how-to guides, reference and explanation, because each serves a different state of mind (convention, widely adopted, not measured). Search must tolerate misspellings and return pages, not fragments. Show the version switcher near the title and keep the person on the same page when switching; mark a deprecated page with a banner linking to the current one. Keep one example per language, tested in continuous integration.
**Evidence.** People scan reference pages for the first match, so code and signatures need clear visual identity; running examples from the page fail if copied with the prompt characters, so exclude them (practice). Whether documentation navigation is best as a tree or a flat list has no solid evidence (C); the answer is to test with real tasks.
**States.** Searching a deleted term (offer the nearest page and a way to ask), old version, offline, a page in translation (mark what is out of date).
**Goes wrong when.** The tutorial stops before the working result; examples use secrets inline; search returns the changelog first; a page has no date or version.
**Measure.** Search with zero results; "helpful" ratio per page; support tickets that quote a page; time to first successful call for new developers.

### Changelog

**Job.** See what changed, whether it affects me, and what to do.
**Anatomy.** A reverse-chronological list with a date, a version if there is one, a heading in plain words, and a short description in groups (new, improved, fixed, removed). Breaking changes first, flagged, with the action needed. A subscribe route (feed or email). Links to the related doc page.
**Decisions.** Write for the person affected: what they can do now, not what the code did. Show a picture or a ten-second clip for visible changes. Mark deprecations with a removal date. Keep every entry; do not delete old ones. Use real dates in an unambiguous format.
**Evidence.** Practice, not evidence; consistent with the guidance of the Keep a Changelog project (convention).
**States.** No entries yet (say when the first release is planned), a hotfix (put it in the same place), a rollback (say so).
**Goes wrong when.** Entries read "bug fixes and improvements"; breaking changes are buried; the page is a marketing reel; entries have no date.
**Measure.** Opens of a breaking-change entry; support tickets about changes not announced.

### Legal pages made readable

**Job.** Know what I am agreeing to and what happens to my data, in terms I can follow.
**Anatomy.** A summary of the five things people most need in plain words at the top; a contents list; short sections with questions as headings or clear nouns; defined terms used once and consistently; the date it took effect and a link to previous versions; a way to contact a person about it; an accessible, printable layout.
**Decisions.** GDPR requires information to be concise, transparent, intelligible and in clear and plain language (Article 12; documented). Layer it: summary, then detail. Do not hide the legally important parts (cancellation, data sharing, fees) in long text; surface them where the decision is made. Keep versions and say what changed.
**Evidence.** Almost nobody reads terms in full: in a study of 543 students joining a fictitious service, 74% skipped the privacy policy, the terms got under a minute of reading on average, and 98% missed clauses that shared their data with the NSA and gave up a first-born child (Obar and Oeldorf-Hirsch 2020: evidence B, a student sample). So the interface must make the consequential parts visible at the point of decision.
**States.** A changed policy (notify people with a summary of what changed and the date), regional variants (pick by place, with the others reachable), an older version.
**Goes wrong when.** The text is a wall at 11 px; the summary contradicts the full text; a link in a consent banner leads to a 40-page PDF; the date is missing.
**Measure.** Time to find a named clause in a task test; contact volume about terms.

## 5. Help and edges

### Contact and support

**Job.** Get my problem solved by the quickest route, or reach a person.
**Anatomy.** Ways to reach you with expected response times (email, form, chat, phone, address); a search of help articles above the form; the form asks only what is needed to route it (topic, what happened, how to reply) with an upload for screenshots; confirmation that says what happens next and when; a status page link for outages.
**Decisions.** Put self-service first only when it works: if a form is the real route, say so. Keep contact in the same place on every page (WCAG 2.2 SC 3.2.6 Consistent Help requires help mechanisms to appear in the same relative order across pages; documented, level A). Show hours in the visitor's time zone. Give a person's name or team. Keep the person's draft if the form fails.
**Evidence.** Practice, not evidence, for response-time statements raising satisfaction; the principle that people accept delay they have been told about is widely seen in service research (C).
**States.** Outside hours, an outage (show it on the page before the form), a logged-in person (prefill and attach account context), submission failure (keep the text).
**Goes wrong when.** The form says "sent" and nothing is sent; chat is a bot that cannot hand over; no confirmation email; the phone number is hidden.
**Measure.** First response time, resolution time, deflection that did not lead to a repeat contact.

### 404 and error pages

**Job.** Recover: tell me what went wrong and get me somewhere useful.
**Anatomy.** A plain statement ("We cannot find that page") with the status; a search field; links to the likeliest destinations (home, the section above the dead URL, popular pages); an offer to report a broken link; for a server error, an apology, a retry button and a status link; a correct HTTP status (404 or 410, 500 or 503), never 200.
**Decisions.** This is a place to show character (see [originality.md §5](../originality.md)) as long as recovery stays obvious and the text is clear. Keep the header and navigation. Redirect moved pages. Log dead URLs and fix those with traffic.
**Evidence.** A 200 status on an error page misleads search engines ("soft 404", documented by Google). Page character: practice, not evidence.
**States.** Missing but previously existing (410), no permission (say so and who can grant it), offline (say what is saved), a rate limit.
**Goes wrong when.** The page has a joke and no way out; it blames the visitor; the layout is broken because the stylesheet failed; the same page is used for "forbidden".
**Measure.** Share of 404 visits that continue within the site; top dead URLs per week.

### Waitlist and coming soon

**Job.** Let interested people leave a way to be told, without being misled about what exists.
**Anatomy.** What it is in one sentence; what is real now (a prototype, a date range, a place in a queue); one field (email) and one button that says what happens ("Tell me when it opens"); what you will send and how often; a confirmation that echoes the address and says what comes next; a way to unsubscribe in every message.
**Decisions.** State the truth about the timeline. Do not invent a queue position, a count of people waiting or a launch date. Double opt-in where law or deliverability requires it. Collect nothing you will not use.
**Evidence.** Practice, not evidence. Fake scarcity ("only 200 places") is a recognised deceptive pattern ([flows.md §9](../flows.md)).
**States.** Already on the list, invalid address, form disabled (say so; never show "sent" when nothing was sent), launch day (replace the form with the product link).
**Goes wrong when.** The form is not connected; the page has no information beyond a logo; the invitation email never comes.
**Measure.** Sign-ups per source; share who open the first message; share who convert on launch.

## 6. Site-wide parts

### Footer and site-wide navigation

**Job.** Header: get me to the right section and to my account. Footer: everything else, reliably.
**Anatomy.** **Header:** logo to home, five to seven primary sections in the visitor's words, search, account, one primary action; current section marked; a menu button on narrow screens that opens a full list. **Footer:** the same links people look for in the same place (contact, help, legal, social, language), the organisation's name and address, and a short list of the main sections.
**Decisions.** Labels are the navigation (information scent): use the visitor's words. Keep the primary action visible on phones. Mega menus only when there are many categories and then with grouped, visible links and a delay before closing; hover-only menus fail on touch. Do not stuff the footer with every page. Sticky headers must be thin and must not hide the focus (WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum), AA).
**Evidence.** Navigation labels and consistent placement matter more than the shape of the menu (NN/g menu-design guidance: practice, C). Hiding navigation cuts its use: across 179 people and six sites, hidden navigation was used in 27% of cases on desktop against 48% for visible links, with longer task times and higher rated difficulty (NN/g 2016: evidence B, one study). See [navigation.md](../navigation.md) and [components/navigation.md](../components/navigation.md).
**States.** A logged-in header, a campaign page with minimal chrome (keep a link home), a right-to-left language, a section with sub-navigation.
**Goes wrong when.** Navigation changes from page to page; a label is the company's invention; the footer is the only route to pricing; a dropdown closes when the pointer moves diagonally.
**Measure.** First-click correctness in a tree test; navigation use per visit; search use as a sign of failed navigation.

### Cookie and consent banners

**Job.** Ask, once and fairly, for permission that the law requires, and record the answer.
**Anatomy.** Not needed at all if the site sets only strictly necessary storage (the best banner is none). Otherwise, on the first layer: what the choice is about in one sentence, **Accept** and **Reject** as buttons of equal size, weight and prominence, and a link to more choices; a second layer with purposes, off by default, switchable one by one; a persistent way to change the choice later.
**Decisions.** What the rules require, as far as verified this session:
- **UK:** the ICO's position (warning letters to 53 of the UK's 100 most visited sites in November 2023, after a joint ICO and CMA paper on harmful design that August; reported from the ICO's announcements and law-firm summaries) is that a banner must make rejecting non-essential cookies as easy as accepting, with an equally prominent "reject all" on the first layer; emphasis by size or colour on "accept" is treated as non-compliant. The ICO has said it will act against banners that lack it.
- **EU:** consent must be a clear affirmative act, so pre-ticked boxes do not count (CJEU, Planet49, C-673/17, 2019). The EDPB's cookie-banner taskforce reported in January 2023 that a vast majority of authorities treat a layer with a consent button and no reject option as an infringement; national guidance still differs in detail (reported). Treat a first-layer reject as the safe standard everywhere.
- **Both:** no storage or tracking before consent unless strictly necessary; no wording that shames refusal; a withdrawal route as easy as giving consent. In the UK, the Data (Use and Access) Act 2025 has since 5 February 2026 exempted some low-risk storage from consent, including statistics an operator collects about the use of its own service; advertising cookies still need consent (reported from law-firm summaries: check the ICO's current guidance for the conditions).
Place the banner so it does not cover content on phones: a bottom sheet of limited height, not a full-screen wall. Do not block the page with a modal that has no reject.
**Evidence.** Regulatory positions, not usability evidence; fines for asymmetric choices (for example the French CNIL fined Google 150 million euros and Facebook 60 million euros, announced January 2022, because refusing cookies was not as easy as accepting them). Design: practice. See [flows.md §9](../flows.md) for the patterns that are refused.
**States.** Returning person with a stored choice (never ask again within the period), a person using Global Privacy Control or a similar signal (treat it as a refusal where law says so: check), no JavaScript (no tracking runs).
**Goes wrong when.** Reject is a grey link and accept a red button; "legitimate interest" toggles are pre-on; the banner returns every visit; the choice is ignored by the scripts.
**Measure.** Share accepting and rejecting (a large gap suggests a design nudge); no tracking requests before consent in a network audit.

### Social preview and metadata

**Job.** Make a shared link recognisable, accurate and clickable wherever it appears.
**Anatomy.** In `<head>`: a `<title>` (about 50 to 60 characters, unique, the page's own name first); a `meta description` (about 150 characters, a summary, not a keyword list); `link rel="canonical"`; Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`) and `twitter:card` set to `summary_large_image`; an image at 1200 by 630 px (convention; platforms crop differently, so keep the subject centred and any text large, short and inside the middle); favicons (SVG and a 180 px touch icon); `lang`; structured data where it describes something real.
**Decisions.** Give each page its own image and text; a site-wide default is a fallback. Set `og:image:alt`. Put no essential words only in the image. Test with each platform's preview tool; platforms cache, so changing an image needs a cache refresh or a new filename.
**Evidence.** Support for these tags varies by service; the Open Graph protocol is public documentation, and sizes are conventions (convention). Search engines often rewrite titles and descriptions; write them as accurate summaries, not as a lever.
**States.** A private page (set `noindex` and no preview data), a page behind login (show a neutral card), a language variant (`hreflang`).
**Goes wrong when.** Every page shares one image; the description is empty so the platform picks the cookie notice; text in the image is cropped; the title is the site name only.
**Measure.** Click-through from shares; preview checks in CI for new pages.

## 7. Checks

- [ ] The page's job is written as one sentence about the visitor, and the anatomy follows their questions
- [ ] The first screen says what this is and who it is for in seven words or fewer, with one primary action
- [ ] Proof is real and checkable: named, dated, linked; nothing invented
- [ ] Prices, fees, limits and billing period are on the page; no mandatory charge appears late
- [ ] Sign-up asks only for what the first experience needs and offers guest or value-first routes where possible
- [ ] Reading pages have a measure of 45 to 75 characters, a contents list for long articles, and dates
- [ ] Code samples are complete, copyable and tested; docs show version and last-updated date
- [ ] Legal and policy pages have a plain summary, a date and a way to reach a person
- [ ] 404 and error pages keep navigation, offer search and return a correct status code
- [ ] Forms never say "sent" when nothing was sent
- [ ] Reject is as prominent as accept on the first layer of any consent banner, and nothing tracks before consent
- [ ] Every page has its own title, description, canonical URL and a tested social image
- [ ] Nothing moves for more than five seconds without a pause control
- [ ] The page fails the swap test: a competitor's name would not fit ([originality.md §3](../originality.md))
