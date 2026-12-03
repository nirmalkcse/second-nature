# Feedback: progress, status and messages

*The full specification for the parts that tell people what is happening, what happened and what to do next: progress, status, messages, empty and error states, undo, sync and announcements.*

The pillar file [feedback.md](../feedback.md) one level up covers the principles: the contract, the states of a control, haptics, sound and the thresholds for waiting. [components.md §8](../components.md) is the short version. This file specifies the parts. Toasts and banners as surfaces are in [overlays.md](overlays.md), field validation in [forms.md](forms.md), when to confirm a destructive action in [actions.md §6](actions.md), and the engineering of perceived speed in [performance.md §5](../performance.md).

## Contents

1. How to read an entry
2. Which signal for which wait
3. Progress
4. Status
5. Messages
6. Whole-view states
7. Reversal
8. Live regions
9. Asking for feedback
10. Checks

## 1. How to read an entry

Every entry has the same eight parts in the same order: **Use for / not for**, **Anatomy**, **Sizes and spacing**, **States**, **Behaviour**, **Keyboard and semantics**, **Details that finish it**, **Common mistakes**. An entry about a practice keeps the parts that apply.

- **Sizes** are web px. A size this library did not read in a published system is marked `(convention)`; `(estimate)` is this library's working number.
- **Evidence is graded** where a rule rests on a study: **A** measured and replicated, **B** measured but narrow or small, **C** a maxim from practice.
- **Browser support** is as of December 2026 (web-features data) and comes with a fallback.
- **Nothing here may say what is not true.** A progress bar, a "Saved" or a success screen is a claim about the system, and the first false one costs every later one its credibility.

## 2. Which signal for which wait

| The wait | A whole view | One action | Source |
| --- | --- | --- | --- |
| Under 1 s | Nothing: an indicator would only flash | The pressed state, then the result | NN/g 2023 |
| About 1 to 10 s | A skeleton when the layout is known | A spinner on the control that was pressed | NN/g 2023: spinners for 2 to 10 s, skeletons under 10 s |
| Over 10 s | A progress bar with an estimate | A progress bar, a way to cancel, freedom to leave | NN/g 2023 |
| Unknown and possibly long | Start with a spinner, then say what is happening | The same, with Cancel | [feedback.md §9](../feedback.md) |

Two timing rules apply to every indicator ([components.md §8](../components.md)): wait 150 to 300 ms before showing one, because most things finish first, and once shown keep it for at least 300 to 500 ms, so it never flickers.

## 3. Progress

### Progress bar

**Use for / not for.** Any wait over about 10 s, and any process with a countable total at any length: uploads, downloads, conversions, installs (NN/g 2023). Determinate whenever the total can be estimated at all; indeterminate only when it cannot.
**Anatomy.** A label saying what is happening, a track, a fill, a value ("12 of 40", or a percentage), time remaining, Cancel.
**Sizes and spacing.** Track 4 to 8 px thick with fully rounded ends, as wide as its container (convention).
**States.** Indeterminate, determinate, paused, complete, failed (the fill stops and a message replaces the estimate), cancelled.
**Behaviour.** The fill moves linearly between updates, because it represents time ([motion.md §4](../motion.md)), glides instead of stepping, and never moves backwards ([feedback.md §10](../feedback.md); `displayFilter({ monotonic })` in `assets/physics.js`). **Perceived speed** has been measured twice by the same group.

| Study | What was done | Finding | Grade |
| --- | --- | --- | --- |
| Harrison, Amento, Kuznetsov and Bell 2007 (UIST) | 22 people compared pairs of bars that all took 5.5 s but advanced by nine different functions | Bars with pauses felt longer and accelerating bars felt shorter, both most strongly near the end. The two functions fastest at the end were judged faster than linear | B: one lab, one short duration |
| Harrison, Yeo and Hudson 2010 (CHI) | 20, 10 and 16 people compared visual treatments on bars of 5 and 15 s | Ribbing that moves against the fill was preferred to still or forward ribbing. A 5 s plain bar felt equal to a 5.61 s bar with backwards, decelerating ribbing, and 15 s to 16.75 s: about 11% | B: small samples, bars of 15 s at most |

