/**
 * The concept round, as written by hand: the questions, the typical versions, the concept axes,
 * the mechanisms and the component recasts. tools/build-concepts.mjs checks this file and writes
 * assets/concepts.json and references/recasts.md. Edit here, not there.
 *
 * Line formats
 *   axes        id | name | what to do | what it suits
 *   mechanisms  id | what it does | the state it can carry | where to find one
 *   recasts     name | the form | choose it when | code that helps (or -)
 */

/* ── the interview ─────────────────────────────────────────────────────── */
export const QUESTIONS = [
  {
    id: 'next', round: 1, media: ['*'], header: 'Outcome',
    ask: 'When this works, what does the person do next?',
    changes: 'the one primary action, what is large, what is cut',
    options: ['Gets in touch or books', 'Buys or signs up', 'Understands, and tells someone', 'Finishes a task faster'],
    ifUnknown: 'the action the current version leads to; else the one that makes the owner money or time',
  },
  {
    id: 'moment', round: 1, media: ['page', 'screen', 'shop', 'email', 'social'], header: 'Moment',
    ask: 'Where are they when they meet it?',
    changes: 'density, type size, how much is asked at once, phone first or desk first',
    options: ['On a phone, between things', 'At a desk, comparing options', 'Already a customer, using it daily', 'Sent here by someone they trust'],
    ifUnknown: 'phone, between things',
  },
  {
    id: 'distance', round: 1, media: ['poster', 'packaging', 'signage'], header: 'Distance',
    ask: 'How far away is the first look, and for how long?',
    changes: 'word count, the size of the largest thing, contrast',
    options: ['Across a street, two seconds', 'Across a room, ten seconds', 'In the hand, a minute', 'On a phone screen, a flick'],
    ifUnknown: 'across a room, ten seconds',
  },
  {
    id: 'reading', round: 1, media: ['deck', 'document'], header: 'Use',
    ask: 'Will someone present it, or will it be read alone?',
    changes: 'words per page, whether each page must stand by itself',
    options: ['Presented in a room', 'Read alone, then discussed', 'Both, from one file'],
    ifUnknown: 'read alone, then discussed',
  },
  {
    id: 'decision', round: 1, media: ['dashboard'], header: 'Decision',
    ask: 'What do people decide after looking at this, and how often?',
    changes: 'which number leads, what is hidden, the time range, what counts as an alarm',
    options: ['Whether to step in now', 'What to do today', 'Whether the plan is working', 'What to tell someone else'],
    ifUnknown: 'whether to step in now, several times a day',
  },
  {
    id: 'truth', round: 1, media: ['*'], header: 'Only yours',
    ask: 'What is true of this and of nobody else? An object, a place, a habit, a way of making it, a number you can prove.',
    changes: 'everything: the idea, the image, the type, the signature piece',
    options: ['How it is made', 'Who makes it, or for whom', 'A place or an object', 'A number I can prove'],
    ifUnknown: 'read the material supplied for nouns a competitor could not use; list ten; pick the one that can be drawn',
  },
  {
    id: 'reach', round: 1, media: ['*'], header: 'How far',
    ask: 'How far from the usual may it go?',
    changes: 'how many of the typical choices are replaced: about 3, 6 or 9 of 12',
    options: ['Familiar, only finer', 'Clearly ours', 'People remember it tomorrow'],
    ifUnknown: 'clearly ours; familiar for tools used all day',
  },
  {
    id: 'keep', round: 1, media: ['redesign'], header: 'Keep',
    ask: 'What must stay exactly as it is?',
    changes: 'the edges of the redesign: names, URLs, brand colour, the words, the order of a form people know',
    options: ['The logo and brand colour', 'The words', 'The structure people know', 'Nothing is sacred'],
    ifUnknown: 'logo, brand colour, navigation labels and URLs stay',
  },
  {
    id: 'hurts', round: 1, media: ['redesign'], header: 'What hurts',
    ask: 'What is the current one costing you?',
    changes: 'where the first hour goes, and what the before and after has to prove',
    options: ['People do not act', 'It looks like everyone else', 'It looks unfinished or dated', 'People get lost or complain'],
    ifUnknown: 'run the audit and the proof script; lead with the worst finding',
  },
  {
    id: 'feel', round: 2, media: ['*'], header: 'Feel',
    ask: 'Which of these is closest? (show rendered concepts, not words)',
    changes: 'the concept that gets built',
    options: ['Concept A', 'Concept B', 'Concept C', 'Parts of two: say which'],
    ifUnknown: 'the concept that fails the swap test hardest: the one a competitor could least use',
  },
];

