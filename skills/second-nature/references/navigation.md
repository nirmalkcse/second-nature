# Navigation and information architecture

*How to organise, name and connect content so people always know where they are, where they can go and how to get back.*

[components/navigation.md](components/navigation.md) builds the bars, tabs and trails; this file decides what they contain and how the whole structure is arranged, named and tested. [flows.md §6](flows.md) gives the rules in a line each, [disclosure.md](disclosure.md) what to hide, and [research.md](research.md) the general method behind card sorts and tests. Not covered: the visual specification of any navigation component (components/navigation.md), and writing style for labels beyond what a menu needs ([writing.md](writing.md)).

**Goes further:** [principles/informing](principles/informing.md) (search and foraging) · [principles/meaning](principles/meaning.md) (the vocabulary problem) · [disciplines/content-strategy](disciplines/content-strategy.md) (taxonomy and content models).

## Contents

1. The four systems as a method
2. Organisation schemes
3. Structures, and choosing one
4. Breadth versus depth
5. Labelling
6. Global, local, contextual and utility navigation
7. Navigation models for apps and for sites
8. Wayfinding cues
9. URLs, history, scroll and focus
10. Search as navigation
11. Faceted navigation
12. Large-scale content
13. Returning people
14. Mobile specifics
15. Suites and switchers
16. Methods: inventory, card sorting, tree testing, first click
17. Migrating without breaking memory
18. Navigation smells and fixes
19. Checks

## 1. The four systems as a method

Rosenfeld, Morville and Arango (*Information Architecture*, 4th ed. 2015) treat an information architecture as four interacting systems. Work through them in this order, because each constrains the next.

| System | The question | Output |
| --- | --- | --- |
| **Organisation** | How is the content grouped and ordered? | Schemes and structures: the tree |
| **Labelling** | What is each group and page called? | Labels in the audience's words |
| **Navigation** | How do people move between places? | Global, local, contextual links; the models in section 7 |
| **Search** | How do people find by asking? | Index, query handling, results, filters |

- **Start from content and tasks, not from the screen.** A menu drawn before the content is listed is a guess. Inventory first (section 16).
- **Fix the structure before the pixels.** A tree can be tested in plain text for a fraction of the cost of a prototype (section 16).
- **Navigation is the visible part of the other three.** If people cannot find something, check labels and organisation before redesigning the bar.

## 2. Organisation schemes

A scheme is the rule by which items are grouped. Exact schemes have one correct answer; ambiguous schemes depend on the person (Rosenfeld, Morville & Arango).

| Scheme | Type | Good when | Fails when |
| --- | --- | --- | --- |
| **Alphabetical** | Exact | People know the name: a directory, a glossary, settings by name | They know the need, not the name; a long list of similar words |
| **Chronological** | Exact | Time is the point: news, history, activity, versions | Content is not tied to time, or people want the best, not the latest |
| **Geographic** | Exact | Place matters: stores, regions, delivery | Place is incidental |
| **Topic** | Ambiguous | People browse a subject: a library, documentation, a shop | Items belong to several topics; the topics are the maker's taxonomy |
| **Task** | Ambiguous | A small set of verbs covers most use: "pay a bill", "report a fault" | The tasks are many, or one task needs content from several areas |
| **Audience** | Ambiguous | Needs differ by group, and people know their group: students, staff, visitors | People belong to several groups, or the same content is duplicated per audience |
| **Metaphor** | Ambiguous | A shared mental model carries the structure: a desktop, a shopping basket | The metaphor stretches past what it can carry; it hides what is there |

- **Exact schemes are easy to build and hard to get wrong.** Use them for lookup lists, and let a second scheme sit alongside for browsing.
- **Ambiguous schemes must be tested.** Two sensible people disagree about what goes where; that disagreement is data for card sorting.
- **Mix with care.** A menu that mixes topics, tasks and audiences ("Products", "Pay a bill", "For schools") forces people to guess which kind of word they are reading. One scheme per level; a second scheme as a separate route (convention).
- **Task and audience schemes duplicate content.** If you list a page under three audiences, it needs one home and links, not three copies.

## 3. Structures, and choosing one

