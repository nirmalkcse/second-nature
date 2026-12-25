# Progressive disclosure

*What to show first, what to keep one step away, how to keep the tucked-away things findable, and how to build each mechanism so that it works for everyone.*

[simplicity.md](simplicity.md) states the rule in a few lines and sets its limit: simplicity is not minimalism, and putting every function behind one icon is not simple. [components.md](components.md) has the overlay ladder. This file is the full treatment: the evidence for and against, how to choose the first level, every mechanism with its failure mode, and the markup. Step-by-step sequences are in [guidance.md](guidance.md), navigation structure in [navigation.md](navigation.md), and overlay construction in [components/overlays.md](components/overlays.md).

## Contents

1. What it is, and what the evidence supports
2. The cost: what is hidden is not found
3. Deciding what is primary
4. The mechanisms
5. Layers for novices and experts at once
6. Keeping tucked-away things findable
7. Disclosure in content
8. Disclosure in data
9. Building it accessibly
10. Anti-patterns
11. Checks

## 1. What it is, and what the evidence supports

Progressive disclosure shows the few most important options first and offers the larger, specialised set on request (Nielsen 2006). The print dialog is the standard example. It has a sibling that is often confused with it:

| | Progressive disclosure | Staged disclosure |
| --- | --- | --- |
| First view | The core features | Whatever the sequence needs first |
| Later views | Secondary features that most people skip | Things needed later, which may matter just as much |
| Movement | Hierarchical: down a level and back | Linear: next and back |
| Main gain | Learnability | A simpler step |
| Typical form | "Advanced", an overflow menu, an inspector | A wizard ([guidance.md](guidance.md)) |