What that lets you decide: schedule the slow or unpredictable stages first, so stalls happen early where they are tolerated (2007); never let a bar wait at 99%; and a texture drifting against the fill is a cheap gain (2010). The authors add that a process with a known, steady rate should simply be shown as it is (2007). None of this licenses a bar that reports work which has not happened.
**Keyboard and semantics.** `<progress value max>` with a label, and no `value` when indeterminate. A custom one is `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and `aria-valuetext` for "12 of 40 files". Announce the start, the end and a few milestones through a `role="status"` region, not every tick.
**Details that finish it.** The estimate is smoothed and rounded to what can be stood behind: "about 2 minutes" ([feedback.md §10](../feedback.md)). Tabular figures. On completion the full bar holds for a moment, then gives way to the result. A long task carries on in the background and notifies at the end.
**Common mistakes.** A bar that stalls at 99%. A bar that restarts for each sub-step. An indeterminate bar for five minutes. A percentage that jitters.

### Spinner

**Use for / not for.** A wait of roughly 2 to 10 s of unknown length, for one action or one module, where it suits better than a skeleton (NN/g 2023). Not under 1 s, not for a full page of known layout, not past 10 s.
**Anatomy.** A rotating arc, optionally with a label ("Saving…").
**Sizes and spacing.** 16 to 20 px inside a control, 24 to 32 px for a region, 40 to 48 px for a page (convention).
**States.** Waiting to show, spinning, finished.
**Behaviour.** Linear rotation, about one turn a second (convention). It sits where the content will appear. When refreshing, keep the stale content visible and dimmed under the spinner instead of blanking it. After about 10 s add words and a way out: what is happening, Cancel, Retry.
**Keyboard and semantics.** The graphic is `aria-hidden="true"`. The meaning is text in a `role="status"` region ("Loading results"), and the region being loaded has `aria-busy="true"`.
**Details that finish it.** One spinner design across the product, drawn in `currentColor`. Under reduced motion it may slow or become "Loading…" in words, but it stays: progress is information ([motion.md §10](../motion.md)).
**Common mistakes.** A full-screen spinner that blocks everything. A spinner that flashes for 80 ms. One on every card. One that never gives up.

### Skeleton

**Use for / not for.** A full-page or large-view load of under 10 s where the layout is known (NN/g 2023). Not under 1 s. Not for a single small module, where a spinner works better. Not for uploads, downloads or conversions, which need a progress bar (NN/g 2023). Never the frame-only kind that draws a header and footer around nothing: it shows no structure, and people take it for a broken page (NN/g 2023).
**Evidence.** C. NN/g's case is reasoned (a preview of structure, and the impression of a shorter wait) and cites one study, Mejtoft, Långström and Söderström 2018, without reporting its figures. Treat "skeletons feel faster" as plausible, not proved. What can be measured is layout shift, and a skeleton in the final shape removes it.
**Anatomy.** Blocks in the positions and proportions of the real content: text lines with a shorter last line, image boxes at the real aspect ratio, circles for avatars. Real chrome (titles, tabs, navigation) is drawn for real.
**Sizes and spacing.** Each text block occupies its line box, so nothing moves when the words arrive. `--sn-radius-xs` corners, `--sn-fill-2` on `--sn-bg`.
**States.** Still, animated, giving way to content.
**Behaviour.** Still, or one slow pulse or shimmer of 1.5 to 2 s (estimate). NN/g warns that animated skeletons can distract, annoy or cause accessibility problems. No animation under reduced motion. Content replaces the blocks in place with a short crossfade and no stagger, piece by piece as it arrives.
**Keyboard and semantics.** The blocks are `aria-hidden="true"`. The region has `aria-busy="true"` and one hidden `role="status"` message ("Loading orders"). Do not rely on `aria-busy` alone: most screen readers except JAWS read busy content anyway (Soueidan 2024).
**Details that finish it.** Show as many rows as last time, or enough to fill the view. One shared gradient or mask, not forty. `assets/base.css` has the primitive.
**Common mistakes.** A skeleton that does not match what arrives. One that lasts 15 s. A flash of skeleton on a cached view. An empty state shown before the data has answered.

### Inline busy state on a control

**Use for / not for.** An action that takes between about 0.3 s and 10 s: the control that was pressed shows it ([feedback.md §9](../feedback.md)).
**Anatomy.** The control, a spinner that joins or replaces its icon, a label in the present participle ("Saving…"), then a done or failed state.
**Sizes and spacing.** Width and height do not change ([feedback.md §2](../feedback.md)). A 16 px spinner in a 40 px control (convention).
**States.** Idle, pressed, busy, done for about 1.5 s (estimate), idle again; or failed, with the reason beside it.
**Behaviour.** The spinner joins after about 400 ms ([components.md §3](../components.md)). A second press is ignored ([actions.md](actions.md), Button). On failure the control returns to idle and can be pressed again at once.
**Keyboard and semantics.** Keep the control focusable while busy: `aria-disabled="true"` and ignored presses, not `disabled`, which drops keyboard focus. Its name stays. A `role="status"` element beside it says "Saving", then "Saved" (WCAG 2.2, SC 4.1.3).
**Details that finish it.** A busy row dims and shows its spinner where its action was. A busy form does not grey out every field.
**Common mistakes.** A button that changes width. A label replaced by a spinner, leaving the button nameless. No failure path.

## 4. Status

### Badge and counter

**Use for / not for.** A count or a mark attached to something else: unread, pending, new ([components.md §9](../components.md)). Only for what the person would act on. A count invented to pull people back is a deceptive pattern ([engagement.md](../engagement.md)).
**Anatomy.** A dot for presence, or a pill with a number, on the top trailing corner of an icon or after a label.
**Sizes and spacing.** Dot 6 to 8 px. Pill 16 to 20 px tall, no narrower than it is tall, text 11 to 12 px in tabular figures, with a 1.5 to 2 px ring in the surface colour to separate it from the icon (convention).
**States.** Absent at zero, dot, count, capped at "99+", muted.
**Behaviour.** It clears when the person has seen the content, not merely opened the product. A changing count rolls its digits ([feedback.md §4](../feedback.md)). Zero shows nothing.
**Keyboard and semantics.** The count is part of the owner's name: `aria-label="Inbox, 3 unread"`, or visually hidden text. The badge is not a live region. On an installed web app `navigator.setAppBadge(n)` puts the count on the app icon: Chrome and Edge 81, Safari 17 (iOS 16.4), not Firefox, so detect it first.
**Details that finish it.** The accent or red only where something needs doing; neutral for a plain count. The same corner everywhere.
**Common mistakes.** A badge on every item. A count that never clears. A "1" for a promotion. A dot that means three different things.

### Status indicator and status dot

**Use for / not for.** The state of an object: running, failed, draft, online. In tables, lists and headers.
**Anatomy.** A shape or icon plus a word. A bare dot is acceptable only with its label right beside it.
**Sizes and spacing.** Dot 8 to 10 px, icon 16 px, 6 to 8 px to the label; a pill 20 to 24 px tall (convention).
**States.** A fixed vocabulary of five or six: fine, in progress, needs attention, failed, inactive, unknown.
**Behaviour.** **Never colour alone** (WCAG 2.2, SC 1.4.1). Each status has its own shape as well as its own colour (a filled circle, a ring, a triangle, a square), so the set survives greyscale and colour-vision differences ([color.md §10](../color.md)), and the mark has 3:1 contrast with its background (SC 1.4.11). A status updates in place. Only "live now" may pulse, slowly, with a way to stop it if it runs past five seconds (SC 2.2.2), and not at all under reduced motion.
**Keyboard and semantics.** The word is real text and the icon is `aria-hidden="true"`. A lone dot is `role="img"` with an `aria-label`. A change is announced through `role="status"` only when the person is waiting on it.
**Details that finish it.** One word per state across the whole product. Sorting by status sorts by severity, not by spelling. A stale status shows its age: "Updated 2 min ago".
**Common mistakes.** Red and green dots with no label. Twelve statuses. "Active" meaning different things on different screens.

### Offline and sync indicators

**Use for / not for.** Any product that saves remotely or works offline. Its one job is to answer "is my work safe?".
**Anatomy.** A quiet, persistent status near the document title ("Saved", "Saving…", "Offline: changes will sync", "Could not save: Retry"), a mark on each pending item, and a banner only when being offline blocks something ([overlays.md](overlays.md), Banner).
**States.** Synced, syncing, pending, offline, conflict, failed.
**Behaviour.** "Saving…" appears only when a save takes long enough to notice. "Saved" stays put instead of flashing, with the time on hover. Treat the browser's `offline` event as a hint and a failed request as the proof (convention). Reading keeps working; writes queue, with a count of what is pending. On reconnecting, sync without being asked and say so once. Background Sync, which retries after the tab has closed, is Chromium only (Chrome 49 and later; not Firefox, not Safari): elsewhere sync on the next visit and warn before a tab closes with changes pending. In a conflict show both versions; never overwrite silently.
**Keyboard and semantics.** Changes go through a `role="status"` region. Controls that need the network are `aria-disabled="true"` and say why.
**Details that finish it.** Only the actions that need the network are unavailable. Every pending item can be found again after a restart.
**Common mistakes.** A save that fails silently. A modal "You are offline" over content that could still be read. "Saved" before the server agreed, with no way back.

## 5. Messages

### Inline message and field message

**Use for / not for.** The status of an action or of the system, shown in the flow of the task: at the top of the main content area or beside the item it concerns (Carbon). A message about one field belongs to that field, and its wording, placement and wiring are in [forms.md](forms.md), Messages, summary and wiring.
**Anatomy.** A status icon, an optional short title, one or two short sentences, at most one action with a label of one or two words, and a dismiss button (Carbon).
**Sizes and spacing.** The width of its column or of the item; no more than two lines of text (Carbon).
**States.** Information, success, warning, error (Carbon). Carbon offers a high-contrast style for critical messages and a low-contrast one that disturbs less: do not mix them within one kind, and choose low contrast when unsure.
**Behaviour.** It appears where the cause is, pushes content down instead of covering it, and stays until resolved or dismissed. An error never times out ([components.md §5](../components.md)).
**Keyboard and semantics.** A message that appears after an action goes into a region already in the DOM: `role="status"` for information and success, `role="alert"` for an error that needs attention now. Focus stays put, except after a failed form submission, when it moves to the error summary ([forms.md](forms.md)).
**Details that finish it.** It says what happened, in the person's words, and what to do.
**Common mistakes.** "Something went wrong." A message far from its cause. A form error in a toast.

### Alert and callout

**Use for / not for.** A **callout** highlights important information inside page content. It loads with the page, is not triggered by anything the person or the system did, cannot be dismissed, and comes only as information or warning (Carbon). An **alert** is a brief, important message that arrives while the person works and draws attention without interrupting the task (APG).
**Anatomy.** A tinted or edged container, an icon, an optional heading, text, an optional link.
**Sizes and spacing.** Inside the text measure; 16 px padding (convention). One per region of a screen.
**Behaviour.** An alert must not move keyboard focus, should not disappear on its own, and should be rare: frequent interruptions hurt people with visual and cognitive disabilities most (APG).
**Keyboard and semantics.** A callout is ordinary content, or `role="note"`. Never put `role="alert"` on content that is present when the page loads: it is for changes. A dynamic alert is `role="alert"`, which implies assertive and atomic (Soueidan 2024). An interruption that needs an answer is an alert dialog ([overlays.md](overlays.md)).
**Details that finish it.** The severity is in the words ("Warning"), not only in the colour and icon.
**Common mistakes.** Every second paragraph a callout. A red box around a neutral tip. `role="alert"` on static text.

### Notification centre and inbox

**Use for / not for.** A lasting home for what happened while the person was elsewhere, and for toasts that have gone: the durable route that timed messages need ([overlays.md](overlays.md), Toast and snackbar).
**Anatomy.** A trigger with a badge; a panel or page listing items grouped by day; each item with a source, a sentence, a time, an unread mark and a destination; filters for all and unread; "Mark all as read"; a link to notification settings; an empty state.
**Sizes and spacing.** As a popover, 360 to 420 px wide and no taller than about 70% of the viewport; rows at least 56 px (convention).
**States.** Unseen, seen, read; loading, empty, failed.
**Behaviour.** The badge counts what is unseen and clears on opening. An item becomes read when its subject is visited. Each item links to the thing it is about. Similar events are batched ("5 people commented"). New arrivals do not shift the list under the pointer while it is open: show a "3 new" control instead. Each kind of notification can be muted from the item itself.
**Keyboard and semantics.** `<button aria-expanded aria-label="Notifications, 3 unread">`. The panel is a non-modal dialog with a heading and a list. "Unread" is text, not only a dot. Arrivals are announced in aggregate and politely, never one by one.
**Details that finish it.** Times are relative when recent and absolute when old. Nothing in it is promotion.
**Common mistakes.** A count that never clears. Items that lead nowhere. No way to turn a kind of notification off.

## 6. Whole-view states

### Empty state

**Use for / not for.** A view with nothing in it. There are three kinds, and they need different words ([components.md §6](../components.md)).

| Kind | Say | Offer |
| --- | --- | --- |
| First use: nothing yet | What belongs here | The one action that creates the first item |
| No results: a search or filter matched nothing | The query or filters in force | Clear filters, or widen the scope |
| Cleared: everything is done | That it is done | Nothing, or the next place to go |

**Anatomy.** An optional small illustration, a headline, one sentence, one primary action, at most one secondary link.
**Sizes and spacing.** Centred in its container, text no wider than about 45 characters (estimate). In a table the column headers stay and the message sits in the body.
**Behaviour.** It never appears while data is still loading. With no results, the search field and filters stay visible and keep their values. Where permission is the reason, say who can grant access.
**Keyboard and semantics.** Real text at the right heading level; a decorative illustration has `alt=""`. "0 results" is announced through `role="status"`.
**Details that finish it.** Words specific to the object: "No invoices yet", not "No data".
**Common mistakes.** A blank area. The first-use message shown for a failed search. Five calls to action. A joke where something went wrong.

### Error state and error page

**Use for / not for.** A view or page that cannot be shown. A failure of one field or one action is an inline message.

| Kind | Say | Offer | Status code |
| --- | --- | --- | --- |
| Not found | The page does not exist or has moved | Search, home, the parent section | 404 |
| No access | You are signed in but cannot see this | Who to ask, or how to request access | 403 |
| Our fault | Something failed on our side; your work is kept | Try again; a reference for support | 5xx |
| Offline | No connection | Automatic retry; whatever is cached | none |
| One panel failed | This part did not load | Retry in place; the rest of the page works | none |

**Anatomy.** A plain heading that says what happened, one sentence on what it means, the way forward, and a small reference code.
**Behaviour.** Retry keeps scroll position and typed input. An automatic retry shows that it is retrying and when it gives up. The navigation stays, so there is a way out. The tone is calm and never playful, least of all where money or data is involved.
**Keyboard and semantics.** The page `<title>` starts with the error. On a route change focus moves to the error heading. A panel that fails after load announces through `role="alert"`. The server returns the true status code, so monitoring and search engines see the failure.
**Details that finish it.** Codes and technical detail go in secondary text. Nobody is blamed.
**Common mistakes.** "Oops!" A dead end. A cleared form. 200 OK on an error page. A whole-page error for one failed side panel.

### Success confirmation

**Use for / not for.** The end of something effortful or consequential: a payment, a submission, a setup ([feedback.md §11](../feedback.md)). Most success needs none, because the result is on screen.
**Anatomy.** A headline in the past tense saying what happened, a reference number that can be selected and copied ([actions.md](actions.md), Copy-to-clipboard button), what happens next and when, where the receipt went, and the next action.
**Behaviour.** Scale the form to the event: the control itself for small things ([feedback.md §4](../feedback.md)), a toast when the result is off screen, a page of its own for a transaction. That page survives a reload without submitting again, and can be found later. One brief mark of completion, such as a drawn check, is welcome, and it never delays the next step.
**Keyboard and semantics.** Focus moves to the confirmation heading on a new page; an inline confirmation goes through `role="status"`.
**Details that finish it.** People remember endings, so finish the wording and spacing of this screen as carefully as the first one.
**Common mistakes.** "Success!" and nothing else. Celebration for a routine save. A confirmation that disappears before it is read. Success shown before the server confirmed.

## 7. Reversal

### Undo affordance

**Use for / not for.** Any common action that can be reversed, destructive ones above all: it replaces the confirmation dialog ([actions.md §6](actions.md)). Not for what truly cannot be reversed, where offering it would be false.
**Anatomy.** Three layers: the shortcut (Cmd or Ctrl + Z), a transient "Undo" in a toast, and a lasting home such as a trash or a history.
**Behaviour.** The action takes effect at once: the row collapses and its neighbours close the gap ([feedback.md §4](../feedback.md)). The toast names what happened and offers Undo. Because a toast is timed, the same reversal must also live in the lasting home (WCAG 2.2, SC 2.2.1; [overlays.md](overlays.md), Toast and snackbar). Prefer a soft delete that Undo restores over a request held back until the toast expires: the first survives a closed tab. Undo restores the item to its old position and shows it, scrolling if needed. Several quick deletions share one toast and one Undo.
**Keyboard and semantics.** The toast's words mention Undo. After an undo a `role="status"` message says what came back: "Restored Q3 report".
**Details that finish it.** Undo is itself reversible with Redo. The lasting home says how long it keeps things.
**Common mistakes.** Undo only in a three-second toast. A confirmation dialog and an Undo for the same action. An item restored to the end of the list.

### Optimistic update with rollback

**Use for / not for.** Actions that almost always succeed and are cheap to reverse: a like, a toggle, a rename, a reorder, sending a message. Not for payments, irreversible actions, or anything the server often refuses.
**Anatomy.** The final state, shown at once; an optional quiet pending mark; on failure, the old state back, with a message and Retry.
**Behaviour.** Apply the change within 100 ms and send the request. On success do nothing more. On failure roll back where the change was made, say why, and keep what the person typed: an unsent message stays in the thread marked "Not sent. Retry". Version rapid changes so a slow, older response cannot overwrite a newer state. A pending mark appears only after about 1 s (estimate). React's `useOptimistic` and TanStack Query's `onMutate`, `onError` and `onSettled` callbacks are the usual tools: snapshot, apply, restore on error, refetch.
**Keyboard and semantics.** A rollback is announced through `role="alert"` with what failed. Until the server agrees, nothing consequential is described as done.
**Details that finish it.** When the server's version replaces the optimistic one, nothing flickers or reorders.
**Common mistakes.** A success toast before the server answered. A silent rollback. A change the person cannot find again after it reverted.

## 8. Live regions

A live region tells assistive technology to announce a change the person did not navigate to. It is how every status in this file reaches someone who cannot see it (WCAG 2.2, SC 4.1.3).

| Markup | Implies | Use for |
| --- | --- | --- |
| `role="status"` | Polite and atomic: waits for a pause, reads the whole region | Confirmations, counts, progress milestones |
| `role="alert"` | Assertive and atomic: interrupts | Errors that need attention now. Rarely |
| `aria-live="polite"` on a container | Only the changed parts are read | A log, such as chat. `role="log"` itself is poorly supported |
| `<output>` | Maps to status | Calculated results; announced inconsistently, sometimes without its name |
| `ariaNotify()` | An announcement with no DOM region | Baseline newly available since September 2026 (Chrome 141, Firefox 150, Safari 27); fall back to a region. On macOS VoiceOver can drop one that coincides with another accessibility event (MDN data) |

Behaviour notes are from Soueidan 2024 unless marked.

- **Put the region in the DOM early and change its text later.** A region that arrives already holding its message may not be announced, because nothing was watching it. It need not start empty, but an empty one is the simplest to hide.
- **Hide it visually, not from the accessibility tree.** A visually hidden region works as long as it stays in that tree; `display: none` and `hidden` take it out (convention).
- **Each change is announced once and cannot be replayed.** Anything that matters must also stay on screen, or be reachable later.
- **Do not depend on `aria-atomic`, `aria-relevant` or `aria-busy`.** Support differs between browser and screen-reader pairings.
- **Assertive is disruptive.** Keep `role="alert"` for the critical few; a wall of alerts teaches people to ignore them.
- **Prefer something lasting where one exists:** moving focus to a heading, or a visible message tied to its field with `aria-describedby`.
- **Never move focus for a status** (APG).
- **Keep messages short and textual.** To repeat the same words, clear the region first (convention).

```js
/* untested */
function announce(text) {
  if ('ariaNotify' in document) { document.ariaNotify(text); return; }
  status.textContent = '';                                   // status is a role="status" element present from load
  requestAnimationFrame(() => { status.textContent = text; });
}
```

Verify with real pairings, because behaviour differs: the matrix in [platforms/web.md §11](../platforms/web.md) names them.

## 9. Asking for feedback

### Rate and feedback prompts

**Use for / not for.** Learning what people think, after the product has given them something. Not a growth device, and never an interruption.
**Anatomy.** One question (a rating or a thumb), a comment field that appears only after an answer, a dismiss control. On Apple platforms, the system's own review prompt.
**Behaviour.** **When to ask** (Apple HIG): only after people have shown engagement, such as finishing a level or a significant task; never on first launch or during onboarding; never in the middle of a task, but at a natural pause. **How often** (Apple HIG): leave at least a week or two between requests and ask again only after further engagement. The system enforces its own ceiling: its prompt is shown at most three times per app in any 365-day period, and people can turn such prompts off for all apps. Use the system prompt where one exists. In your own interface the prompt is an inline card, not a dialog; one per session at most; and a "No thanks" is honoured for months (estimate). A permanent "Send feedback" entry in Help serves better than any prompt.
**Keyboard and semantics.** The rating control is specified in [selection.md](selection.md), Rating. The card does not take focus when it appears, and its dismiss button has a name.
**Details that finish it.** Say where the answer goes and thank the person once. **Do not gate:** asking "Enjoying the app?" and sending only the happy answers on to a public store misrepresents the product, and is a deceptive pattern this library refuses.
**Common mistakes.** A prompt at launch. A survey in the middle of checkout. Asking again after a refusal. A rating request straight after an error.

**Sources.** NN/g (Tankala 2023); Harrison, Amento, Kuznetsov and Bell 2007 and Harrison, Yeo and Hudson 2010, both read in full; Carbon (notification usage); W3C ARIA Authoring Practices Guide (alert, feed); WCAG 2.2; Soueidan 2024 (Accessible notifications with ARIA live regions, part 1); Apple Human Interface Guidelines (ratings and reviews); web-features data through webstatus.dev, read December 2026. Material 3, Fluent 2, Polaris, Atlassian and GOV.UK were not read for this file, which is why its sizes are marked as convention.

## 10. Checks

- [ ] No indicator appears for a wait under about a second, and none flickers: it is delayed, then held for a minimum time
- [ ] Any wait over 10 s shows a determinate bar with an estimate and a way to cancel or leave
- [ ] No progress bar moves backwards or waits at 99%, and none reports work that has not happened
- [ ] A skeleton matches the layout that replaces it, with no shift when content arrives
- [ ] A busy control keeps its size, its name and keyboard focus, and ignores a second press
- [ ] Every status is readable in greyscale: a shape or icon plus a word, never colour alone
- [ ] A badge shows nothing at zero, and its count is part of its owner's accessible name
- [ ] After a failed save the interface says so, keeps the work and offers Retry
- [ ] Empty states use different words for nothing yet, nothing matching and all done, and never show during loading
- [ ] Error pages return the true status code, keep the navigation and name a next step
- [ ] Every reversible destructive action offers Undo both in a toast and in a lasting place
- [ ] An optimistic change that fails rolls back visibly, with a reason, where the change was made
- [ ] Status messages reach a live region that was in the DOM before the message, and none moves focus
- [ ] No feedback prompt appears at launch, during a task, or again after a refusal
