# Content strategy

*The layer under the pages: content models, structured content and reuse, controlled vocabularies, metadata, editorial workflow and governance, audits, retirement, and designing with real content.*

Navigation decides how people move through content; this file decides what the content is, how it is stored and who keeps it true. The navigation side (organisation schemes, labels, facets as an interface, card sorting and tree testing) is in [../navigation.md](../navigation.md), whose section 12 introduces taxonomies and tags; the words themselves are [../writing.md](../writing.md); worst-case content for layouts is [../details.md](../details.md) section 3; long documents are [../media/documents.md](../media/documents.md); the parallel discipline for design tokens is [../systems.md](../systems.md). Not covered: search-engine tactics, marketing editorial calendars, and the choice of a specific CMS product.

## Contents

1. What a content strategy decides
2. The content model
3. Building a model, with a worked example
4. Structured content and reuse across channels
5. Taxonomy and controlled vocabularies
6. Metadata
7. Editorial workflow and governance
8. The content audit, with an inventory template
9. Lifecycle and retirement
10. Designing with real content
11. Sources
12. Checks

## 1. What a content strategy decides

Halvorson and Rach (2012) split the work into four parts: two about the content (substance, structure) and two about people (workflow, governance). Use the split as a checklist; a strategy missing any column fails in production even when the pages look right.

| Part | The question it answers | The artefact that proves it was decided |
| --- | --- | --- |
| Substance | What do we publish, for whom, and what do we refuse to publish? | Purpose statement per content type; a "we do not publish" list |
| Structure | What are the types, fields, relationships and vocabularies? | Content model (section 2), taxonomy (section 5), metadata schema (section 6) |
| Workflow | How does a piece move from request to retirement, and who touches it? | State diagram and role table (section 7) |
| Governance | Who may change the model, the vocabulary and the rules, and how often is content reviewed? | Decision rights, review cadence, style guide (section 7) |

- **Write the refusal list first.** Most content problems are content that should never have been published, and a written "no" stops the next request before it becomes a page.
- **Decide structure before templates.** A template drawn before the model fixes a layout that the content then has to be bent into.

## 2. The content model

A content model names each **type** of content, the **attributes** (fields) each type has, and the **relationships** between types. It is a model of the subject, not of the screens (Atherton & Hane 2017): an Event, a Speaker, a Venue, not a "homepage hero".

| Attribute kind | Use for | Rule |
| --- | --- | --- |
| Short text | Titles, names, labels | Set a hard maximum from real data (section 10) |
| Rich text | Body copy | Allow only semantic marks: heading levels, emphasis, link, list, quote. No colours, sizes or columns, because presentation belongs to each channel |
| Number, date, duration | Prices, start times, reading time | Store the value with its unit and time zone; format at display time ([../internationalization.md](../internationalization.md)) |
| Enumeration | Status, audience, format | Values come from a controlled list (section 5), never free text |
| Reference | A link to another item | Use instead of copying text from that item: one fact, one place |
| Asset | Image, video, file | Carry alt text, credit, licence and expiry as fields of the asset, not of the page |
| Boolean | Flags | Name it as a yes/no question ("is_featured"); avoid two flags that can contradict |

**Relationships** are one-to-one, one-to-many or many-to-many. Decide the direction (does an Event list its Speakers, or does a Speaker list Events?) by asking which side editors maintain; derive the reverse view by query.

Rules for every model:

- **Chunk to the smallest unit any channel uses.** A summary separate from the body lets a card, an email and a voice reply use the summary without cutting the body mid-sentence.
- **No layout fields.** "Left column text" and "banner colour" tie content to one design and break the next redesign.
- **One fact, one place.** A speaker's biography lives on Speaker and is referenced; a copy on each Event drifts within months (convention).
- **Required means required.** Mark a field required only if publishing without it is wrong, and then enforce it in the editor so nothing ships without it.
- **Every type has an owner role and a review interval** (section 7), because a type with no owner is content nobody is paid to keep true.

## 3. Building a model, with a worked example

1. **List the nouns.** From research notes, support tickets and existing pages, list the things people ask about. Merge synonyms.
2. **Find the types.** A noun that has its own attributes and is referred to from several places is a type; a noun that only describes another is an attribute.
3. **Draw the relationships** with cardinality on each line.
4. **Define the attributes** of each type in the table below.
5. **Fill it with ten real items per type,** including the longest and the emptiest. Any field nobody can fill is cut; any fact that has nowhere to go is a missing field.
6. **Map each field to each channel** (section 4). A field no channel uses is cut.
7. **Review with editors and developers together,** because one owns the authoring cost and the other the query cost.

Attribute definition template, one row per field:

