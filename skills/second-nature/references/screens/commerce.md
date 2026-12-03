# Commerce screens

*What each screen of an online shop is for, what goes on it in what order, the choices that decide whether it works, and how it usually fails.*

An anatomy is a starting structure, not a template. Shops have more research behind them than any other kind of screen, so this file gives the figures with their year and their source, and grades them. The form fields are in [forms.md](../components/forms.md), the flow rules (guest checkout, total cost early) in [flows.md](../flows.md), honest-pattern rules in [flows.md §9](../flows.md). Public pages are in [marketing.md](marketing.md), app screens in [product.md](product.md). Not covered: merchandising strategy, tax and shipping rules by country, and payment-provider integration code.

## Contents

1. How to read an entry, and the figures used
2. Browsing: homepage and category navigation, product listing, product detail, search
3. Buying: cart, checkout, address and payment forms, express payment
4. After the purchase: confirmation, returns and cancellations, account and order history, wishlist
5. Honesty and trust: reviews, promotions and urgency, subscriptions
6. Mobile commerce and trust signals
7. Checks

## 1. How to read an entry, and the figures used

Each entry has: **Job**, **Anatomy**, **Decisions**, **Evidence**, **States**, **Goes wrong when**, **Measure**. Evidence is graded **A** measured and replicated, **B** measured but narrow or industry-run, **C** a maxim from practice.

Most of what follows rests on the Baymard Institute, a commercial research firm that runs moderated usability tests and benchmarks of leading shops. Its method is qualitative testing with small samples per topic, then scoring many sites against the findings. That is evidence **B**: more rigorous than opinion, but proprietary, paywalled in detail, and funded by selling the research. NN/g's e-commerce work is similar in kind. Figures below were read from Baymard's free articles in December 2026; Baymard retests and revises, and some of its own pages show different numbers for the same topic, noted where seen.

| Figure | Year and source | What it is |
| --- | --- | --- |
| 70.22% average cart abandonment | Baymard, average of 50 studies from 2006 to 2025 | Documented rates range from 55% to 84%; "abandonment" includes browsing |
| 40% extra costs too high | Baymard survey of US shoppers, undated on the page | Leading stated reason; 42% of respondents said "just browsing" and are excluded |
| 20% delivery too slow; 19% did not trust the site with card details; 18% site wanted an account; 17% checkout too long or complicated; 17% errors or crashes; 13% returns policy; 12% could not see total cost up front; 10% card declined; 9% not enough payment methods | Same survey | Stated reasons, so self-reported: people rationalise (B) |
| 23.48 form elements on average (14.88 counting only fields); 12 to 14 elements (7 to 8 fields) achievable | Baymard, average of benchmarked US checkouts, page updated October 2026 | Count of what is shown by default |
| 59% of desktop checkouts rate mediocre or worse, 2% good; mobile 59% and 1%; apps 60% and one app | Baymard checkout benchmark 2026 | The benchmark is being retested, with new results expected in Q2 2027 |
| 68% reluctant to give a phone number | Baymard survey, 2026 | Explain why you ask |
| 32% of test participants missed a required field when only optional ones were marked | Baymard, in forms.md (2018) | Mark both |

## 2. Browsing

### Homepage and category navigation

