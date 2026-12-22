/**
 * The palette library, as written by hand. tools/build-palettes.mjs reads this file, checks and
 * repairs every line, and writes assets/palettes.json and the catalogue pages.
 *
 * One palette per line:   name | ground | ink | main | support | accent | the thing it was taken from
 * One colour is "L C H" in OKLCH: lightness 0 to 100, chroma in thousandths, hue in degrees.
 * A mark before the name changes how the palette is built, so the library does not become two hundred pale
 * pages with an orange button:  ^ the support colour floods the ground  _ the main colour becomes a deep
 * ground  ! the accent becomes the ground and everything else answers it.  No mark: as written.
 * All original. Each starts from a subject (a place, a material, an hour), never from another palette.
 */
export const THEMES = [
  {
    id: 'calm', name: 'Calm', group: 'quiet', feels: 'settled, slow, unhurried',
    how: 'Close hues and low chroma; lightness does the separating. One small warm note keeps it alive.',
    palettes: `
Slow Harbour | 96 8 220 | 27 25 235 | 52 60 225 | 80 35 200 | 62 110 45 | fog on a harbour with one rope buoy
Lichen Wall | 74 45 122 | 20 25 150 | 95 30 115 | 63 55 135 | 36 60 160 | lichen on a north wall
Oat Linen | 96 14 80 | 30 20 60 | 50 48 70 | 85 30 78 | 53 70 205 | unbleached linen in window light
River Stone | 94 6 250 | 26 14 255 | 45 28 250 | 77 14 235 | 58 95 160 | wet and dry stones side by side
^Lavender Noon | 96 10 300 | 30 40 290 | 52 75 293 | 83 40 310 | 60 85 130 | a lavender field with the sun overhead
Tea Steam | 90 45 112 | 26 32 100 | 50 65 118 | 97 18 105 | 48 100 38 | green tea in a clay cup
Cloud Cotton | 98 4 260 | 32 22 260 | 56 55 255 | 89 20 250 | 62 100 25 | bed linen and a pink dawn
_Moss Bath | 95 12 160 | 25 28 170 | 44 55 170 | 80 40 155 | 66 95 70 | a stone bath under moss
Driftwood | 94 12 65 | 31 22 50 | 48 42 55 | 78 30 70 | 53 75 232 | driftwood above the tide line
Evening Pool | 20 22 230 | 93 10 210 | 66 65 215 | 36 35 225 | 80 85 78 | one lamp reflected in still water`,
  },
  {
    id: 'fresh', name: 'Fresh', group: 'quiet', feels: 'clean, awake, light on its feet',
    how: 'A near-white ground, cool or green main, and a citrus or coral accent. Plenty of empty ground.',
    palettes: `
Cut Cucumber | 98 12 130 | 27 35 150 | 50 115 148 | 91 60 125 | 63 180 35 | cucumber, salt and a radish
Laundry Line | 98 5 235 | 27 35 255 | 54 125 245 | 90 35 225 | 74 165 65 | sheets on a line and one yellow peg
Mint Tin | 97 16 170 | 25 30 190 | 52 85 180 | 88 55 172 | 60 190 15 | an old peppermint tin
First Frost | 92 22 235 | 25 35 255 | 48 85 250 | 98 5 230 | 66 165 48 | frost on a persimmon tree
Lemon Pith | 93 110 102 | 24 40 130 | 46 105 145 | 98 30 105 | 60 190 42 | pith, zest and leaf
Swim Lane | 84 80 215 | 20 60 250 | 97 8 200 | 73 115 225 | 53 215 28 | lane ropes in a tiled pool
^Pea Shoot | 97 18 122 | 26 32 140 | 56 135 138 | 90 80 118 | 52 145 340 | pea shoots with one mauve flower
Salt Air | 98 6 195 | 28 24 220 | 49 70 205 | 87 40 195 | 70 150 60 | a beach hut after rain
^Grapefruit Half | 98 12 45 | 30 40 20 | 60 170 25 | 91 45 50 | 51 100 160 | a cut grapefruit on a green plate
Morning Tile | 90 55 195 | 24 35 210 | 97 8 150 | 78 75 200 | 50 140 25 | a tiled kitchen at seven`,
  },
  {
    id: 'steady', name: 'Steady', group: 'quiet', feels: 'dependable, exact, long-lived',
    how: 'Deep main with real chroma in it, pale support, an accent used only for decisions. Blue is one option among ten.',
    palettes: `
Ledger Green | 95 10 130 | 23 35 160 | 45 95 158 | 84 70 150 | 50 150 25 | the ink and cloth of an account book
_Ship's Brass | 97 8 85 | 24 35 255 | 36 70 252 | 86 25 250 | 60 105 78 | navy paint and brass fittings
_Oxblood Seal | 97 8 60 | 25 30 20 | 38 105 20 | 86 28 40 | 50 65 225 | wax seals on heavy paper
_Slate Office | 97 4 240 | 25 18 245 | 42 45 240 | 86 16 235 | 58 145 35 | a slate roof and a brick chimney
^Notary | 98 5 95 | 22 12 280 | 35 80 285 | 87 22 280 | 60 105 75 | violet stamp ink on ruled stock
_Granite Bank | 95 4 60 | 24 8 50 | 41 25 50 | 82 14 60 | 50 95 175 | a granite bank with verdigris doors
Signal Box | 97 6 100 | 22 20 160 | 52 185 28 | 88 14 110 | 34 58 165 | a railway signal box
^Union Hall | 97 8 70 | 25 25 30 | 40 95 35 | 87 30 65 | 48 80 230 | brick, timber and a painted banner
_Harbour Master | 97 7 200 | 23 32 225 | 37 65 222 | 86 28 210 | 63 140 55 | a chart room with a life ring
Deed Box | 96 9 100 | 24 18 120 | 40 50 125 | 85 28 110 | 48 125 25 | a japanned tin box of papers`,
  },
  {
    id: 'precise', name: 'Precise', group: 'quiet', feels: 'technical, legible, no nonsense',
    how: 'Neutrals carry nearly everything. The accent is saturated, tiny, and always means act or look.',
    palettes: `
Caliper | 98 2 250 | 20 6 250 | 40 12 250 | 90 6 250 | 60 205 40 | machined steel and an orange tag
Oscilloscope | 17 12 170 | 93 12 160 | 74 145 155 | 30 25 170 | 83 150 85 | a trace on a phosphor tube
Graph Pad | 98 9 210 | 25 25 240 | 48 90 235 | 91 32 215 | 58 205 25 | engineering paper
Lab Bench | 24 8 200 | 96 4 190 | 90 8 190 | 35 14 200 | 84 165 98 | black resin, white tile, a warning label
Blueprint | 30 85 258 | 96 12 230 | 80 65 230 | 42 85 255 | 84 150 88 | a drawing on cyanotype paper
Tolerance | 97 3 90 | 21 5 90 | 38 10 90 | 88 8 95 | 54 180 255 | a gauge block in a felt case
Night Console | 16 8 260 | 92 6 250 | 70 45 245 | 29 16 258 | 80 160 125 | instruments with the cabin lights off
^Drafting Film | 97 7 110 | 24 14 130 | 45 40 150 | 89 18 115 | 60 200 20 | matte film and red pencil
Terminal Amber | 16 10 70 | 92 28 85 | 80 140 75 | 30 28 65 | 72 110 205 | an amber monitor in a dark room
Micron | 99 2 280 | 21 12 285 | 45 60 285 | 92 12 285 | 62 170 160 | a clean-room garment and an indicator light`,
  },
  {
    id: 'hearth', name: 'Hearth', group: 'quiet', feels: 'warm, welcoming, lived in',
    how: 'Creams, browns and baked reds with one cool note, so the warmth has something to be warm against.',
    palettes: `
Baked Brick | 38 100 33 | 96 16 70 | 82 75 55 | 48 115 36 | 76 65 225 | a brick oven and a blue apron
Honey Jar | 83 140 80 | 24 45 60 | 96 40 95 | 73 145 70 | 38 75 50 | honey, wood and a basil plant
Wool Blanket | 95 14 75 | 28 28 30 | 43 105 25 | 83 35 70 | 54 70 235 | a checked blanket on a chair
^Copper Pan | 96 14 60 | 27 25 40 | 56 110 48 | 87 38 60 | 42 60 185 | copper over a gas flame
Cinnamon Bark | 95 18 78 | 27 32 45 | 45 80 48 | 85 45 72 | 56 110 125 | spice drawers
Porch Light | 24 25 55 | 95 25 85 | 80 115 78 | 40 42 50 | 68 75 215 | a yellow bulb at dusk
Terracotta Row | 75 95 45 | 20 30 35 | 96 18 70 | 85 60 50 | 38 70 160 | pots along a sunny wall
Bread Crust | 97 18 82 | 29 30 55 | 50 78 60 | 88 48 78 | 50 125 20 | a loaf, flour and jam
Chestnut Stove | 22 20 40 | 94 18 75 | 70 105 50 | 36 40 38 | 80 90 110 | a stove door left open
^Quilt Corner | 96 14 65 | 28 40 340 | 46 90 352 | 87 40 45 | 52 75 195 | patchwork from old shirts`,
  },
  {
    id: 'material', name: 'Material', group: 'quiet', feels: 'made by hand, honest, tactile',
    how: 'Colours that clay, metal, dye and wood really have. Chroma stays under what a pigment can do.',
    palettes: `
Raw Umber | 94 14 80 | 25 22 60 | 40 45 62 | 79 35 78 | 60 125 50 | pigment on a palette knife
Indigo Vat | 36 105 268 | 96 8 90 | 78 80 255 | 27 70 270 | 93 25 90 | cloth lifted from a dye vat
^Verdigris | 95 10 160 | 25 22 185 | 50 65 182 | 84 42 175 | 53 85 50 | a copper dome after a century
Kiln Ash | 82 16 70 | 22 10 60 | 38 20 55 | 92 8 75 | 55 150 38 | ash glaze with one rust bloom
Madder Root | 88 55 30 | 25 50 20 | 48 150 25 | 96 14 50 | 36 70 262 | cloth dyed with madder and woad
^Celadon Bowl | 95 14 155 | 27 18 170 | 53 45 165 | 85 35 158 | 48 65 45 | a celadon bowl on walnut
Cork Board | 93 26 78 | 27 22 60 | 52 60 68 | 82 50 76 | 45 95 255 | cork, pins and pencil
Pewter Mug | 93 5 220 | 24 8 240 | 46 14 230 | 77 8 220 | 53 100 65 | pewter on oiled oak
Ochre Cliff | 78 110 78 | 22 32 50 | 50 85 48 | 88 70 85 | 36 75 240 | an ochre quarry against the sky
_Walnut and Bone | 95 12 88 | 24 20 48 | 38 42 50 | 82 22 85 | 56 85 145 | a knife handle and its sheath`,
  },
  {
    id: 'botanical', name: 'Botanical', group: 'quiet', feels: 'growing, seasonal, unforced',
    how: 'Several greens that differ in lightness, plus the colour of the flower or the soil rather than another green.',
    palettes: `
Fern Shade | 96 14 135 | 24 32 155 | 42 85 150 | 83 62 135 | 58 130 50 | a fern bank with clay soil
_Olive Grove | 95 18 110 | 27 28 118 | 46 65 118 | 82 52 112 | 48 110 340 | olives and thistle
Eucalyptus | 78 45 180 | 22 22 195 | 96 10 160 | 87 30 175 | 45 90 30 | eucalyptus bark peeling
^Magnolia Branch | 97 10 20 | 30 28 20 | 52 70 5 | 89 38 0 | 46 65 140 | magnolia on a bare branch
Prickly Pear | 95 18 125 | 26 35 150 | 50 80 155 | 84 62 128 | 58 200 355 | cactus paddles and fruit
^Wild Garlic | 97 12 128 | 25 38 145 | 44 105 143 | 90 50 125 | 55 85 300 | wild garlic under bluebells
Dry Meadow | 94 24 92 | 29 26 95 | 54 65 100 | 84 58 92 | 52 110 15 | August grass and sorrel
Night Garden | 21 25 160 | 94 14 130 | 72 90 145 | 36 45 158 | 82 95 345 | white flowers after dark
Rosehip | 34 60 145 | 95 25 120 | 84 80 125 | 43 68 142 | 66 185 28 | rosehips on a hedge
^Seagrass | 94 16 145 | 24 30 190 | 43 60 185 | 81 48 150 | 66 120 75 | seagrass on wet sand`,
  },
  {
    id: 'water', name: 'Water and sky', group: 'quiet', feels: 'open, clear, wide',
    how: 'One hue travelling from pale to deep, then a sun or sand colour. Depth is a lightness ramp.',
    palettes: `
_Tide Table | 97 9 215 | 24 45 240 | 45 95 235 | 85 45 215 | 70 140 70 | a tide chart and a brass clock
^Lagoon | 97 18 190 | 24 38 220 | 55 95 205 | 88 65 190 | 65 175 30 | a reef from above
Glacier Tongue | 98 6 205 | 28 30 230 | 56 75 225 | 90 40 205 | 48 60 280 | blue ice and shadow
Rain Window | 93 8 235 | 27 20 250 | 48 45 245 | 80 22 232 | 68 125 72 | city lights through rain
Deep Current | 19 40 245 | 95 12 210 | 72 95 220 | 33 55 240 | 80 125 60 | a diver's lamp
Estuary | 73 35 205 | 18 22 215 | 92 26 120 | 82 30 180 | 33 50 230 | silt meeting clear water
Kite Weather | 78 95 240 | 18 45 265 | 97 10 230 | 88 50 232 | 45 190 27 | a red kite, high up
^Ferry Rail | 97 6 220 | 23 28 235 | 40 70 230 | 87 25 215 | 77 160 82 | white paint, sea and yellow rope
Dusk Ferry | 27 55 285 | 95 14 60 | 74 95 25 | 42 65 300 | 84 115 75 | the last boat at sunset
Kelp Line | 36 42 185 | 96 12 140 | 84 85 130 | 46 52 180 | 78 110 65 | kelp on cold sand`,
  },
  {
    id: 'care', name: 'Care', group: 'quiet', feels: 'gentle, clear, on your side',
    how: 'Soft grounds, strong text, no alarm red unless there is an alarm. Reads easily when tired or unwell.',
    palettes: `
^Warm Hands | 98 10 50 | 27 30 30 | 50 95 30 | 91 38 45 | 46 75 195 | cupped hands by a window
Quiet Ward | 98 6 180 | 26 24 210 | 46 65 205 | 90 26 185 | 62 125 50 | a ward at night with one lamp
^Balm | 97 12 145 | 27 24 165 | 47 62 165 | 89 38 148 | 56 95 330 | a tin of herbal balm
_Bedside | 97 10 285 | 28 38 285 | 48 95 285 | 90 32 280 | 65 135 45 | a lamp and a paperback
_Midwife | 97 12 30 | 29 32 5 | 48 100 5 | 90 38 25 | 45 65 170 | knitted blankets
Pulse Steady | 96 10 20 | 25 40 260 | 48 95 250 | 90 30 10 | 58 190 18 | a monitor in a calm room
Barley Water | 93 60 98 | 26 30 90 | 46 75 130 | 85 85 100 | 58 120 45 | barley water and mint
Sun Room | 98 16 80 | 28 26 60 | 52 80 190 | 92 55 85 | 58 130 40 | a conservatory in winter
^Soft Splint | 96 8 250 | 27 28 265 | 50 80 262 | 87 28 255 | 64 105 160 | padded cotton and green tape
Night Nurse | 21 24 265 | 94 12 260 | 74 75 255 | 35 36 262 | 82 95 70 | a corridor at four in the morning`,
  },
  {
    id: 'editorial', name: 'Editorial', group: 'quiet', feels: 'literate, deliberate, confident in white space',
    how: 'Paper, ink and one spot colour. The support is a paper tint; the accent prints like a second plate.',
    palettes: `
Proof Sheet | 97 5 90 | 18 4 90 | 33 8 80 | 89 10 88 | 56 215 27 | black plate, red plate
^Broadsheet | 95 14 70 | 20 8 60 | 35 14 50 | 87 26 65 | 44 90 250 | salmon stock and blue pencil
Paperback Orange | 73 170 52 | 15 10 60 | 97 12 90 | 83 110 62 | 30 8 60 | a shelf of old paperbacks
_Letterpress | 96 8 100 | 22 12 150 | 37 45 160 | 87 16 110 | 58 160 40 | dark green ink biting into cotton
!Riso Pink | 97 10 95 | 24 45 270 | 42 135 270 | 90 24 90 | 66 225 5 | two drums, slightly off register
_Folio | 96 11 82 | 21 14 30 | 36 85 18 | 86 22 78 | 55 75 95 | leather spine, gold tooling
Cutting Room | 96 3 250 | 17 4 260 | 32 8 260 | 87 8 250 | 84 170 98 | a yellow grease pencil on contact prints
^Weekend Section | 97 9 75 | 22 14 280 | 40 80 290 | 89 22 70 | 62 170 42 | a supplement left on the table
!Errata | 98 4 60 | 19 5 40 | 36 10 40 | 90 10 55 | 52 135 160 | proofreader's green
Night Edition | 18 6 60 | 94 14 85 | 78 22 80 | 30 10 60 | 64 205 32 | reversed type on black`,
  },
  {
    id: 'mono', name: 'One hue', group: 'quiet', feels: 'single-minded, architectural',
    how: 'One hue from nearly white to nearly black; the accent is the same family pushed to full chroma, or its opposite, tiny.',
    palettes: `
All Cobalt | 97 10 262 | 23 60 264 | 47 185 264 | 86 50 260 | 60 180 50 | a cobalt studio wall
_All Rust | 96 14 55 | 25 40 38 | 52 145 42 | 85 50 50 | 50 70 220 | a weathered steel gate
_All Pine | 96 10 160 | 22 32 165 | 38 72 162 | 84 38 158 | 66 145 65 | a pine wood
_All Plum | 96 9 330 | 24 50 325 | 41 120 328 | 85 38 330 | 58 105 110 | plum skins
All Butter | 98 30 98 | 30 40 85 | 55 110 82 | 93 95 98 | 45 90 265 | butter in wax paper
All Clay | 95 13 48 | 27 28 40 | 50 75 42 | 83 36 48 | 48 70 185 | unfired clay
All Teal | 34 62 198 | 96 14 190 | 82 90 188 | 44 78 196 | 90 140 112 | sea glass on a sill
^All Rose | 97 12 8 | 27 55 5 | 52 165 8 | 88 45 5 | 44 60 165 | the inside of a rose
All Graphite | 82 3 270 | 17 3 270 | 34 5 270 | 70 4 270 | 97 2 270 | a pencil and one red line
^All Violet | 97 10 298 | 24 70 292 | 45 180 292 | 87 48 296 | 66 140 135 | wisteria in full sun`,
  },
  {
    id: 'pastel', name: 'Pastel', group: 'quiet', feels: 'soft, kind, a little sweet',
    how: 'High lightness everywhere except the ink. The action colour is the deepest pastel; never set words in the pale ones.',
    palettes: `
Sugared Almond | 98 10 60 | 33 45 330 | 80 75 350 | 90 45 150 | 52 130 285 | a dish of sugared almonds
^Milk Glass | 97 14 175 | 32 32 210 | 83 55 180 | 91 45 90 | 54 130 20 | milk glass on a shelf
^Hydrangea | 97 9 280 | 32 50 280 | 76 85 285 | 89 45 240 | 52 145 340 | one bush, three acid soils
^Peach Fuzz Morning | 98 14 65 | 33 40 35 | 84 80 50 | 92 45 90 | 50 90 200 | peaches in tissue paper
Macaron Box | 98 9 95 | 33 32 60 | 85 65 140 | 88 55 10 | 50 115 300 | a mixed box
Baby Rib | 97 12 230 | 32 40 255 | 81 65 235 | 92 45 80 | 56 150 25 | ribbed cotton
Seashell | 98 11 40 | 33 32 25 | 84 60 25 | 90 35 200 | 48 80 225 | the inside of a shell
^Lilac Soap | 98 9 310 | 32 45 305 | 80 75 308 | 91 45 165 | 52 125 5 | wrapped soap
Pistachio Cream | 98 16 118 | 31 35 130 | 84 75 128 | 91 48 60 | 50 135 350 | ice cream in a steel cup
Lemon Mist | 99 18 105 | 32 36 100 | 91 85 100 | 88 38 230 | 52 130 265 | lemons on a blue plate`,
  },
  {
    id: 'appetite', name: 'Appetite', group: 'loud', feels: 'hungry, generous, just cooked',
    how: 'The colours of the food itself on a warm ground. Blue stays off the plate and works as the plate.',
    palettes: `
Tomato Vine | 95 28 75 | 22 35 145 | 55 210 29 | 82 95 135 | 40 95 145 | tomatoes on the vine
Charred Lemon | 96 20 95 | 21 10 80 | 34 18 70 | 89 130 98 | 56 175 38 | lemons off the grill
!Saffron Rice | 97 24 88 | 28 40 40 | 70 160 72 | 91 75 88 | 45 130 22 | saffron, chilli and steam
Matcha Bar | 96 20 118 | 26 32 135 | 58 105 128 | 87 65 118 | 50 115 30 | matcha and red bean
_Beet and Dill | 97 10 30 | 26 55 350 | 45 160 358 | 88 45 20 | 50 100 140 | beetroot, cream and dill
Butcher Paper | 80 55 70 | 20 20 40 | 45 150 27 | 89 40 80 | 97 10 80 | kraft paper and string
Espresso Bar | 23 18 55 | 95 20 82 | 66 80 62 | 36 32 55 | 72 170 45 | crema and a neon sign
^Olive Tin | 95 24 100 | 26 28 125 | 48 85 122 | 85 70 100 | 54 195 30 | an olive oil tin
_Curry Leaf | 95 24 85 | 25 32 145 | 42 80 145 | 84 85 82 | 62 175 48 | a tempered pan
Oyster Bar | 86 10 215 | 18 18 240 | 97 4 210 | 72 22 220 | 48 160 25 | ice, zinc and lobster`,
  },
  {
    id: 'sweet', name: 'Sweet', group: 'loud', feels: 'indulgent, playful, wrapped',
    how: 'Pink, cream and cocoa with a clean contrast. Dark cocoa ink reads better here than black.',
    palettes: `
Cherry Cordial | 97 14 15 | 27 45 15 | 48 185 18 | 87 65 5 | 38 55 40 | chocolate with a red centre
^Bubble Shop | 97 14 340 | 30 60 330 | 70 175 350 | 90 55 210 | 55 160 255 | bubblegum in a jar
Caramel Wave | 94 35 78 | 27 45 45 | 62 120 60 | 82 85 72 | 42 130 350 | poured caramel and berries
Gelato Case | 98 14 90 | 29 35 40 | 78 110 25 | 90 70 165 | 50 95 310 | six tubs under glass
^Violet Cream | 97 12 305 | 27 50 310 | 50 130 308 | 87 50 312 | 70 130 65 | violet creams in gold paper
^Rhubarb Fool | 97 16 20 | 29 45 5 | 66 155 10 | 90 48 105 | 48 95 145 | rhubarb and custard
Black Forest | 24 30 20 | 95 14 40 | 60 195 18 | 38 45 25 | 88 35 60 | cake in low light
Candy Stripe | 97 10 10 | 24 50 15 | 60 225 20 | 88 75 0 | 70 115 195 | a striped paper bag
Marzipan Fruit | 97 22 88 | 28 34 50 | 76 135 60 | 90 60 90 | 50 120 140 | painted marzipan
^Sherbet Dip | 98 18 100 | 30 50 320 | 74 150 50 | 92 90 102 | 54 200 340 | a sherbet dip on a hot day`,
  },
  {
    id: 'play', name: 'Play', group: 'loud', feels: 'curious, bright, safe to touch',
    how: 'Three clear hues at different lightness on a warm white. Shapes stay simple because the colour is busy.',
    palettes: `
Toy Chest | 90 150 95 | 22 60 265 | 50 185 260 | 97 30 95 | 57 220 28 | painted wooden blocks
Chalk Yard | 30 35 200 | 96 12 95 | 80 105 190 | 45 45 200 | 85 145 90 | hopscotch on tarmac
Paper Plane | 97 5 250 | 24 60 265 | 45 150 262 | 92 60 105 | 66 190 45 | a plane folded from squared paper
Clay Animals | 97 14 75 | 29 35 40 | 62 145 45 | 87 70 145 | 48 130 295 | modelling clay
^Splash Pad | 98 10 200 | 26 45 245 | 66 125 215 | 91 95 105 | 60 215 10 | a paddling pool
^Jungle Gym | 97 14 125 | 26 40 150 | 55 145 148 | 89 120 95 | 60 200 35 | painted climbing bars
Puppet Show | 97 14 60 | 27 55 330 | 48 170 335 | 88 90 80 | 48 110 235 | velvet curtains, felt faces
!Marble Run | 98 5 250 | 24 30 270 | 55 200 280 | 88 80 175 | 74 170 65 | glass marbles
Kite Tail | 88 65 230 | 24 60 275 | 48 170 285 | 97 12 105 | 58 215 20 | ribbons on a string
Storybook | 96 18 85 | 28 40 260 | 48 100 245 | 86 75 60 | 58 170 28 | a bedtime book`,
  },
  {
    id: 'drive', name: 'Drive', group: 'loud', feels: 'fast, physical, competitive',
    how: 'Near-black or stark white with one charged colour. Big flat areas; the accent sits where the eye should jump.',
    palettes: `
Starting Gun | 98 3 90 | 16 4 90 | 30 6 90 | 90 6 90 | 65 220 38 | a cinder track
Lime Kit | 15 8 140 | 96 8 120 | 88 205 122 | 30 20 140 | 72 180 45 | a runner under floodlights
^Velodrome | 96 14 75 | 20 20 260 | 44 160 262 | 86 45 72 | 66 215 35 | pine boards and a blue band
!Corner Flag | 97 8 130 | 20 25 150 | 46 125 148 | 88 40 135 | 82 175 92 | cut grass and a flag
Chalk Up | 18 6 300 | 95 6 300 | 62 195 300 | 32 25 300 | 85 175 100 | a climbing wall at night
Red Line | 17 8 20 | 96 6 40 | 60 230 27 | 32 25 20 | 90 25 80 | a rev counter
_Rowing Eight | 97 7 220 | 20 38 250 | 38 100 250 | 86 38 225 | 78 165 78 | carbon blades at dawn
Boxing Tape | 93 14 70 | 16 10 30 | 30 20 30 | 82 26 60 | 52 205 26 | tape, leather and canvas
!Trail Marker | 95 14 115 | 22 25 130 | 40 65 135 | 83 42 112 | 68 205 45 | a trail marker on bark
^Cold Start | 98 5 220 | 18 14 245 | 58 160 240 | 88 25 220 | 90 200 118 | breath in winter air`,
  },
  {
    id: 'pop', name: 'Pop', group: 'loud', feels: 'loud, witty, of the moment',
    how: 'Two strong hues that would fight at equal lightness, kept apart in lightness and in area. Flat, no tints.',
    palettes: `
Hot Counter | 93 85 100 | 22 50 330 | 58 240 355 | 82 115 215 | 45 200 290 | a cafe with coloured stools
Lipstick Lilac | 88 70 310 | 23 65 15 | 55 220 22 | 95 25 330 | 38 130 300 | red lipstick, lilac coat
!Tangerine Dream Coat | 96 12 75 | 23 35 290 | 71 190 52 | 84 95 330 | 45 175 285 | a coat from a market stall
Acid Lemonade | 95 125 112 | 20 25 280 | 50 230 285 | 88 85 200 | 62 230 10 | lemonade with food colouring
Pool Party | 90 70 215 | 23 55 265 | 63 235 0 | 95 100 104 | 44 190 265 | inflatables
Grape Soda | 40 185 303 | 97 14 320 | 88 110 145 | 31 140 300 | 93 45 340 | a can from a corner shop
Tomato Cobalt | 40 200 264 | 97 8 80 | 90 40 75 | 31 150 265 | 70 185 33 | an enamel jug
Fern Fuchsia | 91 70 135 | 22 45 160 | 57 240 345 | 96 25 110 | 38 85 158 | fuchsias on a balcony
Mustard Orchid | 84 145 88 | 23 45 330 | 48 185 330 | 95 25 85 | 36 80 200 | a seventies sofa reupholstered
Sky Ketchup | 85 80 235 | 20 35 265 | 56 215 28 | 96 18 90 | 36 130 262 | a diner in July`,
  },
  {
    id: 'night', name: 'Night', group: 'loud', feels: 'immersive, late, focused',
    how: 'Tinted dark ground, never pure black. Text just off white; the accent glows because everything else is quiet.',
    palettes: `
Midnight Rail | 18 25 270 | 94 8 265 | 70 110 268 | 32 45 270 | 82 135 75 | a sleeper train window
Velvet Seat | 20 45 15 | 94 14 50 | 62 170 20 | 34 65 15 | 84 90 82 | a cinema before the film
Lunar Dust | 19 4 280 | 93 4 90 | 72 14 280 | 33 8 280 | 78 125 55 | moon rock and foil
Jazz Cellar | 19 28 320 | 94 14 60 | 66 130 335 | 34 45 322 | 80 120 72 | a trumpet in blue smoke
Aurora | 18 30 220 | 95 14 170 | 80 145 162 | 33 45 225 | 72 165 325 | northern lights
Ember | 18 14 40 | 94 14 70 | 68 185 42 | 32 35 38 | 88 90 95 | a fire burning down
Neon Rain | 17 22 285 | 95 8 290 | 70 200 340 | 32 45 285 | 84 125 205 | a wet street with signs
Forest Radio | 19 20 165 | 94 12 120 | 73 100 150 | 33 35 165 | 78 145 62 | a valve radio in a cabin
Black Tea | 20 12 45 | 93 16 80 | 66 65 58 | 33 24 45 | 74 115 148 | strong tea and a green lamp
Observatory | 17 32 258 | 95 10 230 | 76 85 235 | 31 48 256 | 72 185 30 | red torchlight under a dome`,
  },
  {
    id: 'neon', name: 'Neon', group: 'loud', feels: 'charged, synthetic, after hours',
    how: 'Chroma near the edge of the screen, on dark or on white. Keep each neon small; print cannot follow.',
    palettes: `
Laser Tag | 15 15 290 | 96 6 290 | 86 240 142 | 30 40 290 | 68 245 345 | an arcade in a basement
Synth Pad | 17 45 295 | 95 14 310 | 68 215 310 | 32 80 292 | 86 145 200 | a lit drum pad
Highlighter | 95 185 110 | 18 6 110 | 30 10 110 | 98 40 110 | 58 250 350 | revision notes
Plasma Ball | 14 30 280 | 96 10 300 | 64 235 320 | 28 75 280 | 84 125 215 | a plasma globe
Hazard Pop | 16 6 100 | 96 10 100 | 92 195 108 | 30 15 100 | 66 235 25 | hazard tape and a siren
Glow Stick | 16 25 200 | 96 14 170 | 88 210 160 | 30 40 205 | 80 165 75 | a field at midnight
Vapor Mall | 95 25 320 | 25 70 290 | 66 210 330 | 89 75 195 | 48 220 285 | a mall that closed in 1994
Tokyo Vending | 97 5 240 | 20 30 265 | 58 225 262 | 90 40 200 | 64 245 15 | vending machines in an alley
Bio Lab | 17 18 150 | 95 14 130 | 84 215 138 | 31 35 152 | 76 180 60 | a glowing culture plate
!Electric Orchid | 98 7 320 | 23 60 310 | 58 260 320 | 90 45 315 | 50 215 270 | an orchid under blacklight`,
  },
  {
    id: 'luxe', name: 'Luxe', group: 'loud', feels: 'rare, composed, expensive',
    how: 'Deep colour instead of black, metal as a thin line and never a flood, generous empty ground. Restraint is the signal.',
    palettes: `
Emerald Salon | 23 45 165 | 94 16 90 | 76 65 88 | 35 60 165 | 62 95 40 | a panelled room with gilt frames
Burgundy Silk | 24 75 15 | 94 14 65 | 74 65 75 | 36 90 15 | 82 40 35 | a lining nobody sees
Ivory and Onyx | 97 10 88 | 17 5 60 | 28 8 60 | 89 16 85 | 58 80 78 | piano keys and a brass pedal
Midnight Sapphire | 20 55 265 | 95 8 90 | 78 50 85 | 34 75 263 | 70 85 250 | a sapphire in its case
Tobacco Leaf | 27 32 60 | 94 18 85 | 70 75 72 | 40 42 60 | 58 85 170 | a humidor
Champagne Hour | 96 14 82 | 24 18 55 | 58 60 75 | 88 30 82 | 34 65 20 | champagne on a dark table
Aubergine Velvet | 22 50 325 | 94 12 60 | 76 55 70 | 34 65 325 | 66 95 350 | an opera cloak
Ink and Pearl | 95 6 300 | 20 25 285 | 34 45 285 | 87 14 320 | 54 60 80 | pearls on navy wool
Malachite Box | 88 65 160 | 20 45 170 | 38 85 165 | 76 95 160 | 56 100 78 | a banded stone box
_Cognac Leather | 95 12 75 | 23 22 50 | 45 85 52 | 85 28 72 | 36 45 160 | a saddle-stitched bag`,
  },
  {
    id: 'heritage', name: 'Heritage', group: 'loud', feels: 'established, storied, patinated',
    how: 'Every colour a little browned, as old print is. Cream instead of white, brown-black instead of black.',
    palettes: `
Seed Packet | 92 40 95 | 25 40 140 | 60 160 40 | 82 95 112 | 38 85 145 | seed packets in a drawer
^Luggage Label | 93 26 82 | 26 30 40 | 45 75 220 | 82 65 78 | 55 160 38 | steamer trunks
Tin Sign | 40 150 28 | 96 22 92 | 86 110 90 | 31 115 28 | 76 60 235 | an enamelled shop sign
Apothecary | 80 105 72 | 22 30 50 | 96 18 95 | 88 70 82 | 36 55 160 | amber bottles, green labels
_Railway Poster | 93 30 85 | 25 40 245 | 48 85 235 | 82 80 78 | 60 155 45 | a coast seen from a train
^Matchbox | 94 24 85 | 23 18 40 | 55 180 35 | 85 75 88 | 42 65 195 | a matchbox label
Botanist's Plate | 95 20 92 | 28 25 95 | 48 75 130 | 86 38 90 | 52 110 5 | a hand-coloured engraving
Old Map | 93 28 88 | 29 28 60 | 50 60 195 | 84 48 85 | 50 110 32 | a map on linen
_Barber Shop | 95 12 80 | 23 30 255 | 40 90 252 | 86 25 75 | 50 170 25 | a pole and a leather chair
_Cigar Band | 93 30 80 | 24 28 30 | 42 125 25 | 82 80 82 | 40 60 165 | gilt and red paper`,
  },
  {
    id: 'retro', name: 'Retro', group: 'loud', feels: 'nostalgic, optimistic, sun-faded',
    how: 'Warm brights that have lost a tenth of their chroma, banded together. Name the decade before choosing.',
    palettes: `
Avocado Kitchen | 74 90 115 | 20 35 90 | 94 40 95 | 62 95 120 | 42 110 45 | a fitted kitchen, 1972
Cassette | 28 12 50 | 95 16 85 | 82 130 75 | 39 16 50 | 66 190 35 | a home-made tape
Roller Disco | 25 60 310 | 95 20 80 | 72 180 350 | 40 95 308 | 84 145 80 | a rink with a mirror ball
^Motel Pool | 96 16 75 | 25 32 230 | 62 85 205 | 89 55 60 | 64 180 30 | a motel off the highway
Orange Crush | 74 175 50 | 16 40 30 | 93 70 82 | 65 195 40 | 36 110 15 | moulded plastic chairs
^Test Card | 94 8 90 | 22 15 280 | 52 150 265 | 87 130 98 | 60 200 28 | television after closedown
^Surf Shop | 96 18 88 | 26 35 220 | 54 90 210 | 88 105 85 | 63 175 38 | waxed boards against a wall
Pixel Console | 88 40 125 | 25 40 145 | 45 85 142 | 78 80 125 | 48 160 5 | a grey-green handheld screen
^Diner Booth | 97 10 195 | 24 28 30 | 58 195 24 | 88 55 190 | 40 60 215 | vinyl and chrome
^Polaroid | 95 12 85 | 27 22 280 | 60 90 235 | 88 65 75 | 62 150 25 | a photo faded in a drawer`,
  },
  {
    id: 'season', name: 'Season', group: 'loud', feels: 'of its moment in the year',
    how: 'Taken from what the light and the plants are doing, not from the holiday aisle.',
    palettes: `
^First Thaw | 97 8 200 | 27 25 150 | 47 80 145 | 88 30 205 | 60 130 310 | crocuses through snow
^April Rain | 97 10 240 | 27 30 250 | 55 90 240 | 90 65 125 | 64 160 10 | blossom on wet pavement
^High Summer | 97 22 100 | 26 38 240 | 56 120 235 | 91 125 98 | 62 200 32 | wheat, sky and poppies
Long Dusk | 95 18 60 | 28 50 310 | 58 130 25 | 87 70 65 | 44 125 300 | light at ten in the evening
Orchard Floor | 95 20 85 | 27 30 40 | 50 145 32 | 84 75 90 | 45 75 135 | windfall apples
Bonfire Night | 19 20 280 | 94 18 80 | 72 170 55 | 33 35 285 | 82 120 88 | sparks and wool scarves
_Ice Market | 97 7 225 | 23 35 250 | 40 80 245 | 87 28 225 | 54 180 22 | lanterns on a frozen square
Evergreen Door | 34 64 158 | 96 12 85 | 88 70 88 | 44 72 156 | 62 195 27 | a wreath on a painted door
Lantern Festival | 42 170 26 | 97 20 85 | 86 130 88 | 33 130 25 | 80 85 200 | red lanterns, gold thread
!Marigold Garland | 97 20 90 | 27 50 345 | 72 175 65 | 90 75 90 | 48 185 350 | garlands at a doorway`,
  },
  {
    id: 'sunset', name: 'Sky at the edges', group: 'loud', feels: 'atmospheric, cinematic, blended',
    how: 'Neighbouring hues that pass into each other, so they blend without going grey. Good for grounds and gradients.',
    palettes: `
!Desert Exit | 96 18 65 | 27 50 330 | 62 165 35 | 85 90 65 | 45 130 325 | a road out of the desert
Plum Horizon | 24 60 305 | 95 18 55 | 68 170 15 | 40 100 325 | 83 130 70 | the last ten minutes of light
_Sea Haze | 95 14 55 | 28 40 260 | 58 85 255 | 86 60 35 | 52 135 10 | sun through sea haze
Sulphur Dawn | 96 40 105 | 27 35 290 | 80 145 85 | 88 65 50 | 46 115 300 | a volcanic lake at daybreak
Blue Hour | 26 55 262 | 95 12 240 | 74 100 270 | 42 80 270 | 82 120 55 | shop windows at blue hour
^Rose Quartz Sky | 96 14 10 | 29 45 295 | 68 115 350 | 88 50 30 | 48 125 290 | clouds from an aeroplane
Monsoon | 28 30 215 | 94 12 130 | 72 80 185 | 43 42 215 | 82 130 90 | light under a storm
^Savanna | 95 24 80 | 25 28 45 | 66 135 60 | 86 75 78 | 40 75 20 | acacias in silhouette
Polar Night | 20 38 275 | 95 10 250 | 72 110 285 | 35 60 270 | 82 80 190 | snow under starlight
Smog Coral | 78 110 32 | 20 40 20 | 95 32 60 | 69 140 28 | 38 70 285 | a city sun you can look at`,
  },
];