| Field | Kind | Required | Cardinality | Validation | Used by | Example |
| --- | --- | --- | --- | --- | --- | --- |
| title | Short text | Yes | 1 | 8 to 70 characters | All | "Late-night swim sessions" |
| summary | Short text | Yes | 1 | 60 to 160 characters | Cards, email, search, voice | "Adults-only lane swimming on Thursdays until 22:00." |
| starts_at | Date-time | Yes | 1 | ISO 8601 with offset | All | 2027-01-14T19:30:00+00:00 |
| venue | Reference to Venue | Yes | 1 | Must exist | Web, app, maps | Central Pool |
| speakers | Reference to Person | No | 0 to many | | Web, app | |
| audience | Enumeration | Yes | 1 to many | From vocabulary "audience" | Filters, email segments | adults |

The length limits above are examples (estimate); set yours from the distribution of your own content.

A model written as data, which a CMS schema or a JSON Schema can be generated from:

```yaml
Event:
  owner: programmes-team
  review_every: 90d
  fields:
    title:     { kind: text, required: true, max: 70 }
    summary:   { kind: text, required: true, max: 160 }
    body:      { kind: rich-text, marks: [h2, h3, em, strong, link, list] }
    starts_at: { kind: datetime, required: true }
    venue:     { kind: ref, to: Venue, required: true }
    speakers:  { kind: ref, to: Person, many: true }
    audience:  { kind: enum, vocabulary: audience, many: true, required: true }
Venue:
  owner: facilities-team
  review_every: 365d
  fields:
    name:      { kind: text, required: true, max: 60 }
    address:   { kind: text, required: true }
    access:    { kind: rich-text, required: true }
```

## 4. Structured content and reuse across channels

**Create once, publish everywhere** (COPE) was NPR's name, set out by Daniel Jacobson in 2009, for storing content once, free of display, and letting every channel request what it needs through an API. The precondition is the model in section 2: content locked in page-shaped blobs cannot be reused.

| Reuse pattern | How it works | Use for | Risk |
| --- | --- | --- | --- |
| Reference | Item B points at item A and shows it live | Shared facts: prices, opening hours, people | A change to A appears everywhere at once: show editors where A is used |
| Fragment | A small reusable block (a disclaimer, a warning) inserted by reference | Legal text, safety notes | Fragments that read wrongly out of context |
| Variant fields | Optional channel-specific fields with fallback | `social_title` falls back to `title` | Variants that silently go stale |
| Conditional text | Text marked for an audience or product, filtered at publish | Documentation across product editions (DITA conditional processing) | Untestable combinations; keep conditions to a few |
| Translation | Each locale is a linked version of the same item | Multilingual sites | Locales drifting from the source: track source version per locale |

- **Fallback order is explicit.** For each channel, write which field it reads first and what it falls back to, so nothing renders empty.
- **Write channel-neutral by default.** "Select", not "click", "see below" never, because the item may be read aloud or on a watch ([conversation.md](conversation.md) for voice).
- **Technical documentation can use DITA** (OASIS), whose topic types (concept, task, reference) are a ready-made model for help content; pair it with [learning.md](learning.md) section 8 for the help surface.
- **Publish structure to machines too.** Search engines and assistants read schema.org markup; generate it from the model, never by hand per page:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Late-night swim sessions",
  "description": "Adults-only lane swimming on Thursdays until 22:00.",
  "startDate": "2027-01-14T19:30:00+00:00",
  "location": { "@type": "Place", "name": "Central Pool", "address": "1 High Street, Exampletown" }
}
</script>
```

## 5. Taxonomy and controlled vocabularies

ANSI/NISO Z39.19-2005 (reaffirmed 2010) covers the family of controlled vocabularies, and ISO 25964-1:2011 covers thesauri; SKOS (W3C Recommendation, 2009) is the format for publishing them as linked data.

| Structure | What it adds | Use when |
| --- | --- | --- |
| Controlled list | One fixed set of values | Status, format, region: short and stable |
| Synonym ring | Terms treated as equivalent at search time | Search must match "car", "auto", "vehicle" |
| Taxonomy | Hierarchy: broader and narrower terms | Browsing by category; one main parent per term |
| Thesaurus | Hierarchy plus preferred and non-preferred terms plus related terms | Large collections indexed by many editors |
| Ontology | Typed relationships between kinds of things ("is located at", "is taught by") | Content that machines must reason over, knowledge graphs |

The three relationships of a thesaurus (Z39.19; ISO 25964-1):

| Relationship | Tags | Example |
| --- | --- | --- |
| Equivalence | USE / UF (used for) | "Jogging" USE "Running" |
| Hierarchical | BT / NT (broader, narrower term) | "Running" BT "Sport" |
| Associative | RT (related term) | "Running" RT "Footwear" |

```turtle
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .
@prefix ex:   <https://example.com/topics/> .

