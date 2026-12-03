# Forms: fields, validation and submission

*The full specification for text entry and for the form around it: fields, the attributes each kind of data needs, layout, validation, submission, steps, saving and editing in place.*

[components.md §7](../components.md) lists the rules for forms in a dozen lines; this file gives the evidence, the numbers and the wiring. Choice controls (checkbox, select, date picker) are in [selection.md](selection.md), buttons in [actions.md](actions.md), the order of questions across a whole task in [flows.md](../flows.md), and mobile keyboard and viewport behaviour in [platforms/web.md §10](../platforms/web.md). Not covered: dialogs that contain forms ([overlays.md](overlays.md)).

## Contents

1. How to read an entry
2. Sizes used throughout
3. Fields
4. Field types: the attributes each one needs
5. Layout
6. Validation
7. Submitting, saving and editing
8. Checks

## 1. How to read an entry

Component entries have eight parts in a fixed order: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**. Entries about a practice (layout, validation, saving) keep the parts that apply.

- **Sizes** are web px unless marked, and each names the system that publishes it. `(convention)` is common practice with no canonical source; `(estimate)` is this library's working number.
- **Evidence is graded** where a rule rests on a study: **A** measured and replicated, **B** measured but narrow, small or industry-run, **C** a maxim from practice.
- **Browser support** is as of December 2026 and comes with a fallback.
- **Where the published systems disagree,** the entry says so and picks a side with its reason. In forms they disagree often, because a tax form and a checkout have different people in front of them.

## 2. Sizes used throughout

| Part | Size | Published anchors |
| --- | --- | --- |
| Field height, compact | 24 or 32 px | Carbon xs and sm; Fluent 2 small and medium. For dense tools with a pointer |
| Field height, default | 40 px | Carbon md, its default; Fluent 2 large; GOV.UK text input |
| Field height, touch | 44 to 48 px | Apple HIG 44 pt hit region; Android 48 dp; Carbon lg 48 px |
| Text in a field | 16 px or more | Smaller text makes iOS Safari zoom the page on focus ([platforms/web.md §2](../platforms/web.md)) |
| Field width | The length of the answer | GOV.UK fixes widths for 2, 3, 4, 5, 10 and 20 characters: 2.75, 3.75, 4.5, 5.5, 11.5 and 20.5 em |
| Padding inside a field | About 10 px, 15 px on phones | web.dev sign-in guidance |
| Label to field, field to field | 4 to 8 px, 16 to 24 px | (convention) The label must sit closer to its own field than to the one above |

Fluent's figures are from the Fluent UI React source and GOV.UK's from the `govuk-frontend` source.

## 3. Fields

### Text field

**Use for / not for.** A short piece of text: a name, an email address (Apple HIG). Not when the person could choose instead of type, which is usually easier even with a keyboard at hand (Apple HIG).
**Anatomy.** From the top: label, hint, error message, then the input with an optional prefix or suffix and a clear button, and a character count beneath (the order GOV.UK uses).
**Sizes and spacing.** Section 2. Width tells people how long an answer is expected: a postcode field is postcode-sized (GOV.UK; Apple HIG).
**States.** Empty, focused, filled, read-only, disabled, error, busy. Read-only stays focusable, readable by screen readers and at full contrast; disabled is none of those (Carbon), so use read-only for a value people need to see.
**Behaviour.** **Label** above the field, always visible, short, sentence case, no colon (GOV.UK). In eye tracking a label above its field was taken in with the field in one glance, about 50 ms between them against about 500 ms for left-aligned labels beside the field (Penzo 2006: evidence B, a lab study with an unstated sample on four-field forms). **Placeholder** is not a label and not a hint: it vanishes on typing, strains memory, looks like a filled field and often fails contrast (NN/g 2014 lists seven such problems; GOV.UK; Carbon). **Hint:** one short sentence, no links, because a screen reader reads all of it on focus and does not say that it contains a link (GOV.UK). **Required and optional:** GOV.UK marks optional fields with "(optional)" and never puts asterisks on required ones; Carbon marks whichever is rarer; Baymard found that when only optional fields were marked, 32% of test participants hit a validation error by skipping a required one, and recommends marking both (Baymard 2018: evidence B, checkout testing by a commercial research firm). So always mark optional in words; where the audience is broad, mark required too. **Prefix and suffix** (£, kg) sit outside the input, are repeated in the label or hint because screen readers skip them, and are accepted when typed (GOV.UK). **Clear button** at the trailing end (Apple HIG), shown only when there is text and returning focus to the field (convention). **Character count** tells people how much is left and does not stop them typing, so they can paste and then trim; it can stay hidden until 75% of the limit, and is announced when typing pauses (GOV.UK). Carbon instead blocks input at the limit; prefer GOV.UK's, because blocking silently truncates a paste.
**Keyboard and semantics.** `<label for>` and `<input id>`. Hint and error are joined with `aria-describedby="x-hint x-error"`. Set `autocomplete` wherever a token exists (WCAG 2.2, SC 1.3.5) and the attributes in section 4. Accept any reasonable format and strip spaces and punctuation yourself (GOV.UK). Never block paste (GOV.UK).
**Details that finish it.** `spellcheck="false"` on names, email addresses and reference numbers (GOV.UK). Wider letter-spacing on a code the person has to check against a card or letter (GOV.UK). A leading icon may show purpose; trailing space is for actions (Apple HIG).
**Common mistakes.** A placeholder as the only label. An asterisk with no key. `maxlength` that cuts a paste with no message (GOV.UK). `type="number"` for an identifier.

