/**
 * The typeface library, as written by hand. tools/build-typefaces.mjs reads this file, checks every
 * line and writes assets/typefaces.json, references/type/voices.md and templates/type/browse.html.
 *
 * Judgement lives here: which form suits what, how worn a face is, which faces belong together and why.
 * Facts do not: licence, axes, features, figures and metrics are measured from the font files by
 * tools/measure-typefaces.mjs and kept in tools/typefaces.measured.json. To add a face, add its line,
 * run the measuring tool once (it needs the network), then build.
 *
 * A face is one line:    Family | fresh, familiar or overused | what it is like, or when to pick it
 * "Worn" is a judgement of how often templated and generated pages reach for it, not of its quality.
 */

export const FEELINGS = {
  calm: 'quiet, patient, easy to stay with',
  warm: 'friendly, domestic, generous',
  exact: 'measured, technical, no slack',
  bold: 'loud, urgent, seen from across the street',
  elegant: 'poised, polished, a little distant',
  playful: 'light-hearted, for fun or for children',
  sturdy: 'dependable, built to last',
  strange: 'odd on purpose, hard to forget',
  civic: 'public, fair, for everyone',
  crafted: 'made by hand, with the tool still visible',
};

export const VOICES = [
  {
    id: 'blackletter', name: 'Blackletter', cls: 'display', group: 'Pen and book',
    look: 'Broken strokes, narrow and tightly packed, so a line becomes a dark woven band.',
    does: 'Turns a name into a ceremony. One initial or one short title is enough.',
    subjects: 'brewery, newspaper masthead, certificate, metal music, folklore, winter festival',
    sizes: '40 px and up, mixed case only', px: [40, 400],
    cliche: 'All capitals, which nobody can read; Gothic horror; German subjects by reflex.',
    faces: `
Texturina | fresh | The readable one: short paragraphs are possible
Grenze Gotisch | fresh | Nine weights; shares its skeleton with Grenze
Manufacturing Consent | fresh | Newspaper title style, spiky capitals
Jacquard 24 | fresh | Blackletter as stitched squares
UnifrakturMaguntia | overused | The default blackletter of free fonts`,
  },
  {
    id: 'pen-roman', name: 'Pen-built early roman', cls: 'serif', group: 'Pen and book',
    look: 'A sloping bar on the e, wide capitals, sturdy strokes and slightly irregular colour.',
    does: 'Reads as made by someone, at length, without looking antique.',
    subjects: 'small press, craft, bread, cheese, wine, essay, pottery, provenance',
    sizes: '18 px and up', px: [18, 120],
    cliche: 'Parchment textures and a wax seal.',
    faces: `
Goudy Bookletter 1911 | fresh | One style, and it needs no other
Sorts Mill Goudy | fresh | Softer; has a true italic
Inknut Antiqua | fresh | Dark and wide, seven weights, needs open leading`,
  },
  {
    id: 'light-old-style', name: 'Light old style', cls: 'serif', group: 'Pen and book',
    look: 'Even pale grey, small lowercase, capitals kept shorter than the tall letters.',
    does: 'Disappears into long reading. Names and capitals do not shout.',
    subjects: 'book, essay, museum, law, literature, religion, archive',
    sizes: '18 px and up; the lowercase is small', px: [18, 200],
    cliche: 'The heritage page: cream paper, terracotta links, one italic word.',
    faces: `
Cardo | fresh | For scholars: many accents and old letter forms
Castoro | fresh | A firm Dutch-flavoured text face
Alegreya | familiar | Livelier rhythm, made for literature
EB Garamond | familiar | The fullest feature set of the group when you host it yourself
Spectral | familiar | Pale and even, seven weights
Cormorant Garamond | overused | Display cut with a tiny lowercase, usually set too small and too thin
Instrument Serif | overused | Narrow display cut in one weight; the headline of countless landing pages`,
  },
  {
    id: 'rough-old-style', name: 'Rough old style', cls: 'serif', group: 'Pen and book',
    look: 'Uneven slant, squeezed rounds, flourished italic capitals and a splendid ampersand.',
    does: 'Gives plain speech a grain. Good at being direct and a little salty.',
    subjects: 'pub, folk music, maritime, harbour, fiction, pamphlet, theatre, fishing',
    sizes: '20 px and up, one version per size', px: [18, 160],
    cliche: 'Pirate maps and badges that say Est.',
    faces: `
IM Fell French Canon | fresh | The large cut: use it for titles
IM Fell DW Pica | fresh | The small cut: use it for text
Libre Caslon Condensed | fresh | Narrow headlines with old-style manners
Libre Caslon Text | familiar | Enlarged lowercase, steady on screen`,
  },
  {
    id: 'sturdy-old-style', name: 'Sturdy old style', cls: 'serif', group: 'Pen and book',
    look: 'Old-style bones with a large lowercase, short extenders and thickened thin strokes.',
    does: 'Holds up on bright screens and cheap paper. The safest long read.',
    subjects: 'news, guide, public information, magazine, health, travel, charity',
    sizes: '15 to 22 px', px: [14, 80],
    cliche: 'Setting it huge. It was drawn to vanish into text.',
    faces: `
Gelasio | fresh | Same widths as Georgia, so the fallback hardly moves
Brygada 1918 | fresh | Slightly pointed, with a lively italic
Young Serif | familiar | One heavy weight for headings
Crimson Pro | familiar | Light and economical
Merriweather | familiar | Now with optical size and width axes
Vollkorn | familiar | Dark, meaty text
Newsreader | familiar | Made for news on screens, with optical sizes
Lora | overused | The default blog serif`,
  },
  {
    id: 'pen-italic', name: 'Narrow pen italic', cls: 'serif', group: 'Pen and book',
    look: 'A hand of its own, not a slanted roman: narrow, springy, with near-upright capitals.',
    does: 'Speaks in a private voice for whole lines, not single words.',
    subjects: 'poetry, menu, epigraph, invitation, wedding, letter, restaurant, song',
    sizes: '20 px and up', px: [18, 140],
    cliche: 'One italic word dropped into a sans headline.',
    faces: `
Linden Hill | fresh | Capitals of the italic stand almost upright
Bona Nova | fresh | Drawn by a banknote designer; swash capitals when self-hosted
Bona Nova SC | fresh | Its small capitals as a separate family, so a link can load them
Cormorant Upright | fresh | Italic shapes standing up straight
Rosarivo | fresh | Ornate and light, for short passages`,
  },
  {
    id: 'open-transitional', name: 'Open transitional', cls: 'serif', group: 'Pen and book',
    look: 'Round, wide and crisp with upright stress. It wants air around it.',
    does: 'Clear and well mannered. Hierarchy comes from size and case, not from weight.',
    subjects: 'university, concert, publisher, institution, invitation, chocolate, stationery',
    sizes: '17 px and up with deep leading; or wide-spaced capitals', px: [16, 160],
    cliche: 'Tight leading, which kills it.',
    faces: `
Baskervville | fresh | Fine and formal, for titles
Baskervville SC | fresh | The small capitals as a separate family, so a link can load them
Libre Baskerville | familiar | Larger lowercase, for text`,
  },
  {
    id: 'sharp-contrast', name: 'Sharp high contrast', cls: 'serif', group: 'Contrast and weight', contrast: true,
    look: 'Heavy stems, hairline cross-strokes, and no curve where they meet.',
    does: 'Polish and distance at large sizes. Superb figures.',
    subjects: 'fashion, perfume, opera, jewellery, cosmetics, gallery, magazine cover',
    sizes: '48 px and up, unless the face has an optical size axis', px: [40, 600],
    cliche: 'Beige plus a thin serif for anything called premium.',
    faces: `
Playfair | fresh | Not Playfair Display: one file from tiny text to hairline display
Imbue | fresh | Narrow, with an optical size axis
Rufina | fresh | Hairlines that break before they join
Libre Bodoni | familiar | Classic proportions, four weights
Bodoni Moda | familiar | Optical sizes from 6 to 96
Playfair Display | overused | Instant elegance, on every second page
DM Serif Display | overused | One weight, one mood`,
  },
  {
    id: 'sturdy-modern', name: 'Sturdy modern', cls: 'serif', group: 'Contrast and weight',
    look: 'Ball ends and upright stress, a tall lowercase, contrast reduced for small print.',
    does: 'Sounds like a textbook or a record: evidence rather than fashion.',
    subjects: 'science, law, finance, annual report, school, medicine, research, statistics',
    sizes: '14 to 20 px', px: [12, 90],
    cliche: 'Treating it as fashion. It is a workhorse.',
    faces: `
STIX Two Text | fresh | Made for science, with a deep symbol set
Domine | fresh | Drawn for news text on screens
Roboto Serif | familiar | Width, grade and optical size axes in one family
Old Standard TT | familiar | The look of an old textbook; fine strokes, so keep it large
Source Serif 4 | familiar | Optical sizes; reliable everywhere
Literata | familiar | An e-reader face with optical sizes`,
  },
  {
    id: 'fat-face', name: 'Fat face', cls: 'serif', group: 'Contrast and weight', contrast: true, dark: true,
    look: 'High contrast swollen until the stems are blocks and the thins are threads.',
    does: 'Sells a show in three words.',
    subjects: 'theatre, cocktail, cinema, sale, packaging, book cover, night',
    sizes: '60 px and up, five words at most', px: [48, 600],
    cliche: 'Victorian circus borders.',
    faces: `
Rozha One | fresh | Soft joins, a warm black
Chonburi | fresh | Wide, with ball ends
Abril Fatface | overused | The free fat face most pages reach for`,
  },
  {
    id: 'block-slab', name: 'Block slab', cls: 'serif', group: 'Contrast and weight', dark: true,
    look: 'Square serifs nearly as thick as the stems; black and wide.',
    does: 'Carries weight, prices and numbers.',
    subjects: 'hardware, freight, ticket, tools, farm, sport, price, auction',
    sizes: '40 px and up in black weights', px: [28, 400],
    cliche: 'College sweatshirts.',
    faces: `
Bevan | fresh | Black slab with a matching italic
Holtwood One SC | fresh | Capitals and small capitals, very wide
Hepta Slab | fresh | From hairline to black in one file
Alfa Slab One | familiar | Dense and common on food packaging`,
  },
  {
    id: 'bracketed-slab', name: 'Bracketed slab', cls: 'serif', group: 'Contrast and weight',
    look: 'Slabs that curve into the stems, ball ends, firm but friendly.',
    does: 'Works from headline to text. Dependable and local.',
    subjects: 'railway, bookshop, community, dictionary, garden, coffee, boat, market',
    sizes: '15 px to headline', px: [14, 200],
    cliche: 'The wanted poster.',
    faces: `
Besley | fresh | The closest to the original form, six weights and italics
Solway | fresh | Rounded corners, village manners
Podkova | fresh | Plain, even strokes, near to a typewriter
Aleo | familiar | Neat and modern
Zilla Slab | familiar | Crisp and widely seen`,
  },
  {
    id: 'wedge-serif', name: 'Wedge serif', cls: 'serif', group: 'Contrast and weight',
    look: 'Triangular, cut-looking serifs, often made in several widths.',
    does: 'Feels engraved and slightly theatrical.',
    subjects: 'whisky, spirits, tailoring, crime fiction, knives, sign, leather',
    sizes: '32 px and up', px: [18, 240],
    cliche: 'Pairing it with a second pointed face.',
    faces: `
Grenze | fresh | Half roman, half blackletter; nine weights and italics
Girassol | fresh | Narrow capitals and small capitals
Commissioner | fresh | A sans whose axes add flared endings`,
  },
  {
    id: 'reversed-contrast', name: 'Reversed contrast', cls: 'display', group: 'Contrast and weight', contrast: true, dark: true,
    look: 'Fat horizontals and thin verticals: every habit upside down.',
    does: 'Stops people with one word or one number.',
    subjects: 'festival, circus, sale, price, record sleeve, street food, party',
    sizes: '72 px and up', px: [60, 600],
    cliche: 'Whole sentences, and saloon doors.',
    faces: `
Kumar One | fresh | Strong flat tops; supports Gujarati
Gajraj One | fresh | Blockier; supports Devanagari
Smokum | fresh | Decorated and narrow, so use one word`,
  },
  {
    id: 'black-gothic', name: 'Black gothic capitals', cls: 'sans', group: 'Sans serif', dark: true,
    look: 'Even width, tightly packed and slightly lumpy, with tall condensed versions.',
    does: 'Urgency and long words in little space.',
    subjects: 'news, protest, labour, sport, event, gig, union, hiking, weather',
    sizes: '40 px and up, tight', px: [28, 600],
    cliche: 'All-capitals headline over a dark photograph.',
    faces: `
Special Gothic Condensed One | fresh | Lumpy in the right places
Big Shoulders | fresh | Tall city lettering with an optical size axis
Sofia Sans Extra Condensed | fresh | Every weight from hairline to black
League Gothic | familiar | One weight, with a width axis
Barlow Condensed | familiar | Road-sign plainness
Bebas Neue | overused | Capitals only; the default loud headline
Anton | overused | The other default loud headline
Oswald | overused | The default narrow headline`,
  },
  {
    id: 'uneven-grotesque', name: 'Uneven grotesque', cls: 'sans', group: 'Sans serif',
    look: 'Angled endings, strokes pinched where they join, letters that resemble rather than match.',
    does: 'A plain voice with a person behind it.',
    subjects: 'newspaper, gallery, trades, civic, garden, repair, magazine, studio',
    sizes: 'any', px: [13, 400],
    cliche: 'Sanding off the oddities with thin weights and wide tracking.',
    faces: `
Special Gothic | fresh | Width and weight axes, early gothic manners
Special Gothic Expanded One | fresh | Its wide black cut
Familjen Grotesk | fresh | Large notches at the joins
Radio Canada Big | fresh | Broadcaster's sans with open shapes
Darker Grotesque | fresh | Tiny on its body: set it a third larger than usual
Bricolage Grotesque | familiar | Optical size and width axes
Work Sans | familiar | Friendly at text sizes
Libre Franklin | familiar | American news gothic
Schibsted Grotesk | familiar | News headings
Space Grotesk | overused | Shorthand for technical but creative`,
  },
  {
    id: 'systematic-grotesque', name: 'Systematic neo-grotesque', cls: 'sans', group: 'Sans serif',
    look: 'Level endings, tall lowercase, weights and widths planned as one grid.',
    does: 'Says nothing about itself, which is right for tools and forms.',
    subjects: 'software, dashboard, transport, form, government, manual, multilingual',
    sizes: 'any', px: [11, 400],
    cliche: 'Expecting it to supply personality.',
    faces: `
Golos Text | fresh | Calm and tall, with Cyrillic
Host Grotesk | fresh | Same width at every weight: bold does not move the line
Geologica | fresh | Sharpness and cursive axes hide inside a plain sans
Instrument Sans | familiar | A width axis and slightly pinched curves
Public Sans | familiar | Made for government services
Archivo | familiar | Wide range of widths
Inter | overused | Fine for dense tools; says default on a brand
Geist | overused | The starter-template sans`,
  },
  {
    id: 'classical-geometric', name: 'Classical geometric', cls: 'sans', group: 'Sans serif',
    look: 'Circles and straight lines on Roman capital widths: wide O, narrow E and S, tall ascenders.',
    does: 'Idealism, architecture and stage lighting.',
    subjects: 'architecture, chocolate, furniture, music, theatre, gallery, observatory',
    sizes: '24 px and up, or short text', px: [18, 400],
    cliche: 'Wide-spaced thin capitals.',
    faces: `
Reem Kufi | fresh | Classical widths, also draws Arabic
Kumbh Sans | fresh | An axis thins the cross-strokes
Federo | fresh | Flared 1909 poster lettering
Josefin Sans | familiar | Tiny lowercase, very 1920s
Jost | familiar | The closest match and very common`,
  },
  {
    id: 'signage-geometric', name: 'Signage geometric', cls: 'sans', group: 'Sans serif',
    look: 'Wide, square-set letters with a large lowercase, from buildings and roads.',
    does: 'Plain public confidence at any size.',
    subjects: 'wayfinding, transit, logistics, city, swimming, motorsport, building, sport',
    sizes: 'any', px: [12, 600],
    cliche: 'Rounded cards and a purple gradient: the start-up voice.',
    faces: `
Overpass | fresh | Drawn from road-sign lettering, with a mono partner
Science Gothic | fresh | Squarish, with width, contrast and weight axes
League Spartan | familiar | Compact and very round
Albert Sans | familiar | Clean, a little Scandinavian
Montserrat | overused | The default geometric headline
Poppins | overused | The default friendly geometric
Outfit | overused | The default start-up wordmark
DM Sans | overused | The default text partner`,
  },
  {
    id: 'inscriptional-sans', name: 'Inscriptional sans', cls: 'sans', group: 'Sans serif',
    look: 'Roman capital proportions with nearly even strokes and open endings.',
    does: 'Public authority with good manners.',
    subjects: 'museum, park, education, council, transport, health, library, heritage',
    sizes: 'any', px: [14, 300],
    cliche: 'Wartime nostalgia.',
    faces: `
Hammersmith One | fresh | Underground-railway manners in one weight
Ysabeau | fresh | An old-style book face with its serifs removed
Afacad Flux | fresh | House-number lettering that leans both ways
Cabin | familiar | Width axis, sound at text sizes
Alegreya Sans | familiar | Calligraphic, pairs with Alegreya`,
  },
  {
    id: 'inscriptional-caps', name: 'Inscriptional capitals', cls: 'serif', group: 'Shaped, soft and special',
    look: 'Carved-looking capitals with square proportions and swelling strokes.',
    does: 'Permanence. Needs spacing by eye.',
    subjects: 'memorial, wine, title page, institution, monument, hotel, anniversary',
    sizes: '24 px and up, spaced', px: [24, 300],
    cliche: 'The film poster.',
    faces: `
Castoro Titling | fresh | Light and spacious
Aboreto | fresh | Quirky joins, almost drawn with a compass
Forum | fresh | Has a lowercase too
Marcellus | familiar | Flared, soft and common in wellness
Cinzel | overused | Fantasy, history and film titles`,
  },
  {
    id: 'soft-fat', name: 'Soft fat', cls: 'serif', group: 'Shaped, soft and special', dark: true,
    look: 'Bulging serifs, pinhole counters and letters that lean back.',
    does: 'Comfort food for the eye.',
    subjects: 'bakery, toys, record shop, pet food, ice cream, children, breakfast',
    sizes: '40 px and up, set tight', px: [32, 400],
    cliche: 'Brown, orange and stripes: the 1970s kit.',
    faces: `
Caprasimo | fresh | The classic soft black
Corben | fresh | A lighter weight for longer lines
Chango | fresh | Wider and rounder, for children`,
  },
  {
    id: 'slanting-warm', name: 'Slanting warm serif', cls: 'serif', group: 'Shaped, soft and special',
    look: 'Tilted e, leaning o and stems that slope into the baseline.',
    does: 'Chatty and domestic, for headlines and introductions.',
    subjects: 'cookery, home, comedy, café, knitting, garden, recipe',
    sizes: 'headlines and short text', px: [16, 200],
    cliche: 'Long text, which gets tiring.',
    faces: `
Artifika | fresh | Tapered strokes with a slight lean
Headland One | fresh | Wide, open and genial at text size
Fraunces | overused | The only one here with truly leaning n, m and h (its WONK axis), and seen everywhere`,
  },
  {
    id: 'modular-stencil', name: 'Modular stencil', cls: 'display', group: 'Shaped, soft and special',
    look: 'Letters assembled from simple blocks and arcs with regular gaps.',
    does: 'Shows how it was built.',
    subjects: 'exhibition, workshop, architecture, laser cutting, theatre set, warehouse, ceramics',
    sizes: '48 px and up', px: [36, 600],
    cliche: 'Army crates.',
    faces: `
Plaster | fresh | Strictly modular, almost abstract
Allerta Stencil | fresh | An open sans with cuts: readable in sentences
Big Shoulders Stencil | fresh | Tall and narrow, nine weights
Saira Stencil | fresh | Many widths; some cuts are off-beat`,
  },
  {
    id: 'single-case', name: 'Single case', cls: 'display', group: 'Shaped, soft and special',
    look: 'Small and capital shapes mixed at one height.',
    does: 'Gives a name a level skyline.',
    subjects: 'music, record label, technology, night club, festival, wordmark, radio',
    sizes: '24 px and up; names and headings', px: [24, 400],
    cliche: 'Names where capital letters carry meaning.',
    faces: `
Unica One | fresh | Condensed and calm
Cormorant Unicase | fresh | The same idea in a fine serif
Syncopate | fresh | Very wide, for tiny labels or huge names
Megrim | fresh | One thin line, like bent wire`,
  },
  {
    id: 'engineered-small', name: 'Engineered small sans', cls: 'sans', group: 'Shaped, soft and special',
    look: 'Open shapes, generous spacing, a hooked l, sometimes notches at the joins.',
    does: 'Survives small sizes; becomes character when set huge.',
    subjects: 'timetable, directory, label, app, form, map, accessibility, developer',
    sizes: '11 to 18 px, or enormous', px: [10, 400],
    cliche: 'Notches as decoration in body text.',
    faces: `
Encode Sans | fresh | Five widths and nine weights for tables and labels
Inclusive Sans | fresh | Letters that are hard to confuse
Stack Sans Notch | fresh | Visible notches, for headings
Stack Sans Text | fresh | Its plain partner
Atkinson Hyperlegible Next | familiar | Drawn for readers with low vision
Source Sans 3 | familiar | Long interface text
IBM Plex Sans | familiar | Engineered, slightly corporate`,
  },
  {
    id: 'bitmap', name: 'Bitmap', cls: 'display', group: 'Shaped, soft and special',
    look: 'Built on a visible grid of pixels.',
    does: 'Early computing without the arcade, if the widths are proportional.',
    subjects: 'game, electronics, synthesizer, archive, device screen, code club, radio',
    sizes: 'exact multiples of its grid', px: [16, 400],
    cliche: 'Neon on black.',
    faces: `
Handjet | fresh | The pixel itself changes shape on an axis
Jersey 10 | fresh | Chunky and friendly
Bitcount Prop Single | fresh | Proportional, with weight and slant axes
Doto | fresh | Dots of adjustable size
Pixelify Sans | familiar | Soft pixels, four weights
Press Start 2P | overused | The arcade default`,
  },
  {
    id: 'typewriter-mono', name: 'Typewriter and mono', cls: 'mono', group: 'Shaped, soft and special',
    look: 'Every letter the same width.',
    does: 'Aligns codes, prices and times. As a headline it says record or draft.',
    subjects: 'archive, screenplay, research, code, investigation, receipt, translation',
    sizes: '12 px and up; usually a little smaller than the text beside it', px: [11, 300],
    cliche: 'Tiny spaced mono capitals above every heading.',
    faces: `
Xanh Mono | fresh | High contrast, with a cursive italic
Cutive Mono | fresh | A light office typewriter
Sometype Mono | fresh | Plain, with a real italic
Martian Mono | fresh | Wide, with a width axis
Overpass Mono | fresh | Road-sign letters on a fixed width
Chivo Mono | fresh | Nine weights
Courier Prime | familiar | Screenplays
DM Mono | familiar | Soft and light
IBM Plex Mono | familiar | Clear and corporate
JetBrains Mono | overused | Right for code, a costume on labels
Space Mono | overused | The default sign for the future`,
  },
];