**Job.** Find the part of the range that holds what I want, fast.
**Anatomy.**
1. Header: logo, search (a visible field on desktop), account, cart, and the main category navigation.
2. The first screen: what the shop sells and the current real offer, as a few large, clearly labelled entry points to departments or products; not a rotating banner.
3. Category entries by the shopper's own words, with photographs of the products.
4. Real reasons to buy here: delivery, returns, price promise, each linking to its policy.
5. Footer: help, delivery and returns, contact, legal, payment methods.
**Decisions.** One level of category links must be clickable pages, not only menu headings (Baymard: a category page itself is a destination). Mega menus show subcategories at once and tolerate diagonal mouse movement. Use the shopper's terms, not the stockroom's. On phones, a full-screen menu with drill-down and a visible Back, and the categories listed on the page as well as in the menu. Keep the homepage short: it is often skipped by people arriving on a product page from search.
**Evidence.** Baymard's 2026 benchmark rates 61% of desktop and 65% of mobile sites mediocre or worse for homepage and category navigation, and finds 31% of sites with main navigation headings that cannot be clicked (B; article updated October 2026; Baymard's pages for other years give slightly different figures). Auto-rotating carousels hide content: a UK visitor missed a £100 offer that was visible only 20% of the time on a five-second rotation (NN/g 2013: one participant, so an illustration, C).
**States.** A new visitor (clear categories), a returning one (recently viewed, order status), a sale, a region without delivery (say at the top), out-of-stock departments.
**Goes wrong when.** Every promotion fights for the hero; the menu hides on hover only; categories are named for the company's hierarchy; the homepage has more than one primary message.
**Measure.** First-click correctness on category tasks (tree test); search share of sessions (high may signal failed navigation); exits from category pages.

### Product listing page

**Job.** Narrow a range to a few items and compare them.
**Anatomy.**
1. Title, result count, and applied filters as removable chips.
2. Filters (price, rating, brand, plus those that matter for the category such as size and colour), with counts, multiple selection within a type, and clear all.
3. Sort (relevance, price, rating, best selling, newest) as a menu.
4. The grid or list: image, name, price (and unit price where sizes differ), rating, availability, and a variant hint.
5. A way to see more: pagination or "Load more", with the count shown, and the position kept when the person returns from a product.
**Decisions.** Filters need to match how people choose, including product attributes, not only the five basics. On phones, filters live in a full-screen panel with a live result count and an Apply button. Show one list item per product with its colour variants combined. Give three or more thumbnails per product on hover or swipe (Baymard 2025: 80% of sites do not). Show unit price where quantities differ (67% do not). Show applied filters in an overview (20% do not). Pagination, Load more and infinite scroll: Baymard favours Load more (see [components/navigation.md](../components/navigation.md)); infinite scroll breaks the footer and the return position.
**Evidence.** Baymard 2025 product list benchmark: 58% of desktop and 78% of mobile sites mediocre or worse; 51% lack all five essential filter types; 14% do not allow multiple values in one filter type; 69% of mobile and 68% of desktop sites lack all four essential sort types (price, rating, best selling, newest) (B; article updated September 2025).
**States.** Zero results (offer to remove a filter, show the nearest), one result, thousands, a filter that yields none (disable options with zero count rather than allowing dead ends), a slow response (keep the old list dimmed).
**Goes wrong when.** Filters reset on Back; sort has no price option; the whole card is a tiny photo and a name; applied filters are invisible; scroll position is lost.
**Measure.** Filter use and the share ending in a product view; zero-result rate; time to add to cart from the list; return-from-product position kept.

### Product detail page

**Job.** Decide whether this is the right one and what I will pay for it.
**Anatomy.**
1. Title and rating, with a link to the reviews.
2. **Gallery:** several images including the item in use, at a scale and with zoom, plus any video; the gallery stays beside the buy box on wide screens.
3. **Price and total cost:** the price, any discount with its real previous price, tax and delivery cost or the threshold for free delivery, stated beside the price, not discovered in the cart.
4. **Variant selection:** size, colour and so on as visible buttons or swatches, the selected one shown, unavailable ones marked, and a size guide.
5. **Availability and delivery:** in stock or when, and a delivery date (a date, not "3 to 5 days") for the person's location; click-and-collect where it exists.
6. One primary button ("Add to basket") and, near it, a wish list.
7. Description, specification as a table, and what is in the box; images and text agree.
8. Reviews with summary, distribution, sorting and filtering, and the real policy for returns.
9. A small number of related items (alternatives and accessories), after the information the person needs.
**Decisions.** Place price, variants, availability and the button together; do not make people scroll to find the cost of delivery. Show out-of-stock honestly and offer a back-in-stock notice that asks only for an email. Choose delivery wording as a date. Cross-sells: few, relevant and below the fold of the decision, never between the person and the button.
**Evidence.** Baymard's product page benchmark rates 52% of desktop sites, 62% of mobile sites and 64% of apps mediocre or worse (Baymard, article updated March 2026: B; the spread of figures on its other pages is mostly this split by platform). In the same benchmark 67% of sites give no estimate of the total order cost near the buy button, and 44% do not show or link the returns policy from the main product content. Fulfilment speed is a leading reason people abandon: 20% (Baymard survey, section 1). Checkout-level date wording: 48% of sites still show delivery speed and not a date (Baymard 2026: B).
**States.** Out of stock, pre-order, a variant not available in the person's size, a price changing by variant, a discontinued product (keep the page, explain, link to the successor), a region where it does not ship.
**Goes wrong when.** Delivery cost appears only at checkout; images are all the same angle; variants are in a dropdown with unavailable sizes hidden until chosen; reviews are far below with no summary.
**Measure.** Add-to-cart rate; share viewing reviews or gallery before buying; returns by reason (poor information shows up as "not as described").