### Text area

**Use for / not for.** Longer free text. Not for a value with a known format.
**Anatomy.** As a text field, with a resize handle and usually a count.
**Sizes and spacing.** Starts at about three lines, grows with its content to a maximum, then scrolls ([components.md §7](../components.md)).
**States.** As a text field.
**Behaviour.** `field-sizing: content` makes it grow natively: Baseline newly available since June 2026 (Chrome 123, Safari 26.2, Firefox 152). With it set, `rows` and `cols` have no effect and a height limit brings back the scrollbar (MDN). Fallback: a `rows` value and a visible resize handle, or a script that sets the height.

```css
/* untested */
textarea { field-sizing: content; min-block-size: 5em; max-block-size: 20em; resize: vertical; }
```

**Keyboard and semantics.** `<textarea>` with a label. Enter adds a line; a composer that sends on Enter says so, offers Shift + Enter for a new line and sets `enterkeyhint="send"` (convention).
**Details that finish it.** The count sits below, where it stays visible on the way to the submit button (GOV.UK). A word count suits long answers (GOV.UK).
**Common mistakes.** A two-line box for a paragraph. `resize: none` with no auto-grow. A limit enforced by refusing keystrokes.

### Password field

**Use for / not for.** Creating or entering a password. Not for one-time codes or other secrets (GOV.UK).
**Anatomy.** Label, a hint stating the one rule (length), the input, a show and hide button, an error.
**Sizes and spacing.** A standard field; the show button sits inside its trailing end with its own target.

| NIST SP 800-63B-4 (final, July 2025) | Force |
| --- | --- |
| At least 15 characters when the password is the only factor; at least 8 when it is one part of multi-factor sign-in | SHALL |
| Allow at least 64 characters; accept every printing ASCII character, the space and Unicode | SHOULD |
| No composition rules, such as requiring mixed character types | SHALL NOT |
| No periodic change; force one only on evidence of compromise | SHALL NOT, SHALL |
| Compare new passwords with a blocklist of common and breached ones, and say why one is rejected | SHALL |
| No hints and no security questions | SHALL NOT |
| Allow password managers and autofill | SHALL |
| Allow paste; offer to show the password while typing | SHOULD |
| Check the whole password, never a truncated one | SHALL |

**States.** Hidden, shown, error; Caps Lock on is worth a note (convention).
**Behaviour.** Hidden by default; the button reveals it, and the field returns to hidden when the form is submitted so the browser does not remember it as plain text (GOV.UK). No "confirm password" field: showing the password does that job (GOV.UK; web.dev). On a failed sign-in do not say whether the name or the password was wrong, and clear the password (GOV.UK). Never pre-fill it (Apple HIG). No `maxlength`: it truncates a pasted or autofilled password without telling anyone (GOV.UK).
**Keyboard and semantics.** `autocomplete="new-password"` when creating, `"current-password"` when signing in, with `autocomplete="username"` on the identifier (web.dev); add `webauthn` as the last token to offer passkeys in autofill (MDN). `spellcheck="false"` and `autocapitalize="off"` (GOV.UK). The reveal control is a `<button type="button">` whose label switches between "Show password" and "Hide password" (web.dev). Rules are tied to the field with `aria-describedby`. Paste and password managers must work (WCAG 2.2, SC 3.3.8).
**Details that finish it.** This is one of the few fields worth validating while it is typed: in Wroblewski and Etre's study 80 to 100% of participants noticed the feedback on username and password fields, against 30 to 50% on easy ones. Show the length rule turning from neutral to met.
**Common mistakes.** Composition rules, forced rotation, security questions, blocked paste, a short maximum: each is ruled out by the table above.