ex:running a skos:Concept ;
  skos:prefLabel "Running"@en ;
  skos:altLabel  "Jogging"@en ;
  skos:broader   ex:sport ;
  skos:related   ex:footwear .
```

**Facets** classify the same item along independent dimensions (topic, audience, format, date), an idea that goes back to Ranganathan's faceted classification (1933). Rules:

- **Each facet answers one question** and its values do not overlap, so an item never fits two values for the wrong reason.
- **Preferred terms come from the audience's words:** search logs, support tickets and card sorts ([../navigation.md](../navigation.md) section 16), not the organisation chart.
- **Every term has a scope note** (one sentence on what it includes and excludes), because two editors will otherwise tag the same item differently.
- **Retire, do not delete, a term:** mark it non-preferred and point it at its successor so old items and saved searches still resolve.
- **Test tagging consistency:** give two editors the same 20 items and compare; low agreement means the scope notes are unclear (convention).

## 6. Metadata

Metadata is data about the content: **descriptive** (what it is about), **structural** (how parts fit together) and **administrative** (who owns it, rights, dates) (NISO, *Understanding Metadata*, 2017). Dublin Core's 15 elements (ISO 15836-1:2017) are a tested minimum for descriptive metadata: title, creator, subject, description, publisher, contributor, date, type, format, identifier, source, language, relation, coverage, rights.

Minimum set for every item in a product or site (convention):

| Field | Kind | Why |
| --- | --- | --- |
| id | Stable identifier, never reused | Links, analytics and redirects survive title changes |
| type | From the model | Drives templates and queries |
| title, summary | Text | Every listing, search result and share card |
| owner | Role and named person | Someone answers for accuracy |
| status | Draft, in review, published, review due, archived | Workflow and filtering |
| created, updated, last_reviewed | Dates | "Updated" is not "checked": record review separately |
| review_by or expires_at | Date | Time-bound content removes itself (section 9) |
| audience, topic | From vocabularies | Facets, personalisation, audits |
| language | BCP 47 tag | Screen readers, translation, search |
| rights | Licence, credit, expiry | Images and quotes taken down on time |

- **Derive what a machine can know** (dates, word count, language, links), and ask authors only for judgement (summary, audience, topic), because every manual field costs time on every item.
- **Validate at authoring time,** not in a quarterly clean-up: a required field left empty is a bug in the editor.

## 7. Editorial workflow and governance

**States.** Draft → In review → Approved → Scheduled → Published → Review due → Archived. Every state has one owner role and a maximum dwell time, so stuck items surface.

| Role | Does | Decides |
| --- | --- | --- |
| Requester | Asks for content with a purpose and audience | Nothing about wording |
| Author | Writes in the model | Wording within the style guide |
| Editor | Checks against style, model and accessibility | Whether it is ready |
| Subject expert | Checks facts | Whether it is true |
| Legal or compliance | Checks regulated claims | Whether it may be said |
| Publisher | Schedules and releases | When it goes live |
| Content owner | Keeps the item true over time | Revise, keep or retire at review |

- **Put review intervals on types, by risk** (estimate, tune to your field): prices, legal, health and safety at least every 3 months; product help at each release; evergreen guides every 12 months; news never, it is dated and archived.
- **Governance needs written decision rights:** who approves a new content type, a new vocabulary term, a style-guide change. Run changes to the model like changes to a design system: proposal, review, versioned release ([../systems.md](../systems.md) section 12).
- **Measure the workflow:** time in each state, items past review date, items without an owner. These three numbers show whether governance is working.

## 8. The content audit, with an inventory template

An **inventory** is quantitative: every item and its facts. An **audit** is qualitative: a judgement on each item or a sample (Land 2014). For a large estate, inventory everything by crawl or CMS export, then audit a stratified sample by type and traffic.

Inventory columns (paste into a spreadsheet; one row per item):

```csv
id,url,title,type,owner,status,language,last_updated,last_reviewed,views_90d,inbound_links,word_count,accuracy_1to3,usefulness_1to3,findability_1to3,voice_1to3,accessibility_pass,ROT,action,target_id,notes
```

- **ROT flag:** redundant (duplicates another item), outdated (no longer true), trivial (no audience purpose) (convention).
- **Scores** of 1 to 3 per criterion are enough; finer scales add disagreement, not information (estimate).

| Finding | Action | Then |
| --- | --- | --- |
| True, used, on-model | Keep | Set review date |
| True and needed, weak writing or structure | Revise | Move into the model |
| Two or more items say the same thing | Merge | Redirect the losers to the survivor |
| Outdated with a successor | Retire and redirect | 301 to the successor |
| Outdated or trivial, no successor | Retire | 410, remove from search and sitemaps |
| A top task with no item | Create | Brief against the model |

Report the audit as counts by action and type, plus the ten highest-traffic items that fail, because that list gets funded.

## 9. Lifecycle and retirement

Plan, create, publish, maintain, retire. Retirement is the stage most teams never design, and its absence is why estates grow until no one trusts search.

- **Set the end at the start.** Offers, events and campaigns get `expires_at` when created; on that date they unpublish or switch to an "ended" state automatically.
- **Redirect what has a successor** with HTTP 301; answer 410 Gone for what has none (RFC 9110), never a soft 200 page that says "not found".
- **Keep an archive only with a label:** "Archived on 3 March 2026. This page is no longer updated." Archived pages leave site search by default.
- **Fix inbound links at the source** and remove retired items from sitemaps, feeds and in-product links the same day.
- **Respect retention law:** some records (financial, medical, regulatory notices) must be kept for a fixed period; archive them privately rather than delete.
- **Show freshness where it matters:** "Last reviewed" with a date on health, legal and pricing content, because people judge trust partly by date (convention).

## 10. Designing with real content

Placeholder text hides the three things that break layouts: length, structure and tone. Designing with real content is a maxim from practice (grade C), but every failure it prevents is measurable in the build.

1. **Collect real samples** for each type before layout: at least ten, including the shortest, the longest, one with no image, one in the longest supported language.
2. **Measure the distribution** of each text field and design to the 95th percentile, with a defined behaviour (wrap, truncate with full text available, or a different layout) for the maximum.
3. **Write proto-content where none exists:** the real sentence the page needs, by someone who knows the subject. A draft that is 80% right reveals hierarchy; lorem ipsum reveals nothing.
4. **Stress the template** with the worst cases in [../details.md](../details.md) section 3 and text expansion from [../internationalization.md](../internationalization.md).
5. **Feed the measured limits back into the model** as validation (section 3), so the CMS stops content the design cannot hold.

Measure a field across an export (Node, run December 2026 on a sample):

```js
// lengths.mjs: length distribution of one field across real content
// usage: node lengths.mjs export.json title
import { readFileSync } from 'node:fs';

