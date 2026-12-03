# Product and app screens

*What each kind of screen inside an application is for, what goes on it in what order, the choices that decide whether it works, and how it usually fails.*

An anatomy is a starting structure, not a template: it records what people of that kind of screen nearly always need. Derive the real screen from the objects and flow ([flows.md §2 and §3](../flows.md)), then use the anatomy to check that nothing was forgotten. Public pages are in [marketing.md](marketing.md), shop screens in [commerce.md](commerce.md). Component specifications are in [components.md](../components.md) and its folder, sizes in [layout.md §10](../layout.md), navigation patterns in [navigation.md](../navigation.md). Not covered: game and spatial interfaces ([platforms/games-consoles-os.md](../platforms/games-consoles-os.md)).

## Contents

1. How to read an entry
2. Structure: shell, dashboard, list and detail, record
3. Making and changing: forms, settings, search, import and export
4. Streams: feed, inbox, kanban and calendar
5. Making things: editor and canvas
6. Beginnings: onboarding, the empty product, sign-in and recovery
7. People and money: profile, billing, admin, team and permissions
8. Devices: mobile structure, offline, tablet and multi-window
9. Checks

## 1. How to read an entry

Each entry has: **Job**, **Anatomy**, **Decisions**, **Evidence**, **States**, **Goes wrong when**, **Measure**. Evidence is graded **A** measured and replicated, **B** measured but narrow or industry-run, **C** a maxim from practice; "practice, not evidence" means widely recommended and never properly measured. Every screen also owes the eight states in [flows.md §4](../flows.md) (first run, loading, empty, partial, ideal, error, offline, not permitted); the entries list only what is particular to the screen.

## 2. Structure

### App shell

**Job.** Hold the person's place in the product, whatever they are doing.
**Anatomy.**
1. Navigation: a sidebar of 5 to 9 destinations (240 to 280 px expanded, 56 to 80 px as an icon rail) or a top bar on small products; on phones a bottom bar of 3 to 5 roots (layout.md, conventions).
2. A header strip for the screen's title, its main action and search.
3. The content region, the only part that scrolls.
4. An optional inspector or detail panel on the trailing side (320 to 400 px, convention) for properties of the selection.
5. Account, help and status in a fixed, predictable place.
**Decisions.** Nouns in the navigation (objects people think in), not features. Which things are global (search, create, account) and which belong to a section. Collapse order on narrow screens: inspector becomes a sheet or a pushed screen; sidebar becomes a rail then a drawer or tab bar; a two-pane layout becomes a stack ([layout.md §7](../layout.md)). The current location is marked, and the name of the place appears on the page. Persist collapsed state per person.
**Evidence.** Persistent visible navigation beats hidden: hiding it behind a menu button cut its use (27% of cases against 48% on desktop), lengthened tasks and raised rated difficulty in NN/g's test of 179 people on six sites (NN/g 2016: evidence B, one study). Large menus are fine when scannable; depth costs more than breadth (Larson and Czerwinski 1998: evidence B).
**States.** First run (few items, so the shell must not look empty), an item count of 0 or 10,000 in a navigation badge, a section the person cannot access (hide, or show disabled with a reason, not an error after the click), loading (the shell renders at once; only content shows skeletons).
**Goes wrong when.** The shell reloads on each navigation; nine levels of nesting; the sidebar scrolls independently of the content with no end marker; labels are internal module names; keyboard focus is lost on route change.
**Measure.** First-click correctness in a tree test; navigation to content ratio; use of search to reach a known destination (a sign navigation fails).

### Dashboard or home

**Job.** Tell me what needs my attention now and let me start the work.
**Anatomy.**
1. A one-line statement of state ("3 things need you", "All caught up").
2. What needs action, as a short list with the action on each row.
3. The two to five numbers this person is responsible for, each with its comparison and date range.
4. Recent work to resume.
5. One chart where a trend matters; further analysis lives on its own page.
**Decisions.** Decide who it is for: an operator wants a to-do list; an executive wants three numbers and what changed. Order by urgency, not by data availability. Every tile links to the thing behind it. Fewer widgets, larger. Let people configure only if defaults fail, since most never will (practice). Charts follow [dataviz.md](../dataviz.md): one question per chart, labelled directly, honest axes.
**Evidence.** Dashboards lead to the wall of tiles because every team adds one; the evidence is practice-level: Few's definition of a dashboard as the most important information on a single screen to achieve objectives, at a glance (Few 2006: C). Glanceable numbers need a reference (target, last period) to mean anything.
**States.** No data yet (show what will appear and how to connect it, not zeros), data late (say when it was last updated), a failed source (show the rest and mark that tile), huge numbers (abbreviate with the full value on focus).
**Goes wrong when.** Twelve equal cards with a big number and a small label; no date range; red and green only; auto-refresh that moves things as they are read.
**Measure.** Time to the first action; share of visits that start at the dashboard and end at a task; tiles clicked per visit (unclicked tiles go).