| Evidence | What was done | Result | Grade |
| --- | --- | --- | --- |
| "Training wheels" (Carroll & Carrithers 1984) | A word processor with its advanced, error-prone functions blocked, against the full system; 12 first-time learners, six on each | Learners on the reduced system finished 26% faster and learnt more (Nielsen's 2006 summary). The control group spent almost a quarter of its time recovering from the error states the reduced system had blocked | B: very small samples, one product, the 1980s |
| Transfer (Catrambone & Carroll 1987) | A second study; learners then went on to the full system | 21% faster at first, and 52% faster on the advanced tasks, for those who had begun with the reduced set (Nielsen's 2006 summary) | B |
| The Minimal Manual (Carroll et al. 1987) | A manual cut to what the task needs, with error recovery, against a commercial one | More efficient learning in two experiments. In the first (19 learners) the minimal manual took 40% less learning time and its readers finished 2.7 times as many subtasks; in the second (32 learners) 58% more subtasks (the paper, read December 2026). The minimal manual was also a second draft, so the comparison is not clean | B |
| Practice (Nielsen 2006) | Usability testing across many products | Two requirements: the right split between levels, and an obvious way to the second. Designs with more than two levels "typically have low usability" | C |

What this supports, exactly: a smaller first set helps **newcomers** learn faster and keeps them out of error states, and it does not hold them back later. It does not show that hiding features helps people who already know the product, and it says nothing in favour of hiding what people need.

## 2. The cost: what is hidden is not found

- **Hidden navigation is used about half as often.** With 179 people on six sites, navigation behind a menu icon was used in 27% of cases on desktop against 48% when visible, and in 57% on mobile against 86% for a mix of visible and hidden links. Content discoverability fell by more than 20%; tasks took at least 39% longer on desktop and 15% longer on mobile; people rated them harder (NN/g 2016). Grade B: one study by a consultancy, but quantitative and consistent across devices.
- **Expert layers are not discovered by experience alone.** The title of a much-cited study states its finding: a failure to make the transition from menus and toolbars to keyboard shortcuts (Lane et al. 2005).
- **Settings are barely touched.** Of several hundred people who sent in their word-processor settings file, fewer than 5% had changed any setting at all (Spool 2011). Grade C: informal and self-selected, but repeated by its author over the years.
- **Why:** an option that is not visible is not among the things being considered. Recognition is cheap and recall is not ([cognition.md](cognition.md)), and people follow the label that predicts what they want ([psychology.md](psychology.md) section 6). Nothing behind an unlabelled icon gives off any scent.

The rule that follows: **show the common, reveal the rare, never hide the necessary.**

| Class | Test | Where it goes |
| --- | --- | --- |
| **Common** | Most people, most sessions | On screen |
| **Rare** | Few people, or seldom | One deliberate, labelled step away |
| **Necessary** | Needed to finish the task, to understand a cost or a consequence, to recover, or to leave | Visible or one plainly labelled step away, whatever its frequency. Never behind a gesture, a hover, an unlabelled icon or a second level |

The necessary set always includes: price and renewal terms, errors and status, undo, privacy and data controls, cancelling and deleting.

Each level also has a running cost. For someone who knows where the thing is, one more level is about 2.65 s per visit by the Keystroke-Level Model (think 1.35 s, point 1.1 s, click 0.2 s; `scripts/effort.mjs --compare`, [psychology.md](psychology.md) section 7). For someone who does not, the cost has no ceiling: they may never look.

## 3. Deciding what is primary

Rank by **how many people use it, how often, and what it costs them not to find it.**

| | Used by most, often | Used by few, or seldom |
| --- | --- | --- |
| **Costly to miss** (money, data, access, leaving) | First level, prominent | Visible and plainly labelled, even if quiet. Never buried |
| **Cheap to miss** | First level | One step away; two if truly rare |

- **Where the split comes from** (Nielsen 2006): task analysis, field study, frequency-of-use data and watching people. Opinion inside the team is not on the list.
- **Count people, not clicks.** "What share of active people used this in a month" is the question. A share of all events is distorted by a few people who use the product heavily.
- **The 80/20 caution.** Usage is uneven, but 80/20 is an illustration, not a measurement ([psychology.md](psychology.md) section 2), and the popular fifth is not the same fifth for each person. A feature one person in twenty uses daily is primary *for them*. So the first level serves the needs most people share, and the product lets the rest promote their own (section 5).
- **Working thresholds (estimate):** used by more than half of monthly-active people, first level; by a twentieth to a half, one labelled step; by fewer, a second level, search or the command palette. The necessary set ignores these thresholds.
- **A new feature has no data.** Place it by task analysis and a first-click test, not by launch enthusiasm, and review it after a month of use.
- **The first level must finish the common task alone** ([simplicity.md](simplicity.md) section 5). Test it: remove the second level entirely and ask a newcomer to complete the task.
- **Expect use to fall when something is tucked away,** by something like the halving above. If that fall is unacceptable, the thing is primary.

## 4. The mechanisms

Choose the lowest rung of the overlay ladder that works ([components.md](components.md) section 5). The "fails when" column is what to check in review.

**In place**

| Mechanism | Use for | Fails when |
| --- | --- | --- |
| Inline expand, "Show more" | The rest of a list or text the person is already reading | The label does not say how much more; the page jumps; position is lost on collapse |
| Truncation with expansion | Long names, descriptions, previews | The cut removes the part that tells items apart; expanding needs hover |
| `<details>` and summary | One independent block of optional detail | It holds something everyone needs; the summary is vague ("More info") |
| Accordion | Many sections, of which any one person needs a few | Sections must be compared; opening one closes another being read; three short sections are collapsed for tidiness |
| Tabs | A few parallel views of one object | They stand for steps; content must be compared across them; switching resets state |
| "Advanced" section | Options most people never change, with safe defaults | It becomes a junk drawer; something a common setup requires lives in it |
| Contextual toolbar on selection | Actions that apply only to a selection: formatting, bulk edits | Nothing signals that selecting reveals tools; the bar covers the selection |
| Empty-state teaching | The first action in an empty place | It is the only place the action is ever shown |
| Lazy section | Heavy content below the first view, loaded on approach | The layout shifts when it lands; find-in-page and anchors cannot reach it |

**Beside or above**

| Mechanism | Use for | Fails when |
| --- | --- | --- |
| Popover | A few controls or a detail, anchored to its trigger | It holds a whole task; it opens on hover only |
| Inspector or side panel | Properties of the selected thing, while the thing stays in view | It is closed by default on a wide screen; its content changes without the selection changing |
| Overflow ("more") menu | Secondary actions on a bar or a row | It holds the primary action, or the only route to delete or cancel; the button has no name |
| Hover reveal | A convenience on pointer devices: row actions, previews | It is the only path. Touch has no hover, a keyboard does not hover, and nothing signals that anything is there |
| Tooltip | The name of an icon; a shortcut hint | It carries information needed to act ([components.md](components.md) section 5) |
| Toggletip | A short explanation opened by pressing an "i" button | It is long enough to need a page, or holds controls (then it is a popover) |
| Drill-down | The next level of a hierarchy | There are more than two levels, no trail back, or no way to a sibling without going up |

**Over time, and for experts**

| Mechanism | Use for | Fails when |
| --- | --- | --- |
| Staged wizard | Dependent steps for newcomers ([guidance.md](guidance.md)) | The task is frequent, or the steps need comparing |
| Contextual hint, coach mark | One non-obvious thing, at the moment it would help | Shown at launch, in a sequence, or again after dismissal |
| Permission on demand | Camera, location, notifications at the moment of need ([flows.md](flows.md) section 5) | Asked at launch; no way to carry on after "no" |
| Settings with good defaults | Real differences in need ([simplicity.md](simplicity.md) section 6) | It is a decision the team should have made; the default is unsafe |
| Summary, then detail | Figures, records, logs (section 8) | The summary hides what qualifies it |
| Command palette | A searchable second layer over every command | It is the only path to anything |
| Keyboard shortcuts | A third layer, for frequent actions | They are not shown beside the commands they duplicate |

Rules for all of them:

- **The label names what is behind it:** "Delivery options", "12 more replies". Never a bare "More" where a noun is available.
- **At most two levels** (Nielsen 2006). If a third seems necessary, regroup or split the feature.
- **One mechanism per kind of thing.** If row actions sit in a trailing menu on one table, they do on every table.
- **Remember what the person opened,** per person and per place. Reopening the same section on every visit is a tax.
- **Opening never moves what they were looking at.** Expand downwards, hold the scroll position, and move focus only when a new context opens.

## 5. Layers for novices and experts at once

Shneiderman (2003) proposed multi-layer interfaces: newcomers begin at layer 1 with a small set of features, stay as long as they like, and move up when they choose. His examples were a word processor with 8 layers and a map with 3. It is a design proposal with examples, not a measured result (grade C). The measurements nearby:

- People given a personal layer holding only the features they had chosen, with the full interface one toggle away, reported being better able to navigate and to learn than with the commercial word processor's self-adapting menus (McGrenere, Baecker & Booth 2002). Grade B: small studies, self-report.
- Menus that adapted themselves were slower than static ones, and most of 27 participants preferred a menu they could adapt themselves (Findlater & McGrenere 2004). Grade B.

So the person moves things between layers. The system does not.

| Layer | Holds | Reached by |
| --- | --- | --- |
| 1 · Core | The common task, complete | Being on screen |
| 2 · Contextual | Tools for the current selection or state | Selecting, focusing, entering the state |
| 3 · Tucked | The rare and the advanced | A labelled step: a menu, an inspector, "Advanced", settings |
| 4 · Expert | Shortcuts, the command palette, bulk actions, automation | Keyboard and search. Each duplicates a path in layers 1 to 3 |

- **Show layer 4 from inside the others:** the shortcut beside the menu item and in the tooltip. Experts are newcomers who kept seeing the hint.
- **Let people promote:** pin, favourite, arrange their own toolbar. What they place then stays where they put it ([mental-models.md](mental-models.md) section 7).
- **A product-wide Simple/Advanced switch is a mode** ([mental-models.md](mental-models.md) section 6). Use one only if Advanced is a strict superset and nothing changes position between the two. Otherwise disclose section by section.
- **Never promote or demote by guessing at expertise.** A layout that changes itself destroys the position memory that makes experts fast.

## 6. Keeping tucked-away things findable

- **Signify that there is more:** a caret or chevron beside a noun, a count ("Show all 24"), an item clipped at a scrolling edge, a grabber, a named "more" button ([mental-models.md](mental-models.md) section 3).
- **Say how much.** "3 more" sets an expectation that "more" does not.
- **Make search reach it:** a settings search, a command palette that indexes every command including those inside menus, and find-in-page that opens collapsed text (section 9).
- **Hint just in time,** at the moment the hidden thing would have saved effort: after the third manual repetition, offer the bulk action (estimate). One hint at a time, dismissed for good, never blocking.
- **Announce a new feature politely:** at the feature's own location, once, small and dismissible. Never a modal or a carousel at launch. Keep a "What's new" that people can open themselves.
- **Teach in the empty state,** where the first action is the only thing to look at ([components.md](components.md) section 6).

The pushed alternative does not earn its place. With 70 people on four apps, those who read the tutorial succeeded at 91% and those who skipped it at 94% (no significant difference), and the readers rated the tasks harder (NN/g 2020). Grade B: simple apps, one study. NN/g's own conclusion is to avoid onboarding where possible and to prefer tips in context.

## 7. Disclosure in content

- **Inverted pyramid:** the conclusion first, then what supports it, then background. People sample a page ([psychology.md](psychology.md) section 3), so the heading and the first sentence must carry the point alone.
- **A summary is a complete answer, not a teaser.** "Read more" is for depth, never for the point.
- **Expand in place.** Keep the position, do not navigate for three more sentences, and make the link say what is there: "Read the full returns policy".
- **Truncate by lines, at a word boundary, with a visible way to see the rest** that works by touch and keyboard. Cut the middle when the end is what distinguishes (file names, paths, identifiers) (convention). Never truncate a price, a total, a date, or the one part that tells two items apart.
- **Never tuck away the terms that decide:** price, renewal, limits, what data is used. Putting them in an expander is a deceptive pattern ([flows.md](flows.md) section 9).
- **An FAQ accordion suits many independent questions.** If nearly everyone needs an answer, it belongs in the page or, better, in the design ([writing.md](writing.md)).

## 8. Disclosure in data

Shneiderman's information-seeking sequence (1996): overview first, zoom and filter, then details on demand.

| Step | In a dashboard or table | Rule |
| --- | --- | --- |
| Overview | The headline figure, then the trend, then the table ([simplicity.md](simplicity.md) section 10) | The overview alone answers "is anything wrong?" |
| Zoom and filter | Time range, facets, search, sort | Applied filters stay visible and removable; counts update |
| Details on demand | Row expansion, a side panel, a tooltip on a point | Detail opens beside the overview, not in place of it, so that rows can still be compared |

- **Never hide what qualifies a number:** the date range, the filters in force, the sample size, the unit, the word "estimated".
- **A value that exists only in a hover tooltip is hidden from touch and keyboard.** Give chart points focus, or put a table beside the chart ([dataviz.md](dataviz.md)).
- **Loading later is not disclosing.** A lazy section reserves its space and shows its shape ([performance.md](performance.md)).

## 9. Building it accessibly

| Need | Use |
| --- | --- |
| An optional block within content | `<details>` and `<summary>` |
| A control that shows and hides a region of an app | `<button aria-expanded>` with the region straight after it |
| Anchored floating content | The `popover` attribute |
| A decision that blocks everything else | `<dialog>` ([components.md](components.md) section 11) |

**`<details>`** gives the role, the state and the keyboard for nothing. As of December 2026:

- A closed `<details>` is searchable, and find-in-page opens it, in Chromium (from 97) and Firefox (from 139). Safari was not verified.
- `name` makes a group exclusive: Chrome 120, Safari 17.2, Firefox 130. It closes something the person opened, so use it only when the sections are alternatives.
- `::details-content` lets the panel animate: Chrome 131, Safari 18.4, Firefox 143. Without it the panel opens at once, which is an acceptable fallback.

**A custom disclosure** follows the ARIA Authoring Practices pattern: a real `<button>`; `aria-expanded` set to `true` or `false` on it; Enter and Space toggle. `aria-controls` is optional, so put the region immediately after the button in the document, where reading order continues into it. Focus stays on the button when the region opens. If focus is inside the region when it closes, move it back to the button. Keep the button's name constant and let `aria-expanded` carry the state (convention).

**`hidden="until-found"`** hides content but leaves it reachable by find-in-page and by fragment links: the browser fires `beforematch`, removes the attribute and scrolls to the match. As of December 2026 (MDN compatibility data): Chromium 102; Firefox 139, complete from 148; Safari 26.2, marked partial because the page does not scroll correctly to the match. A browser without it treats the attribute as plain `hidden`, so the button still works and only search is lost.

```html
<details class="more">
  <summary>Delivery options</summary>
  <p>Standard, two to three working days. Express, next day before noon.</p>
</details>

<h3><button type="button" aria-expanded="false" aria-controls="adv">Advanced settings</button></h3>
<div id="adv" hidden="until-found">
  <p id="adv-retries">Retries: three, ten minutes apart.</p>
</div>
```

```css
.more > summary { padding-block: var(--sn-space-3); cursor: pointer; }
.more > summary:focus-visible { outline: none; box-shadow: var(--sn-focus-ring); }
.more::details-content {
  opacity: 0;
  transition: opacity var(--sn-dur-base) var(--sn-ease-out), content-visibility var(--sn-dur-base) allow-discrete;
}
.more[open]::details-content { opacity: 1; }

/* Row actions: always visible on touch, revealed on hover or keyboard focus with a mouse */
@media (hover: hover) and (pointer: fine) {
  .row-actions { opacity: 0; transition: opacity var(--sn-dur-fast); }
  .row:hover .row-actions, .row:focus-within .row-actions { opacity: 1; }
}
```

```js
const button = document.querySelector('[aria-controls="adv"]');
const panel = document.getElementById('adv');

function setOpen(open) {
  button.setAttribute('aria-expanded', String(open));
  if (open) panel.removeAttribute('hidden');
  else panel.setAttribute('hidden', 'until-found');
}

button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
panel.addEventListener('beforematch', () => setOpen(true)); // opened by find-in-page: keep the button in step
```

- **Anything that appears on hover or focus** must be dismissible with Escape, stay while the pointer moves onto it, and persist until dismissed (WCAG 2.2, SC 1.4.13).
- **A toggletip** is a button that puts its text into a live region when pressed; Escape and a click elsewhere close it. Use it where a tooltip would be needed on touch.
- **After "Show more",** move focus to the first new item or announce the count politely, so that a screen-reader user knows something arrived (convention).
- **Under reduced motion** the panel opens with a fade or at once: no travel.

## 10. Anti-patterns

| Pattern | Why it fails | Instead |
| --- | --- | --- |
| "Mystery meat": unlabelled icons whose meaning appears only on hover | Every icon is a guess, and on touch there is nothing to hover | Labels; an icon alone only where it is universal ([components.md](components.md) section 3) |
| Everything behind one menu icon on a wide screen | Use and discoverability fall by tens of percent (section 2) | Show the top destinations; overflow only the rest |
| Hover-only actions | Invisible, and absent on touch and keyboard | Visible, or a trailing menu; hover as an addition |
| Cancelling, deleting the account, billing, privacy or export buried or unlabelled | People cannot leave or control cost, and regulators treat it as deceptive ([flows.md](flows.md) section 9) | Plainly named, at most two steps from the account screen (estimate), and found by search |
| "Advanced" as a junk drawer | No scent, and required things end up in it | Group by what people want to do and name each group |
| Three or more levels | People get lost moving between them (Nielsen 2006) | Regroup; split the feature |
| An accordion round what everyone reads | A click for nothing, and scanning gets harder | Headings and plain text |
| Menus that reorder themselves, or "most used" promoted in place | Position memory is destroyed, and it is slower (Findlater & McGrenere 2004) | A stable order, with a separate "Recent" |
| Gesture-only actions | Not discoverable, and not performable by everyone ([gestures.md](gestures.md) section 11) | A visible control as well |
| Required information in a tooltip or a placeholder | It vanishes, and touch cannot reach it | Visible text |
| Errors, warnings or status collapsed by default | The necessary, hidden | Open, and in the path of the task |
| A disclosure that forgets | The same section reopened on every visit | Persist it per person |

**Sources.** Nielsen 2006 ("Progressive disclosure"; "Training wheels user interface"); Carroll & Carrithers 1984; Catrambone & Carroll 1987; Carroll, Smith-Kerker, Ford & Mazur-Rimetz 1987; NN/g 2016 (Pernice & Budiu), 2020 (Kendrick); Lane, Napier, Peres & Sandor 2005; Spool 2011; Shneiderman 2003; McGrenere, Baecker & Booth 2002; Findlater & McGrenere 2004; W3C ARIA Authoring Practices (Disclosure); MDN, caniuse, Chrome and WebKit release posts for support. Cited from the standard literature without being re-read (unverified): Shneiderman 1996; the term "mystery meat" (Flanders 1998); the toggletip pattern (Pickering 2017); the `<details>` version numbers other than `hidden="until-found"`.

## 11. Checks

- [ ] With the second level removed, a newcomer can still finish the common task
- [ ] Nothing in the necessary set (price and renewal, errors, status, undo, privacy, cancel, delete) is behind a hover, a gesture, an unlabelled icon or a second level
- [ ] The first-level split is backed by usage counted per person, or by a task analysis for anything new
- [ ] No path is more than two disclosure levels deep
- [ ] Every disclosure label names what is behind it, and says how much where that is countable
- [ ] Nothing is reachable by hover alone: row actions show on touch and on keyboard focus
- [ ] Every shortcut and palette command duplicates a visible path, and the shortcut is shown beside that path
- [ ] Nothing in menus or toolbars reorders itself
- [ ] Each disclosure exposes its state (`<details>`, or `aria-expanded` on a real button) and works with Enter and Space
- [ ] Find-in-page reaches collapsed text in Chromium and Firefox, or the content is not collapsed
- [ ] Opening a section does not move the content above it or the scroll position
- [ ] Opened sections are still open on return
- [ ] No number is shown without its date range, filters and unit in view
- [ ] Hints appear one at a time, in context, and never again once dismissed