/* ── the typical version ───────────────────────────────────────────────── */
// Twelve choices nearly every generated or templated version makes. Print these, then decide which to replace.
export const TYPICAL = {
  page: ['Headline centred in the first screen', 'Small label or pill above the headline', 'Two buttons side by side: one filled, one outlined', 'A row of grey logos', 'Three equal cards: icon, title, two lines', 'Alternating picture-left, picture-right rows', 'Three or four big numbers in a row', 'Quotes in cards with round portraits', 'Questions in an accordion near the end', 'A closing band that repeats the headline and button', 'Four columns of links in the footer', 'Everything fades and slides up on scroll'],
  shop: ['Large hero photo with text on top', 'Row of round category pictures', 'Four product cards, same crop, same shadow', 'Percent-off badges on corners', 'Star rating beside every price', 'Three trust icons: delivery, returns, support', 'Gallery on the left, buy box on the right', 'Tabs for description, details, reviews', '"You may also like" carousel', 'Discount for an email address', 'A sticky bar that repeats the button', 'Payment logos in the footer'],
  dashboard: ['Dark sidebar with an icon beside every label', 'Greeting with the person\'s name', 'Four stat cards across the top with a green or red arrow', 'One wide area chart with a gradient fill', 'A donut chart', 'A recent activity list', 'A table with a coloured pill in every row', 'Every block in a white card with the same shadow', 'A date picker top right', 'Avatars overlapping in a corner', 'Purple or blue as the only accent', 'Empty cards that say "No data"'],
  screen: ['Large title, then a stack of rounded cards', 'Search field under the title whether needed or not', 'Row of filter chips', 'Icon in a tinted square beside every row', 'Chevron on every row', 'Floating round button', 'Five tabs along the bottom', 'Illustration of a person for the empty state', 'Full-width button pinned to the bottom', 'Progress ring', 'Onboarding in three swipeable pages with dots', 'Confetti on success'],
  poster: ['Title centred at the top, details centred below', 'Photo with a dark gradient so white text can sit on it', 'Three type sizes, all close together', 'A rounded rectangle around the date', 'Icons beside date, time and place', 'A gradient background', 'Decorative blobs or stars', 'Every line in capitals', 'Logos in a strip along the bottom', 'A QR code dropped in a corner', 'Equal margins with everything inside them', 'Two unrelated display faces'],
  deck: ['Title and three bullets on every slide', 'A title that names the topic instead of the point', 'Icons in circles, three across', 'Stock photo on the right half', 'A gradient cover', 'Logo and page number on every slide', 'A chart with every colour in the theme', 'A timeline of chevrons', 'A 2x2 with us at the top right', 'An "Agenda" slide', 'A "Thank you" slide', 'Everything centred'],
  social: ['Bold statement on a gradient', 'Rounded photo with a sticker', 'Fake interface window', 'Emoji as bullets', 'Arrow saying swipe', 'Handle in a pill at the bottom', 'Numbered tips, one per slide', 'Every word the same size', 'Drop shadow on type', 'Before and after split down the middle', 'Logo in the corner', 'A quote in giant quotation marks'],
  packaging: ['Logo centred on a plain colour', 'Product name in small spaced capitals', 'Botanical line drawing', 'Kraft texture to mean natural', 'Three round claim badges', 'One flat colour per variant', 'A made-up founding date', 'Illustration cropped at the corner', 'Foil on the logo', 'Story paragraph on the back nobody reads', 'Sans serif in one weight', 'Cream background'],
  identity: ['Initial inside a rounded square', 'Geometric sans wordmark in lower case', 'Gradient mark', 'Abstract loop, knot or spark', 'A hidden arrow or letter', 'Purple, blue or teal', 'Mark on the left, word on the right, always', 'Pattern made by repeating the logo', 'Mockup on a tote bag', 'Three brand adjectives', 'Six equal swatches', 'Two sans serifs as the pair'],
  email: ['Logo centred in a coloured bar', 'Hero picture that is blocked by default', 'Greeting with a first name', 'Three columns that stack', 'Several buttons of equal weight', 'Grey 12 px footer', 'Social icons in a row', 'Everything inside a white card on grey', 'Headline repeats the subject line', 'Image of text', 'A countdown', 'Two paragraphs before the point'],
};