| Structure | Shape | Suits |
| --- | --- | --- |
| **Hierarchy** | A tree: parent, children | Most content; people form a map of it. The default |
| **Hub and spoke** | A centre linking to separate spokes; return to the hub | Phone settings, dashboards with tools that do not mix; each spoke is self-contained |
| **Flat** | Everything one step from everything | Small sets: a handful of sections or tools |
| **Faceted** | Items described by independent attributes; people combine them | Many items with several useful properties: products, listings, documents |
| **Sequential** | A fixed order | A process with a start and an end: checkout, onboarding ([guidance.md](guidance.md)) |

How to choose by size and task:

| Content size | Task type | Use | Why |
| --- | --- | --- | --- |
| Under about 10 items | Any | Flat | Nothing to find by structure; show all |
| 10 to a few hundred | Browsing a subject | Hierarchy, two or three levels | People learn the map and revisit it |
| 10 to a few hundred | Finding a named item | Hierarchy plus search | Alphabetical lookup and search beat browsing |
| Hundreds to millions | Choosing among similar items | Faceted plus search | A tree cannot hold several independent properties |
| Any | A set order of steps | Sequential | The order is the content |
| Tools that do not combine | Switching jobs | Hub and spoke | Keeps each tool simple and the way back obvious |

(Thresholds are convention; the logic is that structure should reduce the number of items to scan, and no more than that.)

- **Most real products combine them:** a hierarchy for the global frame, a faceted view for the big list, a sequence for the one process.
- **A hierarchy needs a place for everything.** An "Other" or "Misc" branch is a sign the scheme is wrong (convention).

## 4. Breadth versus depth

- **Broad and shallow beats narrow and deep** when the categories are distinguishable: in a study of 512 links arranged three ways, the three-level 8 x 8 x 8 arrangement gave the worst search performance, and of the two-level arrangements the middle one did better than the broadest (Larson & Czerwinski 1998, grade B: one small laboratory study with simplified content; from the abstract). Every extra level adds a decision and a chance to go wrong.
- **Breadth has a limit set by distinctness, not by a number.** The "seven plus or minus two" rule is not a limit on menu length; it was about immediate memory ([cognition.md](cognition.md)). Long menus work when items are scannable and grouped.
- **The three-click rule is folklore (grade D).** Counts of clicks do not predict satisfaction or success as well as whether each click felt like progress. NN/g and others found people persist through many clicks when each step looks right, and quit early when it does not (NN/g, reported). Count uncertainty, not clicks.
- **Group before you lengthen.** A list of 40 items under 5 headings scans better than one list of 40 or a three-level tree (convention).
- **Depth is right when** a level carries real meaning (country, then city) and each parent label predicts its children well. Test with a tree test (section 16).
- **Mega menus** show breadth at one step. They help when sections are many and well grouped, and fail when the panel is a link dump or opens on every hover ([components/navigation.md](components/navigation.md), [overlays.md](components/overlays.md)).

## 5. Labelling

Labels are the navigation: people follow the word that best predicts what they want, which is information scent (Pirolli & Card 1999, as used throughout NN/g work).

- **Use the audience's words,** taken from search logs, support tickets, interviews and card-sort labels, not the organisation's names. A person looking for a refund does not look under "Commercial resolution".
- **Front-load the word that matters.** People scan the first few words of a link; "Billing and payments" gets scanned, "Manage your account billing" hides it (NN/g, scanning research, grade B).
- **Mutually exclusive and clear in contrast.** Two labels that overlap ("Services" and "Solutions", "Resources" and "Help") force a guess. Test by asking where a specific item would be and watching whether people split.
- **Be specific.** "Pricing" beats "Learn more"; "Download the report" beats "Click here". A label that fits any destination predicts none.
- **Same word for the same thing everywhere.** The menu item, the page title and the breadcrumb match. A mismatch reads as a wrong turn.
- **The cost of clever names.** A coined name must be learned. A brand name earns that cost only for something used constantly, and even then needs a plain-word subtitle on first meeting ("Orbit: team calendar"). Test: could a new person guess what is behind it? (convention; grade C)
- **Plain length:** one to three words for a global item, up to about six for a local link. Never a sentence in a menu.
- **No "Home" and "Dashboard" and "Overview" together.** Pick one and keep it.
- **Icons carry a label** unless universally understood ([components/navigation.md](components/navigation.md)). An icon-only item adds an unconfirmed guess.

## 6. Global, local, contextual and utility navigation

