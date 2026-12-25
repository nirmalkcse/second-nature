# Writing in the interface

*Words as design: what each kind of interface text is for, the pattern that does the job, and the habits that keep the whole product speaking in one voice.*

[simplicity.md](simplicity.md) section 8 gives the five-line rule for words and [originality.md](originality.md) section 9 the test for brand copy. This file is the full craft: every kind of text from a button to a billing page, with a good and a bad example of each. Field validation behaviour is in [components/forms.md](components/forms.md), alerts and toasts in [components/feedback.md](components/feedback.md), reading in other languages in [internationalization.md](internationalization.md), and text for assistive technology in [accessibility.md](accessibility.md). Words inside AI products have their own file: [ai-interfaces.md](ai-interfaces.md).

**Goes further:** [media/documents](media/documents.md) (reports, case studies, CVs) · [media/advertising-email](media/advertising-email.md) (ad and email copy) · [foundations/brand-strategy](foundations/brand-strategy.md) (voice and verbal identity) · [principles/meaning](principles/meaning.md) (conversation and politeness, graded).

## Contents

1. Why words are design
2. The job of each kind of text
3. Buttons and links
4. Errors
5. Empty states, confirmations and success
6. Loading, notifications and onboarding
7. Permissions, settings, legal text and money
8. Search, no results and accessibility text
9. Voice and tone
10. Mechanics
11. Length budgets
12. Terminology and naming
13. Inclusive language
14. Humour
15. Writing for translation
16. Honest copy
17. Interface strings and generated text
18. A method
19. Thirty weak phrases
20. Sources
21. Checks

## 1. Why words are design

People read an interface the way they read a road sign: in passing, looking for the one thing they came for. Text that is long, promotional or vague costs attention and gets skipped.