/**
 * Faces that arrive by default, what they are usually asked to do, and what to look at instead.
 * All of them are good typefaces. The list exists because the choice is so common that it says nothing.
 */
export const INSTEAD = {
  'Inter': ['a neutral interface', 'Golos Text, Host Grotesk, Radio Canada Big'],
  'Geist': ['a neutral interface', 'Host Grotesk, Golos Text, Encode Sans'],
  'Poppins': ['a friendly geometric', 'Reem Kufi, Overpass, Kumbh Sans'],
  'Montserrat': ['a geometric headline', 'Overpass, Science Gothic, Reem Kufi'],
  'Outfit': ['a start-up wordmark', 'Kumbh Sans, Science Gothic'],
  'DM Sans': ['a soft text partner', 'Familjen Grotesk, Inclusive Sans'],
  'Space Grotesk': ['technical but creative', 'Science Gothic, Familjen Grotesk'],
  'Playfair Display': ['instant elegance', 'Playfair, Imbue, Baskervville'],
  'DM Serif Display': ['instant elegance', 'Rozha One, Libre Caslon Condensed'],
  'Instrument Serif': ['a warm narrow headline', 'Imbue, Linden Hill, Libre Caslon Condensed'],
  'Cormorant Garamond': ['luxury and weddings', 'Baskervville, Castoro Titling, Linden Hill'],
  'Fraunces': ['a cosy brand', 'Besley, Corben, Headland One'],
  'Lora': ['a gentle blog', 'Gelasio, Brygada 1918'],
  'Abril Fatface': ['a fat headline', 'Rozha One, Chonburi'],
  'Cinzel': ['fantasy and history', 'Forum, Aboreto, Castoro Titling'],
  'Bebas Neue': ['a loud headline', 'Special Gothic Condensed One, Big Shoulders'],
  'Anton': ['a loud headline', 'Special Gothic Condensed One, Bevan'],
  'Oswald': ['a narrow headline', 'Sofia Sans Extra Condensed, League Gothic'],
  'JetBrains Mono': ['an engineered label', 'the text face with tabular figures, or Overpass Mono'],
  'Space Mono': ['the future', 'Martian Mono, Xanh Mono'],
  'Press Start 2P': ['retro games', 'Handjet, Jersey 10'],
  'UnifrakturMaguntia': ['the Middle Ages', 'Texturina, Grenze Gotisch'],
};