| Kind | What | Where | Rule |
| --- | --- | --- | --- |
| **Global** | The top-level destinations, on every page | Top bar, sidebar, tab bar | Same items, same order, same place on every page (WCAG 2.2, SC 3.2.3) |
| **Local** | Siblings and children of the current section | Side list, tabs, section header | Shows the section's own pages and marks the current one |
| **Contextual** | Links inside content: related items, next and previous | In the body, at the end of a page | Written as part of the content; the label says where it goes |
| **Utility** | Account, settings, help, language, sign in, basket | The trailing end of the top bar | Not part of the content structure; kept small and consistent |
| **Supplementary** | Breadcrumbs, sitemap, footer | Top of page, bottom of page | A second route, not the only one (WCAG 2.2, SC 2.4.5) |

- **Keep global navigation short.** Five to nine items is typical for a site (convention). More than that means the top level is two levels merged.
- **Local navigation does the work.** Most people arrive on a deep page from search; the local list and breadcrumb tell them where they are.
- **Contextual links are where tasks continue.** "Next step" and "Related" belong at the end of the page where attention ends, not in the sidebar.
- **Footers are a sitemap, not a hiding place.** Putting the real navigation only in the footer is a sign the main structure is wrong.

## 7. Navigation models for apps and for sites

Pick the model from the product's shape, then the component. Components are specified in [components/navigation.md](components/navigation.md); choice rules are in [components.md §4](components.md).

| Model | Shape | Use for | Watch for |
| --- | --- | --- | --- |
| **Tab roots** | 3 to 5 peer sections, one always visible, each with its own stack | A phone app of equal sections | Each tab keeps its own position; tapping the active tab returns to its root |
| **Stack** | Push a screen, pop to go back | Drill-down in any section | The back control always goes up one level and says where it goes |
| **Drawer** | Hidden list of sections | Many sections on a phone, rarely switched | Hidden navigation is used less: on desktop in 27% of cases against 48% for visible links, and on phones 57% against 86% for part-visible navigation (NN/g 2016, 179 people on six sites, grade B). Prefer visible tabs |
| **Split view** | List and detail side by side | A tablet or desktop where people scan a list and read items | Selection stays visible; on a narrow width it collapses to a stack |
| **Document-based** | Open files, tabs or windows, each independent | Editors and creative tools | The document is the unit of navigation; recent files are the front door |
| **Canvas with tools** | One workspace; tools and panels around it | Design, mapping, drawing | Navigation is of the canvas (zoom, pan, minimap) and of the tool set; keep modes visible |
| **Sidebar tree** | Persistent tree of items and sections | Products with many items people create | Expand state and selection survive reloads |
| **Top bar and dropdowns** | A few sections, with children in panels | Marketing and content sites | Dropdowns opened by click or by delayed hover |
| **Hub and spoke** | A start screen leading to separate tools | Suites, settings | The way back to the hub is always one action |
| **Search-first** | A search field as the main entry, results as the structure | Large collections, knowledge bases, command-driven tools | Needs good zero-result handling (section 10) |

- **Apple's model is hierarchical, with a tab bar at the root and a bar title that names the place** (Apple HIG, navigation). Material and Windows differ in detail but share the stack and tab roots; follow the platform's convention ([platforms/cross-platform.md](platforms/cross-platform.md)).
- **One primary navigation model per product.** A drawer plus a tab bar plus a bottom sheet of "more" gives three places to look.

## 8. Wayfinding cues

People must always be able to answer three questions without reading: where am I, what can I do here, how do I get back ([flows.md §6](flows.md)). Each cue shows one.

| Cue | Shows | How |
| --- | --- | --- |
| **Page title and heading** | Where | One `<h1>`; matches the link that led here |
| **Current item marked** | Where, in the menu | `aria-current="page"` plus weight or an indicator, never colour alone (WCAG 2.2, SC 1.4.1) |
| **Breadcrumbs** | Where, in the hierarchy | Location-based trail for deep structures: Home > Section > Page; the last item is not a link. Not a replacement for Back (NN/g, reported) |
| **Back control** | Way back | Names the previous place; keeps state |
| **Section colour or icon** | Where, in a suite | A light touch; a consistent system, not a rainbow |
| **Progress** | How far, in a sequence | "Step 2 of 5" with names for each step ([guidance.md](guidance.md)) |
| **Scroll position** | Where, in a long page | A sticky local contents list that marks the current section |
| **Affordance on links** | What can be done | Underlined or visibly distinct; icons for external or download |
| **Empty states and 404s** | Where next | A route out: search, home, the likely page |