/* ── concept axes ──────────────────────────────────────────────────────── */
export const AXES = {
  structure: {
    page: `
index | The page is a list | One well-set list of real things is the first screen and the navigation; each line opens in place | many works, dishes, projects, places
instrument | The page can be operated | The first screen is the product working on the visitor's own input; words explain it afterwards | tools, calculators, anything with an instant result
specimen | One object, life size | One thing shown at true size with thin annotations that carry the facts | physical goods, materials, devices
ledger | A table does the selling | Rows, figures and rules, set beautifully; the price is in the open | services, pricing, comparisons, trades
route | A line runs through it | One drawn line starts in the headline and passes through every section, becoming what each one needs | processes, journeys, supply, logistics
day | The page keeps hours | Sections follow the clock of a real day; light and density change with it | hospitality, clinics, bakeries, transport
cutaway | Layers peel back | The same object in the same place, one layer removed per scroll | engineering, food, architecture, anatomy
contact-sheet | Every frame at once | A dense sheet of small pictures; choosing one makes it large in place | photography, archives, portfolios
letter | Someone writes to you | One column, one voice, a signature; pictures sit where they are mentioned | small makers, causes, founders, invitations
marginalia | The margin talks back | A calm main text with a busy margin: notes, prices, sources, small pictures | expertise, wine, books, law, research
stage | One thing stays, the rest passes | A fixed object that changes as the words go by, with the words in charge | one product with several states
bench | Two things side by side | The old way and this way, or two choices, run down the page in step | switching, alternatives, before and after
shelf | You browse by moving along | Objects stand on a baseline at relative size, and you walk past them | ranges, books, bottles, shoes
front-page | An edition | Several stories of different weight in a compound grid, dated today | news, events, active organisations
manual | Numbered figures | Real steps with drawings and short captions; the product is what makes step three easy | how-to, kits, software with a method
map | Placed, not listed | Content sits where it is; the page is a plan of a building, a region, a system | venues, campuses, networks, tours
question | It answers in order | The visitor's real questions as the only headings, in the order they arise | services, health, insurance, anything with doubt
receipt | It adds up as you go | A running total or summary builds beside the reading and ends as the action | configurable goods, quotes, donations
`,
    screen: `
one-thing | One thing at a time | A single item fills the view; the next waits behind it | triage, review, study, decisions
canvas | The data is the interface | The chart, map or plan takes the full view; controls live on it | monitoring, planning, spatial work
sentence | A sentence with blanks | Settings or filters read as a sentence whose underlined words are the controls | filters, rules, automations, bookings
ledger | Rows that open in place | Dense rows; the chosen one grows without leaving the list | finance, orders, files, contacts
instrument | A panel with one dial | One large control and its reading; the rest is tucked below | timers, climate, audio, health
timeline | Time is the axis | Now is a line; what matters is placed before and after it | schedules, operations, care, logs
desk | Things on a surface | A few objects with real sizes and states, moved by hand | creative tools, small collections
split | Say and see | Words or controls on one side, the live result on the other | editors, configuration, AI tools
morning | A short edition | A written summary that says what changed, with figures inside the sentences | dashboards read once a day
stack | A deck you deal through | The top card is the task; done ones leave with a gesture | approvals, learning, inbox
`,
    poster: `
one-word | One word does it | The largest word fills the sheet edge to edge; the rest is small and exact | events, launches, causes
crop | Too close | The subject cropped until it is almost abstract, still recognisable | food, objects, people, sport
diagram | A drawing that explains | A real diagram, chart or score as the picture | talks, science, music, transport
scale | Tiny against vast | One small true thing in a very large quiet field | luxury, silence, safety, space
repeat | One mark, many times | A single mark repeated with one change, which is the message | series, time, crowds
stack | Set solid | Words stacked to a block with no gaps, colour changing by line | line-ups, programmes, sales
fold | Two readings | The sheet reads one way from afar and another up close | campaigns, theatre, wit
edge | Off the sheet | The subject enters from an edge and leaves; the type sits where it is not | motion, travel, dance
index | The programme is the picture | Every date or name set as one beautiful table | seasons, festivals, menus
object | The thing itself | One object, straight on, lit well, with a caption | exhibitions, products, craft
`,
    deck: `
sentence | One sentence a slide | The point as a full sentence, large; proof underneath only if asked for | presented, persuasive
document | Pages, not slides | A designed page with a headline that states the point and one exhibit | read alone, boards
exhibit | One picture, talked over | Full-bleed evidence, a five-word caption | stories, product, field work
build | One drawing that grows | The same diagram on every slide, one part added each time | systems, strategy, architecture
ledger | Numbers first | One figure or one table a page, with its meaning in words | finance, results
question | It argues with you | Each slide opens with the audience's objection and answers it | sales, change, funding
`,
  },
  type: `
giant-word | One word is the image | One word or number set as large as the space allows; everything else at reading size
condensed-stack | Tall and tight | Condensed capitals stacked with almost no leading, against small quiet text
small-exact | Nothing is big | Everything between 12 and 20 px, placed with great care in a lot of space
light-huge | Large and thin | A light weight at display size where the ground is calm enough to hold it
book | Set like a book | A true text face, old-style figures, small caps, generous margins; no display face at all
signage | Read at speed | A sturdy sans or stencil built for distance, with arrows and numerals used as pictures
extended | Wide and low | An extended face in few words, running along a baseline
figures | Numerals lead | Large, beautiful tabular figures; words are captions to them
lettered | Drawn for this | The headline is drawn or modified by hand; one ligature or cut belongs only here
two-voices | Two faces in dialogue | One face for the maker, another for the reader or the machine, never mixed in a line
mono-data | Typewriter where it is true | Monospace only on codes, measures and times; a warmer face for everything said
weight-response | Weight carries state | A variable face whose weight changes with importance, progress or the pointer
`,
  colour: `
flood | One colour fills the view | The ground itself is the brand colour; white space becomes colour space | pop play drive appetite
paper-spot | Paper and one plate | Near-white stock, black, one spot colour used like a second printing plate | editorial precise heritage
duotone | Two inks | Everything, photographs included, printed in two inks and their overprint | editorial retro pop
one-hue | One hue, many depths | A single hue from pale to near black; hierarchy is lightness alone | mono water calm
stock | Coloured stock | Each section or member sits on its own paper colour from one family | sweet pastel hearth season
night-lamp | A dark room, one lamp | Deep tinted ground, soft text, one lit thing | night luxe neon
material | The colour of the thing | Colours sampled from the real material, wood, glaze, metal, dye | material botanical hearth heritage
sky | One long gradient | The ground travels through neighbouring hues as the reader moves | sunset water season
`,
  image: `
life-size | At true size | The object photographed straight on and shown at its real dimensions
process | Hands at work | Documentary pictures of it being made, in order, with captions
halftone | Printed dots | Photographs redrawn as dots or lines in the palette's ink
one-line | One line weight | Drawings in a single stroke width, no fills, one hand throughout
diagram | Explains itself | Exploded views, sections, plans, scores: pictures that carry facts
type-only | No pictures | Words, rules and space do everything
marks | Marks from the trade | Stamps, labels, crop marks, chalk, stitches: the subject's own graphic language
macro | Closer than usual | Texture so near that it becomes a pattern
data-drawn | The data draws it | The picture is generated from the subject's real numbers
cut-out | Cut from its background | The object cut out and allowed to break the grid
`,
  rhythm: `
long-breath | One slow idea after another | Few sections, each a full view, large gaps
crescendo | Small to large | Starts at whisper size and grows to one full-bleed moment
dense-empty | Dense, then nothing | One packed section beside one nearly empty one
steady-break | A strict beat, one break | A regular grid that is broken exactly once, where it matters
staccato | Short and quick | Many small sections of different heights
full-margin | Bleed and margin | Edge-to-edge moments alternate with narrow, quiet columns
`,
};