/** Sets that mark a page as a template: headline face, then the partners it always arrives with. */
export const WORN_SETS = [
  { id: 'default-elegance', display: 'Playfair Display', with: ['Inter', 'Source Sans 3', 'Montserrat', 'DM Sans', 'Geist', 'Poppins'], instead: ['paper-mill', 'assay-office', 'winter-term'] },
  { id: 'landing-serif', display: 'Instrument Serif', with: ['Inter', 'Geist', 'Instrument Sans', 'DM Sans', 'Space Grotesk'], instead: ['assay-office', 'river-verse', 'tide-tables'] },
  { id: 'cosy-startup', display: 'Fraunces', with: ['Inter', 'DM Sans', 'Work Sans', 'Outfit', 'Geist'], instead: ['sunday-table', 'garden-list', 'night-bake'] },
  { id: 'wedding-kit', display: 'Cormorant Garamond', with: ['Montserrat', 'Inter', 'Poppins', 'Jost'], instead: ['river-verse', 'quiet-stone', 'winter-term'] },
  { id: 'serif-and-sibling', display: 'DM Serif Display', with: ['DM Sans', 'Inter', 'Poppins'], instead: ['last-act', 'after-nine', 'garden-list'] },
  { id: 'crypto-lab', display: 'Space Grotesk', with: ['Inter', 'Space Mono', 'JetBrains Mono', 'DM Sans', 'Geist'], instead: ['pit-lane', 'signal-path', 'clear-notes'] },
  { id: 'gym-poster', display: 'Bebas Neue', with: ['Montserrat', 'Inter', 'Poppins', 'Source Sans 3', 'DM Sans'], instead: ['first-whistle', 'late-final', 'long-weekend'] },
  { id: 'loud-default', display: 'Anton', with: ['Inter', 'Poppins', 'DM Sans', 'Montserrat', 'Space Mono'], instead: ['ballot-day', 'late-final', 'yard-sale'] },
  { id: 'friendly-saas', display: 'Poppins', with: ['Inter', 'Lora', 'DM Sans', 'Geist'], instead: ['pool-rules', 'road-crew', 'clear-notes'] },
  { id: 'wordmark-kit', display: 'Outfit', with: ['Inter', 'DM Sans', 'Geist'], instead: ['pool-rules', 'dark-cocoa', 'clear-notes'] },
  { id: 'epic-title', display: 'Cinzel', with: ['Lora', 'Montserrat', 'EB Garamond', 'Cormorant Garamond', 'Inter'], instead: ['quiet-stone', 'winter-term', 'old-tales'] },
  { id: 'starter-kit', display: 'Inter', with: ['JetBrains Mono', 'Geist', 'Space Mono'], instead: ['clear-notes', 'road-crew', 'plain-dealing'] },
];