- **A breadcrumb shows location, not the path taken.** People moved by search or a shared link need it most.
- **Mark the parent while a child is open.** A person on a deep page should still see which section they are in.
- **A 404 is navigation.** Give a search field, the main sections and, if known, the page it probably meant.

## 9. URLs, history, scroll and focus

For a web product the URL is part of the navigation, and the browser's controls are the person's.

- **One state, one URL.** A view that can be reached should have a stable address, so it can be shared, bookmarked, reloaded and opened in a new tab. Tabs, filters, sort, page, selected item and search belong in the URL or history state, not only in memory ([components/navigation.md §2](components/navigation.md)).
- **Readable, hierarchical URLs.** `/support/billing/refunds` tells the person where they are and survives being read aloud; a numeric id alone does not. Lowercase, hyphens, no session data (convention).
- **Do not change the URL for things that are not places.** A dropdown opening, a hover card, a tooltip. Do change it for filters and for the open detail view.
- **Push or replace.** A new place is a history entry (`pushState`). A refinement within one place, such as each keystroke in a search box or a slider, replaces the current entry (`replaceState`), or Back becomes a 40-step trip.
- **Back does the obvious thing.** From a detail, Back returns to the list in the same state, scroll position and filters. Close a modal or sheet with Back when it is a navigation step on mobile; do not trap Back, and never put a history entry in front of the exit.
- **Deep links open the right place,** and when the person has to sign in first, the sign-in returns them to it ([flows.md](flows.md)). A deep link into an app with no matching screen shows a clear message, not the home screen.
- **Restore scroll and focus.** Browsers restore scroll on Back for ordinary pages; a single-page app must do it for its own lists (`history.scrollRestoration` and saved positions). After navigation, move focus to the new page heading or main region and announce the change, so a keyboard or screen reader person is not left on a link that has gone (WCAG 2.2, SC 2.4.3, focus order).
- **Loading must not break Back.** A list that loads more on scroll loses the person's place when they go forward and back; keep the position and loaded items or use explicit pagination ([components/data.md](components/data.md)).
- **Stable address across redesigns.** Treat URLs as promises (section 17).

## 10. Search as navigation

Search is one of the four systems, and for large content it is the main one. Many people go straight to the search box.

- **Query types** (Broder 2002 for the web; adapted here): navigational (a known place: "billing settings"), informational (an answer: "how do I cancel"), transactional (a thing to do: "export report"). Design results for each: a direct jump for the first, an answer or article for the second, an action for the third.
- **Put the field where it is expected,** visible and wide enough for a real query, top of the page or in the header. Hiding it behind an icon costs use. A shortcut (`/` or Cmd+K) is an addition, not a replacement ([forms.md](components/forms.md)).
- **Autocomplete that finishes the query** from real popular terms and from the content itself, with the matched part clear, saving keystrokes.
- **Tolerate human spelling.** Typos, plurals, synonyms, abbreviations and the old name all return the right thing. The old name matters after a rename (section 17).
- **Results show why they matched:** title, a snippet with the query in context, the place in the hierarchy, a type label. Rank by what people choose, not only by text match.
- **Zero results is a route, not a dead end.** Say what was searched, suggest a fix (a spelling, a broader term), show popular items or the main sections, and offer a way to ask for help. Log the query; zero-result queries are a list of missing content or missing synonyms.
- **Scoped search.** A scope selector ("In this section", "All") helps in large sites or products with distinct areas, if the default is right. In an app, default to the current area and say so, with a one-tap widening.
- **Filters beside results** for refinement (section 11).
- **Command palettes** are search over actions and places, for frequent and expert use: open with a keyboard shortcut, fuzzy match, recent items, show the shortcut for each action so people learn it, and no motion ([actions.md](components/actions.md), [effort.md](effort.md)). A palette supplements visible navigation and never replaces it: people cannot search for what they do not know exists.

## 11. Faceted navigation

Facets are independent attributes (brand, size, price, colour). The logic must match how people think.