### Search and autocomplete

**Job.** Get from a word to the product.
**Anatomy.** A visible field; suggestions as typed, mixing queries, categories and products with images; the results page with count, spelling correction, filters and sort; recent searches.
**Decisions.** Tolerate typos, plurals and synonyms (the shopper's words, brand codes). Suggestions: at most ten on desktop and four to eight on phones, and arrowing to one copies it into the field (Baymard 2022, in [forms.md](../components/forms.md)). Scoped search ("in this category") only if it is obvious. Zero results never ends at a blank page.
**Evidence.** Baymard's search findings (2022): B; searchers convert better than browsers in many shops' data (reported by vendors; C).
**States.** No results, one result (go straight to it only if the match is exact), an out-of-stock product (show it, marked), a very short query.
**Goes wrong when.** The search is an icon only on desktop; "no results" for a plural; no filters on results.
**Measure.** Zero-result rate; refinement rate; position of the clicked result; conversion by searchers.

## 3. Buying

### Cart and mini-cart

**Job.** Check what I am about to buy and what it costs in total, and edit it.
**Anatomy.** Items with image, name, variant, price and quantity; edit and remove in place; a running total with delivery and tax estimates; the threshold for free delivery; a clear checkout button; save for later; a promo code field that is not given a loud prominence; the delivery and returns policy in a line. A **mini-cart** (a drawer or popover after adding) confirms what was added, shows the total, and offers View cart and Checkout.
**Decisions.** Show the total cost here, with a delivery estimate if possible. Quantity controls: buttons plus an editable field (Baymard 2026: 95% of sites do not follow this guideline). Allow gift designation (68% do not, Baymard 2026). A visible code field invites people to leave and search for codes; place it as a collapsed link (practice, not evidence). Keep items for returning people. The mini-cart must not trap focus without a Close.
**Evidence.** 12% of surveyed shoppers abandoned because they could not see or calculate the total up front, 40% because extra costs were too high (Baymard, section 1: B). Baymard's cart quantity and gift figures are 2026 benchmark counts of sites.
**States.** Empty (suggest recent or saved), price or stock changed since adding (say what changed), item no longer available, cart synced across devices, over a limit.
**Goes wrong when.** The cart empties on login; total jumps at checkout; stock errors appear at payment; quantity can only be set by a dropdown of ten.
**Measure.** Cart-to-checkout rate; cart edits; total shown here compared with the total charged (must match).

### Checkout

**Job.** Pay for the order with the fewest decisions and no surprises.
**Anatomy.**
1. Entry: continue as guest first, with sign-in and express payment options above; account creation offered after the order (Baymard 2026: 56% of sites do not save it for the confirmation).
2. Contact (email), then delivery address.
3. Delivery options with prices and dates.
4. Payment.
5. Review with the full total, editable in place, and a button naming the action ("Pay £42.10").
6. A persistent order summary on the side (wide) or a collapsible one at the top (phones).
**Decisions.** One column. Guest by default. Autofill and autocomplete attributes on every field. Ask for a phone number only with a stated reason (68% are reluctant). Collapse completed steps into summaries on one page (72% of sites do not, Baymard 2026). Show every fulfilment option in one place (53% do not). Say the cutoff for next-day delivery as a countdown only if it is a true cutoff (83% do not show one, Baymard 2026: that is a real-time fact, not an invented timer). Never add items, insurance or donations by default. The total at the final step must equal the earlier total.
**Evidence.** 17% abandoned recently because checkout was too long or complex (Baymard 2026, 1,000+ shoppers); 18% because an account was required; 23.48 elements shown on average against 12 to 14 needed (Baymard, section 1: B). The effect of removing a field on revenue is real but depends on the field being unjustified or confusing, not on count alone ([flows.md §5](../flows.md)). The claim "one page beats multiple pages" is not supported: what matters is clarity and few elements (Baymard, practice-level B).
**States.** Returning customer with saved details, an address that fails validation (suggest corrections, never block valid unusual addresses), a delivery option that disappears after an address change (say why), session expiry (keep the basket and the entries), a payment declined (say what to do, keep everything), stock lost during checkout.
**Goes wrong when.** An account is forced; delivery cost appears at the last step; a field is validated before the person has finished typing; "Back" empties the form; the button says "Continue" three times.
**Measure.** Drop-off per step; completion time; error rate per field; payment decline recovery; share using autofill.

### Address and payment forms

**Job.** Capture where it goes and how it is paid for, without friction.
**Anatomy.** **Address:** country first (it changes the rest), then the fields in that country's order; one line for name; address lookup as an option; a single "Address line 2" shown as a link or optional field; postal code with the right format; a phone number with a reason. **Payment:** wallet buttons above, then cards: number (with spaces allowed, card brand shown), expiry as MM/YY, security code with a hint, name; other methods by region with their own labels; saved methods shown masked.
**Decisions.** Full field rules, autocomplete tokens, masks and validation are in [components/forms.md](../components/forms.md). Accept formats as typed and strip them yourself. Billing same as delivery by default, checked. Do not ask for the name twice. Put trust signals near the card field: the provider, security statement, and accepted cards, as plain facts (see section 6). Do not use type="number" for card numbers.
**Evidence.** 19% of surveyed shoppers abandoned for not trusting the site with card details, 10% for a declined card, 9% for too few payment methods (Baymard, section 1: B). Baymard finds that people skip multi-column and ambiguous fields ([forms.md](../components/forms.md), Baymard 2023).
**States.** International addresses, PO boxes, addresses without a postcode, a 3-D Secure step (keep the person oriented and return them to the review), an expired card in a saved wallet.
**Goes wrong when.** A US-shaped address form for every country; a state field with a required dropdown outside the US; card numbers split across four boxes; error "invalid" with no fix.
**Measure.** Error rate by field; decline rate; address corrections; support contacts about delivery address.

### Express payment buttons

**Job.** Let someone who has a wallet pay in one step.
**Anatomy.** The official button from the platform, placed on the product page (single item), the cart and the top of checkout, above the manual form, with an "or" divider; the wallet's payment sheet then collects address and payment; the result goes to a review or straight to confirmation, per the platform.
**Decisions.**
- **Google Pay** (Google brand guidelines, read December 2026): use the official button through the API; do not alter font, colour, radius or padding; keep at least 8 dp of clear space; the button is no smaller than the buttons beside it and has equal prominence; use dark on light and light on dark; keep one style across the site; do not translate the name; use it only to start the Google Pay flow; collect other required information before showing it; allow guest checkout and offer account creation after the order. On a product page, it pays for that one item only.
- **Apple Pay** (from memory; the Apple page could not be read this session): use the system-provided button or the `apple-pay-button` element, a label matching the action, and do not redraw the logo; do not offer a button that cannot complete the purchase (for example before a required size is chosen). Check the current Apple Pay HIG and web guidelines.
- **Both:** the payment sheet must show the correct total including delivery and tax.
**Evidence.** The platforms' rules are documentation. That wallets raise conversion is claimed by vendors and some merchants; independent evidence: practice, not evidence beyond the reduced typing.
**States.** Wallet unavailable on this device (do not show the button), a variant not chosen (disable or prompt), a shipping address the shop does not serve (say so in the sheet), cancelled sheet (return to where the person was).
**Goes wrong when.** The button is a custom imitation; it sits below a long form; the sheet total differs from the cart; a pre-selection is required but not signalled.
**Measure.** Share paying by wallet; wallet-sheet cancellation rate; mismatch of totals (must be zero).

## 4. After the purchase

### Order confirmation and post-purchase

**Job.** Know that it worked, what happens next, and have the proof.
**Anatomy.** A clear statement that the order is placed, the order number, what was bought, the total paid, the delivery address and date, a link to track it, the confirmation email sent (and to which address), the way to change or cancel while possible, and only then: create an account in one click with the details already given.
**Decisions.** Save account creation for this page (Baymard 2026). One sensible next action, not a surprise upsell that changes the total. Send the email at once, with the same content. Updates: dispatch, delivery, and a plain delay notice when the date moves.
**Evidence.** The last step is remembered (peak-end, [flows.md §5](../flows.md): C). Baymard recommends offering account creation after, with prefilled details (B).
**States.** Payment pending, order split into several parcels, a pre-order, an item that cannot be fulfilled (tell now), a failed email.
**Goes wrong when.** The page vanishes on refresh; the confirmation lacks a date; a "complete your order" upsell charges extra; the email arrives hours later.
**Measure.** Confirmation email time; account creation after purchase; "where is my order" contacts.

### Returns and cancellations

**Job.** Undo the purchase easily and know what I will get back.
**Anatomy.** Reached from the order; select items and a reason (optional free text); choose a method (drop-off, collection, post) with locations; show the refund amount, how and when it will arrive, and any fee before confirming; a label or QR code; status tracking; a confirmation.
**Decisions.** Publish the policy on the product page and in the cart: 13% of surveyed shoppers abandoned over an unsatisfactory returns policy (Baymard, section 1: B). Free returns are a business decision; if there is a cost, state it early. Allow cancelling an order before dispatch from the order page. In the EU, contracts concluded online must offer an online withdrawal function, prominent and available throughout the withdrawal period, from 19 June 2026 (Directive (EU) 2023/2673, adding Article 11a to the Consumer Rights Directive; reported from law-firm summaries; national implementation varies; verify for each market).
**Evidence.** Policy visibility: Baymard (B). Return rates by reason: practice.
**States.** Outside the window (say so and offer what is possible), faulty goods (a different route and statutory rights), partial return, refund to the original payment, gift returns.
**Goes wrong when.** Returns need a phone call; the refund time is vague; the form asks "why" with no exit.
**Measure.** Returns started and completed; refund time; contacts about returns.

### Account and order history

**Job.** Find an order, track it, reorder, and manage my details.
**Anatomy.** Orders list (date, items as images, total, status) searchable and filterable; an order page with items, address, payment, tracking, invoice and actions (return, reorder, buy again); addresses and payment methods; communication preferences; sign-in and security.
**Decisions.** Let guests find their order with an order number and email, with no account. Reorder in one action. Keep invoices downloadable. Show status in words. Deleting an account explains what is kept for law.
**Evidence.** Practice, not evidence. Sign-in guidance: [product.md](product.md).
**States.** No orders, an order from a guest purchase linked after sign-up, cancelled, partially shipped.
**Goes wrong when.** Order lookup needs sign-in; statuses are internal codes; an invoice cannot be downloaded.
**Measure.** Order-status contacts; reorder rate; time to find an old order.

### Wishlist

**Job.** Keep things I may want later, and be told if something I want changes.
**Anatomy.** A heart or "Save" on the list and the product page (with a text label on the page); a list page with images, price, availability and Add to basket; optional sharing; optional price-drop or back-in-stock notice by consent.
**Decisions.** Make saving work without an account, and carry it into one when created. Show changed prices honestly with the date. Say whether saved items are held or not. Do not reserve stock.
**Evidence.** Practice, not evidence.
**States.** An item sold out, discontinued, a very long list, shared lists.
**Goes wrong when.** Saving demands sign-in; the list loses items on login; notices nag.
**Measure.** Saves to purchases from saved items.

## 5. Honesty and trust

### Reviews and ratings display

**Job.** Show what other buyers found, truthfully, so I can judge.
**Anatomy.** Average and count; a distribution bar chart (how many of each rating); the text reviews with date, a verified-purchase mark only if checked, a helpfulness vote, the reviewer's relevant attributes (size, use); sort and filter, including the lowest ratings; the seller's reply; a way to write one.
**Decisions.** Show negative reviews; do not edit or suppress. Say how reviews are collected and moderated. Do not gate reviews by sentiment. Separate product and delivery reviews. Label incentivised reviews. The FTC's rule on consumer reviews and testimonials (16 CFR Part 465, announced 14 August 2024, in force 21 October 2024) bans fake or AI-generated reviews, paying for reviews of a set sentiment, undisclosed insider reviews, posing a company-run site as an independent review source, and suppressing negative reviews through groundless legal threats; it also covers buying fake social media followers or views. In the UK, fake reviews are a banned practice under the DMCC Act 2024, enforced by the CMA from 6 April 2025 with fines of up to 10% of global turnover (reported).
**Evidence.** Shoppers use the lowest reviews and the distribution, not only the average (Baymard, practice-level B). A few mid-ranking reviews are more trusted than a perfect score (a widely repeated finding, mixed, C).
**States.** No reviews (say so, do not invent), a flood in a short time (investigate), an imported review from another site (label it), translated reviews.
**Goes wrong when.** Only five-star reviews are visible; the count and the average disagree; a verified mark appears on everything; the seller replies to bury criticism.
**Measure.** Share of buyers reading reviews; review rate; moderation reversals.

### Promotions and urgency done honestly

**Job.** Tell me about a real offer and its terms.
**Anatomy.** The offer, the real previous price and how long it applied, the end date, the terms (what is excluded, minimum spend), and the code only when needed. Stock or time messages only when generated from real data.
**Decisions.** What regulators say, as far as verified: the FTC's Rule on Unfair or Deceptive Fees (16 CFR Part 464) took effect on 12 May 2025 and requires the total price, including mandatory fees, upfront and bans vague fee names, but only for live-event tickets and short-term lodging (FTC, reported through law-firm summaries); the UK's DMCC Act treats drip pricing as a banned practice from 6 April 2025, and in November 2025 the CMA opened investigations into eight businesses over online pricing practices, including pressure selling through misleading urgency messages (reported). Countdown timers that reset, "only 3 left" when it is not true, and "12 people are viewing" with no basis are invented urgency ([flows.md §9](../flows.md)); do not build them. A real cutoff time (an order-by time for next-day delivery) is a fact and may be shown.
**Evidence.** Regulatory positions, not usability research. A sale price against an inflated "was" price is a pricing-claims issue under most regimes; check the rules where you sell.
**States.** Offer ended while in the basket (say so before payment), code invalid (say why), price changed.
**Goes wrong when.** Mandatory fees are added at the end; a timer restarts on reload; "was" prices never applied.
**Measure.** Complaints and chargebacks about price; mismatch between advertised and charged price (must be zero).

### Subscriptions

**Job.** Get what I need regularly and stay in control of it.
**Anatomy.** On the product page: one-off against subscription, with the price and interval stated; at checkout: the schedule, the next date and amount, and how to change or cancel; after: a management page with skip, delay, change quantity, change address, pause and cancel; reminders before each renewal.
**Decisions.** Do not default to the subscription. State the first and later prices. Cancel by the same channel as sign-up and in the account without a call. See [product.md](product.md) (billing) and [flows.md §7](../flows.md).
**Evidence.** Regulation is moving toward this: the EU withdrawal function (from 19 June 2026, reported) and UK subscription rules postponed more than once and now expected in 2027 (reported: check the date). The US FTC click-to-cancel rule was vacated by the Eighth Circuit on 8 July 2025; the FTC reopened the rulemaking in 2026, and ROSCA and state automatic-renewal laws remain (reported).
**States.** A failed payment, an out-of-stock replenishment, a price change (notify in advance), a paused plan.
**Goes wrong when.** Pre-ticked "subscribe and save"; cancelling takes a call; a free trial converts with no reminder.
**Measure.** Skips against cancels; cancellation completion without contact; complaints.

## 6. Mobile commerce and trust signals

### Mobile commerce specifics

**Job.** Buy with one hand and few taps.
**Anatomy.** A product page with the gallery as a swipeable strip, price and variants above the fold, and a sticky add-to-basket bar at the bottom once the main button scrolls away; filter and sort as full-screen panels; a cart reached from a header icon with a badge; checkout one column with wallet buttons first, input types and autocomplete correct (`inputmode`, `autocomplete`), and the payment sheet of the platform.
**Decisions.** A sticky bar saves scrolling back, but it must not cover content, must not hide the focused field behind the keyboard, and must leave room for a cookie banner (WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum), AA: documented). Tap targets at least 44 pt on iOS and 48 dp on Android ([layout.md](../layout.md)). Use wallet autofill and platform address autofill. Keep the cart persistent across devices. Do not open a full-screen app-install banner.
**Evidence.** Mobile checkouts fare no better than desktop in Baymard's benchmark (2026: 59% mediocre or worse, 1% good), so the common mobile errors are about implementation (B). The effect of a sticky add-to-cart bar on conversion: practice, not evidence (vendor case studies only).
**States.** Slow network (images load progressively, the price and button first), an interrupted payment redirect (return to the order), landscape, large text.
**Goes wrong when.** The sticky bar hides the size choice; the keyboard covers the Pay button; the page zooms on focus because text is under 16 px ([platforms/web.md](../platforms/web.md)).
**Measure.** Mobile against desktop conversion by step; share using wallets; tap-error rate on size and colour.