/**
 * Ready sets. `display`, `text` and `data` are "Family weight options"; options are italic, caps,
 * and any axis as tag=value. `ratio` is headline size over text size. `words` is the small composition
 * the browser draws, so each set is judged on words from its own subject.
 */
export const PAIRS = [
  { id: 'freight-yard', name: 'Freight Yard', layout: 'sign', display: 'Besley 900', text: 'Radio Canada Big 400', data: 'Radio Canada Big 600', ratio: 4.5, lead: 0.98, track: -0.02, feels: ['sturdy', 'civic'],
    subjects: 'railway, freight, bookshop, station, market, community hall, tram', why: 'Curved slabs and ball ends against open, slightly pinched sans letters. Both have a tall lowercase, so the step down in size stays legible.',
    palettes: ['signal-box', 'union-hall', 'ledger-green', 'luggage-label'], size: 17.5,
    words: { head: ['Goods', 'by rail', 'again'], text: 'Four trains a week now carry flour, timber and bicycles into the old yard. Book a pallet by Tuesday noon.', data: ['Yard 3', '06:40', '18 t'] } },
  { id: 'assay-office', name: 'Assay Office', layout: 'plate', display: 'Imbue 400 opsz=100', text: 'Golos Text 400', data: 'Golos Text 500', ratio: 7, lead: 0.86, track: -0.015, feels: ['elegant', 'exact'],
    subjects: 'jewellery, perfume, watch, cosmetics, silver, fashion', why: 'A narrow high-contrast display cut beside a level, tall sans. The headline has the hairlines, so the small text does not need any.',
    palettes: ['ivory-and-onyx', 'champagne-hour', 'emerald-salon', 'burgundy-silk'], size: 35,
    words: { head: ['Nine', 'carat'], text: 'Every ring is weighed, struck and written into the book before it leaves the bench.', data: ['No. 0418', '3.2 g', '£640'] } },
  { id: 'garden-list', name: 'Garden List', layout: 'list', display: 'Young Serif 400', text: 'Familjen Grotesk 400', data: 'Familjen Grotesk 500', ratio: 3.8, lead: 1, track: -0.015, feels: ['warm', 'crafted'],
    subjects: 'garden, seeds, farm shop, greengrocer, allotment, nursery, vegetables', why: 'A heavy old-style headline over a notched grotesque: same dark colour, different bones. The sans keeps lists tidy.',
    palettes: ['wild-garlic', 'fern-shade', 'seed-packet', 'prickly-pear'], size: 15.5,
    words: { head: ['What to sow', 'in March'], text: 'Under glass until the soil is warm enough to sit on.', data: ['Broad beans / 8 weeks', 'Leeks / 16 weeks', 'Sweet peas / 12 weeks', 'Chard / 9 weeks'] } },
  { id: 'night-bake', name: 'Night Bake', layout: 'label', display: 'Caprasimo 400', text: 'Overpass 400', data: 'Overpass 700', ratio: 5, lead: 0.88, track: -0.025, feels: ['warm', 'playful'],
    subjects: 'bakery, doughnuts, breakfast, ice cream, pancakes, record shop', why: 'One bulging face and one plain road-sign sans. All the softness is in the headline, so the details can stay factual.',
    palettes: ['cherry-cordial', 'honey-jar', 'caramel-wave', 'diner-booth'], size: 21,
    words: { head: ['Warm', 'at five'], text: 'Cardamom buns, rye loaves and one very large cinnamon knot. When they are gone we shut.', data: ['Tue to Sat', '05:00', 'until sold'] } },
  { id: 'cask-strength', name: 'Cask Strength', layout: 'label', display: 'Grenze 700', text: 'Cabin 400', data: 'Cabin 600', ratio: 5, lead: 0.86, track: -0.01, feels: ['crafted', 'sturdy'],
    subjects: 'whisky, spirits, leather, knives, distillery, gin, tailoring', why: 'Cut, pointed serifs with a humane sans of Roman proportions. Only one of the two is allowed to be sharp.',
    palettes: ['tobacco-leaf', 'cognac-leather', 'walnut-and-bone', 'cigar-band'], size: 24,
    words: { head: ['Peat', '& salt'], text: 'Eleven winters in sherry oak on a pier that floods twice a year.', data: ['Cask 27', '54.1 %', '70 cl'] } },
  { id: 'last-act', name: 'Last Act', layout: 'poster', display: 'Rozha One 400', text: 'Inclusive Sans 400', data: 'Inclusive Sans 600', ratio: 6.5, lead: 0.86, track: -0.02, feels: ['bold', 'elegant'],
    subjects: 'theatre, opera, cinema, cabaret, comedy, playhouse', why: 'A fat face for three words and a very plain sans for everything a visitor must not misread.',
    palettes: ['velvet-seat', 'puppet-show', 'lipstick-lilac', 'railway-poster'], size: 24,
    words: { head: ['The', 'Umbrella', 'Thief'], text: 'A farce in two acts and one downpour. Doors open at seven, trouble starts at half past.', data: ['12 to 30 Nov', 'Row F', '£18'] } },
  { id: 'exhibit-a', name: 'Exhibit A', layout: 'split', display: 'Girassol 400', text: 'Special Gothic 400', data: 'Special Gothic 600', ratio: 5.5, lead: 0.92, track: 0, feels: ['strange', 'elegant'],
    subjects: 'crime fiction, podcast, tailoring, detective, whodunit, mystery', why: 'Narrow, thorny capitals from painted street signs against an early-gothic sans that looks like a police form.',
    palettes: ['ink-and-pearl', 'errata', 'night-edition', 'oxblood-seal'], size: 21,
    words: { head: ['A Key', 'With No', 'Door'], text: 'The lodger paid a year in advance and never came back for the piano.', data: ['Part one', '38 min', 'Friday'] } },
  { id: 'yard-sale', name: 'Yard Sale', layout: 'fit', display: 'Kumar One 400', text: 'Encode Sans 500', data: 'Encode Sans 700', ratio: 8, lead: 1.12, track: -0.01, feels: ['strange', 'bold'],
    subjects: 'festival, sale, street food, market, party, flea market, circus', why: 'Upside-down contrast for the one word that must be seen; an even sans with many widths does the rest.',
    palettes: ['hot-counter', 'mustard-orchid', 'candy-stripe', 'acid-lemonade'], size: 24,
    words: { head: ['Lamps', '& gems', 'from £5'], text: 'Bring cash, a strong bag and low expectations.', data: ['Sunday', '09:00', 'Mill Lane'] } },
  { id: 'plain-dealing', name: 'Plain Dealing', layout: 'column', display: 'Familjen Grotesk 700', text: 'Gelasio 400', data: 'Familjen Grotesk 500', ratio: 3.6, lead: 1.02, track: -0.03, feels: ['civic', 'calm'],
    subjects: 'journalism, council, charity, housing, local news, legal aid, consumer', why: 'The sans is dark and compact; the serif is open and round. Structure separates them before size does.',
    palettes: ['proof-sheet', 'slate-office', 'rain-window', 'broadsheet'], size: 12.5,
    words: { head: ['Who owns', 'the footpath?'], text: 'Eleven parishes gave eleven answers. We walked all of them, asked at every gate, and drew the map ourselves. Two landlords sent tea.', data: ['Local', '6 min', '14 May'] } },
  { id: 'late-final', name: 'Late Final', layout: 'masthead', display: 'Special Gothic Condensed One 400', text: 'Domine 400', data: 'Special Gothic 600', ratio: 5.5, lead: 0.9, track: -0.01, feels: ['bold', 'civic'],
    subjects: 'news, newspaper, weather, election, sport report, bulletin', why: 'A packed gothic holds long words on one line. The text serif is broad and dark enough to stand under it.',
    palettes: ['broadsheet', 'weekend-section', 'riso-pink', 'cutting-room'], size: 20,
    words: { head: ['Bridge shut', 'as river', 'climbs'], text: 'Water reached the second step at noon. Buses turn at the mill; the school stays open and has soup.', data: ['Late edition', 'Thursday', 'No. 212'] } },
  { id: 'chalk-path', name: 'Chalk Path', layout: 'sign', display: 'Hammersmith One 400', text: 'Castoro 400', data: 'Hammersmith One 400', ratio: 4, lead: 1, track: -0.015, feels: ['civic', 'calm'],
    subjects: 'museum, park, nature reserve, trail, visitor centre, library, heritage', why: 'Both share Roman proportions, one drawn with a round brush and one with a pen. The sans signs, the serif explains.',
    palettes: ['kelp-line', 'olive-grove', 'dry-meadow', 'sea-haze'], size: 15.5,
    words: { head: ['Path to the', 'white cliff'], text: 'Skylarks nest in the short grass from April. Keep to the chalk and they will sing over you all the way up.', data: ['1.4 km', '35 min', 'Steep'] } },
  { id: 'elevation', name: 'Elevation', layout: 'plate', display: 'Reem Kufi 500', text: 'Cardo 400', data: 'Reem Kufi 500', ratio: 5.5, lead: 0.98, track: -0.02, feels: ['calm', 'elegant'],
    subjects: 'architecture, gallery, furniture, observatory, lighting, design studio', why: 'Circles and straight lines on the same classical widths that the old-style text uses, so they share a rhythm.',
    palettes: ['glacier-tongue', 'river-stone', 'all-clay', 'pewter-mug'], size: 20,
    words: { head: ['House', 'for two', 'winters'], text: 'A thick wall to the north, a long window to the south, and a bench where they meet.', data: ['Plan 1:50', '84 m²', '2026'] } },
  { id: 'ballot-day', name: 'Ballot Day', layout: 'fit', display: 'Big Shoulders 900', text: 'Besley 500', data: 'Big Shoulders 700', ratio: 8, lead: 0.92, track: -0.01, caps: true, feels: ['bold', 'sturdy'],
    subjects: 'union, protest, labour, vote, campaign, strike, march', why: 'Tall black capitals stacked to one width, with a slab small print that can be read aloud.',
    palettes: ['tomato-cobalt', 'all-rust', 'red-line', 'letterpress'], size: 26,
    words: { head: ['Nobody', 'signs', 'alone'], text: 'Bring your letter to the canteen. Someone will read it with you.', data: ['Thursday', '12:30', 'Gate 2'] } },
  { id: 'field-evidence', name: 'Field Evidence', layout: 'column', display: 'Geologica 700 SHRP=100', text: 'STIX Two Text 400', data: 'Geologica 500', ratio: 3.2, lead: 1.05, track: -0.025, feels: ['exact', 'calm'],
    subjects: 'science, research, climate, medicine, statistics, university lab, biology', why: 'A technical sans sharpened by its own axis, over the serif that science journals were given for formulas.',
    palettes: ['graph-pad', 'estuary', 'seagrass', 'tolerance'], size: 11,
    words: { head: ['Eels return', 'when the', 'lights go out'], text: 'Counts at the weir rose from 41 to 306 per night after the lamps were switched off. The effect held for three seasons.', data: ['n = 1,204', 'p < 0.01', '95 % CI'] } },
  { id: 'pool-rules', name: 'Pool Rules', layout: 'number', display: 'League Spartan 800', text: 'Brygada 1918 500', data: 'League Spartan 600', ratio: 5, lead: 0.82, track: -0.045, feels: ['playful', 'civic'],
    subjects: 'swimming, leisure centre, sport, summer, club, playground, holiday', why: 'Round, tight sans letters and a slightly pointed serif: float and splash.',
    palettes: ['swim-lane', 'pool-party', 'splash-pad', 'lagoon'], size: 19,
    words: { head: ['25', 'metres'], text: 'Walk, do not run. Share the slow lane. The deep end is deeper than it looks.', data: ['Lane 1 slow', 'Lane 2 steady', 'Lane 3 fast'] } },
  { id: 'dark-cocoa', name: 'Dark Cocoa', layout: 'label', display: 'Kumbh Sans 400 YOPQ=40', text: 'Baskervville 400', data: 'Kumbh Sans 600', ratio: 5, lead: 0.98, track: -0.03, feels: ['elegant', 'warm'],
    subjects: 'chocolate, coffee, tea, confectionery, patisserie, gift', why: 'An axis thins the cross-strokes of the geometric, so it meets the serif halfway without copying it.',
    palettes: ['aubergine-velvet', 'espresso-bar', 'violet-cream', 'copper-pan'], size: 20,
    words: { head: ['Bitter', 'orange'], text: 'Peel cooked for two days, then hidden in dark chocolate from one valley.', data: ['72 %', '60 g', 'Batch 9'] } },
  { id: 'long-weekend', name: 'Long Weekend', layout: 'poster', display: 'Sofia Sans Extra Condensed 900', text: 'Merriweather 400', data: 'Sofia Sans Extra Condensed 700', ratio: 8, lead: 0.8, track: -0.015, caps: true, feels: ['bold', 'warm'],
    subjects: 'travel, hiking, ferry, camping, train journey, island, tourism', why: 'Extreme width contrast: very narrow capitals over a broad, sturdy reading serif.',
    palettes: ['trail-marker', 'surf-shop', 'plum-horizon', 'old-map'], size: 40,
    words: { head: ['Take', 'the slow', 'ferry'], text: 'Two hours, one deck, no signal. The café sells soup and the seals are free.', data: ['Fri 17:20', 'Pier 2', 'Return Mon'] } },
  { id: 'night-music', name: 'Night Music', layout: 'split', display: 'Federo 400', text: 'Alegreya 400', data: 'Federo 400', ratio: 5, lead: 0.96, track: -0.01, feels: ['elegant', 'strange'],
    subjects: 'music, orchestra, jazz, concert, piano, opera, festival programme', why: 'Flared sans strokes and a lively book serif both swell like a pen line, one without serifs.',
    palettes: ['jazz-cellar', 'midnight-sapphire', 'black-tea', 'dusk-ferry'], size: 20.5,
    words: { head: ['Songs for', 'an empty', 'station'], text: 'Clarinet, double bass and the last train. Forty minutes without a break.', data: ['Platform 9', '22:15', 'Free'] } },
  { id: 'paper-mill', name: 'Paper Mill', layout: 'plate', display: 'Playfair 400 italic opsz=1200', text: 'Playfair 400 opsz=10', data: 'Playfair 600 opsz=6', ratio: 7, lead: 0.9, track: -0.02, feels: ['elegant', 'calm'],
    subjects: 'fashion, magazine, literature, photography, stationery, paper', why: 'One family. The optical size axis gives hairlines to the title and thick, open letters to the smallest line.',
    palettes: ['all-rose', 'ink-and-pearl', 'folio', 'rose-quartz-sky'], size: 27,
    words: { head: ['The Quiet', 'Issue'], text: 'Eighty pages on rooms, wool and waiting. Printed once, on paper made from last year’s copies.', data: ['No. 14', 'Winter', '€16'] } },
  { id: 'annual-count', name: 'Annual Count', layout: 'number', display: 'Roboto Serif 800 opsz=144 wdth=75', text: 'Roboto Serif 400', data: 'Roboto Serif 600 wdth=85', ratio: 5, lead: 0.9, track: -0.03, feels: ['exact', 'sturdy'],
    subjects: 'annual report, finance, bank, statistics, pension, insurance, audit', why: 'One family again: width and weight make the ranks, so nothing can clash and only one file loads.',
    palettes: ['granite-bank', 'notary', 'ledger-green', 'deed-box'], size: 15,
    words: { head: ['£41.6m', 'returned to', 'members'], text: 'The highest share since the society was founded, paid in March and explained on page six.', data: ['Members 212,040', 'Branches 38', 'Paid 1 Mar'] } },
  { id: 'pit-lane', name: 'Pit Lane', layout: 'split', display: 'Science Gothic 800 wdth=150', text: 'Science Gothic 400 wdth=90', data: 'Science Gothic 600', ratio: 4, lead: 0.98, track: -0.02, feels: ['exact', 'bold'],
    subjects: 'motorsport, hardware, aviation, robotics, engineering, synthesizer, drone', why: 'Width carries the whole hierarchy: wide for the claim, narrow for the detail, one squarish skeleton.',
    palettes: ['caliper', 'starting-gun', 'lime-kit', 'night-console'], size: 13.5,
    words: { head: ['Two', 'seconds,', 'four wheels'], text: 'Twenty people, one jack and a rehearsal every morning. What changed is the order they breathe in.', data: ['Stop 1', '2.04 s', 'Lap 31'] } },
  { id: 'open-shelf', name: 'Open Shelf', layout: 'column', display: 'Alegreya Sans 800', text: 'Alegreya 400', data: 'Alegreya Sans 500', ratio: 3.5, lead: 0.98, track: -0.02, feels: ['warm', 'calm'],
    subjects: 'library, education, publisher, reading group, children’s books, language school', why: 'Two members of one large family, far enough apart in weight that the sans is clearly the sign and the serif the page.',
    palettes: ['paperback-orange', 'morning-tile', 'kiln-ash', 'storybook'], size: 14.5,
    words: { head: ['Borrow it,', 'finish it, tell', 'someone'], text: 'The reading group meets under the clock. No questions are set and nobody checks whether you got to the end.', data: ['Wednesdays', '19:00', 'Free'] } },
  { id: 'common-ground', name: 'Common Ground', layout: 'sign', display: 'Commissioner 800 FLAR=100 VOLM=100', text: 'Commissioner 400', data: 'Commissioner 600', ratio: 4.2, lead: 0.98, track: -0.025, feels: ['civic', 'warm'],
    subjects: 'council, health, community, public service, charity, clinic, volunteering', why: 'The same sans twice. Two axes flare the headline so it speaks up, and stay at zero for the text.',
    palettes: ['warm-hands', 'soft-splint', 'sun-room', 'midwife'], size: 15.5,
    words: { head: ['A garden', 'needs six', 'neighbours'], text: 'We have the plot, the water and the spades. What is missing is Saturday mornings.', data: ['From 9 May', '10:00', 'Bring boots'] } },
  { id: 'reading-room', name: 'Reading Room', layout: 'column', display: 'Ysabeau 800', text: 'EB Garamond 400', data: 'Ysabeau 600', ratio: 3.4, lead: 1, track: -0.02, feels: ['calm', 'crafted'],
    subjects: 'archive, law, heritage, manuscript, history, conservation, university', why: 'The same old-style skeleton with and without serifs, so weight is the only thing that has to separate them.',
    palettes: ['oat-linen', 'botanists-plate', 'apothecary', 'indigo-vat'], size: 14,
    words: { head: ['Letters nobody', 'was meant', 'to keep'], text: 'Four hundred envelopes, most of them reused, found behind a stove. The replies are missing, and that is what makes them good.', data: ['Box 12', '1911 to 1934', 'By request'] } },
  { id: 'black-harvest', name: 'Black Harvest', layout: 'poster', display: 'Grenze Gotisch 700', text: 'Grenze 400', data: 'Grenze 600', ratio: 8, lead: 0.76, track: -0.005, feels: ['strange', 'crafted'],
    subjects: 'brewery, metal music, beer, harvest festival, tattoo, winter', why: 'A blackletter and the roman grown from it. The headline is ceremony and the text stays readable.',
    palettes: ['bonfire-night', 'rosehip', 'ember', 'barber-shop'], size: 36,
    words: { head: ['Dark', 'Barley', 'Moon'], text: 'A smoked porter for the last night of the harvest. Poured slowly, once a year, from one barrel.', data: ['6.8 %', '31 Oct', '440 ml'] } },
  { id: 'old-tales', name: 'Old Tales', layout: 'initial', display: 'Texturina 700 opsz=72', text: 'Spectral 400', data: 'Texturina 500', ratio: 4.2, lead: 1, track: -0.01, feels: ['crafted', 'strange'],
    subjects: 'folklore, fairy tale, storytelling, fantasy, winery, rural life', why: 'Broken pen strokes in the title, their softened echo in the initial, and a pale even serif for the telling.',
    palettes: ['old-map', 'madder-root', 'evergreen-door', 'verdigris'], size: 16,
    words: { head: ['The Miller’s', 'Third Wolf'], text: 'There were only ever two wolves in the valley, and both were polite. So when a third was seen at the mill, the miller put out another chair.', data: ['Told in winter', 'Tale 7'] } },
  { id: 'tide-tables', name: 'Tide Tables', layout: 'list', display: 'IM Fell French Canon 400 italic', text: 'IM Fell DW Pica 400', data: 'Overpass Mono 500', ratio: 4.5, lead: 0.98, track: -0.01, feels: ['crafted', 'warm'],
    subjects: 'maritime, harbour, pub, fishing, folk music, sailing, seafood', why: 'Two cuts of one rough type, each at the size it was made for. A road-sign mono keeps the figures in line, which old-style figures cannot.',
    palettes: ['harbour-master', 'ships-brass', 'tide-table', 'slow-harbour'], size: 19,
    words: { head: ['Back before', 'the turn'], text: 'Ask at the slip before you cross.', data: ['Mon / 04:12 / 0.6 m', 'Tue / 04:58 / 0.4 m', 'Wed / 05:41 / 0.3 m', 'Thu / 06:23 / 0.4 m'] } },
  { id: 'river-verse', name: 'River Verse', layout: 'verse', display: 'Linden Hill 400 italic', text: 'Sorts Mill Goudy 400', data: 'Sorts Mill Goudy 400', ratio: 3, lead: 1.12, track: -0.005, feels: ['calm', 'crafted'],
    subjects: 'poetry, menu, wedding, invitation, letter, restaurant, song', why: 'A true pen italic for whole lines and an upright from the same designer’s hand for the rest. Nothing is bold.',
    palettes: ['tea-steam', 'driftwood', 'hydrangea', 'lichen-wall'], size: 11.2,
    words: { head: ['The boat is late', 'and nobody minds', 'the kettle knows', 'the river’s hours'], text: 'From a book of forty short poems, sewn by hand.', data: ['Page 23'] } },
  { id: 'quiet-stone', name: 'Quiet Stone', layout: 'centre', display: 'Castoro Titling 400', text: 'Castoro 400', data: 'Castoro 400', ratio: 3.6, lead: 1.12, track: 0.05, feels: ['elegant', 'calm'],
    subjects: 'memorial, wine, hotel, monument, institution, anniversary, vineyard', why: 'Capitals recut from the text face on carved proportions. Rank comes from case and space, never from bold.',
    palettes: ['river-stone', 'burgundy-silk', 'malachite-box', 'champagne-hour'], size: 13,
    words: { head: ['For those', 'who kept', 'the light'], text: 'Seven keepers lived on this rock between 1862 and 1979. The lamp was never dark for a whole night.', data: ['Unveiled 21 June'] } },
  { id: 'winter-term', name: 'Winter Term', layout: 'centre', display: 'Baskervville 400', text: 'Baskervville 400', data: 'Baskervville SC 400', ratio: 4.6, lead: 1.06, track: -0.01, feels: ['elegant', 'civic'],
    subjects: 'university, concert, lecture, publisher, choir, graduation, invitation', why: 'One family and its small capitals. Wide, open rounds keep the text calm, and the small capitals give the date a voice of its own.',
    palettes: ['milk-glass', 'midnight-rail', 'railway-poster', 'all-plum'], size: 17,
    words: { head: ['Seven', 'Lectures on', 'Snow'], text: 'On crystals, silence, sledges and the law of avalanches. Open to anyone who can climb the stairs.', data: ['Thursdays at Six'] } },
  { id: 'banknote', name: 'Banknote', layout: 'number', display: 'Bona Nova 400 italic', text: 'Bona Nova 400', data: 'Bona Nova SC 700', ratio: 7, lead: 0.92, track: -0.02, feels: ['crafted', 'elegant'],
    subjects: 'stationery, letter, museum shop, coins, stamp, gift voucher, engraving', why: 'One family from a banknote designer: cursive for the value, roman for the terms, small capitals for the labels.',
    palettes: ['verdigris', 'raw-umber', 'sugared-almond', 'celadon-bowl'], size: 26,
    words: { head: ['Fifty', 'thanks'], text: 'Good for one long lunch, two tickets or the blue vase in the window. Never expires.', data: ['Voucher 0093', 'To bearer'] } },
  { id: 'hand-press', name: 'Hand Press', layout: 'initial', display: 'Goudy Bookletter 1911 400', text: 'Goudy Bookletter 1911 400', data: 'Goudy Bookletter 1911 400', ratio: 3.6, lead: 1, track: -0.015, feels: ['crafted', 'calm'],
    subjects: 'small press, cheese, pottery, craft, wine, essay, bookbinding', why: 'One face in one weight. A coloured initial, a second colour and space do everything bold would have done.',
    palettes: ['cork-board', 'madder-root', 'ochre-cliff', 'wool-blanket'], size: 16.5,
    words: { head: ['On patience,', 'and cheese'], text: 'You turn each wheel by hand on Mondays, and on Thursdays you leave it alone. Leaving it alone is the skilled part.', data: ['Printed in two colours'] } },
  { id: 'lot-forty', name: 'Lot Forty', layout: 'ticket', display: 'Bevan 400', text: 'Podkova 400', data: 'Podkova 700', ratio: 6.5, lead: 0.92, track: -0.02, feels: ['sturdy', 'bold'],
    subjects: 'hardware, tools, auction, ticket, farm, tractor, ironmonger, raffle', why: 'Two slabs that cannot be confused: one black and wide, one light and nearly a typewriter.',
    palettes: ['tin-sign', 'terracotta-row', 'butcher-paper', 'luggage-label'], size: 34,
    words: { head: ['Lot 40'], text: 'One anvil, two hammers and a bucket of assorted hinges. Buyer collects, preferably with a friend.', data: ['Start £30', 'Shed B', '11:15'] } },
  { id: 'after-nine', name: 'After Nine', layout: 'list', display: 'Chonburi 400', text: 'Crimson Pro 400', data: 'Crimson Pro 600', ratio: 4.6, lead: 0.98, track: -0.03, feels: ['elegant', 'playful'],
    subjects: 'cocktail, bar, night, hotel, dinner, supper club', why: 'A wide black headline over a light, narrow text serif. Both are curved and warm; only weight and width differ.',
    palettes: ['grape-soda', 'velvet-seat', 'forest-radio', 'aurora'], size: 17.5,
    words: { head: ['After nine,', 'be brave'], text: 'Four short drinks and one long one.', data: ['Smoked pear / £11', 'Salt plum / £10', 'Green tomato / £12', 'Nothing at all / £4'] } },
  { id: 'signal-path', name: 'Signal Path', layout: 'grid', display: 'Handjet 600 ELSH=2', text: 'Atkinson Hyperlegible Next 400', data: 'Handjet 500', ratio: 5.5, lead: 0.84, track: 0, feels: ['exact', 'playful'],
    subjects: 'electronics, synthesizer, game, code club, radio, device, repair café', why: 'Pixels proportional enough to read as words, over a text face made to keep every letter distinct.',
    palettes: ['pixel-console', 'terminal-amber', 'cassette', 'test-card'], size: 25,
    words: { head: ['Solder', 'club'], text: 'Bring something broken. We have irons, a microscope and a drawer of parts from dead radios.', data: ['Room 4', 'Mon 18:30', '8 seats'] } },
  { id: 'cut-and-fold', name: 'Cut and Fold', layout: 'poster', display: 'Plaster 400', text: 'Host Grotesk 400', data: 'Host Grotesk 600', ratio: 7, lead: 0.92, track: -0.03, feels: ['strange', 'exact'],
    subjects: 'exhibition, workshop, design school, ceramics, laser cutting, packaging, sculpture', why: 'Letters built from blocks, explained by a sans whose bold takes no more room than its regular.',
    palettes: ['all-cobalt', 'clay-animals', 'sky-ketchup', 'all-butter'], size: 24,
    words: { head: ['form', 'fold', 'form'], text: 'Forty objects made from one sheet each. Nothing is glued, and you may take the last one apart.', data: ['Hall 2', 'to 8 Feb', '10 to 18'] } },
  { id: 'side-b', name: 'Side B', layout: 'split', display: 'Unica One 400', text: 'Encode Sans 400 wdth=87.5', data: 'Encode Sans 600 wdth=87.5', ratio: 6, lead: 0.92, track: 0, feels: ['strange', 'exact'],
    subjects: 'record label, music, night club, radio, technology event, podcast, wordmark', why: 'A one-height headline gives a level skyline. The text sans has a narrow width that matches it.',
    palettes: ['synth-pad', 'neon-rain', 'plasma-ball', 'roller-disco'], size: 22,
    words: { head: ['Weather', 'for tape', 'machines'], text: 'Eight tracks recorded in one loft with the rain left in.', data: ['B1 4:12', 'B2 6:40', '33 rpm'] } },
  { id: 'road-crew', name: 'Road Crew', layout: 'grid', display: 'Overpass 800', text: 'Overpass 400', data: 'Overpass Mono 600', ratio: 4, lead: 0.98, track: -0.03, feels: ['civic', 'exact'],
    subjects: 'transit, wayfinding, logistics, city, delivery, roadworks, cycling', why: 'One family made from road signs, plus its mono for times and codes. Built to be read while moving.',
    palettes: ['chalk-yard', 'corner-flag', 'hazard-pop', 'velodrome'], size: 16.5,
    words: { head: ['Cycle lane', 'moves left', 'Monday'], text: 'Follow the yellow studs past the works. Buses stop forty metres further on.', data: ['Km 3.2', '07:00', 'Until 19 Oct'] } },
  { id: 'clear-notes', name: 'Clear Notes', layout: 'list', display: 'Stack Sans Notch 600', text: 'Stack Sans Text 400', data: 'Stack Sans Text 500', ratio: 3.4, lead: 1.02, track: -0.025, feels: ['exact', 'warm'],
    subjects: 'software, developer, app, dashboard, documentation, changelog, product', why: 'Two cuts of one sans: notches where the letters are large enough to show them, none where they are not.',
    palettes: ['drafting-film', 'micron', 'laundry-line', 'cut-cucumber'], size: 12.5,
    words: { head: ['Undo now goes', 'back a week'], text: 'Version 4.2, and three smaller repairs.', data: ['Search / 38 ms faster', 'Export / keeps notes', 'Sync / works offline', 'Undo / 7 days'] } },
  { id: 'first-whistle', name: 'First Whistle', layout: 'number', display: 'Special Gothic Expanded One 400', text: 'Special Gothic 400', data: 'Special Gothic 600 wdth=85', ratio: 5.5, lead: 0.9, track: -0.03, caps: true, feels: ['bold', 'sturdy'],
    subjects: 'football, gym, sport, boxing, club, rugby, running', why: 'The widest cut of a family shouts and its normal width reports. Same letters, so the page stays one team.',
    palettes: ['boxing-tape', 'corner-flag', 'chalk-up', 'rowing-eight'], size: 17.5,
    words: { head: ['3–2', 'after', 'extra time'], text: 'A header, a deflection and a goalkeeper who had already taken his gloves off.', data: ['Att. 4,118', '118 min', 'Rain'] } },
  { id: 'toy-box', name: 'Toy Box', layout: 'poster', display: 'Chango 400', text: 'Inclusive Sans 500', data: 'Inclusive Sans 700', ratio: 5, lead: 0.92, track: -0.04, feels: ['playful', 'bold'],
    subjects: 'children, toys, pet food, nursery, birthday, zoo, playgroup', why: 'Balloon letters for the shout and unmistakable letter shapes for people still learning them.',
    palettes: ['toy-chest', 'jungle-gym', 'marble-run', 'bubble-shop'], size: 19,
    words: { head: ['Hippo', 'needs a', 'bath'], text: 'Bring a sponge, a towel and somebody small. The hippo brings the mud.', data: ['Ages 3 to 6', 'Sat 10:00'] } },
  { id: 'second-draft', name: 'Second Draft', layout: 'column', display: 'Xanh Mono 400 italic', text: 'Cardo 400', data: 'Xanh Mono 400', ratio: 3, lead: 1.05, track: -0.04, feels: ['strange', 'calm'],
    subjects: 'translation, screenplay, research essay, archive, diary, writing workshop', why: 'A fixed-width italic with real contrast looks typed and written at once; the old style underneath is only written.',
    palettes: ['errata', 'macaron-box', 'lilac-soap', 'cloud-cotton'], size: 12,
    words: { head: ['There is no', 'word here', 'for homesick'], text: 'The translator offers four, crosses out three, and keeps the one that means a door left open for someone.', data: ['p. 61', 'draft 2'] } },
  { id: 'open-file', name: 'Open File', layout: 'ticket', display: 'Hepta Slab 800', text: 'Gelasio 400', data: 'Cutive Mono 400', ratio: 5.5, lead: 0.96, track: -0.035, feels: ['sturdy', 'exact'],
    subjects: 'investigation, legal, receipt, records, documentary, tax, freedom of information', why: 'A black slab as the stamp, a typewriter for the evidence, and a calm serif for the account of it.',
    palettes: ['cigar-band', 'deed-box', 'barley-water', 'slate-office'], size: 22,
    words: { head: ['Paid', 'twice'], text: 'The bridge appears in two budgets under two names. The invoices share one signature.', data: ['Ref 77/B', '£212,500', '2 of 2'] } },
  { id: 'sunday-table', name: 'Sunday Table', layout: 'column', display: 'Corben 700', text: 'Headland One 400', data: 'Corben 400', ratio: 3.2, lead: 1.08, track: -0.035, feels: ['warm', 'playful'],
    subjects: 'cookery, recipe, home, café, family, soup, knitting', why: 'Both are round and wide with soft ends. The headline has the weight, the text has the space.',
    palettes: ['tomato-vine', 'saffron-rice', 'curry-leaf', 'bread-crust'], size: 12.5,
    words: { head: ['Soup that', 'forgives you'], text: 'Whatever is in the drawer goes in, in order of hardness. Taste it at the end and add lemon, not salt.', data: ['Serves 6', '50 min', 'One pot'] } },
];