/* ── mechanisms: how a signature piece carries its state ───────────────── */
export const MECHANISMS = `
fills | A vessel fills or drains | progress, quota, capacity, time left | tanks, jars, syringes, batteries, tides
turns | Something rotates to a stop | choice among a few, amount, tuning | taps, dials, locks, compasses, turntables
slides | A marker runs along a scale | range, position, price, date | rulers, faders, abacus beads, tide tables
folds | A sheet opens or closes | more detail, menu, summary to full | maps, letters, menus, origami
unrolls | A length pays out | reading progress, history, feed | tape measures, scrolls, receipts, fabric bolts
stacks | Things pile, fan or deal | several items, order, priority | plates, cards, records, tickets
flips | A face turns over | changed value, on or off, front and back | departure boards, signs in shop doors, tiles
stamps | A mark is pressed | done, approved, dated, verified | postmarks, seals, library cards, passports
stitches | A line joins two edges | connection, completion, matching | seams, zips, bindings, sutures
weighs | A balance tips | comparison, trade-off, fairness | scales, seesaws, mobiles
draws | A line is drawn | route, signature, link between parts | plotters, chalk, skates, vapour trails
prints | An image arrives in lines or dots | loading, generating, confirming | risograph, receipts, darkroom, teletype
opens | A cover, door or lid moves | reveal, entry, unlock | drawers, shutters, tins, curtains
tunes | Noise settles into signal | search, focus, loading, matching | radios, lenses, orchestras
grows | Something adds a part | streak, learning, saving, membership | vines, crystals, tree rings, knitting
burns | Something is used up | expiry, countdown, remaining tries | candles, matches, ice, soap
lights | A lamp comes on or moves | availability, attention, day and night | windows, lighthouses, stage lamps
snaps | A part clicks into its place | valid input, attach, configure | press studs, bricks, lens mounts
ripples | A surface answers a touch | received, sent, sound, contact | ponds, drumheads, jelly
sorts | Loose things find their order | filtering, grouping, tidying | coins, type cases, mail racks, beads
parts | A crowd makes way | focus, making room, selection | curtains, crowds, reeds, wheat
leans | A thing tilts toward you | hover, preference, invitation | sunflowers, weather vanes, sails
`;