### Trust signals and what the evidence says

**Job.** Show that a real, reliable business stands behind the page, at the moments of doubt.
**Anatomy.** Contact details and a real address; policies for delivery and returns linked from the product and cart; the payment methods accepted; reviews with sources; security stated near the card fields as a plain fact; a company name and registration where required; accessible help.
**Decisions.** Put the signal where the doubt arises: delivery and returns near the price, security near the card. Use genuine third-party marks only if the shop is in that scheme and the mark links to proof. Skip invented badges ("100% secure", a padlock graphic with no meaning). Plain language beats seals.
**Evidence.** 19% did not trust the site with card information (Baymard, section 1: B). Credibility research found that the look of a site strongly shaped judgements, and that names, contact details and evidence of real operation mattered (Fogg et al., 2002 and 2003, large online surveys: B, dated). Trust seals' effect on conversion: contested and mixed (C).
**States.** A new shop with no reviews (explain it honestly, offer clear returns), a flagged payment (explain), outage.
**Goes wrong when.** Badges are decorative; policies are hidden; the shop has no address.
**Measure.** Cart-to-payment drop-off; support questions about legitimacy; payment-step exit.

## 7. Checks

- [ ] The total cost (price, delivery, tax) is visible by the cart, and the charged total matches it
- [ ] Guest checkout is the default; account creation is offered after the order
- [ ] Checkout is one column with about 7 to 8 fields (12 to 14 elements) and every question has a reason
- [ ] Delivery shows a date for the person's location, with prices, before payment
- [ ] Filters match how people choose; applied filters are removable and visible; sort includes price and rating
- [ ] The listing keeps filters and scroll position on Back
- [ ] Product pages put price, variants, availability, delivery and the button together, with several images
- [ ] Search tolerates typos, shows suggestions within the limits, and zero results is designed
- [ ] Express payment buttons are the platform's own, with equal prominence, and the sheet total is correct
- [ ] The returns policy is visible before purchase and returns start from the order
- [ ] Reviews show the distribution and the lowest ratings; none are invented, gated or incentivised without a label
- [ ] No countdown, stock level or viewer count that is not real; mandatory fees are never added late
- [ ] Subscriptions are never the default, state later prices, and cancel in the account
- [ ] The sticky mobile bar does not obscure focus, content or the cookie banner
