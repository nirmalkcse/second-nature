# Privacy and usable security

*How to design interfaces that collect little, ask at the right moment, make refusing as easy as agreeing, let people see and delete what is held, meet the privacy laws that change design, and keep accounts safe without making them unusable.*

The principles behind this file (contextual integrity, the privacy paradox, habituation) are graded in [../principles/relating.md](../principles/relating.md) and [../principles/attending-remembering.md](../principles/attending-remembering.md). Cookie banners have a full anatomy in [../screens/marketing.md](../screens/marketing.md); sign-in and password basics are in [../flows.md](../flows.md) section 7 and [../screens/product.md](../screens/product.md); permission and consent copy in [../writing.md](../writing.md) section 7; accessible authentication in [../accessibility.md](../accessibility.md) (WCAG 2.2 SC 3.3.8); the ethics of consent in [ethics.md](ethics.md) section 7; children's data in [people-cultures.md](people-cultures.md) section 2. Not covered: security engineering (encryption, threat modelling, infrastructure). Statements about law are information as of December 2026, not legal advice: confirm with counsel against the current text.

## Contents

1. The two tests
2. Collect less: minimisation in the interface
3. Permissions: just in time, with a purpose
4. Consent as easy to refuse as to give
5. Seeing, downloading and deleting: dashboards and retention
6. Laws that change the design
7. Usable security: what the research says
8. Authentication: passkeys, passwords, MFA, recovery
9. Safe defaults and sensitive changes
10. Sources
11. Checks

## 1. The two tests

