# Component inventory

*The complete list of components and behaviours a design library needs, which major systems ship each, where Second Nature covers it, when to use it, and what is still missing in the order to build it.*

This file answers "what should a complete component library contain". [components.md](../components.md) chooses between components for a situation; the nine encyclopedias ([actions](actions.md), [selection](selection.md), [dates-times](dates-times.md), [forms](forms.md), [navigation](navigation.md), [overlays](overlays.md), [data](data.md), [feedback](feedback.md), [content](content.md)) build each one completely. Platform-level surfaces that no library ships (widgets, Live Activities, the Dock) belong to [platforms/apple.md](../platforms/apple.md) and are listed here only for completeness.

**Goes further:** [disciplines/collaboration](../disciplines/collaboration.md) (collaboration components).

## Contents

1. How this was compiled
2. Actions and commands
3. Selection
4. Text and form input
5. Dates and times
6. Navigation
7. Overlays and messages
8. Feedback and status
9. Data display
10. Data entry at scale
11. Media
12. Collaboration
13. AI
14. Layout and structure
15. Motion and gesture behaviours
16. What is missing, in build order
17. Checks

## 1. How this was compiled

On 3 December 2026 the component indexes of fifteen systems were read and merged into one list, then each row was checked against Second Nature's files by heading and by search.

| Code | System and source read | Size |
| --- | --- | --- |
| HIG | Apple Human Interface Guidelines, the eight component category pages | 63 pages |
| M3 | Material 3, through the Jetpack Compose Material components index (m3.material.io renders by script and returned nothing) | 30 |
| Fl | Fluent 2, web React components | 47 |
| Cb | IBM Carbon, components overview | 41 |
| GOV | GOV.UK Design System, components | 37 |
| Atl | Atlassian Design System, components | about 60 |
| Ant | Ant Design, overview | about 70 |
| RA | React Aria, `llms.txt` (components and hooks) | |
| MDt | Mantine dates (v9.8.3) | 20 |
| MUIX | MUI X pickers and Data Grid (v9.18.0) | |
| Ark | Ark UI, `llms.txt` | 52 |
| Base | Base UI (1.9.0) | 37 |
| shad | shadcn/ui components | 66 |
| Ch | Chakra UI, `llms-components.txt` (only the first entries could be read) | partial |
| OUI | Open UI component matrix, which compares 27 systems | union |

Not read, because the page failed or returned no list that day: React Spectrum and Spectrum 2, Salesforce Lightning, Radix, Shopify Polaris, Headless UI and Mantine core. Their components are not attributed.

**Reading a row.** "Systems" names a system only when its own index listed the component that day; "all" means every general-purpose index above. "Here" is **yes** when a component reference file has its own entry (code named where it exists), **partial** when it is mentioned inside another entry, only in a non-component file, or exists only as code, and **no** otherwise. Section numbers point inside the named file. `assets/calendar.js` and `assets/scroll.js` are being written alongside this file; their rows count as covered once their tests pass. The tally is in section 16.

## 2. Actions and commands

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Button | all, M3 | yes: actions §3; `kit.css` | An action happens on this page; a link if it goes somewhere |
| Icon button | HIG, M3, Fl, Atl | yes: actions §3 | The icon is universally known and the button has an accessible name |
| Toggle button and group | RA, Base, shad, Ark | yes: actions §3 | A pressed state that persists, such as bold or mute |
| Button group and toolbar | HIG, Fl, RA, Base, shad | yes: actions §3 | Several related actions on one object; one tab stop with arrows |
| Split button | OUI | yes: actions §3 | One default action with close variants |
| Floating action button | M3, Ant | yes: actions §3 | One dominant creation action on a mobile screen |
| Menu button and dropdown menu | HIG, M3, Cb, Atl, Ant, shad, Base | yes: actions §4; overlays §5 | More than three secondary actions |
| Context menu | HIG, shad, Base, RA | yes: actions §4 | Actions on an item, always duplicated somewhere visible |
| Menubar | HIG, shad, Base | partial: APG named in actions | A desktop-class web app with many commands |
| Command palette | shad | yes: actions §4; overlays §4 | A product with more commands than fit on screen |
| Link | all | yes: actions §5 | Navigation; never for an action |
| Copy to clipboard | Ark, RA | yes: actions §5; `micro.js` `copyButton` | A value people paste elsewhere: codes, links, keys |
| Hold to confirm, inline confirm | Ant (popconfirm) | partial: `tactile.js` `holdToConfirm`; actions §6 | A consequential action that cannot be undone and does not deserve a dialog |
| Keyboard shortcut overlay | none | partial: actions §5 | A product used daily with more than a handful of shortcuts |
| Share sheet | HIG | no | Sending content to another app; `navigator.share` with a copy-link fallback |