- **AND across facets, OR within one.** Selecting "Red" and "Blue" in colour shows red or blue; adding "Size M" narrows to those in size M. This matches what people expect from shopping (convention): Baymard's benchmark treats several values within one filter type as essential, and 14% of the sites it scored do not allow it (Baymard 2025).
- **Show counts** beside each option and update them as the selection changes, so a person never picks something that returns nothing. Disable or hide options with zero results and say why.
- **Show applied filters** as removable chips above the results, with a "Clear all". A person who cannot see what is filtered thinks the catalogue is small.
- **Order facets by usefulness for the content,** not alphabetically: the one that narrows most first. Collapse the long tail.
- **Update results quickly** and keep the person's place. Apply on change for a few options; for many, a deliberate "Apply" is acceptable on mobile where each change reloads (convention).
- **Put the filters in the URL** so a filtered view can be shared and survives Back (section 9).
- **Ranges and numbers** use inputs with sensible bounds and a histogram if it helps; prefer sliders with number fields ([selection.md](components/selection.md)).
- **On a phone,** filters open as a full sheet with a count on the confirm button ("Show 42 results"); the applied chips stay on the results page.
- **Do not let a facet be a category tree in disguise.** Mutually exclusive, hierarchical choices (department, then type) are a hierarchy; render them as navigation.

## 12. Large-scale content

- **Taxonomy** is a controlled structure of categories. **Tags** are free labels people or authors attach. They solve different problems.

| | Categories (taxonomy) | Tags |
| --- | --- | --- |
| Structure | Hierarchy, curated | Flat, open |
| Each item | One or a few | Many |
| Strength | Predictable browsing; fewer decisions | Flexible; reflects real use |
| Weakness | Rigid; needs a steward | Duplicates, typos, drift: "UX", "ux", "user-experience" |
| Use for | Primary navigation | Cross-cutting views, search, filters |

- **Use a controlled vocabulary** where terms must be consistent: one preferred term for each concept, with synonyms mapped to it and ambiguous words disambiguated. Authors choose from a list; free tagging is for personal use only.
- **A taxonomy needs an owner,** a place for proposals, a periodic review and a rule for retiring terms; otherwise it decays (Rosenfeld, Morville & Arango).
- **Metadata makes faceting and search possible.** Decide the attributes (type, audience, date, status, owner) before content is migrated, and make them required at authoring time.
- **Duplicates and orphans.** Check for pages with no inbound links, pages listed in several places with different titles, and dead branches; fix at the source.
- **A content model** (what each type of content contains and how types relate) comes before the navigation. A navigation that cannot be filled from the model is drawing.

## 13. Returning people

People who return want the place they were, not the front door.

| Aid | Use for | Rule |
| --- | --- | --- |
| **Recents** | Documents, searches, places visited | Most recent first; short list; open in one action; let people remove items |
| **Favourites or pinned** | Things used constantly | The person chooses and orders; stays until removed |
| **Continue** | A task left half done | One prominent action at the top of home; shows what and where |
| **Saved searches and filters** | Repeated queries | Named; shows the count of new items |
| **Shortcuts** | Experts | Visible beside the action; learnable from the interface ([effort.md](effort.md)) |

- **The stability cost of personalised order.** If the menu reorders itself by use, people lose the place where things were. Menus that adapt to frequency were found to be slower to use than static ones in studies of adaptive menus (Findlater & McGrenere 2004, reported; grade B: small samples, lab tasks). Keep the main navigation fixed; put the adaptive list in a separate, labelled area (recents) where change is expected.
- **Recents are not a substitute for structure.** A new person has none.
- **Do not promote what the business wants** into the personal list. A pinned item is the person's.

## 14. Mobile specifics

- **The thumb decides the placement.** Primary navigation at the bottom, where the thumb reaches, on tall phones; a top bar for title and back (Apple HIG and Material guidance, as in [components.md §4](components.md)).
- **Visible beats hidden.** A bottom tab bar of 3 to 5 labelled items; a menu icon for the rest is a second route, not the first.
- **Back is a system action.** On Android and with the iOS edge swipe, the system provides it; never override it with something else. Keep a visible back control on stacks.
- **Safe areas and the keyboard.** Bottom bars respect the home indicator; they hide or move when the keyboard is open.
- **One column, short lists.** Collapse a tree to a stack; long menus become a list screen, not a tiny dropdown.
- **Target size:** at least 44 pt, with gaps ([actions.md](components/actions.md)).
- **Do not trap scroll.** Nested scroll areas inside navigation sheets must not fight the page.
- **Same structure as desktop** wherever possible: the same labels in the same order, so a person who moves between devices keeps one map.