### List and detail

**Job.** Scan many items, pick one, see all of it, and move to the next without losing my place.
**Anatomy.** **Wide:** list on the leading side (320 to 440 px), detail beside it; selection persists in the URL; keyboard up and down moves through the list; the list keeps scroll position. **Narrow:** the list is a screen; the detail is a pushed screen with Back returning to the same scroll position. List rows: a primary line, one or two secondary facts, one status, never more than the person needs to choose.
**Decisions.** Two panes or full page: use two panes when people compare or triage many items (email, tickets), and full pages when each item is a task in itself. Row density is a choice (32 to 40 px desktop, 56 px or more on touch). Sort and filter state is visible and removable. Bulk actions appear after the first selection.
**Evidence.** Practice, not evidence for two-pane against full-page; the platform systems both document it as the canonical large-screen pattern (Material adaptive layouts, Apple HIG split views).
**States.** Nothing selected (a quiet prompt, or auto-select the first on wide screens), item deleted while open, an item updated by someone else, a very long list (virtualise or paginate; see [components/navigation.md](../components/navigation.md)), arriving by link to a detail inside a filtered list.
**Goes wrong when.** Back loses the filter; the selection resets on refresh; the detail pane is smaller than its contents; rows are all the same weight so nothing stands out.
**Measure.** Time to find and open a named item; items handled per session in triage.

### Record page

**Job.** See everything about one thing and act on it.
**Anatomy.** Title and identity (name, id, status); the primary action and a menu of others; key facts in a summary band; tabs or sections by what people want to do (overview, activity, files, related), with the most-used first; related objects as links; activity history with who did what and when; metadata (created, updated, owner) low.
**Decisions.** One screen with sections and anchors usually beats many tabs: tabs hide content and make search harder. Allow editing in place for single fields. Keep the status and its next valid action together. Show history so people trust changes.
**Evidence.** Object-oriented design (Prater; [flows.md §2](../flows.md)): practice. Tabs against a long page: practice, not evidence.
**States.** Archived or deleted (say so at the top, with restore), no access to a related object (show the name or a lock, not a hole), conflicting edits (show who is editing), partial data.
**Goes wrong when.** Fifteen tabs; actions scattered across sections; the status is a colour with no word; history is absent.
**Measure.** Time to complete the commonest task from the record; edit errors; reopen rate.

## 3. Making and changing

### Create and edit forms

**Job.** Capture or change an object's details with as little effort as possible.
**Anatomy.** Heading with the object name; fields grouped by meaning, one column; required fields first; a primary button naming the result ("Create project"); a secondary Cancel; autosave or an unsaved-changes indicator; validation per [forms.md](../components/forms.md).
**Decisions.** **Where:** a **full page** for long or complex objects and anything with its own URL; a **dialog or side sheet** for short forms of up to about five fields where context should stay visible; **inline** for a single value people change often (a title, a status). Create with a minimal first step, then let people fill the rest on the record (the object exists as soon as it has a name). Prefer undo after saving to a confirmation before it. Use dialogs sparingly: a dialog that contains a long form that scrolls is a page in disguise ([components.md §5](../components.md)).
**Evidence.** Form evidence is in [forms.md](../components/forms.md) and [flows.md §5](../flows.md). Placement (dialog against page): practice, not evidence.
**States.** Draft recovery after a crash, duplicate detection, save failed (keep every value), a required field that depends on another, an edit that another person made first.
**Goes wrong when.** Cancel discards without asking after twenty fields; a dialog covers the information needed to fill it in; the primary button says "Submit".
**Measure.** Completion rate, time, errors per field, abandonment by field.

### Settings