### One-time code

**Use for / not for.** A code sent by text, email or an authenticator app.
**Anatomy.** One field (web.dev; GOV.UK), a label that says where the code went, a way to resend, and the expiry.
**Sizes and spacing.** As wide as the code, with wider letter-spacing (GOV.UK uses its 4-character width for a 5-digit code).
**States.** Empty, filled, wrong, expired, resent.
**Behaviour.** The markup web.dev recommends:

```html
<!-- untested -->
<input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}" required>
```

`type="text"` because a code is not a quantity: a number input drops leading zeros and shows spin buttons (web.dev). `autocomplete="one-time-code"` lets the system offer the code from an incoming message. A last line in the text of the form `@example.com #123456` binds the code to the site: Safari uses it through `autocomplete`, Chrome on Android through the WebOTP API (web.dev). WebOTP is not Baseline: Chrome on Android 84, Safari 27 per MDN data, not Firefox; the `autocomplete` token is the part that works everywhere. Accept and strip spaces and hyphens (GOV.UK). GOV.UK gives a code 15 minutes; entering an expired one shows "code has expired" and sends a new code. Put a link for a code that has not arrived beside the field, and let people check or change the number there, except when signing in (GOV.UK). Limit repeated wrong entries (convention).
**Keyboard and semantics.** A real label, `enterkeyhint="done"`, errors that say which rule failed ("The code must be 6 numbers", after GOV.UK's pattern).
**Details that finish it.** If the design calls for one box per digit, draw the boxes over a single input (convention): six separate inputs break paste, autofill and Backspace unless every case is rebuilt.
**Common mistakes.** `type="number"`. Focus that jumps between boxes on its own. A code that expires without saying so.

### Search field

**Use for / not for.** Finding something by words. In a content-heavy product it is a visible field, not an icon ([components.md §4](../components.md)).
**Anatomy.** A `<search>` landmark around the form (Baseline widely available), a leading magnifier, an `<input type="search">`, a clear button, optional scope, a suggestion list.
**Sizes and spacing.** Wide enough for a typical query. Suggestions: at most ten on a desktop, four to eight on a phone (Baymard 2022).
**States.** Empty, typing, loading, results, no results.
**Behaviour.** Search as the person types when results are local or fast (Apple HIG); otherwise suggest and wait for Enter. Start with the broadest scope (Apple HIG). Before typing, offer recent searches (Apple HIG). In suggestions embolden the predicted part, keep the list free of an inner scrollbar, and dim the page behind (Baymard 2022). The query stays in the field on the results page and in the URL (convention).
**Keyboard and semantics.** With suggestions it is a combobox ([selection.md](selection.md)): Enter submits what was typed unless a suggestion is highlighted. `enterkeyhint="search"`. A placeholder may name the scope (Apple HIG) but the field still has an accessible name. Announce the result count through `role="status"`. A "/" shortcut to focus it must be switchable (WCAG 2.2, SC 2.1.4).
**Details that finish it.** Arrowing to a suggestion copies it into the field so it can be edited (Baymard 2022).
**Common mistakes.** An icon that hides the field on a desktop. Clearing the query after searching. A suggestion that takes over Enter.

### File upload

**Use for / not for.** Only when the file is essential to the task (GOV.UK).
**Anatomy.** A "Choose file" button, a drop area that is visible all the time (GOV.UK), the limits in words (types, size, count), and a row per file: name, size, progress, remove, retry, error.
**Sizes and spacing.** The drop area is large; the button inside it is a normal button.
**States.** Idle, drag over, uploading, done, failed, per file.
**Behaviour.** `<input type="file">` with `accept` and `multiple` does the choosing. Dropping is an addition, never the only way (WCAG 2.2, SC 2.5.7). State the limits before the person chooses. Each file has its own progress, cancel and retry. Each failure names its cause, in GOV.UK's set: wrong type, too large, empty, contains a virus, password protected, could not be uploaded, too many files. A file already uploaded in this task can be reused (GOV.UK).
**Keyboard and semantics.** Keep the native input focusable: hide it visually, never with `display: none` (convention). Tie the limits to it with `aria-describedby`. Announce completion and failure through `role="status"`.
**Details that finish it.** Highlight the whole area on drag-over. Upload on choosing and hold the file on the server, because a browser will not refill a file input after an error elsewhere in the form (convention).
**Common mistakes.** Drop only. Limits revealed by the error. One progress bar for five files.

## 4. Field types: the attributes each one needs

The right attributes bring up the right keyboard and let the browser fill the form. `inputmode` changes the keyboard only; it validates nothing (MDN).

| Data | `type` | `inputmode` | `autocomplete` | Notes |
| --- | --- | --- | --- | --- |
| Full name | `text` | | `name` | One field unless the parts are needed (web.dev). `spellcheck="false"` |
| Given, family name | `text` | | `given-name`, `family-name` | Never restrict to Latin letters (web.dev) |
| Email | `email` | | `email`; `username` when it signs in | `spellcheck="false"`, `autocapitalize="off"` |
| Phone | `tel` | | `tel` | One field; accept spaces, brackets and "+" |
| Street address | `text`, or one `textarea` | | `address-line1`, `address-line2`; or `street-address` | Line 2 optional. Do not split house number from street (web.dev) |
| City | `text` | | `address-level2` | |
| State, province, county | `text` or `select` | | `address-level1` | Not every address has one (web.dev) |
| Postcode | `text` | `numeric` only where codes are all digits | `postal-code` | Label "ZIP or postal code"; short width |
| Country | `select` | | `country` or `country-name` | |
| Card number | `text` | `numeric` | `cc-number` | Allow spaces and strip them; no card-type menu (web.dev) |
| Name on card | `text` | | `cc-name` | |
| Card expiry | `text` | `numeric` | `cc-exp`, or `cc-exp-month` and `cc-exp-year` | |
| Card security code | `text` | `numeric` | `cc-csc` | |
| One-time code | `text` | `numeric` | `one-time-code` | Section 3 |
| New password | `password` | | `new-password` | |
| Current password | `password` | | `current-password` | |
| Date of birth | Three `text` fields | `numeric` | `bday-day`, `bday-month`, `bday-year` | In a `<fieldset>`; never auto-tab; accept month names (GOV.UK) |
| Whole number | `text` | `numeric` | | `decimal` for fractions; no `inputmode` if negatives are allowed, since some keypads lack a minus key (GOV.UK) |

- **Prefixes:** `shipping` or `billing` goes before the token (`billing postal-code`), and a `section-*` name goes first of all (MDN).
- **`enterkeyhint`:** `next` on every field but the last, `done` on the last, and `go`, `send` or `search` where that is what Enter does (MDN; web.dev).
- **`autocomplete="off"`** does not stop browsers offering saved sign-in details (MDN): design for password managers.
- **`autocorrect="off"`** on names and codes: Baseline newly available since September 2026; older browsers ignore it harmlessly.
- **Stable `name` and `id` values** across deployments keep autofill working (web.dev).

## 5. Layout

### Form layout

**Use for / not for.** Every form of more than one field.
**Behaviour.**
- **One column.** In checkout testing, multi-column forms led people to skip fields and misjudge which were required; 16% of benchmarked sites still used them (Baymard 2023: evidence B, qualitative testing by a commercial firm). Two or three inputs may share a row only when they are one thing: day, month, year; city, state, postcode; card expiry and security code (Baymard 2023).
- **Ask less.** Take what the system already knows and never ask twice in one process (Apple HIG; WCAG 2.2, SC 3.3.7). Justify each field before it ships (GOV.UK's "question protocol").
- **Order** follows the person's own order of thinking: easy and expected first, sensitive later with a reason beside it.
- **Group** related fields under a `<fieldset>` and `<legend>` or a heading, with less space inside the group than around it.
- **One thing per page** suits long, unfamiliar or high-stakes forms; start there and merge pages only when research supports it (GOV.UK). A short, familiar form stays on one page.
- **The primary button** sits under the last field, aligned with the fields' leading edge, where the eye already is (GOV.UK; Carbon). In a dialog it follows the platform's order.
- **Defaults** remove decisions (Apple HIG), but never for consent or for a choice that costs money.
**Details that finish it.** On a phone the focused field and the submit button stay above the keyboard ([platforms/web.md §10](../platforms/web.md)). A fixed-width field keeps its width on every screen until it would overflow (GOV.UK).
**Common mistakes.** Two columns to make a form look shorter. Every field the same width. Optional fields that exist only because someone might want the data.

## 6. Validation

### When to validate

| Moment | Do | Evidence |
| --- | --- | --- |
| While typing, first attempt | Nothing | Showing errors before or during typing gave the slowest times, the most errors and the lowest satisfaction (Wroblewski & Etre 2009); participants in later testing resented being corrected mid-word (Baymard 2024) |
| Leaving a field that has a value | Check it; show an error, or for a hard field a confirmation | Against checking only on submit: 22% more successes, 22% fewer errors, 42% less time, 31% higher satisfaction, and checking after the field was 7 to 10 s faster than checking during (Wroblewski & Etre 2009) |
| A fixed-length value reaches its length | Check at once | Baymard 2024 |
| Correcting a field already in error | Re-check on every keystroke and remove the message the moment it passes | People stare at the message waiting for it to go; if it stays they assume they are still wrong (Baymard 2024) |
| Username availability, a new password | Check during typing, after a pause | The fields where feedback was noticed and wanted (Wroblewski & Etre 2009) |
| A required field left empty | Nothing until submit | The person may be coming back to it (convention, after NN/g 2019: no validation before input is complete) |
| Submit | Check everything, on the server too | Client checks can be bypassed or fail to load (GOV.UK) |

**How strong this is.** Evidence B. Wroblewski and Etre tested 22 people on one registration form in six variants, with a usability firm; the direction has been repeated in Baymard's and NN/g's testing but the percentages have not. 31% of e-commerce sites still had no inline validation in Baymard's 2024 benchmark.

**Where they disagree.** GOV.UK validates only on submit and says not to validate on leaving a field: its services meet slow typists and assistive technology, and inline checks are hard to make reliable there. Apple HIG says to validate when it makes sense, an email address on leaving the field. Choose by audience: a consumer sign-up or checkout validates on blur as in the table; a public service or a one-question page validates on submit. Either way the server validates.

### Messages, summary and wiring

**Behaviour.** A message says what happened and how to fix it, in the words of the label: for "Email address", "Enter an email address like name@example.com" (after GOV.UK's pattern). No "invalid", "forbidden", "please", "sorry" or "oops" (GOV.UK). It sits with its field (NN/g 2019), in a colour plus an icon or border, never colour alone, and never inside a tooltip (NN/g 2019). Nothing the person typed is cleared, right or wrong (GOV.UK). Confirm success only on hard fields, and leave the confirmation in place: fading ones made people think a valid answer had turned invalid (Wroblewski & Etre 2009). Baymard would confirm every field; that is noise on a name. The same error three times running is a design fault, not the person's (NN/g 2019).
**After submit,** use GOV.UK's pattern, which has been tested in live services with a wide range of people: an error summary at the top of the main content, above the heading, titled "There is a problem", shown even for one error; each entry uses the same words as the message at the field and links to it (to the first option of a radio or checkbox set); focus moves to the summary; and the page `<title>` starts with "Error: ". A summary never replaces the messages at the fields (NN/g 2019).
**Keyboard and semantics.**

```html
<!-- untested -->
<label for="email">Email address</label>
<p id="email-hint">We send your receipt here</p>
<p id="email-error" hidden><span class="sn-sr-only">Error: </span>Enter an email address like name@example.com</p>
<input id="email" type="email" autocomplete="email" spellcheck="false" aria-describedby="email-hint email-error">
```

- **On failure** remove `hidden` and set `aria-invalid="true"`; on success reverse both. Never set `aria-invalid` on a field nobody has touched.
- **`aria-describedby`** makes the hint and the error part of what is read when the field takes focus. The visually hidden "Error:" prefix is GOV.UK's.
- **Live regions.** The summary is a `role="alert"` and takes focus (GOV.UK). A message that appears on blur needs no alert: focus has moved on, and it is read when the person returns. Results that arrive without a focus change (a name is available, a character count) go in a `role="status"` region (WCAG 2.2, SC 4.1.3), after typing pauses.
- **`aria-errormessage`** exists for this purpose, but this library could not verify current screen-reader support (unverified); `aria-describedby` is the dependable choice.
- **CSS.** `:user-invalid` matches only after the person has interacted with the field or tried to submit, which is the timing in the table, with no script: Baseline widely available (Chrome 119, Firefox 88, Safari 16.5). `:invalid` alone is wrong, because it matches an empty required field on load.

```css
/* untested */
input:user-invalid { border-color: var(--sn-danger); }
```

- **Motion.** A message that pushes content down may animate its height with `interpolate-size: allow-keywords`, which is Chromium 129 and later only. Elsewhere use the grid-rows recipe in [platforms/web.md §6](../platforms/web.md), or let it appear at once.
- **Native bubbles or your own.** Browser validation messages cannot be styled or placed consistently; GOV.UK turns them off with `novalidate` and renders its own. Do the same once the design has its own messages.
**Common mistakes.** "Invalid input". An error shown on the first keystroke. A message that stays after the fix. Red with no icon or text. A summary with no links. Clearing the form.

## 7. Submitting, saving and editing

### Submission states

**States.** Ready, pressed, submitting, then one of: done, field errors, or a failure that is not the person's fault.
**Behaviour.** The button stays enabled until pressed; a button disabled in advance explains nothing (GOV.UK; Atlassian; web.dev). Apple HIG differs, and disables Continue until required data is present: acceptable where the missing field is on screen and obvious. On press, validate. While submitting, the button shows progress in place at the same width, with a label such as "Saving…", and a second press does nothing: disabling after the click is fine (web.dev), and GOV.UK's button can ignore a repeat for 1 s. Show a spinner only if the wait passes about 400 ms ([components.md §3](../components.md)). On success go to the result, and put anything the person must keep, such as a reference number, on a page and not in a toast. On a network or server failure keep every value, say what happened in plain words and offer the retry; a service problem is not a validation error and does not blame a field (GOV.UK).
**Keyboard and semantics.** Enter in a single-line field submits. Announce "Saving" and the outcome through `role="status"`. After a failure, focus goes to the summary or the first field at fault.
**Details that finish it.** Make a retry safe to repeat, so a double submission cannot charge twice (convention). A legal or financial submission is reversible, checked, or confirmed on a review step (WCAG 2.2, SC 3.3.4).
**Common mistakes.** A spinner that replaces the label and collapses the button. A second submission on double click. "Something went wrong" with the form emptied.

### Multi-step forms

**Use for / not for.** Long, unfamiliar tasks done rarely, where later questions depend on earlier answers (NN/g 2017). Not for a task people repeat often, or one where they compare values across steps (NN/g 2017).
**Behaviour.** Each step is one question or one small group and needs nothing from elsewhere to answer (GOV.UK; NN/g 2017). A Back link is always present and the browser's Back button works (GOV.UK). The forward button says "Continue" or names the next step, never a bare "Next" (GOV.UK; NN/g 2017). Every step saves, so leaving and returning loses nothing (NN/g 2017). Earlier answers are reused, never asked again (WCAG 2.2, SC 3.3.7). Before the final submit, a check-answers page lists everything with a "Change" link per answer; changing one returns straight to that page (GOV.UK reports fewer errors and more confidence, without figures).
**Progress.** NN/g asks for a visible list of steps with the current one marked. GOV.UK asks teams to test without one first: one service removed a 12-step indicator and saw no change in completion (reported by GOV.UK). Show steps when they are few, fixed and named; for long or branching forms a plain "Step 3 of 7" or nothing.
**Keyboard and semantics.** Each step has its own URL and page title. On arrival, focus goes to the step's heading or its error summary.
**Details that finish it.** A skipped optional answer is shown on the review page as not provided, so the gap is visible (GOV.UK).
**Common mistakes.** A progress bar that jumps backwards when a branch adds steps. Losing answers on Back. Asking the same thing twice.

### Autosave and drafts

**Use for / not for.** Save automatically where a save cannot hurt: documents, notes, settings that apply at once. Keep an explicit Save where a change is published, billed or seen by others. One screen uses one model.
**Behaviour.** Discrete controls save on change. Text saves one to two seconds after typing stops, on blur, and when the page is hidden (estimate). Status is a quiet line near the title: "Saving…", "Saved", or "Could not save" with a retry, never a toast per save. On failure keep the local copy and retry. `beforeunload` is not Baseline (web-features lists no support in iOS Safari), so write the draft locally instead of relying on a warning. A restored draft says so and offers "Discard". Two tabs or two people editing the same thing get a notice, not a silent overwrite (convention).
**Keyboard and semantics.** The status line is a `role="status"` region. Before a session expires, warn and give at least 20 seconds to extend it (WCAG 2.2, SC 2.2.1).
**Details that finish it.** With no Save there are no checkpoints, so undo must reach back through everything done since opening (Apple HIG). Never write passwords or card details to local storage.
**Common mistakes.** "Saved" shown before the server has answered. Autosave and a Save button side by side. A draft restored with no notice.

### Inline editing

**Use for / not for.** One value changed often on a page that is mostly read, such as a title or an assignee (Atlassian). Not inside a form (Atlassian), and not for a change with side effects, which deserves a dialog.
**Anatomy.** A read view that looks like the content, and an edit view: the field with confirm and cancel buttons at its end (Atlassian).
**States.** Read, read with hover or focus (the affordance appears), editing, saving, error.
**Behaviour.** A press, Enter, or F2 (Windows' rename key) opens the edit view (convention). The text keeps its position between the two views, so nothing shifts (Atlassian). Enter or the confirm button saves; leaving the field also saves; Escape or the cancel button restores the old value (Atlassian). For multi-line text keep the edit view open on blur, so a stray click does not save half a thought (Atlassian). A failed save keeps the edit view open with the message.
**Keyboard and semantics.** The read view is a button named for its action and value ("Edit title: Q3 plan"), or has an Edit button beside it; focus returns there afterwards (convention). Touch has no hover, so the affordance is always visible there.
**Details that finish it.** Save optimistically and roll back visibly on refusal. Keep the action buttons visible (Atlassian).
**Common mistakes.** An affordance that appears only on hover. Blur-to-save on long text. A layout jump between views.

**Sources.** NIST SP 800-63B-4 (2025); Wroblewski, "Inline Validation in Web Forms", A List Apart (2009); Penzo, "Label Placement in Forms", UXmatters (2006); Baymard Institute (required and optional fields 2018, autocomplete 2022, multi-column forms 2023, inline validation 2024); NN/g (Sherwin 2014, Budiu 2017, Krause 2019); GOV.UK Design System (text input, character count, password input, file upload, date input, error message, error summary, validation, question pages, check answers, confirm a phone number) and the `govuk-frontend` source; Apple Human Interface Guidelines (text fields, entering data, search fields, undo and redo); Carbon (text input); Atlassian (button, inline edit); web.dev (sign-in form, payment and address form, SMS OTP form); MDN and web-features data, read December 2026; WCAG 2.2. A CXL timing study often cited for single-column forms could not be read this session and is not used.

## 8. Checks

- [ ] Every field has a visible label above it; no placeholder stands in for a label or a hint
- [ ] Optional fields are marked in words, and the form has one column apart from tightly related short fields
- [ ] Field text is at least 16 px and each field's width matches the length of its answer
- [ ] Every field for personal data carries the `autocomplete` token, `type` and `inputmode` from section 4
- [ ] Paste works in every field, including passwords and codes
- [ ] The password rules match the NIST table: length only, no composition rules, a show button, no confirm field
- [ ] A one-time code is a single input with `autocomplete="one-time-code"` and `inputmode="numeric"`
- [ ] No error appears while a field is first being typed; an error disappears on the keystroke that fixes it
- [ ] Each error says how to fix it in the label's words, sits at its field, and is tied to it with `aria-describedby` and `aria-invalid`
- [ ] After a failed submit, a linked summary takes focus and nothing typed is lost
- [ ] The submit button is enabled before pressing, keeps its width while busy, and ignores a second press
- [ ] A multi-step form survives Back, reload and returning later with every answer intact
- [ ] Autosave shows "Saved" only after the server confirms, and a failed save keeps the text
- [ ] An inline-editable value can be opened, saved and cancelled from the keyboard