- **Contextual integrity** (Nissenbaum 2004, [entry](../principles/relating.md#contextual-integrity)): a flow of information is a privacy problem when it breaks the norms of the context it came from. Ask of every new use of data: would the person who gave it, in that context, expect it to go here? A pharmacy order informing a delivery route is expected; the same order informing an advertising profile is not.
- **Privacy by design** (Cavoukian 2009, seven foundational principles): proactive not reactive; privacy as the default setting; privacy embedded into design; full functionality, positive-sum not zero-sum; end-to-end security across the life cycle; visibility and transparency; respect for the person. It became law in the EU and UK as data protection by design and by default (GDPR Article 25).

Apply both before designing a screen: the first decides whether the data flow should exist, the second how the screen should behave if it does.

## 2. Collect less: minimisation in the interface

Personal data must be adequate, relevant and limited to what is necessary for the purpose (GDPR Article 5(1)(c)). In practice every field must answer four questions.

| Question | If the answer is no | Example |
| --- | --- | --- |
| Is it needed for the task the person is doing now? | Remove it or ask later, when it is | Date of birth at sign-up for a note-taking app |
| Can it be derived, or asked less precisely? | Ask the coarser version | Age band or "Are you 18 or over?" instead of a full birth date; city instead of street |
| Can it stay on the device? | Process locally; send results, not raw data | On-device face grouping in a photo app |
| Will it be deleted when the purpose ends? | Set the retention before collecting (section 5) | Delivery address kept for the order and returns window, then optional |

- **Mark optional fields as optional, and question why they exist.** An optional field that feeds marketing is still collection.
- **Never collect "in case".** Data held is data that can leak, be subpoenaed or be misused later ([ethics.md](ethics.md) section 2).
- **Free text is a risk surface:** people put health, family and financial details in it. Offer structured options where the purpose allows.
- **Analytics:** aggregate, short retention, no session replay on screens with personal data (convention), and nothing before consent where consent is required ([../screens/marketing.md](../screens/marketing.md)).

## 3. Permissions: just in time, with a purpose

| Rule | Why |
| --- | --- |
| Ask at the moment of need, triggered by the person's action (tapping "Scan", "Find near me") | The value is obvious, so the request makes sense; asking at launch gets refused or blindly accepted (convention, platform guidance) |
| Explain first in your own UI when the system prompt can be shown only once | iOS shows each system permission prompt once; Android stops showing the dialog after repeated denials. A refusal at the system prompt is hard to undo |
| Write a purpose string that names the benefit: "To scan receipts, allow camera access" | iOS requires a usage description for protected resources (Info.plist keys such as `NSCameraUsageDescription`); the system shows it in the prompt |
| Ask for the narrowest scope | Approximate location (iOS 14, Android 12), selected photos instead of the whole library, one-time permissions (Android 11) |
| Make "no" work | The feature degrades gracefully; manual entry instead of the camera; a map search instead of location |
| Do not re-ask on every launch | Ask again only when the person tries the feature again, with a route to Settings |
| Show when a sensitive sensor is active | People trust what they can see; mirror the system's camera and microphone indicators inside the product for recordings |

**Pre-permission screen, minimal:** one sentence of benefit, one sentence of what is not done ("We never upload your contacts"), a primary "Continue" that opens the system prompt and a secondary "Not now" of equal visual weight.

## 4. Consent as easy to refuse as to give

Where consent is the legal basis, it must be freely given, specific, informed and unambiguous, by a clear affirmative act (GDPR Articles 4(11) and 7); pre-ticked boxes do not count (CJEU, Planet49, 2019); withdrawing must be as easy as giving (Article 7(3)). California's regulations require symmetry in choice: a "Yes" paired only with "Ask me later" is not symmetrical, nor is "Accept All" paired with "More information"; consent obtained through dark patterns is not consent (11 CCR §7004).

| Element | Build |
| --- | --- |
| The choice | Two buttons of equal size, weight and colour on the same layer: "Accept" and "Reject" (or "Yes" and "No") |
| Granularity | One toggle per purpose, off by default; no bundling with the terms of service |
| Labels | Say what happens: "Send me product news by email", not "Stay in the loop" |
| Toggles | Avoid bare "on" and "off" next to negative phrases; "Do Not Sell" plus "Yes" is a double negative (11 CCR §7004(a)(3)) |
| Withdrawal | In the same place the choice was made, and in settings; one action |
| Signals | Honour Global Privacy Control and similar browser signals where the law treats them as an opt-out (California) |
| Memory | Store the choice; do not ask again within the period ([ethics.md](ethics.md) section 6, nagging) |

Cookie banners specifically: [../screens/marketing.md](../screens/marketing.md), "Cookie and consent banners".

## 5. Seeing, downloading and deleting: dashboards and retention

**A privacy dashboard** is one page, reachable from account settings and the footer, that answers in plain words:

- **What we hold:** categories with examples, and a "Download your data" action in a common machine-readable format (JSON or CSV), as the right to data portability expects (GDPR Article 20).
- **Why and who sees it:** purpose per category; named categories of recipients; the consent choices with their current state and a toggle each.
- **Activity:** recent sign-ins with device and approximate place, connected apps with "Remove access".
- **How long we keep it:** the retention period per category, from the schedule below.
- **Delete:** individual items, history ranges, and the whole account.

**Retention schedule (fill in before collecting):**

```markdown
| Data | Purpose | Kept for | Then | Legal basis | Owner |
| --- | --- | --- | --- | --- | --- |
| Order and address | Fulfilment, returns | Returns window + __ days | Deleted or anonymised | Contract | |
| Payment records | Tax and accounting | __ years (per local tax law) | Deleted | Legal obligation | |
| Search and browsing history | Personalisation | __ months, rolling | Deleted automatically | Consent | |
| Support conversations | Resolve the case | __ months after closing | Deleted | Legitimate interest | |
| Logs with IP addresses | Security | __ days | Deleted | Legitimate interest | |
```

**Account deletion flow:**

1. Reachable in settings in at most three steps, and by the same channel used to sign up (app or web). Both Apple's App Store and Google Play require in-app account deletion for apps that allow account creation (reported, store policies).
2. One screen that says what will be deleted, what is kept and why (for example invoices for tax), and when.
3. Re-authenticate (section 9), then one clear confirmation labelled "Delete account".
4. Offer data download before deletion, never as a gate.
5. A grace period to restore is acceptable if stated (convention: 14 to 30 days); then delete, and confirm by email.
6. No retention offers beyond one, and no guilt ([ethics.md](ethics.md) section 9).

## 6. Laws that change the design

As of December 2026.

**EU GDPR and UK GDPR** (Regulation (EU) 2016/679; the UK version as amended by the Data (Use and Access) Act 2025):

| Article | Requirement | What it changes in the interface |
| --- | --- | --- |
| 5(1)(c) | Data minimisation | Fewer fields (section 2) |
| 7(3) | Withdraw consent as easily as given | A one-step withdrawal beside the original choice |
| 8 | Information society services offered to a child: consent from a parent below 16, which member states may lower to 13 (the UK uses 13) | Age gate and parental route where consent is the basis ([people-cultures.md](people-cultures.md) section 2) |
| 12(3) | Respond to rights requests without undue delay and within one month (extendable by two months for complex requests) | Self-service tools that answer at once beat a request form |
| 13 and 14 | Tell people, at collection, who you are, why, the basis, recipients, retention and their rights | A short notice at the point of collection, the full notice one link away ([../writing.md](../writing.md) section 7) |
| 15, 16, 17, 20 | Access, correction, erasure, portability | The dashboard in section 5 |
| 21(2) and (3) | An absolute right to object to direct marketing | An unsubscribe that works in one action, in every message |
| 22 | Limits on solely automated decisions with legal or similarly significant effects | A route to a human, an explanation, a way to contest ([../ai-interfaces.md](../ai-interfaces.md)) |
| 25 | Data protection by design and by default | Privacy-protective defaults (section 9) |

UK changes: the Data (Use and Access) Act 2025 (Royal Assent 19 June 2025) adds to UK GDPR Article 25 a duty for services likely to be accessed by children to take account of "children's higher protection matters" (section 81), and exempts some low-risk storage from cookie consent ([../screens/marketing.md](../screens/marketing.md); reported from law-firm summaries).

**California CCPA as amended by the CPRA:**

- **Links:** "Do Not Sell or Share My Personal Information" and "Limit the Use of My Sensitive Personal Information" where the business sells, shares or uses sensitive data for further purposes, or one combined alternative opt-out link; in the footer and in the app's settings.
- **Opt-out preference signals** such as Global Privacy Control must be honoured as a valid opt-out.
- **Symmetry and dark patterns:** 11 CCR §7004, as in section 4.
- **Rights:** know, delete, correct, opt out, limit; requests answered within 45 days (Cal. Civ. Code §1798.130).
- **From 1 January 2027:** the Opt Me Out Act (AB 566, signed 8 October 2025) requires every web browser to offer an opt-out preference signal that a reasonable person can find and configure. Expect far more visitors to arrive opted out; design the signed-out experience for it.

Other US states have their own comprehensive privacy laws with similar opt-out rights; check each market served.

## 7. Usable security: what the research says

| Finding | Grade | Use it to |
| --- | --- | --- |
| Most participants could not use PGP 5.0 correctly to sign and encrypt email in 90 minutes (Whitten & Tygar 1999) | B: one product, small lab sample, much replicated in spirit | Treat security tasks as design tasks with their own usability testing |
| Password "misbehaviour" comes from policies that clash with work and from poor communication, not careless people (Adams & Sasse 1999) | B | Fix the policy and the interface before blaming people |
| People clicked through 70.2% of Chrome's certificate warnings and 33.0% of Firefox's in a field study of over 25 million warning impressions (Akhawe & Felt 2013) | A for the size of the data, B for the cause | Warning design changes behaviour a lot; it is not fixed by "user awareness" |
| An opinionated warning (safe choice prominent, unsafe one de-emphasised) led nearly 30% more people to stay safe; comprehension did not improve (Felt et al. 2015) | B | Make the safe action the obvious one; do not rely on explanation alone |
| Repeated warnings stop being processed in the brain; warnings whose appearance varies (polymorphic) resisted habituation (Anderson et al. 2015, fMRI, n = 25; later field and week-long studies agree) | B | Warn rarely, vary high-stakes warnings, never warn about the routine |

**Rules for a warning:** show it only when the risk is real and specific; say what could happen to this person in concrete words; make the safe action the primary button and the risky one a secondary text action; put no "do not show again" on genuinely dangerous cases; never train people to click through by warning on harmless events ([habituation](../principles/attending-remembering.md#habituation-and-alert-fatigue)).

## 8. Authentication: passkeys, passwords, MFA, recovery

**Passkeys first.** They are phishing-resistant, need nothing remembered, and sign in faster ([../effort.md](../effort.md) has the measured gains). Offer them at sign-up and after a successful password sign-in; use `autocomplete="username webauthn"` so the browser can offer them in autofill ([../components/forms.md](../components/forms.md)). Let people hold several, name them by device, and remove them from settings.

**Passwords, if offered** (NIST SP 800-63B-4, final 2025; [../flows.md](../flows.md) section 7 has the summary):

| Requirement | Value |
| --- | --- |
| Minimum length, password as the only factor | 15 characters (SHALL) |
| Minimum length, password within multi-factor | 8 characters (SHALL) |
| Maximum length permitted | At least 64 characters (SHOULD) |
| Composition rules (mixed case, symbols) | Not imposed (SHALL NOT) |
| Periodic change | Not required (SHALL NOT); forced only on evidence of compromise |
| Blocklist | New passwords checked against common and compromised values, with the reason given if rejected (SHALL) |
| Password managers and autofill | Allowed (SHALL); paste permitted (SHOULD) |
| Show password while typing | Offered (SHOULD) |
| Hints and security questions | Not used (SHALL NOT) |
| Failed attempts | Limited (SHALL); no more than 100 consecutive failures |

**Multi-factor.** At NIST's AAL2, at least one phishing-resistant option must be offered; SMS and voice codes are "restricted" authenticators and email is not allowed as an out-of-band authenticator (800-63B-4). So: offer passkeys or a security key, then an authenticator app, then SMS as a fallback with its weakness stated. Ask for the second factor when risk changes (new device, sensitive action), not on every visit from a known device.

**Recovery is the weakest link; design it first.** Offer several routes set up in advance (a second passkey on another device, recovery codes shown once with a download, a verified second email or phone). Never fall back to security questions. Delay and notify for account recovery that bypasses all factors, so the real owner has time to stop it. Say "If an account exists, we have sent a link" so the form does not reveal who has an account.

## 9. Safe defaults and sensitive changes

| Setting | Default | Why |
| --- | --- | --- |
| Profile and posts | Visible to people the person chose, not public | Exposure is hard to reverse (Article 25(2) requires data not be made accessible to an indefinite number of people by default) |
| Location | Off, or approximate; precise only per use | High re-identification risk |
| Data sharing with partners, personalised ads | Off | Opt-in is the only form that survives sections 4 and 6 |
| History and activity | Auto-delete offered at set-up (3, 18 or 36 months, or a period that fits) | Retention by default rather than forever |
| Two-step sign-in | Prompted at set-up and after the first week | People rarely go looking for it |
| Sessions | Long on the person's own device, short on shared or new ones | Convenience where it is safe |
| Read receipts, last seen, online status | Person's choice at set-up, reciprocal | These reveal routines to anyone, including an abuser |

**Sensitive changes** (email, phone, password, passkeys, payout account, recovery settings, account deletion, data export): require recent re-authentication; notify the old address or device as well as the new one, with a "This was not me" link that locks the change; show a list of signed-in devices with remote sign-out.

**Shared devices and coercive control.** Assume a phone may be seen or used by someone else: discreet notifications for sensitive services (no content on the lock screen by default), a quick way to hide or exit sensitive screens, and no silent location sharing ([ethics.md](ethics.md) section 8).

## 10. Sources

Nissenbaum, "Privacy as contextual integrity", *Washington Law Review* 79 (2004) · Cavoukian, *Privacy by Design: The 7 Foundational Principles* (2009) · Regulation (EU) 2016/679 (GDPR); CJEU C-673/17 Planet49 (2019); UK Data (Use and Access) Act 2025 · California Civil Code §1798.100 onwards and 11 CCR §7004 (operative 29 March 2023); AB 566 (2025) · NIST SP 800-63B-4 (2025) · Whitten & Tygar, USENIX Security 1999 · Adams & Sasse, *CACM* 42(12) (1999) · Akhawe & Felt, USENIX Security 2013 · Felt et al., CHI 2015 · Anderson et al., CHI 2015 · Apple Developer documentation (Info.plist privacy keys) and Android developer documentation (runtime permissions).

## 11. Checks

- [ ] Every form field has a stated purpose; fields that fail the four questions in section 2 are gone.
- [ ] Each permission is requested from a person's action, with a purpose string naming the benefit, and the feature works when refused.
- [ ] Consent choices are two equal buttons on one layer, one toggle per purpose, off by default, and withdrawal is one action in the same place.
- [ ] A network audit shows no tracking before consent, and Global Privacy Control is honoured where the law requires.
- [ ] A privacy dashboard shows data held, purposes, consents, connected apps, sign-ins, retention, download and delete.
- [ ] A filled retention schedule exists, and automatic deletion runs.
- [ ] Account deletion is reachable in three steps in the channel used to sign up, and says what is kept and why.
- [ ] Rights requests can be self-served at once; the rest are tracked against one month (GDPR) and 45 days (CCPA).
- [ ] Passkeys are offered; password rules match the NIST 800-63B-4 table; paste and password managers work.
- [ ] A phishing-resistant second factor is offered; SMS is a fallback; no security questions exist anywhere.
- [ ] Recovery has at least two routes set up in advance and the forgot-password form does not reveal whether an account exists.
- [ ] Security warnings appear only for real risks, with the safe action as the primary button.
- [ ] Sensitive changes require re-authentication and notify both the old and new contact.
- [ ] Defaults match the table in section 9: private profile, location off, sharing off, auto-delete offered.