**Job.** Change how the product behaves for me, and find a setting I know exists.
**Anatomy.** Grouped by what the person wants to do (account, notifications, appearance, privacy, integrations), not by system component; a left list on wide screens and a list-then-detail on narrow; a search box when there are more than about 20 settings; each setting a label, a one-line explanation of what changes, and the control; dangerous actions in their own group at the bottom.
**Decisions.** Apply immediately with a visible result, and offer undo; use a Save button only for a group of linked values that cannot be partly applied. Show the effective default and a way to reset. Show who a setting affects (me, my team, everyone). Prefer fewer settings with better defaults. Danger zone: separate, with the object named and the consequence stated, and a deliberate gesture for the gravest ([flows.md §7](../flows.md)).
**Evidence.** Practice, not evidence; defaults are used by most people, so what is default is the real design (Mackay 1991, in a study of software customisation at one organisation, found most people changed few settings: evidence B, narrow and old).
**States.** A setting locked by an administrator (say by whom), a setting that needs a restart (say so), a change that applies slowly, a setting synced across devices.
**Goes wrong when.** A toggle needs a Save button somewhere else; labels describe the code; "Advanced" is a drawer of everything awkward; there is no search.
**Measure.** Search terms in settings (they reveal missing labels); support questions about "where is".

### Search results and filtering

**Job.** Find the item I have in mind, or narrow a large set to a workable one.
**Anatomy.** The field with the query kept; the result count; applied filters as removable chips; sort; the results, each showing why it matched (highlighted terms, the field matched); filters grouped by what people ask, with counts; pagination or load more.
**Decisions.** Typo tolerance and synonyms matter more than a clever ranking. Filters apply at once on desktop and in a batch on phones ([flows.md §7](../flows.md)). Offer recent and saved searches. Zero results: say what was searched, suggest a correction and the nearest broadening, and show how to remove each filter. Pagination or infinite scroll: see [components/navigation.md](../components/navigation.md).
**Evidence.** Baymard's benchmarks of e-commerce lists (2025) are summarised in [commerce.md](commerce.md) and generalise as practice: filters people expect, applied filters overview, sort. Search suggestions: [forms.md](../components/forms.md) (Baymard 2022).
**States.** Searching in progress (keep old results dimmed until new ones arrive), too many results (prompt to narrow), index lagging (say when it was updated), a permission-trimmed set (say some results are hidden).
**Goes wrong when.** The query is cleared on a filter change; the count is missing; zero results is a blank page; the filter list is a wall of 40 checkboxes.
**Measure.** Zero-result rate, query reformulation rate, click position of the chosen result.

### Import and export

**Job.** Move my data in or out safely and know what happened.
**Anatomy.** **Import:** pick or drop a file (with a sample or template) → map columns (with auto-matches and a preview of the first rows) → validate (a list of problems with row numbers and a way to fix or skip) → confirm with counts → progress → result report (created, updated, skipped, why), with an undo. **Export:** choose scope and format, a clear file name with the date, a progress state for large exports and an email or notification when ready.
**Decisions.** Dry-run before commit. Say what happens to duplicates. Keep the original file reference. Make exports complete enough to leave with (a right to portability under data protection law in many places).
**Evidence.** Practice, not evidence; each step follows the multi-step pattern in [flows.md §7](../flows.md).
**States.** Wrong encoding, a file too large, a partial failure, an import running in the background (let people leave and be told).
**Goes wrong when.** Errors are reported as "invalid file"; imports overwrite silently; the export omits fields or relationships.
**Measure.** Share of imports completed; rows failed per import; time from upload to done.

## 4. Streams

### Feed and timeline

**Job.** Catch up on what is new from the people and sources I follow.
**Anatomy.** A "new since you were last here" marker; items with the source, the time, the content and its action; a way to filter by source; a place that says "you are up to date" at the end of what is new.
**Decisions.** Chronological by default for anything people follow for news, since it is predictable; ranking only when the person can see and change it. Give **stopping points**: a defined end ("you have seen everything from today") instead of bottomless scroll; this serves the person and treats their time as theirs ([engagement.md](../engagement.md)). Do not auto-refresh above the reading position: show a "3 new" pill. Preserve position on return.
**Evidence.** Practice-level. The link between infinite scroll and longer sessions is measured on some platforms, but "more time" is not "more satisfaction", and well-being research is mixed (B, contested); this library designs for return because the product serves people, not because it is hard to leave.
**States.** Nothing new, a follow with no posts, a deleted item, a slow source, a very long gap (offer a digest).
**Goes wrong when.** Items shift under the finger; an unlabelled algorithm hides posts people asked for; there is no end.
**Measure.** Time to catch-up completion; share of sessions that end at the stopping point; satisfaction (asked after use, not during).