/* ── component recasts ─────────────────────────────────────────────────── */
export const RECASTS = [
  { id: 'hero', name: 'First screen', job: 'Say what this is, for whom, and offer the first step.', typical: 'Centred headline, pill label, two buttons, screenshot below.', keep: 'What it is, readable in five seconds; one action.', forms: `
The thing, working | The product runs in the first screen on a real or typed input | the result is instant and can be shown | -
Caption to an object | One object at life size; the headline is its caption, small and beside it | the object is good to look at | halftone
The first line of the list | No hero: the page opens on the content itself, with a one-line introduction | people come to browse | glideHighlight
A number that explains | One true figure at full width, then the sentence that makes sense of it | the claim can be proved | rollNumber
Half a sentence | The headline is finished by a control: the visitor picks the last word and the page answers | several audiences | swapText
The view from there | Edge-to-edge picture with no text on it; the words begin underneath | place, travel, food, craft | -` },
  { id: 'nav', name: 'Navigation', job: 'Show where I am and where I can go.', typical: 'Logo left, links centre, filled button right, on a blurred bar.', keep: 'Labels in plain words; current place marked; reachable by keyboard; logo goes home.', forms: `
Index in the margin | Section names stand in the side margin; the current one is inked | long pages on wide screens | glideHighlight
One travelling mark | A single shape slides between items and rests on the current one | two to six places | glideHighlight
Folder tabs | Tabs of different widths attached to the page they open | a few equal views | -
Contents page | The menu opens as a proper contents list with page descriptions | many sections, editorial | foldPanel
Bottom ledge | A small dock at thumb height that shrinks to the current place while reading | phones | collapsingHeader
Breadcrumb as sentence | "Kitchens in Oak under £9,000", each noun a control | deep catalogues | swapText` },
  { id: 'features', name: 'What it does', job: 'Make each benefit believable.', typical: 'Three or six equal cards with an icon, a title and two lines.', keep: 'One idea at a time; the words a customer would use.', forms: `
Annotated object | One large picture or drawing with thin leader lines to each part | a thing or an interface with parts | drawLine
A day with it | The same person through one day; each hour shows one benefit in use | habits, services | -
A table of jobs | Left column: what you need to do. Right: what happens. Nothing else | many small features | -
One big, four small | One benefit shown properly; the rest as one line each | one thing truly matters | -
Try each | A short list; choosing a line changes one shared stage beside it | software, configurable goods | glideHighlight
Spec sheet | Exact values with units, set like an instrument's data plate | technical buyers | -` },
  { id: 'pricing', name: 'Prices', job: 'Let someone find their price without doing arithmetic.', typical: 'Three cards, the middle one raised and labelled most popular.', keep: 'Full price, period and tax in view; how to leave.', forms: `
A ruler | Slide to your size; one price and one plan answer | price depends on quantity | ruler
A menu | Items with dots leading to prices, sections like courses | separate services | -
A receipt | Tick what you need; it adds up line by line and ends in the button | configurable | rollNumber
One price, one sentence | A single figure and what it includes; the exceptions in small type | one plan is enough | -
A comparison in columns | A true table with the differences only; identical rows folded away | two to four plans | foldPanel
What it replaces | Your current costs crossed out in your own figures, then this one | switching | scrubber` },
  { id: 'proof', name: 'Proof and quotes', job: 'Lend the reader someone else\'s confidence.', typical: 'Cards with a round portrait, five stars and a quote; a strip of grey logos.', keep: 'Real people and permission. No proof yet: say what can be checked instead.', forms: `
One voice, full width | A single quote long enough to contain a fact, set as the main text | one strong story | -
Letters | Real messages, scanned or set as received, with dates | small makers | -
Marked-up result | The actual before and after with the customer's notes on it | visible work | -
A log | Dated one-line entries of what was delivered, and to whom | services, trades | -
In the margin | A short quote beside the claim it supports, never in its own section | sceptical readers | -
What we will not do | Limits stated plainly; honesty as the proof | crowded markets | -` },
  { id: 'cta', name: 'The ask', job: 'Make the next step obvious and small.', typical: 'Full-width coloured band repeating the headline with a big button.', keep: 'A verb and what happens after; one primary action.', forms: `
The form itself | The first field stands where the button would be | sign-up, booking, quote | -
Next free slot | A real time, offered: "Thursday 10:30, or pick another" | appointments | swapText
The end of the line | The line, list or route of the page finishes in the button | route and manual structures | drawLine
A stub to tear | A ticket, coupon or slip that is already filled in | events, trials | collapseRemove
Hold to begin | Press and hold for the one consequential or ceremonial action | irreversible or once only | holdToConfirm
A question back | "What are you trying to fix?" with three honest answers | unclear needs | -` },
  { id: 'footer', name: 'Footer', job: 'Catch everyone who has not found it yet.', typical: 'Four columns of links, a newsletter field, social icons.', keep: 'Contact, legal, address; findable by habit.', forms: `
A colophon | Who made this, where, with what type; as in the back of a book | makers, studios, publishers | -
A map to the door | Address, hours today, how to arrive | places | -
The index | Every page, A to Z, in small columns | large sites | -
The wordmark, enormous | The name cropped by the bottom edge, links resting on it | brands with a good wordmark | weightField
A last useful thing | Tide times, today's bread, the next train: something true now | local, daily businesses | splitFlap
One line | Name, email, legal. Nothing else | small sites | -` },
  { id: 'stats', name: 'Figures', job: 'Turn a number into a meaning.', typical: 'Four large numbers in a row with small grey labels, counting up on scroll.', keep: 'Source, date and unit. No invented figures.', forms: `
Inside a sentence | Figures set larger within a sentence that explains them | one to three facts | -
Drawn to scale | The amount shown as length, area or count of real objects | sizes, savings, waste | -
Against something known | "As heavy as a bicycle": the reference object is drawn beside it | unfamiliar units | -
On a scale | A mark on a labelled ruler with the normal range shaded | health, performance | ruler
A small table | Three columns: then, now, difference | change over time | -
Tally | Marks added one by one, countable by eye | small, honest numbers | -` },
  { id: 'gallery', name: 'Pictures', job: 'Let people look properly.', typical: 'Even grid of rounded thumbnails, zoom on hover, lightbox.', keep: 'Alt text, keyboard, captions, swipe on phones.', forms: `
Contact sheet | Small frames edge to edge; the chosen one grows in its place | many pictures | sharedExpand
One wall | Pictures at relative real size on one long baseline | art, furniture, bottles | snapCarousel
Paired pages | Two pictures that argue with each other, with one caption | editorial | -
Deck with depth | One in front, the next ones receding | five to nine equals | depthCarousel
Under a loupe | A quiet whole and a moving detail at full resolution | craft, texture | -
Captions lead | A list of captions; the picture appears beside the one being read | stories, projects | glideHighlight` },
  { id: 'cards', name: 'Collections', job: 'Compare like with like and pick one.', typical: 'A grid of equal cards: picture, tag, title, two lines, arrow.', keep: 'Whole item is the target; the differing fact comes first.', forms: `
A good list | Rows with one differing fact set large; pictures appear on focus | text-led items | glideHighlight
Unequal by worth | Size follows importance, so the grid tells the story | editors choose | -
On a scale | Items placed along the axis people choose by: price, size, date | one dominant criterion | ruler
Specimen drawer | Labelled objects in a tray, straight-on, no card at all | small objects | -
Table with pictures | Columns line up so differences can be read downwards | considered purchases | -
One at a time | Deal through; keep or pass | taste, shortlists | depthCarousel` },
  { id: 'faq', name: 'Questions', job: 'Remove the doubt that is stopping someone.', typical: 'Accordion of eight questions at the bottom.', keep: 'Real questions in real words; answers findable by search.', forms: `
Where the doubt is | Each answer sits beside the thing it is about | few, important doubts | -
As the page | Questions are the only headings, answered in full | services, health, law | -
Folded notes | Short answers visible, longer ones unfold | many questions | foldPanel
Ask it | A field that finds the answer already written, and says when there is none | long help content | -
Two columns | "Good for" and "not for you if" | fit matters more than detail | -` },
  { id: 'timeline', name: 'Steps and history', job: 'Show order, and where I am in it.', typical: 'Numbered circles joined by a line, or left-right alternating boxes.', keep: 'Order readable without the drawing.', forms: `
Drawn to time | Spacing is proportional to real time, so the waits are visible | delivery, treatment, projects | drawLine
One changing picture | The same thing at each step, in the same frame | making, building, healing | -
Timetable | Times on the left in tabular figures, events on the right, now marked | days, events | splitFlap
A strip | One long picture you move along | journeys, histories | snapCarousel
Calendar pages | Real dates on real leaves | bookings, seasons | -` },
  { id: 'button', name: 'Button', job: 'Promise one thing, then answer the press.', typical: 'Rounded rectangle in the accent, arrow on the right, lifts on hover.', keep: 'Looks pressable; 44 px; states for rest, focus, press, busy, done.', forms: `
Plush | A soft surface that dents and relights where it is touched | tactile consumer products | plush
Says what happens | The caption changes to the result, and the width settles to fit | saving, sending, adding | swapText
Carries its consequence | Price, time or count inside the button, updating | checkout, booking | rollNumber
Two-part | Main action and the option beside it in one shape with an honest seam | a frequent alternative | -
Stamped | Pressing leaves the mark: date, initials, seal | approvals | -` },
  { id: 'toggle', name: 'Switch', job: 'Change one state at once, and show which it is.', typical: 'A pill with a sliding circle, green when on.', keep: 'Role switch, label outside, state readable without colour.', forms: `
Shows the effect | The thing being switched is in the control: a small lit room, a muted wave | light, sound, privacy | themeWipe
Two words | Both states written; one mark slides to the true one | states without an obvious on | glideHighlight
Shop sign | A sign that turns over: open, closed | availability | splitFlap
Shutter | The panel it controls closes with it | visibility, privacy | foldPanel` },
  { id: 'slider', name: 'Amount', job: 'Choose a value and see what it means.', typical: 'Track, circle, number on the right.', keep: 'Native range or role slider; arrow keys; a typed value where exactness matters.', forms: `
Moving scale | The scale slides under a fixed hairline, with ticks felt as it passes | wide exact ranges | ruler
The object resizes | Drag the thing itself: a glass, a room, a coin stack | sizes and portions | -
Scrub the figure | Drag directly on the number in the sentence | inline adjustments | scrubber
A dial | Turn, with detents and a clean stop | audio, temperature, time | dial
Two handles as a window | The kept part of a small chart is the control | dates, prices | -` },
  { id: 'tabs', name: 'Views', job: 'Switch between a few views of one thing.', typical: 'Row of labels with an underline.', keep: 'Tab roles, arrow keys, remembered choice.', forms: `
One gliding shape | The mark stretches as it travels and rests under the current label | two to five short labels | glideHighlight
Attached edges | The current tab is part of the sheet below it | documents, settings | -
Same frame | The content morphs in place; nothing jumps | views that share parts | sharedExpand
Index cards | Offset tabs at the top edge of a stack | reference material | -` },
  { id: 'form', name: 'Form', job: 'Get true answers with the least work.', typical: 'Stacked labelled fields in a card, button at the bottom.', keep: 'Visible labels, native types, errors beside the field, no lost input.', forms: `
A sentence with blanks | "A table for four on Friday at eight" | up to five short answers | swapText
One question a view | Large question, one answer, back always there | emotional or long forms | -
Fill the document | The real letter, label or ticket is on screen and you complete it | certificates, orders, addresses | -
Conversation with a summary | Answers collect as an editable record beside the question | configurations, claims | -
Smart first field | One field that works out the rest: postcode, company number, link | known data | -` },
  { id: 'search', name: 'Search and filter', job: 'Get from a vague idea to a short list.', typical: 'Rounded field with a magnifier and a row of chips.', keep: 'Field is findable; results say why they match; easy to clear.', forms: `
Sentence filter | "Quiet rooms for two under £120 near the sea" with tappable words | few strong criteria | swapText
Sort by feel | Two axes; drop a pin where you want to be | taste, wine, music, colour | -
Sieve | Results leave and close the gap as each condition is added | small sets, visible change | collapseRemove
Command line for everyone | Type anything: places, actions, settings, all in one list | tools used daily | -
Map of what exists | Empty search shows the shape of the collection with counts | unknown collections | -` },
  { id: 'table', name: 'Table', job: 'Compare many things on the same facts.', typical: 'Grey header, zebra rows, coloured status pills, three-dot menu.', keep: 'Header cells, aligned units, tabular figures, sortable by keyboard.', forms: `
Tufte quiet | No boxes; space and alignment only; one hairline every five rows | reading | -
Row opens in place | The chosen row grows and keeps its columns | detail without leaving | sharedExpand
Cells drawn | Length or position inside the cell beside the figure | magnitude matters | -
Exceptions only | Normal rows are quiet; the ones needing action carry words, not pills | operations | -
Transposed | Things across the top, facts down the side | two to five items | -` },
  { id: 'empty', name: 'Empty state', job: 'Say why it is empty and what to do.', typical: 'Pastel illustration of a person, a line of text and a button.', keep: 'Cause, next step, no blame.', forms: `
A ghost of the full one | The real layout, faintly, with one real example to try | first use | -
A place to drop | The empty area is itself the control | files, pictures, tasks | -
Good news | Nothing to do is said plainly, with when to look again | inboxes, alerts | -
Starting points | Three real things other work began from | creative tools | -` },
  { id: 'loading', name: 'Waiting', job: 'Show it is working, and roughly how long.', typical: 'Spinner, or grey bars with a shimmer.', keep: 'Nothing under 300 ms; status announced; a way out after ten seconds.', forms: `
Arrives as it is made | Real content appears in the order it is ready | lists, generation | decodeText
Same frame, coarse first | A few large dots or the average colour, sharpening in place | pictures | halftone
Says the step | "Checking the address", in words, one after another | several real stages | swapText
Keep going | Work continues in a small place while the person moves on | long jobs | toastStack` },
  { id: 'dialog', name: 'Dialog', job: 'Ask one thing that cannot wait.', typical: 'Centred white card over a dark dim with two buttons.', keep: 'Focus trapped and returned; Escape closes; no dialog over a dialog.', forms: `
Grows from its cause | The button or row becomes the panel, and returns to it | short edits, details | sharedExpand
Undo instead | Do it at once and offer a real undo | reversible actions | collapseRemove
In the row | The confirmation replaces the row it concerns | lists | -
Sheet with stops | Slides from the edge, holds at two heights, dragged away | phones, long content | draggable` },
  { id: 'notice', name: 'Notice', job: 'Tell without interrupting.', typical: 'Toast in the corner with a coloured stripe and an icon.', keep: 'Live region; stays while read; never the only copy of an error.', forms: `
Beside the cause | The message appears on the thing it is about | saves, copies, errors | swapText
A small deck | Several collect as a stack and fan open | frequent events | toastStack
The status line | One quiet line that always holds the latest | tools used all day | splitFlap
Marks the object | The changed row or number is lit once | live data | highlightChange` },
  { id: 'onboarding', name: 'First use', job: 'Reach the first useful result fast.', typical: 'Three illustrated pages with dots, then a permissions wall.', keep: 'Skippable; asks for permission when it is needed.', forms: `
Do the real thing small | The first task is genuine and takes a minute | most tools | -
Set it like an instrument | Two or three controls, and the product answers live | personal products | dial
Example already there | A finished piece to change | creative tools | -
Ask once, use at once | One question whose answer visibly changes the next view | varied audiences | swapText` },
  { id: 'progress', name: 'Progress', job: 'Show how far, and that it is worth finishing.', typical: 'Horizontal bar with a percentage, or a ring.', keep: 'True progress only; value in text.', forms: `
The thing being made | A page, plan or object completes part by part | setup, learning | drawLine
Used up | What remains is shown, not what is done | limits, trials, time | -
Along the edge | The border or the page's own line advances | reading, checkout | drawLine
Counted | "Three of five sent", with the three visible | small totals | rollNumber` },
  { id: 'dashboard', name: 'Overview', job: 'Say whether anything needs me.', typical: 'Four stat cards, a gradient area chart, a donut, a table.', keep: 'Time range, freshness, definitions; the alarm is a word.', forms: `
A written morning note | Two sentences with live figures in them, then the exception | read once a day | -
One chart, whole width | The one curve that matters, with its normal band; the rest are lines beneath | operations | -
Only what changed | Things outside their usual range, largest first; "all else normal" | many measures | -
A plan of the place | Rooms, machines or routes where they are, coloured by state | physical systems | -
Small multiples | The same tiny chart for each unit, sorted by need | many similar units | -` },
  { id: 'notfound', name: 'Not found', job: 'Get the person back on their way.', typical: 'A giant 404 with a joke and a home button.', keep: 'Correct status code; search or likely pages.', forms: `
Did you mean | The three closest real pages, from the address | large sites | -
A dead end in your world | The subject's own version: an empty plinth, an unlisted stop | brands with a clear idea | -
Carry on from here | The search they would have used, already filled | catalogues | -` },
  { id: 'profile', name: 'People', job: 'Make a person real and reachable.', typical: 'Grid of round portraits with name, role and social icons.', keep: 'Permission; names as they write them; alt text.', forms: `
At work | Each person doing the thing they do, same distance, same light | makers, clinics | -
By what they know | A list of questions, each answered by a named person | expertise | glideHighlight
Fan of faces | Overlapped portraits that spread and name themselves | small teams, presence | avatarFan
Signatures | Handwriting, stamp or tool instead of a portrait | craft, privacy | drawLine` },
];