/** Chart colours, built by the search in assets/palettes.js and then frozen here by the builder. */
export const DATA = [
  { id: 'clear-6', kind: 'categorical', name: 'Clear six', options: { count: 6, character: 'clear' }, for: 'the default for a light report or dashboard' },
  { id: 'clear-8', kind: 'categorical', name: 'Clear eight', options: { count: 8, character: 'clear' }, for: 'the most categories a legend should carry' },
  { id: 'clear-6-dark', kind: 'categorical', name: 'Clear six, dark', options: { count: 6, character: 'clear', ground: '#15171b' }, for: 'a dark dashboard' },
  { id: 'vivid-5', kind: 'categorical', name: 'Vivid five', options: { count: 5, character: 'vivid' }, for: 'slides, social posts, broadcast' },
  { id: 'vivid-5-dark', kind: 'categorical', name: 'Vivid five, dark', options: { count: 5, character: 'vivid', ground: '#15171b' }, for: 'a stage screen or an LED wall' },
  { id: 'muted-6', kind: 'categorical', name: 'Muted six', options: { count: 6, character: 'muted' }, for: 'editorial and annual reports' },
  { id: 'earthy-5', kind: 'categorical', name: 'Earthy five', options: { count: 5, character: 'earthy', ground: '#f7f3ea' }, for: 'land, food and heritage subjects on cream' },
  { id: 'cool-5', kind: 'categorical', name: 'Cool five', options: { count: 5, character: 'cool' }, for: 'climate, water, health' },
  { id: 'warm-5', kind: 'categorical', name: 'Warm five', options: { count: 5, character: 'warm' }, for: 'people, culture, food' },
  { id: 'deep-water', kind: 'sequential', name: 'Deep water', options: { hue: 250, drift: -55 }, for: 'amounts, density, depth' },
  { id: 'canopy', kind: 'sequential', name: 'Canopy', options: { hue: 160, drift: -50, chroma: 0.13 }, for: 'vegetation, coverage, completion' },
  { id: 'ember-ramp', kind: 'sequential', name: 'Ember', options: { hue: 25, drift: 65, chroma: 0.17 }, for: 'heat, risk, intensity' },
  { id: 'plum-ramp', kind: 'sequential', name: 'Plum', options: { hue: 320, drift: 60, chroma: 0.15 }, for: 'population, share, anything without a natural colour' },
  { id: 'ink-ramp', kind: 'sequential', name: 'Ink', options: { hue: 260, drift: 0, chroma: 0.03 }, for: 'print in one colour, quiet backgrounds' },
  { id: 'night-ramp', kind: 'sequential', name: 'Night ramp', options: { hue: 285, drift: -90, chroma: 0.15, dark: true }, for: 'heat maps on a dark ground: more is lighter' },
  { id: 'clay-sky', kind: 'diverging', name: 'Clay and sky', options: { low: 40, high: 245 }, for: 'above and below a real midpoint; safe for red and green colour blindness' },
  { id: 'plum-leaf', kind: 'diverging', name: 'Plum and leaf', options: { low: 325, high: 145 }, for: 'change where red and green would imply bad and good' },
  { id: 'ochre-indigo', kind: 'diverging', name: 'Ochre and indigo', options: { low: 75, high: 280 }, for: 'polls, sentiment, agreement' },
];