## 15. Suites and switchers

A suite is several products under one brand and account. Two navigation questions: how people move between products, and how each product remains itself.

- **One switcher, one place,** in the same position in every product: a product menu at the leading end of the top bar, showing the products the person has, with the current one marked.
- **Same global frame, own local navigation.** Account, search, help and notifications look and behave alike across products; each product keeps its own sections. This is the consistency that lets people carry a map ([consistency.md](consistency.md)).
- **Show only what the person can use,** and a quiet way to find the rest. A grid of twenty icons for a person who has three is clutter.
- **Switching keeps context** where it can: the same account, workspace and, if meaningful, the same item. A switch that drops the person on a home page loses the task.
- **A deep link names the product,** and opens in it, without requiring a manual switch.
- **Workspace and tenant switchers** (company, project) are separate from product switchers; label which is which and keep both inexpensive to change. Show the current workspace always: acting in the wrong one is a data and trust error.

## 16. Methods: inventory, card sorting, tree testing, first click

| Method | Question | Needs | Output |
| --- | --- | --- | --- |
| **Content inventory and audit** | What is there, who owns it, is it used? | A list of every page or object with owner, date, traffic, status | Keep, merge, rewrite, remove; the real scope |
| **Card sorting** | How do people group and name things? | 30 to 60 cards, participants | Groupings and candidate labels |
| **Tree testing** | Can people find things in this structure? | A text tree, 6 to 10 tasks | Success and directness per task |
| **First-click testing** | Is the first step right? | A screen or prototype | Where people click first |
| **Analytics review** | How do people move now? | Logs | Paths, searches, exits, zero results |

**Card sorting** (Spencer, *Card Sorting*, 2009)