## 3. Selection

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Checkbox and group | all, M3 | yes: selection §3; `kit.css` | Several of many, or one setting applied on Save |
| Radio group | all, M3 | yes: selection §3 | One of 2 to 5, all visible |
| Switch | HIG, M3, Fl, Cb, Ant, Atl, RA, Base, shad, Ark | yes: selection §3; `micro.css` | A setting that takes effect at once |
| Segmented control | HIG, M3, Ant, Cb, Ark | yes: selection §3 | Switching a view among 2 to 5 options |
| Chips and filter chips | M3, OUI | yes: selection §3 | Filters and quick choices that wrap |
| Select | all | yes: selection §4 | One of about 6 to 15 |
| Combobox and autocomplete | HIG, Fl, RA, Base, Ant, Ark | yes: selection §4 | One of many, found by typing |
| Multi-select and tag input | HIG, Cb, Fl, RA, Ark | yes: selection §4 | Several of many |
| Listbox | RA, Ark | yes: selection §4 | An always-visible list of options |
| Cascader and tree select | Ant, OUI | no | A choice inside a hierarchy: region, then city; one node from a deep tree |
| Transfer list | Ant | no | Rarely; a searchable checklist usually serves better (convention) |
| People picker | Fl, OUI | partial: avatar in content | Assigning or sharing with people |
| Visual picker (image radios) | OUI | partial: card, radio | Options best judged by sight: themes, plans |
| Slider and range slider | all, M3 | yes: selection §5; `fidget.js` `detentSlider` | An approximate value, with a number beside it |
| Dial, knob, scrubbable number | Ark | partial: `tactile.js` `dial`, `scrubber` | Rotational values; dense numeric fields in expert tools |
| Number stepper | HIG, Fl, Cb, RA, Base, Ark, Ant | yes: selection §5 | A small exact integer |
| Rating | HIG, Fl, Ant, Ark | yes: selection §5 | Collecting a score; display uses text as well |
| Colour picker and parts | Ant, Ark, RA, HIG | yes: selection §6; `color.js` | Choosing a colour; the system picker first |
| Emoji picker | none | no | Reactions and messages; search, recents, skin tone |