### Inbox and notifications

**Job.** Know what needs me, deal with it, and clear it.
**Anatomy.** A list sorted by when and by status, with unread marked by weight and a dot; each row with the source, a one-line summary and the time; actions on the row (done, snooze, archive) and by keyboard; a detail view or a link into the thing; grouped by type or thread; a settings link for what comes through.
**Decisions.** Zero is a state to reward quietly. Distinguish what needs action from what is information. Batch low-priority items. Let people mark read, snooze and mute at the source. Notification permission is asked in context, with the reason ([flows.md §7](../flows.md)). Badge counts show things needing action only.
**Evidence.** Interruptions cost more than the time they take. A laboratory experiment found interrupted tasks finished faster but with more stress, frustration and time pressure (Mark, Gudith and Klocke 2008: evidence B). The widely quoted "23 minutes" is not from that paper: it is the average gap before interrupted work was resumed in Gloria Mark's earlier field observation of office workers, as she reported it in a 2006 Gallup interview (evidence B, small samples; over-cited as a cost of refocusing, which it does not measure).
**States.** All clear, thousands of items (bulk archive), notifications off at the system level (say how to turn on), real-time arrival while reading.
**Goes wrong when.** Everything is urgent; read and handled are the same thing; badges never clear.
**Measure.** Time to inbox zero or to the last needed action; share of notifications acted on; mute and disable rates (a rising number says the product interrupts too much).

### Kanban and calendar views

**Job.** **Kanban:** see work by stage and move it. **Calendar:** see time and place things in it.
**Anatomy.** **Kanban:** columns named by stage with counts; cards showing the title, owner, one or two facts and a status; drag to move, with a keyboard alternative (a menu "Move to"); a way to add in a column. **Calendar:** day, week, month and agenda views; today marked; the current time line; events with title and time; create by clicking or dragging a range; an agenda list on phones.
**Decisions.** Drag always has a non-drag path (WCAG 2.2, SC 2.5.7 Dragging Movements, AA: documented). Limit visible columns before horizontal scroll and say how many are off screen. Calendar: week starts where the locale says ([internationalization.md](../internationalization.md)); handle time zones by showing the zone and not the offset; recurring events edit "this one, this and following, all".
**Evidence.** Practice, not evidence; the work-in-progress argument for column limits comes from lean practice (C).
**States.** An empty column (a labelled drop target), overlapping events, an all-day event, daylight saving changes, a very long list in one column.
**Goes wrong when.** Cards are draggable only by pointer; the month view cannot show events; times shown with no zone; moves cannot be undone.
**Measure.** Moves per task; time to schedule an event; errors from moving the wrong card (undo rate).

## 5. Making things

### Editor and canvas

**Job.** Make or change something, with direct control and no fear of losing work.
**Anatomy.** A central canvas; tools on a bar at the leading edge or the top; properties of the selection on the trailing side; layers or an outline; a status line (zoom, position, saved state); zoom with fit and reset; undo and redo with a history list for large documents.
**Decisions.** Direct manipulation first (select and move on the canvas), with properties for exactness. Keyboard shortcuts for every frequent action, shown in tooltips. Undo covers everything, including deletions and imports, across sessions where it can. Autosave with a visible saved or saving state. Multi-select and align. Zoom with the scroll wheel and pinch, and with keys. Show the cursor's job: the tool cursors change. Tool palettes stay quiet so the work is the loudest thing on screen.
**Evidence.** The principles of direct manipulation (Shneiderman 1983: evidence A in its core, continuous representation and rapid reversible actions) apply. Specific panel layouts: practice.
**States.** Large documents (render progressively), offline editing (queue and sync), simultaneous editors (cursors and presence), unsupported content, an unsaved draft after a crash.
**Goes wrong when.** Undo skips a step; a tool stays active with no sign; panels cover the canvas on a small screen; saved state is unknown.
**Measure.** Time to a first finished object; undo and redo rate (high may mean accidents); crash and data-loss reports (target zero).

## 6. Beginnings

