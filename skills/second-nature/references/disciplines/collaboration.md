# Collaboration: designing for groups

*Building products that several people use together: presence and awareness, multiplayer cursors and selection, comments and threads, mentions, permissions and sharing, conflict and merge as people see it, notifications for groups, version history, the social costs that sink group tools, and the list of components to build.*

A tool for one person is judged by whether it does the job; a tool for a group is also judged by whether the group can see, trust and coordinate with each other through it. The principles behind this file are entries in [principles/relating.md](../principles/relating.md) (workspace awareness, social translucence, grounding, Grudin's challenges, diffusion of responsibility); this file turns them into specifications. Component status is tracked in [components/inventory.md](../components/inventory.md) section 12; chat messages and avatars are specified in [components/content.md](../components/content.md); the wider effects of group features at scale are [systems-thinking.md](systems-thinking.md). Not covered: sync engine implementation, community moderation policy, and video calling.

## Contents

1. Choosing the collaboration model
2. Presence and awareness
3. Multiplayer cursors and selection
4. Comments and threads
5. Mentions and assignment
6. Permissions and sharing
7. Notifications for groups
8. Conflict and merge as people see it
9. Version history
10. Social costs and adoption
11. What to build
12. Checks

## 1. Choosing the collaboration model

| Situation | Model | Why |
| --- | --- | --- |
| Several people shaping one artefact at the same time (a canvas, a document, a board) | Real-time co-editing with presence | Seeing each other work removes most coordination talk (section 2) |
| People reviewing work others made | Asynchronous comments and suggestions on the object | Review needs anchoring and a record, not live cursors |
| One person changes, others approve (contracts, code, published pages) | Draft, request review, approve, publish | Accountability needs a clear author and a gate |
| Large binary assets or regulated records | Check-out and lock, with visible lock owner | Merging is impossible or not allowed; a visible lock prevents lost work |
| Mostly solo work that is sometimes shared | Single-user tool with sharing, comments and history | Group features used rarely must stay out of the way until needed (Grudin 1994) |

- **Make the tool useful to one person first.** A group tool that is empty until everyone joins fails on critical mass (section 10).
- **Choose the model per object, not per product:** a design file can be co-edited live while its published library goes through review.

## 2. Presence and awareness

Awareness is an understanding of what others are doing that gives context to your own work (Dourish and Bellotti 1992). Their study of a shared editor found groups coordinated well when the system showed each person's activity in the shared workspace itself, gathered passively, so nobody had to report what they were doing; explicit messaging and fixed roles cost more and fit worse. Gutwin and Greenberg (2002) broke workspace awareness into elements, each a question a collaborator asks. Grade C for both: descriptive frameworks from observation, with lab studies by the same groups showing awareness widgets helped on some tasks.

| Question | Element | Show it with |
| --- | --- | --- |
| Is anyone here? Who? | Presence, identity | Avatar stack in the header; names on cursors |
| Who did that? | Authorship | Name tag on the cursor or selection while editing; author on each change in history |
| What are they doing, and toward what? | Action, intention | Live cursor movement; mode or tool shown on the cursor; "typing" or "editing" state |
| Which object are they on? | Artefact | Selection outline in their colour; avatar beside the object |
| Where are they, and what can they see? | Location, view | Cursor position; viewport rectangle on a minimap; "follow" to see their view |
| What happened while I was away? | History of actions, artefacts, events | Activity log; changes marked since my last visit; version history (section 9) |

They name three ways people pick up awareness: from watching bodies act (consequential communication), from objects changing as they are moved (feedthrough), and from deliberate talk and gesture (intentional communication). Design for all three: live cursors and selections carry the first, animated changes carry the second, and comments, pointing and "spotlight" carry the third.

**Placement.** Show awareness where it happens (on the canvas, at the object) in preference to a separate panel, because people can then use their ordinary skill at watching others work (Gutwin and Greenberg 2002, "situated and literal"). Use a separate panel for what the canvas cannot hold: who is present off-screen, and history.

**Rules**

- **Presence shows coarse state, not surveillance.** Active, idle, away, with time since last seen rounded ("active 5 min ago"); never keystroke counts or time-on-document reports to managers. Visibility with accountability, not monitoring ([social translucence](../principles/relating.md#social-translucence)).
- **Tell people what others can see of them.** A line in the share sheet or the avatar menu: "Others in this file see your cursor and selection."
- **Mark idle after a few minutes of no input** (convention: 2 to 5 min) and remove a person from the stack when the connection drops, so the stack is never a list of ghosts.
- **Avatar stack:** three to five faces then "+N", ordered by most recently active; the specification is the avatar group in [components/content.md](../components/content.md) section 3. Each avatar opens a menu: follow, go to their location, view profile.

## 3. Multiplayer cursors and selection

| Part | Specification | Reason |
| --- | --- | --- |
| Colour | One stable colour per person from their id; at least 3:1 against the canvas (WCAG 2.2, SC 1.4.11) | Stable colour lets people track a person across sessions; 3:1 is the floor for interface parts |
| Never the accent or a status colour | Collaborator hues avoid the product accent, red error and green success | Otherwise a cursor reads as a selection state or an alert |
| Name tag | Pill beside the pointer in the person's colour, label at 4.5:1; fades after about 2 to 3 s still, reappears on move (convention) | Identity when it matters, without covering content |
| Smoothing | Interpolate between network updates every frame; never jump | Real-time movement lets observers predict what a person will do (Gutwin 2000, cited in Gutwin and Greenberg 2002) |
| Update rate | Send positions throttled (convention: 15 to 30 per second) and interpolate on receipt | Bandwidth stays flat as the group grows; motion still looks continuous at 60 to 120 Hz |
| Selection | Outline in the person's colour with their name at a corner; content stays editable by others unless the model locks (section 8) | Shows the artefact element of awareness without blocking |
| Text cursor | Caret and highlight in the person's colour, name flag above the caret | Same as above, for documents |
| Crowding | Over about 8 to 10 live cursors, show cursors only near the viewer's viewport and summarise the rest in the avatar stack (estimate) | A flood of cursors is noise |
| Quiet mode | A toggle to hide others' cursors; presence remains in the stack | Focus work and presenting need a still canvas |
| Follow | Click an avatar to follow their viewport; any input of your own stops following | Shared view on demand ("view slaving" in Gutwin and Greenberg's terms) |
| Reduced motion | Keep live positions; drop trails, bounces and animated name tags | Position is information, decoration is not |
| Screen readers | Announce joins, leaves and edits to the focused object through a polite live region; do not announce cursor movement | Movement would flood the reader; changes to what the person is working on matter |

```js
// Stable collaborator colours and frame-rate independent cursor smoothing.
// Tested in Node against assets/color.js (adjust the import path to your project).
import { toHex, ensureContrast, onColor } from './assets/color.js';

export function presenceColour(id, canvas = '#ffffff') {
  let h = 2166136261;                                   // FNV-1a hash of the id
  for (const ch of String(id)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  const hue = ((h >>> 0) % 12) * 30 + 15;               // 12 hues, 30° apart
  const fill = toHex(ensureContrast({ l: 0.62, c: 0.17, h: hue }, canvas, 3)); // 3:1 for interface parts
  return { fill, label: onColor(fill) };                // name-tag text at 4.5:1
}

// Call every animation frame with the elapsed time; halfLifeMs sets how quickly it catches up.
export function follow(current, target, dtMs, halfLifeMs = 40) {
  const k = 1 - 2 ** (-dtMs / halfLifeMs);
  return { x: current.x + (target.x - current.x) * k, y: current.y + (target.y - current.y) * k };
}
```

Twelve hues collide once a group passes twelve people; if two people present share a colour, shift the later one to the next free hue for that session.

## 4. Comments and threads

| Decision | Rule | Why |
| --- | --- | --- |
| Anchor | Attach each thread to a text range or a point on an object, and move it with that content as others edit | A comment that floats free of its subject is read wrongly |
| Orphans | If the anchored content is deleted, keep the thread, mark it "on deleted content" and show a quote of what it was on | Deleting text must not delete the conversation about it |
| States | Open, resolved, reopened; resolving hides from the canvas but keeps it in a filter | Review needs closure without losing the record |
| Who resolves | Anyone with comment rights, recorded with name and time | Waiting for one person to resolve blocks the group |
| Suggestions | Offer a suggest mode where edits appear as proposals that the author or an editor accepts or rejects; Google Docs lets commenters suggest edits (Google Drive Help, as of December 2026) | Reviewers can propose wording without the right to change the original |
| Placement | Pins or highlights on the canvas, threads in a side panel on wide screens and a sheet on phones | Situated awareness on the object, room to read in the panel |
| Filters | Open, resolved, mentions of me, assigned to me, by person | A long review is unmanageable without them |
| Reactions | Offer a small set for acknowledgement ("seen", agreement) | A reaction grounds a message without adding a reply ([common ground](../principles/relating.md#common-ground-and-grounding)) |
| Editing | Show "edited" with time; keep the edit history for the author and admins | A changed comment can change the meaning of replies |

- **Threads are flat with one level of replies** (convention); deep nesting hides answers.
- **Keyboard:** a shortcut to comment on the selection, Tab into the thread, Escape back to the anchor; each pin is a button named with the author and the first words.

## 5. Mentions and assignment

- **Typing @ opens a people picker** that filters as you type: a combobox with listbox semantics, Up and Down to move, Enter to insert, Escape to close; the person picker and mention components are on the list to build (section 11).
- **Mention only people who can see the object.** If the person lacks access, say so in the picker and offer to share, with the role chosen; never grant access silently through a mention.
- **A mention notifies; an assignment makes an owner.** Google Docs turns a mention into an action item when the commenter ticks "Assign to", and the assignee gets an email (Google Docs Help, as of December 2026). Give each request one named owner, because requests sent to several people are left for someone else ([diffusion of responsibility](../principles/relating.md#diffusion-of-responsibility-bystander-effect-social-loafing), grade A).
- **Show assignment status** in the thread and in the assignee's list: assigned, done, reassigned, with names.
- **Group mentions (@team, @everyone) cost every member's attention,** so they follow the rules in section 7.

## 6. Permissions and sharing

A role ladder in common use (Google Drive Help, as of December 2026): **Viewer** can open and read; **Commenter** can also comment and suggest; **Editor** can change, add, move and delete; ownership is separate and can be transferred. General access is Restricted (named people only), the organisation, or anyone with the link.

| Decision | Rule | Why |
| --- | --- | --- |
| Default access | Restricted to named people | Least privilege; widening is a choice, narrowing after a leak is too late |
| Visible state | Show the current access on the object itself ("Only you", "Shared with 4", "Anyone with the link") | People forget what they shared; the state must be visible where they work |
| Going public | Confirm before link-sharing or public access, naming what it means ("Anyone with the link can view, no sign-in needed") | The consequence is large and hard to reverse once the link spreads |
| Re-sharing | Say whether editors can share; Drive lets editors change permissions by default and lets owners turn that off | Re-sharing is how access spreads beyond the owner's intent |
| Inheritance | When access comes from a folder or space, say so and link to where to change it | Otherwise people cannot find why someone has access |
| Expiry | Offer an end date for guests and contractors | Access outlives the reason for it |
| Downloads | Allow owners to restrict download, print and copy for viewers and commenters, and say that this does not stop screenshots | Honest about what a restriction can do |
| Requests | People without access can request it; the owner gets one notification with approve and deny, role preset to the lowest | Keeps the owner in control without blocking the requester |
| Revocation | Takes effect at once; open sessions lose access on their next sync and see why | Half-revoked access is a breach |
| Audit | Owners and admins can see who has access and recent access changes | Accountability for sensitive material |

**Share dialog anatomy:** an invite field (people picker) with a role select beside it; an optional message; the list of people with access, each with role and remove; general access with its plain explanation; a copy-link button that states what the link grants. Check every flow against the norms of the context the information came from ([contextual integrity](../principles/relating.md#contextual-integrity)); privacy design in depth is [responsibility/privacy-security.md](../responsibility/privacy-security.md).

## 7. Notifications for groups

| Rule | Why |
| --- | --- |
| Notify the people a change is for: the mentioned, the assigned, thread participants, the owner. Never the actor about their own action | Everyone else learns through presence and history when they return |
| Collapse bursts: "Ana and 3 others edited Q3 plan" once, not twenty times | Edits come in bursts; each alert spends attention ([alert fatigue](../principles/attending-remembering.md#habituation-and-alert-fatigue)) |
| Default non-urgent group activity to a digest; immediate only for mentions, assignments and replies to the person | Batching three times a day improved attention and sense of control in a field experiment (Fitz et al. 2019, grade B); see [systems-thinking.md](systems-thinking.md) section 8 |
| Show the sender the reach of a broadcast before it goes ("This notifies 240 people in 6 time zones") | The cost of @everyone falls on others; Slack asks the sender to confirm channel-wide mentions in larger channels and lets admins restrict who may use them (Slack Help, as of December 2026) |
| Offer an "active members only" broadcast | Slack's @here reaches only people currently active, sparing those offline |
| Respect each recipient's time zone and quiet hours; queue until morning | A team tool is not an emergency pager unless it is set up as one |
| Per-object follow and mute | People need to leave a busy thread without leaving the group |
| Each notification links to the exact place, scrolled and highlighted | A notification that drops people at the top of a document wastes the cue |

Shared attention is a commons: design the cost into the act of spending it ([tragedy of the commons](../principles/relating.md#tragedy-of-the-commons-and-social-traps)). The notification centre component is in [components/feedback.md](../components/feedback.md) section 5.

## 8. Conflict and merge as people see it

Three families of technique keep copies in step. People do not care which is used; they care what happens to their work.

| Technique | How it behaves | Example on record |
| --- | --- | --- |
| Locking | One editor at a time; others wait or work on a copy | Check-out in document management systems |
| Operational transformation | A server orders edits and transforms concurrent ones so both apply | Google Docs (reported) |
| CRDTs and similar | Each copy can change independently, offline too, and copies converge when they sync, with no central decision | Libraries such as Yjs and Automerge |
| Server-authoritative, per property | The server orders events; for the same property on the same object, the last write it receives wins | Figma: "inspired by" CRDTs but centralised, not true CRDTs (Wallace 2019, Figma blog) |

**What people see, and the rule for each**

| Case | What can happen | Rule |
| --- | --- | --- |
| Two people set the same property at once | One value wins entirely; in Figma's design, simultaneous edits to one text value do not merge | Show who changed it last, and make the loser's value one undo or one history step away |
| Two people type at the same place | Some text algorithms interleave the two insertions character by character (Kleppmann et al. 2019; most surveyed algorithms showed it, Weidner and Kleppmann 2023) | Choose an engine documented to avoid interleaving; test with two clients typing at one position |
| Offline edits return | Figma reapplies offline edits on top of a fresh copy on reconnect | Say "Synced 14 changes made offline"; flag any that were overwritten, with a link to each |
| One deletes what another is editing | Edits vanish with the object | Warn the deleter that someone is in it; keep the object restorable from history |
| Local change not yet confirmed | Incoming older values could flicker over it; Figma discards conflicting server changes until the local one is acknowledged | Never let a value visibly flip back and forth |
| Undo | Undo must not remove other people's work | Undo affects only the person's own changes; Figma's stated test is that undoing a lot, copying, then redoing to the present leaves the document unchanged |
| Structured fields (a date, a status, an amount) | Silent last-writer-wins can lose a decision | Detect the conflict and show both values with names, and ask |

- **Never lose work silently.** Every overwritten value is recoverable from history, and the person whose value lost is told once.
- **Show sync state:** connected, syncing, offline with local changes, error; the offline and sync indicators are specified in [components/feedback.md](../components/feedback.md) section 4.

## 9. Version history

- **Save automatically and continuously,** grouping changes into versions by session and time (convention: a version per editing session or per period of inactivity), so people never manage saves.
- **Attribute every change** to a person, and colour changes by author in the history view.
- **Let people name a version** ("Sent to client 3 March") and filter to named versions; named points are what people look for later.
- **Compare** any two versions with additions and removals marked by author.
- **Restoring is non-destructive:** it creates a new version from the old one, so the restore can itself be undone. Offer restoring a part (one page, one layer) as well as the whole.
- **State retention** ("History is kept for 30 days on this plan") wherever history is shown, because people assume it is forever.
- **Respect deletion:** when a person deletes content for privacy or legal reasons, offer to purge it from history too, with the consequence stated.

## 10. Social costs and adoption

Grudin (1994, *Communications of the ACM* 37) set out eight reasons group tools fail. Grade C: case analysis, borne out by decades of rollouts.

| Challenge | What goes wrong | Design response |
| --- | --- | --- |
| Who does the work, who benefits | Some must enter data so others gain (shared calendars that help the organiser) | Fill shared data from work people already do; give the contributor a direct return |
| Critical mass | Useless until most of the group joins; free riding stalls it | Useful solo; import existing content; invite flows that show value before sign-up |
| Social and political factors | Tools expose things groups keep unspoken (priorities, availability) | Let people keep coarse or private states; do not force public rankings |
| Exception handling | Real work runs on improvisation the tool does not allow | Allow overrides with a note; avoid rigid workflows |
| Rarely used features | Group features are used less often than solo ones | Keep them unobtrusive but findable; build them into the tool people already use |
| Evaluation is hard | Group effects take weeks and many people to show | Field pilots over weeks with whole teams, not lab sessions with individuals |
| Intuition fails | Managers judge by tools that help managers | Test with the people who do the extra work |
| Acceptance must be managed | Rollout decides success | Pilot groups, onboarding for the team, follow-through after launch |

**Other costs to design against**

- **Read receipts and presence create pressure to respond.** Make them reciprocal and optional, and let people appear offline.
- **Visible contribution can turn into ranking.** Show activity to help coordination, not leaderboards of people; most members of most groups contribute little and that is normal ([participation inequality](../principles/building.md#participation-inequality-90-9-1)).
- **Live editing in front of others is exposing.** Offer private drafts and a "working alone" space inside a shared file.

## 11. What to build

From [components/inventory.md](../components/inventory.md) section 12 and related rows, with the status recorded there (as of December 2026):

| Component | Status here | Build to |
| --- | --- | --- |
| Avatar and avatar group (presence stack) | Partial: [components/content.md](../components/content.md) section 3 | Section 2: idle state, ordering, menu with follow and go to |
| Multiplayer cursors and selections | No | Section 3, with the code above |
| Comment thread on an object | Partial: chat thread in [components/content.md](../components/content.md) section 6 | Section 4: anchoring, orphans, resolve, filters, suggest mode |
| Reactions | No | A short fixed set, counts with names on hover and focus, toggled by the same control |
| Mentions and people picker | No; people picker partial | Section 5: combobox, access check, assign |
| Share and permissions dialog | No | Section 6 anatomy |
| Notification centre, status and sync indicators | Yes: [components/feedback.md](../components/feedback.md) sections 4 and 5 | Section 7 rules for group events |
| Activity log and version history | No entry | Section 9: timeline by author, compare, named versions, restore |

**Sources.** Dourish and Bellotti, "Awareness and coordination in shared workspaces", CSCW '92; Gutwin and Greenberg, *Computer Supported Cooperative Work* 11 (2002); Erickson and Kellogg, *ACM TOCHI* 7 (2000); Grudin, *Communications of the ACM* 37 (1994); Wallace, "How Figma's multiplayer technology works", Figma blog (2019); Kleppmann, Gomes, Mulligan and Beresford, PaPoC 2019 (with the authors' errata); Weidner and Kleppmann, arXiv 2305.00583 (2023); Fitz et al., *Computers in Human Behavior* 101 (2019); Google Drive Help, "Share files from Google Drive"; Google Docs Help, comments and action items; Slack Help, "Notify a channel or workspace"; WCAG 2.2.

## 12. Checks

- [ ] The collaboration model is chosen per object type and written down (live, review, lock).
- [ ] Presence shows who is here, idle state and drops disconnected people within a minute; nothing reports keystrokes or time spent.
- [ ] Each collaborator has a stable colour at 3:1 against the canvas, distinct from the accent and status colours, with a name tag at 4.5:1.
- [ ] Remote cursors move smoothly at the display's frame rate, and a quiet mode hides them.
- [ ] Joins, leaves and changes to the focused object are announced politely to screen readers; cursor movement is not.
- [ ] Comments stay anchored through edits, survive deletion of their content, and can be resolved and filtered.
- [ ] Mentions check access and offer to share; requests are assigned to one named person.
- [ ] New objects default to restricted access, current access is visible on the object, and going public needs a confirmation that says what it means.
- [ ] Notifications never go to the actor, collapse bursts, respect quiet hours, and broadcasts show their reach before sending.
- [ ] Two clients typing at the same position never interleave characters, and concurrent edits to one structured field raise a visible conflict.
- [ ] Offline changes sync with a summary, and any overwritten value is recoverable from history.
- [ ] Undo removes only the person's own changes.
- [ ] Version history attributes every change, supports named versions and compare, and restoring creates a new version.
- [ ] For each shared feature, the team has written who does the extra work and who benefits.