const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const len = (s) => [...seg.segment(String(s ?? ''))].length;

export function lengthStats(values) {
  const n = values.map(len).sort((a, b) => a - b);
  if (!n.length) return null;
  const at = (p) => n[Math.max(0, Math.ceil((p / 100) * n.length) - 1)];
  return { count: n.length, min: n[0], median: at(50), p95: at(95), max: n.at(-1) };
}

const [file, field] = process.argv.slice(2);
if (file && field) {
  const items = JSON.parse(readFileSync(file, 'utf8'));
  console.log(lengthStats(items.map((item) => item[field])));
}
```

It counts graphemes, so "é" and an emoji count as one character each, which is what a reader sees.

## 11. Sources

Halvorson & Rach, *Content Strategy for the Web*, 2nd ed., 2012. Atherton & Hane, *Designing Connected Content*, 2017. Jacobson, "COPE: Create Once, Publish Everywhere", ProgrammableWeb, 13 October 2009 (NPR used the term earlier that year). Land, *Content Audits and Inventories*, 2014. ANSI/NISO Z39.19-2005 (R2010); ISO 25964-1:2011; W3C SKOS Reference, 2009; ISO 15836-1:2017 (Dublin Core); NISO, *Understanding Metadata*, 2017; OASIS DITA; schema.org; RFC 9110 (HTTP semantics). Rosenfeld, Morville & Arango, *Information Architecture*, 4th ed., 2015.

## 12. Checks

- [ ] A written refusal list and a purpose per content type exist
- [ ] The model names types after the subject, with no layout fields
- [ ] Every field has kind, required, cardinality, validation and the channels that use it
- [ ] Shared facts are references, not copies; each fact is stored once
- [ ] Each channel has a written field fallback order and renders no empty slots
- [ ] Enumerations draw from controlled vocabularies with scope notes and an owner
- [ ] Retired terms point to successors; no term was deleted outright
- [ ] Every item carries id, owner, status, last_reviewed and review_by or expires_at
- [ ] Workflow states have owner roles; items past review date are counted and reported
- [ ] An inventory exists with the template columns; the audit sample covers every type
- [ ] Retired URLs answer 301 to a successor or 410, and leave search and sitemaps
- [ ] Layouts were built from measured real content, designed to the 95th percentile with a defined maximum