### Onboarding and first run

**Job.** Get to the first real result fast, and learn by doing it.
**Anatomy.** The first screen asks at most one or two questions that change the experience, and then uses the answers visibly; the person lands in the working product with a sample or a prepared start; guidance sits in context (a hint on the empty state, a checklist the person can ignore); a way back to anything skipped. Full method: [guidance.md §7](../guidance.md).
**Decisions.** Value before commitment. No product tour before use. Offer skip everywhere. Real data or a labelled sample, not fake data pretending to be theirs. A checklist only if the steps are real tasks with real value and can be completed in any order.
**Evidence.** Product tours are mostly dismissed; evidence of effect is weak and mixed (practice; C). Showing progress with a head start raised completion in a field test (Nunes and Drèze 2006: evidence B, a single car-wash loyalty card experiment).
**States.** Invited versus self-signed (the invited person lands in the team's space), returning after a week, skipped everything, a wrong answer to a question (editable later).
**Goes wrong when.** Seven questions and a video before the first screen; a checklist with a progress bar the person cannot complete; a permission request at launch.
**Measure.** Time to first meaningful action; share who reach it in the first session; day-seven return.

### The empty product

**Job.** Show what this place is for and the one thing to do first.
**Anatomy.** A short statement of what will live here; a preview of what it looks like when filled (a real sample, labelled); one primary action; a secondary route (import, connect, invite); for filtered or searched emptiness, the reason and how to clear it.
**Decisions.** Distinguish four empties: never used, cleared by the person, nothing matches, and failed to load. Each has different words. Do not show charts of zeros. The empty state is the best onboarding screen there is ([flows.md §7](../flows.md)).
**Evidence.** Practice, not evidence.
**States.** Empty for a person who lacks permission to add (say who can), empty because a source has not synced yet (say when it will).
**Goes wrong when.** A cartoon and "Nothing here yet!"; the primary action is missing; zeros fill a chart.
**Measure.** Share who take the primary action from the empty state.

### Sign-in, sign-up, password reset and account recovery

**Job.** Get me in, or back in, securely, without making me prove myself repeatedly.
**Anatomy.** **Sign-in:** email field first, then the method (passkey prompt, platform sign-in, password with show button); remember the device; a plain "forgot password". **Reset:** ask for the email, say "if an account exists we have sent a link" (do not reveal), a link that expires with the reason shown if it does, a new-password page. **Recovery:** several routes (another factor, recovery codes, a verified contact), each tested before it is needed.
**Decisions.** Passkeys first where supported, passwords second ([forms.md](../components/forms.md) for NIST 800-63B-4). Allow paste and password managers; WCAG 2.2 SC 3.3.8 Accessible Authentication (AA, documented) forbids a cognitive test as the only route. Keep people signed in on their own devices. Rate-limit without punishing the real owner. Lockouts explain what to do. Second factors: offer a non-SMS option.
**Evidence.** NIST guidance (July 2025) is the strongest source: favour length, drop composition rules and forced rotation (A as policy research, documented). Account recovery is the weakest link in practice (C).
**States.** Account does not exist (same words as wrong password where the risk matters), device lost, locked, expired link, offline, shared device.
**Goes wrong when.** Reset links expire in minutes; the new password page rejects the manager's password; "security questions"; recovery needs a support ticket for a lost phone.
**Measure.** Sign-in success first try; reset completion; recovery time; support tickets about access.

## 7. People and money

### Profile and account

**Job.** Show who I am to others and manage the details of my account.
**Anatomy.** Public profile (name, photo, short text) separate from private account (email, password, sessions, connected sign-ins, data); each field editable in place; a preview of how others see it; a list of devices and sessions with sign out; delete and export under privacy, at the bottom.
**Decisions.** Say what is visible to whom. Verify an email change before applying it and notify the old one. Deleting an account states what is lost and when, and offers export first.
**Evidence.** Practice, not evidence; data-subject rights (access, portability, erasure) are documented in GDPR Articles 15 to 17 and 20.
**States.** No photo (initial on a colour), a long name, a name in another script, a pending verification.
**Goes wrong when.** Public and private details are mixed; deletion requires emailing support; the profile photo crop is fixed and cuts faces.
**Measure.** Profile completion where it matters; account deletion that was abandoned (a sign of unclear consequences).

### Billing and subscription management

**Job.** See what I pay, change it, and stop it, as easily as I started.
**Anatomy.** Current plan and price, the next charge with date and amount; payment method with expiry and a way to update; usage against limits; plan change with the effect shown before confirming (proration stated); invoices to download; billing details and tax number; **cancel** in the same place as upgrade, within a few steps, with the end date and what happens to data stated.
**Decisions.** Cancellation by the same channel as sign-up. One retention offer at most; then let go. Show the end-of-term date and let people use what they paid for. Remind before a trial converts and before an annual renewal. The EU requires a prominent online withdrawal function, available throughout the statutory withdrawal period, for contracts concluded online from 19 June 2026 (Directive (EU) 2023/2673, adding Article 11a to the Consumer Rights Directive; reported from law-firm summaries; national implementation varies). The UK's subscription rules under the DMCC Act have been postponed more than once and are expected in 2027 (reported: check the date). In the US the FTC's click-to-cancel rule was vacated by the Eighth Circuit on 8 July 2025; the FTC reopened the rulemaking in 2026, and ROSCA and state automatic-renewal laws still apply (reported). See [flows.md §7 and §9](../flows.md).
**Evidence.** Regulatory direction, not usability research. Dark-pattern taxonomies (Gray et al. 2018; FTC 2022 report) classify obstruction of cancellation as deceptive.
**States.** Payment failed (say what happens and give time to fix), plan limit reached, a paused account, a team plan where only an owner can change billing.
**Goes wrong when.** Cancel requires a phone call; a modal asks five times; the price in the confirmation differs from the page; a charge date is unclear.
**Measure.** Cancel completion without contact; failed payment recovery; support contacts about billing.

### Admin tables

**Job.** Find, compare and change many records quickly.
**Anatomy.** A toolbar (search, filters, view, bulk actions, create, export); a table with a sticky header and a sticky first column, sortable columns, row selection, row actions, and a footer with counts and paging; saved views; a side panel for the row's detail.
**Decisions.** Right-align numbers; left-align text; one unit per column; sensible default columns with a column chooser; keep row heights (32 to 40 px desktop, with a comfortable option); keyboard navigation and focus on the selected row; show sort state; bulk actions announce their scope ("12 selected, 40 more match") with undo. Details in [components/data.md](../components/data.md).
**Evidence.** Practice, not evidence; numeric alignment follows reading comparison of digits (typography practice, C).
**States.** Loading (skeleton rows), empty set, a filter that removes everything, huge sets, a row changed by someone else, a failed bulk action (report which rows).
**Goes wrong when.** Header scrolls away; selection is lost on paging; bulk delete has no scope or undo; columns cannot be resized or hidden.
**Measure.** Time to find a record; bulk-action errors; saved view use.

### Team and permissions

**Job.** Add and remove people and control what they can do.
**Anatomy.** A members list (name, email, role, last active, status) with invite and filter; roles shown with a plain description of what each can do; a permission matrix or per-object sharing; pending invitations with resend and revoke; ownership transfer; an audit log.
**Decisions.** Few roles with clear names beat many custom ones; start with least privilege. Show the effective permission and why (inherited, direct). Inviting takes an email and a role, nothing else. Removal states what happens to the person's work. Warn before removing the last admin. A person without access sees what they lack and whom to ask ([flows.md §4](../flows.md), "Not permitted").
**Evidence.** Practice, not evidence.
**States.** An invitation to an existing account, expired invitations, a person in several teams, external guests (marked).
**Goes wrong when.** Roles are described by internal names; the matrix has 60 unexplained checkboxes; removal orphans content.
**Measure.** Time to invite and have the person working; permission-related support requests; access errors per week.

## 8. Devices

### Mobile app structure

**Job.** Let one hand reach the main things, and let people go deeper and return.
**Anatomy.** **Tab roots:** three to five destinations in a bottom bar (Material's navigation bar is documented for three to five; the iOS tab bar for five or fewer on iPhone). **Stacks:** each tab holds its own stack, with Back and the position kept when switching tabs. **Modals:** for a self-contained task (compose, create, confirm), with a clear way to close and a title. **Search:** on iOS, a search field in the navigation bar that appears by pulling down on a list, or a dedicated Search tab at the trailing end of the tab bar in current iOS (Apple HIG; reported from the guidelines, check the current text); on Android, a search bar at the top of the screen that opens a full-screen search view (Material 3).
**Decisions.** Use platform controls ([platforms/apple.md](../platforms/apple.md), [platforms/cross-platform.md](../platforms/cross-platform.md)). Primary actions within thumb reach. The system back gesture works everywhere. Do not hide the main navigation behind a hamburger. Deep links open the right place with the stack built beneath. Sheets resize. Respect safe areas.
**Evidence.** Hidden navigation reduces use (NN/g 2016: B). Grip: 49% of observed phone use was one-handed, and people change grip constantly (Hoober 2013, an observation of 1,333 people in the street: evidence B, informal). His later touch studies put the most accurate taps at the centre of the screen and the least at the edges, so reach is a tendency and not a fixed zone (Hoober 2017; see [gestures.md](../gestures.md)).
**States.** Notification cold start, a rotated device, large text, a state restored after the system killed the app, a link to content that needs sign-in.
**Goes wrong when.** Two navigation systems at once; tabs that reset on tap; modals that nest; a custom back button that behaves differently.
**Measure.** Task success with one hand; crash-free start; share of sessions starting from a deep link.

### Offline and sync status

**Job.** Keep working when the connection fails and trust that nothing is lost.
**Anatomy.** A quiet indicator for connection and sync (online, offline, syncing, last synced at), a visible queue for pending changes, a per-item mark where an item is not yet sent, a way to retry, a conflict screen showing both versions side by side with a choice.
**Decisions.** Save locally first. Say what works offline and what does not. Keep the indicator out of the way until the state matters. Resolve conflicts by merge where possible, otherwise show both. Never discard a pending change silently.
**Evidence.** Practice, not evidence; the standards for feedback timing are in [feedback.md](../feedback.md).
**States.** Slow (not offline), captive portals, a long offline period, storage full, signed out while offline, sync paused on battery saver.
**Goes wrong when.** Actions fail with no message; the spinner never ends; the queue is invisible; sync overwrites newer work.
**Measure.** Data-loss reports; conflicts per thousand edits; time to sync after reconnection.

### Tablet and multi-window layouts

**Job.** Use the extra room for work, and survive being resized by the system.
**Anatomy.** Adaptive layouts, not stretched phones: list and detail side by side, a supporting pane, a persistent sidebar; a content width cap for reading; support for resizing a window continuously; multiple windows or instances of the same document; drag and drop between apps; keyboard and pointer support.
**Decisions.** Design to window size classes, not device names. Android documents compact (under 600 dp), medium (600 to 839 dp) and expanded (840 dp and up) width classes, with large and extra-large classes above them (Android adaptive guidance; from memory: check the current page). Since iPadOS 26, iPad apps open in freely resizable, overlapping windows, alongside Stage Manager; Split View and Slide Over belong to the earlier model (reported: check the current Apple HIG for which modes remain). Test at the narrowest and widest, in both orientations, with the keyboard shown. Do not assume a fixed orientation or a full screen.
**Evidence.** Platform documentation, not research.
**States.** Window shrinks to phone width mid-task, external display, split with another app, a pointer attached or removed.
**Goes wrong when.** The phone layout is centred with margins; popovers anchor to nothing after a resize; content under a floating keyboard.
**Measure.** Layout checks at each size class in CI screenshots; task success in a split window.

## 9. Checks

- [ ] The shell keeps navigation, the title and the primary action in place across screens, and collapses by a stated order on narrow screens
- [ ] The dashboard's first element says what needs the person, and every tile leads somewhere
- [ ] List and detail keep the selection and scroll position on Back and in the URL
- [ ] Create forms ask the minimum; saved values survive a failed save
- [ ] Settings apply at once, are grouped by task, and the danger group is separate
- [ ] Search shows the query, the count and removable filters, and zero results offers a next step
- [ ] Feeds and lists have a stopping point and do not move under the reading position
- [ ] Every drag has a keyboard or menu alternative
- [ ] Onboarding gets to a first real result with at most two questions
- [ ] Each empty state says why it is empty and offers one action
- [ ] Sign-in supports paste, password managers and a non-cognitive route; reset does not reveal whether an account exists
- [ ] Cancelling is as easy as signing up and says what happens to data
- [ ] Permission errors say who can grant access
- [ ] Offline changes are queued, visible and never discarded silently
- [ ] Layouts were checked at compact, medium and expanded widths