## 4. Text and form input

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Text field, text area, character count | all, M3, GOV | yes: forms §3 | Free text; the field's width suggests the answer's length; a count only when a hard limit exists |
| Input group (prefix, suffix) | shad, OUI | yes: `kit.css` | Units or fixed parts belong to the value |
| Password with reveal | GOV, Ark | yes: forms §3 | Every password field |
| Password requirements checklist | none | no | Rules exist; a live checklist beats a coloured bar (convention) |
| One-time code | HIG, shad, Base, Ark | yes: forms §3 | Verification codes; one field with `autocomplete="one-time-code"` |
| PIN pad | none | no | Kiosks, lock screens, point of sale |
| Search field | HIG, M3, Fl, Cb, RA | yes: forms §3; navigation §6 | Finding within a known set |
| Mentions (@, #) | Ant | no | Referring to people or items inside text |
| Masked input | MDt, OUI | no | Rarely; parse on blur instead, masks break paste (convention) |
| Phone with country | none | partial: forms §4 | One `tel` field accepting "+"; country only sets the prefix |
| Currency input | none | no | Money: raw digits while editing, `Intl.NumberFormat` on blur |
| Address autocomplete | none | partial: forms §4 | Postal addresses, with manual entry always available |
| Rich text and code editors | none | no | Formatted writing or code; embed a proven engine (section 16) |
| Inline edit | Atl, Ark | yes: forms §7 | Editing one value in place in a list or page |
| File upload and drop zone | Cb, GOV, Ant, Ark, RA | yes: forms §3; `micro.css` | Attaching files; the button always works without dragging |
| Error summary | GOV | yes: forms §6 | Any form with more than one field that failed |
| Virtual keyboard handling | HIG | partial: forms §4 | Every field on touch: `inputmode`, `enterkeyhint` |

## 5. Dates and times

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Date picker (field and popup) | HIG, M3, Cb, Atl, Ant, RA, MDt, MUIX, Ark, shad | yes: selection §6; dates-times §1, §3; `calendar.js` | A date near today where the weekday matters |
| Calendar grid | Ant, Atl, RA, MDt, shad, Ch | yes: dates-times §3; `calendar.js` `calendarGrid` | A month always visible, or inside a picker |
| Segmented date field | RA, Ark, MUIX | yes: dates-times §2; `calendar.js` `dateField` | Any typed date in a product used across locales |
| Three-field date input | GOV | yes: forms §4; dates-times §2 | A date known by heart: birth date |
| Date range picker | RA, MUIX (Pro), M3 | yes: selection §6; dates-times §4; `calendar.js` `dateRangePicker` | A span: stays, trips, report periods |
| Range presets | MUIX | yes: dates-times §4 | Reporting periods |
| Time field | HIG, M3, Ant, RA, MDt, MUIX | yes: selection §6; dates-times §6; `calendar.js` `timeField` | Any time of day |
| Wheel picker and clock dial | HIG, M3 | yes: dates-times §6; `calendar.js` `timeWheel` | Touch and short ranges, always beside a typed path |
| Date and time picker | Atl, MDt, MUIX | partial: dates-times §1 | A zoned moment: a meeting |
| Week, month, quarter, year pickers; week numbers | MDt, OUI | partial: dates-times §1, §10 | Approximate, fiscal or ISO-week periods |
| Slot picker, booking and price calendar | MDt | partial: dates-times §1, §5 | Booking from offered times; travel and reservations |
| Week strip with agenda | MDt | no | Phone-first scheduling |
| Duration input, countdown, timer | HIG, Ark | partial: dates-times §6 | A length of time, never a time of day; persist timers by timestamp |
| Time-zone picker | none | partial: dates-times §7 | Meetings across zones; IANA names |
| Recurrence editor | none | partial: dates-times §8 | Repeating events; outputs RRULE |
| Relative label and natural-language entry | Atl | yes: dates-times §9; internationalization §5 | Recent past in feeds; typed shortcuts for experts, never the only path |
| Scheduler (day, week, month) | none | yes: data §5 | Seeing events across time |
| Resource timeline and Gantt | none | no | Planning people or machines across time |

## 6. Navigation

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Top bar, app bar and footer | M3, Atl, GOV, Cb | yes: navigation §3 | Global identity and a few destinations; the footer on every page of a site |
| Sidebar and rail | HIG, M3, shad, Fl | yes: navigation §3 | Five or more destinations on wide screens |
| Bottom tab bar | HIG, M3 | yes: navigation §3 | 3 to 5 top-level destinations on phones |
| Navigation drawer and mobile menu | M3 | yes: navigation §3 | Secondary destinations on narrow screens |
| Mega menu | shad, Base, Ark | partial: navigation §3 | Large sites with grouped sections |
| Tabs | all, M3 | yes: navigation §4 | Peer views of one object |
| Breadcrumbs | Fl, Cb, GOV, Atl, Ant, RA | yes: navigation §4 | Hierarchies three or more levels deep |
| Tree navigation, table of contents | RA, Ant, Ark | yes: navigation §4 | Deep hierarchies; long documents |
| Pagination, load more, infinite scroll | Cb, GOV, Atl, Ant, Ark, shad | yes: navigation §5; data §7 | Long collections, chosen by task |
| Stepper and wizard | Ant, Ark, Cb, Atl, RA | yes: navigation §5 | A fixed sequence of three or more steps |
| Task list | GOV | no | A long application completed over several sessions |
| Back and up | GOV | yes: navigation §5 | Every non-root view |
| Skip link and landmarks | GOV | yes: navigation §6 | Every page |
| Language selector | GOV, OUI | partial: internationalization §9 | Content in more than one language |
| Page control, back to top | HIG, OUI | partial: content §4; `micro.css`; `micro.js` | A few full-screen pages, never dots alone; pages over about three screens |
| Quick exit | GOV | no | Services a person may need to hide quickly |

## 7. Overlays and messages

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Modal and alert dialog | all, M3 | yes: overlays §4; `kit.css` | A decision needed before going on; alert for the irreversible |
| Sheet, bottom sheet, action sheet | HIG, M3, shad, RA | yes: overlays §4; gestures §9 | Touch tasks that keep context behind; a short list of actions |
| Drawer and side panel | Fl, Ant, Atl, Base, Ark, shad | yes: overlays §4 | Working alongside the page |
| Lightbox | none | yes: overlays §4 | Viewing images large |
| Popover | all | yes: overlays §5 | Small anchored content or controls |
| Hover card | shad, Base, Ark, RA | partial: overlays §5 | A preview that never holds the only copy of information |
| Tooltip and toggletip | all, M3 | yes: overlays §5; `micro.css` | Naming an icon; toggletip for explanations |
| Coach mark and tour | Atl, OUI, Ant, Ark | partial: overlays §5 | Pointing out one change; tours rarely (convention) |
| Toast and snackbar | M3, Fl, Base, RA, Ark, shad | yes: overlays §6; `micro.js` `toast` | Confirming a completed action, with undo |
| Banner | GOV, Atl | yes: overlays §6 | Page-wide state: offline, trial, maintenance |
| Inline alert | Fl, Atl, Ant | yes: feedback §5 | A message about one section |

## 8. Feedback and status

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Progress bar and circle | all, M3 | yes: feedback §3; `micro.css` | Known duration or steps |
| Spinner and inline busy | Cb, Fl, Atl, shad | yes: feedback §3 | Unknown waits over about 300 ms |
| Skeleton | Fl, Ant, Atl, shad | yes: feedback §3; `micro.css` | Content with a known shape |
| Progress list | RA | no | Several parallel tasks, such as uploads |
| Badge and counter | all, M3 | yes: feedback §4 | A count or state on another element |
| Status dot, offline and sync | none | yes: feedback §4 | Presence or health, with text; any product that works offline |
| Empty, error, success states | Ant, Atl, shad, GOV | yes: feedback §6 | Every view |
| Notification centre | HIG | yes: feedback §5 | Messages people return to |
| Undo and optimistic update | none | yes: feedback §7 | Reversible actions; prefer to confirming |
| Autosave indicator | none | yes: forms §7; `micro.js` | Documents and long forms |
| Live regions | none | yes: feedback §8 | Any change announced to screen readers |
| Phase banner | GOV | no | A service in beta |

## 9. Data display

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Table | Cb, GOV, Atl, Ant, RA, shad | yes: data §2; `kit.css` | Comparing records across attributes |
| Data grid | MUIX, Atl | yes: data §2 | Sorting, selecting and editing many records |
| List and list row | M3, Cb | yes: data §3 | Scanning items with one or two attributes |
| Virtualised list | RA | yes: data §7; scrolling §6; `scroll.js` | Thousands of rows |
| Card and card grid | M3, Fl, Ant, shad | yes: data §3 | Heterogeneous items people browse |
| Description list | GOV, Ant | yes: data §4 | Label and value pairs |
| Stat and metric | Ant, Atl | yes: data §4; `micro.js` `rollNumber` | A number that matters, with its comparison |
| Timeline and activity feed | Ant, OUI | yes: data §4 | Events in order |
| Tree view | Fl, Cb, Ant, Ark, RA | yes: data §5 | Hierarchies people expand |
| Kanban | RA | yes: data §5 | Items moving through stages |
| Filter bar, sort, chips | none | yes: data §6 | Collections over a screenful |
| Comparison table | none | yes: data §7 | Choosing between a few options |
| Charts | HIG, shad | partial: dataviz | Patterns in numbers ([dataviz.md](../dataviz.md)) |
| Accordion and disclosure | all | yes: content §3 | Optional detail people choose to open |
| Tag and avatar | Fl, Atl, Ant, Base, Ark | yes: content §3 | Labels and people |
| Code block, quote, keyboard key | Cb, GOV, shad | yes: content §2 | Technical and editorial text |
| QR code | Ant, Ark | no | Handing off to a phone, with the link as text too |

## 10. Data entry at scale

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Editable grid cells | MUIX, Atl | partial: data §2; forms §7 | Bulk editing of tabular records |
| Frozen columns, resize, reorder | MUIX (Pro) | partial: data §2 | Wide tables people live in all day |
| Tree table (treegrid) | Atl, MUIX (Pro) | no | Hierarchical records with columns |
| Row grouping and pivot | MUIX (Premium) | no | Analysis inside the product |
| Bulk action bar | Ch, OUI | partial: data §2 | Acting on many selected rows |
| Upload queue | none | partial: forms §3 | Several files with per-file progress and retry |
| Multi-step form with save | GOV (task list) | yes: forms §7 | Long applications |

## 11. Media

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Image and figure | Fl, Ant, Atl | yes: content §4 | Every image, with dimensions and alt text |
| Gallery and carousel | M3, Fl, Ant, shad, Ark | yes: content §4; scrolling §5; `scroll.js` | A set seen one at a time, with buttons and position |
| Video and audio player | OUI | yes: content §5 | Media people control; captions always |
| Waveform and scrubbing timeline | none | no | Audio and video editing |
| Map embed | OUI | yes: content §5 | Location matters; an address in text too |
| Image cropper and image well | Ark, HIG | no | Avatars and media uploads; choosing or dropping an image into a form |
| Signature pad | Ark | no | Signing, always with a typed-name alternative |

## 12. Collaboration

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Chat message and thread | shad | yes: content §6 | Conversation |
| Comment thread on an object | Atl, OUI | partial: content §6 | Review on documents and designs |
| Reactions | OUI | no | Lightweight acknowledgement |
| Presence avatars | none | partial: content §3 | Knowing who else is here |
| Multiplayer cursors and selections | none | no | Real-time co-editing |
| Share and permissions dialog | not checked | no | Inviting people with roles and seeing who has access |

## 13. AI

None of the general indexes read lists these except Carbon's AI label; the anatomy for each is in [ai-interfaces.md §15](../ai-interfaces.md).

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Prompt box and suggestion chips | none | yes: ai-interfaces §15 | Any model input; chips on the first turn only |
| Streaming message with actions | shad (message) | yes: ai-interfaces §15 | Model output |
| Citation and source card | none | yes: ai-interfaces §15 | Any factual claim from retrieval |
| Tool-call row and plan checklist | none | yes: ai-interfaces §15 | Agents taking steps |
| Approval card and diff view | none | yes: ai-interfaces §15 | Any action with cost or no undo; a model changing the person's work |
| AI label | Cb | yes: ai-interfaces §15 | Everywhere AI produced or changed something |
| Memory item | none | yes: ai-interfaces §15 | Anything remembered about the person |

## 14. Layout and structure

| Component | Systems | Here | Use it when |
| --- | --- | --- | --- |
| App shell and scaffold | M3, Cb, Atl | partial: screens/product | Product frames: bars, navigation, content |
| Divider | M3, Fl, Ant, Base, shad | yes: content §7 | After space and tone have failed to separate |
| Splitter and floating panel | Ant, shad, Ark, OUI | no | Tools with side-by-side panes or movable palettes |
| Split view, column view, inspector | HIG | partial: navigation §3; screens/product | Master and detail on wide screens; properties of a selection |
| Scroll area | shad, Base, Ark | partial: `base.css` scrollbar styles | A styled inner scroller; keep native scrolling |
| Sticky element | Ant | partial: data §2; scrolling §7 | Headers and actions that must stay |
| Aspect ratio and masonry | shad, Ant | partial: content §4 | Media slots that must not shift; image walls of mixed heights |

## 15. Motion and gesture behaviours

| Behaviour | Systems | Here | Use it when |
| --- | --- | --- | --- |
| Drag and drop | Atl, RA | partial: `fidget.js` `reorderable`; gestures §10 | Reordering and moving; always with a keyboard path |
| Swipe actions on a row | none | partial: `fidget.js` `swipeAction`; gestures §10 | Frequent row actions on touch, also in a menu |
| Long press and context menu | RA | yes: gestures §10; actions §4 | Secondary actions on touch |
| Pull to refresh | none | yes: gestures §8; scrolling §4; `scroll.js` | Feeds that change while open |
| Sheet drag with detents | HIG | yes: gestures §9; motion-recipes §2.2 | Touch sheets |
| Pinch, zoom and pan | none | partial: gestures §10 | Images, maps, canvases |
| Snap and momentum | none | yes: gestures §5; scrolling §5 | Pagers, pickers, carousels |
| Collapsing header | none | yes: scrolling §7; `scroll.js` | Long scrolling views with a large title |
| Scroll anchoring and restoration | none | yes: scrolling §6 | Feeds, chats, lists people return to |
| Shared-element and page transitions | none | partial: motion-recipes §1.5 | Navigation where continuity explains the change |
| Focus scope and restoration | RA | partial: overlays §3 | Every overlay and every deletion |
| Software keyboard avoidance | HIG | no | Forms on touch: the focused field stays visible |

## 16. What is missing, in build order

**Tally** (171 rows above, several merging related components, counted 3 December 2026): 107 yes, 37 partial, 27 no. The dates, times and scrolling rows moved from mostly "no" to "yes" with [dates-times.md](dates-times.md), [scrolling.md](../scrolling.md) and their code. The order below ranks by value to a premium product times how often libraries get it wrong or leave it out; size S is guidance plus under about 100 lines of code, M a new entry and a module, L a module with its own tests and a demo (estimate).

| # | Build | Why it comes here | Size |
| --- | --- | --- | --- |
| 1 | Keyboard drag and drop with autoscroll | WCAG 2.2 SC 2.5.7 requires a non-drag path; most hand-built boards fail it | M |
| 2 | Focus restoration after deletion and list changes | A frequent accessibility failure in every product with lists | S |
| 3 | Splitter, resizable panes | Every tool app needs it; the APG window splitter pattern exists | M |
| 4 | Time-zone picker and recurrence editor code | Guidance now in dates-times §7 and §8; no library read ships either | L |
| 5 | Scheduler week and day view code | Overlap layout is hard; guidance exists in data §5 | L |
| 6 | Comment thread, mentions, reactions, emoji picker | Every collaborative product; absent from most indexes | M |
| 7 | Multiplayer presence: cursors and selections | Premium collaboration feel; no system covers it | M |
| 8 | Bulk action bar and upload queue | Partial today; frequent in admin products | S |
| 9 | Tree table and frozen columns with resize | Data-heavy products; APG treegrid | L |
| 10 | Keyboard shortcut overlay | A signature of tools used daily | S |
| 11 | Money, phone, password checklist, PIN pad, duration inputs | Small, error-prone, each absent or partial | S each |
| 12 | Image cropper and signature pad | Profile, media and contract flows | M |
| 13 | Rich text editor guidance | Toolbars, shortcuts, paste, collaboration; embed a proven engine | L |
| 14 | Software keyboard avoidance | Every touch form; not yet researched here | S |
| 15 | Cascader, hover card, product tour, share sheet, QR code | Lower frequency; partial or simple | S to M |

Not planned: activity rings, Dock menus, ornaments and other platform-owned surfaces, which come from the operating system; marquees and watermarks (Ark, Ant), which a premium product rarely needs; radial menus, which no system read ships.

## 17. Checks

- [ ] A new library's component list is compared against sections 2 to 15 before work starts
- [ ] Each component the product uses has its "Use it when" rule met on screen
- [ ] Every "no" row the product needs is either built to its encyclopedia's eight-part form or embedded from a proven library
- [ ] Date, time and range controls follow [dates-times.md](dates-times.md); scrolling surfaces follow [scrolling.md](../scrolling.md)
- [ ] Every drag, swipe and long press has a keyboard or button path
- [ ] Every overlay restores focus to its opener; every deletion moves focus to a sensible neighbour
- [ ] AI surfaces carry the label and approval components in section 13
- [ ] A row's status here is updated when its file or asset lands, with the date
- [ ] System attributions are re-read from each index before being quoted, since indexes change