- **How people read.** Morkes and Nielsen tested web copy in 1997 at SunSoft with 51 people in the measurement study (81 across three studies). Against a promotional control, concise text scored 58% higher on a usability measure, scannable text 47% higher, objective text 27% higher, and the three combined 124% higher (NN/g, "Concise, scannable, and objective"). Grade B: one lab, 1997 web pages, but the direction has been confirmed by every later eye-tracking study of reading online (NN/g). The lesson survives the age of the study: cut, structure, state facts.
- **Plain language has a standard.** ISO 24495-1:2023 sets four governing principles: readers get what they need (relevant), can find it (findable), can understand it (understandable) and can use it (usable) (the first read from ISO's listing; the other three as widely summarised, the text being paywalled). It is a test of the reader's outcome, not of word count.
- **Apple's framing.** The WWDC22 session "Writing for interfaces" (session 10037) offers PACE: **Purpose** (what should someone know at this moment), **Anticipation** (write as one side of a conversation, aware of the next step), **Context** (when and where it is read) and **Empathy** (write for everyone, whatever their region, language or way of using the device) (Apple 2022, as summarised by a third party).
- **Strategic writing.** Podmajersky (Strategic Writing for UX) treats text as a component with a purpose, a voice and a context; Metts and Welfle (Writing Is Designing) argue that the words are the design of the interaction and should be drafted with it; Yifrah (Microcopy) collects the small texts that decide whether a task completes. All three are practice (grade C), and all three agree on the method in section 18.

## 2. The job of each kind of text

Decide the job before the words. Every line either helps the person act, tells them what is true, or earns trust. If it does none, delete it.

| Text | Its job | Pattern | Good | Bad |
| --- | --- | --- | --- | --- |
| Page title or heading | Say where I am and what this is for | Noun phrase or the task, sentence case, under 65 characters for a page title (GOV.UK) | Billing and invoices | Welcome to your account settings area |
| Section heading | Let a scanner pick the section | The content's own noun | Shipping address | Section 2 |
| Button | Say what happens | Verb plus object | Save changes | Submit |
| Link | Say where it goes, alone | Front-load the specific term | Read the refund policy | Click here |
| Label | Name the field | Noun, short, always visible | Work email | Enter your email address in this field |
| Placeholder | Show a sample format | An example only; never the label | name@company.com | Email |
| Hint | State the one rule or the why | One sentence under the label | We use this only to send receipts | Please be advised that |
| Error | Say what happened and the way out | Section 4 | Enter a date like 12 3 2026 | Invalid input |
| Empty state | Teach what belongs here and offer one action | Why empty, then the action | No invoices yet. They appear after your first payment | Nothing to see here |
| Confirmation | State the consequence | Section 5 | Delete 3 photos? They cannot be recovered | Are you sure? |
| Success | Confirm what is now true | Past tense, specific | Invoice sent to ana@example.com | Success! |
| Progress | Say what is happening | Present participle, a real step | Importing 120 of 480 contacts | Please wait |
| Tooltip | Name or explain a control | Under 10 words, one sentence | Archive. Hides it from your inbox | Click this button to archive the item |

## 3. Buttons and links

- **Verb plus object, naming the outcome.** "Start subscription", "Add photo", "Send invoice". The button should make sense read alone, because screen reader users hear buttons as a list, and because a person skimming reads only buttons (simplicity.md section 8). "OK", "Submit" and "Yes" make people read the surrounding text to learn what they are agreeing to.
- **The dialog's button repeats the dialog's verb.** Title "Delete project?" then "Delete project" and "Keep project". A pair of "Yes" and "No" forces a re-read of the question.
- **Length.** Two to four words (convention). Longer labels wrap on a phone and in translation (section 15). If the verb alone is unambiguous in context, use the verb alone: "Save".
- **Primary and secondary say different things.** If both buttons start with the same verb, the choice is hard to see. Pair an action with its opposite, or with "Cancel" only when cancelling is safe.
- **Do not hide the price.** A button that commits money names the amount: "Pay 24.00 EUR" (see section 7).
- **Link text makes sense out of context.** WCAG 2.2 lets the purpose be taken from surrounding text (SC 2.4.4, level A) and asks for the purpose from the link alone at AAA (SC 2.4.9). Aim for the stricter one: screen readers list links on their own. GOV.UK front-loads the specific term and avoids "click" because not all people click; use "select" or the bare verb (GOV.UK style guide).
- **Links in a sentence** carry the object, not the sentence: "Read the [refund policy]", not "[Click here] to read the refund policy".
- **Links that open elsewhere** say so in text, visible or hidden: "Terms of service (opens in a new tab)".
- **Do not shame a refusal.** The decline button is plain: "Not now", "No thanks" (section 16).

## 4. Errors

An error message has to answer two questions in the person's own words: what happened, and what to do next. WCAG 2.2 requires the error to be identified in text (SC 3.3.1) and a suggestion given where one is known (SC 3.3.3); GOV.UK, Apple's writing guidance and Material agree on plain language and no blame (as published; Material's page was not re-read this session).

**Pattern.** `[What happened, in the person's terms.] [What to do.]` Add why only when it changes the action.

| Situation | Good | Bad |
| --- | --- | --- |
| Empty required field | Enter your email address | Field is required |
| Wrong format | Enter a date like 12 3 2026 | Invalid date format (dd/mm/yyyy) |
| Not found | We cannot find an account with that email. Check it for typos or create an account | Error 404: user does not exist |
| Network lost | You are offline. We saved your draft and will send it when you reconnect | Network error |
| Server fault | We could not save this. Your changes are still here. Try again in a minute | Something went wrong |
| Limit | Photos must be under 10 MB. This one is 14 MB | File too large |
| Permission | Only owners can remove members. Ask Priya Rao, the owner, to do it | Access denied |
| Payment declined | Your bank declined this card. Try another card or call your bank | Payment failed. Your card was declined |

- **Tone: calm, specific, never blaming.** "You entered an invalid password" accuses; "That password does not match" describes. Do not apologise in every message: one apology cheapens the next (convention). Do not joke (section 14). Do not use "Oops", "Uh oh" or exclamation marks; they pose as friendliness at the moment the person is annoyed.
- **Say what is still safe.** "Your changes are still here" removes the largest fear in one clause.
- **Never expose a code or a stack trace as the message.** Offer a reference number for support in addition, after the plain words.
- **One message per problem, at the problem.** Place it beside the field, and repeat it in a summary only after submit, using the same words (forms.md).
- **Do not blame the person for a system fault.** "We could not", not "You could not".
- **Distinguish the three kinds:** a mistake the person can fix now (say how), a state they cannot change (say who can), and a fault in the product (say it is ours and what is safe).

## 5. Empty states, confirmations and success

**Empty states.** The empty state is the first lesson ([guidance.md](guidance.md) section 7). Three lines: what belongs here, why it is empty, the one action. "No saved searches yet. Searches you save appear here. [Save this search]". If the emptiness is the result of a filter, say so and offer to clear it. If it is an error, it is not an empty state (section 4). Never fill the space with cheerleading.

**Confirmations and destructive dialogs.** Prefer undo to "Are you sure?" ([simplicity.md](simplicity.md)). When a dialog is warranted, because the act is irreversible, costly or affects others:

- **Title: the question with the object.** "Delete 'Q3 plan'?"
- **Body: the consequence in one sentence, and what is not affected.** "Everyone loses access. Comments are deleted too. Files in the folder stay."
- **Buttons: the verb and its safe opposite.** "Delete plan", "Keep plan". Style the destructive one distinctly, never as the default focus.
- **Type-to-confirm only for loss that is severe and unrecoverable** (convention), because it is a deliberate cost.
- **Do not add fear.** "This cannot be undone" is useful once, in plain text; capitals and warning words are not.

**Success messages.** Confirm what is now true, specifically and once: "Invoice sent to ana@example.com", "Password changed". Past tense, the thing, no celebration for routine acts. Keep a record the person can find later if it matters (receipt, history). Never show success for something that did not happen ([originality.md](originality.md) section 11). For rare, meaningful completions, a line with some warmth is allowed (section 14).

## 6. Loading, notifications and onboarding

- **Loading and progress.** Say what is happening and, if known, how much: "Importing 120 of 480 contacts". If the wait is under about a second, say nothing ([feedback.md](feedback.md)). Never "Please wait" with no object. Long work: say it can continue in the background and where the result will appear.
- **Notifications and emails.** The subject or title carries the news, and the first line is the action. "Ana commented on Q3 plan" beats "New activity". Name who and what; say why you are writing if it is not obvious; put the one action as a button. One idea per message. Respect the person's attention: a notification that needs no decision is a log entry, not an interruption.
- **Email structure.** Subject (what happened or what is needed), a first sentence that stands alone as a preview, the action, then the rest. Transactional mail states the facts first and sells nothing.
- **Onboarding.** Instruction only at the first moment of need, once, in context ([guidance.md](guidance.md) section 7). One sentence, a verb: "Drag a card to a new column". Welcome screens that say only "Welcome!" spend the person's first attention on nothing.
- **Tooltips.** Name the control or add the one fact the label cannot carry; not a repeat of the label. They are not the place for anything essential, because touch and keyboard users may never see them ([components/overlays.md](components/overlays.md)).

## 7. Permissions, settings, legal text and money

**Permission requests.** Ask in context, at the moment of need, and say what the person gets in their terms. A pre-prompt of your own that says why comes before the system sheet (convention). "Allow location to show cafés near you" beats "App wants to use your location." The decline path works and the feature degrades gracefully; do not ask again on the next launch.

**Settings descriptions.** A label names the setting; one line says what happens when it is on. Describe the on state, not the mechanism. "Hide read messages. Read messages move to Archive after 7 days." A switch that is labelled with a verb phrase invites misreading: "Notifications" is better than "Turn off notifications" because the switch's own state carries on and off.

**Legal and consent text, made readable.**
- Put the sentence a person needs above the document: what you collect, why, who sees it, how to leave. The full text sits one link away.
- Short sentences, active voice, "we" and "you" (sections 10 and 17). Replace "the Licensor shall" with "we will".
- Consent says what it means: "Send me product news by email", unticked, separate from the terms. Bundled or pre-ticked consent is not consent (section 16 and [guidance.md](guidance.md) section 3).
- Do not rewrite a legal obligation so that its meaning changes. Plain words beside the text, with a link to the exact terms, keep both true.

**Pricing and billing.**
- Show the total and the period in one place: "12.00 EUR per month, billed 144.00 EUR each year". If tax is extra, say so beside the price, not at the end.
- Name the trial's end and the first charge: "Free until 14 January. Then 12.00 EUR a month. We will email you 3 days before."
- Name what a plan includes in outcomes, and compare options with every attribute ([guidance.md](guidance.md) section 4).
- Cancelling is worded and placed with the same care as joining. "Cancel subscription" is the label; do not rename it "Manage plan" to hide it.
- Never write money in humour or in clever phrasing (section 14).

## 8. Search, no results and accessibility text

**Search.**
- Placeholder: an example of a real query, not "Search". The field has a visible or accessible label.
- No results: say what was searched, why it may be empty, and the next step. "No results for 'invoise'. Did you mean invoice?" Offer to widen filters; show popular items only if they are real.
- Results summary: "24 results for 'invoice'", so the count can be heard.

**Accessibility text** (depth in [accessibility.md](accessibility.md)).
- **Alt text** says what the image contributes, not what it is: "Chart: signups rose 40% in March" rather than "image of a chart". Decorative images get empty alt (WCAG 2.2, SC 1.1.1).
- **Accessible names** match the visible label (SC 2.5.3, label in name), so voice control can say what it sees.
- **Icon-only buttons** have a name that is the action, not the picture: "Close", not "X".
- **Live announcements** are short, state the result, and avoid repeating the whole screen: "3 results", "Message sent". Status text goes in a status region (SC 4.1.3).
- **Do not put words in the accessible name that the sighted person never sees**, except to disambiguate ("Delete, Q3 plan").

## 9. Voice and tone

**Voice** is the product's personality and stays constant. **Tone** is how that voice is turned to the moment, and it changes with the reader's state. Mailchimp's content style guide says exactly this: the voice stays the same, the tone shifts with the emotional state of the reader, and forced humour is worse than none (Mailchimp, reported from the live guide).

**Define a voice in four attributes**, each with a "this, not that" pair that a writer can apply to a new sentence. Derive them from the product's subject ([originality.md](originality.md) section 9), not from a mood board.

| Attribute | This | Not that |
| --- | --- | --- |
| Plain | We could not save this. Try again | An unexpected error occurred during persistence |
| Direct | Add a payment method to continue | You may wish to consider adding a payment method |
| Warm | Welcome back, Ana | Dear valued customer |
| Exact | Your plan renews on 14 January | Your plan renews soon |

**Tone by situation.**

| Situation | Tone | Note |
| --- | --- | --- |
| First run, routine success | Light, brief | A single line |
| Normal task | Neutral, efficient | Say nothing extra |
| Error, loss, delay | Calm, plain, responsible | No jokes, no exclamation marks |
| Money, legal, health, safety | Precise and sober | Numbers and dates written out |
| Rare, meaningful completion | Warm, a little character | One moment, not every screen |
| Someone is stuck or upset | Short, concrete, offer a human | Never defensive |

Write a one-page voice sheet: four attributes, six before-and-after sentences, the glossary (section 12), and the list of words to avoid. Keep it where writers and engineers will find it.

## 10. Mechanics

| Topic | Rule | Why |
| --- | --- | --- |
| Capitalisation | Sentence case in titles, headings, buttons and menus. Capitalise proper nouns only (GOV.UK) | It reads faster and survives translation |
| Feature names | Capitalise a named feature only if it is a proper product name, used the same way everywhere; otherwise lower case | Capitals on every feature turn text into a brochure |
| Numerals | Numerals for 2 to 9 and above; "one" by default in running text; spell a number that begins a sentence (GOV.UK) | Numerals are quicker to scan and compare |
| Dates | "2 June 2026", no ordinals, no comma between month and year; ranges with "to" (GOV.UK) | Unambiguous across locales; format by locale in code |
| Times | "5:30pm", "midday", "midnight"; avoid "12pm" and "00:00" (GOV.UK); add the time zone when people span zones | Noon and midnight are confusing |
| Relative time | "2 hours ago" for recent, an absolute date past a few days, with the full time in a tooltip (convention) | Relative time rots and is unusable in print |
| Units | A space between number and unit; unit symbols in the local system; say "MB" or "GB" consistently | Mixed units make comparison hard |
| Abbreviations | Spell out on first use, then abbreviate; no full stops (GOV.UK); skip the ones everyone knows | A reader who does not know "SSO" stops there |
| Punctuation | No full stop on labels, buttons or a single-sentence tooltip; full stops on sentences of body text; no exclamation marks in errors or routine text | A full stop on a fragment is noise |
| Ellipsis | "..." on a command that needs more input (convention from desktop UIs); not for loading | The platform convention warns that a dialog follows |
| Quotes and apostrophes | Typographic, matching the typeface | Straight quotes look unfinished |
| Contractions | Allowed in a warm, conversational voice ("we couldn't save this"); GOV.UK avoids negative contractions and writes "cannot" (GOV.UK) | Choose one rule and apply it; contractions read as friendlier, "cannot" as more formal |
| Person | "You" for the reader; "we" only when it is clear which organisation is meant (GOV.UK) | Addressing the person directly is clearer and shorter |
| "My" or "your" | The product speaks to the person: "Your orders". The person speaks to the product, in a button or a command: "Show my orders" or in a field they own. Use one convention across the product (convention) | Mixing makes it unclear who is speaking |
| Tense and voice | Active, present tense for state; past tense for what has happened; imperative for actions | Active voice names who does what |
| Click | "Select", "choose", "tap", or the bare verb; avoid "click" (GOV.UK) | Not everyone uses a mouse |
| "Please" | Omit; use "Please" only when asking for something that is a real favour, such as a wait you cause (GOV.UK says usually omit) | It pads |
| Bold | For interface element names in instructions, not emphasis (GOV.UK) | Bold for emphasis everywhere means nothing stands out |

## 11. Length budgets

Few limits are published. Most of what follows is convention, to be shortened if the design does not fit.

| Component | Budget | Status |
| --- | --- | --- |
| Page title (the `<title>`) | 65 characters or fewer | Documented (GOV.UK) |
| Heading | 7 words or fewer; sentence case | Convention |
| Button | 1 to 4 words; verb plus object | Convention |
| Tab and navigation label | 1 to 2 words, 12 characters or fewer on a phone | Convention |
| Field label | 1 to 4 words | Convention |
| Hint | One sentence, about 15 words | Convention |
| Error | One or two sentences; the shorter version fits beside the field | Convention |
| Toast | About 6 to 10 words and one action | Convention |
| Tooltip | About 10 words, one sentence | Convention |
| Dialog title | A question or statement, under 10 words | Convention |
| Dialog body | Two sentences | Convention |
| Notification title and body | The news in the title; the body fits two lines on a phone | Convention |
| Line length of body text | 45 to 75 characters | Documented in this library (see SKILL.md) |

Design every string with room to grow in translation: about 30 to 40% for sentences, and up to double or more for labels of a word or two (IBM's averages as reproduced by the W3C; table in [internationalization.md](internationalization.md) section 1). A budget that holds only in English is not a budget.

## 12. Terminology and naming

- **One word per concept, everywhere.** If it is a "workspace" in the menu, it is not a "project" in the dialog and a "space" in the email. Synonyms read as different things, and people hunt for the difference ([consistency.md](consistency.md)).
- **Keep a glossary.** A table of term, meaning, where it is used, and words not to use. Review it when a feature is named. Support, sales and engineering use the same words.
- **Use the person's words.** Search queries, support tickets and interview transcripts are the source of the vocabulary (originality.md section 9). A term that only the company says is jargon.
- **Naming a feature.** A good name is a plain noun the person already knows; a coined name is justified only if the feature is a product in its own right. Test: can someone guess what it does? Is it pronounceable, searchable, translatable, and free of an unfortunate meaning in another language?
- **Do not rename without need.** A rename costs every learned habit.
- **Same verb for the same act.** "Remove" takes it off a list, "Delete" destroys it. Pick them deliberately and keep them apart.

## 13. Inclusive language

- **Describe people as they describe themselves,** and mention a characteristic only if it matters to the task. Apple's writing guidance asks for language that respects all people and avoids stereotypes and ableist idioms (Apple HIG, as summarised; page not re-read in full).
- **Gender.** Avoid gendered pronouns for the reader and for roles; "they" is accepted singular usage (GOV.UK avoids gendered pronouns). Ask for a title or gender only when the task needs it, and offer an open option.
- **Names.** One "full name" field, not "first" and "last", for a global audience ([components/forms.md](components/forms.md)).
- **Ability.** Avoid metaphors that use disability as an insult ("blind to", "crippled", "sanity check"). Say "choose" instead of "click", since not everyone uses a mouse (GOV.UK).
- **Technical terms.** Replace "master and slave", "whitelist and blacklist" with "primary and replica", "allow list and deny list". The change is widely adopted in documentation (convention).
- **Idiom and culture.** Idioms, sports metaphors and dated jokes exclude many readers and translate badly (section 15).
- **Reading level.** Write for a broad range of reading ability; WCAG 2.2 SC 3.1.5 (AAA) asks for supplementary content when text needs more than lower secondary education.
- **Examples** use a range of names and places; avoid defaults that assume one country.

## 14. Humour

Humour is a tone decision, and it is a risk. It helps in a narrow band and grates outside it.

- **It helps** when the moment is low-stakes, rare and the person has just won something: a first completed task, a quiet empty state, a rarely seen page. A line that makes the product sound like a person who is pleased.
- **It grates** when the person is in a hurry, has lost work, has been charged, or is reading the line for the tenth time. A joke repeated on every visit is a tax.
- **Never in errors, money, security, health or legal text.** The person is already worried; a joke says the product is not.
- **Never at the person's expense,** and never in a decline button.
- **Test:** would it still be fine the fiftieth time? Would a translator preserve it? Could it be read aloud by a screen reader without confusion? If any answer is no, cut it.
- **Mailchimp's rule:** humour is allowed when it comes naturally, and when unsure keep a straight face (Mailchimp style guide, reported).

## 15. Writing for translation

([internationalization.md](internationalization.md) covers the engineering.) Text written well for English is half-prepared; text written for English only is a cost for every other language.

- **Whole sentences.** Never assemble a sentence from fragments in code: word order differs. Use a message with named placeholders and plural rules: `"{count, plural, one {# photo} other {# photos}}"`.
- **Full context for translators.** A comment on every string: where it appears, what the placeholders are, the length limit.
- **Avoid idiom, humour and wordplay.** They are rarely portable.
- **Short sentences and plain words** translate more accurately and cost less.
- **Allow growth.** German and Finnish often run 30% or more longer than English, and short labels can double (convention; section 11); some scripts need more height, not width. Do not fix widths to the English string.
- **Do not embed text in images.**
- **Dates, numbers and currencies** come from the locale, not from the string.
- **Same string, same meaning.** "Save" that means "store" and "save" that means "rescue" need separate keys.
- **Gender and case:** avoid constructions that force a gender on the person; some languages need it, so give translators the variable.
- **Test with pseudolocalisation** (accented, lengthened strings) to find clipping and hard-coded text before translation begins.

## 16. Honest copy

Words are where deceptive patterns live ([flows.md](flows.md) section 9, [psychology.md](psychology.md) section 9). The library does not write them. Recognise and refuse:

| Pattern | Looks like | Honest version |
| --- | --- | --- |
| Confirmshaming | "No thanks, I don't like saving money" | "No thanks" |
| False urgency | "Only 2 left!" when stock is plentiful; a countdown that restarts | State the real stock or deadline, or nothing |
| Social proof that is invented | "12 people are viewing this" | Say nothing, or a true, sourced count |
| Weasel pricing | "From 9.99" with the real price at the last step; "free" with a hidden charge | The total, the period and the first charge, at the first mention |
| Disguised ad | A promotion written as a suggestion | Label it "Sponsored" or "Promotion" |
| Trick wording | "Uncheck to not receive no emails" | A single positive statement: "Send me product news" |
| Button that lies | "Continue" that buys something | A verb that names the purchase |
| Bundled consent | One tick for terms and marketing | Separate, unticked, specific |
| Hard exit | "Manage plan" in place of cancel | "Cancel subscription", findable in two steps |

Test: if the person understood exactly why the line was written, would they still do it? If not, rewrite it. Consent says what it means, and a refusal costs no more than an acceptance.

## 17. Interface strings and generated text

- **Interface strings are authored and reviewed.** They are the product's promises, in one voice, checked by a human.
- **Generated text is not.** A model can write a reply, a summary or a draft, but it does not know the glossary, the voice sheet or the legal limits unless it is told, and its output can be wrong. Never use a model to write error messages, legal or billing text without review: those are contracts.
- **Disclose it.** Text generated for the person is labelled as generated where it could be taken as authored by a person or by the company. In the EU, Article 50 of the AI Act requires that people be told when they interact with an AI system unless obvious, and that synthetic content be marked, with the main duties applying from 2 August 2026 (European Commission, as of December 2026; see [ai-interfaces.md](ai-interfaces.md) section 12).
- **Constrain generation with the voice sheet,** the glossary and examples, and review a sample regularly. Interface text and generated text should not sound like two different companies.
- **Do not simulate a person.** Chat that pretends to be human, with fake typing delays, misleads; see ai-interfaces.md.

## 18. A method

1. **Write the conversation first.** Before any wording, write what the person is trying to do and what the product would say if it were a helpful person speaking aloud. Then write the strings.
2. **Draft with the design,** not after it. A heading that cannot be written points to a screen that has no clear purpose (Metts and Welfle).
3. **Cut by half.** Remove every word that does not change the meaning. Then check that nothing true was lost. In order: what is said twice, what says nothing (section 19), what runs over its length (section 11). What cannot go and is not for everybody goes behind a name: a group for a long list, a table for facts that are looked up, "More" for the rare. `sn next` names the first two kinds after every change, while the page is built. `sn words page.html` names all three; on real pages about half of what it says about length is right, so it is a list to read, not to obey.
4. **Read it aloud.** Stumbles mark awkward phrasing. If you would not say it to a colleague, rewrite it.
5. **Check it in place.** Put the words into the real layout, at the real size, on a phone, with long names and a translation.
6. **Test with five people** and ask them to say what each button will do before pressing it. The wrong guesses are the edits ([research.md](research.md)).
7. **Check against the glossary and the voice sheet.**

**Editing checklist.** One idea per sentence. Active voice. The verb is a real action. No "please", no "just", no "simply". No jargon, no internal names. No exclamation marks. Numbers and dates written to the rules in section 10. A noun the person recognises. A next step, wherever a problem is named. Nothing that would embarrass you if read aloud to the person.

## 19. Thirty weak phrases

| Weak | Why | Stronger |
| --- | --- | --- |
| Submit | Says nothing about the result | Send application |
| OK | Agrees to what? | Got it, or the verb of the dialog |
| Click here | Meaningless alone | Read the refund policy |
| Are you sure? | Repeats the dread, not the fact | Delete 3 photos? They cannot be recovered |
| Invalid input | No cause, no fix | Enter a date like 12 3 2026 |
| Something went wrong | Hides what and what next | We could not save this. Try again |
| Oops! | Cute at the worst moment | We could not load your orders |
| Error 500 | A code, not a message | We have a fault on our side. Your work is saved |
| Success! | Which success | Invoice sent |
| Please wait | No object, no time | Importing 120 of 480 contacts |
| Loading... | Empty for a long wait | Loading your invoices |
| Get started | Where, doing what | Create your first project |
| Learn more | More of what | See how pricing works |
| Welcome! | Spends the first screen on nothing | Add your first contact to begin |
| Nothing to see here | Dead end | No invoices yet. They appear after your first payment |
| No data | Cold, no cause | No orders in this date range. Widen the dates |
| You have 0 notifications | Counting nothing | You are up to date |
| Your request has been received | Passive, vague | We have your order. A receipt is on its way |
| An error occurred | Passive, no actor | We could not connect |
| Unable to process | Corporate | We could not take the payment |
| Are you sure you want to leave? | Alarm, no fact | Leave without saving? Your changes will be lost |
| Cancel | Ambiguous in a dialog that has Cancel and Close | Keep editing |
| Continue | Continue to what | Continue to payment |
| Settings updated successfully | Padded | Settings saved |
| Please enter a valid email address | "Please" and "valid" pad | Enter an email address like name@example.com |
| You must agree to continue | Commanding | Accept the terms to create an account |
| Access denied | No way out | Only admins can change this. Ask your admin |
| Utilise, leverage | Padding for "use" | Use |
| In order to | Padding for "to" | To |
| Your feedback is important to us | Ritual | Tell us what was missing |

## 20. Sources

Checked this session: NN/g, "Concise, scannable, and objective" (Morkes and Nielsen 1997: 58%, 47%, 27%, 124%; 51 people in the measurement study); GOV.UK style guide (dates, times, numbers, contractions, abbreviations, link text, "please", capitalisation, 65-character page titles, "we" and "you"); Apple WWDC22 "Writing for interfaces", session 10037 (PACE, via a third-party summary); Mailchimp content style guide (voice and tone); European Commission page on the AI Act (dates). Checked later by a fact-checker: the WCAG 2.2 criterion numbers and levels cited (against the W3C text) and the Article 50 dates. Not re-read, from memory (unverified): three of the four ISO 24495-1:2023 principles; Apple HIG "Writing" in detail; Material Design writing guidance; Podmajersky, Metts and Welfle, and Yifrah as books.

## 21. Checks

- [ ] The page was cut once after it was finished: nothing said twice, no sentence that says nothing, the first view short enough to take in (`sn words`)
- [ ] Every button names its outcome in a verb plus object, and makes sense read alone
- [ ] No link text reads "click here" or "learn more" without an object
- [ ] Every error says what happened and what to do, and none blames the person or shows a bare code
- [ ] Every empty state names what belongs here, why it is empty and one action
- [ ] Destructive dialogs state the consequence and use the verb and a safe opposite as buttons
- [ ] No joke, exclamation mark or "oops" appears in an error, a payment or a legal line
- [ ] One term is used for each concept across the product, and a glossary exists
- [ ] Headings, buttons and menus are in sentence case; dates, times and numbers follow one written rule
- [ ] Every sentence fits at 140% of its English length, every short label at 200%, and both on a 320 px screen
- [ ] No string is built from fragments; plurals use a plural rule
- [ ] Prices state the total, the period and the first charge at the first mention; cancelling is worded like joining
- [ ] Consent is separate, unticked and says what it means; no decline text shames
- [ ] Alt text says what an image contributes, and accessible names contain the visible label
- [ ] Generated text is labelled, and no text pretends to be a person