/** Words people use for a subject, and the words the library files it under. */
export const ALSO = {
  startup: ['software', 'product'], saas: ['software', 'dashboard'], app: ['software', 'product'], tech: ['software', 'technology'], ai: ['software', 'research'],
  beer: ['brewery'], brewing: ['brewery'], bar: ['cocktail', 'pub'], coffee: ['cafe'], food: ['restaurant', 'recipe'], restaurant: ['menu', 'dinner'], pizza: ['restaurant', 'street food'], bread: ['bakery'], cake: ['bakery'],
  shop: ['market'], store: ['market'], blog: ['essay', 'magazine'], editorial: ['magazine', 'journalism'], portfolio: ['studio', 'photography'], agency: ['studio', 'design'],
  hospital: ['health', 'clinic'], dentist: ['clinic', 'health'], doctor: ['clinic', 'medicine'], therapy: ['health', 'clinic'], wellness: ['health', 'calm'], yoga: ['calm', 'health'], hospice: ['calm', 'health'],
  kids: ['children'], child: ['children'], baby: ['children', 'nursery'], school: ['education', 'university'], teacher: ['education'], course: ['education', 'workshop'],
  bank: ['finance'], fintech: ['finance', 'bank'], crypto: ['finance'], accounting: ['finance', 'audit'], lawyer: ['law', 'legal'], police: ['investigation'],
  luxury: ['jewellery', 'elegant'], premium: ['elegant'], beauty: ['cosmetics', 'perfume'], skincare: ['cosmetics'], clothing: ['fashion'], shoes: ['fashion', 'leather'],
  bicycle: ['cycling'], bike: ['cycling'], car: ['motorsport'], train: ['railway'], bus: ['transit'], boat: ['sailing', 'maritime'], sea: ['maritime', 'harbour'], beach: ['swimming', 'holiday'],
  gym: ['sport', 'boxing'], fitness: ['gym', 'sport'], football: ['sport'], concert: ['music'], band: ['music', 'record'], dj: ['night club', 'music'], film: ['cinema'], movie: ['cinema'],
  politics: ['campaign', 'vote'], nonprofit: ['charity'], church: ['heritage', 'choir'], flowers: ['garden'], plants: ['garden'], farm: ['farm shop'], hotel: ['anniversary'], realestate: ['architecture', 'housing'], report: ['annual report', 'statistics'],
  robot: ['robotics'], hacker: ['code club', 'electronics'], gaming: ['game'], fun: ['playful'], serious: ['calm', 'sturdy'], loud: ['bold'], friendly: ['warm'], weird: ['strange'], minimal: ['calm', 'exact'], vintage: ['crafted'],
};