/** Values that fight each other: a deal never puts both in one concept. "axis:id" pairs. */
export const CONFLICTS = [
  ['structure:contact-sheet', 'image:type-only'], ['structure:specimen', 'image:type-only'], ['structure:cutaway', 'image:type-only'],
  ['structure:shelf', 'image:type-only'], ['structure:object', 'image:type-only'], ['structure:crop', 'image:type-only'],
  ['structure:one-word', 'type:small-exact'], ['structure:one-word', 'type:book'], ['structure:one-word', 'image:process'],
  ['structure:stack', 'type:small-exact'], ['structure:stack', 'type:book'], ['structure:letter', 'type:condensed-stack'],
  ['structure:letter', 'type:giant-word'], ['structure:letter', 'colour:night-lamp'], ['structure:ledger', 'type:giant-word'],
  ['structure:ledger', 'image:macro'], ['structure:diagram', 'image:macro'], ['structure:index', 'type:giant-word'],
  ['structure:marginalia', 'type:condensed-stack'], ['structure:morning', 'type:condensed-stack'], ['structure:crop', 'image:one-line'],
  ['structure:scale', 'type:condensed-stack'], ['structure:one-word', 'image:contact'], ['structure:sentence', 'type:condensed-stack'],
  ['colour:night-lamp', 'type:light-huge'], ['colour:sky', 'image:halftone'], ['colour:duotone', 'image:macro'],
];