- **Open:** people group cards and name the groups. Use to generate a structure and labels. **Closed:** people place cards into fixed groups. Use to check an existing or proposed set. **Hybrid:** fixed groups plus the option to create new ones.
- **Cards:** a real item each (a page, a feature, a product), written in neutral words, 30 to 60 cards, never so many that people tire (convention).
- **Sample size:** 15 people per audience group gives a correlation of about 0.90 with the results from a much larger sample; 30 gives about 0.95; 60 about 0.98 (NN/g, card sorting, from Tullis & Wood's study of 168 people). Tullis & Wood recommend 20 to 30. Take 15 as a floor for an open sort and run more for important structures (grade B: one simulation study).
- **Analyse** with a similarity matrix or dendrogram; read the group names, not only the numbers; see where people disagreed.
- **Limits:** a sort shows how people group, not whether they can find things; groupings reflect the cards, and wording on a card can steer. Follow with a tree test.

**Tree testing**

- **Procedure:** build the tree as text, in all its levels down to the lowest-level pages. Write tasks that describe a goal without using the label ("Find out how to get a refund" for a section called "Returns"). Define the correct answer. Each person tries to find it, one task at a time, by clicking through the tree (NN/g, tree testing).
- **Metrics:** **success** (reached a correct answer) and **directness** (went straight to it, without backtracking). High success with low directness means the path works but the labels mislead. Also record the first click and the place people chose wrongly (NN/g).
- **Number of tasks:** about 8 to 10 per person, with an easy first task as a warm-up (convention; the NN/g page does not give a count).
- **Sample size:** NN/g states that qualitative tree tests need few people and quantitative ones more; it names no figure. Tools commonly advise about 50 or more for quantitative comparison; this is a convention (as in [flows.md §6](flows.md)). A rate from a small group needs an interval: see [research.md](research.md) for the adjusted-Wald method.
- **Between-subjects for comparisons:** if you compare two trees, each person sees only one (NN/g).
- **Limits:** no visual design, no search, no context, so a tree test is a lower bound on findability.

**First-click testing.** The first click predicts the outcome: when it was right, people finished successfully 87% of the time, against 46% when it was wrong (Bailey & Wolfson 2009, grade B). Give a task and a screen and record where people click first and how long it takes. Fix the first step before the later ones.

**Analytics signals.** Search queries and zero-result queries (missing content, missing synonyms); paths that loop; pages with high exits after a first view (a wrong label); heavy use of a small part of the menu (the rest may be misplaced); people searching for something the menu already contains (a label that failed). Numbers show where, not why: pair them with a tree test or interviews.

## 17. Migrating without breaking memory

People have built a map of the old structure in their head, in bookmarks and in muscle memory.

- **Redirect every old URL** to its new home with a permanent redirect (HTTP 301 or 308), one to one, not to the home page. Test the list from analytics and inbound links before launch.
- **Keep old labels as synonyms** in search, in a small "formerly" note, and in the page text for a release or two. People search for the name they know.
- **Do not move the global frame and the content in one release.** Change what is least costly to learn first, and announce it.
- **Tell people before and where they look:** a short note at the old place pointing to the new, with the reason.
- **Keep the paths of the most used tasks** where they were, or provide a visible route (a "Where did X go?" search result) and a way to see the old layout for a limited time.
- **Measure after:** search, exits, support tickets and tree-test success on the old tasks. A drop in task success or a rise in "where is" tickets is the signal to adjust, not to explain.
- **A redesign is not a reason to rename.** Rename only what tests badly (section 16).

## 18. Navigation smells and fixes

| Smell | Why it hurts | Fix |
| --- | --- | --- |
| Menu mirrors the org chart | Labels and groups are the maker's | Rebuild from tasks and the audience's words; card sort |
| "Solutions", "Resources", "More" | Labels that predict nothing | Specific labels; break the bucket up |
| Same item in three menus with different names | People cannot tell it is one place | One name, one home, links elsewhere |
| Current page not marked | People cannot tell where they are | `aria-current`, plus weight or an indicator |
| Hamburger on desktop | Visible links are used more than hidden ones (NN/g 2016) | Show the items |
| A tab bar of 7 | Cannot be scanned or tapped reliably | 3 to 5 tabs; move the rest into a "More" list or a section |
| Dropdown closes when the pointer cuts the corner | The path to the item is lost | Delay, or a safe triangle ([overlays.md](components/overlays.md)) |
| Menu reorders by use | The map moves | Fixed main menu; recents in their own area |
| Search icon with no field | Costs a click and hides the main tool | Visible field in large content |
| Zero results with no help | A dead end | Suggestions, popular items, contact |
| Filters that reset on Back | Work is lost | Filters in the URL |
| Back does not return to the same list position | The person loses their place | Restore scroll and state |
| Infinite scroll with no footer or position | Cannot reach anything below or come back | Explicit pagination or "Load more" with saved position |
| A modal opened from a modal from a menu | Back and focus go wrong | A flatter route; a page instead of nested overlays |
| Home that is a wall of promotions | The way in is lost | The core task or the person's last place at the top |
| Deep links land on the home screen | Sharing and notifications break | Resolve the full path after sign-in |
| Cute names (Hive, Orbit, Nest) as the only label | They must be learned first | Plain word, brand name second |
| Renamed with no redirect | Bookmarks and search fail | Redirect and keep the old name as a synonym |

Sources: Rosenfeld, Morville & Arango, *Information Architecture* (4th ed., 2015); Spencer, *Card Sorting* (2009); Krug, *Don't Make Me Think*; NN/g on card sorting, tree testing and hidden navigation; Larson & Czerwinski 1998; Bailey & Wolfson 2009; WCAG 2.2; Baymard's product-list benchmark (2025) for filters; GOV.UK Service Manual (from memory, not rechecked).

## 19. Checks

- [ ] The content was inventoried and each item has one home before any menu was drawn.
- [ ] One organisation scheme is used per level; exact schemes are used for lookup lists.
- [ ] The structure was tested by card sort (15 or more per audience) and tree test, or the report says it was not.
- [ ] Global navigation has the same items in the same order on every page, and no more than about nine.
- [ ] Every label uses the audience's words, leads with the key word and does not overlap another label.
- [ ] The current place is marked in the menu and in the page title with more than colour.
- [ ] Each view that can be reached has its own URL; filters, sort and the open item are in it.
- [ ] Back returns to the previous list with scroll, filters and selection intact; refinements replace history entries instead of adding them.
- [ ] After navigation, focus moves to the new heading or main region.
- [ ] Search is visible, tolerates misspellings and old names, and zero results offers a route onward.
- [ ] Faceted filters combine with AND across facets and OR within one, show counts, and show applied filters with a clear-all.
- [ ] The main menu does not reorder itself by use; adaptive items sit in a separate recents area.
- [ ] Any rename or move has a one-to-one permanent redirect and the old label as a search synonym.