/** Which list of structures and which typical version each medium uses, and the words that name it. */
export const MEDIA = {
  page: { structure: 'page', typical: 'page', words: 'website site landing homepage marketing portfolio blog restaurant' },
  shop: { structure: 'page', typical: 'shop', words: 'store ecommerce commerce product checkout catalogue' },
  dashboard: { structure: 'screen', typical: 'dashboard', words: 'analytics admin console report monitoring overview' },
  screen: { structure: 'screen', typical: 'screen', words: 'app mobile ios android tool software interface ui settings' },
  poster: { structure: 'poster', typical: 'poster', words: 'flyer banner billboard cover advert ad' },
  social: { structure: 'poster', typical: 'social', words: 'instagram post story carousel thumbnail linkedin' },
  packaging: { structure: 'poster', typical: 'packaging', words: 'label box bottle tin wrapper merchandise' },
  signage: { structure: 'poster', typical: 'poster', words: 'sign wayfinding exhibition environmental' },
  identity: { structure: 'poster', typical: 'identity', words: 'logo brand mark icon branding' },
  deck: { structure: 'deck', typical: 'deck', words: 'slides presentation pitch keynote' },
  document: { structure: 'deck', typical: 'deck', words: 'proposal case study pdf whitepaper' },
  email: { structure: 'page', typical: 'email', words: 'newsletter mail' },
};
